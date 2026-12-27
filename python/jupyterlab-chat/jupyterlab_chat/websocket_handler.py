# Copyright (c) Jupyter Development Team.
# Distributed under the terms of the Modified BSD License.

import json
import os
import time
import uuid
from dataclasses import asdict
from pathlib import Path
from typing import Any

from jupyter_server.base.handlers import JupyterHandler
from tornado import web, websocket

from .models import ChatMessageAction, User
from .websocket_model import WsChatModel
from .ws_messages import (
    ClientEditMessage,
    ClientMetadataMessage,
    ClientSendMessage,
    ServerConnectionMessage,
    ServerMessageMessage,
    parse_client_message,
    to_wire,
)


def is_safe_chat_path(path: str, root_dir: Path) -> bool:
    """Whether ``path`` is a safe, in-root relative chat path.

    Rejects empty, NUL-containing, absolute, and parent-escaping (``..``) paths
    so a malformed or hostile path can never read or write outside the server
    root. ``os.path`` is used (not ``posixpath``) as the correct cross-platform
    choice, and ``commonpath`` confirms the resolved path stays within root.
    """
    if not path or "\x00" in path or os.path.isabs(path):
        return False
    root = str(root_dir)
    full = os.path.normpath(os.path.join(root, path))
    try:
        return os.path.commonpath((root, full)) == root
    except ValueError:
        return False


class WSChatHandler(JupyterHandler, websocket.WebSocketHandler):
    """
    WebSocket handler for a single chat file.

    One instance per connected client; all clients connected to the same
    .chat file share a WsChatModel; the registry lives in settings["chats_by_id"].
    """
    _path: str

    def initialize(self, *args: Any, **kwargs: Any) -> None:
        super().initialize(*args, **kwargs)
        # Set as an instance attribute (not a class-level default) so
        # ``self._path`` always resolves -- including when the connection closes
        # before ``open()`` runs, e.g. a connection that never sends a decodable
        # chat path, so ``open()`` calls ``self.close()`` and returns early.
        # Both ``on_message`` and ``on_close`` treat a falsy ``_path`` as
        # "never opened" and return.
        self._path = ""

    @property
    def _chat_manager(self):
        return self.settings["chat_manager"]

    @property
    def _root_dir(self) -> Path:
        return Path(self.settings.get("server_root_dir", ".")).expanduser().resolve()

    def pre_get(self):
        user = self.current_user
        if user is None:
            self.log.warning("Couldn't authenticate WebSocket connection")
            raise web.HTTPError(403)
        if not self.authorizer.is_authorized(self, user, "execute", "events"):
            raise web.HTTPError(403)

    async def get(self, *args, **kwargs):
        self.pre_get()
        result = super().get(*args, **kwargs)
        if result is not None:
            await result

    async def open(self, *args: str, **kwargs: str):
        # tornado url-unescapes the captured route segment, so ``args[0]`` is the
        # decoded chat path (with slashes restored).
        path = args[0] if args else ""
        if not is_safe_chat_path(path, self._root_dir):
            # 1008 (policy violation): the path is missing, unparseable, or would
            # escape the server root. The frontend surfaces this to the user.
            self.close(1008, "Invalid chat path")
            return

        self._path = path
        self._client_id = uuid.uuid4().hex

        # The manager owns get-or-create and emits the `opened` lifecycle event
        # (once, when the model is first created).
        model = await self._chat_manager.ws_open(path)
        self._model = model

        # Register the connecting user using the server's authenticated identity.
        # The WS transport is single-user, so every connection -- from any tab or
        # client -- is the same authenticated user; there is no separate frontend
        # identity to carry.
        current_user = self.current_user
        user = User(
            username=current_user.username,
            name=current_user.name or current_user.username,
            display_name=current_user.display_name or current_user.username,
            initials=current_user.initials or current_user.username[0].upper(),
            color=getattr(current_user, "color", None),
            avatar_url=getattr(current_user, "avatar_url", None),
        )
        # ``set_user`` broadcasts a ``users`` update to every connected client.
        # Doing this *before* registering our own handler means already-connected
        # clients learn about us, while we do not receive a redundant delta ahead
        # of our own connection frame (which already carries the full users map).
        model.set_user(user)
        model.handlers[self._client_id] = self

        # Send full history so the client can render existing messages. The
        # connecting user's identity is included so the client adopts the same
        # (server-authoritative) identity the server registered for it -- used
        # for sender attribution and to exclude itself from mention suggestions.
        self.write_message(
            to_wire(
                ServerConnectionMessage(
                    client_id=self._client_id,
                    id=model.get_id(),
                    user=asdict(user),
                    messages=[model.resolve_message(m) for m in model._messages],
                    users=model._users,
                    metadata=model._metadata,
                )
            )
        )

        self.log.info("WS chat client %s connected to model '%s'", self._client_id, path)
        self._chat_manager.on_client_connect(path, self._client_id, model.get_id())

    async def on_message(self, raw: str | bytes) -> None:
        try:
            data = json.loads(raw)
        except json.JSONDecodeError:
            self.log.error("Invalid JSON received on WS chat connection")
            return

        if not self._path:
            return

        model = getattr(self, "_model", None)
        if model is None:
            return
        self._chat_manager.ws_activity(model.get_id())

        message = parse_client_message(data)
        if message is None:
            self.log.error(
                "Ignoring malformed or unsupported chat WS frame: %r", data
            )
            return

        if isinstance(message, ClientSendMessage):
            self._handle_new_message(message, model)
        elif isinstance(message, ClientMetadataMessage):
            self._handle_metadata_message(message, model)
        else:
            self._handle_update_message(message, model)

    def _handle_new_message(self, msg: ClientSendMessage, model: WsChatModel) -> None:
        timestamp = time.time()
        if msg.sender and isinstance(msg.sender, dict):
            username = msg.sender.get("username") or self.current_user.username
            if username not in model._users:
                name = msg.sender.get("name") or username
                model.set_user(User(
                    username=username,
                    name=name,
                    display_name=msg.sender.get("display_name") or name,
                    initials=msg.sender.get("initials") or username[0].upper(),
                    color=msg.sender.get("color"),
                    avatar_url=msg.sender.get("avatar_url"),
                    bot=bool(msg.sender.get("bot")),
                ))
        else:
            username = self.current_user.username
        message: dict = {
            "id": msg.id,
            "body": msg.body,
            "time": timestamp,
            "sender": username,
            "type": "msg",
            "raw_time": False,
        }
        if msg.mentions:
            message["mentions"] = msg.mentions
        if msg.metadata is not None:
            message["metadata"] = msg.metadata
        if msg.mime_model is not None:
            message["mime_model"] = msg.mime_model
        if msg.attachments is not None:
            message["attachments"] = self._store_attachments(msg.attachments, model)

        idx = next(
            (i for i, m in enumerate(model._messages) if m.get("time", 0) > timestamp),
            len(model._messages),
        )
        model._messages.insert(idx, message)
        model._indexes_by_id = {m["id"]: i for i, m in enumerate(model._messages)}
        model.save()
        model.broadcast(
            to_wire(ServerMessageMessage(message=model.resolve_message(message)))
        )
        received = model.get_message(message["id"])
        if received is not None:
            model._emit_message_event(
                ChatMessageAction.CLIENT_MSG_RECEIVED, received
            )

    def _handle_update_message(self, msg: ClientEditMessage, model: WsChatModel) -> None:
        idx = model._indexes_by_id.get(msg.id)
        if idx is None:
            return
        stored = model._messages[idx]
        if msg.body is not None:
            stored["body"] = msg.body
        if msg.deleted is not None:
            stored["deleted"] = msg.deleted
        if msg.edited is not None:
            stored["edited"] = msg.edited
        if msg.mentions is not None:
            stored["mentions"] = msg.mentions
        if msg.mime_model is not None:
            stored["mime_model"] = msg.mime_model
        if msg.metadata is not None:
            stored["metadata"] = msg.metadata
        if msg.attachments is not None:
            stored["attachments"] = self._store_attachments(msg.attachments, model)
        model.save()
        model.broadcast(
            to_wire(ServerMessageMessage(message=model.resolve_message(stored)))
        )
        edited = model.get_message(msg.id)
        if edited is not None:
            model._emit_message_event(
                ChatMessageAction.CLIENT_MSG_EDITED, edited
            )

    def _handle_metadata_message(
        self, msg: ClientMetadataMessage, model: WsChatModel
    ) -> None:
        """Add/update chat-level metadata entries, and push them to the clients.

        A ``None`` value removes the entry. The chat ID is owned by the server and
        cannot be changed by a client.
        """
        updated = False
        for key, value in msg.metadata.items():
            if key == "id":
                self.log.warning("Ignoring a client update of the chat ID")
                continue
            # Also broadcasts the change to the connected clients.
            if value is None:
                model.delete_metadata(key)
            else:
                model.set_metadata(key, value)
            updated = True
        if updated:
            model.save()

    def _store_attachments(self, attachments: list[dict], model: WsChatModel) -> list[str]:
        """Store attachment dicts via the model's set_attachment, return their IDs."""
        ids = []
        for att in attachments:
            att_json = json.dumps(att, sort_keys=True)
            att_id = next(
                (
                    id for id, existing in model._attachments.items()
                    if json.dumps(existing, sort_keys=True) == att_json
                ),
                None,
            ) or str(uuid.uuid4())
            model._attachments[att_id] = att
            ids.append(att_id)
        return ids

    def on_close(self) -> None:
        path = self._path
        if not path:
            return

        client_id = getattr(self, "_client_id", None)
        model = getattr(self, "_model", None)
        if model and client_id:
            model.handlers.pop(client_id, None)
            self._chat_manager.on_client_disconnect(
                model.get_path(), client_id, model.get_id()
            )
            if not model.handlers:
                # Last client gone: let the manager decide. It frees the chat now
                # if nothing else is holding it, or keeps it for an open
                # keep_alive() context (reclaimed by the periodic scan once that
                # context exits and the grace period elapses).
                self._chat_manager.ws_client_gone(model.get_id())
        self.log.info("WS chat client %s disconnected", client_id)

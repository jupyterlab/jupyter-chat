# Copyright (c) Jupyter Development Team.
# Distributed under the terms of the Modified BSD License.
"""Tests for WSChatHandler message handling:
- custom sender (frontend agent / bot) is auto-registered on first send
- mime_model updates are applied and broadcast
"""
import hashlib
import json
import logging
from types import SimpleNamespace

from jupyter_server.services.contents.filemanager import FileContentsManager

from jupyterlab_chat.models import User
from jupyterlab_chat.websocket_handler import WSChatHandler
from jupyterlab_chat.websocket_model import WsChatModel
from jupyterlab_chat.ws_messages import ClientEditMessage, ClientSendMessage

# ---------------------------------------------------------------------------
# Stubs
# ---------------------------------------------------------------------------

_ALICE = SimpleNamespace(
    username="alice",
    name="Alice",
    display_name="Alice",
    initials="A",
    color=None,
    avatar_url=None,
)


class _FakeClient:
    """Captures frames written to a connected client."""

    def __init__(self):
        self.messages = []

    def write_message(self, message):
        self.messages.append(message)


class _HandlerStub(WSChatHandler):
    """Minimal stub: bypasses Tornado init, exposes current_user for tests."""

    def __init__(self, model, fake_client):
        self._model = model
        self._fake_client = fake_client
        model.handlers["client-1"] = fake_client  # type: ignore[assignment]

    @property  # type: ignore[misc]
    def current_user(self):
        return _ALICE

    @property
    def log(self):
        return logging.getLogger("test")


def _setup(tmp_path):
    model = WsChatModel(path="chat.chat", root_dir=tmp_path)
    client = _FakeClient()
    handler = _HandlerStub(model, client)
    return model, client, handler


def _frames_of(client, action):
    return [
        json.loads(m)
        for m in client.messages
        if json.loads(m).get("type") == "server"
        and json.loads(m).get("action") == action
    ]

# Default sender
def test_no_sender_field_falls_back_to_authenticated_user(tmp_path):
    """A message without a sender field is attributed to the authenticated user."""
    model, client, handler = _setup(tmp_path)
    msg = ClientSendMessage(id="m1", body="plain message")

    handler._handle_new_message(msg, model)

    stored = model.get_message("m1")
    assert stored is not None
    assert stored.sender == "alice"

# Custom frontend sender
def test_custom_sender_is_registered_in_users(tmp_path):
    """A message sent with a custom sender registers the sender in the users map."""
    model, client, handler = _setup(tmp_path)
    msg = ClientSendMessage(
        id="m1",
        body="hello",
        sender={"username": "agent", "name": "Agent", "display_name": "My Agent", "bot": True},
    )

    handler._handle_new_message(msg, model)

    assert "agent" in model._users
    assert model._users["agent"]["bot"] is True
    assert model._users["agent"]["display_name"] == "My Agent"


def test_custom_sender_broadcast_users_update(tmp_path):
    """Registering a new sender broadcasts a ``users`` update to connected clients."""
    model, client, handler = _setup(tmp_path)
    msg = ClientSendMessage(
        id="m1",
        body="hello",
        sender={"username": "agent", "name": "Agent", "bot": True},
    )

    handler._handle_new_message(msg, model)

    user_frames = _frames_of(client, "users")
    assert len(user_frames) == 1
    assert "agent" in user_frames[0]["users"]
    assert user_frames[0]["users"]["agent"]["bot"] is True


def test_custom_sender_message_stored_with_correct_sender(tmp_path):
    """The stored message uses the custom sender's username, not the authenticated user."""
    model, client, handler = _setup(tmp_path)
    msg = ClientSendMessage(
        id="m1",
        body="hello from agent",
        sender={"username": "agent", "name": "Agent", "bot": True},
    )

    handler._handle_new_message(msg, model)

    stored = model.get_message("m1")
    assert stored is not None
    assert stored.sender == "agent"


def test_known_sender_not_re_registered(tmp_path):
    """A sender already in the users map is not broadcast again on subsequent messages."""
    model, client, handler = _setup(tmp_path)
    model.set_user(User(username="agent", name="Agent", bot=True))
    client.messages.clear()  # discard the set_user broadcast

    msg = ClientSendMessage(
        id="m2",
        body="second message",
        sender={"username": "agent", "name": "Agent", "bot": True},
    )

    handler._handle_new_message(msg, model)

    # No new ``users`` broadcast — sender was already registered.
    assert _frames_of(client, "users") == []


# mime_model update
def test_update_message_sets_mime_model(tmp_path):
    """Editing a message with mime_model stores and broadcasts the updated field."""
    model, client, handler = _setup(tmp_path)
    # Send an initial message to have something to edit.
    send_msg = ClientSendMessage(id="m1", body="initial")
    handler._handle_new_message(send_msg, model)
    client.messages.clear()

    mime = {"data": {"text/plain": "streamed output", "text/html": "<b>streamed</b>"}}
    edit_msg = ClientEditMessage(id="m1", body="updated", mime_model=mime)

    handler._handle_update_message(edit_msg, model)

    stored = model.get_message("m1")
    assert stored is not None
    assert stored.mime_model == mime

    message_frames = _frames_of(client, "message")
    assert len(message_frames) == 1
    assert message_frames[0]["message"]["mime_model"] == mime


def test_update_message_without_mime_model_leaves_existing(tmp_path):
    """An edit that omits mime_model does not overwrite an existing one."""
    model, client, handler = _setup(tmp_path)
    send_msg = ClientSendMessage(
        id="m1",
        body="initial",
        mime_model={"data": {"text/plain": "original"}},
    )
    handler._handle_new_message(send_msg, model)

    edit_msg = ClientEditMessage(id="m1", body="new body")
    handler._handle_update_message(edit_msg, model)

    stored = model.get_message("m1")
    assert stored.mime_model == {"data": {"text/plain": "original"}}


def test_new_message_save_broadcasts_disk_matching_hash(tmp_path):
    """Saving a message writes disk bytes whose hash matches FileContentsManager."""
    model, client, handler = _setup(tmp_path)
    (tmp_path / "chat.chat").write_text("{}")

    handler._handle_new_message(ClientSendMessage(id="m1", body="hello"), model)

    saved_frames = _frames_of(client, "saved")
    assert len(saved_frames) == 1
    frame = saved_frames[0]

    cm = FileContentsManager(root_dir=str(tmp_path))
    disk_model = cm.get("chat.chat", content=False, require_hash=True)
    assert frame["hash"] == disk_model["hash"]
    assert frame["hash_algorithm"] == disk_model["hash_algorithm"]
    assert model.last_saved_hash == disk_model["hash"]


def test_ws_model_supports_custom_hash_algorithm(tmp_path):
    """WsChatModel respects the configured ContentsManager hash algorithm."""
    model = WsChatModel(path="chat.chat", root_dir=tmp_path, hash_algorithm="sha512")
    client = _FakeClient()
    handler = _HandlerStub(model, client)

    handler._handle_new_message(ClientSendMessage(id="m1", body="hello"), model)

    saved_frames = _frames_of(client, "saved")
    expected = hashlib.sha512((tmp_path / "chat.chat").read_bytes()).hexdigest()
    assert saved_frames == [
        {
            "type": "server",
            "action": "saved",
            "hash": expected,
            "hash_algorithm": "sha512",
        }
    ]


def test_connection_frame_includes_saved_hash_only_after_save(tmp_path):
    """WSChatHandler.open sends saved_hash only once WsChatModel has saved."""
    from typing import Any

    from jupyterlab_chat.chat_manager import ChatManager

    cm = FileContentsManager(root_dir=str(tmp_path))
    cm.hash_algorithm = "sha512"
    settings: dict[str, Any] = {"server_root_dir": str(tmp_path), "chats_by_id": {}}
    serverapp: Any = SimpleNamespace(
        web_app=SimpleNamespace(settings=settings),
        contents_manager=cm,
    )
    manager = ChatManager(serverapp=serverapp, rtc_enabled=False, start_scanner=False)

    (tmp_path / "chat.chat").write_text("{}")

    class _OpenHandler(WSChatHandler):
        def __init__(self):
            self.initialize()
            self.written: list[str] = []

        @property
        def settings(self):
            return {**settings, "chat_manager": manager}

        @property  # type: ignore[misc]
        def current_user(self):
            return _ALICE

        @property
        def log(self):
            return logging.getLogger("test")

        def write_message(self, message, binary=False):  # type: ignore[override]
            self.written.append(str(message))

    h1 = _OpenHandler()
    h1.open("chat.chat")

    conn1 = json.loads(h1.written[0])
    assert conn1["action"] == "connection"
    assert "saved_hash" not in conn1

    # Now persist a message on the server; a subsequent client sees saved_hash.
    model = manager.ws_open("chat.chat")
    assert model.hash_algorithm == "sha512"
    h1._handle_new_message(ClientSendMessage(id="m1", body="hi"), model)

    h2 = _OpenHandler()
    h2.open("chat.chat")

    conn_frames = [
        json.loads(m) for m in h2.written if json.loads(m).get("action") == "connection"
    ]
    assert len(conn_frames) == 1
    assert conn_frames[0]["saved_hash"] == model.last_saved_hash
    assert conn_frames[0]["hash_algorithm"] == "sha512"

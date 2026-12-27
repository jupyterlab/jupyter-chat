# Copyright (c) Jupyter Development Team.
# Distributed under the terms of the Modified BSD License.
"""Tests for non-disk ContentsManager / AsyncContentsManager support (#546)."""

import json
from pathlib import Path
from types import SimpleNamespace
from typing import TYPE_CHECKING, cast

import jupyter_server
import pytest
from jupyter_events import EventLogger
from tornado import web

from jupyterlab_chat.chat_manager import ChatManager
from jupyterlab_chat.models import NewMessage
from jupyterlab_chat.websocket_model import WsChatModel

if TYPE_CHECKING:
    from jupyter_server.serverapp import ServerApp
    from jupyter_server.services.contents.manager import ContentsManager


class _InMemoryContentsManager:
    """Minimal synchronous non-disk ContentsManager."""

    def __init__(self, initial: dict[str, str] | None = None):
        self.files: dict[str, str] = dict(initial or {})

    def file_exists(self, path: str) -> bool:
        return path in self.files

    def get(self, path: str, content: bool = True, type: str | None = None, format: str | None = None):
        if path not in self.files:
            raise web.HTTPError(404, f"No such file: {path}")
        return {
            "name": path.rsplit("/", 1)[-1],
            "path": path,
            "type": "file",
            "format": "text",
            "content": self.files[path] if content else None,
        }

    def save(self, model: dict, path: str) -> dict:
        self.files[path] = model["content"]
        return {"path": path, "type": "file"}


class _AsyncInMemoryContentsManager:
    """Minimal AsyncContentsManager-style non-disk ContentsManager."""

    def __init__(self, initial: dict[str, str] | None = None):
        self.files: dict[str, str] = dict(initial or {})

    async def file_exists(self, path: str) -> bool:
        return path in self.files

    async def get(self, path: str, content: bool = True, type: str | None = None, format: str | None = None):
        if path not in self.files:
            raise web.HTTPError(404, f"No such file: {path}")
        return {
            "name": path.rsplit("/", 1)[-1],
            "path": path,
            "type": "file",
            "format": "text",
            "content": self.files[path] if content else None,
        }

    async def save(self, model: dict, path: str) -> dict:
        self.files[path] = model["content"]
        return {"path": path, "type": "file"}


def _event_logger() -> EventLogger:
    logger = EventLogger()
    logger.register_event_schema(
        Path(jupyter_server.__file__).parent
        / "event_schemas"
        / "contents_service"
        / "v1.yaml"
    )
    return logger


def _make_manager(tmp_path: Path, cm, capture: list) -> ChatManager:
    # Deliberately point server_root_dir at an empty directory with no chat
    # files on disk, so any direct filesystem access would fail.
    settings = {
        "event_logger": _event_logger(),
        "server_root_dir": str(tmp_path),
        "contents_manager": cm,
    }
    serverapp = cast(
        "ServerApp",
        SimpleNamespace(
            contents_manager=cm,
            web_app=SimpleNamespace(settings=settings),
        ),
    )
    mgr = ChatManager(serverapp, rtc_enabled=False, start_scanner=False)

    async def listener(logger, schema_id, data):
        capture.append(data)

    mgr.observe_chats(listener)
    return mgr


@pytest.mark.asyncio
async def test_sync_contents_manager_load_save_and_scan(tmp_path: Path) -> None:
    initial = json.dumps(
        {
            "messages": [{"id": "m0", "body": "hello", "time": 1.0, "sender": "alice"}],
            "users": {},
            "attachments": {},
            "metadata": {"id": "chat-sync-1"},
        }
    )
    cm = _InMemoryContentsManager({"drive:sub/room.chat": initial})
    capture: list = []
    mgr = _make_manager(tmp_path, cm, capture)

    model = await mgr.ws_open("drive:sub/room.chat")
    assert isinstance(model, WsChatModel)
    assert model.get_id() == "chat-sync-1"
    assert [m.body for m in model.get_messages()] == ["hello"]

    # Adding a message saves through the ContentsManager, not the filesystem.
    model.add_message(NewMessage(body="world", sender="bob"))
    saved = json.loads(cm.files["drive:sub/room.chat"])
    assert [m["body"] for m in saved["messages"]] == ["hello", "world"]
    assert not (tmp_path / "drive:sub/room.chat").exists()

    # Scanning does not falsely treat the non-disk chat as deleted.
    await mgr._scan_freeable_chats()
    assert mgr.get("chat-sync-1") is model

    # Deleting from the ContentsManager causes the scan to free it as DELETED.
    del cm.files["drive:sub/room.chat"]
    await mgr._scan_freeable_chats()
    assert mgr.get("chat-sync-1") is None
    mgr.stop()


@pytest.mark.asyncio
async def test_async_contents_manager_load_save_and_scan(tmp_path: Path) -> None:
    initial = json.dumps(
        {
            "messages": [{"id": "m0", "body": "async hi", "time": 1.0, "sender": "alice"}],
            "users": {},
            "attachments": {},
            "metadata": {"id": "chat-async-1"},
        }
    )
    cm = _AsyncInMemoryContentsManager({"mem/room.chat": initial})
    capture: list = []
    mgr = _make_manager(tmp_path, cm, capture)

    model = await mgr.ws_open("mem/room.chat")
    assert model.get_id() == "chat-async-1"
    assert [m.body for m in model.get_messages()] == ["async hi"]

    # Rapid sync add_message calls queue async saves cleanly.
    model.add_message(NewMessage(body="first", sender="bob"))
    model.add_message(NewMessage(body="second", sender="bob"))
    await model.flush_saves()

    saved = json.loads(cm.files["mem/room.chat"])
    assert [m["body"] for m in saved["messages"]] == ["async hi", "first", "second"]

    # Scanning uses async file_exists() and keeps live chats alive.
    await mgr._scan_freeable_chats()
    assert mgr.get("chat-async-1") is model

    # Removing from async CM frees as DELETED.
    del cm.files["mem/room.chat"]
    await mgr._scan_freeable_chats()
    assert mgr.get("chat-async-1") is None
    mgr.stop()


@pytest.mark.asyncio
async def test_async_contents_manager_missing_file_starts_empty(tmp_path: Path) -> None:
    cm = _AsyncInMemoryContentsManager()
    model = WsChatModel(
        path="missing.chat", contents_manager=cast("ContentsManager", cm)
    )
    await model.load_from_file()
    assert model.get_messages() == []
    assert model.get_id()

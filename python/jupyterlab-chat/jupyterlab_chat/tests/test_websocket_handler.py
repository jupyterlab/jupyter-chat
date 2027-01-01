# Copyright (c) Jupyter Development Team.
# Distributed under the terms of the Modified BSD License.

"""Tests for the RTC-free WebSocket handler connection guards."""

import json

import pytest
from jupyter_server.utils import url_path_join
from tornado.httpclient import HTTPRequest
from tornado.websocket import websocket_connect

from jupyterlab_chat.websocket_handler import WSChatHandler, is_safe_chat_path


@pytest.fixture
def jp_server_config():
    return {"ServerApp": {"jpserver_extensions": {"jupyterlab_chat": True}}}


def test_is_safe_chat_path_accepts_in_root_paths(tmp_path):
    assert is_safe_chat_path("a.chat", tmp_path)
    assert is_safe_chat_path("nested/dir/a.chat", tmp_path)
    # A ``..`` that resolves back inside root is still safe.
    assert is_safe_chat_path("nested/../a.chat", tmp_path)


def test_is_safe_chat_path_rejects_unsafe_paths(tmp_path):
    assert not is_safe_chat_path("", tmp_path)
    assert not is_safe_chat_path("/etc/passwd", tmp_path)
    assert not is_safe_chat_path("../secret.chat", tmp_path)
    assert not is_safe_chat_path("a/../../secret.chat", tmp_path)
    assert not is_safe_chat_path("a\x00b.chat", tmp_path)


def test_path_is_instance_attribute_not_class_default():
    # `_path` is a plain annotation with no class-level default; `initialize()`
    # sets it as an instance attribute so it always resolves.
    assert "_path" not in vars(WSChatHandler)
    handler = WSChatHandler.__new__(WSChatHandler)
    handler.initialize()
    assert handler._path == ""


def test_on_close_is_noop_when_connection_never_opened():
    """A connection that closes before ``open()`` set ``_path`` must not raise.

    ``initialize()`` sets ``_path`` to "" as an instance attribute, so
    ``on_close`` reads it safely and returns early instead of raising
    ``AttributeError``.
    """
    handler = WSChatHandler.__new__(WSChatHandler)
    handler.initialize()
    handler.on_close()  # no-op, no exception


async def _connection_frame(ws):
    frame = json.loads(await ws.read_message())
    assert frame["action"] == "connection"
    return frame


def test_chat_in_subfolder_connects_with_unencoded_slashes(
    jp_ws_fetch, jp_asyncio_loop, jp_root_dir, jp_http_port, jp_base_url, jp_auth_header
):
    """The frontend keeps the slashes of a chat path in the URL, so proxies
    that reject an encoded slash (``%2F``) let the request through. The server
    must open the same chat as with the fully encoded path."""
    (jp_root_dir / "my dir").mkdir()

    async def connect():
        ws = await jp_ws_fetch("api", "chat", "ws", "my dir", "test#1.chat")
        frame = await _connection_frame(ws)

        # Connect while the first client is still open, so both share one model.
        encoded = url_path_join(jp_base_url, "api/chat/ws/my%20dir%2Ftest%231.chat")
        request = HTTPRequest(f"ws://localhost:{jp_http_port}{encoded}", headers=jp_auth_header)
        ws_encoded = await websocket_connect(request)
        frame_encoded = await _connection_frame(ws_encoded)

        ws.close()
        ws_encoded.close()
        return frame, frame_encoded

    frame, frame_encoded = jp_asyncio_loop.run_until_complete(connect())
    assert frame_encoded["id"] == frame["id"]

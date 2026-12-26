# Copyright (c) Jupyter Development Team.
# Distributed under the terms of the Modified BSD License.

import asyncio
from dataclasses import asdict
from typing import cast
from unittest.mock import patch
from uuid import uuid4

import pytest

from ..models import (
    AttachmentSelection,
    Message,
    NewMessage,
    NotebookAttachment,
    NotebookAttachmentCell,
    User,
)
from ..ychat import YChat
from ..utils import find_mentions

USER = User(
    username=str(uuid4()),
    name="Test user",
    display_name="Test user"
)

USER2 = User(
    username=str(uuid4()),
    name="Test user 2",
    display_name="Test user 2"
)

USER3 = User(
    username=str(uuid4()),
    name="Test user 3",
    display_name="Test user 3"
)

def create_new_message(body="This is a test message") -> NewMessage:
    return NewMessage(
        body=body,
        sender=USER.username
    )


def test_initialize_ychat():
    chat = YChat()
    assert chat._get_messages() == []
    assert chat._get_users() == {}
    assert chat.get_metadata() == {}


def test_notebook_attachment_converts_nested_cell_data():
    attachment = NotebookAttachment(
        value="notebook.ipynb",
        cells=cast(
            list[NotebookAttachmentCell],
            [
                {
                    "id": "cell-1",
                    "input_type": "code",
                    "selection": {
                        "start": (0, 0),
                        "end": (0, 3),
                        "content": "sum",
                    },
                }
            ],
        ),
    )

    assert attachment.cells is not None
    cell = attachment.cells[0]
    assert isinstance(cell, NotebookAttachmentCell)
    assert isinstance(cell.selection, AttachmentSelection)
    assert cell.selection.content == "sum"


def test_notebook_attachment_preserves_typed_cells_and_none():
    cell = NotebookAttachmentCell(id="cell-1", input_type="markdown")

    assert NotebookAttachment(value="notebook.ipynb", cells=[cell]).cells == [cell]
    assert NotebookAttachment(value="notebook.ipynb").cells is None


def test_saved_notebook_attachment_without_mimetype_gets_default():
    chat = YChat()
    saved = {"type": "notebook", "value": "notebook.ipynb"}
    chat._yattachments.update({"missing": saved, "null": {**saved, "mimetype": None}})

    attachments = chat.get_attachments()

    assert attachments["missing"].mimetype == "application/x-ipynb+json"
    assert attachments["null"].mimetype == "application/x-ipynb+json"


def test_create_id_updates_metadata_synchronously():
    chat = YChat()

    document_id = chat.create_id()

    assert document_id == chat.get_id()


@pytest.mark.asyncio
async def test_state_change_does_not_create_id():
    # The document cannot know when its content has been loaded by the room, so
    # an id created on a state change could overwrite the one stored on disk.
    chat = YChat()

    chat.dirty = False
    chat.path = "test.chat"
    await asyncio.sleep(0)

    assert chat._ymetadata.get("id") is None


def test_get_id_creates_id_if_missing():
    chat = YChat()

    document_id = chat.get_id()

    assert document_id
    assert chat._ymetadata.get("id") == document_id
    assert chat.get_id() == document_id


@pytest.mark.asyncio
async def test_raw_message_timestamp_is_updated():
    chat = YChat()
    timestamp = 123.0

    with patch("jupyterlab_chat.ychat.time.time", return_value=timestamp):
        chat.add_message(create_new_message())
    await asyncio.sleep(0)

    message = chat.get_messages()[0]
    assert message.time == timestamp
    assert message.raw_time is False


def test_user_ignores_mention_name_ctor_arg():
    user = User(
        username=str(uuid4()),
        name="Some random user",
        display_name="Some random user",
        mention_name="this key should be ignored"
    )
    assert user.mention_name == "Some-random-user"

def test_add_user():
    chat = YChat()
    chat.set_user(USER)
    assert USER.username in chat._get_users().keys()
    assert chat._get_users()[USER.username] == asdict(USER)

def test_mention_names():
    assert USER.mention_name == "Test-user"
    assert USER2.mention_name == "Test-user-2"
    assert USER3.mention_name == "Test-user-3"


def test_get_user_type():
    chat = YChat()
    chat.set_user(USER)
    assert isinstance(chat.get_user(USER.username), User)


def test_get_user():
    chat = YChat()
    chat.set_user(USER)
    chat.set_user(USER2)
    assert chat.get_user(USER.username) == USER
    assert chat.get_user(USER2.username) == USER2
    assert chat.get_user(str(uuid4())) == None


def test_get_user_by_name_type():
    chat = YChat()
    chat.set_user(USER)
    assert isinstance(chat.get_user_by_name(USER.name), User)


def test_get_user_by_name():
    chat = YChat()
    chat.set_user(USER)
    chat.set_user(USER2)
    assert chat.get_user_by_name(USER.name) == USER
    assert chat.get_user_by_name(USER2.name) == USER2
    assert chat.get_user_by_name(str(uuid4())) == None


def test_add_message():
    chat = YChat()
    msg = create_new_message()
    chat.add_message(msg)
    assert len(chat._get_messages()) == 1
    message_dict = chat._get_messages()[0]
    assert message_dict["body"] == msg.body
    assert message_dict["sender"] == msg.sender


def test_add_message_includes_mentions():
    chat = YChat()
    chat.set_user(USER)
    chat.set_user(USER2)
    chat.set_user(USER3)

    new_msg = create_new_message(
        f"@{USER2.mention_name} @{USER3.mention_name} Hello!"
    )
    msg_id = chat.add_message(new_msg)
    msg = chat.get_message(msg_id)
    assert msg

    assert set(msg.mentions) == set([USER2.username, USER3.username])


def test_get_message_should_return_the_message():
    chat = YChat()
    msg = create_new_message()
    id = chat.add_message(msg)
    msg2 = create_new_message("Another message")
    id2 = chat.add_message(msg2)
    message = chat.get_message(id)
    assert isinstance(message, Message)
    assert message.body == msg.body
    assert message.sender == msg.sender
    message2 = chat.get_message(id2)
    assert isinstance(message2, Message)
    assert message2.body == msg2.body


def test_get_message_should_return_None():
    chat = YChat()
    msg = create_new_message()
    chat.add_message(msg)
    assert chat.get_message(str(uuid4())) is None


def test_update_message():
    chat = YChat()
    msg = create_new_message()
    chat.add_message(msg)
    new_msg = Message(**chat._get_messages()[0])
    new_msg.body = "Updated content"
    chat.update_message(new_msg)
    assert len(chat._get_messages()) == 1
    message_dict = chat._get_messages()[0]
    assert message_dict["body"] == new_msg.body
    assert message_dict["sender"] == new_msg.sender


def test_update_message_should_append_content():
    content_to_append = " with updated content"
    chat = YChat()
    msg = create_new_message()
    chat.add_message(msg)
    new_msg = Message(**chat._get_messages()[0])
    new_msg.body = content_to_append
    chat.update_message(new_msg, True)
    assert len(chat._get_messages()) == 1
    message_dict = chat._get_messages()[0]
    assert message_dict["body"] == msg.body + content_to_append
    assert message_dict["sender"] == msg.sender


def test_update_message_includes_mentions():
    chat = YChat()
    chat.set_user(USER)
    chat.set_user(USER2)
    chat.set_user(USER3)

    new_msg = create_new_message(f"@{USER2.mention_name} Hello!")
    msg_id = chat.add_message(new_msg)
    msg = chat.get_message(msg_id)
    assert msg
    assert msg.mentions == [USER2.username]

    msg.body = f"@{USER3.mention_name} Goodbye!"
    chat.update_message(msg, trigger_actions=[find_mentions])
    updated_msg = chat.get_message(msg_id)
    assert updated_msg
    assert updated_msg.mentions == [USER3.username]


def test_update_message_append_includes_mentions():
    chat = YChat()
    chat.set_user(USER)
    chat.set_user(USER2)
    chat.set_user(USER3)

    new_msg = create_new_message(f"@{USER2.mention_name} Hello!")
    msg_id = chat.add_message(new_msg)
    msg = chat.get_message(msg_id)
    assert msg
    assert msg.mentions == [USER2.username]

    msg.body = f" and @{USER3.mention_name}!"
    chat.update_message(msg, append=True, trigger_actions=[find_mentions])
    updated_msg = chat.get_message(msg_id)
    assert updated_msg
    assert sorted(updated_msg.mentions) == sorted([USER2.username, USER3.username])


def test_update_message_append_no_duplicate_mentions():
    chat = YChat()
    chat.set_user(USER)
    chat.set_user(USER2)

    new_msg = create_new_message(f"@{USER2.mention_name} Hello!")
    msg_id = chat.add_message(new_msg)
    msg = chat.get_message(msg_id)
    assert msg
    assert msg.mentions == [USER2.username]

    msg.body = f" @{USER2.mention_name} again!"
    chat.update_message(msg, append=True, trigger_actions=[find_mentions])
    updated_msg = chat.get_message(msg_id)
    assert updated_msg
    assert updated_msg.mentions == [USER2.username]
    assert len(updated_msg.mentions) == 1


def test_indexes_by_id():
    chat = YChat()
    msg = create_new_message()
    id = chat.add_message(msg)
    id2 = chat.add_message(msg)
    assert chat._indexes_by_id == {
        id: 0,
        id2: 1
    }


def _observer_count(chat: YChat) -> int:
    """Total number of observers registered on the chat's shared types."""
    shared_types = [
        chat._ystate,
        chat._ymetadata,
        chat._ymessages,
        chat._yusers,
        chat._yattachments,
    ]
    return sum(len(ytype._subscriptions) for ytype in shared_types)


def test_unobserve_removes_init_observers():
    """unobserve() must remove the observers registered in __init__.

    __init__ registers the `_on_messages_change` observer whose bound-method
    callback holds a reference to `self`. If unobserve() does not
    remove it, the YChat cannot be released (memory leak).
    """
    chat = YChat()
    # __init__ registers an observer on messages.
    assert _observer_count(chat) > 0

    chat.unobserve()
    assert _observer_count(chat) == 0


def test_unobserve_removes_all_observers():
    """unobserve() must remove observers added by observe() and __init__."""
    chat = YChat()
    chat.observe(lambda *args: None)
    assert _observer_count(chat) > 0

    chat.unobserve()
    assert _observer_count(chat) == 0


def test_unobserve_is_idempotent():
    """Calling unobserve() twice must not raise (guards against double-drop)."""
    chat = YChat()
    chat.unobserve()
    chat.unobserve()
    assert _observer_count(chat) == 0


def test_delete_metadata():
    chat = YChat()
    chat.set_metadata("title", "My chat")
    assert chat.get_metadata()["title"] == "My chat"

    chat.delete_metadata("title")
    assert "title" not in chat.get_metadata()

    # Deleting a missing entry is a no-op.
    chat.delete_metadata("title")

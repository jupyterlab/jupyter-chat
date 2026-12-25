# Users

## Chat extension

The `jupyterlab-chat` extension adds chats to jupyterlab.

![chat widgets](../_static/images/chat-widgets.png)

These chats use [jupyter_collaboration](https://jupyterlab-realtime-collaboration.readthedocs.io/en/latest/),
the collaborative edition of documents in jupyterlab.

### Install chat extension

The chat extension is available on [PyPI](https://pypi.org/project/jupyterlab-chat/).

```bash
pip install jupyterlab-chat
```

To uninstall the package:

```bash
pip uninstall jupyterlab-chat
```

### Create a chat

There are several ways to create a chat:

- using the menu : _file -> new -> chat_
- using the commands palette (`Ctrl+Shift+C`) -> _Create a new chat_
- from the left panel ![chat icon](../../../packages/jupyter-chat/style/icons/chat.svg){w=24px},
  click on the button ![left panel new chat](../_static/images/left-panel-new-chat.png){h=24px}

Validating the dialog will create the new chat.

Creating a chat actually creates a file (shared document) in the tree files.

```{warning}
Currently, the left panel can only discover chat files in the root directory (to avoid
computation issues in large nested tree files), so it only creates chat files in the
root directory.

On the other hand, creating a chat using the menu or the command palette will create
the file in the current directory of the file browser.
```

### Open a chat

There are also several ways to open a chat:

- opening the file from the file browser (double click on it)
- using the commands palette (`Ctrl+Shift+C`) -> _Open a chat_. It opens a dialog to
  type the file path
- from the left panel ![chat icon](../../../packages/jupyter-chat/style/icons/chat.svg){w=24px},
  there is a dropdown listing the chat files, in the root directory only.

```{note}
Opening the chat from the file browser or the command palette will open it in the main
area, like any other document.

Opening a chat from the left panel will open it in the left panel.
```

### Rename a chat

The name of a chat is displayed in its toolbar and in the chat list of the left panel.
By default, it is the name of the file, without its extension.

It can be changed using the _Rename the chat_ button in the chat toolbar. The new name is
stored as a title in the chat file: **the file itself is not renamed**. Leaving the name
empty removes the title, and the name of the file is used again.

Hovering over the name shows the path of the file. To rename the file, use the file browser.

## Chat usage

The chat UI is composed of a list of messages and an input to send new messages.

A message can be edited or deleted by its author, using a dedicated toolbar in the
message.

### Notifications and navigation

If enabled in [settings](#chat-settings), new unread messages generate a notification.

A down arrow in the messages list allow to navigate to the last message. This button is
highlighted if some new messages are unread.

(code-toolbar)=

### Code toolbar

When code is inserted in a message, a toolbar is displayed under the code section (the
options must be set up from the [settings](#chat-settings)).

From this toolbar, the code can be copied to the clipboard:
![code toolbar copy](../_static/images/code-toolbar-copy.png){w=24px}.

If a notebook is opened and visible (and has an active cell), other actions are
available:

- copy the code to a new cell above the active one:
  ![code toolbar cell above](../_static/images/code-toolbar-above.png){w=24px}
- copy the the code to a new cell below the active one:
  ![code toolbar cell below](../_static/images/code-toolbar-below.png){w=24px}
- replace the content of the active cell with the code:
  ![code toolbar cell replace](../_static/images/code-toolbar-replace.png){w=24px}

### Attachments

Files can be attached to the messages using the clip icon next to the send icon in the input.
It opens a Dialog allowing to select and atach files.

Attachments can then be opened by clicking on the preview icon.

### Add a selection to the chat

When the `showSelectionPopup` [setting](#chat-settings) is enabled, selecting text in a
notebook cell or in a file editor displays a small popup next to the end of the
selection, or next to its start if the end is out of view. If both are out of view, scroll
to one of them to display the popup.

Its _Add to chat_ button writes the selection into the input of the current chat: a line
with the path of the file, the id of the cell and the lines, then the selected text in a
code block. If the current chat is hidden, the first visible chat is used. If no chat is
visible, the current one is brought to the front. The selection is added after the text
already typed, and the cursor is left below it, ready for a question. The text can be edited
before it is sent.

The popup is dismissed by clicking one of its buttons, with <kbd>Escape</kbd> or by clicking
elsewhere.

The popup is a toolbar, which can be customized in _Settings > Settings Editor > Selection
popup_ like the
[other toolbars of JupyterLab](https://jupyterlab.readthedocs.io/en/stable/user/interface_customization.html#toolbars):
a button runs any command, for example `notebook:run-in-console` to run the selection in a
console. Give it a `label`: a command with an icon shows only the icon without one.

The inserted text is sent like typed text, so chat commands act on it as on a paste: for
example an `@name` in the selected code mentions that user.

A selection longer than 20,000 characters is not written into the input: the notebook cell
or the file is attached to the message instead (up to 1,000,000 characters; longer
selections are not added). What an assistant reads from an attachment depends on the
assistant: some read the whole saved file.

If no chat is open, the button creates a new chat (an `untitled.chat` file in the
default directory, like the _Create a new chat_ button of the chat panel) and opens it in the chat
panel, with the selection in its input. The chat is not removed afterwards.

The same action is available from the command palette (_Add selection to chat_) as long as
the text is selected, also when the popup is dismissed. It does not require the setting, and
also creates a chat if none is open.

### Chat commands

The chat input includes a command and autocompletion framework triggered by special prefix characters:

- **Emoji completion**: Type a colon (`:`) followed by letters to open the emoji suggestions menu (e.g. `:smile:` 🙂, `:heart:` ❤, `:thinking:` 🤔, `:cool:` 😎). Selecting a command replaces the shortcode with the corresponding emoji.
- **User mentions**: Type `@` to mention collaborators in the chat session. In collaborative sessions, a list of active users appears to easily tag them.
- **Keyboard navigation**: When the suggestions menu is visible, navigate through options using the <kbd>&uparrow;</kbd> and <kbd>&downarrow;</kbd> arrow keys, press <kbd>Enter</kbd> or <kbd>Tab</kbd> to accept the selected command, and press <kbd>Escape</kbd> to dismiss.

(chat-settings)=

## Chat settings

Some jupyterlab settings are available for the chats in the setting panel
(menu `Settings->Settings Editor`), with the entry _Chat_.

These settings includes:

- **sendWithShiftEnter**

  Whether to send a message using Shift-Enter instead of Enter.\
  Default: false

- **renderOwnMessagesAsPlainText**

  Render my messages as plain text.\
  Preserve line breaks and indentation and wrap long lines in your chat messages.\
  Default: false

- **stackMessages**

  Whether or not to stack consecutive messages from same user.\
  Default: true

- **unreadNotifications**

  Whether or not to enable the notifications on unread messages.\
  Default: true

- **enableCodeToolbar**

  Whether or not to enable the code toolbar.\
  Default: true

- **sendTypingNotification**

  Whether or not to let collaborators know that you're typing.\
  Default: true

- **showDeleted**

  Whether or not to display deleted messages in the chat UI.\
  Default: false

- **sendWithSelection**

  Whether to display the button for adding selected text when sending a message.\
  Default: false

- **showSelectionPopup**

  Whether to display a popup with buttons, such as _Add to chat_, over the text selected
  in an editor.\
  Default: false

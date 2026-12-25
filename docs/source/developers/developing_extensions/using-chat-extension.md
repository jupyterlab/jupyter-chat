# Using a chat extension in another extension

The chat extension depends on [jupyter collaboration](https://jupyterlab-realtime-collaboration.readthedocs.io/en/latest/index.html)
to exchange the messages.

As a very brief summary, jupyter collaboration allows jupyterlab users to share a
document in real time, based on
[CRDT](https://en.wikipedia.org/wiki/Conflict-free_replicated_data_type). Any change
made to the document is propagated to all users. These changes can occur from the
frontend or from the backend. The shared document has an object representation in
Typescript (for the frontend) and in Python (for the backend). These representations
can be accessed and used by external extensions.

## Exposed token

`jupyterlab-chat` expose several tokens that allow external extensions to
interact with.

### IChatFactory

This token is composed of:

- `widgetConfig` object, to retrieve and change the current [settings](#chat-settings)
  of all the chats
- `tracker`, a widget tracker that allows to track all the opened chats, and to
  retrieve the current one.

### IWidgetConfig

This token gives access to the [settings](#chat-settings) shared by all the chats,
and to a signal emitted when they change. Assigning to `config` updates the existing
chats as well as the ones opened later.

Some options have no entry in the settings because they are meant to be set by the
extension rather than by the user. `inputPlaceholder` is one of them: an extension
branding the chat around its own assistant can replace the generic placeholder of the
chat input with a plugin.

```ts
const inputPlaceholder: JupyterFrontEndPlugin<void> = {
  id: 'my-extension:input-placeholder',
  description: 'Update the chat input placeholder',
  autoStart: true,
  requires: [IWidgetConfig],
  activate: (app: JupyterFrontEnd, widgetConfig: IWidgetConfig): void => {
    widgetConfig.config = {
      ...widgetConfig.config,
      inputPlaceholder: 'Ask the assistant'
    };
  }
};
```

### IChatPanel

This token is a pointer to the left panel containing chats.\
It can be used to programmatically open chat in the panel for example, or to list the
opened chats.

### IChatCommandRegistry

This token allows external extensions to register custom chat command providers.

Command providers implement the `IChatCommandProvider` interface. They supply completion suggestions based on `inputModel.currentWord` and can handle command execution or pre-submission hooks via `onSubmit(inputModel)`.

```ts
import {
  ChatCommand,
  IChatCommandProvider,
  IChatCommandRegistry,
  IInputModel
} from '@jupyter/chat';
import { JupyterFrontEndPlugin } from '@jupyterlab/application';

class CustomCommandProvider implements IChatCommandProvider {
  public id = 'my-extension:custom-commands';

  async listCommandCompletions(
    inputModel: IInputModel
  ): Promise<ChatCommand[]> {
    const { currentWord } = inputModel;
    if (!currentWord || !currentWord.startsWith('/')) {
      return [];
    }

    const commands: ChatCommand[] = [
      {
        name: '/help',
        description: 'Show help message',
        providerId: this.id,
        replaceWith: ''
      }
    ];

    return commands.filter(cmd => cmd.name.startsWith(currentWord));
  }

  async onSubmit(inputModel: IInputModel): Promise<void> {
    // Optionally inspect inputModel.value or execute actions prior to submission
  }
}

const customCommandsPlugin: JupyterFrontEndPlugin<void> = {
  id: 'my-extension:custom-commands',
  autoStart: true,
  requires: [IChatCommandRegistry],
  activate: (app, registry: IChatCommandRegistry) => {
    registry.addProvider(new CustomCommandProvider());
  }
};
```

(selection-popup-controller)=

### ISelectionPopupController

The popup displayed over the text selected in a notebook cell or in a file editor (see the
`showSelectionPopup` [setting](#chat-settings)) is a JupyterLab toolbar, whose buttons are
commands. An extension adds a button by adding an item to the `SelectionPopup` toolbar, in
the settings schema of its plugin:

```json
{
  "title": "Explain the selection",
  "type": "object",
  "jupyter.lab.toolbars": {
    "SelectionPopup": [
      {
        "name": "my-extension-explain",
        "command": "my-extension:explain",
        "label": "Explain"
      }
    ]
  }
}
```

- `name` must be unique: two items with the same name are merged into one.
- `label` is the text of the button. Without it, a command with an icon is displayed as its
  icon only.

The `ISelectionPopupController` token gives the current selection to the command:

```ts
import {
  addSelectionToInput,
  IChatTracker,
  ISelectionPopupController,
  resolveSelectionDestination
} from '@jupyter/chat';
import {
  JupyterFrontEnd,
  JupyterFrontEndPlugin
} from '@jupyterlab/application';
import { ITranslator } from '@jupyterlab/translation';

const explainPlugin: JupyterFrontEndPlugin<void> = {
  id: 'my-extension:explain',
  autoStart: true,
  requires: [ISelectionPopupController, IChatTracker, ITranslator],
  activate: (
    app: JupyterFrontEnd,
    popup: ISelectionPopupController,
    tracker: IChatTracker,
    translator: ITranslator
  ) => {
    const command = 'my-extension:explain';
    app.commands.addCommand(command, {
      label: 'Explain the selection',
      describedBy: { args: { type: 'object', properties: {} } },
      isEnabled: () => !!popup.context,
      execute: async () => {
        const context = popup.context;
        const input = resolveSelectionDestination(tracker)?.model.input;
        if (!context || !input) {
          return;
        }
        await addSelectionToInput({
          context,
          getInput: () => input,
          translator
        });
        input.value += '\nExplain this code.';
      }
    });
    popup.contextChanged.connect(() =>
      app.commands.notifyCommandChanged(command)
    );
  }
};
```

- `context` is the selection in a file (`type: 'file'`) or in a notebook cell
  (`type: 'notebook'`, with the `id` and the type of the `cell`), or `null` when nothing is
  selected in a visible document. Check it in `execute` too: `commands.execute()` does not
  check `isEnabled`.
- `contextChanged` is emitted when the selection changes. Notify the change of the command
  then, to update its button.
- Use `isVisible` to remove the button when the command does not apply to the selection,
  for example outside of a notebook. The popup is not displayed when it has no button.
- The items are meant to be buttons: a press in the popup leaves the focus in the editor.

`addSelectionToInput` writes the selection into the input as text: a header line and a code
block. Above 20,000 characters it attaches the notebook cell or the file instead, and above
1,000,000 it adds nothing. `resolveSelectionDestination` finds the chat that _Add to chat_
uses. That chat can be hidden.

The token is provided by `jupyterlab-chat-extension`. An extension using it must share
`@jupyter/chat` with the host (`"bundled": false, "singleton": true` in the
`jupyterlab.sharedPackages` section of its `package.json`), otherwise the token of its
own copy of the package may not match the one provided.

## Interact with the chat from the backend

`jupyter_collaboration` provides a websocket server to handle every shared document
on the server side. This websocket server allows to retrieve a shared document.

In addition, when a shared document is created, an event is emitted. We can use that
event to trigger a connection to the shared document.

Here's an example of a server extension that responds to every message received in one
of the chats:

```python
import jupyter_collaboration
import time
import uuid
from functools import partial
from jupyterlab_chat.models import Message
from jupyterlab_chat.ychat import YChat
from jupyter_collaboration.utils import JUPYTER_COLLABORATION_EVENTS_URI
from jupyter_events import EventLogger
from jupyter_server.extension.application import ExtensionApp
from pycrdt import ArrayEvent


if int(jupyter_collaboration.__version__[0]) >= 3:
    COLLAB_VERSION = 3
else:
    COLLAB_VERSION = 2

USER = {
    "username": str(uuid.uuid4()),
    "name": "user",
    "display_name": "User"
}


class MyExtension(ExtensionApp):
    name = "my_extension"
    app_name = "My Extension"
    description = """
    this extension interact with chats
    """

    def initialize(self):
        super().initialize()
        self.event_logger = self.serverapp.web_app.settings["event_logger"]
        self.event_logger.add_listener(
            schema_id=JUPYTER_COLLABORATION_EVENTS_URI,
            listener=self.connect_chat
        )

    async def connect_chat(self, logger: EventLogger, schema_id: str, data: dict) -> None:
        if data["room"].startswith("text:chat:") \
            and data["action"] == "initialize"\
            and data["msg"] == "Room initialized":

            self.log.info(f"Chat server is listening for {data["room"]}")
            chat = await self.get_chat(data["room"])
            callback = partial(self.on_change, chat)
            chat.ymessages.observe(callback)

    async def get_chat(self, room_id: str) -> YChat:
        if COLLAB_VERSION == 3:
            collaboration = self.serverapp.web_app.settings["jupyter_server_ydoc"]
            document = await collaboration.get_document(
                room_id=room_id,
                copy=False
            )
        else:
            collaboration = self.serverapp.web_app.settings["jupyter_collaboration"]
            server = collaboration.ywebsocket_server

            room = await server.get_room(room_id)
            document = room._document
        return document

    def on_change(self, chat: YChat, events: ArrayEvent) -> None:
        for change in events.delta:
            if "insert" not in change.keys():
                continue
            messages = [Message(**m.to_py()) for m in change["insert"]]
            for message in messages:
                if message.sender == USER["username"]:
                    continue
                chat.create_task(
                    self.write_message(
                        chat,
                        f"Received:\n\n- **id**: *{message.id}*:\n\n- **body**: *{message.body}*")
                )

    async def write_message(self, chat: YChat, body: str) -> None:
        bot = chat.get_user_by_name(USER["name"])
        if not bot:
            chat.set_user(USER)
        else:
            USER["username"] = bot["username"]

        chat.add_message({
            "body": body,
            "sender": USER["username"]
        })

```

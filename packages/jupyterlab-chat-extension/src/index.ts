/*
 * Copyright (c) Jupyter Development Team.
 * Distributed under the terms of the Modified BSD License.
 */

import {
  ActiveCellManager,
  AttachmentOpenerRegistry,
  ChatName,
  ChatsInfo,
  IActiveCellManager,
  IAttachment,
  IAttachmentOpenerRegistry,
  IChatCommandRegistry,
  IChatModel,
  IChatPanel,
  IChatTracker,
  IMessageFooterRegistry,
  IMessagePreambleRegistry,
  IChatPlaceholderFactory,
  IChatBodyPlaceholderFactory,
  ISelectionWatcher,
  InputToolbarRegistry,
  MessageFooterRegistry,
  MessagePreambleRegistry,
  SelectionWatcher,
  TRANSLATION_DOMAIN,
  chatIcon,
  readIcon,
  injectAreaArg,
  IInputToolbarRegistryFactory,
  MultiChatPanel
} from '@jupyter/chat';
import { ICollaborativeContentProvider } from '@jupyter/collaborative-drive';
import {
  ILabShell,
  ILayoutRestorer,
  JupyterFrontEnd,
  JupyterFrontEndPlugin
} from '@jupyterlab/application';
import {
  ICommandPalette,
  IThemeManager,
  IToolbarWidgetRegistry,
  InputDialog,
  WidgetTracker,
  createToolbarFactory,
  showErrorMessage
} from '@jupyterlab/apputils';
import { IEditorLanguageRegistry } from '@jupyterlab/codemirror';
import { PathExt } from '@jupyterlab/coreutils';
import { IDefaultFileBrowser } from '@jupyterlab/filebrowser';
import { ILauncher } from '@jupyterlab/launcher';
import { INotebookTracker, NotebookPanel } from '@jupyterlab/notebook';
import { IRenderMimeRegistry } from '@jupyterlab/rendermime';
import { Contents, ServerConnection } from '@jupyterlab/services';
import { ISettingRegistry } from '@jupyterlab/settingregistry';
import { ITranslator, nullTranslator } from '@jupyterlab/translation';
import { editIcon, launchIcon } from '@jupyterlab/ui-components';
import { PromiseDelegate } from '@lumino/coreutils';
import { Widget } from '@lumino/widgets';
import {
  ChatWidgetFactory,
  ChatToolbarFactory,
  CommandIDs,
  IActiveCellManagerToken,
  IChatFactory,
  IChatToolbarFactory,
  ILabChatModel,
  IMultiChatPanel,
  ISelectionWatcherToken,
  IWelcomeMessage,
  IWidgetConfig,
  LabChatModel,
  LabChatModelFactory,
  LabChatPanel,
  TransientChatPanel,
  WidgetConfig,
  YChat,
  CHAT_CONTENT_TYPE,
  chatFileType,
  getChatPath,
  getChatTitleFromContent,
  hasChatServer,
  isCollaborative
} from 'jupyterlab-chat';
import { chatCommandRegistryPlugin } from './chat-commands/plugins';
import { emojiCommandsPlugin } from './chat-commands/providers/emoji';
import { mentionCommandsPlugin } from './chat-commands/providers/user-mention';

const FACTORY = 'Chat';
const CHAT_LIST_UPDATE_INTERVAL = 2000;

const pluginIds = {
  activeCellManager: 'jupyterlab-chat-extension:active-cell-manager',
  attachmentOpenerRegistry: 'jupyterlab-chat-extension:attachment-opener',
  chatCommands: 'jupyterlab-chat-extension:commands',
  chatPanel: 'jupyterlab-chat-extension:chat-panel',
  chatToolbarFactory: 'jupyterlab-chat-extension:toolbar-factory',
  chatTracker: 'jupyterlab-chat-extension:tracker',
  docFactories: 'jupyterlab-chat-extension:factory',
  footerRegistry: 'jupyterlab-chat-extension:footer-registry',
  inputToolbarFactory: 'jupyterlab-chat-extension:input-toolbar-factory',
  preambleRegistry: 'jupyterlab-chat-extension:preamble-registry',
  selectionWatcher: 'jupyterlab-chat-extension:selection-watcher',
  widgetConfig: 'jupyterlab-chat-extension:widget-config'
};

/**
 * Whether a chat model is transient (frontend only, not backed by a file).
 */
function isTransientChat(model: IChatModel | undefined): boolean {
  return model instanceof LabChatModel && model.transient;
}

/**
 * The key identifying a transient chat in the side panel. It is prefixed to not be
 * mistaken for a file path.
 */
function getTransientChatKey(model: IChatModel): string {
  return `transient:${model.id}`;
}

/**
 * The options of `createChatModel`.
 */
type CreateChatModelOptions =
  | {
      /**
       * Create a chat backed by a file (the default).
       */
      transient?: false;
      /**
       * The path of the chat file. If not provided, a new file is created.
       */
      path?: string;
    }
  | {
      /**
       * Create a transient chat, living only in this frontend and never
       * persisted.
       */
      transient: true;
      /**
       * The title of the chat. A default name is used if not provided.
       */
      title?: string;
    };

/**
 * Create a chat model.
 *
 * For a chat backed by a file, collaborative (RTC) mode is decided by the server
 * and published via PageConfig (see `getServerSessionRtcInfo`). When enabled, a
 * collaborative `LabChatModel` backed by a Yjs shared document (via the
 * collaborative content provider) is returned. Otherwise a `LabChatModel` backed
 * by a plain WebSocket is returned.
 *
 * A transient chat has no backend at all, whatever the server mode.
 *
 * @param app - the frontend application.
 * @param collaborativeContentProvider - the collaborative content provider, or
 *   null. Only used for a file chat when the server reports RTC enabled.
 * @param options - the options of the chat to create.
 */
async function createChatModel(
  app: JupyterFrontEnd,
  collaborativeContentProvider: ICollaborativeContentProvider | null,
  options: CreateChatModelOptions = {}
): Promise<MultiChatPanel.IOpenChatArgs> {
  const modelFactory = app.docRegistry.getModelFactory('Chat') as
    | LabChatModelFactory
    | undefined;
  if (!modelFactory) {
    console.error('The chat model factory is not available');
    return {};
  }

  if (options.transient) {
    const chatModel = modelFactory.createNew({ transient: true });
    chatModel.title = options.title;
    // There is nothing to load, the chat gets its ID synchronously.
    chatModel.markDocumentSynced();
    return { model: chatModel, key: getTransientChatKey(chatModel) };
  }

  let path = options.path;
  if (!path) {
    path = (await app.commands.execute(CommandIDs.createChat, {
      inSidePanel: true
    })) as string | undefined;

    if (!path) {
      return {};
    }
  }

  const fileModel = await app.serviceManager.contents.get(path);

  // The server's PageConfig decision is authoritative: only use the
  // collaborative content provider when RTC is enabled this session.
  const collaborative = isCollaborative();
  const contentProvider = collaborative ? collaborativeContentProvider : null;

  const sharedModel = contentProvider?.sharedModelFactory.createNew({
    path: fileModel.path,
    format: fileModel.format,
    contentType: CHAT_CONTENT_TYPE,
    collaborative: true
  }) as YChat | undefined;

  // The LabChatModel initialize a shared model if undefined.
  const chatModel = modelFactory.createNew({ sharedModel });
  chatModel.path = fileModel.path;

  if (contentProvider) {
    // Chats opened in the side panel have no document context, so the provider
    // created above is what tells us when the document has been loaded. Without
    // this the chat would only become usable when the document first becomes
    // clean, which can be a second later (or never).
    const provider = contentProvider.providers.get(
      `${fileModel.format}:${CHAT_CONTENT_TYPE}:${fileModel.path}`
    );
    provider?.ready
      .then(() => chatModel.markDocumentSynced())
      .catch(e => console.error('The chat document failed to load', e));
  } else {
    chatModel.markDocumentSynced();
  }

  return {
    model: chatModel,
    key: fileModel.path
  };
}

/**
 * Show the chat side panel.
 *
 * In Notebook < 7.6, `activateById` collapses a side panel that is already
 * opened (https://github.com/jupyter/notebook/issues/7534). This workaround can
 * be dropped once Notebook >= 7.6 is required.
 *
 * @param app - the frontend application.
 * @param chatPanel - the chat side panel.
 */
async function activateChatPanel(
  app: JupyterFrontEnd,
  chatPanel: MultiChatPanel
): Promise<void> {
  const { NotebookShell } = await import('@jupyter-notebook/application');
  if (app.shell instanceof NotebookShell) {
    const shell = app.shell;
    if (
      shell.leftHandler?.currentWidget?.id !== chatPanel.id ||
      !shell.leftHandler.isVisible
    ) {
      shell.activateById(chatPanel.id);
    }
  } else {
    app.shell.activateById(chatPanel.id);
  }
}

/**
 * Extension providing the attachment opener registry.
 */
const attachmentOpeners: JupyterFrontEndPlugin<IAttachmentOpenerRegistry> = {
  id: pluginIds.attachmentOpenerRegistry,
  description: 'The attachment opener registry.',
  autoStart: true,
  provides: IAttachmentOpenerRegistry,
  activate: (app: JupyterFrontEnd): IAttachmentOpenerRegistry => {
    const attachmentOpenerRegistry = new AttachmentOpenerRegistry();

    // Whether the list of numbers is continuous.
    function isContinuous(numbers: number[]): boolean {
      if (numbers.length <= 1) {
        return true;
      }

      for (let i = 1; i < numbers.length; i++) {
        if (numbers[i] !== numbers[i - 1] + 1) {
          return false;
        }
      }

      return true;
    }

    attachmentOpenerRegistry.set('file', (attachment: IAttachment) => {
      app.commands.execute('docmanager:open', { path: attachment.value });
    });

    attachmentOpenerRegistry.set(
      'notebook',
      async (attachment: IAttachment) => {
        // Reveal the notebook.
        const widget = await app.commands.execute('docmanager:open', {
          path: attachment.value
        });

        // Check if cells are attached.
        if (
          widget &&
          attachment.type === 'notebook' &&
          attachment.cells?.length
        ) {
          const panel = widget as NotebookPanel;
          await panel.context.ready;

          // Get the attached cell indexes in order.
          const cellList = panel.context.model.cells;
          const cellIds = new Set(attachment.cells.map(cell => cell.id));
          const range: number[] = [];
          for (let i = 0; i < cellList.length; i++) {
            if (cellIds.has(cellList.get(i).id)) {
              range.push(i);
            }
          }
          range.sort();

          // Nothing to select (e.g., the notebook changed since the attachment was created).
          if (!range.length) {
            return;
          }

          // Set the first cell as active.
          panel.content.activeCellIndex = range[0];

          // If cells are contiguous, select all of them.
          if (isContinuous(range)) {
            panel.content.extendContiguousSelectionTo(range[range.length - 1]);
          }
        }
      }
    );

    return attachmentOpenerRegistry;
  }
};

/**
 * Extension providing the chat widget config.
 */
const chatConfig: JupyterFrontEndPlugin<IWidgetConfig> = {
  id: pluginIds.widgetConfig,
  description: 'Chat widget configuration.',
  autoStart: true,
  // IChatToolbarFactory is requested (though unused here) so the toolbar-factory
  // plugin activates first and registers the settings transformer for the
  // `docFactories` schema (it declares `jupyter.lab.transform: true` via its
  // `jupyter.lab.toolbars`). Without this ordering, `settingRegistry.load()`
  // below can run before the transformer exists and rejects with
  // "<plugin> has no transformers yet", leaving the config (and the side-panel
  // chat list) unpopulated. This bit RTC-free mode, where the smaller plugin
  // graph made chatConfig win the activation race.
  optional: [ISettingRegistry, IChatToolbarFactory],
  provides: IWidgetConfig,
  activate: (
    app: JupyterFrontEnd,
    settingRegistry: ISettingRegistry | null,
    _chatToolbarFactory: ChatToolbarFactory | null
  ): IWidgetConfig => {
    /**
     * The chat config object.
     */
    const widgetConfig = new WidgetConfig({});

    /**
     * Load the settings for the chat widgets.
     */
    function loadSetting(setting: ISettingRegistry.ISettings): void {
      // Remove the previous directory if it is empty and has changed.
      const previousDirectory = widgetConfig.config.defaultDirectory;
      const currentDirectory = setting.get('defaultDirectory')
        .composite as string;

      if (previousDirectory && previousDirectory !== currentDirectory) {
        app.serviceManager.contents
          .get(previousDirectory)
          .then(contentModel => {
            if (contentModel.content.length === 0) {
              app.serviceManager.contents.delete(previousDirectory).catch(e => {
                // no-op, the directory might not be empty
              });
            }
          })
          .catch(() => {
            // no-op, the directory does not exists.
          });
      }

      // Create the new directory if necessary.
      let directoryCreation: Promise<Contents.IModel | null> =
        Promise.resolve(null);

      if (currentDirectory && previousDirectory !== currentDirectory) {
        directoryCreation = app.serviceManager.contents
          .get(currentDirectory, { content: false })
          .catch(async () => {
            return app.serviceManager.contents
              .newUntitled({
                type: 'directory'
              })
              .then(async contentModel => {
                return app.serviceManager.contents
                  .rename(contentModel.path, currentDirectory)
                  .catch(e => {
                    app.serviceManager.contents.delete(contentModel.path);
                    throw new Error(e);
                  });
              })
              .catch(e => {
                throw new Error(e);
              });
          });
      }

      // Wait for the new directory to be created to update the config, to avoid error
      // trying to read that directory to update the chat list in the side panel.
      directoryCreation.then(() => {
        widgetConfig.config = {
          sendWithShiftEnter: setting.get('sendWithShiftEnter')
            .composite as boolean,
          stackMessages: setting.get('stackMessages').composite as boolean,
          renderOwnMessagesAsPlainText: setting.get(
            'renderOwnMessagesAsPlainText'
          ).composite as boolean,
          unreadNotifications: setting.get('unreadNotifications')
            .composite as boolean,
          enableCodeToolbar: setting.get('enableCodeToolbar')
            .composite as boolean,
          sendTypingNotification: setting.get('sendTypingNotification')
            .composite as boolean,
          showDeleted: setting.get('showDeleted').composite as boolean,
          sendWithSelection: setting.get('sendWithSelection')
            .composite as boolean,
          defaultDirectory: currentDirectory
        };
      });
    }

    if (settingRegistry) {
      // Wait for the application to be restored and
      // for the settings to be loaded
      Promise.all([app.restored, settingRegistry.load(pluginIds.docFactories)])
        .then(([, setting]) => {
          // Read the settings
          loadSetting(setting);

          // Listen for the plugin setting changes
          setting.changed.connect(loadSetting);
        })
        .catch(reason => {
          console.error(
            `Something went wrong when reading the settings.\n${reason}`
          );
        });
    }
    return widgetConfig;
  }
};

/**
 * Plugin providing the shared chat toolbar factory.
 * Both the main area and side panel consume this token so that toolbar items
 * are registered once and every CommandToolbarButton automatically receives
 * the panel area as an arg via `injectAreaArg`.
 */
const chatToolbarFactoryPlugin: JupyterFrontEndPlugin<ChatToolbarFactory | null> =
  {
    id: pluginIds.chatToolbarFactory,
    description: 'The shared chat toolbar factory.',
    autoStart: true,
    provides: IChatToolbarFactory,
    optional: [ISettingRegistry, IToolbarWidgetRegistry, ITranslator],
    activate: (
      app: JupyterFrontEnd,
      settingRegistry: ISettingRegistry | null,
      toolbarRegistry: IToolbarWidgetRegistry | null,
      translator_: ITranslator | null
    ): ChatToolbarFactory | null => {
      if (!settingRegistry || !toolbarRegistry) {
        return null;
      }
      // The chat name, displayed at the beginning of the toolbar.
      toolbarRegistry.addFactory<IChatPanel>(
        FACTORY,
        'chatName',
        panel => new ChatName({ model: panel.model, getTooltip: getChatPath })
      );
      const translator = translator_ ?? nullTranslator;
      return injectAreaArg(
        createToolbarFactory(
          toolbarRegistry,
          settingRegistry,
          FACTORY,
          pluginIds.docFactories,
          translator
        ) as ChatToolbarFactory,
        app.commands
      );
    }
  };

/**
 * Extension registering the chat file type.
 */
const docFactories: JupyterFrontEndPlugin<ChatWidgetFactory> = {
  id: pluginIds.docFactories,
  description: 'Document factories for chat.',
  autoStart: true,
  requires: [IRenderMimeRegistry, IWidgetConfig],
  optional: [
    IActiveCellManagerToken,
    IAttachmentOpenerRegistry,
    IChatCommandRegistry,
    IChatToolbarFactory,
    ICollaborativeContentProvider,
    IDefaultFileBrowser,
    IInputToolbarRegistryFactory,
    IMessageFooterRegistry,
    IMessagePreambleRegistry,
    IChatBodyPlaceholderFactory,
    ISelectionWatcherToken,
    IThemeManager,
    ITranslator,
    IWelcomeMessage
  ],
  provides: IChatFactory,
  activate: (
    app: JupyterFrontEnd,
    rmRegistry: IRenderMimeRegistry,
    widgetConfig: IWidgetConfig,
    activeCellManager: IActiveCellManager | null,
    attachmentOpenerRegistry: IAttachmentOpenerRegistry | null,
    chatCommandRegistry: IChatCommandRegistry | null,
    toolbarFactory: ChatToolbarFactory | null,
    drive: ICollaborativeContentProvider | null,
    filebrowser: IDefaultFileBrowser | null,
    inputToolbarFactory: IInputToolbarRegistryFactory | null,
    messageFooterRegistry: IMessageFooterRegistry | null,
    messagePreambleRegistry: IMessagePreambleRegistry | null,
    chatBodyPlaceholderFactory: IChatBodyPlaceholderFactory | null,
    selectionWatcher: ISelectionWatcher | null,
    themeManager: IThemeManager | null,
    translator_: ITranslator | null,
    welcomeMessage: string | null
  ): ChatWidgetFactory => {
    const translator = translator_ ?? nullTranslator;

    app.docRegistry.addFileType(chatFileType);

    // The server decides whether RTC (collaborative) mode is active this
    // session and publishes the decision via PageConfig. That decision is the
    // single source of truth for `collaborative`: it honors which RTC server
    // extensions are installed AND enabled, plus the jupyter_server_ydoc
    // `disable_rtc` trait. The frontend `drive` provider is only the mechanism
    // used when collaborative.
    const collaborative = isCollaborative();
    if (collaborative !== !!drive) {
      console.warn(
        `jupyterlab-chat: the server reports RTC ${
          collaborative ? 'enabled' : 'disabled'
        }, but the collaborative content provider is ${
          drive ? 'present' : 'absent'
        }. Ensure the frontend and server RTC packages match.`
      );
    }

    // Register the collaborative document factory only in collaborative mode
    // (and only when a provider is available to back it).
    if (collaborative && drive) {
      const chatFactory = () => YChat.create();
      drive.sharedModelFactory.registerDocumentFactory('chat', chatFactory);
    }

    app.serviceManager.ready
      .then(() => {
        const user = app.serviceManager.user.identity;
        // Creating and registering the model factory for our custom DocumentModel
        const modelFactory = new LabChatModelFactory({
          user,
          widgetConfig,
          commands: app.commands,
          translator,
          activeCellManager,
          selectionWatcher,
          documentManager: filebrowser?.model.manager,
          collaborative,
          // No chat WebSocket without the server extension (e.g. JupyterLite).
          serverSettings:
            collaborative || !hasChatServer()
              ? undefined
              : ServerConnection.makeSettings()
        });
        app.docRegistry.addModelFactory(modelFactory);
      })
      .catch(e =>
        console.error('The jupyterlab chat model factory is not initialized', e)
      );

    // Creating the widget factory to register it so the document manager knows about
    // our new DocumentWidget
    const trans = translator.load(TRANSLATION_DOMAIN);
    const widgetFactory = new ChatWidgetFactory({
      name: FACTORY,
      label: trans.__('Chat'),
      modelName: 'chat',
      fileTypes: ['chat'],
      defaultFor: ['chat'],
      themeManager,
      rmRegistry,
      toolbarFactory: toolbarFactory ?? undefined,
      translator,
      chatCommandRegistry: chatCommandRegistry ?? undefined,
      attachmentOpenerRegistry: attachmentOpenerRegistry ?? undefined,
      inputToolbarFactory: inputToolbarFactory ?? undefined,
      messageFooterRegistry: messageFooterRegistry ?? undefined,
      messagePreambleRegistry: messagePreambleRegistry ?? undefined,
      chatBodyPlaceholderFactory: chatBodyPlaceholderFactory ?? undefined,
      welcomeMessage: welcomeMessage ?? undefined,
      collaborative
    });

    // Registering the widget factory
    app.docRegistry.addWidgetFactory(widgetFactory);

    return widgetFactory;
  }
};

/**
 * Extension providing the chat widget tracker.
 */
const chatTracker: JupyterFrontEndPlugin<IChatTracker> = {
  id: pluginIds.chatTracker,
  description: 'The chat widget tracker',
  autoStart: true,
  provides: IChatTracker,
  requires: [IChatFactory],
  optional: [IMultiChatPanel, ILayoutRestorer],
  activate: (
    app: JupyterFrontEnd,
    factory: ChatWidgetFactory,
    chatPanel: MultiChatPanel | null,
    restorer: ILayoutRestorer | null
  ): IChatTracker => {
    // Namespace for the tracker
    const namespace = 'chat';

    // Creating the tracker for the chat widgets.
    const tracker = new WidgetTracker<IChatPanel>({
      namespace
    });

    // Add the widget to the tracker when it's created
    factory.widgetCreated.connect((sender, widget) => {
      // Notify the instance tracker if restore data needs to update.
      widget.context.pathChanged.connect(() => {
        tracker.save(widget);
      });
      tracker.add(widget);

      // Update the 'markAsRead' command status when the unread changed.
      widget.model.unreadChanged.connect(() =>
        app.commands.notifyCommandChanged(CommandIDs.markAsRead)
      );
    });

    // Add the transient chats opened in the main area. They have no document, so
    // they are not saved for restoration.
    factory.transientPanelCreated.connect((_, widget) => {
      tracker.add(widget);
      widget.model.unreadChanged.connect(() =>
        app.commands.notifyCommandChanged(CommandIDs.markAsRead)
      );
    });

    // Add the new opened chat in the tracker.
    chatPanel?.chatOpened.connect((_, widget) => {
      tracker.add(widget);
    });

    // Listen for the file renaming to update the models name.
    app.serviceManager.contents.fileChanged.connect((_sender, change) => {
      if (
        change.type === 'rename' &&
        change.newValue?.path?.endsWith(chatFileType.extensions[0])
      ) {
        // Update the model name from the widget tracker.
        const oldPath = change.oldValue?.path;
        const newPath = change.newValue?.path;
        if (oldPath && newPath && oldPath !== newPath) {
          // Loop on all the model in tracker that have the old path as name.
          let widget = tracker.find(
            widget => getChatPath(widget.model) === oldPath
          );
          while (widget) {
            (widget.model as ILabChatModel).path = newPath;
            tracker.save(widget);
            widget = tracker.find(
              widget => getChatPath(widget.model) === oldPath
            );
          }
        }
      }
    });

    // Handle state restoration.
    if (restorer) {
      // Promise that resolve when the openChat command is ready.
      const openCommandReady = new PromiseDelegate<void>();
      const commandChanged = () => {
        if (app.commands.hasCommand(CommandIDs.openChat)) {
          openCommandReady.resolve();
          app.commands.commandChanged.disconnect(commandChanged);
        }
      };
      app.commands.commandChanged.connect(commandChanged);

      void restorer.restore(tracker, {
        command: CommandIDs.openChat,
        args: widget => ({
          filepath: getChatPath(widget.model) ?? '',
          inSidePanel: widget.area === 'sidebar',
          startup: true
        }),
        name: widget => {
          const area = widget.area ?? 'main';
          return area === 'main'
            ? (getChatPath(widget.model) ?? '')
            : 'sidebar';
        },
        when: openCommandReady.promise
      });
    }

    return tracker;
  }
};

/**
 * Extension providing the commands, menu and laucher.
 */
const chatCommands: JupyterFrontEndPlugin<void> = {
  id: pluginIds.chatCommands,
  description: 'The commands to create or open a chat.',
  autoStart: true,
  requires: [IWidgetConfig, IChatTracker, IChatFactory],
  optional: [
    ICollaborativeContentProvider,
    IMultiChatPanel,
    ICommandPalette,
    IDefaultFileBrowser,
    ILauncher,
    IChatCommandRegistry,
    ITranslator,
    ILabShell
  ],
  activate: (
    app: JupyterFrontEnd,
    widgetConfig: IWidgetConfig,
    tracker: IChatTracker,
    chatFactory: ChatWidgetFactory,
    drive: ICollaborativeContentProvider | null,
    chatPanel: MultiChatPanel | null,
    commandPalette: ICommandPalette | null,
    filebrowser: IDefaultFileBrowser | null,
    launcher: ILauncher | null,
    chatCommandRegistry: IChatCommandRegistry | null,
    translator_: ITranslator | null,
    labShell: ILabShell | null
  ) => {
    const { commands } = app;
    const translator = translator_ ?? nullTranslator;
    const trans = translator.load(TRANSLATION_DOMAIN);

    /**
     * Get the current widget if it is a chat in the main area, or null.
     */
    const getMainChat = (): LabChatPanel | TransientChatPanel | null => {
      const widget = app.shell.currentWidget;
      if (
        widget &&
        (widget instanceof LabChatPanel ||
          widget instanceof TransientChatPanel) &&
        Array.from(app.shell.widgets('main')).includes(widget)
      ) {
        return widget;
      }
      return null;
    };

    /**
     * Open a transient chat in the main area.
     *
     * NOTES: Only available with the JupyterLab shell. The Notebook one displays a
     * single widget in its main area, and ignores the other ones.
     */
    const openTransientInMainArea = (
      shell: ILabShell,
      model: LabChatModel
    ): TransientChatPanel => {
      const widget = chatFactory.createTransientPanel(model);
      shell.add(widget, 'main');
      shell.activateById(widget.id);
      return widget;
    };

    /**
     * Open a transient chat in the side panel.
     */
    const openTransientInSidePanel = async (
      panel: MultiChatPanel,
      model: IChatModel
    ): Promise<Widget | null> => {
      await activateChatPanel(app, panel);
      const widget = panel.open({ model, key: getTransientChatKey(model) });
      panel.updateChatList();
      return widget ?? null;
    };

    /**
     * Command to create a new chat.
     *
     * args:
     *  name -        optional, the name of the chat to create.
     *                Creates an untitled chat if not provided.
     *  inSidePanel - optional (default to false).
     *                Whether to open the chat in side panel or in main area.
     *  isPalette -   optional (default to false).
     *                Whether the command is in commands palette or not.
     */
    commands.addCommand(CommandIDs.createChat, {
      label: args =>
        args.isPalette ? trans.__('Create a new chat') : trans.__('Chat'),
      caption: trans.__('Create a chat'),
      icon: args => (args.isPalette ? undefined : chatIcon),
      describedBy: {
        args: {
          type: 'object',
          properties: {
            name: {
              type: 'string',
              description:
                'The name of the chat to create. Creates an untitled chat if not provided.'
            },
            inSidePanel: {
              type: 'boolean',
              default: false,
              description: 'Whether the chat is created from the side panel.'
            },
            isPalette: {
              type: 'boolean',
              default: false,
              description:
                'Whether the command is invoked from the command palette.'
            },
            path: {
              type: 'string',
              description: 'The directory in which to create the chat file.'
            }
          }
        }
      },
      execute: async (args): Promise<string | undefined> => {
        const inSidePanel: boolean = (args.inSidePanel as boolean) ?? false;
        let targetDirectory: string | undefined = args.path as string;

        // Create new chat file in default dir if created from filebrowser
        // as "Open a chat" dropdown only discovers chat files in default
        // dir. Create new chat in file browser cwd if created from main
        // area (launcher, menu, palette).
        if (targetDirectory === undefined) {
          if (inSidePanel) {
            targetDirectory = widgetConfig.config.defaultDirectory ?? '';
          } else {
            targetDirectory = filebrowser?.model.path ?? '';
          }
        }

        const name: string = (args.name as string) ?? '';
        let filepath = '';
        if (name) {
          if (name.endsWith(chatFileType.extensions[0])) {
            filepath = name;
          } else {
            filepath = `${name}${chatFileType.extensions[0]}`;
          }
          filepath = PathExt.join(targetDirectory, filepath);
        }

        let fileExist = true;
        if (filepath) {
          await app.serviceManager.contents
            .get(filepath, { content: false })
            .catch(() => {
              fileExist = false;
            });
        } else {
          fileExist = false;
        }

        // Create a new file if it does not exists
        if (!fileExist) {
          // Create a new untitled chat.
          let model: Contents.IModel | null =
            await app.serviceManager.contents.newUntitled({
              path: targetDirectory,
              type: 'file',
              ext: chatFileType.extensions[0]
            });
          // Rename it if a name has been provided.
          if (filepath) {
            model = await app.serviceManager.contents.rename(
              model.path,
              filepath
            );
          }

          if (!model) {
            showErrorMessage(
              trans.__('Error creating a chat'),
              trans.__('An error occurred while creating the chat')
            );
            return;
          }
          filepath = model.path;
        }

        return filepath;
      }
    });

    commands.addCommand(CommandIDs.createAndOpen, {
      label: args =>
        args.isPalette ? trans.__('Create a new chat') : trans.__('Chat'),
      caption: trans.__('Create a chat and open it'),
      icon: args => (args.isPalette ? undefined : chatIcon),
      describedBy: {
        args: {
          type: 'object',
          properties: {
            name: {
              type: 'string',
              description:
                'The name of the chat to create. Creates an untitled chat if not provided.'
            },
            inSidePanel: {
              type: 'boolean',
              default: false,
              description: 'Whether to open the chat in the side panel.'
            },
            isPalette: {
              type: 'boolean',
              default: false,
              description:
                'Whether the command is invoked from the command palette.'
            },
            path: {
              type: 'string',
              description: 'The directory in which to create the chat file.'
            }
          }
        }
      },
      execute: async (args): Promise<Widget | null> => {
        const inSidePanel: boolean = (args.inSidePanel as boolean) ?? false;
        const filepath = await commands.execute(CommandIDs.createChat, args);

        if (commands.hasCommand(CommandIDs.openChat)) {
          return commands.execute(CommandIDs.openChat, {
            filepath,
            inSidePanel
          });
        } else {
          const widget = await commands.execute('docmanager:open', {
            // TODO: support JCollab v3 by optionally prefixing 'RTC:'
            path: `${filepath}`,
            factory: FACTORY
          });
          return widget ?? null;
        }
      }
    });

    /**
     * Command to create a transient chat, not backed by a file, and open it. Its
     * content is lost when it is closed.
     *
     * It opens in the side panel by default. The main area is only available with the
     * JupyterLab shell.
     *
     * Returns the chat widget, or null if the chat could not be created.
     */
    if (chatPanel || labShell) {
      commands.addCommand(CommandIDs.createTransientChat, {
        label: args =>
          args.isPalette
            ? trans.__('Create a new transient chat')
            : trans.__('Transient chat'),
        caption: trans.__(
          'Create a chat that is not saved, and is lost when closed'
        ),
        icon: args => (args.isPalette ? undefined : chatIcon),
        describedBy: {
          args: {
            type: 'object',
            properties: {
              name: {
                type: 'string',
                description:
                  'The name of the chat. A default name is used if not provided.'
              },
              inSidePanel: {
                type: 'boolean',
                default: true,
                description:
                  'Whether to open the chat in the side panel or in the main area.'
              },
              isPalette: {
                type: 'boolean',
                default: false,
                description:
                  'Whether the command is invoked from the command palette.'
              }
            }
          }
        },
        execute: async (args): Promise<Widget | null> => {
          const inSidePanel: boolean = (args.inSidePanel as boolean) ?? true;
          const { model } = await createChatModel(app, drive, {
            transient: true,
            title: args.name as string | undefined
          });
          if (!model) {
            return null;
          }

          // Remove the chat from the side panel list once closed.
          model.disposed.connect(() => chatPanel?.updateChatList());

          if (labShell && (!inSidePanel || !chatPanel)) {
            return openTransientInMainArea(labShell, model as LabChatModel);
          }
          return chatPanel ? openTransientInSidePanel(chatPanel, model) : null;
        }
      });

      commandPalette?.addItem({
        category: trans.__('Chat'),
        command: CommandIDs.createTransientChat,
        args: { isPalette: true }
      });
    }

    const createChatInFolder = 'jupyterlab-chat:create-in-folder';
    commands.addCommand(createChatInFolder, {
      label: trans.__('New Chat'),
      icon: chatIcon,
      describedBy: {
        args: {
          type: 'object',
          properties: {}
        }
      },
      execute: () => {
        const selected = filebrowser?.selectedItems().next().value;
        const path =
          selected?.type === 'directory'
            ? selected.path
            : (filebrowser?.model.path ?? '');
        return commands.execute(CommandIDs.createAndOpen, { path });
      }
    });

    /*
     * Command to move a chat between the main area and the side panel.
     * The direction is determined by the 'area' arg passed from the toolbar factory.
     */
    commands.addCommand(CommandIDs.moveChat, {
      icon: launchIcon,
      caption: args =>
        (args.area as string) === 'sidebar'
          ? trans.__('Move the chat to the main area')
          : trans.__('Move the chat to the side panel'),
      describedBy: {
        args: {
          type: 'object',
          properties: {
            area: {
              type: 'string',
              description: 'The area of the chat panel (main or sidebar).'
            }
          }
        }
      },
      isEnabled: args => {
        if ((args.area as string) === 'sidebar' && !!chatPanel) {
          const model = chatPanel.current?.model;
          if (isTransientChat(model)) {
            return !!labShell;
          }
          return !!model && !!getChatPath(model);
        }
        const widget = getMainChat();
        return widget instanceof TransientChatPanel ? !!chatPanel : !!widget;
      },
      execute: async args => {
        if ((args.area as string) === 'sidebar' && !!chatPanel) {
          // Move from side panel to main area.
          const current = chatPanel.current;
          if (!current) {
            return;
          }
          const { model, chatKey } = current;
          if (isTransientChat(model)) {
            // There is no file to open again, move the model itself.
            if (labShell) {
              chatPanel.unsetLoadedModel(chatKey, false);
              openTransientInMainArea(labShell, model as LabChatModel);
              chatPanel.updateChatList();
            }
            return;
          }
          const path = getChatPath(model);
          if (!path) {
            return;
          }
          try {
            const widget = await commands.execute(CommandIDs.openChat, {
              filepath: path
            });
            if (widget !== null) {
              chatPanel.unsetLoadedModel(path);
            }
          } catch (e) {
            console.error(`Error moving chat to main area`, e);
          }
        } else {
          // Move from main area to side panel.
          const widget = getMainChat();
          if (!widget) {
            console.error(
              `The command '${CommandIDs.moveChat}' should be executed from the toolbar button only`
            );
            return;
          }
          if (widget instanceof TransientChatPanel) {
            // There is no file to open again, move the model itself.
            if (chatPanel) {
              await openTransientInSidePanel(chatPanel, widget.releaseModel());
            }
            return;
          }
          // Remove potential drive prefix.
          const filepath = widget.context.path.split(':').pop();
          commands.execute(CommandIDs.openChat, {
            filepath,
            inSidePanel: true
          });
          widget.dispose();
        }
      }
    });

    // The command to mark the chat as read.
    commands.addCommand(CommandIDs.markAsRead, {
      caption: trans.__('Mark chat as read'),
      icon: readIcon,
      describedBy: {
        args: {
          type: 'object',
          properties: {
            area: {
              type: 'string',
              description: 'The area of the chat panel (main or sidebar).'
            }
          }
        }
      },
      isEnabled: args => {
        if ((args.area as string) === 'sidebar') {
          return (chatPanel?.current?.model.unreadMessages.length ?? 0) > 0;
        }
        return (getMainChat()?.model.unreadMessages.length ?? 0) > 0;
      },
      execute: async args => {
        if ((args.area as string) === 'sidebar') {
          if (chatPanel?.current) {
            chatPanel.current.model.unreadMessages = [];
          }
          return;
        }
        const widget = getMainChat();
        if (!widget) {
          console.error(
            `The command '${CommandIDs.markAsRead}' should be executed from the toolbar button only`
          );
          return;
        }
        widget.model.unreadMessages = [];
      }
    });

    // Update the 'markAsRead' command status when the current widget changes.
    tracker.currentChanged.connect(() => {
      commands.notifyCommandChanged(CommandIDs.markAsRead);
    });

    // Update the 'markAsRead' command status when a side panel chat is opened
    // or its unread count changes, and the 'moveChat' one when a side panel
    // chat is opened.
    chatPanel?.chatOpened.connect((_, panel) => {
      commands.notifyCommandChanged(CommandIDs.markAsRead);
      commands.notifyCommandChanged(CommandIDs.moveChat);
      panel.model.unreadChanged?.connect(() => {
        commands.notifyCommandChanged(CommandIDs.markAsRead);
      });
    });

    app.serviceManager.ready
      .then(() => {
        /*
         * Command to open a chat.
         */
        commands.addCommand(CommandIDs.openChat, {
          label: trans.__('Open a chat'),
          describedBy: {
            args: {
              type: 'object',
              properties: {
                filepath: {
                  type: 'string',
                  description: 'The path of the chat file to open.'
                },
                inSidePanel: {
                  type: 'boolean',
                  default: false,
                  description: 'Whether to open the chat in the side panel.'
                },
                startup: {
                  type: 'boolean',
                  default: false,
                  description:
                    'Whether the command is called during startup restoration.'
                }
              }
            }
          },
          execute: async (args): Promise<Widget | null> => {
            const inSidePanel: boolean = (args.inSidePanel as boolean) ?? false;
            const startup: boolean = (args.startup as boolean) ?? false;
            let filepath: string | null = (args.filepath as string) ?? null;
            if (filepath === null) {
              filepath = (
                await InputDialog.getText({
                  label: trans.__('File path'),
                  placeholder: trans.__('/path/to/the/chat/file'),
                  title: trans.__('Path of the chat')
                })
              ).value;
            }

            if (!filepath) {
              return null;
            }

            let fileExist = true;
            await app.serviceManager.contents
              .get(filepath, { content: false })
              .catch(() => {
                fileExist = false;
              });

            if (!fileExist) {
              if (startup) {
                console.warn(
                  `Chat file '${filepath}' not found during startup restoration`
                );
              } else {
                showErrorMessage(
                  trans.__('Error opening chat'),
                  trans.__("'%1' is not a valid path", filepath)
                );
              }
              return null;
            }

            if (inSidePanel && chatPanel) {
              // The chat is opened in the chat panel, ensure the chat panel is opened.
              await activateChatPanel(app, chatPanel);

              if (chatPanel.openIfLoaded(filepath)) {
                return chatPanel.current ?? null;
              }

              const openChatArgs = await createChatModel(app, drive, {
                path: filepath
              });

              // Add a chat widget to the side panel.
              chatPanel.open(openChatArgs);
            } else {
              // Open in the main area (works in both collaborative and WS mode).
              const widget = commands.execute('docmanager:open', {
                path: `${filepath}`,
                factory: FACTORY
              });
              return widget ?? null;
            }
            return null;
          }
        });

        // Add the command to the palette
        if (commandPalette) {
          commandPalette.addItem({
            category: trans.__('Chat'),
            command: CommandIDs.openChat
          });
        }
      })
      .catch(e =>
        console.error('The command to open a chat is not initialized\n', e)
      );

    /**
     * Get the model of the chat to rename: the chat displayed in the side panel
     * or in the main area, depending on the area, or the current chat if the
     * area is not provided.
     */
    const getChatToRename = (area?: string): ILabChatModel | null => {
      let model: IChatModel | undefined;
      if (area === 'sidebar') {
        model = chatPanel?.current?.model;
      } else if (area === 'main') {
        model = getMainChat()?.model;
      } else {
        model = tracker.currentWidget?.model;
      }
      return model && 'title' in model ? (model as ILabChatModel) : null;
    };

    // Command to rename a chat, by setting its title. The chat file is not
    // renamed, this can be done from the file browser.
    commands.addCommand(CommandIDs.renameChat, {
      label: args => (args.area ? '' : trans.__('Rename chat')),
      caption: trans.__('Rename the chat'),
      icon: editIcon,
      describedBy: {
        args: {
          type: 'object',
          properties: {
            area: {
              type: 'string',
              description:
                'The area of the chat panel (main or sidebar). Uses the current chat if not provided.'
            },
            name: {
              type: 'string',
              description:
                'The new name of the chat, stored as its title. An empty name removes the title. Prompts the user if not provided.'
            }
          }
        }
      },
      isEnabled: args => getChatToRename(args.area as string) !== null,
      execute: async args => {
        const model = getChatToRename(args.area as string);
        if (!model) {
          return;
        }
        let name = args.name as string | undefined;
        if (name === undefined) {
          const result = await InputDialog.getText({
            title: trans.__('Rename Chat'),
            text: model.name,
            placeholder: isTransientChat(model)
              ? trans.__('Leave empty to use the default name')
              : trans.__('Leave empty to use the file name')
          });
          if (!result.button.accept) {
            return;
          }
          name = result.value ?? '';
        }
        await model.ready;
        model.title = name;
      }
    });

    // Update the 'renameChat' command status when the current widget changes or
    // a side panel chat is opened.
    tracker.currentChanged.connect(() => {
      commands.notifyCommandChanged(CommandIDs.renameChat);
    });
    chatPanel?.chatOpened.connect(() => {
      commands.notifyCommandChanged(CommandIDs.renameChat);
    });

    // The command to focus the input of the current chat widget.
    commands.addCommand(CommandIDs.focusInput, {
      caption: trans.__('Focus the input of the current chat widget'),
      describedBy: {
        args: {
          type: 'object',
          properties: {}
        }
      },
      isEnabled: () => tracker.currentWidget !== null,
      execute: () => {
        const widget = tracker.currentWidget;
        if (widget) {
          if (widget.area === 'sidebar' && chatPanel) {
            // The chat is the side panel.
            app.shell.activateById(chatPanel.id);
            chatPanel.openIfLoaded(getChatPath(widget.model) ?? '');
          } else {
            // The chat is in the main area.
            app.shell.activateById(widget.id);
          }
          widget.model.input.focus();
        }
      }
    });

    // Add the command to the palette
    if (commandPalette) {
      commandPalette.addItem({
        category: trans.__('Chat'),
        command: CommandIDs.createAndOpen,
        args: { isPalette: true }
      });
      commandPalette.addItem({
        category: trans.__('Chat'),
        command: CommandIDs.renameChat
      });
    }

    // Add the create command to the launcher
    if (launcher) {
      launcher.add({
        command: CommandIDs.createAndOpen,
        category: trans.__('Other')
      });
    }

    // Command to open a chat and send a message into it.
    commands.addCommand(CommandIDs.openWithMessage, {
      label: trans.__('Open chat with message'),
      caption: trans.__('Open a chat and send a message'),
      describedBy: {
        args: {
          type: 'object',
          properties: {
            name: {
              type: 'string',
              description: 'The name of the chat to open or create.'
            },
            path: {
              type: 'string',
              description: 'The directory in which to create the chat file.'
            },
            inSidePanel: {
              type: 'boolean',
              default: false,
              description: 'Whether to open the chat in the side panel.'
            },
            input: {
              type: 'string',
              default: '',
              description: 'The message to set in the chat input.'
            },
            autoSend: {
              type: 'boolean',
              default: false,
              description: 'Whether to automatically send the message.'
            }
          }
        }
      },
      execute: async args => {
        const name = args.name as string | undefined;
        const path = args.path as string | undefined;
        const inSidePanel = (args.inSidePanel as boolean) ?? false;
        const input = (args.input as string) ?? '';
        const autoSend = (args.autoSend as boolean) ?? false;

        const widget = await commands.execute(CommandIDs.createAndOpen, {
          name,
          path,
          inSidePanel
        });

        // Resolve the model from either the widget or the side panel
        const model =
          widget instanceof LabChatPanel
            ? widget.model
            : inSidePanel && chatPanel?.current
              ? chatPanel.current.model
              : null;

        if (model && input.trim()) {
          await model.ready;
          model.input.value = input;
          if (autoSend) {
            if (chatCommandRegistry) {
              await chatCommandRegistry.onSubmit(model.input);
            }
            model.input.send(model.input.value);
          } else {
            model.input.focus();
          }
        }

        return widget;
      }
    });
  }
};

/*
 * Extension providing a multi-chat side panel.
 */
const chatPanel: JupyterFrontEndPlugin<MultiChatPanel> = {
  id: pluginIds.chatPanel,
  description: 'The chat panel widget.',
  autoStart: true,
  provides: IMultiChatPanel,
  requires: [IWidgetConfig, IRenderMimeRegistry],
  optional: [
    ICollaborativeContentProvider,
    IAttachmentOpenerRegistry,
    IChatCommandRegistry,
    IChatToolbarFactory,
    IInputToolbarRegistryFactory,
    ILayoutRestorer,
    IMessageFooterRegistry,
    IMessagePreambleRegistry,
    IChatPlaceholderFactory,
    IChatBodyPlaceholderFactory,
    IThemeManager,
    ITranslator,
    IWelcomeMessage
  ],
  activate: (
    app: JupyterFrontEnd,
    widgetConfig: IWidgetConfig,
    rmRegistry: IRenderMimeRegistry,
    drive: ICollaborativeContentProvider | null,
    attachmentOpenerRegistry: IAttachmentOpenerRegistry | null,
    chatCommandRegistry: IChatCommandRegistry | null,
    chatToolbarFactory: ChatToolbarFactory | null,
    inputToolbarFactory: IInputToolbarRegistryFactory | null,
    restorer: ILayoutRestorer | null,
    messageFooterRegistry: IMessageFooterRegistry | null,
    messagePreambleRegistry: IMessagePreambleRegistry | null,
    placeholderFactory: IChatPlaceholderFactory | null,
    chatBodyPlaceholderFactory: IChatBodyPlaceholderFactory | null,
    themeManager: IThemeManager | null,
    translator_: ITranslator | null,
    welcomeMessage: string | null
  ): MultiChatPanel => {
    const { serviceManager } = app;
    const translator = translator_ ?? nullTranslator;
    const trans = translator.load(TRANSLATION_DOMAIN);

    const chatFileExtension = chatFileType.extensions[0];

    // The titles read from the chat files, cached by path with the file's last
    // modification time, to avoid reading again the files that did not change.
    const titlesCache = new Map<
      string,
      { lastModified: string; title: string | undefined }
    >();

    // Get the title of a chat file (stored in its metadata), using the cache.
    const getTitle = async (
      file: Contents.IModel
    ): Promise<string | undefined> => {
      // Avoid getting content from opened chat.
      const loaded = chatPanel.getLoadedModel(file.path);
      if (loaded && 'title' in loaded) {
        return (loaded as ILabChatModel).title;
      }
      // Check for cache.
      const cached = titlesCache.get(file.path);
      if (cached && cached.lastModified === file.last_modified) {
        return cached.title;
      }
      // Load the file content to get the title.
      try {
        const model = await serviceManager.contents.get(file.path, {
          content: true,
          type: 'file',
          format: 'text'
        });
        const title = getChatTitleFromContent(model.content);
        titlesCache.set(file.path, {
          lastModified: file.last_modified,
          title
        });
        return title;
      } catch (e) {
        // Not cached, to retry on the next update.
        console.warn(`Cannot read the title of the chat '${file.path}'`, e);
        return undefined;
      }
    };

    // Get the chats in default directory, mapping their paths to their names
    // (their title if they have one, or their file name otherwise) and their
    // paths as tooltip. The transient chats loaded in the panel are also listed.
    const getChatNames = async () => {
      const dirContents = await serviceManager.contents.get(
        widgetConfig.config.defaultDirectory ?? '',
        { content: true }
      );
      const files = (dirContents.content as Contents.IModel[]).filter(
        file =>
          (file.type === 'file' || file.type === CHAT_CONTENT_TYPE) &&
          file.name.endsWith(chatFileExtension)
      );

      // Drop the cached titles of the files that are no longer listed.
      const paths = new Set(files.map(file => file.path));
      for (const path of titlesCache.keys()) {
        if (!paths.has(path)) {
          titlesCache.delete(path);
        }
      }

      const names: ChatsInfo = {};
      await Promise.all(
        files.map(async file => {
          names[file.path] = {
            name:
              (await getTitle(file)) ??
              file.name.replace(chatFileExtension, ''),
            tooltip: file.path
          };
        })
      );

      // Transient chats exist only while they are loaded in the panel.
      for (const key of chatPanel.getLoadedModelKeys()) {
        const model = chatPanel.getLoadedModel(key);
        if (model && isTransientChat(model)) {
          names[key] = {
            name: model.name,
            tooltip: trans.__('Transient chat, not saved')
          };
        }
      }
      return names;
    };

    const chatPanel = new MultiChatPanel({
      rmRegistry,
      themeManager,
      translator,
      getChatNames,
      createModel: async (path?: string) => {
        return createChatModel(app, drive, { path });
      },
      chatCommandRegistry: chatCommandRegistry ?? undefined,
      attachmentOpenerRegistry: attachmentOpenerRegistry ?? undefined,
      inputToolbarFactory: inputToolbarFactory ?? undefined,
      messageFooterRegistry: messageFooterRegistry ?? undefined,
      messagePreambleRegistry: messagePreambleRegistry ?? undefined,
      welcomeMessage: welcomeMessage ?? undefined,
      placeholderFactory: placeholderFactory ?? undefined,
      chatBodyPlaceholderFactory: chatBodyPlaceholderFactory ?? undefined,
      chatToolbarFactory: chatToolbarFactory ?? undefined
    });
    chatPanel.id = 'JupyterlabChat:sidepanel';

    // Update available chats when default directory changed.
    widgetConfig.configChanged.connect((_, config) => {
      if (config.defaultDirectory !== undefined) {
        chatPanel.updateChatList();
      }
    });

    // Listen for the file changes to update the chat list.
    serviceManager.contents.fileChanged.connect((_sender, change) => {
      if (change.type === 'delete') {
        chatPanel.updateChatList();
        if (change.oldValue?.path) {
          // Dispose of the model if the chat is loaded in the side panel.
          chatPanel.unsetLoadedModel(change.oldValue.path);
        }
      }
      // A saved file may have a new title.
      const updateActions = ['new', 'rename', 'save'];
      if (
        updateActions.includes(change.type) &&
        change.newValue?.path?.endsWith(chatFileType.extensions[0])
      ) {
        chatPanel.updateChatList();
        // Update the path and the key of the chat if it is loaded in the side
        // panel and its file is renamed. Its name follows the model name.
        // The path must be updated here, since a loaded chat which is not
        // displayed has no widget in the tracker.
        const oldPath = change.oldValue?.path;
        const newPath = change.newValue?.path;
        if (oldPath && newPath && oldPath !== newPath) {
          const model = chatPanel.getLoadedModel(oldPath);
          if (model && getChatPath(model) !== undefined) {
            (model as ILabChatModel).path = newPath;
          }
          chatPanel.updateLoadedChat(oldPath, newPath);
        }
      }
    });

    app.shell.add(chatPanel, 'left', {
      rank: 2000
    });

    if (restorer) {
      restorer.add(chatPanel, 'jupyter-chat');
    }

    /**
     * Update the chat list when panel is visible, to handle chats creation/deletion
     *  without event.
     */
    let getChatsListInterval: number | undefined;
    chatPanel.visibilityChanged.connect((_, visible) => {
      window.clearInterval(getChatsListInterval);
      if (visible) {
        getChatsListInterval = window.setInterval(
          chatPanel.updateChatList,
          CHAT_LIST_UPDATE_INTERVAL
        );
      }
    });

    return chatPanel;
  }
};

/**
 * Extension providing the active cell manager.
 */
const activeCellManager: JupyterFrontEndPlugin<IActiveCellManager> = {
  id: pluginIds.activeCellManager,
  description: 'The active cell manager plugin.',
  autoStart: true,
  requires: [INotebookTracker],
  provides: IActiveCellManagerToken,
  activate: (
    app: JupyterFrontEnd,
    notebookTracker: INotebookTracker
  ): IActiveCellManager => {
    return new ActiveCellManager({
      tracker: notebookTracker,
      shell: app.shell
    });
  }
};

/**
 * Extension providing the selection watcher.
 */
const selectionWatcher: JupyterFrontEndPlugin<ISelectionWatcher> = {
  id: pluginIds.selectionWatcher,
  description: 'The selection watcher plugin.',
  autoStart: true,
  provides: ISelectionWatcherToken,
  optional: [IEditorLanguageRegistry],
  activate: (
    app: JupyterFrontEnd,
    languages: IEditorLanguageRegistry | null
  ): ISelectionWatcher => {
    return new SelectionWatcher({
      shell: app.shell,
      languages: languages ?? undefined
    });
  }
};

/**
 * Extension providing the input toolbar registry.
 */
const inputToolbarFactory: JupyterFrontEndPlugin<IInputToolbarRegistryFactory> =
  {
    id: pluginIds.inputToolbarFactory,
    description: 'The input toolbar registry plugin.',
    autoStart: true,
    provides: IInputToolbarRegistryFactory,
    activate: (app: JupyterFrontEnd): IInputToolbarRegistryFactory => {
      return {
        create() {
          return InputToolbarRegistry.defaultToolbarRegistry();
        }
      };
    }
  };

/**
 * Extension providing the message footer registry.
 */
const footerRegistry: JupyterFrontEndPlugin<IMessageFooterRegistry> = {
  id: pluginIds.footerRegistry,
  description: 'The footer registry plugin.',
  autoStart: true,
  provides: IMessageFooterRegistry,
  activate: (app: JupyterFrontEnd): IMessageFooterRegistry => {
    return new MessageFooterRegistry();
  }
};

/**
 * Extension providing the message preamble registry.
 */
const preambleRegistry: JupyterFrontEndPlugin<IMessagePreambleRegistry> = {
  id: pluginIds.preambleRegistry,
  description: 'The preamble registry plugin.',
  autoStart: true,
  provides: IMessagePreambleRegistry,
  activate: (): IMessagePreambleRegistry => {
    return new MessagePreambleRegistry();
  }
};

export default [
  activeCellManager,
  attachmentOpeners,
  chatConfig,
  chatCommands,
  chatCommandRegistryPlugin,
  chatPanel,
  chatToolbarFactoryPlugin,
  chatTracker,
  docFactories,
  footerRegistry,
  inputToolbarFactory,
  preambleRegistry,
  selectionWatcher,
  emojiCommandsPlugin,
  mentionCommandsPlugin
];

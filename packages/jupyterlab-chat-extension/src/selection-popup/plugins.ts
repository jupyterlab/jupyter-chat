/*
 * Copyright (c) Jupyter Development Team.
 * Distributed under the terms of the Modified BSD License.
 */

import {
  IChatModel,
  IChatTracker,
  IInputModel,
  ISelectionPopupController,
  ISelectionWatcher,
  MultiChatPanel,
  SelectionContext,
  SelectionPopupController,
  TRANSLATION_DOMAIN,
  addSelectionToInput,
  chatIcon,
  resolveSelectionDestination
} from '@jupyter/chat';
import { JupyterFrontEndPlugin } from '@jupyterlab/application';
import {
  ICommandPalette,
  IToolbarWidgetRegistry,
  Notification,
  createToolbarFactory
} from '@jupyterlab/apputils';
import { ISettingRegistry } from '@jupyterlab/settingregistry';
import { ITranslator, nullTranslator } from '@jupyterlab/translation';
import {
  CommandIDs,
  IMultiChatPanel,
  ISelectionWatcherToken,
  IWidgetConfig
} from 'jupyterlab-chat';

/**
 * The name of the toolbar of the popup, in `jupyter.lab.toolbars`.
 */
const SELECTION_POPUP_FACTORY = 'SelectionPopup';

/**
 * Extension showing a toolbar in a popup over an editor selection, and the
 * command to add the selection to a chat.
 */
export const selectionPopupPlugin: JupyterFrontEndPlugin<ISelectionPopupController> =
  {
    // The items of the toolbar are in the settings of this plugin.
    id: 'jupyterlab-chat-extension:selection-popup',
    description: 'The popup displaying commands over an editor selection.',
    autoStart: true,
    requires: [ISelectionWatcherToken, IWidgetConfig],
    optional: [
      IChatTracker,
      IMultiChatPanel,
      ISettingRegistry,
      IToolbarWidgetRegistry,
      ICommandPalette,
      ITranslator
    ],
    provides: ISelectionPopupController,
    activate: (
      app,
      watcher: ISelectionWatcher,
      widgetConfig: IWidgetConfig,
      tracker: IChatTracker | null,
      chatPanel: MultiChatPanel | null,
      settingRegistry: ISettingRegistry | null,
      toolbarRegistry: IToolbarWidgetRegistry | null,
      palette: ICommandPalette | null,
      translator_: ITranslator | null
    ): ISelectionPopupController => {
      const translator = translator_ ?? nullTranslator;
      const trans = translator.load(TRANSLATION_DOMAIN);

      const controller = new SelectionPopupController({
        shell: app.shell,
        watcher,
        toolbarFactory:
          settingRegistry && toolbarRegistry
            ? createToolbarFactory(
                toolbarRegistry,
                settingRegistry,
                SELECTION_POPUP_FACTORY,
                selectionPopupPlugin.id,
                translator
              )
            : undefined,
        translator
      });
      const updateEnabled = () => {
        // The setting is `undefined` until the settings are loaded.
        controller.enabled = widgetConfig.config.showSelectionPopup ?? false;
      };
      widgetConfig.configChanged.connect(updateEnabled);
      updateEnabled();

      // Open a chat in the side panel when there is none. A chat in the main
      // area would hide the document the selection is in.
      const createChat = async (): Promise<IChatModel | null> => {
        // The command that opens a chat in the side panel is registered late.
        if (!app.commands.hasCommand(CommandIDs.openChat)) {
          return null;
        }
        await app.commands.execute(CommandIDs.createAndOpen, {
          inSidePanel: true
        });
        return chatPanel?.current?.model ?? null;
      };
      // One chat at a time: a second trigger shares the first.
      let opening: Promise<IChatModel | null> | null = null;
      const openNewChat = () =>
        (opening ??= createChat().finally(() => {
          opening = null;
        }));

      const getDestination = () =>
        tracker ? resolveSelectionDestination(tracker) : null;
      const canOpenChat = !!tracker && !!chatPanel;

      // Reveal the chat to write to, or open one. The user is told if none opens.
      const getInput = async (): Promise<IInputModel | null> => {
        const destination = getDestination();
        if (destination) {
          if (!destination.isVisible) {
            // A chat in the side panel is shown by activating the panel.
            app.shell.activateById(
              destination.area === 'sidebar' && chatPanel
                ? chatPanel.id
                : destination.id
            );
          }
          return destination.model.input;
        }
        try {
          const model = await openNewChat();
          // Wait for the chat to be ready before writing to its input.
          // Not in `openNewChat`: a chat closed before is never ready.
          await model?.ready;
          if (model) {
            return model.input;
          }
        } catch (e) {
          console.error('Failed to open a new chat', e);
        }
        Notification.error(
          trans.__('No chat could be opened: the selection was not added.'),
          { autoClose: 5000 }
        );
        return null;
      };

      // The selection the command can add now, or `null`.
      const getContext = (): SelectionContext | null =>
        canOpenChat || getDestination() ? controller.context : null;

      app.commands.addCommand(CommandIDs.addToChat, {
        label: trans.__('Add selection to chat'),
        caption: trans.__('Add the editor selection to a chat input'),
        icon: args => (args.toolbar ? chatIcon : undefined),
        describedBy: {
          args: {
            type: 'object',
            properties: {
              toolbar: {
                type: 'boolean',
                description: trans.__(
                  'Whether the command is executed from a toolbar'
                )
              }
            }
          }
        },
        isEnabled: () => !!getContext(),
        execute: async () => {
          // `execute()` does not check `isEnabled`, and a button can be late on
          // the selection.
          const context = getContext();
          if (!context) {
            return;
          }
          controller.dismiss();
          await addSelectionToInput({
            context,
            getInput,
            translator
          });
        }
      });
      const refresh = () =>
        app.commands.notifyCommandChanged(CommandIDs.addToChat);
      controller.contextChanged.connect(refresh);
      tracker?.currentChanged.connect(refresh);
      tracker?.widgetAdded.connect(refresh);
      palette?.addItem({
        command: CommandIDs.addToChat,
        category: trans.__('Chat')
      });

      return controller;
    }
  };

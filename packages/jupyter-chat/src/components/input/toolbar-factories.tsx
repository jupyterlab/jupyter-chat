/*
 * Copyright (c) Jupyter Development Team.
 * Distributed under the terms of the Modified BSD License.
 */

import { ToolbarRegistry } from '@jupyterlab/apputils';
import { IObservableList } from '@jupyterlab/observables';
import { ReactWidget } from '@jupyterlab/ui-components';
import { Token } from '@lumino/coreutils';
import { Widget } from '@lumino/widgets';
import { Theme, ThemeProvider } from '@mui/material/styles';
import * as React from 'react';

import { Chat } from '../chat';
import { ChatReactContext } from '../../context';
import { IInputModel } from '../../input-model';
import { IChatModel } from '../../model';
import { IChatCommandRegistry } from '../../registers';

/**
 * A toolbar factory, as returned by `createToolbarFactory()` from
 * `@jupyterlab/apputils`.
 *
 * It is called once per chat input with an {@link InputToolbarContextWidget},
 * and must return new widgets on each call.
 */
export type InputToolbarFactory = (
  widget: Widget
) =>
  | IObservableList<ToolbarRegistry.IToolbarItem>
  | ToolbarRegistry.IToolbarItem[];

/**
 * The toolbar factories of the chat input.
 */
export interface IInputToolbarFactories {
  /**
   * The factory of the main (reactive) toolbar.
   */
  toolbar?: InputToolbarFactory;
  /**
   * The factory of the pinned toolbar.
   */
  pinnedToolbar?: InputToolbarFactory;
}

/**
 * The token providing the chat input toolbar factories.
 */
export const IInputToolbarFactories = new Token<IInputToolbarFactories>(
  '@jupyter/chat:IInputToolbarFactories',
  'The toolbar factories of the chat input.'
);

/**
 * A non-rendered widget carrying the context of a chat input.
 *
 * It is the `widget` argument passed to the input toolbar factories, and
 * therefore to the `IToolbarWidgetRegistry` factories registered for the
 * input toolbars.
 */
export class InputToolbarContextWidget extends Widget {
  constructor(readonly context: InputToolbar.IToolbarItemContext) {
    super();
  }
}

/**
 * The chat input toolbar namespace.
 */
export namespace InputToolbar {
  /**
   * The toolbar item properties, sent to the React component of an item.
   */
  export interface IToolbarItemProps {
    /**
     * The input model of the input component including the item.
     */
    model: IInputModel;
    /**
     * Chat command registry. Should be used by the "Send" button to run
     * `onSubmit()` on all command providers before sending the message.
     */
    chatCommandRegistry?: IChatCommandRegistry;
    /**
     * The chat model. Provides access to messages, writers, and other chat state.
     */
    chatModel?: IChatModel;
    /**
     * Whether the input is in edit mode (editing an existing message).
     * Defaults to false (new message mode).
     */
    edit?: boolean;
  }

  /**
   * The context of a chat input, available to the toolbar items through
   * {@link InputToolbarContextWidget}. Extends the React props with the
   * Lumino/React bridges that a React widget needs (MUI theme and the shared
   * chat context), so factory authors can build either plain Lumino widgets or
   * React widgets rooted outside of the host component tree.
   */
  export interface IToolbarItemContext extends IToolbarItemProps {
    /**
     * The MUI theme in effect when the host chat was last rendered.
     */
    theme: Theme;
    /**
     * The chat context exposed to React descendants of the host chat.
     */
    chatContext: Chat.IChatProps;
  }

  /**
   * Factory producing a toolbar item widget from the input context.
   */
  export type ToolbarItemFactory = (context: IToolbarItemContext) => Widget;

  /**
   * Wrap a React component (receiving {@link IToolbarItemProps}) into a
   * {@link ToolbarItemFactory}. The resulting widget hosts the component
   * under the MUI theme and chat context so that hooks like
   * `useChatContext()` keep working across the Lumino widget boundary.
   */
  export function createReactToolbarItem(
    Comp: React.FunctionComponent<IToolbarItemProps>
  ): ToolbarItemFactory {
    return context => {
      const { theme, chatContext, ...props } = context;
      return ReactWidget.create(
        <ThemeProvider theme={theme}>
          <ChatReactContext.Provider value={chatContext}>
            <Comp {...props} />
          </ChatReactContext.Provider>
        </ThemeProvider>
      );
    };
  }
}

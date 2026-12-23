/*
 * Copyright (c) Jupyter Development Team.
 * Distributed under the terms of the Modified BSD License.
 */

import { IRenderMime } from '@jupyterlab/rendermime';
import {
  addIcon,
  ReactWidget,
  ToolbarButtonComponent
} from '@jupyterlab/ui-components';
import { ISignal } from '@lumino/signaling';
import React, { useEffect, useState } from 'react';

import { useTranslator } from '../context';
import { ChatsInfo } from '../types';

/**
 * The default placeholder widget.
 */
export class defaultPlaceholder extends ReactWidget {
  constructor(options: Placeholder.IProps) {
    super();
    this._props = options;
  }

  render() {
    return <PlaceholderComponent {...this._props} />;
  }

  private _props: Placeholder.IProps;
}

/**
 * The placeholder namespace.
 */
export namespace Placeholder {
  /**
   * The options of the placeholder widget.
   */
  export interface IProps {
    /**
     * The initial chats, as an object mapping the chat keys to their display
     * information (name and optional tooltip).
     */
    chatNames: ChatsInfo;
    /**
     * A callback to open an existing chat by key.
     *
     * @param key - the key of the chat to open.
     */
    open: (key: string) => Promise<void>;
    /**
     * A callback to create and open a new chat. When provided, a button to
     * create a chat is displayed if no chat is available.
     */
    onCreate?: () => Promise<void>;
    /**
     * An optional signal emitting when the chat list changes.
     */
    chatNamesChanged?: ISignal<any, ChatsInfo>;
    /**
     * An optional translation bundle.
     */
    trans?: IRenderMime.TranslationBundle;
  }
}

/**
 * The default placeholder component.
 */
const PlaceholderComponent = (props: Placeholder.IProps): JSX.Element => {
  const trans = props.trans ?? useTranslator();

  const [chatNames, setChatNames] = useState<ChatsInfo>(props.chatNames);

  useEffect(() => {
    if (!props.chatNamesChanged) {
      return;
    }
    const onChanged = (_: any, names: ChatsInfo) => {
      setChatNames(names);
    };
    props.chatNamesChanged.connect(onChanged);
    return () => {
      props.chatNamesChanged!.disconnect(onChanged);
    };
  }, [props.chatNamesChanged]);

  const chats = Object.entries(chatNames).sort(([, a], [, b]) =>
    a.name.localeCompare(b.name)
  );

  return (
    <div className="jp-chat-placeholder">
      <h3>
        {chats.length > 0
          ? trans.__('No chat open, pick one')
          : trans.__('There is no chat available yet, create a new one')}
      </h3>
      {chats.length === 0 && props.onCreate && (
        <div className="jp-chat-placeholder-hint">
          <ToolbarButtonComponent
            label={trans.__('New chat')}
            icon={addIcon}
            onClick={props.onCreate}
            tooltip={trans.__('Create a new chat')}
            className="jp-chat-add"
          />
        </div>
      )}
      {chats.length > 0 && (
        <div className="jp-chat-placeholder-list">
          {chats.map(([key, { name, tooltip }]) => (
            <div key={key}>
              <button
                className="jp-chat-placeholder-chat-item"
                onClick={() => props.open(key)}
                title={tooltip ?? name}
              >
                {name}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

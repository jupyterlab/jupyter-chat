/*
 * Copyright (c) Jupyter Development Team.
 * Distributed under the terms of the Modified BSD License.
 */

import {
  ChatArea,
  ChatWidget,
  IChatModel,
  IChatPanel,
  TRANSLATION_DOMAIN
} from '@jupyter/chat';
import { MainAreaWidget, Notification } from '@jupyterlab/apputils';
import { DocumentWidget } from '@jupyterlab/docregistry';
import { nullTranslator } from '@jupyterlab/translation';
import { Title, Widget } from '@lumino/widgets';

import { LabChatModel } from './model';

const MAIN_PANEL_CLASS = 'jp-lab-chat-main-panel';
const TITLE_UNREAD_CLASS = 'jp-lab-chat-title-unread';

/**
 * Add a class to a tab title when messages are unread, or remove it.
 */
function updateUnreadTitle(title: Title<Widget>, unread: number[]): void {
  if (unread.length) {
    if (!title.className.includes(TITLE_UNREAD_CLASS)) {
      title.className += ` ${TITLE_UNREAD_CLASS}`;
    }
  } else {
    title.className = title.className.replace(TITLE_UNREAD_CLASS, '');
  }
}

/**
 * DocumentWidget: widget that represents the view or editor for a file type.
 */
export class LabChatPanel
  extends DocumentWidget<ChatWidget, LabChatModel>
  implements IChatPanel
{
  constructor(options: DocumentWidget.IOptions<ChatWidget, LabChatModel>) {
    super(options);
    this.addClass(MAIN_PANEL_CLASS);
    this.model.path = this.context.localPath;
    this.model.unreadChanged.connect(this._unreadChanged);
    // The context is ready once the document content has been loaded, which is
    // when the chat can be given an ID and become usable.
    this.context.ready
      .then(() => this.model.markDocumentSynced())
      .catch(e => console.error('The chat document failed to load', e));
    // If the chat can never become ready (e.g. the server closed the WebSocket
    // because the path was invalid), dispose this widget so no loading spinner
    // is left hanging, and let the user know.
    this.model.ready.catch(() => {
      Notification.error(
        `Unable to open chat at given path: '${this.model.path}'.`
      );
      this.dispose();
    });
  }

  /**
   * Dispose of the resources held by the widget.
   */
  dispose(): void {
    this.model.unreadChanged.disconnect(this._unreadChanged);
    this.context.dispose();
    this.content.dispose();
    super.dispose();
  }

  /**
   * The chat widget.
   */
  get widget(): ChatWidget {
    return this.content;
  }

  /**
   * The model for the widget.
   */
  get model(): LabChatModel {
    return this.context.model;
  }

  /**
   * The area of the widget.
   */
  get area(): ChatArea {
    return 'main';
  }

  /**
   * Add class to tab when messages are unread.
   */
  private _unreadChanged = (_: IChatModel, unread: number[]) => {
    updateUnreadTitle(this.title, unread);
  };
}

/**
 * The main area widget of a transient chat, which is not backed by a document.
 *
 * It owns the chat model: disposing of the widget (e.g. closing its tab) disposes
 * of the model, and so loses the chat, unless `releaseModel()` is used.
 */
export class TransientChatPanel
  extends MainAreaWidget<ChatWidget>
  implements IChatPanel
{
  constructor(options: TransientChatPanel.IOptions) {
    super(options);
    this._model = options.model;
    this.addClass(MAIN_PANEL_CLASS);

    const trans = (options.translator ?? nullTranslator).load(
      TRANSLATION_DOMAIN
    );
    this.title.caption = trans.__('Transient chat, not saved');
    this._onNameChanged();
    this._model.nameChanged.connect(this._onNameChanged, this);
    // The chat may already have unread messages when moved from the side panel.
    this._unreadChanged(this._model, this._model.unreadMessages);
    this._model.unreadChanged.connect(this._unreadChanged, this);
  }

  /**
   * The chat widget.
   */
  get widget(): ChatWidget {
    return this.content;
  }

  /**
   * The model for the widget.
   */
  get model(): LabChatModel {
    return this._model;
  }

  /**
   * The area of the widget.
   */
  get area(): ChatArea {
    return 'main';
  }

  /**
   * Dispose of the widget but not of its model, to display the chat elsewhere.
   *
   * @returns the model, which must be disposed by the caller.
   */
  releaseModel(): LabChatModel {
    this._ownsModel = false;
    this.dispose();
    return this._model;
  }

  /**
   * Dispose of the resources held by the widget.
   */
  dispose(): void {
    if (this.isDisposed) {
      return;
    }
    this._model.nameChanged.disconnect(this._onNameChanged, this);
    this._model.unreadChanged.disconnect(this._unreadChanged, this);
    super.dispose();
    if (this._ownsModel) {
      this._model.dispose();
    }
  }

  /**
   * Update the tab label when the chat is renamed.
   */
  private _onNameChanged(): void {
    this.title.label = this._model.name;
  }

  /**
   * Add class to tab when messages are unread.
   */
  private _unreadChanged(_: IChatModel, unread: number[]): void {
    updateUnreadTitle(this.title, unread);
  }

  private _model: LabChatModel;
  private _ownsModel = true;
}

/**
 * The transient chat panel namespace.
 */
export namespace TransientChatPanel {
  /**
   * The options of the transient chat panel constructor.
   */
  export interface IOptions extends MainAreaWidget.IOptions<ChatWidget> {
    /**
     * The model of the chat.
     */
    model: LabChatModel;
  }
}

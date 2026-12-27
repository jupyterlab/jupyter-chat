/*
 * Copyright (c) Jupyter Development Team.
 * Distributed under the terms of the Modified BSD License.
 */

import { PromiseDelegate } from '@lumino/coreutils';
import { ISignal } from '@lumino/signaling';
import { IRenderMime } from '@jupyterlab/rendermime';

/**
 * The user description.
 */
export interface IUser {
  username: string;
  name?: string;
  display_name?: string;
  initials?: string;
  color?: string;
  avatar_url?: string;
  /**
   * The string to use to mention a user in the chat. This should be computed
   * via the following procedure:
   *
   * 1. Let `mention_name = user.display_name || user.name || user.username`.
   *
   * 2. Replace each ' ' character with '-' in `mention_name`.
   */
  mention_name?: string;
  /**
   * Boolean identifying if user is a bot.
   */
  bot?: boolean;
}

/**
 * The configuration interface.
 */
export interface IConfig {
  /**
   * Whether to send a message via Shift-Enter instead of Enter.
   */
  sendWithShiftEnter?: boolean;
  /**
   * Whether to stack consecutive messages from same user.
   */
  stackMessages?: boolean;
  /**
   * Whether to render the current user's text messages as plain text.
   */
  renderOwnMessagesAsPlainText?: boolean;
  /**
   * Whether to enable or not the notifications on unread messages.
   */
  unreadNotifications?: boolean;
  /**
   * Whether to enable or not the code toolbar.
   */
  enableCodeToolbar?: boolean;
  /**
   * Whether to send typing notification.
   */
  sendTypingNotification?: boolean;
  /**
   * Whether to display deleted messages.
   */
  showDeleted?: boolean;
  /**
   * Whether to display the 'send with selection' button.
   */
  sendWithSelection?: boolean;
  /**
   * The placeholder to display in the empty chat input.
   * The default placeholder is used if undefined, an empty string displays no
   * placeholder at all.
   */
  inputPlaceholder?: string;
}

/**
 * Mime model body type, a partial mime bundle model containing at least the data.
 */
export type IMimeModelBody = Partial<IRenderMime.IMimeModel> &
  Pick<IRenderMime.IMimeModel, 'data'>;

/**
 * An empty interface to describe optional metadata attached to a chat message.
 * Extensions can augment this interface to add custom fields:
 *
 * ```ts
 * declare module '@jupyter/chat' {
 *   interface IMessageMetadata {
 *     myField?: MyType;
 *   }
 * }
 * ```
 */
export interface IMessageMetadata {
  /**
   * Optional reasoning content displayed in an accordion.
   */
  reasoning?: string;
}

/**
 * The chat message description.
 */
export type IMessageContent<T = IUser, U = IAttachment> = {
  /**
   * The type of the message, usually 'msg' for a regular message.
   */
  type: string;
  /**
   * The body of the message, markdown formatted.
   */
  body: string;
  /**
   * The message id (should be unique).
   */
  id: string;
  /**
   * The message timestamp (seconds since epoch).
   */
  time: number;
  /**
   * The sender of the message, default to IUser type.
   */
  sender: T;
  /**
   * The attachment list, default to IAttachment type.
   */
  attachments?: U[];
  /**
   * Optional, list of users mentioned in the message.
   */
  mentions?: T[];
  /**
   * Optional, whether the message time has been verified.
   */
  raw_time?: boolean;
  /**
   * Optional, whether the message has been deleted.
   */
  deleted?: boolean;
  /**
   * Optional, whether the message has been edited.
   */
  edited?: boolean;
  /**
   * Optional, whether the message should be stacked to the previous one.
   */
  stacked?: boolean;
  /**
   * Optional, the metadata of the message.
   */
  metadata?: IMessageMetadata;
  /**
   * Optional, a mime bundle.
   * If provided, the body won't be displayed in favor of the mime bundle.
   */
  mime_model?: IMimeModelBody;
};

export interface IMessage extends IMessageContent {
  /**
   * Update one or several fields of the message.
   */
  update(updated: Partial<IMessageContent>): void;
  /**
   * The message content.
   */
  content: IMessageContent;
  /**
   * A signal emitting when the message has been updated.
   */
  changed: ISignal<IMessage, void>;
  /**
   * A promise delegate that resolve when the message is rendered.
   */
  renderedDelegate: PromiseDelegate<void>;
}

/**
 * The chat history interface.
 */
export interface IChatHistory {
  messages: IMessageContent[];
}

/**
 * The content of a new message.
 */
export type INewMessage<T = IUser, U = IAttachment> = Partial<
  Pick<
    IMessageContent<T, U>,
    'body' | 'attachments' | 'mentions' | 'metadata' | 'mime_model' | 'sender'
  >
>;

/**
 * The attachment type. Jupyter Chat allows for two types of attachments
 * currently:
 *
 * 1. File attachments (`IFileAttachment`)
 * 2. Notebook attachments (`INotebookAttachment`)
 *
 * The `type` field is always defined on every attachment, so it can be used to
 * distinguish different attachment types.
 */
export type IAttachment = IFileAttachment | INotebookAttachment;

export interface IFileAttachment {
  type: 'file';
  /**
   * The path to the file, relative to `ContentsManager.root_dir`.
   */
  value: string;
  /**
   * (optional) The MIME type of the attachment.
   */
  mimetype?: string;
  /**
   * (optional) A selection range within the file. See `IAttachmentSelection`
   * for more info.
   */
  selection?: IAttachmentSelection;
}

/**
 * Model of a single cell within a notebook attachment.
 *
 * The corresponding backend model is `NotebookCell`.
 */
export interface INotebookAttachmentCell {
  /**
   * The ID of the cell within the notebook.
   */
  id: string;
  /**
   * The type of the cell.
   */
  input_type: 'raw' | 'markdown' | 'code';
  /**
   * (optional) A selection range within the cell. See `IAttachmentSelection` for
   * more info.
   */
  selection?: IAttachmentSelection;
}

/**
 * Model of a notebook attachment.
 *
 * The corresponding backend model is `NotebookAttachment`.
 */
export interface INotebookAttachment {
  type: 'notebook';
  /**
   * The local path of the notebook, relative to `ContentsManager.root_dir`.
   */
  value: string;
  /**
   * (optional) The MIME type of the attachment.
   */
  mimetype?: string;
  /**
   * (optional) A list of cells in the notebook.
   */
  cells?: INotebookAttachmentCell[];
}

export interface IAttachmentSelection {
  /**
   * The line number & column number of where the selection begins (inclusive).
   */
  start: [number, number];
  /**
   * The line number & column number of where the selection ends (inclusive).
   */
  end: [number, number];
  /**
   * The initial content of the selection.
   */
  content: string;
}

/**
 * An empty interface to describe optional settings that could be fetched from server.
 */
export interface ISettings {} /* eslint-disable-line @typescript-eslint/no-empty-object-type */

/**
 * The area where the chat is displayed.
 */
export type ChatArea = 'sidebar' | 'main';

/**
 * The display information of a chat, used to list the available chats.
 *
 * Declared as a type (not an interface) to be usable as a JSON value.
 */
export type IChatInfo = {
  /**
   * The name displayed for the chat.
   */
  name: string;
  /**
   * An optional tooltip for the chat (e.g. the path of the chat file).
   * Defaults to the name.
   */
  tooltip?: string;
};

/**
 * An object mapping the chat keys to their display information.
 */
export type ChatsInfo = Record<string, IChatInfo>;

/*
 * Copyright (c) Jupyter Development Team.
 * Distributed under the terms of the Modified BSD License.
 */

import { IDocumentManager } from '@jupyterlab/docmanager';
import {
  ITranslator,
  nullTranslator,
  TranslationBundle
} from '@jupyterlab/translation';
import type { IAwareness } from '@jupyter/ydoc';
import { CommandRegistry } from '@lumino/commands';
import { PromiseDelegate } from '@lumino/coreutils';
import { IDisposable } from '@lumino/disposable';
import { ISignal, Signal } from '@lumino/signaling';

import { IActiveCellManager } from './active-cell-manager';
import { TRANSLATION_DOMAIN } from './context';
import { IInputModel, InputModel } from './input-model';
import { Message } from './message';
import { ISelectionWatcher } from './selection-watcher';
import {
  IChatHistory,
  IConfig,
  IMessage,
  IMessageContent,
  INewMessage,
  IUser
} from './types';

/**
 * The chat model interface.
 */
export interface IChatModel extends IDisposable {
  /**
   * The unique id of the chat, when known. Implemented by `AbstractChatModel`.
   */
  id?: string;

  /**
   * The chat model name, which can be displayed in the UI.
   */
  name: string;

  /**
   * A signal emitting the new name when the chat name changes.
   */
  readonly nameChanged: ISignal<IChatModel, string>;

  /**
   * The configuration for the chat panel.
   */
  config: IConfig;

  /**
   * The indexes list of the unread messages.
   */
  unreadMessages: number[];

  /**
   * A promise that resolves, once the model is ready, with the chat's stable
   * id. The id matches the backend's `chat.get_id()` and is guaranteed to be
   * available (and never change) from this point on.
   */
  readonly ready: Promise<string>;

  /**
   * The awareness channel of the underlying shared document, when the chat is
   * backed by one. Lets extensions read collaborative state attached to the
   * chat (e.g. session information published by AI personas) through a
   * supported API instead of reaching into a concrete implementation.
   */
  readonly awareness?: IAwareness;

  /**
   * The indexes list of the messages currently in the viewport.
   */
  messagesInViewport?: number[];

  /**
   * The user connected to the chat panel.
   */
  readonly user?: IUser;

  /**
   * The chat messages list.
   */
  readonly messages: IMessage[];

  /**
   * The input model.
   */
  readonly input: IInputModel;

  /**
   * The current writer list.
   */
  readonly writers: IChatModel.IWriter[];

  /**
   * Get the active cell manager.
   */
  readonly activeCellManager: IActiveCellManager | null;

  /**
   * Get the selection watcher.
   */
  readonly selectionWatcher: ISelectionWatcher | null;

  /**
   * Get the selection watcher.
   */
  readonly documentManager: IDocumentManager | null;

  /**
   * A signal emitting when the messages list is updated.
   */
  readonly messagesUpdated: ISignal<IChatModel, void>;

  /**
   * A signal emitting when new messages are inserted.
   */
  readonly messagesAdded?: ISignal<IChatModel, IMessage[]>;

  /**
   * A signal emitting when the messages list is updated.
   */
  readonly configChanged: ISignal<IChatModel, IConfig>;

  /**
   * A signal emitting when unread messages change.
   */
  readonly unreadChanged?: ISignal<IChatModel, number[]>;

  /**
   * A signal emitting when the viewport change.
   */
  readonly viewportChanged?: ISignal<IChatModel, number[]>;

  /**
   * A signal emitting when the writers change.
   */
  readonly writersChanged?: ISignal<IChatModel, IChatModel.IWriter[]>;

  /**
   * A signal emitting when a message has been updated.
   */
  readonly messageChanged: ISignal<IChatModel, IMessage>;

  /**
   * A signal emitting when the message edition input changed change.
   */
  readonly messageEditionAdded: ISignal<IChatModel, IChatModel.IMessageEdition>;

  /**
   * Send a message, to be defined depending on the chosen technology.
   * Default to no-op.
   *
   * @param message - the message to send.
   * @returns the message id if sent, or null.
   */
  sendMessage(message: INewMessage): Promise<string | null> | string | null;

  /**
   * Clear the message list.
   */
  clearMessages(): void;

  /**
   * Optional, to update a message from the chat panel.
   *
   * @param id - the unique ID of the message.
   * @param message - the updated message.
   */
  updateMessage?(
    id: string,
    message: IMessageContent
  ): Promise<boolean | void> | boolean | void;

  /**
   * Optional, to delete a message from the chat.
   *
   * @param id - the unique ID of the message.
   */
  deleteMessage?(id: string): Promise<boolean | void> | boolean | void;

  /**
   * Optional, to get messages history.
   */
  getHistory?(): Promise<IChatHistory>;

  /**
   * Dispose the chat model.
   */
  dispose(): void;

  /**
   * Whether the chat handler is disposed.
   */
  isDisposed: boolean;

  /**
   * A signal emitting when disposing of the model.
   */
  readonly disposed: ISignal<IChatModel, void>;

  /**
   * Function to call when a message is received.
   *
   * @param message - the message with user information and body.
   */
  messageAdded(message: IMessageContent): void;

  /**
   * Function called when messages are inserted.
   *
   * @param index - the index of the first message of the list.
   * @param messages - the messages list.
   */
  messagesInserted(index: number, messages: IMessageContent[]): void;

  /**
   * Function called when messages are deleted.
   *
   * @param index - the index of the first message to delete.
   * @param count - the number of messages to delete.
   */
  messagesDeleted(index: number, count: number): void;

  /**
   * Update the current writers list.
   */
  updateWriters(writers: IChatModel.IWriter[]): void;

  /**
   * Mark a user as currently writing (add or update their writer entry).
   *
   * The writer stays until explicitly removed via {@link clearWritingStatus}
   * (or replaced by a new snapshot in {@link updateWriters}); there is no
   * auto-expiry, so a single call persists like any other update.
   *
   * @param user - the writing user.
   * @param status - optional writing status (messageID, custom typingIndicator).
   */
  setWritingStatus(user: IUser, status?: IChatModel.IWritingStatus): void;

  /**
   * Remove a user from the writers list.
   */
  clearWritingStatus(user: IUser): void;

  /**
   * Broadcast the *current user's* writing status to other clients, or clear it
   * with `null`. Implemented per transport (RTC sets awareness; WebSocket sends
   * a single writing frame). Default implementation is a no-op.
   */
  broadcastWritingStatus(status: IChatModel.IWritingStatus | null): void;

  /**
   * Create the chat context that will be passed to the input model.
   */
  createChatContext(): IChatContext;

  /**
   * Get the input model of the edited message, given its id.
   */
  getEditionModel(messageID: string): IInputModel | undefined;

  /**
   * Get the input models of all edited messages.
   */
  getEditionModels(): IInputModel[];

  /**
   * Add an input model of the edited message.
   */
  addEditionModel(messageID: string, inputModel: IInputModel): void;
}

/**
 * An abstract implementation of IChatModel.
 *
 * The class inheriting from it must implement at least:
 * - sendMessage(message: INewMessage)
 */
export abstract class AbstractChatModel implements IChatModel {
  /**
   * Create a new chat model.
   */
  constructor(options: IChatModel.IOptions = {}) {
    if (options.id) {
      this.id = options.id;
    }

    const config = options.config ?? {};

    // Stack consecutive messages from the same user by default.
    this._config = {
      stackMessages: true,
      sendTypingNotification: true,
      ...config
    };

    this._trans = (options.translator ?? nullTranslator).load(
      TRANSLATION_DOMAIN
    );

    this._inputModel = new InputModel({
      activeCellManager: options.activeCellManager,
      selectionWatcher: options.selectionWatcher,
      documentManager: options.documentManager,
      config: {
        sendWithShiftEnter: config.sendWithShiftEnter,
        inputPlaceholder: config.inputPlaceholder
      },
      onSend: this.sendMessage.bind(this)
    });

    this._commands = options.commands;

    this._activeCellManager = options.activeCellManager ?? null;
    this._selectionWatcher = options.selectionWatcher ?? null;
    this._documentManager = options.documentManager ?? null;

    this._readyDelegate = new PromiseDelegate<string>();

    this.ready
      .then(() => {
        this._inputModel.chatContext = this.createChatContext();
      })
      .catch(() => {
        // `ready` was rejected (the chat failed to open); no context is created.
        // The failure is surfaced to the user by the hosting widget.
      });
  }

  /**
   * The chat model id.
   */
  get id(): string | undefined {
    return this._id;
  }
  set id(value: string | undefined) {
    this._id = value;

    // Update the last read message.
    const storage = JSON.parse(
      localStorage.getItem(`@jupyter/chat:${this._id}`) || '{}'
    );
    if (
      typeof storage.lastRead === 'number' &&
      storage.lastRead > this._lastRead
    ) {
      this._lastRead = storage.lastRead;
    }
  }

  /**
   * The chat model name, which can be displayed in the UI.
   */
  get name(): string {
    return this._name;
  }
  set name(value: string) {
    if (this._name === value) {
      return;
    }
    this._name = value;
    this._nameChanged.emit(value);
  }

  /**
   * A signal emitting the new name when the chat name changes.
   */
  get nameChanged(): ISignal<IChatModel, string> {
    return this._nameChanged;
  }

  /**
   * A signal emitting when disposing of the model.
   */
  get disposed(): ISignal<IChatModel, void> {
    return this._disposed;
  }

  /**
   * The chat messages list.
   */
  get messages(): IMessage[] {
    return this._messages;
  }

  /**
   * The input model.
   */
  get input(): IInputModel {
    return this._inputModel;
  }

  /**
   * The current writer list.
   */
  get writers(): IChatModel.IWriter[] {
    return [...this._writers.values()];
  }

  /**
   * Get the active cell manager.
   */
  get activeCellManager(): IActiveCellManager | null {
    return this._activeCellManager;
  }

  /**
   * Get the selection watcher.
   */
  get selectionWatcher(): ISelectionWatcher | null {
    return this._selectionWatcher;
  }

  /**
   * Get the document manager.
   */
  get documentManager(): IDocumentManager | null {
    return this._documentManager;
  }

  /**
   * Timestamp of the last read message in local storage.
   */
  get lastRead(): number {
    return this._lastRead;
  }
  set lastRead(value: number) {
    this._lastRead = value;

    if (this._id === undefined) {
      return;
    }
    // Save the last read message to the local storage, for persistence across reload.
    const storage = JSON.parse(
      localStorage.getItem(`@jupyter/chat:${this._id}`) || '{}'
    );
    storage.lastRead = value;
    localStorage.setItem(`@jupyter/chat:${this._id}`, JSON.stringify(storage));
  }

  /**
   * Promise that resolves, when the model is ready, with the chat's stable id.
   */
  get ready(): Promise<string> {
    return this._readyDelegate.promise;
  }

  /**
   * Mark the model as ready, resolving `ready` with the chat's stable id.
   *
   * The id must match the backend's `chat.get_id()`; callers pass the
   * server-authoritative id (WebSocket connection frame, or the synchronized
   * shared-document metadata under RTC).
   */
  protected setReady(id: string): void {
    this._readyDelegate.resolve(id);
  }

  /**
   * Mark the chat as failed to become ready, rejecting `ready`.
   *
   * Used when the chat can never become usable - e.g. the WebSocket connection
   * was closed by the server before the connection frame arrived. Consumers of
   * `ready` (such as the widgets that show a loading spinner) can then react to
   * the failure instead of hanging forever.
   */
  protected setError(reason: unknown): void {
    this._readyDelegate.reject(reason);
  }

  /**
   * The chat settings.
   */
  get config(): IConfig {
    return this._config;
  }
  set config(value: Partial<IConfig>) {
    // Hiding or showing the deleted messages also changes which message is the
    // previous one in the list.
    const stackingChanged =
      ('stackMessages' in value &&
        this._config.stackMessages !== value.stackMessages) ||
      ('showDeleted' in value &&
        this._config.showDeleted !== value.showDeleted);

    const unreadNotificationsChanged =
      'unreadNotifications' in value &&
      this._config.unreadNotifications !== value.unreadNotifications;

    this._config = { ...this._config, ...value };

    this._configChanged.emit(this._config);

    this.input.config = value;
    // Update the stacked status of the messages and the view.
    if (stackingChanged) {
      if (this._config.stackMessages) {
        this._messages.slice(1).forEach((message, idx) => {
          message.update({ stacked: this._isStacked(idx + 1) });
        });
      } else {
        this._messages.forEach(message => {
          message.update({ stacked: undefined });
        });
      }
      this._messagesUpdated.emit();
    }

    // remove existing notifications if they are not required anymore.
    if (unreadNotificationsChanged && !this._config.unreadNotifications) {
      this._notify(0);
    }
  }

  /**
   * The indexes list of the unread messages.
   */
  get unreadMessages(): number[] {
    return this._unreadMessages;
  }
  set unreadMessages(unread: number[]) {
    const recentlyRead = this._unreadMessages.filter(
      elem => !unread.includes(elem)
    );
    const unreadCountDiff = unread.length - this._unreadMessages.length;

    this._unreadMessages = unread;
    this._unreadChanged.emit(this._unreadMessages);

    // Notify the change.
    this._notify(unread.length, unreadCountDiff > 0);

    // Save the last read.
    if (recentlyRead.length) {
      let lastReadChanged = false;
      let lastRead = this.lastRead;
      recentlyRead.forEach(index => {
        if (this.messages[index].time > lastRead) {
          lastRead = this.messages[index].time;
          lastReadChanged = true;
        }
      });

      if (lastReadChanged) {
        this.lastRead = lastRead;
      }
    }
  }

  /**
   * The indexes list of the messages currently in the viewport.
   */
  get messagesInViewport(): number[] {
    return this._messagesInViewport;
  }
  set messagesInViewport(values: number[]) {
    this._messagesInViewport = values;
    this._viewportChanged.emit(values);
  }

  /**
   * A signal emitting when the message list is updated.
   */
  get messagesUpdated(): ISignal<IChatModel, void> {
    return this._messagesUpdated;
  }

  /**
   * A signal emitting when new messages are inserted.
   */
  get messagesAdded(): ISignal<IChatModel, IMessage[]> {
    return this._messagesAdded;
  }

  /**
   * A signal emitting when the messages list is updated.
   */
  get configChanged(): ISignal<IChatModel, IConfig> {
    return this._configChanged;
  }

  /**
   * A signal emitting when unread messages change.
   */
  get unreadChanged(): ISignal<IChatModel, number[]> {
    return this._unreadChanged;
  }

  /**
   * A signal emitting when the viewport change.
   */
  get viewportChanged(): ISignal<IChatModel, number[]> {
    return this._viewportChanged;
  }

  /**
   * A signal emitting when the writers change.
   */
  get writersChanged(): ISignal<IChatModel, IChatModel.IWriter[]> {
    return this._writersChanged;
  }

  /**
   * A signal emitting when a message has been updated.
   */
  get messageChanged(): ISignal<IChatModel, IMessage> {
    return this._messageChanged;
  }

  /**
   * A signal emitting when the message edition input changed change.
   */
  get messageEditionAdded(): ISignal<IChatModel, IChatModel.IMessageEdition> {
    return this._messageEditionAdded;
  }

  /**
   * Send a message, to be defined depending on the chosen technology.
   * Default to no-op.
   *
   * @param message - the message to send.
   * @returns whether the message has been sent or not.
   */
  abstract sendMessage(
    message: INewMessage
  ): Promise<string | null> | string | null;

  /**
   * Clear the message list.
   */
  clearMessages(): void {
    this._messages = [];
    this._messagesUpdated.emit();
  }

  /**
   * Dispose the chat model.
   */
  dispose(): void {
    if (this.isDisposed) {
      return;
    }
    this._isDisposed = true;
    this._disposed.emit();
    Signal.clearData(this);
  }

  /**
   * Whether the chat handler is disposed.
   */
  get isDisposed(): boolean {
    return this._isDisposed;
  }

  /**
   * A function called before transferring the message to the panel(s).
   * Can be useful if some actions are required on the message.
   */
  protected formatChatMessage(message: IMessageContent): IMessageContent {
    return message;
  }

  /**
   * Function to call when a message is received.
   *
   * @param message - the message with user information and body.
   */
  messageAdded(message: IMessageContent): void {
    const messageIndex = this._messages.findIndex(msg => msg.id === message.id);
    const isUpdate = messageIndex > -1;
    if (isUpdate) {
      // The message is an update of an existing one.
      // Let's remove it to avoid position conflict if timestamp has changed.
      this._messages.splice(messageIndex, 1);
    }
    // Find the first message that should be after this one.
    let nextMsgIndex = this._messages.findIndex(msg => msg.time > message.time);
    if (nextMsgIndex === -1) {
      // There is no message after this one, so let's insert the message at the end.
      nextMsgIndex = this._messages.length;
    }
    // Insert the message.
    this._updatingMessage = isUpdate;
    try {
      this.messagesInserted(nextMsgIndex, [message]);
    } finally {
      this._updatingMessage = false;
    }
  }

  /**
   * Function called when messages are inserted.
   *
   * @param index - the index of the first message of the list.
   * @param messages - the messages list.
   */
  messagesInserted(index: number, messages: IMessageContent[]): void {
    const formattedMessages: IMessage[] = [];
    const unreadIndexes: number[] = [];

    // Format the messages.
    messages.forEach((message, idx) => {
      const formattedMessage = this.formatChatMessage(message);
      const msg = new Message(formattedMessage);
      msg.changed.connect(this._onMessageChanged, this);
      formattedMessages.push(msg);
      if (message.time > this.lastRead) {
        unreadIndexes.push(index + idx);
      }
    });

    // Insert the messages.
    this._messages.splice(index, 0, ...formattedMessages);

    if (this._config.stackMessages) {
      // Check if some messages should be stacked by comparing each message' sender
      // with the previous one.
      const lastIdx = index + formattedMessages.length - 1;
      const start = index === 0 ? 1 : index;
      const end = this._messages.length > lastIdx + 1 ? lastIdx + 1 : lastIdx;
      for (let idx = start; idx <= end; idx++) {
        this._messages[idx].update({ stacked: this._isStacked(idx) });
      }
    }

    this._addUnreadMessages(unreadIndexes);
    this._messagesUpdated.emit();
    if (!this._updatingMessage) {
      this._messagesAdded.emit(formattedMessages);
    }
  }

  /**
   * Function called when messages are deleted.
   *
   * @param index - the index of the first message to delete.
   * @param count - the number of messages to delete.
   */
  messagesDeleted(index: number, count: number): void {
    this._messages.splice(index, count).forEach(msg => {
      msg.changed.disconnect(this._onMessageChanged, this);
    });
    this._messagesUpdated.emit();
  }

  /**
   * Update the current writers list.
   * This implementation only propagate the list via a signal.
   */
  updateWriters(writers: IChatModel.IWriter[]): void {
    // Reconcile the writers map with the provided snapshot (used by
    // snapshot-style transports such as RTC awareness).
    const next = new Map<string, IChatModel.IWriter>();
    for (const writer of writers) {
      next.set(writer.user.username, writer);
    }
    if (!Private.writersEqual(this._writers, next)) {
      this._writers = next;
      this._writersChanged.emit(this.writers);
    }
  }

  /**
   * Mark a user as currently writing. See IChatModel.setWritingStatus.
   */
  setWritingStatus(user: IUser, status?: IChatModel.IWritingStatus): void {
    const writer: IChatModel.IWriter = {
      user,
      messageID: status?.messageID,
      typingIndicator: status?.typingIndicator
    };
    const previous = this._writers.get(user.username);
    this._writers.set(user.username, writer);
    if (!previous || !Private.writerEqual(previous, writer)) {
      this._writersChanged.emit(this.writers);
    }
  }

  /**
   * Remove a user from the writers list. See IChatModel.clearWritingStatus.
   */
  clearWritingStatus(user: IUser): void {
    this._removeWriter(user.username);
  }

  /**
   * Broadcast the current user's writing status. Default no-op; transports
   * override this (RTC awareness, WebSocket frame).
   */
  broadcastWritingStatus(_status: IChatModel.IWritingStatus | null): void {
    // no-op by default
  }

  private _removeWriter(username: string): void {
    if (this._writers.delete(username)) {
      this._writersChanged.emit(this.writers);
    }
  }

  /**
   * Create the chat context that will be passed to the input model.
   */
  abstract createChatContext(): IChatContext;

  /**
   * Get the input model of the edited message, given its id.
   */
  getEditionModel(messageID: string): IInputModel | undefined {
    return this._messageEditions.get(messageID);
  }

  /**
   * Get the input models of all edited messages.
   */
  getEditionModels(): IInputModel[] {
    return Array.from(this._messageEditions.values());
  }

  /**
   * Add an input model of the edited message.
   */
  addEditionModel(messageID: string, inputModel: IInputModel): void {
    // Dispose of an hypothetic previous model for this message.
    this.getEditionModel(messageID)?.dispose();

    this._messageEditions.set(messageID, inputModel);
    this._messageEditionAdded.emit({ id: messageID, model: inputModel });

    inputModel.onDisposed.connect(() => {
      this._messageEditions.delete(messageID);
    });
  }

  /**
   * Add unread messages to the list.
   * @param indexes - list of new indexes.
   */
  private _addUnreadMessages(indexes: number[]) {
    const unread = new Set(this._unreadMessages);
    indexes.forEach(index => unread.add(index));
    this.unreadMessages = Array.from(unread.values());
  }

  /**
   * Notifications on unread messages.
   *
   * @param unreadCount - number of unread messages.
   *    If the value is 0, existing notification will be deleted.
   * @param canCreate - whether to create a notification if it does not exist.
   *    Usually it is used when there are new unread messages, and not when the
   *    unread messages count decrease.
   */
  private _notify(unreadCount: number, canCreate: boolean = false) {
    if (this._commands) {
      if (unreadCount && this._config.unreadNotifications) {
        // Update the notification if exist.
        this._commands
          .execute('apputils:update-notification', {
            id: this._notificationId,
            message: this._name
              ? this._trans.__(
                  '%1 incoming message(s) in %2',
                  unreadCount,
                  this._name
                )
              : this._trans.__('%1 incoming message(s)', unreadCount)
          })
          .then(success => {
            // Create a new notification only if messages are added.
            if (!success && canCreate) {
              this._commands!.execute('apputils:notify', {
                type: 'info',
                message: this._trans.__(
                  '%1 incoming message(s) in %2',
                  unreadCount,
                  this._name
                )
              }).then(id => {
                this._notificationId = id;
              });
            }
          });
      } else if (this._notificationId) {
        // Delete notification if there is no more unread messages.
        this._commands.execute('apputils:dismiss-notification', {
          id: this._notificationId
        });
        this._notificationId = null;
      }
    }
  }

  private _onMessageChanged(msg: IMessage): void {
    this._messageChanged.emit(msg);
  }

  /**
   * Whether the message at the given index has the same sender as the previous
   * displayed message. Deleted messages are skipped when they are not shown.
   */
  private _isStacked(index: number): boolean {
    const sender = this._messages[index].sender.username;
    for (let idx = index - 1; idx >= 0; idx--) {
      const previous = this._messages[idx];
      if (!previous.deleted || this._config.showDeleted) {
        return previous.sender.username === sender;
      }
    }
    return false;
  }

  private _messages: IMessage[] = [];
  private _unreadMessages: number[] = [];
  private _lastRead: number = 0;
  private _messagesInViewport: number[] = [];
  private _id: string | undefined;
  private _name: string = '';
  private _nameChanged = new Signal<IChatModel, string>(this);
  private _config: IConfig;
  protected _trans: TranslationBundle;
  private _readyDelegate = new PromiseDelegate<string>();
  private _inputModel: IInputModel;
  private _disposed = new Signal<IChatModel, void>(this);
  private _isDisposed = false;
  private _commands?: CommandRegistry;
  private _activeCellManager: IActiveCellManager | null;
  private _selectionWatcher: ISelectionWatcher | null;
  private _documentManager: IDocumentManager | null;
  private _notificationId: string | null = null;
  private _writers = new Map<string, IChatModel.IWriter>();
  private _messageEditions = new Map<string, IInputModel>();
  private _messagesUpdated = new Signal<IChatModel, void>(this);
  private _messagesAdded = new Signal<IChatModel, IMessage[]>(this);
  private _updatingMessage = false;
  private _messageChanged = new Signal<IChatModel, IMessage>(this);
  private _configChanged = new Signal<IChatModel, IConfig>(this);
  private _unreadChanged = new Signal<IChatModel, number[]>(this);
  private _viewportChanged = new Signal<IChatModel, number[]>(this);
  private _writersChanged = new Signal<IChatModel, IChatModel.IWriter[]>(this);
  private _messageEditionAdded = new Signal<
    IChatModel,
    IChatModel.IMessageEdition
  >(this);
}

/**
 * The chat model namespace.
 */
export namespace IChatModel {
  /**
   * The instantiation options for a ChatModel.
   */
  export interface IOptions {
    /**
     * The id of the chat.
     */
    id?: string;

    /**
     * Initial config for the chat widget.
     */
    config?: IConfig;

    /**
     * Commands registry.
     */
    commands?: CommandRegistry;

    /**
     * The translator for internationalization.
     */
    translator?: ITranslator;

    /**
     * Active cell manager.
     */
    activeCellManager?: IActiveCellManager | null;

    /**
     * Selection watcher.
     */
    selectionWatcher?: ISelectionWatcher | null;

    /**
     * Document manager.
     */
    documentManager?: IDocumentManager | null;
  }

  /**
   * Representation of a message edition.
   */
  export interface IMessageEdition {
    /**
     * The id of the edited message.
     */
    id: string;
    /**
     * The model of the input editing the message.
     */
    model: IInputModel;
  }

  /**
   * Writer interface, including the message ID if the writer is editing a message.
   */
  export interface IWriter {
    /**
     * The user currently writing.
     */
    user: IUser;
    /**
     * The message ID (optional)
     */
    messageID?: string;
    /**
     * Custom status text to display instead of the default "is typing…",
     * e.g. "is running `ripgrep …`". Falls back to the default when unset.
     */
    typingIndicator?: string;
  }

  /**
   * The writing status broadcast by (or on behalf of) a user.
   */
  export interface IWritingStatus {
    /**
     * The ID of the message being edited, if any.
     */
    messageID?: string;
    /**
     * Optional custom typing-indicator text (see IWriter.typingIndicator).
     */
    typingIndicator?: string;
  }
}

/**
 * Interface of the chat context, a 'subset' of the model with readonly attribute,
 * which can be passed to the input model.
 * This allows third party extensions to get some attribute of the model without
 * exposing the method that can modify it.
 */
export interface IChatContext {
  /**
   * The chat's stable id. Always available: a chat context is only created once
   * the model is `ready`, at which point the id is guaranteed to be set (and to
   * match the backend's `chat.get_id()`).
   */
  readonly id: string;
  /**
   * The name of the chat.
   */
  readonly name: string;
  /**
   * A copy of the messages content.
   */
  readonly messages: IMessageContent[];
  /**
   * A list of all users who have connected to this chat.
   */
  readonly users: IUser[];
  /**
   * Current user connected with the chat panel
   */
  readonly user: IUser | undefined;
  /**
   * The awareness channel of the underlying shared document, when the chat is
   * backed by one.
   */
  readonly awareness?: IAwareness;
}

/**
 * An abstract base class implementing `IChatContext`. This can be extended into
 * a complete implementation, as done in `jupyterlab-chat`.
 */
export abstract class AbstractChatContext implements IChatContext {
  constructor(options: { model: IChatModel }) {
    this._model = options.model;
  }

  get id(): string {
    // A chat context is only created once the model is ready (see the
    // AbstractChatModel constructor), so the model's id is guaranteed set here.
    const id = this._model.id;
    if (id === undefined) {
      throw new Error(
        'IChatContext.id was read before the model was ready; ' +
          'a chat context must only be created after `model.ready`.'
      );
    }
    return id;
  }

  get name(): string {
    return this._model.name;
  }

  get messages(): IMessageContent[] {
    return this._model.messages.map(message => ({ ...message.content }));
  }

  get user(): IUser | undefined {
    return this._model?.user;
  }

  get awareness(): IAwareness | undefined {
    return this._model.awareness;
  }

  /**
   * ABSTRACT: Should return a list of users who have connected to this chat.
   */
  abstract get users(): IUser[];

  protected _model: IChatModel;
}

/**
 * A namespace for private functionality.
 */
namespace Private {
  /**
   * Whether two writers are equivalent for change-detection purposes.
   */
  export function writerEqual(
    a: IChatModel.IWriter,
    b: IChatModel.IWriter
  ): boolean {
    return (
      a.user.username === b.user.username &&
      a.user.display_name === b.user.display_name &&
      a.messageID === b.messageID &&
      a.typingIndicator === b.typingIndicator
    );
  }

  /**
   * Whether two writer maps are equivalent.
   */
  export function writersEqual(
    a: Map<string, IChatModel.IWriter>,
    b: Map<string, IChatModel.IWriter>
  ): boolean {
    if (a.size !== b.size) {
      return false;
    }
    for (const [username, writer] of a) {
      const other = b.get(username);
      if (!other || !writerEqual(writer, other)) {
        return false;
      }
    }
    return true;
  }
}

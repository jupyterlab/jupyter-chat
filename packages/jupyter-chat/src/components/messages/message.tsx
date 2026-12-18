/*
 * Copyright (c) Jupyter Development Team.
 * Distributed under the terms of the Modified BSD License.
 */

import { PromiseDelegate } from '@lumino/coreutils';
import React, { useCallback, useEffect, useState } from 'react';

import { MessageRenderer, RENDERED_CLASS } from './message-renderer';
import { MessageToolbar } from './toolbar';
import { AttachmentPreviewList } from '../attachments';
import { ChatInput } from '../input';
import { useChatContext } from '../../context';
import { InputModel } from '../../input-model';
import { IMessageContent, IMessage, INewMessage } from '../../types';
import { replaceSpanToMention } from '../../utils';

export const MESSAGE_CONTAINER_CLASS = 'jp-chat-message-container';

/**
 * The message component props.
 */
type ChatMessageProps = {
  /**
   * The message to display.
   */
  message: IMessage;
  /**
   * The index of the message in the list.
   */
  index: number;
  /**
   * Whether the message should be rendered as plain text.
   */
  renderAsText?: boolean;
};

/**
 * The message component body.
 */
export function ChatMessageBase(props: ChatMessageProps): JSX.Element {
  const { model } = useChatContext();
  const [message, setMessage] = useState<IMessageContent>(
    props.message.content
  );
  const [renderedDelegate, setRenderedDelegate] = useState<
    PromiseDelegate<void>
  >(props.message.renderedDelegate);
  const [edit, setEdit] = useState<boolean>(false);
  const [deleted, setDeleted] = useState<boolean>(false);
  const [canEdit, setCanEdit] = useState<boolean>(false);
  const [canDelete, setCanDelete] = useState<boolean>(false);

  const renderAsText = props.renderAsText && !message.mime_model;
  const canEditMessage = canEdit && !message.mime_model;
  const isEditing =
    edit && canEditMessage && !!model.getEditionModel(message.id);

  // Look if the message can be deleted or edited.
  useEffect(() => {
    // Init canDelete and canEdit state.
    setDeleted(message.deleted ?? false);
    if (model.user !== undefined && !message.deleted) {
      if (model.user.username === message.sender.username) {
        setCanEdit(model.updateMessage !== undefined);
        setCanDelete(model.deleteMessage !== undefined);
        return;
      }
      if (message.sender.bot) {
        setCanDelete(model.deleteMessage !== undefined);
      }
    } else {
      setCanEdit(false);
      setCanDelete(false);
    }
  }, [model, message]);

  // Listen for changes in the current message.
  useEffect(() => {
    function messageChanged() {
      setMessage(props.message.content);
      setRenderedDelegate(props.message.renderedDelegate);
    }

    props.message.changed.connect(messageChanged);

    // Initialize the message when the message is re-rendered.
    // FIX ? This seems to be required for outofband change, to get the new value,
    // even if when an outofband change occurs, all the messages are deleted and
    // recreated.
    setMessage(props.message.content);
    setRenderedDelegate(props.message.renderedDelegate);
    return () => {
      props.message.changed.disconnect(messageChanged);
    };
  }, [props.message]);

  // Create an input model only if the message is edited.
  const startEdition = useCallback((): void => {
    if (!canEditMessage || !(typeof message.body === 'string')) {
      return;
    }
    let body = message.body;
    message.mentions?.forEach(user => {
      body = replaceSpanToMention(body, user);
    });
    const inputModel = new InputModel({
      chatContext: model.createChatContext(),
      onSend: (newMessage: INewMessage) =>
        updateMessage(message.id, newMessage),
      onCancel: () => cancelEdition(),
      value: body,
      activeCellManager: model.activeCellManager,
      selectionWatcher: model.selectionWatcher,
      documentManager: model.documentManager,
      config: {
        sendWithShiftEnter: model.config.sendWithShiftEnter,
        inputPlaceholder: model.config.inputPlaceholder
      },
      attachments: structuredClone(message.attachments ?? []),
      mentions: message.mentions
    });
    model.addEditionModel(message.id, inputModel);
    setEdit(true);
  }, [canEditMessage, model, message]);

  // Cancel the current edition of the message.
  const cancelEdition = useCallback((): void => {
    model.getEditionModel(message.id)?.dispose();
    setEdit(false);
  }, [model, message]);

  useEffect(() => {
    if (edit && message.mime_model) {
      cancelEdition();
    }
  }, [cancelEdition, edit, message.mime_model]);

  // Update the content of the message.
  const updateMessage = useCallback(
    (id: string, newMessage: INewMessage): void => {
      const inputModel = model.getEditionModel(id);
      if (!canEdit || !inputModel || !model.updateMessage) {
        setEdit(false);
        return;
      }

      // Update the message. The input model omits the attachments when there are
      // none, so default to an empty list to drop the ones that were removed.
      const updatedMessage = {
        ...message,
        body: newMessage.body ?? '',
        attachments: newMessage.attachments ?? []
      };
      if (newMessage.mentions) {
        updatedMessage.mentions = newMessage.mentions;
      }

      model.updateMessage(id, updatedMessage);
      inputModel.dispose();
      setEdit(false);
    },
    [model, message, canEdit]
  );

  // Delete the message.
  const deleteMessage = useCallback(
    (id: string): void => {
      if (!canDelete) {
        return;
      }
      model.deleteMessage!(id);
    },
    [model, canDelete]
  );

  useEffect(() => {
    if (deleted || (renderAsText && !isEditing)) {
      renderedDelegate.resolve();
    }
  }, [deleted, isEditing, renderAsText, renderedDelegate]);

  // Empty if the message has been deleted.
  if (deleted) {
    return <div data-index={props.index}></div>;
  }

  return (
    <div data-index={props.index} className={MESSAGE_CONTAINER_CLASS}>
      {isEditing ? (
        <ChatInput
          onCancel={() => cancelEdition()}
          model={model.getEditionModel(message.id)!}
          edit={true}
        />
      ) : (
        <>
          {renderAsText ? (
            <div className={`${RENDERED_CLASS} jp-chat-plain-text-message`}>
              {message.body}
            </div>
          ) : (
            <MessageRenderer message={message} rendered={renderedDelegate} />
          )}
          <MessageToolbar
            edit={canEditMessage ? startEdition : undefined}
            delete={canDelete ? () => deleteMessage(message.id) : undefined}
          />
        </>
      )}
      {message.attachments && !isEditing && (
        // Display the attachments only if message is not edited, otherwise the
        // input component display them.
        <AttachmentPreviewList attachments={message.attachments} />
      )}
    </div>
  );
}

export const ChatMessage = React.memo(ChatMessageBase);

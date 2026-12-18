/*
 * Copyright (c) Jupyter Development Team.
 * Distributed under the terms of the Modified BSD License.
 */

import { Box } from '@mui/material';
import clsx from 'clsx';
import React, { useEffect, useState, useRef } from 'react';

import { MessageFooterComponent } from './footer';
import { ChatMessageHeader } from './header';
import { ChatMessage, MESSAGE_CONTAINER_CLASS } from './message';
import { MessagePreambleComponent } from './preamble';
import { Navigation } from './navigation';
import { WelcomeMessage } from './welcome';
import { ChatBodyPlaceholder } from './chat-body-placeholder';
import { ScrollContainer } from '../scroll-container';
import { useChatContext, useTranslator } from '../../context';
import { Message } from '../../message';
import { IChatModel } from '../../model';
import { IMessage, IConfig } from '../../types';

export const MESSAGE_CLASS = 'jp-chat-message';
const MESSAGES_BOX_CLASS = 'jp-chat-messages-container';
const MESSAGE_STACKED_CLASS = 'jp-chat-message-stacked';

/**
 * The messages list component.
 */
export function ChatMessages(): JSX.Element {
  const {
    area,
    messageFooterRegistry,
    messagePreambleRegistry,
    model,
    welcomeMessage
  } = useChatContext();
  const trans = useTranslator();

  const [messages, setMessages] = useState<IMessage[]>(model.messages);
  const [announcement, setAnnouncement] = useState<string>('');
  const refMsgBox = useRef<HTMLDivElement>(null);
  const [allRendered, setAllRendered] = useState<boolean>(false);
  const [showDeleted, setShowDeleted] = useState<boolean>(
    model.config.showDeleted ?? false
  );
  const pendingMessageIdsRef = useRef<Set<string>>(new Set());
  const prevWritersRef = useRef<IChatModel.IWriter[]>(model.writers);
  const [renderOwnMessagesAsPlainText, setRenderOwnMessagesAsPlainText] =
    useState(model.config.renderOwnMessagesAsPlainText ?? false);

  /**
   * Effect: fetch history and config on initial render
   */
  useEffect(() => {
    async function fetchHistory() {
      if (!model.getHistory) {
        return;
      }
      model
        .getHistory()
        .then(history =>
          setMessages(
            history.messages.map(message => new Message({ ...message }))
          )
        )
        .catch(e => console.error(e));
    }

    fetchHistory();
  }, [model]);

  const scrollContainerRef = useRef<HTMLDivElement>(null);
  // Starts true so the chat scrolls to bottom on first render.
  const shouldScrollRef = useRef<boolean>(true);

  /**
   * Effect: listen to model message and writer signals to update the message
   * list, auto-scroll, and announce new incoming messages to screen readers.
   */
  useEffect(() => {
    /**
     * Return the display name to announce for a message sender.
     */
    function getSenderName(message: IMessage): string {
      return (
        message.sender.display_name ||
        message.sender.name ||
        message.sender.username
      );
    }

    /**
     * Extract spoken text for a message, including MIME bundle or attachment fallbacks.
     */
    function getMessageText(message: IMessage): string {
      if (message.mime_model?.data) {
        const mimeData = message.mime_model.data;
        const textMime = mimeData['text/plain'] ?? mimeData['text/markdown'];
        if (typeof textMime === 'string' && textMime) {
          return textMime;
        }
        if (message.body) {
          return message.body;
        }
        const mimeType = Object.keys(mimeData)[0];
        return mimeType
          ? trans.__('MIME content (%1)', mimeType)
          : trans.__('MIME content');
      }
      if (message.body) {
        return message.body;
      }
      if (message.attachments?.length) {
        return trans.__('%1 attachment(s)', message.attachments.length);
      }
      return '';
    }

    /**
     * Announce a completed incoming message from another user via the polite live region.
     */
    function announceMessage(message: IMessage) {
      if (message.deleted || message.sender.username === model.user?.username) {
        return;
      }
      const content = getMessageText(message);
      if (!content) {
        return;
      }
      const nextAnnouncement = `${getSenderName(message)}: ${content}`;
      // Append a zero-width space if identical to the previous announcement so
      // repeated identical messages still mutate the live region DOM node.
      setAnnouncement(prev =>
        prev === nextAnnouncement
          ? `${nextAnnouncement}\u200B`
          : nextAnnouncement
      );
    }

    /**
     * Update the rendered messages and auto-scroll flag when `messagesUpdated` fires.
     *
     * We check `prevLastIdx` (length - 2) because by the time the signal fires,
     * `model.messages` already contains the new message.
     */
    function handleChatEvents() {
      const viewport = model.messagesInViewport ?? [];
      const prevLastIdx = model.messages.length - 2;
      shouldScrollRef.current =
        prevLastIdx < 0 || viewport.includes(prevLastIdx);

      setMessages([...model.messages]);
    }

    /**
     * Announce newly inserted messages immediately, or defer while a writer is
     * actively streaming/editing that message ID.
     */
    function handleMessagesAdded(_: IChatModel, addedMessages: IMessage[]) {
      for (const message of addedMessages) {
        if (model.writers.some(w => w.messageID === message.id)) {
          pendingMessageIdsRef.current.add(message.id);
        } else {
          announceMessage(message);
        }
      }
    }

    /**
     * Announce any deferred message once no writer is actively editing its ID.
     */
    function handleWritersChanged(
      _: IChatModel,
      writers: IChatModel.IWriter[]
    ) {
      const activeMessageIds = new Set(
        writers.map(w => w.messageID).filter((id): id is string => !!id)
      );
      for (const prevWriter of prevWritersRef.current) {
        const messageID = prevWriter.messageID;
        if (
          !messageID ||
          activeMessageIds.has(messageID) ||
          !pendingMessageIdsRef.current.has(messageID)
        ) {
          continue;
        }
        pendingMessageIdsRef.current.delete(messageID);
        const pendingMsg = model.messages.find(m => m.id === messageID);
        if (pendingMsg) {
          announceMessage(pendingMsg);
        }
      }
      prevWritersRef.current = writers;
    }

    model.messagesUpdated.connect(handleChatEvents);
    model.messagesAdded?.connect(handleMessagesAdded);
    model.writersChanged?.connect(handleWritersChanged);

    return () => {
      model.messagesUpdated.disconnect(handleChatEvents);
      model.messagesAdded?.disconnect(handleMessagesAdded);
      model.writersChanged?.disconnect(handleWritersChanged);
    };
  }, [model, trans]);

  /**
   * Effect: observe DOM mutations in the scroll container to keep the viewport
   * pinned to the bottom as message content renders asynchronously.
   *
   * A single scrollTop assignment on state change isn't enough because message
   * content (markdown, code blocks, images) renders after the initial DOM
   * commit. The MutationObserver fires on every subtree change, keeping us
   * pinned as content streams in or expands.
   *
   * The scroll listener lets a user manually scroll to the bottom during
   * streaming to re-engage auto-scroll, or scroll up to disengage it.
   */
  useEffect(() => {
    const el = scrollContainerRef.current;
    if (!el) {
      return;
    }

    const observer = new MutationObserver(() => {
      if (shouldScrollRef.current) {
        el.scrollTop = el.scrollHeight;
      }
    });

    const handleScroll = () => {
      const atBottom = el.scrollHeight - el.scrollTop - el.clientHeight < 40;
      shouldScrollRef.current = atBottom;
    };

    observer.observe(el, {
      childList: true,
      subtree: true,
      characterData: true
    });
    el.addEventListener('scroll', handleScroll);

    return () => {
      observer.disconnect();
      el.removeEventListener('scroll', handleScroll);
    };
  }, []);

  /**
   * Effect: Listen to the config change.
   */
  useEffect(() => {
    function handleConfigChange(_: IChatModel, config: IConfig) {
      setShowDeleted(config.showDeleted ?? false);
      setRenderOwnMessagesAsPlainText(
        config.renderOwnMessagesAsPlainText ?? false
      );
    }
    model.configChanged.connect(handleConfigChange);

    return () => {
      model.configChanged.disconnect(handleConfigChange);
    };
  }, [model]);

  /**
   * Observe the messages to update the current viewport and the unread messages.
   */
  useEffect(() => {
    const observer = new IntersectionObserver(entries => {
      // Used on first rendering, to ensure all the messages have been rendered once.
      if (!allRendered) {
        const promises = (
          showDeleted ? messages : messages.filter(message => !message.deleted)
        ).map(msg => msg.renderedDelegate.promise);
        Promise.all(promises).then(() => {
          setAllRendered(true);
        });
      }

      const unread = [...model.unreadMessages];
      let unreadModified = false;
      const inViewport = [...(model.messagesInViewport ?? [])];
      entries.forEach(entry => {
        const index = parseInt(entry.target.getAttribute('data-index') ?? '');
        if (!isNaN(index)) {
          const viewportIdx = inViewport.indexOf(index);
          if (!entry.isIntersecting && viewportIdx !== -1) {
            inViewport.splice(viewportIdx, 1);
          } else if (entry.isIntersecting && viewportIdx === -1) {
            inViewport.push(index);
          }
          if (unread.length) {
            const unreadIdx = unread.indexOf(index);
            if (unreadIdx !== -1 && entry.isIntersecting) {
              unread.splice(unreadIdx, 1);
              unreadModified = true;
            }
          }
        }
      });

      model.messagesInViewport = inViewport;

      // Ensure that all messages are rendered before updating unread messages, otherwise
      // it can lead to wrong assumption, because more messages are in the viewport
      // before they are rendered.
      if (allRendered && unreadModified) {
        model.unreadMessages = unread;
      }
    });

    /**
     * Observe the messages.
     */
    refMsgBox.current
      ?.querySelectorAll(`.${MESSAGE_CONTAINER_CLASS}`)
      .forEach(item => {
        observer.observe(item);
      });

    return () => {
      observer.disconnect();
    };
  }, [messages, showDeleted, allRendered]);

  const visibleMessages = messages
    .map((message, index) => ({ message, index }))
    .filter(({ message }) => showDeleted || !message.deleted);
  const horizontalPadding = area === 'main' ? 8 : 4;
  return (
    <>
      <ScrollContainer ref={scrollContainerRef} sx={{ flexGrow: 1 }}>
        {welcomeMessage && <WelcomeMessage content={welcomeMessage} />}
        {messages.length === 0 && <ChatBodyPlaceholder />}
        <Box
          sx={{
            paddingLeft: horizontalPadding,
            paddingRight: horizontalPadding,
            paddingTop: 4,
            paddingBottom: 16,
            display: 'flex',
            flexDirection: 'column',
            gap: 4
          }}
          ref={refMsgBox}
          className={clsx(MESSAGES_BOX_CLASS)}
          role="log"
          aria-live="off"
        >
          {/* Filter the deleted message if user don't expect to see it. */}
          {visibleMessages.map(({ message, index }) => {
            const isCurrentUser =
              model.user !== undefined &&
              model.user.username === message.sender.username;
            return (
              // extra div needed to ensure each bubble is on a new line
              <Box
                key={message.id}
                sx={{
                  ...(isCurrentUser && {
                    marginLeft: area === 'main' ? '25%' : '10%',
                    backgroundColor: 'var(--jp-layout-color2)',
                    border: 'none',
                    borderRadius: 2,
                    padding: 2
                  })
                }}
                className={clsx(
                  MESSAGE_CLASS,
                  message.stacked ? MESSAGE_STACKED_CLASS : ''
                )}
              >
                <ChatMessageHeader
                  message={message}
                  isCurrentUser={isCurrentUser}
                />
                {messagePreambleRegistry && (
                  <MessagePreambleComponent message={message} />
                )}
                <ChatMessage
                  message={message}
                  index={index}
                  renderAsText={renderOwnMessagesAsPlainText && isCurrentUser}
                />
                {messageFooterRegistry && (
                  <MessageFooterComponent message={message} />
                )}
              </Box>
            );
          })}
        </Box>
      </ScrollContainer>
      <Box
        role="status"
        aria-live="polite"
        aria-atomic="true"
        sx={{
          position: 'absolute',
          width: '1px',
          height: '1px',
          padding: 0,
          margin: '-1px',
          overflow: 'hidden',
          clip: 'rect(0, 0, 0, 0)',
          whiteSpace: 'nowrap',
          border: 0
        }}
      >
        {announcement}
      </Box>
      <Navigation refMsgBox={refMsgBox} allRendered={allRendered} />
    </>
  );
}

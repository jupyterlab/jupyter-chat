/*
 * Copyright (c) Jupyter Development Team.
 * Distributed under the terms of the Modified BSD License.
 */

import React from 'react';
import { createRoot, Root } from 'react-dom/client';
import { act } from 'react-dom/test-utils';
import { IRenderMimeRegistry } from '@jupyterlab/rendermime';

import { ChatMessages } from '../components/messages/messages';
import { ChatReactContext } from '../context';
import { MockChatModel } from './mocks';

jest.mock('../components/messages/toolbar', () => ({
  MessageToolbar: () => null
}));
jest.mock('../components/messages/navigation', () => ({
  Navigation: () => null
}));

describe('ChatMessages screen reader announcements', () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);
  });

  afterEach(() => {
    act(() => {
      root.unmount();
    });
    container.remove();
  });

  const renderMessages = (model: MockChatModel) => {
    act(() => {
      root.render(
        <ChatReactContext.Provider
          value={{
            model,
            rmRegistry: {
              createRenderer: () => ({
                renderModel: jest.fn(),
                dispose: jest.fn(),
                node: document.createElement('div')
              }),
              preferredMimeType: () => 'text/plain'
            } as unknown as IRenderMimeRegistry
          }}
        >
          <ChatMessages />
        </ChatReactContext.Provider>
      );
    });
  };

  it('sets role="log" and aria-live="off" on the messages container', () => {
    const model = new MockChatModel();
    renderMessages(model);

    const logEl = container.querySelector('.jp-chat-messages-container');
    expect(logEl?.getAttribute('role')).toBe('log');
    expect(logEl?.getAttribute('aria-live')).toBe('off');
  });

  it('does not announce initial history or own messages, and announces incoming messages', () => {
    const model = new MockChatModel();
    Object.defineProperty(model, 'user', {
      get: () => ({ username: 'me', display_name: 'Me' })
    });
    model.messageAdded({
      type: 'msg',
      id: 'hist-1',
      time: 1,
      body: 'History message',
      sender: { username: 'alice', display_name: 'Alice' }
    });

    renderMessages(model);

    const statusEl = container.querySelector('[role="status"]');
    expect(statusEl?.getAttribute('aria-live')).toBe('polite');
    expect(statusEl?.textContent).toBe('');

    act(() => {
      model.messageAdded({
        type: 'msg',
        id: 'own-1',
        time: 2,
        body: 'My own message',
        sender: { username: 'me', display_name: 'Me' }
      });
    });
    expect(statusEl?.textContent).toBe('');

    act(() => {
      model.messageAdded({
        type: 'msg',
        id: 'other-1',
        time: 3,
        body: 'Hello there',
        sender: { username: 'alice', display_name: 'Alice' }
      });
    });
    expect(statusEl?.textContent).toBe('Alice: Hello there');
  });

  it('waits to announce a writer message until the sender leaves writers', () => {
    const model = new MockChatModel();
    Object.defineProperty(model, 'user', {
      get: () => ({ username: 'me', display_name: 'Me' })
    });
    renderMessages(model);

    const statusEl = container.querySelector('[role="status"]');
    const botUser = { username: 'bot', display_name: 'Jupyternaut', bot: true };

    act(() => {
      model.setWritingStatus(botUser, { messageID: 'bot-1' });
      model.messageAdded({
        type: 'msg',
        id: 'bot-1',
        time: 4,
        body: 'Partial...',
        sender: botUser
      });
    });
    expect(statusEl?.textContent).toBe('');

    act(() => {
      model.messageAdded({
        type: 'msg',
        id: 'bot-1',
        time: 4,
        body: 'Complete answer',
        sender: botUser
      });
      model.clearWritingStatus(botUser);
    });
    expect(statusEl?.textContent).toBe('Jupyternaut: Complete answer');
  });

  it('announces MIME messages and repeated identical messages', () => {
    const model = new MockChatModel();
    Object.defineProperty(model, 'user', {
      get: () => ({ username: 'me', display_name: 'Me' })
    });
    renderMessages(model);

    const statusEl = container.querySelector('[role="status"]');
    const alice = { username: 'alice', display_name: 'Alice' };

    act(() => {
      model.messageAdded({
        type: 'msg',
        id: 'mime-1',
        time: 1,
        body: '',
        mime_model: { data: { 'text/plain': 'MIME text output' } },
        sender: alice
      });
    });
    expect(statusEl?.textContent).toBe('Alice: MIME text output');

    act(() => {
      model.messageAdded({
        type: 'msg',
        id: 'same-1',
        time: 2,
        body: 'Ping',
        sender: alice
      });
    });
    expect(statusEl?.textContent).toBe('Alice: Ping');

    act(() => {
      model.messageAdded({
        type: 'msg',
        id: 'same-2',
        time: 3,
        body: 'Ping',
        sender: alice
      });
    });
    expect(statusEl?.textContent).toBe('Alice: Ping\u200B');
  });
});

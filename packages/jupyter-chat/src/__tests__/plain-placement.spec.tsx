/*
 * Copyright (c) Jupyter Development Team.
 * Distributed under the terms of the Modified BSD License.
 */

import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { IRenderMimeRegistry } from '@jupyterlab/rendermime';
import { PromiseDelegate } from '@lumino/coreutils';
import { Widget } from '@lumino/widgets';
import { ChatMessage } from '../components/messages/message';
import { ChatReactContext } from '../context';
import { Message } from '../message';
import { IMessageContent } from '../types';
import { MockChatModel } from './mocks';

(
  globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT: boolean }
).IS_REACT_ACT_ENVIRONMENT = true;

it('switches safely before Markdown completes and preserves the message actions', async () => {
  const container = document.createElement('div');
  document.body.appendChild(container);
  const root = createRoot(container);
  const model = Object.assign(new MockChatModel({}), {
    user: { username: 'me' },
    updateMessage: jest.fn(),
    deleteMessage: jest.fn()
  });
  const pending = new PromiseDelegate<void>();
  const createRenderer = jest.fn();
  createRenderer.mockImplementationOnce(() =>
    Object.assign(new Widget(), { renderModel: () => pending.promise })
  );
  createRenderer.mockImplementation(() => {
    const widget = new Widget();
    return Object.assign(widget, {
      renderModel: async () => {
        widget.node.innerHTML = '<strong>Rendered</strong>';
      }
    });
  });
  const rmRegistry = {
    createRenderer,
    createModel: jest.fn(),
    preferredMimeType: () => 'text/plain'
  } as unknown as IRenderMimeRegistry;
  const body = '# Heading\n    <b>literal</b>\n**text**';
  const content: IMessageContent = {
    id: '1',
    type: 'msg',
    time: 1,
    sender: model.user,
    body
  };
  const message = new Message(content);
  const view = async (renderAsText: boolean, item = message): Promise<void> => {
    await act(async () =>
      root.render(
        <ChatReactContext.Provider value={{ model, rmRegistry }}>
          <ChatMessage message={item} index={0} renderAsText={renderAsText} />
        </ChatReactContext.Provider>
      )
    );
  };
  try {
    await view(false);
    expect(createRenderer).toHaveBeenCalledTimes(1);
    await view(true);
    expect(
      container.querySelector('.jp-chat-plain-text-message')?.textContent
    ).toBe(body);
    expect(container.querySelector('.jp-chat-plain-text-message b')).toBeNull();
    await expect(message.renderedDelegate.promise).resolves.toBeUndefined();
    expect(container.querySelector('[aria-label="Edit"]')).not.toBeNull();
    expect(container.querySelector('[aria-label="Delete"]')).not.toBeNull();
    await act(async () => pending.resolve());
    expect(createRenderer.mock.results[0].value.isDisposed).toBe(true);
    await view(false);
    expect(container.querySelector('strong')?.textContent).toBe('Rendered');
    await view(
      true,
      new Message({ ...content, sender: { ...model.user, bot: true } })
    );
    expect(container.querySelector('.jp-chat-plain-text-message')).toBeNull();
    const attachedMessage = new Message({
      ...content,
      attachments: [{ type: 'file', value: 'notes.txt' }]
    });
    await view(true, attachedMessage);
    const editButton = container.querySelector<HTMLButtonElement>(
      'button[aria-label="Edit"]'
    )!;
    await act(async () => editButton.click());
    const edition = model.getEditionModel(attachedMessage.id);
    expect(edition).toBeDefined();
    await act(async () =>
      attachedMessage.update({
        mime_model: { data: { 'text/plain': 'rich' } }
      })
    );
    expect(model.getEditionModel(attachedMessage.id)).toBeUndefined();
    expect(container.textContent).toContain('notes.txt');
    expect(container.querySelector('.jp-chat-plain-text-message')).toBeNull();
    expect(container.querySelector('[aria-label="Edit"]')).toBeNull();
    expect(container.querySelector('[aria-label="Delete"]')).not.toBeNull();
  } finally {
    await act(async () => root.unmount());
    container.remove();
  }
});

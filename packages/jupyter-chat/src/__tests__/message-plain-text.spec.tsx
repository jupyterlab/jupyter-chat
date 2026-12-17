/*
 * Copyright (c) Jupyter Development Team.
 * Distributed under the terms of the Modified BSD License.
 */

import React, { act } from 'react';
import { createRoot, Root } from 'react-dom/client';
import { IRenderMimeRegistry } from '@jupyterlab/rendermime';
import { PromiseDelegate } from '@lumino/coreutils';
import { Widget } from '@lumino/widgets';
import { ChatMessage } from '../components/messages/message';
import { ChatReactContext } from '../context';
import { Message } from '../message';
import { MockChatModel } from './mocks';

(
  globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT: boolean }
).IS_REACT_ACT_ENVIRONMENT = true;

describe('ChatMessage plain-text display', () => {
  const body = '# Heading\n    <b>literal</b>\n**text**';
  let container: HTMLDivElement;
  let root: Root;
  let model: MockChatModel;
  let message: Message;
  let createRenderer: jest.Mock;
  let rmRegistry: IRenderMimeRegistry;

  const render = async (renderAsText: boolean): Promise<void> => {
    await act(async () =>
      root.render(
        <ChatReactContext.Provider value={{ model, rmRegistry }}>
          <ChatMessage
            message={message}
            index={0}
            renderAsText={renderAsText}
          />
        </ChatReactContext.Provider>
      )
    );
  };

  const plainText = () =>
    container.querySelector('.jp-chat-plain-text-message');
  const action = (name: string) =>
    container.querySelector<HTMLButtonElement>(`button[aria-label="${name}"]`);

  beforeEach(() => {
    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);
    model = new MockChatModel();
    message = new Message({
      id: '1',
      type: 'msg',
      time: 1,
      sender: model.user,
      body
    });
    createRenderer = jest.fn(() => {
      const widget = new Widget();
      return Object.assign(widget, {
        renderModel: async () => {
          widget.node.innerHTML = '<strong>Rendered</strong>';
        }
      });
    });
    rmRegistry = {
      createRenderer,
      createModel: jest.fn(),
      preferredMimeType: () => 'text/plain'
    } as unknown as IRenderMimeRegistry;
  });

  afterEach(async () => {
    await act(async () => root.unmount());
    model.dispose();
    container.remove();
  });

  it('displays the body literally and keeps the message actions', async () => {
    await render(true);

    expect(plainText()?.textContent).toBe(body);
    expect(plainText()?.querySelector('b')).toBeNull();
    expect(createRenderer).not.toHaveBeenCalled();
    await expect(message.renderedDelegate.promise).resolves.toBeUndefined();
    expect(action('Edit')).not.toBeNull();
    expect(action('Delete')).not.toBeNull();
  });

  it('restores Markdown rendering when plain text is turned off', async () => {
    await render(true);
    expect(plainText()).not.toBeNull();

    await render(false);

    expect(plainText()).toBeNull();
    expect(createRenderer).toHaveBeenCalledWith('text/markdown');
    expect(container.querySelector('strong')?.textContent).toBe('Rendered');
  });

  it('disposes a pending Markdown renderer when switching to plain text', async () => {
    const pending = new PromiseDelegate<void>();
    const renderer = Object.assign(new Widget(), {
      renderModel: () => pending.promise
    });
    createRenderer.mockReturnValueOnce(renderer);

    await render(false);
    expect(createRenderer).toHaveBeenCalledTimes(1);
    await render(true);
    await act(async () => pending.resolve());

    expect(renderer.isDisposed).toBe(true);
    expect(plainText()?.textContent).toBe(body);
  });

  it('closes the editor and restores attachments when a MIME bundle arrives', async () => {
    message.update({ attachments: [{ type: 'file', value: 'notes.txt' }] });
    await render(true);
    await act(async () => action('Edit')!.click());

    const disposed = jest.fn();
    model.getEditionModel(message.id)!.onDisposed.connect(disposed);
    expect(container.querySelector('textarea[role="combobox"]')).not.toBeNull();

    await act(async () =>
      message.update({ mime_model: { data: { 'text/plain': 'rich' } } })
    );

    expect(container.querySelector('textarea[role="combobox"]')).toBeNull();
    expect(disposed).toHaveBeenCalledTimes(1);
    expect(model.getEditionModel(message.id)).toBeUndefined();
    expect(container.textContent).toContain('notes.txt');
    expect(plainText()).toBeNull();
    expect(createRenderer).toHaveBeenCalledWith('text/plain');
    expect(action('Edit')).toBeNull();
    expect(action('Delete')).not.toBeNull();
  });
});

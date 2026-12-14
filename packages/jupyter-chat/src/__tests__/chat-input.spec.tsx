/*
 * Copyright (c) Jupyter Development Team.
 * Distributed under the terms of the Modified BSD License.
 */

import { IRenderMimeRegistry } from '@jupyterlab/rendermime';
import React, { act } from 'react';
import { createRoot, Root } from 'react-dom/client';

// React 18 asks test environments to declare themselves, otherwise every
// `act` call warns.
(
  globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT: boolean }
).IS_REACT_ACT_ENVIRONMENT = true;

import { ChatInput } from '../components/input/chat-input';
import { ChatReactContext } from '../context';
import { IChatContext } from '../model';
import { IConfig, IMessageContent } from '../types';
import { MockChatModel } from './mocks';

const DEFAULT_PLACEHOLDER = 'Type a chat message, @ to mention...';

describe('ChatInput placeholder', () => {
  let container: HTMLDivElement;
  let root: Root;

  const render = (config?: IConfig): MockChatModel => {
    const model = new MockChatModel({ config });
    act(() => {
      root.render(
        <ChatReactContext.Provider
          value={{ model, rmRegistry: {} as IRenderMimeRegistry }}
        >
          <ChatInput model={model.input} />
        </ChatReactContext.Provider>
      );
    });
    return model;
  };

  const placeholder = (): string | null =>
    container.querySelector('[role="combobox"]')!.getAttribute('placeholder');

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

  it('should use the default placeholder when none is configured', () => {
    render();
    expect(placeholder()).toBe(DEFAULT_PLACEHOLDER);
  });

  it('should use the configured placeholder', () => {
    render({ inputPlaceholder: 'Ask the assistant' });
    expect(placeholder()).toBe('Ask the assistant');
  });

  it('should use an empty configured placeholder as is', () => {
    render({ inputPlaceholder: '' });
    expect(placeholder()).toBe('');
  });

  it('should follow a later change of the configuration', () => {
    const model = render();

    act(() => {
      model.config = { inputPlaceholder: 'Ask the assistant' };
    });
    expect(placeholder()).toBe('Ask the assistant');

    // Unsetting it is the way back to the default, an empty string is not.
    act(() => {
      model.config = { inputPlaceholder: '' };
    });
    expect(placeholder()).toBe('');

    act(() => {
      model.config = { inputPlaceholder: undefined };
    });
    expect(placeholder()).toBe(DEFAULT_PLACEHOLDER);
  });

  it('should keep the default placeholder on an unrelated change', () => {
    const model = render();

    act(() => {
      model.config = { sendWithShiftEnter: true };
    });
    expect(placeholder()).toBe(DEFAULT_PLACEHOLDER);
  });
});

describe('ChatInput sent messages history', () => {
  let container: HTMLDivElement;
  let root: Root;
  let model: MockChatModel;

  const message = (body: string, username: string, deleted = false) =>
    ({ body, deleted, sender: { username } }) as IMessageContent;

  const textarea = (): HTMLTextAreaElement =>
    container.querySelector('[role="combobox"]')!;

  const press = (key: string) => {
    act(() => {
      textarea().dispatchEvent(
        new KeyboardEvent('keydown', { key, bubbles: true })
      );
    });
  };

  beforeEach(() => {
    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);
    model = new MockChatModel({});
    model.input.chatContext = {
      user: { username: 'me' },
      messages: [
        message('first', 'me'),
        message('from someone else', 'other'),
        message('deleted', 'me', true),
        message('second', 'me')
      ]
    } as unknown as IChatContext;
    act(() => {
      root.render(
        <ChatReactContext.Provider
          value={{ model, rmRegistry: {} as IRenderMimeRegistry }}
        >
          <ChatInput model={model.input} />
        </ChatReactContext.Provider>
      );
    });
  });

  afterEach(() => {
    act(() => {
      root.unmount();
    });
    container.remove();
  });

  it('should cycle through the sent messages with the arrow keys', () => {
    press('ArrowUp');
    expect(textarea().value).toBe('second');
    press('ArrowUp');
    expect(textarea().value).toBe('first');
    press('ArrowUp');
    expect(textarea().value).toBe('first');
    press('ArrowDown');
    expect(textarea().value).toBe('second');
    press('ArrowDown');
    expect(textarea().value).toBe('');
  });

  it('should not replace a message being written', () => {
    act(() => {
      model.input.value = 'draft';
    });
    press('ArrowUp');
    expect(textarea().value).toBe('draft');
  });
});

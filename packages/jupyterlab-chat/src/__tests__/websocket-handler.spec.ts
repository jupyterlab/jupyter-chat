/*
 * Copyright (c) Jupyter Development Team.
 * Distributed under the terms of the Modified BSD License.
 */

import { Signal } from '@lumino/signaling';

import { LabChatModel } from '../model';
import { IWidgetConfig } from '../token';
import { WebSocketHandler } from '../websocket-handler';
import { CLIENT, SERVER } from '../ws-messages';
import { YChat } from '../ychat';

const TEST_USER = {
  username: 'test-user',
  name: 'Test User',
  display_name: 'Test',
  initials: 'TU',
  color: '#aabbcc'
};

const REMOTE_USER = {
  username: 'remote-user',
  name: 'Remote User',
  display_name: 'Remote',
  initials: 'RU'
};

const flushPromises = () => new Promise(resolve => setTimeout(resolve, 0));

function makeWidgetConfig(): IWidgetConfig {
  const owner = {} as IWidgetConfig;
  owner.config = {};
  (owner as any).configChanged = new Signal<IWidgetConfig, any>(owner);
  return owner;
}

function makeModel(): LabChatModel {
  const model = new LabChatModel({
    widgetConfig: makeWidgetConfig(),
    user: TEST_USER,
    sharedModel: YChat.create(),
    collaborative: false
  });
  model.markDocumentSynced();
  return model;
}

/**
 * Create a handler wired to `model` but with no live socket.
 * `initialize()` is intentionally not called so no WebSocket is opened.
 */
function makeHandler(model: LabChatModel): WebSocketHandler {
  return new WebSocketHandler({
    serverSettings: {} as any,
    model
  });
}

/** Feed a server frame directly into the handler's private message processor. */
function dispatch(handler: WebSocketHandler, frame: object): void {
  (handler as any)._handleMessage({ type: SERVER, ...frame });
}

describe('WebSocketHandler.updateMessage', () => {
  const MESSAGE = {
    type: 'msg' as const,
    id: 'msg-1',
    body: 'hello',
    time: 1000,
    sender: TEST_USER
  };
  let handler: WebSocketHandler;
  let send: jest.Mock;

  beforeEach(() => {
    handler = makeHandler(makeModel());
    send = jest.fn();
    (handler as any)._socket = { send, close: jest.fn() };
  });

  afterEach(() => {
    handler.dispose();
  });

  it('sends an empty attachments list, to remove the attachments', () => {
    handler.updateMessage('msg-1', { ...MESSAGE, attachments: [] });

    expect(JSON.parse(send.mock.calls[0][0])).toMatchObject({
      action: 'edit',
      id: 'msg-1',
      attachments: []
    });
  });

  it('does not send the attachments when they are not provided', () => {
    handler.updateMessage('msg-1', MESSAGE);

    expect(JSON.parse(send.mock.calls[0][0])).not.toHaveProperty('attachments');
  });
});

describe('WebSocketHandler._handleMessage', () => {
  let model: LabChatModel;
  let handler: WebSocketHandler;

  beforeEach(() => {
    model = makeModel();
    handler = makeHandler(model);
  });

  afterEach(() => {
    Signal.clearData(model);
    handler.dispose();
  });

  describe('writing frame', () => {
    it('adds the writer to the model when state is true', () => {
      dispatch(handler, {
        action: 'writing',
        user: REMOTE_USER,
        state: true,
        typingIndicator: 'is writing!'
      });

      const writers = model.writers;
      expect(writers).toHaveLength(1);
      expect(writers[0].user.username).toBe('remote-user');
      expect(writers[0].typingIndicator).toBe('is writing!');
    });

    it('removes the writer from the model when state is false', () => {
      dispatch(handler, { action: 'writing', user: REMOTE_USER, state: true });
      dispatch(handler, { action: 'writing', user: REMOTE_USER, state: false });

      expect(model.writers).toHaveLength(0);
    });

    it('ignores the frame when the user is the connected user', () => {
      dispatch(handler, { action: 'writing', user: TEST_USER, state: true });

      expect(model.writers).toHaveLength(0);
    });
  });

  describe('message frame', () => {
    const ATTACHMENT = { type: 'file', value: 'notes.md' };
    const MESSAGE = {
      id: 'msg-1',
      body: 'hello',
      time: 1000,
      sender: TEST_USER.username
    };

    it('removes the attachments of a message updated with an empty list', async () => {
      dispatch(handler, {
        action: 'message',
        message: { ...MESSAGE, attachments: [ATTACHMENT] }
      });
      await flushPromises();
      expect(model.messages[0].attachments).toEqual([ATTACHMENT]);

      dispatch(handler, {
        action: 'message',
        message: { ...MESSAGE, attachments: [] }
      });
      await flushPromises();

      expect(model.messages[0].attachments).toBeUndefined();
    });

    it('keeps the attachments of a message updated without the attachments', async () => {
      dispatch(handler, {
        action: 'message',
        message: { ...MESSAGE, attachments: [ATTACHMENT] }
      });
      dispatch(handler, {
        action: 'message',
        message: { ...MESSAGE, body: 'updated' }
      });
      await flushPromises();

      expect(model.messages[0].body).toBe('updated');
      expect(model.messages[0].attachments).toEqual([ATTACHMENT]);
    });
  });

  describe('metadata frame', () => {
    it('applies the metadata key to the shared model', () => {
      dispatch(handler, {
        action: 'metadata',
        metadata: { banner: { text: 'hello from server' } }
      });

      expect(model.sharedModel.getSource().metadata).toMatchObject({
        banner: { text: 'hello from server' }
      });
    });

    it('applies multiple metadata keys in one frame', () => {
      dispatch(handler, {
        action: 'metadata',
        metadata: { foo: 'a', bar: 'b' }
      });

      const metadata = model.sharedModel.getSource().metadata;
      expect(metadata).toMatchObject({ foo: 'a', bar: 'b' });
    });

    it('removes the metadata keys with a null value', () => {
      dispatch(handler, { action: 'metadata', metadata: { foo: 'a' } });
      dispatch(handler, { action: 'metadata', metadata: { foo: null } });

      expect(model.sharedModel.getSource().metadata).not.toHaveProperty('foo');
    });
  });

  describe('users frame', () => {
    it('adds the user to the shared model', () => {
      dispatch(handler, {
        action: 'users',
        users: { 'remote-user': REMOTE_USER }
      });

      const stored = model.sharedModel.getUser('remote-user');
      expect(stored).toMatchObject({
        username: 'remote-user',
        display_name: 'Remote'
      });
    });

    it('does not overwrite a user that is already in the shared model', () => {
      model.sharedModel.setUser({ ...REMOTE_USER, display_name: 'Original' });

      dispatch(handler, {
        action: 'users',
        users: { 'remote-user': { ...REMOTE_USER, display_name: 'Updated' } }
      });

      expect(model.sharedModel.getUser('remote-user')?.display_name).toBe(
        'Original'
      );
    });
  });
});

describe('WebSocketHandler.setMetadata', () => {
  it('sends a metadata frame to the server', () => {
    const model = makeModel();
    const handler = makeHandler(model);
    const send = jest.fn();
    (handler as any)._socket = { send, close: jest.fn() };

    handler.setMetadata({ title: 'My chat' });

    expect(send).toHaveBeenCalledTimes(1);
    expect(JSON.parse(send.mock.calls[0][0])).toEqual({
      type: CLIENT,
      action: 'metadata',
      metadata: { title: 'My chat' }
    });
    Signal.clearData(model);
    handler.dispose();
  });
});

describe('WebSocketHandler.initialize', () => {
  const OriginalWebSocket = globalThis.WebSocket;
  let urls: string[];

  beforeEach(() => {
    urls = [];
    (globalThis as any).WebSocket = class {
      constructor(url: string) {
        urls.push(url);
      }
      close(): void {
        // no-op
      }
    };
  });

  afterEach(() => {
    globalThis.WebSocket = OriginalWebSocket;
  });

  function openedUrl(path: string, token = ''): string {
    const model = makeModel();
    const handler = new WebSocketHandler({
      serverSettings: { wsUrl: 'ws://localhost:8888/', token } as any,
      model
    });
    handler.setPath(path);
    handler.initialize();
    Signal.clearData(model);
    handler.dispose();
    return urls[0];
  }

  it('connects to a chat at the root', () => {
    expect(openedUrl('test.chat')).toBe(
      'ws://localhost:8888/api/chat/ws/test.chat'
    );
  });

  it('keeps the slashes of a chat in a subfolder', () => {
    expect(openedUrl('sub/dir/test.chat')).toBe(
      'ws://localhost:8888/api/chat/ws/sub/dir/test.chat'
    );
  });

  it('encodes special characters within each path segment', () => {
    expect(openedUrl('my dir/a#b?c%d.chat')).toBe(
      'ws://localhost:8888/api/chat/ws/my%20dir/a%23b%3Fc%25d.chat'
    );
  });

  it('appends the token as a query parameter', () => {
    expect(openedUrl('sub/test.chat', 'a b')).toBe(
      'ws://localhost:8888/api/chat/ws/sub/test.chat?token=a%20b'
    );
  });
});

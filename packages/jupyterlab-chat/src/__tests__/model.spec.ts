/*
 * Copyright (c) Jupyter Development Team.
 * Distributed under the terms of the Modified BSD License.
 */

import { ServerConnection } from '@jupyterlab/services';
import { UUID } from '@lumino/coreutils';
import { Signal } from '@lumino/signaling';

import { LabChatModelFactory } from '../factory';
import { LabChatModel } from '../model';
import { IWidgetConfig } from '../token';
import { YChat } from '../ychat';

const flushPromises = () => new Promise(resolve => setTimeout(resolve, 0));

const TEST_USER = {
  username: 'test-user',
  name: 'Test User',
  display_name: 'Test',
  initials: 'TU',
  color: '#aabbcc'
};

const TEST_BOT = {
  username: 'test-bot',
  name: 'Test Bot',
  display_name: 'Bot',
  initials: 'BU',
  color: '#aabbcc',
  bot: true
};

function makeWidgetConfig(): IWidgetConfig {
  const owner = {} as IWidgetConfig;
  owner.config = {};
  (owner as any).configChanged = new Signal<IWidgetConfig, any>(owner);
  return owner;
}

describe('LabChatModel', () => {
  let sharedModel: YChat;
  let model: LabChatModel;

  beforeEach(() => {
    sharedModel = YChat.create();
    model = new LabChatModel({
      widgetConfig: makeWidgetConfig(),
      user: TEST_USER,
      sharedModel,
      collaborative: true
    });
    model.markDocumentSynced();
  });

  afterEach(() => {
    Signal.clearData(model);
    sharedModel.dispose();
  });

  describe('name', () => {
    it('should be the file name without extension without title', () => {
      model.path = 'chats/2024/my-chat.chat';
      expect(model.path).toBe('chats/2024/my-chat.chat');
      expect(model.name).toBe('my-chat');
    });

    it('should only strip the trailing extension', () => {
      model.path = 'a.chat.dir/b.chat.chat';
      expect(model.name).toBe('b.chat');
    });

    it('should not depend on the default directory', () => {
      const widgetConfig = makeWidgetConfig();
      widgetConfig.config = { defaultDirectory: 'other' } as any;
      const other = new LabChatModel({
        widgetConfig,
        user: TEST_USER,
        collaborative: true
      });
      other.path = 'chats/my-chat.chat';
      expect(other.name).toBe('my-chat');
      other.dispose();
    });

    it('should be the title when the chat has one', () => {
      model.path = 'chats/my-chat.chat';
      const names: string[] = [];
      model.nameChanged.connect((_, name) => names.push(name));

      sharedModel.setMetadata('title', 'My chat');
      expect(model.name).toBe('My chat');

      // The title is kept when the file is renamed.
      model.path = 'chats/renamed.chat';
      expect(model.name).toBe('My chat');

      // An empty title falls back to the file name.
      sharedModel.setMetadata('title', '  ');
      expect(model.name).toBe('renamed');

      expect(names).toEqual(['My chat', 'renamed']);
    });

    it('should be the title of the synced document when ready', () => {
      const other = YChat.create();
      other.setSource({ metadata: { id: 'abc', title: 'My chat' } });
      const otherModel = new LabChatModel({
        widgetConfig: makeWidgetConfig(),
        user: TEST_USER,
        sharedModel: other,
        collaborative: true
      });
      otherModel.path = 'chats/my-chat.chat';
      otherModel.markDocumentSynced();
      expect(otherModel.name).toBe('My chat');
      otherModel.dispose();
      other.dispose();
    });
  });

  describe('title', () => {
    it('should set the title in the shared model and update the name', () => {
      model.path = 'chats/my-chat.chat';
      expect(model.title).toBeUndefined();

      model.title = '  My chat ';

      expect(sharedModel.getMetadata('title')).toBe('My chat');
      expect(model.title).toBe('My chat');
      expect(model.name).toBe('My chat');
    });

    it('should fall back to the file name when the title is emptied', () => {
      model.path = 'chats/my-chat.chat';
      model.title = 'My chat';

      model.title = '';

      expect(model.title).toBeUndefined();
      expect(model.name).toBe('my-chat');
      expect(sharedModel.getSource().metadata).not.toHaveProperty('title');
    });

    it('should send the title to the server in websocket mode', () => {
      const wsSharedModel = YChat.create();
      const wsModel = new LabChatModel({
        widgetConfig: makeWidgetConfig(),
        user: TEST_USER,
        sharedModel: wsSharedModel,
        collaborative: false
      });
      const setMetadata = jest.fn();
      (wsModel as any)._wsHandler = { setMetadata };

      wsModel.title = 'My chat';

      expect(setMetadata).toHaveBeenCalledWith({ title: 'My chat' });
      // The shared model is updated when the server pushes the title back.
      expect(wsSharedModel.getMetadata('title')).toBeUndefined();

      // An empty title asks the server to remove it.
      wsModel.title = ' ';
      expect(setMetadata).toHaveBeenLastCalledWith({ title: null });
      Signal.clearData(wsModel);
      wsSharedModel.dispose();
    });
  });

  describe('message update via websocket handler', () => {
    let wsModel: LabChatModel;
    let updateMessageSpy: jest.Mock;

    beforeEach(() => {
      wsModel = new LabChatModel({
        widgetConfig: makeWidgetConfig(),
        user: TEST_USER,
        sharedModel: YChat.create(),
        collaborative: false
      });
      updateMessageSpy = jest.fn();
      (wsModel as any)._wsHandler = { updateMessage: updateMessageSpy };
    });

    afterEach(() => {
      Signal.clearData(wsModel);
    });

    it('should pass edited=true when a user message is updated via websocket', () => {
      const id = 'msg-1';
      wsModel.updateMessage(id, {
        type: 'msg',
        id,
        body: 'updated',
        time: 1000,
        sender: TEST_USER
      });

      expect(updateMessageSpy).toHaveBeenCalledTimes(1);
      expect(updateMessageSpy.mock.calls[0][1]).toMatchObject({ edited: true });
    });

    it('should pass edited=undefined when a bot message is updated via websocket', () => {
      const id = 'msg-1';
      wsModel.updateMessage(id, {
        type: 'msg',
        id,
        body: 'updated',
        time: 1000,
        sender: TEST_BOT
      });

      expect(updateMessageSpy).toHaveBeenCalledTimes(1);
      expect(updateMessageSpy.mock.calls[0][1]).toMatchObject({
        edited: undefined
      });
    });

    it('should preserve existing edited value when a bot message is updated via websocket', () => {
      const id = 'msg-1';
      wsModel.updateMessage(id, {
        type: 'msg',
        id,
        body: 'updated',
        time: 1000,
        sender: TEST_BOT,
        edited: true
      });

      expect(updateMessageSpy).toHaveBeenCalledTimes(1);
      expect(updateMessageSpy.mock.calls[0][1]).toMatchObject({ edited: true });
    });
  });

  describe('message update from model', () => {
    it('should set edited when user message is updated', async () => {
      const id = model.sendMessage({
        body: 'original',
        sender: TEST_USER
      }) as string;
      await flushPromises();

      model.updateMessage(id, {
        type: 'msg',
        id,
        body: 'updated',
        time: 1000,
        sender: TEST_USER
      });
      await flushPromises();

      expect(model.messages[0].body).toBe('updated');
      expect(model.messages[0].edited).toBe(true);
    });

    it('should not set edited when bot message is updated', async () => {
      const id = model.sendMessage({
        body: 'original',
        sender: TEST_BOT
      }) as string;
      await flushPromises();

      model.updateMessage(id, {
        type: 'msg',
        id,
        body: 'updated',
        time: 1000,
        sender: TEST_BOT
      });
      await flushPromises();

      expect(model.messages[0].body).toBe('updated');
      expect(model.messages[0].edited).toBeUndefined();
    });

    it('should remove the attachments when updated with an empty list', async () => {
      const id = model.sendMessage({
        body: 'original',
        sender: TEST_USER,
        attachments: [{ type: 'file', value: 'notes.md' }]
      }) as string;
      await flushPromises();
      expect(model.messages[0].attachments).toHaveLength(1);

      model.updateMessage(id, {
        type: 'msg',
        id,
        body: 'original',
        time: 1000,
        sender: TEST_USER,
        attachments: []
      });
      await flushPromises();

      expect(model.messages[0].attachments).toBeUndefined();
    });
  });

  describe('message attribute updates from shared model', () => {
    it('should reflect a body change', async () => {
      const id = UUID.uuid4();
      sharedModel.addMessage({
        type: 'msg',
        id,
        body: 'original',
        time: 1000,
        sender: TEST_USER.username
      });
      await flushPromises();

      sharedModel.updateMessage(0, {
        type: 'msg',
        id,
        body: 'updated',
        time: 1000,
        sender: TEST_USER.username
      });
      await flushPromises();

      expect(model.messages[0].body).toBe('updated');
    });

    it('should reflect a mime_model change', async () => {
      const id = UUID.uuid4();
      sharedModel.addMessage({
        type: 'msg',
        id,
        body: '',
        time: 1000,
        sender: TEST_USER.username
      });
      await flushPromises();

      const mimeModel = { data: { 'text/plain': 'streamed output' } };
      sharedModel.updateMessage(0, {
        type: 'msg',
        id,
        body: '',
        time: 1000,
        sender: TEST_USER.username,
        mime_model: mimeModel
      });
      await flushPromises();

      expect(model.messages[0].mime_model).toEqual(mimeModel);
    });
  });

  describe('ready resolves after messages are loaded', () => {
    it('messages present in sharedModel before sync are buffered, not yet in model', () => {
      const sm = YChat.create();
      const m = new LabChatModel({
        widgetConfig: makeWidgetConfig(),
        user: TEST_USER,
        sharedModel: sm,
        collaborative: true
      });
      sm.addMessage({
        type: 'msg',
        id: UUID.uuid4(),
        body: 'pre-sync',
        time: 1000,
        sender: TEST_USER.username
      });
      // Not yet synced: message must be buffered, not inserted.
      expect(m.messages).toHaveLength(0);
      sm.dispose();
    });

    it('messages are in model.messages when ready resolves', async () => {
      const sm = YChat.create();
      const m = new LabChatModel({
        widgetConfig: makeWidgetConfig(),
        user: TEST_USER,
        sharedModel: sm,
        collaborative: true
      });
      sm.addMessage({
        type: 'msg',
        id: UUID.uuid4(),
        body: 'pre-sync',
        time: 1000,
        sender: TEST_USER.username
      });

      m.markDocumentSynced();
      await m.ready;

      expect(m.messages).toHaveLength(1);
      expect(m.messages[0].body).toBe('pre-sync');
      sm.dispose();
    });

    it('model.messages is already populated inside the ready .then() callback', async () => {
      const sm = YChat.create();
      const m = new LabChatModel({
        widgetConfig: makeWidgetConfig(),
        user: TEST_USER,
        sharedModel: sm,
        collaborative: true
      });
      sm.addMessage({
        type: 'msg',
        id: UUID.uuid4(),
        body: 'pre-sync',
        time: 1000,
        sender: TEST_USER.username
      });

      let messagesAtReady = -1;
      const check = m.ready.then(() => {
        messagesAtReady = m.messages.length;
      });

      m.markDocumentSynced();
      await check;

      expect(messagesAtReady).toBe(1);
      sm.dispose();
    });

    it('messages added after sync are inserted directly without buffering', async () => {
      await model.ready;

      sharedModel.addMessage({
        type: 'msg',
        id: UUID.uuid4(),
        body: 'post-sync',
        time: 1000,
        sender: TEST_USER.username
      });

      expect(model.messages).toHaveLength(1);
      expect(model.messages[0].body).toBe('post-sync');
    });
  });

  describe('rerender tracking', () => {
    it('should replace renderedDelegate when mime_model changes', async () => {
      const id = UUID.uuid4();
      sharedModel.addMessage({
        type: 'msg',
        id,
        body: '',
        time: 1000,
        sender: TEST_USER.username
      });
      await flushPromises();

      const delegateBefore = model.messages[0].renderedDelegate;

      sharedModel.updateMessage(0, {
        type: 'msg',
        id,
        body: '',
        time: 1000,
        sender: TEST_USER.username,
        mime_model: { data: { 'text/plain': 'streamed output' } }
      });
      await flushPromises();

      expect(model.messages[0].renderedDelegate).not.toBe(delegateBefore);
    });

    it('should not replace renderedDelegate when only edited changes', async () => {
      const id = UUID.uuid4();
      sharedModel.addMessage({
        type: 'msg',
        id,
        body: 'hello',
        time: 1000,
        sender: TEST_USER.username
      });
      await flushPromises();

      const delegateBefore = model.messages[0].renderedDelegate;

      sharedModel.updateMessage(0, {
        type: 'msg',
        id,
        body: 'hello',
        time: 1000,
        sender: TEST_USER.username,
        edited: true
      });
      await flushPromises();

      expect(model.messages[0].renderedDelegate).toBe(delegateBefore);
    });
  });

  describe('without a chat server', () => {
    let webSocket: jest.SpyInstance;

    beforeEach(() => {
      webSocket = jest.spyOn(window, 'WebSocket');
    });

    afterEach(() => {
      webSocket.mockRestore();
    });

    it('should load the chat file without opening a websocket', async () => {
      const get = jest.fn().mockResolvedValue({
        content: JSON.stringify({
          messages: [
            {
              type: 'msg',
              id: 'msg-1',
              body: 'stored',
              time: 1000,
              sender: TEST_USER.username
            }
          ],
          users: { [TEST_USER.username]: TEST_USER },
          attachments: {},
          metadata: { id: 'stored-id' }
        })
      });
      const serverless = new LabChatModel({
        widgetConfig: makeWidgetConfig(),
        user: TEST_USER,
        sharedModel: YChat.create(),
        collaborative: false,
        documentManager: { services: { contents: { get } } } as any
      });
      serverless.path = 'untitled.chat';
      serverless.markDocumentSynced();

      await expect(serverless.ready).resolves.toBe('stored-id');
      expect(get).toHaveBeenCalledWith(
        'untitled.chat',
        expect.objectContaining({ content: true })
      );
      expect(serverless.messages).toHaveLength(1);
      expect(serverless.messages[0].body).toBe('stored');
      expect(webSocket).not.toHaveBeenCalled();
      Signal.clearData(serverless);
    });

    it('should save the chat file when a message is sent', async () => {
      const save = jest.fn().mockResolvedValue({});
      const serverless = new LabChatModel({
        widgetConfig: makeWidgetConfig(),
        user: TEST_USER,
        sharedModel: YChat.create(),
        collaborative: false,
        documentManager: {
          services: {
            contents: {
              get: jest.fn().mockResolvedValue({ content: '' }),
              save
            }
          }
        } as any
      });
      serverless.path = 'untitled.chat';
      serverless.markDocumentSynced();
      await serverless.ready;

      serverless.sendMessage({ body: 'hello' });
      await new Promise(resolve => setTimeout(resolve, 600));

      expect(save).toHaveBeenCalledTimes(1);
      const [path, options] = save.mock.calls[0];
      expect(path).toBe('untitled.chat');
      expect(JSON.parse(options.content).messages[0].body).toBe('hello');
      expect(webSocket).not.toHaveBeenCalled();
      Signal.clearData(serverless);
    });
  });

  describe('transient chat', () => {
    let webSocket: jest.SpyInstance;

    beforeEach(() => {
      webSocket = jest.spyOn(window, 'WebSocket');
    });

    afterEach(() => {
      webSocket.mockRestore();
    });

    function makeTransient(contents: { get: jest.Mock; save: jest.Mock }) {
      return new LabChatModel({
        widgetConfig: makeWidgetConfig(),
        user: TEST_USER,
        sharedModel: YChat.create(),
        // Must be ignored by a transient chat.
        collaborative: true,
        serverSettings: ServerConnection.makeSettings(),
        documentManager: { services: { contents } } as any,
        transient: true
      });
    }

    it('should not be collaborative', () => {
      const transient = makeTransient({ get: jest.fn(), save: jest.fn() });
      expect(transient.transient).toBe(true);
      expect(transient.collaborative).toBe(false);
      transient.dispose();
    });

    it('should become ready without loading, saving or connecting', async () => {
      const get = jest.fn();
      const save = jest.fn();
      const transient = makeTransient({ get, save });
      transient.markDocumentSynced();

      const id = await transient.ready;
      expect(id).toBeTruthy();
      expect(transient.id).toBe(id);

      transient.sendMessage({ body: 'hello' });
      // A change to save would synchronously set the model as dirty.
      expect(transient.dirty).toBe(false);

      expect(transient.messages).toHaveLength(1);
      expect(transient.messages[0].body).toBe('hello');
      expect(get).not.toHaveBeenCalled();
      expect(save).not.toHaveBeenCalled();
      expect(webSocket).not.toHaveBeenCalled();
      transient.dispose();
    });

    it('should be named after its title, or have a default name', async () => {
      const transient = makeTransient({ get: jest.fn(), save: jest.fn() });
      transient.title = 'My discussion';
      expect(transient.name).toBe('My discussion');

      transient.markDocumentSynced();
      await transient.ready;
      expect(transient.path).toBe('');
      expect(transient.name).toBe('My discussion');

      transient.title = 'Renamed';
      expect(transient.name).toBe('Renamed');

      transient.title = '';
      expect(transient.name).toBe('Transient chat');
      transient.dispose();
    });

    it('should be decided for each model created by the factory', () => {
      const factory = new LabChatModelFactory({
        widgetConfig: makeWidgetConfig(),
        user: TEST_USER,
        collaborative: true
      });
      const transient = factory.createNew({ transient: true });
      const regular = factory.createNew({});
      expect(transient.transient).toBe(true);
      expect(transient.collaborative).toBe(false);
      expect(regular.transient).toBe(false);
      expect(regular.collaborative).toBe(true);
      transient.dispose();
      regular.dispose();
    });

    it('should remove its last read entry from the local storage on dispose', async () => {
      const transient = makeTransient({ get: jest.fn(), save: jest.fn() });
      transient.markDocumentSynced();
      const id = await transient.ready;
      transient.lastRead = 1;
      expect(localStorage.getItem(`@jupyter/chat:${id}`)).not.toBeNull();

      transient.dispose();
      expect(localStorage.getItem(`@jupyter/chat:${id}`)).toBeNull();
    });
  });
});

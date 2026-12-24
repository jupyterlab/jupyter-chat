/*
 * Copyright (c) Jupyter Development Team.
 * Distributed under the terms of the Modified BSD License.
 */

import { Notification } from '@jupyterlab/apputils';
import { RenderMimeRegistry } from '@jupyterlab/rendermime';
import { PromiseDelegate } from '@lumino/coreutils';
import { Signal } from '@lumino/signaling';

import { ChatWidgetFactory, WidgetConfig } from '../factory';
import { LabChatModel } from '../model';
import { LabChatPanel } from '../widget';
import { YChat } from '../ychat';

const flushPromises = () => new Promise(resolve => setTimeout(resolve, 0));

/**
 * A chat model whose readiness is controlled by the test, as if it was waiting
 * for the WebSocket connection frame.
 */
class TestModel extends LabChatModel {
  markDocumentSynced(): void {
    // Do not become ready with the document.
  }
  connect(): void {
    this.setReady('chat-id');
  }
  fail(): void {
    this.setError(new Error('Invalid chat path'));
  }
}

function makeContext(model: LabChatModel, ready: Promise<void>): any {
  const context: any = {
    model,
    ready,
    path: 'test.chat',
    localPath: 'test.chat',
    dispose: jest.fn()
  };
  context.pathChanged = new Signal(context);
  return context;
}

describe('ChatWidgetFactory', () => {
  let model: TestModel;
  let contextReady: PromiseDelegate<void>;
  let panel: LabChatPanel;

  const hasSpinner = () => panel.node.querySelector('.jp-Spinner') !== null;

  beforeEach(() => {
    model = new TestModel({
      widgetConfig: new WidgetConfig({}),
      user: null,
      sharedModel: YChat.create(),
      collaborative: false
    });
    contextReady = new PromiseDelegate<void>();
    const factory = new ChatWidgetFactory({
      name: 'Chat',
      modelName: 'chat',
      fileTypes: ['chat'],
      rmRegistry: new RenderMimeRegistry(),
      collaborative: false
    });
    panel = factory.createNew(makeContext(model, contextReady.promise));
  });

  afterEach(() => {
    if (!panel.isDisposed) {
      panel.dispose();
    }
    model.dispose();
    jest.restoreAllMocks();
  });

  it('keeps the spinner until the chat model is ready', async () => {
    contextReady.resolve();
    await flushPromises();
    expect(hasSpinner()).toBe(true);
    expect(panel.isRevealed).toBe(false);

    model.connect();
    await flushPromises();
    expect(hasSpinner()).toBe(false);
    expect(panel.isRevealed).toBe(true);
  });

  it('notifies and disposes the panel when the chat fails to open', async () => {
    const notify = jest.spyOn(Notification, 'error').mockReturnValue('');
    contextReady.resolve();
    await flushPromises();

    model.fail();
    await flushPromises();
    expect(notify).toHaveBeenCalledTimes(1);
    expect(panel.isDisposed).toBe(true);
    // The rejection must not surface a second time through `revealed`.
    await expect(panel.revealed).resolves.toBeUndefined();
  });
});

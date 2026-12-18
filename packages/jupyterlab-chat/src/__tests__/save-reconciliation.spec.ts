/*
 * Copyright (c) Jupyter Development Team.
 * Distributed under the terms of the Modified BSD License.
 */

import { DocumentRegistry } from '@jupyterlab/docregistry';
import { Contents } from '@jupyterlab/services';
import { Signal } from '@lumino/signaling';

import { LabChatModel } from '../model';
import {
  installWsSaveReconciliation,
  matchesServerRevision
} from '../save-reconciliation';
import { IWidgetConfig } from '../token';
import { YChat } from '../ychat';

const TEST_USER = {
  username: 'test-user',
  name: 'Test User',
  display_name: 'Test',
  initials: 'TU',
  color: '#aabbcc'
};

function makeWidgetConfig(): IWidgetConfig {
  const owner = {} as IWidgetConfig;
  owner.config = {};
  (owner as any).configChanged = new Signal<IWidgetConfig, any>(owner);
  return owner;
}

class FakeContext {
  path = 'demo.chat';
  isDisposed = false;
  contentsModel: Omit<Contents.IModel, 'content'> | null;
  private _disk: { hash: string | null; hash_algorithm?: string; text: string };
  revertCalls = 0;
  saveCalls = 0;
  conflictCalls = 0;
  cancelOnConflict = false;

  constructor(initialHash: string, initialText = '{}') {
    this._disk = {
      hash: initialHash,
      hash_algorithm: 'sha256',
      text: initialText
    };
    this.contentsModel = {
      name: 'demo.chat',
      path: 'demo.chat',
      type: 'file',
      writable: true,
      created: '2026-12-06T00:00:00Z',
      last_modified: '2026-12-06T00:00:00Z',
      mimetype: 'application/json',
      format: 'text',
      hash: initialHash,
      hash_algorithm: 'sha256'
    };
  }

  get disk(): { hash: string | null; hash_algorithm?: string; text: string } {
    return this._disk;
  }

  simulateDiskWrite(
    hash: string | null,
    text: string,
    hashAlgorithm = 'sha256'
  ): void {
    this._disk = { hash, hash_algorithm: hashAlgorithm, text };
  }

  async revert(): Promise<void> {
    this.revertCalls += 1;
    this.contentsModel = {
      ...this.contentsModel!,
      hash: this._disk.hash ?? undefined,
      hash_algorithm: this._disk.hash_algorithm
    };
  }

  async save(): Promise<void> {
    this.saveCalls += 1;
    if (
      this.contentsModel?.hash &&
      this._disk.hash &&
      this.contentsModel.hash !== this._disk.hash
    ) {
      this.conflictCalls += 1;
      if (this.cancelOnConflict) {
        const err = new Error('Cancel');
        err.name = 'ModalCancelError';
        throw err;
      }
    }
    this.simulateDiskWrite('client-saved-hash', 'client-content');
    this.contentsModel = {
      ...this.contentsModel!,
      hash: 'client-saved-hash',
      hash_algorithm: 'sha256'
    };
  }
}

function makeModelAndContext(
  initialHash: string,
  collaborative = false
): {
  model: LabChatModel;
  fakeContext: FakeContext;
  contentsGet: jest.Mock;
} {
  const fakeContext = new FakeContext(initialHash);
  const contentsGet = jest.fn().mockImplementation(async () => ({
    name: 'demo.chat',
    path: 'demo.chat',
    hash: fakeContext.disk.hash,
    hash_algorithm: fakeContext.disk.hash_algorithm
  }));
  const model = new LabChatModel({
    widgetConfig: makeWidgetConfig(),
    user: TEST_USER,
    sharedModel: YChat.create(),
    collaborative,
    documentManager: {
      services: { contents: { get: contentsGet } }
    } as any
  });
  installWsSaveReconciliation(
    fakeContext as unknown as DocumentRegistry.IContext<LabChatModel>,
    model
  );
  return { model, fakeContext, contentsGet };
}

describe('matchesServerRevision', () => {
  it('requires a matching non-empty disk hash and compatible algorithm', () => {
    expect(
      matchesServerRevision(
        { hash: 'h1', hash_algorithm: 'sha256' },
        { hash: 'h1', hashAlgorithm: 'sha256' }
      )
    ).toBe(true);
    expect(
      matchesServerRevision(
        { hash: null as any, hash_algorithm: 'sha256' },
        { hash: 'h1', hashAlgorithm: 'sha256' }
      )
    ).toBe(false);
    expect(
      matchesServerRevision(
        { hash: 'h1', hash_algorithm: 'sha512' },
        { hash: 'h1', hashAlgorithm: 'sha256' }
      )
    ).toBe(false);
    expect(
      matchesServerRevision(
        { hash: 'h2', hash_algorithm: 'sha256' },
        { hash: 'h1', hashAlgorithm: 'sha256' }
      )
    ).toBe(false);
  });
});

describe('installWsSaveReconciliation', () => {
  it('accepts the exact server-saved revision without triggering a conflict', async () => {
    const { model, fakeContext } = makeModelAndContext('hash-initial');

    // Simulate chat server writing a new message directly to disk.
    fakeContext.simulateDiskWrite('hash-server-1', '{"messages":["hi"]}');
    model.setServerSavedRevision({
      hash: 'hash-server-1',
      hashAlgorithm: 'sha256'
    });

    await fakeContext.save();

    expect(fakeContext.revertCalls).toBe(1);
    expect(fakeContext.conflictCalls).toBe(0);
    expect(fakeContext.saveCalls).toBe(1);
    expect(model.serverSavedRevision).toBeNull();
  });

  it('still prompts for conflict when disk was edited externally and keeps external edit on Cancel', async () => {
    const { model, fakeContext } = makeModelAndContext('hash-initial');
    fakeContext.cancelOnConflict = true;

    // Server saved hash-server-1, then an external editor modified the file.
    model.setServerSavedRevision({
      hash: 'hash-server-1',
      hashAlgorithm: 'sha256'
    });
    fakeContext.simulateDiskWrite('hash-external', '{"messages":["external"]}');

    await expect(fakeContext.save()).rejects.toThrow('Cancel');

    expect(fakeContext.revertCalls).toBe(0);
    expect(fakeContext.conflictCalls).toBe(1);
    expect(fakeContext.disk.text).toBe('{"messages":["external"]}');
  });

  it('prompts normally when a file reverts externally to an older server hash', async () => {
    const { model, fakeContext } = makeModelAndContext('hash-initial');
    fakeContext.cancelOnConflict = true;

    model.setServerSavedRevision({
      hash: 'hash-server-1',
      hashAlgorithm: 'sha256'
    });
    model.setServerSavedRevision({
      hash: 'hash-server-2',
      hashAlgorithm: 'sha256'
    });
    // Disk has stale hash-server-1 instead of latest hash-server-2.
    fakeContext.simulateDiskWrite('hash-server-1', '{"messages":["stale"]}');

    await expect(fakeContext.save()).rejects.toThrow('Cancel');

    expect(fakeContext.revertCalls).toBe(0);
    expect(fakeContext.conflictCalls).toBe(1);
  });

  it('prompts normally when no server save occurred before an external edit', async () => {
    const { fakeContext, contentsGet } = makeModelAndContext('hash-initial');
    fakeContext.cancelOnConflict = true;
    fakeContext.simulateDiskWrite('hash-external', '{"messages":["external"]}');

    await expect(fakeContext.save()).rejects.toThrow('Cancel');

    expect(contentsGet).not.toHaveBeenCalled();
    expect(fakeContext.revertCalls).toBe(0);
    expect(fakeContext.conflictCalls).toBe(1);
  });

  it('prompts if an external edit happens after a reconciled manual save', async () => {
    const { model, fakeContext } = makeModelAndContext('hash-initial');
    fakeContext.simulateDiskWrite('hash-server-1', '{"messages":["hi"]}');
    model.setServerSavedRevision({
      hash: 'hash-server-1',
      hashAlgorithm: 'sha256'
    });

    await fakeContext.save();
    expect(fakeContext.conflictCalls).toBe(0);

    // Later external edit must still conflict.
    fakeContext.cancelOnConflict = true;
    fakeContext.simulateDiskWrite('hash-external-later', 'external');
    await expect(fakeContext.save()).rejects.toThrow('Cancel');
    expect(fakeContext.conflictCalls).toBe(1);
  });

  it('does not clear a newer server revision that arrives while save is in flight', async () => {
    const { model, fakeContext } = makeModelAndContext('hash-initial');
    fakeContext.simulateDiskWrite('hash-server-1', '{"messages":["1"]}');
    model.setServerSavedRevision({
      hash: 'hash-server-1',
      hashAlgorithm: 'sha256'
    });

    const origRevert = fakeContext.revert.bind(fakeContext);
    fakeContext.revert = async () => {
      await origRevert();
      model.setServerSavedRevision({
        hash: 'hash-server-2',
        hashAlgorithm: 'sha256'
      });
    };

    await fakeContext.save();

    expect(model.serverSavedRevision).toEqual({
      hash: 'hash-server-2',
      hashAlgorithm: 'sha256'
    });
    Signal.clearData(model);
  });

  it('never double-wraps the same context instance', async () => {
    const { model, fakeContext, contentsGet } =
      makeModelAndContext('hash-initial');
    installWsSaveReconciliation(
      fakeContext as unknown as DocumentRegistry.IContext<LabChatModel>,
      model
    );
    fakeContext.simulateDiskWrite('hash-server-1', '{"messages":["1"]}');
    model.setServerSavedRevision({
      hash: 'hash-server-1',
      hashAlgorithm: 'sha256'
    });

    await fakeContext.save();

    expect(contentsGet).toHaveBeenCalledTimes(1);
    expect(fakeContext.revertCalls).toBe(1);
    expect(fakeContext.saveCalls).toBe(1);
  });

  it('falls back cleanly to Context.save when contents.get fails or context disposes', async () => {
    const { model, fakeContext, contentsGet } =
      makeModelAndContext('hash-initial');
    contentsGet.mockRejectedValueOnce(new Error('404'));
    model.setServerSavedRevision({
      hash: 'hash-server-1',
      hashAlgorithm: 'sha256'
    });

    await fakeContext.save();

    expect(fakeContext.revertCalls).toBe(0);
    expect(fakeContext.saveCalls).toBe(1);
    expect(model.serverSavedRevision).toBeNull();

    contentsGet.mockImplementationOnce(async () => {
      fakeContext.isDisposed = true;
      return {
        name: 'demo.chat',
        path: 'demo.chat',
        hash: 'hash-server-2',
        hash_algorithm: 'sha256'
      };
    });
    model.setServerSavedRevision({
      hash: 'hash-server-2',
      hashAlgorithm: 'sha256'
    });

    await fakeContext.save();

    expect(fakeContext.revertCalls).toBe(0);
    expect(fakeContext.saveCalls).toBe(1);
  });
});

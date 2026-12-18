/*
 * Copyright (c) Jupyter Development Team.
 * Distributed under the terms of the Modified BSD License.
 */

import { DocumentRegistry } from '@jupyterlab/docregistry';
import { Contents } from '@jupyterlab/services';

import { ILabChatModel, IServerSavedRevision } from './token';

const wrappedContexts = new WeakSet<
  DocumentRegistry.IContext<DocumentRegistry.IModel>
>();

/**
 * Check whether the current disk model carries the exact revision last saved
 * by the WebSocket chat server.
 */
export function matchesServerRevision(
  diskModel: Pick<Contents.IModel, 'hash' | 'hash_algorithm'>,
  revision: IServerSavedRevision
): boolean {
  if (!diskModel.hash) {
    return false;
  }
  if (
    diskModel.hash_algorithm &&
    revision.hashAlgorithm &&
    diskModel.hash_algorithm !== revision.hashAlgorithm
  ) {
    return false;
  }
  return diskModel.hash === revision.hash;
}

/**
 * In WebSocket (non-collaborative) mode the server persists `.chat` messages
 * directly to disk without updating JupyterLab's `DocumentRegistry.Context`.
 * Reconcile the context's tracked revision right before `context.save()` when
 * the file on disk still matches the chat server's exact saved hash, while
 * preserving conflict prompts whenever an external edit changed the file.
 */
export function installWsSaveReconciliation<
  T extends DocumentRegistry.IModel & ILabChatModel
>(context: DocumentRegistry.IContext<T>, model: T): void {
  if (wrappedContexts.has(context)) {
    return;
  }
  wrappedContexts.add(context);

  const originalSave = context.save.bind(context);
  context.save = async (): Promise<void> => {
    const revision = !model.collaborative ? model.serverSavedRevision : null;
    const contents = model.documentManager?.services.contents;
    if (revision && contents && !context.isDisposed) {
      let diskModel: Contents.IModel | null = null;
      try {
        diskModel = await contents.get(context.path, {
          content: false,
          hash: true
        });
      } catch {
        diskModel = null;
      }

      if (
        !context.isDisposed &&
        diskModel &&
        diskModel.hash !== context.contentsModel?.hash &&
        matchesServerRevision(diskModel, revision)
      ) {
        await context.revert();
      }
    }

    if (context.isDisposed) {
      return;
    }
    await originalSave();
    if (revision && model.serverSavedRevision?.hash === revision.hash) {
      model.setServerSavedRevision?.(null);
    }
  };
}

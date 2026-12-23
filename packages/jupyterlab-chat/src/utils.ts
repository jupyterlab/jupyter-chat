/*
 * Copyright (c) Jupyter Development Team.
 * Distributed under the terms of the Modified BSD License.
 */

import { IChatModel } from '@jupyter/chat';

import { ILabChatModel } from './token';

/**
 * The chat-level metadata key holding the optional title of the chat.
 */
export const TITLE_METADATA_KEY = 'title';

/**
 * Return the title of a chat from the content of its file.
 *
 * @param content - the content of the chat file (JSON string or parsed object).
 * @returns - the title, or undefined if the chat has no valid title or if the
 *   content cannot be parsed.
 */
export function getChatTitleFromContent(content: unknown): string | undefined {
  let source = content;
  if (typeof source === 'string') {
    try {
      source = JSON.parse(source);
    } catch {
      return undefined;
    }
  }
  const metadata = (source as { metadata?: unknown } | null)?.metadata;
  if (typeof metadata !== 'object' || metadata === null) {
    return undefined;
  }
  return validTitle((metadata as Record<string, unknown>)[TITLE_METADATA_KEY]);
}

/**
 * Return the value if it is a valid title (a non-empty string), or undefined.
 */
export function validTitle(value: unknown): string | undefined {
  return typeof value === 'string' && value.trim() ? value : undefined;
}

/**
 * Return the path of the chat file of a model.
 *
 * Useful when the model is only known as a generic chat model (e.g. from the
 * chat tracker).
 *
 * @param model - the chat model.
 * @returns - the path of the chat file, or undefined if the model has no path
 *   (e.g. a chat model that is not a lab chat model).
 */
export function getChatPath(model: IChatModel): string | undefined {
  return (model as ILabChatModel).path;
}
/**
 * Resolve the directory in which to create a new chat.
 *
 * Used when the usual source of a directory is empty. At the server root the
 * file browser's directory is empty, and creating a chat there fails when the
 * root directory is not writable (e.g. `c.ServerApp.root_dir = "/"`), so the
 * server's preferred directory is used instead when one is configured.
 *
 * @param targetDirectory - the directory requested for the new chat.
 * @param preferredPath - the server's preferred directory, as exposed by
 *   `PageConfig.getOption('preferredPath')` (`FileContentsManager.preferred_dir`). It is
 *   `/` when no preferred directory is configured.
 * @returns - the directory to create the chat in, empty for the server root.
 */
export function resolveChatDirectory(
  targetDirectory: string | undefined,
  preferredPath: string | undefined
): string {
  if (targetDirectory) {
    return targetDirectory;
  }

  // `preferredPath` is root-relative and `/` when unset, so it only changes
  // the result when a preferred directory was configured on the server.
  return (preferredPath ?? '').replace(/^\/+|\/+$/g, '');
}

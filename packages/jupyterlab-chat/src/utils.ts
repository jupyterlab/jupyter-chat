/*
 * Copyright (c) Jupyter Development Team.
 * Distributed under the terms of the Modified BSD License.
 */

import { IChatModel } from '@jupyter/chat';
import { PathExt } from '@jupyterlab/coreutils';

import { chatFileType, ILabChatModel } from './token';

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
 * The current file browser directory is used when there is one. At the server
 * root that directory is empty, and creating a chat there fails when the root
 * directory is not writable (e.g. `c.ServerApp.root_dir = "/"`), so the
 * server's preferred directory is used instead when one is configured.
 *
 * @param targetDirectory - the directory requested for the new chat.
 * @param preferredPath - the server's preferred directory, as exposed by
 *   `PageConfig.getOption('preferredPath')` (`ServerApp.preferred_dir`). It is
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
  const preferred = (preferredPath ?? '').replace(/^\/+|\/+$/g, '');
  return preferred;
}

/**
 * Resolve the target path for a chat rename.
 *
 * When the new name is a bare basename (the usual case when renaming via the
 * dialog), the chat must stay in the same directory as the original file.
 * Otherwise `Contents.rename` treats the name as root-relative and moves the
 * chat out of its directory (e.g. the configured `defaultDirectory`).
 *
 * @param oldPath - the current path of the chat file (e.g. `chats/untitled.chat`).
 * @param newName - the new name or path entered by the user (e.g. `test`).
 * @returns - the resolved path, with the `.chat` extension ensured and the
 *   original directory preserved when `newName` has no directory component.
 */
export function resolveChatRenamePath(
  oldPath: string,
  newName: string
): string {
  let newPath = newName;

  // Ensure the `.chat` extension.
  if (!newPath.endsWith(chatFileType.extensions[0])) {
    newPath = `${newPath}${chatFileType.extensions[0]}`;
  }

  // Bare basename (no separator) -> keep it in the original file's directory.
  // An explicit directory in `newName` is respected as-is.
  if (!newPath.includes('/')) {
    newPath = PathExt.join(PathExt.dirname(oldPath), newPath);
  }

  return newPath;
}

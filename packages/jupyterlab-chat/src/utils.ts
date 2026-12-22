/*
 * Copyright (c) Jupyter Development Team.
 * Distributed under the terms of the Modified BSD License.
 */

import { PathExt } from '@jupyterlab/coreutils';

import { chatFileType } from './token';

/**
 * Return the name of the chat from its path.
 *
 * @param defaultDirectory - the default directory.
 * @param path - the path of the chat file.
 * @returns - the display name of the chat.
 */
export function getDisplayName(
  path: string,
  defaultDirectory?: string
): string {
  const inDefault = defaultDirectory
    ? !PathExt.relative(defaultDirectory, path).startsWith('..')
    : true;

  const pattern = new RegExp(`${chatFileType.extensions[0]}$`, 'g');
  return (
    inDefault
      ? defaultDirectory
        ? PathExt.relative(defaultDirectory, path)
        : path
      : '/' + path
  ).replace(pattern, '');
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

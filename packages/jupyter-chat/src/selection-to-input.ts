/*
 * Copyright (c) Jupyter Development Team.
 * Distributed under the terms of the Modified BSD License.
 */

import { Notification } from '@jupyterlab/apputils';
import { TranslationBundle } from '@jupyterlab/translation';

import { IInputModel } from './input-model';
import {
  IAttachment,
  IAttachmentSelection,
  INotebookAttachmentCell
} from './types';

/**
 * The maximum length, in UTF-16 code units, of a selection inserted in the
 * chat input as text.
 */
const MAX_INSERTED_LENGTH = 20_000;

/**
 * The maximum length of a selection added as an attachment instead: an
 * attachment is stored in the chat document.
 */
const MAX_ATTACHED_LENGTH = 1_000_000;

/**
 * A selection in a file or in a cell of a notebook.
 */
export type SelectionContext =
  | {
      type: 'file';
      /**
       * The path of the document containing the selection, relative to
       * `ContentsManager.root_dir` (`drive:path` for a document of another
       * drive).
       */
      path: string;
      /**
       * The selected range and its content.
       */
      selection: IAttachmentSelection;
    }
  | {
      type: 'notebook';
      /**
       * The path of the notebook, as for a file.
       */
      path: string;
      /**
       * The cell containing the selection.
       */
      cell: Pick<INotebookAttachmentCell, 'id' | 'input_type'>;
      /**
       * The selected range in the cell and its content.
       */
      selection: IAttachmentSelection;
    };

/**
 * Add a selection to a chat input: as text, or as an attachment when it is too
 * long. The user is notified when it is not inserted as text.
 */
export async function addSelectionToInput(options: {
  /**
   * The selection to add.
   */
  context: SelectionContext;
  /**
   * Get the input to add the selection to, or `null` if there is none. It can
   * open a chat: it is not called for a selection that is too long to be added.
   */
  getInput: () => IInputModel | null | Promise<IInputModel | null>;
  /**
   * The translation bundle of the notifications.
   */
  trans: TranslationBundle;
}): Promise<void> {
  const { context, getInput, trans } = options;
  const { length } = context.selection.content;
  if (length > MAX_ATTACHED_LENGTH) {
    Notification.warning(
      trans.__(
        'The selection is longer than %1 characters and was not added to the chat.',
        MAX_ATTACHED_LENGTH
      ),
      { autoClose: 5000 }
    );
    return;
  }
  const input = await getInput();
  if (!input || input.isDisposed) {
    return;
  }

  if (length <= MAX_INSERTED_LENGTH) {
    // The header comes first: it keeps a selection starting with "/" from
    // being read as a slash command. The text is sent as typed text, so
    // command providers such as mentions act on it, as on a paste.
    const head = trimEnd(input.value);
    input.value = (head ? `${head}\n\n` : '') + selectionText(context) + '\n';
    input.cursorIndex = input.value.length;
    input.focus();
    return;
  }

  if (!input.addAttachment) {
    Notification.warning(
      trans.__(
        'The selection is longer than %1 characters and could not be attached to the chat.',
        MAX_INSERTED_LENGTH
      ),
      { autoClose: 5000 }
    );
    return;
  }
  input.addAttachment(attachmentFor(context));
  Notification.info(
    trans.__(
      'The selection is longer than %1 characters: the file is attached instead.',
      MAX_INSERTED_LENGTH
    ),
    { autoClose: 5000 }
  );
  input.focus();
}

/**
 * The attachment for a selection.
 */
function attachmentFor(context: SelectionContext): IAttachment {
  const { path, selection } = context;
  switch (context.type) {
    case 'file':
      return { type: 'file', value: path, selection };
    case 'notebook':
      return {
        type: 'notebook',
        value: path,
        mimetype: 'application/x-ipynb+json',
        cells: [{ ...context.cell, selection }]
      };
    default: {
      const _exhaustive: never = context;
      return _exhaustive;
    }
  }
}

/**
 * The text inserted in the chat input for a selection: a header line with the
 * path, the cell and the lines, then the content in a fenced block.
 */
function selectionText(context: SelectionContext): string {
  const { path, selection } = context;
  const cellId = context.type === 'notebook' ? context.cell.id : '';
  // Only an id that follows the nbformat rule is written.
  const cell = /^[\w-]{1,64}$/.test(cellId)
    ? ` (cell ${codeSpan(cellId)})`
    : '';
  const range = ` lines ${selection.start[0] + 1}-${selection.end[0] + 1}`;
  const { content } = selection;
  const fence = '`'.repeat(Math.max(3, longestBacktickRun(content) + 1));
  const newline = content.endsWith('\n') ? '' : '\n';
  return (
    `From ${codeSpan(path)}${cell}${range}:\n` +
    `${fence}\n${content}${newline}${fence}`
  );
}

/**
 * The text without its trailing whitespace (`String.trimEnd` is not in the
 * compilation target).
 */
function trimEnd(text: string): string {
  let end = text.length;
  while (end > 0 && /\s/.test(text[end - 1])) {
    end--;
  }
  return text.slice(0, end);
}

/**
 * The length of the longest run of backticks in a text.
 */
function longestBacktickRun(text: string): number {
  return (text.match(/`+/g) ?? []).reduce(
    (longest, run) => Math.max(longest, run.length),
    0
  );
}

/**
 * Wrap a text in a markdown code span that no backtick inside can end early,
 * and that stays on one line.
 */
function codeSpan(text: string): string {
  const line = text.replace(/[\r\n\u2028\u2029]/g, ' ');
  const ticks = '`'.repeat(longestBacktickRun(line) + 1);
  return `${ticks} ${line} ${ticks}`;
}

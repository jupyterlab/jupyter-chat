/*
 * Copyright (c) Jupyter Development Team.
 * Distributed under the terms of the Modified BSD License.
 */

import { CommandToolbarButton, ToolbarRegistry } from '@jupyterlab/apputils';
import { CodeEditor } from '@jupyterlab/codeeditor';
import { CodeMirrorEditor } from '@jupyterlab/codemirror';
import { DocumentWidget } from '@jupyterlab/docregistry';
import { FileEditor } from '@jupyterlab/fileeditor';
import { Notebook } from '@jupyterlab/notebook';
import { IObservableList, ObservableList } from '@jupyterlab/observables';
import { IRenderMime } from '@jupyterlab/rendermime';
import { CommandRegistry } from '@lumino/commands';
import { MessageLoop } from '@lumino/messaging';
import { Widget } from '@lumino/widgets';

import { IChatPanel } from './tokens';
import { IAttachmentSelection, IUser } from './types';

/**
 * The class of the mentions in the rendered messages.
 *
 * It is added to the markdown before it is sanitized, so it must not start with
 * a prefix reserved by JupyterLab ('jp-', 'lm-', 'cm-'...), otherwise the
 * sanitizer removes it (JupyterLab >= 4.6.7).
 */
const MENTION_CLASS = 'jupyter-chat-mention';

/**
 * Gets the editor instance used by a document widget. Returns `null` if unable.
 */
export function getEditor(
  widget: Widget | null
): CodeMirrorEditor | null | undefined {
  if (!(widget instanceof DocumentWidget)) {
    return null;
  }

  let editor: CodeEditor.IEditor | null | undefined;
  const { content } = widget;

  if (content instanceof FileEditor) {
    editor = content.editor;
  } else if (content instanceof Notebook) {
    editor = content.activeCell?.editor;
  }

  if (!(editor instanceof CodeMirrorEditor)) {
    return undefined;
  }

  return editor;
}

/**
 * Converts the offsets of a selection in an editor into an attachment selection.
 *
 * The end of the range is inclusive: one is subtracted from the end offset
 * before it is converted, as subtracting one from a `{line, column}` position
 * would underflow at the start of a line.
 *
 * @param getPositionAt - converts an offset to a position, as
 * `CodeEditor.IEditor.getPositionAt` does.
 * @param from - the offset where the selection starts.
 * @param to - the offset where the selection ends (exclusive).
 * @param content - the selected text.
 * @returns the selection, or `null` if an offset cannot be converted.
 */
export function selectionFromOffsets(
  getPositionAt: (offset: number) => CodeEditor.IPosition | undefined,
  from: number,
  to: number,
  content: string
): IAttachmentSelection | null {
  try {
    const start = getPositionAt(from);
    const end = getPositionAt(Math.max(from, to - 1));
    if (!start || !end) {
      return null;
    }
    return {
      start: [start.line, start.column],
      end: [end.line, end.column],
      content
    };
  } catch {
    // CodeMirror throws for an offset out of the document.
    return null;
  }
}

/**
 * Gets the index of the cell associated with `cellId`.
 */
export function getCellIndex(notebook: Notebook, cellId: string): number {
  const idx = notebook.model?.sharedModel.cells.findIndex(
    cell => cell.getId() === cellId
  );
  return idx === undefined ? -1 : idx;
}

/**
 * Replace a mention to user (@someone) to a span, for markdown renderer.
 *
 * @param content - the content to update.
 * @param user - the user mentioned.
 */
export function replaceMentionToSpan(content: string, user: IUser): string {
  if (!user.mention_name) {
    return content;
  }
  const mention = '@' + user.mention_name;
  // Match the whole mention only, not the start of a longer one (@Dan in @Daniel).
  const escaped = mention.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const regex = new RegExp(`${escaped}(?![\\p{L}\\p{N}_-])`, 'gu');
  const mentionEl = `<span class="${MENTION_CLASS}"> ${mention} </span>`;
  return content.replace(regex, mentionEl);
}

/**
 * Replace a span to a mentioned to user string (@someone).
 *
 * @param content - the content to update.
 * @param user - the user mentioned.
 */
export function replaceSpanToMention(content: string, user: IUser): string {
  if (!user.mention_name) {
    return content;
  }
  const mention = '@' + user.mention_name;
  const mentionEl = `<span class="${MENTION_CLASS}"> ${mention} </span>`;
  const regex = new RegExp(mentionEl, 'g');
  return content.replace(regex, mention);
}

/**
 * Wraps a toolbar factory so that every CommandToolbarButton it creates
 * automatically receives the panel's area as an arg.
 * This lets commands branch on `args.area` without each plugin having to
 * register a per-item toolbarRegistry.addFactory call.
 */
export function injectAreaArg(
  baseFactory: (
    panel: IChatPanel
  ) => IObservableList<ToolbarRegistry.IToolbarItem>,
  commands: CommandRegistry
): (panel: IChatPanel) => IObservableList<ToolbarRegistry.IToolbarItem> {
  return (panel: IChatPanel) => {
    const base = baseFactory(panel);

    const inject = (
      item: ToolbarRegistry.IToolbarItem
    ): ToolbarRegistry.IToolbarItem => {
      const { widget } = item;
      if (!(widget instanceof CommandToolbarButton)) {
        return item;
      }
      return {
        name: item.name,
        widget: new CommandToolbarButton({
          commands,
          id: widget.commandId,
          args: { area: panel.area }
        })
      };
    };

    const wrapped = new ObservableList<ToolbarRegistry.IToolbarItem>({
      values: Array.from({ length: base.length }, (_, i) => inject(base.get(i)))
    });

    base.changed.connect((_, change) => {
      if (change.type === 'add') {
        wrapped.insertAll(change.newIndex, change.newValues.map(inject));
      } else if (change.type === 'remove') {
        wrapped.removeRange(
          change.oldIndex,
          change.oldIndex + change.oldValues.length
        );
      } else if (change.type === 'set') {
        change.newValues.forEach((item, i) =>
          wrapped.set(change.newIndex + i, inject(item))
        );
      }
    });

    return wrapped;
  };
}

/**
 * Tears down a rendermime renderer created to display chat content.
 *
 * The chat inserts `renderer.node` in the DOM and sends `AfterAttach` by hand,
 * without attaching the widget. That message sets the `IsAttached` flag, so the
 * detach messages must be sent back before disposing: `dispose()` would
 * otherwise detach the widget, which throws when the node is not in the DOM.
 *
 * @param renderer - the renderer to dispose of.
 * @param removeNode - whether to remove the renderer node from the DOM.
 */
export function disposeRenderer(
  renderer: IRenderMime.IRenderer,
  removeNode = false
): void {
  if (renderer.isDisposed) {
    return;
  }
  if (renderer.isAttached) {
    MessageLoop.sendMessage(renderer, Widget.Msg.BeforeDetach);
    if (removeNode) {
      renderer.node.remove();
    }
    MessageLoop.sendMessage(renderer, Widget.Msg.AfterDetach);
  } else if (removeNode) {
    renderer.node.remove();
  }
  renderer.dispose();
}

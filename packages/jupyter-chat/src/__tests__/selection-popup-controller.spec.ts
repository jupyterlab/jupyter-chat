/*
 * Copyright (c) Jupyter Development Team.
 * Distributed under the terms of the Modified BSD License.
 */

import { CodeEditor } from '@jupyterlab/codeeditor';
import { CodeMirrorEditor } from '@jupyterlab/codemirror';
import { DocumentWidget } from '@jupyterlab/docregistry';
import { Notebook } from '@jupyterlab/notebook';
import { CommandToolbarButton } from '@jupyterlab/ui-components';
import { CommandRegistry } from '@lumino/commands';
import { Signal } from '@lumino/signaling';
import { Widget } from '@lumino/widgets';

import {
  SelectionPopupController,
  resolveSelectionDestination
} from '../selection-popup-controller';
import { SelectionWatcher } from '../selection-watcher';
import { IChatPanel, IChatTracker } from '../tokens';
import { getEditor } from '../utils';

jest.mock('../utils', () => ({ getEditor: jest.fn() }));

const SOURCE = 'print(1)\nprint(2)\nprint(3)';

type Position = { line: number; column: number };

/**
 * An editor over a text, with the methods the controller calls.
 */
class FakeEditor {
  constructor(public source: string) {}

  selected = { start: 0, end: 0 };
  // Where the text starts, in pixels: changes when the editor scrolls.
  top = 200;

  // The coordinates depend on the position: a test can tell which one is asked.
  getCoordinateForPosition({ line, column }: Position) {
    return {
      left: 100 + column,
      top: this.top + 20 * line,
      bottom: this.top + 20 + 20 * line
    };
  }

  select(start: number, end: number): void {
    this.selected = { start, end };
  }

  getOffsetAt({ line, column }: Position): number {
    const before = this.source.split('\n').slice(0, line).join('\n').length;
    return line === 0 ? column : before + 1 + column;
  }

  getPositionAt(offset: number): Position {
    const lines = this.source.slice(0, offset).split('\n');
    return { line: lines.length - 1, column: lines[lines.length - 1].length };
  }

  getSelection() {
    return {
      start: this.getPositionAt(this.selected.start),
      end: this.getPositionAt(this.selected.end)
    };
  }

  get doc() {
    return {
      sliceString: (from: number, to: number) => this.source.slice(from, to)
    };
  }
}

const cell = (id: string, type: string, editor: FakeEditor) => ({
  model: { id, type },
  editor
});

function makeWidget(editor: FakeEditor, cells?: ReturnType<typeof cell>[]) {
  const node = document.createElement('div');
  document.body.appendChild(node);
  const scroller = document.createElement('div');
  scroller.getBoundingClientRect = () =>
    ({ left: 0, top: 0, right: 800, bottom: 600 }) as DOMRect;
  const fields = {
    id: 'w1',
    isVisible: true,
    node,
    context: { path: cells ? 'a.ipynb' : 'a.py' },
    // The last cell is the active one.
    content: cells
      ? Object.create(Notebook.prototype, {
          node: { value: scroller },
          widgets: { value: cells },
          activeCell: { value: cells[cells.length - 1] }
        })
      : { node: scroller },
    editor
  };
  return Object.defineProperties(
    Object.create(DocumentWidget.prototype),
    Object.getOwnPropertyDescriptors(fields)
  ) as typeof fields;
}

class FakeWatcher {
  selection: SelectionWatcher.Selection | null = null;
  selectionChanged = new Signal<unknown, SelectionWatcher.Selection | null>(
    this
  );
  select(selection: SelectionWatcher.Selection | null): void {
    this.selection = selection;
    this.selectionChanged.emit(selection);
  }
}

const fire = (target: EventTarget, type: string) =>
  target.dispatchEvent(new MouseEvent(type, { bubbles: true }));

describe('SelectionPopupController', () => {
  let editor: FakeEditor;
  let widget: ReturnType<typeof makeWidget>;
  let watcher: FakeWatcher;
  let controller: SelectionPopupController;
  let placeAt: jest.SpyInstance;

  const create = (enabled = true) => {
    controller = new SelectionPopupController({
      shell: { widgets: () => [new Widget(), widget] } as any,
      watcher: watcher as any,
      toolbarFactory: () => [{ name: 'item', widget: new Widget() }]
    });
    placeAt = jest.spyOn(controller.popup, 'placeAt');
    controller.enabled = enabled;
  };

  const useNotebook = (...cells: ReturnType<typeof cell>[]) => {
    widget.node.remove();
    widget = makeWidget(editor, cells);
  };

  // Select in the editor, and let the watcher poll it.
  const select = (start: number, end: number, cellId?: string) => {
    editor.select(start, end);
    const text = editor.source.slice(start, end);
    watcher.select({
      start: editor.getPositionAt(start),
      end: editor.getPositionAt(end),
      uuid: 'u',
      text,
      numLines: text.split('\n').length,
      widgetId: 'w1',
      ...(cellId ? { cellId } : {})
    });
  };

  // A scroll, and the frame that follows.
  const scroll = () => {
    widget.node.dispatchEvent(new Event('scroll'));
    jest.advanceTimersByTime(20);
  };

  beforeEach(() => {
    jest.useFakeTimers();
    editor = new FakeEditor(SOURCE);
    widget = makeWidget(editor);
    watcher = new FakeWatcher();
    // The editor of the active cell for a notebook.
    (getEditor as jest.Mock).mockImplementation(
      w => w.content.activeCell?.editor ?? w.editor
    );
    create();
  });

  afterEach(() => {
    controller.dispose();
    widget.node.remove();
    jest.useRealTimers();
    jest.restoreAllMocks();
  });

  it('should create the popup, attach it to the document body hidden, and dispose it with itself', () => {
    controller.dispose();
    create(false);
    const { popup } = controller;
    select(0, 8);
    expect(popup.node.parentElement).toBe(document.body);
    expect(popup.isVisible).toBe(false);

    controller.dispose();
    expect(popup.isDisposed).toBe(true);
  });

  describe('showing', () => {
    it('should show next to the ends of the selection when no button is pressed', () => {
      select(0, 17);
      expect(controller.popup.isVisible).toBe(true);
      expect(placeAt.mock.calls).toEqual([
        [
          { left: 108, top: 220, bottom: 240 },
          { left: 100, top: 200, bottom: 220 },
          { left: 0, top: 0, right: 800, bottom: 600 }
        ]
      ]);
    });

    it('should hide when the selection is gone', () => {
      select(0, 8);
      editor.select(3, 3);
      watcher.select(null);
      expect(controller.popup.isVisible).toBe(false);
    });

    it('should wait for the end of a drag', () => {
      fire(widget.node, 'pointerdown');
      select(0, 8);
      expect(controller.popup.isVisible).toBe(false);
      fire(widget.node, 'pointerup');
      expect(controller.popup.isVisible).toBe(true);
    });

    it('should show after a drag that scrolled the pressed text away', () => {
      const text = widget.node.appendChild(document.createElement('span'));
      fire(text, 'pointerdown');
      // The editor renders the line again when it is out of view.
      text.remove();
      select(0, 8);
      fire(widget.node, 'pointerup');
      expect(controller.popup.isVisible).toBe(true);
    });

    it('should not wait for the release of another button', () => {
      widget.node.dispatchEvent(
        new MouseEvent('pointerdown', { bubbles: true, button: 2 })
      );
      select(0, 8);
      expect(controller.popup.isVisible).toBe(true);
    });

    it('should only move the popup on a scroll', () => {
      select(0, 8);
      const { popup } = controller;
      const top = parseInt(popup.node.style.top);
      const changed = jest.fn();
      controller.contextChanged.connect(changed);

      // The selection is not read again: the watcher reports its changes.
      editor.select(3, 3);
      editor.top += 50;
      scroll();
      expect(popup.isVisible).toBe(true);
      expect(parseInt(popup.node.style.top)).toBe(top + 50);
      expect(changed).not.toHaveBeenCalled();

      // During a drag, the pointer up shows it.
      fire(popup.node, 'pointerdown');
      scroll();
      expect(placeAt).toHaveBeenCalledTimes(2);
    });
  });

  describe('dismissal', () => {
    it('should stay dismissed for the same selection', () => {
      select(0, 8);
      (controller.popup.dismissed as Signal<unknown, void>).emit();
      expect(controller.popup.isVisible).toBe(false);

      // Not on a scroll, nor on a click in the document or outside it.
      scroll();
      for (const target of [widget.node, document.body]) {
        fire(target, 'pointerdown');
        fire(target, 'pointerup');
      }
      expect(placeAt).toHaveBeenCalledTimes(1);

      // Another selection is shown, then the first one again.
      select(9, 17);
      select(0, 8);
      expect(placeAt).toHaveBeenCalledTimes(3);
    });

    it('should hide on dismiss and keep the context, also when dismissed twice', () => {
      select(0, 8);
      const { context } = controller;
      // The command dismisses the popup, and the press that ran it too.
      controller.dismiss();
      controller.dismiss();
      expect(controller.popup.isVisible).toBe(false);
      expect(controller.context).toEqual(context);

      fire(widget.node, 'pointerdown');
      fire(widget.node, 'pointerup');
      expect(controller.popup.isVisible).toBe(false);
    });
  });

  it('should show at once for a button that appears with the selection', () => {
    controller.dispose();
    const commands = new CommandRegistry();
    const id = 'test:command';
    commands.addCommand(id, {
      execute: () => {},
      isVisible: () => !!controller.context
    });
    const button = new CommandToolbarButton({ commands, id });
    controller = new SelectionPopupController({
      shell: { widgets: () => [widget] } as any,
      watcher: watcher as any,
      toolbarFactory: () => [{ name: 'item', widget: button }]
    });
    controller.contextChanged.connect(() => commands.notifyCommandChanged(id));
    controller.enabled = true;
    select(0, 8);
    expect(controller.popup.isVisible).toBe(true);
  });

  it('should show after a press that was cancelled', () => {
    fire(widget.node, 'pointerdown');
    select(0, 8);
    fire(widget.node, 'pointercancel');
    expect(controller.popup.isVisible).toBe(true);
  });

  it('should show after a click on the tab of a document with a selection', () => {
    select(0, 8);
    const tab = document.body.appendChild(document.createElement('div'));
    widget.isVisible = false;
    watcher.select(null);
    // The tab is shown on the press, and the watcher polls before the release.
    fire(tab, 'pointerdown');
    widget.isVisible = true;
    select(0, 8);
    fire(tab, 'pointerup');
    expect(controller.popup.isVisible).toBe(true);
    tab.remove();
  });

  describe('setting', () => {
    it('should show nothing while off, attach when turned on and detach when turned off', () => {
      controller.dispose();
      create(false);
      select(0, 8);
      fire(widget.node, 'pointerdown');
      fire(widget.node, 'pointerup');
      expect(placeAt).not.toHaveBeenCalled();

      // It shows the selection the watcher already holds, also if dismissed.
      controller.dismiss();
      controller.enabled = true;
      expect(controller.popup.isVisible).toBe(true);

      controller.enabled = false;
      expect(controller.popup.isVisible).toBe(false);
      fire(widget.node, 'pointerdown');
      fire(widget.node, 'pointerup');
      select(9, 17);
      expect(placeAt).toHaveBeenCalledTimes(1);
    });

    it('should stay dismissed when set to the value it has', () => {
      select(0, 8);
      controller.dismiss();
      controller.enabled = true;
      expect(controller.popup.isVisible).toBe(false);
    });

    it('should stay off once disposed', () => {
      controller.dispose();
      expect(controller.isDisposed).toBe(true);

      const listen = jest.spyOn(document, 'addEventListener');
      controller.enabled = true;
      expect(controller.enabled).toBe(false);
      expect(listen).not.toHaveBeenCalled();
    });
  });

  describe('context', () => {
    it('should build a file context from the current editor selection, made backwards or not', () => {
      select(0, 8);
      // The watcher holds print(1); the user selected print(2) since.
      const expected = {
        type: 'file',
        path: 'a.py',
        selection: { start: [1, 0], end: [1, 7], content: 'print(2)' }
      };
      editor.select(9, 17);
      expect(controller.context).toEqual(expected);
      editor.select(17, 9);
      expect(controller.context).toEqual(expected);

      // The popup is at the larger offset, not at the head of the selection.
      select(17, 9);
      expect(placeAt.mock.lastCall[0].left).toBe(108);
    });

    it('should read the active cell, which the watcher can be late on', () => {
      const other = new FakeEditor('other\ncode');
      useNotebook(cell('c1', 'code', editor), cell('c2', 'raw', other));
      select(0, 8, 'c1');
      // JupyterLab empties the selection of the cell the user left.
      editor.select(3, 3);
      other.select(0, 5);
      expect(controller.context).toEqual({
        type: 'notebook',
        path: 'a.ipynb',
        cell: { id: 'c2', input_type: 'raw' },
        selection: { start: [0, 0], end: [0, 4], content: 'other' }
      });

      other.select(3, 3);
      expect(controller.context).toBeNull();
    });

    it('should read the selected text of a cell with Windows line ends', () => {
      const model = new CodeEditor.Model();
      model.sharedModel.setSource('print(1)\r\nprint(2)');
      const host = document.createElement('div');
      const real = new CodeMirrorEditor({ host, model });
      useNotebook(cell('c1', 'code', real as any));
      select(0, 8, 'c1');
      real.setSelection({
        start: { line: 1, column: 0 },
        end: { line: 1, column: 8 }
      });
      expect(controller.context?.selection.content).toBe('print(2)');
    });

    it('should be null for a cell whose type is not code, markdown or raw', () => {
      useNotebook(cell('c1', 'heading', editor));
      select(0, 8, 'c1');
      expect(controller.context).toBeNull();
    });

    it('should be null when the document of the selection is hidden', () => {
      select(0, 8);
      // Another tab was selected since the watcher polled.
      widget.isVisible = false;
      expect(controller.context).toBeNull();
    });

    it('should emit contextChanged on every watcher change, also while the popup is off', () => {
      const changed = jest.fn();
      controller.contextChanged.connect(changed);
      select(0, 8);
      controller.enabled = false;
      select(9, 17);
      expect(changed).toHaveBeenCalledTimes(2);
    });
  });
});

describe('resolveSelectionDestination', () => {
  const chat = (id: string, isVisible: boolean) =>
    ({ id, isVisible }) as IChatPanel;
  const [hidden, hidden2, visible, visible2] = [
    chat('hidden', false),
    chat('hidden2', false),
    chat('visible', true),
    chat('visible2', true)
  ];

  it.each<[string, IChatPanel | null, IChatPanel[], IChatPanel | null]>([
    ['the current chat if visible', visible2, [visible, visible2], visible2],
    ['else the first visible chat', hidden, [hidden, visible], visible],
    ['else the current chat', hidden2, [hidden, hidden2], hidden2],
    ['else the first chat', null, [hidden, hidden2], hidden],
    ['no chat', null, [], null]
  ])('should give %s', (_, currentWidget, chats, expected) => {
    const tracker = {
      currentWidget,
      find: (test: (widget: IChatPanel) => boolean) => chats.find(test)
    } as unknown as IChatTracker;
    expect(resolveSelectionDestination(tracker)).toBe(expected);
  });
});

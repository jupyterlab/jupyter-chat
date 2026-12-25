/*
 * Copyright (c) Jupyter Development Team.
 * Distributed under the terms of the Modified BSD License.
 */

import { JupyterFrontEnd } from '@jupyterlab/application';
import { setToolbar, ToolbarRegistry } from '@jupyterlab/apputils';
import { CodeEditor } from '@jupyterlab/codeeditor';
import { DocumentWidget } from '@jupyterlab/docregistry';
import { Notebook } from '@jupyterlab/notebook';
import { IObservableList } from '@jupyterlab/observables';
import { ITranslator } from '@jupyterlab/translation';
import { find } from '@lumino/algorithm';
import { Token } from '@lumino/coreutils';
import { ISignal, Signal } from '@lumino/signaling';
import { Widget } from '@lumino/widgets';

import { SelectionContext } from './selection-to-input';
import {
  ISelectionWatcher,
  SelectionWatcher,
  selectionsEqual
} from './selection-watcher';
import { IChatPanel, IChatTracker } from './tokens';
import { IAttachmentSelection, INotebookAttachmentCell } from './types';
import { getEditor } from './utils';
import { SelectionPopup } from './widgets/selection-popup';

/**
 * The token providing the selection the commands of the selection popup apply
 * to.
 */
export const ISelectionPopupController = new Token<ISelectionPopupController>(
  '@jupyter/chat:ISelectionPopupController',
  'The current editor selection, for the commands of the selection popup.'
);

/**
 * The interface of the selection popup controller, for the commands added to
 * the popup.
 */
export interface ISelectionPopupController {
  /**
   * The current selection, read from the editor, or `null` if there is none in
   * a visible document.
   */
  readonly context: SelectionContext | null;

  /**
   * A signal emitting when the selection changed. A command that depends on the
   * selection has to notify its own change then.
   */
  readonly contextChanged: ISignal<ISelectionPopupController, void>;
}

/**
 * Find the chat a command on a selection applies to: the current chat if it is
 * visible, else the first visible chat, else the current chat, else the first
 * chat. The chat can be hidden: revealing it is left to the caller.
 *
 * @returns the chat, or `null` if there is no chat.
 */
export function resolveSelectionDestination(
  tracker: IChatTracker
): IChatPanel | null {
  const current = tracker.currentWidget;
  if (current?.isVisible) {
    return current;
  }
  return (
    tracker.find(widget => widget.isVisible) ??
    current ??
    tracker.find(() => true) ??
    null
  );
}

/**
 * Create the selection popup, show and hide it over the selection of the
 * editors as the user selects text, and give that selection to its commands.
 *
 * The popup is not shown while the controller is not enabled.
 */
export class SelectionPopupController implements ISelectionPopupController {
  constructor(options: SelectionPopupController.IOptions) {
    this._shell = options.shell;
    this._watcher = options.watcher;

    this.popup = new SelectionPopup({
      reposition: this._reposition,
      translator: options.translator
    });
    if (options.toolbarFactory) {
      setToolbar(this.popup, options.toolbarFactory);
    }
    Widget.attach(this.popup, document.body);

    this.popup.dismissed.connect(this.dismiss, this);
    this._watcher.selectionChanged.connect(this._onSelectionChanged, this);
  }

  readonly popup: SelectionPopup;

  /**
   * The current selection, or `null` if there is none in a visible document.
   *
   * It is read from the editor: the selection of the watcher can be 200 ms old.
   */
  get context(): SelectionContext | null {
    return this._source()?.context ?? null;
  }

  get contextChanged(): ISignal<this, void> {
    return this._contextChanged;
  }

  /**
   * Whether the popup is shown over the selections, `false` until it is set.
   */
  get enabled(): boolean {
    return this._enabled;
  }
  set enabled(enabled: boolean) {
    if (this.isDisposed || enabled === this._enabled) {
      return;
    }
    this._enabled = enabled;
    if (enabled) {
      document.addEventListener('pointerdown', this._handlePress, true);
      document.addEventListener('pointerup', this._handleRelease, true);
      document.addEventListener('pointercancel', this._handleRelease, true);
      this._dismissed = null;
      this._show();
    } else {
      document.removeEventListener('pointerdown', this._handlePress, true);
      document.removeEventListener('pointerup', this._handleRelease, true);
      document.removeEventListener('pointercancel', this._handleRelease, true);
      this._pressed = false;
      this._hide();
    }
  }

  /**
   * Whether the controller is disposed.
   */
  get isDisposed(): boolean {
    return this.popup.isDisposed;
  }

  /**
   * Hide the popup until the selection changes.
   */
  dismiss(): void {
    this._dismissed = this._watcher.selection;
    this._hide();
  }

  /**
   * Dispose of the resources held by the controller.
   */
  dispose(): void {
    if (this.isDisposed) {
      return;
    }
    this.enabled = false;
    cancelAnimationFrame(this._frame);
    this.popup.dispose();
    Signal.clearData(this);
  }

  /**
   * Read the current selection of the document the watcher found one in.
   */
  private _source(): Private.ISource | null {
    const watched = this._watcher.selection;
    const widget = watched && this._getWidget(watched.widgetId);
    // The editor of the active cell for a notebook. The watcher can still hold
    // the selection of the cell the user just left.
    const editor = widget?.isVisible ? getEditor(widget) : null;
    if (!widget || !editor) {
      return null;
    }

    // The type allows the end to come first.
    const range = editor.getSelection();
    const [from, to] = [range.start, range.end]
      .map(position => editor.getOffsetAt(position))
      .sort((a, b) => a - b);
    if (from === to) {
      return null;
    }
    const start = editor.getPositionAt(from);
    const end = editor.getPositionAt(to);
    // The end of the selection of an attachment is inclusive.
    const last = editor.getPositionAt(to - 1);
    const context = Private.createContext(widget, {
      start: [start.line, start.column],
      end: [last.line, last.column],
      content: editor.doc.sliceString(from, to)
    });
    return context && { context, editor, widget, start, end };
  }

  /**
   * Find a document in the shell, or return `null` if the widget is not one.
   */
  private _getWidget(id: string): DocumentWidget | null {
    const widget = find(this._shell.widgets(), widget => widget.id === id);
    return widget instanceof DocumentWidget ? widget : null;
  }

  /**
   * Show the popup next to the current selection, or hide it.
   */
  private _show(): void {
    const selection = this._watcher.selection;
    // Dismissed by the user: show it again only for another selection.
    if (this._dismissed && selectionsEqual(this._dismissed, selection)) {
      return;
    }
    // Wait for the end of the drag: the pointer up shows it.
    if (selection && this._pressed) {
      return;
    }
    const source = this._source();
    if (!source) {
      this._hide();
      return;
    }
    this._placed = source;
    this.popup.active = true;
    this._move();
  }

  /**
   * Move the popup next to the selection again, after a scroll, a resize or a
   * tick of the popup's timer. At most once per frame.
   */
  private _reposition = (): void => {
    if (this._frame) {
      return;
    }
    this._frame = requestAnimationFrame(() => {
      this._frame = 0;
      this._move();
    });
  };

  /**
   * Move the popup to where its selection is now, and nothing else.
   */
  private _move(): void {
    const placed = this._placed;
    // During a drag the pointer up shows the popup, as in `_show`.
    if (!placed || this._pressed) {
      return;
    }
    const { editor, widget } = placed;
    let end;
    let start;
    try {
      end = editor.getCoordinateForPosition(placed.end);
      start = editor.getCoordinateForPosition(placed.start);
    } catch {
      // The document changed under the popup.
      this._hide();
      return;
    }
    this.popup.placeAt(end, start, widget.content.node.getBoundingClientRect());
  }

  /**
   * Hide the popup and stop following the selection.
   */
  private _hide(): void {
    this._placed = null;
    this.popup.active = false;
    this.popup.hide();
  }

  private _onSelectionChanged(
    _: ISelectionWatcher,
    selection: SelectionWatcher.Selection | null
  ): void {
    if (this._dismissed && !selectionsEqual(this._dismissed, selection)) {
      this._dismissed = null;
    }
    // First: the commands show or hide their buttons, which sizes the popup.
    this._contextChanged.emit();
    if (this._enabled) {
      this._show();
    }
  }

  private _handlePress = (event: PointerEvent): void => {
    // A native context menu can take the release of another button.
    if (event.button === 0) {
      this._pressed = true;
    }
  };

  private _handleRelease = (): void => {
    this._pressed = false;
    this._show();
  };

  private _shell: JupyterFrontEnd.IShell;
  private _watcher: ISelectionWatcher;
  private _enabled = false;
  private _pressed = false;
  private _dismissed: SelectionWatcher.Selection | null = null;
  // What the popup is placed next to, or `null` while it is not active.
  private _placed: Private.ISource | null = null;
  private _frame = 0;
  private _contextChanged = new Signal<this, void>(this);
}

export namespace SelectionPopupController {
  export interface IOptions {
    /**
     * The shell of the application, to find the document of a selection.
     */
    shell: JupyterFrontEnd.IShell;
    /**
     * The selection watcher.
     */
    watcher: ISelectionWatcher;
    /**
     * The factory of the toolbar items, such as the one `createToolbarFactory`
     * returns. The popup never shows without an item.
     *
     * A button made by hand has to set `noFocusOnClick`, to run on the press:
     * the popup is hidden before a click.
     */
    toolbarFactory?: (
      popup: Widget
    ) =>
      | IObservableList<ToolbarRegistry.IToolbarItem>
      | ToolbarRegistry.IToolbarItem[];
    /**
     * The translator for internationalization.
     */
    translator?: ITranslator;
  }
}

namespace Private {
  /**
   * A selection, where it was read, and the positions of its two ends.
   */
  export interface ISource {
    context: SelectionContext;
    editor: CodeEditor.IEditor;
    widget: DocumentWidget;
    start: CodeEditor.IPosition;
    end: CodeEditor.IPosition;
  }

  /**
   * Describe a selection in a document, or return `null` in a cell of a type an
   * attachment cannot have.
   */
  export function createContext(
    widget: DocumentWidget,
    selection: IAttachmentSelection
  ): SelectionContext | null {
    const { path } = widget.context;
    const cell =
      widget.content instanceof Notebook ? widget.content.activeCell : null;
    if (!cell) {
      return { type: 'file', path, selection };
    }
    const { id, type } = cell.model;
    return isInputType(type)
      ? { type: 'notebook', path, cell: { id, input_type: type }, selection }
      : null;
  }

  /**
   * Whether the type of a cell is one an attachment of a cell can have.
   */
  export function isInputType(
    type: string
  ): type is INotebookAttachmentCell['input_type'] {
    return type === 'code' || type === 'markdown' || type === 'raw';
  }
}

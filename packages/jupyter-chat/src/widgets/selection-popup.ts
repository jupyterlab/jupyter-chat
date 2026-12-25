/*
 * Copyright (c) Jupyter Development Team.
 * Distributed under the terms of the Modified BSD License.
 */

import { ITranslator, nullTranslator } from '@jupyterlab/translation';
import { Toolbar } from '@jupyterlab/ui-components';
import { Message } from '@lumino/messaging';
import { ISignal, Signal } from '@lumino/signaling';
import { PanelLayout, Widget } from '@lumino/widgets';

import { TRANSLATION_DOMAIN } from '../context';

const POPUP_CLASS = 'jp-chat-selection-popup';

/**
 * The gap, in pixels, between the popup and the selection.
 */
const POPUP_MARGIN = 8;

/**
 * The delay, in milliseconds, between two placements of an active popup.
 */
const POPUP_REPOSITION_INTERVAL = 250;

/**
 * A popup widget displaying a toolbar over an editor selection.
 */
export class SelectionPopup extends Widget {
  constructor(options: SelectionPopup.IOptions) {
    super();
    this.addClass(POPUP_CLASS);
    // Attached outside the shell: JupyterLab scopes its styles to this class.
    this.addClass('jp-ThemedContainer');
    this._reposition = options.reposition;

    const trans = (options.translator ?? nullTranslator).load(
      TRANSLATION_DOMAIN
    );
    this.toolbar.node.setAttribute('aria-label', trans.__('Selection actions'));
    this.toolbar.node.setAttribute('orientation', 'vertical');
    const layout = (this.layout = new PanelLayout());
    layout.addWidget(this.toolbar);
    this.node.addEventListener('mousedown', this._handleMouseDown);

    // Start hidden
    this.hide();
  }

  /**
   * The toolbar of the popup, to be filled with `setToolbar()`.
   *
   * A plain `Toolbar`: a `ReactiveToolbar` folds a column into its overflow
   * menu.
   */
  readonly toolbar = new Toolbar({ noFocusOnClick: true });

  /**
   * A signal emitting when the user dismissed the popup.
   */
  get dismissed(): ISignal<SelectionPopup, void> {
    return this._dismissed;
  }

  /**
   * Whether the popup follows a selection. It asks for its position while it is
   * active, also when it is hidden because the selection scrolled out of view.
   */
  get active(): boolean {
    return this._active;
  }
  set active(active: boolean) {
    if (active === this._active) {
      return;
    }
    this._active = active;
    if (active) {
      // `scroll` does not bubble: capture it to catch any scroller.
      document.addEventListener('scroll', this._reposition, true);
      window.addEventListener('resize', this._reposition);
      // Nothing is fired when the layout moves without a scroll or a resize: a
      // panel toggled by a shortcut, or the output of a cell above.
      this._repositionTimer = window.setInterval(
        this._reposition,
        POPUP_REPOSITION_INTERVAL
      );
    } else {
      document.removeEventListener('scroll', this._reposition, true);
      window.removeEventListener('resize', this._reposition);
      window.clearInterval(this._repositionTimer);
    }
  }

  /**
   * Show the popup next to the end of a selection, or next to its start if the
   * end is out of view. Hide it if both are, or if it has nothing to show.
   *
   * @param end - the client rectangle of the end of the selection, or `null` if
   * it is unknown.
   * @param start - the client rectangle of the start of the selection.
   * @param bounds - the client rectangle the popup must stay in.
   */
  placeAt(
    end: SelectionPopup.IAnchor | null,
    start: SelectionPopup.IAnchor | null,
    bounds: SelectionPopup.IBounds
  ): void {
    // Empty until the settings load; a hidden command keeps its item.
    const empty = Array.from(this.toolbar.children()).every(item =>
      item.hasClass('lm-mod-hidden')
    );
    const anchor = [end, start].find(rect => rect && isInside(rect, bounds));
    if (empty || !anchor) {
      this.hide();
      return;
    }
    // A hidden widget measures 0 by 0.
    this.show();
    const size = this.node.getBoundingClientRect();
    const position = placeSelectionPopup(anchor, bounds, size);
    this.node.style.top = `${position.top}px`;
    this.node.style.left = `${position.left}px`;
  }

  /**
   * Dispose of the resources held by the widget.
   */
  dispose(): void {
    if (this.isDisposed) {
      return;
    }
    // Disposing a visible widget does not send an after-hide message.
    this._removeVisibleListeners();
    this.active = false;
    super.dispose();
  }

  protected onAfterShow(msg: Message): void {
    super.onAfterShow(msg);
    document.addEventListener('pointerdown', this._handleOutsideClick, true);
    document.addEventListener('keydown', this._handleKeyDown, true);
  }

  protected onAfterHide(msg: Message): void {
    this._removeVisibleListeners();
    super.onAfterHide(msg);
  }

  private _removeVisibleListeners(): void {
    document.removeEventListener('pointerdown', this._handleOutsideClick, true);
    document.removeEventListener('keydown', this._handleKeyDown, true);
  }

  /**
   * Hide the popup and tell that the user dismissed it.
   */
  private _dismiss(): void {
    this.hide();
    this._dismissed.emit();
  }

  private _handleMouseDown = (event: MouseEvent): void => {
    // Keep the focus in the editor on a press on the edge or with another mouse
    // button too: the toolbar only takes care of a left press on a button.
    event.preventDefault();
    // The button ran its command on this press.
    if (
      event.button === 0 &&
      event.target instanceof Element &&
      event.target.closest('[data-command]')
    ) {
      // Hidden now, the popup misses the release of the button. React would wait
      // for it, and send no `select` event to the chat input until then.
      event.target.dispatchEvent(new MouseEvent('mouseup', { bubbles: true }));
      this._dismiss();
    }
  };

  private _handleOutsideClick = (event: MouseEvent): void => {
    if (!(event.target instanceof Node && this.node.contains(event.target))) {
      this._dismiss();
    }
  };

  private _handleKeyDown = (event: KeyboardEvent): void => {
    // Do not stop the propagation: other handlers, such as the completer's,
    // have to see the key too.
    if (event.key === 'Escape') {
      this._dismiss();
    }
  };

  private _reposition: () => void;
  private _active = false;
  private _repositionTimer = 0;
  private _dismissed = new Signal<SelectionPopup, void>(this);
}

/**
 * Namespace for SelectionPopup.
 */
export namespace SelectionPopup {
  export interface IOptions {
    /**
     * Called when the popup has to follow its selection again: when a scroller
     * scrolls, the window is resized, and every 250 ms while it is active.
     */
    reposition: () => void;
    /**
     * The translator for internationalization.
     */
    translator?: ITranslator;
  }

  /**
   * A position in viewport coordinates.
   */
  export interface IPosition {
    top: number;
    left: number;
  }

  /**
   * The rectangle of one end of a selection, in viewport coordinates.
   */
  export type IAnchor = Pick<DOMRect, 'left' | 'top' | 'bottom'>;

  /**
   * A rectangle in viewport coordinates.
   */
  export type IBounds = Pick<DOMRect, 'left' | 'top' | 'right' | 'bottom'>;
}

/**
 * Compute the position of the popup next to one end of a selection.
 *
 * The popup is above that end, below it if there is no room above, and stays
 * inside the bounds.
 *
 * @param rect - the client rectangle of that end, which is inside the bounds.
 * @param bounds - the client rectangle of the scroller of the document.
 * @param size - the size of the popup, which is measured once shown.
 */
export function placeSelectionPopup(
  rect: SelectionPopup.IAnchor,
  bounds: SelectionPopup.IBounds,
  size: { width: number; height: number }
): SelectionPopup.IPosition {
  let top = rect.top - size.height - POPUP_MARGIN;
  if (top < bounds.top) {
    top = rect.bottom + POPUP_MARGIN;
  }
  top = Math.min(top, bounds.bottom - size.height);
  const left = Math.min(rect.left, bounds.right - size.width);
  return {
    top: Math.max(top, bounds.top),
    left: Math.max(left, bounds.left)
  };
}

/**
 * Whether one end of a selection is inside the bounds. CodeMirror gives a
 * rectangle for a position scrolled out of its scroller too.
 */
function isInside(
  rect: SelectionPopup.IAnchor,
  bounds: SelectionPopup.IBounds
): boolean {
  return (
    rect.left >= bounds.left &&
    rect.left <= bounds.right &&
    rect.bottom >= bounds.top &&
    rect.bottom <= bounds.bottom
  );
}

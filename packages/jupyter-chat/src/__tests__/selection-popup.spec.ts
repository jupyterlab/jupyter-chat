/*
 * Copyright (c) Jupyter Development Team.
 * Distributed under the terms of the Modified BSD License.
 */

import { CommandToolbarButton } from '@jupyterlab/ui-components';
import { CommandRegistry } from '@lumino/commands';
import { Widget } from '@lumino/widgets';

import {
  placeSelectionPopup,
  SelectionPopup
} from '../widgets/selection-popup';

const END = { left: 100, top: 200, bottom: 220 };
const START = { left: 40, top: 120, bottom: 140 };
const BOUNDS = { left: 0, top: 0, right: 800, bottom: 600 };

describe('SelectionPopup', () => {
  let commands: CommandRegistry;
  let popup: SelectionPopup;
  let reposition: jest.Mock;
  let run: jest.Mock;
  let dismissed: jest.Mock;
  let visible: boolean;

  // Add the button of a command, as the toolbar factory does.
  const addItem = async (): Promise<Widget> => {
    const item = new CommandToolbarButton({
      commands,
      id: 'do-it',
      noFocusOnClick: popup.toolbar.noFocusOnClick
    });
    popup.toolbar.addItem('do-it', item);
    await item.renderPromise;
    return item;
  };

  const show = () => {
    popup.active = true;
    popup.placeAt(END, START, BOUNDS);
  };

  const press = (target: Element, button = 0): MouseEvent => {
    const event = new MouseEvent('mousedown', {
      button,
      bubbles: true,
      cancelable: true
    });
    target.dispatchEvent(event);
    return event;
  };

  const button = () => popup.node.querySelector('[data-command="do-it"]')!;

  beforeEach(() => {
    visible = true;
    run = jest.fn();
    reposition = jest.fn();
    commands = new CommandRegistry();
    commands.addCommand('do-it', {
      label: 'Do it',
      isVisible: () => visible,
      execute: run
    });
    popup = new SelectionPopup({ reposition });
    dismissed = jest.fn();
    popup.dismissed.connect(dismissed);
    Widget.attach(popup, document.body);
  });

  afterEach(() => {
    popup.dispose();
    jest.useRealTimers();
  });

  it('should show at the computed position when it has an item', async () => {
    await addItem();
    show();
    expect(popup.isVisible).toBe(true);
    // The popup measures 0 by 0 here.
    expect(popup.node.style.top).toBe('192px');
    expect(popup.node.style.left).toBe('100px');
  });

  it('should show at the start of the selection when its end is out of view', async () => {
    await addItem();
    popup.placeAt({ left: 100, top: 900, bottom: 920 }, START, BOUNDS);
    expect(popup.isVisible).toBe(true);
    expect(popup.node.style.top).toBe('112px');
    expect(popup.node.style.left).toBe('40px');

    // Neither end is in view.
    popup.placeAt(null, { left: 40, top: -80, bottom: -60 }, BOUNDS);
    expect(popup.isVisible).toBe(false);

    // It is not shown again on each tick to be measured.
    const shown = jest.spyOn(popup, 'show');
    popup.placeAt(null, { left: 40, top: -80, bottom: -60 }, BOUNDS);
    expect(shown).not.toHaveBeenCalled();
  });

  it('should stay hidden while it has nothing to show', async () => {
    show();
    expect(popup.isVisible).toBe(false);

    visible = false;
    const item = await addItem();
    show();
    expect(popup.isVisible).toBe(false);

    visible = true;
    commands.notifyCommandChanged('do-it');
    show();
    expect(popup.isVisible).toBe(true);

    item.dispose();
    show();
    expect(popup.isVisible).toBe(false);
  });

  it('should not take the focus on any press inside it', async () => {
    await addItem();
    show();
    expect(press(popup.node).defaultPrevented).toBe(true);
    expect(press(button(), 2).defaultPrevented).toBe(true);
    expect(run).not.toHaveBeenCalled();
    // The press runs the command: a click may never reach the hidden button.
    expect(press(button()).defaultPrevented).toBe(true);
    expect(run).toHaveBeenCalledTimes(1);
  });

  it('should dismiss on a left press of an item only', async () => {
    await addItem();
    show();
    press(popup.node);
    press(button(), 2);
    expect(dismissed).not.toHaveBeenCalled();

    // The command can disable its own button.
    run.mockImplementation(() => {
      button().setAttribute('aria-disabled', 'true');
    });
    press(button());
    expect(dismissed).toHaveBeenCalledTimes(1);
    expect(popup.isVisible).toBe(false);
  });

  it('should release the button it hides', async () => {
    const item = await addItem();
    const released = jest.fn();
    item.node.addEventListener('mouseup', released);
    show();
    press(button());
    expect(popup.isVisible).toBe(false);
    expect(released).toHaveBeenCalledTimes(1);
  });

  it('should dismiss on Escape or an outside click, not on another key or an inside click', async () => {
    await addItem();
    const other = jest.fn();
    document.addEventListener('keydown', other);
    const keydown = (key: string) =>
      document.dispatchEvent(new KeyboardEvent('keydown', { key }));
    const pointerdown = (target: EventTarget) =>
      target.dispatchEvent(new MouseEvent('pointerdown', { bubbles: true }));

    show();
    keydown('a');
    pointerdown(popup.node);
    expect(popup.isVisible).toBe(true);

    keydown('Escape');
    expect(popup.isVisible).toBe(false);
    // The key still reaches the other handlers, the completer's for one.
    expect(other).toHaveBeenCalledTimes(2);
    show();
    pointerdown(document.body);

    // Not while it is hidden, for a selection scrolled out of view for one.
    show();
    popup.hide();
    keydown('Escape');

    expect(dismissed).toHaveBeenCalledTimes(2);
    document.removeEventListener('keydown', other);
  });

  it('should ask for its position on an interval while it is active', () => {
    jest.useFakeTimers();
    popup.active = true;
    popup.active = true;
    jest.advanceTimersByTime(600);
    expect(reposition).toHaveBeenCalledTimes(2);

    popup.active = false;
    jest.advanceTimersByTime(600);
    expect(reposition).toHaveBeenCalledTimes(2);
  });
});

describe('placeSelectionPopup', () => {
  it('should place above the selection, or below without room above', () => {
    const size = { width: 120, height: 32 };
    expect(placeSelectionPopup(END, BOUNDS, size)).toEqual({
      left: 100,
      top: 160
    });
    expect(
      placeSelectionPopup({ left: 100, top: 10, bottom: 30 }, BOUNDS, size)
    ).toEqual({ left: 100, top: 38 });
  });

  it('should keep its left edge inside bounds narrower than itself', () => {
    expect(
      placeSelectionPopup(
        { left: 10, top: 200, bottom: 220 },
        { left: 0, top: 0, right: 250, bottom: 600 },
        { width: 400, height: 32 }
      )
    ).toEqual({ left: 0, top: 160 });
  });

  it('should keep its top edge inside bounds shorter than itself', () => {
    expect(
      placeSelectionPopup(
        { left: 10, top: 130, bottom: 150 },
        { left: 0, top: 100, right: 800, bottom: 200 },
        { width: 120, height: 118 }
      )
    ).toEqual({ left: 10, top: 100 });
  });
});

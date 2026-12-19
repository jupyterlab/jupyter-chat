/*
 * Copyright (c) Jupyter Development Team.
 * Distributed under the terms of the Modified BSD License.
 */
import { Token } from '@lumino/coreutils';
import { ISignal, Signal } from '@lumino/signaling';
import * as React from 'react';

import {
  AttachButton,
  CancelButton,
  SaveEditButton,
  SendButton
} from './buttons';
import { InputToolbar } from './toolbar-factories';

/**
 * The toolbar registry interface.
 *
 * @deprecated Use the JupyterLab toolbar customization instead: declare the
 * items in a plugin schema under `jupyter.lab.toolbars` (`ChatInput` or
 * `ChatInputPinned`), and register custom widgets with
 * `IToolbarWidgetRegistry.addFactory()`.
 * See {@link IInputToolbarFactories}.
 */
export interface IInputToolbarRegistry {
  /**
   * A signal emitting when the items has changed.
   */
  readonly itemsChanged: ISignal<IInputToolbarRegistry, void>;
  /**
   * All toolbar items in order (keyed by registry name), including hidden ones.
   */
  readonly items: ReadonlyMap<string, InputToolbarRegistry.IToolbarItem>;
  /**
   * Get a toolbar item.
   */
  get(name: string): InputToolbarRegistry.IToolbarItem | undefined;

  /**
   * Add a toolbar item.
   */
  addItem(name: string, item: InputToolbarRegistry.IToolbarItem): void;

  /**
   * Remove a toolbar item. No-op if `name` isn't registered.
   */
  removeItem(name: string): void;

  /**
   * Hide an element.
   */
  hide(name: string): void;

  /**
   * Show an element.
   */
  show(name: string): void;
}

/**
 * The toolbar registry implementation.
 *
 * @deprecated Use the JupyterLab toolbar customization instead.
 * See {@link IInputToolbarRegistry}.
 */
export class InputToolbarRegistry implements IInputToolbarRegistry {
  /**
   * A signal emitting when the items has changed.
   */
  get itemsChanged(): ISignal<IInputToolbarRegistry, void> {
    return this._itemsChanged;
  }

  /**
   * All toolbar items in order (keyed by registry name), including hidden ones.
   */
  get items(): ReadonlyMap<string, InputToolbarRegistry.IToolbarItem> {
    const sorted = Array.from(this._items.entries()).sort(
      ([, a], [, b]) => a.position - b.position
    );
    return new Map(sorted);
  }

  /**
   * Get a toolbar item.
   */
  get(name: string): InputToolbarRegistry.IToolbarItem | undefined {
    return this._items.get(name);
  }

  /**
   * Add a toolbar item.
   *
   * The deprecated `element` form is normalized at registration time to the
   * `createWidget` factory form, so downstream code only has to deal with the
   * widget factory.
   */
  addItem(name: string, item: InputToolbarRegistry.IToolbarItem): void {
    if (this._items.has(name)) {
      console.warn(`A chat input toolbar item '${name}' is already registered`);
      return;
    }
    const createWidget =
      item.createWidget ??
      (item.element
        ? InputToolbarRegistry.createReactToolbarItem(item.element)
        : undefined);
    if (!createWidget) {
      console.error(
        `Chat input toolbar item '${name}' has neither 'createWidget' nor 'element'`
      );
      return;
    }
    this._items.set(name, { ...item, createWidget });
    this._itemsChanged.emit();
  }

  /**
   * Remove a toolbar item. No-op if `name` isn't registered. The hosting
   * ChatInput's sync loop disposes the matching widget on the next
   * `itemsChanged` emission.
   */
  removeItem(name: string): void {
    if (this._items.delete(name)) {
      this._itemsChanged.emit();
    }
  }

  /**
   * Hide an element.
   */
  hide(name: string): void {
    const item = this._items.get(name);
    if (item && !item.hidden) {
      item.hidden = true;
      this._itemsChanged.emit();
    }
  }

  /**
   * Show an element.
   */
  show(name: string): void {
    const item = this._items.get(name);
    if (item && item.hidden) {
      item.hidden = false;
      this._itemsChanged.emit();
    }
  }

  private _items = new Map<string, InputToolbarRegistry.IToolbarItem>();
  private _itemsChanged = new Signal<this, void>(this);
}

/**
 * @deprecated Use the JupyterLab toolbar customization instead.
 * See {@link IInputToolbarRegistry}.
 */
export namespace InputToolbarRegistry {
  /**
   * The toolbar item interface.
   *
   * Items must provide either `createWidget` (preferred) or the deprecated
   * `element` React component. The registry normalizes `element` into a
   * `createWidget` factory at registration time.
   *
   * @deprecated Use the JupyterLab toolbar customization instead.
   */
  export interface IToolbarItem {
    /**
     * Factory producing the Lumino widget to insert into the toolbar.
     */
    createWidget?: ToolbarItemFactory;
    /**
     * The React functional component with the button.
     *
     * NOTE: This component must be a TooltippedButton for a good integration
     * in the toolbar.
     *
     * @deprecated Provide `createWidget` instead; use
     * {@link createReactToolbarItem} to wrap an existing React component.
     */
    element?: React.FunctionComponent<IToolbarItemProps>;
    /**
     * The position of the button in the toolbar.
     */
    position: number;
    /**
     * Whether the button is hidden or not.
     */
    hidden?: boolean;
    /**
     * Whether the item is added in the fixed toolbar or the reactive one.
     * Default to false.
     */
    pinned?: boolean;
  }

  /**
   * The toolbar item properties, send to the button.
   *
   * @deprecated Use {@link InputToolbar.IToolbarItemProps} instead.
   */
  export type IToolbarItemProps = InputToolbar.IToolbarItemProps;

  /**
   * Context passed to a {@link ToolbarItemFactory}.
   *
   * @deprecated Use {@link InputToolbar.IToolbarItemContext} instead.
   */
  export type IToolbarItemContext = InputToolbar.IToolbarItemContext;

  /**
   * Factory signature for a toolbar item.
   *
   * @deprecated Use {@link InputToolbar.ToolbarItemFactory} instead.
   */
  export type ToolbarItemFactory = InputToolbar.ToolbarItemFactory;

  /**
   * Wrap a React component into a {@link ToolbarItemFactory}.
   *
   * @deprecated Use {@link InputToolbar.createReactToolbarItem} instead.
   */
  export const createReactToolbarItem = InputToolbar.createReactToolbarItem;

  /**
   * The default toolbar registry if none is provided.
   *
   * @deprecated Use the JupyterLab toolbar customization instead.
   */
  export function defaultToolbarRegistry(): InputToolbarRegistry {
    const registry = new InputToolbarRegistry();
    registry.addItem('send', {
      createWidget: createReactToolbarItem(SendButton),
      position: 100,
      pinned: true
    });
    registry.addItem('saveEdit', {
      createWidget: createReactToolbarItem(SaveEditButton),
      position: 95,
      pinned: true
    });
    registry.addItem('attach', {
      createWidget: createReactToolbarItem(AttachButton),
      position: 100
    });
    registry.addItem('cancel', {
      createWidget: createReactToolbarItem(CancelButton),
      position: 95
    });
    return registry;
  }
}

/**
 * A factory interface for creating a new Input Toolbar Registry
 * for each Chat Panel.
 *
 * @deprecated Use {@link IInputToolbarFactories} instead.
 */
export interface IInputToolbarRegistryFactory {
  /**
   * Create a new input toolbar registry instance.
   */
  create: () => IInputToolbarRegistry;
}

/**
 * The token of the factory to create an input toolbar registry.
 *
 * @deprecated Use {@link IInputToolbarFactories} instead.
 */
export const IInputToolbarRegistryFactory =
  new Token<IInputToolbarRegistryFactory>(
    '@jupyter/chat:IInputToolbarRegistryFactory'
  );

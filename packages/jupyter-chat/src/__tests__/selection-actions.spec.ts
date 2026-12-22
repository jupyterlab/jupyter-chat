/*
 * Copyright (c) Jupyter Development Team.
 * Distributed under the terms of the Modified BSD License.
 */

import { nullTranslator } from '@jupyterlab/translation';

import { IInputModel } from '../input-model';
import {
  SelectionAction,
  SelectionActionContext,
  SelectionActionRegistry
} from '../registers/selection-actions';

const SOURCE = {
  path: 'a.ipynb',
  cellId: 'c1',
  cellType: 'code' as const,
  selection: {
    start: [0, 0] as [number, number],
    end: [0, 2] as [number, number],
    content: 'x='
  }
};

const makeAction = (id: string): SelectionAction => ({
  id,
  label: id,
  run: jest.fn()
});

describe('SelectionActionRegistry', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('should warn on a duplicate id, keep the first action and not emit', () => {
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
    const registry = new SelectionActionRegistry();
    const changed = jest.fn();
    registry.itemsChanged.connect(changed);
    const first = makeAction('same');
    registry.addAction(first);
    registry.addAction(makeAction('same'));
    expect(warn).toHaveBeenCalledTimes(1);
    expect(changed).toHaveBeenCalledTimes(1);
    expect(registry.getActions()).toEqual([first]);
  });
});

describe('default registry', () => {
  const [action] = SelectionActionRegistry.defaultRegistry(
    nullTranslator.load('jupyterlab')
  ).getActions();

  const context = (
    input: Partial<IInputModel> | null,
    extra: Partial<SelectionActionContext> = {}
  ): SelectionActionContext => ({
    ...SOURCE,
    inputModel: input as IInputModel | null,
    chatModel: null,
    ...extra
  });

  it('should be enabled with an input, or with no chat if one can be opened', () => {
    const openNewChat = jest.fn();
    expect(action.isEnabled!(context({}))).toBe(true);
    expect(action.isEnabled!(context(null))).toBe(false);
    expect(action.isEnabled!(context(null, { openNewChat }))).toBe(true);
    expect(openNewChat).not.toHaveBeenCalled();
  });
});

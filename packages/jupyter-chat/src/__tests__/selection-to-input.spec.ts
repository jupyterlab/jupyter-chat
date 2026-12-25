/*
 * Copyright (c) Jupyter Development Team.
 * Distributed under the terms of the Modified BSD License.
 */

import { Notification } from '@jupyterlab/apputils';

import { IInputModel } from '../input-model';
import { SelectionContext, addSelectionToInput } from '../selection-to-input';

const BLOCK = 'From ` a.ipynb ` (cell ` c1 `) lines 1-1:\n```\nx=\n```\n';

const selectionOf = (content: string): SelectionContext['selection'] => ({
  start: [0, 0],
  end: [0, 2],
  content
});

const cellContext = (
  content = 'x=',
  { path = 'a.ipynb', id = 'c1' } = {}
): SelectionContext => ({
  type: 'notebook',
  path,
  cell: { id, input_type: 'code' },
  selection: selectionOf(content)
});

const fileContext = (content = 'x='): SelectionContext => ({
  type: 'file',
  path: 'a.py',
  selection: selectionOf(content)
});

/**
 * A minimal input: a value, a cursor index, focus and attachments.
 */
const makeInput = (
  value = ''
): Partial<IInputModel> & {
  value: string;
  cursorIndex: number | null;
  focus: jest.Mock;
  addAttachment: jest.Mock;
} => ({
  value,
  cursorIndex: null,
  isDisposed: false,
  focus: jest.fn(),
  addAttachment: jest.fn()
});

const add = (input: Partial<IInputModel> | null, context = cellContext()) =>
  addSelectionToInput({
    context,
    getInput: () => input as IInputModel | null
  });

describe('addSelectionToInput', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('should insert the header and the fenced block, with the caret at the end', async () => {
    const input = makeInput();
    await add(input);
    expect(input.value).toBe(BLOCK);
    expect(input.cursorIndex).toBe(BLOCK.length);
    expect(input.focus).toHaveBeenCalledTimes(1);
    expect(input.addAttachment).not.toHaveBeenCalled();
  });

  it('should write the first and the last line of the selection', async () => {
    const input = makeInput();
    const context = cellContext('b\nc');
    context.selection = { start: [1, 0], end: [2, 0], content: 'b\nc' };
    await add(input, context);
    expect(input.value).toContain(' lines 2-3:\n');
  });

  it('should append after a draft, separated by a blank line', async () => {
    const input = makeInput('Explain this  \n');
    await add(input);
    expect(input.value).toBe(`Explain this\n\n${BLOCK}`);
    // A second selection stacks the same way.
    await add(input);
    expect(input.value).toBe(`Explain this\n\n${BLOCK}\n${BLOCK}`);
  });

  it('should use a fence longer than any backtick run in the selection', async () => {
    const input = makeInput();
    await add(input, cellContext('a ``` b\n'));
    expect(input.value).toBe(
      'From ` a.ipynb ` (cell ` c1 `) lines 1-1:\n````\na ``` b\n````\n'
    );
  });

  it('should insert mentions and commands of the selection verbatim', async () => {
    // The text is sent as typed text: command providers act on it at send.
    const input = makeInput();
    await add(input, cellContext('@alice @file:x.py /clear'));
    expect(input.value).toContain('\n@alice @file:x.py /clear\n');
    expect(input.value.startsWith('From ')).toBe(true);
  });

  it('should insert in an input that cannot take attachments', async () => {
    const input = makeInput();
    delete (input as Partial<IInputModel>).addAttachment;
    await add(input);
    expect(input.value).toBe(BLOCK);
  });

  it('should wait for the input, and add nothing when there is none', async () => {
    const input = makeInput();
    await addSelectionToInput({
      context: cellContext(),
      getInput: async () => input as unknown as IInputModel
    });
    expect(input.value).toBe(BLOCK);

    // A chat that cannot be opened: nothing throws.
    await expect(add(null)).resolves.toBeUndefined();
  });

  it('should attach the notebook cell over the inserted limit', async () => {
    const info = jest.spyOn(Notification, 'info').mockReturnValue('id');
    const input = makeInput('draft');
    const content = 'x'.repeat(20_001);
    await add(input, cellContext(content));
    expect(input.value).toBe('draft');
    expect(input.addAttachment).toHaveBeenCalledTimes(1);
    expect(input.addAttachment.mock.calls[0][0]).toStrictEqual({
      type: 'notebook',
      value: 'a.ipynb',
      mimetype: 'application/x-ipynb+json',
      cells: [
        {
          id: 'c1',
          input_type: 'code',
          selection: { start: [0, 0], end: [0, 2], content }
        }
      ]
    });
    expect(info).toHaveBeenCalledTimes(1);
    expect(input.focus).toHaveBeenCalledTimes(1);
  });

  it('should attach the file over the inserted limit', async () => {
    jest.spyOn(Notification, 'info').mockReturnValue('id');
    const input = makeInput();
    const content = 'x'.repeat(20_001);
    await add(input, fileContext(content));
    expect(input.addAttachment.mock.calls[0][0]).toStrictEqual({
      type: 'file',
      value: 'a.py',
      selection: { start: [0, 0], end: [0, 2], content }
    });
  });

  it('should warn and add nothing over the inserted limit when the input takes no attachments', async () => {
    const warning = jest.spyOn(Notification, 'warning').mockReturnValue('id');
    const input = makeInput();
    delete (input as Partial<IInputModel>).addAttachment;
    await add(input, cellContext('x'.repeat(20_001)));
    expect(input.value).toBe('');
    expect(warning).toHaveBeenCalledTimes(1);
    expect(warning.mock.calls[0][0]).toBe(
      'The selection is longer than 20000 characters and could not be attached to the chat.'
    );
  });

  it('should insert a selection of exactly the inserted limit as text', async () => {
    const input = makeInput();
    await add(input, cellContext('x'.repeat(20_000)));
    expect(input.addAttachment).not.toHaveBeenCalled();
    expect(input.value).toContain('x'.repeat(20_000));
  });

  it('should write nothing to a disposed input', async () => {
    const input = { ...makeInput('draft'), isDisposed: true };
    await add(input);
    expect(input.value).toBe('draft');
    expect(input.focus).not.toHaveBeenCalled();
  });

  it.each([
    [
      'a path with a backtick and a line break',
      cellContext('x=', { path: 'a`b\n.ipynb' }),
      'From `` a`b .ipynb `` (cell ` c1 `) lines 1-1:'
    ],
    [
      'a cell id that is not an nbformat id',
      cellContext('x=', { id: 'not an id!' }),
      'From ` a.ipynb ` lines 1-1:'
    ],
    ['a file', fileContext(), 'From ` a.py ` lines 1-1:']
  ])('should write the header for %s', async (_, context, header) => {
    const input = makeInput();
    await add(input, context);
    expect(input.value).toBe(`${header}\n\`\`\`\nx=\n\`\`\`\n`);
  });

  it('should not open a chat for a selection over the attached limit', async () => {
    const warning = jest.spyOn(Notification, 'warning').mockReturnValue('id');
    const getInput = jest.fn();
    await addSelectionToInput({
      context: cellContext('x'.repeat(1_000_001)),
      getInput
    });
    expect(warning).toHaveBeenCalledTimes(1);
    expect(warning.mock.calls[0][0]).toBe(
      'The selection is longer than 1000000 characters and was not added to the chat.'
    );
    expect(getInput).not.toHaveBeenCalled();
  });
});

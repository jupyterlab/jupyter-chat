/*
 * Copyright (c) Jupyter Development Team.
 * Distributed under the terms of the Modified BSD License.
 */

import { IUser } from '../types';
import { replaceMentionToSpan, selectionFromOffsets } from '../utils';

const user = (mention_name: string): IUser => ({
  username: mention_name.toLowerCase(),
  mention_name
});

const span = (name: string) =>
  `<span class="jupyter-chat-mention"> @${name} </span>`;

describe('replaceMentionToSpan', () => {
  it('should replace each mention of the user', () => {
    expect(replaceMentionToSpan('@Dan and @Dan', user('Dan'))).toBe(
      `${span('Dan')} and ${span('Dan')}`
    );
  });

  it('should not replace the start of a longer mention', () => {
    let body = '@Dan and @Daniel';
    body = replaceMentionToSpan(body, user('Dan'));
    body = replaceMentionToSpan(body, user('Daniel'));
    expect(body).toBe(`${span('Dan')} and ${span('Daniel')}`);
  });

  it('should not replace a mention inside a longer one already replaced', () => {
    let body = '@Daniel and @Dan';
    body = replaceMentionToSpan(body, user('Daniel'));
    body = replaceMentionToSpan(body, user('Dan'));
    expect(body).toBe(`${span('Daniel')} and ${span('Dan')}`);
  });

  it('should replace a mention followed by punctuation', () => {
    expect(replaceMentionToSpan('thanks @Dan.', user('Dan'))).toBe(
      `thanks ${span('Dan')}.`
    );
  });

  it('should treat regex characters in the mention name literally', () => {
    expect(replaceMentionToSpan('@a.b and @aXb', user('a.b'))).toBe(
      `${span('a.b')} and @aXb`
    );
    expect(replaceMentionToSpan('@a+b and @aaab', user('a+b'))).toBe(
      `${span('a+b')} and @aaab`
    );
  });

  it('should replace a mention name with Unicode characters', () => {
    expect(replaceMentionToSpan('@José and @Joséfine', user('José'))).toBe(
      `${span('José')} and @Joséfine`
    );
    expect(replaceMentionToSpan('@李雷 and @李雷锋', user('李雷'))).toBe(
      `${span('李雷')} and @李雷锋`
    );
  });

  it('should not replace a mention followed by a Unicode letter', () => {
    expect(replaceMentionToSpan('@Dan and @Dané', user('Dan'))).toBe(
      `${span('Dan')} and @Dané`
    );
  });
});

// Converts an offset in `text` to a position.
const positionAt = (text: string) => (offset: number) => {
  const lines = text.slice(0, offset).split('\n');
  return { line: lines.length - 1, column: lines[lines.length - 1].length };
};

describe('selectionFromOffsets', () => {
  // The end of the range is inclusive.
  it('should convert a range across lines', () => {
    expect(selectionFromOffsets(positionAt('ab\ncd'), 1, 4, 'b\nc')).toEqual({
      start: [0, 1],
      end: [1, 0],
      content: 'b\nc'
    });
  });
});

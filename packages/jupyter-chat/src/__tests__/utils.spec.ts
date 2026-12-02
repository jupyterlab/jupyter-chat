/*
 * Copyright (c) Jupyter Development Team.
 * Distributed under the terms of the Modified BSD License.
 */

import { IUser } from '../types';
import { replaceMentionToSpan } from '../utils';

const user = (mention_name: string): IUser => ({
  username: mention_name.toLowerCase(),
  mention_name
});

const span = (name: string) =>
  `<span class="jp-chat-mention"> @${name} </span>`;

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
});

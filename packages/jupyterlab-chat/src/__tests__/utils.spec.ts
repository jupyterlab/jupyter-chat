/*
 * Copyright (c) Jupyter Development Team.
 * Distributed under the terms of the Modified BSD License.
 */

import { IChatModel } from '@jupyter/chat';

import {
  getChatPath,
  getChatTitleFromContent,
  resolveChatDirectory
} from '../utils';

describe('resolveChatDirectory', () => {
  it('keeps the requested directory when there is one', () => {
    expect(resolveChatDirectory('chats', '/home/user')).toBe('chats');
  });

  it('uses the preferred directory at the server root', () => {
    expect(resolveChatDirectory('', '/home/user')).toBe('home/user');
  });

  it('strips surrounding slashes from the preferred directory', () => {
    expect(resolveChatDirectory(undefined, '/home/user/')).toBe('home/user');
  });

  it('stays at the server root when no preferred directory is set', () => {
    expect(resolveChatDirectory('', '/')).toBe('');
    expect(resolveChatDirectory(undefined, undefined)).toBe('');
  });
});

describe('getChatPath', () => {
  it('returns the path of the model', () => {
    const model = { name: 'Display name', path: 'chats/a.chat' };
    expect(getChatPath(model as unknown as IChatModel)).toBe('chats/a.chat');
  });

  it('returns undefined if the model has no path', () => {
    const model = { name: 'chats/a.chat' };
    expect(getChatPath(model as unknown as IChatModel)).toBeUndefined();
  });
});

describe('getChatTitleFromContent', () => {
  it('reads the title from the chat file content', () => {
    const content = JSON.stringify({
      messages: [],
      metadata: { id: 'abc', title: 'My chat' }
    });
    expect(getChatTitleFromContent(content)).toBe('My chat');
  });

  it('accepts already parsed content', () => {
    expect(getChatTitleFromContent({ metadata: { title: 'My chat' } })).toBe(
      'My chat'
    );
  });

  it('returns undefined without a valid title', () => {
    expect(
      getChatTitleFromContent(JSON.stringify({ metadata: { id: 'abc' } }))
    ).toBeUndefined();
    expect(getChatTitleFromContent(JSON.stringify({}))).toBeUndefined();
    expect(getChatTitleFromContent('')).toBeUndefined();
    expect(getChatTitleFromContent('not json')).toBeUndefined();
    expect(getChatTitleFromContent(null)).toBeUndefined();
    expect(
      getChatTitleFromContent({ metadata: { title: '  ' } })
    ).toBeUndefined();
    expect(
      getChatTitleFromContent({ metadata: { title: 42 } })
    ).toBeUndefined();
  });
});

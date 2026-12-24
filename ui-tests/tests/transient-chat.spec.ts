/*
 * Copyright (c) Jupyter Development Team.
 * Distributed under the terms of the Modified BSD License.
 */

import { expect, IJupyterLabPageFixture, test } from '@jupyterlab/galata';
import { Locator } from '@playwright/test';

const DEFAULT_NAME = 'Transient chat';

/**
 * Create a transient chat, and return the side panel.
 */
const createTransientChat = async (
  page: IJupyterLabPageFixture,
  name?: string
): Promise<Locator> => {
  await page.evaluate(async name => {
    await window.jupyterapp.commands.execute(
      'jupyterlab-chat:createTransientChat',
      name ? { name } : {}
    );
  }, name);
  const panel = page.locator('.jp-chat-sidepanel');
  await expect(panel).toBeVisible();
  return panel;
};

const chatName = (panel: Locator): Locator =>
  panel.locator('.jp-chat-sidepanel-widget-toolbar > .jp-chat-name');

const sendMessage = async (panel: Locator, body: string): Promise<void> => {
  const input = panel.locator('.jp-chat-input-container');
  await input.getByRole('combobox').pressSequentially(body);
  await input.locator('.jp-chat-send-button').click();
  await expect(panel.locator('.jp-chat-rendered-message')).toHaveText([body]);
};

test.describe('#transientChat', () => {
  test('should send a message without file nor websocket', async ({ page }) => {
    const sockets: string[] = [];
    const writes: string[] = [];
    page.on('websocket', ws => sockets.push(ws.url()));
    page.on('request', request => {
      if (
        request.url().includes('/api/contents') &&
        request.method() !== 'GET'
      ) {
        writes.push(`${request.method()} ${request.url()}`);
      }
    });

    const panel = await createTransientChat(page);
    await expect(chatName(panel)).toHaveText(DEFAULT_NAME);
    await sendMessage(panel, 'Hello');

    // A change to save would have set the model as dirty.
    const dirty = await page.evaluate(() => {
      const panel = Array.from(window.jupyterapp.shell.widgets('left')).find(
        widget => widget.id === 'JupyterlabChat:sidepanel'
      ) as any;
      return panel.current.model.dirty;
    });
    expect(dirty).toBe(false);
    expect(writes).toEqual([]);
    expect(sockets.filter(url => url.includes('chat'))).toEqual([]);
  });

  test('should be moved to the main area and back', async ({ page }) => {
    const sidePanel = await createTransientChat(page, 'My discussion');
    await sendMessage(sidePanel, 'Hello');

    await sidePanel.getByTitle('Move the chat to the main area').click();
    const mainPanel = page.locator('.jp-lab-chat-main-panel');
    await expect(page.activity.getTabLocator('My discussion')).toBeVisible();
    await expect(chatName(sidePanel)).toHaveCount(0);
    await expect(mainPanel.locator('.jp-chat-rendered-message')).toHaveText([
      'Hello'
    ]);

    // The moved chat is still usable.
    await mainPanel.getByRole('combobox').pressSequentially('World');
    await mainPanel.locator('.jp-chat-send-button').click();
    await expect(mainPanel.locator('.jp-chat-rendered-message')).toHaveText([
      'Hello',
      'World'
    ]);

    await mainPanel.getByTitle('Move the chat to the side panel').click();
    await expect(mainPanel).toHaveCount(0);
    await expect(chatName(sidePanel)).toHaveText('My discussion');
    await expect(sidePanel.locator('.jp-chat-rendered-message')).toHaveText([
      'Hello',
      'World'
    ]);
  });

  test('should be created and renamed in the main area', async ({ page }) => {
    await page.evaluate(async () => {
      await window.jupyterapp.commands.execute(
        'jupyterlab-chat:createTransientChat',
        { inSidePanel: false }
      );
    });
    const mainPanel = page.locator('.jp-lab-chat-main-panel');
    await expect(page.activity.getTabLocator(DEFAULT_NAME)).toBeVisible();

    await mainPanel.getByTitle('Rename the chat').click();
    await page.locator('.jp-Dialog input').fill('Renamed');
    await page.locator('.jp-Dialog button.jp-mod-accept').click();
    await expect(page.activity.getTabLocator('Renamed')).toBeVisible();
    await expect(mainPanel.locator('.jp-chat-name')).toHaveText('Renamed');

    // It is not restored on reload.
    await page.reload({ waitForIsReady: false });
    await page.waitForCondition(() =>
      page.evaluate(async () => {
        await window.jupyterapp?.restored;
        return !!window.jupyterapp;
      })
    );
    await expect(mainPanel).toHaveCount(0);
    await expect(page.locator('.jp-Dialog')).toHaveCount(0);
  });

  test('should be renamed', async ({ page }) => {
    const panel = await createTransientChat(page, 'My discussion');
    await expect(chatName(panel)).toHaveText('My discussion');

    for (const [title, expected] of [
      ['Renamed', 'Renamed'],
      ['', DEFAULT_NAME]
    ]) {
      await panel.getByTitle('Rename the chat').click();
      await page.locator('.jp-Dialog input').fill(title);
      await page.locator('.jp-Dialog button.jp-mod-accept').click();
      await expect(chatName(panel)).toHaveText(expected);
    }
  });

  test('should keep its messages until it is closed', async ({ page }) => {
    const panel = await createTransientChat(page, 'First');
    await sendMessage(panel, 'Hello');
    await createTransientChat(page, 'Second');
    await expect(chatName(panel)).toHaveText('Second');
    await expect(panel.locator('.jp-chat-rendered-message')).toHaveCount(0);

    // Switch back to the first chat from the selector.
    const search = panel.locator('.jp-chat-search-input');
    const items = page.locator('.jp-chat-selector-popup-item');
    await search.click();
    await items.filter({ hasText: 'First' }).click();
    await expect(chatName(panel)).toHaveText('First');
    await expect(panel.locator('.jp-chat-rendered-message')).toHaveText([
      'Hello'
    ]);

    // It is no longer listed once closed.
    await panel.getByTitle('Close the chat').click();
    await expect(chatName(panel)).toHaveCount(0);
    await search.click();
    await expect(items.filter({ hasText: 'Second' })).toHaveCount(1);
    await expect(items.filter({ hasText: 'First' })).toHaveCount(0);
  });

  test('should not be restored on reload', async ({ page }) => {
    const panel = await createTransientChat(page);
    await sendMessage(panel, 'Hello');
    await page.reload({ waitForIsReady: false });
    await page.waitForCondition(() =>
      page.evaluate(async () => {
        await window.jupyterapp?.restored;
        return !!window.jupyterapp;
      })
    );
    await expect(chatName(panel)).toHaveCount(0);
    await expect(page.locator('.jp-Dialog')).toHaveCount(0);
  });
});

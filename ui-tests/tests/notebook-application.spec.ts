/*
 * Copyright (c) Jupyter Development Team.
 * Distributed under the terms of the Modified BSD License.
 */

import { expect, test as base } from '@jupyterlab/galata';

export const test = base.extend({
  waitForApplication: async ({ baseURL }, use, testInfo) => {
    const waitIsReady = async (page): Promise<void> => {
      await page.waitForSelector('#main-panel');
    };
    await use(waitIsReady);
  }
});

test.use({
  autoGoto: false,
  appPath: '',
  viewport: { width: 1024, height: 900 }
});

const NAME = 'notebook';
const FILENAME = `${NAME}.chat`;

test.describe('#NotebookApp', () => {
  test.beforeEach(async ({ page }) => {
    // Create a chat file
    await page.filebrowser.contents.uploadContent('{}', 'text', FILENAME);
  });

  test.afterEach(async ({ page }) => {
    if (await page.filebrowser.contents.fileExists(FILENAME)) {
      await page.filebrowser.contents.deleteFile(FILENAME);
    }
  });

  test('Should open side panel and list existing chats', async ({ page }) => {
    await page.goto('tree');
    await page.menu.clickMenuItem('View>Left Sidebar>Show Jupyter Chat');
    const panel = page.locator('#jp-left-stack');
    await expect(panel).toBeVisible();
    await expect(panel.locator('.jp-chat-sidepanel')).toBeVisible();

    const chatList = page.locator('.jp-chat-selector-popup');

    await expect(chatList.locator('li')).toHaveCount(1);
    await expect(chatList.locator('li').last()).toHaveText(NAME);
  });

  test('Should keep a transient chat in the side panel', async ({ page }) => {
    await page.goto('tree');
    // The main area of Notebook displays a single widget, the option is ignored.
    await page.evaluate(async () => {
      await window.jupyterapp.commands.execute(
        'jupyterlab-chat:createTransientChat',
        { inSidePanel: false }
      );
    });
    const panel = page.locator('#jp-left-stack .jp-chat-sidepanel');
    await expect(panel).toBeVisible();
    await expect(panel.locator('.jp-chat-name')).toHaveText('Transient chat');
    // toBeDisabled() does not work with a jp-button.
    await expect(
      panel.locator('[data-command="jupyterlab-chat:moveChat"]')
    ).toHaveAttribute('aria-disabled', 'true');
  });

  test('Should open main panel in a separate tab', async ({
    page,
    context
  }) => {
    await page.goto('tree');

    const pagePromise = context.waitForEvent('page');
    await page.dblclick(`.jp-FileBrowser-listing >> text=${FILENAME}`);

    const newPage = await pagePromise;
    //wait for Load
    // await newPage.waitForLoadState();

    await expect(newPage.locator('.jp-MainAreaWidget')).toHaveClass(
      /jp-lab-chat-main-panel/
    );
  });
});

/*
 * Copyright (c) Jupyter Development Team.
 * Distributed under the terms of the Modified BSD License.
 */

import { expect, galata, test } from '@jupyterlab/galata';
import { Locator } from '@playwright/test';

import {
  exposeDepsJs,
  getPlugin,
  openChat,
  openChatToSide,
  openSettings,
  openSidePanel
} from './test-utils';

const FILENAME = 'sidepanel.chat';
const SIDEPANEL_WIDTH = 560;

test.describe('#sidepanel', () => {
  test.describe('#initialization', () => {
    // Use an empty directory, so that no chat is available. Chat files created
    // by other test files in the shared root directory would otherwise be
    // listed. See https://github.com/jupyterlab/jupyter-chat/issues/471.
    test.use({
      mockSettings: {
        ...galata.DEFAULT_SETTINGS,
        'jupyterlab-chat-extension:factory': {
          defaultDirectory: 'sidepanel-empty'
        }
      }
    });

    test.afterEach(async ({ page }) => {
      if (await page.filebrowser.contents.directoryExists('sidepanel-empty')) {
        await page.filebrowser.contents.deleteDirectory('sidepanel-empty');
      }
    });

    test('should contain the chat panel icon', async ({ page }) => {
      const chatIcon = page.getByTitle('Jupyter Chat');
      expect(chatIcon).toHaveCount(1);
      expect(await chatIcon.screenshot()).toMatchSnapshot('chat_icon.png');
    });

    test('chat panel toolbar should be hidden without chat', async ({
      page
    }) => {
      const panel = await openSidePanel(page);
      const toolbar = panel.locator('> .jp-Toolbar');
      await expect(toolbar).toHaveCount(1);
      await expect(toolbar).toBeHidden();

      // The button to create a chat is in the placeholder.
      await expect(
        panel.locator('.jp-chat-placeholder .jp-chat-add')
      ).toBeVisible();
    });

    test('chat panel should not contain a chat at init', async ({ page }) => {
      const panel = await openSidePanel(page);
      const content = panel.locator('.jp-chat-sidepanel-widget');
      await expect(content).not.toBeAttached();
    });
  });

  test.describe('#creation', () => {
    const CHAT_DIR = 'sidepanel-creation';

    test.use({
      mockSettings: {
        ...galata.DEFAULT_SETTINGS,
        'jupyterlab-chat-extension:factory': {
          defaultDirectory: CHAT_DIR
        }
      }
    });

    test.afterEach(async ({ page }) => {
      if (await page.filebrowser.contents.directoryExists(CHAT_DIR)) {
        await page.filebrowser.contents.deleteDirectory(CHAT_DIR);
      }
    });

    test('should create an untitled chat', async ({ page }) => {
      // The default directory is applied asynchronously after the application is
      // restored. Wait for it, otherwise the chat may be created in the root
      // directory.
      await page.evaluate(exposeDepsJs({ getPlugin }));
      await expect
        .poll(() =>
          page.evaluate(async () => {
            const widgetConfig = await window.getPlugin(
              'jupyterlab-chat-extension:widget-config'
            );
            return widgetConfig.config.defaultDirectory;
          })
        )
        .toBe(CHAT_DIR);

      const panel = await openSidePanel(page);
      const addButton = panel.locator('.jp-chat-placeholder .jp-chat-add');
      await addButton.click();
      await page.waitForCondition(
        async () =>
          await page.filebrowser.contents.fileExists(
            `${CHAT_DIR}/untitled.chat`
          )
      );

      const chatToolbar = panel.locator(
        '.jp-chat-sidepanel-widget .jp-chat-sidepanel-widget-toolbar'
      );
      await expect(chatToolbar).toBeAttached();
      await expect(chatToolbar.locator('.jp-chat-name')).toHaveText('untitled');

      // The toolbar is displayed when a chat is opened.
      const toolbar = panel.locator('> .jp-Toolbar');
      await expect(toolbar).toBeVisible();
      await expect(
        toolbar.locator('.jp-Toolbar-item.jp-chat-add')
      ).toBeVisible();
      await expect(
        toolbar.locator('.jp-Toolbar-item.jp-chat-open')
      ).toBeVisible();
    });
  });

  test.describe('#openingClosing', () => {
    // The chat list is populated from the chats in `defaultDirectory`. The UI
    // tests share a single Jupyter server across parallel workers, so relying on
    // the (shared) root directory would let chat files created by other test
    // files leak into the counts asserted here. Scoping this suite to its own
    // directory keeps the chat list deterministic.
    // See https://github.com/jupyterlab/jupyter-chat/issues/471.
    const CHAT_DIR = 'sidepanel-chats';

    test.use({
      autoGoto: false,
      mockSettings: {
        ...galata.DEFAULT_SETTINGS,
        'jupyterlab-chat-extension:factory': {
          defaultDirectory: CHAT_DIR
        }
      }
    });

    const name = FILENAME.replace('.chat', '');
    const CHAT_PATH = `${CHAT_DIR}/${FILENAME}`;
    const NEW_DIR = 'chats_dir';
    let panel: Locator;

    test.beforeEach(async ({ page }) => {
      await page.filebrowser.contents.uploadContent('{}', 'text', CHAT_PATH);
      await page.waitForCondition(
        async () => await page.filebrowser.contents.fileExists(CHAT_PATH)
      );
      await page.goto();
    });

    test.afterEach(async ({ page }) => {
      if (await page.filebrowser.contents.directoryExists(CHAT_DIR)) {
        await page.filebrowser.contents.deleteDirectory(CHAT_DIR);
      }
      if (await page.filebrowser.contents.directoryExists(NEW_DIR)) {
        await page.filebrowser.contents.deleteDirectory(NEW_DIR);
      }
    });

    test('should list existing chat', async ({ page }) => {
      panel = await openSidePanel(page);
      const chatList = page.locator('.jp-chat-selector-popup');

      await expect(chatList.locator('li')).toHaveCount(1);
      await expect(chatList.locator('li').last()).toHaveText(name);
    });

    test('should show the toolbar items when chats exist', async ({ page }) => {
      panel = await openSidePanel(page);
      await expect(
        panel.locator('.jp-chat-placeholder-chat-item', { hasText: name })
      ).toBeVisible();

      const toolbar = panel.locator('> .jp-Toolbar');
      await expect(toolbar).toBeVisible();
      await expect(
        toolbar.locator('.jp-Toolbar-item.jp-chat-add')
      ).toBeVisible();
      await expect(
        toolbar.locator('.jp-Toolbar-item.jp-chat-open')
      ).toBeVisible();
    });

    test('should attach a spinner while loading the chat', async ({ page }) => {
      panel = await openSidePanel(page);
      const chatList = page.locator('.jp-chat-selector-popup');
      await panel
        .locator('> .jp-Toolbar .jp-Toolbar-item.jp-chat-open')
        .click();
      await chatList.waitFor();
      await chatList.getByTitle(name).click();
      await expect(panel.locator('.jp-Spinner')).toBeAttached();
      await expect(panel.locator('.jp-Spinner')).not.toBeAttached();
    });

    test('should open an existing chat and close it', async ({ page }) => {
      panel = await openSidePanel(page);
      await page.sidebar.setWidth(SIDEPANEL_WIDTH, 'left');
      const chatList = page.locator('.jp-chat-selector-popup');
      await panel
        .locator('> .jp-Toolbar .jp-Toolbar-item.jp-chat-open')
        .click();
      await chatList.waitFor();
      await chatList.getByTitle(name).click();

      const chatToolbar = panel.locator(
        '.jp-chat-sidepanel-widget .jp-chat-sidepanel-widget-toolbar'
      );
      await expect(chatToolbar).toBeVisible();
      await page.sidebar.setWidth(SIDEPANEL_WIDTH, 'left');
      await expect(chatToolbar.locator('.jp-chat-name')).toHaveText(name);

      const closeButton = chatToolbar.getByTitle('Close the chat');
      await expect(closeButton).toBeVisible();
      await closeButton.click();
      await expect(chatToolbar).not.toBeVisible();
    });

    test('should list existing chat in default directory', async ({ page }) => {
      panel = await openSidePanel(page);
      const chatList = page.locator('.jp-chat-selector-popup');

      // changing the default directory to an empty one should empty the list.
      const settings = await openSettings(page);
      const defaultDirectory = settings.locator(
        'input[label="defaultDirectory"]'
      );
      // Replace the (isolated) default directory with an empty one. Use fill()
      // to replace the existing value (the input is pre-populated with CHAT_DIR).
      await defaultDirectory.fill(NEW_DIR);
      // wait for the settings to be saved
      await expect(page.activity.getTabLocator('Settings')).toHaveAttribute(
        'class',
        /jp-mod-dirty/
      );
      await expect(page.activity.getTabLocator('Settings')).not.toHaveAttribute(
        'class',
        /jp-mod-dirty/
      );

      await expect(chatList.locator('li')).toHaveCount(0);

      // creating a chat should populate the list. Without chat, the button to
      // create one is in the placeholder.
      const addButton = panel.locator('.jp-chat-placeholder .jp-chat-add');
      await addButton.click();

      await expect(chatList.locator('li')).toHaveCount(1);
      await expect(chatList.locator('li').last()).toHaveText(/^untitled/);

      // Switching the default directory back to the initial one (which already
      // contains a chat) should update the chat list: it then shows both the
      // still-open untitled chat and the chat living in CHAT_DIR.
      await defaultDirectory.fill(CHAT_DIR);

      // wait for the settings to be saved
      await expect(page.activity.getTabLocator('Settings')).toHaveAttribute(
        'class',
        /jp-mod-dirty/
      );
      await expect(page.activity.getTabLocator('Settings')).not.toHaveAttribute(
        'class',
        /jp-mod-dirty/
      );

      await expect(chatList.locator('li')).toHaveCount(2);
      const textRegex = new RegExp(`^${name}.*`);
      await expect(chatList.locator('li').last()).toHaveText(textRegex);
    });
  });

  test.describe('#movingChat', () => {
    test.use({ mockSettings: { ...galata.DEFAULT_SETTINGS } });

    test.beforeEach(async ({ page }) => {
      // Create a chat file
      await page.filebrowser.contents.uploadContent('{}', 'text', FILENAME);
    });

    test.afterEach(async ({ page }) => {
      if (await page.filebrowser.contents.fileExists(FILENAME)) {
        await page.filebrowser.contents.deleteFile(FILENAME);
      }
    });

    test('main widget toolbar should have a button', async ({ page }) => {
      const chatPanel = await openChat(page, FILENAME);
      const button = chatPanel.getByTitle('Move the chat to the side panel');
      await expect(button).toBeVisible();
      expect(await button.screenshot()).toMatchSnapshot('moveToSide.png');
    });

    test('chat should move to the side panel', async ({ page }) => {
      const chatPanel = await openChat(page, FILENAME);
      const button = chatPanel.getByTitle('Move the chat to the side panel');
      await button.click();
      await expect(chatPanel).not.toBeAttached();

      const sidePanel = page.locator('.jp-chat-sidepanel');
      await expect(sidePanel).toBeVisible();
      const chatToolbar = sidePanel.locator(
        '.jp-chat-sidepanel-widget .jp-chat-sidepanel-widget-toolbar'
      );
      await expect(chatToolbar).toBeVisible();
      await expect(chatToolbar.locator('.jp-chat-name')).toHaveText(
        FILENAME.split('.')[0]
      );
    });

    test('chat should contain the file path', async ({ page }) => {
      // Create a nested chat file and open it.
      const dirName = 'my-dir';
      const nestedPath = [dirName, FILENAME].join('/');
      await page.filebrowser.contents.createDirectory(dirName);
      await page.filebrowser.contents.uploadContent('{}', 'text', nestedPath);

      const chatPanel = await openChat(page, nestedPath);
      const button = chatPanel.getByTitle('Move the chat to the side panel');
      await button.click();
      await expect(chatPanel).not.toBeAttached();

      // Move the chat to the side panel.
      const sidePanel = page.locator('.jp-chat-sidepanel');
      await expect(sidePanel).toBeVisible();
      const chatToolbar = sidePanel.locator(
        '.jp-chat-sidepanel-widget .jp-chat-sidepanel-widget-toolbar'
      );
      // The name is the file name, the full path being in the tooltip.
      const chatName = chatToolbar.locator('.jp-chat-name');
      await expect(chatName).toHaveText(FILENAME.split('.')[0]);
      await expect(chatName).toHaveAttribute('title', nestedPath);
    });

    test('side panel should contain a button to move the chat', async ({
      page
    }) => {
      const sidePanel = await openChatToSide(page, FILENAME);
      await page.sidebar.setWidth(SIDEPANEL_WIDTH, 'left');
      const chatToolbar = sidePanel
        .locator('.jp-chat-sidepanel-widget .jp-chat-sidepanel-widget-toolbar')
        .first();
      await page.sidebar.setWidth(SIDEPANEL_WIDTH, 'left');
      const button = chatToolbar.getByTitle('Move the chat to the main area');
      await expect(button).toBeVisible();
      expect(await button.screenshot()).toMatchSnapshot('moveToMain.png');
    });

    test('chat should move to the main area', async ({ page }) => {
      const sidePanel = await openChatToSide(page, FILENAME);
      await page.sidebar.setWidth(SIDEPANEL_WIDTH, 'left');
      const chatToolbar = sidePanel
        .locator('.jp-chat-sidepanel-widget .jp-chat-sidepanel-widget-toolbar')
        .first();
      const button = chatToolbar.getByTitle('Move the chat to the main area');
      await expect(button).toBeVisible();
      await button.click();
      await expect(chatToolbar).not.toBeAttached();

      await expect(page.activity.getTabLocator(FILENAME)).toBeVisible();
    });
  });
});

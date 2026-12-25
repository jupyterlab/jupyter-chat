/*
 * Copyright (c) Jupyter Development Team.
 * Distributed under the terms of the Modified BSD License.
 */

import { expect, galata, test } from '@jupyterlab/galata';

import { openChat, splitMainArea } from './test-utils';

const FILENAME = 'selection-popup.chat';

test.use({
  mockSettings: {
    ...galata.DEFAULT_SETTINGS,
    'jupyterlab-chat-extension:factory': {
      showSelectionPopup: true
    }
  }
});

const ADD_TO_CHAT = '[data-command="jupyterlab-chat:addToChat"]';

test.describe('#selectionPopup', () => {
  test.beforeEach(async ({ page }) => {
    // Create a chat file
    await page.filebrowser.contents.uploadContent('{}', 'text', FILENAME);
  });

  test.afterEach(async ({ page }) => {
    if (await page.filebrowser.contents.fileExists(FILENAME)) {
      await page.filebrowser.contents.deleteFile(FILENAME);
    }
  });

  test('should add the selection to the chat and send it', async ({
    page,
    tmpPath
  }) => {
    const chatPanel = await openChat(page, FILENAME);
    const notebook = (await page.notebook.createNew())!;
    await splitMainArea(page, notebook);
    const cell = (await page.notebook.getCellLocator(0))!;
    await cell.getByRole('textbox').pressSequentially('a = 1\nprint(f"a={a}")');
    // Wait for CodeMirror to highlight the second line.
    const print = cell.locator('.cm-line').nth(1).locator('.cm-builtin');
    await expect(print).toBeAttached();

    const popup = page.locator('.jp-chat-selection-popup');
    const input = chatPanel.locator('.jp-chat-input-container');
    const textarea = input.locator('[role="combobox"]');
    const sendButton = input.locator('.jp-chat-send-button');
    const messages = chatPanel.locator('.jp-chat-messages-container');

    await expect(sendButton).toBeDisabled();
    await print.first().dblclick({ position: { x: 10, y: 10 } });
    await expect(popup).toBeVisible();

    await expect(popup.locator(ADD_TO_CHAT)).toHaveText('Add to chat');
    await popup.locator(ADD_TO_CHAT).click();
    await expect(popup).toBeHidden();
    // The selection is written into the input, and the cursor is left below it.
    const fence = '```';
    const path = `${tmpPath}/${notebook}`.replace(/\./g, '\\.');
    await expect(textarea).toHaveValue(
      new RegExp(
        `^From \` ${path} \` \\(cell \` [\\w-]+ \`\\) lines 2-2:\n${fence}\nprint\n${fence}\n$`
      )
    );
    await expect(sendButton).toBeEnabled();
    await page.keyboard.type('What is this?');
    await expect(textarea).toHaveValue(/```\nWhat is this\?$/);

    await sendButton.click();
    await expect(messages.locator('.jp-chat-message')).toHaveCount(1);
    await expect(textarea).toHaveValue('');

    const rendered = messages.locator(
      '.jp-chat-message .jp-chat-rendered-message'
    );
    await expect(rendered).toContainText(`From ${tmpPath}/${notebook}`);
    await expect(rendered).toContainText('lines 2-2:');
    await expect(rendered.locator('pre code')).toHaveText('print\n');

    // The palette command adds another selection too, and hides the popup.
    await cell.locator('.cm-line').first().click();
    await page.keyboard.press('Home');
    await page.keyboard.press('Shift+End');
    await expect(popup).toBeVisible();
    await page.evaluate(() =>
      window.jupyterapp.commands.execute('jupyterlab-chat:addToChat')
    );
    await expect(textarea).toHaveValue(
      /^From .* lines 1-1:\n```\na = 1\n```\n$/
    );
    await expect(popup).toBeHidden();
  });
});

test.describe('#selectionPopupSettings', () => {
  test.use({
    mockSettings: {
      ...galata.DEFAULT_SETTINGS,
      'jupyterlab-chat-extension:factory': {
        showSelectionPopup: true
      },
      'jupyterlab-chat-extension:selection-popup': {
        toolbar: [
          {
            name: 'below',
            command: 'notebook:insert-cell-below',
            label: 'Insert below'
          }
        ]
      }
    }
  });

  test('should show and run a button added from the settings', async ({
    page
  }) => {
    await page.notebook.createNew();
    const cell = (await page.notebook.getCellLocator(0))!;
    await cell.getByRole('textbox').pressSequentially('value');
    await page.keyboard.press('Shift+Home');

    const popup = page.locator('.jp-chat-selection-popup');
    const first = popup.locator(ADD_TO_CHAT);
    const added = popup.locator('[data-command="notebook:insert-cell-below"]');
    await expect(popup).toBeVisible();
    await expect(first).toHaveText('Add to chat');
    await expect(added).toHaveText('Insert below');
    // The buttons are in a column.
    const [firstBox, addedBox] = [
      await first.boundingBox(),
      await added.boundingBox()
    ];
    expect(addedBox!.x).toBe(firstBox!.x);
    expect(addedBox!.y).toBeGreaterThanOrEqual(firstBox!.y + firstBox!.height);

    await added.click();
    await expect(page.locator('.jp-Notebook .jp-Cell')).toHaveCount(2);
    await expect(popup).toBeHidden();
  });
});

test.describe('#selectionPopupWithoutChat', () => {
  // The new chat is created in `defaultDirectory`. Its own directory keeps it
  // away from the chats the other test files create in the shared root
  // directory, see https://github.com/jupyterlab/jupyter-chat/issues/471.
  const CHAT_DIR = 'selection-popup-chats';

  test.use({
    mockSettings: {
      ...galata.DEFAULT_SETTINGS,
      'jupyterlab-chat-extension:factory': {
        showSelectionPopup: true,
        defaultDirectory: CHAT_DIR
      }
    }
  });

  // The extension creates the directory itself when it loads the setting.
  test.afterEach(async ({ page }) => {
    if (await page.filebrowser.contents.directoryExists(CHAT_DIR)) {
      await page.filebrowser.contents.deleteDirectory(CHAT_DIR);
    }
  });

  test('should open a chat in the side panel when none is open', async ({
    page
  }) => {
    const notebook = (await page.notebook.createNew())!;
    const cell = (await page.notebook.getCellLocator(0))!;
    await cell.getByRole('textbox').pressSequentially('a = 1\nprint(f"a={a}")');
    const print = cell.locator('.cm-line').nth(1).locator('.cm-builtin');
    await expect(print).toBeAttached();

    const popup = page.locator('.jp-chat-selection-popup');
    await print.first().dblclick({ position: { x: 10, y: 10 } });
    await expect(popup).toBeVisible();
    await popup.locator(ADD_TO_CHAT).click();

    // A new chat is created in the default directory and opened in the side
    // panel, with the selection in its input.
    await page.waitForCondition(
      async () =>
        await page.filebrowser.contents.fileExists(`${CHAT_DIR}/untitled.chat`)
    );
    const sidePanel = page.locator('.jp-chat-sidepanel');
    await expect(sidePanel).toBeVisible();
    await expect(sidePanel.locator('[role="combobox"]')).toHaveValue(
      new RegExp(
        `^From \` .*${notebook.replace('.', '\\.')} \` .* lines 2-2:\n`
      )
    );
  });

  test('should tell when the chat cannot be created', async ({ page }) => {
    await page.notebook.createNew();
    const cell = (await page.notebook.getCellLocator(0))!;
    await cell.getByRole('textbox').pressSequentially('value');
    await page.keyboard.press('Shift+Home');
    await page.route(/\/api\/contents/, (route, request) =>
      request.method() === 'POST'
        ? route.fulfill({ status: 403, json: { message: 'Forbidden' } })
        : route.fallback()
    );

    const popup = page.locator('.jp-chat-selection-popup');
    await popup.locator(ADD_TO_CHAT).click();
    await expect(page.locator('.Toastify__toast')).toContainText(
      'the selection was not added'
    );
  });

  test.describe('while loading', () => {
    // The connection of a chat, without and with collaboration.
    const CHAT_SOCKET = (url: URL) =>
      /chat\/ws|:chat:/.test(decodeURIComponent(url.href));

    // JupyterLab keeps the `WebSocket` it starts with: the page is opened by the
    // test, once the connections are routed.
    test.use({ autoGoto: false });

    test('should open another chat when the first was closed while loading', async ({
      page
    }) => {
      // The server never answers the first chat.
      let hold = true;
      await page.routeWebSocket(CHAT_SOCKET, ws => {
        if (!hold) {
          ws.connectToServer();
        }
      });
      await page.goto();
      await page.notebook.createNew();
      const cell = (await page.notebook.getCellLocator(0))!;
      await cell.getByRole('textbox').pressSequentially('value');

      const popup = page.locator('.jp-chat-selection-popup');
      const sidePanel = page.locator('.jp-chat-sidepanel');
      await page.keyboard.press('Shift+Home');
      await popup.locator(ADD_TO_CHAT).click();
      await expect(sidePanel.locator('.jp-Spinner')).toBeVisible();
      await sidePanel.locator('.jp-chat-search-input').click();
      await page.locator('.jp-chat-selector-popup-item-close').click();
      await expect(sidePanel.locator('.jp-Spinner')).toHaveCount(0);

      hold = false;
      await cell.getByRole('textbox').click();
      await page.keyboard.press('End');
      await page.keyboard.press('Shift+ArrowLeft');
      await popup.locator(ADD_TO_CHAT).click();
      await expect(sidePanel.locator('[role="combobox"]')).toHaveValue(
        /```\ne\n```\n$/
      );
    });
  });
});

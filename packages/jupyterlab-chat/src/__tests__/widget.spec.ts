/*
 * Copyright (c) Jupyter Development Team.
 * Distributed under the terms of the Modified BSD License.
 */

import { ChatWidget } from '@jupyter/chat';
import { Signal } from '@lumino/signaling';
import { Widget } from '@lumino/widgets';

import { LabChatModel } from '../model';
import { IWidgetConfig } from '../token';
import { TransientChatPanel } from '../widget';

function makePanel(): TransientChatPanel {
  const widgetConfig = { config: {} } as IWidgetConfig;
  (widgetConfig as any).configChanged = new Signal<IWidgetConfig, any>(
    widgetConfig
  );
  const model = new LabChatModel({
    widgetConfig,
    user: {
      username: 'test-user',
      name: 'Test User',
      display_name: 'Test',
      initials: 'TU',
      color: '#aabbcc'
    },
    transient: true
  });
  model.title = 'My chat';
  model.markDocumentSynced();
  // The content is not rendered in these tests.
  return new TransientChatPanel({ model, content: new Widget() as ChatWidget });
}

describe('TransientChatPanel', () => {
  it('should follow the name of the chat', () => {
    const panel = makePanel();
    expect(panel.area).toBe('main');
    expect(panel.title.label).toBe('My chat');
    panel.model.title = 'Renamed';
    expect(panel.title.label).toBe('Renamed');
    panel.dispose();
  });

  it('should dispose of the model when disposed', () => {
    const panel = makePanel();
    const { model } = panel;
    panel.dispose();
    expect(model.isDisposed).toBe(true);
  });

  it('should keep the model alive when released', () => {
    const panel = makePanel();
    const model = panel.releaseModel();
    expect(panel.isDisposed).toBe(true);
    expect(model.isDisposed).toBe(false);
    model.dispose();
  });
});

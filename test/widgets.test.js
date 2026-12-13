import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validateWidgetContent } from '@gladysassistant/integration-sdk';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { PANEL_STATUS_WIDGET, WIDGETS, refreshWidgets } from '../src/widgets.js';
import { createPanel } from '../src/panel.js';
import { normalizeConfig } from '../src/config.js';
import { PARTITIONS, ZONES, clone, fakeServer } from './helpers.js';

const gladys = createFakeGladys();
const config = normalizeConfig({ host: 'panel' });
const widget = WIDGETS[PANEL_STATUS_WIDGET];
const server = fakeServer({ zones: clone(ZONES), partitions: clone(PARTITIONS) });
const panel = createPanel(server.factory);
const get = () =>
  widget.get(gladys, { settings: {}, language: 'en', units: 'metric', config, panel });

test('the content is rendered exactly as sent', async () => {
  const content = await get();
  assert.deepEqual(validateWidgetContent(content), []);
  const status = content.components.find((c) => c.type === 'status');
  const open = status.items.find((i) => i.icon === 'door-open');
  assert.match(open.value, /Garage/);
});

test('an unreachable panel still renders a valid content', async () => {
  server.state.down = true;
  try {
    const content = await get();
    assert.deepEqual(validateWidgetContent(content), []);
    assert.equal(content.components[0].items[0].color, 'danger');
  } finally {
    server.state.down = false;
  }
});

test('a sounding siren shows as danger', async () => {
  server.state.partitions[0].siren = true;
  try {
    const content = await get();
    assert.equal(content.components[0].items[0].color, 'danger');
  } finally {
    server.state.partitions[0].siren = false;
  }
});

test('there is no disarm button, and every button action is handled', async (t) => {
  const calls = [];
  t.mock.method(globalThis, 'fetch', async (url) => {
    calls.push(String(url));
    return { ok: true, status: 200, json: async () => ({}) };
  });
  const buttons = (await get()).components.filter((c) => c.type === 'button');
  assert.ok(buttons.length > 0);
  for (const { action } of buttons) {
    assert.notEqual(action.key, 'disarm');
    const message = await widget.action(gladys, {
      actionKey: action.key,
      params: {},
      config,
      panel,
    });
    assert.ok(message.en && message.fr && message.de && message.es);
  }
  assert.equal(calls.length, buttons.length);
});

test('an unknown widget action fails', async () => {
  await assert.rejects(
    widget.action(gladys, { actionKey: 'x', params: {}, config, panel }),
    /Unknown/,
  );
});

test('refreshWidgets nudges every widget', () => {
  const fresh = createFakeGladys();
  refreshWidgets(fresh);
  assert.deepEqual(fresh.fake.widgetRefreshes, Object.keys(WIDGETS));
});

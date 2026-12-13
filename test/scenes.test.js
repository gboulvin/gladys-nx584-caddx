import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { SCENE_ACTIONS } from '../src/scenes.js';
import { handleSetValue } from '../src/devices/index.js';
import { createPanel } from '../src/panel.js';
import { normalizeConfig } from '../src/config.js';
import * as nx584 from '../src/nx584.js';
import { PARTITIONS, ZONES, clone, fakeServer } from './helpers.js';

const manifest = JSON.parse(
  await readFile(new URL('../gladys-assistant-integration.json', import.meta.url), 'utf8'),
);
const declared = (key) => manifest.scene_actions.find((a) => a.key === key);

// The commands build their client with createClient: serve it with a fake fetch.
function withFetch(t, calls) {
  t.mock.method(globalThis, 'fetch', async (url) => {
    calls.push(String(url));
    return { ok: true, status: 200, json: async () => ({ zones: [], partitions: [] }) };
  });
}

const setup = () => {
  const server = fakeServer({ zones: clone(ZONES), partitions: clone(PARTITIONS) });
  return { panel: createPanel(server.factory), gladys: createFakeGladys() };
};

test('arm_panel sends the arm command and returns declared outputs', async (t) => {
  const calls = [];
  withFetch(t, calls);
  const { panel, gladys } = setup();
  const config = normalizeConfig({ host: 'panel' });
  const outputs = await SCENE_ACTIONS.arm_panel(gladys, {
    fields: { mode: 'stay' },
    config,
    panel,
  });
  assert.deepEqual(outputs, { sent: true });
  assert.ok(calls.includes('http://panel:5007/command?cmd=arm&type=stay'));
  const outs = declared('arm_panel').outputs.map((o) => o.key);
  for (const key of Object.keys(outputs)) assert.ok(outs.includes(key));
  assert.equal(gladys.fake.sceneEvents.length, 0, 'an action never fires a scene event');
});

test('arm_panel defaults to away (exit)', async (t) => {
  const calls = [];
  withFetch(t, calls);
  const { panel, gladys } = setup();
  await SCENE_ACTIONS.arm_panel(gladys, {
    fields: {},
    config: normalizeConfig({ host: 'panel' }),
    panel,
  });
  assert.ok(calls.some((c) => c.endsWith('cmd=arm&type=exit')));
});

test('disarm_panel needs the master PIN', async () => {
  const { panel, gladys } = setup();
  await assert.rejects(
    SCENE_ACTIONS.disarm_panel(gladys, { config: normalizeConfig({ host: 'panel' }), panel }),
    /master PIN/,
  );
});

test('disarm_panel sends the PIN', async (t) => {
  const calls = [];
  withFetch(t, calls);
  const { panel, gladys } = setup();
  const config = normalizeConfig({ host: 'panel', master_pin: '4321' });
  assert.deepEqual(await SCENE_ACTIONS.disarm_panel(gladys, { config, panel }), { sent: true });
  assert.ok(calls.includes('http://panel:5007/command?cmd=disarm&master_pin=4321'));
});

test('refresh_panel counts the open zones', async () => {
  const { panel, gladys } = setup();
  const outputs = await SCENE_ACTIONS.refresh_panel(gladys, {
    config: normalizeConfig({ host: 'panel' }),
    panel,
  });
  assert.deepEqual(outputs, { open_zones: 1 });
});

test('the armed switch arms and disarms; other features are refused', async (t) => {
  const calls = [];
  withFetch(t, calls);
  const gladys = createFakeGladys();
  const config = normalizeConfig({ host: 'panel', master_pin: '1' });
  const feature = { external_id: gladys.externalIds('partition', '1').feature('armed') };
  await handleSetValue({ feature, value: 1, config });
  await handleSetValue({ feature, value: 0, config });
  assert.ok(calls[0].endsWith('cmd=arm&type=exit'));
  assert.ok(calls[1].endsWith('cmd=disarm&master_pin=1'));
  await assert.rejects(
    handleSetValue({
      feature: { external_id: gladys.externalIds('zone', '1').feature('open') },
      value: 1,
      config,
    }),
    /No command handler/,
  );
  assert.ok(nx584.createClient);
});

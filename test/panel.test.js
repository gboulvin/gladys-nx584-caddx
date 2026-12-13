import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { createPanel, TRIGGERS } from '../src/panel.js';
import { normalizeConfig } from '../src/config.js';
import { PARTITIONS, ZONES, clone, fakeServer } from './helpers.js';

const config = normalizeConfig({ host: 'panel' });
const setup = () => {
  const server = fakeServer({ zones: clone(ZONES), partitions: clone(PARTITIONS) });
  return { server, panel: createPanel(server.factory), gladys: createFakeGladys() };
};

test('Gladys accepts the discovery payload: one device per partition and zone', async () => {
  const { panel, gladys } = setup();
  const devices = await panel.discover(gladys, config);
  await gladys.publishDiscoveredDevices(devices);
  assert.equal(gladys.fake.discoveredDevices.length, 3);
  for (const device of devices) {
    for (const f of device.features) {
      assert.ok(f.name && Number.isFinite(f.min) && Number.isFinite(f.max));
      assert.equal(typeof f.read_only, 'boolean');
      assert.equal(typeof f.has_feedback, 'boolean');
    }
  }
});

test('external ids come from the zone number, not its name', async () => {
  const a = setup();
  const b = setup();
  b.server.state.zones[0].name = 'Renamed';
  const idsA = (await a.panel.discover(a.gladys, config)).map((d) => d.external_id);
  const idsB = (await b.panel.discover(b.gladys, config)).map((d) => d.external_id);
  assert.deepEqual(idsA, idsB);
});

test('refresh publishes the states and reports the connection', async () => {
  const { panel, gladys } = setup();
  await panel.refresh(gladys, config);
  const byId = Object.fromEntries(
    gladys.fake.states.map((s) => [s.device_feature_external_id, s.state]),
  );
  assert.equal(byId[gladys.externalIds('zone', '1').feature('open')], 0);
  assert.equal(byId[gladys.externalIds('zone', '2').feature('open')], 1);
  assert.equal(byId[gladys.externalIds('partition', '1').feature('armed')], 0);
});

test('no event on the first read, one per transition afterwards', async () => {
  const { panel, gladys, server } = setup();
  await panel.refresh(gladys, config);
  assert.equal(gladys.fake.sceneEvents.length, 0, 'the open garage at startup is no event');

  server.state.zones[0].open = true;
  server.state.partitions[0].armed = true;
  server.state.partitions[0].siren = true;
  await panel.refresh(gladys, config);
  await panel.refresh(gladys, config); // same state again: nothing new
  const keys = gladys.fake.sceneEvents.map((e) => e.key).sort();
  assert.deepEqual(
    keys,
    [TRIGGERS.ARMING_CHANGED, TRIGGERS.SIREN_TRIGGERED, TRIGGERS.ZONE_OPENED].sort(),
  );
  const opened = gladys.fake.sceneEvents.find((e) => e.key === TRIGGERS.ZONE_OPENED);
  assert.equal(opened.data.zone_name, 'Front door');
  assert.equal(opened.data.device, gladys.externalIds('zone', '1').device);
  const arming = gladys.fake.sceneEvents.find((e) => e.key === TRIGGERS.ARMING_CHANGED);
  assert.equal(arming.data.state, 'armed');
});

test('a silent refresh publishes states but fires nothing and keeps the baseline', async () => {
  const { panel, gladys, server } = setup();
  await panel.refresh(gladys, config);
  server.state.zones[0].open = true;
  await panel.refresh(gladys, config, { silent: true });
  assert.equal(gladys.fake.sceneEvents.length, 0);
  await panel.refresh(gladys, config);
  assert.equal(gladys.fake.sceneEvents.length, 1, 'the poll still fires the transition');
});

test('an unreachable panel rejects the refresh', async () => {
  const { panel, gladys, server } = setup();
  server.state.down = true;
  await assert.rejects(panel.refresh(gladys, config), /down/);
});

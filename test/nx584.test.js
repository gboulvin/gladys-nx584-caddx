import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createClient, Nx584Error } from '../src/nx584.js';

const jsonResponse = (body, status = 200) => ({ ok: status < 400, status, json: async () => body });

test('getZones maps the server payload', async () => {
  const urls = [];
  const client = createClient({ host: '192.168.1.5', port: 5007 }, async (url) => {
    urls.push(String(url));
    return jsonResponse({
      zones: [
        { number: 1, name: 'Door', state: true, bypassed: false },
        { number: 2, name: '', state: false, bypassed: true },
      ],
    });
  });
  const zones = await client.getZones();
  assert.equal(urls[0], 'http://192.168.1.5:5007/zones');
  assert.deepEqual(zones[0], { number: 1, name: 'Door', open: true, bypassed: false });
  assert.equal(zones[1].name, 'Zone 2', 'an empty name falls back to the number');
  assert.equal(zones[1].bypassed, true);
});

test('getPartitions reads the condition flags', async () => {
  const client = createClient({ host: 'panel.local', port: 5007 }, async () =>
    jsonResponse({
      partitions: [{ number: 1, armed: false, condition_flags: ['Siren on', 'Entry delay'] }],
    }),
  );
  const [p] = await client.getPartitions();
  assert.equal(p.siren, true);
  assert.equal(p.entryDelay, true);
  assert.equal(p.exitDelay, false);
  assert.equal(p.armed, false);
});

test('arm and disarm send the documented commands', async () => {
  const urls = [];
  const client = createClient({ host: 'panel', port: 5008 }, async (url) => {
    urls.push(String(url));
    return jsonResponse({});
  });
  await client.arm('stay');
  await client.disarm('1234');
  assert.equal(urls[0], 'http://panel:5008/command?cmd=arm&type=stay');
  assert.equal(urls[1], 'http://panel:5008/command?cmd=disarm&master_pin=1234');
});

test('a bad host is refused before any request', () => {
  for (const host of ['', 'evil.com/x?', 'http://a', 'a b']) {
    assert.throws(() => createClient({ host, port: 5007 }, async () => {}), Nx584Error);
  }
});

test('network errors and HTTP errors become Nx584Error', async () => {
  const down = createClient({ host: 'panel', port: 5007 }, async () => {
    throw new Error('ECONNREFUSED');
  });
  await assert.rejects(down.getZones(), /unreachable/);
  const bad = createClient({ host: 'panel', port: 5007 }, async () => jsonResponse({}, 500));
  await assert.rejects(bad.getPartitions(), /HTTP 500/);
});

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { normalizeConfig, DEFAULT_CONFIG } from '../src/config.js';

test('normalizeConfig returns the defaults with no argument', () => {
  assert.deepEqual(normalizeConfig(), DEFAULT_CONFIG);
});

test('normalizeConfig coerces and bounds the values from a form', () => {
  const config = normalizeConfig({ host: ' 10.0.0.2 ', port: '5010', poll_interval: '1' });
  assert.equal(config.host, '10.0.0.2');
  assert.equal(config.port, 5010);
  assert.equal(config.poll_interval, 2, 'never faster than 2 s');
  assert.equal(normalizeConfig({ poll_interval: 9999 }).poll_interval, 300);
});

test('an invalid port falls back to the default', () => {
  assert.equal(normalizeConfig({ port: 'abc' }).port, 5007);
  assert.equal(normalizeConfig({ port: 70000 }).port, 5007);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import { buckets, clientIp, isOver } from '../lib/limit-core.mjs';

const store = () => {
  const n = new Map();
  return async (keys) => keys.map((key) => (n.set(key, (n.get(key) ?? 0) + 1), { key, n: n.get(key) }));
};

test('5 Versuche erlaubt, der 6. gesperrt', async () => {
  const hit = store(), list = buckets('1.2.3.4', 'anna');
  for (let i = 0; i < 5; i++) assert.equal(await isOver(hit, list), false);
  assert.equal(await isOver(hit, list), true);
});

test('parallel: genau 5 von 20 kommen durch', async () => {
  const hit = store(), list = buckets('1.2.3.4', 'anna');
  const results = await Promise.all(Array.from({ length: 20 }, () => isOver(hit, list)));
  assert.equal(results.filter((r) => !r).length, 5);
});

test('fehlende oder ungültige IP: kein gemeinsamer Eimer', () => {
  assert.equal(clientIp(null), null);
  assert.equal(clientIp('quatsch'), null);
  assert.notDeepEqual(buckets(null, 'join', 'a'), buckets(null, 'join', 'b'));
  assert.notDeepEqual(buckets(null, 'anna'), buckets(null, 'ben'));
});

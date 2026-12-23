import assert from 'node:assert/strict';
import test from 'node:test';
import { sampleSize, parsePercent } from '../src/lib/sampleSize.ts';

test('Число заполненных анкет и поправка до округления', () => {
  assert.equal(sampleSize(95, 5), 385);
  assert.equal(sampleSize(90, 5), 271);
  assert.equal(sampleSize(99, 5), 664);
  assert.equal(sampleSize(95, 5, 50, 1000), 278);
  assert.equal(sampleSize(95, 5, 50, 1), 1);
  assert.equal(sampleSize(95, 5, 20), 246);
  assert.equal(sampleSize(95, 5, 80), 246);
});

test('Запятая, границы процентов и размера аудитории', () => {
  assert.equal(parsePercent('2,5'), 2.5);
  for (const raw of ['', '0', '-1', '1e1', '100', '101', '1 2', '1,2.3']) assert.equal(parsePercent(raw), null);
  for (const n of [0, -1, 1.5, NaN, 2 ** 53]) assert.equal(sampleSize(95, 5, 50, n), null);
  assert.equal(sampleSize(95, 0), null);
  assert.equal(sampleSize(95, 5, 100), null);
  assert.equal(sampleSize(95, 1e-8), null);
});

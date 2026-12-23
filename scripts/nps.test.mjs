import assert from 'node:assert/strict';
import test from 'node:test';
import { calculateNps, normalizeCount } from '../src/lib/nps.ts';

test('Пример справочника и границы NPS', () => {
  assert.deepEqual(calculateNps(['48', '20', '12']), {
    total: 80, score: 45, shares: [60, 25, 15],
  });
  assert.equal(calculateNps(['3', '0', '0']).score, 100);
  assert.equal(calculateNps(['0', '0', '1']).score, -100);
  assert.equal(calculateNps(['0', '5', '0']).score, 0);
  assert.equal(calculateNps(['2', '1', '2']).score, 0);
  assert.equal(calculateNps(['1', '2', '0']).score.toFixed(1), '33.3');
});

test('Некорректные данные и пустая выборка не дают результата', () => {
  for (const invalid of ['', '-1', '+2', '1.2', '1,5', 'abc', '1e2', '9007199254740992']) {
    assert.equal(calculateNps([invalid, '1', '0']), null);
  }
  assert.equal(calculateNps(['0', '0', '0']), null);
  assert.equal(calculateNps(['1', '2']), null);
  assert.equal(calculateNps(['9007199254740991', '1', '0']), null);
});

test('Вставка данных с разделителями разрядов', () => {
  assert.equal(normalizeCount(' 2 000 '), '2000');
  assert.equal(normalizeCount('1\u00a0000\u00a0000'), '1000000');
  assert.equal(normalizeCount('1 2'), '1 2');
});

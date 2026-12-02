import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const moduleUrl = source => `data:text/javascript;base64,${Buffer.from(source).toString('base64')}`;
const modelUrl = moduleUrl(await readFile(new URL('./model.js', import.meta.url), 'utf8'));
const source = await readFile(new URL('./placement.js', import.meta.url), 'utf8');
const { planAddition } = await import(moduleUrl(source.replace("'./model.js'", JSON.stringify(modelUrl))));
const { validate } = await import(modelUrl);
const floor = (width, depth, items = []) => ({ width, depth, items, mode: 'indoor', height: 8 });

test('tries the requested orientation first and rotates a court when needed', () => {
  const normal = planAddition(floor(40, 40), 'court');
  assert.equal(normal.automatic, true);
  assert.equal(normal.rotated, false);
  assert.equal(normal.item.w, 10.5);
  const state = floor(22.5, 12.5);
  const rotated = planAddition(state, 'court');
  assert.equal(rotated.automatic, true);
  assert.equal(rotated.rotated, true);
  assert.equal(rotated.item.w, 20.5);
  assert.equal(rotated.item.h, 10.5);
  assert.deepEqual(validate({ ...state, items: [rotated.item] }).issues, []);
});

test('a completely occupied floor still returns a centered editable object', () => {
  const state = floor(20, 20, [{ id: 'occupied', type: 'gym', x: 0, y: 0, w: 20, h: 20 }]);
  const result = planAddition(state, 'reception');
  assert.equal(result.automatic, false);
  assert.equal(result.rotated, false);
  assert.deepEqual([result.item.x, result.item.y, result.item.w, result.item.h], [7, 8, 6, 4]);
});

test('a tiny floor does not discard or shrink the requested court', () => {
  const result = planAddition(floor(5, 5), 'court');
  assert.equal(result.automatic, false);
  assert.deepEqual([result.item.x, result.item.y, result.item.w, result.item.h], [0, 0, 10.5, 20.5]);
});

test('duplicates preserve custom dimensions and leave input objects unchanged', () => {
  const source = Object.freeze({ id: 'original', type: 'gym', x: 0, y: 0, w: 9, h: 3 });
  const state = Object.freeze({ ...floor(3, 9), items: Object.freeze([]) });
  const before = JSON.stringify({ state, source });
  const result = planAddition(state, 'gym', source);
  assert.equal(result.automatic, true);
  assert.equal(result.rotated, true);
  assert.deepEqual([result.item.w, result.item.h], [3, 9]);
  assert.notEqual(result.item.id, source.id);
  assert.equal(JSON.stringify({ state, source }), before);
  const fallback = planAddition(floor(5, 5), 'gym', source);
  assert.deepEqual([fallback.item.w, fallback.item.h], [9, 3]);
  assert.equal(fallback.item.x * 2 % 1, 0);
  assert.equal(fallback.item.y * 2 % 1, 0);
});

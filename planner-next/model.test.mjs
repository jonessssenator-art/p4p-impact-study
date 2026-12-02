import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
// Import vanilla browser ES module without imposing package.json on the static site.
const source = await readFile(new URL('./model.js', import.meta.url), 'utf8');
const { validate, findPosition, createItem, defaultState } = await import(`data:text/javascript;base64,${Buffer.from(source).toString('base64')}`);
const base = items => ({ width: 40, depth: 40, height: 8, mode: 'indoor', items });
const has = (state, id) => validate(state).issues.some(issue => issue.id === id);

test('default plan is collision-free with three courts', () => {
  const state = defaultState();
  assert.deepEqual(validate(state).issues, []);
  assert.equal(validate(state).courts, 3);
  assert.equal(new Set(state.items.map(i => i.id)).size, 6);
});

test('overlap and clipped union area count shared space only once', () => {
  const state = base([{ id: 'a', type: 'wc', x: -2, y: 0, w: 6, h: 4 }, { id: 'b', type: 'wc', x: 2, y: 0, w: 4, h: 4 }]);
  const result = validate(state);
  assert.ok(has(state, 'overlap'));
  assert.ok(has(state, 'boundary'));
  assert.equal(result.occupied, 24);
  assert.equal(result.remaining, 1576);
  assert.deepEqual(result.issues.find(i => i.id === 'overlap').ids, ['a', 'b']);
});

test('touching service modules do not overlap; courts require clearance', () => {
  assert.equal(has(base([createItem('wc', 0, 0), createItem('wc', 4, 0)]), 'overlap'), false);
  assert.ok(has(base([createItem('court', 1, 1), createItem('wc', 11.5, 1)]), 'court-object-clearance'));
  assert.ok(has(base([createItem('court', 0.5, 1)]), 'court-boundary-clearance'));
  assert.deepEqual(validate(base([createItem('court', 1, 1), createItem('wc', 12.5, 1)])).issues, []);
});

test('equal floor area cannot substitute for adequate width', () => {
  assert.ok(findPosition({ ...base([]), width: 24, depth: 24 }, 10.5, 20.5));
  assert.equal(findPosition({ ...base([]), width: 8, depth: 72 }, 10.5, 20.5), null);
});

test('automatic position respects courts, rotated dimensions, and blocked floor', () => {
  const state = { ...base([]), width: 12.5, depth: 22.5 };
  assert.deepEqual(findPosition(state, 10.5, 20.5), { x: 1, y: 1 });
  assert.deepEqual(findPosition({ ...state, width: 22.5, depth: 12.5 }, 20.5, 10.5), { x: 1, y: 1 });
  state.items = [createItem('court', 1, 1)];
  assert.equal(findPosition(state, 1, 1), null);
});

test('invalid numeric dimensions and coordinates are rejected without NaN metrics', () => {
  for (const value of [NaN, Infinity, -1, 0, '20', null]) {
    const state = { ...base([]), width: value };
    assert.ok(has(state, 'dimensions'));
    assert.equal(findPosition(state, 1, 1), null);
    assert.equal(validate(state).remaining, 0);
  }
  const state = base([{ ...createItem('wc'), x: NaN }]);
  assert.ok(has(state, 'item-dimensions'));
  assert.equal(findPosition(state, 1, 1), null);
  assert.equal(validate(state).occupied, 0);
});

test('indoor height and land uncertainty are explicit', () => {
  const state = base([createItem('court', 1, 1)]);
  assert.ok(has({ ...state, height: 5.9 }, 'height-low'));
  assert.ok(has({ ...state, height: null }, 'height-unknown'));
  assert.equal(has({ ...state, height: 6 }, 'height-low'), false);
  assert.deepEqual(validate({ ...state, mode: 'land', height: null }).issues.map(i => i.id), ['land-unverified']);
});

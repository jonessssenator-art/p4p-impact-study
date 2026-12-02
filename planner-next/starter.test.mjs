import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const moduleUrl = source => `data:text/javascript;base64,${Buffer.from(source).toString('base64')}`;
const modelUrl = moduleUrl(await readFile(new URL('./model.js', import.meta.url), 'utf8'));
const source = await readFile(new URL('./starter.js', import.meta.url), 'utf8');
const { generateLayout, FORMATS } = await import(moduleUrl(source.replace("'./model.js'", JSON.stringify(modelUrl))));
const { validate } = await import(modelUrl);

test('explicit dimensions preserve area and place courts in a row above services', () => {
  const { state, unplaced } = generateLayout({ area: 1728, width: 48, courts: 3 });
  assert.equal(state.width, 48);
  assert.equal(state.depth, 36);
  assert.deepEqual(unplaced, []);
  assert.deepEqual(validate(state).issues, []);
  const courts = state.items.filter(item => item.type === 'court');
  assert.deepEqual(courts.map(item => item.y), [1, 1, 1]);
  assert.ok(state.items.filter(item => item.type !== 'court').every(item => item.y >= 22.5));
});

test('derived landscape dimensions preserve area, including dimension limits', () => {
  for (const area of [25, 125, 500, 1000, 2500, 14400]) {
    const { state } = generateLayout({ area });
    assert.ok(Math.abs(state.width * state.depth - area) < 1e-8);
    assert.ok(state.width >= state.depth);
    assert.ok(state.width >= 5 && state.width <= 120 && state.depth >= 5 && state.depth <= 120);
    assert.deepEqual(validate(state).issues, []);
  }
});

test('invalid inputs fail explicitly instead of expanding the footprint', () => {
  for (const area of [0, -1, 12.5, 24, 14401, NaN, Infinity, '1000', null]) assert.throws(() => generateLayout({ area }), RangeError);
  for (const width of [0, 4, 121, NaN, Infinity, null, '40']) assert.throws(() => generateLayout({ area: 1000, width }), RangeError);
  for (const courts of [0, 13, 1.5, '3']) assert.throws(() => generateLayout({ area: 1000, courts }), RangeError);
  for (const input of [{ format: 'other' }, { format: 'toString' }, { mode: 'other' }, { height: -1 }]) assert.throws(() => generateLayout({ area: 1000, ...input }), RangeError);
});

test('packed floors report each missing module and stay collision free', () => {
  for (const format of Object.keys(FORMATS)) {
    for (const area of [25, 300, 600, 1000, 2200]) {
      const { state, unplaced } = generateLayout({ area, courts: 12, format });
      assert.deepEqual(validate(state).issues, []);
      assert.equal(state.items.length + unplaced.length, 12 + FORMATS[format].length);
      assert.equal(new Set(state.items.map(item => item.id)).size, state.items.length);
    }
  }
});

test('rotation fallback fits short wide floors without losing required clearance', () => {
  const { state, unplaced } = generateLayout({ area: 300, width: 24, courts: 1, format: 'essential' });
  const court = state.items.find(item => item.type === 'court');
  assert.equal(court.w, 20.5);
  assert.equal(court.h, 10.5);
  assert.equal(unplaced.includes('court'), false);
  assert.deepEqual(validate(state).issues, []);
});

test('unknown height and land constraints remain visible to the model validator', () => {
  const input = { area: 1728, width: 48, courts: 3, height: null };
  assert.deepEqual(validate(generateLayout(input).state).issues.map(issue => issue.id), ['height-unknown']);
  assert.deepEqual(validate(generateLayout({ ...input, mode: 'land' }).state).issues.map(issue => issue.id), ['land-unverified']);
  assert.deepEqual(generateLayout(input), generateLayout(input));
});

test('fractional measured geometry is retained for either concept', () => {
  for (const format of ['essential','club']) {
    const {state} = generateLayout({area:40.2*32.3,width:40.2,height:7.2,format});
    assert.equal(state.width,40.2);
    assert.ok(Math.abs(state.depth-32.3)<1e-9);
    assert.equal(state.height,7.2);
  }
});

import test from 'node:test';
import assert from 'node:assert/strict';
import { validateChart, createChartIndex } from '../src/engine/chart.js';
import { judgeEvent, classifyTiming } from '../src/engine/timing.js';
import { createScoreState, registerHit, registerMiss, activateStarPower, drainStarPower, getAccuracy } from '../src/engine/scoring.js';

test('chart validation accepts a valid five-lane chart', () => {
  const chart = { title: 'Teste', bpm: 120, events: [{ time: 1, lanes: [0, 2] }] };
  assert.equal(validateChart(chart).valid, true);
});

test('chart validation rejects invalid lanes and unordered events', () => {
  const chart = { title: 'Teste', bpm: 120, events: [{ time: 2, lanes: [5] }, { time: 1, lanes: [0] }] };
  const result = validateChart(chart);
  assert.equal(result.valid, false);
  assert.ok(result.errors.some(error => error.includes('pista')));
  assert.ok(result.errors.some(error => error.includes('ordem temporal')));
});

test('chart index applies offset and sorts chord lanes', () => {
  const indexed = createChartIndex({ title: 'Teste', bpm: 120, offset: 0.1, events: [{ time: 1, lanes: [3, 1] }] });
  assert.equal(indexed.events[0].time, 1.1);
  assert.deepEqual(indexed.events[0].lanes, [1, 3]);
  assert.equal(indexed.events[0].state, 'pending');
});

test('timing windows classify perfect, good and miss', () => {
  assert.equal(classifyTiming(0.02), 'perfect');
  assert.equal(classifyTiming(0.07), 'good');
  assert.equal(classifyTiming(0.3), 'miss');
});

test('chord judgement requires every lane inside the simultaneity window', () => {
  const event = { time: 4, lanes: [0, 3] };
  const good = judgeEvent(event, { presses: [{ lane: 0, time: 4.01 }, { lane: 3, time: 4.04 }] });
  assert.equal(good.status, 'hit');
  const spread = judgeEvent(event, { presses: [{ lane: 0, time: 4.0 }, { lane: 3, time: 4.12 }] });
  assert.equal(spread.status, 'spread');
  const incomplete = judgeEvent(event, { presses: [{ lane: 0, time: 4.0 }] });
  assert.equal(incomplete.status, 'incomplete');
});

test('scoring updates combo, multiplier, misses and accuracy', () => {
  let state = createScoreState();
  for (let i = 0; i < 10; i++) state = registerHit(state, { state: 'pending', lanes: [i % 5] });
  assert.equal(state.combo, 10);
  assert.equal(state.multiplier, 2);
  state = registerMiss(state, { state: 'pending', lanes: [0, 1] });
  assert.equal(state.combo, 0);
  assert.equal(state.multiplier, 1);
  assert.equal(state.misses, 2);
  assert.equal(getAccuracy(state), 10 / 12 * 100);
});

test('star power consumes charge and stays active for five seconds', () => {
  let state = createScoreState();
  for (let i = 0; i < 4; i++) state = registerHit(state, { state: 'pending', lanes: [0], starPower: true });
  assert.equal(state.starPower, 50);
  state = activateStarPower(state);
  assert.equal(state.starPowerActive, true);
  assert.equal(state.starPowerActiveSeconds, 5);
  state = drainStarPower(state, 5.1);
  assert.equal(state.starPowerActive, false);
});

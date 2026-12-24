import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import { appsScript, replay } from './apps-script-mock.js';

const START = '2026-12-14T08:00:00Z';
const realReadings = JSON.parse(fs.readFileSync(new URL('fixtures/readings-dec-14-to-16.json', import.meta.url)));
const targetsFile = JSON.parse(fs.readFileSync(new URL('../targets.json', import.meta.url)));

const steady = (hours, soil, temp = 12) => Array(hours * 4).fill([soil, temp]);
const timeline = parts => parts.flat().map(([soil, temp], i) => [new Date(Date.parse(START) + i * 900000).toISOString(), soil, 0, temp]);
const run = (parts, options) => replay(appsScript({ start: START, ...options }), timeline(parts));
const firstLines = app => app.emails.map(e => e.body.split('\n')[0]);

const WET = 'The soil is too wet. Do not water. You will get an email when it needs water.';
const DRY = 'The soil is too dry. Water now.';
const SHADE = 'Shade the planter.';

test('the built-in self test passes', () => appsScript({ start: START }).selfTest());

test('Code.gs TARGETS match targets.json', () => {
  const code = appsScript({ start: START }).targets();
  for (const [stage, band] of Object.entries(code.soil_pct)) {
    assert.deepEqual(band, { min: targetsFile.soil_pct[stage].min, max: targetsFile.soil_pct[stage].max });
    assert.deepEqual(code.stage_days[stage], targetsFile.stage_days[stage]);
  }
  for (const key of ['optimal_min', 'optimal_max', 'germination_max']) assert.equal(code.temp_c[key], targetsFile.temp_c[key]);
  for (const key of ['min', 'max']) assert.equal(code.dli_mol_per_m2_day[key], targetsFile.dli_mol_per_m2_day[key]);
  assert.equal(code.lux_to_ppfd, targetsFile.lux_to_ppfd_sunlight_factor.value);
});

test('readings hovering at the limit after a watering send one too-wet email', () => {
  assert.deepEqual(firstLines(replay(appsScript({ start: START }), realReadings)), [DRY, WET]);
});

test('waterlogged soil sends one email per soaking', () => {
  assert.deepEqual(firstLines(run([steady(72, 98)])), [WET]);
  assert.deepEqual(firstLines(run([steady(12, 98), steady(12, 74), steady(12, 98)])), [WET, WET]);
});

test('the limits themselves are in range', () => {
  assert.deepEqual(firstLines(run([steady(6, 90)])), []);
  assert.deepEqual(firstLines(run([steady(6, 90.1)])), [WET]);
  assert.deepEqual(firstLines(run([steady(6, 70)])), []);
  assert.deepEqual(firstLines(run([steady(6, 69.9)])), [DRY]);
});

test('dry soil after a too-wet email still asks for water', () => {
  assert.deepEqual(firstLines(run([steady(12, 98), steady(6, 66)])), [WET, DRY]);
});

test('hot soil still emails while the soil is already known to be too wet', () => {
  assert.deepEqual(firstLines(run([steady(12, 98), steady(6, 98, 38)])), [WET, SHADE]);
});

test('rain, failed model calls and the pause switch stay silent', () => {
  const rainHold = prompt => prompt.includes('"rain_mm"') ? { verdict: 'hold', action: 'Rain.', cites: { rain_mm: 9 } } : { verdict: 'act', action: 'x', cites: { soil_pct: 66 } };
  assert.deepEqual(firstLines(run([steady(6, 66)], { model: rainHold, rainMm: 9 })), []);
  assert.deepEqual(firstLines(run([steady(6, 66)], { model: () => null })), []);
  const paused = run([steady(6, 66)], { properties: { AI_PAUSED: 'true' } });
  assert.equal(paused.prompts.length + paused.emails.length, 0);
});

test('rain never blocks or repeats a too-wet email', () => {
  for (const reply of [{ verdict: 'hold', action: 'Rain.', cites: { rain_mm: 9 } }, { verdict: 'fine' }]) {
    const rainy = prompt => prompt.includes('agree|object') ? { vote: 'object', reason: 'Rain.' }
      : prompt.includes('"rain_mm"') ? reply
      : prompt.includes('"soil_pct"') ? { verdict: 'act', action: 'x', cites: { soil_pct: 98 } } : { verdict: 'fine' };
    assert.deepEqual(firstLines(run([steady(72, 98)], { model: rainy, rainMm: 9 })), [WET]);
  }
});

test('broken sensors and missing readings email the grower', () => {
  assert.match(firstLines(run([steady(6, 80, -127)]))[0], /temperature -127C/);
  const app = run([steady(1, 80)]);
  app.clock.now += 2 * 3600000;
  app.check();
  assert.match(firstLines(app)[0], /^No sensor reading for 120 min/);
});

test('the daily report carries the numbers and the watering rule', () => {
  const app = replay(appsScript({ start: START }), realReadings);
  app.report();
  assert.match(app.emails.at(-1).body, /Soil moisture: now \d+%, low 85%, high 93%/);
  const today = new Date(app.clock.now).toISOString().slice(0, 10);
  for (const text of [app.prompts.at(-1), app.emails.at(-1).body]) {
    assert.ok(text.includes(`Forecast (today is ${today}):\n  ${today}: 0 mm rain`), "Don't list forecast dates alone. Do say which date is today, or the report calls today's rain \"tomorrow\".");
  }
  assert.match(app.prompts.at(-1), /Water only when soil moisture is below the bottom of its target/);
});

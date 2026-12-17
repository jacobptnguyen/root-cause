import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import { chromium } from 'playwright';
import { appsScript, replay } from './apps-script-mock.js';

const output = new URL('output/', import.meta.url).pathname;
fs.mkdirSync(output, { recursive: true });
const pageHtml = fs.readFileSync(new URL('../apps_script/dashboard.html', import.meta.url), 'utf8');
const readings = JSON.parse(fs.readFileSync(new URL('fixtures/readings-dec-14-to-16.json', import.meta.url)));

function serveSheet(responses) {
  const runner = { ok() {}, fail() {} };
  const api = {
    withSuccessHandler(fn) { runner.ok = fn; return api; },
    withFailureHandler(fn) { runner.fail = fn; return api; }
  };
  for (const name of ['getDashboardData', 'getReadings']) {
    api[name] = () => { const { ok, fail } = runner; setTimeout(() => responses[name] ? ok(responses[name]) : fail(new Error('down'))); };
  }
  window.google = { script: { run: api } };
}

async function open(t, responses, width) {
  const browser = await chromium.launch();
  t.after(() => browser.close());
  const page = await browser.newPage({ viewport: { width, height: 900 } });
  page.errors = [];
  page.on('pageerror', e => page.errors.push(e.message));
  await page.clock.setFixedTime(new Date(readings.at(-1)[0]));
  await page.addInitScript(serveSheet, responses);
  await page.route('http://dashboard.test/', route => route.fulfill({ contentType: 'text/html', body: pageHtml }));
  await page.goto('http://dashboard.test/');
  await page.locator('#app.ready').waitFor();
  return page;
}

for (const [name, width] of [['desktop', 1280], ['phone', 390]]) {
  test(`${name}: shows the plant and opens every log`, async t => {
    const app = replay(appsScript({ start: readings[0][0] }), readings);
    const data = app.dashboardData();
    const page = await open(t, { getDashboardData: data, getReadings: app.readings() }, width);
    const soilCard = await page.locator('#soil-card').innerText();
    assert.match(soilCard, data.latest.soil_pct > data.soil_band.max ? /High/ : /On target/);
    assert.ok(soilCard.includes(`Target ${data.soil_band.min}-${data.soil_band.max}% for this stage`));
    await page.screenshot({ path: `${output}${name}.png`, fullPage: true });
    for (const log of ['soil', 'temp', 'light', 'agent']) {
      await page.locator(`[data-log="${log}"]`).click();
      await page.locator('#sensor-log-body .log-row, #sensor-log-body .log-entry').first().waitFor();
      if (log === 'soil') await page.screenshot({ path: `${output}${name}-soil-log.png` });
      await page.getByRole('button', { name: 'Close' }).click();
    }
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
    assert.deepEqual(page.errors, []);
  });
}

test('shows an error when the sheet cannot be read', async t => {
  const page = await open(t, {}, 390);
  assert.match(await page.locator('#stale').innerText(), /Couldn't load the plant data/);
  await page.screenshot({ path: `${output}load-error.png` });
});

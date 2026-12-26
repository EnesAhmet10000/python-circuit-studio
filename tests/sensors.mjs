import { createRequire } from 'node:module';

import assert from 'node:assert/strict';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const browser = await chromium.launch({
  headless: true,
  ...(process.env.CF_CHROME ? { executablePath: process.env.CF_CHROME } : {}),
});
const url = process.env.CF_URL || 'http://127.0.0.1:48173/';
const errors = [];
try {
  const p = await browser.newPage({ viewport: { width: 1400, height: 854 } });
  p.on('pageerror', (e) => errors.push(e.message));
  p.on('dialog', (d) => d.accept());
  p.setDefaultTimeout(6500);
  await p.goto(url + '?demo=nightDemo');
  const click = (a) => p.click('#' + a);
  const file = async (name) => p.locator('#importer').setInputFiles(name);
  const light = async (on, page = p) => {
    await page.waitForFunction((on) => {
      const node = document.querySelector('[data-id="L1"] .light');
      return node && Number(node.getAttribute('opacity')) > 0.5 === on;
    }, on);
  };
  await click('lang');
  await click('l-tr');
  await click('parts');
  await click('run');
  await light(false);
  await click('sensors');
  await click('night');
  await light(true);
  await p.waitForTimeout(550);
  await p.screenshot({ path: 'design-lab/night-050.png' });
  await click('day');
  await light(false);
  await p.waitForTimeout(500);
  await p.screenshot({ path: 'design-lab/day-050.png' });
  await p.click('[data-preset="0"]');
  await light(true);
  const range = p.locator('[data-prop=lux]');
  await range.fill('230');
  await light(true);
  await range.fill('240');
  await light(false);
  await click('run');
  await file('examples/night-lamp/night-lamp.json');
  const saved = () => p.evaluate(() => JSON.parse(localStorage.cfDemo_nightDemo).project);
  await p.waitForFunction(() => document.querySelector('#project').textContent.includes('night-lamp'));
  const initial = await saved();
  await click('arrange');
  const rerouted = await saved();
  assert.ok(rerouted.wires.every((w) => w.auto));
  await click('undo');
  assert.deepEqual((await saved()).wires, initial.wires);
  await click('redo');
  assert.deepEqual((await saved()).wires, rerouted.wires);
  await file('examples/nightDemo.py');
  await click('apply');
  await p.waitForFunction(
    () =>
      !JSON.parse(localStorage.cfDemo_nightDemo).dirty &&
      document.getElementById('log').textContent.trim() === '',
    null,
    {
      timeout: 20000,
    },
  );
  assert.ok((await saved()).wires.every((w) => w.auto));
  await click('run');
  await click('night');
  await light(true);
  await click('day');
  await light(false);
  await click('run');
  await click('code');
  await p.reload();
  await p.waitForSelector('#run');
  await click('project');
  await click('ex-nightDemo');
  await click('parts');
  await click('lang');
  await click('l-ar');
  await click('run');
  await click('night');
  await click('sensors');
  await light(true);
  await p.waitForTimeout(3700);
  await p.screenshot({ path: 'design-lab/night-ar-050.png' });
  await click('run');
  const types = await p.evaluate(() => [
    ...CFCatalog.groups.sensors,
    'solar',
    'touch',
    'tilt',
    'reed',
    'limit',
  ]);
  // Exercise every sensor without exceeding the 200-part project limit.
  // Put all light inputs in the last project so day/night tests span the whole group.
  const lights = await p.evaluate((types) => types.filter((t) => 'lux' in CFGeometry.models[t][3]), types);
  const regular = types.filter((t) => !lights.includes(t));
  const batches = [];
  for (let start = 0; start < regular.length; start += 70) batches.push(regular.slice(start, start + 70));
  batches.push(lights);
  assert.deepEqual(batches.flat().sort(), [...types].sort());
  for (const [batchIndex, batch] of batches.entries()) {
    const parts = batch.map((type, i) => ({
      id: 'S' + i,
      type,
      x: 130 * (i % 6),
      y: 140 * Math.floor(i / 6),
    }));
    await p.locator('#importer').setInputFiles({
      name: 'sensors.json',
      mimeType: 'application/json',
      buffer: Buffer.from(JSON.stringify({ parts, wires: [] })),
    });
    await p.waitForSelector('[data-id=S0]');
    await p.waitForFunction(
      (type) =>
        document.querySelector('[data-id=S0]') &&
        JSON.parse(localStorage.cfDemo_nightDemo).project.parts[0].type === type,
      batch[0],
    );
    await click('sensors');
    await click('run');
    await click('sensors');
    for (let i = 0; i < batch.length; i++) {
      await p.selectOption('#sensorPick', 'S' + i);
      const k = await p.locator('[data-field]').first().getAttribute('data-field');
      const values = await p.locator('[data-preset]').count();
      assert.ok(values >= 2, batch[i]);
      for (const idx of [values - 1, 0]) {
        const state = await p.evaluate((idx) => {
          const b = document.querySelectorAll('[data-preset]')[idx];
          b.click();
          return [
            document.querySelectorAll('[data-preset]')[idx]?.getAttribute('aria-pressed'),
            !!document.getElementById('run')?.classList.contains('stop'),
          ];
        }, idx);
        assert.deepEqual(state, ['true', true], batch[i] + '.' + k);
      }
    }
    if (batchIndex < batches.length - 1) await click('run');
  }
  const proximity = (await saved()).parts
    .filter((q) => q.props.lux !== undefined && q.props.proxValue !== undefined)
    .map((q) => q.props.proxValue);
  assert.equal(proximity.length, 2);
  await click('day');
  for (const q of (await saved()).parts.filter((q) => q.props.lux !== undefined))
    assert.ok(q.props.lux >= 1000);
  await click('night');
  for (const q of (await saved()).parts.filter((q) => q.props.lux !== undefined)) assert.ok(q.props.lux <= 1);
  assert.deepEqual(
    (await saved()).parts
      .filter((q) => q.props.lux !== undefined && q.props.proxValue !== undefined)
      .map((q) => q.props.proxValue),
    proximity,
  );
  console.log(types.length, 'interactive sensors OK');
  for (const demo of ['motionDemo', 'cooling', 'airDemo']) {
    await p.goto(url + '?demo=' + demo);
    await click('parts');
    await click('run');
    await click('sensors');
    for (const idx of [0, demo === 'motionDemo' ? 1 : 2]) {
      await p.click('[data-preset="' + idx + '"]');
      if (demo === 'motionDemo') await light(Boolean(idx));
      if (demo === 'airDemo')
        await p.waitForSelector(
          '#objects [data-id=L1] circle[r="26"][fill="' + (idx ? '#ff3a46' : '#22ea93') + '"]',
        );
      if (demo === 'cooling') {
        await p.locator('#objects [data-id=F1]').click();
        await p.waitForFunction((hot) => {
          const text = document.getElementById('reading')?.textContent || '';
          const speed = text.match(/([0-9.]+) RPM/);
          return !!speed && Number(speed[1]) > 0 === hot;
        }, Boolean(idx));
        await click('sensors');
      }
    }
    await p.screenshot({ path: 'design-lab/' + demo + '-050.png' });
    console.log(demo, 'live transitions passed');
  }
  const m = await browser.newPage({ viewport: { width: 375, height: 780 }, hasTouch: true, isMobile: true });
  m.on('pageerror', (e) => errors.push(e.message));
  await m.goto(url + '?demo=nightDemo');
  await m.tap('#run');
  await m.tap('#night');
  await light(true, m);
  await m.tap('#sensors');
  await m.waitForTimeout(450);
  await m.screenshot({ path: 'design-lab/night-mobile-050.png' });
  assert.ok(
    await m.evaluate(
      () =>
        document.querySelector('#objects').getBoundingClientRect().bottom <
        document.querySelector('#inspector').getBoundingClientRect().top,
    ),
  );
  await m.tap('#day');
  await light(false, m);
  for (const width of [320, 375, 740, 760, 1024, 1280]) {
    await m.setViewportSize({ width, height: 780 });
    assert.ok(
      await m.evaluate(() =>
        ['select', 'arrange', 'night', 'day', 'run'].every((id) => {
          const rect = document.getElementById(id).getBoundingClientRect();
          return rect.left >= 0 && rect.right <= innerWidth;
        }),
      ),
      String(width),
    );
  }
  assert.deepEqual(errors, []);
  console.log('Night lamp and sensor UI passed, including Python, JSON, touch and undo.');
} finally {
  await browser.close();
}

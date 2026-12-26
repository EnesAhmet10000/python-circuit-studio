import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
(async () => {
  const b = await chromium.launch({
    ...(process.env.CF_CHROME ? { executablePath: process.env.CF_CHROME } : {}),
    headless: true,
    args: ['--mute-audio'],
  });
  try {
    const p = await b.newPage({ viewport: { width: 1290, height: 764 } });
    p.setDefaultTimeout(6000);
    const errors = [];
    p.on('pageerror', (e) => errors.push(e.message));
    p.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text().slice(0, 160));
    });
    const visit = async (name) => {
      await p.goto((process.env.CF_URL || 'http://127.0.0.1:48173/') + '?demo=' + name);
      await p.waitForSelector('#run');
    };
    await visit('airDemo');
    const cardCount = async () => assert.equal(await p.locator('#catalog .card').count(), 825);
    for (const lang of ['en', 'tr', 'ar']) {
      await p.click('#lang');
      await p.click('#l-' + lang);
      await cardCount();
      await p.fill('#search', 'co2');
      assert.equal(await p.locator('[data-kind=co2]').count(), 1);
      await p.fill('#search', '');
    }
    await p.click('#run');
    const live = async () =>
      assert.ok(await p.locator('#run.stop').count(), await p.locator('#notice').innerText());
    await live();
    await p.locator('#objects [data-id=S1]').click();
    const field = p.locator('[data-field=carbon] input');
    for (const [carbon, color] of [
      [1200, '#ffb714'],
      [3200, '#ff3a46'],
      [420, '#22ea93'],
    ]) {
      await field.fill(String(carbon));
      await field.press('Tab');
      await p.waitForSelector('#objects [data-id=L1] circle[r="26"][fill="' + color + '"]');
      await live();
    }
    await p.click('#deselect');
    await p.screenshot({ path: 'design-lab/airDemo.png' });
    await p.click('#run');
    await p.click('#code');
    assert.ok((await p.locator('#editor').innerText()).includes('traffic_led'));
    await p.click('#apply');
    await p.waitForFunction(
      () =>
        document.getElementById('log').textContent.trim() === '' && !document.getElementById('notice').hidden,
      null,
      { timeout: 15000 },
    );
    await p.click('#arduino');
    assert.ok((await p.locator('#editor').innerText()).includes('analogRead'));
    console.log('Translation, search, live CO2 3 colors, Python and Arduino OK');
    await visit('driveDemo');
    await p.click('#run');
    await live();
    await p.screenshot({ path: 'design-lab/driveDemo.png' });
    await p.locator('#objects [data-id=M1]').click();
    for (const regex of [/\d{4} RPM/, /· 0 RPM/, /-\d{4} RPM/]) {
      await p.waitForFunction(
        (pattern) => new RegExp(pattern).test(document.getElementById('reading').textContent),
        regex.source,
      );
      console.log(await p.locator('#reading').innerText());
    }
    await visit('wavesDemo');
    await p.click('#run');
    await live();
    await p.waitForTimeout(3100);
    await p.screenshot({ path: 'design-lab/wavesDemo.png' });
    await p.click('#run');
    for (const name of [
      'nightDemo',
      'mountDemo',
      'wiringDemo',
      'soundDemo',
      'softLed',
      'counterDemo',
      'switchDemo',
      'chargeDemo',
      'scopeDemo',
      'cooling',
      'motionDemo',
      'traffic',
      'divider',
      'lightDemo',
    ]) {
      await visit(name);
      await p.click('#run');
      await p.waitForTimeout(110);
      await live();
      await p.click('#run');
    }
    console.log('17 demos OK');

    assert.deepEqual(errors, []);
  } finally {
    await b.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});

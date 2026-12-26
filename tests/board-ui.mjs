import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
const { chromium } = createRequire(import.meta.url)('playwright');
const browser = await chromium.launch({ headless: true, executablePath: process.env.CF_CHROME || undefined });
const url = process.env.CF_URL || 'http://127.0.0.1:48173/';
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 880 } });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('dialog', (d) => d.accept());
  page.setDefaultTimeout(7000);
  await page.goto(url + '?demo=read_bme280');
  assert.equal(await page.title(), 'Python Circuit');
  await page.click('#cat-boards');
  assert.equal(await page.locator('#catalog .card').count(), 534);
  await page.click('#run');
  await page.click('#monitor');
  await page.waitForFunction(() =>
    document.querySelector('#console').textContent.includes('pressure = 1013'),
  );
  await page.click('#sensors');
  await page.click('[data-preset="2"]');
  await page.waitForFunction(() => document.querySelector('#console').textContent.includes('celsius = 40'));
  await page.waitForTimeout(200);
  assert.ok(
    await page.evaluate(
      () =>
        document.querySelector('#bases').getBoundingClientRect().left >
        document.querySelector('#inspector').getBoundingClientRect().right,
    ),
  );
  await page.screenshot({ path: 'design-lab/esp32-060.png' });
  await page.click('#run');
  await page.click('#code');
  await page.click('#python');
  await page.click('#apply');
  await page.waitForFunction(
    () => document.querySelector('#log')?.textContent === '' && !document.querySelector('#notice').hidden,
    null,
    { timeout: 22000 },
  );
  await page.click('#arduino');
  assert.match(await page.locator('#editor').innerText(), /sensorRead/);
  await page.click('#library');
  await page.selectOption('#labGroup', 'boards');
  assert.equal(await page.locator('#labGrid article').count(), 534);
  await page.selectOption('#labGroup', 'sensors');
  assert.equal(await page.locator('#labGrid article').count(), 169);
  await page.click('#open-read_dht22');
  await page.click('#run');
  await page.waitForSelector('#run.stop');
  assert.equal(await page.locator('[data-id=S1]').count(), 1);
  await page.goto(url + '?demo=blink_mega');
  await page.click('#run');
  await page.waitForFunction(
    () => Number(document.querySelector('[data-id=L1] .light')?.getAttribute('opacity')) > 0.1,
  );
  await page.waitForSelector('[data-id=L1] .light[opacity="0"]');
  await page.click('#run');
  for (const width of [320, 360, 390, 414, 720, 768, 920, 980, 1060, 1142, 1200, 1440]) {
    await page.setViewportSize({ width, height: 840 });
    assert.ok(
      await page.evaluate(() =>
        ['library', 'run', 'code', 'parts', 'lang'].every((id) => {
          const r = document.getElementById(id).getBoundingClientRect();
          return r.width > 0 && r.right <= innerWidth + 1 && r.left >= 0;
        }),
      ),
      'Header width ' + width,
    );
  }
  assert.deepEqual(errors, []);
  console.log('Boards, live BME280, Python rebuild, Nano DHT22, Mega blink, header widths OK');
} finally {
  await browser.close();
}

import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
const { chromium } = createRequire(import.meta.url)('playwright');
const browser = await chromium.launch({ headless: true, executablePath: process.env.CF_CHROME || undefined });
const url = process.env.CF_URL || 'http://127.0.0.1:48173/';
try {
  for (const [lang, width, device, board, input, channel, initial, after] of [
    ['en', 1440, 'ina219', 'uno', 'RV1', 1, 11, 16.5],
    ['ar', 390, 'ads1115', 'esp8266_thing', 'P1', 6, 26400, 13200],
    ['tr', 320, 'ina3221', 'nano_xl_link', 'RV1', 1, 10.8, 16.4],
  ]) {
    const page = await browser.newPage({ viewport: { width, height: 920 } });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.setDefaultTimeout(12000);
    await page.goto(url + '?demo=read_' + device + '&board=' + board);
    if (lang !== 'en') {
      await page.click('#lang');
      await page.click('#l-' + lang);
    }
    await page.click('#run');
    await page.click('#sensors');
    await page.selectOption('#traceSelect', String(channel));
    const waitForValue = async (v) =>
      page.waitForFunction(
        (expected) => Number(document.querySelector('#traceValue')?.textContent) === expected,
        v,
      );
    await waitForValue(initial);
    const adjust = (v) => page.locator('[data-drive="' + input + '"]').fill(String(v));
    await page.waitForTimeout(540);
    await adjust(25);
    await waitForValue(after);
    if (lang === 'en') {
      await page.click('#monitor');
      await page.waitForFunction(() =>
        document.querySelector('#console').textContent.includes('currentMa = 16.5'),
      );
      for (const v of [15, 10, 20, 40, 60, 80, 60, 40, 30, 25]) {
        await adjust(v);
        await page.waitForTimeout(230);
      }
    }
    await waitForValue(after);
    await page.waitForFunction(() => document.querySelector('#traceLine')?.getAttribute('d')?.includes('L'));
    assert.equal(await page.locator('#traceSelect').inputValue(), String(channel));
    assert.ok(
      await page.evaluate(() => {
        const panel = document.querySelector('#inspector'),
          box = panel.getBoundingClientRect();
        return box.left >= 0 && box.right <= innerWidth + 1 && panel.scrollWidth <= panel.clientWidth + 1;
      }),
    );
    assert.ok(
      (await page.locator('#reading').textContent()).includes(
        { en: 'Sensor supply', ar: 'تيار تغذية الحساس', tr: 'Sensör beslemesi' }[lang],
      ),
    );
    assert.notEqual(
      (await page.locator('#traceMin').textContent()).slice(2),
      (await page.locator('#traceMax').textContent()).slice(2),
    );
    await page.screenshot({ path: 'design-lab/meter-' + lang + '-0160.png', animations: 'disabled' });
    await page.click('#run');
    assert.equal(await page.locator('#traceSelect').count(), 0);
    assert.deepEqual(errors, []);
    console.log(lang, device, 'live plot and load change passed');
    await page.close();
  }
} finally {
  await browser.close();
}

import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
const { chromium } = createRequire(import.meta.url)('playwright');
const browser = await chromium.launch({ headless: true, executablePath: process.env.CF_CHROME || undefined });
try {
  for (const [lang, width, board, pin] of [
    ['en', 1440, 'nano_xl_link', 'D26'],
    ['ar', 390, 'esp8266_thing', 'GPIO2'],
    ['tr', 320, 'ventuno_q', 'D20'],
  ]) {
    const page = await browser.newPage({ viewport: { width, height: 880 } });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.setDefaultTimeout(8000);
    await page.goto((process.env.CF_URL || 'http://127.0.0.1:48173/') + '?demo=read_bme280&board=' + board);
    if (lang !== 'en') {
      await page.click('#lang');
      await page.click('#l-' + lang);
    }
    await page.click('[data-id="U1"]');
    const search = page.locator('#pinQuery');
    await page.click('[data-filter="I²C"]');
    const rows = page.locator('#pinExplorer [data-locate]:visible');
    assert.equal(await rows.count(), 2);
    await page.click('[data-locate="' + pin + '"]');
    assert.equal(await page.locator('#pinFocus circle').count(), 1);
    assert.equal(await page.locator('#inspector').getAttribute('dir'), lang === 'ar' ? 'rtl' : 'ltr');
    const target = await page.locator('#pinFocus circle').boundingBox();
    const panel = await page.locator('#inspector').boundingBox();
    assert.ok(
      target.x + target.width < panel.x ||
        target.x > panel.x + panel.width ||
        target.y + target.height < panel.y ||
        target.y > panel.y + panel.height,
    );
    await page.screenshot({ path: 'design-lab/pin-guide-' + (lang === 'en' ? '0150' : lang) + '.png' });
    await search.fill('sda');
    assert.equal(await rows.count(), 1);
    assert.equal(await rows.getAttribute('data-locate'), pin);
    assert.equal(await rows.getAttribute('aria-pressed'), 'true');
    await search.fill('nothing');
    assert.ok(await page.locator('#pinEmpty').isVisible());
    assert.equal(await page.locator('#pinFocus circle').count(), 0);
    await search.fill(pin);
    assert.equal(await rows.count(), 1);
    await page.click('#deselect');
    assert.equal(await page.locator('#pinFocus circle').count(), 0);
    assert.deepEqual(errors, []);
    console.log(lang, board, pin, 'pin search and location OK');
    await page.close();
  }
} finally {
  await browser.close();
}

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
  for (const [name, lang, width, lit] of [
    ['pixelWheel', 'en', 1440, 24],
    ['pixelOrbit', 'ar', 390, 5],
    ['pixelGrid', 'tr', 390, 16],
    ['pixelChain', 'en', 1440, 2],
  ]) {
    await page.setViewportSize({ width, height: 850 });
    await page.goto(url + '?demo=' + name);
    if ((await page.locator('html').getAttribute('lang')) !== lang) {
      await page.click('#lang');
      await page.click('#l-' + lang);
    }
    const sel = '[data-id=P1] radialGradient[id*="_p"],[data-id=P2] radialGradient[id*="_p"]';
    await page.locator('[data-id=P1]').first().waitFor({ state: 'attached' });
    await page.click('#run');
    await page.waitForFunction(([s, n]) => document.querySelectorAll(s).length === n, [sel, lit]);
    const previous = await page.locator('[data-id=P1]').first().innerHTML();
    await page.waitForFunction((html) => document.querySelector('[data-id=P1]').innerHTML !== html, previous);
    await page.screenshot({ path: 'design-lab/' + name + '.png' });
    await page.click('#run');
    await page.waitForFunction((s) => !document.querySelectorAll(s).length, sel);
    console.log(name, lang, 'active pixels, animation and stop OK');
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}

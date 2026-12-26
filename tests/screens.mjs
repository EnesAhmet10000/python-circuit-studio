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

  for (const [name, expected] of [
    ['climateLCD', 'Temp   24.0'],
    ['megaLCD', 'Seconds running'],
    ['progressOLED', 'PROGRESS'],
    ['weatherOLED', '24.0'],
  ]) {
    await page.goto(url + '?demo=' + name);
    await page.click('#run');
    await page.waitForFunction(
      (value) => document.querySelector('#objects').textContent.includes(value),
      expected,
    );
    if (name === 'weatherOLED') {
      await page.click('#sensors');
      await page.click('[data-preset="2"]');
      await page.waitForFunction(() => document.querySelector('#objects').textContent.includes('40.0'));
      await page.waitForTimeout(250);
      await page.screenshot({ path: 'design-lab/weather-070.png' });
    }
    await page.click('#run');
  }
  assert.deepEqual(errors, []);
  console.log('All four screens and live BME280 changes verified.');
} finally {
  await browser.close();
}

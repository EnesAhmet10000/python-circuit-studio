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
  for (const [name, lang, width] of [
    ['stepperDrive', 'en', 1440],
    ['microstepDrive', 'ar', 390],
    ['quietDrive', 'tr', 390],
    ['gearedStepper', 'en', 1440],
  ]) {
    await page.setViewportSize({ width, height: 850 });
    await page.goto(url + '?demo=' + name);
    if ((await page.locator('html').getAttribute('lang')) !== lang) {
      await page.click('#lang');
      await page.click('#l-' + lang);
    }
    const rotor = page.locator('[data-id=M1] .rotor');
    await rotor.waitFor({ state: 'attached' });
    assert.equal(await rotor.getAttribute('transform'), 'rotate(0 101 82)');
    await page.click('#run');
    const angle = async (a) =>
      page.waitForFunction(
        (t) => document.querySelector('[data-id=M1] .rotor')?.getAttribute('transform') === t,
        'rotate(' + a + ' 101 82)',
      );
    await angle(90);
    if (name === 'stepperDrive') await page.screenshot({ path: 'design-lab/axis-0100.png' });
    await angle(0);
    await page.click('#run');
    console.log(name, lang, '90 and back');
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}

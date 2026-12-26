import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
const { chromium } = createRequire(import.meta.url)('playwright');
const browser = await chromium.launch({ headless: true, executablePath: process.env.CF_CHROME || undefined });
const url = process.env.CF_URL || 'http://127.0.0.1:48173/';
try {
  for (const [lang, width] of [
    ['en', 1440],
    ['ar', 390],
    ['tr', 320],
  ]) {
    const page = await browser.newPage({
      viewport: { width, height: 920 },
      permissions: ['clipboard-write', 'clipboard-read'],
    });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('dialog', (d) => d.accept());
    page.setDefaultTimeout(12000);
    await page.goto(url);
    if (lang !== 'en') {
      await page.click('#lang');
      await page.click('#l-' + lang);
    }
    await page.click('#library');
    await page.click('#prompts');
    await page.fill('#labQuery', 'PCA9685');
    await page.click('#prompt-servoBank');
    assert.ok(
      (await page.evaluate(() => navigator.clipboard.readText())).includes('pwm.writeMicroseconds(15'),
    );
    await page.click('#open-servoBank');
    await page.click('#run');
    await page.click('[data-id=X1]');
    await page.waitForSelector('#pwmChannels .live');
    assert.equal(await page.locator('#pwmChannels div').count(), 16);
    assert.equal(await page.locator('#pwmChannels .live').count(), 2);
    await page.waitForTimeout(425);
    await page.screenshot({ path: 'design-lab/servo-' + lang + '-0180.png', animations: 'disabled' });
    await page.click('#run');
    await page.goto(url + '?demo=shaftFollow');
    await page.click('#run');
    await page.click('#sensors');
    const shaft = page.locator('[data-field=shaftId] select');
    assert.equal(await shaft.inputValue(), 'M1');
    await page.waitForFunction(() => document.querySelector('#shaftCount')?.textContent.includes('4095'));
    await shaft.selectOption('');
    await page.click('[data-preset="2"]');
    await page.waitForFunction(() => document.querySelector('#shaftCount')?.textContent.includes('3072'));
    await shaft.selectOption('M1');
    await page.waitForFunction(() => !document.querySelector('#shaftCount')?.textContent.includes('3072'));
    assert.deepEqual(errors, []);
    console.log(lang, 'servo bank, prompt, linked and manual angles OK');
    await page.close();
  }
} finally {
  await browser.close();
}

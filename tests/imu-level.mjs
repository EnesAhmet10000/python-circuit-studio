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
    await page.fill('#labQuery', 'MPU6886');
    await page.click('#prompt-imuLevel');
    assert.ok(
      (await page.evaluate(() => navigator.clipboard.readText())).includes('Wire.requestFrom(0x68,6)'),
    );
    await page.click('#open-imuLevel');
    await page.click('#run');
    await page.click('#sensors');
    const roll = page.locator('[data-angle=roll]'),
      pitch = page.locator('[data-angle=pitch]');
    assert.equal(await roll.inputValue(), '30');
    const shown = (value) =>
      page.waitForFunction(
        (value) =>
          Array.from(document.querySelectorAll('[data-id=M1] text')).some((el) => el.textContent === value),
        value,
      );
    await shown('30');
    await page.click('[data-pose=left]');
    await shown('-30');
    await page.click('[data-pose=flat]');
    await pitch.focus();
    await pitch.press('Home');
    await shown('-90');
    await page.click('[data-pose=right]');
    await shown('30');
    await page.evaluate(() => {
      document.querySelector('#inspector').scrollTop = 0;
    });
    await page.waitForTimeout(550);
    await page.screenshot({ path: 'design-lab/level-' + lang + '-0190.png', animations: 'disabled' });
    const box = await page.locator('#imuPose').boundingBox();
    assert.ok(box.x >= 0 && box.x + box.width <= width + 1);
    await page.click('#run');
    await page.goto(url + '?demo=imuCompass');
    await page.click('#run');
    await page.click('#sensors');
    const heading = page.locator('[data-angle=heading]');
    assert.equal(await heading.inputValue(), '45');
    await heading.focus();
    await heading.press('End');
    await page.waitForFunction(() => document.querySelector('[data-id=M1]')?.textContent.includes('359 deg'));
    await page.click('#run');
    await page.reload();
    await page.click('#sensors');
    assert.equal(await heading.inputValue(), '359');
    assert.deepEqual(errors, []);
    console.log(lang, 'attitude presets, OLED, heading, saved angle and prompt OK');
    await page.close();
  }
} finally {
  await browser.close();
}

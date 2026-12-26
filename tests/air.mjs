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
    await page.fill('#labQuery', 'SEN66');
    await page.click('#prompt-airStation');
    assert.ok(
      (await page.evaluate(() => navigator.clipboard.readText())).includes('Wire.requestFrom(0x6B,27)'),
    );
    await page.click('#open-airStation');
    await page.click('#run');
    await page.click('#sensors');
    const show = async (text, lit) =>
      page.waitForFunction(
        ([value, lit]) => {
          const led = document.querySelector('[data-id=L1] .light');
          return (
            led &&
            Number(led.getAttribute('opacity')) > 0.1 === lit &&
            document.querySelectorAll('#airPacket span').length === 9 &&
            Array.from(document.querySelectorAll('[data-id=M1] text')).some((n) => n.textContent === value)
          );
        },
        [text, lit],
      );
    await show('420', false);
    assert.equal(await page.locator('.airHeader span').first().textContent(), '0x0300');
    assert.equal(await page.locator('#airFrame').isVisible(), true);
    await page.selectOption('#traceSelect', '1');
    await page.click('[data-air="2"]');
    await show('1850', true);
    assert.equal(await page.locator('#traceValue').textContent(), '95');
    await page.evaluate(() => {
      document.querySelector('#inspector').scrollTop = 0;
    });
    await page.waitForTimeout(420);
    await page.screenshot({ path: 'design-lab/air-' + lang + '-0210.png', animations: 'disabled' });
    const box = await page.locator('#airPacket').boundingBox();
    assert.ok(box.x >= 0 && box.x + box.width <= width + 1);
    await page.click('[data-air="0"]');
    await show('420', false);
    assert.equal(await page.locator('.airHeader span').first().textContent(), '0x0300');
    assert.equal(await page.locator('#airFrame').isVisible(), true);
    await page.click('#run');
    await page.goto(url + '?demo=humidityAlert');
    await page.click('#run');
    await page.click('#sensors');
    await page.locator('[data-drive=P1]').fill('20');
    await page.waitForFunction(
      () => Number(document.querySelector('[data-id=L1] .light')?.getAttribute('opacity')) > 0.5,
    );
    await page.locator('[data-drive=P1]').fill('80');
    await page.waitForFunction(
      () => Number(document.querySelector('[data-id=L1] .light')?.getAttribute('opacity')) < 0.1,
    );
    assert.deepEqual(errors, []);
    console.log(lang, 'SEN66 prompt, packet, dust switch, OLED and humidity control OK');
    await page.close();
  }
} finally {
  await browser.close();
}

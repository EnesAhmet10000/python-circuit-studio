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
    await page.fill('#labQuery', 'MCP3008');
    await page.click('#prompt-spiMixer');
    assert.ok((await page.evaluate(() => navigator.clipboard.readText())).includes('SPI.transfer'));
    await page.click('#open-spiMixer');
    await page.click('#run');
    await page.click('#sensors');
    const show = async (v) =>
      page.waitForFunction((v) => Number(document.querySelector('#traceValue')?.textContent) === v, v);
    await show(205);
    assert.equal(await page.locator('#adcLevels div').count(), 8);
    assert.equal(await page.locator('#adcTx').textContent(), 'MOSI  01 B0 00');
    await page.locator('[data-drive=P1]').fill('75');
    await show(768);
    await page.selectOption('#traceSelect', '1');
    await show(819);
    await page.evaluate(() => {
      document.querySelector('#inspector').scrollTop = 0;
    });
    await page.waitForTimeout(600);
    await page.screenshot({ path: 'design-lab/spi-' + lang + '-0200.png', animations: 'disabled' });
    const box = await page.locator('#adcLevels').boundingBox();
    assert.ok(box.x >= 0 && box.x + box.width <= width + 1);
    await page.click('#run');
    await page.goto(url + '?demo=bridgeMeter');
    await page.click('#run');
    await page.click('#sensors');
    await page.click('#monitor');
    const delta = (n) =>
      page.waitForFunction(
        (n) => document.querySelector('#console').textContent.includes('CH0 - CH1 = ' + n),
        n,
      );
    await delta(-2048);
    await page.locator('[data-drive=P1]').fill('75');
    await delta(0);
    assert.deepEqual(errors, []);
    console.log(lang, 'SPI prompts, live ADC, channel switch and differential bridge OK');
    await page.close();
  }
} finally {
  await browser.close();
}

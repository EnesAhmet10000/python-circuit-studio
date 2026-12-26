import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
const { chromium } = createRequire(import.meta.url)('playwright');
const browser = await chromium.launch({ headless: true, executablePath: process.env.CF_CHROME || undefined });
const url = process.env.CF_URL || 'http://127.0.0.1:48173/';
try {
  for (const [lang, width] of [
    ['en', 1350],
    ['ar', 390],
    ['tr', 320],
  ]) {
    const page = await browser.newPage({
      viewport: { width, height: 840 },
      permissions: ['clipboard-write', 'clipboard-read'],
    });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.setDefaultTimeout(9000);
    await page.goto(url);
    await page.waitForSelector('#library');
    assert.equal(await page.locator('html').getAttribute('lang'), 'en');
    if (lang !== 'en') {
      await page.click('#lang');
      await page.click('#l-' + lang);
      await page.reload();
      await page.waitForSelector('#library');
    }
    assert.equal(await page.locator('html').getAttribute('lang'), lang);
    page.on('dialog', (d) => d.accept());
    await page.click('#library');
    await page.click('#prompts');
    await page.selectOption('#labGroup', 'i2cLab');
    assert.equal(await page.locator('#labBoard option').count(), 517);
    assert.equal(await page.locator('#labGrid article').count(), 185);
    await page.selectOption('#labBoard', 'xiao_esp32c6');
    assert.ok((await page.locator('#labIntro').textContent()).includes('GPIO22'));
    assert.ok(
      await page.evaluate(
        () =>
          document.querySelector('#labLibrary').scrollWidth <=
            document.querySelector('#labLibrary').clientWidth + 1 &&
          document.querySelector('#labBoard').getBoundingClientRect().right <= innerWidth,
      ),
    );
    if (lang === 'en') await page.screenshot({ path: 'design-lab/board-picker-0110.png' });
    await page.fill('#labQuery', 'BME280');
    assert.equal(await page.locator('#labGrid article').count(), 1);
    await page.click('#prompt-read_bme280');
    await page.waitForFunction(async () =>
      (await navigator.clipboard.readText()).includes('sensorRead(22, 0, 23)'),
    );
    const prompt = await page.evaluate(() => navigator.clipboard.readText());
    assert.ok(prompt.slice(-600).includes('XIAO ESP32-C6'));
    await page.click('#open-read_bme280');
    await page.waitForSelector('#labLibrary', { state: 'detached' });
    assert.match(await page.locator('#project').textContent(), /XIAO ESP32-C6/);
    await page.click('#run');
    await page.click('#monitor');
    await page.waitForFunction(() =>
      document.querySelector('#console')?.textContent.includes('pressure = 1013'),
    );
    await page.click('#run');
    await page.goto(url + '?demo=read_shtc3&board=uno');
    await page.waitForFunction(() => document.querySelector('#project').textContent.includes('Uno R3'));
    await page.click('#run');
    await page.click('#monitor');
    await page.waitForFunction(() =>
      document.querySelector('#console')?.textContent.includes('humidity = 50'),
    );
    assert.deepEqual(errors, []);
    console.log(lang, 'I2C board selector, adapted prompt, live read, direct link OK');
    await page.close();
  }
} finally {
  await browser.close();
}

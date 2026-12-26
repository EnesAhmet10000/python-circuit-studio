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
    await page.fill('#labQuery', 'VL53L5CX');
    await page.click('#prompt-depthOLED');
    assert.ok(
      (await page.evaluate(() => navigator.clipboard.readText())).includes(
        'sensorRead(21,row*8+col,22,0x29)',
      ),
    );
    await page.click('#open-depthOLED');
    await page.click('#run');
    await page.click('#sensors');
    assert.equal(await page.locator('[data-zone]').count(), 64);
    await page.click('[data-zone="63"]');
    await page.click('[data-preset="0"]');
    assert.equal(await page.locator('#traceSelect').inputValue(), '63');
    await page.waitForFunction(() => document.querySelector('[data-id="M1"]')?.textContent.includes('100'));
    assert.ok(
      await page.evaluate(() => {
        const box = document.querySelector('#depthGrid').getBoundingClientRect();
        return box.left >= 0 && box.right <= innerWidth + 1 && box.width > 175;
      }),
    );
    await page.selectOption('#traceSelect', '0');
    await page.locator('[data-prop="zone0Mm"]').fill('65');
    await page.waitForFunction(() => document.querySelector('[data-id="M1"]')?.textContent.includes('65'));
    await page.click('[data-zone="63"]');
    assert.equal(await page.locator('[data-prop="zone63Mm"]').inputValue(), '100');
    await page.click('[data-zone="0"]');
    await page.evaluate(() => {
      document.querySelector('#inspector').scrollTop = 0;
    });
    await page.waitForTimeout(350);
    await page.screenshot({ path: 'design-lab/depth-' + lang + '-0170.png', animations: 'disabled' });
    await page.click('#run');
    await page.goto(url + '?demo=twinWeather');
    await page.click('#run');
    await page.click('#monitor');
    await page.waitForFunction(() =>
      document.querySelector('#console')?.textContent.includes('Room 2 = 32 C'),
    );
    if (lang === 'en') {
      await page.click('[data-id=X1]');
      assert.equal(await page.locator('#muxLanes [data-lane]').count(), 8);
      await page.waitForSelector('#muxLanes [data-lane="0"].laneActive');
      await page.waitForSelector('#muxLanes [data-lane="1"].laneActive');
      await page.waitForFunction(
        () =>
          document.querySelector('[data-id="U1"]').getBoundingClientRect().left >
          document.querySelector('#inspector').getBoundingClientRect().right,
      );
      await page.screenshot({ path: 'design-lab/twins-0170.png', animations: 'disabled' });
    }
    assert.deepEqual(errors, []);
    console.log(lang, 'depth map, zone persistence, OLED, prompt and repeated address OK');
    await page.close();
  }
} finally {
  await browser.close();
}

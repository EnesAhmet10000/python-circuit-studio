import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
const { chromium } = createRequire(import.meta.url)('playwright');
const browser = await chromium.launch({ headless: true, executablePath: process.env.CF_CHROME || undefined });
try {
  for (const [lang, width, term, id, sda, scl] of [
    ['en', 1440, 'M5Stack Core2', 'm5stack_core2', 32, 33],
    ['ar', 390, 'Nesso N1', 'arduino_nesso_n1', 10, 8],
    ['tr', 320, 'LilyGO T3 S3 SX1262', 'lilygo_t3_s3_sx1262', 18, 17],
  ]) {
    const page = await browser.newPage({
      viewport: { width, height: 880 },
      permissions: ['clipboard-write', 'clipboard-read'],
    });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('dialog', (d) => d.accept());
    page.setDefaultTimeout(12000);
    await page.goto(process.env.CF_URL || 'http://127.0.0.1:48173/');
    if (lang !== 'en') {
      await page.click('#lang');
      await page.click('#l-' + lang);
    }
    await page.click('#library');
    const tail = page.locator('#labGrid article').last();
    await tail.scrollIntoViewIfNeeded();
    await tail.locator('svg[data-preview] > *').first().waitFor({ state: 'attached' });
    assert.ok((await page.locator('#labGrid svg[data-preview]:empty').count()) > 100);
    await page.selectOption('#labGroup', 'boards');
    await page.fill('#labQuery', 'arduino:sam:arduino_due_x');
    assert.equal(await page.locator('#labGrid article').count(), 1);
    assert.equal(await page.locator('#open-blink_due').count(), 1);
    await page.fill('#labQuery', term);
    assert.equal(await page.locator('#open-blink_' + id).count(), 1);
    await page.fill('#labQuery', '');
    await page.selectOption('#labGroup', 'i2cLab');
    await page.fill('#boardLookup', 'esp32:esp32:lilygo_t3s3:Revision=Radio_SX1262');
    assert.equal(await page.locator('#labBoard').inputValue(), 'lilygo_t3_s3_sx1262');
    await page.fill('#boardLookup', 'esp8266:esp8266:sonoff:BoardModel=sonoffTH');
    assert.equal(await page.locator('#labBoard').inputValue(), 'esp8266_sonoff_th');
    await page.fill('#boardLookup', 'ESP32-S3');
    assert.ok((await page.locator('#labBoard option').count()) > 100);
    await page.fill('#boardLookup', 'alfredo-nou3');
    assert.ok(await page.locator('#labBoard').isDisabled());
    assert.equal(await page.locator('#labGrid article').count(), 0);
    await page.fill('#boardLookup', term);
    assert.equal(await page.locator('#labBoard').inputValue(), id);
    assert.ok(
      (await page.locator('#labIntro').textContent()).includes('SDA → GPIO' + sda + ' · SCL → GPIO' + scl),
    );
    await page.click('#prompts');
    await page.fill('#labQuery', 'BME280');
    assert.equal(await page.locator('#labGrid article').count(), 1);
    assert.ok(
      await page.evaluate(() =>
        ['boardLookup', 'labBoard', 'labQuery'].every((key) => {
          const r = document.getElementById(key).getBoundingClientRect();
          return r.left >= 0 && r.right <= innerWidth + 1 && r.width > 45;
        }),
      ),
    );
    await page.locator('#labGrid svg[data-preview] > *').first().waitFor({ state: 'attached' });
    await page.screenshot({ path: 'design-lab/lookup-' + lang + '.png', animations: 'disabled' });
    await page.click('#prompt-read_bme280');
    const text = await page.evaluate(() => navigator.clipboard.readText());
    assert.ok(text.includes('board="' + id + '"'));
    await page.click('#open-read_bme280');
    await page.click('#run');
    await page.click('#monitor');
    await page.waitForFunction(() =>
      document.querySelector('#console')?.textContent.includes('pressure = 1013'),
    );
    if (lang === 'en') await page.screenshot({ path: 'design-lab/core2-0140.png' });
    assert.deepEqual(errors, []);
    console.log(id, lang, 'name search, chip filter, empty result, pins, clipboard and live BME280 OK');
    await page.close();
  }
} finally {
  await browser.close();
}

import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
const { chromium } = createRequire(import.meta.url)('playwright');
const browser = await chromium.launch({ headless: true, executablePath: process.env.CF_CHROME || undefined });
const url = process.env.CF_URL || 'http://127.0.0.1:48173/';
try {
  for (const [group, key, board, lang, width, count, expected, fragment] of [
    ['dualLab', 'mq2', 'xiao_esp32c6', 'en', 1440, 452, 'DO = 1', 'analogRead(GPIO0)'],
    ['uartLab', 'mhz19b', 'uno', 'ar', 390, 535, 'carbon = 420', 'SoftwareSerial probe'],
    ['spiLab', 'mcp3202', 'uno', 'ar', 390, 483, 'ch0 = 2048', 'SPI.transfer(160'],
    ['spiLab', 'max31855', 'portenta_h7', 'tr', 320, 483, 'probeC = 125', 'SPI.begin()'],
    ['analogLab', 'thermocouple', 'uno', 'en', 1340, 452, 'ADC = 189', 'analogRead(A0)'],
    ['inputLab', 'reed', 'esp8266_esp01', 'en', 1280, 536, 'Digital = 0', 'digitalRead(2)'],
    ['digitalLab', 'dht22', 'gemma', 'tr', 390, 536, 'humidity = 50', 'sensorRead(2,'],
    ['echoLab', 'hc_sr04', 'lilypad_simple', 'en', 1290, 535, 'rangeMm = 450', 'sensorRead(5,'],
    ['pingLab', 'ping', 'xiao_esp32c3', 'ar', 390, 536, 'rangeMm = 450', 'sensorRead(4,'],
  ]) {
    const page = await browser.newPage({
      viewport: { width, height: 860 },
      permissions: ['clipboard-write', 'clipboard-read'],
    });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('dialog', (d) => d.accept());
    page.setDefaultTimeout(11000);
    await page.goto(url);
    if (lang !== 'en') {
      await page.click('#lang');
      await page.click('#l-' + lang);
    }
    await page.click('#library');
    await page.click('#prompts');
    await page.selectOption('#labGroup', group);
    assert.equal(await page.locator('#labBoard option').count(), count);
    await page.selectOption('#labBoard', board);
    assert.ok(
      await page.evaluate(
        () =>
          document.querySelector('#labLibrary').scrollWidth <=
          document.querySelector('#labLibrary').clientWidth + 1,
      ),
    );
    await page.click('#prompt-read_' + key);
    const prompt = await page.evaluate(() => navigator.clipboard.readText());
    const exampleCall = 'Circuit.example("read_' + key + '", board="' + board + '")';
    assert.ok(prompt.includes(exampleCall));
    assert.ok(prompt.includes(fragment), key + ' ' + prompt.slice(-270));
    await page.click('#open-read_' + key);
    await page.waitForSelector('#labLibrary', { state: 'detached' });
    await page.click('#run');
    await page.click('#monitor');
    await page.waitForFunction(
      (match) => document.querySelector('#console')?.textContent.includes(match),
      expected,
    );
    if (key === 'mq2') {
      await page.click('#sensors');
      await page.click('[data-preset="2"]');
      await page.waitForFunction(() => document.querySelector('#console').textContent.includes('DO = 0'));
      await page.waitForFunction(() => document.querySelector('#reading').textContent.includes('LOW'));
      await page.screenshot({ path: 'design-lab/threshold-0120.png' });
      await page.click('[data-preset="0"]');
      await page.waitForFunction(() => document.querySelector('#reading').textContent.includes('HIGH'));
    }
    if (key === 'mq2') {
      await page.click('#run');
      await page.goto(url + '?demo=blink_mega');
      await page.waitForSelector('[data-id=L1]');
      await page.locator('#importer').setInputFiles({
        name: 'experiment.py',
        mimeType: 'text/plain',
        buffer: Buffer.from('from python_circuit import Circuit\nc = ' + exampleCall + '\nc.show()'),
      });
      await page.click('#apply');
      await page.waitForSelector('[data-id=S1]', { timeout: 25000 });
      assert.equal(await page.locator('[data-id=L1]').count(), 0);
      await page.click('#arduino');
      assert.match(await page.locator('#editor').innerText(), /analogRead\(GPIO0\)/);
    }
    assert.deepEqual(errors, []);
    console.log(group, key, board, lang, 'OK');
    await page.close();
  }
} finally {
  await browser.close();
}

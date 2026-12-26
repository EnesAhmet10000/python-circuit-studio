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
  const serial = async (text) =>
    page.waitForFunction(
      (expected) => document.querySelector('#console pre')?.textContent.includes(expected),
      text,
    );
  const command = page.locator('#serialCommand');
  const on = async (active) =>
    page.waitForFunction(
      (value) =>
        Number(document.querySelector('[data-id=L1] .light')?.getAttribute('opacity')) > 0.01 === value,
      active,
    );
  for (const [language, width] of [
    ['en', 1440],
    ['tr', 390],
    ['ar', 320],
  ]) {
    await page.setViewportSize({ width, height: 850 });
    await page.goto(url + '?demo=serialLamp');
    if (language !== 'en') {
      await page.click('#lang');
      await page.click('#l-' + language);
    }
    await page.click('#run');
    await serial('Send 1');
    await on(false);
    await command.fill('1');
    await command.press('Enter');
    await serial('LED ON');
    await on(true);
    assert.equal(await command.inputValue(), '');
    assert.ok(
      await page.evaluate(() => {
        const form = document.querySelector('#serialForm');
        const box = form.getBoundingClientRect();
        return box.left >= 0 && box.right <= innerWidth + 1 && form.scrollWidth <= form.clientWidth + 1;
      }),
      language,
    );
    if (language === 'en') await page.screenshot({ path: 'design-lab/serial-090.png' });
    await page.click('#clearSerial');
    assert.ok(!(await page.locator('#console pre').innerText()).includes('LED ON'));
    await page.selectOption('#serialEnding', 'both');
    await command.fill('0');
    await page.click('#sendSerial');
    await serial('LED OFF');
    await on(false);
    await page.click('#run');
    assert.ok(await command.isDisabled());
    console.log(language, 'monitor controls OK');
  }
  await page.setViewportSize({ width: 1440, height: 880 });
  await page.goto(url + '?demo=serialArm');
  await page.click('#lang');
  await page.click('#l-en');
  await page.click('#run');
  await command.fill('157');
  await command.press('Enter');
  await serial('Angle = 157');
  await page.click('#run');
  await page.goto(url + '?demo=serialLCD');
  await page.click('#run');
  assert.equal(await page.locator('#serialEnding').inputValue(), 'lf');
  await command.fill('<b>Hello</b>');
  await command.press('Enter');
  await serial('<b>Hello</b>');
  await page.waitForFunction(() =>
    document.querySelector('[data-id=M1] .physical').textContent.includes('<b>Hello</b>'),
  );
  assert.equal(await page.locator('[data-id=M1] .physical b, #console pre b').count(), 0);
  await page.click('#run');
  for (const [name, expected, changed] of [
    ['read_mhz19b', 'carbon = 420', 'carbon = 3200'],
    ['read_max31855', 'probeC = 125', 'probeC = 800'],
    ['softRange', 'rangeMm = 450', 'rangeMm = 1500'],
  ]) {
    await page.goto(url + '?demo=' + name);
    await page.click('#run');
    await page.click('#monitor');
    await serial(expected);
    await page.click('#sensors');
    await page.waitForSelector('#lastPacket code');
    const packet = await page.locator('#lastPacket code').textContent();
    await page.click('[data-preset="2"]');
    await serial(changed);
    await page.waitForFunction(
      (before) => document.querySelector('#lastPacket code').textContent !== before,
      packet,
    );
    if (name === 'read_mhz19b') {
      await page.waitForTimeout(250);
      await page.screenshot({ path: 'design-lab/uart-090.png' });
    }
    await page.click('#run');
    console.log(name, 'live input OK');
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}

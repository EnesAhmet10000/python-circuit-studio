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
      (expected) => document.querySelector('#console').textContent.includes(expected),
      text,
    );
  await page.goto(url + '?demo=parkingGate');
  await page.click('#run');
  await page.click('#monitor');
  await serial('45 cm / 0');
  const arm = page.locator('[data-id="M1"] .physical');
  const previous = await arm.innerHTML();
  await page.click('#sensors');
  await page.click('[data-preset="0"]');
  await serial('5 cm / 90');
  assert.notEqual(await arm.innerHTML(), previous);
  await page.waitForFunction(() => document.querySelector('#echoMeter b')?.textContent === '290 µs');
  const nearWave = await page.locator('.echoWave').getAttribute('d');
  await page.waitForTimeout(250);
  await page.screenshot({ path: 'design-lab/gate-080.png' });
  await page.click('[data-preset="2"]');
  await serial('150 cm / 0');
  await page.waitForFunction(() => document.querySelector('#echoMeter b')?.textContent === '8700 µs');
  assert.notEqual(await page.locator('.echoWave').getAttribute('d'), nearWave);
  assert.equal(await arm.innerHTML(), previous);
  await page.click('#run');
  await page.goto(url + '?demo=sonarLCD');
  await page.click('#run');
  const screen = page.locator('[data-id="M1"] .physical');
  await screen.getByText('45.0 cm').waitFor();
  await page.click('#sensors');
  await page.click('[data-preset="2"]');
  await screen.getByText('450.0 cm').waitFor();
  await page.click('#run');
  for (const [name, expected] of [
    ['onePinSonar', '45'],
    ['pwmMeter', 'Low us = 1529'],
    ['knobServo', '89'],
  ]) {
    await page.goto(url + '?demo=' + name);
    await page.click('#run');
    if (!(await page.locator('#console').isVisible())) await page.click('#monitor');
    await serial(expected);
    await page.click('#run');
  }
  assert.deepEqual(errors, []);
  console.log('Gate open/close, physical servo, sonar LCD, single-wire sonar, pulse meter and knob OK');
} finally {
  await browser.close();
}

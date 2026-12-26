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
    page.setDefaultTimeout(4500);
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
    if (lang === 'ar')
      assert.ok(
        await page.evaluate(async () => (await document.fonts.load('700 16px Amiri', 'الدوائر')).length > 0),
      );
    const before = await page.evaluate(() => localStorage.cfProject);
    await page.click('#library');
    assert.ok((await page.locator('#labGrid article').count()) === 186);
    assert.ok(
      await page.evaluate(
        () =>
          document.body.scrollWidth <= innerWidth &&
          document.querySelector('#labGrid').scrollWidth <=
            document.querySelector('#labGrid').clientWidth + 1,
      ),
    );
    assert.ok(
      await page
        .locator('#labGrid article')
        .evaluateAll((cards) =>
          cards.every((card) => card.scrollHeight <= card.clientHeight + 1 && card.clientHeight > 190),
        ),
    );
    await page.screenshot({ path: 'design-lab/library-' + lang + '.png' });
    await page.click('#prompts');
    await page.fill('#labQuery', 'nmos');
    await page.click('#prompt-nightDemo');
    const text = await page.evaluate(() => navigator.clipboard.readText());
    assert.match(text, /from python_circuit import Circuit/);
    assert.ok(text.endsWith(await page.locator('article:has(#open-nightDemo) p').textContent()));
    page.once('dialog', (d) => d.dismiss());
    await page.click('#open-nightDemo');
    assert.equal(await page.evaluate(() => localStorage.cfProject), before);
    page.once('dialog', (d) => d.accept());
    await page.click('#open-nightDemo');
    await page.click('#run');
    await page.click('#night');
    await page.waitForSelector('[data-id=L1] .light[opacity="1"]');
    await page.goto(url + '?demo=divider#prompts');
    await page.waitForSelector('#prompts[aria-pressed=true]');
    await page.keyboard.press('Escape');
    await page.waitForSelector('#labLibrary', { state: 'detached' });
    assert.deepEqual(errors, []);
    console.log(lang, 'library, clipboard, cancellation, editable example and deep link OK');
    await page.close();
  }
} finally {
  await browser.close();
}

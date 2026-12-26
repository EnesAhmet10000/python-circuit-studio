import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
const { chromium } = createRequire(import.meta.url)('playwright');
const url = (process.env.CF_URL || 'http://127.0.0.1:48173/') + '?demo=nightDemo';
const browser = await chromium.launch({ headless: true, executablePath: process.env.CF_CHROME || undefined });
const errors = [];
try {
  for (const [width, height, language] of [
    [1280, 820, 'ar'],
    [390, 844, 'tr'],
    [320, 660, 'en'],
  ]) {
    const mobile = width < 500;
    const p = await browser.newPage({ viewport: { width, height }, isMobile: mobile, hasTouch: mobile });
    p.on('pageerror', (e) => errors.push(e.message));
    p.setDefaultTimeout(5000);
    await p.goto(url);
    const act = (id) => (mobile ? p.tap('#' + id) : p.click('#' + id));
    const read = () => p.evaluate(() => JSON.parse(localStorage.cfDemo_nightDemo).project);
    const xy = (x, y) =>
      p.locator('#world').evaluate(
        (el, [x, y]) => {
          const { a, d, e, f } = el.getScreenCTM();
          return [a * x + e, d * y + f];
        },
        [x, y],
      );
    await p.waitForSelector('#run');
    if (language !== 'en') {
      await act('lang');
      await act('l-' + language);
    }
    if (!mobile) await act('parts');
    await p.waitForTimeout(320);
    const original = await read();
    if (mobile) await p.touchscreen.tap(...(await xy(200, 134)));
    else await p.mouse.click(...(await xy(200, 134)));
    await p.waitForSelector('#fixWire');
    assert.ok(
      await p.locator('#wireActions').evaluate((el) => {
        const r = el.getBoundingClientRect();
        return r.left >= 0 && r.right <= innerWidth && el.scrollWidth <= el.clientWidth + 1;
      }),
    );
    await p.screenshot({ path: 'design-lab/wire-actions-052-' + language + '.png' });
    await act('fixWire');
    const fixed = structuredClone(original);
    fixed.wires[3].auto = false;
    assert.deepEqual(await read(), fixed);
    await p.reload();
    await p.waitForSelector('#run');
    assert.deepEqual(await read(), fixed);
    if (mobile) await p.touchscreen.tap(...(await xy(200, 134)));
    else {
      await p.mouse.move(...(await xy(200, 134)));
      await p.mouse.down();
      await p.mouse.move(...(await xy(200, 90)), { steps: 10 });
      await p.mouse.up();
      assert.equal((await read()).wires[3].points[1][1], 90);
    }
    const manual = await read();
    await act('routeOne');
    const after = await read();
    assert.ok(after.wires[3].auto);
    const expected = structuredClone(original);
    expected.wires[3].points = after.wires[3].points;
    assert.deepEqual(after, expected);
    await act('undo');
    assert.deepEqual(await read(), manual);
    await act('redo');
    assert.deepEqual(await read(), after);
    await act('run');
    assert.equal(await p.locator('#wireActions').isVisible(), false);
    await act('night');
    await p.waitForSelector('[data-id=L1] .light[opacity="1"]');
    console.log(language, width, 'selection, fix, reload, route, undo, redo and night lamp OK');
    await p.close();
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}

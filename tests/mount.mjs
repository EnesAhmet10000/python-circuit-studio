import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
(async () => {
  const b = await chromium.launch({
    ...(process.env.CF_CHROME ? { executablePath: process.env.CF_CHROME } : {}),
    headless: true,
    args: ['--mute-audio'],
  });
  try {
    const p = await b.newPage({ viewport: { width: 1290, height: 764 } });
    p.setDefaultTimeout(6000);
    const errors = [];
    p.on('pageerror', (e) => errors.push(e.message));
    p.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text().slice(0, 160));
    });
    const visit = async (name) => {
      await p.goto((process.env.CF_URL || 'http://127.0.0.1:48173/') + '?demo=' + name);
      await p.waitForSelector('#run');
    };
    await visit('mountDemo');
    await p.waitForSelector('[data-pin="B1.c14"]', { state: 'attached' });
    const point = async (x, y) =>
      p.locator('#world').evaluate(
        (el, [x, y]) => {
          const { a, d, e, f } = el.getScreenCTM();
          return [a * x + e, d * y + f];
        },
        [x, y],
      );
    const move = async (x, y, n = 1) => p.mouse.move(...(await point(x, y)), { steps: n });
    const start = async (x, y) => {
      await move(x, y);
      await p.mouse.down();
    };
    const drag = async (a, b) => {
      await start(...a);
      await move(...b, 12);
      await p.mouse.up();
    };
    const doc = async () => p.evaluate(() => JSON.parse(localStorage.cfDemo_mountDemo).project);
    const led = async () => (await doc()).parts.find((q) => q.id === 'L1');
    const glow = async () => Number(await p.locator('[data-id=L1] .light').getAttribute('opacity'));
    const count = async (s) => p.locator(s).count();
    const hits = async () =>
      p.locator('#sockets [data-socket]').evaluateAll((ns) => ns.map((n) => n.dataset.socket));
    await move(107, 110);
    assert.equal(await count('#strips [data-hole]'), 5);
    await move(107, 42);
    assert.equal(await count('#strips [data-direct=true] [data-hole]'), 30);
    assert.equal(await count('#strips [data-direct=false] [data-hole]'), 5);
    await start(598, 56);
    await move(229, 91, 16);
    console.log(await hits(), await p.locator('#mountInfo').innerText());
    await p.screenshot({ path: 'design-lab/snap-050.png' });
    assert.deepEqual(await hits(), ['B1.c14', 'B1.c15']);
    await p.mouse.up();
    assert.equal((await led()).x, 202);
    assert.equal((await led()).y, 45);
    await p.click('#run');
    assert.ok((await glow()) > 0.1);
    await p.screenshot({ path: 'design-lab/lit-050.png' });
    await p.click('#run');
    await drag([225, 87], [601, 57]);
    await p.click('#run');
    assert.equal(await glow(), 0);
    await p.click('#run');
    await p.click('#undo');
    await p.click('#run');
    assert.ok((await glow()) > 0.1);
    await p.click('#run');
    console.log('Demo OK');
    const old = await doc();
    await start(225, 87);
    await move(224, 116, 12);
    assert.equal(await p.locator('#mountInfo').getAttribute('data-status'), 'occupiedHole');
    await p.mouse.up();
    assert.deepEqual(await doc(), old);
    await start(225, 87);
    await move(244, 89, 10);
    await p.keyboard.press('Escape');
    await p.mouse.up();
    assert.deepEqual(await doc(), old);
    await drag([338, 158], [352, 172]);
    let after = await doc();
    for (const id of ['L1', 'B1', 'R1']) {
      const q = after.parts.find((q) => q.id === id),
        prior = old.parts.find((q) => q.id === id);
      assert.equal(q.x - prior.x, 14);
      assert.equal(q.y - prior.y, 14);
    }
    await p.click('#rotate');
    await p.click('#run');
    assert.ok((await glow()) > 0.1);
    await p.click('#run');
    await p.click('#undo');
    await p.click('#undo');
    assert.deepEqual(await doc(), old);
    await p.click('#code');
    assert.match(await p.locator('#editor').innerText(), /x=202/);
    await p.click('#apply');
    await p.waitForFunction(
      () =>
        document.getElementById('log').textContent.trim() === '' && !document.getElementById('notice').hidden,
      null,
      { timeout: 15000 },
    );
    await p.reload();
    await p.waitForSelector('#run');
    await p.click('#run');
    assert.ok((await glow()) > 0.1);
    await p.click('#run');

    const dropCard = async (kind, x, y, check) => {
      const card = p.locator('[data-kind="' + kind + '"]');
      await card.scrollIntoViewIfNeeded();
      const box = await card.boundingBox();
      await p.mouse.move(box.x + box.width * 0.5, box.y + box.height * 0.4);
      await p.mouse.down();
      await p.mouse.move(box.x - 16, box.y, { steps: 10 });
      await move(x, y, 20);
      await move(x, y);
      await p.waitForTimeout(100);
      if (check) await check();
      await p.mouse.up();
    };
    await dropCard('led', 304, 109, async () => {
      console.log(await hits(), await p.locator('#mountInfo').innerText());
      await p.screenshot({ path: 'design-lab/drop-050.png' });
      assert.deepEqual(await hits(), ['B1.c20', 'B1.c21']);
    });
    assert.equal((await doc()).parts.length, 5);
    assert.equal((await doc()).parts.at(-1).x, 286);
    await dropCard('led', 303, 110, async () => {
      assert.equal(await p.locator('#mountInfo').getAttribute('data-status'), 'occupiedHole');
    });
    assert.equal((await doc()).parts.length, 5);
    await dropCard('resistor', 107, 180, async () => assert.deepEqual(await hits(), ['B1.f6', 'B1.f11']));
    assert.equal((await doc()).parts.length, 6);
    console.log('Palette OK');
    const page = await b.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto((process.env.CF_URL || 'http://127.0.0.1:48173/') + '?demo=mountDemo');
    await page.waitForSelector('#run');
    const client = await page.context().newCDPSession(page);
    const xy = async (x, y) =>
      page.locator('#world').evaluate(
        (el, [x, y]) => {
          const { a, d, e, f } = el.getScreenCTM();
          return [a * x + e, d * y + f];
        },
        [x, y],
      );
    const touch = async (type, x, y) =>
      client.send('Input.dispatchTouchEvent', {
        type: 'touch' + type,
        touchPoints: type === 'End' ? [] : [{ x, y }],
      });
    const push = async (from, to) => {
      await touch('Start', ...from);
      for (let i = 1; i <= 10; i++)
        await touch('Move', from[0] + ((to[0] - from[0]) * i) / 10, from[1] + ((to[1] - from[1]) * i) / 10);
      await page.waitForTimeout(100);
      console.log(await page.locator('#mountInfo').innerText());
      await touch('End');
      await page.waitForTimeout(200);
    };
    await push(await xy(598, 56), await xy(225, 87));
    const mobileProject = () => page.evaluate(() => JSON.parse(localStorage.cfDemo_mountDemo).project);
    console.log((await mobileProject()).parts.at(-1));
    await page.tap('#run');
    assert.ok(Number(await page.locator('[data-id=L1] .light').getAttribute('opacity')) > 0.1);
    await page.tap('#run');
    await page.tap('#parts');
    const box = await page.locator('[data-kind="led"]').boundingBox();
    await push([box.x + box.width / 2, box.y + box.height / 2], await xy(107, 110));
    const added = (await mobileProject()).parts;
    console.log(added.length, added.at(-1));
    assert.equal(added.length, 5);
    assert.equal(added[4].x, 90);
    assert.equal(added[4].y, 45);
    console.log('Touch placements OK');
    assert.deepEqual(errors, []);
  } finally {
    await b.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});

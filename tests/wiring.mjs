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
    await p.addInitScript(() => { localStorage.cfLang = 'ar'; });
    await visit('wiringDemo');
    await p.waitForSelector('[data-pin="B1.pos"]', { state: 'attached' });
    const point = async (x, y) =>
      p.locator('#world').evaluate(
        (el, [x, y]) => {
          let { a, d, e, f } = el.getScreenCTM();
          return [x * a + e, y * d + f];
        },
        [x, y],
      );
    const click = async (x, y) => p.mouse.click(...(await point(x, y)));
    const move = async (x, y) => p.mouse.move(...(await point(x, y)));
    const drag = async (a, b) => {
      await move(...a);
      await p.mouse.down();
      await p.mouse.move(...(await point(...b)), { steps: 8 });
      await p.mouse.up();
    };
    const wires = async () => p.evaluate(() => JSON.parse(localStorage.cfDemo_wiringDemo).project.wires);
    const handles = () => p.locator('#joints .joint').count();
    await move(117, 302);
    assert.match(await p.locator('#tip').textContent(), /موجب/);
    await click(117, 302);
    await move(119, 273);
    assert.equal(await p.locator('#draft .alignment').count(), 1);
    await click(119, 273);
    await click(36, 271);
    await click(36, 220);
    await click(117, 220);
    assert.equal(await handles(), 5);
    assert.deepEqual((await wires())[0].points, [
      [117, 273],
      [36, 273],
      [36, 220],
    ]);
    await click(117, 150);
    await move(117, 65);
    assert.match(await p.locator('#tip').textContent(), /الأنود/);
    await click(117, 65);
    await click(131, 65);
    await click(131, 94);
    await click(173, 94);
    await click(173, 302);
    assert.equal((await wires()).length, 3);
    await p.click('#run');
    assert.ok(Number(await p.locator('[data-id=L1] .light').getAttribute('opacity')) > 0.1);
    await p.click('#run');
    await click(36, 245);
    assert.equal(await handles(), 5);
    // The two neighboring legs follow a corner without moving either pin.
    await drag([36, 273], [62, 265]);
    assert.deepEqual((await wires())[0].points, [
      [117, 265],
      [62, 265],
      [62, 220],
    ]);
    await drag([62, 265], [63, 273]);
    assert.deepEqual((await wires())[0].points, [
      [117, 273],
      [62, 273],
      [62, 220],
    ]);
    const beforeMove = await wires();
    await drag([62, 245], [28, 254]);
    assert.deepEqual((await wires())[0].points, [
      [117, 273],
      [28, 273],
      [28, 220],
    ]);
    await drag([72, 273], [94, 258]);
    assert.deepEqual((await wires())[0].points, [
      [117, 258],
      [28, 258],
      [28, 220],
    ]);
    assert.deepEqual((await wires()).slice(1), beforeMove.slice(1));
    await drag([28, 239], [63, 233]);
    await drag([85, 258], [90, 273]);
    assert.deepEqual((await wires())[0].points, [
      [117, 273],
      [63, 273],
      [63, 220],
    ]);
    await move(63, 243);
    await p.screenshot({ path: 'design-lab/wires-051.png' });
    await move(63, 240);
    await p.mouse.down();
    await move(27, 226);
    await p.keyboard.press('Escape');
    await p.mouse.up();
    assert.deepEqual((await wires())[0].points, [
      [117, 273],
      [63, 273],
      [63, 220],
    ]);
    // A terminal span gets a short return to its pin, never a loose endpoint.
    await drag([117, 289], [139, 285]);
    assert.deepEqual((await wires())[0].points, [
      [139, 302],
      [139, 273],
      [63, 273],
      [63, 220],
    ]);
    await p.click('#undo');
    await drag([117, 102], [77, 109]);
    assert.deepEqual((await wires())[1].points, [
      [77, 150],
      [77, 65],
    ]);
    assert.equal((await wires())[1].auto, false);
    await p.click('#undo');
    await click(63, 244);
    await drag([117, 220], [190, 210]);
    assert.equal((await wires())[0].to, 'R1.b');
    await drag([117, 220], [117, 150]);
    assert.equal((await wires())[0].to, 'R1.a');
    await p.click('#undo');
    assert.equal((await wires())[0].to, 'R1.b');
    await p.click('#redo');
    assert.equal((await wires())[0].to, 'R1.a');
    await p.click('#undo');
    await p.keyboard.down('Alt');
    await drag([63, 244], [24, 244]);
    await p.keyboard.up('Alt');
    assert.equal((await wires())[0].points.length, 4);
    await p.mouse.dblclick(...(await point(24, 244)));
    assert.equal((await wires())[0].points.length, 3);
    await click(117, 150);
    await click(75, 133);
    await p.keyboard.press('Backspace');
    await p.keyboard.press('Escape');
    assert.equal((await wires()).length, 3);
    // Aligned pins stay straight. Moving the resistor makes a two-corner automatic path.
    assert.equal((await wires())[1].points.length, 0);
    await drag([117, 185], [77, 175]);
    assert.equal((await wires())[1].from, 'R1.a');
    const shifted = (await wires())[1];
    assert.equal(shifted.auto, true);
    assert.equal(shifted.points.length, 2);
    assert.ok((await p.locator('[data-wire="1"] path').first().getAttribute('d')).includes('Q'));
    await p.click('#deselect');
    await p.click('#code');
    assert.match(await p.locator('#editor').innerText(), /points=/);
    await p.click('#apply');
    await p.waitForFunction(
      () =>
        document.getElementById('log').textContent.trim() === '' && !document.getElementById('notice').hidden,
      null,
      { timeout: 15000 },
    );
    assert.deepEqual((await wires())[0].points, [
      [117, 273],
      [63, 273],
      [63, 210],
    ]);
    await p.reload();
    await p.waitForSelector('#run');
    assert.equal(await p.locator('#links .wire').count(), 3);
    await p.click('#run');
    assert.ok(Number(await p.locator('[data-id=L1] .light').getAttribute('opacity')) > 0.1);
    console.log('Wiring, guides, handle drag, rewire, undo, direct links, Python and LED passed');
    assert.deepEqual(errors, []);
  } finally {
    await b.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});

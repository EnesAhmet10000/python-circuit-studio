import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const url = process.env.CF_URL || 'http://127.0.0.1:48173/';
const b = await chromium.launch({
  headless: true,
  ...(process.env.CF_CHROME ? { executablePath: process.env.CF_CHROME } : {}),
});
const errors = [];
function trace(p) {
  p.setDefaultTimeout(8000);
  p.on('pageerror', (e) => errors.push(e.message));
}
const xy = (p, point) =>
  p.locator('#world').evaluate((el, [x, y]) => {
    const { a, d, e, f } = el.getScreenCTM();
    return [a * x + e, d * y + f];
  }, point);
const snapshot = (p) => p.evaluate(() => JSON.parse(localStorage.cfDemo_nightDemo).project);
const points = async (p, i) => (await snapshot(p)).wires[i].points;
try {
  const mobile = await b.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  trace(mobile);
  await mobile.goto(url + '?demo=nightDemo');
  await mobile.waitForSelector('#run');
  const session = await mobile.context().newCDPSession(mobile);
  async function touchDrag(a, c, cancel = false) {
    const from = await xy(mobile, a),
      to = await xy(mobile, c);
    const touch = (type, list) =>
      session.send('Input.dispatchTouchEvent', { type: 'touch' + type, touchPoints: list });
    await touch('Start', [{ x: from[0], y: from[1] }]);
    for (let i = 1; i <= 8; i++)
      await touch('Move', [
        { x: from[0] + ((to[0] - from[0]) * i) / 8, y: from[1] + ((to[1] - from[1]) * i) / 8 },
      ]);
    await touch(cancel ? 'Cancel' : 'End', []);
    await mobile.waitForTimeout(120);
  }
  const orig = await snapshot(mobile);
  console.log('Before', JSON.stringify(orig.wires[3]), JSON.stringify(orig.wires[6]));
  await touchDrag([200, 134], [215, 86], true);
  assert.deepEqual(await snapshot(mobile), orig);
  await touchDrag([200, 134], [213, 86]);
  const shifted = await points(mobile, 3);
  console.log('After touch', shifted);
  assert.ok(shifted[1][1] === shifted[2][1] && Math.abs(shifted[1][1] - 86) < 3);
  await touchDrag([148, 244], [190, 269]);
  const vertical = await points(mobile, 6);
  assert.ok(vertical[1][0] === vertical[2][0] && Math.abs(vertical[1][0] - 190) < 3);
  const waitX = (x) =>
    mobile.waitForFunction(
      (x) => JSON.parse(localStorage.cfDemo_nightDemo).project.wires[6].points[1][0] === x,
      x,
    );
  await mobile.waitForTimeout(450);
  await mobile.tap('#undo');
  await waitX(148);
  assert.deepEqual(await points(mobile, 6), orig.wires[6].points);
  await mobile.tap('#redo');
  await waitX(vertical[1][0]);
  assert.deepEqual(await points(mobile, 6), vertical);
  await mobile.tap('#run');
  await mobile.tap('#night');
  await mobile.waitForSelector('[data-id=L1] .light[opacity="1"]');
  assert.equal(await mobile.locator('[data-id=L1] .light').getAttribute('opacity'), '1');
  await mobile.close();
  console.log('Touch drag, touch cancel, undo/redo and lamp passed');
  const p = await b.newPage({ viewport: { width: 1280, height: 820 } });
  trace(p);
  await p.goto(url + '?demo=nightDemo');
  await p.click('#parts');
  await p.waitForTimeout(300);
  const before = await snapshot(p);
  if (process.env.CF_FILM) {
    // Pointer overlay for the local screencast only.
    await p.evaluate(() => {
      const cursor = document.createElement('div');
      cursor.style.cssText =
        'position:fixed;top:-13px;left:-13px;width:26px;height:26px;z-index:5000;pointer-events:none;border-radius:50%;box-shadow:0 0 0 2px #fff,0 0 0 4px #6040db88;background:#5c46ff12';
      document.body.append(cursor);
      for (const ev of ['pointermove', 'pointerdown', 'pointerup'])
        window.addEventListener(ev, (e) => {
          cursor.style.transform = 'translate(' + e.clientX + 'px,' + e.clientY + 'px)';
          cursor.style.background = e.buttons ? '#643eff59' : '#5c46ff12';
        });
    });
  }
  let frames = [];
  async function capture(count = 1) {
    if (!process.env.CF_FILM) return;
    const img = await p.screenshot({ type: 'jpeg', quality: 94 });
    for (let i = 0; i < count; i++) frames.push(img);
  }
  let cursor = await xy(p, [204, 134]);
  const move = async (to, n) => {
    const [x, y] = cursor;
    for (let i = 1; i <= n; i++) {
      const k = 0.5 - 0.5 * Math.cos((i * Math.PI) / n);
      await p.mouse.move(x + (to[0] - x) * k, y + (to[1] - y) * k);
      await capture();
    }
    cursor = to;
  };
  const drag = async (a, c) => {
    await move(await xy(p, a), 12);
    await capture(11);
    await p.mouse.down();
    await capture(6);
    await move(await xy(p, c), 33);
    await capture(10);
    await p.mouse.up();
    await capture(9);
  };
  await drag([204, 134], [201, 90]);
  assert.deepEqual(await points(p, 3), [
    [299, 319],
    [299, 90],
    [107, 90],
  ]);
  await move(await xy(p, [148, 250]), 13);
  await p.screenshot({ path: 'design-lab/drag-051.png' });
  await drag([148, 250], [200, 245]);
  assert.deepEqual(await points(p, 6), [
    [462, 352],
    [200, 352],
    [200, 155],
  ]);
  await drag([320, 352], [320, 387]);
  assert.deepEqual(await points(p, 6), [
    [462, 387],
    [200, 387],
    [200, 155],
  ]);
  const after = await snapshot(p);
  assert.deepEqual(after.parts, before.parts);
  assert.deepEqual(
    after.wires.map((w) => [w.from, w.to, w.color]),
    before.wires.map((w) => [w.from, w.to, w.color]),
  );
  const press = async (id) => {
    const box = await p.locator('#' + id).boundingBox();
    await move([box.x + box.width / 2, box.y + box.height / 2], 16);
    await p.mouse.down();
    await capture(4);
    await p.mouse.up();
    await capture(8);
  };
  await press('run');
  await press('night');
  await p.waitForTimeout(330);
  await capture(30);
  assert.equal(await p.locator('[data-id=L1] .light').getAttribute('opacity'), '1');
  assert.deepEqual(errors, []);
  if (frames.length) {
    const video = spawnSync(
      'ffmpeg',
      [
        '-hide_banner',
        '-loglevel',
        'error',
        '-y',
        '-f',
        'image2pipe',
        '-framerate',
        '25',
        '-vcodec',
        'mjpeg',
        '-i',
        'pipe:0',
        '-an',
        '-c:v',
        'libx264',
        '-crf',
        '16',
        '-pix_fmt',
        'yuv420p',
        '-movflags',
        '+faststart',
        'dist/CircuitFlow-Wires-0.5.1.mp4',
      ],
      { input: Buffer.concat(frames), windowsHide: true },
    );
    assert.equal(video.status, 0, String(video.stderr));
    console.log('Frames:', frames.length);
  }
  console.log('Manual segment drag passed, unchanged terminals and lamp ON.');
} finally {
  await b.close();
}

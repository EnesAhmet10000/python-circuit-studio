import { chromium } from 'playwright';
import assert from 'node:assert/strict';
const browser = await chromium.launch({
  headless: true,
  ...(process.env.CF_CHROME ? { executablePath: process.env.CF_CHROME } : {}),
});
try {
  const p = await browser.newPage({ viewport: { width: 1400, height: 850 } });
  p.setDefaultTimeout(5000);
  const errors = [];
  p.on('pageerror', (err) => errors.push(err.message));
  const url = process.env.CF_URL || 'http://127.0.0.1:48173/';
  await p.addInitScript(() => {
    localStorage.cfLang = 'ar';
  });
  await p.goto(url + '?demo=soft-led');
  await p.waitForSelector('#run');
  // Like the recording, detach the board and keep six upright resistors and LEDs.
  await p.evaluate(() => {
    const state = JSON.parse(localStorage.cfSoftLedDemo);
    state.project.parts = state.project.parts.filter((q) => q.id !== 'B1');
    state.project.wires = [];
    state.project.parts.find((q) => q.id === 'R3').props.ohms = 330;
    localStorage.cfSoftLedDemo = JSON.stringify(state);
  });
  await p.reload();
  await p.waitForSelector('[data-id=R1]');
  const doc = () => p.evaluate(() => JSON.parse(localStorage.cfSoftLedDemo).project);
  const screen = (x, y) =>
    p.locator('#world').evaluate(
      (el, [x, y]) => {
        const point = new DOMPoint(x, y).matrixTransform(el.getScreenCTM());
        return [point.x, point.y];
      },
      [x, y],
    );
  const click = async (x, y) => p.mouse.click(...(await screen(x, y)));
  const move = async (x, y, steps = 1) => p.mouse.move(...(await screen(x, y)), { steps });
  const drag = async (a, b, cancel = false) => {
    await move(...a);
    await p.mouse.down();
    await move(...b, 6);
    if (cancel) await p.keyboard.press('Escape');
    await p.mouse.up();
  };
  const selection = () =>
    p
      .locator('[data-id] > rect[stroke-dasharray]')
      .evaluateAll((nodes) => nodes.map((el) => el.parentElement.dataset.id).sort());
  const initial = await doc();
  await click(79, 173);
  assert.deepEqual(await selection(), ['R1']);
  await p.keyboard.down('Shift');
  await click(121, 173);
  assert.deepEqual(await selection(), ['R1', 'R2']);
  await click(79, 173);
  assert.deepEqual(await selection(), ['R2']);
  await click(163, 138); // Shift-click on a pin selects its owner, without starting a wire.
  assert.deepEqual(await selection(), ['R2', 'R3']);
  await drag([55, 122], [320, 220], true);
  assert.deepEqual(await selection(), ['R2', 'R3']);
  assert.equal(await p.locator('#selectionBox').count(), 0);
  await p.keyboard.up('Shift');
  await p.keyboard.press('Escape');
  await p.click('#in');
  const transform = () => p.locator('#world').getAttribute('transform');
  const start = await transform();
  await p.keyboard.down('Shift');
  await move(314, 226);
  await p.mouse.down();
  await move(57, 122, 8);
  assert.ok(await p.locator('#selectionBox').isVisible());
  if (process.env.CF_PREVIEW) await p.screenshot({ path: 'design-lab/select-box.png' });
  await p.mouse.up();
  await p.keyboard.up('Shift');
  const six = ['R1', 'R2', 'R3', 'R4', 'R5', 'R6'];
  assert.deepEqual(await selection(), six);
  assert.equal(await transform(), start);
  assert.deepEqual(await doc(), initial);
  const ohms = p.locator('#inspector [data-field=ohms] input');
  assert.equal(await ohms.inputValue(), '');
  assert.equal(await ohms.getAttribute('placeholder'), 'قيم مختلفة');
  await ohms.fill('0');
  await ohms.press('Tab');
  assert.deepEqual(await doc(), initial);
  await ohms.fill('470');
  await ohms.press('Tab');
  const updated = await doc();
  assert.deepEqual(
    updated.parts.filter((q) => q.type === 'resistor').map((q) => q.props.ohms),
    Array(6).fill(470),
  );
  assert.deepEqual(
    updated.parts.filter((q) => q.type !== 'resistor'),
    initial.parts.filter((q) => q.type !== 'resistor'),
  );
  assert.deepEqual(await selection(), six);
  await p.click('#undo');
  assert.deepEqual(await doc(), initial);
  await p.click('#redo');
  assert.deepEqual(await doc(), updated);
  await p.click('#multi');
  await drag([56, 54], [315, 220]);
  assert.equal((await selection()).length, 12);
  if (process.env.CF_PREVIEW) {
    await p.evaluate(() => document.fonts.ready);
    await p.waitForFunction(() => document.querySelector('#notice').hidden);
    await p.screenshot({ path: 'design-lab/select-group.png' });
  }
  await p.locator('#inspector [data-field=color] select').selectOption('green');
  assert.equal((await doc()).parts.filter((q) => q.props.color === 'green').length, 6);
  await p.click('#select');
  assert.equal((await selection()).length, 12);
  const beforeMove = await doc();
  await drag([121, 173], [159, 223], true);
  assert.deepEqual(await doc(), beforeMove);
  await drag([121, 173], [159, 223]);
  const moved = await doc();
  for (const q of beforeMove.parts) {
    const other = moved.parts.find((v) => v.id === q.id);
    if (['resistor', 'led'].includes(q.type)) {
      assert.ok(Math.abs(other.x - q.x - 38) <= 1);
      assert.ok(Math.abs(other.y - q.y - 50) <= 1);
    } else assert.deepEqual(other, q);
  }
  await p.click('#rotate');
  assert.equal((await doc()).parts.find((v) => v.id === 'R1').props.rotation, 180);
  assert.equal((await doc()).parts.find((v) => v.id === 'L1').props.rotation, 90);
  await p.keyboard.press('Delete');
  assert.deepEqual(
    (await doc()).parts.map((q) => q.id),
    ['U1', 'S1'],
  );
  await p.click('#undo');
  await p.click('#undo');
  assert.deepEqual(await doc(), moved);
  await p.click('#undo');
  assert.deepEqual(await doc(), beforeMove);
  await p.click('#guide');
  assert.ok(await p.locator('#quickGuide').isVisible());
  if (process.env.CF_PREVIEW) await p.screenshot({ path: 'design-lab/quick-guide.png' });
  await p.keyboard.press('Escape');
  await p.waitForSelector('#quickGuide', { state: 'detached' });
  // Keep manual corners with the moved pair, and remove only wires of deleted parts.
  await p.evaluate(() => {
    const state = JSON.parse(localStorage.cfSoftLedDemo);
    state.project.wires = [
      {
        from: 'R1.a',
        to: 'R2.a',
        points: [
          [79, 120],
          [121, 120],
        ],
        auto: false,
      },
      {
        from: 'R1.b',
        to: 'R3.b',
        points: [
          [79, 260],
          [163, 260],
        ],
        auto: false,
      },
      {
        from: 'R4.a',
        to: 'R5.a',
        points: [
          [205, 120],
          [247, 120],
        ],
        auto: false,
      },
    ];
    localStorage.cfSoftLedDemo = JSON.stringify(state);
  });
  await p.reload();
  await p.waitForSelector('[data-id=R1]');
  const wired = await doc();
  await click(79, 173);
  await p.keyboard.down('Control');
  await click(121, 173);
  await p.keyboard.up('Control');
  await drag([121, 173], [136, 188]);
  const relocated = await doc();
  assert.deepEqual(relocated.wires[0].points, [
    [94, 135],
    [136, 135],
  ]);
  assert.deepEqual(relocated.wires[2], wired.wires[2]);
  await p.click('#del');
  assert.deepEqual((await doc()).wires, [wired.wires[2]]);
  await p.click('#undo');
  await p.click('#undo');
  assert.deepEqual(await doc(), wired);
  await p.evaluate(() => localStorage.removeItem('cfSoftLedDemo'));
  await p.reload();
  await p.waitForSelector('[data-id=B1]');
  await p.keyboard.down('Shift');
  await drag([45, 125], [319, 219]);
  await p.keyboard.up('Shift');
  assert.deepEqual(await selection(), six);
  if (process.env.CF_PREVIEW) await p.screenshot({ path: 'design-lab/board-selection.png' });
  const mounted = await doc();
  await drag([121, 173], [163, 173]);
  const slid = await doc();
  assert.equal(slid.parts.find((q) => q.id === 'R1').x, 83);
  assert.equal(slid.parts.find((q) => q.id === 'R6').x, 293);
  await p.click('#undo');
  assert.deepEqual(await doc(), mounted);
  await p.click('#run');
  assert.equal(await p.locator('#multi').isDisabled(), true);
  await p.click('#run');
  await p.click('#hand');
  const originalView = await transform();
  await drag([150, 342], [202, 356]);
  assert.notEqual(await transform(), originalView);
  console.log('Multi-select, group properties, movement, rotation, wiring, undo, mounting and pan passed');
  const touch = await browser.newPage({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
  });
  touch.on('pageerror', (err) => errors.push(err.message));
  await touch.goto(url + '?demo=soft-led');
  await touch.waitForSelector('#run');
  await touch.tap('#multi');
  const tap = async (id) => {
    const el = touch.locator('[data-id="' + id + '"] .physical');
    const { x, y, width, height } = await el.boundingBox();
    await touch.touchscreen.tap(x + width / 2, y + height / 2);
  };
  await tap('R1');
  await tap('R2');
  await touch.waitForSelector('[data-group=resistor]');
  await touch.tap('#groupMove');
  assert.equal(await touch.locator('[data-id] > rect[stroke-dasharray]').count(), 2);
  if (process.env.CF_PREVIEW) await touch.screenshot({ path: 'design-lab/group-mobile.png' });
  await touch.tap('#guide');
  await touch.waitForSelector('#quickGuide');
  await touch.tap('#guideClose');
  await touch.goto(url + '?demo=nightDemo');
  await touch.waitForSelector('#run');
  for (const [lang, title] of [
    ['tr', 'Hızlı rehber'],
    ['ar', 'دليل سريع'],
    ['en', 'Quick guide'],
  ]) {
    await touch.tap('#lang');
    await touch.tap('#l-' + lang);
    await touch.tap('#guide');
    assert.equal(await touch.locator('#guideTitle').innerText(), title);
    if (process.env.CF_PREVIEW && lang === 'tr')
      await touch.screenshot({ path: 'design-lab/guide-mobile.png' });
    await touch.tap('#guideClose');
    for (const width of [320, 390, 768, 1024, 1280]) {
      await touch.setViewportSize({ width, height: 824 });
      await touch.evaluate(() => document.fonts.ready);
      const overflow = await touch.evaluate(() => {
        const bounds = (s) => document.querySelector(s).getBoundingClientRect();
        return {
          tools:
            bounds('#tools').right > bounds('#work').right ||
            bounds('#tools').left < 0 ||
            document.querySelector('#tools').scrollWidth > document.querySelector('#tools').clientWidth + 1,
          zoom: bounds('#zoom').right > bounds('#consoleBtn').left,
        };
      });
      if (process.env.CF_PREVIEW && (width === 320 || width === 1280))
        await touch.screenshot({ path: 'design-lab/controls-' + lang + width + '.png' });
      assert.deepEqual(overflow, { tools: false, zoom: false }, lang + ' at ' + width);
    }
    await touch.setViewportSize({ width: 390, height: 844 });
  }
  console.log('Touch selection, quick guide and toolbar widths passed');
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}

'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
global.window = global;
for (const file of [
  'controllers',
  'steppers',
  'ports',
  'i2c',
  'smart-sensors',
  'boards',
  'parts',
  'extra',
  'discretes',
  'modules',
  'displays',
  'instruments',
  'lab',
  'logic',
  'catalog',
  'geometry',
  'engine',
  'examples',
])
  require('../circuitflow/web/' + file);
const G = CFGeometry;
const part = (type, id, x, y, rotation = 0) => ({ type, id, x, y, props: { rotation } });
const wire = (from, to) => ({ from, to });
const board = part('breadboard', 'B', 0, 0);
const layout = (parts = [board], wires = []) => G.boardLayout({ parts, wires });
test('native strips partition all 420 holes exactly once', () => {
  const map = layout();
  assert.equal(map.positions.size, 420);
  assert.equal(map.strips.size, 420);
  assert.equal(new Set(map.strips.values()).size, 64);
  for (const [hole, strip] of map.strips) {
    assert.ok(strip.includes(hole));
    assert.ok(strip.every((k) => map.positions.has(k)));
    assert.deepEqual(map.connected(hole), [strip]);
  }
});
test('meter and preview agree for both strips and all rail extremes', () => {
  const p = {
    parts: [board, { ...part('battery', 'V', 580, 30), props: { volts: 5 } }],
    wires: [wire('V.pos', 'B.a3'), wire('V.neg', 'B.f3'), wire('B.e3', 'B.tp1'), wire('B.j3', 'B.bn1')],
  };
  const map = G.boardLayout(p),
    r = CFEngine.solve(G.expanded(p));
  for (const [pin, volts] of [
    ['B.c3', 5],
    ['B.g3', 0],
  ]) {
    const group = map.connected(pin).flat();
    assert.equal(group.length, 35);
    for (const name of group) assert.ok(Math.abs(r.volts[name] - volts) < 1e-6);
  }
  assert.equal(map.connected('B.tn1').flat().length, 30);
  assert.equal(map.connected('B.bp1').flat().length, 30);
});
for (const rotation of [0, 90, 180, 270]) {
  test('rotated board ' + rotation + '° snaps both LED leads and resolves the actual circuit pins', () => {
    const b = part('breadboard', 'B', 0.12, -0.33, rotation),
      map = layout([b]);
    const [x, y] = map.positions.get('B.c14'),
      q = part('led', 'L', 0, 0, rotation);
    const [a, c] = G.pins(q)[0][1];
    q.x = x - a + 4;
    q.y = y - c - 3;
    const fit = map.snap(q);
    assert.deepEqual(
      fit.hits.map((h) => h.hole),
      ['B.c14', 'B.c15'],
    );
    q.x = fit.x;
    q.y = fit.y;
    const p = G.expanded({ parts: [q, b], wires: [] });
    assert.deepEqual(
      p.wires.map((w) => w.to),
      ['B.c14', 'B.c15'],
    );
    assert.equal(layout([b, q]).placed.size, 2);
  });
}
test('two legs align across the centre trench even if one is closer to an isolated hole', () => {
  const map = layout();
  const q = part('resistor', 'R', 181, 163, 90);
  const fit = map.snap(q);
  assert.deepEqual(
    fit.hits.map((h) => h.hole),
    ['B.e14', 'B.h14'],
  );
  assert.notEqual(map.connected('B.e14'), map.connected('B.h14'));
  const button = map.snap(part('button', 'S', 193, 124, 90));
  assert.deepEqual(
    button.hits.map((h) => h.hole),
    ['B.e14', 'B.f14'],
  );
});
test('resistor, transistor and RGB use distinct available holes on a strip row', () => {
  const map = layout();
  for (const type of [
    'resistor',
    'rgb',
    'npn',
    'switch',
    'electrolytic',
    'diode',
    'capacitor',
    'pot',
    'fuse',
  ]) {
    const q = part(type, 'X', 0, 0);
    const [x, y] = G.pins(q)[0][1];
    q.x = 108 - x;
    q.y = 108 - y;
    const fit = map.snap(q);
    assert.equal(fit.partial, false, type);
    assert.equal(fit.hits[0].hole, 'B.c6', type);
    assert.equal(new Set(fit.hits.map((h) => h.hole)).size, G.pins(q).length);
  }
});
test('mounted components occupy holes, but do not obstruct their own move', () => {
  const q = part('led', 'L', 202, 45),
    project = { parts: [board, q], wires: [] };
  const map = G.boardLayout(project);
  assert.equal(map.snap({ ...q, id: 'Y' }).blocked, true);
  assert.equal(G.boardLayout(project, q).snap(q).blocked, false);
  assert.equal(map.snap({ ...q, y: 59 }).blocked, false);
  assert.equal(map.snap({ ...q, x: 900 }), null);
  assert.equal(map.snap(board), null);
  assert.equal(map.snap(part('uno', 'U', 0, 0)), null);
});
test('wire tails occupy only their physical holes', () => {
  const map = layout([board], [wire('B.c14', 'B.c20')]);
  assert.equal(map.snap(part('led', 'L', 202, 45)).blocked, true);
  assert.equal(map.snap(part('led', 'L', 202, 59)).blocked, false);
  assert.equal(map.connected('B.b14').flat().length, 10);
});
test('a direct jumper connects two boards, not the matching row numbers of other boards', () => {
  const map = layout([board, part('breadboard', 'C', 600, 0)], [wire('B.a10', 'C.f2')]);
  assert.equal(map.connected('B.c10').flat().length, 10);
  assert.ok(map.connected('B.d10').flat().includes('C.j2'));
  assert.ok(!map.connected('B.e10').flat().includes('C.e10'));
  assert.equal(map.snap(part('led', 'L', 802, 45)).hits[0].hole, 'C.c14');
});
test('mount demo powers only a correctly oriented LED and removes stale contacts', () => {
  const p = G.normal(CFExample('mountDemo')),
    led = p.parts.find((q) => q.id === 'L1');
  const solve = () => CFEngine.solve(G.expanded(p));
  assert.equal(solve().brightness.L1, 0);
  Object.assign(led, { x: 202, y: 45 });
  assert.ok(solve().brightness.L1 > 0.1);
  assert.equal(p.wires.length, 4);
  assert.equal(G.boardLayout(p).connected('L1.k').flat().length, 35);
  led.x -= 14;
  assert.equal(solve().brightness.L1, 0);
  led.x = 800;
  assert.equal(G.boardLayout(p).placed.has('L1.a'), false);
  assert.equal(
    G.expanded(p).wires.some((w) => w.from === 'L1.a'),
    false,
  );
});

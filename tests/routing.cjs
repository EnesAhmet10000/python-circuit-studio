const test = require('node:test'),
  assert = require('node:assert/strict');
global.window = global;
for (const n of [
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
  'routing',
])
  require('../circuitflow/web/' + n);
const G = CFGeometry;
const scene = () => G.normal(CFExample('nightDemo'));
function segments(p) {
  const pins = new Map(p.parts.flatMap(G.pins));
  return p.wires.flatMap((w, index) => {
    const pts = [pins.get(w.from), ...w.points, pins.get(w.to)];
    return pts.slice(1).map(([x, y], i) => {
      const [u, v] = pts[i];
      assert.ok((x === u) !== (y === v), 'nonzero orthogonal segment');
      return {
        index,
        l: Math.min(x, u),
        r: Math.max(x, u),
        t: Math.min(y, v),
        b: Math.max(y, v),
        h: y === v,
      };
    });
  });
}
test('night light wires have no shared runs, are repeatable and leave the circuit intact', () => {
  const p = scene(),
    source = G.python(p);
  assert.equal(CFRoute(p), 0);
  const lines = segments(p);
  let crossings = 0;
  for (const a of lines)
    for (const b of lines) {
      if (a.index >= b.index) continue;
      const x = Math.min(a.r, b.r) - Math.max(a.l, b.l),
        y = Math.min(a.b, b.b) - Math.max(a.t, b.t);
      if (a.h === b.h) assert.ok(x < 0 || y < 0 || x + y === 0, JSON.stringify([a, b]));
      else if (x === 0 && y === 0) {
        const v = a.h ? b : a,
          h = a.h ? a : b;
        if (v.l > h.l && v.l < h.r && h.t > v.t && h.t < v.b) crossings++;
      }
    }
  assert.ok(crossings <= 1, 'only an isolated crossing permitted');
  assert.equal(G.python(p), source);
  const first = structuredClone(p);
  CFRoute(p);
  assert.deepEqual(p, first);
  assert.deepEqual(G.normal(p), p);
});
test('temperature-independent light threshold in nightDemo matches before and after routing', () => {
  const p = scene();
  for (const lux of [200, 13, 14, 1, 1000, 0]) {
    p.parts.find((q) => q.type === 'ldr').props.lux = lux;
    const solved = () => CFEngine.solve(G.expanded(p), {});
    const direct = solved();
    assert.equal(CFRoute(p, true), 0);
    const routed = solved();
    assert.deepEqual(routed.currents, direct.currents);
    assert.deepEqual(routed.warnings, []);
    assert.equal(routed.brightness.L1 > 0.5, lux <= 13);
  }
});
test('bypass a rotated package, remove the detour when the package moves', () => {
  const p = G.normal({
    parts: [
      { id: 'A', type: 'resistor', x: 0, y: 80 },
      { id: 'B', type: 'resistor', x: 320, y: 80 },
      { id: 'Q', type: 'resistor', x: 140, y: 80, props: { rotation: 90 } },
    ],
    wires: [{ from: 'A.b', to: 'B.a', auto: true }],
  });
  assert.equal(CFRoute(p), 0);
  assert.ok(p.wires[0].points.length >= 2);
  for (const s of segments(p)) assert.ok(s.r < 168 || s.l > 188 || s.b < 52 || s.t > 128);
  p.parts[2].y += 200;
  assert.equal(CFRoute(p), 0);
  assert.deepEqual(p.wires[0].points, []);
});
test('manual paths and breadboard anchors remain editable', () => {
  const p = G.normal(CFExample('mountDemo'));
  const original = structuredClone(p.wires);
  CFRoute(p);
  assert.deepEqual(p.wires, original);
  const pins = p.wires.map((w) => [w.from, w.to]);
  CFRoute(p, true);
  assert.deepEqual(
    p.wires.map((w) => [w.from, w.to]),
    pins,
  );
  const lamp = scene();
  lamp.wires[0].auto = false;
  lamp.wires[0].points = [
    [65, -80],
    [218, -80],
    [218, 50],
  ];
  const manual = structuredClone(lamp.wires[0]);
  CFRoute(lamp);
  assert.deepEqual(lamp.wires[0], manual);
  assert.match(G.python(lamp), /points=\[\[65,-80/);
  lamp.wires[0].points = [];
  assert.match(G.python(lamp), /points=\[\]/);
});
test('dense or blocked ports are reported without losing any wires', () => {
  const p = G.normal({
    parts: [
      { id: 'A', type: 'resistor', x: 0, y: 0 },
      { id: 'B', type: 'resistor', x: 300, y: 0 },
      { id: 'V', type: 'battery', x: 20, y: -55 },
    ],
    wires: [{ from: 'A.b', to: 'B.a', points: [[145, 40]] }],
  });
  const old = structuredClone(p);
  assert.equal(CFRoute(p, true), 1);
  assert.deepEqual(p, old);
});

test('routing one wire preserves every other route and the electrical netlist', () => {
  const p = scene();
  CFRoute(p);
  const selected = p.wires[3];
  p.wires[6].auto = false;
  p.wires[6].points[1][0] = p.wires[6].points[2][0] = 200;
  selected.auto = false;
  selected.points = [[70, -220]];
  const original = structuredClone(p);
  const currents = () => CFEngine.solve(G.expanded(p), {}).currents;
  const baseline = currents();
  assert.equal(CFRoute(p, false, selected), 0);
  assert.equal(selected.auto, true);
  assert.notDeepEqual(selected.points, original.wires[3].points);
  segments(p);
  assert.deepEqual(currents(), baseline);
  original.wires[3].points = selected.points;
  original.wires[3].auto = true;
  assert.deepEqual(p, original);
  assert.equal(CFRoute(p, false, {}), 1);
  assert.deepEqual(p, original);
});
test('single-wire failure keeps the manual path and mode', () => {
  const p = G.normal({
    parts: [
      { id: 'A', type: 'resistor', x: 0, y: 0 },
      { id: 'B', type: 'resistor', x: 300, y: 0 },
      { id: 'V', type: 'battery', x: 20, y: -55 },
    ],
    wires: [{ from: 'A.b', to: 'B.a', auto: false, points: [[145, 40]] }],
  });
  const before = structuredClone(p);
  assert.equal(CFRoute(p, false, p.wires[0]), 1);
  assert.deepEqual(p, before);
});

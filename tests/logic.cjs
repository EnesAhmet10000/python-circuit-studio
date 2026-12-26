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
const make = (type, id = 'X', props = {}) => ({ id, type, props });
const link = (from, to) => ({ from, to });
const supply = make('battery', 'B', { volts: 5 });
const power = (id) => [link(id + '.vcc', 'B.pos'), link(id + '.gnd', 'B.neg')];
function frame(type, n = 0, memory = {}, powered = true) {
  const { inputs } = CFLogic.specs[type];
  const wires = powered ? power('X') : [link('X.gnd', 'B.neg')];
  inputs.forEach((pin, i) => wires.push(link('X.' + pin, n & (1 << i) ? 'B.pos' : 'B.neg')));
  const snap = CFEngine.solve({ parts: [supply, make(type)], wires }, {}, { memory });
  assert.deepEqual(snap.warnings, [], type);
  return snap;
}
function read(s, type) {
  return CFLogic.specs[type].outputs.reduce((v, pin, i) => v | ((s.volts['X.' + pin] > 2.5 ? 1 : 0) << i), 0);
}
const truth = {
  and_gate: (n) => +(n === 3),
  or_gate: (n) => +(n > 0),
  nand_gate: (n) => +(n !== 3),
  nor_gate: (n) => +(n === 0),
  xor_gate: (n) => +(n === 1 || n === 2),
  xnor_gate: (n) => +(n === 0 || n === 3),
  inverter: (n) => 1 - n,
  buffer_gate: (n) => n,
  majority: (n) => +[3, 5, 6, 7].includes(n),
  tristate: (n) => +(n === 3),
  mux2: (n) => (n >> (n >> 2)) & 1,
  mux4: (n) => (n >> (n >> 4)) & 1,
  demux: (n) => (n & 1) << (n >> 1),
  decoder: (n) => 1 << n,
  decoder3: (n) => 1 << n,
  encoder: (n) => (n ? 4 + Math.floor(Math.log2(n)) : 0),
  bcd7: (n) => [63, 6, 91, 79, 102, 109, 125, 7, 127, 111][n] || 0,
  half_adder: (n) => (n & 1) + (n >> 1),
  full_adder: (n) => (n & 1) + ((n >> 1) & 1) + (n >> 2),
  adder4: (n) => (n & 15) + ((n >> 4) & 15) + (n >> 8),
  compare2: (n) => 1 << (1 + Math.sign((n & 3) - (n >> 2))),
  comparator: (n) => +(n === 1),
  adc4: (n) => n * 15,
  half_sub: (n) => ((n & 1) - (n >> 1)) & 3,
  full_sub: (n) => ((n & 1) - ((n >> 1) & 1) - (n >> 2)) & 3,
  mul2: (n) => (n & 3) * (n >> 2),
  bin_gray: (n) => [0, 1, 3, 2, 6, 7, 5, 4, 12, 13, 15, 14, 10, 11, 9, 8][n],
  gray_bin: (n) => [0, 1, 3, 2, 6, 7, 5, 4, 12, 13, 15, 14, 10, 11, 9, 8].indexOf(n),
  parity8: (n) => (n.toString(2).split('1').length % 2 ? 2 : 1),
  window_comp: (n) => ([0, 4, 6, 7].includes(n) ? 1 : 0),
};
for (const [key, expected] of Object.entries(truth))
  test(key + ' complete powered truth table', () => {
    for (let n = 0; n < 2 ** CFLogic.specs[key].inputs.length; n++)
      assert.equal(read(frame(key, n), key), expected(n), key + ' ' + n);
  });
test('DAC outputs actual voltage for every code, ADC responds to an intermediate voltage', () => {
  for (let n = 0; n < 16; n++) assert.ok(Math.abs(frame('dac4', n).volts['X.out'] - (5 * n) / 15) < 0.002);
  const s = CFEngine.solve({
    parts: [supply, make('adc4'), make('battery', 'A', { volts: 2.1 })],
    wires: [...power('X'), link('A.neg', 'B.neg'), link('A.pos', 'X.vin')],
  });
  assert.equal(read(s, 'adc4'), 6);
});
test('all gates release output with no supply, tri-state honors enable', () => {
  for (const [type, spec] of Object.entries(CFLogic.specs)) {
    const r = frame(type, 0, {}, false);
    assert.equal(r.states.X.powered, false, type);
    for (const pin of spec.outputs) assert.ok(Math.abs(r.volts['X.' + pin]) < 0.001, type);
  }
  const r = CFEngine.solve({
    parts: [supply, make('tristate'), make('resistor', 'R', { ohms: 4700 })],
    wires: [...power('X'), link('R.a', 'B.pos'), link('R.b', 'X.y')],
  });
  assert.ok(r.volts['X.y'] > 4.9);
});
for (const [type, codes, values] of [
  ['updown', [5, 5, 4, 5, 6, 7, 6, 7, 6, 7, 0, 1, 8], [1, 1, 1, 2, 2, 1, 1, 0, 0, 15, 15, 15, 0]],
  ['register4', [37, 53, 51, 35, 51, 0, 16, 64], [0, 5, 5, 5, 3, 3, 3, 0]],
  ['sr_latch', [1, 0, 2, 0, 3], [1, 1, 0, 0, 0]],
  ['d_latch', [1, 3, 0, 2, 7], [0, 1, 1, 0, 0]],
  ['dff', [1, 3, 2, 0, 2, 3, 7], [0, 1, 1, 1, 0, 0, 0]],
  ['tff', [1, 3, 3, 1, 3, 1, 3, 4], [0, 1, 1, 1, 0, 0, 1, 0]],
  ['jkff', [1, 5, 0, 6, 3, 7, 3, 7, 8], [0, 1, 1, 0, 0, 1, 1, 0, 0]],
  ['counter4', [0, 1, 1, 0, 1, 0, 1, 3], [0, 1, 1, 1, 2, 2, 3, 0]],
  ['decade', [0, 1, 0, 1, 0, 1, 3], [1, 2, 2, 4, 4, 8, 1]],
  ['shift8', [1, 3, 0, 2, 1, 3, 7], [0, 1, 1, 2, 2, 5, 0]],
]) {
  test(type + ' state transitions through powered pins', () => {
    const m = {};
    for (let i = 0; i < codes.length; i++) {
      const result = frame(type, codes[i], m),
        val = read(result, type);
      if (CFLogic.specs[type].outputs.includes('nq')) assert.equal(val, values[i] ? 1 : 2);
      else assert.equal(val, values[i]);
    }
  });
}
test('Schmitt hysteresis holds between the two thresholds', () => {
  const memory = {};
  for (const [v, expected] of [
    [1, 0],
    [2.5, 0],
    [4, 1],
    [2.5, 1],
    [1, 0],
  ]) {
    const s = CFEngine.solve(
      {
        parts: [supply, make('schmitt'), make('battery', 'A', { volts: v })],
        wires: [...power('X'), link('A.neg', 'B.neg'), link('A.pos', 'X.a')],
      },
      {},
      { memory },
    );
    assert.equal(read(s, 'schmitt'), expected);
  }
});
test('simultaneous rising edges sample previous outputs, including inverted feedback', () => {
  const memory = {};
  for (const [high, x, y, z] of [
    [0, 0, 0, 0],
    [1, 1, 0, 1],
    [1, 1, 0, 1],
    [0, 1, 0, 1],
    [1, 1, 1, 0],
  ]) {
    const ids = ['X', 'Y', 'Z'];
    const s = CFEngine.solve(
      {
        parts: [supply, ...ids.map((i) => make('dff', i))],
        wires: [
          ...ids.flatMap((i) => [...power(i), link(i + '.clk', high ? 'B.pos' : 'B.neg')]),
          link('X.d', 'B.pos'),
          link('Y.d', 'X.q'),
          link('Z.d', 'Z.nq'),
        ],
      },
      {},
      { memory },
    );
    assert.deepEqual(
      ids.map((id) => +(s.volts[id + '.q'] > 2.5)),
      [x, y, z],
    );
    assert.deepEqual(s.warnings, []);
  }
});
test('all catalog models render, serialize, expose all contacts and solve without fallbacks', () => {
  const types = Object.keys(CFGeometry.models);
  assert.equal(types.length, 382);
  assert.deepEqual(new Set(Object.values(CFCatalog.groups).flat()), new Set(types));
  for (const type of types) {
    const doc = CFGeometry.normal({ parts: [make(type)], wires: [] });
    const q = doc.parts[0],
      [w, h, pins] = CFGeometry.models[type];
    const result = CFEngine.solve(CFGeometry.expanded(doc));
    assert.deepEqual(result.warnings, [], type);
    assert.ok(CFGeometry.python(doc).includes('c.' + type + '('));
    for (const [x, y] of Object.values(pins)) assert.ok(x >= 0 && x <= w && y >= 0 && y <= h, type);
    const lib = CFCatalog.libraries[type];
    if (!lib) continue;
    const svg = lib.art(q, 'test', result.states.X || {}, 100);
    assert.ok(svg.length > 120, type);
    assert.doesNotMatch(svg, /undefined|NaN|Infinity/);
    assert.equal(CFCatalog.titles[type].split('|').length, 3, type);
    for (const pin of Object.keys(pins))
      assert.ok(Number.isFinite(result.volts['X.' + pin]), type + '.' + pin);
  }
});
test('new examples react to live inputs, clock and capacitor history', () => {
  for (const demo of ['cooling', 'motionDemo', 'chargeDemo', 'counterDemo']) {
    const p = CFGeometry.expanded(CFExample(demo)),
      memory = {};
    const sample = (timeMs, outputs = {}) => CFEngine.solve(p, outputs, { timeMs, memory });
    if (demo === 'cooling') {
      const uno = CFEngine.compile(p.sketch);
      let time = 0;
      for (const [temp, run] of [
        [20, false],
        [35, true],
        [29, true],
        [23, false],
      ]) {
        p.parts.find((x) => x.id === 'T1').props.celsius = temp;
        const a = sample(time).volts['U1.A0'];
        const s = sample(time, uno.step(time, { A0: a }).outputs);
        assert.equal(s.states.F1.active, run);
        assert.deepEqual(s.warnings, []);
        time += 150;
      }
    } else if (demo === 'motionDemo') {
      assert.ok(sample(0).brightness.L1 > 0.5);
      p.parts.find((q) => q.id === 'P1').props.motion = false;
      assert.equal(sample(100).brightness.L1, 0);
    } else if (demo === 'counterDemo') {
      for (let i = 0; i < 34; i++) {
        const s = sample(i * 500);
        for (let j = 0; j < 4; j++)
          assert.equal(s.brightness['L' + (j + 1)] > 0.1, !!(((i >> 1) + 1) & (1 << j)));
      }
    } else {
      assert.ok(sample(0).states.C1.value < 0.001);
      for (let i = 1; i < 100; i++) sample(i * 47);
      assert.ok(Math.abs(sample(4700).states.C1.value - 3.16) < 0.02);
    }
  }
});
test('scope shows raw square wave and capacitor response, evicts old samples', () => {
  const p = CFGeometry.expanded(CFExample('scopeDemo')),
    memory = {};
  let history = [];
  for (let t = 0; t <= 22000; t += 20) {
    const f = CFEngine.solve(p, {}, { memory, timeMs: t }),
      channels = f.states.M1.channels;
    assert.deepEqual(f.warnings, []);
    if (t === 0) {
      assert.ok(channels[0] > 4.7);
      assert.ok(channels[1] < 0.001);
    }
    if (t === 500) {
      assert.ok(channels[0] < 0.3);
      assert.ok(channels[1] > 3.9);
    }
    history = CFInstruments.record(history, t, channels);
  }
  assert.equal(history.length, 1001);
  assert.equal(history[0][0], 2000);
  const path = (i) => CFInstruments.trace(history, i, 22000, 4000, 6);
  assert.notEqual(path(1), path(2));
  assert.equal(path(1).split('L').length, 201);
});
test('legacy supply packages, light bar, bulb, trimmer and buzzer respond under load', () => {
  for (const name of ['aa', 'coin', 'battery', 'supply']) {
    const p = {
      parts: [
        make(name, 'B', { volts: 3 }),
        make('toggle', 'S', { closed: true }),
        make('lamp', 'A'),
        make('buzzer', 'Z'),
        make('trim', 'P', { value: 25 }),
        make('bar', 'L'),
        make('resistor', 'R', { ohms: 220 }),
      ],
      wires: [
        'B.pos S.a',
        'S.b A.a',
        'S.b Z.pos',
        'S.b P.a',
        'S.b R.a',
        'R.b L.a',
        'A.b B.neg',
        'Z.neg B.neg',
        'P.b B.neg',
        'L.k B.neg',
      ].map((w) => link(...w.split(' '))),
    };
    const active = CFEngine.solve(CFGeometry.expanded(p));
    assert.ok(active.currents.B > 0.04);
    assert.ok(Math.abs(active.volts['P.w'] - 0.75) < 0.002);
    for (const id of ['A', 'Z', 'L']) assert.ok(active.brightness[id] > 0.1, id);
    p.parts[1].props.closed = false;
    const idle = CFEngine.solve(CFGeometry.expanded(p));
    for (const id of ['A', 'Z', 'L']) assert.ok(idle.brightness[id] < 0.001);
  }
});

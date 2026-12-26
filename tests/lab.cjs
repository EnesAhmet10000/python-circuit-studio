'use strict';
const test = require('node:test'),
  assert = require('node:assert/strict');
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
  'audio',
  'examples',
])
  require('../circuitflow/web/' + file);
const part = (type, id = 'X', props = {}) => ({ type, id, props });
const supply = part('battery', 'B', { volts: 5 });
const wire = (from, to) => ({ from, to });
const net = (parts, wires = []) => CFGeometry.expanded({ parts, wires });
const near = (actual, expected, tolerance = 0.001) =>
  assert.ok(Math.abs(actual - expected) < tolerance, actual + ' != ' + expected);
const supplyPins = [wire('X.vcc', 'B.pos'), wire('X.gnd', 'B.neg')];
const demo = (id) => CFGeometry.expanded(CFExample(id));
const drive = (project, outputs = {}) => CFEngine.solve(project, outputs);
function run(project) {
  const vm = CFEngine.compile(project.sketch),
    memory = {};
  return (timeMs) => {
    const state = vm.step(timeMs, CFEngine.inputReader(project, 'U1', timeMs, memory));
    const frame = CFEngine.solve(project, state.outputs, { timeMs, memory });
    assert.deepEqual(frame.warnings, []);
    return { ...frame, ...state };
  };
}
for (const [type, k, max, reverse] of [
  ['co2', 'carbon', 5000],
  ['ph_sensor', 'acidity', 14],
  ['conductivity', 'ec', 20],
  ['turbidity', 'ntu', 1000, true],
  ['wind', 'speed', 50],
]) {
  for (const pct of [0, 0.25, 0.5, 0.75, 1]) {
    test(type + ' ' + pct * 100 + '% open and loaded', () => {
      const p = part(type, 'X', { [k]: pct * max });
      const ideal = (reverse ? 1 - pct : pct) * 5;
      const s = drive(net([p, supply], supplyPins));
      near(s.volts['X.out'], ideal);
      assert.equal(s.states.X.powered, true);
      const load = drive(
        net(
          [p, supply, part('resistor', 'R', { ohms: 1000 })],
          [...supplyPins, wire('X.out', 'R.a'), wire('X.gnd', 'R.b')],
        ),
      );
      near(load.volts['X.out'], ideal / 1.1);
      near(load.currents.B, 0.002 + ideal / 1100, 0.00001);
    });
  }
  test(type + ' rejects out-of-range values', () => {
    for (const v of [-0.1, max + 0.1, NaN, Infinity, '1'])
      assert.throws(() => net([part(type, 'X', { [k]: v })]));
  });
}
for (const [type, key] of [
  ['light_gate', 'blocked'],
  ['proximity', 'detected'],
]) {
  for (const active of [false, true])
    test(type + ' state ' + active, () => {
      const value = drive(net([supply, part(type, 'X', { [key]: active })], supplyPins));
      near(value.volts['X.out'], active ? 5 : 0);
      assert.equal(value.states.X.active, active);
    });
}
for (const type of ['co2', 'ph_sensor', 'conductivity', 'turbidity', 'wind', 'light_gate', 'proximity']) {
  test(type + ' missing or reversed supply releases output', () => {
    for (const w of [
      supplyPins.slice(0, 1),
      supplyPins.slice(1),
      [wire('X.gnd', 'B.pos'), wire('X.vcc', 'B.neg')],
    ]) {
      const frame = drive(
        net(
          [supply, part(type), part('resistor', 'R', { ohms: 1000 })],
          [...w, wire('X.out', 'R.a'), wire('R.b', 'B.neg')],
        ),
      );
      assert.equal(frame.states.X.powered, false);
      near(frame.currents.R, 0, 1e-7);
    }
  });
}
for (const [type, samples] of [
  ['triangle', [-1, 0, 1, 0]],
  ['sine', [0, 1, 0, -1]],
  ['sawtooth', [-1, -0.5, 0, 0.5]],
]) {
  const src = part(type, 'X', { hz: 2, volts: 3, offset: 1 });
  const res = part('resistor', 'R', { ohms: 1000 });
  const p = net([src, res], [wire('X.pos', 'R.a'), wire('X.neg', 'R.b')]);
  test(type + ' DC offset, amplitude, period and internal resistance', () => {
    assert.ok(CFEngine.isTransient(src));
    for (let i = 0; i < 80; i++) {
      const s = CFEngine.solve(p, {}, { timeMs: 125 * i });
      near(s.volts['X.pos'], ((3 * samples[i % 4] + 1) * 1000) / 1050);
      near(s.currents.R, s.currents.X);
    }
  });
  test(type + ' shorted output at nonzero voltage', () => {
    const s = CFEngine.solve(net([src], [wire('X.pos', 'X.neg')]));
    assert.match(s.warnings.join(' '), /Short/);
  });
  test(type + ' speaker audio and disconnected silence', () => {
    const p = {
      parts: [part(type, 'X', { hz: 440 }), part('speaker', 'SP')],
      wires: [wire('X.pos', 'SP.pos'), wire('X.neg', 'SP.neg')],
    };
    const pcm = CFAudio.render(p, 0.2);
    const edges = pcm.reduce((sum, v, i) => sum + +(i > 0 && v >= 0 && pcm[i - 1] < 0), 0);
    near(edges, 88, 2);
    p.wires.pop();
    assert.ok(CFAudio.render(p, 0.1).every((v) => v === 0));
  });
}
for (const value of [0, 5, 25, 50, 80, 100])
  test('slider divider ' + value + '%', () => {
    const r = drive(
      net([supply, part('slider', 'X', { value })], [wire('X.a', 'B.pos'), wire('X.b', 'B.neg')]),
    );
    near(r.volts['X.w'], value / 20);
    near(r.currents.X, 0.0005, 1e-7);
  });
for (const mask of Array.from({ length: 8 }, (_, i) => i)) {
  test('traffic light independent lamps ' + mask, () => {
    const power = ['r', 'y', 'g'].map((k, i) => wire('X.' + k, (mask >> i) & 1 ? 'B.pos' : 'B.neg'));
    const s = drive(net([supply, part('traffic_led')], [wire('X.gnd', 'B.neg'), ...power]));
    assert.equal(s.states.X.value, mask);
    assert.deepEqual(s.warnings, []);
    near(s.currents.X, s.currents.B, 1e-7);
  });
  test('H-bridge control word ' + mask, () => {
    const controls = ['a', 'b', 'en'].map((k, i) => wire('X.' + k, (mask >> i) & 1 ? 'B.pos' : 'B.neg'));
    const s = drive(
      net(
        [supply, part('h_bridge'), part('motor', 'M', { volts: 5 })],
        [...supplyPins, ...controls, wire('X.out1', 'M.pos'), wire('X.out2', 'M.neg')],
      ),
    );
    const dir = mask === 5 ? 1 : mask === 6 ? -1 : 0;
    assert.equal(Math.sign(s.states.M.value), dir);
    near(s.states.X.value, dir * 4.94, 0.02);
    assert.equal(s.states.X.enabled, mask >= 4);
    assert.deepEqual(s.warnings, []);
  });
}
for (const [type, volts, pins] of [
  ['heater', 5, ['a', 'b']],
  ['solenoid', 5, ['pos', 'neg']],
  ['haptic', 3, ['pos', 'neg']],
]) {
  for (const sign of [-1, 0, 1])
    test(type + ' drive ' + sign, () => {
      const p = net(
        [part('battery', 'B', { volts: sign ? volts : 0 }), part(type)],
        pins.map((pin, i) => wire('X.' + pin, (sign === -1 ? 1 - i : i) ? 'B.neg' : 'B.pos')),
      );
      const r = drive(p);
      assert.equal(r.states.X.active, !!sign);
      near(
        r.states.X.value,
        type === 'haptic' ? sign * 12000 : Math.abs(sign),
        type === 'haptic' ? 10 : 0.01,
      );
      p.wires.pop();
      assert.equal(drive(p).states.X.active, false);
    });
}
test('air demo samples current sensor on first read and after live changes', () => {
  const project = demo('airDemo'),
    step = run(project);
  let ms = 0;
  for (const [carbon, mask] of [
    [3200, 1],
    [980, 2],
    [420, 4],
    [0, 4],
    [5000, 1],
  ]) {
    project.parts.find((p) => p.id === 'S1').props.carbon = carbon;
    const s = step(ms);
    assert.equal(s.states.L1.value, mask);
    near(Number(s.serial[0]), carbon, 5);
    ms += 100;
  }
});
test('drive demo forward, coast, reverse and repeat', () => {
  const step = run(demo('driveDemo'));
  for (let i = 0; i < 40; i++) {
    const n = step(600 * i).states.M1.value;
    assert.equal(Math.sign(n), [1, 1, 1, 0, -1, -1, -1, 0][i % 8]);
  }
});
test('drive demo missing enable or motor supply never starts', () => {
  for (const pin of ['H1.en', 'V1.pos', 'V1.neg', 'M1.pos', 'M1.neg']) {
    const p = demo('driveDemo');
    p.wires = p.wires.filter((w) => w.from !== pin && w.to !== pin);
    assert.equal(run(p)(0).states.M1.active, false, pin);
  }
});
test('scope sees two independently sampled waveforms for three seconds', () => {
  const p = demo('wavesDemo');
  for (let t = 0; t <= 3000; t += 25) {
    const [a, b] = CFEngine.solve(p, {}, { timeMs: t }).states.OSC.channels;
    near(a, 4 * Math.sin((t * Math.PI) / 500));
    near(b, 3 - 12 * Math.abs((t % 500) / 500 - 0.5));
  }
});
test('setup reads pullup and output changes immediately without committing device memory', () => {
  const p = net([part('uno', 'U1')], [wire('U1.D3', 'U1.A0'), wire('U1.D4', 'U1.GND')]);
  const vm = CFEngine.compile(
    'void setup(){pinMode(2,INPUT_PULLUP);pinMode(4,INPUT_PULLUP);Serial.println(digitalRead(2));Serial.println(digitalRead(4));pinMode(3,OUTPUT);digitalWrite(3,HIGH);Serial.println(analogRead(A0));digitalWrite(3,LOW);Serial.println(analogRead(A0));} void loop(){}',
  );
  const memory = {};
  assert.deepEqual(vm.step(0, CFEngine.inputReader(p, 'U1', 0, memory)).serial, ['1', '0', '1023', '0']);
  assert.deepEqual(memory, {});
});
test('analogWrite on digital-only outputs thresholds at 128', () => {
  const vm = CFEngine.compile('void loop(){analogWrite(2,127);analogWrite(4,128);analogWrite(5,128);}');
  const s = vm.step(0);
  assert.equal(s.outputs.D2, 0);
  assert.equal(s.outputs.D4, 5);
  near(s.outputs.D5, (128 * 5) / 255);
  assert.deepEqual(
    s.signals.map((q) => q.pin),
    ['D5'],
  );
});

for (const type of Object.keys(CFLogic.specs)) {
  test(type + ' all legs land on breadboard across center gap', () => {
    const pins = CFGeometry.models[type][2];
    const x = 37 - Math.min(...Object.values(pins).map(([x]) => x));
    const board = net([
      { ...part('breadboard', 'B'), x: 0, y: 0 },
      { ...part(type), x, y: 107 },
    ]);
    const holes = board.wires.map((w) => w.to);
    assert.equal(new Set(holes).size, Object.keys(pins).length);
    assert.ok(holes.every((h) => /^B\.[cg]\d+$/.test(h)));
  });
}
test('sensor audio in setup samples live pins without a dummy iteration', () => {
  const p = CFExample('airDemo');
  p.parts.push(part('speaker', 'SP'));
  p.wires.push(wire('SP.pos', 'U1.D3'), wire('SP.neg', 'U1.GND'));
  p.sketch = 'void setup(){if(analogRead(A0)>50) tone(3,440);} void loop(){}';
  assert.ok(CFAudio.render(p, 0.1).some((v) => v > 0.01));
  p.parts.find((q) => q.id === 'S1').props.carbon = 0;
  assert.ok(CFAudio.render(p, 0.1).every((v) => v === 0));
});

// Independent numeric oracles exercise load, timing and breadboard behaviour.
test('random divider chains conserve current regardless of element order', () => {
  let state = 42;
  const rand = () => (state = (state * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 100; i++) {
    const a = 100 + rand() * 9900,
      b = 100 + rand() * 9900;
    const parts = [supply, part('resistor', 'A', { ohms: a }), part('resistor', 'C', { ohms: b })];
    const wires = [wire('A.a', 'B.pos'), wire('A.b', 'C.a'), wire('C.b', 'B.neg')];
    if (i % 2) parts.reverse();
    const s = drive(net(parts, wires));
    near(s.volts['A.b'], (5 * b) / (a + b + 0.01), 1e-7);
    near(s.currents.A, s.currents.B, 1e-8);
    near(s.currents.C, s.currents.B, 1e-8);
  }
});
test('all lamp inputs released without return path', () => {
  const p = demo('airDemo');
  p.wires = p.wires.filter((w) => w.to !== 'L1.gnd');
  assert.equal(run(p)(0).states.L1.value, 0);
});
test('analog comparator window with unequal limits and reversed references', () => {
  for (const [lo, vin, hi, out] of [
    [1, 2, 3, true],
    [1, 0.5, 3, false],
    [1, 4, 3, false],
    [3, 2, 1, false],
  ]) {
    const p = net(
      [part('uno', 'U'), part('window_comp')],
      [
        wire('U.5V', 'X.vcc'),
        wire('U.GND', 'X.gnd'),
        wire('U.D3', 'X.lo'),
        wire('U.D5', 'X.vin'),
        wire('U.D6', 'X.hi'),
      ],
    );
    assert.equal(drive(p, { D3: lo, D5: vin, D6: hi }).states.X.active, out);
  }
});
test('24-hour periodic source phase remains stable', () => {
  const p = demo('wavesDemo');
  const a = CFEngine.solve(p, {}, { timeMs: 125 }),
    b = CFEngine.solve(p, {}, { timeMs: 86400125 });
  for (const id of ['S1', 'T1']) near(a.states[id].value, b.states[id].value, 1e-7);
});
test('manual breadboard mount carries supply and output to a real gate', () => {
  const [, , pins] = CFLogic.models.and_gate;
  const x = 37 - Math.min(...Object.values(pins).map((v) => v[0]));
  const location = (k) => 'BB.' + (pins[k][1] === 3 ? 'a' : 'j') + (1 + (pins[k][0] + x - 37) / 14);
  const p = net(
    [
      supply,
      { ...part('breadboard', 'BB'), x: 0, y: 0 },
      { ...part('and_gate'), x, y: 107 },
      part('meter', 'M'),
    ],
    ['a', 'b', 'vcc']
      .map((k) => wire(location(k), 'B.pos'))
      .concat([wire(location('gnd'), 'B.neg'), wire(location('y'), 'M.pos'), wire('M.neg', 'B.neg')]),
  );
  near(drive(p).volts['M.pos'], 5);
});
test('disabled H-bridge leaves outputs floating under external pull-ups', () => {
  const p = net(
    [supply, part('h_bridge'), part('resistor', 'R', { ohms: 4700 })],
    [...supplyPins, wire('B.pos', 'R.a'), wire('X.out1', 'R.b')],
  );
  near(drive(p).volts['X.out1'], 5);
});
test('heater power scales with voltage squared', () => {
  const p = net([supply, part('heater')], [wire('X.a', 'B.pos'), wire('X.b', 'B.neg')]);
  const a = drive(p).states.X.value;
  p.parts[0].props.volts = 10;
  near(drive(p).states.X.value, 4 * a);
});
test('solenoid pull-in threshold is between 65 and 75 percent', () => {
  const p = net([supply, part('solenoid')], [wire('X.pos', 'B.pos'), wire('X.neg', 'B.neg')]);
  for (const v of [3.25, 3.75, 3.25]) {
    p.parts[0].props.volts = v;
    assert.equal(drive(p).states.X.active, v > 3.5);
  }
});
test('rotation preserves contact labels and pairwise distances for all models', () => {
  for (const [type, model] of Object.entries(CFGeometry.models)) {
    const q = part(type);
    q.x = 125;
    q.y = -43;
    const base = CFGeometry.pins(q);
    for (const rotation of [-90, 90, 180, 270, 360]) {
      q.props.rotation = rotation;
      const pins = CFGeometry.pins(q);
      const dist = (p, i) => Math.hypot(p[i][1][0] - p[0][1][0], p[i][1][1] - p[0][1][1]);
      for (let i = 0; i < pins.length; i++) {
        assert.equal(pins[i][0], base[i][0]);
        near(dist(pins, i), dist(base, i));
      }
    }
  }
});
test('all supplied examples solve without warning and keep distinct identities', () => {
  const examples = require('../circuitflow/web/examples.json');
  assert.equal(Object.keys(examples).length, 734);
  for (const [id, project] of Object.entries(examples)) {
    assert.deepEqual(project, CFGeometry.normal(CFExample(id)));
    const p = CFGeometry.expanded(project);
    const s = drive(p);
    assert.deepEqual(s.warnings, [], id);
    assert.ok(Object.values(s.volts).every(Number.isFinite), id);
  }
});

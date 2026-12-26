'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
globalThis.window = globalThis;
require('../circuitflow/web/steppers.js');
require('../circuitflow/web/ports.js');
require('../circuitflow/web/i2c.js');
require('../circuitflow/web/displays.js');
require('../circuitflow/web/smart-sensors.js');
require('../circuitflow/web/controllers.js');
require('../circuitflow/web/engine.js');
const part = (type, id = 'X', props = {}) => ({ type, id, props });
const load = (ohms = 100, id = 'R') => part('resistor', id, { ohms });
const power = (volts = 5) => part('battery', 'V', { volts });
function run(parts, links, options = {}, outputs = {}) {
  const wires = links.map((link) => {
    const [from, to] = link.split(' ');
    return { from, to };
  });
  const result = CFEngine.solve({ parts, wires }, outputs, options);
  assert.ok(!result.warnings.some((w) => /settle|no simulation model/.test(w)), result.warnings.join(', '));
  for (const dict of [result.volts, result.currents, result.brightness])
    for (const v of Object.values(dict)) assert.ok(Number.isFinite(v));
  return result;
}
function near(value, target, tolerance = 1e-4) {
  assert.ok(Math.abs(value - target) <= tolerance, 'Expected ' + value + ' near ' + target);
}
function series(type, props = {}, a = 'a', b = 'b', v = 5, r = 100, options = {}) {
  return run(
    [power(v), load(r), part(type, 'X', props)],
    ['V.pos R.a', 'R.b X.' + a, 'V.neg X.' + b],
    options,
  );
}
for (const [type, a, b] of [
  ['capacitor', 'a', 'b'],
  ['electrolytic', 'pos', 'neg'],
]) {
  test(type + ' charges through 1 kΩ, stores state, discharges and blocks steady DC', () => {
    const memory = {};
    const sample = (timeMs, v) => series(type, { uf: 1000 }, a, b, v, 1000, { memory, timeMs });
    near(sample(0, 5).states.X.value, 0);
    for (let k = 1; k <= 100; k++) sample(k * 10, 5);
    near(memory.devices.X.voltage, 5 * (1 - Math.exp(-1)), 0.012);
    near(sample(2000, 0).states.X.value, 1.58, 0.011);
    near(series(type, {}, a, b).currents.X, 0);
    if (type === 'electrolytic') assert.match(series(type, {}, b, a).warnings.join(), /reverse/);
  });
}
test('inductor resists current changes and approaches its winding resistance at DC', () => {
  const memory = {};
  const sample = (timeMs, v) => series('inductor', { mh: 1000, ohms: 1 }, 'a', 'b', v, 9, { memory, timeMs });
  near(sample(0, 5).currents.X, 0);
  near(sample(100, 5).currents.X, 0.25, 0.001);
  near(sample(200, 0).currents.X, 0.125, 0.001);
  near(series('inductor', { ohms: 1 }, 'a', 'b', 5, 9).currents.X, 5 / 10.01);
});
for (const [type, key, lo, hi, direction] of [
  ['ntc', 'celsius', 0, 45, 1],
  ['ptc', 'celsius', 0, 45, -1],
  ['fsr', 'force', 0, 5, 1],
  ['flex', 'angle', 0, 180, -1],
  ['rheostat', 'value', 0, 100, -1],
])
  test(type + ' responds to ' + key, () => {
    const samples = [lo, hi].map((n) => series(type, { [key]: n }));
    assert.ok(direction * (samples[1].currents.R - samples[0].currents.R) > 1e-6);
    for (const r of samples) near(r.currents.R, 5 / (r.states.X.value + 100.01));
  });
test('Schottky rectification, Zener breakdown and photodiode reverse photocurrent', () => {
  near(series('schottky', {}, 'a', 'k').currents.R, (5 - 0.28) / 102.01);
  near(series('schottky', {}, 'k', 'a').currents.R, 0);
  near(series('zener', {}, 'k', 'a', 9).currents.R, (9 - 5.1) / 105.01);
  near(series('zener', {}, 'k', 'a', 4).currents.R, 0);
  const light = (lux) => series('photodiode', { lux }, 'k', 'a').currents.R;
  near(light(1000) - light(0), 0.0001, 1e-7);
});
test('bridge keeps output polarity under either input polarity', () => {
  for (const pins of [
    ['ac1', 'ac2'],
    ['ac2', 'ac1'],
  ]) {
    const r = run(
      [power(), load(), part('bridge')],
      ['V.pos X.' + pins[0], 'V.neg X.' + pins[1], 'X.pos R.a', 'X.neg R.b'],
    );
    near(r.currents.R, 3.7 / 102.01);
  }
});
for (const type of ['npn', 'pnp', 'nmos', 'pmos'])
  test(type + ' controls a load, including cutoff', () => {
    const bipolar = type.endsWith('p') || type.endsWith('n');
    const [supply, reference] = type.startsWith('n') ? ['V.pos', 'V.neg'] : ['V.neg', 'V.pos'];
    const electrode = bipolar ? 'b' : 'g';
    const check = (on, r = 1000) => {
      const result = run(
        [part(type), load(), load(r, 'B'), power()],
        [
          reference + ' X.' + (bipolar ? 'e' : 's'),
          supply + ' R.a',
          'R.b X.' + (bipolar ? 'c' : 'd'),
          'B.b X.' + electrode,
          (on ? supply : reference) + ' B.a',
        ],
      );
      return Math.abs(result.currents.R);
    };
    near(check(false), 0);
    assert.ok(check(true) > 0.045);
    if (bipolar) near(check(true, 100000), (100 * (5 - 0.67)) / 100025, 1e-6);
  });
test('NPN emitter follower converges under negative feedback', () => {
  for (const baseResistance of [100, 1000, 10000, 100000]) {
    const r = run(
      [part('uno', 'U'), part('npn'), load(1000), load(baseResistance, 'B')],
      ['U.5V X.c', 'U.3V3 B.a', 'B.b X.b', 'X.e R.a', 'R.b U.GND'],
    );
    near(r.volts['R.a'], (3.3 - 0.67) / (1 + (baseResistance + 25) / 101000));
    near(r.currents.X, 100 * r.currents.B, 1e-7);
  }
});
test('powered output load current is drawn from the positive supply', () => {
  const r = run(
    [power(), part('touch', 'X', { pressed: true }), load(330)],
    ['V.pos X.vcc', 'V.neg X.gnd', 'X.out R.a', 'R.b V.neg'],
  );
  near(r.currents.V, r.currents.R + r.volts['X.vcc'] / 2500);
  assert.ok(r.currents.V > 0.015);
});
test('regulator exhibits dropout and regulates a 9 V input under load', () => {
  for (const v of [0, 4, 9]) {
    const result = run(
      [power(v), load(), part('regulator')],
      ['V.pos X.in', 'V.neg X.gnd', 'X.gnd R.b', 'X.out R.a'],
    );
    near(result.volts['X.out'], v === 0 ? 0 : v === 4 ? 3 : 5, 0.01);
  }
});
test('supplies deliver current, solar responds to lux, generator respects duty and frequency', () => {
  const get = (type, props = {}, timeMs = 0) =>
    run([part(type, 'X', props), load(10000)], ['X.pos R.a', 'X.neg R.b'], { timeMs });
  near(get('cell').volts['R.a'], 1.5);
  near(get('lipo').volts['R.a'], 3.7);
  near(get('thermocouple').volts['R.a'], 75 * 41e-6, 2e-6);
  near(get('solar', { lux: 0 }).currents.R, 0);
  assert.ok(get('solar', { lux: 90000 }).currents.R > get('solar', { lux: 100 }).currents.R);
  for (const [timeMs, high] of [
    [0, true],
    [124, true],
    [125, false],
    [499, false],
    [500, true],
  ]) {
    near(get('generator', { hz: 2, duty: 25 }, timeMs).volts['R.a'], high ? 5 : 0, 0.03);
  }
});
test('ground symbols share a conductor and choose the reference', () => {
  const r = run(
    [part('ground'), part('ground', 'Y'), power(), load()],
    ['V.pos X.gnd', 'Y.gnd R.a', 'V.neg R.b'],
  );
  near(r.volts['R.a'], 0);
  near(r.volts['R.b'], -5, 0.001);
  near(r.currents.R, 0.05);
});
for (const type of ['reed', 'tilt', 'limit', 'ncbutton'])
  test(type + ' toggles its circuit', () => {
    for (const closed of [true, false])
      near(series(type, { closed }).currents.R, closed !== (type === 'ncbutton') ? 0.05 : 0);
  });
test('both DPDT poles and all four DIP contacts switch independently', () => {
  for (const closed of [true, false])
    for (const pole of [1, 2])
      for (const out of ['a', 'b']) {
        near(
          series('dpdt', { closed }, 'com' + pole, out + pole).currents.R,
          closed === (out === 'b') ? 0.05 : 0,
        );
      }
  for (let n = 1; n <= 4; n++)
    for (let k = 1; k <= 4; k++)
      near(series('dip4', { ['s' + n]: true }, 'a' + k, 'b' + k).currents.R, n === k ? 0.05 : 0);
});
test('fuse opens and latches until a fresh session', () => {
  const memory = {};
  const sample = (ohms, memory) => series('fuse', { rating: 0.1 }, 'a', 'b', 5, ohms, { memory });
  near(sample(100, memory).currents.R, 0.05);
  const tripped = sample(10, memory);
  near(tripped.currents.R, 0);
  assert.ok(tripped.states.X.blown);
  assert.match(tripped.warnings.join(), /Fuse/);
  near(sample(100, memory).currents.R, 0);
  near(sample(100, {}).currents.R, 0.05);
});
for (const [type, rpm, rating] of [
  ['motor', 9000, 6],
  ['fan', 3800, 5],
  ['pump', 3000, 12],
])
  test(type + ' responds to voltage and polarity', () => {
    const spin = (volts, reverse = false) =>
      run(
        [power(volts), part(type)],
        reverse ? ['V.neg X.pos', 'V.pos X.neg'] : ['V.pos X.pos', 'V.neg X.neg'],
      ).states.X.value;
    near(spin(0), 0);
    near(spin(rating), rpm, 4);
    assert.ok(spin(rating / 2) > 0 && spin(rating / 2) < rpm);
    near(spin(rating, true), type === 'motor' ? -rpm : 0, 4);
  });
test('servo follows mean PWM and switches off without VCC', () => {
  const get = (v, power = true) =>
    run(
      [part('servo'), part('uno', 'U')],
      ['U.GND X.gnd', 'U.D3 X.sig', ...(power ? ['U.5V X.vcc'] : [])],
      {},
      { D3: v },
    );
  for (const v of [0, 2.5, 5]) near(get(v).states.X.value, v * 36, 0.05);
  assert.ok(!get(5, false).states.X.active);
});
test('relay switches a separate isolated supply between NC and NO', () => {
  for (const v of [0, 5]) {
    const r = run(
      [power(v), part('cell', 'B'), part('relay'), load(), load(100, 'S')],
      ['V.pos X.coil1', 'V.neg X.coil2', 'B.pos X.com', 'X.no R.a', 'X.nc S.a', 'B.neg R.b', 'B.neg S.b'],
    );
    near(r.currents.R, v ? 0.015 : 0);
    near(r.currents.S, v ? 0 : 0.015);
    assert.equal(r.states.X.active, !!v);
  }
});
test('speaker power, ammeter current and independent wattmeter probes', () => {
  const sound = series('speaker', {}, 'pos', 'neg');
  near(sound.states.X.value, 8 * sound.currents.R ** 2);
  near(series('ammeter', {}, 'pos', 'neg').states.X.value, 0.05);
  for (const sign of [1, -1]) {
    const [p, n] = sign === 1 ? ['vp', 'vn'] : ['vn', 'vp'];
    const r = run(
      [part('wattmeter'), power(), load()],
      ['V.pos X.pos', 'X.neg R.a', 'R.b V.neg', 'R.a X.' + p, 'R.b X.' + n],
    );
    near(r.states.X.value, sign * 0.25, 0.0002);
  }
});
test('seven-segment common cathode exposes all eight independently limited channels', () => {
  const pins = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'dp'];
  for (const [index, pin] of pins.entries()) {
    const r = series('sevensegment', {}, pin, 'k', 5, 330);
    r.states.X.segments.forEach((x, i) => near(x, i === index ? (5 - 1.85) / (342.01 * 0.012) : 0));
    near(r.states.X.value, 1 << index);
  }
});
test('joystick axes and momentary contact use the supply and Arduino pullup', () => {
  for (const pressed of [false, true]) {
    const r = run(
      [part('joystick', 'X', { horizontal: 10, vertical: 70, pressed }), part('uno', 'U')],
      ['U.5V X.vcc', 'U.GND X.gnd', 'U.A0 X.x', 'U.A1 X.y', 'U.D3 X.sw'],
      {},
      { __pullups: new Set(['D3']) },
    );
    near(r.volts['U.A0'], 0.5);
    near(r.volts['U.A1'], 3.5);
    near(r.volts['U.D3'], pressed ? 0 : 5);
  }
});
function readSensor(type, props, volts = 5) {
  return run(
    [part(type, 'X', props), power(volts), part('meter', 'M')],
    ['V.pos X.vcc', 'V.neg X.gnd', 'X.out M.pos', 'X.gnd M.neg'],
  );
}
for (const [type, key, lo, hi, v1, v2] of [
  ['tmp36', 'celsius', 0, 25, 0.5, 0.75],
  ['lm35', 'celsius', 25, 100, 0.25, 1],
  ['humidity', 'humidity', 25, 75, 1.25, 3.75],
  ['soil', 'moisture', 0, 50, 0, 2.5],
  ['rain', 'wetness', 20, 80, 1, 4],
  ['gas', 'ppm', 100, 700, 0.5, 3.5],
  ['sound', 'level', 60, 90, 3, 4.5],
  ['ir_distance', 'distance', 10, 50, 2.5, 0.5],
  ['uv', 'uvindex', 3, 9, 1.25, 3.75],
  ['hall', 'field', -50, 50, 1.25, 3.75],
  ['alcohol', 'ppm', 0, 100, 0, 0.5],
  ['pressure', 'pressure', 300, 700, 0, 2.5],
  ['water', 'level', 10, 50, 0.5, 2.5],
  ['light', 'lux', 200, 600, 1, 3],
  ['rotary', 'value', 0, 100, 0, 5],
])
  test(type + ' produces the expected conditioned analog voltage and requires supply', () => {
    near(readSensor(type, { [key]: lo }).volts['M.pos'], v1, 0.001);
    near(readSensor(type, { [key]: hi }).volts['M.pos'], v2, 0.001);
    near(readSensor(type, { [key]: hi }, 0).volts['M.pos'], 0);
  });
for (const type of ['pir', 'touch', 'obstacle', 'flame', 'vibration', 'line'])
  test(type + ' drives an active-high powered output', () => {
    const key = type === 'pir' ? 'motion' : type === 'touch' ? 'pressed' : 'detected';
    const high = readSensor(type, { [key]: true });
    assert.ok(high.states.X.active);
    near(high.volts['M.pos'], 5, 0.001);
    near(readSensor(type, { [key]: false }).volts['M.pos'], 0);
    near(readSensor(type, { [key]: true }, 0).volts['M.pos'], 0);
  });
for (const [type, channels] of [
  ['matrix8', Array.from({ length: 64 }, (_, n) => ['r' + Math.floor(n / 8), 'c' + (n % 8), 1.85])],
  ['bargraph10', Array.from({ length: 10 }, (_, n) => ['a' + n, 'k' + n, n < 5 ? 2.15 : n < 8 ? 2 : 1.85])],
  [
    'dual_led',
    [
      ['a', 'k', 1.85],
      ['k', 'a', 2.15],
    ],
  ],
  [
    'rgb_anode',
    [
      ['a', 'r', 1.85],
      ['a', 'g', 2.15],
      ['a', 'b', 3.0],
    ],
  ],
  ['seven_anode', 'a b c d e f g dp'.split(' ').map((pin) => ['com', pin, 1.85])],
  ['dual_digit', ['k1', 'k2'].flatMap((k) => 'a b c d e f g dp'.split(' ').map((pin) => [pin, k, 1.85]))],
])
  test(type + ' resolves each junction separately, including the last pixel', () => {
    const dark = run([part(type)], []);
    assert.deepEqual(dark.states.X.segments, Array(channels.length).fill(0));
    assert.equal(dark.states.X.active, false);
    for (const [index, [anode, cathode, threshold]] of channels.entries()) {
      const r = series(type, {}, anode, cathode, 5, 330);
      const state = r.states.X;
      assert.equal(state.segments.length, channels.length);
      assert.equal(state.active, true);
      assert.equal(state.value, type === 'matrix8' ? 1 : 1 << index);
      state.segments.forEach((v, i) => near(v, i === index ? (5 - threshold) / 342.01 / 0.012 : 0));
      near(r.currents.R, r.currents.X, 1e-6);
    }
  });
test('keypad closes only the selected row/column intersection', () => {
  for (let key = -1; key < 16; key++)
    for (let row = 0; row < 4; row++) {
      const wires = ['U.GND X.r' + row, ...[0, 1, 2, 3].map((col) => 'U.D' + col + ' X.c' + col)];
      const r = run(
        [part('uno', 'U'), part('keypad', 'X', { key })],
        wires,
        {},
        { __pullups: new Set(['D0', 'D1', 'D2', 'D3']) },
      );
      assert.equal(r.states.X.active, key >= 0);
      for (let col = 0; col < 4; col++) near(r.volts['U.D' + col], key === 4 * row + col ? 0 : 5);
    }
});
test('rotary encoder follows quadrature in both directions and reads an independent button', () => {
  for (const position of [...Array(24).keys(), 0, 23, 22, 21, 20])
    for (const pressed of [true, false]) {
      const r = run(
        [part('uno', 'U'), part('rotary_encoder', 'X', { position, pressed })],
        ['U.GND X.com', 'U.D2 X.a', 'U.D3 X.b', 'U.D4 X.sw'],
        {},
        { __pullups: new Set(['D2', 'D3', 'D4']) },
      );
      near(r.volts['U.D2'], [5, 0, 0, 5][position % 4]);
      near(r.volts['U.D3'], [5, 5, 0, 0][position % 4]);
      near(r.volts['U.D4'], pressed ? 0 : 5);
    }
});
test('scope channels measure local differences and present 1 MΩ loading', () => {
  const r = run([part('scope'), power(), load(1e6)], ['V.pos R.a', 'R.b X.a', 'V.neg X.gnd', 'V.pos X.b']);
  near(r.states.X.channels[0], 2.5);
  near(r.states.X.channels[1], 5);
  near(r.currents.V, 7.5e-6, 1e-9);
  const negative = run([part('scope'), power()], ['V.neg X.b', 'V.pos X.gnd']);
  near(negative.states.X.channels[0], 0);
  near(negative.states.X.channels[1], -5);
});
test('logic probe reads low, intermediate and high against its configurable reference', () => {
  for (const [volts, input, level] of [
    [5, 0, 'low'],
    [5, 1.5, 'low'],
    [5, 2.5, 'mid'],
    [5, 3.6, 'high'],
    [3.3, 2.5, 'high'],
  ]) {
    const r = run([part('logic_probe', 'X', { volts }), power(input)], ['V.pos X.sig', 'V.neg X.gnd']);
    assert.equal(r.states.X.level, level);
    near(r.states.X.value, input);
    near(r.currents.V, input * 1e-6, 1e-9);
  }
});

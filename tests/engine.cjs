// Run with: node --test tests/engine.cjs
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
require('../circuitflow/web/boards.js');
require('../circuitflow/web/parts.js');
require('../circuitflow/web/extra.js');
require('../circuitflow/web/geometry.js');
require('../circuitflow/web/examples.js');
require('../circuitflow/web/engine.js');
const { solve, compile } = CFEngine;

const part = (type, id, props = {}) => ({ id, type, props });
const circuit = (parts, ...ws) => ({
  parts,
  wires: ws.map((w) => {
    const [from, to] = w.split(' ');
    return { from, to };
  }),
});
function near(a, b, t = 1e-4) {
  assert.ok(Math.abs(a - b) < t, 'Expected ' + a + ' near ' + b);
}
const battery = part('battery', 'B', { volts: 12 });
const led = part('led', 'L', { color: 'red' });
const R = part('resistor', 'R', { ohms: 100 });
const R2 = part('resistor', 'R2', { ohms: 200 });
const uno = part('uno', 'U');
const board = part('breadboard', 'BB');

test('Soft LED 03 keeps both pins and reflects real brightness for all six colours', () => {
  const p = CFGeometry.normal(CFExample('softLed'));
  for (const q of p.parts.filter((q) => q.type === 'led')) {
    const [a, k] = CFGeometry.pins(q);
    assert.deepEqual([k[1][0] - a[1][0], k[1][1] - a[1][1]], [14, 0]);
    const svg = CFParts.art(q, q.id, 0.37);
    assert.match(svg, /data-led="diffused"/);
    assert.match(svg, /class="light" pointer-events="none" opacity="0.37"/);
    assert.ok(!svg.includes('undefined'));
    assert.ok(svg.includes(CFParts.hues[q.props.color]));
  }
  assert.deepEqual(CFGeometry.normal(JSON.parse(JSON.stringify(p))), p);
});

test('Six soft LEDs chase individually, respect D7 and go dark with the ground wire removed', () => {
  const p = CFGeometry.expanded(CFExample('softLed'));
  const chip = compile(p.sketch);
  const check = (t) => {
    const D7 = solve(p, { __pullups: new Set(['D7']) }).volts['U1.D7'];
    const r = solve(p, chip.step(t, { D7 }).outputs);
    assert.deepEqual(r.warnings, []);
    return Object.keys(r.brightness).filter((k) => r.brightness[k] > 0.5);
  };
  for (let i = 0; i < 6; i++) assert.deepEqual(check(i * 500), ['L' + (i + 1)]);
  const button = p.parts.find((q) => q.type === 'button');
  button.props.closed = true;
  assert.equal(check(3000).length, 6);
  button.props.closed = false;
  assert.deepEqual(check(3500), ['L2']);
  p.wires = p.wires.filter((w) => w.to !== 'U1.GND');
  assert.deepEqual(check(4000), []);
});

test('12 V divider and parallel resistors', () => {
  const meter = part('meter', 'M');
  const result = solve(
    circuit([battery, R, R2, meter], 'B.pos R.a', 'R.b R2.a', 'R2.b B.neg', 'M.pos R.b', 'M.neg R2.b'),
  );
  near(result.currents.B, 0.04);
  near(result.volts['M.pos'] - result.volts['M.neg'], 8, 0.001);
  const parallel = solve(circuit([battery, R, R2], 'B.pos R.a', 'R.b B.neg', 'B.pos R2.a', 'R2.b B.neg'));
  near(parallel.currents.B, 0.18);
});

test('short, overcurrent and reverse polarity', () => {
  const short = solve(circuit([battery], 'B.pos B.neg'));
  assert.match(short.warnings.join(' '), /Short/);
  assert.ok(Number.isFinite(short.currents.B));
  const direct = solve(circuit([battery, led], 'B.pos L.a', 'B.neg L.k'));
  assert.match(direct.warnings.join(' '), /LED current/);
  const reverse = solve(circuit([battery, led], 'B.pos L.k', 'B.neg L.a'));
  assert.match(reverse.warnings.join(' '), /reverse/);
  near(reverse.brightness.L, 0);
});

test('breadboard strip continuity, rail continuity, switch and LED', () => {
  const sw = part('switch', 'S');
  const p = circuit(
    [uno, board, R2, led, sw],
    'U.D3 BB.tp8',
    'BB.tp15 R2.a',
    'R2.b BB.a7',
    'BB.e7 L.a',
    'L.k BB.e10',
    'BB.a10 S.a',
    'S.b BB.tn10',
    'BB.tn4 U.GND3',
  );
  const open = solve(p, { D3: 5 });
  near(open.brightness.L, 0);
  near(open.volts['BB.a7'], 5);
  near(open.volts['BB.f7'], 0);
  sw.props.closed = true;
  const closed = solve(p, { D3: 5 });
  near(closed.brightness.L, 1);
  near(closed.currents.L, (5 - 1.85) / (20 + 200 + 12));
  near(solve(p, { D3: 0 }).brightness.L, 0);
});

test('an inserted component conducts through physical contacts only', () => {
  // R spans a1:a6. LED anode sits at e6 and cathode at e7.
  const parts = [{ ...board, x: 0, y: 0 }, { ...R2, x: 34, y: 72 }, { ...led, x: 90, y: 73 }, uno];
  const p = circuit(parts, 'U.5V BB.c1', 'U.GND BB.c7');
  near(solve(CFGeometry.expanded(p)).brightness.L, 1);
  parts[2].x += 42;
  near(solve(CFGeometry.expanded(p)).brightness.L, 0);
  assert.equal(p.wires.length, 2);
});

test('potentiometer midpoint and full travel', () => {
  const pot = part('pot', 'P');
  const p = circuit([uno, pot], 'U.5V P.a', 'U.GND P.b', 'U.A0 P.w');
  near(solve(p).volts['U.A0'], 2.5);
  pot.props.value = 100;
  near(solve(p).volts['U.A0'], 5);
});

test('INPUT_PULLUP readback, grounded contact and serial output', () => {
  const prog = compile(
    '#define ACTIVE 3\n' +
      'void setup(){Serial.begin(9600);pinMode(2, INPUT_PULLUP); pinMode(ACTIVE, OUTPUT);}' +
      'void loop(){int s=digitalRead(2); Serial.println(s); digitalWrite(ACTIVE,!s);}',
  );
  const button = part('button', 'BT');
  const p = circuit([uno, button], 'U.D2 BT.a', 'U.GND BT.b');
  let o = prog.step(0, {});
  near(solve(p, o.outputs).volts['U.D2'], 5);
  near(o.outputs.D3, 0);
  button.props.closed = true;
  const down = solve(p, o.outputs).volts['U.D2'];
  near(down, 0);
  o = prog.step(100, { D2: down });
  near(o.outputs.D3, 5);
  assert.deepEqual(o.serial, ['0']);
});

test('photoresistor → ADC → conditional digital pin', () => {
  const ldr = part('ldr', 'LDR', { lux: 1 });
  const p = circuit([uno, R2, ldr], 'U.5V LDR.a', 'LDR.b R2.a', 'R2.b U.GND', 'U.A0 R2.a');
  const sensor = compile(
    'void setup(){pinMode(10,OUTPUT);}' +
      'void loop(){int n=analogRead(A0);Serial.println(n);' +
      'if (n < 50) digitalWrite(10,HIGH); else digitalWrite(10,LOW);}',
  );
  near(sensor.step(0, { A0: solve(p).volts['U.A0'] }).outputs.D10, 5);
  ldr.props.lux = 5000;
  near(sensor.step(5, { A0: solve(p).volts['U.A0'] }).outputs.D10, 0);
});

test('delays, helper calls and average PWM', () => {
  const blink = compile(
    'void setLed(int n, bool state){digitalWrite(n,state);delay(500);}' +
      'void setup(){pinMode(13, OUTPUT);}void loop(){setLed(13,HIGH); setLed(13,LOW);}',
  );
  for (let t = 0; t < 3200; t += 100) assert.equal(blink.step(t).outputs.D13, t % 1000 >= 500 ? 0 : 5);
  const pwm = compile('void loop(){analogWrite(3,map(analogRead(A0),0,1023,0,255));}');
  near(pwm.step(0, { A0: 2.5 }).outputs.D3, 2.5, 0.015);
});

test('invalid statements and busy loops are bounded', () => {
  assert.throws(() => compile('void loop(){while(true){}}').step(0), /budget/);
  assert.throws(() => compile('void loop(){breakStuff();}'), /unknown/);
  assert.throws(() => compile('void setup() {digitalWrite(13,HIGH)}'), /Line/);
});

test('traffic demo drives the three physical pins and emits serial events', () => {
  const p = CFGeometry.expanded(CFExample('traffic'));
  const sketch = compile(p.sketch);
  for (const [t, n, color] of [
    [0, 1, 'Red'],
    [2200, 3, 'Green'],
    [4400, 2, 'Yellow'],
    [5400, 1, 'Red'],
  ]) {
    const { outputs, serial } = sketch.step(t);
    assert.deepEqual(serial, [color]);
    const r = solve(p, outputs);
    assert.deepEqual(r.warnings, []);
    for (let i = 1; i <= 3; i++) {
      assert.equal(outputs['D' + (10 + i)], i === n ? 5 : 0);
      assert.equal(r.brightness['L' + i] > 0.5, i === n);
    }
  }
});

test('light demo reads A0 and toggles D13 when the room darkens', () => {
  const p = CFGeometry.expanded(CFExample('lightDemo'));
  const sketch = compile(p.sketch);
  for (const [t, lux, expected] of [
    [0, 1000, 0],
    [100, 1, 5],
    [200, 1000, 0],
  ]) {
    p.parts.find((q) => q.type === 'ldr').props.lux = lux;
    const { outputs } = sketch.step(t, { A0: solve(p).volts['U1.A0'] });
    assert.equal(outputs.D13, expected);
    assert.equal(solve(p, outputs).brightness.L1 > 0.5, expected === 5);
  }
});

test('divider and toggle demos wire the meter and LED correctly', () => {
  const divider = CFGeometry.expanded(CFExample('divider'));
  const r = solve(divider);
  near(r.currents.R1, 0.004, 1e-6);
  assert.deepEqual(r.warnings, []);
  near(r.volts['M1.pos'] - r.volts['M1.neg'], 8, 0.001);
  const p = CFExample('switchDemo');
  assert.ok(solve(CFGeometry.expanded(p)).brightness.L1 > 0.5);
  p.parts.find((q) => q.id === 'S1').props.closed = false;
  near(solve(CFGeometry.expanded(p)).brightness.L1, 0);
});

test('SPDT steers a supply between two RGB LED channels', () => {
  const spdt = part('spdt', 'SW');
  const p = circuit(
    [uno, R2, spdt, part('rgb', 'RGB')],
    'U.5V R2.a',
    'R2.b SW.com',
    'SW.a RGB.r',
    'SW.b RGB.b',
    'RGB.k U.GND',
  );
  for (const closed of [true, false]) {
    spdt.props.closed = closed;
    const { brightness } = solve(CFGeometry.expanded(p));
    assert.equal(brightness.RGB_r > 0.5, !closed);
    assert.equal(brightness.RGB_b > 0.5, closed);
    near(brightness.RGB_g, 0);
  }
});

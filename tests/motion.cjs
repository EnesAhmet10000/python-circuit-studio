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
  'examples',
  'routing',
  'engine',
])
  require('../circuitflow/web/' + n);
const { compile, solve, inputReader } = CFEngine;
function demo(key) {
  const doc = CFGeometry.normal(CFExample(key));
  assert.equal(CFRoute(doc), 0, key);
  const net = CFGeometry.expanded(doc),
    chip = compile(net.sketch, net.parts[0].type),
    memory = {};
  return {
    net,
    step(ms) {
      const r = chip.step(ms, inputReader(net, 'U1', ms, memory));
      const frame = solve(net, r.outputs, { timeMs: ms, memory });
      assert.deepEqual(frame.warnings, []);
      return { ...r, ...frame };
    },
  };
}
test('gate waits for the full echo, then applies hysteresis and holds on timeout', () => {
  const { net, step } = demo('parkingGate');
  const sensor = net.parts.find((q) => q.id === 'S1');
  assert.deepEqual(step(0).serial, []);
  assert.deepEqual(step(2.821).serial, []);
  assert.deepEqual(step(2.822).serial, ['45 cm / 0']);
  sensor.props.rangeMm = 250;
  assert.equal(step(120).states.M1.value, 90);
  sensor.props.rangeMm = 350;
  assert.equal(step(220).states.M1.value, 90);
  sensor.props.rangeMm = 420;
  assert.equal(step(320).states.M1.value, 0);
  sensor.props.rangeMm = 270;
  assert.equal(step(420).states.M1.value, 90);
  net.wires = net.wires.filter((w) => w.to !== 'S1.echo');
  const missing = step(560);
  assert.deepEqual(missing.serial, ['No echo']);
  assert.equal(missing.states.M1.value, 90);
});
test('unpowered or disconnected sonar echoes time out', () => {
  for (const k of ['parkingGate', 'onePinSonar', 'sonarLCD']) {
    const type = demo(k).net.parts.find((q) => q.id === 'S1').type;
    for (const pin of Object.keys(CFSmart.models[type][2])) {
      const { net, step } = demo(k);
      net.wires = net.wires.filter((w) => w.to !== 'S1.' + pin);
      assert.deepEqual(step(20).serial, []);
      const f = step(45);
      if (k === 'sonarLCD') assert.equal(f.states.M1.screen.lines[1].trim(), 'NO ECHO');
      else assert.deepEqual(f.serial, ['No echo'], k + ' ' + pin);
    }
  }
});
test('ultrasonic timing tracks the configured range on every pulse sensor', () => {
  for (const [type, spec] of Object.entries(CFSmart.specs)) {
    if (!spec.triggerUs) continue;
    const key = spec.clock ? 'parkingGate' : 'onePinSonar';
    for (const distance of CFSmart.range(type, 'rangeMm').slice(0, 2)) {
      const doc = CFExample(key),
        sensor = doc.parts.find((q) => q.id === 'S1');
      sensor.type = type;
      sensor.props.rangeMm = distance;
      const net = CFGeometry.expanded(CFGeometry.normal(doc));
      const signal = spec.clock ? 5 : 4;
      const run = (us, timeout = 40000) => {
        const code = `void setup(){
         pinMode(${signal}, OUTPUT);digitalWrite(${signal},HIGH);delayMicroseconds(${us});
         digitalWrite(${signal},LOW);${spec.clock ? '' : 'pinMode(4,INPUT);'}
         Serial.println(pulseInLong(4,HIGH,${timeout}));
         Serial.println(micros());
       }`;
        return compile(code).step(50, inputReader(net, 'U1', 50, {})).serial;
      };
      const width = Math.round(distance * 5.8);
      assert.deepEqual(run(spec.triggerUs), [String(width), String(spec.triggerUs + 200 + width)], type);
      assert.equal(run(spec.triggerUs - 1)[0], '0');
      assert.equal(run(spec.triggerUs, 100)[0], '0');
    }
  }
});
test('servo angles, pulse range, detachment and pin ownership', () => {
  const chip = compile(`#include <Servo.h>
 Servo s;
 void setup(){
   s.attach(9,1000,2000); s.write(200);
   Serial.println(s.readMicroseconds()); delay(5);
   s.writeMicroseconds(1250); Serial.println(s.read()); delay(5);
   s.detach(); Serial.println(s.attached());
 }`);
  const first = chip.step(0);
  assert.deepEqual(first.serial, ['2000']);
  assert.equal(first.signals[0].hz, 50);
  assert.equal(first.signals[0].duty, 0.1);
  assert.deepEqual(chip.step(5).serial, ['45']);
  assert.equal(first.signals[0].servoUs, 2000);
  const detached = chip.step(10);
  assert.deepEqual(detached.serial, ['0']);
  assert.deepEqual(detached.signals, []);
  assert.equal(detached.outputs.D9, 0);
  for (const code of [
    's.attach(50);',
    's.attach(9,2400,544);',
    's.attach(9);t.attach(9);',
    's.attach(9);analogWrite(9,40);',
    's.read(0);',
  ]) {
    assert.throws(() => compile('Servo s; Servo t; void setup(){' + code + '}').step(0));
  }
  assert.throws(() => compile('Servo s; void setup(){s.attach(34);}', 'esp32').step(0));
});
test('servo requires signal, external power and common ground', () => {
  const { net, step } = demo('knobServo');
  const knob = net.parts.find((q) => q.id === 'P1');
  knob.props.value = 0;
  assert.equal(step(0).states.M1.value, 180);
  knob.props.value = 100;
  assert.equal(step(100).states.M1.value, 0);
  for (const end of ['M1.sig', 'M1.gnd', 'M1.vcc', 'U1.GND2']) {
    const case1 = demo('knobServo');
    case1.net.wires = case1.net.wires.filter((w) => w.to !== end);
    assert.equal(case1.step(0).states.M1.active, false, end);
  }
});
test('pulse measurement follows PWM and waits for complete transitions', () => {
  const { net, step } = demo('pwmMeter');
  assert.deepEqual(step(0).serial, []);
  assert.deepEqual(step(3).serial, []);
  assert.deepEqual(step(10).serial, ['High us = 512', 'Low us = 1529']);
  net.wires = [];
  assert.deepEqual(step(550).serial, ['High us = 0', 'Low us = 0']);
});
test('pulse waits inline without printing prematurely or repeating side effects', () => {
  const vm = compile(
    'void setup(){Serial.println(7+ pulseIn(3,HIGH,100)+pulseIn(3,LOW,100)); Serial.println(micros());}',
  );
  assert.deepEqual(vm.step(0).serial, []);
  assert.deepEqual(vm.step(0.1).serial, []);
  assert.deepEqual(vm.step(0.2).serial, ['7', '200']);
  for (const call of [
    'pulseIn(3,HIGH,-1)',
    'pulseIn(3,9)',
    'pulseIn(33,HIGH)',
    'delayMicroseconds(-20)',
    'delayMicroseconds(0.1)',
  ]) {
    assert.throws(() => compile('void setup(){' + call + ';}').step(0));
  }
});

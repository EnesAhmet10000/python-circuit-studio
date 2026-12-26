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

const motion = Object.entries(CFSmart.specs).filter(([, s]) => s.imu);
function request(addr, reg, n) {
  return (
    'Wire.beginTransmission(' +
    addr +
    ');Wire.write(' +
    reg +
    ');Wire.endTransmission(false);Wire.requestFrom(' +
    addr +
    ',' +
    n +
    ');for(int i=0;i<' +
    n +
    ';i++)Serial.println(Wire.read());'
  );
}
function harness(type, code, props = {}) {
  const doc = CFExample('read_' + type);
  Object.assign(doc.parts[1].props, props);
  const chip = compile(
    '#include <Wire.h>\nvoid setup(){Serial.begin(9600);Wire.begin(21,22);' + code + '}',
    'esp32',
  );
  const net = CFGeometry.expanded(CFGeometry.normal(doc));
  return { net, run: (t = 0) => chip.step(t, inputReader(net, 'U1', t, {})).serial.map(Number) };
}
const decode = (bytes, big) =>
  bytes.reduce((out, v, i) => {
    if (i % 2) out.push(((big ? bytes[i - 1] * 256 + v : v * 256 + bytes[i - 1]) << 16) >> 16);
    return out;
  }, []);
test('motion register coverage and independent identities', () => {
  assert.equal(motion.length, 51);
  for (const [type, reg, id] of [
    ['mpu6886', 117, 25],
    ['mpu9255', 117, 115],
    ['lsm6dso', 15, 108],
    ['lsm6ds3', 15, 105],
    ['bmi270', 0, 36],
    ['bmi160', 0, 209],
    ['icm20948', 0, 234],
  ]) {
    assert.deepEqual(harness(type, request(CFBus.addresses[type], reg, 1)).run(), [id]);
  }
});
for (const [type, { imu: s }] of motion)
  test(type + ' reads signed acceleration and rotation in separate bursts from the wired module', () => {
    const addr = CFBus.addresses[type];
    const script = request(addr, s.idReg, 1) + request(addr, s.accelReg, 6) + request(addr, s.gyroReg, 6);
    const { net, run } = harness(type, script, { ax: -0.5, ay: 1, az: 0, gx: 10, gy: 0, gz: -10 });
    const arr = run();
    assert.equal(arr[0], s.identity);
    const a = decode(arr.slice(1, 7), s.bigEndian),
      g = decode(arr.slice(7), s.bigEndian);
    const scale = s.bigEndian || s.family === 'bmi' ? 16384 : 16393;
    assert.ok(Math.abs(a[0] + scale / (s.wide ? 4 : 2)) <= 1);
    assert.ok(Math.abs(a[1] - scale / (s.wide ? 2 : 1)) <= 1);
    assert.equal(a[2], 0);
    assert.ok(g[0] > 100 && g[1] === 0 && g[2] === -g[0]);
    for (const badPin of ['vcc', 'scl', 'sda', 'gnd']) {
      const cut = harness(type, request(addr, s.idReg, 1));
      cut.net.wires = cut.net.wires.filter((w) => w.to !== 'S1.' + badPin);
      assert.deepEqual(cut.run(), [-1]);
    }
    assert.ok(!CFSmart.art(net.parts[1], 'S1').includes('undefined'));
  });
function writeReg(addr, reg, value) {
  return (
    'Wire.beginTransmission(' +
    addr +
    ');Wire.write(' +
    reg +
    ');Wire.write(' +
    value +
    ');Serial.println(Wire.endTransmission());'
  );
}
test('running register changes, signed clipping, pointer advancement, reset and read-only writes', () => {
  const req = request(104, 59, 2);
  const x = harness(
    'mpu6050',
    req + writeReg(104, 28, 16) + req + writeReg(104, 117, 100) + writeReg(104, 107, 128) + req,
    { ax: -4 },
  );
  assert.deepEqual(x.run(), [128, 0, 0, 192, 0, 3, 0, 128, 0]);
  const st = harness('lsm6dso', writeReg(106, 16, 0x48) + request(106, 40, 2), { ax: 1 });
  assert.deepEqual(st.run(), [0, 5, 32]);
  for (const [type, reg, scale] of [
    ['bmi160', 18, 5],
    ['bmi270', 12, 1],
  ]) {
    const reader = harness(type, writeReg(104, 65, scale) + request(104, reg, 2), { ax: -1 });
    assert.deepEqual(reader.run(), [0, 0, 224]);
  }
});
test('power loss clears the range and consecutive reads see new physical inputs', () => {
  const req = request(104, 59, 2);
  const { net, run } = harness('mpu6500', writeReg(104, 28, 8) + req + 'delay(500);' + req, { ax: 1 });
  const initial = run();
  assert.deepEqual(initial, [0, 32, 0]);
  const wires = net.wires;
  net.wires = wires.filter((w) => w.to !== 'S1.vcc');
  run(200);
  net.wires = wires;
  net.parts[1].props.ax = -1;
  assert.deepEqual(run(500).slice(-2), [192, 0]);
});
test('angle helpers, signed words, degree conversion and invalid inputs', () => {
  const chip = compile(
    'void setup(){int16_t x=65535;Serial.println(x);Serial.println(int16_t(32768));Serial.println(round(degrees(atan2(-1,1))));Serial.println(round(sin(HALF_PI)));Serial.println(round(cos(radians(180))));Serial.println(sqrt(sq(-3)+sq(4)));}',
  );
  assert.deepEqual(chip.step(0).serial, ['-1', '-32768', '-45', '1', '-1', '5']);
  assert.throws(() => compile('void setup(){float x=asin(2);}').step(0), /Invalid input/);
});
test('attitude experiments connect their displayed readings to the live sensor', () => {
  const level = demo('imuLevel'),
    first = level.step(0);
  assert.deepEqual(first.serial, ['Roll = 30 / Pitch = 0']);
  Object.assign(level.net.parts[1].props, { ax: -0.5, ay: 0, az: 0.866025 });
  const tilted = level.step(150);
  assert.equal(tilted.serial.at(-1), 'Roll = 0 / Pitch = 30');
  assert.notDeepEqual(tilted.states.M1.screen.ops, first.states.M1.screen.ops);
  const guard = demo('tiltGuard');
  assert.equal(guard.step(0).brightness.L1, 0);
  Object.assign(guard.net.parts[1].props, { ay: -0.5, az: 0.866025 });
  assert.ok(guard.step(150).brightness.L1 > 0.1);
  const arm = demo('balanceArm');
  assert.equal(arm.step(0).states.M1.value, 90);
  Object.assign(arm.net.parts[1].props, { ax: 1, az: 0 });
  assert.equal(arm.step(150).states.M1.value, 0);
  const compass = demo('imuCompass');
  for (const [i, [mx, my, heading]] of [
    [30, 30, '45 deg'],
    [0, -30, '270 deg'],
    [0, 0, 'No field'],
  ].entries()) {
    Object.assign(compass.net.parts[1].props, { mx, my });
    assert.equal(compass.step(i * 200).states.M1.screen.lines[1].trim(), heading);
  }
});

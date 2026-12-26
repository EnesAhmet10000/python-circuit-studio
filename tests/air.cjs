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
function moduleBus(type) {
  const part = CFSmart.models[type][3];
  const values = CFSmart.specs[type].channels.map((k) => part[k]);
  const address = part.address;
  const device = { id: 'S1', type, channels: values };
  const inputs = { device: (_, a) => (a === address ? device : null) };
  const bus = CFBus.runtime(CFControllers.profiles.esp32, (msg) => assert.fail(msg));
  const op = (time, name, ...args) => bus.call('Wire.' + name, args, inputs, {}, new Set(), time);
  return {
    values,
    send(time, ...bytes) {
      op(time, 'beginTransmission', address);
      for (const b of bytes) op(time, 'write', b);
      return op(time, 'endTransmission');
    },
    receive(time, n = 32) {
      const size = op(time, 'requestFrom', address, n);
      assert.equal(op(time, 'available'), size);
      const bytes = Array.from({ length: size }, () => op(time, 'read'));
      assert.equal(op(time, 'read'), -1);
      return bytes;
    },
  };
}
const words = (bytes) => bytes.filter((v, i) => i % 3 === 0).map((hi, i) => hi * 256 + bytes[3 * i + 1]);
test('Sensirion example checksums and integer mode start', () => {
  assert.equal(CFBus.crc8(0xbeef), 0x92);
  assert.equal(CFBus.crc8(0x0500), 0xf6);
  const bus = moduleBus('sps30');
  assert.equal(bus.send(0, 0, 16, 5, 0, 0), 3);
  assert.equal(bus.send(0, 3, 0), 3);
  assert.deepEqual(bus.receive(1000), []);
});
for (const [type, spec] of Object.entries(CFBus.ambient)) {
  test(type + ' reads its own command and frame, detects missing and premature reads', () => {
    const bus = moduleBus(type);
    const periodic = spec.period > 0,
      scd = spec.kind === 'scd';
    const command = spec.command <= 255 ? [spec.command] : [spec.command >> 8, spec.command & 255];
    assert.equal(bus.send(0), 0);
    assert.equal(bus.send(0, 255, 255), 3);
    assert.deepEqual(bus.receive(0), []);
    if (periodic) {
      assert.equal(bus.send(0, ...command), 3);
      assert.equal(bus.send(0, ...(scd ? [33, 177] : type === 'sps30' ? [0, 16, 5, 0, 246] : [0, 33])), 0);
      const check = scd ? [228, 184] : [2, 2];
      assert.equal(bus.send(50, ...check), 0);
      assert.deepEqual(words(bus.receive(75)), [0]);
      assert.equal(bus.send(spec.period, ...check), 0);
      assert.deepEqual(words(bus.receive(spec.period + 25)), [1]);
    }
    const now = spec.period + 50;
    assert.equal(bus.send(now, ...command), 0);
    assert.deepEqual(bus.receive(now), []);
    const data = bus.receive(now + 100);
    assert.deepEqual(bus.receive(now + 101), []);
    const expected = { sht2: 1, sen5: 8 }[spec.kind] ?? bus.values.length;
    assert.equal(data.length, expected * 3);
    for (let i = 0; i < expected; i++) {
      const word = words(data)[i];
      assert.equal(data[i * 3 + 2], CFBus.crc8(word, spec.kind === 'sht2' ? 0 : 255));
    }
    const decoded = words(data);
    if (periodic) {
      if (scd) assert.deepEqual(decoded, [420, 25840, 32768]);
      else if (type === 'sps30') assert.deepEqual(decoded, [8, 15, 18, 22, 90, 110, 118, 120, 121, 520]);
      else {
        assert.deepEqual(decoded.slice(0, 4), [80, 150, 180, 220]);
        if (type !== 'sen50') assert.deepEqual(decoded.slice(4, 6), [5000, 4800]);
        if (type === 'sen69c') assert.deepEqual(decoded.slice(6), [1000, 50, 180, 420]);
        if (type === 'sen66') assert.deepEqual(decoded.slice(6), [1000, 50, 420]);
        if (type === 'sen63c') assert.equal(decoded[6], 420);
      }
      assert.equal(bus.send(now + 200, ...command), 0);
      assert.deepEqual(bus.receive(now + 225), []);
      assert.equal(bus.send(now + 300, ...(scd ? [63, 134] : [1, 4])), 0);
      assert.equal(bus.send(now + 6000, ...command), 3);
    } else if (spec.kind === 'sht2') {
      assert.equal(bus.send(200, 0xf5), type === 'sts21' ? 3 : 0);
      if (type !== 'sts21') assert.equal(words(bus.receive(240))[0] & 3, 2);
    } else {
      assert.equal(decoded[0], 25840);
      if (spec.kind === 'sht4' && bus.values.length === 2)
        assert.deepEqual(data, [100, 240, 213, 114, 176, 220]);
      if (spec.kind === 'shtc') {
        assert.equal(bus.send(200, 0xb0, 0x98), 0);
        assert.equal(bus.send(201, 0x58, 0xe0), 3);
        assert.equal(bus.send(202, 0x35, 0x17), 0);
        assert.equal(bus.send(203, 0x58, 0xe0), 0);
        assert.deepEqual(words(bus.receive(225)), decoded.reverse());
      }
    }
  });
}
test('air display reads new data each second, keeps the packet and drives the LED', () => {
  const a = demo('airStation');
  assert.deepEqual(a.step(1019).serial, []);
  const init = a.step(1020);
  assert.equal(init.states.S1.received.length, 27);
  assert.deepEqual(init.serial, ['PM2.5 = 15 / VOC = 100 / CO2 = 420']);
  assert.equal(init.brightness.L1, 0);
  Object.assign(a.net.parts[1].props, { pm25: 95, celsius: -5.5, carbon: 1850 });
  const dust = a.step(2020);
  assert.ok(dust.brightness.L1 > 0.1);
  assert.equal(words(dust.states.S1.received)[5], 65536 - 1100);
  assert.deepEqual(dust.serial, ['PM2.5 = 95 / VOC = 100 / CO2 = 1850']);
  assert.equal(words(init.states.S1.received)[1], 150);
});
test('two addresses on one bus, collision detection and set point crossing', () => {
  const room = demo('roomCompare');
  assert.deepEqual(room.step(16).serial, ['A - B = 6']);
  room.net.parts[2].props.celsius = 33;
  assert.deepEqual(room.step(516).serial, ['A - B = -9']);
  room.net.parts[2].props.address = 0x45;
  assert.throws(() => room.step(1016), /conflict/);
  const humidity = demo('humidityAlert');
  assert.deepEqual(humidity.step(10).serial, ['RH = 50 / Limit = 60']);
  humidity.net.parts.find((q) => q.id === 'P1').props.value = 20;
  assert.ok(humidity.step(260).brightness.L1 > 0.5);
  const carbon = demo('carbonMeter');
  assert.deepEqual(carbon.step(5000).serial, []);
  assert.deepEqual(carbon.step(5001).serial, ['CO2 = 420']);
});

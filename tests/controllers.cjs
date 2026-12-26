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
for (const [type, board] of Object.entries(CFControllers.profiles)) {
  test(type + ' drives loaded GPIO at its logic voltage and reads the ADC', () => {
    const { step } = demo('blink_' + type);
    const pin = board.pins[board.blink];
    const high = step(0);
    assert.equal(high.outputs[pin], board.volts);
    assert.ok(high.brightness.L1 > 0.15);
    assert.equal(step(500).brightness.L1, 0);
    assert.ok(step(1000).brightness.L1 > 0.15);
    for (const analog of board.adc) {
      const vm = compile('void setup(){Serial.println(analogRead(' + analog + '));}', type);
      assert.deepEqual(vm.step(0, { [analog]: board.volts }).serial, [String(2 ** board.bits - 1)]);
    }
    const pwm = board.pwm[0];
    const pwmVm = compile('void setup(){ analogWrite(' + pwm + ', 127); }', type);
    assert.ok(Math.abs(pwmVm.step(0).outputs[board.pins[pwm]] - (board.volts * 127) / 255) < 1e-6);
  });
}
for (const [type, spec] of Object.entries(CFSmart.specs)) {
  test(type + ' serial readings follow all channels and require connected power and data', () => {
    const { net, step } = demo('read_' + type);
    const props = net.parts.find((q) => q.id === 'S1').props;
    const expected = () => spec.channels.map((k) => k + ' = ' + props[k]);
    const peripheral = Object.hasOwn(CFPorts.devices, type);
    const start = spec.kind === 'uart' ? (spec.clock ? 200 : 50) : 0;
    assert.deepEqual(step(start).serial, expected());
    for (const k of spec.channels) props[k] = CFSmart.range(type, k)[0];
    const updated = step(start + 500).serial;
    assert.deepEqual(
      updated,
      Array.from({ length: spec.kind === 'uart' && !spec.clock ? 5 : 1 }, expected).flat(),
    );
    for (const pin of Object.keys(CFSmart.models[type][2])) {
      const disconnected = demo('read_' + type);
      disconnected.net.wires = disconnected.net.wires.filter((w) => w.to !== 'S1.' + pin);
      if (peripheral)
        assert.deepEqual(
          disconnected.step(start).serial,
          spec.kind === 'spi' ? ['No SPI data'] : [],
          type + ' ' + pin,
        );
      else assert.throws(() => disconnected.step(0), /sensor/i);
    }
  });
}
test('profile-specific restrictions and one board rule', () => {
  assert.throws(() => compile('void setup(){pinMode(34,OUTPUT);}', 'esp32').step(0), /input only/);
  assert.throws(() => compile('void setup(){digitalWrite(A7,HIGH);}', 'nano').step(0), /analog input only/);
  assert.throws(() => compile('void setup(){pinMode(99,OUTPUT);}', 'mega').step(0), /Invalid pin/);
  assert.throws(
    () =>
      CFGeometry.normal({
        parts: [
          { id: 'A', type: 'mega' },
          { id: 'B', type: 'esp32' },
        ],
        wires: [],
      }),
    /one programmable/,
  );
  assert.equal(
    compile('void setup(){pinMode(D1,OUTPUT); digitalWrite(D1,HIGH);}', 'esp8266').step(0).outputs.GPIO5,
    3.3,
  );
});

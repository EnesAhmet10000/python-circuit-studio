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
test('every selectable I2C board runs every sensor template on the correct pin pair', () => {
  const sensors = Object.entries(CFSmart.specs).filter(([, s]) => s.kind === 'i2c');
  let pairs = 0;
  for (const [type, b] of Object.entries(CFControllers.profiles)) {
    assert.ok(b.pins[b.blink] && !b.readonly.includes(b.pins[b.blink]), type);
    assert.ok(b.led == null || b.pins[b.led], type);
    for (const [alias, number] of Object.entries(b.numbers)) assert.ok(b.pins[number], type + ' ' + alias);
    for (const n of CFPorts.defaults(b) ?? []) assert.ok(b.pins[n], type + ' SPI ' + n);
    if (!b.i2c) {
      assert.throws(() => CFExample('read_bme280', { board: type }), /I2C/);
      continue;
    }
    assert.equal(new Set(b.i2c).size, 2);
    for (const [key, sensor] of sensors) {
      const doc = CFGeometry.normal(CFExample('read_' + key, { board: type }));
      const net = CFGeometry.expanded(doc);
      const props = net.parts[1].props;
      const vm = compile(net.sketch, type);
      const out = vm.step(0, inputReader(net, 'U1', 0, {}));
      assert.deepEqual(
        out.serial,
        sensor.channels.map((k) => k + ' = ' + props[k]),
        type + ' ' + key,
      );
      pairs++;
    }
    const board = CFGeometry.normal(CFExample('read_bme280', { board: type }));
    const scan = compile(
      '#include <Wire.h>\nvoid setup(){Wire.begin();Wire.beginTransmission(0x76);Serial.println(Wire.endTransmission()); Serial.println(SDA); Serial.println(SCL);}',
      type,
    );
    assert.deepEqual(
      scan.step(0, inputReader(CFGeometry.expanded(board), 'U1', 0, {})).serial,
      ['0', ...b.i2c.map((k) => String(b.numbers[k]))],
      type,
    );
  }
  assert.equal(pairs, 9660);
  assert.throws(() => CFExample('read_dht11', { board: 'mega' }), /I2C/);
  assert.throws(() => CFExample('read_bme280', { board: '__proto__' }), /I2C/);
});
test('variant-specific aliases differ between XIAO C6 and C6, and SPI follows board defaults', () => {
  const source =
    'void setup(){ Serial.println(SDA);Serial.println(SCL);Serial.println(SCK);Serial.println(MISO);Serial.println(MOSI);Serial.println(SS); }';
  for (const [type, expected] of [
    ['xiao_esp32c6', [22, 23, 19, 20, 18, 21]],
    ['esp32_c6', [23, 22, 21, 20, 19, 18]],
    ['portenta_h7', [11, 12, 9, 10, 8, 7]],
    ['lolin_s3_mini_pro', [12, 11, 40, 39, 38, 37]],
  ])
    assert.deepEqual(compile(source, type).step(0).serial, expected.map(String));
  assert.equal(
    compile('void setup(){pinMode(D3,OUTPUT);digitalWrite(D3,HIGH);}', 'xiao_esp32c6').step(0).outputs.GPIO21,
    3.3,
  );
  assert.deepEqual(
    compile('void setup(){Serial.println(analogRead(A2));}', 'xiao_esp32c3').step(0, { GPIO4: 3.3 }).serial,
    ['4095'],
  );
  assert.deepEqual(
    compile('void setup(){Serial.println(analogRead(A1));}', 'gemma').step(0, { D2: 3.3 }).serial,
    ['1023'],
  );
});

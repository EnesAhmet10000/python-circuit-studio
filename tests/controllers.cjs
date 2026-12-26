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
function electricalExpected(type) {
  const meter = CFSmart.specs[type].meter;
  if (meter.bits) {
    const code = meter.bits === 12 ? 1650 : 26400;
    return meter.mux ? [1650, 0, 825, 0, 1650, 825, code, code / 2] : [1650, code];
  }
  return {
    ina219: [3.3, 11, 36.3],
    ina226: [3.29875, 11, 36.28625],
    ina260: [3.3, 11.25, 37.125],
    ina228: [3.29863281, 10.996875, 36.27465271, 0, 0],
    ina237: [3.3, 11, 36.3],
    ina238: [3.3, 11, 36.3],
    ina3221: [3.296, 10.8, 35.5968, 3.296, 14.8, 48.7808, 3.296, 7.2, 23.7312],
  }[type];
}
for (const [type, spec] of Object.entries(CFSmart.specs)) {
  if (spec.adc) {
    test(type + ' tracks input and checks each SPI line', () => {
      const { net, step } = demo('read_' + type);
      const expected = (f) =>
        spec.channels.map(
          (k, i) => k + ' = ' + (i ? 0 : Math.min(spec.adc.scale - 1, Math.round(f * spec.adc.scale))),
        );
      assert.deepEqual(step(0).serial, expected(0.5));
      net.parts[2].props.value = 25;
      assert.deepEqual(step(500).serial, expected(0.25));
      net.parts[2].props.value = 100;
      assert.deepEqual(step(1000).serial, expected(1));
      for (const key of ['vcc', 'gnd', 'sck', 'miso', 'cs', ...(spec.adc.mosi ? ['mosi'] : [])]) {
        const cut = demo('read_' + type);
        cut.net.wires = cut.net.wires.filter((w) => w.to !== 'S1.' + key);
        assert.deepEqual(cut.step(0).serial, ['No SPI data'], key);
      }
    });
    continue;
  }
  if (spec.meter) {
    test(type + ' senses wired inputs, signed readings, calibration and open connections', () => {
      const { net, step } = demo('read_' + type);
      const meter = spec.meter;
      const values = (ms) => step(ms).states.S1.channels;
      const input = net.parts.find((q) => q.id === (meter.bits ? 'P1' : 'RV1'));
      const props = net.parts[1].props;
      const init = values(0);
      assert.deepEqual(init, electricalExpected(type));
      input.props.value = 25;
      const changed = values(500);
      if (meter.bits) {
        assert.equal(changed[0], 825);
        if (meter.mux) assert.equal(changed[2], init[2]);
        if ('gainIndex' in props) {
          props.gainIndex = 5;
          assert.equal(values(600)[meter.mux ? 6 : 1], 2 ** (meter.bits - 1) - 1);
          props.gainIndex = 2;
        }
      } else {
        assert.ok(changed[1] > init[1] * 1.4);
        if (meter.lanes === 3) assert.deepEqual(changed.slice(3), init.slice(3));
        if (type === 'ina228') {
          assert.ok(Math.abs(changed[3] - init[2] * 0.5) < 1e-5);
          assert.ok(Math.abs(changed[4] - init[1] * 0.5) < 1e-5);
          assert.deepEqual(values(500), changed);
        }
      }
      props[meter.control] = 1;
      assert.ok(Math.abs(values(650)[meter.bits ? 0 : 1] - (changed[meter.bits ? 0 : 1] - 1)) < 1e-9);
      props[meter.control] = 0;
      const pair = meter.inputs.slice(0, 2).map((pin) => 'S1.' + pin);
      for (const wire of net.wires)
        for (const end of ['from', 'to']) {
          const i = pair.indexOf(wire[end]);
          if (i >= 0) wire[end] = pair[1 - i];
        }
      assert.equal(values(700)[meter.mux ? 4 : meter.bits ? 0 : 1], -changed[meter.bits ? 0 : 1]);
      net.wires = net.wires.filter((w) => w.from !== pair[1] && w.to !== pair[1]);
      assert.equal(values(900)[meter.mux ? 4 : meter.bits ? 0 : 1], 0);
      for (const pin of ['vcc', 'gnd', 'sda', 'scl']) {
        const cut = demo('read_' + type);
        cut.net.wires = cut.net.wires.filter((w) => w.to !== 'S1.' + pin);
        assert.throws(() => cut.step(0), /sensor/i);
      }
    });
    continue;
  }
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
      assert.throws(() => CFExample('read_bme280', { board: type }), /compatible/);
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
        sensor.channels.map((k, i) => k + ' = ' + (sensor.meter ? electricalExpected(key)[i] : props[k])),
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
  assert.equal(pairs, 79618);
  assert.throws(() => CFExample('read_max31855', { board: 'gemma' }), /compatible/);
  assert.throws(() => CFExample('read_bme280', { board: '__proto__' }), /compatible/);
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

test('all selectable non-I2C sensor templates run against the target board pins', () => {
  let pairs = 0;
  const groups = {};
  for (const [type, kind] of Object.entries(CFSensorLab.experiments)) {
    if (kind === 'i2c') continue;
    const name = 'read_' + type,
      spec = CFSmart.specs[type];
    for (const [board, b] of Object.entries(CFControllers.profiles)) {
      const tag = board + ' ' + type;
      if (!CFSensorLab.supports(name, board)) {
        assert.throws(() => CFExample(name, { board }), /compatible/);
        continue;
      }
      const doc = CFGeometry.normal(CFExample(name, { board })),
        net = CFGeometry.expanded(doc);
      const vm = compile(net.sketch, board),
        memory = {};
      const measure = (at) => {
        const r = vm.step(at, inputReader(net, 'U1', at, memory));
        const frame = solve(net, r.outputs, { timeMs: at, memory });
        assert.deepEqual(frame.warnings, [], tag);
        return r.serial;
      };
      const q = net.parts.find((p) => p.id === 'S1');
      assert.equal(net.parts[0].type, board);
      if (spec) {
        const start = kind === 'uart' ? (spec.clock ? 200 : 50) : 0;
        assert.deepEqual(
          measure(start),
          spec.channels.map((k, i) => k + ' = ' + (spec.adc ? (i ? 0 : spec.adc.scale / 2) : q.props[k])),
          tag,
        );
      } else {
        const prop = Object.keys(q.props).find((k) => !['rotation', 'ohms', 'tripPct'].includes(k));
        const [min, max] = CFCatalog.range(type, prop) ?? [false, true];
        q.props[prop] = type === 'ky025' ? 0 : min;
        const low = measure(0);
        q.props[prop] = max;
        const high = measure(500);
        assert.notDeepEqual(high, low, tag);
        if (kind === 'dual') {
          assert.notEqual(low[1], high[1], tag);
          assert.match(high[1], /^DO = [01]$/);
        }
        if (kind === 'input') assert.deepEqual(high, ['Digital = 1'], tag);
        else
          for (const reading of [low, high]) {
            assert.match(reading[0], /^ADC = \d+$/, tag);
            assert.ok(+reading[0].slice(6) < 2 ** b.bits, tag);
          }
      }
      pairs++;
      groups[kind] = (groups[kind] || 0) + 1;
    }
  }
  assert.equal(pairs, 40010);
  assert.equal(groups.uart, 3210);
  assert.equal(groups.spi, 6279);
});
test('changing the trip point leaves AO unchanged and cutting power releases both outputs', () => {
  const net = CFGeometry.expanded(CFGeometry.normal(CFExample('read_mq2')));
  const p = net.parts[1].props;
  p.responsePct = 40;
  const get = () => solve(net).states.S1;
  const before = get();
  p.tripPct = 40;
  const after = get();
  assert.ok(Math.abs(before.analog - after.analog) < 1e-9);
  assert.ok(before.digital > 4.9 && after.digital < 0.01);
  assert.equal(after.tripped, true);
  net.wires = net.wires.filter((w) => w.to !== 'S1.vcc');
  const off = get();
  assert.deepEqual([off.powered, off.analog, off.digital], [false, 0, 0]);
});
test('instrumentation amplifier respects gain, polarity and the supply limit', () => {
  const doc = CFGeometry.normal(CFExample('read_thermocouple'));
  const sensor = doc.parts[1].props;
  const reading = () => solve(CFGeometry.expanded(doc)).states.A1.value;
  sensor.celsius = 25;
  assert.ok(Math.abs(reading()) < 0.001);
  sensor.celsius = 125;
  assert.ok(Math.abs(reading() - 1.23) < 0.001);
  doc.parts[2].props.voltageGain = 2000;
  assert.ok(reading() <= 5 && reading() > 4.9);
  sensor.celsius = -10;
  assert.ok(Math.abs(reading()) < 0.001);
});

test('pasted board targets resolve to the same logical pins, examples and sketch', () => {
  let total = 0;
  for (const [type, profile] of Object.entries(CFControllers.profiles)) {
    for (const id of profile.targets ?? []) {
      assert.equal(CFControllers.resolveBoard(id), type);
      const sample = CFExample('read_dht22', { board: id });
      assert.deepEqual(sample, CFExample('read_dht22', { board: type }));
      total++;
    }
  }
  assert.equal(total, 585);
  assert.equal(CFControllers.resolveBoard('esp32:esp32:lilygo_t3s3'), undefined);
  assert.equal(CFControllers.resolveBoard('esp8266:esp8266:sonoff'), undefined);
  assert.equal(CFControllers.resolveBoard('arduino:avr:uno'), 'uno');
  assert.equal(
    CFControllers.resolveBoard('esp8266:esp8266:arduino-esp8266:BoardModel=starottodeved'),
    'esp8266_arduino_uart',
  );
});

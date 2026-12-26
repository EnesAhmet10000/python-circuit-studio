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
test('OLED responds to a live sensor without mutating the previous frame', () => {
  const { step, net } = demo('weatherOLED');
  const first = step(0).states.M1.screen;
  const props = net.parts.find((x) => x.id === 'S1').props;
  props.celsius = 16.2;
  props.pressure = 987;
  props.humidity = 72;
  assert.deepEqual(
    step(500)
      .states.M1.screen.ops.filter((x) => x.kind === 'text')
      .map((x) => x.text.trim()),
    ['WEATHER   /   BME280', '16.2', 'C', 'Humidity', '72', '%', 'Pressure', '987', 'hPa'],
  );
  assert.equal(first.ops[2].text, '24.0');
});
test('DHT and LCD readings change on the sampling interval', () => {
  const { step, net } = demo('climateLCD');
  const first = step(0).states.M1.screen;
  net.parts.find((x) => x.id === 'S1').props.celsius = -5;
  assert.equal(step(1999).states.M1.screen.lines[0].trim(), 'Temp   24.0 C');
  assert.equal(step(2000).states.M1.screen.lines[0].trim(), 'Temp   -5.0 C');
  assert.equal(first.lines[0].trim(), 'Temp   24.0 C');
});
test('refreshing a progress bar and counter requires no GPIO changes', () => {
  const oled = demo('progressOLED');
  assert.equal(oled.step(0).states.M1.screen.ops.at(-1).w, 0);
  assert.equal(oled.step(200).states.M1.screen.ops.at(-1).w, 5);
  const lcd = demo('megaLCD');
  assert.equal(lcd.step(0).states.M1.screen.lines[3].trim(), '0');
  assert.equal(lcd.step(1000).states.M1.screen.lines[3].trim(), '1');
});
test('missing power, ground, SDA or SCL prevents detection', () => {
  for (const key of ['weatherOLED', 'climateLCD', 'progressOLED', 'megaLCD']) {
    for (const pin of ['vcc', 'gnd', 'sda', 'scl']) {
      const { step, net } = demo(key);
      net.wires = net.wires.filter((w) => w.to !== 'M1.' + pin);
      assert.throws(() => step(0), /respond|ready/, key + ' ' + pin);
    }
  }
});
test('scanner handles ACK, missing devices, conflicts and a changed address', () => {
  const { step, net } = demo('scanI2C');
  assert.deepEqual(step(0).serial, ['0x23', '0x76']);
  net.parts[2].props.address = 0x77;
  assert.deepEqual(step(2000).serial, ['0x23', '0x77']);
  net.wires = net.wires.filter((w) => w.to !== 'M1.vcc');
  assert.deepEqual(step(4000).serial, ['0x77']);
  const conflict = demo('scanI2C');
  conflict.net.parts[2].props.address = 0x23;
  assert.throws(() => conflict.step(0), /address conflict/);
});
function runBus(code, key = 'scanI2C') {
  const { net } = demo(key);
  const vm = compile(code, net.parts[0].type);
  return vm.step(0, inputReader(net, 'U1', 0, {}));
}
test('sensorRead supports explicit selection, Wire reads a chip identity byte', () => {
  const result = runBus(`void setup(){
    Serial.println(sensorRead(21,0,22,0x23));
    Serial.println(sensorRead(21,2,22,0x76));
    Wire.begin(SDA,SCL);
    Wire.beginTransmission(0x76);
    Wire.write(0xD0);
    Serial.println(Wire.endTransmission(false));
    Serial.println(Wire.requestFrom(0x76,1));
    Serial.println(Wire.available());
    Serial.println(Wire.read(),HEX);
    Serial.println(Wire.read());
  }`);
  assert.deepEqual(result.serial, ['250', '1013', '0', '1', '1', '60', '-1']);
  assert.throws(() => runBus('void setup(){sensorRead(21,0,22);}'), /one sensor/);
  assert.throws(() => runBus('void setup(){sensorRead(21,0,22,0x30);}'), /missing/);
});
test('rejects shorted lines, swapped pins, invalid models, headers and arguments', () => {
  assert.throws(() => runBus('void setup(){Wire.begin(21,21);}'), /Invalid/);
  assert.throws(
    () => runBus('void setup(){pinMode(21,OUTPUT);digitalWrite(21,LOW);sensorRead(21,0,22,0x23);}'),
    /shorted/,
  );
  assert.throws(() => runBus('void setup(){sensorRead(22,0,21,0x23);}'), /missing/);
  assert.throws(
    () => runBus('DHT d(4,DHT11);void setup(){d.begin();d.readHumidity();}', 'climateLCD'),
    /sensor/,
  );
  for (const s of [
    'Wire.write(1,2);',
    'Wire.constructor();',
    'Wire.beginTransmission(128);',
    'Wire.begin(34,35);',
    'Wire.read(3);',
  ])
    assert.throws(() => runBus('void setup(){' + s + '}'));
  assert.throws(() => runBus('#include <Unknown.h>\nvoid setup(){}'));
  for (const address of [0, 7, 120, 32.5])
    assert.throws(() =>
      CFGeometry.normal({ parts: [{ id: 'M', type: 'lcd1602', props: { address } }], wires: [] }),
    );
});
test('display text is escaped and changes stay buffered until display()', () => {
  const output = runBus(
    `Adafruit_SSD1306 d(128,64,&Wire,-1);
    void setup(){d.begin(SSD1306_SWITCHCAPVCC,0x3C);d.print("<svg>&");d.display();d.clearDisplay();d.print("later");}`,
    'weatherOLED',
  );
  const svg = CFBus.art({ type: 'ssd1306', id: 'M1' }, 'test', {
    powered: true,
    screen: output.outputs.__screens.M1,
  });
  assert.match(svg, /&lt;svg&gt;&amp;/);
  assert.doesNotMatch(svg, /later/);
});

function muxRun(doc, source) {
  const net = CFGeometry.expanded(CFGeometry.normal(doc));
  const chip = compile('void setup(){Wire.begin(21,22);' + source + '}', 'esp32');
  return chip.step(0, inputReader(net, 'U1', 0, {}));
}
const choose = (n, addr = 112, end = true) =>
  'Wire.beginTransmission(' +
  addr +
  ');Wire.write(' +
  n +
  ');Wire.endTransmission(' +
  (end ? 'true' : 'false') +
  ');';
const probe = 'Wire.beginTransmission(0x76);Serial.println(Wire.endTransmission());';
const fetchControl = 'Wire.requestFrom(0x70,1); Serial.println(Wire.read());';
const readAir = 'Serial.println(sensorRead(21,0,22,0x76));';
for (const [type, hub] of Object.entries(CFBus.switches)) {
  test(type + ' selects each physical pair and reports its control byte', () => {
    for (let i = 0; i < hub.count; i++) {
      const doc = CFExample('twinWeather');
      doc.parts[1].type = type;
      doc.parts.pop();
      doc.wires = doc.wires.filter((w) => !w.to.startsWith('S2.'));
      for (const w of doc.wires) if (w.from.startsWith('X1.s')) w.from = w.from.slice(0, -1) + i;
      const command = hub.enable ? hub.enable + i : 1 << i;
      const result = muxRun(doc, probe + choose(command) + fetchControl + readAir + choose(0) + probe);
      assert.deepEqual(result.serial, [
        type === 'pca9547' && i === 0 ? '0' : '2',
        String(command),
        '21',
        '2',
      ]);
      assert.equal(result.outputs.__switches.X1, 0);
    }
  });
}
test('simultaneous selection, address collisions, isolation, held-low lines and STOP', () => {
  const doc = CFExample('twinWeather');
  assert.throws(() => muxRun(doc, choose(3) + probe), /conflict/);
  assert.throws(() => muxRun(doc, choose(0) + readAir), /missing/);
  assert.deepEqual(muxRun(doc, choose(1, 112, false) + probe + probe + choose(2) + readAir).serial, [
    '2',
    '0',
    '32',
  ]);
  assert.deepEqual(muxRun(doc, choose(2) + 'Serial.println(sensorRead(21,0,22));').serial, ['32']);
  doc.parts[3].props.address = 0x77;
  assert.deepEqual(muxRun(doc, choose(3) + readAir + readAir.replace('0x76', '0x77')).serial, ['21', '32']);
  doc.wires.push({ from: 'U1.GND', to: 'X1.sd1', color: '#000000', points: [] });
  assert.deepEqual(muxRun(doc, choose(1) + readAir).serial, ['21']);
  assert.throws(() => muxRun(doc, choose(2) + probe), /shorted/);
});
test('nested channel masks and control state survive across steps without mutating past snapshots', () => {
  const doc = CFExample('twinWeather');
  doc.parts.push({ type: 'tca9543a', id: 'X2', x: 1000, y: 100, props: { address: 0x71 } });
  for (const w of doc.wires) if (w.from.startsWith('X1.s')) w.from = w.from.replace('X1.', 'X2.');
  for (const [from, to] of [
    ['X1.sd2', 'sda'],
    ['X1.sc2', 'scl'],
    ['U1.3V3', 'vcc'],
    ['U1.GND', 'gnd'],
  ]) {
    doc.wires.push({ from, to: 'X2.' + to, color: '#123abc', points: [] });
  }
  assert.deepEqual(
    muxRun(doc, choose(4) + choose(2, 113) + readAir + choose(0) + probe + choose(4) + readAir).serial,
    ['32', '2', '32'],
  );
  const d = demo('twinWeather');
  const first = d.step(0);
  assert.equal(d.step(750).states.X1.mask, 2);
  assert.equal(first.outputs.__switches.X1, 1);
  assert.equal(first.states.X1.mask, 1);
  assert.deepEqual(first.serial, ['Room 1 = 21 C / 45 %']);
  for (const pin of ['gnd', 'vcc', 'scl', 'sda']) {
    const d = CFExample('twinWeather');
    d.wires = d.wires.filter((w) => w.to !== 'X1.' + pin);
    assert.deepEqual(muxRun(d, choose(1) + probe).serial, ['2']);
  }
});
test('two identical LCD addresses have independent backing stores', () => {
  const d = demo('dualLCD');
  const first = d.step(0).states;
  const last = d.step(1500).states;
  assert.equal(last.M1.screen.lines[0].trim(), 'Platform 1');
  assert.equal(last.M2.screen.lines[0].trim(), 'Platform 2');
  assert.match(last.M1.screen.lines[1], /Train 10/);
  assert.match(last.M2.screen.lines[1], /Train 11/);
  assert.equal(first.M2.screen.lines[1].trim(), '');
});
test('each ToF zone maps to one OLED cell and updates the count, range and serial output', () => {
  const d = demo('depthOLED');
  for (let i = 0; i < 64; i++) {
    const props = d.net.parts[1].props;
    for (let j = 0; j < 64; j++) props['zone' + j + 'Mm'] = i === j ? 100 + i : 1000;
    const frame = d.step(500 * i);
    const ops = frame.states.M1.screen.ops;
    const cells = ops.filter((op) => op.kind === 'fill');
    assert.equal(cells.length, 1);
    assert.equal(cells[0].x, (i % 8) * 8);
    assert.equal(cells[0].y, Math.floor(i / 8) * 8);
    assert.deepEqual(frame.serial, ['Nearest mm = ' + (100 + i)]);
    assert.equal(ops.at(-1).text, '1');
  }
  const range = demo('rangeMux');
  assert.equal(range.step(0).serial.at(-1), 'Nearest mm = 250');
  range.net.parts.at(-1).props.rangeMm = 123;
  assert.equal(range.step(500).serial.at(-1), 'Nearest mm = 123');
});

test('switch defaults are restored when the module loses power during a delay', () => {
  for (const type of ['tca9548a', 'pca9547']) {
    const doc = CFExample('twinWeather');
    doc.parts[1].type = type;
    const chip = compile(
      'void setup(){Wire.begin(21,22);' +
        choose(type === 'pca9547' ? 9 : 2) +
        readAir +
        'delay(600);' +
        probe +
        '}',
      'esp32',
    );
    const sample = (t) => chip.step(t, inputReader(CFGeometry.expanded(CFGeometry.normal(doc)), 'U1', t, {}));
    const wires = doc.wires;
    assert.deepEqual(sample(0).serial, ['32']);
    doc.wires = wires.filter((w) => w.to !== 'X1.vcc');
    assert.equal(sample(300).outputs.__switches.X1, undefined);
    doc.wires = wires;
    assert.deepEqual(sample(600).serial, [type === 'pca9547' ? '0' : '2']);
  }
});

test('PCA9685 drives independent mirrored servos, preserves old frames and fades an LED over Wire', () => {
  const { net, step } = demo('servoBank'),
    a = step(0),
    b = step(1200);
  assert.deepEqual([a.states.M1.value, a.states.M2.value], [45, 135]);
  assert.deepEqual([b.states.M1.value, b.states.M2.value], [90, 90]);
  assert.equal(solve(net, a.outputs).states.M1.value, 45);
  assert.equal(a.states.X1.duties.filter(Boolean).length, 2);
  const fade = demo('pwmFader');
  const start = fade.step(0),
    end = fade.step(900);
  assert.equal(start.states.X1.duties[0], 2400 / 4096);
  assert.ok(start.brightness.L1 > 0 && start.brightness.L1 < end.brightness.L1);
});
test('linked encoder reads the moving shaft and can return to manual input', () => {
  const { step, net } = demo('shaftFollow');
  assert.equal(step(0).states.S1.raw, 512);
  assert.deepEqual(step(50).serial, ['AS5600 deg = 45']);
  const moved = step(390);
  assert.equal(moved.states.S1.value, moved.states.M1.value);
  const props = net.parts.find((q) => q.id === 'S1').props;
  props.shaftId = '';
  props.shaftDeg = 270;
  assert.equal(step(560).serial.at(-1), 'AS5600 deg = 270');
  props.shaftId = 'Missing';
  const frame = solve(net, moved.outputs);
  assert.match(frame.warnings.join(' '), /No shaft/);
  assert.deepEqual(frame.states.S1.channels, []);
  props.shaftId = '<b>';
  assert.throws(() => CFGeometry.normal(net), /shaft ID/);
});
test('Wire reads the correct low bits, alignment and register boundaries for each angle format', () => {
  for (const [type, base, bits, shift] of [
    ['as5600', 12, 12, 0],
    ['as5600l', 14, 12, 0],
    ['as5048b', 254, 14, 0],
    ['mt6701', 3, 14, 2],
  ]) {
    const address = CFBus.addresses[type],
      doc = CFExample('read_' + type);
    for (const angle of [0, 31.73, 359.99]) {
      doc.parts[1].props.shaftDeg = angle;
      const net = CFGeometry.expanded(CFGeometry.normal(doc));
      const code =
        'void setup(){Serial.begin(9600);Wire.begin(21,22);Wire.beginTransmission(' +
        address +
        ');Wire.write(' +
        base +
        ');Wire.endTransmission(false);Wire.requestFrom(' +
        address +
        ',2);Serial.println(Wire.read());Serial.println(Wire.read());}';
      const got = compile(code, 'esp32').step(0, inputReader(net, 'U1', 0, {}));
      const raw = Math.floor((angle * 2 ** bits) / 360);
      assert.deepEqual(
        got.serial,
        [String(raw >> (bits === 12 ? 8 : 6)), String(bits === 12 ? raw & 255 : (raw & 63) << shift)],
        type,
      );
    }
  }
});
test('PWM library and Wire share registers across sleep, OE, prescale and full-on overrides', () => {
  const net = demo('servoBank').net;
  const chip = compile(
    `#include <Adafruit_PWMServoDriver.h>
Adafruit_PWMServoDriver pwm;
void setup(){
  Serial.begin(9600);
  pwm.begin();
  pwm.setPWMFreq(50);
  pwm.setPWM(2,4000,104);
  pwm.setPin(3,0,true);
  pwm.setPin(4,4095,true);
  Serial.println(pwm.getPWM(2));
  Serial.println(pwm.getPWM(2,true));
  Serial.println(pwm.readPrescale());
  delay(100);
  pwm.sleep();
  delay(100);
  pwm.wakeup();
  delay(100);
  Wire.beginTransmission(64);
  Wire.write(253);
  Wire.write(16);
  Wire.endTransmission();
}`,
    'esp32',
  );
  const run = (t) => chip.step(t, inputReader(net, 'U1', t, {}));
  const a = run(0);
  assert.deepEqual(a.serial, ['4000', '104', '121']);
  const d = solve(net, a.outputs).states.X1.duties;
  assert.deepEqual(d.slice(2, 5), [200 / 4096, 1, 0]);
  assert.equal(solve(net, run(100).outputs).states.X1.enabled, false);
  assert.deepEqual(solve(net, run(200).outputs).states.X1.duties, d);
  assert.ok(solve(net, run(300).outputs).states.X1.duties.every((v) => v === 0));
  net.wires.push({ from: 'U1.3V3', to: 'X1.oe' });
  assert.equal(solve(net, a.outputs).states.X1.enabled, false);
});

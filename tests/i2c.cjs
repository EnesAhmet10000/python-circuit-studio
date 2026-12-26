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

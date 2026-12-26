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
function exercise(name, source, modify = () => {}) {
  const net = CFGeometry.expanded(CFGeometry.normal(CFExample(name)));
  modify(net);
  const chip = compile(source || net.sketch, net.parts[0].type);
  const memory = {};
  return {
    net,
    chip,
    step(ms) {
      const result = chip.step(ms, inputReader(net, 'U1', ms, memory));
      return { ...result, ...solve(net, result.outputs, { timeMs: ms, memory }) };
    },
  };
}
test('commands scheduled during delays are visible on the first eligible loop', () => {
  const { chip, step } = exercise('serialLamp');
  chip.send('0', 53);
  chip.send('1', 17);
  assert.equal(step(10).outputs.D5, 0);
  assert.deepEqual(step(20).serial, ['LED ON']);
  assert.ok(step(50).brightness.L1 > 0.2);
  assert.deepEqual(step(60).serial, ['LED OFF']);
  assert.equal(step(80).brightness.L1, 0);
});
test('monitor handles empty reads, character literals, shifts and partial output', () => {
  const chip = compile(`void setup(){
    Serial.println(Serial.peek());Serial.println(Serial.available());
    Serial.write(Serial.read());Serial.write('!');Serial.write('\\n');
    Serial.println(Serial.read());Serial.println(Serial.available());
    Serial.println(2 << 3 + 1);Serial.println((0xFF00 >> 8) & 0xFF);
    Serial.print("wait");
  }`);
  chip.send('A');
  const f = chip.step(0);
  assert.deepEqual(f.serial, ['65', '1', 'A!', '-1', '0', '32', '255']);
  assert.equal(f.partial, 'wait');
  chip.clearPartial();
  assert.equal(chip.step(10).partial, '');
});
test('bounded UTF-8 monitor input, newlines, isolation and parsing', () => {
  const a = exercise('serialLCD'),
    b = exercise('serialLCD');
  a.chip.send('سلام\nTürkçe\n');
  assert.equal(a.step(0).states.M1.screen.lines[1].trim(), 'سلام');
  assert.equal(a.step(20).states.M1.screen.lines[1].trim(), 'Türkçe');
  assert.equal(b.step(20).states.M1.screen.lines[1].trim(), '');
  assert.throws(() => a.chip.send('ç'.repeat(2049)), /buffer/);
  assert.throws(() => a.chip.send('bad', -1));
  const arm = exercise('serialArm');
  arm.chip.send('120\r\n181\n');
  const f = arm.step(100);
  assert.equal(f.states.M1.value, 120);
  arm.chip.send('-45', 110);
  assert.deepEqual(arm.step(130).serial, ['Out of range']);
  assert.deepEqual(f.serial.slice(-2), ['Angle = 120', 'Out of range']);
});
test('UART known frames use the expected byte order, units and checksums', () => {
  assert.deepEqual(CFPorts.packet('mhz19b', [500]), [255, 134, 1, 244, 0, 0, 0, 0, 133]);
  assert.deepEqual(CFPorts.packet('a02yyuw', [1953]), [255, 7, 161, 167]);
  assert.deepEqual(CFPorts.packet('us100_uart', [513, 24], 0x55), [2, 1]);
  assert.deepEqual(CFPorts.packet('us100_uart', [513, 24], 0x50), [69]);
  assert.deepEqual(CFPorts.packet('tfmini_plus', [3000, 24]), [89, 89, 44, 1, 88, 2, 192, 8, 1]);
  const pm = CFPorts.packet('pms5003', [1, 258, 513]);
  assert.equal(pm.length, 32);
  assert.deepEqual(pm.slice(10, 16), [0, 1, 1, 2, 2, 1]);
  assert.equal(
    pm[30] * 256 + pm[31],
    pm.slice(0, -2).reduce((a, b) => a + b, 0),
  );
  assert.deepEqual(CFPorts.packet('sds011', [12, 38]), [170, 192, 120, 0, 124, 1, 18, 52, 59, 171]);
});
test('SoftwareSerial observes the response delay, baud and pin assignments', () => {
  const code = `#include <SoftwareSerial.h>
  SoftwareSerial port(10,11);
  void setup(){
   port.begin(9600);port.write(0x55);
   Serial.println(port.available());delay(55);
   Serial.println(port.available());Serial.println(port.peek());Serial.println(port.read());
   Serial.println(port.read());Serial.println(port.read());
  }`;
  assert.deepEqual(exercise('softRange', code).step(55).serial, ['0', '2', '1', '1', '194', '-1']);
  for (const invalid of [
    code.replace('10,11', '11,10'),
    code.replace('9600', '4800'),
    code.replace('0x55', '0x20'),
  ]) {
    assert.deepEqual(exercise('softRange', invalid).step(55).serial, ['0', '0', '-1', '-1', '-1', '-1']);
  }
});
test('ESP UART remaps RX/TX and Mega rejects mismatched baud and malformed command', () => {
  const source = CFExample('read_mhz19b').sketch;
  for (const s of [
    source.replace('0x79', '0x70'),
    source.replace('Serial1.begin(9600)', 'Serial1.begin(19200)'),
  ])
    assert.deepEqual(exercise('read_mhz19b', s).step(150).serial, []);
  const e = exercise(
    'read_mhz19b',
    'HardwareSerial gas(2);\n' +
      source.replaceAll('Serial1', 'gas').replace('gas.begin(9600)', 'gas.begin(9600,SERIAL_8N1,16,17)'),
    (net) => {
      net.parts[0].type = 'esp32';
      for (const w of net.wires)
        w.from = w.from.replace('D18', 'GPIO17').replace('D19', 'GPIO16').replace('5V', '3V3');
    },
  );
  assert.deepEqual(e.step(150).serial, ['carbon = 420']);
});
test('SPI latches on select and resets on deselect, including negative temperatures', () => {
  const code = `#include <SPI.h>
    void setup(){
      pinMode(SS,OUTPUT);SPI.begin();
      digitalWrite(SS,HIGH);Serial.println(SPI.transfer(0));
      digitalWrite(SS,LOW);Serial.println(SPI.transfer(0));delay(10);Serial.println(SPI.transfer(0));
      digitalWrite(SS,HIGH);digitalWrite(SS,LOW);Serial.println(SPI.transfer16(0));
    }`;
  const t = exercise('read_max6675', code);
  assert.deepEqual(t.step(0).serial, ['255', '15']);
  t.net.parts[1].props.probeC = 100;
  assert.deepEqual(t.step(10).serial, ['160', '3200']);
  const negative = exercise('read_max31855');
  negative.net.parts[1].props.probeC = -13.25;
  negative.net.parts[1].props.junctionC = -4.0625;
  const f = negative.step(0);
  assert.deepEqual(f.serial, ['probeC = -13.25', 'junctionC = -4.0625']);
  assert.deepEqual(f.states.S1.received, [255, 44, 251, 240]);
});
test('two active peripherals on one input produce an explicit error', () => {
  for (const name of ['read_mhz19b', 'read_max6675']) {
    const test = exercise(name, null, (net) => {
      net.parts.push({ ...net.parts[1], id: 'S2' });
      net.wires.push(...net.wires.map((w) => ({ ...w, to: w.to.replace('S1.', 'S2.') })));
    });
    assert.throws(() => test.step(200), /conflict/);
  }
});
test('unsupported port access and malformed bytes fail within the interpreter', () => {
  for (const body of [
    'SPI.transfer(1);',
    'SPI.begin();SPI.transfer(256);',
    'SPI.begin(3,3,4,5);',
    'Serial1.begin(9600);',
    'Serial.constructor();',
    'Serial.write(-1);',
    'Serial.read(3);',
    'Serial.readStringUntil(300);',
  ]) {
    assert.throws(() => compile('void setup(){' + body + '}').step(0));
  }
});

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
for (const [name, size, lit] of [
  ['pixelPulse', 1, 1],
  ['pixelMeter', 8, 2],
  ['pixelWave', 16, 16],
  ['pixelChase', 30, 10],
  ['pixelClock', 12, 1],
  ['pixelOrbit', 16, 5],
  ['pixelWheel', 24, 24],
  ['pixelGrid', 64, 16],
  ['pixelChain', 8, 1],
]) {
  test(name + ' updates physical RGB values and supply current', () => {
    const { step } = exercise(name);
    const a = step(150),
      b = step(1200);
    const p = a.states.P1;
    assert.deepEqual(a.warnings, []);
    assert.equal(p.receiving, true);
    assert.equal(p.pixels.length, size);
    assert.equal(p.value, lit);
    assert.ok(a.currents.P1 > 0);
    assert.notDeepEqual(b.states.P1.pixels, p.pixels);
    assert.ok(p.pixels.every((x) => Number.isInteger(x) && x >= 0 && x <= 0xffffff));
  });
}
test('DOUT passes only remaining colors, snapshots are immutable', () => {
  const { step } = exercise('pixelChain');
  const a = step(0),
    b = step(1200);
  assert.equal(a.states.P1.pixels[0], 0x804105);
  assert.equal(a.states.P2.pixels[2], 0x004980);
  assert.equal(b.states.P1.value, 0);
  assert.equal(b.states.P2.value, 2);
  assert.equal(b.states.P2.pixels[0], a.states.P1.pixels[0]);
  assert.equal(a.outputs.__pixels[0].colors[0], 0x804105);
});
for (const pin of ['P1.vcc', 'P1.gnd', 'P1.din', 'U1.GND', 'R1.a', 'P2.din', 'P2.vcc', 'P2.gnd']) {
  test('disconnect ' + pin, () => {
    const { step } = exercise('pixelChain', null, (p) => {
      p.wires = p.wires.filter((w) => ![w.from, w.to].includes(pin));
    });
    const x = step(0).states;
    assert.equal(x.P2.active, false);
    assert.equal(x.P1.active, pin.startsWith('P2.'));
  });
}
test('a loop or reversed data terminals never powers a chain', () => {
  const { step } = exercise('pixelChain', null, (p) => {
    for (const w of p.wires) if (w.to === 'P1.din') w.from = 'P2.dout';
  });
  const s = step(0).states;
  assert.ok(!s.P1.active && !s.P2.active);
  const reversed = exercise('pixelMeter', null, (p) => {
    p.wires.find((w) => w.to === 'P1.din').to = 'P1.dout';
  });
  assert.equal(reversed.step(0).states.P1.active, false);
});
const program = (body, count = 8, pin = 6, format = 'NEO_GRB | NEO_KHZ800') =>
  '#include <Adafruit_NeoPixel.h>\nAdafruit_NeoPixel s(' +
  count +
  ', ' +
  pin +
  ', ' +
  format +
  ');\nvoid setup(){' +
  body +
  '}\nvoid loop(){delay(1000);}';
test('buffered updates, partial fill, channel order, limits, readback and clear', () => {
  const { step } = exercise(
    'pixelMeter',
    program(`
 s.begin(); s.fill(s.Color(0,255,0),1,2);
 s.setPixelColor(0,255,0,0); s.setPixelColor(8,255,255,255);
 s.show(); Serial.begin(9600); Serial.println(s.numPixels()); Serial.println(s.getPixelColor(0));
 s.clear(); delay(20); s.show();`),
  );
  const a = step(0);
  assert.deepEqual(a.serial, ['8', '16711680']);
  assert.deepEqual(a.states.P1.pixels, [0xff0000, 0xff00, 0xff00, 0, 0, 0, 0, 0]);
  const b = step(20);
  assert.equal(b.states.P1.value, 0);
  assert.ok(a.currents.P1 > b.currents.P1 + 0.05);
  const x = exercise('pixelMeter', program('s.begin();s.fill(0xff0000);s.show();', 3, 6, 'NEO_RGB'));
  assert.deepEqual(x.step(10).states.P1.pixels, [0xff00, 0xff00, 0xff00, 0, 0, 0, 0, 0]);
});
test('reject invalid lengths, pins, methods and missing initialization', () => {
  for (const source of [
    program('s.show();'),
    program('', 0),
    program('', 1025),
    program('', 8, 400),
    program('s.begin();s.show(1);'),
  ])
    assert.throws(() => exercise('pixelMeter', source).step(0), /NeoPixel|argument count/);
});

test('all controller profiles drive each RGB package and the full matrix load triggers the simulated supply warning', () => {
  let runs = 0;

  for (const [name, b] of Object.entries(CFControllers.profiles)) {
    const pin = Object.keys(b.pins)
      .map(Number)
      .find((n) => !b.readonly.includes(b.pins[n]) && !b.adcOnly.includes(b.pins[n]));
    assert.ok(Number.isInteger(pin), name);
    for (const [type, [n]] of Object.entries(CFDisplays.pixels)) {
      const c = CFExample('pixelMeter');
      c.parts[0].type = name;
      c.parts[1].type = type;
      c.wires.find((w) => w.from === 'U1.D6').from = 'U1.' + b.pins[pin];
      c.sketch =
        '#include <Adafruit_NeoPixel.h>\nAdafruit_NeoPixel l(' +
        n +
        ', ' +
        pin +
        '); void setup(){l.begin();l.fill(0x55ee77);l.show();} void loop(){delay(100);}';
      const doc = CFGeometry.expanded(CFGeometry.normal(c)),
        vm = CFEngine.compile(doc.sketch, name);
      const f = CFEngine.solve(doc, vm.step(0).outputs);
      assert.deepEqual(
        f.warnings,
        n === 64 ? ['V1: Overcurrent on pos. Check for a short circuit.'] : [],
        name + ' ' + type,
      );
      assert.deepEqual(f.states.P1.pixels, Array(n).fill(0x55ee77), name + ' ' + type);
      if (n === 64) assert.ok(f.currents.P1 > 2);
      c.sketch = c.sketch.replace('0x55ee77', '0x336644');
      const gentle = CFEngine.solve(doc, CFEngine.compile(c.sketch, name).step(0).outputs);
      assert.deepEqual(gentle.warnings, [], name + ' ' + type);
      assert.deepEqual(gentle.states.P1.pixels, Array(n).fill(0x336644));
      assert.ok(gentle.currents.P1 < f.currents.P1);
      runs++;
    }
  }

  assert.equal(runs, 536 * 8);
});

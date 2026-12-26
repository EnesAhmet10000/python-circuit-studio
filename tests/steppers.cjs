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
for (const [name, mid, end, counts, divisor] of [
  ['stepperDrive', 550, 1750, 50, 1],
  ['microstepDrive', 900, 2400, 400, 4],
  ['quietDrive', 900, 2400, 400, 8],
  ['gearedStepper', 1300, 3200, 512, 1],
]) {
  test(name + ' reaches a right angle and returns even with sparse sampling', () => {
    const { step } = exercise(name);
    const at = step(mid);
    assert.deepEqual(at.warnings, []);
    assert.equal(at.states.M1.angle, 90);
    assert.equal(at.states.D1.divisor, divisor);
    assert.equal(at.states.D1.pulses, counts);
    assert.equal(step(mid + 5).states.M1.steps, counts / divisor);
    const endState = step(end).states;
    assert.equal(endState.M1.steps, 0);
    assert.equal(endState.D1.pulses, counts * 2);
  });
  test(name + ' routes from the exported document', () => {
    const doc = CFGeometry.normal(CFExample(name));
    assert.equal(CFRoute(doc, true), 0);
  });
}
const cut = (pin) => (doc) => {
  doc.wires = doc.wires.filter((w) => ![w.from, w.to].includes(pin));
};
for (const pin of ['D1.vmot', 'D1.vdd', 'D1.reset', 'D1.sleep', 'U1.GND2', 'D1.step', 'M1.a1', 'M1.b2']) {
  test('no travel without ' + pin, () => {
    assert.equal(exercise('stepperDrive', null, cut(pin)).step(400).states.M1.steps, 0);
  });
}
test('reversing one winding flips motion', () => {
  const { step } = exercise('stepperDrive', null, (p) => {
    for (const w of p.wires) w.to = { 'M1.a1': 'M1.a2', 'M1.a2': 'M1.a1' }[w.to] || w.to;
  });
  assert.equal(step(550).states.M1.angle, 270);
});
test('enable inhibits edges even between frames', () => {
  const source = CFExample('stepperDrive').sketch.replace('digitalWrite(4, LOW)', 'digitalWrite(4, HIGH)');
  const result = exercise('stepperDrive', source).step(500).states;
  assert.equal(result.D1.active, false);
  assert.equal(result.M1.steps, 0);
});
test('static levels are not counted twice, direction is sampled on the rising edge', () => {
  const { net } = exercise('stepperDrive');
  const memory = {};
  const send = (D2, D3) => solve(net, { D2, D3, D4: 0 }, { memory }).states.M1.steps;
  assert.equal(send(5, 5), 1);
  assert.equal(send(5, 0), 1);
  assert.equal(send(0, 0), 1);
  assert.equal(send(5, 0), 0);
});
test('ULN2003 follows half steps, common required', () => {
  const { net } = exercise('gearedStepper');
  const memory = {};
  for (const [index, bits] of [3, 2, 6, 4, 12, 8, 9, 1, 3].entries()) {
    const pins = Object.fromEntries([0, 1, 2, 3].map((i) => ['D' + (8 + i), bits & (1 << i) ? 5 : 0]));
    assert.equal(solve(net, pins, { memory }).states.M1.steps, index / 2);
  }
  assert.equal(exercise('gearedStepper', null, cut('M1.com')).step(500).states.M1.steps, 0);
});
test('invalid Stepper speed and pins fail before moving', () => {
  for (const source of [
    'Stepper m(200,2,3,3,5);void setup(){}',
    'Stepper m(200,2,3,4,5);void setup(){m.setSpeed(0);}',
  ])
    assert.throws(() => compile(source, 'uno').step(0), /Stepper/);
});
test('stepper commands block later instructions while continuing across frames', () => {
  const { step } = exercise(
    'gearedStepper',
    'Stepper m(200,8,10,9,11); void setup(){m.setSpeed(60); m.step(20);Serial.println(1);} void loop(){delay(500);}',
  );
  assert.deepEqual(step(0).serial, []);
  assert.equal(step(50).states.M1.steps, 11);
  assert.deepEqual(step(99).serial, []);
  assert.deepEqual(step(100).serial, ['1']);
});

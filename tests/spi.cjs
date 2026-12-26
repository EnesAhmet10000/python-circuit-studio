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
for (const [type, device] of Object.entries(CFPorts.devices)) {
  const adc = device.adc;
  if (!adc) continue;
  test(type + ' addresses each wired channel independently', () => {
    const d = demo('read_' + type);
    const input = d.net.wires.find((w) => w.from === 'P1.w');
    const ground = d.net.wires.filter((w) => w.from === 'U1.GND' && w.to.startsWith('S1.ch'));
    d.net.parts[2].props.value = 75;
    for (let i = 0; i < adc.count; i++) {
      if (i) {
        const g = ground.find((w) => w.to === 'S1.ch' + i);
        [g.to, input.to] = [input.to, g.to];
      }
      const v = d.step(500 * i);
      assert.deepEqual(
        v.serial,
        CFSmart.specs[type].channels.map((key, k) => key + ' = ' + (i === k ? adc.scale * 0.75 : 0)),
      );
    }
  });
}
test('SPI mixer plots independent levels while the bridge retains the sign', () => {
  const mixer = demo('spiMixer');
  const first = mixer.step(0);
  assert.deepEqual(first.serial, ['CH0 = 205', 'CH1 = 819', 'CH2 = 614', 'CH3 = 410']);
  assert.deepEqual(first.states.S1.transmitted, [1, 176, 0]);
  assert.deepEqual(first.states.S1.received, [0, 1, 154]);
  assert.deepEqual(
    first.states.M1.screen.ops.filter((op) => op.kind === 'fill').map((op) => op.w),
    [22, 88, 66, 44],
  );
  const bridge = demo('bridgeMeter');
  for (const [i, value] of [25, 75, 100].entries()) {
    bridge.net.parts[2].props.value = value;
    const v = bridge.step(150 * i);
    assert.deepEqual(v.serial, ['CH0 - CH1 = ' + [-2048, 0, 1024][i]]);
    assert.ok(Math.abs(v.states.M1.value - [45, 90, 112][i]) <= 1);
  }
});
test('reference and offset alter the conversion and a floating reference produces no data', () => {
  const d = demo('read_mcp3208');
  d.net.parts[1].props.zeroMv = 8;
  assert.equal(d.step(0).serial[0], 'ch0 = 2038');
  d.net.parts[1].props.zeroMv = 0;
  const ref = d.net.wires.find((w) => w.to === 'S1.vref');
  ref.from = 'P1.w';
  assert.equal(d.step(500).serial[0], 'ch0 = 4095');
  d.net.wires = d.net.wires.filter((w) => w !== ref);
  const vm = compile(d.net.sketch, 'esp32'),
    r = vm.step(0, inputReader(d.net, 'U1', 0, {}));
  assert.deepEqual(r.serial, ['No SPI data']);
  assert.match(solve(d.net, r.outputs).warnings.join(' '), /reference/);
});

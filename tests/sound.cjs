'use strict';
const test = require('node:test'),
  assert = require('node:assert/strict');
global.window = global;
for (const file of [
  'controllers',
  'steppers',
  'ports',
  'i2c',
  'displays',
  'smart-sensors',
  'boards',
  'parts',
  'extra',
  'discretes',
  'modules',
  'logic',
  'catalog',
  'geometry',
  'examples',
  'engine',
  'audio',
])
  require('../circuitflow/web/' + file);
const compile = (sketch) => CFEngine.compile(sketch);
const demo = () => CFExample('soundDemo');
const plan = (project, time) => {
  const net = CFGeometry.expanded(project);
  const { outputs, signals } = compile(net.sketch).step(time);
  const frame = CFEngine.solve(net, outputs);
  return CFAudio.plan(net, frame, outputs, signals, time);
};
test('tone lasts through a delay and does not block serial or digital writes', () => {
  const vm = compile(
    'void setup(){tone(9,440,150);Serial.println(1);pinMode(5,OUTPUT);digitalWrite(5,HIGH);delay(500);}void loop(){}',
  );
  const t = vm.step(0);
  assert.equal(t.outputs.D9, 2.5);
  assert.equal(t.outputs.D5, 5);
  assert.deepEqual(t.serial, ['1']);
  assert.equal(vm.step(149).signals[0].hz, 440);
  const done = vm.step(150);
  assert.deepEqual(done.signals, []);
  assert.equal(done.outputs.D9, 0);
});
test('Uno timer: retune, ignore a second pin, release and reuse', () => {
  const vm = compile(
    'void setup(){tone(9,330);tone(8,220);delay(60);tone(9,660);delay(20);noTone(9);tone(8,550);delay(50);noTone(8);}void loop(){}',
  );
  for (const [ms, pin, hz] of [
    [0, 'D9', 330],
    [60, 'D9', 660],
    [80, 'D8', 550],
  ]) {
    const t = vm.step(ms);
    assert.equal(t.signals.length, 1);
    assert.equal(t.signals[0].pin, pin);
    assert.equal(t.signals[0].hz, hz);
  }
  assert.equal(vm.step(130).signals.length, 0);
});
test('invalid pin, pitch, duration or arity fail cleanly', () => {
  for (const expr of [
    'tone(1)',
    'noTone()',
    'tone(35,400)',
    'tone(8,0)',
    'tone(8,440,-2)',
    'tone(9,440,30,4)',
  ])
    assert.throws(() => compile('void loop(){' + expr + ';}').step(0));
});
test('sound demo follows the real speaker, buzzer and silence schedule', () => {
  for (const [ms, id, hz] of [
    [0, 'SP1', 440],
    [380, null],
    [450, 'SP1', 554],
    [910, 'SP1', 659],
    [1390, null],
    [1590, 'BZ1', 880],
    [1930, null],
    [2100, 'BZ1', 1047],
    [2480, null],
    [3240, 'SP1', 440],
  ]) {
    const notes = plan(demo(), ms);
    assert.equal(notes.length, id ? 1 : 0, ms + ' ms');
    if (id) {
      assert.equal(notes[0].id, id);
      assert.equal(notes[0].hz, hz);
      assert.ok(notes[0].level > 0);
    }
  }
});
test('removing any wire in the sound path silences that device', () => {
  for (const q of ['SP1', 'BZ1']) {
    const base = demo();
    for (const w of base.wires.filter(
      (w) => (w.to + w.from).includes(q) || (w.to + w.from).includes(q === 'SP1' ? 'R1' : 'R2'),
    )) {
      const p = { ...base, wires: base.wires.filter((wire) => wire !== w) };
      assert.deepEqual(plan(p, q === 'SP1' ? 0 : 1600), [], w.from);
    }
  }
});
test('speaker amplitude depends on series resistance, load volume and switch state', () => {
  const p = demo(),
    initial = plan(p, 0)[0].level;
  p.parts.find((q) => q.id === 'R1').props.ohms = 1000;
  assert.ok(plan(p, 0)[0].level < initial);
  p.parts.push({ id: 'S', type: 'switch', props: { closed: false } });
  p.wires[0].to = 'S.a';
  p.wires.push({ from: 'S.b', to: 'R1.b' });
  assert.deepEqual(plan(p, 0), []);
  p.parts.at(-1).props.closed = true;
  assert.ok(plan(p, 0)[0].level > 0);
  p.parts.find((q) => q.id === 'SP1').props.volume = 0;
  assert.deepEqual(plan(p, 0), []);
});
test('DC buzzer honors polarity, speaker makes just one edge click on DC', () => {
  const p = demo();
  p.sketch = 'void setup(){pinMode(8,OUTPUT);digitalWrite(8,HIGH);pinMode(9,OUTPUT);digitalWrite(9,HIGH);}';
  const net = CFGeometry.expanded(p),
    r = compile(p.sketch).step(0),
    frame = CFEngine.solve(net, r.outputs),
    previous = new Map();
  const next = (t) => CFAudio.plan(net, frame, r.outputs, r.signals, t, {}, previous);
  assert.equal(next(0).length, 2);
  assert.deepEqual(
    next(100).map((n) => n.id),
    ['BZ1'],
  );
  for (const w of p.wires)
    if (w.from === 'BZ1.neg') w.from = 'BZ1.pos';
    else if (w.to === 'BZ1.pos') w.to = 'BZ1.neg';
  assert.ok(!plan(p, 0).some((n) => n.id === 'BZ1'));
});
test('variable sketch pitch, PWM and explicit low output', () => {
  const p = demo();
  p.sketch =
    'void setup(){int f=220;tone(9,f*2);delay(100);analogWrite(9,128);delay(100);digitalWrite(9,LOW);}';
  assert.equal(plan(p, 0)[0].hz, 440);
  assert.equal(plan(p, 100)[0].hz, 490);
  assert.deepEqual(plan(p, 200), []);
});
test('PWM probe respects the same breadboard contact model', () => {
  const p = demo();
  p.parts.push({ type: 'breadboard', id: 'B', x: 900, y: 0, props: {} });
  p.wires[0].to = 'B.a4';
  p.wires.push({ from: 'B.d4', to: 'R1.b' });
  assert.equal(plan(p, 0)[0].hz, 440);
  p.wires.at(-1).from = 'B.f4';
  assert.deepEqual(plan(p, 0), []);
});
test('oscillator lifecycle, retuning, mute and stop', () => {
  function param() {
    return {
      setValueAtTime(x) {
        this.value = x;
      },
      setTargetAtTime(x) {
        this.value = x;
      },
      cancelScheduledValues() {},
    };
  }
  const nodes = [];
  const mock = {
    currentTime: 0,
    createGain: () => ({ gain: param(), connect() {}, disconnect() {} }),
    createOscillator: () => {
      const osc = {
        frequency: param(),
        connect() {},
        disconnect() {},
        start() {
          this.played = true;
        },
        stop(at) {
          this.end = at;
        },
      };
      nodes.push(osc);
      return osc;
    },
  };
  const mixer = new CFAudio.Mixer(mock),
    p = demo();
  mixer.play(plan(p, 0), 0);
  assert.ok(nodes[0].played);
  assert.equal(nodes[0].frequency.value, 440);
  assert.equal(nodes[0].end, 0.36);
  mixer.mute(true);
  assert.equal(mixer.master.gain.value, 0);
  mixer.mute(false);
  assert.ok(mixer.master.gain.value > 0);
  mock.currentTime = 1.6;
  mixer.play(plan(p, 1600), 1600);
  assert.equal(nodes.at(-1).frequency.value, 880);
  mixer.stop();
  assert.equal(mixer.active.size, 0);
  assert.equal(nodes.at(-1).end, 1.62);
});

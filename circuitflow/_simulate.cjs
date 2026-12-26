// Load the same component definitions and physics as the editor.
const fs = require('node:fs');
globalThis.window = globalThis;
for (const file of [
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
  'engine',
  'audio',
])
  require('./web/' + file + '.js');
const {
  project,
  outputs,
  times,
  audioSeconds,
  runSketch,
  events = [],
} = JSON.parse(fs.readFileSync(0, 'utf8'));
const net = CFGeometry.expanded(project);
if (audioSeconds != null) {
  const pcm = CFAudio.render(project, audioSeconds);
  const bytes = Buffer.alloc(pcm.length * 2);
  pcm.forEach((v, i) => bytes.writeInt16LE(Math.round(Math.max(-1, Math.min(1, v)) * 32767), 2 * i));
  process.stdout.write(bytes);
} else if (!times) process.stdout.write(JSON.stringify(CFEngine.solve(net, outputs)));
else {
  const memory = {};
  const controller = net.parts.find((q) => CFControllers.has(q.type));
  const chip = runSketch ? CFEngine.compile(net.sketch, controller.type) : null;
  for (const [at, text] of events) chip?.send(text, at);
  const frames = times.map((timeMs) => {
    const step = chip?.step(timeMs, CFEngine.inputReader(net, controller.id, timeMs, memory));
    return { timeMs, ...step, ...CFEngine.solve(net, step?.outputs ?? outputs, { timeMs, memory }) };
  });
  process.stdout.write(JSON.stringify(frames));
}

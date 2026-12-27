// Regenerate distributable examples directly from the editor's example library.
globalThis.window = globalThis;
const fs = require('node:fs');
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
  'examples',
])
  require('./circuitflow/web/' + file);
fs.mkdirSync('examples', { recursive: true });
for (const name of [
  ...Object.keys(CFControllers.profiles).map((type) => 'blink_' + type),
  ...Object.keys(CFSensorLab.experiments).map((type) => 'read_' + type),
  'pixelPulse',
  'pixelMeter',
  'pixelWave',
  'pixelChase',
  'pixelClock',
  'pixelOrbit',
  'pixelWheel',
  'pixelGrid',
  'pixelChain',
  'weatherOLED',
  'climateLCD',
  'megaLCD',
  'progressOLED',
  'scanI2C',
  'airStation',
  'humidityAlert',
  'roomCompare',
  'carbonMeter',
  'spiMixer',
  'bridgeMeter',
  'imuLevel',
  'tiltGuard',
  'imuCompass',
  'balanceArm',
  'servoBank',
  'shaftFollow',
  'pwmFader',
  'twinWeather',
  'rangeMux',
  'dualLCD',
  'depthOLED',
  'parkingGate',
  'knobServo',
  'sonarLCD',
  'onePinSonar',
  'pwmMeter',
  'stepperDrive',
  'microstepDrive',
  'quietDrive',
  'gearedStepper',
  'serialLamp',
  'serialArm',
  'serialLCD',
  'softRange',
  'traffic',
  'softLed',
  'switchDemo',
  'divider',
  'lightDemo',
  'nightDemo',
  'mountDemo',
  'wiringDemo',
  'airDemo',
  'driveDemo',
  'wavesDemo',
  'soundDemo',
  'cooling',
  'motionDemo',
  'scopeDemo',
  'chargeDemo',
  'counterDemo',
]) {
  const project = CFGeometry.normal(CFExample(name));
  const folder = name.startsWith('blink_')
    ? 'examples/boards/'
    : name.startsWith('read_')
      ? 'examples/sensors/'
      : 'examples/';
  fs.mkdirSync(folder, { recursive: true });
  const file = folder + name;
  fs.writeFileSync(file + '.py', CFGeometry.python(project) + '\n');
  fs.writeFileSync(file + '.json', JSON.stringify(project, null, 2) + '\n');
  if (project.sketch) fs.writeFileSync(file + '.ino', project.sketch + '\n');
}
const rows = [
  '# Python Circuit 0.21.1 · Python pin reference',
  '',
  'Use the exact names shown with a unique ID, for example `c.tmp36("T1", celsius=30)`. All parts also accept x, y and rotation. Pin names are case sensitive. Default coordinates and parameter ranges are available through `Circuit.catalog()`.',
  '',
  '| Helper | Pins | Defaults |',
  '|---|---|---|',
];
for (const [kind, spec] of Object.entries(require('./circuitflow/web/catalog.json'))) {
  const pins =
    kind === 'breadboard'
      ? 'a1…j30, tp1…tp30, tn1…tn30, bp1…bp30, bn1…bn30'
      : Object.keys(spec.pins).join(', ');
  const props = Object.entries(spec.defaults)
    .map(([k, v]) => k + '=' + (typeof v === 'boolean' ? (v ? 'True' : 'False') : JSON.stringify(v)))
    .join(', ');
  rows.push('| `c.' + kind + '()` | ' + pins + ' | ' + props + ' |');
}
fs.writeFileSync('PARTS.md', rows.join('\n') + '\n');

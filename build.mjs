import { build } from 'esbuild';
import { copyFileSync as copy, writeFileSync, readFileSync, existsSync } from 'node:fs';
const web = 'circuitflow/web/';
// Build one contract for the browser, local Python, and the embedded interpreter.
globalThis.window = globalThis;
for (const name of [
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
  await import('./' + web + name + '.js');
const demos = [
  ...Object.keys(CFControllers.profiles).map((type) => 'blink_' + type),
  ...Object.keys(CFSensorLab.experiments).map((type) => 'read_' + type),
  'nightDemo',
  'mountDemo',
  'wiringDemo',
  'airDemo',
  'driveDemo',
  'wavesDemo',
  'soundDemo',
  'softLed',
  'cooling',
  'motionDemo',
  'counterDemo',
  'scopeDemo',
  'chargeDemo',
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
  'switchDemo',
  'divider',
  'lightDemo',
];
writeFileSync(
  web + 'examples.json',
  JSON.stringify(Object.fromEntries(demos.map((name) => [name, CFGeometry.normal(CFExample(name))]))),
);
const catalog = {};
for (const [type, [width, height, pins, defaults]] of Object.entries(CFGeometry.models)) {
  if (!Object.values(CFCatalog.groups).some((group) => group.includes(type)))
    throw Error('Uncategorized ' + type);
  catalog[type] = {
    ...(CFBus.switches[type] ? { i2cSwitch: CFBus.switches[type] } : {}),
    ...(CFSmart.specs[type] ? { sensor: CFSmart.specs[type] } : {}),
    ...(CFControllers.has(type)
      ? {
          controller: CFControllers.profiles[type],
          pinRoles: CFControllers.pinRoles(type, pins),
          routes: CFSensorLab.targets[type],
        }
      : {}),
    ...(CFSensorLab.experiments[type] ? { experiment: CFSensorLab.experiments[type] } : {}),
    width,
    height,
    pins,
    defaults,
    ranges: Object.fromEntries(
      Object.keys(defaults)
        .map((k) => [k, CFCatalog.range(type, k)?.slice(0, 2)])
        .filter(([, v]) => v),
    ),
  };
}
writeFileSync(web + 'catalog.json', JSON.stringify(catalog, null, 2) + '\n');
for (const f of [
  'pyodide.js',
  'pyodide.asm.js',
  'pyodide.asm.wasm',
  'python_stdlib.zip',
  'pyodide-lock.json',
])
  copy('node_modules/pyodide/' + f, web + f);
// The browser interpreter runs in a virtual filesystem. Embed its pin table.
const api = readFileSync('circuitflow/__init__.py', 'utf8');
const assignment = /^_CATALOG = .*$/m;
const templateSource = /^    return json\.loads\(.*"examples\.json".*$/m;
if (!templateSource.test(api)) throw Error('Missing example loader');
const embeddedExamples = JSON.stringify(readFileSync(web + 'examples.json', 'utf8'));
if (!assignment.test(api)) throw Error('Missing Python catalog binding');
writeFileSync(
  web + 'api.py',
  api
    .replace(templateSource, () => '    return json.loads(' + embeddedExamples + ')')
    .replace(assignment, () => "_CATALOG = json.loads(r'''" + JSON.stringify(catalog) + "''')"),
);
for (const [font, set] of [['inter', 'latin']])
  copy(
    'node_modules/@fontsource-variable/' + font + '/files/' + font + '-' + set + '-wght-normal.woff2',
    web + set + '.woff2',
  );
for (const weight of [400, 700])
  copy(
    'node_modules/@fontsource/amiri/files/amiri-arabic-' + weight + '-normal.woff2',
    web + 'amiri-' + weight + '.woff2',
  );
let notices =
  'Pyodide • MPL 2.0 https://github.com/pyodide/pyodide/blob/0.27.7/LICENSE\nCPython • PSF https://docs.python.org/3/license.html\n';
for (const name of Object.keys(JSON.parse(readFileSync('package-lock.json')).packages).filter(
  (n) => n.startsWith('node_modules/') && !n.includes('esbuild'),
)) {
  for (const f of ['LICENSE', 'LICENSE.md', 'LICENSE.txt', 'OFL.txt']) {
    if (existsSync(name + '/' + f)) {
      notices += '\n' + name + '\n' + readFileSync(name + '/' + f, 'utf8') + '\n';
      break;
    }
  }
}
writeFileSync(web + 'THIRD_PARTY.txt', notices);
await build({
  entryPoints: ['studio.ts'],
  outfile: web + 'studio.js',
  bundle: true,
  minify: true,
  legalComments: 'inline',
  target: 'es2022',
});

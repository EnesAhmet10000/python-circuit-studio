(() => {
  const red = '#ed384d',
    green = '#0aa978',
    yellow = '#f1ac16',
    black = '#333c4e',
    blue = '#2977eb';
  // The same small connection plans drive the editor and installed Python API.
  const experiments = Object.create(null);
  const group = (kind, keys) => {
    for (const k of keys.split(' ')) experiments[k] = kind;
  };
  group(
    'analog',
    'tmp36 lm35 humidity soil rain gas sound ir_distance uv hall alcohol pressure water light ph_sensor co2 conductivity turbidity wind ldr ntc ptc fsr flex photodiode thermocouple solar',
  );
  group('input', 'pir touch obstacle flame vibration line light_gate proximity tilt reed limit');
  for (const key of Object.keys(CFDual.modules)) experiments[key] = 'dual';
  for (const [type, spec] of Object.entries(CFSmart.specs)) experiments[type] = spec.kind;
  const kindFor = (key) => (key?.startsWith('read_') ? experiments[key.slice(5)] : undefined);
  function routes(b) {
    const { pins, rail, numbers } = b;
    const usable = (n) => pins[n] && !b.adcOnly.includes(pins[n]) && !b.readonly.includes(pins[n]);
    const choices = [4, 5, 2, 3, b.blink, ...Object.keys(pins).map(Number)].filter(usable);
    const [first, second] = [...new Set(choices)];
    const plans = {};
    function plan(kind, wires, changes = []) {
      plans[kind] = { wires, changes: changes.filter(([x, y]) => x !== y) };
    }
    if (b.i2c) {
      const [sda, scl] = b.i2c;
      plan('i2c', { GPIO21: sda, GPIO22: scl }, [
        ['sensorRead(21, ', 'sensorRead(' + numbers[sda] + ', '],
        [', 22));', ', ' + numbers[scl] + '));'],
      ]);
    }
    if (first !== undefined) {
      plan('input', { '5V': rail, D4: pins[first] }, [['digitalRead(4)', 'digitalRead(' + first + ')']]);
      for (const kind of ['digital', 'ping', 'echo']) {
        if (kind === 'echo' && second === undefined) continue;
        plan(kind, { '5V': rail, D4: pins[first], ...(kind === 'echo' ? { D5: pins[second] } : {}) }, [
          ['sensorRead(4, ', 'sensorRead(' + first + ', '],
          ...(kind === 'echo' ? [[', 5));', ', ' + second + '));']] : []),
        ]);
      }
    }
    if (b.adc.length) {
      const channel = b.adc[0],
        n = numbers[channel];
      const other = choices.find((i) => i !== n);
      const map = [['analogRead(A0)', 'analogRead(' + channel + ')']];
      plan('analog', { '5V': rail, A0: channel }, map);
      if (other !== undefined)
        plan('dual', { '5V': rail, A0: channel, D4: pins[other] }, [
          ...map,
          ['digitalRead(4)', 'digitalRead(' + other + ')'],
        ]);
    }
    const spi = CFPorts.defaults(b);
    if (
      spi &&
      new Set(spi).size === 4 &&
      spi.every((n, i) => (i === 1 ? pins[n] && !b.adcOnly.includes(pins[n]) : usable(n)))
    ) {
      plan('spi', {
        '3V3': rail,
        GPIO18: pins[spi[0]],
        GPIO19: pins[spi[1]],
        GPIO23: pins[spi[2]],
        GPIO5: pins[spi[3]],
      });
    }
    if (second !== undefined) {
      const mega = b.type.startsWith('mega') || ['due', 'giga_r1'].includes(b.type);
      const native = ['micro', 'leonardo', 'leonardo_eth', 'yun', 'yun_rev2', 'yun_mini'].includes(b.type);
      const [rx, tx] = mega ? [19, 18] : native ? [0, 1] : [first, second];
      let changes = [];
      if (!mega && !native) {
        if (b.esp && b.core !== 'esp8266')
          changes = [
            ['Serial1.begin(9600);', 'Serial1.begin(9600, SERIAL_8N1, ' + rx + ', ' + tx + ');'],
            ['Serial1.begin(115200);', 'Serial1.begin(115200, SERIAL_8N1, ' + rx + ', ' + tx + ');'],
          ];
        else
          changes = [
            [
              'void setup()',
              '#include <SoftwareSerial.h>\nSoftwareSerial probe(' + rx + ', ' + tx + ');\nvoid setup()',
            ],
            ['Serial1.', 'probe.'],
          ];
      }
      plan('uart', { '5V': rail, D19: pins[rx], D18: pins[tx] }, changes);
    }
    return plans;
  }
  const targets = Object.fromEntries(
    Object.entries(CFControllers.profiles).map(([type, b]) => [type, routes(b)]),
  );
  const supports = (key, board) => !!targets[CFControllers.resolveBoard(board)]?.[kindFor(key)];
  function assign(doc, key, board) {
    board = CFControllers.resolveBoard(board);
    if (!supports(key, board)) throw Error('Choose a sensor and a board with compatible pins.');
    const plan = targets[board][kindFor(key)];
    const width = (type) => CFControllers.models[type]?.[0] ?? 356;
    const shift = width(board) - width(doc.parts[0].type);
    doc.parts[0].type = board;
    for (const p of doc.parts.slice(1)) p.x += shift;
    const convert = (ref) =>
      ref.startsWith('U1.') ? 'U1.' + (plan.wires[ref.slice(3)] ?? ref.slice(3)) : ref;
    for (const w of doc.wires) {
      w.from = convert(w.from);
      w.to = convert(w.to);
    }
    for (const [before, after] of plan.changes) doc.sketch = doc.sketch.replaceAll(before, after);
    return doc;
  }
  window.CFSensorLab = { experiments, kindFor, supports, targets };
  // The extra leading zeros align the conversion result to the low bits.
  function adcProgram({ count, bits }, differential = false) {
    const single = count === 1,
      dual = count === 2;
    const command = dual
      ? bits === 10
        ? '104 | (ch << 4)'
        : '160 | (ch << 6)'
      : bits === 10
        ? '128 | (ch << 4)'
        : bits === 12
          ? '(ch & 3) << 6'
          : '(ch & 1) << 7';
    const first = dual
      ? '1'
      : bits === 10
        ? '1'
        : bits === 12
          ? '6 | (ch >> 2)'
          : (differential ? '8' : '12') + ' | (ch >> 1)';
    const select = single
      ? ''
      : (dual && bits === 10 ? '' : `  SPI.transfer(${first});\n`) +
        `  unsigned int hi = SPI.transfer(${command});\n  unsigned int lo = SPI.transfer(0);\n`;
    return `  digitalWrite(SS, LOW);
${select}  unsigned int raw = ${single ? 'SPI.transfer16(0)' : '(hi << 8) | lo'};
  digitalWrite(SS, HIGH);
  int code = ${single && bits !== 13 ? '(raw >> ' + (13 - bits) + ')' : 'raw'} & ${2 ** bits - 1};
${bits === 13 ? '  if (code >= 4096) code -= 8192;\n' : ''}  if (raw == 65535) code = -9999;`;
  }
  const adcSetup = `#include <SPI.h>
void setup() {
  Serial.begin(9600);
  pinMode(SS, OUTPUT);
  digitalWrite(SS, HIGH);
  SPI.begin();
}
`;
  function example(name) {
    const parts = [],
      wires = [];
    let sketch = '';
    const add = (type, id, x, y, props = {}) => parts.push({ id, type, x, y, props });
    const link = (from, to, color, ...points) => wires.push({ from, to, color, points });
    const lights = {
      pixelPulse: ['ws2812b', 1],
      pixelMeter: ['strip8', 8],
      pixelWave: ['strip16', 16],
      pixelChase: ['strip30', 30],
      pixelClock: ['ring12', 12],
      pixelOrbit: ['ring16', 16],
      pixelWheel: ['ring24', 24],
      pixelGrid: ['pixel_matrix8', 64],
      pixelChain: ['strip8', 20],
    };
    if (Object.hasOwn(lights, name)) {
      const [type, count] = lights[name];
      const esp = name === 'pixelWheel';
      add(esp ? 'esp32' : 'uno', 'U1', 0, 92);
      add(type, 'P1', 530, 100);
      add('supply', 'V1', 398, 393, { volts: 5 });
      add('resistor', 'R1', 407, 27, { ohms: 330 });
      link(esp ? 'U1.GPIO18' : 'U1.D6', 'R1.a', green);
      link('R1.b', 'P1.din', green);
      link('U1.GND', 'V1.neg', black);
      for (const id of name === 'pixelChain' ? ['P1', 'P2'] : ['P1']) {
        link('V1.pos', id + '.vcc', red);
        link('V1.neg', id + '.gnd', black);
      }
      if (name === 'pixelChain') {
        add('ring12', 'P2', 610, 242);
        link('P1.dout', 'P2.din', blue);
      }
      const patterns = {
        pixelPulse: 'leds.setPixelColor(0, 0, phase * 8, phase * 5);',
        pixelMeter:
          'leds.fill(leds.Color(0, 195, 75), 0, 1 + phase % 8);\n  if (phase % 8 == 7) leds.setPixelColor(7, 255, 65, 0);',
        pixelWave:
          'for (int i=0; i<16; i++) {\n    int v = (phase + i) % 16;\n    leds.setPixelColor(i, 12 * v, 0, 240 - 14 * v);\n  }',
        pixelChase: 'for (int i=phase % 3; i<30; i+=3) leds.setPixelColor(i, 255, 100, 5);',
        pixelClock: 'leds.setPixelColor(phase, 255, 90, 10);',
        pixelOrbit:
          'for (int i=0; i<5; i++) {\n    leds.setPixelColor((phase + 16 - i) % 16, 0, 240 - 54 * i, 255 - 52 * i);\n  }',
        pixelWheel:
          'for (int i=0; i<24; i++) {\n    int v = (phase + i) % 24;\n    if (v < 8) leds.setPixelColor(i, 240 - v * 30, v * 30, 0);\n    else if (v < 16) leds.setPixelColor(i, 0, 480 - v * 30, v * 30 - 240);\n    else leds.setPixelColor(i, v * 30 - 480, 0, 720 - v * 30);\n  }',
        pixelGrid:
          'for (int i=0; i<8; i++) {\n    leds.setPixelColor(i * 8 + (phase + i) % 8, 180, 30, 255);\n    leds.setPixelColor(i * 8 + (phase + i + 4) % 8, 0, 235, 165);\n  }',
        pixelChain:
          'leds.setPixelColor(phase, 255, 130, 10);\n  leds.setPixelColor((phase + 10) % 20, 0, 145, 255);',
      };
      sketch = `#include <Adafruit_NeoPixel.h>
Adafruit_NeoPixel leds(${count}, ${esp ? 18 : 6}, NEO_GRB + NEO_KHZ800);
int phase = 0;
void setup() {
  leds.begin();
  leds.setBrightness(128);
}
void loop() {
  leds.clear();
  ${patterns[name]}
  leds.show();
  phase = (phase + 1) % ${name === 'pixelPulse' ? 32 : count};
  delay(${name === 'pixelClock' ? 1000 : 150});
}`;
      for (const w of wires) w.auto = true;
      return { parts, wires, sketch };
    }
    const axes = {
      stepperDrive: ['a4988', 'nema17', 50, 10],
      microstepDrive: ['drv8825', 'nema17_09', 400, 2],
      quietDrive: ['tmc2209', 'nema14', 400, 2],
      gearedStepper: ['uln2003', 'byj48', 512, 0],
    };
    if (Object.hasOwn(axes, name)) {
      const [driver, motor, count, period] = axes[name];
      const uni = driver === 'uln2003';
      add('uno', 'U1', 0, 90);
      add(driver, 'D1', 470, 98);
      add(motor, 'M1', 738, 114);
      add('supply', 'V1', 467, 382, { volts: uni ? 5 : 12 });
      link('U1.GND2', 'D1.gnd', black);
      link('D1.gnd', 'V1.neg', black);
      link('V1.pos', uni ? 'D1.vcc' : 'D1.vmot', red);
      const colors = [green, blue, yellow, '#af59d0'];
      if (uni) {
        for (let i = 0; i < 4; i++) {
          link('U1.D' + (i + 8), 'D1.in' + (i + 1), colors[i]);
          link('D1.out' + (i + 1), 'M1.c' + (i + 1), colors[i]);
        }
        link('D1.vcc', 'M1.com', red);
        sketch = `#include <Stepper.h>
// IN1, IN3, IN2, IN4 on the ULN2003
Stepper axis(2048, 8, 10, 9, 11);
void setup() {
  axis.setSpeed(12);
}
void loop() {
  axis.step(512);
  delay(600);
  axis.step(-512);
  delay(600);
}`;
      } else {
        ['a1', 'a2', 'b1', 'b2'].forEach((pin, i) => link('D1.' + pin, 'M1.' + pin, colors[i]));
        link('U1.D2', 'D1.step', green);
        link('U1.D3', 'D1.dir', blue);
        link('U1.D4', 'D1.en', yellow);
        if (driver !== 'drv8825') link('U1.5V', 'D1.vdd', red);
        if (driver !== 'tmc2209') {
          link('U1.5V', 'D1.reset', red);
          link('D1.reset', 'D1.sleep', red);
        }
        if (driver === 'drv8825') link('D1.reset', 'D1.ms2', red);
        sketch = `// ${driver.toUpperCase()} · ${count} pulses per quarter turn
void setup() {
  pinMode(2, OUTPUT);
  pinMode(3, OUTPUT);
  pinMode(4, OUTPUT);
  digitalWrite(4, LOW);
}
void turn(int direction) {
  digitalWrite(3, direction);
  for (int i = 0; i < ${count}; i++) {
    digitalWrite(2, HIGH);
    delayMicroseconds(10);
    digitalWrite(2, LOW);
    delayMicroseconds(${period * 1000 - 10});
  }
  delay(600);
}
void loop() {
  turn(HIGH);
  turn(LOW);
}`;
      }
      for (const w of wires) w.auto = true;
      return { parts, wires, sketch };
    }
    if (['analog', 'input', 'dual'].includes(kindFor(name))) {
      const kind = kindFor(name),
        type = name.slice(5);
      add('uno', 'U1', 0, 106);
      add(type, 'S1', 503, 52);
      const contact = ['tilt', 'reed', 'limit'].includes(type);
      if (contact) {
        add('resistor', 'R1', 553, 261, { ohms: 10000 });
        link('U1.5V', 'S1.a', red);
        link('S1.b', 'U1.D4', green);
        link('S1.b', 'R1.a', green);
        link('R1.b', 'U1.GND', black);
      } else if (['ldr', 'ntc', 'ptc', 'fsr', 'flex', 'photodiode'].includes(type)) {
        const photo = type === 'photodiode';
        add('resistor', 'R1', 533, 237, { ohms: type === 'ptc' ? 1000 : 10000 });
        link('U1.5V', photo ? 'S1.k' : 'S1.a', red);
        link(photo ? 'S1.a' : 'S1.b', 'U1.A0', green);
        link('U1.A0', 'R1.a', green);
        link('R1.b', 'U1.GND', black);
      } else if (type === 'solar') {
        add('resistor', 'R1', 510, 240, { ohms: 47000 });
        add('resistor', 'R2', 510, 329, { ohms: 10000 });
        link('S1.pos', 'R1.a', red);
        link('R1.b', 'R2.a', green);
        link('R1.b', 'U1.A0', green);
        link('R2.b', 'U1.GND', black);
        link('S1.neg', 'U1.GND', black);
      } else if (type === 'thermocouple') {
        add('amplifier', 'A1', 479, 224, { voltageGain: 300 });
        link('S1.pos', 'A1.plus', yellow);
        link('S1.neg', 'A1.minus', blue);
        link('A1.minus', 'U1.GND', black);
        link('A1.vcc', 'U1.5V', red);
        link('A1.gnd', 'U1.GND', black);
        link('A1.out', 'U1.A0', green);
      } else {
        link('U1.5V', 'S1.vcc', red);
        link('U1.GND', 'S1.gnd', black);
        if (kind === 'dual') {
          link('S1.ao', 'U1.A0', green);
          link('S1.do', 'U1.D4', blue);
        } else link('S1.out', kind === 'input' ? 'U1.D4' : 'U1.A0', green);
      }
      const body =
        kind === 'input'
          ? '  Serial.print("Digital = ");\n  Serial.println(digitalRead(4));'
          : '  Serial.print("ADC = ");\n  Serial.println(analogRead(A0));' +
            (kind === 'dual' ? '\n  Serial.print("DO = ");\n  Serial.println(digitalRead(4));' : '');
      sketch = 'void setup() { Serial.begin(9600); }\nvoid loop() {\n' + body + '\n  delay(500);\n}';
      for (const w of wires) w.auto = true;
      return { parts, wires, sketch };
    }
    const buses = {
      weatherOLED: ['esp32', 'ssd1306', 'bme280'],
      climateLCD: ['uno', 'lcd1602', 'dht22'],
      megaLCD: ['mega', 'lcd2004'],
      progressOLED: ['nano', 'ssd1306_32'],
      scanI2C: ['esp32', 'bh1750', 'bme280'],
    };
    if (['serialLamp', 'serialArm', 'serialLCD', 'softRange'].includes(name)) {
      if (name === 'softRange') {
        add('nano', 'U1', 0, 55);
        add('us100_uart', 'S1', 425, 24);
        link('U1.5V', 'S1.vcc', red);
        link('U1.GND', 'S1.gnd', black);
        link('U1.D10', 'S1.tx', blue);
        link('U1.D11', 'S1.rx', green);
      } else {
        const base = example(
          { serialLamp: 'blink_uno', serialLCD: 'climateLCD', serialArm: 'knobServo' }[name],
        );
        parts.push(...base.parts.filter((q) => !['P1', 'S1'].includes(q.id)));
        const ids = new Set(parts.map((q) => q.id));
        wires.push(...base.wires.filter((w) => [w.from, w.to].every((p) => ids.has(p.split('.')[0]))));
      }
      for (const w of wires) w.auto = true;
      sketch = {
        serialLamp:
          "void setup() {\n  pinMode(5, OUTPUT);\n  Serial.begin(9600);\n  Serial.println(\"Send 1 for ON or 0 for OFF\");\n}\nvoid loop() {\n  if (Serial.available()) {\n    int cmd = Serial.read();\n    if (cmd == '1' || cmd == '0') {\n      digitalWrite(5, cmd == '1');\n      if (cmd == '1') Serial.println(\"LED ON\");\n      else Serial.println(\"LED OFF\");\n    }\n  }\n  delay(10);\n}",
        serialArm:
          '#include <Servo.h>\nServo arm;\nvoid setup() {\n  Serial.begin(9600);\n  arm.attach(9, 1000, 2000);\n  arm.write(90);\n  Serial.println("Enter an angle (0-180)");\n}\nvoid loop() {\n  if (Serial.available()) {\n    int next = Serial.peek();\n    if (next == \'-\' || (next >= \'0\' && next <= \'9\')) {\n      int angle = Serial.parseInt();\n      if (angle >= 0 && angle <= 180) {\n        arm.write(angle);\n        Serial.print("Angle = ");\n        Serial.println(arm.read());\n      } else Serial.println("Out of range");\n    } else Serial.read();\n  }\n  delay(10);\n}',
        serialLCD:
          '#include <Wire.h>\n#include <LiquidCrystal_I2C.h>\nLiquidCrystal_I2C lcd(0x27, 16, 2);\nvoid setup() {\n  Wire.begin();\n  Serial.begin(9600);\n  lcd.init();\n  lcd.backlight();\n  lcd.print("WAITING FOR TEXT");\n  Serial.println("Select LF and send a message");\n}\nvoid loop() {\n  if (Serial.available()) {\n    String message = Serial.readStringUntil(\'\\n\');\n    lcd.clear();\n    lcd.print("INBOX");\n    lcd.setCursor(0, 1);\n    lcd.print(message);\n    Serial.println(message);\n  }\n  delay(20);\n}',
        softRange:
          '#include <SoftwareSerial.h>\nSoftwareSerial sonar(10, 11);\nvoid setup() {\n  Serial.begin(9600);\n  sonar.begin(9600);\n}\nvoid loop() {\n  sonar.write(0x55);\n  delay(100);\n  if (sonar.available() >= 2) {\n    int mm = sonar.read() << 8;\n    mm += sonar.read();\n    Serial.print("rangeMm = ");\n    Serial.println(mm);\n  }\n  sonar.write(0x50);\n  delay(100);\n  if (sonar.available()) {\n    Serial.print("celsius = ");\n    Serial.println(sonar.read() - 45);\n  }\n  delay(300);\n}',
      }[name];
    } else if (['parkingGate', 'knobServo', 'sonarLCD', 'onePinSonar', 'pwmMeter'].includes(name)) {
      add('uno', 'U1', 0, 135);
      if (name === 'pwmMeter') link('U1.D9', 'U1.D2', blue);
      else {
        if (['parkingGate', 'knobServo'].includes(name)) {
          add(name === 'parkingGate' ? 'sg90' : 'mg996r', 'M1', -245, 0);
          add('supply', 'V1', -255, 238);
          link('V1.pos', 'M1.vcc', red);
          link('V1.neg', 'M1.gnd', black);
          link('V1.neg', 'U1.GND2', black);
          link('U1.D9', 'M1.sig', yellow);
        }
        if (name === 'knobServo') {
          add('pot', 'P1', 458, 223);
          link('U1.5V', 'P1.b', red);
          link('U1.GND3', 'P1.a', black);
          link('U1.A0', 'P1.w', green);
        } else {
          const single = name === 'onePinSonar';
          add(single ? 'ping' : name === 'sonarLCD' ? 'jsn_sr04t' : 'hc_sr04', 'S1', 435, 28);
          link('U1.5V', 'S1.vcc', red);
          link('U1.GND3', 'S1.gnd', black);
          link('U1.D4', single ? 'S1.data' : 'S1.echo', blue);
          if (!single) link('U1.D5', 'S1.trig', green);
          if (name === 'sonarLCD') {
            add('lcd1602', 'M1', 444, 235);
            link('U1.5V', 'M1.vcc', red);
            link('U1.GND2', 'M1.gnd', black);
            link('U1.A4', 'M1.sda', green);
            link('U1.A5', 'M1.scl', yellow);
          }
        }
      }
      for (const w of wires) w.auto = true;
      sketch = {
        parkingGate: `#include <Servo.h>
Servo gate;
void setup() {
  Serial.begin(9600);
  pinMode(5, OUTPUT);
  pinMode(4, INPUT);
  gate.attach(9);
  gate.write(0);
}
void loop() {
  digitalWrite(5, LOW);
  delayMicroseconds(2);
  digitalWrite(5, HIGH);
  delayMicroseconds(10);
  digitalWrite(5, LOW);
  unsigned long echo = pulseIn(4, HIGH, 30000);
  if (echo == 0) {
    Serial.println("No echo");
  } else {
    float cm = echo / 58.0;
    if (cm < 30) gate.write(90);
    if (cm > 40) gate.write(0);
    Serial.print(cm);
    Serial.print(" cm / ");
    Serial.println(gate.read());
  }
  delay(100);
}`,
        knobServo: `#include <Servo.h>
Servo arm;
void setup() {
  Serial.begin(9600);
  arm.attach(9, 1000, 2000);
}
void loop() {
  int angle = map(analogRead(A0), 0, 1023, 0, 180);
  arm.write(angle);
  Serial.println(arm.read());
  delay(100);
}`,
        sonarLCD: `#include <Wire.h>
#include <LiquidCrystal_I2C.h>
LiquidCrystal_I2C lcd(0x27, 16, 2);
void setup() {
  pinMode(5, OUTPUT);
  pinMode(4, INPUT);
  Wire.begin();
  lcd.init();
  lcd.backlight();
}
void loop() {
  digitalWrite(5, LOW);
  delayMicroseconds(3);
  digitalWrite(5, HIGH);
  delayMicroseconds(20);
  digitalWrite(5, LOW);
  unsigned long width = pulseIn(4, HIGH, 40000);
  lcd.clear();
  lcd.print("DISTANCE");
  lcd.setCursor(0, 1);
  if (width == 0) lcd.print("NO ECHO");
  else {
    lcd.print(width / 58.0, 1);
    lcd.print(" cm");
  }
  delay(200);
}`,
        onePinSonar: `void setup() {
  Serial.begin(9600);
}
void loop() {
  pinMode(4, OUTPUT);
  digitalWrite(4, LOW);
  delayMicroseconds(2);
  digitalWrite(4, HIGH);
  delayMicroseconds(5);
  digitalWrite(4, LOW);
  pinMode(4, INPUT);
  unsigned long width = pulseIn(4, HIGH, 25000);
  if (width) Serial.println(width / 58.0);
  else Serial.println("No echo");
  delay(100);
}`,
        pwmMeter: `void setup() {
  Serial.begin(9600);
  pinMode(2, INPUT);
  analogWrite(9, 64);
}
void loop() {
  unsigned long highTime = pulseIn(2, HIGH, 10000);
  unsigned long lowTime = pulseIn(2, LOW, 10000);
  Serial.print("High us = ");
  Serial.println(highTime);
  Serial.print("Low us = ");
  Serial.println(lowTime);
  delay(500);
}`,
      }[name];
    } else if (['airStation', 'humidityAlert', 'roomCompare', 'carbonMeter'].includes(name)) {
      const air = name === 'airStation',
        humidity = name === 'humidityAlert',
        rooms = name === 'roomCompare';
      const board = humidity ? 'uno' : 'esp32';
      add(board, 'U1', 0, 106);
      const [sda, scl] = CFControllers.profiles[board].i2c;
      function connect(type, id, x, y, props = {}) {
        add(type, id, x, y, props);
        link('U1.3V3', id + '.vcc', red);
        link('U1.GND', id + '.gnd', black);
        link('U1.' + sda, id + '.sda', green);
        link('U1.' + scl, id + '.scl', blue);
      }
      connect(
        air ? 'sen66' : humidity ? 'sht41' : rooms ? 'sht35' : 'scd43',
        'S1',
        450,
        24,
        rooms ? { address: 0x45 } : {},
      );
      if (rooms) connect('sht45', 'S2', 675, 24, { celsius: 18 });
      if (humidity || air) {
        add('resistor', 'R1', 665, 78, { ohms: 330 });
        add('led', 'L1', 835, 38, { color: 'red' });
        link(humidity ? 'U1.D6' : 'U1.GPIO25', 'R1.a', yellow);
        link('R1.b', 'L1.a', red);
        link('L1.k', 'U1.GND', black);
      }
      if (humidity) {
        add('pot', 'P1', 480, 265, { value: 60 });
        link('U1.5V', 'P1.a', red);
        link('U1.GND', 'P1.b', black);
        link('P1.w', 'U1.A0', '#9366d3');
      } else connect(air ? 'ssd1306' : 'lcd1602', 'M1', 448, 252);
      const lcd = `#include <Wire.h>
#include <LiquidCrystal_I2C.h>
LiquidCrystal_I2C lcd(0x27,16,2);
void setup(){
  Wire.begin(21,22);
  Serial.begin(9600);
  lcd.init();
  lcd.backlight();`;
      const readWord = `  unsigned int word = Wire.read() << 8;
  word += Wire.read();
  int checksum = Wire.read();
  int crc = 255;
  for (int j=0; j<2; j++) {
    if (j==0) crc = crc ^ (word >> 8);
    else crc = crc ^ (word & 255);
    for (int k=0; k<8; k++) {
      if (crc & 128) crc = ((crc << 1) ^ 49) & 255;
      else crc = (crc << 1) & 255;
    }
  }
  if (checksum != crc) {
    Serial.println("CRC error");
    delay(500);
    return;
  }`;
      sketch = {
        airStation: `#include <Wire.h>
#include <Adafruit_GFX.h>
#include <Adafruit_SSD1306.h>
Adafruit_SSD1306 display(128,64,&Wire,-1);
void setup(){
  Serial.begin(115200);
  Wire.begin(21,22);
  pinMode(25,OUTPUT);
  display.begin(SSD1306_SWITCHCAPVCC,0x3C);
  display.setTextColor(WHITE);
  Wire.beginTransmission(0x6B);
  Wire.write(0x00);
  Wire.write(0x21);
  Wire.endTransmission();
  delay(1000);
}
void loop(){
  Wire.beginTransmission(0x6B);
  Wire.write(0x03);
  Wire.write(0x00);
  Wire.endTransmission();
  delay(20);
  if(Wire.requestFrom(0x6B,27)!=27){
    Serial.println("No SEN66 data");
    delay(1000);
    return;
  }
  int dust = 0;
  int voc = 0;
  int ppm = 0;
  for(int i=0; i<9; i++){
  ${readWord.replaceAll('\n', '\n  ')}
    if(i==1) dust=word/10;
    if(i==6) voc=word/10;
    if(i==8) ppm=word;
  }
  display.clearDisplay();
  display.setCursor(0,0);
  display.print("PM2.5  ");
  display.print(dust);
  display.print(" ug/m3");
  display.setCursor(0,20);
  display.print("VOC    ");
  display.print(voc);
  display.setCursor(0,40);
  display.print("CO2    ");
  display.print(ppm);
  display.print(" ppm");
  display.drawRect(0,10,128,6,WHITE);
  display.drawRect(0,30,128,6,WHITE);
  display.drawRect(0,50,128,6,WHITE);
  if(dust>0) display.fillRect(2,12,constrain(dust,1,124),2,WHITE);
  display.fillRect(2,32,constrain(voc/4,1,124),2,WHITE);
  if(ppm>0) display.fillRect(2,52,constrain(ppm/25,1,124),2,WHITE);
  display.display();
  // Demonstration set point.
  digitalWrite(25,dust>50);
  Serial.print("PM2.5 = ");
  Serial.print(dust);
  Serial.print(" / VOC = ");
  Serial.print(voc);
  Serial.print(" / CO2 = ");
  Serial.println(ppm);
  delay(980);
}`,
        humidityAlert: `#include <Wire.h>
void setup(){
  Serial.begin(9600);
  Wire.begin();
  pinMode(6,OUTPUT);
}
void loop(){
  Wire.beginTransmission(0x44);
  Wire.write(0xFD);
  Wire.endTransmission();
  delay(10);
  if(Wire.requestFrom(0x44,6)!=6){
    digitalWrite(6,LOW);
    delay(500);
    return;
  }
  Wire.read();
  Wire.read();
  Wire.read();
${readWord}
  int rh = constrain(round(-6.0 + word*125.0/65535.0),0,100);
  int limit = round(analogRead(A0)*100.0/1023.0);
  digitalWrite(6,rh>limit);
  Serial.print("RH = ");
  Serial.print(rh);
  Serial.print(" / Limit = ");
  Serial.println(limit);
  delay(240);
}`,
        roomCompare: `${lcd}
}
void loop(){
  Wire.beginTransmission(0x45);
  Wire.write(0x24);
  Wire.write(0x00);
  Wire.endTransmission();
  Wire.beginTransmission(0x44);
  Wire.write(0xFD);
  Wire.endTransmission();
  delay(16);
  lcd.clear();
  int first = 0;
  for(int i=0; i<2; i++){
    if(Wire.requestFrom(0x45-i,3)!=3){
      lcd.print("Check wiring");
      delay(500);
      return;
    }
  ${readWord.replaceAll('\n', '\n  ')}
    int temp = round(-45.0 + word*175.0/65535.0);
    lcd.setCursor(0,i);
    if(i==0){
      first=temp;
      lcd.print("Room A: ");
    }else{
      lcd.print("Room B: ");
      Serial.print("A - B = ");
      Serial.println(first-temp);
    }
    lcd.print(temp);
    lcd.print(" C");
  }
  delay(484);
}`,
        carbonMeter: `${lcd}
  lcd.print("Sampling...");
  Wire.beginTransmission(0x62);
  Wire.write(0x21);
  Wire.write(0xB1);
  Wire.endTransmission();
  delay(5000);
}
void loop(){
  Wire.beginTransmission(0x62);
  Wire.write(0xEC);
  Wire.write(0x05);
  Wire.endTransmission();
  delay(1);
  if(Wire.requestFrom(0x62,9)!=9){
    delay(5000);
    return;
  }
  lcd.clear();
  for(int i=0;i<3;i++){
  ${readWord.replaceAll('\n', '\n  ')}
    if(i==0){
      lcd.print("CO2 ");
      lcd.print(word);
      lcd.print(" ppm");
      Serial.print("CO2 = ");
      Serial.println(word);
    }
    if(i==1){
      lcd.setCursor(0,1);
      lcd.print(round(-45.0+175.0*word/65535.0));
      lcd.print(" C / ");
    }
    if(i==2){
      lcd.print(round(100.0*word/65535.0));
      lcd.print("% RH");
    }
  }
  delay(4999);
}`,
      }[name];
      for (const w of wires) w.auto = true;
    } else if (name === 'spiMixer' || name === 'bridgeMeter') {
      const mixer = name === 'spiMixer',
        board = mixer ? 'esp32' : 'uno',
        type = mixer ? 'mcp3008' : 'mcp3304';
      const b = CFControllers.profiles[board],
        adc = CFSmart.specs[type].adc;
      add(board, 'U1', 0, 126);
      add(type, 'S1', 430, 20);
      const power = 'U1.' + b.rail;
      link(power, 'S1.vcc', red);
      link(power, 'S1.vref', red);
      link('U1.GND', 'S1.gnd', black);
      for (const [i, k] of ['sck', 'miso', 'mosi', 'cs'].entries())
        link('U1.' + b.pins[CFPorts.defaults(b)[i]], 'S1.' + k, [blue, green, '#9968ed', yellow][i]);
      for (const [i, value] of (mixer ? [20, 80, 60, 40] : [25, 75]).entries()) {
        const id = 'P' + (i + 1);
        add('pot', id, 418 + i * 133, 226, { value });
        link(power, id + '.a', red);
        link('U1.GND', id + '.b', black);
        link(id + '.w', 'S1.ch' + i, [green, yellow, blue, '#9968ed'][i]);
      }
      if (mixer) {
        add('ssd1306', 'M1', 75, 432);
        link(power, 'M1.vcc', red);
        link('U1.GND', 'M1.gnd', black);
        link('U1.GPIO21', 'M1.sda', green);
        link('U1.GPIO22', 'M1.scl', blue);
      } else {
        add('sg90', 'M1', 440, 426);
        add('supply', 'V1', 694, 425, { volts: 5 });
        link('V1.pos', 'M1.vcc', red);
        link('V1.neg', 'M1.gnd', black);
        link('V1.neg', 'U1.GND2', black);
        link('U1.D9', 'M1.sig', green);
      }
      const base = adcSetup;
      sketch = mixer
        ? `#include <Wire.h>
#include <Adafruit_GFX.h>
#include <Adafruit_SSD1306.h>
Adafruit_SSD1306 display(128,64,&Wire,-1);
${base.replace('  SPI.begin();', '  SPI.begin();\n  Wire.begin(21,22);\n  display.begin(SSD1306_SWITCHCAPVCC,0x3C);\n  display.setTextColor(WHITE);')}
void loop() {
  display.clearDisplay();
  for (int ch=0; ch<4; ch++) {
    int i = ch;
  ${adcProgram(adc).replaceAll('\n', '\n  ')}
    display.setCursor(0,16*i+3);
    display.print(i);
    if (code < 0) {
      display.print(" No SPI data");
    } else {
      display.drawRect(13,16*i,114,13,WHITE);
      int width = map(code,0,1023,0,110);
      if (width > 0) display.fillRect(15,16*i+2,width,9,WHITE);
      Serial.print("CH");
      Serial.print(i);
      Serial.print(" = ");
      Serial.println(code);
    }
  }
  display.display();
  delay(150);
}`
        : `#include <Servo.h>
Servo arm;
${base.replace('  SPI.begin();', '  SPI.begin();\n  arm.attach(9);')}
void loop() {
  int ch = 0;
${adcProgram(adc, true)}
  int delta = code;
  if (delta == -9999) Serial.println("No SPI data");
  else {
    arm.write(map(delta,-4096,4095,0,180));
    Serial.print("CH0 - CH1 = ");
    Serial.println(delta);
  }
  delay(150);
}`;
      for (const w of wires) w.auto = true;
    } else if (['imuLevel', 'tiltGuard', 'imuCompass', 'balanceArm'].includes(name)) {
      const level = name === 'imuLevel',
        guard = name === 'tiltGuard',
        compass = name === 'imuCompass';
      const board = guard ? 'nano_33_ble_sense_rev2' : level || compass ? 'esp32' : 'uno';
      add(board, 'U1', 0, 130);
      const [sda, scl] = CFControllers.profiles[board].i2c;
      function device(type, id, x, y, props = {}) {
        add(type, id, x, y, props);
        link('U1.3V3', id + '.vcc', red);
        link('U1.GND', id + '.gnd', black);
        link('U1.' + sda, id + '.sda', green);
        link('U1.' + scl, id + '.scl', blue);
      }
      device(
        level ? 'mpu6886' : guard ? 'lsm6dso' : compass ? 'icm20948' : 'bmi160',
        'S1',
        480,
        16,
        level ? { ay: 0.5, az: 0.866025 } : compass ? { mx: 30, my: 30 } : {},
      );
      if (level) device('ssd1306', 'M1', 434, 243);
      else if (compass) device('lcd1602', 'M1', 423, 251);
      else if (guard) {
        add('resistor', 'R1', 455, 291, { ohms: 330 });
        add('led', 'L1', 632, 239, { color: 'red' });
        link('U1.D6', 'R1.a', yellow);
        link('R1.b', 'L1.a', red);
        link('L1.k', 'U1.GND', black);
      } else {
        add('sg90', 'M1', -236, 0);
        add('supply', 'V1', -248, 231, { volts: 5 });
        link('V1.pos', 'M1.vcc', red);
        link('V1.neg', 'M1.gnd', black);
        link('V1.neg', 'U1.GND2', black);
        link('U1.D9', 'M1.sig', yellow);
      }
      for (const w of wires) w.auto = true;
      const burst =
        `  Wire.beginTransmission(${guard ? '0x6A' : '0x68'});
  Wire.write(${level ? '0x3B' : guard ? '0x28' : '0x12'});
  Wire.endTransmission(false);
  if (Wire.requestFrom(${guard ? '0x6A' : '0x68'},6) != 6) {
    Serial.println("No sample");
    delay(150);
    return;
  }
` +
        ['x', 'y', 'z']
          .map(
            (k) => `  int16_t ${k} = Wire.read();
  ${k} = ${level ? '(' + k + ' << 8) | Wire.read()' : k + ' | (Wire.read() << 8)'};
`,
          )
          .join('');
      sketch = {
        imuLevel: `#include <Wire.h>
#include <Adafruit_GFX.h>
#include <Adafruit_SSD1306.h>
Adafruit_SSD1306 display(128,64,&Wire,-1);
void setup(){
  Serial.begin(115200);
  Wire.begin(21,22);
  Wire.beginTransmission(0x68);
  Wire.write(0x6B);
  Wire.write(0);
  Wire.endTransmission();
  display.begin(SSD1306_SWITCHCAPVCC,0x3C);
  display.setTextColor(SSD1306_WHITE);
}
void loop(){
${burst}  float roll = atan2(y,z);
  float pitch = atan2(-float(x),sqrt(sq(float(y))+sq(float(z))));
  int dx = round(25*cos(roll));
  int dy = round(25*sin(roll));
  int h = 31+round(12*sin(pitch));
  display.clearDisplay();
  display.drawRect(0,0,64,64,WHITE);
  display.drawLine(3,31,10,31,WHITE);
  display.drawLine(53,31,60,31,WHITE);
  display.drawLine(31-dx,h+dy,31+dx,h-dy,WHITE);
  display.fillRect(29,29,5,5,WHITE);
  display.setCursor(70,4);
  display.print("Roll deg");
  display.setCursor(70,17);
  display.print(round(degrees(roll)));
  display.setCursor(70,35);
  display.print("Pitch deg");
  display.setCursor(70,48);
  display.print(round(degrees(pitch)));
  display.display();
  Serial.print("Roll = ");
  Serial.print(round(degrees(roll)));
  Serial.print(" / Pitch = ");
  Serial.println(round(degrees(pitch)));
  delay(150);
}`,
        tiltGuard: `#include <Wire.h>
void setup(){
  Serial.begin(9600);
  Wire.begin();
  Wire.beginTransmission(0x6A);
  Wire.write(0x10);
  Wire.write(0x40);
  Wire.endTransmission();
  pinMode(6,OUTPUT);
}
void loop(){
${burst}  float tilt=degrees(atan2(sqrt(sq(float(x))+sq(float(y))),z));
  digitalWrite(6,tilt>25);
  Serial.print("Tilt = ");
  Serial.println(round(tilt));
  delay(150);
}`,
        imuCompass: `#include <Wire.h>
#include <LiquidCrystal_I2C.h>
// sensorRead supplies decoded magnetic field components in microteslas.
// Keep the board flat. This heading uses the horizontal field only.
LiquidCrystal_I2C lcd(0x27,16,2);
void setup(){
  Serial.begin(9600);
  Wire.begin(21,22);
  lcd.init();
  lcd.backlight();
}
void loop(){
  float mx=sensorRead(21,6,22,0x69);
  float my=sensorRead(21,7,22,0x69);
  lcd.clear();
  lcd.setCursor(0,0);
  lcd.print("Heading");
  lcd.setCursor(0,1);
  if(mx==0 && my==0){
    lcd.print("No field");
    Serial.println("No field");
  }else{
    int angle=(round(degrees(atan2(my,mx)))+360)%360;
    lcd.print(angle);
    lcd.print(" deg");
    Serial.println(angle);
  }
  delay(200);
}`,
        balanceArm: `#include <Wire.h>
#include <Servo.h>
Servo arm;
void setup(){
  Serial.begin(9600);
  Wire.begin();
  arm.attach(9);
}
void loop(){
${burst}  float pitch=degrees(atan2(-float(x),sqrt(sq(float(y))+sq(float(z)))));
  int target=constrain(90+round(pitch),0,180);
  arm.write(target);
  Serial.print("Arm = ");
  Serial.println(target);
  delay(150);
}`,
      }[name];
    } else if (['servoBank', 'shaftFollow', 'pwmFader'].includes(name)) {
      const bank = name === 'servoBank',
        fader = name === 'pwmFader';
      add('esp32', 'U1', 0, 114);
      add('pca9685', 'X1', 409, 72);
      function bus(id) {
        link('U1.3V3', id + '.vcc', red);
        link('U1.GND', id + '.gnd', black);
        link('U1.GPIO21', id + '.sda', green);
        link('U1.GPIO22', id + '.scl', blue);
      }
      bus('X1');
      if (fader) {
        add('resistor', 'R1', 735, 112, { ohms: 330 });
        add('led', 'L1', 925, 55, { color: 'red' });
        link('X1.p0', 'R1.a', yellow);
        link('R1.b', 'L1.a', red);
        link('L1.k', 'U1.GND', black);
      } else {
        add('supply', 'V1', 738, 421, { volts: 5 });
        link('V1.neg', 'U1.GND', black);
        for (let i = 0; i < (bank ? 2 : 1); i++) {
          const id = 'M' + (i + 1);
          add(i ? 'mg996r' : 'sg90', id, 774, 12 + i * 205);
          link('X1.p' + (i ? 15 : 0), id + '.sig', i ? green : yellow);
          link('V1.pos', id + '.vcc', red);
          link('V1.neg', id + '.gnd', black);
        }
        if (!bank) {
          add('as5600', 'S1', 429, 478, { shaftId: 'M1' });
          bus('S1');
        }
      }
      for (const w of wires) w.auto = true;
      const start = `#include <Wire.h>
#include <Adafruit_PWMServoDriver.h>
Adafruit_PWMServoDriver pwm(0x40);
int us = 1000;
int stepUs = 50;
void setup() {
  Wire.begin(21,22);
  Serial.begin(115200);
  pwm.begin();
  pwm.setPWMFreq(50);
}
void loop() {
  pwm.writeMicroseconds(0,us);
`;
      const next = `  us += stepUs;
  if (us >= 2000 || us <= 1000) stepUs = -stepUs;
  delay(120);
}`;
      sketch = bank
        ? start +
          `  pwm.writeMicroseconds(15,3000-us);
  Serial.print("Pair us = ");
  Serial.print(us);
  Serial.print(" / ");
  Serial.println(3000-us);
` +
          next
        : fader
          ? `#include <Wire.h>
int ticks = 2400;
int delta = 80;
void setup() {
  Wire.begin(21,22);
  Wire.beginTransmission(0x40);
  Wire.write(0);
  Wire.write(0x21); // MODE1, auto-increment
  Wire.endTransmission();
}
void loop() {
  Wire.beginTransmission(0x40);
  Wire.write(6); // LED0_ON_L through LED0_OFF_H
  Wire.write(0);
  Wire.write(0);
  Wire.write(ticks & 255);
  Wire.write(ticks >> 8);
  Wire.endTransmission();
  ticks += delta;
  if (ticks >= 4000 || ticks <= 2400) delta = -delta;
  delay(90);
}`
          : start +
            `  delay(50);
  Wire.beginTransmission(0x36);
  Wire.write(0x0C);
  Wire.endTransmission(false);
  if (Wire.requestFrom(0x36,2) == 2) {
    int raw = Wire.read() * 256;
    raw += Wire.read();
    Serial.print("AS5600 deg = ");
    Serial.println(raw * 360.0 / 4096.0);
  }
` +
            next;
    } else if (['twinWeather', 'rangeMux', 'dualLCD', 'depthOLED'].includes(name)) {
      const depth = name === 'depthOLED',
        lcd = name === 'dualLCD',
        range = name === 'rangeMux';
      add('esp32', 'U1', 0, 112);
      function module(type, id, x, y, channel = null, props = {}) {
        add(type, id, x, y, props);
        link('U1.3V3', id + '.vcc', red);
        link('U1.GND', id + '.gnd', black);
        link(channel === null ? 'U1.GPIO21' : 'X1.sd' + channel, id + '.sda', green);
        link(channel === null ? 'U1.GPIO22' : 'X1.sc' + channel, id + '.scl', blue);
      }
      if (depth) {
        module('vl53l5cx', 'S1', 446, 10);
        module('ssd1306', 'M1', 416, 238);
      } else {
        module(lcd ? 'pca9542a' : range ? 'pca9546a' : 'tca9548a', 'X1', 408, range ? 212 : lcd ? 138 : 46);
        if (lcd) {
          module('lcd1602', 'M1', 720, 0, 0);
          module('lcd1602', 'M2', 720, 252, 1);
        } else if (range) {
          [1200, 800, 250, 1600].forEach((rangeMm, i) =>
            module('vl53l4cx', 'S' + (i + 1), 760, 172 * i, i, { rangeMm }),
          );
        } else {
          module('bme280', 'S1', 742, 12, 0, { celsius: 21, humidity: 45 });
          module('bme280', 'S2', 742, 242, 1, { celsius: 32, humidity: 76 });
        }
      }
      for (const w of wires) w.auto = true;
      sketch = {
        twinWeather: `#include <Wire.h>
#include <Adafruit_BME280.h>
Adafruit_BME280 air;
void selectPort(int ch) {
  Wire.beginTransmission(0x70);
  Wire.write(1 << ch);
  Wire.endTransmission();
}
void setup() {
  Serial.begin(9600);
  Wire.begin(21,22);
}
void loop() {
  for (int ch=0; ch<2; ch++) {
    selectPort(ch);
    if (air.begin(0x76)) {
      Serial.print("Room ");
      Serial.print(ch+1);
      Serial.print(" = ");
      Serial.print(air.readTemperature(),1);
      Serial.print(" C / ");
      Serial.print(air.readHumidity(),0);
      Serial.println(" %");
    }
    delay(750);
  }
}`,
        rangeMux: `#include <Wire.h>
// sensorRead is a simulator extension. Each branch uses address 0x29.
void setup() {
  Serial.begin(9600);
  Wire.begin(21,22);
}
void loop() {
  int nearest=6001;
  for(int ch=0;ch<4;ch++){
    Wire.beginTransmission(0x70);
    Wire.write(1 << ch);
    Wire.endTransmission();
    int mm=sensorRead(21,0,22,0x29);
    if(mm < nearest) nearest=mm;
    Serial.print(ch);
    Serial.print(" = ");
    Serial.println(mm);
  }
  Serial.print("Nearest mm = ");
  Serial.println(nearest);
  delay(500);
}`,
        dualLCD: `#include <Wire.h>
#include <LiquidCrystal_I2C.h>
LiquidCrystal_I2C lcd(0x27,16,2);
void choose(int ch) {
  Wire.beginTransmission(0x70);
  Wire.write(4+ch);
  Wire.endTransmission();
}
void setup() {
  Wire.begin(21,22);
  for(int i=0;i<2;i++){
    choose(i);
    lcd.init();
    lcd.backlight();
    lcd.print("Platform ");
    lcd.print(i+1);
  }
}
void loop() {
  for(int i=0;i<2;i++){
    choose(i);
    lcd.setCursor(0,1);
    lcd.print("Train ");
    lcd.print(10+i);
    lcd.print("  ");
    lcd.print(millis()/1000,0);
    lcd.print(" s");
    delay(500);
  }
}`,
        depthOLED: `#include <Wire.h>
#include <Adafruit_GFX.h>
#include <Adafruit_SSD1306.h>
Adafruit_SSD1306 display(128,64,&Wire,-1);
void setup() {
  Wire.begin(21,22);
  Serial.begin(9600);
  display.begin(SSD1306_SWITCHCAPVCC,0x3C);
  display.setTextColor(SSD1306_WHITE);
}
void loop() {
  display.clearDisplay();
  int nearest=4001;
  int count=0;
  for(int row=0;row<8;row++){
    for(int col=0;col<8;col++){
      int mm=sensorRead(21,row*8+col,22,0x29);
      if(mm < nearest) nearest=mm;
      if(mm < 1000) {
        display.fillRect(col*8,row*8,7,7,SSD1306_WHITE);
        count++;
      } else display.drawRect(col*8,row*8,7,7,SSD1306_WHITE);
    }
  }
  display.setCursor(69,4);
  display.print("Near (mm)");
  display.setCursor(69,17);
  display.print(nearest);
  display.setCursor(69,36);
  display.print("Under 1m");
  display.setCursor(69,49);
  display.print(count);
  display.display();
  Serial.print("Nearest mm = ");
  Serial.println(nearest);
  delay(500);
}`,
      }[name];
    } else if (Object.hasOwn(buses, name)) {
      const [type, device, sensor] = buses[name],
        board = CFControllers.profiles[type];
      const width = CFControllers.models[type]?.[0] || 356;
      add(type, 'U1', 0, 75);
      function wire(id, model, x, y) {
        add(model, id, x, y);
        link('U1.' + board.rail, id + '.vcc', red);
        link('U1.GND', id + '.gnd', black);
        if (model === 'dht22') link('U1.D4', id + '.data', green);
        else {
          link('U1.' + board.i2c[0], id + '.sda', green);
          link('U1.' + board.i2c[1], id + '.scl', blue);
        }
      }
      wire('M1', device, width + 120, 0);
      if (sensor) wire('S1', sensor, width + 136, 234);
      for (const w of wires) w.auto = true;
      sketch = {
        weatherOLED: `#include <Wire.h>
#include <Adafruit_BME280.h>
#include <Adafruit_GFX.h>
#include <Adafruit_SSD1306.h>
Adafruit_BME280 weather;
Adafruit_SSD1306 display(128, 64, &Wire, -1);
void setup() {
  Wire.begin(21, 22);
  weather.begin(0x76);
  display.begin(SSD1306_SWITCHCAPVCC, 0x3C);
  display.setTextColor(SSD1306_WHITE);
}
void loop() {
  display.clearDisplay();
  display.setTextSize(1);
  display.setCursor(2, 1);
  display.print("WEATHER   /   BME280");
  display.drawLine(0, 11, 127, 11, SSD1306_WHITE);
  display.setTextSize(2);
  display.setCursor(2, 16);
  display.print(weather.readTemperature(), 1);
  display.print(" C");
  display.setTextSize(1);
  display.setCursor(2, 37);
  display.print("Humidity    ");
  display.print(weather.readHumidity(), 0);
  display.print(" %");
  display.setCursor(2, 50);
  display.print("Pressure  ");
  display.print(weather.readPressure() / 100, 0);
  display.print(" hPa");
  display.display();
  delay(500);
}`,
        climateLCD: `#include <Wire.h>
#include <DHT.h>
#include <LiquidCrystal_I2C.h>
DHT sensor(4, DHT22);
LiquidCrystal_I2C lcd(0x27, 16, 2);
void setup() {
  Wire.begin();
  sensor.begin();
  lcd.init();
  lcd.backlight();
}
void loop() {
  lcd.clear();
  lcd.print("Temp   ");
  lcd.print(sensor.readTemperature(), 1);
  lcd.print(" C");
  lcd.setCursor(0, 1);
  lcd.print("RH     ");
  lcd.print(sensor.readHumidity(), 1);
  lcd.print(" %");
  delay(2000);
}`,
        megaLCD: `#include <Wire.h>
#include <LiquidCrystal_I2C.h>
LiquidCrystal_I2C lcd(0x27, 20, 4);
int seconds = 0;
void setup() {
  Wire.begin();
  lcd.init();
  lcd.backlight();
  lcd.print("ARDUINO MEGA 2560");
  lcd.setCursor(0, 1);
  lcd.print("--------------------");
  lcd.setCursor(0, 2);
  lcd.print("Seconds running");
}
void loop() {
  lcd.setCursor(0, 3);
  lcd.print(seconds);
  seconds++;
  delay(1000);
}`,
        progressOLED: `#include <Wire.h>
#include <Adafruit_GFX.h>
#include <Adafruit_SSD1306.h>
Adafruit_SSD1306 screen(128, 32, &Wire, -1);
int percent = 0;
void setup() {
  Wire.begin();
  screen.begin(SSD1306_SWITCHCAPVCC, 0x3C);
  screen.setTextColor(SSD1306_WHITE);
}
void loop() {
  screen.clearDisplay();
  screen.setCursor(12, 3);
  screen.print("PROGRESS  ");
  screen.print(percent);
  screen.print(" %");
  screen.drawRect(12, 16, 104, 12, SSD1306_WHITE);
  screen.fillRect(14, 18, percent, 8, SSD1306_WHITE);
  screen.display();
  percent = (percent + 5) % 105;
  delay(200);
}`,
        scanI2C: `#include <Wire.h>
void setup() {
  Serial.begin(9600);
  Wire.begin(21, 22);
}
void loop() {
  for (int address = 8; address < 120; address++) {
    Wire.beginTransmission(address);
    if (Wire.endTransmission() == 0) {
      Serial.print("0x");
      Serial.println(address, HEX);
    }
  }
  delay(2000);
}`,
      }[name];
    } else if (name.startsWith('blink_') && CFControllers.has(name.slice(6))) {
      const type = name.slice(6),
        board = CFControllers.profiles[type];
      const pin = board.blink;
      const x = (CFControllers.models[type]?.[0] || 356) + 96;
      add(type, 'U1', 0, 55);
      add('resistor', 'R1', x, 22, { ohms: 330 });
      add('led', 'L1', x + 105, 85, { color: 'red' });
      link('U1.' + board.pins[pin], 'R1.a', green);
      link('R1.b', 'L1.a', red);
      link('L1.k', 'U1.GND', black);
      sketch =
        'void setup() { pinMode(' +
        pin +
        ', OUTPUT); }\nvoid loop() {\n  digitalWrite(' +
        pin +
        ', HIGH);\n  delay(500);\n  digitalWrite(' +
        pin +
        ', LOW);\n  delay(500);\n}';
      for (const w of wires) w.auto = true;
    } else if (name.startsWith('read_') && Object.hasOwn(CFPorts.devices, name.slice(5))) {
      const type = name.slice(5),
        spec = CFSmart.specs[type],
        spi = spec.kind === 'spi';
      const board = spi ? 'esp32' : 'mega',
        info = CFControllers.profiles[board];
      add(board, 'U1', 0, 56);
      add(type, 'S1', CFControllers.models[board][0] + 98, 10);
      link('U1.' + info.rail, 'S1.vcc', red);
      link('U1.GND', 'S1.gnd', black);
      if (spi) {
        link('U1.GPIO18', 'S1.sck', blue);
        link('U1.GPIO19', 'S1.miso', green);
        link('U1.GPIO5', 'S1.cs', yellow);
        const adc = spec.adc;
        if (adc) {
          if (adc.mosi) link('U1.GPIO23', 'S1.mosi', '#9968ed');
          if (adc.reference === 'vref') link('U1.3V3', 'S1.vref', red);
          add('pot', 'P1', CFControllers.models[board][0] + 171, 250, { value: 50 });
          link('U1.3V3', 'P1.a', red);
          link('U1.GND', 'P1.b', black);
          link('P1.w', 'S1.' + adc.inputs[0], green);
          for (const k of adc.inputs.slice(1)) link('U1.GND', 'S1.' + k, black);
        }
      } else {
        link('U1.D19', 'S1.tx', blue);
        if (spec.clock) link('U1.D18', 'S1.rx', green);
      }
      const body = {
        us100_uart: `  Serial1.write(0x55);
  delay(100);
  if (Serial1.available() >= 2) {
    int mm = Serial1.read() << 8;
    mm += Serial1.read();
    Serial.print("rangeMm = ");
    Serial.println(mm);
  }
  Serial1.write(0x50);
  delay(100);
  if (Serial1.available()) {
    Serial.print("celsius = ");
    Serial.println(Serial1.read() - 45);
  }
  delay(300);`,
        mhz19b: `  Serial1.write(0xFF);
  Serial1.write(0x01);
  Serial1.write(0x86);
  for (int i = 0; i < 5; i++) Serial1.write(0x00);
  Serial1.write(0x79);
  delay(100);
  if (Serial1.available() >= 9 && Serial1.read() == 0xFF) {
    int cmd = Serial1.read();
    int hi = Serial1.read();
    int lo = Serial1.read();
    int sum = cmd + hi + lo;
    for (int i = 0; i < 5; i++) sum += Serial1.read();
    if (cmd == 0x86 && (sum & 255) == 0) {
      Serial.print("carbon = ");
      Serial.println((hi << 8) | lo);
    }
  }
  delay(400);`,
        a02yyuw: `  if (Serial1.available() >= 4 && Serial1.read() == 0xFF) {
    int hi = Serial1.read();
    int lo = Serial1.read();
    if (((255 + hi + lo) & 255) == Serial1.read()) {
      Serial.print("rangeMm = ");
      Serial.println((hi << 8) | lo);
    }
  }
  delay(10);`,
        tfmini_plus: `  if (Serial1.available() >= 9 && Serial1.read() == 0x59 && Serial1.read() == 0x59) {
    int lo = Serial1.read();
    int hi = Serial1.read();
    int sum = 178 + lo + hi;
    sum += Serial1.read();
    sum += Serial1.read();
    int t0 = Serial1.read();
    int t1 = Serial1.read();
    if (((sum + t0 + t1) & 255) == Serial1.read()) {
      Serial.print("rangeMm = ");
      Serial.println((hi * 256 + lo) * 10);
      Serial.print("celsius = ");
      Serial.println((t1 * 256 + t0) / 8.0 - 256);
    }
  }
  delay(10);`,
        sds011: `  if (Serial1.available() >= 10 && Serial1.read() == 0xAA && Serial1.read() == 0xC0) {
    int a = Serial1.read();
    int b = Serial1.read();
    int c = Serial1.read();
    int d = Serial1.read();
    int sum = a + b + c + d;
    sum += Serial1.read();
    sum += Serial1.read();
    if ((sum & 255) == Serial1.read() && Serial1.read() == 0xAB) {
      Serial.print("pm25 = ");
      Serial.println((b * 256 + a) / 10.0);
      Serial.print("pm10 = ");
      Serial.println((d * 256 + c) / 10.0);
    }
  }
  delay(10);`,
        pms5003: `  if (Serial1.available() >= 32 && Serial1.read() == 0x42 && Serial1.read() == 0x4D) {
    int sum = 0x42 + 0x4D;
    for (int i = 0; i < 8; i++) sum += Serial1.read();
    int a = Serial1.read();
    int b = Serial1.read();
    int c = Serial1.read();
    int d = Serial1.read();
    int e = Serial1.read();
    int f = Serial1.read();
    sum += a + b + c + d + e + f;
    for (int j = 0; j < 14; j++) sum += Serial1.read();
    int check = Serial1.read() << 8;
    check += Serial1.read();
    if (sum == check) {
      Serial.print("pm1 = ");
      Serial.println(a * 256 + b);
      Serial.print("pm25 = ");
      Serial.println(c * 256 + d);
      Serial.print("pm10 = ");
      Serial.println(e * 256 + f);
    }
  }
  delay(10);`,
        max6675: `  digitalWrite(SS, LOW);
  unsigned int raw = SPI.transfer16(0);
  digitalWrite(SS, HIGH);
  if (raw == 65535) Serial.println("No SPI data");
  else {
    Serial.print("probeC = ");
    Serial.println((raw >> 3) * 0.25);
  }
  delay(500);`,
        max31855: `  digitalWrite(SS, LOW);
  int raw = SPI.transfer16(0);
  int local = SPI.transfer16(0);
  digitalWrite(SS, HIGH);
  if (raw == 65535 && local == 65535) Serial.println("No SPI data");
  else {
    int probe = raw >> 2;
    if (probe >= 8192) probe -= 16384;
    int cold = local >> 4;
    if (cold >= 2048) cold -= 4096;
    Serial.print("probeC = ");
    Serial.println(probe * 0.25);
    Serial.print("junctionC = ");
    Serial.println(cold * 0.0625);
  }
  delay(500);`,
      }[type];
      sketch = spec.adc
        ? adcSetup +
          `void loop() {
  for (int ch=0; ch<${spec.adc.count}; ch++) {
  ${adcProgram(spec.adc).replaceAll('\n', '\n  ')}
    if (code == -9999) {
      Serial.println("No SPI data");
      delay(500);
      return;
    }
    ${spec.adc.count === 1 ? 'Serial.print("diff");' : 'Serial.print("ch");\n    Serial.print(ch);'}
    Serial.print(" = ");
    Serial.println(code);
  }
  delay(500);
}`
        : (spi ? '#include <SPI.h>\n' : '') +
          'void setup() {\n  Serial.begin(9600);\n' +
          (spi
            ? '  pinMode(SS, OUTPUT);\n  digitalWrite(SS, HIGH);\n  SPI.begin();'
            : '  Serial1.begin(' + spec.baud + ');') +
          '\n}\nvoid loop() {\n' +
          body +
          '\n}';
      for (const w of wires) w.auto = true;
    } else if (name.startsWith('read_') && CFSmart.specs[name.slice(5)]) {
      const type = name.slice(5),
        spec = CFSmart.specs[type];
      const bus = spec.kind === 'i2c',
        board = bus ? 'esp32' : spec.kind === 'echo' ? 'mega' : 'nano';
      const info = CFControllers.profiles[board],
        x = (CFControllers.models[board]?.[0] ?? 356) + 112;
      const [signal, clock] = bus ? info.i2c.map((pin) => info.numbers[pin]) : [4, 5];
      add(board, 'U1', 0, 60);
      add(type, 'S1', x, 20);
      link('U1.' + (bus ? '3V3' : info.rail), 'S1.vcc', red);
      link('U1.GND', 'S1.gnd', black);
      link('U1.' + info.pins[signal], 'S1.' + spec.signal, green);
      if (spec.clock) link('U1.' + info.pins[clock], 'S1.' + spec.clock, blue);
      if (spec.meter?.bits) {
        for (let n = 0; n < (spec.meter.mux ? 2 : 1); n++) {
          const id = 'P' + (n + 1);
          add('pot', id, x + 248, 20 + n * 160, { value: n ? 25 : 50 });
          link('U1.3V3', id + '.a', red);
          link('U1.GND', id + '.b', black);
          link(id + '.w', 'S1.' + (spec.meter.mux ? 'a' + 2 * n : 'p'), n ? yellow : green);
          link('U1.GND', 'S1.' + (spec.meter.mux ? 'a' + (2 * n + 1) : 'n'), black);
        }
      } else if (spec.meter) {
        for (let i = 1; i <= spec.meter.lanes; i++) {
          const id = 'R' + i,
            y = 32 + (i - 1) * 110;
          add('resistor', id, x + 320, y, { ohms: i === 1 ? 100 : i === 2 ? 220 : 470 });
          link('U1.3V3', 'S1.p' + i, red);
          link('S1.n' + i, id + '.a', yellow);
          if (i === 1) {
            add('rheostat', 'RV1', x + 510, y, { ohms: 400, value: 50 });
            link(id + '.b', 'RV1.a', blue);
            link('RV1.b', 'U1.GND', black);
          } else link(id + '.b', 'U1.GND', black);
        }
      }
      const lines = spec.channels.map(
        (key, i) =>
          '  Serial.print("' +
          key +
          ' = ");\n  Serial.println(sensorRead(' +
          signal +
          ', ' +
          i +
          (spec.clock ? ', ' + clock : '') +
          '));',
      );
      sketch =
        '// sensorRead is a simulator extension for decoded readings.\nvoid setup() { Serial.begin(9600); }\nvoid loop() {\n' +
        lines.join('\n') +
        '\n  delay(500);\n}';
      for (const w of wires) w.auto = true;
    } else if (name === 'nightDemo') {
      add('battery', 'B1', 40, 150, { volts: 9 });
      add('resistor', 'R1', 220, 40, { ohms: 10000 });
      add('ldr', 'LDR1', 235, 260, { lux: 200 });
      add('nmos', 'Q1', 420, 240, { threshold: 4 });
      add('lamp', 'L1', 415, 40, { ohms: 100 });
      link('B1.pos', 'R1.a', red);
      link('R1.b', 'LDR1.a', blue);
      link('R1.b', 'Q1.g', blue);
      link('LDR1.b', 'B1.neg', black);
      link('B1.pos', 'L1.a', red);
      link('L1.b', 'Q1.d', '#ef8c18');
      link('Q1.s', 'B1.neg', black);
      for (const w of wires) w.auto = true;
    } else if (name === 'mountDemo') {
      add('breadboard', 'B1', 0, 0);
      add('resistor', 'R1', 181, 163, { rotation: 90, ohms: 220 });
      add('aa', 'V1', 560, 168, { volts: 3 });
      add('led', 'L1', 575, 14, { color: 'red' });
      link('B1.a15', 'B1.tn15', black);
      link('B1.j14', 'B1.bp14', red);
      link('V1.neg', 'B1.tn30', black, [638, 42]);
      link('V1.pos', 'B1.bp30', red, [582, 144], [518, 144], [518, 276]);
    } else if (name === 'wiringDemo') {
      add('led', 'L1', 100, 0, { color: 'red' });
      add('resistor', 'R1', 79, 175, { rotation: 90, ohms: 220 });
      add('aa', 'B1', 95, 297, { volts: 3 });
    } else if (name === 'driveDemo') {
      add('uno', 'U1', 0, 90);
      add('h_bridge', 'H1', 460, 164);
      add('motor', 'M1', 654, 32, { volts: 5 });
      add('supply', 'V1', 618, 230, { volts: 5 });
      link('H1.out1', 'M1.pos', red, [513, 50]);
      link('H1.out2', 'M1.neg', black, [541, 92]);
      link('H1.en', 'U1.D9', yellow, [527, 311], [420, 311], [420, 15], [195, 15]);
      link('H1.a', 'U1.D8', green, [541, 330], [440, 330], [440, 37], [209, 37]);
      link('H1.b', 'U1.D7', blue, [555, 349], [458, 349], [458, 59], [232, 59]);
      link('V1.pos', 'H1.vcc', red, [756, 404], [499, 404]);
      link('V1.neg', 'H1.gnd', black, [714, 377], [513, 377]);
      link('H1.gnd', 'U1.GND2', black, [513, 377], [203, 377]);
      sketch = `// H-bridge with a separate 5 V motor supply and shared ground.
void setup() {
  pinMode(9, OUTPUT);
  pinMode(8, OUTPUT);
  pinMode(7, OUTPUT);
}
void loop() {
  digitalWrite(8, HIGH);
  digitalWrite(7, LOW);
  digitalWrite(9, HIGH);
  delay(1800);
  digitalWrite(9, LOW);
  delay(600);
  digitalWrite(8, LOW);
  digitalWrite(7, HIGH);
  digitalWrite(9, HIGH);
  delay(1800);
  digitalWrite(9, LOW);
  delay(600);
}`;
    } else if (name === 'wavesDemo') {
      add('sine', 'S1', 0, 0, { hz: 1, volts: 4 });
      add('triangle', 'T1', 202, 0, { hz: 2, volts: 3 });
      add('scope', 'OSC', 425, 0, { seconds: 3, volts: 5 });
      link('S1.pos', 'OSC.a', yellow, [111, 226], [638, 226]);
      link('T1.pos', 'OSC.b', blue, [313, 255], [680, 255]);
      link('S1.neg', 'T1.neg', black, [132, 154], [334, 154]);
      link('T1.neg', 'OSC.gnd', black, [334, 285], [722, 285]);
    } else if (name === 'airDemo') {
      add('uno', 'U1', 0, 65);
      add('co2', 'S1', 411, 168, { carbon: 420 });
      add('traffic_led', 'L1', 572, 80);
      link('U1.5V', 'S1.vcc', red, [189, 397], [439, 397]);
      link('U1.GND2', 'S1.gnd', black, [203, 370], [467, 370]);
      link('U1.A0', 'S1.out', blue, [260, 345], [453, 345]);
      link('U1.GND3', 'L1.gnd', black, [217, 424], [628, 424]);
      for (const [i, k] of ['r', 'y', 'g'].entries()) {
        const x = 586 + i * 14,
          y = 4 + i * 22,
          x2 = 548 - i * 17;
        link(
          'U1.D' + (8 - i),
          'L1.' + k,
          [red, yellow, green][i],
          [[209, 232, 246][i], y],
          [x2, y],
          [x2, 290 + i * 20],
          [x, 290 + i * 20],
        );
      }
      sketch = `// Change the CO2 sensor slider. Thresholds are for this demo.
void setup() {
  pinMode(6, OUTPUT);
  pinMode(7, OUTPUT);
  pinMode(8, OUTPUT);
  Serial.begin(9600);
}
void loop() {
  int ppm = map(analogRead(A0), 0, 1023, 0, 5000);
  digitalWrite(8, ppm >= 1500);
  digitalWrite(7, ppm >= 800 && ppm < 1500);
  digitalWrite(6, ppm < 800);
  Serial.println(ppm);
  delay(100);
}`;
    } else if (name === 'soundDemo') {
      add('uno', 'U1', 0, 84);
      add('speaker', 'SP1', 468, 30, { ohms: 8, volume: 70 });
      add('buzzer', 'BZ1', 608, 65, { hz: 1047, volume: 55 });
      add('resistor', 'R1', 463, 196, { rotation: 90, ohms: 220 });
      add('resistor', 'R2', 589, 196, { rotation: 90, ohms: 100 });
      link('U1.D9', 'R1.b', blue, [195, 30], [408, 30], [408, 264], [501, 264]);
      link('R1.a', 'SP1.pos', blue);
      link('U1.D8', 'R2.b', green, [209, 55], [381, 55], [381, 290], [627, 290]);
      link('R2.a', 'BZ1.pos', green);
      link('SP1.neg', 'U1.GND2', black, [529, 389], [203, 389]);
      link('BZ1.neg', 'U1.GND3', black, [655, 415], [217, 415]);
      sketch = `// Uno: D9 speaker, D8 buzzer. Edit frequency in Hz and duration in ms.
const int speaker = 9;
const int buzzer = 8;

void setup() {
  pinMode(speaker, OUTPUT);
  pinMode(buzzer, OUTPUT);
  Serial.begin(9600);
}

void loop() {
  Serial.println("Speaker - D9");
  tone(speaker, 440, 360);
  delay(440);
  tone(speaker, 554, 360);
  delay(440);
  tone(speaker, 659, 480);
  delay(680);

  Serial.println("Buzzer - D8");
  tone(buzzer, 880);
  delay(300);
  noTone(buzzer);
  delay(160);
  digitalWrite(buzzer, HIGH);
  delay(320);
  digitalWrite(buzzer, LOW);
  delay(900);
}`;
    } else if (name === 'softLed') {
      add('breadboard', 'B1', 0, 0);
      add('uno', 'U1', 75, 430);
      const signals = ['#fb8000', '#ffd000', '#39b94b', '#60c9d6', '#009ed3', '#863ba1'];
      ['red', 'blue', 'white', 'orange', 'yellow', 'green'].forEach((color, i) => {
        const col = 4 + i * 3,
          x = 37 + 14 * (col - 1),
          pin = 13 - i,
          target = 214 + i * 14;
        // Anode on left as in saved CircuitFlow projects. LED cathode goes to the lower ground rail.
        add('led', 'L' + (i + 1), x - 17, 45, { color });
        add('resistor', 'R' + (i + 1), x - 38, 163, { ohms: 220, rotation: 90 });
        link('B1.d' + (col + 1), 'B1.bn' + (col + 1), black);
        const level = 395 - 17 * i;
        link('B1.i' + col, 'U1.D' + pin, signals[i], [x, level], [target, level]);
      });
      add('button', 'S1', 368, 84);
      link('B1.e25', 'U1.D7', '#d71f85', [373, 339], [307, 339]);
      link('B1.e28', 'B1.bn28', black);
      link('B1.bn1', 'U1.GND', black, [-13, 290], [-13, 413], [200, 413]);
      sketch = `// Soft LEDs • hold the button on D7 to light all six.
void setup() {
  pinMode(7, INPUT_PULLUP);
  for (int pin = 8; pin <= 13; pin++) {
    pinMode(pin, OUTPUT);
  }
}

void loop() {
  int index = (millis() / 500) % 6;
  for (int i = 0; i < 6; i++) {
    if (digitalRead(7) == LOW || i == index) {
      digitalWrite(13 - i, HIGH);
    } else {
      digitalWrite(13 - i, LOW);
    }
  }
  delay(10);
}`;
    } else if (name === 'cooling') {
      add('uno', 'U1', 0, 48);
      add('tmp36', 'T1', 490, 321, { celsius: 35 });
      add('nmos', 'Q1', 404, 58);
      add('diode', 'D1', 470, 227, { rotation: 90 });
      add('relay', 'K1', 546, 188);
      add('supply', 'V1', 747, 276, { volts: 5 });
      add('fan', 'F1', 751, 30);
      link('U1.5V', 'D1.k', red, [189, 451], [602, 451], [602, 300], [508, 300]);
      link('U1.GND3', 'T1.gnd', black, [217, 427], [527, 427]);
      link('U1.A0', 'T1.out', blue, [260, 402], [513, 402]);
      // A MOSFET drives the coil. The diode is reverse-biased while the coil is energized.
      link('U1.D9', 'Q1.g', green, [195, 24], [380, 24], [380, 140]);
      link('U1.GND', 'Q1.s', black, [125, 0], [490, 0], [490, 140]);
      link('Q1.d', 'D1.a', yellow, [432, 202]);
      link('D1.a', 'K1.coil1', yellow, [528, 202], [528, 216]);
      link('T1.vcc', 'D1.k', red, [463, 380], [463, 272]);
      link('D1.k', 'K1.coil2', red, [528, 272], [528, 258]);
      // The relay's normally open contact switches the fan's separate supply.
      link('V1.pos', 'K1.com', red, [885, 412], [947, 412], [947, 237]);
      link('K1.no', 'F1.pos', '#f87a23', [793, 209]);
      link('V1.neg', 'F1.neg', black, [843, 435], [970, 435], [970, 182], [821, 182]);
      sketch = `// Adjust T1. Fan starts at 30 °C and stops at 27 °C.
void setup() {
  pinMode(9, OUTPUT);
  Serial.begin(9600);
}
void loop() {
  int celsius = int(analogRead(A0) * 500.0 / 1023.0 + 0.5) - 50;
  if (celsius >= 30) {
    digitalWrite(9, HIGH);
  }
  if (celsius <= 27) {
    digitalWrite(9, LOW);
  }
  Serial.println(celsius);
  delay(100);
}`;
    } else if (name === 'motionDemo') {
      add('supply', 'V1', 0, 39, { volts: 5 });
      add('pir', 'P1', 227, 0, { motion: true });
      add('resistor', 'R1', 405, 143, { ohms: 330 });
      add('led', 'L1', 525, 88, { color: 'green' });
      link('V1.pos', 'P1.vcc', red, [138, 189], [279, 189]);
      link('V1.neg', 'P1.gnd', black, [96, 223], [293, 223]);
      link('P1.out', 'R1.a', green);
      link('R1.b', 'L1.a', green);
      link('L1.k', 'P1.gnd', black, [556, 223], [293, 223]);
    } else if (name === 'counterDemo') {
      add('supply', 'V1', 0, 57, { volts: 5 });
      add('generator', 'G1', 0, 284, { hz: 1, volts: 5, duty: 50 });
      add('counter4', 'C1', 330, 300);
      link('G1.pos', 'C1.clk', green, [145, 401], [371, 401]);
      link('V1.pos', 'C1.vcc', red, [138, 260], [357, 260]);
      link('V1.neg', 'G1.neg', black, [96, 183], [-22, 183], [-22, 431], [117, 431]);
      link('C1.gnd', 'G1.neg', black, [399, 431], [117, 431]);
      link('C1.rst', 'C1.gnd', black, [385, 413], [399, 413]);
      ['red', 'yellow', 'green', 'blue'].forEach((color, i) => {
        const x = 244 + i * 94,
          k = i + 1;
        add('led', 'L' + k, x - 17, 28, { color });
        add('resistor', 'R' + k, x - 38, 154, { ohms: 330, rotation: 90 });
        link('L' + k + '.a', 'R' + k + '.a', green);
        const y = [222, 244, 252, 222][i];
        link('C1.q' + i, 'R' + k + '.b', [red, yellow, green, blue][i], [371 + 14 * i, y], [x, y]);
        link(
          'L' + k + '.k',
          i ? 'L' + i + '.k' : 'V1.neg',
          black,
          [x + 14, 106],
          [x + 43, 106],
          [x + 43, 14],
          ...(i
            ? [
                [x - 51, 14],
                [x - 51, 106],
                [x - 80, 106],
              ]
            : [
                [-22, 14],
                [-22, 183],
                [96, 183],
              ]),
        );
      });
    } else if (name === 'scopeDemo') {
      add('generator', 'G1', 0, 82, { volts: 5, hz: 1, duty: 50 });
      add('resistor', 'R1', 235, 156, { ohms: 1000 });
      add('electrolytic', 'C1', 349, 93, { uf: 220 });
      add('scope', 'M1', 438, 0, { seconds: 4, volts: 6 });
      link('G1.pos', 'R1.a', red);
      link('R1.b', 'C1.pos', blue);
      link('G1.pos', 'M1.a', yellow, [145, 224], [651, 224]);
      link('C1.pos', 'M1.b', '#10a8cb', [365, 245], [693, 245]);
      link('G1.neg', 'C1.neg', black, [117, 270], [379, 270]);
      link('C1.neg', 'M1.gnd', black, [379, 270], [735, 270]);
    } else if (name === 'chargeDemo') {
      add('supply', 'V1', 0, 15, { volts: 5 });
      add('resistor', 'R1', 232, 106, { ohms: 4700 });
      add('electrolytic', 'C1', 340, 43, { uf: 1000 });
      add('meter', 'M1', 480, 0);
      link('V1.pos', 'R1.a', red);
      link('R1.b', 'C1.pos', blue);
      link('C1.pos', 'M1.pos', blue, [356, 174], [580, 174]);
      link('V1.neg', 'C1.neg', black, [96, 211], [370, 211]);
      link('C1.neg', 'M1.neg', black, [370, 211], [510, 211]);
    } else if (name === 'traffic') {
      add('uno', 'U1', 0, 24);
      add('breadboard', 'B1', 432, 0);
      ['red', 'yellow', 'green'].forEach((color, i) => {
        const n = [6, 15, 24][i],
          x = 432 + 37 + (n - 1) * 14,
          y = -32 - i * 19;
        add('led', 'L' + (i + 1), x - 17, 59, { color });
        add('resistor', 'R' + (i + 1), x + 14 - 38, 163, { rotation: 90, ohms: 220 });
        link('U1.D' + (11 + i), 'B1.a' + n, [red, yellow, green][i], [167 - i * 14, y], [x, y]);
        link('B1.j' + (n + 1), 'B1.bn' + (n + 1), black);
      });
      link('U1.GND2', 'B1.bn2', black, [203, 360], [483, 360]);
      sketch = `// Traffic light • pins 11, 12 and 13
void setup() {
  pinMode(11, OUTPUT);
  pinMode(12, OUTPUT);
  pinMode(13, OUTPUT);
  Serial.begin(9600);
}

void loop() {
  digitalWrite(11, HIGH);
  Serial.println("Red");
  delay(2200);
  digitalWrite(11, LOW);
  digitalWrite(13, HIGH);
  Serial.println("Green");
  delay(2200);
  digitalWrite(13, LOW);
  digitalWrite(12, HIGH);
  Serial.println("Yellow");
  delay(1000);
  digitalWrite(12, LOW);
}`;
    } else if (name === 'divider') {
      add('supply', 'V1', 0, 140, { volts: 12 });
      add('resistor', 'R1', 264, 84, { ohms: 1000 });
      add('resistor', 'R2', 406, 84, { ohms: 2000 });
      add('meter', 'M1', 514, 125);
      link('V1.pos', 'R1.a', red, [212, 241], [212, 94]);
      link('R1.b', 'R2.a', blue);
      link('R2.b', 'V1.neg', black, [505, 94], [505, 336], [96, 336]);
      link('M1.neg', 'R2.b', black, [544, 94]);
      link('M1.pos', 'R1.b', red, [614, 38], [337, 38]);
    } else if (name === 'switchDemo') {
      add('battery', 'V1', 30, 120);
      add('toggle', 'S1', 195, 10, { closed: true });
      add('resistor', 'R1', 351, 48, { ohms: 470 });
      add('led', 'L1', 505, 99, { color: 'blue' });
      link('V1.pos', 'S1.a', red, [55, 58]);
      link('S1.b', 'R1.a', red);
      link('R1.b', 'L1.a', blue, [466, 58], [466, 164]);
      link('L1.k', 'V1.neg', black, [536, 292], [150, 292], [150, 125]);
    } else if (name === 'lightDemo') {
      add('uno', 'U1', 0, 24);
      add('ldr', 'A', 478, 23);
      add('resistor', 'R1', 460, 164, { rotation: 90, ohms: 10000 });
      add('led', 'L1', 654, 16, { color: 'red' });
      add('resistor', 'R2', 647, 164, { rotation: 90, ohms: 220 });
      link('U1.5V', 'A.a', red, [189, 342], [430, 342], [430, 82]);
      link('A.b', 'R1.a', blue, [498, 102]);
      link('U1.A0', 'R1.a', blue, [260, 318], [466, 318], [466, 139]);
      link('R1.b', 'U1.GND2', black, [498, 379], [203, 379]);
      link('U1.D13', 'L1.a', green, [139, -35], [623, -35], [623, 81]);
      link('L1.k', 'R2.a', yellow);
      link('R2.b', 'R1.b', black, [685, 379], [498, 379]);
      sketch = `void setup() {
  pinMode(13, OUTPUT);
  Serial.begin(9600);
}
void loop() {
  int light = analogRead(A0);
  Serial.println(light);
  if (light < 500) {
    digitalWrite(13, HIGH);
  } else {
    digitalWrite(13, LOW);
  }
  delay(100);
}`;
    }
    return { parts, wires, sketch };
  }
  window.CFExample = (name, { board } = {}) => {
    const doc = example(name);
    return board === undefined ? doc : assign(doc, name, board);
  };
})();

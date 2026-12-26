// Logical teaching headers. These deliberately do not specify physical PCB footprints.
// Use a shared pin table for drawing, sketch constants, Python and the solver.
(() => {
  const models = {},
    profiles = Object.create(null),
    titles = {};
  const seq = (n, start = 0) => Array.from({ length: n }, (_, i) => i + start);
  const classic = [3, 5, 6, 9, 10, 11];
  function add(type, name, volts, pins, adc, pwm, led, options = {}) {
    const { readonly = [], adcOnly = [], aliases = {}, bits = 10, esp = false } = options;
    const numbers = Object.fromEntries(Object.entries(pins).map(([i, p]) => [p, +i]));
    for (const [key, value] of Object.entries(aliases)) numbers[key] = value;
    const rail = volts === 5 ? '5V' : '3V3';
    const power = volts === 5 ? ['5V', '3V3', 'GND', 'GND2', 'RESET'] : ['3V3', 'GND', 'GND2', 'RESET'];
    const data = Object.values(pins);
    const count = Math.ceil((data.length + power.length) / 2);
    const width = Math.max(236, count * 18 + 28),
      height = 154;
    const names = [...data, ...power];
    const contacts = Object.fromEntries(
      names.map((pin, i) => [pin, [14 + 18 * (i % count), i < count ? 7 : height - 7]]),
    );
    profiles[type] = {
      type,
      blink: options.blink ?? (esp ? (pins[4] ? 4 : 2) : 5),
      ...('spi' in options ? { spi: options.spi } : {}),
      i2c:
        options.i2c ??
        (esp
          ? {
              esp32_feather_v2: ['GPIO22', 'GPIO20'],
              esp32_wrover: ['GPIO21', 'GPIO22'],
              esp8285: ['GPIO4', 'GPIO5'],
              esp32_pico: ['GPIO21', 'GPIO22'],
              esp8266: ['GPIO4', 'GPIO5'],
              esp8266_d1_mini: ['GPIO4', 'GPIO5'],
              esp32: ['GPIO21', 'GPIO22'],
              esp32_s3: ['GPIO8', 'GPIO9'],
              esp32_s2: ['GPIO8', 'GPIO9'],
              esp32_c3: ['GPIO8', 'GPIO9'],
            }[type]
          : type.startsWith('mega') || type === 'due' || type === 'giga_r1'
            ? ['D20', 'D21']
            : type.startsWith('mkr_')
              ? ['D11', 'D12']
              : ['leonardo', 'micro', 'yun', 'yun_rev2', 'leonardo_eth'].includes(type)
                ? ['D2', 'D3']
                : ['A4', 'A5']),
      name,
      volts,
      pins,
      adc,
      pwm,
      led,
      numbers,
      readonly,
      adcOnly,
      bits,
      esp,
      rail,
      power,
    };
    if (type === 'uno') return;
    models[type] = [width, height, contacts, {}];
    titles[type] = [name, name, name].join('|');
  }
  function arduino(type, name, d = 14, a = 6, v = 5, pwm = classic, led = 13, opts = {}) {
    const adc = seq(a).map((i) => 'A' + i);
    const pins =
      opts.analogStart == null
        ? [...seq(d).map((i) => 'D' + i), ...adc]
        : Object.fromEntries([
            ...seq(d).map((i) => [i, 'D' + i]),
            ...adc.map((pin, i) => [(opts.analogStart ?? d) + i, pin]),
          ]);
    add(type, 'Arduino ' + name, v, pins, adc, pwm, led, opts);
  }
  arduino('uno', 'Uno R3');
  arduino('uno_q', 'UNO Q (MCU)', 14, 6, 3.3);
  arduino('uno_r3_smd', 'Uno R3 SMD');
  arduino('uno_mini', 'Uno Mini');
  arduino('uno_wifi', 'Uno WiFi');
  arduino('nano_r4', 'Nano R4', 14, 8);
  arduino('nano_matter', 'Nano Matter', 14, 8, 3.3, seq(14));
  arduino('arduino101', '101', 14, 6, 3.3, [3, 5, 6, 9]);
  arduino('ethernet', 'Ethernet', 14, 6, 5, [3, 5, 6, 9], 9);
  arduino('diecimila', 'Diecimila');
  arduino('duemilanove', 'Duemilanove');
  arduino('mega_adk', 'Mega ADK', 54, 16, 5, [...seq(12, 2), 44, 45, 46]);
  arduino('yun_rev2', 'Yún Rev2', 14, 6, 5, [...classic, 13]);
  arduino('leonardo_eth', 'Leonardo ETH', 14, 6, 5, [...classic, 13]);
  arduino('m0', 'M0', 14, 6, 3.3, seq(12, 2));
  arduino('m0_pro', 'M0 Pro', 14, 6, 3.3, seq(12, 2));
  arduino('fio', 'Fio', 14, 8, 3.3, classic, 13, { adcOnly: ['A6', 'A7'] });
  arduino('pro_5v', 'Pro 5V');
  arduino('pro_3v3', 'Pro 3.3V', 14, 6, 3.3);
  arduino('mini_05', 'Mini 05', 14, 8, 5, classic, 13, { adcOnly: ['A6', 'A7'] });
  arduino('arduino_bt', 'BT');
  arduino('lilypad_main', 'LilyPad Main', 14, 6, 3.3);
  arduino('uno_r4_minima', 'Uno R4 Minima');
  arduino('uno_r4_wifi', 'Uno R4 WiFi');
  arduino('uno_wifi_rev2', 'Uno WiFi Rev2', 14, 6, 5, [3, 5, 6, 9, 10]);
  arduino('nano', 'Nano', 14, 8, 5, classic, 13, { adcOnly: ['A6', 'A7'] });
  arduino('nano_every', 'Nano Every', 14, 8, 5, [3, 5, 6, 9, 10]);
  arduino('nano_33_iot', 'Nano 33 IoT', 14, 8, 3.3, [2, 3, 5, 6, 9, 10, 11, 12]);
  arduino('nano_33_ble', 'Nano 33 BLE', 14, 8, 3.3, seq(14));
  arduino('nano_33_ble_sense', 'Nano 33 BLE Sense', 14, 8, 3.3, seq(14));
  arduino('nano_33_ble_rev2', 'Nano 33 BLE Rev2', 14, 8, 3.3, seq(14));
  arduino('nano_33_ble_sense_rev2', 'Nano 33 BLE Sense Rev2', 14, 8, 3.3, seq(14));
  arduino('nano_rp2040', 'Nano RP2040 Connect', 14, 8, 3.3, seq(14));
  arduino('nano_esp32', 'Nano ESP32', 14, 8, 3.3, seq(22), 13, { bits: 12 });
  arduino('mega', 'Mega 2560', 54, 16, 5, [...seq(12, 2), 44, 45, 46]);
  arduino('mega_1280', 'Mega 1280', 54, 16, 5, [...seq(12, 2), 44, 45, 46]);
  arduino('due', 'Due', 54, 12, 3.3, seq(12, 2));
  arduino('giga_r1', 'GIGA R1 WiFi', 54, 12, 3.3, seq(12, 2));
  arduino('leonardo', 'Leonardo', 14, 6, 5, [...classic, 13]);
  arduino('micro', 'Micro', 14, 6, 5, [...classic, 13]);
  arduino('zero', 'Zero', 14, 6, 3.3, seq(12, 2));
  arduino('yun', 'Yún', 14, 6, 5, [...classic, 13]);
  arduino('pro_mini_5v', 'Pro Mini 5V', 14, 8, 5, classic, 13, { adcOnly: ['A6', 'A7'] });
  arduino('pro_mini_3v3', 'Pro Mini 3.3V', 14, 8, 3.3, classic, 13, { adcOnly: ['A6', 'A7'] });
  for (const [id, title] of Object.entries({
    mkr_fox_1200: 'FOX 1200',
    mkr_zero: 'Zero',
    mkr_1000: '1000 WiFi',
    mkr_wifi_1010: 'WiFi 1010',
    mkr_wan_1300: 'WAN 1300',
    mkr_wan_1310: 'WAN 1310',
    mkr_gsm_1400: 'GSM 1400',
    mkr_nb_1500: 'NB 1500',
    mkr_vidor_4000: 'Vidor 4000',
  }))
    arduino(id, 'MKR ' + title, 15, 7, 3.3, [0, 1, 2, 3, 4, 5, 6, 7, 8, 10, 18, 19], 6);
  function esp(type, name, io, analog, led, readonly = [], aliases = {}, blink) {
    const pins = Object.fromEntries(io.map((i) => [i, 'GPIO' + i]));
    const adc = analog.filter((i) => pins[i]).map((i) => pins[i]);
    if ((type === 'esp8285' || type.startsWith('esp8266')) && !type.includes('esp01')) {
      pins[17] = 'A0';
      adc.push('A0');
    }
    add(
      type,
      name,
      3.3,
      pins,
      adc,
      io.filter((i) => !readonly.includes(i)),
      led,
      {
        bits: type === 'esp8285' || type.startsWith('esp8266') ? 10 : 12,
        esp: true,
        blink,
        aliases,
        readonly: readonly.map((i) => pins[i]),
        adcOnly: pins[17] === 'A0' ? ['A0'] : [],
      },
    );
  }
  const node = { D0: 16, D1: 5, D2: 4, D3: 0, D4: 2, D5: 14, D6: 12, D7: 13, D8: 15 };
  esp('esp8266', 'ESP8266 NodeMCU', [0, 1, 2, 3, 4, 5, 12, 13, 14, 15, 16], [], 2, [], node);
  esp('esp8266_d1_mini', 'ESP8266 D1 mini', [0, 1, 2, 3, 4, 5, 12, 13, 14, 15, 16], [], 2, [], node);
  const io32 = [
    0, 1, 2, 3, 4, 5, 12, 13, 14, 15, 16, 17, 18, 19, 21, 22, 23, 25, 26, 27, 32, 33, 34, 35, 36, 39,
  ];
  const adc32 = [0, 2, 4, 12, 13, 14, 15, 25, 26, 27, 32, 33, 34, 35, 36, 39];
  esp('esp32', 'ESP32 DevKitC', io32, adc32, 2, [34, 35, 36, 39]);
  esp('esp32_cam', 'ESP32-CAM', [0, 1, 2, 3, 4, 12, 13, 14, 15, 16], [0, 2, 4, 12, 13, 14, 15], 4);
  esp('esp32_s2', 'ESP32-S2', [...seq(22), ...seq(14, 33)], seq(20, 1), 18, [46]);
  esp('esp32_s3', 'ESP32-S3', [...seq(22), ...seq(11, 38)], seq(20, 1), 48, [46]);
  esp('esp32_c2', 'ESP32-C2', [...seq(11), 18, 19, 20], seq(5), 8);
  esp('esp32_c3', 'ESP32-C3', [...seq(11), 18, 19, 20, 21], seq(6), 8);
  esp('esp32_c6', 'ESP32-C6', [...seq(10), ...seq(12, 12)], seq(7), 8);
  esp('esp32_h2', 'ESP32-H2', [...seq(6), 8, 9, 10, 11, 12, 13, 14, ...seq(6, 22)], seq(5, 1), 8);
  esp('esp8266_esp01', 'ESP8266 ESP-01', [0, 1, 2, 3], [], 1);
  esp('esp32_pico', 'ESP32-PICO-KIT', io32, adc32, 2, [34, 35, 36, 39]);
  esp('esp32_c5', 'ESP32-C5', [...seq(10), ...seq(5, 23)], seq(6, 1), 27);
  esp('esp32_c61', 'ESP32-C61', [...seq(10), ...seq(6, 18)], [1, 3, 4, 5], 8);
  esp('esp32_p4', 'ESP32-P4', [...seq(24), ...seq(6, 49)], [...seq(8, 16), ...seq(6, 49)], 4);
  esp('esp32_h4', 'ESP32-H4', [...seq(6), ...seq(25, 15)], seq(5, 28), 2);
  esp('esp32_s31', 'ESP32-S31', [...seq(20), ...seq(16, 42)], seq(16, 42), 2);
  esp('esp8285', 'ESP8285', [0, 1, 2, 3, 4, 5, 12, 13, 14, 15, 16], [], 2);
  esp(
    'esp32_wrover',
    'ESP32-WROVER',
    io32.filter((i) => i !== 16 && i !== 17),
    adc32,
    2,
    [34, 35, 36, 39],
  );
  esp(
    'esp32_feather_v2',
    'ESP32 Feather V2',
    [4, 12, 13, 14, 15, 20, 22, 25, 26, 27, 32, 33, 34, 36, 37, 39],
    [4, 12, 13, 14, 15, 25, 26, 27, 32, 33, 34, 36, 37, 39],
    13,
    [34, 36, 37, 39],
    { A0: 26, A1: 25, A2: 34, A3: 39, A4: 36, A5: 4 },
  );
  // Logical views of Arduino boards. Custom headers may expose sparse pin indices.
  const mkrBus = { i2c: ['D11', 'D12'], spi: [9, 10, 8, 7] };
  for (const [id, label] of [
    ['h7', 'H7'],
    ['h7_lite', 'H7 Lite'],
    ['h7_lite_connected', 'H7 Lite Connected'],
    ['c33', 'C33'],
  ]) {
    arduino('portenta_' + id, 'Portenta ' + label, 15, id === 'c33' ? 8 : 7, 3.3, seq(8), null, mkrBus);
  }
  arduino('nicla_vision', 'Nicla Vision', 13, 3, 3.3, [0, 1, 2, 3], null, {
    ...mkrBus,
    analogStart: 15,
    blink: 3,
  });
  arduino('yun_mini', 'Yún Mini', 14, 6, 5, [...classic, 13], 13, { i2c: ['D2', 'D3'], spi: null });
  arduino('ng', 'NG (ATmega168)', 14, 6);
  add(
    'lilypad_simple',
    'Arduino LilyPad Simple',
    3.3,
    { 5: 'D5', 6: 'D6', 9: 'D9', 10: 'D10', 11: 'D11', 16: 'A2', 17: 'A3', 18: 'A4', 19: 'A5' },
    ['A2', 'A3', 'A4', 'A5'],
    [5, 6, 9, 10, 11],
    null,
    { spi: null },
  );
  add('gemma', 'Arduino Gemma', 3.3, ['D0', 'D1', 'D2'], ['D2'], [0, 1], 1, {
    blink: 1,
    aliases: { A1: 2 },
    i2c: ['D0', 'D1'],
    spi: null,
  });
  // Selected Arduino core pins. Use numeric gaps where the core places the
  // analog block or the bus signals above the main digital header.
  function header(type, name, digital, analog, pwm, led, bus, spi, options = {}) {
    const pins = Object.fromEntries(digital.map((n) => [n, 'D' + n]));
    const adc = analog.map((n, i) => {
      pins[n] = 'A' + i;
      return pins[n];
    });
    const i2c = bus?.map((n) => pins[n]);
    add(type, name, options.volts ?? 3.3, pins, adc, pwm, led, {
      ...options,
      spi,
      i2c,
      blink: options.blink ?? pwm[0],
    });
    if (!bus) delete profiles[type].i2c;
  }
  // ATmega32U4. The analog numbers start at 18, separate from SPI.
  for (const [key, title, volts] of [
    ['esplora', 'Arduino Esplora', 5],
    ['robot_control', 'Arduino Robot Control', 5],
    ['robot_motor', 'Arduino Robot Motor', 5],
    ['industrial_101', 'Arduino Industrial 101', 5],
    ['linino_one', 'Linino One', 5],
    ['circuitplay32u4', 'Adafruit Circuit Playground Classic', 3.3],
  ])
    header(
      key,
      title,
      seq(18),
      seq(6, 18),
      [...classic, 13],
      key.startsWith('robot_') ? null : 13,
      [2, 3],
      [15, 14, 16, 17],
      { volts, aliases: { RX: 0, TX: 1 } },
    );
  header(
    'lilypad_usb',
    'LilyPad Arduino USB',
    [2, 3, 9, 10, 11, 13],
    seq(4, 18),
    [3, 9, 10, 11, 13],
    13,
    [2, 3],
    null,
    { blink: 9 },
  );
  header(
    'tian',
    'Arduino Tian',
    [...seq(14), 16, 17, 18, 20, 21],
    seq(6, 24),
    [3, 5, 6, 9, 10, 11],
    13,
    [16, 17],
    null,
  );
  header(
    'circuitplay_m0',
    'Adafruit Circuit Playground Express',
    seq(14),
    seq(8, 14),
    [3, 5, 6, 9, 10, 11],
    13,
    [2, 3],
    null,
  );
  for (const [id, model] of [
    ['nicla_sense_me', 'Sense ME'],
    ['nicla_voice', 'Voice'],
  ])
    header(id, 'Arduino Nicla ' + model, seq(10), [10, 11], seq(10), null, [4, 3], [9, 7, 8, 6], {
      blink: 5,
    });
  header(
    'edge_control',
    'Arduino Edge Control',
    [...seq(11), 27, 28, 30, 31, 32, 33],
    seq(8, 11),
    seq(8),
    null,
    [27, 28],
    [31, 33, 32, 30],
  );
  header(
    'portenta_x8',
    'Arduino Portenta X8 (MCU)',
    [...seq(7), 29, 33, 38],
    seq(8, 7),
    seq(7),
    33,
    [38, 29],
    [12, 0, 13, 1],
    { blink: 5 },
  );
  header(
    'opta',
    'Arduino Opta (MCU)',
    [...seq(13), 24],
    seq(8, 15),
    [3, 5, 6, 9, 10, 11],
    24,
    [11, 12],
    [9, 10, 8, 7],
    { blink: 24 },
  );
  header(
    'opta_digital',
    'Arduino Opta Digital (MCU)',
    [...seq(14), 34, 35],
    seq(16, 14),
    [3, 5, 6, 9, 10, 11],
    null,
    [34, 35],
    [13, 12, 11, 10],
  );
  header(
    'opta_analog',
    'Arduino Opta Analog (MCU)',
    [...seq(4, 4), ...seq(8, 10), 29, 30, 31, 32, 33, 34],
    [],
    [4, 7, 6, 5],
    null,
    [30, 29],
    [33, 31, 32, 34],
  );
  header(
    'muxto',
    'Science Kit R3 Audio (MUXTO)',
    seq(16),
    seq(6, 16),
    [3, 5, 6, 9, 10, 11],
    4,
    [20, 21],
    null,
  );
  header('stella', 'Arduino Stella', seq(14), seq(8, 14), seq(14), 13, [18, 19], [13, 12, 11, 10], {
    aliases: { RX: 1, TX: 0 },
  });
  header(
    'pico',
    'Raspberry Pi Pico (Mbed)',
    [...seq(23), 25],
    seq(3, 26),
    seq(23),
    25,
    [4, 5],
    [18, 16, 19, 17],
    { aliases: { TX: 0, RX: 1 } },
  );
  header(
    'ventuno_q',
    'Arduino VENTUNO Q (MCU)',
    [...seq(14), 20, 21],
    seq(6, 14),
    [3, 5, 6, 9, 11],
    null,
    [20, 21],
    [13, 12, 11, 10],
  );
  header(
    'nano_xl_link',
    'Arduino Nano XL Link',
    [...seq(14), ...seq(6, 22), 34, 35, 38],
    seq(8, 14),
    seq(8, 2),
    38,
    [26, 27],
    [13, 12, 11, 10],
    { aliases: { TX: 0, RX: 1 }, blink: 5 },
  );

  // The ESP8266 index includes the four different Sonoff menu configurations.
  // prettier-ignore
  const esp8266Index = [
    ["ESPDuino","","ESPDuino (ESP-13 Module)",["espduino"],["ESPDuino (ESP-13 Module)"],[4,5],16,{"D0":0,"D1":1,"D2":2,"D3":3,"D4":4,"D5":5,"D12":12,"D13":13,"D14":14,"D15":15,"D16":16}],
    ["adafruit","","Adafruit Feather HUZZAH ESP8266",["huzzah"],["Adafruit Feather HUZZAH ESP8266"],[4,5],0,{}],
    ["agruminolemonv4","","Lifely Agrumino Lemon v4",["agruminolemon"],["Lifely Agrumino Lemon v4"],[2,14],2,{"D0":16}],
    ["d1","","LOLIN(WeMos) D1 R1",["d1"],["LOLIN(WeMos) D1 R1"],[4,5],2,{"D0":3,"D1":1,"D2":16,"D3":5,"D4":4,"D5":14,"D6":12,"D7":13,"D8":0,"D9":2,"D10":15,"D11":13,"D12":12,"D13":14,"D14":4,"D15":5}],
    ["d1_mini","","LOLIN(WEMOS) D1 R2 and mini",["d1_wroom_02","d1_mini","d1_mini_clone","d1_mini_lite","d1_mini_pro"],["LOLIN(WEMOS) D1 ESP-WROOM-02","LOLIN(WEMOS) D1 R2 & mini","LOLIN(WEMOS) D1 mini (clone)","LOLIN(WEMOS) D1 mini Lite","LOLIN(WEMOS) D1 mini Pro"],[4,5],2,{"D0":16,"D1":5,"D2":4,"D3":0,"D4":2,"D5":14,"D6":12,"D7":13,"D8":15}],
    ["eduinowifi","","Schirmilabs Eduino WiFi",["eduinowifi"],["Schirmilabs Eduino WiFi"],[4,5],2,{"D0":3,"D1":1,"D2":16,"D3":5,"D4":4,"D5":14,"D6":12,"D7":13,"D8":0,"D9":2,"D10":15,"D11":13,"D12":12,"D13":14,"D14":4,"D15":5}],
    ["esp8285","","Generic ESP8285 Module",["esp8285","espmxdevkit"],["Generic ESP8285 Module","DOIT ESP-Mx DevKit (ESP8285)"],[4,5],1,{}],
    ["espectro","","ESPectro Core",["espectro"],["ESPectro Core"],[4,5],15,{}],
    ["espino","","ESPino (ESP-12 Module)",["espino"],["ESPino (ESP-12 Module)"],[4,5],2,{}],
    ["espinotee","","ThaiEasyElec's ESPino",["espinotee"],["ThaiEasyElec's ESPino"],[4,5],16,{}],
    ["espresso_lite_v1","","ESPresso Lite 1.0",["espresso_lite_v1"],["ESPresso Lite 1.0"],[4,5],16,{}],
    ["espresso_lite_v2","","ESPresso Lite 2.0",["espresso_lite_v2"],["ESPresso Lite 2.0"],[4,5],2,{}],
    ["generic","","Generic ESP8266 Module",["generic","gen4iod","arduino-esp8266","esp210"],["Generic ESP8266 Module","4D Systems gen4 IoD Range","Arduino","SweetPea ESP-210"],[4,5],1,{}],
    ["inventone","","Invent One",["inventone"],["Invent One"],[2,14],2,{"D1":15,"D2":0,"D3":14,"D4":2,"D5":5,"D6":4,"D7":13,"D8":12,"D9":16,"A0":0,"A1":1,"A2":2,"A3":3,"A4":4}],
    ["itead","sonoffBasic","ITEAD Sonoff Basic",["sonoff"],["ITEAD Sonoff"],null,13,{}],
    ["itead","sonoffS20","ITEAD Sonoff S20",["sonoff"],["ITEAD Sonoff"],null,13,{}],
    ["itead","sonoffSV","ITEAD Sonoff SV",["sonoff"],["ITEAD Sonoff"],[4,5],13,{}],
    ["itead","sonoffTH","ITEAD Sonoff TH",["sonoff"],["ITEAD Sonoff"],[4,14],13,{}],
    ["modwifi","","Olimex MOD-WIFI-ESP8266(-DEV)",["modwifi"],["Olimex MOD-WIFI-ESP8266(-DEV)"],[2,14],1,{}],
    ["nodemcu","","NodeMCU 0.9 (ESP-12 Module)",["nodemcu","nodemcuv2"],["NodeMCU 0.9 (ESP-12 Module)","NodeMCU 1.0 (ESP-12E Module)"],[4,5],2,{"D0":16,"D1":5,"D2":4,"D3":0,"D4":2,"D5":14,"D6":12,"D7":13,"D8":15,"D9":3,"D10":1}],
    ["oak","","Digistump Oak",["oak"],["Digistump Oak"],[2,0],5,{"P0":2,"P1":5,"P2":0,"P3":3,"P4":1,"P5":4,"P6":15,"P7":13,"P8":12,"P9":14,"P10":16,"P11":17}],
    ["phoenix_v1","","Phoenix 1.0",["phoenix_v1"],["Phoenix 1.0"],[4,5],16,{}],
    ["phoenix_v2","","Phoenix 2.0",["phoenix_v2"],["Phoenix 2.0"],[4,5],2,{}],
    ["thing","","SparkFun ESP8266 Thing",["blynk","thing","thingdev"],["SparkFun Blynk Board","SparkFun ESP8266 Thing","SparkFun ESP8266 Thing Dev"],[2,14],5,{}],
    ["wifi_kit_8","","WiFi Kit 8",["wifi_kit_8"],["WiFi Kit 8"],[4,5],null,{"D0":16,"D1":5,"D2":4,"D3":0,"D6":12,"D7":13,"D8":15}],
    ["wifi_slot","","Amperka WiFi Slot",["wifi_slot"],["Amperka WiFi Slot"],[2,0],2,{"A0":3,"A1":1,"A2":16,"A3":13,"A4":5,"A5":14,"A6":4,"A7":12}],
    ["wifiduino","","WiFiduino",["wifiduino"],["WiFiduino"],[4,5],2,{"D0":3,"D1":1,"D2":2,"D3":0,"D4":4,"D5":5,"D6":16,"D7":14,"D8":12,"D9":13,"D10":15,"D11":13,"D12":12,"D13":14}],
    ["wifinfo","","WifInfo",["wifinfo"],["WifInfo"],[4,5],12,{"D0":16,"D1":5,"D2":4,"D3":0,"D4":2,"D5":14,"D6":12,"D7":13,"D8":15,"D9":3,"D10":1}],
    ["wiolink","","Seeed Wio Link",["wiolink"],["Seeed Wio Link"],[4,5],2,{}],
    ["xinabox","","XinaBox CW01",["cw01"],["XinaBox CW01"],[2,14],5,{}],
    ["arduino_spi","","Arduino Primo \u00b7 ESP8266",["arduino-esp8266"],["primo"],null,2,{}],
    ["arduino_uart","","Arduino Star OTTO / Uno WiFi \u00b7 ESP8266",["arduino-esp8266"],["starottodeved","unowifideved"],null,14,{}],
  ]; // end esp8266Index
  for (const [variant, option, title, ids, names, bus, led, aliases] of esp8266Index) {
    const type =
      { nodemcu: 'esp8266', d1_mini: 'esp8266_d1_mini', esp8285: 'esp8285' }[variant] ??
      'esp8266_' + (option ? option.replace('sonoff', 'sonoff_') : variant).toLowerCase();
    const mux = variant === 'wifi_slot' || variant === 'inventone';
    if (!profiles[type]) {
      const io = option
        ? [0, 1, 3, 12, 13, ...new Set([...(bus ?? []), ...(option === 'sonoffBasic' ? [14] : [])])]
        : [0, 1, 2, 3, 4, 5, 12, 13, 14, 15, 16];
      const pins = Object.fromEntries(io.map((n) => [n, 'GPIO' + n]));
      if (!mux && !option) pins[17] = 'A0';
      const adc = mux
        ? Object.entries(aliases)
            .filter(([key]) => /^A\d+$/.test(key))
            .map(([, n]) => pins[n])
        : option
          ? []
          : ['A0'];
      const blink = option ? 13 : (aliases.D2 ?? 4);
      add(type, title, 3.3, pins, adc, io, led, {
        blink,
        esp: true,
        adcOnly: pins[17] ? ['A0'] : [],
        spi: option ? null : [14, 12, 13, 15],
        i2c: bus?.map((n) => pins[n]),
      });
    }
    const b = profiles[type];
    b.led = led;
    b.spi = option ? null : [14, 12, 13, 15];
    Object.assign(b.numbers, aliases, { RX: 3, TX: 1 });
    Object.assign(b, {
      variant,
      chip: variant === 'esp8285' ? 'esp8285' : 'esp8266',
      core: 'esp8266',
      targets: (variant==='arduino_spi'||variant==='arduino_uart' ?
        names.map(name=>'arduino-esp8266:BoardModel='+name) :
        ids.map(id=>id+(option?':BoardModel='+option:''))).map(id=>'esp8266:esp8266:'+id),
      boardNames: [...ids, ...names, option, title].filter(Boolean),
    });
  }
  profiles.esp8266_esp01.chip = 'esp8266';
  profiles.esp8266_esp01.core = 'esp8266';
  // Public pin constants from the ESP32 Arduino core. Each row stores
  // variant, name, [SDA,SCL], [SCK,MISO,MOSI,SS], [RX,TX], LED, A*, D*.
  // Compact profiles only expose named GPIO functions, not internal signals.
  // prettier-ignore
  const variants=[
    ["XIAO_ESP32C3","XIAO ESP32-C3",[6,7],[8,9,10,20],[20,21],null,[2,3,4],[2,3,4,5,6,7,21,20,8,9,10]],
    ["XIAO_ESP32C5","XIAO ESP32-C5",[23,24],[8,9,10,7],[12,11],27,[1,2,3,4,5],[1,0,25,7,23,24,11,12,8,9,10]],
    ["XIAO_ESP32C6","XIAO ESP32-C6",[22,23],[19,20,18,21],[17,16],15,[0,1,2],[0,1,2,21,22,23,16,17,19,20,18]],
    ["XIAO_ESP32S3","XIAO ESP32-S3",[5,6],[7,8,9,44],[44,43],21,[1,2,3,4,5,6,null,null,7,8,9],[1,2,3,4,5,6,43,44,7,8,9]],
    ["XIAO_ESP32S3_Plus","XIAO ESP32-S3 Plus",[5,6],[7,8,9,44],[44,43],21,[1,2,3,4,5,6,null,null,7,8,9],[1,2,3,4,5,6,43,44,7,8,9,38,39,40,41,42,10,13,12,11]],
    ["adafruit_feather_esp32c6","Feather ESP32-C6",[19,18],[21,23,22,0],[17,16],15,[1,4,6,5,3,2,0],[]],
    ["adafruit_feather_esp32s2","Feather ESP32-S2",[3,4],[36,37,35,42],[38,39],13,[18,17,16,15,14,8],[]],
    ["adafruit_feather_esp32s2_reversetft","Feather S2 Reverse TFT",[3,4],[36,37,35,42],[38,39],13,[18,17,16,15,14,8],[]],
    ["adafruit_feather_esp32s2_tft","Feather ESP32-S2 TFT",[42,41],[36,37,35,7],[2,1],13,[18,17,16,15,14,8],[]],
    ["adafruit_feather_esp32s3","Feather ESP32-S3",[3,4],[36,37,35,42],[38,39],13,[18,17,16,15,14,8,3,4,5,6,9,10,11,12,13],[]],
    ["adafruit_feather_esp32s3_reversetft","Feather S3 Reverse TFT",[3,4],[36,37,35,42],[38,39],13,[18,17,16,15,14,8],[]],
    ["adafruit_feather_esp32s3_tft","Feather ESP32-S3 TFT",[42,41],[36,37,35,7],[2,1],13,[18,17,16,15,14,8],[]],
    ["adafruit_qtpy_esp32","QT Py ESP32 Pico",[4,33],[14,12,13,27],[7,32],null,[26,25,27,15,4,33,32,7,14,12,13],[]],
    ["adafruit_qtpy_esp32c3","QT Py ESP32-C3",[5,6],[10,8,7,6],[20,21],null,[4,3,1,0,5],[]],
    ["adafruit_qtpy_esp32s2","QT Py ESP32-S2",[7,6],[36,37,35,42],[16,5],null,[18,17,9,8,7,6,5,16],[]],
    ["adafruit_qtpy_esp32s3_n4r2","QT Py ESP32-S3",[7,6],[36,37,35,42],[16,5],null,[18,17,9,8,7,6,5,16],[]],
    ["doitESP32devkitV1","DOIT ESP32 DevKit V1",[21,22],[18,19,23,5],[3,1],2,[36,null,null,39,32,33,34,35,null,null,4,0,2,15,13,12,14,27,25,26],[]],
    ["esp32s3-devkit-lipo","ESP32-S3 DevKit LiPo",[48,47],[12,13,11,10],[44,43],38,[1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20],[]],
    ["esp32h2-devkit-lipo","ESP32-H2 DevKit LiPo",[12,22],[10,11,25,0],[23,24],null,[1,2,3,4,5],[]],
    ["esp32c3-devkit-lipo","ESP32-C3 DevKit LiPo",[8,9],[4,5,6,7],[20,21],8,[0,1,2,3,4,5],[]],
    ["feather_esp32","HUZZAH32 Feather",[23,22],[5,19,18,33],[16,17],13,[26,25,34,39,36,4,14,32,15,33,27,12,13,35],[]],
    ["lolin32-lite","LOLIN32 Lite",[19,23],[18,19,23,5],[3,1],22,[36,null,null,39,32,33,34,35,null,null,4,0,2,15,13,12,14,27,25,26],[]],
    ["lolin32","LOLIN32",[21,22],[18,19,23,5],[3,1],5,[36,null,null,39,32,33,34,35,null,null,4,0,2,15,13,12,14,27,25,26],[]],
    ["lolin_c3_mini","LOLIN C3 Mini",[8,10],[2,3,4,5],[20,21],null,[0,1,2,3,4,5],[]],
    ["lolin_c3_pico","LOLIN C3 Pico",[8,10],[1,0,4,5],[20,21],null,[0,1,2,3,4,5],[]],
    ["lolin_s2_mini","LOLIN S2 Mini",[33,35],[7,9,11,12],[37,39],15,[1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20],[]],
    ["lolin_s2_pico","LOLIN S2 Pico",[8,9],[36,37,35,34],[33,38],10,[1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20],[]],
    ["lolin_s3","LOLIN S3",[42,41],[12,13,11,10],[44,43],null,[1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18],[]],
    ["lolin_s3_mini","LOLIN S3 Mini",[35,36],[12,13,11,10],[44,43],null,[1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18],[]],
    ["lolin_s3_mini_pro","LOLIN S3 Mini Pro",[12,11],[40,39,38,37],[44,43],null,[1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18],[]],
    ["lolin_s3_pro","LOLIN S3 Pro",[9,10],[12,13,11,0],[44,43],null,[1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18],[]],
    ["um_feathers2","UM FeatherS2",[8,9],[36,37,35,34],[44,43],null,[1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20],[]],
    ["um_feathers2neo","UM FeatherS2 Neo",[8,9],[36,37,35,34],[44,43],null,[17,18,14,12,6,5,1,3,7,10,11],[]],
    ["um_feathers3","UM FeatherS3",[8,9],[36,37,35,5],[44,43],13,[1,2,3,4,5,6,7,8,9,10,11,12,13],[]],
    ["um_feathers3neo","UM FeatherS3 Neo",[8,9],[36,37,35,5],[44,43],13,[17,18,14,12,6,5,1,3,7,10,11,8,9],[]],
    ["um_nanos3","UM NanoS3",[8,9],[36,37,35,34],[44,43],null,[1,2,3,4,5,6,7,8,9],[]],
    ["esp32",null,[21,22],[18,19,23,5],[3,1],null,[36,null,null,39,32,33,34,35,null,null,4,0,2,15,13,12,14,27,25,26],[]],
    ["esp32c2",null,[8,9],[4,5,6,7],[19,20],null,[1,2,3,4,5],[]],
    ["esp32c3",null,[8,9],[4,5,6,7],[20,21],null,[0,1,2,3,4,5],[]],
    ["esp32c5",null,[0,1],[10,9,8,6],[12,11],null,[1,2,3,4,5,6],[]],
    ["esp32c6",null,[23,22],[21,20,19,18],[17,16],null,[0,1,2,3,4,5,6],[]],
    ["esp32c61",null,[23,22],[28,27,26,25],[10,11],null,[0,1,2,3],[]],
    ["esp32h2",null,[12,22],[10,11,25,0],[23,24],null,[1,2,3,4,5],[]],
    ["esp32p4",null,[7,8],[36,33,32,26],[38,37],null,[16,17,18,19,20,21,22,23,49,50,51,52,53,54],[]],
    ["esp32s2",null,[8,9],[36,37,35,34],[44,43],null,[1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20],[]],
    ["esp32s3",null,[8,9],[12,13,11,10],[44,43],null,[1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20],[]],
    ["esp32s31",null,[2,3],[40,39,38,37],[59,58],null,[42,43,44,45,46,47,48,49,50,51,52,53,54,55,56,57],[]],
    ["adafruit_feather_esp32_v2",null,[22,20],[5,21,19,33],[7,8],13,[26,25,34,39,36,4,14,32,15,33,27,12,13,35],[]]
 ];
  for (const [variant, title, i2c, spi, serial, led, analog, digital] of variants) {
    const id = variant.toLowerCase().replaceAll('-', '_');
    const existing = title === null;
    const type = existing
      ? ({ adafruit_feather_esp32_v2: 'esp32_feather_v2' }[variant] ??
        id.replace(/^esp32([cshp])/, 'esp32_$1'))
      : id;
    const aliases = { RX: serial[0], TX: serial[1] };
    analog.forEach((pin, i) => {
      if (pin !== null) aliases['A' + i] = pin;
    });
    digital.forEach((pin, i) => {
      if (pin !== null) aliases['D' + i] = pin;
    });
    if (!existing) {
      const io = [
        ...new Set([...Object.values(aliases), ...i2c, ...spi, ...(led === null ? [] : [led])]),
      ].sort((a, b) => a - b);
      const legacy = ['doitESP32devkitV1', 'feather_esp32', 'lolin32', 'lolin32-lite'].includes(variant);
      const inputs = legacy ? io.filter((n) => n >= 34) : [];
      const analogPins = analog.filter((p) => p !== null);
      const blink = [digital[2], analog[0], 4, ...io].find(
        (n) => io.includes(n) && !inputs.includes(n) && !i2c.includes(n),
      );
      esp(type, title, io, analogPins, led, inputs, {}, blink);
    }
    const b = profiles[type];
    b.variant = variant;
    if (i2c.every((pin) => b.pins[pin])) b.i2c = i2c.map((n) => b.pins[n]);
    if (spi.every((pin) => b.pins[pin])) b.spi = spi;
    for (const [key, n] of Object.entries(aliases)) {
      if (b.pins[n] && (!key.startsWith('A') || b.adc.includes(b.pins[n]))) b.numbers[key] = n;
    }
  }
  // Regenerate from the checksum-pinned upstream archive with tools/esp32_index.py.
  // prettier-ignore
  const espIndex = [
    ["AirM2M_CORE_ESP32C3","esp32c3",["AirM2M_CORE_ESP32C3"],{"LED_BUILTIN":12,"TX":21,"RX":20,"SDA":4,"SCL":5,"SS":7,"MOSI":3,"MISO":10,"SCK":2,"A0":0,"A1":1,"A2":2,"A3":3,"A4":4,"A5":5}],
    ["Aventen_S3_Sync","esp32s3",["Aventen S3 Sync","aventen_s3_sync"],{"TX":43,"RX":44,"SDA":2,"SCL":3,"SS":10,"MOSI":11,"MISO":13,"SCK":12,"A0":1,"A1":2,"A2":3,"A3":4,"A4":5,"A5":6,"A6":7,"A7":8,"A8":9,"A9":10,"A10":11,"A11":12,"A12":13,"A13":14,"A14":15,"A15":16}],
    ["Bee_Data_Logger","esp32s3",["Bee Data Logger","Bee_Data_Logger"],{"TX":43,"RX":44,"SDA":37,"SCL":36,"SS":47,"MOSI":46,"MISO":45,"SCK":48,"A3":3,"A4":4,"A5":5,"A6":6,"A7":7,"A8":8,"A9":9,"D3":3,"D4":4,"D5":5,"D6":6,"D7":7,"D8":8,"D9":9,"D38":38,"D39":39,"D41":41,"D42":42,"D43":43,"D44":44}],
    ["Bee_Motion","esp32s2",["Bee Motion","Bee_Motion"],{"TX":43,"RX":44,"SDA":36,"SCL":37,"SS":5,"MOSI":16,"MISO":38,"SCK":15,"A0":1,"A1":2,"A2":3,"A4":5,"A5":6,"A6":7,"A7":8,"A8":9,"A9":10,"A10":11,"A11":12,"A12":13}],
    ["Bee_Motion_Mini","esp32c3",["Bee Motion Mini","Bee_Motion_Mini"],{"TX":21,"RX":20,"SDA":8,"SCL":9,"SS":7,"MOSI":6,"MISO":5,"SCK":4,"A0":0,"A1":1,"A2":2,"A3":3,"A4":4,"A5":5}],
    ["Bee_Motion_S3","esp32s3",["Bee Motion S3","Bee_Motion_S3"],{"TX":43,"RX":44,"SDA":37,"SCL":36,"SS":5,"MOSI":15,"MISO":16,"SCK":17,"A5":5,"A6":6,"A7":7,"A8":8,"A9":9,"A10":10,"A11":11,"A12":12,"A13":13,"A14":14,"A15":15,"D5":5,"D6":6,"D7":7,"D8":8,"D9":9,"D10":10,"D11":11,"D12":12,"D14":14,"D15":15,"D16":16,"D17":17,"D35":35,"D36":36,"D37":37,"D43":43,"D44":44}],
    ["Bee_S3","esp32s3",["Bee S3","Bee_S3"],{"TX":43,"RX":44,"SDA":37,"SCL":36,"SS":5,"MOSI":35,"MISO":38,"SCK":39,"A3":3,"A4":4,"A5":5,"A6":6,"A7":7,"A8":8,"A9":9,"A10":10,"D3":3,"D4":4,"D5":5,"D6":6,"D7":7,"D8":8,"D9":9,"D10":10,"D35":35,"D36":36,"D37":37,"D38":38,"D39":39,"D43":43,"D44":44}],
    ["BharatPi-A7672S-4G","esp32",["BharatPi A7672S 4G Module","BharatPi-A7672S-4G"],{"LED_BUILTIN":2,"A0":14,"A1":13,"A2":12,"A3":4,"A4":2,"A5":0,"TX":1,"RX":3,"SDA":21,"SCL":22,"SS":5,"MOSI":23,"MISO":19,"SCK":18}],
    ["BharatPi-LoRa","esp32",["BharatPi LoRa Module","BharatPi-LoRa"],{"LED_BUILTIN":2,"A0":14,"A1":13,"A2":12,"A3":4,"A4":2,"A5":0,"TX":1,"RX":3,"SDA":21,"SCL":22,"SS":5,"MOSI":23,"MISO":19,"SCK":18}],
    ["BharatPi-Node-Wifi","esp32",["BharatPi Node Wifi Module","BharatPi-Node-Wifi"],{"LED_BUILTIN":2,"A0":14,"A1":13,"A2":12,"A3":4,"A4":2,"A5":0,"TX":1,"RX":3,"SDA":21,"SCL":22,"SS":5,"MOSI":23,"MISO":19,"SCK":18}],
    ["ET-Board","esp32",["ET-Board"],{"LED_BUILTIN":5,"TX":34,"RX":35,"SDA":21,"SCL":22,"SS":29,"MOSI":37,"MISO":31,"SCK":30,"A0":36,"A1":39,"A2":32,"A3":33,"A4":34,"A5":35,"A6":25,"A7":26,"D2":27,"D3":14,"D4":12,"D5":13,"D6":15,"D7":16,"D8":17,"D9":4}],
    ["Edgebox-ESP-100","esp32s3",["Edgebox-ESP-100"],{"SDA":20,"SCL":19,"SS":10,"MOSI":12,"MISO":11,"SCK":13}],
    ["Geekble_ESP32C3","esp32c3",["Geekble Mini ESP32-C3","Geekble_ESP32C3"],{"LED_BUILTIN":10,"TX":21,"RX":20,"SDA":4,"SCL":5,"SS":7,"MOSI":6,"MISO":5,"SCK":4,"D5":5,"D6":6,"D7":7,"D8":8,"D9":9,"D10":10,"A0":0,"A1":1,"A2":2,"A3":3,"A4":4}],
    ["Geekble_Nano_ESP32S3","esp32s3",["Geekble nano ESP32-S3","Geekble_Nano_ESP32S3"],{"D0":44,"D1":43,"D2":5,"D3":6,"D4":7,"D5":8,"D6":9,"D7":10,"D8":17,"D9":18,"D10":21,"D11":38,"D12":47,"D13":48,"A0":1,"A1":2,"A2":3,"A3":4,"A4":11,"A5":12,"A6":13,"A7":14,"LED_BUILTIN":48,"TX":43,"RX":44,"SS":21,"MOSI":38,"MISO":47,"SCK":48,"SDA":11,"SCL":12}],
    ["Microduino-esp32","esp32",["Microduino-CoreESP32","CoreESP32"],{"TX":1,"RX":3,"SDA":22,"SCL":21,"SS":5,"MOSI":23,"MISO":19,"SCK":18,"A0":12,"A1":13,"A2":15,"A3":4,"A6":38,"A7":37,"A8":32,"A9":33,"A10":25,"A11":26,"A12":27,"A13":14,"D0":3,"D1":1,"D2":16,"D3":17,"D4":32,"D5":33,"D6":25,"D7":26,"D8":27,"D9":14,"D10":5,"D11":23,"D12":19,"D13":18,"D14":12,"D15":13,"D16":15,"D17":4,"D18":22,"D19":21,"D20":38,"D21":37}],
    ["Nebula_S3","esp32s3",["Nebula S3","nebulas3"],{"TX":43,"RX":44,"SDA":12,"SCL":13,"SS":41,"MOSI":40,"MISO":39,"SCK":38,"D0":1,"D1":2,"D2":44,"D3":43,"D4":42,"D5":41,"D6":40,"D7":39,"D8":38,"D9":27,"D10":45,"D11":4,"D12":5,"D13":6,"D14":7,"D15":15,"D16":16,"D17":17,"D18":18,"A0":4,"A1":5,"A2":6,"A3":7,"A4":1,"A5":2}],
    ["Pcbcupid_GLYPH_C3","esp32c3",["Pcbcupid GLYPH C3","Pcbcupid_GLYPH_C3"],{"LED_BUILTIN":1,"TX":21,"RX":20,"SDA":4,"SCL":5,"SS":3,"MOSI":6,"MISO":7,"SCK":10,"A0":0,"A1":1,"A2":2,"A3":3,"D0":0,"D1":1,"D2":2,"D3":3,"D4":4,"D5":5,"D6":6,"D7":7,"D8":8,"D9":9,"D10":10}],
    ["Pcbcupid_GLYPH_C6","esp32c6",["Pcbcupid GLYPH C6","Pcbcupid_GLYPH_C6"],{"LED_BUILTIN":14,"TX":16,"RX":17,"SDA":4,"SCL":5,"SS":20,"MOSI":22,"MISO":23,"SCK":21,"A0":0,"A1":1,"A2":2,"A3":3,"D0":0,"D1":1,"D2":2,"D3":3,"D4":4,"D5":5,"D6":6,"D7":7,"D8":8,"D9":9,"D14":14,"D15":15,"D16":16,"D17":17,"D18":18,"D19":19,"D20":20,"D21":21,"D22":22,"D23":23}],
    ["Pcbcupid_GLYPH_H2","esp32h2",["Pcbcupid GLYPH H2","Pcbcupid_GLYPH_H2"],{"LED_BUILTIN":0,"TX":24,"RX":23,"SDA":4,"SCL":5,"SS":3,"MOSI":22,"MISO":25,"SCK":11,"A1":1,"A2":2,"A3":3,"D0":0,"D1":1,"D2":2,"D3":3,"D4":4,"D5":5,"D8":8,"D9":9,"D10":10,"D11":11,"D12":12,"D13":13,"D14":14}],
    ["S_ODI_Ultra_v1","esp32",["S.ODI Ultra v1","S_ODI_Ultra"],{"LED_BUILTIN":2,"TX":1,"RX":3,"SDA":21,"SCL":22,"SS":5,"MOSI":23,"MISO":19,"SCK":18,"A0":36,"A3":39,"A4":32,"A5":33,"A6":34,"A7":35,"A10":4,"A11":0,"A12":2,"A13":15,"A14":13,"A15":12,"A16":14,"A17":27,"A18":25,"A19":26}],
    ["VALTRACK_V4_MFW_ESP32_C3","esp32c3",["VALTRACK_V4_MFW_ESP32_C3"],{"TX":21,"RX":20,"SDA":5,"SCL":6,"SS":20,"MOSI":10,"MISO":9,"SCK":8,"A0":2,"A1":3,"A2":4,"A3":5,"D0":2,"D1":3,"D2":4,"D3":5,"D4":6,"D5":7,"D6":21,"D7":20,"D8":8,"D9":9,"D10":10}],
    ["VALTRACK_V4_VTS_ESP32_C3","esp32c3",["VALTRACK_V4_VTS_ESP32_C3"],{"TX":21,"RX":20,"SDA":5,"SCL":6,"SS":20,"MOSI":10,"MISO":9,"SCK":8,"A0":2,"A1":3,"A2":4,"A3":5,"D0":2,"D1":3,"D2":4,"D3":5,"D4":6,"D5":7,"D6":21,"D7":20,"D8":8,"D9":9,"D10":10}],
    ["ViraLink-G0.1","esp32",["ViraLink Gate32-0.1","viralink32g01"],{"LED_BUILTIN":5,"SDA":4,"SCL":16}],
    ["ViraLink-G1.1","esp32",["ViraLink Gate32-1.1","viralink32g11"],{"SDA":4,"SCL":16}],
    ["XIAO_ESP32C3","esp32c3",["XIAO_ESP32C3"],{"TX":21,"RX":20,"SDA":6,"SCL":7,"SS":20,"MOSI":10,"MISO":9,"SCK":8,"A0":2,"A1":3,"A2":4,"D0":2,"D1":3,"D2":4,"D3":5,"D4":6,"D5":7,"D6":21,"D7":20,"D8":8,"D9":9,"D10":10}],
    ["XIAO_ESP32C5","esp32c5",["XIAO_ESP32C5"],{"LED_BUILTIN":27,"TX":11,"RX":12,"SDA":23,"SCL":24,"SS":7,"MOSI":10,"MISO":9,"SCK":8,"A0":1,"A1":2,"A2":3,"A3":4,"A4":5,"D0":1,"D1":0,"D2":25,"D3":7,"D4":23,"D5":24,"D6":11,"D7":12,"D8":8,"D9":9,"D10":10}],
    ["XIAO_ESP32C6","esp32c6",["XIAO_ESP32C6"],{"LED_BUILTIN":15,"TX":16,"RX":17,"SDA":22,"SCL":23,"SS":21,"MOSI":18,"MISO":20,"SCK":19,"A0":0,"A1":1,"A2":2,"D0":0,"D1":1,"D2":2,"D3":21,"D4":22,"D5":23,"D6":16,"D7":17,"D8":19,"D9":20,"D10":18}],
    ["XIAO_ESP32S3","esp32s3",["XIAO_ESP32S3"],{"LED_BUILTIN":21,"TX":43,"RX":44,"SDA":5,"SCL":6,"SS":44,"MOSI":9,"MISO":8,"SCK":7,"A0":1,"A1":2,"A2":3,"A3":4,"A4":5,"A5":6,"A8":7,"A9":8,"A10":9,"D0":1,"D1":2,"D2":3,"D3":4,"D4":5,"D5":6,"D6":43,"D7":44,"D8":7,"D9":8,"D10":9}],
    ["XIAO_ESP32S3_Plus","esp32s3",["XIAO_ESP32S3_PLUS","XIAO_ESP32S3_Plus"],{"LED_BUILTIN":21,"TX":43,"RX":44,"SDA":5,"SCL":6,"SS":44,"MOSI":9,"MISO":8,"SCK":7,"A0":1,"A1":2,"A2":3,"A3":4,"A4":5,"A5":6,"A8":7,"A9":8,"A10":9,"D0":1,"D1":2,"D2":3,"D3":4,"D4":5,"D5":6,"D6":43,"D7":44,"D8":7,"D9":8,"D10":9,"D11":38,"D12":39,"D13":40,"D14":41,"D15":42,"D16":10,"D17":13,"D18":12,"D19":11}],
    ["adafruit_camera_esp32s3","esp32s3",["Adafruit pyCamera S3","adafruit_camera_esp32s3"],{"SCL":33,"SDA":34,"SS":48,"MOSI":35,"SCK":36,"MISO":37,"A0":17,"A1":18,"TX":43,"RX":44}],
    ["adafruit_feather_esp32_v2","esp32",["Adafruit Feather ESP32 V2","adafruit_feather_esp32_v2"],{"TX":8,"RX":7,"SDA":22,"SCL":20,"SS":33,"MOSI":19,"MISO":21,"SCK":5,"A0":26,"A1":25,"A2":34,"A3":39,"A4":36,"A5":4,"A6":14,"A7":32,"A8":15,"A9":33,"A10":27,"A11":12,"A12":13,"A13":35,"LED_BUILTIN":13}],
    ["adafruit_feather_esp32c6","esp32c6",["Adafruit Feather ESP32-C6","adafruit_feather_esp32c6"],{"LED_BUILTIN":15,"TX":16,"RX":17,"SDA":19,"SCL":18,"SS":0,"MOSI":22,"MISO":23,"SCK":21,"A0":1,"A1":4,"A2":6,"A3":5,"A4":3,"A5":2,"A6":0}],
    ["adafruit_feather_esp32s2","esp32s2",["Adafruit Feather ESP32-S2","adafruit_feather_esp32s2"],{"LED_BUILTIN":13,"SDA":3,"SCL":4,"SS":42,"MOSI":35,"SCK":36,"MISO":37,"A0":18,"A1":17,"A2":16,"A3":15,"A4":14,"A5":8,"TX":39,"RX":38}],
    ["adafruit_feather_esp32s2_reversetft","esp32s2",["Adafruit Feather ESP32-S2 Reverse TFT","adafruit_feather_esp32s2_reversetft"],{"LED_BUILTIN":13,"SDA":3,"SCL":4,"SS":42,"MOSI":35,"SCK":36,"MISO":37,"A0":18,"A1":17,"A2":16,"A3":15,"A4":14,"A5":8,"TX":39,"RX":38}],
    ["adafruit_feather_esp32s2_tft","esp32s2",["Adafruit Feather ESP32-S2 TFT","adafruit_feather_esp32s2_tft"],{"LED_BUILTIN":13,"SDA":42,"SCL":41,"SS":7,"MOSI":35,"SCK":36,"MISO":37,"A0":18,"A1":17,"A2":16,"A3":15,"A4":14,"A5":8,"TX":1,"RX":2}],
    ["adafruit_feather_esp32s3","esp32s3",["Adafruit Feather ESP32-S3 2MB PSRAM","adafruit_feather_esp32s3"],{"LED_BUILTIN":13,"TX":39,"RX":38,"SDA":3,"SCL":4,"SS":42,"MOSI":35,"SCK":36,"MISO":37,"A0":18,"A1":17,"A2":16,"A3":15,"A4":14,"A5":8,"A6":3,"A7":4,"A8":5,"A9":6,"A10":9,"A11":10,"A12":11,"A13":12,"A14":13}],
    ["adafruit_feather_esp32s3_nopsram","esp32s3",["Adafruit Feather ESP32-S3 No PSRAM","adafruit_feather_esp32s3_nopsram"],{"LED_BUILTIN":13,"TX":39,"RX":38,"SDA":3,"SCL":4,"SS":42,"MOSI":35,"SCK":36,"MISO":37,"A0":18,"A1":17,"A2":16,"A3":15,"A4":14,"A5":8,"A6":3,"A7":4,"A8":5,"A9":6,"A10":9,"A11":10,"A12":11,"A13":12,"A14":13}],
    ["adafruit_feather_esp32s3_reversetft","esp32s3",["Adafruit Feather ESP32-S3 Reverse TFT","adafruit_feather_esp32s3_reversetft"],{"LED_BUILTIN":13,"SDA":3,"SCL":4,"SS":42,"MOSI":35,"SCK":36,"MISO":37,"A0":18,"A1":17,"A2":16,"A3":15,"A4":14,"A5":8,"TX":39,"RX":38}],
    ["adafruit_feather_esp32s3_tft","esp32s3",["Adafruit Feather ESP32-S3 TFT","adafruit_feather_esp32s3_tft"],{"LED_BUILTIN":13,"SDA":42,"SCL":41,"SS":7,"MOSI":35,"SCK":36,"MISO":37,"A0":18,"A1":17,"A2":16,"A3":15,"A4":14,"A5":8,"TX":1,"RX":2}],
    ["adafruit_funhouse_esp32s2","esp32s2",["Adafruit FunHouse","adafruit_funhouse_esp32s2"],{"LED_BUILTIN":37,"SDA":34,"SCL":33,"SS":40,"MOSI":35,"SCK":36,"MISO":37,"A0":17,"A1":2,"A2":1,"A3":18,"TX":43,"RX":44}],
    ["adafruit_itsybitsy_esp32","esp32",["Adafruit ItsyBitsy ESP32","adafruit_itsybitsy_esp32"],{"LED_BUILTIN":13,"TX":20,"RX":8,"SDA":15,"SCL":27,"SS":32,"MOSI":21,"MISO":22,"SCK":19,"A0":25,"A1":26,"A2":4,"A3":38,"A4":37,"A5":36}],
    ["adafruit_magtag29_esp32s2","esp32s2",["Adafruit MagTag 2.9\"","adafruit_magtag29_esp32s2"],{"LED_BUILTIN":13,"SDA":33,"SCL":34,"SS":8,"MOSI":35,"SCK":36,"MISO":37,"TX":43,"RX":44,"A0":17,"A1":18,"A2":1,"A3":2,"A4":3,"A5":4,"A6":5,"A7":6,"A8":7,"A9":8,"A10":9,"A11":10,"A12":11,"A13":12,"A14":13,"A15":14,"A16":15,"A17":16,"A18":19,"A19":20}],
    ["adafruit_matrixportal_esp32s3","esp32s3",["Adafruit MatrixPortal ESP32-S3","adafruit_matrixportal_esp32s3"],{"LED_BUILTIN":13,"TX":18,"RX":8,"SDA":16,"SCL":17,"A0":12,"A1":3,"A2":9,"A3":10,"A4":11,"A5":5}],
    ["adafruit_metro_esp32p4","esp32p4",["Adafruit Metro ESP32-P4","adafruit_metro_esp32p4"],{"LED_BUILTIN":13,"TX":1,"RX":0,"SDA":33,"SCL":32,"SS":10,"MOSI":16,"MISO":17,"SCK":15,"A0":49,"A1":50,"A2":51,"A3":52,"A4":53,"A5":54}],
    ["adafruit_metro_esp32s2","esp32s2",["Adafruit Metro ESP32-S2","adafruit_metro_esp32s2"],{"LED_BUILTIN":42,"TX":5,"RX":6,"SDA":33,"SCL":34,"SS":42,"MOSI":35,"SCK":36,"MISO":37,"A0":17,"A1":18,"A2":1,"A3":2,"A4":3,"A5":4,"A6":5,"A7":6,"A8":7,"A9":8,"A10":9,"A11":10,"A12":11,"A13":12,"A14":13,"A15":14,"A16":15,"A17":16,"A18":19,"A19":20}],
    ["adafruit_metro_esp32s3","esp32s3",["Adafruit Metro ESP32-S3","adafruit_metro_esp32s3"],{"LED_BUILTIN":13,"TX":40,"RX":41,"SDA":47,"SCL":48,"SS":45,"MOSI":42,"SCK":39,"MISO":21,"A0":14,"A1":15,"A2":16,"A3":17,"A4":18,"A5":1,"A6":40,"A7":41,"A8":2,"A9":3,"A10":4,"A11":5,"A12":6,"A13":7,"A14":8,"A15":9,"A16":10,"A17":11,"A18":12,"A19":13}],
    ["adafruit_qtpy_esp32","esp32",["Adafruit QT Py ESP32","adafruit_qtpy_esp32_pico"],{"TX":32,"RX":7,"SDA":4,"SCL":33,"SS":27,"MOSI":13,"MISO":12,"SCK":14,"A0":26,"A1":25,"A2":27,"A3":15,"A4":4,"A5":33,"A6":32,"A7":7,"A8":14,"A9":12,"A10":13}],
    ["adafruit_qtpy_esp32c3","esp32c3",["Adafruit QT Py ESP32-C3","adafruit_qtpy_esp32c3"],{"TX":21,"RX":20,"SDA":5,"SCL":6,"SS":6,"MOSI":7,"MISO":8,"SCK":10,"A0":4,"A1":3,"A2":1,"A3":0,"A4":5}],
    ["adafruit_qtpy_esp32s2","esp32s2",["Adafruit QT Py ESP32-S2","adafruit_qtpy_esp32s2"],{"SDA":7,"SCL":6,"SS":42,"MOSI":35,"SCK":36,"MISO":37,"A0":18,"A1":17,"A2":9,"A3":8,"A4":7,"A5":6,"A6":5,"A7":16,"TX":5,"RX":16}],
    ["adafruit_qtpy_esp32s3_n4r2","esp32s3",["Adafruit QT Py ESP32-S3 (4M Flash 2M PSRAM)","adafruit_qtpy_esp32s3_n4r2"],{"TX":5,"RX":16,"SDA":7,"SCL":6,"SS":42,"MOSI":35,"SCK":36,"MISO":37,"A0":18,"A1":17,"A2":9,"A3":8,"A4":7,"A5":6,"A6":5,"A7":16}],
    ["adafruit_qtpy_esp32s3_nopsram","esp32s3",["Adafruit QT Py ESP32-S3 No PSRAM","adafruit_qtpy_esp32s3_nopsram"],{"TX":5,"RX":16,"SDA":7,"SCL":6,"SS":42,"MOSI":35,"SCK":36,"MISO":37,"A0":18,"A1":17,"A2":9,"A3":8,"A4":7,"A5":6,"A6":5,"A7":16}],
    ["adafruit_qualia_s3_rgb666","esp32s3",["Adafruit Qualia ESP32-S3 RGB666","adafruit_qualia_s3_rgb666"],{"TX":16,"RX":17,"SDA":8,"SCL":18,"SS":15,"MOSI":7,"MISO":6,"SCK":5,"A0":17,"A1":16}],
    ["adafruit_sparklemotion_esp32","esp32",["Adafruit Sparkle Motion (ESP32)","sparklemotion"],{"LED_BUILTIN":4,"TX":9,"RX":10,"SDA":14,"SCL":13,"SS":23,"MOSI":9,"MISO":10,"SCK":18,"A0":27}],
    ["adafruit_sparklemotionmini_esp32","esp32",["Adafruit Sparkle Motion Mini (ESP32)","sparklemotionmini"],{"LED_BUILTIN":12,"TX":25,"RX":26,"SDA":19,"SCL":22,"SS":14,"MOSI":25,"MISO":26,"SCK":27,"A0":13}],
    ["adafruit_sparklemotionstick_esp32","esp32",["Adafruit Sparkle Motion Stick (ESP32)","sparklemotionstick"],{"LED_BUILTIN":4,"TX":25,"RX":26,"SDA":13,"SCL":15,"SS":19,"MOSI":21,"SCK":22,"MISO":23,"A0":2}],
    ["alfredo-nou3","esp32s3",["Alfredo NoU3","alfredo-nou3"],{"LED_BUILTIN":45}],
    ["alksesp32","esp32",["ALKS ESP32","alksesp32"],{"LED_BUILTIN":23,"TX":1,"RX":3,"D2":15,"D3":2,"D4":0,"D5":4,"D6":16,"D7":17,"D8":5,"D9":18,"D10":19,"D11":21,"D12":22,"D13":23,"A0":32,"A1":33,"A2":25,"A3":26,"A4":27,"A5":14,"A6":12,"A7":15,"SDA":27,"SCL":14,"SS":19,"MOSI":21,"MISO":22,"SCK":23}],
    ["amyboard","esp32s3",["AMYboard","amyboard"],{"TX":43,"RX":44,"SDA":17,"SCL":18,"SS":10,"MOSI":11,"MISO":13,"SCK":12}],
    ["arduino_nano_nora","esp32s3",["Arduino Nano ESP32","nano_nora"],{}],
    ["arduino_nesso_n1","esp32c6",["Arduino Nesso N1","arduino_nesso_n1"],{"SDA":10,"SCL":8,"MOSI":21,"MISO":22,"SCK":20,"SS":23,"D1":7,"D2":2,"D3":6}],
    ["aslcanx2","esp32s3",["AutosportLabs ESP-CAN-X2","aslcanx2"],{"LED_BUILTIN":2,"MOSI":11,"MISO":13,"SCK":12,"TX":43,"RX":44,"SDA":8,"SCL":9,"A0":1,"A1":2,"A2":3,"A3":4,"A4":5,"A5":6,"A6":7,"A7":8,"A8":9,"A9":10,"A10":11,"A11":12,"A12":13,"A13":14,"A14":15,"A15":16,"A16":17,"A17":18,"A18":19,"A19":20}],
    ["atd147_s3","esp32s3",["ATD1.47-S3","atd147_s3"],{"TX":43,"RX":44,"SDA":8,"SCL":9,"SS":10,"MOSI":11,"MISO":13,"SCK":12,"A0":1,"A1":2,"A2":3,"A3":4,"A4":5,"A5":6,"A6":7,"A7":8,"A8":9,"A9":10,"A10":11,"A11":12,"A12":13,"A13":14,"A14":15,"A15":16,"A16":17,"A17":18,"A18":19,"A19":20}],
    ["atd35s3","esp32s3",["ATD3.5-S3","atd35s3"],{"TX":43,"RX":44,"SDA":8,"SCL":9,"SS":10,"MOSI":11,"MISO":13,"SCK":12,"LED_BUILTIN":5,"A0":1,"A1":2,"A2":3,"A3":4,"A4":5,"A5":6,"A6":7,"A7":8,"A8":9,"A9":10,"A10":11,"A11":12,"A12":13,"A13":14,"A14":15,"A15":16,"A16":17,"A17":18,"A18":19,"A19":20}],
    ["atmegazero_esp32s2","esp32s2",["ATMegaZero ESP32-S2","atmegazero_esp32s2"],{"TX":43,"RX":44,"SDA":8,"SCL":9,"SS":38,"MOSI":35,"MISO":37,"SCK":36,"A0":17,"A1":18,"A2":13,"A3":12,"A4":6,"A5":3}],
    ["axiometa_genesis_mini","esp32s3",["Axiometa Genesis Mini","axiometa_genesis_mini"],{"SDA":10,"SCL":11,"MOSI":12,"MISO":13,"SCK":14,"A0":1,"A1":2,"A2":3,"A3":4,"A4":5,"A5":6,"A6":7,"A7":8,"A8":9,"A9":10,"A10":11,"A11":12,"A12":13,"A13":14,"A14":15,"A15":16,"A16":17,"A17":18}],
    ["axiometa_genesis_one","esp32s3",["Axiometa Genesis One","axiometa_genesis_one"],{"TX":43,"RX":44,"SDA":47,"SCL":48,"SS":1,"MOSI":11,"MISO":12,"SCK":13,"A0":1,"A1":2,"A2":3,"A3":4,"A4":5,"A5":6,"A6":7,"A7":8,"A8":9,"A9":10,"A10":11,"A11":12,"A12":13,"A13":14,"A14":15,"A15":16,"A16":17,"A17":18,"A18":19,"A19":20}],
    ["axiometa_pixie_m1","esp32s3",["Axiometa PIXIE M1","axiometa_pixie_m1"],{"LED_BUILTIN":11,"TX":43,"RX":44,"SDA":10,"SCL":11,"SS":1,"MOSI":12,"MISO":13,"SCK":14,"A0":1,"A1":2,"A2":3,"A3":4,"A4":5,"A5":6,"A6":7,"A7":8,"A8":9,"A9":10,"A10":11,"A11":12,"A12":13,"A13":14,"A14":15,"A15":16,"A16":17,"A17":18,"A18":19,"A19":20}],
    ["bpi-bit","esp32",["BPI-BIT","bpi-bit"],{"TX":1,"RX":3,"SDA":21,"SCL":22,"SS":5,"MOSI":23,"MISO":19,"SCK":18}],
    ["bpi_leaf_s3","esp32s3",["BPI-Leaf-S3","bpi_leaf_s3"],{"TX":43,"RX":44,"SDA":15,"SCL":16,"SS":10,"MOSI":11,"MISO":13,"SCK":12,"A0":1,"A1":2,"A2":3,"A3":4,"A4":5,"A5":6,"A6":7,"A7":8,"A8":9,"A9":10,"A10":11,"A11":12,"A12":13,"A13":14,"A14":15,"A15":16,"A16":17,"A17":18,"A18":19,"A19":20}],
    ["canipulator_v1","esp32c6",["CANipulator V1 (ESP32-C6)","canipulator_v1"],{"TX":20,"RX":21,"SDA":23,"SCL":22,"SS":15,"MOSI":4,"MISO":5,"SCK":10,"A0":4,"A1":5,"A2":6}],
    ["canipulator_v2","esp32c5",["CANipulator V2 (ESP32-C5)","canipulator_v2"],{"TX":12,"RX":11,"SDA":0,"SCL":1,"SS":27,"MOSI":23,"MISO":25,"SCK":24,"A0":3}],
    ["cezerio_dev_esp32c6","esp32c6",["cezerio dev ESP32C6","cezerio_dev_esp32c6"],{"TX":16,"RX":17,"SDA":8,"SCL":7,"SS":14,"MOSI":22,"MISO":23,"SCK":21,"A0":0,"A1":1,"A2":2,"A3":3,"A4":4,"A5":5,"A6":6}],
    ["cezerio_mini_dev_esp32c6","esp32c6",["cezerio mini dev ESP32C6","cezerio_mini_dev_esp32c6"],{"TX":7,"RX":14,"SDA":23,"SCL":22,"MOSI":19,"MISO":21,"SCK":18,"SS":17,"A0":0,"A1":1,"A2":2,"A3":3,"A6":6}],
    ["ch_denky","esp32",["Denky","ch_denky"],{"TX":1,"RX":3,"SDA":21,"SCL":22,"SS":5,"MOSI":23,"MISO":19,"SCK":18,"A0":36,"A3":39,"A4":32,"A5":33,"A6":34,"A7":35,"A10":4,"A11":0,"A12":2,"A13":15,"A14":13,"A15":12,"A16":14,"A17":27,"A18":25,"A19":26}],
    ["circuitart_zero_s3","esp32s3",["CircuitART Zero S3","circuitart_zero_s3"],{"LED_BUILTIN":46,"TX":43,"RX":44,"SDA":33,"SCL":34,"SS":39,"MOSI":35,"SCK":36,"MISO":37,"A0":1,"A1":2,"A2":3,"A3":4,"A4":5,"A5":6,"A6":7,"A7":8,"A8":9,"A9":10,"A10":11,"A11":12,"A12":13,"A13":14,"A14":15,"A15":16,"A16":17,"A17":18,"D0":0,"D1":1,"D2":2,"D3":3,"D4":4,"D5":5,"D6":6,"D7":7,"D8":8,"D9":9,"D10":10,"D11":11,"D12":12,"D13":13,"D14":14,"D15":15,"D16":16,"D17":17,"D18":18,"D33":33,"D34":34,"D35":35,"D36":36,"D37":37,"D38":38,"D39":39,"D40":40,"D41":41}],
    ["cnrs_aw2eth","esp32",["CNRS AW2ETH","aw2eth"],{"TX":1,"RX":3,"SDA":9,"SCL":10,"SS":5,"MOSI":14,"MISO":13,"SCK":4,"A0":36,"A3":39,"A4":32,"A5":33,"A6":34,"A7":35,"A10":4,"A11":0,"A12":2,"A13":15,"A14":13,"A15":12,"A16":14,"A17":27,"A18":25,"A19":26}],
    ["codecell","esp32c3",["CodeCell C3","codecell"],{"TX":21,"RX":20,"SDA":8,"SCL":9,"SS":7,"MOSI":6,"MISO":5,"SCK":4,"A0":0,"A1":1,"A2":2,"A3":3,"A4":4,"A5":5}],
    ["connaxio_espoir","esp32",["Connaxio's Espoir","connaxio_espoir"],{"TX":1,"RX":3,"SDA":23,"SCL":18,"SS":15,"MOSI":13,"MISO":12,"SCK":14,"A0":36,"A1":37,"A2":38,"A3":39,"A6":34,"A10":4,"A12":2,"A13":15,"A14":13,"A15":12,"A16":14}],
    ["crabik_slot_esp32_s3","esp32s3",["Crabik Slot ESP32-S3","crabik_slot_esp32_s3"],{"LED_BUILTIN":21,"TX":8,"RX":7,"SDA":13,"SCL":14,"MOSI":35,"MISO":37,"SCK":36,"SS":17}],
    ["cyobot_v2_esp32s3","esp32s3",["CYOBOT V2 ESP32S3","cyobot_v2_esp32s3"],{"SDA":17,"SCL":18,"SS":5,"MOSI":2,"MISO":42,"SCK":41}],
    ["cytron_maker_esp32","esp32",["Cytron Maker ESP32","cytron_maker_esp32"],{"LED_BUILTIN":2,"TX":1,"RX":3,"SDA":21,"SCL":22,"SS":5,"MOSI":23,"MISO":19,"SCK":18,"A0":36,"A3":39,"A4":32,"A5":33,"A6":34,"A7":35,"A10":4,"A11":0,"A12":2,"A13":15,"A14":13,"A15":12,"A16":14,"A17":27,"A18":25,"A19":26}],
    ["cytron_maker_feather_aiot_s3","esp32s3",["Cytron Maker Feather AIoT S3","cytron_maker_feather_aiot_s3"],{"LED_BUILTIN":2,"TX":15,"RX":16,"SDA":42,"SCL":41,"SS":7,"MOSI":8,"SCK":17,"MISO":18,"A0":10,"A1":9,"A2":6,"A3":5,"A4":4,"A5":7,"A6":17,"A7":8,"A8":18,"A9":16,"A10":15,"A11":14,"A12":13}],
    ["d-duino-32","esp32",["D-duino-32","d-duino-32"],{"TX":1,"RX":3,"SDA":5,"SCL":4,"SS":15,"MOSI":13,"MISO":12,"SCK":14,"A0":36,"A3":39,"A10":4,"A11":0,"A12":2,"A13":15,"A14":13,"A15":12,"A16":14,"A18":25,"A19":26,"D1":5,"D2":4,"D3":0,"D4":2,"D5":14,"D6":12,"D7":13,"D8":15,"D9":3,"D10":1}],
    ["d1_mini32","esp32",["WEMOS D1 MINI ESP32","d1_mini32"],{"LED_BUILTIN":2,"D0":26,"D1":22,"D2":21,"D3":17,"D4":16,"D5":18,"D6":19,"D7":23,"D8":5,"TX":1,"RX":3,"SDA":21,"SCL":22,"SS":5,"MOSI":23,"MISO":19,"SCK":18,"A0":36,"A3":39,"A4":32,"A5":33,"A6":34,"A7":35,"A10":4,"A11":0,"A12":2,"A13":15,"A14":13,"A15":12,"A16":14,"A17":27,"A18":25,"A19":26}],
    ["d1_uno32","esp32",["WEMOS D1 R32","d1_uno32"],{"TX":1,"RX":3,"SDA":21,"SCL":22,"SS":5,"MOSI":23,"MISO":19,"SCK":18,"A0":2,"A1":4,"A2":35,"A3":34,"A4":36,"A5":39,"LED_BUILTIN":2,"D0":3,"D1":1,"D2":26,"D3":25,"D4":17,"D5":16,"D6":27,"D7":14,"D8":12,"D9":13,"D10":5,"D11":23,"D12":19,"D13":18}],
    ["d32","esp32",["LOLIN D32","d32"],{"LED_BUILTIN":5,"TX":1,"RX":3,"SDA":21,"SCL":22,"SS":5,"MOSI":23,"MISO":19,"SCK":18,"A0":36,"A3":39,"A4":32,"A5":33,"A6":34,"A7":35,"A10":4,"A11":0,"A12":2,"A13":15,"A14":13,"A15":12,"A16":14,"A17":27,"A18":25,"A19":26}],
    ["d32_pro","esp32",["LOLIN D32 PRO","d32_pro"],{"LED_BUILTIN":5,"TX":1,"RX":3,"SDA":21,"SCL":22,"MOSI":23,"MISO":19,"SCK":18,"A0":36,"A3":39,"A4":32,"A5":33,"A6":34,"A7":35,"A10":4,"A11":0,"A12":2,"A13":15,"A14":13,"A15":12,"A16":14,"A17":27,"A18":25,"A19":26}],
    ["deneyapkart","esp32",["Deneyap Kart","deneyapkart"],{"LED_BUILTIN":4,"TX":1,"RX":3,"SDA":4,"SCL":15,"SS":21,"MOSI":5,"MISO":18,"SCK":19,"A0":36,"A1":39,"A2":34,"A3":35,"A4":32,"A5":33,"D0":23,"D1":22,"D2":1,"D3":3,"D4":21,"D5":19,"D6":18,"D7":5,"D8":0,"D9":2,"D10":4,"D11":15,"D12":13,"D13":12,"D14":14,"D15":27}],
    ["deneyapkart1A","esp32",["Deneyap Kart 1A","deneyapkart1A"],{"TX":1,"RX":3,"SDA":4,"SCL":15,"SS":21,"MOSI":5,"MISO":18,"SCK":19,"A0":36,"A1":39,"A2":34,"A3":35,"A4":32,"A5":33,"D0":23,"D1":22,"D2":1,"D3":3,"D4":21,"D5":19,"D6":18,"D7":5,"D8":0,"D9":2,"D10":4,"D11":15,"D12":13,"D13":12,"D14":14,"D15":27}],
    ["deneyapkart1Av2","esp32s3",["Deneyap Kart 1A v2","deneyapkart1Av2"],{"TX":43,"RX":44,"SDA":47,"SCL":21,"SS":42,"MOSI":39,"MISO":40,"SCK":41,"A0":4,"A1":5,"A2":6,"A3":7,"A4":15,"A5":16,"A6":17,"A7":18,"A8":9,"D0":1,"D1":2,"D2":43,"D3":44,"D4":42,"D5":41,"D6":40,"D7":39,"D8":38,"D9":48,"D10":47,"D11":21,"D12":10,"D13":3,"D14":8,"D15":0,"D16":13,"D17":12,"D18":11,"D19":14}],
    ["deneyapkartg","esp32c3",["Deneyap Kart G","deneyapkartg"],{"TX":21,"RX":20,"SDA":8,"SCL":2,"SS":7,"MOSI":6,"MISO":5,"SCK":4,"A0":0,"A1":1,"A2":3,"A3":4,"A4":5,"A5":6,"D0":20,"D1":21,"D2":9,"D3":10,"D4":8,"D5":7,"D6":2}],
    ["deneyapkartv2","esp32s3",["Deneyap Kart v2","deneyapkartv2"],{"TX":43,"RX":44,"SDA":47,"SCL":21,"SS":42,"MOSI":39,"MISO":40,"SCK":41,"A0":4,"A1":5,"A2":6,"A3":7,"A4":15,"A5":16,"A6":17,"A7":18,"A8":8,"A9":9,"A10":10,"A11":11,"A12":2,"A13":1,"A14":3,"A15":12,"A16":13,"A17":14,"D0":1,"D1":2,"D2":43,"D3":44,"D4":42,"D5":41,"D6":40,"D7":39,"D8":38,"D9":48,"D10":47,"D11":21,"D12":11,"D13":10,"D14":9,"D15":8,"D16":18,"D17":17,"D18":16,"D19":15,"D20":7,"D21":6,"D22":5,"D23":4,"D24":46,"D25":0,"D26":3,"D27":12,"D28":13,"D29":14}],
    ["deneyapmini","esp32s2",["Deneyap Mini","deneyapmini"],{"LED_BUILTIN":35,"TX":43,"RX":44,"SDA":36,"SCL":37,"SS":21,"MOSI":40,"MISO":39,"SCK":38,"A0":8,"A1":9,"A2":10,"A3":11,"A4":12,"A5":13,"A6":16,"D0":44,"D1":43,"D2":42,"D3":41,"D4":40,"D5":39,"D6":38,"D7":37,"D8":36,"D9":26,"D10":21,"D11":18,"D12":17,"D13":0,"D14":35,"D15":33,"D16":34}],
    ["deneyapminiv2","esp32s2",["Deneyap Mini v2","deneyapminiv2"],{"TX":43,"RX":44,"SDA":36,"SCL":37,"SS":21,"MOSI":40,"MISO":39,"SCK":38,"A0":7,"A1":8,"A2":9,"A3":10,"A4":11,"A5":12,"A6":13,"A7":16,"D0":44,"D1":43,"D2":42,"D3":41,"D4":40,"D5":39,"D6":38,"D7":37,"D8":36,"D9":26,"D10":21,"D11":18,"D12":17,"D13":0,"D14":33}],
    ["department_of_alchemy_minimain_esp32s2","esp32s2",["Department of Alchemy MiniMain ESP32-S2","department_of_alchemy_minimain_esp32s2"],{"LED_BUILTIN":13,"SDA":3,"SCL":4,"SS":42,"MOSI":35,"SCK":36,"MISO":37,"A0":18,"A1":17,"A2":16,"A3":15,"A4":14,"A5":8,"TX":39,"RX":38}],
    ["dfrobot_beetle_esp32c3","esp32c3",["DFRobot Beetle ESP32-C3","dfrobot_beetle_esp32c3"],{"LED_BUILTIN":10,"TX":21,"RX":20,"SDA":8,"SCL":9,"SS":7,"MOSI":6,"MISO":5,"SCK":4,"A0":0,"A1":1,"A2":2,"A3":3,"A4":4,"A5":5}],
    ["dfrobot_beetle_esp32c6","esp32c6",["DFRobot Beetle ESP32-C6","dfrobot_beetle_esp32c6"],{"LED_BUILTIN":15,"TX":16,"RX":17,"SDA":19,"SCL":20,"SS":4,"MOSI":22,"MISO":21,"SCK":23}],
    ["dfrobot_edge101","esp32",["DFRobot Edge101 IOT Controller","dfrobot_edge101"],{"LED_BUILTIN":15,"TX":1,"RX":3,"SDA":18,"SCL":23,"SS":5,"MOSI":12,"MISO":39,"SCK":14}],
    ["dfrobot_firebeetle2_esp32c5","esp32c5",["DFRobot Firebeetle 2 ESP32-C5","dfrobot_firebeetle2_esp32c5"],{"LED_BUILTIN":15,"TX":11,"RX":12,"SDA":9,"SCL":10,"SS":27,"MOSI":24,"MISO":25,"SCK":23,"A1":2,"A2":3,"A3":4,"A4":5,"D2":8,"D3":26,"D6":27,"D9":28,"D11":7,"D12":6,"D13":15}],
    ["dfrobot_firebeetle2_esp32c6","esp32c6",["DFRobot FireBeetle 2 ESP32-C6","dfrobot_firebeetle2_esp32c6"],{"LED_BUILTIN":15,"TX":16,"RX":17,"SDA":19,"SCL":20,"SS":5,"MOSI":22,"MISO":21,"SCK":23,"A1":2,"A2":3,"A3":4,"A4":5,"D2":8,"D3":14,"D6":1,"D7":18,"D9":9,"D11":7,"D12":6,"D13":15}],
    ["dfrobot_firebeetle2_esp32e","esp32",["FireBeetle 2 ESP32-E","dfrobot_firebeetle2_esp32e"],{"LED_BUILTIN":2,"TX":1,"RX":3,"SDA":21,"SCL":22,"SS":5,"MOSI":23,"MISO":19,"SCK":18,"D0":3,"D1":1,"D2":25,"D3":26,"D4":27,"D5":0,"D6":14,"D7":13,"D8":5,"D9":2,"D10":17,"D11":16,"D12":4,"D13":12,"A0":36,"A1":39,"A2":34,"A3":35,"A4":15,"A5":35,"A6":4,"A7":0,"A8":2,"A9":13,"A10":12,"A11":14,"A12":27,"A13":25,"A14":26}],
    ["dfrobot_firebeetle2_esp32p4","esp32p4",["DFRobot FireBeetle 2 ESP32-P4","dfrobot_firebeetle2_esp32p4"],{"LED_BUILTIN":3,"TX":37,"RX":38,"SDA":7,"SCL":8,"SS":31,"MOSI":29,"MISO":30,"SCK":28,"A0":20,"A1":21,"A2":22,"A3":23,"A4":51,"A5":49,"A6":50,"A7":52}],
    ["dfrobot_firebeetle2_esp32s3","esp32s3",["DFRobot Firebeetle 2 ESP32-S3","dfrobot_firebeetle2_esp32s3"],{"TX":43,"RX":44,"SDA":1,"SCL":2,"SS":10,"MOSI":15,"MISO":16,"SCK":17,"A0":4,"A1":5,"A2":6,"A3":8,"A4":10,"A5":11,"D2":3,"D3":38,"D5":7,"D6":18,"D7":9,"D9":0,"D10":14,"D11":13,"D12":12,"D13":21,"D14":47,"LED_BUILTIN":21}],
    ["dfrobot_lorawan_esp32s3","esp32s3",["DFRobot LoRaWAN ESP32-S3","dfrobot_lorawan_esp32s3"],{"LED_BUILTIN":21,"TX":43,"RX":44,"SDA":8,"SCL":9,"SS":17,"MOSI":11,"MISO":13,"SCK":12}],
    ["dfrobot_romeo_esp32s3","esp32s3",["DFRobot Romeo ESP32-S3","dfrobot_romeo_esp32s3"],{"TX":43,"RX":44,"SDA":1,"SCL":2,"MOSI":15,"MISO":16,"SCK":17,"SS":18}],
    ["doitESP32devkitV1","esp32",["DOIT ESP32 DEVKIT V1","esp32doit-devkit-v1"],{"LED_BUILTIN":2,"TX":1,"RX":3,"SDA":21,"SCL":22,"SS":5,"MOSI":23,"MISO":19,"SCK":18,"A0":36,"A3":39,"A4":32,"A5":33,"A6":34,"A7":35,"A10":4,"A11":0,"A12":2,"A13":15,"A14":13,"A15":12,"A16":14,"A17":27,"A18":25,"A19":26}],
    ["doitESPduino32","esp32",["DOIT ESPduino32","esp32doit-espduino"],{"LED_BUILTIN":2,"SDA":21,"SCL":22,"SS":5,"MOSI":23,"MISO":19,"SCK":18,"A0":2,"A1":4,"A2":35,"A3":34,"A4":36,"A5":39,"D0":3,"D1":1,"D2":26,"D3":25,"D4":17,"D5":16,"D6":27,"D7":14,"D8":12,"D9":13,"D10":5,"D11":23,"D12":19,"D13":18,"TX":1,"RX":3}],
    ["dpu_esp32","esp32",["DPU ESP32","dpu_esp32"],{"TX":1,"RX":3,"A0":36,"A3":39,"A4":32,"A5":33,"A6":34,"A7":35,"A10":4,"A11":0,"A12":2,"A13":15,"A14":13,"A15":12,"A16":14,"A17":27,"A18":25,"A19":26,"SDA":4,"SCL":5,"MOSI":13,"MISO":12,"SCK":14,"SS":15}],
    ["edge_dalton","esp32c3",["Edge Dalton (ESP32C3)","edge_dalton"],{"LED_BUILTIN":10,"SDA":8,"SCL":9,"SS":7,"MOSI":6,"MISO":5,"SCK":4,"TX":21,"RX":20,"A0":0,"A1":1,"A2":2,"A3":3,"A4":4,"A5":5}],
    ["elecrow_crowpanel_7","esp32s3",["Elecrow CrowPanel 7.0P","elecrow_crowpanel_7"],{"TX":37,"RX":40,"SDA":19,"SCL":20,"SS":10,"MOSI":11,"MISO":13,"SCK":12}],
    ["elegoo_esp32c6","esp32c6",["ELEGOO-ESP32-C6","elegoo_esp32c6"],{"TX":16,"RX":17,"SDA":6,"SCL":7,"SS":18,"MOSI":19,"MISO":20,"SCK":21,"A0":0,"A1":1,"A2":2,"A3":3,"A4":4,"A5":5,"A6":6}],
    ["es_developer_es32lab","esp32",["ES Developer ES32Lab","es32lab"],{"TX":1,"RX":3,"SDA":21,"SCL":22,"SS":5,"MOSI":23,"MISO":19,"SCK":18,"LED_BUILTIN":17}],
    ["esp32","esp32",["ESP32 Dev Module","esp32","esp32wrover","esp32wroverkit","esp32cam","sensesiot_weizen","kb32","sonoff_dualr3","ESP32 Wrover Module","ESP32 Wrover Kit (all versions)","AI Thinker ESP32-CAM","Senses's WEIZEN","KB32-FT","Sonoff DUALR3"],{"TX":1,"RX":3,"SDA":21,"SCL":22,"SS":5,"MOSI":23,"MISO":19,"SCK":18,"A0":36,"A3":39,"A4":32,"A5":33,"A6":34,"A7":35,"A10":4,"A11":0,"A12":2,"A13":15,"A14":13,"A15":12,"A16":14,"A17":27,"A18":25,"A19":26}],
    ["esp32-devkit-lipo","esp32",["OLIMEX ESP32-DevKit-LiPo","esp32-devkitlipo"],{"TX":1,"RX":3,"SDA":21,"SCL":22,"SS":5,"MOSI":23,"MISO":19,"SCK":18,"A0":36,"A3":39,"A4":32,"A5":33,"A6":34,"A7":35,"A10":4,"A11":0,"A12":2,"A13":15,"A14":13,"A15":12,"A16":14,"A17":27,"A18":25,"A19":26}],
    ["esp32-evb","esp32",["OLIMEX ESP32-EVB","esp32-evb"],{"TX":1,"RX":3,"SDA":13,"SCL":16,"SS":17,"MOSI":2,"MISO":15,"SCK":14}],
    ["esp32-gateway","esp32",["OLIMEX ESP32-GATEWAY","esp32-gateway"],{"LED_BUILTIN":33,"SCL":16,"SDA":32,"SS":5,"MOSI":23,"MISO":19,"SCK":18,"TX":1,"RX":3,"A0":36,"A3":39,"A4":32,"A7":35}],
    ["esp32-poe","esp32",["OLIMEX ESP32-POE","esp32-poe"],{"TX":1,"RX":3,"SDA":13,"SS":5,"MOSI":2,"MISO":15,"SCK":14}],
    ["esp32-poe-iso","esp32",["OLIMEX ESP32-POE-ISO","esp32-poe-iso"],{"TX":1,"RX":3,"SDA":13,"SS":5,"MOSI":2,"MISO":15,"SCK":14}],
    ["esp32-sbc-fabgl","esp32",["OLIMEX ESP32-SBC-FABGL","esp32-sbc-fabgl"],{"TX":1,"RX":3,"SDA":21,"SCL":22,"SS":5,"MOSI":23,"MISO":19,"SCK":18,"A0":36,"A3":39,"A4":32,"A5":33,"A6":34,"A7":35,"A10":4,"A11":0,"A12":2,"A13":15,"A14":13,"A15":12,"A16":14,"A17":27,"A18":25,"A19":26}],
    ["esp32-trueverit-iot-driver","esp32",["Trueverit ESP32 Universal IoT Driver","esp32-trueverit-iot-driver"],{"LED_BUILTIN":18,"TX":1,"RX":3,"SCL":4,"SDA":15,"SS":5,"MOSI":23,"MISO":32,"SCK":18,"A0":36,"A3":39,"A4":32,"A5":33,"A6":34,"A7":35}],
    ["esp32-trueverit-iot-driver-mkii","esp32",["Trueverit ESP32 Universal IoT Driver MK II","esp32-trueverit-iot-driver-mkii"],{"LED_BUILTIN":18,"TX":1,"RX":3,"SCL":4,"SDA":15,"SS":5,"MOSI":23,"MISO":32,"SCK":18,"A0":36,"A3":39,"A4":32,"A5":33,"A6":34,"A7":35}],
    ["esp320","esp32",["Electronic SweetPeas - ESP320","esp320"],{"LED_BUILTIN":5,"TX":1,"RX":3,"SDA":2,"SCL":14,"SS":15,"MOSI":13,"MISO":12,"SCK":14}],
    ["esp32_s3r8n16","esp32s3",["4D Systems gen4-ESP32 Modules (ESP32-S3)","gen4-ESP32-S3R8n16"],{"TX":43,"RX":44,"SDA":17,"SCL":18}],
    ["esp32c2","esp32c2",["ESP32C2 Dev Module","esp32c2"],{"TX":20,"RX":19,"SDA":8,"SCL":9,"SS":7,"MOSI":6,"MISO":5,"SCK":4,"A0":1,"A1":2,"A2":3,"A3":4,"A4":5}],
    ["esp32c3","esp32c3",["ESP32C3 Dev Module","esp32c3"],{"TX":21,"RX":20,"SDA":8,"SCL":9,"SS":7,"MOSI":6,"MISO":5,"SCK":4,"A0":0,"A1":1,"A2":2,"A3":3,"A4":4,"A5":5}],
    ["esp32c3-devkit-lipo","esp32c3",["OLIMEX ESP32-C3-DevKit-Lipo","esp32c3-devkitlipo"],{"LED_BUILTIN":8,"TX":21,"RX":20,"SDA":8,"SCL":9,"SS":7,"MOSI":6,"MISO":5,"SCK":4,"A0":0,"A1":1,"A2":2,"A3":3,"A4":4,"A5":5}],
    ["esp32c5","esp32c5",["ESP32C5 Dev Module","esp32c5"],{"TX":11,"RX":12,"SDA":0,"SCL":1,"SS":6,"MOSI":8,"MISO":9,"SCK":10,"A0":1,"A1":2,"A2":3,"A3":4,"A4":5,"A5":6}],
    ["esp32c6","esp32c6",["ESP32C6 Dev Module","esp32c6"],{"TX":16,"RX":17,"SDA":23,"SCL":22,"SS":18,"MOSI":19,"MISO":20,"SCK":21,"A0":0,"A1":1,"A2":2,"A3":3,"A4":4,"A5":5,"A6":6}],
    ["esp32c6-evb","esp32c6",["OLIMEX ESP32-C6-EVB","esp32c6-evb"],{"LED_BUILTIN":8,"SDA":6,"SCL":7,"SS":21,"MOSI":18,"MISO":20,"SCK":19,"TX":16,"RX":17,"A0":0,"A1":1,"A2":2,"A3":3,"A4":4,"A5":5,"A6":6}],
    ["esp32c61","esp32c61",["ESP32C61 Dev Module","esp32c61"],{"TX":11,"RX":10,"SDA":23,"SCL":22,"SS":25,"MOSI":26,"MISO":27,"SCK":28,"A0":0,"A1":1,"A2":2,"A3":3}],
    ["esp32da","esp32",["ESP32-WROOM-DA Module","esp32da"],{"TX":1,"RX":3,"SDA":21,"SCL":22,"SS":5,"MOSI":23,"MISO":19,"SCK":18,"A0":36,"A3":39,"A4":32,"A5":33,"A6":34,"A7":35,"A10":4,"A11":0,"A12":2,"A13":15,"A14":13,"A15":12,"A16":14,"A17":27,"A18":25,"A19":26}],
    ["esp32h2","esp32h2",["ESP32H2 Dev Module","esp32h2"],{"TX":24,"RX":23,"SDA":12,"SCL":22,"SS":0,"MOSI":25,"MISO":11,"SCK":10,"A0":1,"A1":2,"A2":3,"A3":4,"A4":5}],
    ["esp32h2-devkit-lipo","esp32h2",["OLIMEX ESP32-H2-DevKit-LiPo","esp32h2-devkitlipo"],{"TX":24,"RX":23,"SDA":12,"SCL":22,"SS":0,"MOSI":25,"MISO":11,"SCK":10,"A0":1,"A1":2,"A2":3,"A3":4,"A4":5}],
    ["esp32micromod","esp32",["SparkFun ESP32 MicroMod","esp32micromod"],{"TX":1,"RX":3,"SDA":21,"SCL":22,"SS":5,"MOSI":23,"MISO":19,"SCK":18,"A0":34,"A1":35,"D0":14,"D1":27,"LED_BUILTIN":2}],
    ["esp32p4","esp32p4",["ESP32P4 Dev Module","esp32p4"],{"TX":37,"RX":38,"SDA":7,"SCL":8,"SS":26,"MOSI":32,"MISO":33,"SCK":36,"A0":16,"A1":17,"A2":18,"A3":19,"A4":20,"A5":21,"A6":22,"A7":23,"A8":49,"A9":50,"A10":51,"A11":52,"A12":53,"A13":54}],
    ["esp32p4_4ds_mipi","esp32p4",["4D Systems ESP32-P4 MIPI Displays","esp32p4_4ds_mipi"],{"TX":37,"RX":38,"SDA":2,"SCL":3,"SCK":6,"MOSI":14,"MISO":15,"SS":16,"A0":21,"A1":20,"A2":19,"A3":18,"A4":17,"A5":52,"A6":51,"A7":50,"A8":49,"A9":16}],
    ["esp32p4_4ds_mipi_round","esp32p4",["4D Systems ESP32-P4 Round MIPI Displays","esp32p4_4ds_mipi_round"],{"TX":37,"RX":38,"SDA":2,"SCL":3,"SCK":6,"MOSI":14,"MISO":15,"SS":16,"A0":21,"A1":20,"A2":19,"A3":18,"A4":17,"A5":52,"A6":51,"A7":50,"A8":49,"A9":16}],
    ["esp32p4_core_board","esp32p4",["ESP32P4 Core Board","esp32p4_core_board"],{"TX":37,"RX":38,"SDA":7,"SCL":8,"SS":30,"MOSI":33,"MISO":32,"SCK":31,"A0":16,"A1":17,"A2":18,"A3":19,"A4":20,"A5":21,"A6":22,"A7":23,"A8":49,"A9":50,"A10":51,"A11":52,"A12":53,"A13":54}],
    ["esp32s2","esp32s2",["ESP32S2 Dev Module","esp32s2"],{"TX":43,"RX":44,"SDA":8,"SCL":9,"SS":34,"MOSI":35,"MISO":37,"SCK":36,"A0":1,"A1":2,"A2":3,"A3":4,"A4":5,"A5":6,"A6":7,"A7":8,"A8":9,"A9":10,"A10":11,"A11":12,"A12":13,"A13":14,"A14":15,"A15":16,"A16":17,"A17":18,"A18":19,"A19":20}],
    ["esp32s2-devkit-lipo","esp32s2",["OLIMEX ESP32-S2-DevKit-Lipo","esp32s2-devkitlipo"],{"TX":43,"RX":44,"SDA":8,"SCL":9,"SS":34,"MOSI":35,"MISO":37,"SCK":36,"A0":1,"A1":2,"A2":3,"A3":4,"A4":5,"A5":6,"A6":7,"A7":8,"A8":9,"A9":10,"A10":11,"A11":12,"A12":13,"A13":14,"A14":15,"A15":16,"A16":17,"A17":18,"A18":19,"A19":20}],
    ["esp32s2-devkit-lipo-usb","esp32s2",["OLIMEX ESP32-S2-DevKit-Lipo-USB","esp32s2-devkitlipo-usb"],{"TX":43,"RX":44,"SDA":8,"SCL":9,"SS":34,"MOSI":35,"MISO":37,"SCK":36,"A0":1,"A1":2,"A2":3,"A3":4,"A4":5,"A5":6,"A6":7,"A7":8,"A8":9,"A9":10,"A10":11,"A11":12,"A12":13,"A13":14,"A14":15,"A15":16,"A16":17,"A17":18,"A18":19,"A19":20}],
    ["esp32s2thing_plus","esp32s2",["SparkFun ESP32-S2 Thing Plus","sparkfun_esp32s2_thing_plus"],{"LED_BUILTIN":13,"TX":43,"RX":44,"SDA":1,"SCL":2,"SS":42,"MOSI":35,"MISO":37,"SCK":36,"A0":17,"A1":18,"A2":14,"A3":9,"A4":7,"A5":5,"A6":7,"A7":8,"A8":9,"A9":10,"A10":11,"A11":12,"A12":13,"A13":14,"A14":15,"A15":16,"A16":17,"A17":18,"A18":19,"A19":20}],
    ["esp32s2usb","esp32s2",["ESP32S2 Native USB","esp32s2usb"],{"TX":43,"RX":44,"SDA":8,"SCL":9,"SS":34,"MOSI":35,"MISO":37,"SCK":36,"A0":1,"A1":2,"A2":3,"A3":4,"A4":5,"A5":6,"A6":7,"A7":8,"A8":9,"A9":10,"A10":11,"A11":12,"A12":13,"A13":14,"A14":15,"A15":16,"A16":17,"A17":18,"A18":19,"A19":20}],
    ["esp32s3","esp32s3",["ESP32S3 Dev Module","esp32s3","esp32s3-octal","rootmaker","ESP32S3 Dev Module Octal (WROOM2)","Root Maker"],{"TX":43,"RX":44,"SDA":8,"SCL":9,"SS":10,"MOSI":11,"MISO":13,"SCK":12,"A0":1,"A1":2,"A2":3,"A3":4,"A4":5,"A5":6,"A6":7,"A7":8,"A8":9,"A9":10,"A10":11,"A11":12,"A12":13,"A13":14,"A14":15,"A15":16,"A16":17,"A17":18,"A18":19,"A19":20}],
    ["esp32s3-devkit-lipo","esp32s3",["OLIMEX ESP32-S3-DevKit-Lipo","esp32s3-devkitlipo"],{"LED_BUILTIN":38,"TX":43,"RX":44,"SDA":48,"SCL":47,"SS":10,"MOSI":11,"MISO":13,"SCK":12,"A0":1,"A1":2,"A2":3,"A3":4,"A4":5,"A5":6,"A6":7,"A7":8,"A8":9,"A9":10,"A10":11,"A11":12,"A12":13,"A13":14,"A14":15,"A15":16,"A16":17,"A17":18,"A18":19,"A19":20}],
    ["esp32s31","esp32s31",["ESP32S31 Dev Module","esp32s31"],{"TX":58,"RX":59,"SDA":2,"SCL":3,"SS":37,"MOSI":38,"MISO":39,"SCK":40,"A0":42,"A1":43,"A2":44,"A3":45,"A4":46,"A5":47,"A6":48,"A7":49,"A8":50,"A9":51,"A10":52,"A11":53,"A12":54,"A13":55,"A14":56,"A15":57}],
    ["esp32s3_powerfeather","esp32s3",["ESP32-S3 PowerFeather","esp32s3_powerfeather"],{"TX":44,"RX":42,"MISO":41,"MOSI":40,"SCK":39,"SCL":36,"SDA":35,"A0":10,"A1":9,"A2":8,"A3":3,"A4":2,"A5":1,"D5":15,"D6":16,"D7":37,"D8":6,"D9":17,"D10":18,"D11":45,"D12":12,"D13":11,"LED_BUILTIN":46}],
    ["esp32s3box","esp32s3",["ESP32-S3-Box","esp32s3box"],{"TX":43,"RX":44,"SDA":41,"SCL":40,"SS":10,"MOSI":11,"MISO":13,"SCK":12,"A8":9,"A9":10,"A10":11,"A11":12,"A12":13,"A13":14}],
    ["esp32s3camlcd","esp32s3",["ESP32S3 CAM LCD","esp32s3camlcd"],{"TX":43,"RX":44,"SDA":17,"SCL":18,"SS":10,"MOSI":11,"MISO":13,"SCK":12}],
    ["esp32s3usbotg","esp32s3",["ESP32-S3-USB-OTG","esp32s3usbotg"],{"TX":43,"RX":44,"SDA":45,"SCL":46,"SS":34,"MOSI":35,"MISO":37,"SCK":36,"A0":1,"A1":2,"A2":3}],
    ["esp32thing","esp32",["SparkFun ESP32 Thing","esp32thing"],{"LED_BUILTIN":5,"TX":1,"RX":3,"SDA":21,"SCL":22,"SS":2,"MOSI":23,"MISO":19,"SCK":18,"A0":36,"A3":39,"A4":32,"A5":33,"A6":34,"A7":35,"A10":4,"A11":0,"A12":2,"A13":15,"A14":13,"A15":12,"A16":14,"A17":27,"A18":25,"A19":26}],
    ["esp32thing_plus","esp32",["SparkFun ESP32 Thing Plus","esp32thing_plus"],{"LED_BUILTIN":13,"TX":17,"RX":16,"SDA":23,"SCL":22,"SS":33,"MOSI":18,"MISO":19,"SCK":5,"A0":26,"A1":25,"A2":34,"A3":39,"A4":36,"A5":4,"A6":14,"A7":32,"A8":15,"A9":33,"A10":27,"A11":12,"A12":13}],
    ["esp32thing_plus_c","esp32",["SparkFun ESP32 Thing Plus C","esp32thing_plus_c"],{"LED_BUILTIN":13,"TX":17,"RX":16,"SDA":21,"SCL":22,"SS":15,"MOSI":23,"MISO":19,"SCK":18,"A0":26,"A1":25,"A2":34,"A3":39,"A4":36,"A5":35,"A6":14,"A7":32,"A8":15,"A9":33,"A10":27,"A11":12,"A12":13}],
    ["esp32vn-iot-uno","esp32",["ESP32vn IoT Uno","esp32vn-iot-uno"],{"TX":1,"RX":3,"SDA":21,"SCL":22,"SS":5,"MOSI":23,"MISO":19,"SCK":18,"A0":36,"A3":39,"A6":34,"A7":35,"A10":4,"A11":0,"A12":2,"A13":15,"A14":13,"A15":12,"A16":14,"A17":27,"A18":25,"A19":26}],
    ["esp_c3_m1_i_kit","esp32c3",["ESP-C3-M1-I-Kit","esp32c3m1IKit"],{"LED_BUILTIN":18,"TX":21,"RX":20,"SDA":8,"SCL":9,"SS":7,"MOSI":6,"MISO":5,"SCK":4,"A0":0,"A1":1,"A2":2,"A3":3,"A4":4,"A5":5}],
    ["esp_mosaico","esp32s31",["Espressif ESP-Mosaico V1.2","esp_mosaico"],{"TX":58,"RX":59,"SDA":56,"SCL":3,"A0":46,"A1":47,"A2":48,"A3":49,"A4":52,"A5":53,"A6":54,"A7":55}],
    ["espea32","esp32",["ESPea32","espea32"],{"LED_BUILTIN":5,"TX":1,"RX":3,"SDA":21,"SCL":22,"SS":5,"MOSI":23,"MISO":19,"SCK":18,"A0":36,"A3":39,"A4":32,"A5":33,"A6":34,"A7":35,"A10":4,"A11":0,"A12":2,"A13":15,"A14":13,"A15":12,"A16":14,"A17":27,"A18":25,"A19":26}],
    ["espectro32","esp32",["ESPectro32","espectro32"],{"LED_BUILTIN":15,"TX":1,"RX":3,"SDA":21,"SCL":22,"SS":5,"MOSI":23,"MISO":19,"SCK":18,"A0":36,"A3":39,"A4":32,"A5":33,"A6":34,"A7":35,"A10":4,"A11":0,"A12":2,"A13":15,"A14":13,"A15":12,"A16":14,"A17":27,"A18":25,"A19":26}],
    ["espino32","esp32",["ThaiEasyElec's ESPino32","espino32"],{"LED_BUILTIN":16,"TX":1,"RX":3,"SDA":21,"SCL":22,"SS":5,"MOSI":23,"MISO":19,"SCK":18,"A0":36,"A3":39,"A4":32,"A5":33,"A6":34,"A7":35,"A10":4,"A11":0,"A12":2,"A13":15,"A14":13,"A15":12,"A16":14,"A17":27,"A18":25,"A19":26}],
    ["feather_esp32","esp32",["Adafruit ESP32 Feather","featheresp32","unphone7","unPhone 7"],{"LED_BUILTIN":13,"TX":17,"RX":16,"SDA":23,"SCL":22,"SS":33,"MOSI":18,"MISO":19,"SCK":5,"A0":26,"A1":25,"A2":34,"A3":39,"A4":36,"A5":4,"A6":14,"A7":32,"A8":15,"A9":33,"A10":27,"A11":12,"A12":13,"A13":35}],
    ["fed4","esp32s3",["FED4","fed4"],{"TX":43,"RX":44,"SDA":8,"SCL":9,"SS":47,"MOSI":11,"MISO":13,"SCK":12,"A1":1,"A2":2,"A3":3,"A4":4,"A5":5,"A6":6,"D1":1,"D2":2,"D3":3,"D4":4,"D5":5,"D6":6,"D8":8,"D13":13,"D9":9}],
    ["firebeetle32","esp32",["FireBeetle-ESP32","firebeetle32"],{"LED_BUILTIN":2,"TX":1,"RX":3,"SDA":21,"SCL":22,"SS":5,"MOSI":23,"MISO":19,"SCK":18,"D0":3,"D1":1,"D2":25,"D3":26,"D4":27,"D5":9,"D6":10,"D7":13,"D8":5,"D9":2,"D10":0,"A0":36,"A1":39,"A2":34,"A3":35,"A4":15,"A5":35,"A6":4,"A7":0,"A8":2,"A9":13,"A10":12,"A11":14,"A12":27,"A13":25,"A14":26}],
    ["fm-devkit","esp32",["ESP32 FM DevKit","fm-devkit"],{"TX":1,"RX":3,"LED_BUILTIN":5,"D0":34,"D1":35,"D2":32,"D3":33,"D4":27,"D5":14,"D6":12,"D7":13,"D8":15,"D9":23,"D10":0,"SDA":16,"SCL":17}],
    ["fobe_quill_esp32s3_mesh","esp32s3",["FoBE Quill ESP32S3 Mesh","fobe_quill_esp32s3_mesh"],{"LED_BUILTIN":11,"TX":9,"RX":8,"SDA":14,"SCL":13,"SS":45,"MOSI":39,"SCK":40,"MISO":41,"A0":2,"A1":3,"A2":4,"A3":5,"A4":6,"A5":7,"D0":8,"D1":9,"D2":11,"D3":38,"D4":37,"D5":36,"D6":35,"D7":34,"D8":33,"D9":47,"D10":48,"D11":21,"D12":18,"D13":17}],
    ["franzininho_wifi_esp32s2","esp32s2",["Franzininho WiFi","franzininho_wifi_esp32s2"],{"TX":43,"RX":44,"SDA":8,"SCL":9,"SS":34,"MOSI":35,"MISO":37,"SCK":36,"A0":1,"A1":2,"A2":3,"A3":4,"A4":5,"A5":6,"A6":7,"A7":8,"A8":9,"A9":10,"A10":11,"A11":12,"A12":13,"A13":14,"A14":15,"A15":16,"A16":17,"A17":18,"A18":19,"A19":20}],
    ["franzininho_wifi_msc_esp32s2","esp32s2",["Franzininho WiFi MSC","franzininho_wifi_msc_esp32s2"],{"TX":43,"RX":44,"SDA":8,"SCL":9,"SS":34,"MOSI":35,"MISO":37,"SCK":36,"A0":1,"A1":2,"A2":3,"A3":4,"A4":5,"A5":6,"A6":7,"A7":8,"A8":9,"A9":10,"A10":11,"A11":12,"A12":13,"A13":14,"A14":15,"A15":16,"A16":17,"A17":18,"A18":19,"A19":20}],
    ["fri3d_2024_esp32s3","esp32s3",["Fri3d Badge 2024 (ESP32-S3-WROOM-1)","fri3d_2024_esp32s3"],{"LED_BUILTIN":21,"TX":43,"RX":44,"SDA":9,"SCL":18,"SS":14,"MOSI":6,"MISO":8,"SCK":7,"A0":1,"A1":2,"A2":3,"A3":4,"A4":5,"A5":6,"A6":7,"A7":8,"A8":9,"A9":10,"A10":11,"A11":12,"A12":13,"A13":14,"A14":15,"A15":16,"A16":17,"A17":18,"A18":19,"A19":20}],
    ["frog32","esp32",["Frog Board ESP32","frogboard"],{"TX":1,"RX":3,"SDA":21,"SCL":22,"SS":5,"MOSI":23,"MISO":19,"SCK":18,"A0":36,"A3":39,"A4":32,"A5":33,"A6":34,"A7":35,"A10":4,"A11":0,"A12":2,"A13":15,"A14":13,"A15":12,"A16":14,"A17":27,"A18":25,"A19":26}],
    ["ftswarmcontrolusbc","esp32s3",["ftSwarmControlUSBC"],{"SDA":4,"SCL":5,"SS":3,"MOSI":38,"MISO":39,"SCK":40,"TX":43,"RX":44,"A1":1,"A2":2,"A3":19,"A4":20,"A5":13,"A6":11}],
    ["ftswarmcontrolusbmicro","esp32",["ftSwarmControlUSBMicro"],{"SDA":21,"SCL":22,"SS":5,"MOSI":23,"MISO":19,"SCK":18,"TX":1,"RX":3,"A1":39,"A2":25,"A3":26,"A4":27}],
    ["ftswarmduino","esp32s3",["ftSwarmDuino"],{"SDA":5,"SCL":4,"TX":43,"RX":44}],
    ["ftswarmjst","esp32",["ftSwarmJST"],{"SDA":21,"SCL":22,"SS":5,"MOSI":23,"MISO":19,"SCK":18,"TX":1,"RX":3,"A1":39,"A2":32,"A3":33,"A4":34}],
    ["ftswarmpwrdrive","esp32s3",["ftSwarmPwrDrive"],{"SDA":5,"SCL":4,"TX":43,"RX":44}],
    ["ftswarmrc","esp32s3",["ftSwarmRC"],{"SS":3,"MOSI":38,"MISO":39,"SCK":40,"TX":43,"RX":44,"A1":1,"A2":2,"A3":19,"A4":20,"A5":13,"A6":11}],
    ["ftswarmrs","esp32s3",["ftSwarmRS"],{"SDA":8,"SCL":9,"SS":3,"MOSI":38,"MISO":39,"SCK":40,"TX":43,"RX":44,"A1":1,"A2":2,"A3":19,"A4":20,"A5":13,"A6":11}],
    ["ftswarmxl","esp32s3",["ftSwarmXL"],{"SDA":33,"SCL":21,"TX":43,"RX":44,"A1":1,"A2":2,"A3":3,"A4":4,"A5":5,"A6":8,"A7":10,"A8":9}],
    ["gpy","esp32",["Pycom GPy","gpy"],{"TX":1,"RX":3,"SDA":12,"SCL":13,"SS":17,"MOSI":22,"MISO":37,"SCK":13,"A0":36,"A1":37,"A2":38,"A3":39,"A4":32,"A5":33,"A6":34,"A7":35,"A10":4,"A11":0,"A12":2,"A13":15,"A14":13,"A15":12,"A16":14,"A17":27,"A18":25,"A19":26}],
    ["healthypi4","esp32",["ProtoCentral HealthyPi 4","healthypi4"],{"LED_BUILTIN":15,"TX":1,"RX":3,"SDA":21,"SCL":22,"SS":2,"MOSI":23,"MISO":19,"SCK":18,"A0":36,"A3":39,"A4":32,"A5":33,"A6":34,"A7":35,"A10":4,"A11":0,"A12":2,"A13":15,"A14":13,"A15":12,"A16":14,"A17":27,"A18":25,"A19":26}],
    ["heltec_capsule_sensor_v3","esp32s3",["Heltec Capsule Sensor (V3)","heltec_capsule_sensor_V3"],{"TX":43,"RX":44,"SDA":41,"SCL":42,"SS":8,"MOSI":10,"MISO":11,"SCK":9,"A0":1,"A1":2,"A2":3,"A3":4,"A4":5,"A5":6,"A6":7,"A7":8,"A8":9,"A9":10,"A10":11,"A11":12,"A12":13,"A13":14,"A14":15,"A15":16,"A16":17,"A17":18,"A18":19,"A19":20}],
    ["heltec_ht_de01","esp32s3",["Heltec E-Ink Driver","heltec_ht_de01"],{"LED_BUILTIN":35,"TX":43,"RX":44,"SDA":21,"SCL":22,"SS":8,"MOSI":10,"MISO":11,"SCK":9,"A0":1,"A1":2,"A2":3,"A3":4,"A4":5,"A5":6,"A6":7,"A7":8,"A8":9,"A9":10,"A10":11,"A11":12,"A12":13,"A13":14,"A14":15,"A15":16,"A16":17,"A17":18,"A18":19,"A19":20}],
    ["heltec_vision_master_e290","esp32s3",["Heltec Vision Master E290","heltec_vision_master_e290"],{"TX":43,"RX":44,"SDA":39,"SCL":38,"SS":8,"MOSI":10,"MISO":11,"SCK":9,"A0":1,"A1":2,"A2":3,"A3":4,"A4":5,"A5":6,"A6":7,"A7":8,"A8":9,"A9":10,"A10":11,"A11":12,"A12":13,"A13":14,"A14":15,"A15":16,"A16":17,"A17":18,"A18":19,"A19":20}],
    ["heltec_vision_master_e_213","esp32s3",["Heltec Vision Master E213","heltec_vision_master_e_213"],{"TX":43,"RX":44,"SDA":39,"SCL":38,"SS":8,"MOSI":10,"MISO":11,"SCK":9,"A0":1,"A1":2,"A2":3,"A3":4,"A4":5,"A5":6,"A6":7,"A7":8,"A8":9,"A9":10,"A10":11,"A11":12,"A12":13,"A13":14,"A14":15,"A15":16,"A16":17,"A17":18,"A18":19,"A19":20}],
    ["heltec_vision_master_t190","esp32s3",["Heltec Vision Master T190","heltec_vision_master_t190"],{"TX":43,"RX":44,"SDA":2,"SCL":1,"SS":8,"MOSI":10,"MISO":11,"SCK":9,"A0":1,"A1":2,"A2":3,"A3":4,"A4":5,"A5":6,"A6":7,"A7":8,"A8":9,"A9":10,"A10":11,"A11":12,"A12":13,"A13":14,"A14":15,"A15":16,"A16":17,"A17":18,"A18":19,"A19":20}],
    ["heltec_wifi_kit_32","esp32",["Heltec WiFi Kit 32","heltec_wifi_kit_32"],{"LED_BUILTIN":25,"TX":1,"RX":3,"SDA":21,"SCL":22,"SS":5,"MOSI":23,"MISO":19,"SCK":18,"A0":36,"A1":37,"A2":38,"A3":39,"A4":32,"A5":33,"A6":34,"A7":35,"A10":4,"A11":0,"A12":2,"A13":15,"A14":13,"A15":12,"A16":14,"A17":27,"A18":25,"A19":26}],
    ["heltec_wifi_kit_32_V3","esp32s3",["Heltec WiFi Kit 32(V3)","heltec_wifi_kit_32_V3"],{"LED_BUILTIN":35,"TX":43,"RX":44,"SDA":41,"SCL":42,"SS":8,"MOSI":10,"MISO":11,"SCK":9,"A0":1,"A1":2,"A2":3,"A3":4,"A4":5,"A5":6,"A6":7,"A7":8,"A8":9,"A9":10,"A10":11,"A11":12,"A12":13,"A13":14,"A14":15,"A15":16,"A16":17,"A17":18,"A18":19,"A19":20}],
    ["heltec_wifi_lora_32","esp32",["Heltec WiFi LoRa 32","heltec_wifi_lora_32"],{"LED_BUILTIN":25,"TX":1,"RX":3,"SDA":21,"SCL":22,"SS":18,"MOSI":27,"MISO":19,"SCK":5,"A0":36,"A3":39,"A4":32,"A5":33,"A6":34,"A7":35,"A10":4,"A11":0,"A12":2,"A13":15,"A14":13,"A15":12,"A16":14,"A17":27,"A18":25,"A19":26}],
    ["heltec_wifi_lora_32_V2","esp32",["Heltec WiFi LoRa 32(V2)","heltec_wifi_lora_32_V2"],{"LED_BUILTIN":25,"TX":1,"RX":3,"SDA":21,"SCL":22,"SS":18,"MOSI":27,"MISO":19,"SCK":5,"A0":36,"A3":39,"A4":32,"A5":33,"A6":34,"A7":35,"A10":4,"A11":0,"A12":2,"A13":15,"A14":13,"A15":12,"A16":14,"A17":27,"A18":25,"A19":26}],
    ["heltec_wifi_lora_32_V3","esp32s3",["Heltec WiFi LoRa 32(V3)","heltec_wifi_lora_32_V3"],{"LED_BUILTIN":35,"TX":43,"RX":44,"SDA":41,"SCL":42,"SS":8,"MOSI":10,"MISO":11,"SCK":9,"A0":1,"A1":2,"A2":3,"A3":4,"A4":5,"A5":6,"A6":7,"A7":8,"A8":9,"A9":10,"A10":11,"A11":12,"A12":13,"A13":14,"A14":15,"A15":16,"A16":17,"A17":18,"A18":19,"A19":20}],
    ["heltec_wifi_lora_32_V4","esp32s3",["Heltec WiFi LoRa 32(V4)","heltec_wifi_lora_32_V4"],{"LED_BUILTIN":35,"TX":43,"RX":44,"SDA":3,"SCL":4,"SS":8,"MOSI":10,"MISO":11,"SCK":9,"A0":1,"A1":2,"A2":3,"A3":4,"A4":5,"A5":6,"A6":7,"A7":8,"A8":9,"A9":10,"A10":11,"A11":12,"A12":13,"A13":14,"A14":15,"A15":16,"A16":17,"A17":18,"A18":19,"A19":20}],
    ["heltec_wireless_bridge","esp32",["Heltec Wireless Bridge","heltec_wireless_bridge"],{"LED_BUILTIN":25,"SDA":21,"SCL":22,"SS":18,"MOSI":27,"MISO":19,"SCK":5}],
    ["heltec_wireless_mini_shell","esp32c3",["Heltec Wireless Mini Shell","heltec_wireless_mini_shell"],{"TX":21,"RX":20,"SDA":8,"SCL":9,"SS":7,"MOSI":6,"MISO":5,"SCK":4,"A0":0,"A1":1,"A2":2,"A3":3,"A4":4,"A5":5}],
    ["heltec_wireless_paper","esp32s3",["Heltec Wireless Paper","heltec_wireless_paper"],{"LED_BUILTIN":35,"TX":43,"RX":44,"SDA":21,"SCL":22,"SS":8,"MOSI":10,"MISO":11,"SCK":9,"A0":1,"A1":2,"A2":3,"A3":4,"A4":5,"A5":6,"A6":7,"A7":8,"A8":9,"A9":10,"A10":11,"A11":12,"A12":13,"A13":14,"A14":15,"A15":16,"A16":17,"A17":18,"A18":19,"A19":20}],
    ["heltec_wireless_shell_v3","esp32s3",["Heltec Wireless Shell (V3)","heltec_wireless_shell_V3"],{"LED_BUILTIN":35,"TX":43,"RX":44,"SDA":2,"SCL":3,"SS":8,"MOSI":10,"MISO":11,"SCK":9,"A0":1,"A1":2,"A2":3,"A3":4,"A4":5,"A5":6,"A6":7,"A7":8,"A8":9,"A9":10,"A10":11,"A11":12,"A12":13,"A13":14,"A14":15,"A15":16,"A16":17,"A17":18,"A18":19,"A19":20}],
    ["heltec_wireless_stick","esp32",["Heltec Wireless Stick","heltec_wireless_stick"],{"LED_BUILTIN":25,"TX":1,"RX":3,"SDA":21,"SCL":22,"SS":18,"MOSI":27,"MISO":19,"SCK":5,"A0":36,"A3":39,"A4":32,"A5":33,"A6":34,"A7":35,"A10":4,"A11":0,"A12":2,"A13":15,"A14":13,"A15":12,"A16":14,"A17":27,"A18":25,"A19":26}],
    ["heltec_wireless_stick_lite","esp32",["Heltec Wireless Stick Lite / Wireless Shell","heltec_wireless_stick_lite"],{"LED_BUILTIN":25,"TX":1,"RX":3,"SDA":21,"SCL":22,"SS":18,"MOSI":27,"MISO":19,"SCK":5,"A0":36,"A3":39,"A4":32,"A5":33,"A6":34,"A7":35,"A10":4,"A11":0,"A12":2,"A13":15,"A14":13,"A15":12,"A16":14,"A17":27,"A18":25,"A19":26}],
    ["heltec_wireless_stick_lite_v3","esp32s3",["Heltec Wireless Stick Lite(V3)","heltec_wireless_stick_lite_V3"],{"LED_BUILTIN":35,"TX":43,"RX":44,"SDA":2,"SCL":3,"SS":34,"MOSI":35,"SCK":36,"MISO":37,"A0":1,"A1":2,"A2":3,"A3":4,"A4":5,"A5":6,"A6":7,"A7":12,"A8":14,"A9":15,"A10":16,"A11":17,"A12":18,"A13":19,"A14":20}],
    ["heltec_wireless_stick_v3","esp32s3",["Heltec Wireless Stick(V3)","heltec_wireless_stick_V3"],{"TX":43,"RX":44,"SDA":41,"SCL":42,"SS":8,"MOSI":10,"MISO":11,"SCK":9,"A0":1,"A1":2,"A2":3,"A3":4,"A4":5,"A5":6,"A6":7,"A7":8,"A8":9,"A9":10,"A10":11,"A11":12,"A12":13,"A13":14,"A14":15,"A15":16,"A16":17,"A17":18,"A18":19,"A19":20}],
    ["heltec_wireless_tracker","esp32s3",["Heltec Wireless Tracker","heltec_wireless_tracker"],{"TX":43,"RX":44,"SDA":41,"SCL":42,"SS":8,"MOSI":10,"MISO":11,"SCK":9,"A0":1,"A1":2,"A2":3,"A3":4,"A4":5,"A5":6,"A6":7,"A7":8,"A8":9,"A9":10,"A10":11,"A11":12,"A12":13,"A13":14,"A14":15,"A15":16,"A16":17,"A17":18,"A18":19,"A19":20}],
    ["heltec_wireless_tracker_v2","esp32s3",["Heltec Wireless Tracker(V2)","heltec_wireless_tracker_v2"],{"TX":43,"RX":44,"SDA":6,"SCL":17,"SS":8,"MOSI":10,"MISO":11,"SCK":9,"A0":1,"A1":2,"A2":3,"A3":4,"A4":5,"A5":6,"A6":7,"A7":8,"A8":9,"A9":10,"A10":11,"A11":12,"A12":13,"A13":14,"A14":15,"A15":16,"A16":17,"A17":18,"A18":19,"A19":20}],
    ["honeylemon","esp32",["HONEYLemon","honeylemon"],{"LED_BUILTIN":2,"TX":1,"RX":3,"SDA":21,"SCL":22,"SS":5,"MOSI":23,"MISO":19,"SCK":18,"A0":36,"A3":39,"A4":32,"A5":33,"A6":34,"A7":35,"A10":4,"A11":0,"A12":2,"A13":15,"A14":13,"A15":12,"A16":14,"A17":27,"A18":25,"A19":26}],
    ["hornbill32dev","esp32",["Hornbill ESP32 Dev","hornbill32dev"],{"LED_BUILTIN":13,"TX":1,"RX":3,"SDA":21,"SCL":22,"SS":5,"MOSI":23,"MISO":19,"SCK":18,"A0":36,"A3":39,"A4":32,"A5":33,"A6":34,"A7":35,"A10":4,"A11":0,"A12":2,"A13":15,"A14":13,"A15":12,"A16":14,"A17":27,"A18":25,"A19":26}],
    ["hornbill32minima","esp32",["Hornbill ESP32 Minima","hornbill32minima"],{"TX":1,"RX":3,"SDA":21,"SCL":22,"SS":2,"MOSI":23,"MISO":19,"SCK":18,"A6":34,"A7":35,"A10":4,"A11":0,"A12":2,"A13":15,"A14":13}],
    ["huidu_hd_wf2","esp32s3",["Huidu HD-WF2","huidu_hd_wf2"],{"LED_BUILTIN":40,"TX":43,"RX":44,"SDA":41,"SCL":42,"SS":10,"MOSI":11,"MISO":13,"SCK":12}],
    ["huidu_hd_wf4","esp32s3",["Huidu HD-WF4","huidu_hd_wf4"],{"LED_BUILTIN":40,"TX":43,"RX":44,"SDA":41,"SCL":42,"SS":48,"MOSI":26,"MISO":46,"SCK":1}],
    ["imbrios-logsens-v1p1","esp32",["IMBRIOS LOGSENS_V1P1","imbrios-logsens-v1p1"],{"LED_BUILTIN":33,"TX":1,"RX":3,"SDA":21,"SCL":22,"SS":15,"MOSI":13,"MISO":12,"SCK":14,"A4":32,"A5":33,"A12":2,"A13":15,"A17":27,"A18":25,"A19":26}],
    ["intorobot-fig","esp32",["IntoRobot Fig","intorobot-fig"],{"LED_BUILTIN":4,"TX":1,"RX":3,"SDA":23,"SCL":19,"SS":5,"MOSI":16,"MISO":17,"SCK":18,"A0":36,"A1":39,"A2":35,"A3":25,"A4":26,"A5":14,"A6":12,"A7":15,"A8":13,"A9":2,"D0":19,"D1":23,"D2":18,"D3":17,"D4":16,"D5":5,"D6":4}],
    ["ioxesp32","esp32",["IOXESP32","ioxesp32","ioxesp32ps","IOXESP32PS"],{"LED_BUILTIN":5,"TX":1,"RX":3,"SDA":21,"SCL":22,"SS":5,"MOSI":23,"MISO":19,"SCK":18,"A0":36,"A3":39,"A4":32,"A5":33,"A6":34,"A7":35,"A10":4,"A11":0,"A12":2,"A13":15,"A14":13,"A15":12,"A16":14,"A17":27,"A18":25,"A19":26}],
    ["ioxesp32c6","esp32c6",["IOXESP32-C6","ioxesp32c6"],{"TX":16,"RX":17,"SDA":21,"SCL":22,"SS":18,"MOSI":23,"MISO":20,"SCK":19,"A0":0,"A1":1,"A2":2,"A3":3,"A4":4,"A5":5,"A6":6}],
    ["jczn_2432s028r","esp32",["ESP32-2432S028R CYD","jczn_2432s028r"],{"TX":1,"RX":3,"D35":35,"D22":22,"D27":27,"D21":21,"A6":34,"A17":27,"SDA":21,"SCL":22,"SS":5,"MOSI":23,"MISO":19,"SCK":18}],
    ["kodedot","esp32p4",["Kode Dot","kodedot"],{"TX":8,"RX":9,"SDA":4,"SCL":5,"SS":28,"MOSI":31,"MISO":32,"SCK":30,"A0":16,"A1":17,"A2":18,"A3":19,"A4":20,"A5":21}],
    ["lilygo_t3_s3_lr1121","esp32s3",["LilyGO T3-S3 LR1121","lilygo_t3s3"],{"LED_BUILTIN":37,"TX":43,"RX":44,"SDA":18,"SCL":17,"SS":13,"MOSI":11,"MISO":2,"SCK":14}],
    ["lilygo_t3_s3_sx1262","esp32s3",["LilyGO T3-S3 SX1262","lilygo_t3s3"],{"LED_BUILTIN":37,"TX":43,"RX":44,"SDA":18,"SCL":17,"SS":13,"MOSI":11,"MISO":2,"SCK":14}],
    ["lilygo_t3_s3_sx127x","esp32s3",["LilyGO T3-S3 SX1276/78","lilygo_t3s3","LilyGO T3-S3 SX1278"],{"LED_BUILTIN":37,"TX":43,"RX":44,"SDA":18,"SCL":17,"SS":13,"MOSI":11,"MISO":2,"SCK":14}],
    ["lilygo_t3_s3_sx1280","esp32s3",["LilyGO T3-S3 SX1280","lilygo_t3s3"],{"LED_BUILTIN":37,"TX":43,"RX":44,"SDA":18,"SCL":17,"SS":13,"MOSI":11,"MISO":2,"SCK":14}],
    ["lilygo_t3_s3_sx1280pa","esp32s3",["LilyGO T3-S3 SX1280PA","lilygo_t3s3"],{"LED_BUILTIN":37,"TX":43,"RX":44,"SDA":18,"SCL":17,"SS":13,"MOSI":11,"MISO":2,"SCK":14}],
    ["lilygo_t_display","esp32",["LilyGo T-Display","lilygo_t_display"],{"TX":1,"RX":3,"SDA":21,"SCL":22,"SS":5,"MOSI":23,"MISO":19,"SCK":18,"A0":36,"A3":39,"A4":32,"A5":33,"A6":34,"A7":35,"A10":4,"A11":0,"A12":2,"A13":15,"A14":13,"A15":12,"A16":14,"A17":27,"A18":25,"A19":26}],
    ["lilygo_t_display_s3","esp32s3",["LilyGo T-Display-S3","lilygo_t_display_s3"],{"TX":43,"RX":44,"SDA":18,"SCL":17,"SS":10,"MOSI":11,"MISO":13,"SCK":12,"A0":1,"A1":2,"A2":3,"A9":10,"A10":11,"A11":12,"A12":13,"A15":16,"A16":17,"A17":18}],
    ["lilygo_t_eth_lite","esp32s3",["LilyGo T-ETH-Lite","lilygo_t_eth_lite"],{"TX":43,"RX":44,"SDA":15,"SCL":16,"SS":4,"MISO":5,"MOSI":6,"SCK":7,"A2":3,"A3":4,"A4":5,"A5":6,"A6":7,"A7":8}],
    ["lilygo_tdeck","esp32s3",["LilyGo T-Deck","lilygo_tdeck"],{"TX":43,"RX":44,"SDA":18,"SCL":8,"SS":39,"MOSI":41,"MISO":38,"SCK":40}],
    ["lilygo_tlora_pager","esp32s3",["LilyGo-T-LoRa-Pager","tlora_pager"],{"TX":43,"RX":44,"SDA":3,"SCL":2,"SS":21,"MOSI":34,"MISO":33,"SCK":35}],
    ["lilygo_twatch_s3","esp32s3",["LilyGo T-Watch-S3","twatchs3"],{"TX":42,"RX":41,"SDA":10,"SCL":11,"SS":5,"MOSI":1,"MISO":4,"SCK":3}],
    ["lilygo_twatch_ultra","esp32s3",["LilyGo T-Watch-Ultra","twatch_ultra"],{"TX":43,"RX":44,"SDA":3,"SCL":2,"SS":21,"MOSI":34,"MISO":33,"SCK":35}],
    ["lionbit","esp32",["Lion:Bit Dev Board","lionbit"],{"LED_BUILTIN":0,"TX":1,"RX":3,"D0":3,"D1":1,"D2":9,"D3":10,"D4":16,"D5":17,"D6":21,"D7":22,"D8":5,"D10":19,"A0":12,"A1":14,"A3":35,"A4":15,"A5":13,"SDA":21,"SCL":22,"MOSI":13,"MISO":12,"SCK":14,"SS":15}],
    ["lionbits3","esp32s3",["Lion:Bit S3 STEM Dev Board","lionbits3"],{"LED_BUILTIN":0,"TX":1,"RX":3,"D0":3,"D1":1,"D2":9,"D3":10,"D4":11,"D5":12,"D6":13,"D7":14,"D8":15,"D9":16,"D10":17,"D11":18,"D12":8,"D13":39,"D14":40,"D15":41,"D16":48,"D17":21,"A0":2,"A1":1,"A2":3,"A3":4,"A4":5,"A5":6,"A6":7,"SDA":40,"SCL":41,"MOSI":35,"MISO":37,"SCK":36,"SS":34}],
    ["lolin32","esp32",["WEMOS LOLIN32","lolin32"],{"LED_BUILTIN":5,"TX":1,"RX":3,"SDA":21,"SCL":22,"SS":5,"MOSI":23,"MISO":19,"SCK":18,"A0":36,"A3":39,"A4":32,"A5":33,"A6":34,"A7":35,"A10":4,"A11":0,"A12":2,"A13":15,"A14":13,"A15":12,"A16":14,"A17":27,"A18":25,"A19":26}],
    ["lolin32-lite","esp32",["WEMOS LOLIN32 Lite","lolin32-lite"],{"TX":1,"RX":3,"LED_BUILTIN":22,"SDA":19,"SCL":23,"SS":5,"MOSI":23,"MISO":19,"SCK":18,"A0":36,"A3":39,"A4":32,"A5":33,"A6":34,"A7":35,"A10":4,"A11":0,"A12":2,"A13":15,"A14":13,"A15":12,"A16":14,"A17":27,"A18":25,"A19":26}],
    ["lolin_c3_mini","esp32c3",["LOLIN C3 Mini","lolin_c3_mini"],{"TX":21,"RX":20,"SDA":8,"SCL":10,"SS":5,"MOSI":4,"MISO":3,"SCK":2,"A0":0,"A1":1,"A2":2,"A3":3,"A4":4,"A5":5}],
    ["lolin_c3_pico","esp32c3",["LOLIN C3 Pico","lolin_c3_pico"],{"TX":21,"RX":20,"SDA":8,"SCL":10,"SCK":1,"MISO":0,"MOSI":4,"SS":5,"A0":0,"A1":1,"A2":2,"A3":3,"A4":4,"A5":5}],
    ["lolin_s2_mini","esp32s2",["LOLIN S2 Mini","lolin_s2_mini"],{"LED_BUILTIN":15,"TX":39,"RX":37,"SDA":33,"SCL":35,"SS":12,"MOSI":11,"MISO":9,"SCK":7,"A0":1,"A1":2,"A2":3,"A3":4,"A4":5,"A5":6,"A6":7,"A7":8,"A8":9,"A9":10,"A10":11,"A11":12,"A12":13,"A13":14,"A14":15,"A15":16,"A16":17,"A17":18,"A18":19,"A19":20}],
    ["lolin_s2_pico","esp32s2",["LOLIN S2 PICO","lolin_s2_pico"],{"LED_BUILTIN":10,"TX":38,"RX":33,"SDA":8,"SCL":9,"SS":34,"MOSI":35,"MISO":37,"SCK":36,"A0":1,"A1":2,"A2":3,"A3":4,"A4":5,"A5":6,"A6":7,"A7":8,"A8":9,"A9":10,"A10":11,"A11":12,"A12":13,"A13":14,"A14":15,"A15":16,"A16":17,"A17":18,"A18":19,"A19":20}],
    ["lolin_s3","esp32s3",["LOLIN S3","lolin_s3"],{"TX":43,"RX":44,"SDA":42,"SCL":41,"SS":10,"MOSI":11,"MISO":13,"SCK":12,"A0":1,"A1":2,"A2":3,"A3":4,"A4":5,"A5":6,"A6":7,"A7":8,"A8":9,"A9":10,"A10":11,"A11":12,"A12":13,"A13":14,"A14":15,"A15":16,"A16":17,"A17":18}],
    ["lolin_s3_mini","esp32s3",["LOLIN S3 Mini","lolin_s3_mini"],{"TX":43,"RX":44,"SDA":35,"SCL":36,"SS":10,"MOSI":11,"MISO":13,"SCK":12,"A0":1,"A1":2,"A2":3,"A3":4,"A4":5,"A5":6,"A6":7,"A7":8,"A8":9,"A9":10,"A10":11,"A11":12,"A12":13,"A13":14,"A14":15,"A15":16,"A16":17,"A17":18}],
    ["lolin_s3_mini_pro","esp32s3",["LOLIN S3 Mini Pro","lolin_s3_mini_pro"],{"TX":43,"RX":44,"SDA":12,"SCL":11,"SS":37,"MOSI":38,"MISO":39,"SCK":40,"A0":1,"A1":2,"A2":3,"A3":4,"A4":5,"A5":6,"A6":7,"A7":8,"A8":9,"A9":10,"A10":11,"A11":12,"A12":13,"A13":14,"A14":15,"A15":16,"A16":17,"A17":18}],
    ["lolin_s3_pro","esp32s3",["LOLIN S3 Pro","lolin_s3_pro"],{"TX":43,"RX":44,"SDA":9,"SCL":10,"SS":0,"MOSI":11,"MISO":13,"SCK":12,"A0":1,"A1":2,"A2":3,"A3":4,"A4":5,"A5":6,"A6":7,"A7":8,"A8":9,"A9":10,"A10":11,"A11":12,"A12":13,"A13":14,"A14":15,"A15":16,"A16":17,"A17":18}],
    ["lopy","esp32",["LoPy","lopy"],{"TX":1,"RX":3,"SDA":12,"SCL":13,"SS":17,"MOSI":22,"MISO":37,"SCK":13,"A0":36,"A1":37,"A2":38,"A3":39,"A4":32,"A5":33,"A6":34,"A7":35,"A10":4,"A11":0,"A12":2,"A13":15,"A14":13,"A15":12,"A16":14,"A17":27,"A18":25,"A19":26}],
    ["lopy4","esp32",["LoPy4","lopy4"],{"TX":1,"RX":3,"SDA":12,"SCL":13,"SS":18,"MOSI":22,"MISO":37,"SCK":13,"A0":36,"A1":37,"A2":38,"A3":39,"A4":32,"A5":33,"A6":34,"A7":35,"A10":4,"A11":0,"A12":2,"A13":15,"A14":13,"A15":12,"A16":14,"A17":27,"A18":25,"A19":26}],
    ["m5stack_atom","esp32",["M5Atom","m5stack_atom"],{"TX":1,"RX":3,"SDA":26,"SCL":32,"SS":19,"MOSI":33,"MISO":23,"SCK":22}],
    ["m5stack_atoms3","esp32s3",["M5AtomS3","m5stack_atoms3"],{"TX":43,"RX":44,"SDA":38,"SCL":39,"SS":15,"MOSI":21,"SCK":17}],
    ["m5stack_capsule","esp32s3",["M5Capsule","m5stack_capsule"],{"TX":43,"RX":44,"SDA":13,"SCL":15,"SS":11,"MOSI":12,"MISO":39,"SCK":14}],
    ["m5stack_cardputer","esp32s3",["M5Cardputer","m5stack_cardputer"],{"TX":43,"RX":44,"SDA":13,"SCL":15,"SS":12,"MOSI":14,"MISO":39,"SCK":40}],
    ["m5stack_core","esp32",["M5Core","m5stack_core"],{"TX":1,"RX":3,"SDA":21,"SCL":22,"SS":5,"MOSI":23,"MISO":19,"SCK":18}],
    ["m5stack_core2","esp32",["M5Core2","m5stack_core2"],{"TX":1,"RX":3,"SDA":32,"SCL":33,"SS":5,"MOSI":23,"MISO":38,"SCK":18}],
    ["m5stack_coreink","esp32",["M5CoreInk","m5stack_coreink"],{"TX":1,"RX":3,"SDA":32,"SCL":33,"SS":9,"MOSI":23,"MISO":34,"SCK":18}],
    ["m5stack_cores3","esp32s3",["M5CoreS3","m5stack_cores3"],{"TX":43,"RX":44,"SDA":12,"SCL":11,"SS":15,"MOSI":37,"MISO":35,"SCK":36}],
    ["m5stack_dial","esp32s3",["M5Dial","m5stack_dial"],{"TX":43,"RX":44,"SDA":13,"SCL":15,"SS":12,"MOSI":14,"MISO":39,"SCK":40}],
    ["m5stack_dinmeter","esp32s3",["M5DinMeter","m5stack_dinmeter"],{"TX":43,"RX":44,"SDA":13,"SCL":15,"SS":12,"MOSI":14,"MISO":39,"SCK":40}],
    ["m5stack_fire","esp32",["M5Fire","m5stack_fire"],{"TX":1,"RX":3,"SDA":21,"SCL":22,"SS":4,"MOSI":23,"MISO":19,"SCK":18}],
    ["m5stack_nanoc6","esp32c6",["M5NanoC6","m5stack_nanoc6"],{"LED_BUILTIN":7,"TX":16,"RX":17,"SDA":2,"SCL":1,"SS":4,"MOSI":5,"MISO":6,"SCK":8,"A1":1,"A2":2,"A3":3,"D1":1,"D2":2,"D3":3,"D4":7,"D5":8,"D6":9}],
    ["m5stack_paper","esp32",["M5Paper","m5stack_paper"],{"TX":1,"RX":3,"SDA":25,"SCL":32,"SS":15,"MOSI":12,"MISO":13,"SCK":14}],
    ["m5stack_poe_cam","esp32",["M5PoECAM","m5stack_poe_cam"],{"TX":1,"RX":3,"SDA":25,"SCL":33}],
    ["m5stack_stamp_c3","esp32c3",["M5StampC3","m5stack_stamp_c3"],{"TX":21,"RX":20,"SDA":8,"SCL":9,"SS":7,"MOSI":6,"MISO":5,"SCK":4,"A0":0,"A1":1,"A2":2,"A3":3,"A4":4,"A5":5}],
    ["m5stack_stamp_pico","esp32",["M5StampPico","m5stack_stamp_pico"],{"TX":1,"RX":3,"SDA":21,"SCL":22,"SS":19,"MOSI":26,"MISO":36,"SCK":18}],
    ["m5stack_stamp_s3","esp32s3",["M5StampS3","m5stack_stamp_s3"],{"TX":43,"RX":44,"SDA":13,"SCL":15}],
    ["m5stack_station","esp32",["M5Station","m5stack_station"],{"TX":1,"RX":3,"SDA":32,"SCL":33,"SS":5,"MOSI":23,"SCK":18}],
    ["m5stack_stickc","esp32",["M5StickC","m5stack_stickc"],{"TX":1,"RX":3,"SDA":32,"SCL":33,"SS":5,"MOSI":15,"MISO":36,"SCK":13}],
    ["m5stack_stickc_plus","esp32",["M5StickCPlus","m5stack_stickc_plus"],{"TX":1,"RX":3,"SDA":32,"SCL":33,"SS":5,"MOSI":15,"MISO":36,"SCK":13}],
    ["m5stack_stickc_plus2","esp32",["M5StickCPlus2","m5stack_stickc_plus2"],{"TX":1,"RX":3,"SDA":32,"SCL":33,"SS":5,"MOSI":15,"MISO":36,"SCK":13}],
    ["m5stack_tab5","esp32p4",["M5Tab5","m5stack_tab5"],{"TX":37,"RX":38,"SDA":53,"SCL":54,"SS":26,"MOSI":32,"MISO":33,"SCK":36,"A0":16,"A1":17,"A2":18,"A3":19,"A4":20,"A5":21,"A6":22,"A7":23,"A8":49,"A9":50,"A10":51,"A11":52,"A12":53,"A13":54}],
    ["m5stack_timer_cam","esp32",["M5TimerCAM","m5stack_timer_cam"],{"LED_BUILTIN":2,"TX":1,"RX":3,"SDA":4,"SCL":13,"SS":5,"MOSI":23,"MISO":19,"SCK":18}],
    ["m5stack_tough","esp32",["M5Tough","m5stack_tough"],{"TX":1,"RX":3,"SDA":32,"SCL":33,"SS":5,"MOSI":23,"MISO":38,"SCK":18}],
    ["m5stack_unit_cam","esp32",["M5UnitCAM","m5stack_unit_cam"],{"LED_BUILTIN":4,"TX":1,"RX":3,"SDA":17,"SCL":16,"SS":5,"MOSI":23,"MISO":19,"SCK":18}],
    ["m5stack_unit_cams3","esp32s3",["M5UnitCAMS3","m5stack_unit_cams3"],{"TX":43,"RX":44,"SDA":13,"SCL":15}],
    ["magicbit","esp32",["MagicBit","magicbit"],{"TX":1,"RX":3,"SDA":21,"SCL":22,"SS":5,"MOSI":23,"MISO":19,"SCK":18,"A0":36,"A3":39,"A4":32,"A5":33,"A6":34,"A7":35,"A10":4,"A11":0,"A12":2,"A13":15,"A14":13,"A15":12,"A16":14,"A17":27,"A18":25,"A19":26,"LED_BUILTIN":16}],
    ["makergo_c3_supermini","esp32c3",["MakerGO ESP32 C3 SuperMini","makergo_c3_supermini"],{"LED_BUILTIN":8,"TX":21,"RX":20,"SDA":8,"SCL":9,"SS":7,"MOSI":6,"MISO":5,"SCK":4,"A0":0,"A1":1,"A2":2,"A3":3,"A4":4,"A5":5}],
    ["makergo_c6_supermini","esp32c6",["MakerGO ESP32 C6 SuperMini","makergo_c6_supermini"],{"LED_BUILTIN":15,"TX":16,"RX":17,"SDA":20,"SCL":19,"SS":4,"MOSI":5,"MISO":6,"SCK":7,"A0":0,"A1":1,"A2":2,"A3":3,"A4":4,"A5":5,"A6":6,"D0":0,"D1":1,"D2":2,"D3":3,"D4":4,"D5":5,"D6":6,"D7":7,"D8":8,"D9":9,"D10":14,"D11":18,"D12":19,"D13":15,"D14":20,"D15":12,"D16":16,"D17":17,"D18":13,"D19":21,"D20":22,"D21":23}],
    ["mannanauta","esp32s3",["mannaNAUTA","mannanauta"],{"TX":43,"RX":44,"SDA":5,"SCL":4,"SS":10,"MOSI":11,"MISO":13,"SCK":12,"A0":1,"A1":2,"A2":3,"A3":4,"A4":5,"A5":6,"A6":7,"A7":8,"A8":9,"A9":10,"A10":11,"A11":12,"A12":13,"A13":14,"A14":15,"A15":16,"A16":17,"A17":18,"A18":19,"A19":20}],
    ["mant1s","esp32",["Silicognition ManT1S","mant1s"],{"TX":1,"RX":3,"SCL":32,"SDA":33,"SS":15,"MOSI":13,"MISO":12,"SCK":14,"A0":36,"A1":37,"A2":38,"A3":39,"A6":34,"A7":35}],
    ["metro_esp-32","esp32",["Metro ESP-32","metro_esp-32"],{"LED_BUILTIN":2,"SDA":21,"SCL":22,"SS":5,"MOSI":23,"MISO":19,"SCK":18}],
    ["mgbot-iotik32a","esp32",["MGBOT IOTIK 32A","mgbot-iotik32a"],{"LED_BUILTIN":4,"TX":1,"RX":3,"SDA":21,"SCL":22,"SS":5,"MOSI":23,"MISO":19,"SCK":18,"A0":36,"A3":39,"A4":32,"A5":33,"A6":34,"A7":35,"A10":4,"A11":0,"A12":2,"A13":15,"A14":13,"A15":12,"A16":14,"A17":27,"A18":25,"A19":26}],
    ["mgbot-iotik32b","esp32",["MGBOT IOTIK 32B","mgbot-iotik32b"],{"LED_BUILTIN":18,"TX":1,"RX":3,"SDA":21,"SCL":22,"SS":5,"MOSI":23,"MISO":19,"SCK":18,"A0":36,"A3":39,"A4":32,"A5":33,"A6":34,"A7":35,"A10":4,"A11":0,"A12":2,"A13":15,"A14":13,"A15":12,"A16":14,"A17":27,"A18":25,"A19":26}],
    ["mhetesp32devkit","esp32",["MH ET LIVE ESP32DevKIT","mhetesp32devkit"],{"LED_BUILTIN":2,"TX":1,"RX":3,"SDA":21,"SCL":22,"SS":5,"MOSI":23,"MISO":19,"SCK":18,"A0":36,"A3":39,"A4":32,"A5":33,"A6":34,"A7":35,"A10":4,"A11":0,"A12":2,"A13":15,"A14":13,"A15":12,"A16":14,"A17":27,"A18":25,"A19":26}],
    ["mhetesp32minikit","esp32",["MH ET LIVE ESP32MiniKit","mhetesp32minikit"],{"LED_BUILTIN":2,"TX":1,"RX":3,"SDA":21,"SCL":22,"SS":5,"MOSI":23,"MISO":19,"SCK":18,"A0":36,"A3":39,"A4":32,"A5":33,"A6":34,"A7":35,"A10":4,"A11":0,"A12":2,"A13":15,"A14":13,"A15":12,"A16":14,"A17":27,"A18":25,"A19":26}],
    ["micro_s2","esp32s2",["microS2","micros2"],{"TX":43,"RX":44,"SDA":8,"SCL":9,"SS":34,"MOSI":35,"MISO":37,"SCK":36,"A0":1,"A1":2,"A2":3,"A3":4,"A4":5,"A5":6,"A6":7,"A7":8,"A8":9,"A9":10,"A10":11,"A11":12,"A12":13,"A13":14,"A14":15,"A15":16,"A16":17,"A17":18,"A18":19,"A19":20,"LED_BUILTIN":21}],
    ["mpython","esp32",["Labplus mPython","mPython"],{"TX":1,"RX":3,"SDA":23,"SCL":22,"SS":5,"MOSI":23,"MISO":19,"SCK":18,"A0":36,"A3":39,"A4":32,"A5":33,"A6":34,"A7":35,"A10":4,"A11":0,"A12":2,"A13":15,"A14":13,"A15":12,"A16":14,"A17":27,"A18":25,"A19":26}],
    ["namino_arancio","esp32s3",["Namino Arancio","namino_arancio"],{"SS":10,"MOSI":11,"MISO":13,"SCK":12,"TX":17,"RX":18,"SDA":1,"SCL":0,"A0":1,"A1":2,"A2":3,"A3":4,"A4":5,"A5":6,"A6":7,"A7":8,"A8":11,"A9":12,"A10":13,"A11":14,"A12":15,"A13":16,"A14":17,"A15":18}],
    ["namino_bianco","esp32s3",["Namino Bianco","namino_bianco"],{"SS":48,"MOSI":11,"MISO":13,"SCK":12,"TX":17,"RX":18,"SDA":1,"SCL":2,"A0":3,"A1":4,"A2":5,"A3":6,"A4":7,"A5":15,"A6":0,"A7":0,"A8":0,"A9":0,"A10":0,"A11":0,"A12":0,"A13":0,"A14":0,"A15":0}],
    ["namino_rosso","esp32s3",["Namino Rosso","namino_rosso"],{"SS":10,"MOSI":11,"MISO":13,"SCK":12,"TX":17,"RX":18,"SDA":1,"SCL":0,"A0":1,"A1":2,"A2":3,"A3":4,"A4":5,"A5":6,"A6":7,"A7":8,"A8":11,"A9":12,"A10":13,"A11":14,"A12":15,"A13":16,"A14":17,"A15":18}],
    ["nano32","esp32",["Nano32","nano32"],{"LED_BUILTIN":16,"TX":1,"RX":3,"SDA":21,"SCL":22,"SS":5,"MOSI":23,"MISO":19,"SCK":18,"A0":36,"A3":39,"A4":32,"A5":33,"A6":34,"A7":35,"A10":4,"A11":0,"A12":2,"A13":15,"A14":13,"A15":12,"A16":14,"A17":27,"A18":25,"A19":26}],
    ["nina_w10","esp32",["u-blox NINA-W10 series (ESP32)","nina_w10"],{"TX":1,"RX":3,"SDA":12,"SCL":13,"SS":5,"MOSI":23,"MISO":19,"SCK":18,"A0":36,"A3":39,"A4":32,"A5":33,"A6":34,"A7":35,"A10":4,"A11":0,"A12":2,"A13":15,"A14":13,"A15":12,"A16":14,"A17":27,"A18":25,"A19":26,"D0":3,"D1":1,"D2":26,"D3":25,"D4":35,"D5":27,"D6":22,"D7":0,"D8":15,"D9":14,"D10":5,"D11":19,"D12":23,"D13":18,"D14":13,"D15":12,"D16":32,"D17":33,"D18":21,"D19":34,"D20":36,"D21":39}],
    ["node32s","esp32",["Node32s","node32s"],{"LED_BUILTIN":2,"TX":1,"RX":3,"SDA":21,"SCL":22,"SS":5,"MOSI":23,"MISO":19,"SCK":18,"A0":36,"A3":39,"A4":32,"A5":33,"A6":34,"A7":35,"A10":4,"A11":0,"A12":2,"A13":15,"A14":13,"A15":12,"A16":14,"A17":27,"A18":25,"A19":26}],
    ["nodemcu-32s","esp32",["NodeMCU-32S","nodemcu-32s"],{"LED_BUILTIN":2,"TX":1,"RX":3,"SDA":21,"SCL":22,"SS":5,"MOSI":23,"MISO":19,"SCK":18,"A0":36,"A3":39,"A4":32,"A5":33,"A6":34,"A7":35,"A10":4,"A11":0,"A12":2,"A13":15,"A14":13,"A15":12,"A16":14,"A17":27,"A18":25,"A19":26}],
    ["nologo_esp32c3_super_mini","esp32c3",["Nologo ESP32C3 Super Mini","nologo_esp32c3_super_mini"],{"LED_BUILTIN":8,"TX":21,"RX":20,"SDA":8,"SCL":9,"SS":7,"MOSI":6,"MISO":5,"SCK":4,"A0":0,"A1":1,"A2":2,"A3":3,"A4":4,"A5":5}],
    ["nologo_esp32s3_pico","esp32s3",["Nologo ESP32S3 Pico","nologo_esp32s3_pico"],{"LED_BUILTIN":21,"A0":1,"A1":2,"A2":3,"A3":4,"A4":5,"A5":6,"A6":7,"A7":8,"A8":9,"A9":10}],
    ["nora_w10","esp32s3",["u-blox NORA-W10 series (ESP32-S3)","nora_w10"],{"TX":43,"RX":44,"LED_BUILTIN":8,"SS":34,"MOSI":35,"MISO":37,"SCK":36,"A0":11,"A1":12,"A2":13,"A3":5,"A4":15,"A5":16,"D0":44,"D1":43,"D2":46,"D3":4,"D4":3,"D5":2,"D6":14,"D7":10,"D8":33,"D9":38,"D10":34,"D11":35,"D12":37,"D13":36,"D14":45,"D15":6,"D16":1,"D17":7,"D18":47,"D19":48,"SDA":18,"SCL":17}],
    ["odroid_esp32","esp32",["ODROID ESP32","odroid_esp32"],{"LED_BUILTIN":2,"TX":1,"RX":3,"SDA":15,"SCL":4,"SS":22,"MOSI":23,"MISO":19,"SCK":18}],
    ["onehorse32dev","esp32",["Onehorse ESP32 Dev Module","onehorse32dev"],{"LED_BUILTIN":5,"TX":1,"RX":3,"SDA":21,"SCL":22,"SS":5,"MOSI":23,"MISO":19,"SCK":18,"A0":36,"A1":37,"A2":38,"A3":39,"A6":34,"A7":35,"A10":4,"A11":0,"A12":2,"A13":15,"A14":13,"A15":12,"A16":14,"A17":27,"A18":25,"A19":26}],
    ["openkb","esp32",["INEX OpenKB","OpenKB"],{"LED_BUILTIN":16,"TX":1,"RX":3,"SDA":21,"SCL":22,"SS":5,"MOSI":23,"MISO":19,"SCK":18,"A0":36,"A3":39,"A4":32,"A5":33,"A6":34,"A7":35,"A10":4,"A11":0,"A12":2,"A13":15,"A14":13,"A15":12,"A16":14,"A17":27,"A18":25,"A19":26}],
    ["oroca_edubot","esp32",["OROCA EduBot","oroca_edubot"],{"LED_BUILTIN":13,"TX":17,"RX":16,"SDA":23,"SCL":22,"SS":2,"MOSI":18,"MISO":19,"SCK":5,"A0":34,"A1":39,"A2":36,"A3":33,"D0":4,"D1":16,"D2":17,"D3":22,"D4":23,"D5":5,"D6":18,"D7":19,"D8":33}],
    ["ozobot_drvkit","esp32s3",["Ozobot DRVKit","ozobot_drvkit"],{"D0":35,"D1":36,"D2":37,"D3":38,"D4":45,"D5":46,"D6":39,"D7":40,"D8":41,"D9":42,"D10":18,"D11":17,"D12":21,"D13":33,"D14":34,"D15":12,"D16":11,"D17":13,"D18":47,"D19":48,"D20":14,"D21":43,"D22":44,"D23":0,"A0":1,"A1":2,"A2":3,"A3":4,"A4":5,"A5":6,"A6":7,"A7":8,"A8":9,"A9":10,"TX":43,"RX":44,"SS":34,"MOSI":11,"MISO":13,"SCK":12,"SDA":47,"SCL":48}],
    ["pandabyte_x32","esp32",["PandaByte x32 - ESP32","pandabyte_x32"],{"LED_BUILTIN":2,"TX":1,"RX":3,"SDA":21,"SCL":22,"SS":5,"MOSI":23,"MISO":19,"SCK":18,"A0":36,"A3":39,"A4":32,"A5":33,"A6":34,"A7":35,"A10":4,"A11":0,"A12":2,"A13":15,"A14":13,"A15":12,"A16":14,"A17":27,"A18":25,"A19":26}],
    ["pandabyte_xc3m","esp32c3",["Pandabyte xC3m - ESP32C3","pandabyte_xc3m"],{"LED_BUILTIN":5,"TX":21,"RX":20,"SDA":1,"SCL":0,"SS":3,"MOSI":6,"MISO":5,"SCK":4,"A0":0,"A1":1,"A2":2,"A3":3,"A4":4,"D0":0,"D1":1,"D2":2,"D3":3,"D4":4,"D5":5,"D6":6,"D7":7,"D8":8,"D9":9,"D10":10,"D18":18,"D19":19}],
    ["pandabyte_xc5","esp32c5",["Pandabyte xC5 - ESP32C5","pandabyte_xc5"],{"LED_BUILTIN":23,"TX":11,"RX":12,"SDA":0,"SCL":1,"SS":6,"MOSI":8,"MISO":9,"SCK":10,"A0":1,"A1":2,"A2":3,"A3":4,"A4":5,"A5":6}],
    ["pandabyte_xc6","esp32c6",["PandaByte xC6 - ESP32C6","pandabyte_xc6"],{"LED_BUILTIN":3,"TX":16,"RX":17,"SDA":23,"SCL":22,"SS":18,"MOSI":19,"MISO":20,"SCK":21,"A0":0,"A1":1,"A2":2,"A3":3,"A4":4,"A5":5,"A6":6}],
    ["pandabyte_xs3","esp32s3",["PandaByte xS3 - ESP32S3","pandabyte_xs3"],{"LED_BUILTIN":2,"TX":43,"RX":44,"SDA":8,"SCL":9,"SS":10,"MOSI":11,"MISO":13,"SCK":12,"A0":1,"A1":2,"A2":3,"A3":4,"A4":5,"A5":6,"A6":7,"A7":8,"A8":9,"A9":10,"A10":11,"A11":12,"A12":13,"A13":14,"A14":15,"A15":16,"A16":17,"A17":18,"A18":19,"A19":20}],
    ["pcbcupid_cypher","esp32s3",["Pcbcupid Cypher","pcbcupid_cypher"],{"LED_BUILTIN":1,"TX":21,"RX":22,"SDA":4,"SCL":5,"SS":16,"MOSI":11,"SCK":12,"A1":1,"A2":2,"A3":3,"D0":0}],
    ["pcbcupid_glyph_c5","esp32c5",["Pcbcupid GLYPH C5","pcbcupid_glyph_c5"],{"LED_BUILTIN":0,"TX":11,"RX":12,"SDA":4,"SCL":5,"SS":10,"MOSI":24,"MISO":25,"SCK":23,"A1":1,"A2":2,"A3":3,"A6":6,"D0":0,"D7":7,"D8":8,"D9":9,"D10":10,"D15":15,"D26":26,"D27":27,"D28":28}],
    ["pcbcupid_glyph_s3","esp32s3",["Pcbcupid GLYPH S3","Pcbcupid_GLYPH_S3"],{"LED_BUILTIN":21,"TX":43,"RX":44,"SDA":4,"SCL":5,"SS":10,"MOSI":36,"MISO":37,"SCK":35,"A1":1,"A2":2,"A6":6,"A7":7,"A8":8,"A9":9,"A10":10,"D1":1,"D2":2,"D4":4,"D5":5,"D6":6,"D7":7,"D8":8,"D9":9,"D10":10,"D13":13,"D14":14,"D15":15,"D16":16,"D17":17,"D18":18,"D35":35,"D36":36,"D37":37,"D43":43,"D44":44}],
    ["pcbcupid_glyph_s3_psram","esp32s3",["Pcbcupid GLYPH S3 PSRAM","Pcbcupid_GLYPH_S3_PSRAM"],{"LED_BUILTIN":21,"TX":43,"RX":44,"SDA":4,"SCL":5,"SS":10,"MOSI":36,"MISO":37,"SCK":35,"A1":1,"A2":2,"A6":6,"A7":7,"A8":8,"A9":9,"A10":10,"D1":1,"D2":2,"D4":4,"D5":5,"D6":6,"D7":7,"D8":8,"D9":9,"D10":10,"D13":13,"D14":14,"D15":15,"D16":16,"D17":17,"D18":18,"D35":35,"D36":36,"D37":37,"D43":43,"D44":44}],
    ["pcbcupid_s3_lucid","esp32s3",["Pcbcupid GLYPH S3 Lucid","pcbcupid_s3_lucid"],{"LED_BUILTIN":33,"TX":43,"RX":44,"SDA":4,"SCL":5,"SS":10,"MOSI":36,"MISO":37,"SCK":35,"A1":1,"A2":2,"A6":6,"A7":7,"A8":8,"A9":9,"A10":10,"D1":1,"D2":2,"D4":4,"D5":5,"D6":6,"D7":7,"D8":8,"D9":9,"D10":10,"D13":13,"D14":14,"D15":15,"D16":16,"D17":17,"D18":18,"D35":35,"D36":36,"D37":37,"D43":43,"D44":44}],
    ["pico32","esp32",["ESP32 PICO-D4","pico32","turta_iot_node","kits-edu","Turta IoT Node","KITS ESP32 EDU"],{"TX":1,"RX":3,"SDA":21,"SCL":22,"SS":5,"MOSI":23,"MISO":19,"SCK":18,"A0":36,"A3":39,"A4":32,"A5":33,"A6":34,"A7":35,"A10":4,"A11":0,"A12":2,"A13":15,"A14":13,"A15":12,"A16":14,"A17":27,"A18":25,"A19":26}],
    ["piranha_esp-32","esp32",["Piranha ESP-32","piranha_esp-32"],{"LED_BUILTIN":2,"TX":1,"RX":3,"SDA":21,"SCL":22,"SS":5,"MOSI":23,"MISO":19,"SCK":18,"A11":0,"A13":15,"A14":13,"A15":12,"A16":14,"A18":25,"A19":26}],
    ["pocket_32","esp32",["Dongsen Tech Pocket 32","pocket_32","WeMosBat","WeMos WiFi&Bluetooth Battery"],{"LED_BUILTIN":16,"TX":1,"RX":3,"SDA":21,"SCL":22,"SS":5,"MOSI":23,"MISO":19,"SCK":18,"A0":36,"A3":39,"A4":32,"A5":33,"A6":34,"A7":35,"A10":4,"A11":0,"A12":2,"A13":15,"A14":13,"A15":12,"A16":14,"A17":27,"A18":25,"A19":26}],
    ["quantum","esp32",["Noduino Quantum","quantum"],{"TX":1,"RX":3,"SDA":21,"SCL":22,"SS":5,"MOSI":23,"MISO":19,"SCK":18,"A0":36,"A3":39,"A4":32,"A5":33,"A6":34,"A7":35,"A10":4,"A11":0,"A12":2,"A13":15,"A14":13,"A15":12,"A16":14,"A17":27,"A18":25,"A19":26}],
    ["raiden_s01","esp32s3",["Raiden S0-1","raiden_s01"],{"LED_BUILTIN":48,"TX":43,"RX":44,"SDA":8,"SCL":9,"SS":10,"MOSI":11,"MISO":13,"SCK":12,"A0":1,"A1":2,"A2":3,"A3":4,"A4":5,"A5":6,"A6":7,"A7":8,"A8":9,"A9":10,"A10":11,"A11":12,"A12":13,"A13":14}],
    ["rakwireless_rak3112","esp32s3",["RAKwireless RAK3112","rakwireless_rak3112"],{"LED_BUILTIN":46,"TX":43,"RX":44,"SDA":9,"SCL":40,"SS":12,"MOSI":11,"MISO":10,"SCK":13}],
    ["redpill_esp32s3","esp32s3",["RedPill(+) ESP32-S3","redpill_esp32s3"],{"TX":43,"RX":44,"SDA":8,"SCL":9,"SS":15,"MOSI":16,"MISO":17,"SCK":18,"A0":1,"A1":2,"A2":3,"A3":4,"A4":5,"A5":6,"A6":7,"A7":8,"A8":9,"A9":10,"A10":11,"A11":12,"A12":13,"A13":14,"A14":15,"A15":16,"A16":17,"A17":18,"A18":19,"A19":20}],
    ["roboheart_hercules","esp32",["RoboHeart Hercules","roboheart_hercules"],{"LED_BUILTIN":13,"TX":35,"RX":34,"SDA":21,"SCL":22,"SS":5,"MOSI":23,"MISO":19,"SCK":18,"A0":36,"A3":39,"A4":32,"A5":33,"A6":34,"A7":35,"A10":4,"A11":0,"A12":2,"A13":15,"A14":13,"A15":12,"A16":14,"A17":27,"A18":25,"A19":26}],
    ["sensebox_eye","esp32s3",["senseBox MCU Eye","sensebox_eye"],{"LED_BUILTIN":45,"SDA":2,"SCL":1,"MOSI":38,"MISO":40,"SCK":39,"SS":41,"A14":14,"D14":14,"A48":48,"D48":48}],
    ["sensebox_mcu_esp32s2","esp32s2",["senseBox MCU-S2 ESP32-S2","sensebox_mcu_esp32s2"],{"SDA":39,"SCL":40,"SS":42,"MOSI":35,"SCK":36,"MISO":37,"A2":2,"A3":3,"A4":4,"A5":5,"A6":6,"A7":7,"D2":2,"D3":3,"D4":4,"D5":5,"D6":6,"D7":7,"TX":43,"RX":44}],
    ["soldered_nula_can_esp32s3","esp32s3",["Soldered NULA CAN ESP32S3","soldered_nula_can_esp32s3"],{"TX":43,"RX":44,"SDA":8,"SCL":9,"SS":10,"MOSI":11,"MISO":13,"SCK":12,"A3":4,"A4":5,"A5":6,"A6":7,"A7":8,"A8":9,"A9":10,"A10":11,"A11":12,"A12":13,"A13":14,"A18":19,"A19":20}],
    ["soldered_nula_deepsleep_esp32s3","esp32s3",["Soldered NULA DeepSleep ESP32S3","soldered_nula_deepsleep_esp32s3"],{"TX":43,"RX":44,"SDA":8,"SCL":9,"SS":10,"MOSI":11,"MISO":13,"SCK":12,"A3":4,"A4":5,"A5":6,"A6":7,"A7":8,"A8":9,"A9":10,"A10":11,"A11":12,"A12":13,"A13":14,"A18":19,"A19":20}],
    ["soldered_nula_dual_esp32c5","esp32c5",["Soldered NULA Dual ESP32C5","soldered_nula_dual_esp32c5"],{"TX":11,"RX":12,"SDA":4,"SCL":5,"SS":10,"MOSI":7,"MISO":2,"SCK":6,"A0":0,"A1":1,"A2":2,"A3":3,"A4":4,"A5":5,"A6":6,"A7":7,"A8":8,"A9":9,"A10":10,"A13":13,"A14":14,"A23":23,"A24":24,"A25":25,"A28":28}],
    ["soldered_nula_mini_esp32c6","esp32c6",["Soldered NULA Mini ESP32C6","soldered_nula_mini_esp32c6"],{"LED_BUILTIN":23,"TX":16,"RX":17,"SDA":6,"SCL":7,"SS":2,"MOSI":3,"MISO":4,"SCK":5,"A0":0,"A1":1,"A2":2,"A3":3,"A4":4,"A5":5,"A6":6}],
    ["sparkfun_esp32_iot_redboard","esp32",["SparkFun ESP32 IoT RedBoard","sparkfun_esp32_iot_redboard"],{"LED_BUILTIN":18,"TX":1,"RX":3,"SDA":21,"SCL":22,"SS":5,"MOSI":23,"MISO":19,"SCK":18,"A0":36,"A3":39,"A4":32,"A5":33,"A6":34,"A7":35,"A10":4,"A11":0,"A12":2,"A13":15,"A14":13,"A15":12,"A16":14,"A17":27,"A18":25,"A19":26}],
    ["sparkfun_esp32c5_thing_plus","esp32c5",["SparkFun ESP32-C5 Thing Plus","sparkfun_esp32c5_thing_plus"],{"TX":11,"RX":12,"SDA":23,"SCL":24,"SS":25,"MOSI":8,"MISO":9,"SCK":10,"A0":1,"A1":2,"A2":3,"A3":4,"A4":5,"A5":6}],
    ["sparkfun_esp32c6_qwiic_pocket","esp32c6",["SparkFun ESP32-C6 Qwiic Pocket","sparkfun_esp32c6_qwiic_pocket"],{"LED_BUILTIN":23,"TX":16,"RX":17,"SDA":6,"SCL":7,"SS":2,"MOSI":3,"MISO":4,"SCK":5,"A0":0,"A1":1,"A2":2,"A3":3,"A4":4,"A5":5,"A6":6}],
    ["sparkfun_esp32c6_thing_plus","esp32c6",["SparkFun ESP32-C6 Thing Plus","sparkfun_esp32c6_thing_plus"],{"TX":16,"RX":17,"SDA":6,"SCL":7,"SS":5,"MOSI":20,"MISO":21,"SCK":19,"A0":0,"A1":1,"A2":2,"A3":3,"A4":4,"A5":5,"A6":6}],
    ["sparkfun_esp32p4_iot_redboard_poe","esp32p4",["SparkFun IoT RedBoard - ESP32-P4 (PoE)","sparkfun_esp32p4_iot_redboard_poe"],{"TX":37,"RX":38,"SDA":26,"SCL":27,"SS":7,"MOSI":8,"MISO":10,"SCK":9,"D0":38,"D1":37,"D2":11,"D3":0,"D4":1,"D5":2,"D6":3,"D7":4,"D8":5,"D9":6,"D10":7,"D11":8,"D12":10,"D13":9,"A0":54,"A1":53,"A2":52,"A3":51,"A4":50,"A5":49}],
    ["sparkfun_esp32p4_iot_redboard_wifi","esp32p4",["SparkFun IoT RedBoard - ESP32-P4 (WiFi/BLE)","sparkfun_esp32p4_iot_redboard_wifi"],{"TX":37,"RX":38,"SDA":26,"SCL":27,"SS":7,"MOSI":8,"MISO":10,"SCK":9,"D0":38,"D1":37,"D2":11,"D3":0,"D4":1,"D5":2,"D6":3,"D7":4,"D8":5,"D9":6,"D10":7,"D11":8,"D12":10,"D13":9,"A0":54,"A1":53,"A2":52,"A3":51,"A4":50,"A5":49}],
    ["sparkfun_esp32s3_thing_plus","esp32s3",["SparkFun ESP32-S3 Thing Plus","sparkfun_esp32s3_thing_plus"],{"LED_BUILTIN":46,"TX":43,"RX":44,"SS":10,"MISO":13,"MOSI":11,"SCK":12,"SCL":9,"SDA":8,"A0":10,"A1":14,"A2":15,"A3":16,"A4":17,"A5":18}],
    ["sparkfun_lora_gateway_1-channel","esp32",["SparkFun LoRa Gateway 1-Channel","sparkfun_lora_gateway_1-channel"],{"LED_BUILTIN":17,"TX":1,"RX":3,"SDA":21,"SCL":22,"SS":16,"MOSI":13,"MISO":12,"SCK":14,"A0":36,"A3":39,"A4":32,"A5":33,"A6":34,"A7":35,"A10":4,"A11":0,"A12":2,"A13":15,"A14":13,"A15":12,"A16":14,"A17":27,"A18":25,"A19":26}],
    ["sparkfun_pro_micro_esp32c3","esp32c3",["SparkFun Pro Micro - ESP32C3","sparkfun_pro_micro_esp32c3"],{"LED_BUILTIN":10,"TX":21,"RX":20,"A0":0,"A1":1,"A2":2,"A3":3,"A4":4,"D0":0,"D1":1,"D2":2,"D3":3,"D4":4,"D5":5,"D6":6,"D7":7,"D8":8,"D9":9,"D10":10,"SDA":5,"SCL":6,"SS":10,"MOSI":3,"MISO":1,"SCK":0}],
    ["tamc_termod_s3","esp32s3",["TAMC Termod S3","tamc_termod_s3"],{"TX":43,"RX":44,"SDA":8,"SCL":9,"SS":10,"MOSI":11,"MISO":13,"SCK":12,"A0":1,"A1":2,"A2":3,"A3":4,"A4":5,"A5":6,"A6":7,"A7":8,"A8":9,"A9":10,"A10":11,"A11":12,"A12":13,"A13":14,"A14":15,"A15":16,"A16":17,"A17":18,"A18":19,"A19":20}],
    ["tbeam","esp32",["T-Beam","t-beam"],{"LED_BUILTIN":14,"TX":1,"RX":3,"SDA":21,"SCL":22,"SS":18,"MOSI":27,"MISO":19,"SCK":5,"A0":36,"A3":39,"A4":32,"A5":33,"A6":34,"A7":35,"A10":4,"A11":0,"A12":2,"A14":13,"A16":14,"A18":25}],
    ["thingpulse_epulse_feather","esp32",["ThingPulse ePulse Feather","epulse_feather"],{"SDA":23,"SCL":22,"MOSI":18,"MISO":19,"SCK":5,"A0":26,"A1":25,"A2":34,"A3":39,"A4":36,"A5":4,"A6":14,"A7":32,"A8":15,"A9":33,"A10":27,"A11":12,"A12":13,"A13":35}],
    ["thingpulse_epulse_feather_c6","esp32c6",["ThingPulse ePulse Feather C6","epulse_feather_c6"],{"TX":16,"RX":17,"SDA":23,"SCL":22,"SS":18,"MOSI":19,"MISO":20,"SCK":21,"A0":0,"A1":1,"A2":2,"A3":3,"A4":4,"A5":5,"A6":6}],
    ["ttgo-lora32-v1","esp32",["TTGO LoRa32 V1","ttgo-lora32"],{"LED_BUILTIN":2,"TX":1,"RX":3,"SDA":21,"SCL":22,"SS":18,"MOSI":27,"MISO":19,"SCK":5,"A0":36,"A1":37,"A2":38,"A3":39,"A4":32,"A5":33,"A6":34,"A7":35,"A10":4,"A11":0,"A12":2,"A13":15,"A14":13,"A15":12,"A16":14,"A17":27,"A18":25,"A19":26}],
    ["ttgo-lora32-v2","esp32",["TTGO LoRa32 V2","ttgo-lora32"],{"LED_BUILTIN":22,"TX":1,"RX":3,"SDA":21,"SCL":22,"SS":18,"MOSI":27,"MISO":19,"SCK":5,"A0":36,"A1":37,"A2":38,"A3":39,"A4":32,"A5":33,"A6":34,"A7":35,"A10":4,"A11":0,"A12":2,"A13":15,"A14":13,"A15":12,"A16":14,"A17":27,"A18":25,"A19":26}],
    ["ttgo-lora32-v21new","esp32",["TTGO LoRa32 v21new","ttgo-lora32"],{"LED_BUILTIN":25,"TX":1,"RX":3,"SDA":21,"SCL":22,"SS":18,"MOSI":27,"MISO":19,"SCK":5,"A0":36,"A1":37,"A2":38,"A3":39,"A4":32,"A5":33,"A6":34,"A7":35,"A10":4,"A11":0,"A12":2,"A13":15,"A14":13,"A15":12,"A16":14,"A17":27,"A18":25,"A19":26}],
    ["ttgo-t-oi-plus","esp32c3",["TTGO T-OI PLUS RISC-V ESP32-C3","ttgo-t-oi-plus"],{"LED_BUILTIN":3,"TX":21,"RX":20,"SDA":19,"SCL":18,"SS":7,"MOSI":6,"MISO":5,"SCK":4,"A1":2,"A2":4,"A3":5}],
    ["ttgo-t1","esp32",["TTGO T1","ttgo-t1"],{"TX":1,"RX":3,"LED_BUILTIN":22,"SDA":21,"SCL":23,"SS":13,"MOSI":15,"MISO":2,"SCK":14,"A0":36,"A3":39,"A4":32,"A5":33,"A6":34,"A7":35,"A10":4,"A11":0,"A12":2,"A13":15,"A14":13,"A15":12,"A16":14,"A17":27,"A18":25,"A19":26}],
    ["ttgo-t7-v13-mini32","esp32",["TTGO T7 V1.3 Mini32","ttgo-t7-v13-mini32"],{"TX":1,"RX":3,"LED_BUILTIN":22,"SDA":21,"SCL":22,"SS":5,"MOSI":23,"MISO":19,"SCK":18,"A0":36,"A3":39,"A4":32,"A5":33,"A6":34,"A7":35,"A10":4,"A11":0,"A12":2,"A13":15,"A14":13,"A15":12,"A16":14,"A17":27,"A18":25,"A19":26}],
    ["ttgo-t7-v14-mini32","esp32",["TTGO T7 V1.4 Mini32","ttgo-t7-v14-mini32"],{"TX":1,"RX":3,"LED_BUILTIN":19,"SDA":21,"SCL":22,"SS":5,"MOSI":23,"MISO":19,"SCK":18,"A0":36,"A3":39,"A4":32,"A5":33,"A6":34,"A7":35,"A10":4,"A11":0,"A12":2,"A13":15,"A14":13,"A15":12,"A16":14,"A17":27,"A18":25,"A19":26}],
    ["twatch","esp32",["TTGO T-Watch","twatch"],{"TX":1,"RX":3,"SDA":21,"SCL":22,"SS":13,"MOSI":15,"MISO":2,"SCK":14}],
    ["twinaiot","esp32s3",["Twin AIoT Module","twinaiot"],{"LED_BUILTIN":35,"TX":39,"RX":40,"SDA":39,"SCL":40,"SS":1,"MOSI":2,"MISO":3,"SCK":4}],
    ["uPesy_edu_esp32","esp32",["uPesy EDU ESP32","uPesy_edu_esp32"],{"TX":1,"RX":3,"SDA":21,"SCL":22,"SS":5,"MOSI":23,"MISO":19,"SCK":18,"A0":33,"A1":32,"A2":35,"A3":34,"A4":36,"A5":39,"LED_BUILTIN":2,"D0":3,"D1":1,"D2":26,"D3":25,"D4":17,"D5":16,"D6":27,"D7":14,"D8":12,"D9":13,"D10":5,"D11":23,"D12":19,"D13":18}],
    ["uPesy_esp32_wroom_devkit","esp32",["uPesy ESP32 Wroom DevKit","uPesy_wroom"],{"LED_BUILTIN":2,"TX":1,"RX":3,"SDA":21,"SCL":22,"SS":5,"MOSI":23,"MISO":19,"SCK":18,"A0":36,"A3":39,"A4":32,"A5":33,"A6":34,"A7":35,"A10":4,"A11":0,"A12":2,"A13":15,"A14":13,"A15":12,"A16":14,"A17":27,"A18":25,"A19":26}],
    ["uPesy_esp32_wrover_devkit","esp32",["uPesy ESP32 Wrover DevKit","uPesy_wrover"],{"LED_BUILTIN":2,"TX":1,"RX":3,"SDA":21,"SCL":22,"SS":5,"MOSI":23,"MISO":19,"SCK":18,"A0":36,"A3":39,"A4":32,"A5":33,"A6":34,"A7":35,"A10":4,"A11":0,"A12":2,"A13":15,"A14":13,"A15":12,"A16":14,"A17":27,"A18":25,"A19":26}],
    ["uPesy_esp32c3_basic","esp32c3",["uPesy ESP32C3 Basic","upesy_esp32c3_basic"],{"TX":21,"RX":20,"SDA":3,"SCL":10,"SS":7,"MOSI":6,"MISO":5,"SCK":4,"A0":0,"A1":1,"A2":2,"A3":3,"A4":4,"A5":5}],
    ["uPesy_esp32c3_mini","esp32c3",["uPesy ESP32C3 Mini","upesy_esp32c3_mini"],{"TX":21,"RX":20,"SDA":3,"SCL":10,"SS":7,"MOSI":6,"MISO":5,"SCK":4,"A0":0,"A1":1,"A3":3,"A4":4,"A5":5}],
    ["uPesy_esp32s3_basic","esp32s3",["uPesy ESP32S3 Basic","upesy_esp32s3_basic"],{"LED_BUILTIN":2,"TX":43,"RX":44,"SDA":8,"SCL":9,"SS":10,"MOSI":11,"MISO":13,"SCK":12,"A0":1,"A1":2,"A2":3,"A3":4,"A4":5,"A5":6,"A6":7,"A7":8,"A8":9,"A9":10,"A10":11,"A11":12,"A12":13,"A13":14,"A14":15,"A15":16,"A16":17,"A17":18,"A18":19,"A19":20}],
    ["um_bling","esp32s3",["UM BLING","um_bling"],{"TX":43,"RX":44,"SDA":8,"SCL":9,"SS":21,"MOSI":35,"MISO":37,"SCK":36,"A0":1,"A1":2,"A2":3,"A3":4,"A4":5,"A5":6,"A6":7,"A7":8,"A8":9}],
    ["um_edges3_d","esp32s3",["UM EdgeS3[D]","um_edges3_d"],{"TX":43,"RX":44,"SDA":8,"SCL":9,"SS":34,"MOSI":35,"MISO":37,"SCK":36,"A0":1,"A1":2,"A2":3,"A3":4,"A4":5,"A5":6,"A6":7,"A7":8,"A8":9}],
    ["um_feathers2","esp32s2",["UM FeatherS2","um_feathers2"],{"TX":43,"RX":44,"SDA":8,"SCL":9,"SS":34,"MOSI":35,"MISO":37,"SCK":36,"A0":1,"A1":2,"A2":3,"A3":4,"A4":5,"A5":6,"A6":7,"A7":8,"A8":9,"A9":10,"A10":11,"A11":12,"A12":13,"A13":14,"A14":15,"A15":16,"A16":17,"A17":18,"A18":19,"A19":20}],
    ["um_feathers2neo","esp32s2",["UM FeatherS2 Neo","um_feathers2neo"],{"TX":43,"RX":44,"SDA":8,"SCL":9,"SS":34,"MOSI":35,"MISO":37,"SCK":36,"A0":17,"A1":18,"A2":14,"A3":12,"A4":6,"A5":5,"A6":1,"A7":3,"A8":7,"A9":10,"A10":11}],
    ["um_feathers3","esp32s3",["UM FeatherS3","um_feathers3"],{"TX":43,"RX":44,"SDA":8,"SCL":9,"SS":5,"MOSI":35,"MISO":37,"SCK":36,"A0":1,"A1":2,"A2":3,"A3":4,"A4":5,"A5":6,"A6":7,"A7":8,"A8":9,"A9":10,"A10":11,"A11":12,"A12":13,"LED_BUILTIN":13}],
    ["um_feathers3neo","esp32s3",["UM FeatherS3 Neo","um_feathers3neo"],{"TX":43,"RX":44,"SDA":8,"SCL":9,"SS":5,"MOSI":35,"MISO":37,"SCK":36,"A0":17,"A1":18,"A2":14,"A3":12,"A4":6,"A5":5,"A6":1,"A7":3,"A8":7,"A9":10,"A10":11,"A11":8,"A12":9,"LED_BUILTIN":13}],
    ["um_nanos3","esp32s3",["UM NanoS3","um_nanos3"],{"TX":43,"RX":44,"SDA":8,"SCL":9,"SS":34,"MOSI":35,"MISO":37,"SCK":36,"A0":1,"A1":2,"A2":3,"A3":4,"A4":5,"A5":6,"A6":7,"A7":8,"A8":9}],
    ["um_omgs3","esp32s3",["UM OMGS3","um_omgs3"],{"TX":43,"RX":44,"SDA":8,"SCL":9,"SS":3,"MOSI":6,"MISO":5,"SCK":4,"A0":1,"A1":2,"A2":3,"A3":4,"A4":5,"A5":6,"A6":7,"A7":8,"A8":9}],
    ["um_pros3","esp32s3",["UM PROS3","um_pros3"],{"TX":43,"RX":44,"SDA":8,"SCL":9,"SS":34,"MOSI":35,"MISO":37,"SCK":36,"A0":1,"A1":2,"A2":3,"A3":4,"A4":5,"A5":6,"A6":7,"A7":8,"A8":9,"A11":12,"A12":13,"A13":14,"A14":15,"A15":16}],
    ["um_squixl","esp32s3",["UM SQUIXL","um_squixl"],{"SDA":1,"SCL":2,"SS":42,"MOSI":46,"MISO":41,"SCK":45}],
    ["um_tinyc6","esp32c6",["UM TinyC6","um_tinyc6"],{"TX":16,"RX":17,"SDA":6,"SCL":7,"SS":18,"MOSI":21,"MISO":20,"SCK":19,"A0":1,"A1":2,"A2":3,"A3":4,"A4":5,"A5":6,"A6":7,"A7":8,"A8":9}],
    ["um_tinypico","esp32",["UM TinyPICO","um_tinypico"],{"TX":1,"RX":3,"SDA":21,"SCL":22,"SS":5,"MOSI":23,"MISO":19,"SCK":18,"A0":36,"A3":39,"A4":32,"A5":33,"A6":34,"A7":35,"A10":4,"A11":0,"A12":2,"A13":15,"A14":13,"A15":12,"A16":14,"A17":27,"A18":25,"A19":26}],
    ["um_tinys2","esp32s2",["UM TinyS2","um_tinys2"],{"TX":43,"RX":44,"SDA":8,"SCL":9,"SS":14,"MOSI":35,"MISO":37,"SCK":36,"A0":1,"A1":2,"A2":3,"A3":4,"A4":5,"A5":6,"A6":7,"A7":8,"A8":9,"A9":10,"A10":11,"A11":12,"A12":13,"A13":14,"A14":15,"A15":16,"A16":17,"A17":18,"A18":19,"A19":20}],
    ["um_tinys3","esp32s3",["UM TinyS3","um_tinys3"],{"TX":43,"RX":44,"SDA":8,"SCL":9,"SS":34,"MOSI":35,"MISO":37,"SCK":36,"A0":1,"A1":2,"A2":3,"A3":4,"A4":5,"A5":6,"A6":7,"A7":8,"A8":9}],
    ["unphone8","esp32s3",["unPhone 8","unphone8"],{"LED_BUILTIN":13,"TX":37,"RX":36,"SDA":1,"SCL":2,"SS":3,"MOSI":39,"MISO":40,"SCK":38,"A0":1,"A1":2,"A2":8,"A3":9,"A4":5,"A5":6,"A6":14,"A7":7,"A8":15,"A9":33,"A10":27,"A11":12,"A12":13,"A13":14,"A14":15,"A15":16,"A16":17,"A17":18,"A18":19,"A19":20}],
    ["unphone9","esp32s3",["unPhone 9","unphone9"],{"LED_BUILTIN":13,"TX":43,"RX":44,"SDA":3,"SCL":4,"SS":13,"MOSI":40,"MISO":41,"SCK":39,"A0":1,"A1":2,"A2":8,"A3":9,"A4":5,"A5":6,"A6":14,"A7":7,"A8":15,"A9":33,"A10":27,"A11":12,"A12":13,"A13":14,"A14":15,"A15":16,"A16":17,"A17":18,"A18":19,"A19":20,"D5":14,"D6":7,"D9":15,"D10":16,"D11":17,"D12":12,"D13":13,"D21":47}],
    ["vintlabsdevkitv1","esp32",["VintLabs ESP32 Devkit","vintlabs-devkit-v1"],{"LED_BUILTIN":2,"TX":1,"RX":3,"SDA":21,"SCL":22,"SS":5,"MOSI":23,"MISO":19,"SCK":18,"A0":36,"A3":39,"A4":32,"A5":33,"A6":34,"A7":35,"A10":4,"A11":0,"A12":2,"A13":15,"A14":13,"A15":12,"A16":14,"A17":27,"A18":25,"A19":26}],
    ["walter","esp32s3",["DPTechnics Walter","walter"],{"TX":43,"RX":44,"SDA":8,"SCL":9,"SS":10,"MOSI":11,"MISO":13,"SCK":12,"A0":1,"A1":2,"A2":3,"A3":4,"A4":5,"A5":6,"A6":7,"A7":8,"A8":9,"A9":10,"A10":11,"A11":12,"A12":13,"A14":15,"A15":16,"A16":17,"A17":18,"A18":19,"A19":20}],
    ["watchy","esp32",["Watchy","watchy"],{"TX":1,"RX":3,"SDA":21,"SCL":22,"SS":5,"MOSI":23,"MISO":19,"SCK":18}],
    ["waveshare_esp32_c3_zero","esp32c3",["Waveshare ESP32-C3-Zero","waveshare_esp32_c3_zero"],{"TX":21,"RX":20,"SDA":8,"SCL":9,"SS":7,"MOSI":6,"MISO":5,"SCK":4,"A0":0,"A1":1,"A2":2,"A3":3,"A4":4,"A5":5,"D0":0,"D1":1,"D2":2,"D3":3,"D4":4,"D5":5,"D6":6,"D7":7,"D8":8,"D9":9,"D10":10,"D11":20,"D12":21}],
    ["waveshare_esp32_c5_lcd_1_47","esp32c5",["Waveshare ESP32-C5-LCD-1.47","waveshare_esp32_c5_lcd_1_47"],{"TX":11,"RX":12,"SS":4,"MOSI":6,"MISO":5,"SCK":7}],
    ["waveshare_esp32_c5_zero","esp32c5",["Waveshare ESP32-C5-Zero","waveshare_esp32_c5_zero"],{"TX":11,"RX":12,"SDA":0,"SCL":1,"SS":6,"MOSI":8,"MISO":9,"SCK":10,"A0":1,"A1":2,"A2":3,"A3":4,"A4":5,"A5":6}],
    ["waveshare_esp32_c6_zero","esp32c6",["Waveshare ESP32-C6-Zero","waveshare_esp32_c6_zero"],{"TX":16,"RX":17,"SDA":14,"SCL":15,"SS":18,"MOSI":19,"MISO":20,"SCK":21,"A0":0,"A1":1,"A2":2,"A3":3,"A4":4,"A5":5,"A6":6,"D0":0,"D1":1,"D2":2,"D3":3,"D4":4,"D5":5,"D6":22,"D7":21,"D8":20,"D9":19,"D10":18,"D11":15,"D12":14,"D13":8,"D14":6,"D15":7,"D16":16,"D17":17,"D18":9,"D19":23,"D20":12,"D21":13}],
    ["waveshare_esp32_s3_lcd_146","esp32s3",["Waveshare ESP32-S3-LCD-1.46","waveshare_esp32_s3_lcd_146"],{"SCL":10,"SDA":11,"TX":43,"RX":44,"SS":34,"MOSI":35,"MISO":37,"SCK":36,"A0":1,"A1":2,"A2":3,"A3":4,"A4":5,"A5":6,"A6":7,"A7":8,"A8":9,"A9":10,"A10":11,"A11":12,"A12":13,"A13":14,"A14":15,"A15":16,"A16":17,"A17":18,"A18":19,"A19":20}],
    ["waveshare_esp32_s3_lcd_147","esp32s3",["Waveshare ESP32-S3-LCD-1.47","waveshare_esp32_s3_lcd_147"],{"TX":43,"RX":44,"SDA":8,"SCL":9,"SS":10,"MOSI":11,"MISO":13,"SCK":12,"A0":1,"A1":2,"A2":3,"A3":4,"A4":5,"A5":6,"A6":7,"A7":8,"A8":9,"A9":10,"A10":11,"A11":12,"A12":13,"A13":14,"A14":15,"A15":16,"A16":17,"A17":18,"A18":19,"A19":20}],
    ["waveshare_esp32_s3_lcd_169","esp32s3",["Waveshare ESP32-S3-LCD-1.69","waveshare_esp32_s3_lcd_169"],{"TX":43,"RX":44,"SDA":11,"SCL":10,"SS":34,"MOSI":35,"MISO":37,"SCK":36,"A0":1,"A1":2,"A2":3,"A3":4,"A4":5,"A5":6,"A6":7,"D0":7,"D1":6,"D2":5,"D3":4,"D4":3,"D5":2,"D6":1,"D7":44,"D8":43,"D9":40,"D10":39,"D11":38,"D12":37,"D13":36,"D14":35,"D15":34,"D16":33}],
    ["waveshare_esp32_s3_lcd_185","esp32s3",["Waveshare ESP32-S3-LCD-1.85","waveshare_esp32_s3_lcd_185"],{"SCL":10,"SDA":11,"TX":43,"RX":44,"SS":34,"MOSI":35,"MISO":37,"SCK":36,"A0":1,"A1":2,"A2":3,"A3":4,"A4":5,"A5":6,"A6":7,"A7":8,"A8":9,"A9":10,"A10":11,"A11":12,"A12":13,"A13":14,"A14":15,"A15":16,"A16":17,"A17":18,"A18":19,"A19":20}],
    ["waveshare_esp32_s3_relay_6ch","esp32s3",["Waveshare ESP32-S3-Relay-6CH","waveshare_esp32_s3_relay_6ch"],{"SDA":8,"SCL":9,"TX":43,"RX":44,"SS":10,"MOSI":11,"MISO":13,"SCK":12,"A0":1,"A1":2,"A2":3,"A3":4,"A4":5,"A5":6,"A6":7,"A7":8,"A8":9,"A9":10,"A10":11,"A11":12,"A12":13,"A13":14,"A14":15,"A15":16,"A16":17,"A17":18,"A18":19,"A19":20}],
    ["waveshare_esp32_s3_rgb_matrix","esp32s3",["Waveshare ESP32-S3-RGB-Matrix","waveshare_esp32_s3_rgb_matrix"],{"SDA":47,"SCL":48}],
    ["waveshare_esp32_s3_touch_amoled_143","esp32s3",["Waveshare ESP32-S3-Touch-AMOLED-1.43","waveshare_esp32_s3_touch_amoled_143"],{"SDA":47,"SCL":48,"TX":43,"RX":44,"SS":34,"MOSI":35,"MISO":37,"SCK":36}],
    ["waveshare_esp32_s3_touch_amoled_164","esp32s3",["Waveshare ESP32-S3-Touch-AMOLED-1.64","waveshare_esp32_s3_touch_amoled_164"],{"SDA":47,"SCL":48,"TX":43,"RX":44,"SS":34,"MOSI":35,"MISO":37,"SCK":36}],
    ["waveshare_esp32_s3_touch_amoled_18","esp32s3",["Waveshare ESP32-S3-Touch-AMOLED-1.8","waveshare_esp32_s3_touch_amoled_18"],{"TX":43,"RX":44,"SDA":14,"SCL":15,"SS":34,"MOSI":35,"MISO":37,"SCK":36,"A0":1,"A1":2,"A2":3,"A3":4,"A4":5,"A5":6,"A6":7,"D0":7,"D1":6,"D2":5,"D3":4,"D4":3,"D5":2,"D6":1,"D7":44,"D8":43,"D9":40,"D10":39,"D11":38,"D12":37,"D13":36,"D14":35,"D15":34,"D16":33}],
    ["waveshare_esp32_s3_touch_amoled_191","esp32s3",["Waveshare ESP32-S3-Touch-AMOLED-1.91","waveshare_esp32_s3_touch_amoled_191"],{"SDA":40,"SCL":39,"TX":43,"RX":44,"SS":34,"MOSI":35,"MISO":37,"SCK":36}],
    ["waveshare_esp32_s3_touch_amoled_206","esp32s3",["Waveshare ESP32-S3-Touch-AMOLED-2.06","waveshare_esp32_s3_touch_amoled_206"],{"SDA":15,"SCL":14,"TX":43,"RX":44,"SS":32,"MOSI":35,"MISO":34,"SCK":33}],
    ["waveshare_esp32_s3_touch_amoled_241","esp32s3",["Waveshare ESP32-S3-Touch-AMOLED-2.41","waveshare_esp32_s3_touch_amoled_241"],{"SDA":47,"SCL":48,"TX":43,"RX":44,"SS":34,"MOSI":35,"MISO":37,"SCK":36}],
    ["waveshare_esp32_s3_touch_lcd_146","esp32s3",["Waveshare ESP32-S3-Touch-LCD-1.46","waveshare_esp32_s3_touch_lcd_146"],{"SCL":10,"SDA":11,"TX":43,"RX":44,"SS":34,"MOSI":35,"MISO":37,"SCK":36,"A0":1,"A1":2,"A2":3,"A3":4,"A4":5,"A5":6,"A6":7,"A7":8,"A8":9,"A9":10,"A10":11,"A11":12,"A12":13,"A13":14,"A14":15,"A15":16,"A16":17,"A17":18,"A18":19,"A19":20}],
    ["waveshare_esp32_s3_touch_lcd_169","esp32s3",["Waveshare ESP32-S3-Touch-LCD-1.69","waveshare_esp32_s3_touch_lcd_169"],{"TX":43,"RX":44,"SDA":11,"SCL":10,"SS":34,"MOSI":35,"MISO":37,"SCK":36,"A0":1,"A1":2,"A2":3,"A3":4,"A4":5,"A5":6,"A6":7,"D0":7,"D1":6,"D2":5,"D3":4,"D4":3,"D5":2,"D6":1,"D7":44,"D8":43,"D9":40,"D10":39,"D11":38,"D12":37,"D13":36,"D14":35,"D15":34,"D16":33}],
    ["waveshare_esp32_s3_touch_lcd_185","esp32s3",["Waveshare ESP32-S3-Touch-LCD-1.85","waveshare_esp32_s3_touch_lcd_185"],{"SCL":10,"SDA":11,"TX":43,"RX":44,"SS":34,"MOSI":35,"MISO":37,"SCK":36,"A0":1,"A1":2,"A2":3,"A3":4,"A4":5,"A5":6,"A6":7,"A7":8,"A8":9,"A9":10,"A10":11,"A11":12,"A12":13,"A13":14,"A14":15,"A15":16,"A16":17,"A17":18,"A18":19,"A19":20}],
    ["waveshare_esp32_s3_touch_lcd_185_box","esp32s3",["Waveshare ESP32-S3-Touch-LCD-1.85-BOX","waveshare_esp32_s3_touch_lcd_185_box"],{"SCL":7,"SDA":15,"TX":43,"RX":44,"SS":34,"MOSI":35,"MISO":37,"SCK":36,"A0":1,"A1":2,"A2":3,"A3":4,"A4":5,"A5":6,"A6":7,"A7":8,"A8":9,"A9":10,"A10":11,"A11":12,"A12":13,"A13":14,"A14":15,"A15":16,"A16":17,"A17":18,"A18":19,"A19":20}],
    ["waveshare_esp32_s3_touch_lcd_21","esp32s3",["Waveshare ESP32-S3-Touch-LCD-2.1","waveshare_esp32_s3_touch_lcd_21"],{"SCL":10,"SDA":11,"TX":43,"RX":44,"SS":34,"MOSI":35,"MISO":37,"SCK":36,"A0":1,"A1":2,"A2":3,"A3":4,"A4":5,"A5":6,"A6":7,"A7":8,"A8":9,"A9":10,"A10":11,"A11":12,"A12":13,"A13":14,"A14":15,"A15":16,"A16":17,"A17":18,"A18":19,"A19":20}],
    ["waveshare_esp32_s3_touch_lcd_28","esp32s3",["Waveshare ESP32-S3-Touch-LCD-2.8","waveshare_esp32_s3_touch_lcd_28"],{"SCL":10,"SDA":11,"TX":43,"RX":44,"SS":34,"MOSI":35,"MISO":37,"SCK":36,"A0":1,"A1":2,"A2":3,"A3":4,"A4":5,"A5":6,"A6":7,"A7":8,"A8":9,"A9":10,"A10":11,"A11":12,"A12":13,"A13":14,"A14":15,"A15":16,"A16":17,"A17":18,"A18":19,"A19":20}],
    ["waveshare_esp32_s3_touch_lcd_4","esp32s3",["Waveshare ESP32-S3-Touch-LCD-4","waveshare_esp32_s3_touch_lcd_4"],{"TX":43,"RX":44,"SS":34,"MOSI":35,"MISO":37,"SCK":36,"A0":1,"A1":2,"A2":3,"A3":4,"A4":5,"A5":6,"A6":7,"D0":7,"D1":6,"D2":5,"D3":4,"D4":3,"D5":2,"D6":1,"D7":44,"D8":43,"D9":40,"D10":39,"D11":38,"D12":37,"D13":36,"D14":35,"D15":34,"D16":33}],
    ["waveshare_esp32_s3_touch_lcd_43","esp32s3",["Waveshare ESP32-S3-Touch-LCD-4.3","waveshare_esp32_s3_touch_lcd_43"],{"TX":43,"RX":44,"SDA":11,"SCL":10,"SS":34,"MOSI":35,"MISO":37,"SCK":36,"A0":1,"A1":2,"A2":3,"A3":4,"A4":5,"A5":6,"A6":7,"D0":7,"D1":6,"D2":5,"D3":4,"D4":3,"D5":2,"D6":1,"D7":44,"D8":43,"D9":40,"D10":39,"D11":38,"D12":37,"D13":36,"D14":35,"D15":34,"D16":33}],
    ["waveshare_esp32_s3_touch_lcd_43b","esp32s3",["Waveshare ESP32-S3-Touch-LCD-4.3B","waveshare_esp32_s3_touch_lcd_43B"],{"TX":43,"RX":44,"SDA":11,"SCL":10,"SS":34,"MOSI":35,"MISO":37,"SCK":36,"A0":1,"A1":2,"A2":3,"A3":4,"A4":5,"A5":6,"A6":7,"D0":7,"D1":6,"D2":5,"D3":4,"D4":3,"D5":2,"D6":1,"D7":44,"D8":43,"D9":40,"D10":39,"D11":38,"D12":37,"D13":36,"D14":35,"D15":34,"D16":33}],
    ["waveshare_esp32_s3_touch_lcd_43c","esp32s3",["Waveshare ESP32-S3-Touch-LCD-4.3C","waveshare_esp32_s3_touch_lcd_43C"],{"SDA":8,"SCL":9}],
    ["waveshare_esp32_s3_touch_lcd_5","esp32s3",["Waveshare ESP32-S3-Touch-LCD-5","waveshare_esp32_s3_touch_lcd_5"],{"TX":43,"RX":44,"SDA":11,"SCL":10,"SS":34,"MOSI":35,"MISO":37,"SCK":36,"A0":1,"A1":2,"A2":3,"A3":4,"A4":5,"A5":6,"A6":7,"D0":7,"D1":6,"D2":5,"D3":4,"D4":3,"D5":2,"D6":1,"D7":44,"D8":43,"D9":40,"D10":39,"D11":38,"D12":37,"D13":36,"D14":35,"D15":34,"D16":33}],
    ["waveshare_esp32_s3_touch_lcd_5b","esp32s3",["Waveshare ESP32-S3-Touch-LCD-5B","waveshare_esp32_s3_touch_lcd_5B"],{"TX":43,"RX":44,"SDA":11,"SCL":10,"SS":34,"MOSI":35,"MISO":37,"SCK":36,"A0":1,"A1":2,"A2":3,"A3":4,"A4":5,"A5":6,"A6":7,"D0":7,"D1":6,"D2":5,"D3":4,"D4":3,"D5":2,"D6":1,"D7":44,"D8":43,"D9":40,"D10":39,"D11":38,"D12":37,"D13":36,"D14":35,"D15":34,"D16":33}],
    ["waveshare_esp32_s3_touch_lcd_7","esp32s3",["Waveshare ESP32-S3-Touch-LCD-7","waveshare_esp32_s3_touch_lcd_7"],{"TX":43,"RX":44,"SDA":11,"SCL":10,"SS":34,"MOSI":35,"MISO":37,"SCK":36,"A0":1,"A1":2,"A2":3,"A3":4,"A4":5,"A5":6,"A6":7,"D0":7,"D1":6,"D2":5,"D3":4,"D4":3,"D5":2,"D6":1,"D7":44,"D8":43,"D9":40,"D10":39,"D11":38,"D12":37,"D13":36,"D14":35,"D15":34,"D16":33}],
    ["waveshare_esp32_s3_touch_lcd_7c","esp32s3",["Waveshare ESP32-S3-Touch-LCD-7C-BOX","waveshare_esp32_s3_touch_lcd_7c"],{"TX":43,"RX":44,"SDA":47,"SCL":48,"MOSI":11,"MISO":13,"SCK":12}],
    ["waveshare_esp32_s3_zero","esp32s3",["Waveshare ESP32-S3-Zero","waveshare_esp32_s3_zero"],{"SS":34,"MOSI":35,"MISO":37,"SCK":36,"TX":43,"RX":44,"A0":1,"A1":2,"A2":3,"A3":4,"A4":5,"A5":6,"A6":7,"D0":7,"D1":6,"D2":5,"D3":4,"D4":3,"D5":2,"D6":1,"D7":44,"D8":43,"D9":40,"D10":39,"D11":38,"D12":37,"D13":36,"D14":35,"D15":34,"D16":33}],
    ["waveshare_esp32s3_touch_lcd_128","esp32s3",["Waveshare ESP32S3 Touch LCD 128","waveshare_esp32s3_touch_lcd_128"],{"TX":43,"RX":44,"SCL":7,"SDA":6,"SS":9,"MOSI":11,"MISO":12,"SCK":10,"A0":1}],
    ["waveshare_p4_poe_eth","esp32p4",["Waveshare ESP32-P4-POE-ETH","waveshare_p4_poe_eth"],{"TX":37,"RX":38,"SDA":7,"SCL":8,"SS":46,"MOSI":32,"MISO":33,"SCK":27,"A0":16,"A1":17,"A2":18,"A3":19,"A4":20,"A5":21,"A6":22,"A7":23,"A13":54}],
    ["weact_studio_esp32c3","esp32c3",["WeAct Studio ESP32C3","weact_studio_esp32c3"],{"LED_BUILTIN":8,"TX":21,"RX":20,"SDA":8,"SCL":9,"SS":7,"MOSI":6,"MISO":5,"SCK":4,"A0":0,"A1":1,"A2":2,"A3":3,"A4":4,"A5":5}],
    ["wesp32","esp32",["Silicognition wESP32","wesp32"],{"TX":1,"RX":3,"SCL":4,"SDA":15,"SS":5,"MOSI":23,"MISO":32,"SCK":18,"A0":36,"A3":39,"A4":32,"A5":33,"A6":34,"A7":35}],
    ["widora-air","esp32",["Widora AIR","widora-air"],{"LED_BUILTIN":25,"TX":1,"RX":3,"SDA":23,"SCL":19,"SS":5,"MOSI":16,"MISO":17,"SCK":18,"A0":36,"A1":39,"A2":35,"A3":25,"A4":26,"A5":14,"A6":12,"A7":15,"A8":13,"A9":2,"D0":19,"D1":23,"D2":18,"D3":17,"D4":16,"D5":5,"D6":4}],
    ["wifiduino32","esp32",["WiFiduino32","wifiduino32"],{"LED_BUILTIN":2,"TX":1,"RX":3,"SDA":5,"SCL":16,"SS":5,"MOSI":23,"MISO":19,"SCK":18,"A0":27,"A1":14,"A2":12,"A3":35,"A4":13,"A5":4,"D0":3,"D1":1,"D2":17,"D3":15,"D4":32,"D5":33,"D6":25,"D7":26,"D8":23,"D9":22,"D10":21,"D11":19,"D12":18,"D13":2}],
    ["wifiduino32s3","esp32s3",["WiFiduino32S3","wifiduino32s3"],{"TX":43,"RX":44,"SDA":4,"SCL":5,"SS":10,"MOSI":11,"MISO":13,"SCK":12,"A0":0,"A1":1,"A2":2,"A3":3,"A4":4,"A5":5,"D0":44,"D1":43,"D2":45,"D3":46,"D4":47,"D5":48,"D6":18,"D7":17,"D8":21,"D9":42,"D10":41,"D11":40,"D12":38,"D13":39}],
    ["wifiduinov2","esp32c3",["WiFiduinoV2","wifiduino32c3"],{"LED_BUILTIN":13,"TX":21,"RX":20,"SDA":4,"SCL":5,"SS":7,"MOSI":3,"MISO":10,"SCK":2,"A0":0,"A1":1,"A2":2,"A3":3,"A4":4,"A5":5,"D0":20,"D1":21,"D2":9,"D3":13,"D4":12,"D5":11,"D6":6,"D7":18,"D8":19,"D9":8,"D10":7,"D11":3,"D12":10,"D13":2}],
    ["wipy3","esp32",["WiPy 3.0","wipy3"],{"TX":1,"RX":3,"SDA":12,"SCL":13,"SS":2,"MOSI":22,"MISO":37,"SCK":13,"A0":36,"A1":37,"A2":38,"A3":39,"A4":32,"A5":33,"A6":34,"A7":35,"A10":4,"A11":0,"A12":2,"A13":15,"A14":13,"A15":12,"A16":14,"A17":27,"A18":25,"A19":26}],
    ["ws_esp32_s3_matrix","esp32s3",["Waveshare ESP32-S3-Matrix","ws_esp32_s3_matrix"],{"TX":43,"RX":44,"SDA":11,"SCL":12,"SS":34,"MOSI":35,"MISO":37,"SCK":36,"A0":1,"A1":2,"A2":3,"A3":4,"A4":5,"A5":6,"A6":7,"D0":7,"D1":6,"D2":5,"D3":4,"D4":3,"D5":2,"D6":1,"D7":44,"D8":43,"D9":40,"D10":39,"D11":38,"D12":37,"D13":36,"D14":35,"D15":34,"D16":33}],
    ["wt32-eth01","esp32",["WT32-ETH01 Ethernet Module","wt32-eth01"],{"TX":1,"RX":3,"MOSI":14,"MISO":15,"SCK":12,"SDA":33,"SCL":32}],
    ["wt32-sc01-plus","esp32s3",["WT32-SC01 PLUS","wt32-sc01-plus"],{"TX":42,"RX":1,"SDA":6,"SCL":5,"SS":41,"MOSI":40,"MISO":38,"SCK":39}],
    ["wt9932c3_tiny","esp32c3",["Wireless-Tag WT9932C3-TINY","wt9932c3_tiny"],{"TX":21,"RX":20,"SDA":4,"SCL":5,"SS":7,"MOSI":10,"MISO":3,"SCK":2,"A0":0,"A1":1,"A2":2,"A3":3,"A4":4,"A5":5}],
    ["wt9932c5_tiny","esp32c5",["Wireless-Tag WT9932C5-TINY","wt9932c5_tiny"],{"TX":11,"RX":12,"SDA":0,"SCL":1,"SS":7,"MOSI":8,"MISO":9,"SCK":10,"A0":1,"A1":2,"A2":3,"A3":4,"A4":5,"A5":6}],
    ["wt9932p4_tiny","esp32p4",["Wireless-Tag WT9932P4-TINY","wt9932p4_tiny"],{"TX":37,"RX":38,"SDA":7,"SCL":8,"SS":5,"MOSI":32,"MISO":33,"SCK":36,"A0":16,"A1":17,"A2":18,"A3":19,"A4":20,"A5":21}],
    ["wt9932p4c61_tiny","esp32p4",["Wireless-Tag WT9932P4C61-TINY","wt9932p4c61_tiny"],{"TX":37,"RX":38,"SDA":7,"SCL":8,"SS":5,"MOSI":32,"MISO":33,"SCK":36,"A0":16,"A1":17,"A2":18,"A3":19,"A4":20,"A5":21}],
    ["wt9932p4x_tiny","esp32p4",["Wireless-Tag WT9932P4X-TINY","wt9932p4x_tiny"],{"TX":37,"RX":38,"SDA":7,"SCL":8,"SS":5,"MOSI":32,"MISO":33,"SCK":36,"A0":16,"A1":17,"A2":18,"A3":19,"A4":20,"A5":21}],
    ["wt9932s31_tiny","esp32s31",["Wireless-Tag WT9932S31-TINY","wt9932s31_tiny"],{"TX":58,"RX":59,"SDA":2,"SCL":3,"SS":37,"MOSI":38,"MISO":39,"SCK":40,"A0":42,"A1":43,"A2":44,"A3":45,"A4":46,"A5":47}],
    ["xinabox","esp32",["XinaBox CW02","cw02"],{"LED_BUILTIN":27,"TX":1,"RX":3,"SDA":21,"SCL":22,"SS":5,"MOSI":23,"MISO":19,"SCK":18}],
    ["xteink_x4","esp32c3",["Xteink X4 eReader","xteink_x4"],{"RX":20,"SS":21,"MOSI":10,"MISO":7,"SCK":8,"A0":0,"A1":1,"A2":2}],
    ["yb_esp32s3_amp","esp32s3",["YelloByte YB-ESP32-S3-AMP","yb_esp32s3_amp"],{"LED_BUILTIN":47,"TX":43,"RX":44,"SDA":8,"SCL":9,"SS":10,"MOSI":11,"MISO":13,"SCK":12,"A0":1,"A1":2,"A2":3,"A3":4,"A4":8,"A5":9,"A6":10,"A7":14,"A8":15,"A9":16,"A10":17,"A11":18}],
    ["yb_esp32s3_amp_v2","esp32s3",["YelloByte YB-ESP32-S3-AMP (Rev.2)","yb_esp32s3_amp_v2"],{"LED_BUILTIN":47,"TX":43,"RX":44,"SDA":8,"SCL":9,"SS":10,"MOSI":11,"MISO":13,"SCK":12,"A0":1,"A1":2,"A2":3,"A3":4,"A4":8,"A5":9,"A6":10,"A7":14,"A8":15,"A9":16,"A10":17,"A11":18}],
    ["yb_esp32s3_amp_v3","esp32s3",["YelloByte YB-ESP32-S3-AMP (Rev.3)","yb_esp32s3_amp_v3"],{"LED_BUILTIN":47,"TX":43,"RX":44,"SDA":8,"SCL":9,"SS":10,"MOSI":11,"MISO":13,"SCK":12,"A0":1,"A1":2,"A2":3,"A3":4,"A4":8,"A5":9,"A6":10,"A7":14,"A8":15,"A9":16,"A10":17,"A11":18}],
    ["yb_esp32s3_dac","esp32s3",["YelloByte YB-ESP32-S3-DAC","yb_esp32s3_dac"],{"LED_BUILTIN":47,"TX":43,"RX":44,"SDA":8,"SCL":9,"SS":10,"MOSI":11,"MISO":13,"SCK":12,"A0":1,"A1":2,"A2":3,"A3":4,"A4":8,"A5":9,"A6":10,"A7":14,"A8":15,"A9":16,"A10":17,"A11":18}],
    ["yb_esp32s3_drv","esp32s3",["YelloByte YB-ESP32-S3-DRV","yb_esp32s3_drv"],{"LED_BUILTIN":47,"TX":43,"RX":44,"SDA":8,"SCL":9,"SS":10,"MOSI":11,"MISO":13,"SCK":12,"A0":1,"A1":2,"A2":3,"A3":8,"A4":9,"A5":10,"A6":11,"A7":12,"A8":13,"A9":14,"A10":15,"A11":16,"A12":17,"A13":18}],
    ["yb_esp32s3_eth","esp32s3",["YelloByte YB-ESP32-S3-ETH","yb_esp32s3_eth"],{"LED_BUILTIN":47,"TX":43,"RX":44,"SDA":8,"SCL":9,"SS":10,"MOSI":11,"MISO":13,"SCK":12,"A0":1,"A1":2,"A2":3,"A3":4,"A4":5,"A5":6,"A6":7,"A7":8,"A8":9,"A9":10,"A10":11,"A11":12,"A12":13,"A13":14,"A14":15,"A15":16,"A16":17,"A17":18}],
    ["yb_esp32s3_rs485","esp32s3",["YelloByte YB-ESP32-S3-RS485","yb_esp32s3_rs485"],{"LED_BUILTIN":47,"TX":43,"RX":44,"SDA":8,"SCL":9,"SS":10,"MOSI":11,"MISO":13,"SCK":12,"A0":1,"A1":2,"A2":3,"A3":4,"A4":5,"A5":6,"A6":7,"A7":8,"A8":9,"A9":10,"A10":11,"A11":12,"A12":13,"A13":14,"A14":15,"A15":16}],
  ]; // end espIndex
  // Generated by tools/esp32_targets.py
  // prettier-ignore
  const espTargets = {
    "AirM2M_CORE_ESP32C3":["AirM2M_CORE_ESP32C3"],
    "Aventen_S3_Sync":["aventen_s3_sync"],
    "Bee_Data_Logger":["Bee_Data_Logger"],
    "Bee_Motion":["Bee_Motion"],
    "Bee_Motion_Mini":["Bee_Motion_Mini"],
    "Bee_Motion_S3":["Bee_Motion_S3"],
    "Bee_S3":["Bee_S3"],
    "BharatPi-A7672S-4G":["BharatPi-A7672S-4G"],
    "BharatPi-LoRa":["BharatPi-LoRa"],
    "BharatPi-Node-Wifi":["BharatPi-Node-Wifi"],
    "ET-Board":["ET-Board"],
    "Edgebox-ESP-100":["Edgebox-ESP-100"],
    "Geekble_ESP32C3":["Geekble_ESP32C3"],
    "Geekble_Nano_ESP32S3":["Geekble_Nano_ESP32S3"],
    "Microduino-esp32":["CoreESP32"],
    "Nebula_S3":["nebulas3"],
    "Pcbcupid_GLYPH_C3":["Pcbcupid_GLYPH_C3"],
    "Pcbcupid_GLYPH_C6":["Pcbcupid_GLYPH_C6"],
    "Pcbcupid_GLYPH_H2":["Pcbcupid_GLYPH_H2"],
    "S_ODI_Ultra_v1":["S_ODI_Ultra"],
    "VALTRACK_V4_MFW_ESP32_C3":["VALTRACK_V4_MFW_ESP32_C3"],
    "VALTRACK_V4_VTS_ESP32_C3":["VALTRACK_V4_VTS_ESP32_C3"],
    "ViraLink-G0.1":["viralink32g01"],
    "ViraLink-G1.1":["viralink32g11"],
    "XIAO_ESP32C3":["XIAO_ESP32C3"],
    "XIAO_ESP32C5":["XIAO_ESP32C5"],
    "XIAO_ESP32C6":["XIAO_ESP32C6"],
    "XIAO_ESP32S3":["XIAO_ESP32S3"],
    "XIAO_ESP32S3_Plus":["XIAO_ESP32S3_Plus"],
    "adafruit_camera_esp32s3":["adafruit_camera_esp32s3"],
    "adafruit_feather_esp32_v2":["adafruit_feather_esp32_v2"],
    "adafruit_feather_esp32c6":["adafruit_feather_esp32c6"],
    "adafruit_feather_esp32s2":["adafruit_feather_esp32s2"],
    "adafruit_feather_esp32s2_reversetft":["adafruit_feather_esp32s2_reversetft"],
    "adafruit_feather_esp32s2_tft":["adafruit_feather_esp32s2_tft"],
    "adafruit_feather_esp32s3":["adafruit_feather_esp32s3"],
    "adafruit_feather_esp32s3_nopsram":["adafruit_feather_esp32s3_nopsram"],
    "adafruit_feather_esp32s3_reversetft":["adafruit_feather_esp32s3_reversetft"],
    "adafruit_feather_esp32s3_tft":["adafruit_feather_esp32s3_tft"],
    "adafruit_funhouse_esp32s2":["adafruit_funhouse_esp32s2"],
    "adafruit_itsybitsy_esp32":["adafruit_itsybitsy_esp32"],
    "adafruit_magtag29_esp32s2":["adafruit_magtag29_esp32s2"],
    "adafruit_matrixportal_esp32s3":["adafruit_matrixportal_esp32s3"],
    "adafruit_metro_esp32p4":["adafruit_metro_esp32p4"],
    "adafruit_metro_esp32s2":["adafruit_metro_esp32s2"],
    "adafruit_metro_esp32s3":["adafruit_metro_esp32s3"],
    "adafruit_qtpy_esp32":["adafruit_qtpy_esp32_pico"],
    "adafruit_qtpy_esp32c3":["adafruit_qtpy_esp32c3"],
    "adafruit_qtpy_esp32s2":["adafruit_qtpy_esp32s2"],
    "adafruit_qtpy_esp32s3_n4r2":["adafruit_qtpy_esp32s3_n4r2"],
    "adafruit_qtpy_esp32s3_nopsram":["adafruit_qtpy_esp32s3_nopsram"],
    "adafruit_qualia_s3_rgb666":["adafruit_qualia_s3_rgb666"],
    "adafruit_sparklemotion_esp32":["sparklemotion"],
    "adafruit_sparklemotionmini_esp32":["sparklemotionmini"],
    "adafruit_sparklemotionstick_esp32":["sparklemotionstick"],
    "alfredo-nou3":["alfredo-nou3"],
    "alksesp32":["alksesp32"],
    "amyboard":["amyboard"],
    "arduino_nano_nora":["nano_nora"],
    "arduino_nesso_n1":["arduino_nesso_n1"],
    "aslcanx2":["aslcanx2"],
    "atd147_s3":["atd147_s3"],
    "atd35s3":["atd35s3"],
    "atmegazero_esp32s2":["atmegazero_esp32s2"],
    "axiometa_genesis_mini":["axiometa_genesis_mini"],
    "axiometa_genesis_one":["axiometa_genesis_one"],
    "axiometa_pixie_m1":["axiometa_pixie_m1"],
    "bpi-bit":["bpi-bit"],
    "bpi_leaf_s3":["bpi_leaf_s3"],
    "canipulator_v1":["canipulator_v1"],
    "canipulator_v2":["canipulator_v2"],
    "cezerio_dev_esp32c6":["cezerio_dev_esp32c6"],
    "cezerio_mini_dev_esp32c6":["cezerio_mini_dev_esp32c6"],
    "ch_denky":["ch_denky"],
    "circuitart_zero_s3":["circuitart_zero_s3"],
    "cnrs_aw2eth":["aw2eth"],
    "codecell":["codecell"],
    "connaxio_espoir":["connaxio_espoir"],
    "crabik_slot_esp32_s3":["crabik_slot_esp32_s3"],
    "cyobot_v2_esp32s3":["cyobot_v2_esp32s3"],
    "cytron_maker_esp32":["cytron_maker_esp32"],
    "cytron_maker_feather_aiot_s3":["cytron_maker_feather_aiot_s3"],
    "d-duino-32":["d-duino-32"],
    "d1_mini32":["d1_mini32"],
    "d1_uno32":["d1_uno32"],
    "d32":["d32"],
    "d32_pro":["d32_pro"],
    "deneyapkart":["deneyapkart"],
    "deneyapkart1A":["deneyapkart1A"],
    "deneyapkart1Av2":["deneyapkart1Av2"],
    "deneyapkartg":["deneyapkartg"],
    "deneyapkartv2":["deneyapkartv2"],
    "deneyapmini":["deneyapmini"],
    "deneyapminiv2":["deneyapminiv2"],
    "department_of_alchemy_minimain_esp32s2":["department_of_alchemy_minimain_esp32s2"],
    "dfrobot_beetle_esp32c3":["dfrobot_beetle_esp32c3"],
    "dfrobot_beetle_esp32c6":["dfrobot_beetle_esp32c6"],
    "dfrobot_edge101":["dfrobot_edge101"],
    "dfrobot_firebeetle2_esp32c5":["dfrobot_firebeetle2_esp32c5"],
    "dfrobot_firebeetle2_esp32c6":["dfrobot_firebeetle2_esp32c6"],
    "dfrobot_firebeetle2_esp32e":["dfrobot_firebeetle2_esp32e"],
    "dfrobot_firebeetle2_esp32p4":["dfrobot_firebeetle2_esp32p4"],
    "dfrobot_firebeetle2_esp32s3":["dfrobot_firebeetle2_esp32s3"],
    "dfrobot_lorawan_esp32s3":["dfrobot_lorawan_esp32s3"],
    "dfrobot_romeo_esp32s3":["dfrobot_romeo_esp32s3"],
    "doitESP32devkitV1":["esp32doit-devkit-v1"],
    "doitESPduino32":["esp32doit-espduino"],
    "dpu_esp32":["dpu_esp32"],
    "edge_dalton":["edge_dalton"],
    "elecrow_crowpanel_7":["elecrow_crowpanel_7"],
    "elegoo_esp32c6":["elegoo_esp32c6"],
    "es_developer_es32lab":["es32lab"],
    "esp32":["esp32","esp32wrover","esp32wroverkit","esp32cam","sensesiot_weizen","kb32","sonoff_dualr3"],
    "esp32-devkit-lipo":["esp32-devkitlipo"],
    "esp32-evb":["esp32-evb"],
    "esp32-gateway":["esp32-gateway"],
    "esp32-poe":["esp32-poe"],
    "esp32-poe-iso":["esp32-poe-iso"],
    "esp32-sbc-fabgl":["esp32-sbc-fabgl"],
    "esp32-trueverit-iot-driver":["esp32-trueverit-iot-driver"],
    "esp32-trueverit-iot-driver-mkii":["esp32-trueverit-iot-driver-mkii"],
    "esp320":["esp320"],
    "esp32_s3r8n16":["gen4-ESP32-S3R8n16"],
    "esp32c2":["esp32c2"],
    "esp32c3":["esp32c3"],
    "esp32c3-devkit-lipo":["esp32c3-devkitlipo"],
    "esp32c5":["esp32c5"],
    "esp32c6":["esp32c6"],
    "esp32c6-evb":["esp32c6-evb"],
    "esp32c61":["esp32c61"],
    "esp32da":["esp32da"],
    "esp32h2":["esp32h2"],
    "esp32h2-devkit-lipo":["esp32h2-devkitlipo"],
    "esp32micromod":["esp32micromod"],
    "esp32p4":["esp32p4"],
    "esp32p4_4ds_mipi":["esp32p4_4ds_mipi"],
    "esp32p4_4ds_mipi_round":["esp32p4_4ds_mipi_round"],
    "esp32p4_core_board":["esp32p4_core_board"],
    "esp32s2":["esp32s2"],
    "esp32s2-devkit-lipo":["esp32s2-devkitlipo"],
    "esp32s2-devkit-lipo-usb":["esp32s2-devkitlipo-usb"],
    "esp32s2thing_plus":["sparkfun_esp32s2_thing_plus"],
    "esp32s2usb":["esp32s2usb"],
    "esp32s3":["esp32s3","esp32s3-octal","rootmaker"],
    "esp32s3-devkit-lipo":["esp32s3-devkitlipo"],
    "esp32s31":["esp32s31"],
    "esp32s3_powerfeather":["esp32s3_powerfeather"],
    "esp32s3box":["esp32s3box"],
    "esp32s3camlcd":["esp32s3camlcd"],
    "esp32s3usbotg":["esp32s3usbotg"],
    "esp32thing":["esp32thing"],
    "esp32thing_plus":["esp32thing_plus"],
    "esp32thing_plus_c":["esp32thing_plus_c"],
    "esp32vn-iot-uno":["esp32vn-iot-uno"],
    "esp_c3_m1_i_kit":["esp32c3m1IKit"],
    "esp_mosaico":["esp_mosaico"],
    "espea32":["espea32"],
    "espectro32":["espectro32"],
    "espino32":["espino32"],
    "feather_esp32":["featheresp32","unphone7"],
    "fed4":["fed4"],
    "firebeetle32":["firebeetle32"],
    "fm-devkit":["fm-devkit"],
    "fobe_quill_esp32s3_mesh":["fobe_quill_esp32s3_mesh"],
    "franzininho_wifi_esp32s2":["franzininho_wifi_esp32s2"],
    "franzininho_wifi_msc_esp32s2":["franzininho_wifi_msc_esp32s2"],
    "fri3d_2024_esp32s3":["fri3d_2024_esp32s3"],
    "frog32":["frogboard"],
    "ftswarmcontrolusbc":["ftSwarmControlUSBC"],
    "ftswarmcontrolusbmicro":["ftSwarmControlUSBMicro"],
    "ftswarmduino":["ftSwarmDuino"],
    "ftswarmjst":["ftSwarmJST"],
    "ftswarmpwrdrive":["ftSwarmPwrDrive"],
    "ftswarmrc":["ftSwarmRC"],
    "ftswarmrs":["ftSwarmRS"],
    "ftswarmxl":["ftSwarmXL"],
    "gpy":["gpy"],
    "healthypi4":["healthypi4"],
    "heltec_capsule_sensor_v3":["heltec_capsule_sensor_V3"],
    "heltec_ht_de01":["heltec_ht_de01"],
    "heltec_vision_master_e290":["heltec_vision_master_e290"],
    "heltec_vision_master_e_213":["heltec_vision_master_e_213"],
    "heltec_vision_master_t190":["heltec_vision_master_t190"],
    "heltec_wifi_kit_32":["heltec_wifi_kit_32"],
    "heltec_wifi_kit_32_V3":["heltec_wifi_kit_32_V3"],
    "heltec_wifi_lora_32":["heltec_wifi_lora_32"],
    "heltec_wifi_lora_32_V2":["heltec_wifi_lora_32_V2"],
    "heltec_wifi_lora_32_V3":["heltec_wifi_lora_32_V3"],
    "heltec_wifi_lora_32_V4":["heltec_wifi_lora_32_V4"],
    "heltec_wireless_bridge":["heltec_wireless_bridge"],
    "heltec_wireless_mini_shell":["heltec_wireless_mini_shell"],
    "heltec_wireless_paper":["heltec_wireless_paper"],
    "heltec_wireless_shell_v3":["heltec_wireless_shell_V3"],
    "heltec_wireless_stick":["heltec_wireless_stick"],
    "heltec_wireless_stick_lite":["heltec_wireless_stick_lite"],
    "heltec_wireless_stick_lite_v3":["heltec_wireless_stick_lite_V3"],
    "heltec_wireless_stick_v3":["heltec_wireless_stick_V3"],
    "heltec_wireless_tracker":["heltec_wireless_tracker"],
    "heltec_wireless_tracker_v2":["heltec_wireless_tracker_v2"],
    "honeylemon":["honeylemon"],
    "hornbill32dev":["hornbill32dev"],
    "hornbill32minima":["hornbill32minima"],
    "huidu_hd_wf2":["huidu_hd_wf2"],
    "huidu_hd_wf4":["huidu_hd_wf4"],
    "imbrios-logsens-v1p1":["imbrios-logsens-v1p1"],
    "intorobot-fig":["intorobot-fig"],
    "ioxesp32":["ioxesp32","ioxesp32ps"],
    "ioxesp32c6":["ioxesp32c6"],
    "jczn_2432s028r":["jczn_2432s028r"],
    "kodedot":["kodedot"],
    "lilygo_t3_s3_lr1121":["lilygo_t3s3:Revision=Radio_LR1121"],
    "lilygo_t3_s3_sx1262":["lilygo_t3s3:Revision=Radio_SX1262"],
    "lilygo_t3_s3_sx127x":["lilygo_t3s3:Revision=Radio_SX1276","lilygo_t3s3:Revision=Radio_SX1278"],
    "lilygo_t3_s3_sx1280":["lilygo_t3s3:Revision=Radio_SX1280"],
    "lilygo_t3_s3_sx1280pa":["lilygo_t3s3:Revision=Radio_SX1280PA"],
    "lilygo_t_display":["lilygo_t_display"],
    "lilygo_t_display_s3":["lilygo_t_display_s3"],
    "lilygo_t_eth_lite":["lilygo_t_eth_lite"],
    "lilygo_tdeck":["lilygo_tdeck"],
    "lilygo_tlora_pager":["tlora_pager"],
    "lilygo_twatch_s3":["twatchs3"],
    "lilygo_twatch_ultra":["twatch_ultra"],
    "lionbit":["lionbit"],
    "lionbits3":["lionbits3"],
    "lolin32":["lolin32"],
    "lolin32-lite":["lolin32-lite"],
    "lolin_c3_mini":["lolin_c3_mini"],
    "lolin_c3_pico":["lolin_c3_pico"],
    "lolin_s2_mini":["lolin_s2_mini"],
    "lolin_s2_pico":["lolin_s2_pico"],
    "lolin_s3":["lolin_s3"],
    "lolin_s3_mini":["lolin_s3_mini"],
    "lolin_s3_mini_pro":["lolin_s3_mini_pro"],
    "lolin_s3_pro":["lolin_s3_pro"],
    "lopy":["lopy"],
    "lopy4":["lopy4"],
    "m5stack_atom":["m5stack_atom"],
    "m5stack_atoms3":["m5stack_atoms3"],
    "m5stack_capsule":["m5stack_capsule"],
    "m5stack_cardputer":["m5stack_cardputer"],
    "m5stack_core":["m5stack_core"],
    "m5stack_core2":["m5stack_core2"],
    "m5stack_coreink":["m5stack_coreink"],
    "m5stack_cores3":["m5stack_cores3"],
    "m5stack_dial":["m5stack_dial"],
    "m5stack_dinmeter":["m5stack_dinmeter"],
    "m5stack_fire":["m5stack_fire"],
    "m5stack_nanoc6":["m5stack_nanoc6"],
    "m5stack_paper":["m5stack_paper"],
    "m5stack_poe_cam":["m5stack_poe_cam"],
    "m5stack_stamp_c3":["m5stack_stamp_c3"],
    "m5stack_stamp_pico":["m5stack_stamp_pico"],
    "m5stack_stamp_s3":["m5stack_stamp_s3"],
    "m5stack_station":["m5stack_station"],
    "m5stack_stickc":["m5stack_stickc"],
    "m5stack_stickc_plus":["m5stack_stickc_plus"],
    "m5stack_stickc_plus2":["m5stack_stickc_plus2"],
    "m5stack_tab5":["m5stack_tab5"],
    "m5stack_timer_cam":["m5stack_timer_cam"],
    "m5stack_tough":["m5stack_tough"],
    "m5stack_unit_cam":["m5stack_unit_cam"],
    "m5stack_unit_cams3":["m5stack_unit_cams3"],
    "magicbit":["magicbit"],
    "makergo_c3_supermini":["makergo_c3_supermini"],
    "makergo_c6_supermini":["makergo_c6_supermini"],
    "mannanauta":["mannanauta"],
    "mant1s":["mant1s"],
    "metro_esp-32":["metro_esp-32"],
    "mgbot-iotik32a":["mgbot-iotik32a"],
    "mgbot-iotik32b":["mgbot-iotik32b"],
    "mhetesp32devkit":["mhetesp32devkit"],
    "mhetesp32minikit":["mhetesp32minikit"],
    "micro_s2":["micros2"],
    "mpython":["mPython"],
    "namino_arancio":["namino_arancio"],
    "namino_bianco":["namino_bianco"],
    "namino_rosso":["namino_rosso"],
    "nano32":["nano32"],
    "nina_w10":["nina_w10"],
    "node32s":["node32s"],
    "nodemcu-32s":["nodemcu-32s"],
    "nologo_esp32c3_super_mini":["nologo_esp32c3_super_mini"],
    "nologo_esp32s3_pico":["nologo_esp32s3_pico"],
    "nora_w10":["nora_w10"],
    "odroid_esp32":["odroid_esp32"],
    "onehorse32dev":["onehorse32dev"],
    "openkb":["OpenKB"],
    "oroca_edubot":["oroca_edubot"],
    "ozobot_drvkit":["ozobot_drvkit"],
    "pandabyte_x32":["pandabyte_x32"],
    "pandabyte_xc3m":["pandabyte_xc3m"],
    "pandabyte_xc5":["pandabyte_xc5"],
    "pandabyte_xc6":["pandabyte_xc6"],
    "pandabyte_xs3":["pandabyte_xs3"],
    "pcbcupid_cypher":["pcbcupid_cypher"],
    "pcbcupid_glyph_c5":["pcbcupid_glyph_c5"],
    "pcbcupid_glyph_s3":["Pcbcupid_GLYPH_S3"],
    "pcbcupid_glyph_s3_psram":["Pcbcupid_GLYPH_S3_PSRAM"],
    "pcbcupid_s3_lucid":["pcbcupid_s3_lucid"],
    "pico32":["pico32","turta_iot_node","kits-edu"],
    "piranha_esp-32":["piranha_esp-32"],
    "pocket_32":["pocket_32","WeMosBat"],
    "quantum":["quantum"],
    "raiden_s01":["raiden_s01"],
    "rakwireless_rak3112":["rakwireless_rak3112"],
    "redpill_esp32s3":["redpill_esp32s3"],
    "roboheart_hercules":["roboheart_hercules"],
    "sensebox_eye":["sensebox_eye"],
    "sensebox_mcu_esp32s2":["sensebox_mcu_esp32s2"],
    "soldered_nula_can_esp32s3":["soldered_nula_can_esp32s3"],
    "soldered_nula_deepsleep_esp32s3":["soldered_nula_deepsleep_esp32s3"],
    "soldered_nula_dual_esp32c5":["soldered_nula_dual_esp32c5"],
    "soldered_nula_mini_esp32c6":["soldered_nula_mini_esp32c6"],
    "sparkfun_esp32_iot_redboard":["sparkfun_esp32_iot_redboard"],
    "sparkfun_esp32c5_thing_plus":["sparkfun_esp32c5_thing_plus"],
    "sparkfun_esp32c6_qwiic_pocket":["sparkfun_esp32c6_qwiic_pocket"],
    "sparkfun_esp32c6_thing_plus":["sparkfun_esp32c6_thing_plus"],
    "sparkfun_esp32p4_iot_redboard_poe":["sparkfun_esp32p4_iot_redboard_poe"],
    "sparkfun_esp32p4_iot_redboard_wifi":["sparkfun_esp32p4_iot_redboard_wifi"],
    "sparkfun_esp32s3_thing_plus":["sparkfun_esp32s3_thing_plus"],
    "sparkfun_lora_gateway_1-channel":["sparkfun_lora_gateway_1-channel"],
    "sparkfun_pro_micro_esp32c3":["sparkfun_pro_micro_esp32c3"],
    "tamc_termod_s3":["tamc_termod_s3"],
    "tbeam":["t-beam"],
    "thingpulse_epulse_feather":["epulse_feather"],
    "thingpulse_epulse_feather_c6":["epulse_feather_c6"],
    "ttgo-lora32-v1":["ttgo-lora32:Revision=TTGO_LoRa32_V1"],
    "ttgo-lora32-v2":["ttgo-lora32:Revision=TTGO_LoRa32_V2"],
    "ttgo-lora32-v21new":["ttgo-lora32:Revision=TTGO_LoRa32_v21new"],
    "ttgo-t-oi-plus":["ttgo-t-oi-plus"],
    "ttgo-t1":["ttgo-t1"],
    "ttgo-t7-v13-mini32":["ttgo-t7-v13-mini32"],
    "ttgo-t7-v14-mini32":["ttgo-t7-v14-mini32"],
    "twatch":["twatch"],
    "twinaiot":["twinaiot"],
    "uPesy_edu_esp32":["uPesy_edu_esp32"],
    "uPesy_esp32_wroom_devkit":["uPesy_wroom"],
    "uPesy_esp32_wrover_devkit":["uPesy_wrover"],
    "uPesy_esp32c3_basic":["upesy_esp32c3_basic"],
    "uPesy_esp32c3_mini":["upesy_esp32c3_mini"],
    "uPesy_esp32s3_basic":["upesy_esp32s3_basic"],
    "um_bling":["um_bling"],
    "um_edges3_d":["um_edges3_d"],
    "um_feathers2":["um_feathers2"],
    "um_feathers2neo":["um_feathers2neo"],
    "um_feathers3":["um_feathers3"],
    "um_feathers3neo":["um_feathers3neo"],
    "um_nanos3":["um_nanos3"],
    "um_omgs3":["um_omgs3"],
    "um_pros3":["um_pros3"],
    "um_squixl":["um_squixl"],
    "um_tinyc6":["um_tinyc6"],
    "um_tinypico":["um_tinypico"],
    "um_tinys2":["um_tinys2"],
    "um_tinys3":["um_tinys3"],
    "unphone8":["unphone8"],
    "unphone9":["unphone9"],
    "vintlabsdevkitv1":["vintlabs-devkit-v1"],
    "walter":["walter"],
    "watchy":["watchy"],
    "waveshare_esp32_c3_zero":["waveshare_esp32_c3_zero"],
    "waveshare_esp32_c5_lcd_1_47":["waveshare_esp32_c5_lcd_1_47"],
    "waveshare_esp32_c5_zero":["waveshare_esp32_c5_zero"],
    "waveshare_esp32_c6_zero":["waveshare_esp32_c6_zero"],
    "waveshare_esp32_s3_lcd_146":["waveshare_esp32_s3_lcd_146"],
    "waveshare_esp32_s3_lcd_147":["waveshare_esp32_s3_lcd_147"],
    "waveshare_esp32_s3_lcd_169":["waveshare_esp32_s3_lcd_169"],
    "waveshare_esp32_s3_lcd_185":["waveshare_esp32_s3_lcd_185"],
    "waveshare_esp32_s3_relay_6ch":["waveshare_esp32_s3_relay_6ch"],
    "waveshare_esp32_s3_rgb_matrix":["waveshare_esp32_s3_rgb_matrix"],
    "waveshare_esp32_s3_touch_amoled_143":["waveshare_esp32_s3_touch_amoled_143"],
    "waveshare_esp32_s3_touch_amoled_164":["waveshare_esp32_s3_touch_amoled_164"],
    "waveshare_esp32_s3_touch_amoled_18":["waveshare_esp32_s3_touch_amoled_18"],
    "waveshare_esp32_s3_touch_amoled_191":["waveshare_esp32_s3_touch_amoled_191"],
    "waveshare_esp32_s3_touch_amoled_206":["waveshare_esp32_s3_touch_amoled_206"],
    "waveshare_esp32_s3_touch_amoled_241":["waveshare_esp32_s3_touch_amoled_241"],
    "waveshare_esp32_s3_touch_lcd_146":["waveshare_esp32_s3_touch_lcd_146"],
    "waveshare_esp32_s3_touch_lcd_169":["waveshare_esp32_s3_touch_lcd_169"],
    "waveshare_esp32_s3_touch_lcd_185":["waveshare_esp32_s3_touch_lcd_185"],
    "waveshare_esp32_s3_touch_lcd_185_box":["waveshare_esp32_s3_touch_lcd_185_box"],
    "waveshare_esp32_s3_touch_lcd_21":["waveshare_esp32_s3_touch_lcd_21"],
    "waveshare_esp32_s3_touch_lcd_28":["waveshare_esp32_s3_touch_lcd_28"],
    "waveshare_esp32_s3_touch_lcd_4":["waveshare_esp32_s3_touch_lcd_4"],
    "waveshare_esp32_s3_touch_lcd_43":["waveshare_esp32_s3_touch_lcd_43"],
    "waveshare_esp32_s3_touch_lcd_43b":["waveshare_esp32_s3_touch_lcd_43B"],
    "waveshare_esp32_s3_touch_lcd_43c":["waveshare_esp32_s3_touch_lcd_43C"],
    "waveshare_esp32_s3_touch_lcd_5":["waveshare_esp32_s3_touch_lcd_5"],
    "waveshare_esp32_s3_touch_lcd_5b":["waveshare_esp32_s3_touch_lcd_5B"],
    "waveshare_esp32_s3_touch_lcd_7":["waveshare_esp32_s3_touch_lcd_7"],
    "waveshare_esp32_s3_touch_lcd_7c":["waveshare_esp32_s3_touch_lcd_7c"],
    "waveshare_esp32_s3_zero":["waveshare_esp32_s3_zero"],
    "waveshare_esp32s3_touch_lcd_128":["waveshare_esp32s3_touch_lcd_128"],
    "waveshare_p4_poe_eth":["waveshare_p4_poe_eth"],
    "weact_studio_esp32c3":["weact_studio_esp32c3"],
    "wesp32":["wesp32"],
    "widora-air":["widora-air"],
    "wifiduino32":["wifiduino32"],
    "wifiduino32s3":["wifiduino32s3"],
    "wifiduinov2":["wifiduino32c3"],
    "wipy3":["wipy3"],
    "ws_esp32_s3_matrix":["ws_esp32_s3_matrix"],
    "wt32-eth01":["wt32-eth01"],
    "wt32-sc01-plus":["wt32-sc01-plus"],
    "wt9932c3_tiny":["wt9932c3_tiny"],
    "wt9932c5_tiny":["wt9932c5_tiny"],
    "wt9932p4_tiny":["wt9932p4_tiny"],
    "wt9932p4c61_tiny":["wt9932p4c61_tiny"],
    "wt9932p4x_tiny":["wt9932p4x_tiny"],
    "wt9932s31_tiny":["wt9932s31_tiny"],
    "xinabox":["cw02"],
    "xteink_x4":["xteink_x4"],
    "yb_esp32s3_amp":["yb_esp32s3_amp"],
    "yb_esp32s3_amp_v2":["yb_esp32s3_amp_v2"],
    "yb_esp32s3_amp_v3":["yb_esp32s3_amp_v3"],
    "yb_esp32s3_dac":["yb_esp32s3_dac"],
    "yb_esp32s3_drv":["yb_esp32s3_drv"],
    "yb_esp32s3_eth":["yb_esp32s3_eth"],
    "yb_esp32s3_rs485":["yb_esp32s3_rs485"],
  }; // end espTargets
  const byVariant = new Map(
    Object.values(profiles)
      .filter((b) => b.variant && b.core !== 'esp8266')
      .map((b) => [b.variant, b.type]),
  );
  byVariant.set('arduino_nano_nora', 'nano_esp32');
  byVariant.set('pico32', 'esp32_pico');
  for (const [variant, chip, names, facts] of espIndex) {
    const type = byVariant.get(variant) ?? variant.toLowerCase().replace(/[^a-z0-9_]/g, '_');
    if (!byVariant.has(variant)) {
      if (profiles[type]) throw Error('Duplicate ESP profile ' + type);
      const pins = Object.entries(facts).filter(
        ([, n]) =>
          !(chip === 'esp32' && [20, 24, 28, 29, 30, 31].includes(n)) &&
          !(['esp32s2', 'esp32s3'].includes(chip) && n > 21 && n < 26),
      );
      const io = [...new Set(pins.map(([, n]) => n))].sort((a, b) => a - b);
      const inputs = io.filter(
        (n) => (chip === 'esp32' && n >= 34) || (['esp32s2', 'esp32s3'].includes(chip) && n === 46),
      );
      const writable = (n) => io.includes(n) && !inputs.includes(n);
      const analog = [
        ...new Set(
          pins
            .filter(([key]) => /^A\d+$/.test(key))
            .sort(([a], [b]) => +a.slice(1) - +b.slice(1))
            .map(([, n]) => n),
        ),
      ];
      const aliases = Object.fromEntries(
        pins.filter(([k, n]) => /^(?:[AD]\d+|RX|TX)$/.test(k) && (k !== 'TX' || writable(n))),
      );
      const { SDA, SCL, SCK, MISO, MOSI, SS, LED_BUILTIN } = facts;
      const led = writable(LED_BUILTIN) ? LED_BUILTIN : null;
      const bus = [SDA, SCL];
      const blink =
        [aliases.D2, aliases.A0, 4, ...io].find((n) => writable(n) && !bus.includes(n)) ?? io.find(writable);
      if (blink === undefined) throw Error('Missing writable pin on ' + variant);
      esp(type, names[0], io, analog, led, inputs, aliases, blink);
      const b = profiles[type];
      if (SDA !== SCL && bus.every(writable)) b.i2c = bus.map((n) => b.pins[n]);
      const spi = [SCK, MISO, MOSI, SS];
      b.spi = new Set(spi).size === 4 && io.includes(MISO) && [SCK, MOSI, SS].every(writable) ? spi : null;
    }
    const b = profiles[type];
    b.variant = variant;
    b.chip = chip;
    b.core = 'esp32';
    b.boardNames = names;
    b.targets = espTargets[variant].map(id=>'esp32:esp32:'+id);
  }
  // Keep hardware IDs searchable without multiplying target and bootloader aliases.
  // prettier-ignore
  const arduinoIndex = [
    ["due","sam","arduino_due_x_dbg","Arduino Due (Programming Port)"],
    ["due","sam","arduino_due_x","Arduino Due (Native USB Port)"],
    ["arduino101","arc32","arduino_101","Arduino/Genuino 101"],
    ["yun","avr","yun","Arduino Y\u00fan"],
    ["uno","avr","uno","Arduino UNO"],
    ["uno_mini","avr","unomini","Arduino UNO Mini"],
    ["diecimila","avr","diecimila","Arduino Duemilanove or Diecimila"],
    ["nano","avr","nano","Arduino Nano"],
    ["mega","avr","mega","Arduino Mega or Mega 2560"],
    ["mega_adk","avr","megaADK","Arduino Mega ADK"],
    ["leonardo","avr","leonardo","Arduino Leonardo"],
    ["leonardo_eth","avr","leonardoeth","Arduino Leonardo ETH"],
    ["micro","avr","micro","Arduino Micro"],
    ["esplora","avr","esplora","Arduino Esplora"],
    ["mini_05","avr","mini","Arduino Mini"],
    ["ethernet","avr","ethernet","Arduino Ethernet"],
    ["fio","avr","fio","Arduino Fio"],
    ["arduino_bt","avr","bt","Arduino BT"],
    ["lilypad_usb","avr","LilyPadUSB","LilyPad Arduino USB"],
    ["lilypad_main","avr","lilypad","LilyPad Arduino"],
    ["pro_5v","avr","pro","Arduino Pro or Pro Mini"],
    ["ng","avr","atmegang","Arduino NG or older"],
    ["robot_control","avr","robotControl","Arduino Robot Control"],
    ["robot_motor","avr","robotMotor","Arduino Robot Motor"],
    ["gemma","avr","gemma","Arduino Gemma"],
    ["circuitplay32u4","avr","circuitplay32u4cat","Adafruit Circuit Playground"],
    ["yun_mini","avr","yunmini","Arduino Y\u00fan Mini"],
    ["industrial_101","avr","chiwawa","Arduino Industrial 101"],
    ["linino_one","avr","one","Linino One"],
    ["uno_wifi","avr","unowifi","Arduino UNO WiFi"],
    ["edge_control","mbed","edge_control","Arduino Edge Control"],
    ["portenta_h7","mbed","envie_m7","Arduino Portenta H7"],
    ["portenta_h7","mbed","envie_m7_thread_debug","Arduino Portenta H7 (ThreadDebug)"],
    ["portenta_x8","mbed","portenta_x8","Arduino Portenta X8"],
    ["nano_33_ble","mbed","nano33ble","Arduino Nano 33 BLE"],
    ["nano_rp2040","mbed","nanorp2040connect","Arduino Nano RP2040 Connect"],
    ["pico","mbed","pico","Raspberry Pi Pico"],
    ["nicla_sense_me","mbed","nicla_sense","Arduino Nicla Sense ME"],
    ["nicla_voice","mbed","nicla_voice","Arduino Nicla Voice"],
    ["nicla_vision","mbed","nicla_vision","Arduino Nicla Vision"],
    ["opta","mbed","opta","Opta"],
    ["giga_r1","mbed","giga","Arduino Giga R1"],
    ["stella","mbed","stella","Arduino Stella"],
    ["uno_wifi_rev2","megaavr","uno2018","Arduino UNO WiFi Rev2"],
    ["nano_every","megaavr","nona4809","Arduino Nano Every"],
    ["portenta_c33","renesas","portenta_c33","Arduino Portenta C33"],
    ["uno_r4_minima","renesas","minima","Arduino UNO R4 Minima"],
    ["uno_r4_wifi","renesas","unor4wifi","Arduino UNO R4 WiFi"],
    ["nano_r4","renesas","nanor4","Arduino Nano R4"],
    ["opta_digital","renesas","opta_digital","Arduino OPTA DIGITAL"],
    ["opta_analog","renesas","opta_analog","Arduino OPTA ANALOG"],
    ["muxto","renesas","muxto","Science Kit R3 Audio Module"],
    ["zero","samd","arduino_zero_edbg","Arduino Zero (Programming Port)"],
    ["zero","samd","arduino_zero_native","Arduino Zero (Native USB Port)"],
    ["mkr_1000","samd","mkr1000","Arduino MKR 1000 WiFi"],
    ["mkr_zero","samd","mkrzero","Arduino MKR Zero"],
    ["mkr_wifi_1010","samd","mkrwifi1010","Arduino MKR WiFi 1010"],
    ["nano_33_iot","samd","nano_33_iot","Arduino NANO 33 IoT"],
    ["mkr_fox_1200","samd","mkrfox1200","Arduino MKR FOX 1200"],
    ["mkr_wan_1300","samd","mkrwan1300","Arduino MKR WAN 1300"],
    ["mkr_wan_1310","samd","mkrwan1310","Arduino MKR WAN 1310"],
    ["mkr_gsm_1400","samd","mkrgsm1400","Arduino MKR GSM 1400"],
    ["mkr_nb_1500","samd","mkrnb1500","Arduino MKR NB 1500"],
    ["mkr_vidor_4000","samd","mkrvidor4000","Arduino MKR Vidor 4000"],
    ["circuitplay_m0","samd","adafruit_circuitplayground_m0","Adafruit Circuit Playground Express"],
    ["m0_pro","samd","mzero_pro_bl_dbg","Arduino M0 Pro (Programming Port)"],
    ["m0_pro","samd","mzero_pro_bl","Arduino M0 Pro (Native USB Port)"],
    ["m0","samd","mzero_bl","Arduino M0"],
    ["tian","samd","tian","Arduino Tian"],
    ["tian","samd","tian_cons","Arduino Tian (MIPS Console port)"],
    ["giga_r1","zephyr","giga","Arduino Giga R1"],
    ["nano_33_ble","zephyr","nano33ble","Arduino Nano 33 BLE"],
    ["portenta_h7","zephyr","portentah7","Arduino Portenta H7"],
    ["nicla_vision","zephyr","nicla_vision","Arduino Nicla Vision"],
    ["nicla_sense_me","zephyr","nicla_sense","Arduino Nicla Sense ME"],
    ["portenta_c33","zephyr","portentac33","Arduino Portenta C33"],
    ["opta","zephyr","opta","Arduino Opta"],
    ["nano_matter","zephyr","nano_matter","Arduino Nano Matter"],
    ["uno_q","zephyr","unoq","Arduino UNO Q"],
    ["nano_rp2040","zephyr","nano_connect","Arduino Nano RP2040 Connect"],
    ["ventuno_q","zephyr","ventunoq","Arduino Ventuno Q"],
    ["nano_xl_link","zephyr","nanoxllink","Arduino Nano XL Link"],
  ]; // end arduinoIndex
  for (const [type, core, key, humanName] of arduinoIndex) {
    const b = profiles[type];
    if (!b) throw Error('Missing board for ' + key);
    (b.arduinoIds ??= []).push(core + ':' + key);
    const vendor=core==='arc32'?'Intel':'arduino';
    const family={
      mbed:{edge_control:'edge',nano33ble:'nano',nanorp2040connect:'nano',envie_m7:'portenta',envie_m7_thread_debug:'portenta',portenta_x8:'portenta',pico:'rp2040',nicla_sense:'nicla',nicla_voice:'nicla',nicla_vision:'nicla',giga:'giga',opta:'opta',stella:'stella'},
      renesas:{minima:'uno',unor4wifi:'uno',nanor4:'uno',portenta_c33:'portenta'}
    }[core]?.[key];
    (b.targets??=[]).push(vendor+':'+core+':'+key);
    if(family)b.targets.push(vendor+':'+core+'_'+family+':'+key);
    if(core==='zephyr'&&!['unoq','ventunoq'].includes(key))b.targets.push('arduino:zephyr_main:'+key);
    (b.boardNames ??= []).push(key, humanName);
  }
  const targetMap=new Map();
  for(const b of Object.values(profiles)){
    for(const id of b.targets??[]){
      const normalized=id.toLowerCase();
      if(targetMap.has(normalized))throw Error('Duplicate board target '+id);
      targetMap.set(normalized,b.type);
    }
  }
  function resolveBoard(key){
    if(typeof key!=='string')return;
    if(Object.hasOwn(profiles,key))return key;
    return targetMap.get(key.trim().toLowerCase());
  }
  // The same signals drive the inspector and the Python pin lookup.
  function pinRoles(type, contacts) {
    const b = profiles[type];
    const roles = Object.fromEntries(Object.keys(contacts).map((pin) => [pin, []]));
    function tag(pin, key) {
      if (roles[pin] && !roles[pin].includes(key)) roles[pin].push(key);
    }
    for (const pin of Object.keys(contacts)) {
      if (/^(?:[35]V3?|GND\d*|VIN|IOREF)$/.test(pin)) tag(pin, 'POWER');
      if (b.adc.includes(pin)) tag(pin, 'ADC');
      if (b.adcOnly.includes(pin) || b.readonly.includes(pin)) tag(pin, 'INPUT_ONLY');
      if (b.pwm.includes(b.numbers[pin])) tag(pin, 'PWM');
    }
    if (b.led != null) tag(b.pins[b.led], 'LED_BUILTIN');
    b.i2c?.forEach((pin, i) => {
      const signal = i ? 'SCL' : 'SDA';
      for (const contact of [pin, signal]) {
        tag(contact, 'I2C');
        tag(contact, signal);
      }
    });
    CFPorts.defaults(b)?.forEach((n, i) => {
      tag(b.pins[n], 'SPI');
      tag(b.pins[n], ['SCK', 'MISO', 'MOSI', 'SS'][i]);
    });
    for (const [k, n] of Object.entries(b.numbers)) {
      if (k !== b.pins[n]) tag(b.pins[n], k);
    }
    return roles;
  }
  function art(q, id, state = {}) {
    const info = profiles[q.type],
      [w, h, contacts] = models[q.type];
    const color = info.esp ? '#222f43' : info.volts === 5 ? '#007d87' : '#195199';
    // Keep hundreds of library thumbnails light. Full labels remain on the canvas.
    const small = q.id === 'thumb' || q.id === 'labPreview';
    const header = small
      ? '<path d="M8 8H' +
        (w - 8) +
        'M8 ' +
        (h - 8) +
        'H' +
        (w - 8) +
        '" stroke="#e6b654" stroke-width="6" stroke-dasharray="6 12"/>'
      : Object.entries(contacts)
          .map(([pin, [x, y]]) => {
            const bottom = y > 50;
            return (
              '<g transform="translate(' +
              x +
              ' ' +
              y +
              ')"><rect x="-7.7" y="-6" width="15.4" height="12" rx="2" fill="#111923"/><circle r="3.9" fill="#d9ad5b"/><circle r="2.35" fill="#151920"/><text transform="translate(2 ' +
              (bottom ? -11 : 11) +
              ') rotate(-62)" text-anchor="' +
              (bottom ? 'start' : 'end') +
              '" font-size="8.5" fill="#fff">' +
              pin +
              '</text></g>'
            );
          })
          .join('');
    const name = info.name.replace('Arduino ', '');
    return (
      '<rect width="' +
      w +
      '" height="' +
      h +
      '" rx="10" fill="' +
      color +
      '"/>' +
      '<rect x="1" y="1" width="' +
      (w - 2) +
      '" height="' +
      (h - 2) +
      '" rx="10" fill="none" stroke="#fff" opacity=".24"/>' +
      '<rect x="-2" y="58" width="29" height="38" rx="4" fill="#afbac8" stroke="#6f7c88"/><rect x="0" y="65" width="18" height="24" rx="3" fill="#424956"/>' +
      '<g stroke="#9aadb4" stroke-width="4" stroke-dasharray="3 3"><rect x="46" y="55" width="44" height="44" fill="#141d28"/></g>' +
      '<circle cx="53" cy="62" r="2" fill="#7c8794"/><circle cx="105" cy="95" r="3" fill="' +
      (state.powered ? '#53ff8b' : '#799284') +
      '"/>' +
      '<g fill="white" font-family="Inter,Arial,sans-serif"><text x="100" y="76" font-size="' +
      Math.min(13, (w - 108) / (name.length * 0.61)) +
      '" font-weight="700">' +
      name +
      '</text><text x="116" y="98" font-size="10">' +
      info.volts +
      ' V  ·  ' +
      (info.adc.length ? info.bits + ' bit ADC' : 'digital I/O') +
      '</text></g>' +
      header
    );
  }
  window.CFControllers = {resolveBoard,
    pinRoles,
    profiles,
    models,
    titles,
    art,
    has: (type) => Object.hasOwn(profiles, type),
  };
})();

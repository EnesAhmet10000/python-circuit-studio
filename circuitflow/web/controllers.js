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
      blink: esp ? (pins[4] ? 4 : 2) : 5,
      i2c: esp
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
              : ['A4', 'A5'],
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
    const pins = [...seq(d).map((i) => 'D' + i), ...seq(a).map((i) => 'A' + i)];
    add(type, 'Arduino ' + name, v, pins, pins.slice(d), pwm, led, opts);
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
  function esp(type, name, io, analog, led, readonly = [], aliases = {}) {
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
  esp('esp32_p4', 'ESP32-P4', [...seq(24), ...seq(6, 49)], seq(8, 16), 4);
  esp('esp32_h4', 'ESP32-H4', [...seq(6), ...seq(25, 15)], seq(5, 28), 2);
  esp('esp32_s31', 'ESP32-S31', [...seq(20), ...seq(12, 42)], seq(12, 42), 2);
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
  function art(q, id, state = {}) {
    const info = profiles[q.type],
      [w, h, contacts] = models[q.type];
    const color = info.esp ? '#222f43' : info.volts === 5 ? '#007d87' : '#195199';
    const header = Object.entries(contacts)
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
      '<g fill="white" font-family="Inter,Arial,sans-serif"><text x="105" y="76" font-size="13" font-weight="700">' +
      name +
      '</text><text x="116" y="98" font-size="10">' +
      info.volts +
      ' V  ·  ' +
      (info.adc.length ? info.bits + ' bit ADC' : 'digital I/O') +
      '</text></g>' +
      header
    );
  }
  window.CFControllers = { profiles, models, titles, art, has: (type) => Object.hasOwn(profiles, type) };
})();

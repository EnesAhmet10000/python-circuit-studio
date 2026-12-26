// High-level I2C transactions and display state. No host APIs or user code execution.
(() => {
  const addresses = {
    pca9685: 64,
    as5600: 54,
    as5600l: 64,
    as5048b: 64,
    mt6701: 6,
    ina219: 0x40,
    ina226: 0x40,
    ina228: 0x40,
    ina237: 0x40,
    ina238: 0x40,
    ina260: 0x40,
    ina3221: 0x40,
    ads1013: 0x48,
    ads1014: 0x48,
    ads1015: 0x48,
    ads1113: 0x48,
    ads1114: 0x48,
    ads1115: 0x48,
    vl53l3cx: 0x29,
    vl53l4cd: 0x29,
    vl53l4cx: 0x29,
    vl53l4ed: 0x29,
    vl53l5cx: 0x29,
    vl53l7cx: 0x29,
    vl53l8cx: 0x29,
    vl53l8ch: 0x29,
    vl53l0x: 0x29,
    vl53l1x: 0x29,
    bmp180: 0x77,
    bmp280: 0x76,
    bmp388: 0x77,
    bme280: 0x76,
    bme680: 0x77,
    aht10: 0x38,
    aht20: 0x38,
    si7021: 0x40,
    tmp102: 0x48,
    mlx90614: 0x5a,
    bh1750: 0x23,
    tsl2561: 0x39,
    veml7700: 0x10,
    tcs34725: 0x29,
    apds9960: 0x39,
    mpu6050: 0x68,
    mpu9250: 0x68,
    lsm6ds3: 0x6a,
    adxl345: 0x53,
    lis3dh: 0x18,
    hmc5883l: 0x1e,
    qmc5883l: 0x0d,
    sgp30: 0x58,
    ccs811: 0x5a,
    scd30: 0x61,
    mlx90393: 0x0c,
    mag3110: 0x0e,
    veml6075: 0x10,
    pmsa003i: 0x12,
    mprls: 0x18,
    ags02ma: 0x1a,
    fxos8700: 0x1f,
    as7262: 0x49,
    ltr390: 0x53,
    sgp40: 0x59,
    tlv493d: 0x5e,
    mcp9600: 0x60,
    mpl115a2: 0x60,
    mpl3115a2: 0x60,
    dps310: 0x77,
    ms5607: 0x77,
    ms5611: 0x77,
    mcp9808: 0x18,
    pct2075: 0x48,
    tmp117: 0x48,
    adt7410: 0x48,
    tmp006: 0x40,
    tmp007: 0x40,
    hdc1008: 0x40,
    htu21d_f: 0x40,
    htu31d: 0x40,
    am2315: 0x5c,
    am2320: 0x5c,
    hts221: 0x5f,
    lps22: 0x5c,
    lps25: 0x5d,
    lps33hw: 0x5d,
    lps35hw: 0x5d,
    lis331: 0x18,
    mma8451: 0x1d,
    adxl343: 0x53,
    lis2mdl: 0x1e,
    lis3mdl: 0x1c,
    itg3200: 0x68,
    l3gd20h: 0x6a,
    lsm6ds33: 0x6a,
    lsm6dsox: 0x6a,
    icm_20649: 0x68,
    bno055: 0x28,
    bno085: 0x4a,
    isl29125: 0x44,
    vcnl4040: 0x60,
    tsl2591: 0x29,
    vl6180x: 0x29,
    vcnl4010: 0x13,
    lcd1602: 0x27,
    lcd2004: 0x27,
    ssd1306: 0x3c,
    ssd1306_32: 0x3c,
  };
  // Sensor protocols are shared by the wired bus, catalog and inspector.
  const ambient = Object.create(null);
  function family(keys, kind, address, channels, command, period = 0) {
    for (const key of keys.split(' ')) {
      addresses[key] = address;
      ambient[key] = { kind, channels, command, period };
    }
  }
  const climate = 'celsius humidity',
    particles = 'pm1 pm25 pm4 pm10',
    air = particles + ' humidity celsius',
    gases = air + ' vocIndex noxIndex';
  family('sht20 sht21 sht25', 'sht2', 0x40, climate, 0xf3);
  family('sts21', 'sht2', 0x40, 'celsius', 0xf3);
  family('sht30 sht31 sht33 sht35 sht85', 'sht3', 0x44, climate, 0x2400);
  family('sts30 sts31 sts32 sts33 sts35', 'sht3', 0x4a, 'celsius', 0x2400);
  family('sht40 sht41 sht43 sht45', 'sht4', 0x44, climate, 0xfd);
  family('sts4l sts40 sts41', 'sht4', 0x44, 'celsius', 0xfd);
  family('shtc1 shtc3 shtw2', 'shtc', 0x70, climate, 0x7866);
  family('scd40 scd41 scd42 scd43', 'scd', 0x62, 'carbon ' + climate, 0xec05, 5000);
  family('sen50', 'sen5', 0x69, particles, 0x03c4, 1000);
  family('sen54', 'sen5', 0x69, air + ' vocIndex', 0x03c4, 1000);
  family('sen55', 'sen5', 0x69, gases, 0x03c4, 1000);
  family('sen62', 'sen6', 0x6b, air, 0x04a3, 1000);
  family('sen63c', 'sen6', 0x6b, air + ' carbon', 0x0471, 1000);
  family('sen65', 'sen6', 0x6b, gases, 0x0446, 1000);
  family('sen66', 'sen6', 0x6b, gases + ' carbon', 0x0300, 1000);
  family('sen68', 'sen6', 0x6b, gases + ' hchoPpb', 0x0467, 1000);
  family('sen69c', 'sen6', 0x6b, gases + ' hchoPpb carbon', 0x04b5, 1000);
  family('sps30', 'sps', 0x69, particles + ' nc05 nc1 nc25 nc4 nc10 sizeNm', 0x0300, 1000);

  function crc8(word, initial = 255) {
    let crc = initial;
    for (const byte of [word >> 8, word & 255]) {
      crc ^= byte;
      for (let i = 0; i < 8; i++) crc = ((crc << 1) ^ (crc & 128 ? 0x31 : 0)) & 255;
    }
    return crc;
  }
  const scaled = (value, max = 65535) => Math.min(max, Math.max(0, Math.round(value)));
  function environmentWords(spec, values, command) {
    const { kind } = spec;
    if (kind === 'scd') {
      const [ppm, temp, humidity] = values;
      return [ppm, scaled(((temp + 45) * 65535) / 175), scaled((humidity * 65535) / 100)];
    }
    const [t, rh] = values;
    if (kind === 'sht2') {
      const humidity = command === 0xf5 || command === 0xe5;
      return [
        humidity
          ? (scaled(((rh + 6) * 65536) / 125) & 0xfffc) | 2
          : scaled(((t + 46.85) * 65536) / 175.72) & 0xfffc,
      ];
    }
    if (kind === 'sps') return values;
    if (kind === 'sen5' || kind === 'sen6') {
      const keys = spec.channels.split(' ');
      const words = values.map(
        (v, i) => Math.round(v * ({ humidity: 100, celsius: 200, carbon: 1 }[keys[i]] ?? 10)) & 65535,
      );
      if (kind === 'sen5') while (words.length < 8) words.push(0x7fff);
      return words;
    }
    const full = kind === 'shtc' ? 65536 : 65535;
    const result = [scaled(((t + 45) * full) / 175)];
    if (rh != null) result.push(scaled(kind === 'sht4' ? ((rh + 6) * 65535) / 125 : (rh * full) / 100));
    if (kind === 'shtc' && [0x5c24, 0x58e0, 0x44de, 0x401a].includes(command)) result.reverse();
    return result;
  }
  // Per physical device, including equal addresses on different switch ports.
  function environmentCommand(spec, state, device, bytes, now) {
    const { kind, period } = spec;
    const narrow = kind === 'sht4' || kind === 'sht2';
    const cmd = narrow ? bytes[0] : (bytes[0] << 8) | bytes[1];
    state.pending = null;
    if (kind === 'sps' && cmd === 0x10) {
      if (bytes.length !== 5 || bytes[2] !== 5 || bytes[3] !== 0 || bytes[4] !== crc8(0x0500)) return 3;
    } else if (bytes.length !== (narrow ? 1 : 2)) return 3;
    const prepare = (words, delay, consume = false) => {
      state.pending = { words, ready: now + delay, consume };
      return 0;
    };
    if (period) {
      const co2 = kind === 'scd';
      if (cmd === (co2 ? 0x21b1 : kind === 'sps' ? 0x10 : 0x21)) {
        state.next = now + period;
        return 0;
      }
      if (cmd === (co2 ? 0x3f86 : 0x104)) {
        delete state.next;
        return 0;
      }
      if (state.next == null) return 3;
      if (cmd === (co2 ? 0xe4b8 : 0x0202))
        return prepare([Number(now >= state.next)], kind === 'sen6' ? 20 : 1);
      if (cmd !== spec.command) return 3;
      if (now >= state.next)
        return prepare(environmentWords(spec, device.channels, cmd), kind === 'sen6' ? 20 : 1, true);
      return 0;
    }
    if (kind === 'shtc') {
      if (cmd === 0x3517 || cmd === 0xb098) {
        state.asleep = cmd === 0xb098;
        return 0;
      }
      if (state.asleep) return 3;
    }
    const duration = {
      sht2: { 0xf3: 85, 0xe3: 0, 0xf5: 29, 0xe5: 0 },
      sht3: { 0x2400: 16, 0x240b: 7, 0x2416: 5, 0x2c06: 0, 0x2c0d: 0, 0x2c10: 0 },
      sht4: { 0xfd: 10, 0xf6: 5, 0xe0: 2 },
      shtc: { 0x7866: 15, 0x58e0: 15, 0x7ca2: 0, 0x5c24: 0, 0x609c: 1, 0x401a: 1, 0x6458: 0, 0x44de: 0 },
    }[kind][cmd];
    if (duration == null || (kind === 'sht2' && device.channels.length < 2 && [0xe5, 0xf5].includes(cmd)))
      return 3;
    return prepare(environmentWords(spec, device.channels, cmd), duration);
  }
  const screens = {
    lcd1602: [16, 2, false],
    lcd2004: [20, 4, false],
    ssd1306: [128, 64, true],
    ssd1306_32: [128, 32, true],
  };
  const models = {},
    titles = {
      address: 'عنوان I²C العشري|I²C address (decimal)|I²C adresi (ondalık)',
      lcd1602: 'شاشة LCD 16×2|LCD 16×2 I²C|LCD 16×2 I²C',
      lcd2004: 'شاشة LCD 20×4|LCD 20×4 I²C|LCD 20×4 I²C',
      ssd1306: 'شاشة OLED 128×64|OLED SSD1306 128×64|OLED SSD1306 128×64',
      ssd1306_32: 'شاشة OLED 128×32|OLED SSD1306 128×32|OLED SSD1306 128×32',
    };
  for (const [type, [cols, rows, oled]] of Object.entries(screens)) {
    const w = oled ? 194 : cols * 13 + 50,
      h = oled ? (rows === 64 ? 144 : 100) : rows * 24 + 80;
    models[type] = [
      w,
      h,
      Object.fromEntries(
        ['vcc', 'gnd', 'sda', 'scl'].map((key, i) => [key, [w / 2 + (i - 1.5) * 18, h - 4]]),
      ),
      { address: addresses[type] },
    ];
  }
  const pcaPins = { vcc: [4, 32], gnd: [4, 55], sda: [4, 78], scl: [4, 101], oe: [4, 124] };
  for (let n = 0; n < 16; n++) pcaPins['p' + n] = [225, 23 + n * 18];
  models.pca9685 = [229, 316, pcaPins, { address: 0x40 }];
  titles.pca9685 = 'PCA9685 · متحكّم 16 قناة|PCA9685 · 16-channel PWM|PCA9685 · 16 kanal PWM';
  function pwmArt(state) {
    let svg = `<rect x="14" y="2" width="201" height="312" rx="9" fill="#20335b" stroke="#0d1a36" stroke-width="2"/>
      <rect x="131" y="11" width="78" height="294" rx="4" fill="#101e3b"/>
      <path d="M36 152h72v88H36Z" stroke="#cdd0d7" stroke-width="10" stroke-dasharray="3 4" fill="#102030"/>
      <circle cx="45" cy="162" r="3" fill="#e9c891"/>
      <g font-family="monospace" font-size="11" fill="#e7f1ff">
      <text x="72" y="194" text-anchor="middle" font-weight="bold">PCA9685</text>
      <text x="72" y="211" text-anchor="middle" fill="#80d7ed">16 × PWM</text>
      <circle cx="103" cy="32" r="5" fill="${state.powered ? '#74ffc8' : '#396384'}"/>
      <text x="71" y="275" text-anchor="middle" fill="#8ffbd8">${state.enabled ? Number(state.frequency.toFixed(1)) + ' Hz' : '—'}</text>`;
    for (const [i, k] of ['VCC', 'GND', 'SDA', 'SCL', 'OE'].entries())
      svg += `<text x="23" y="${36 + 23 * i}">${k}</text>`;
    for (let n = 0; n < 16; n++) {
      const y = 23 + n * 18,
        d = state.duties?.[n] || 0;
      svg += `<rect x="138" y="${y - 4}" width="39" height="8" rx="2" fill="#2b4063"/><rect x="138" y="${y - 4}" width="${d ? Math.max(2, d * 39) : 0}" height="8" rx="2" fill="#6ff6d0"/><text x="201" y="${y + 4}" text-anchor="end" fill="${d ? '#83ffda' : '#9dacc4'}">${n}</text>`;
    }
    return svg + '</g>';
  }
  function resetPwm() {
    const r = Array(256).fill(0);
    r[0] = 1;
    r[1] = 4;
    r[254] = 30;
    for (let i = 0; i < 16; i++) r[9 + 4 * i] = 16;
    return r;
  }
  function writePwm(r, reg, b) {
    if (reg === 254) {
      if (r[0] & 16) r[reg] = Math.max(3, b);
      return;
    }
    if (reg >= 250 && reg <= 253) {
      for (let i = 0; i < 16; i++) writePwm(r, 6 + 4 * i + reg - 250, b);
      return;
    }
    if (reg < 2 || (reg >= 6 && reg < 70)) r[reg] = reg >= 6 && reg % 2 ? b & 31 : b;
  }
  function pwmValue(r, p) {
    return r[p] + 256 * r[p + 1];
  }
  function decodePwm(r = resetPwm()) {
    const frequency = 25000000 / (4096 * (r[254] + 1));
    const duties = Array.from({ length: 16 }, (_, i) => {
      const on = pwmValue(r, 6 + i * 4),
        off = pwmValue(r, 8 + i * 4);
      return off & 4096 ? 0 : on & 4096 ? 1 : ((off - on) & 4095) / 4096;
    });
    return { frequency, duties, sleeping: !!(r[0] & 16), widths: duties.map((d) => (d * 1e6) / frequency) };
  }
  function readAngle(device, spec, p) {
    const value = device.channels?.[0];
    if (!Number.isFinite(value)) return;
    const raw = Math.floor((value * 2 ** spec.bits) / 360);
    if (spec.bits === 12) {
      if (p === 12 || p === 14) return raw >> 8;
      if (p === 13 || p === 15) return raw & 255;
    }
    if (p === spec.base) return raw >> 6;
    if (p === spec.base + 1) return (raw & 63) << spec.shift;
  }
  // A switch accepts a bit mask. A multiplexer selects one port using the enable bit and index.
  const switches = Object.create(null);
  for (const [type, count, enable = 0, reset = 0] of [
    ['tca9548a', 8],
    ['tca9546a', 4],
    ['tca9545a', 4],
    ['tca9543a', 2],
    ['pca9548a', 8],
    ['pca9546a', 4],
    ['pca9545a', 4],
    ['pca9543a', 2],
    ['pca9547', 8, 8, 8],
    ['pca9544a', 4, 4],
    ['pca9542a', 2, 4],
    ['pca9540b', 2, 4],
  ]) {
    const spec = (switches[type] = { count, enable, reset });
    addresses[type] = 0x70;
    const width = 188,
      height = 48 + count * 35;
    const pins = { vcc: [4, 28], gnd: [4, 50], sda: [4, 72], scl: [4, 94] };
    for (let i = 0; i < count; i++) {
      pins['sd' + i] = [width - 4, 31 + i * 35];
      pins['sc' + i] = [width - 4, 46 + i * 35];
    }
    models[type] = [width, height, pins, { address: 0x70 }];
    titles[type] = (enable ? 'محدّد قنوات|Multiplexer|Çoklayıcı' : 'مفتاح قنوات|Bus switch|Hat anahtarı')
      .split('|')
      .map((s) => type.toUpperCase() + ' · ' + s)
      .join('|');
  }
  function selectedMask(spec, byte = spec.reset) {
    if (!spec.enable) return byte & ((1 << spec.count) - 1);
    const index = byte & (spec.enable - 1);
    return byte & spec.enable && index < spec.count ? 1 << index : 0;
  }
  function switchArt(q, state) {
    const [w, h, pins] = models[q.type],
      spec = switches[q.type],
      mid = h / 2;
    let svg =
      '<rect x="14" y="1" width="160" height="' +
      (h - 2) +
      '" rx="9" fill="#2c3567" stroke="#152147" stroke-width="2"/>';
    for (const x of [23, 165])
      for (const y of [10, h - 10])
        svg +=
          '<circle cx="' + x + '" cy="' + y + '" r="4.5" stroke="#d4b66b" stroke-width="2" fill="#19223d"/>';
    for (let i = 0; i < spec.count; i++) {
      const on = !!(state.mask & (1 << i)),
        y = 38 + 35 * i;
      const tone = on ? '#60ffd0' : '#6174a2';
      svg +=
        '<path d="M90 ' +
        mid +
        'H107V' +
        y +
        'H136" fill="none" stroke="' +
        tone +
        '" stroke-width="1.7"/><rect x="118" y="' +
        (y - 10) +
        '" width="20" height="20" rx="5" fill="' +
        tone +
        '"/><text x="128" y="' +
        (y + 4) +
        '" text-anchor="middle" font-weight="bold" font-size="11" fill="#16234a">' +
        i +
        '</text>';
    }
    svg +=
      '<rect x="55" y="' +
      (mid - 20) +
      '" width="39" height="40" rx="3" fill="#131e2f" stroke="#b0bed3" stroke-width="4" stroke-dasharray="3 3"/><circle cx="62" cy="' +
      (mid - 12) +
      '" r="2" fill="#ddd"/><text x="74" y="' +
      (mid + 5) +
      '" fill="#dae2f9" font-size="10" text-anchor="middle">I²C</text>';
    svg +=
      '<text x="79" y="17" font-weight="bold" font-size="12" text-anchor="middle" fill="white">' +
      q.type.toUpperCase() +
      '</text><circle cx="52" cy="' +
      (h - 14) +
      '" r="3" fill="' +
      (state.powered ? '#6bf7c6' : '#7891ae') +
      '"/><text x="78" y="' +
      (h - 10) +
      '" font-size="10" fill="#fff" text-anchor="middle">0x' +
      (q.props?.address ?? addresses[q.type]).toString(16).toUpperCase() +
      '</text>';
    for (const [k, [x, y]] of Object.entries(pins)) {
      const left = x < 20;
      svg +=
        '<path d="M' +
        x +
        ' ' +
        y +
        'h' +
        (left ? 12 : -12) +
        '" stroke="#dbb968" stroke-width="4"/><text x="' +
        (left ? 20 : 168) +
        '" y="' +
        (y + 3) +
        '" text-anchor="' +
        (left ? 'start' : 'end') +
        '" fill="white" font-size="9">' +
        k.toUpperCase() +
        '</text>';
    }
    return svg;
  }
  const escape = (s) => String(s).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
  function art(q, id, state = {}) {
    if (q.type === 'pca9685') return pwmArt(state);
    if (switches[q.type]) return switchArt(q, state);
    const [w, h, pins] = models[q.type],
      [cols, rows, oled] = screens[q.type];
    const pane = state.screen;
    const active = state.powered && pane?.on;
    const ink = oled ? '#99efff' : pane?.light ? '#d2ffbd' : '#5c806a';
    const bg = oled ? '#090d1b' : active && pane.light ? '#123756' : '#172b30';
    let svg =
      '<rect width="' +
      w +
      '" height="' +
      (h - 17) +
      '" rx="7" fill="' +
      (oled ? '#28498a' : '#167465') +
      '" stroke="#193549"/>';
    for (const x of [9, w - 9])
      for (const y of [9, h - 26])
        svg +=
          '<circle cx="' +
          x +
          '" cy="' +
          y +
          '" r="5" fill="#cbc3a8"/><circle cx="' +
          x +
          '" cy="' +
          y +
          '" r="3" fill="#18222c"/>';
    svg +=
      '<rect x="14" y="10" width="' +
      (w - 28) +
      '" height="' +
      (h - 50) +
      '" rx="5" fill="#1b2431" stroke="#0d1821" stroke-width="3"/>';
    svg +=
      '<rect x="20" y="15" width="' +
      (w - 40) +
      '" height="' +
      (h - 60) +
      '" rx="3" fill="' +
      bg +
      '" stroke="#4f6075"/>';
    if (active && oled) {
      svg +=
        '<svg x="21" y="16" width="' +
        (w - 42) +
        '" height="' +
        (h - 62) +
        '" viewBox="0 0 128 ' +
        rows +
        '" overflow="hidden">';
      for (const op of pane.ops) {
        const color = op.color ? ink : bg;
        if (op.kind === 'text')
          svg +=
            '<text style="white-space:pre" x="' +
            op.x +
            '" y="' +
            (op.y + 7 * op.size) +
            '" font-family="Consolas,monospace" font-size="' +
            9 * op.size +
            '" textLength="' +
            op.text.length * op.size * 6 +
            '" lengthAdjust="spacingAndGlyphs" fill="' +
            color +
            '">' +
            escape(op.text) +
            '</text>';
        if (op.kind === 'line')
          svg += '<path d="M' + op.x + ' ' + op.y + 'L' + op.w + ' ' + op.h + '" stroke="' + color + '"/>';
        if (op.kind === 'rect' || op.kind === 'fill')
          svg +=
            '<rect x="' +
            op.x +
            '" y="' +
            op.y +
            '" width="' +
            op.w +
            '" height="' +
            op.h +
            '" stroke="' +
            color +
            '" fill="' +
            (op.kind === 'fill' ? color : 'none') +
            '"/>';
      }
      svg += '</svg>';
    } else if (active && pane) {
      for (let i = 0; i < rows; i++)
        svg +=
          '<text x="25" y="' +
          (34 + i * 24) +
          '" font-size="19" fill="' +
          ink +
          '" style="white-space:pre" font-family="Consolas,monospace" textLength="' +
          cols * 13 +
          '" lengthAdjust="spacingAndGlyphs">' +
          escape(pane.lines[i]) +
          '</text>';
    } else if (!state.powered) {
      svg +=
        '<text x="' +
        w / 2 +
        '" y="' +
        ((h - 30) / 2 + 6) +
        '" font-family="Consolas,monospace" text-anchor="middle" font-size="17" fill="#a0e5e0">' +
        (oled ? 'OLED ' : 'LCD ') +
        cols +
        '×' +
        rows +
        '</text>';
    }
    for (const [label, [x, y]] of Object.entries(pins))
      svg +=
        '<text x="' +
        x +
        '" y="' +
        (y - 17) +
        '" font-size="7" text-anchor="middle" fill="white">' +
        label.toUpperCase() +
        '</text><path d="M' +
        x +
        ' ' +
        (y - 14) +
        'v14" stroke="#d1b060" stroke-width="4"/>';
    return svg;
  }
  // Supported headers are parsed as syntax only. No libraries are loaded.
  const methods = {
    Adafruit_PWMServoDriver: {
      begin: [0],
      setPWMFreq: [1],
      setPWM: [3],
      setPin: [2, 3],
      writeMicroseconds: [2],
      readPrescale: [0],
      getPWM: [1, 2],
      sleep: [0],
      wakeup: [0],
      reset: [0],
    },
    Wire: {
      begin: [0, 2],
      beginTransmission: [1],
      endTransmission: [0, 1],
      write: [1],
      requestFrom: [2, 3],
      available: [0],
      read: [0],
    },
    LiquidCrystal_I2C: {
      init: [0],
      begin: [0, 2],
      backlight: [0],
      noBacklight: [0],
      clear: [0],
      home: [0],
      setCursor: [2],
      print: [1, 2],
      display: [0],
      noDisplay: [0],
    },
    Adafruit_SSD1306: {
      begin: [2, 3, 4],
      clearDisplay: [0],
      display: [0],
      setTextSize: [1],
      setCursor: [2],
      setTextColor: [1, 2],
      print: [1, 2],
      println: [0, 1, 2],
      drawLine: [5],
      drawRect: [5],
      fillRect: [5],
      drawPixel: [3],
    },
    Adafruit_BME280: { begin: [0, 1], readHumidity: [0], readTemperature: [0], readPressure: [0] },
    Adafruit_BMP280: { begin: [0, 1], readTemperature: [0], readPressure: [0] },
    Servo: {
      attach: [1, 3],
      detach: [0],
      attached: [0],
      write: [1],
      writeMicroseconds: [1],
      read: [0],
      readMicroseconds: [0],
    },
    DHT: { begin: [0], readTemperature: [0, 1], readHumidity: [0] },
  };
  const constructors = {
    Adafruit_PWMServoDriver: [0, 1],
    LiquidCrystal_I2C: [3],
    Adafruit_SSD1306: [4],
    Adafruit_BME280: [0],
    Adafruit_BMP280: [0],
    DHT: [2],
    Servo: [0],
  };
  // Return signed 16-bit sample bytes. Ranges affect raw data only. The
  // editor and sensorRead always use physical units (g and degrees/second).
  function imuBytes(device, imu, config) {
    const { family, identity, idReg, gyroReg, accelReg, bigEndian, wide } = imu;
    const r = { ...config, [idReg]: identity };
    const [x, y, z, gx, gy, gz, t] = device.channels;
    let a = wide ? 8192 : 16384,
      g = wide ? 65.5 : 131;
    const sample = (p, v) => {
      const n = Math.max(-32768, Math.min(32767, Math.round(v)));
      r[p] = bigEndian ? (n >> 8) & 255 : n & 255;
      r[p + 1] = bigEndian ? n & 255 : (n >> 8) & 255;
    };
    switch (family) {
      case 'mpu':
        a = [16384, 8192, 4096, 2048][(r[28] >> 3) & 3];
        g = [131, 65.5, 32.8, 16.4][(r[27] >> 3) & 3];
        // Only MPU6050 exposes temperature in this channel layout.
        sample(65, device.type === 'mpu6050' ? (t - 36.53) * 340 : 0);
        break;
      case 'bmi': {
        const index = device.type === 'bmi160' ? ({ 3: 0, 5: 1, 8: 2, 12: 3 }[r[65]] ?? 0) : r[65] & 3;
        a /= 2 ** index;
        g = [16.4, 32.8, 65.6, 131.2, 262.4][r[67] & 7] ?? 16.4;
        break;
      }
      case 'icm':
        break;
      default: {
        const scale = family === 'st' ? (r[16] >> 2) & 3 : 0;
        a = 1000 / ((wide ? 2 : 1) * [0.061, 0.488, 0.122, 0.244][scale]);
        g = 1000 / (family === 'st' ? (r[17] & 2 ? 4.375 : [8.75, 17.5, 35, 70][(r[17] >> 2) & 3]) : 8.75);
      }
    }
    for (let i = 0; i < 3; i++) {
      sample(accelReg + 2 * i, [x, y, z][i] * a);
      sample(gyroReg + 2 * i, [gx, gy, gz][i] * g);
    }
    return r;
  }
  function imuDefaults({ family }, type) {
    if (family === 'mpu') return { 25: 0, 26: 0, 27: 0, 28: 0, 107: 0 };
    if (family === 'st') return { 16: 0, 17: 0, 18: 4 };
    if (family === 'bmi') return { 65: type === 'bmi160' ? 3 : 0, 67: 0 };
    return {};
  }
  function runtime(board, fail) {
    const configs = new Map(),
      sampling = new Map(),
      packets = new Map();
    const environmentPackets = () => Object.fromEntries([...packets].map(([id, data]) => [id, data.slice()]));
    function imuConfig(device, imu) {
      if (!configs.has(device.id)) configs.set(device.id, imuDefaults(imu, device.type));
      return configs.get(device.id);
    }
    const objects = new Map([['Wire', { kind: 'Wire' }]]);
    const drivers = Object.create(null);
    const registersFor = (id) => (drivers[id] ??= resetPwm());
    const controls = Object.create(null),
      pending = new Map();
    function stopCondition() {
      for (const [key, value] of pending) controls[key] = value;
      pending.clear();
    }
    const displays = new Map(),
      pointers = new Map();
    let pair = board.i2c,
      tx = null,
      rx = [];
    function num(n, min = -32768, max = 32767) {
      if (!Number.isFinite(n) || n < min || n > max) fail('Invalid display or bus argument.');
      return Math.trunc(n);
    }
    function addr(n) {
      if (!Number.isInteger(n) || n < 0 || n > 127) fail('Use a 7-bit I2C address.');
      return n;
    }
    function create(name, kind, args) {
      const [a, b, c, d] = args;
      const obj = { kind, x: 0, y: 0, size: 1, color: 1, light: false, on: true, ops: [], lines: [] };
      if (kind === 'Adafruit_PWMServoDriver') obj.address = addr(a ?? 64);
      if (kind === 'LiquidCrystal_I2C') {
        obj.address = addr(a);
        obj.type = b === 16 && c === 2 ? 'lcd1602' : b === 20 && c === 4 ? 'lcd2004' : null;
        if (!obj.type) fail('Choose a 16x2 or 20x4 LCD.');
        obj.cols = b;
        obj.rows = c;
        obj.lines = Array(c).fill(' '.repeat(b));
      }
      if (kind === 'Adafruit_SSD1306') {
        if (a !== 128 || ![32, 64].includes(b) || c !== -1000 || d !== -1)
          fail('Use a 128x32 or 128x64 OLED with &Wire and -1 reset.');
        obj.type = b === 64 ? 'ssd1306' : 'ssd1306_32';
        obj.rows = b;
      }
      if (kind === 'DHT') {
        if (![11, 22].includes(b) || !board.pins[a]) fail('Choose DHT11 or DHT22 and a valid pin.');
        obj.pin = board.pins[a];
        obj.type = 'dht' + b;
      }
      if (kind === 'Adafruit_BME280' || kind === 'Adafruit_BMP280') obj.type = kind.slice(9).toLowerCase();
      objects.set(name, obj);
    }
    function call(name, args, inputs, outputs, pullups, now = 0) {
      const [key, method] = name.split('.');
      let obj = objects.get(key);
      if (!obj) fail('Initialize ' + key + ' before use.');
      const [a, b, c, d, e] = args;
      const find = (address, scan = false) => {
        if (!pair || !inputs.device) fail('Connect an I2C bus and set its pins with Wire.begin(sda,scl).');
        return inputs.device(pair, addr(address), outputs, pullups, scan);
      };
      if (obj.kind === 'Adafruit_PWMServoDriver') {
        const device = find(obj.address, method === 'begin');
        if (method === 'begin' && device?.type !== 'pca9685') return 0;
        if (device.type !== 'pca9685') fail('Expected a PCA9685 at this address.');
        const r = registersFor(device.id);
        if (method === 'begin') {
          r[0] = 0x21;
          r[254] = Math.round(25e6 / 4096 / 1000) - 1;
          return 1;
        }
        if (method === 'reset') {
          r[0] = 0;
          return 0;
        }
        if (method === 'sleep') {
          r[0] |= 16;
          return 0;
        }
        if (method === 'wakeup') {
          r[0] &= ~16;
          return 0;
        }
        if (method === 'readPrescale') return r[254];
        if (method === 'setPWMFreq') {
          if (!Number.isFinite(a) || a <= 0) fail('PWM frequency must be positive.');
          r[254] = Math.max(3, Math.min(255, Math.round(25e6 / 4096 / a) - 1));
          r[0] = (r[0] | 32) & ~16;
          return 0;
        }
        const p = 6 + 4 * num(a, 0, 15);
        if (method === 'getPWM') return pwmValue(r, p + (b ? 2 : 0));
        let on = 0,
          off = 0;
        if (method === 'setPWM') {
          on = num(b, 0, 4096);
          off = num(c, 0, 4096);
        }
        if (method === 'writeMicroseconds')
          off = Math.min(4095, Math.round((num(b, 0, 65535) * 25) / (r[254] + 1)));
        if (method === 'setPin') {
          const level = Math.min(4095, num(b, 0, 65535)),
            v = c ? 4095 - level : level;
          if (!v) off = 4096;
          else if (v === 4095) on = 4096;
          else off = v;
        }
        for (const [i, v] of [on & 255, on >> 8, off & 255, off >> 8].entries()) writePwm(r, p + i, v);
        return 0;
      }
      if (key === 'Wire') {
        switch (method) {
          case 'begin':
            if (args.length) {
              if (
                !Number.isInteger(a) ||
                !Number.isInteger(b) ||
                !board.pins[a] ||
                !board.pins[b] ||
                a === b ||
                [board.pins[a], board.pins[b]].some(
                  (p) => board.readonly.includes(p) || board.adcOnly.includes(p),
                )
              )
                fail('Invalid I2C pin pair.');
              pair = [board.pins[a], board.pins[b]];
            }
            if (!pair) fail('Choose two pins with Wire.begin(sda,scl).');
            return 1;
          case 'beginTransmission':
            tx = { address: addr(a), bytes: [] };
            return 0;
          case 'write':
            if (!tx) fail('Call Wire.beginTransmission first.');
            if (tx.bytes.length >= 32) return 0;
            tx.bytes.push(num(a, 0, 255));
            return 1;
          case 'endTransmission': {
            if (!tx) fail('Call Wire.beginTransmission first.');
            const { address, bytes } = tx;
            tx = null;
            const device = find(address, true);
            const spec = switches[device?.type];
            const imu = device && rootSmart(device.type)?.imu;
            const sensor = ambient[device?.type];
            if (sensor && bytes.length) {
              if (!sampling.has(device.id)) sampling.set(device.id, {});
              const status = environmentCommand(sensor, sampling.get(device.id), device, bytes, now);
              if (a === undefined || a) stopCondition();
              return status;
            }
            if (imu && bytes.length) {
              let p = bytes[0];
              const cfg = imuConfig(device, imu);
              for (const byte of bytes.slice(1)) {
                if (!Object.hasOwn(cfg, p)) {
                  if (a === undefined || a) stopCondition();
                  return 3;
                }
                if ((p === 107 && byte & 128) || (imu.family === 'st' && p === 18 && byte & 1))
                  Object.assign(cfg, imuDefaults(imu, device.type));
                else cfg[p] = byte;
                p = (p + 1) & 255;
              }
              pointers.set(device.id, p);
            } else if (device?.type === 'pca9685' && bytes.length) {
              const r = registersFor(device.id);
              let p = bytes[0];
              for (const byte of bytes.slice(1)) {
                writePwm(r, p, byte);
                if (r[0] & 32) p = (p + 1) & 255;
              }
              pointers.set(device.id, p);
            } else if (spec && bytes.length) {
              const value = bytes.at(-1);
              pending.set(device.id, spec.enable ? value & (2 * spec.enable - 1) : selectedMask(spec, value));
            } else if (device && bytes.length === 1) pointers.set(device.id, bytes[0]);
            if (a === undefined || a) stopCondition();
            return !device ? 2 : !spec && !imu && device.type !== 'pca9685' && bytes.length > 1 ? 3 : 0;
          }
          case 'requestFrom': {
            rx = [];
            const device = find(a, true),
              count = num(b, 0, 32);
            const spec = switches[device?.type];
            if (spec && count) rx = Array(count).fill(controls[device.id] ?? spec.reset);
            if (c === undefined || c) stopCondition();
            if (!device || spec) return rx.length;
            const sensor = ambient[device.type];
            if (sensor) {
              const state = sampling.get(device.id),
                pending = state?.pending;
              if (!count || !pending || now < pending.ready) return 0;
              state.pending = null;
              if (pending.consume)
                state.next += sensor.period * (1 + Math.floor((now - state.next) / sensor.period));
              rx = pending.words
                .flatMap((word) => [
                  (word >> 8) & 255,
                  word & 255,
                  crc8(word, sensor.kind === 'sht2' ? 0 : 255),
                ])
                .slice(0, count);
              packets.set(device.id, rx.slice());
              return rx.length;
            }
            const imu = rootSmart(device.type)?.imu;
            if (imu) {
              let p = pointers.get(device.id) ?? 0;
              const cfg = imuConfig(device, imu),
                bytes = imuBytes(device, imu, cfg);
              while (rx.length < count && Object.hasOwn(bytes, p)) {
                rx.push(bytes[p]);
                if (imu.family !== 'st' || cfg[18] & 4) p = (p + 1) & 255;
              }
              pointers.set(device.id, p);
              return rx.length;
            }
            const encoder = rootSmart(device.type)?.encoder;
            if (encoder || device.type === 'pca9685') {
              let p = pointers.get(device.id) ?? 0;
              const r = encoder ? null : registersFor(device.id);
              for (let i = 0; i < count; i++) {
                const value = encoder ? readAngle(device, encoder, p) : r[p];
                if (value === undefined) break;
                rx.push(value);
                if (encoder || r[0] & 32) p = (p + 1) & 255;
              }
              pointers.set(device.id, p);
              return rx.length;
            }
            const registers = {
              bme280: [0xd0, 0x60],
              bmp280: [0xd0, 0x58],
              bmp180: [0xd0, 0x55],
              adxl345: [0, 0xe5],
              lis3dh: [0x0f, 0x33],
            };
            const r = registers[device.type];
            if (count && r && pointers.get(device.id) === r[0]) {
              rx.push(r[1]);
              pointers.set(device.id, r[0] + 1);
            }
            return rx.length;
          }
          case 'available':
            return rx.length;
          case 'read':
            return rx.shift() ?? -1;
        }
      }
      if (obj.kind === 'DHT') {
        if (method === 'begin') {
          obj.ready = true;
          return 0;
        }
        if (!obj.ready || !inputs.sensor) fail('Initialize the DHT and wire its data pin.');
        const value = inputs.sensor(
          obj.pin,
          method === 'readHumidity' ? 1 : 0,
          undefined,
          outputs,
          pullups,
          obj.type,
        );
        return a ? value * 1.8 + 32 : value;
      }
      const oled = obj.kind === 'Adafruit_SSD1306',
        lcd = obj.kind === 'LiquidCrystal_I2C';
      if (method === 'init' || method === 'begin') {
        if (oled) obj.address = addr(b);
        else if (!lcd) obj.address = addr(a ?? 0x77);
        const target = find(obj.address, true);
        obj.ready = target?.type === obj.type;
        if (!obj.ready) {
          if (lcd) fail('LCD did not respond. Check address, size, power, SDA and SCL.');
          return 0;
        }
        if (lcd) displays.set(target.id, { ...obj, lines: obj.lines.slice() });
        return 1;
      }
      if (!obj.ready) fail(key + ' is not ready. Check begin(), power, address and wiring.');
      const target = find(obj.address);
      if (!target || target.type !== obj.type) fail('I2C device disconnected or incorrect model.');
      if (lcd) {
        if (!displays.has(target.id)) displays.set(target.id, { ...obj, lines: obj.lines.slice() });
        obj = displays.get(target.id);
      }
      if (!lcd && !oled) {
        const channel = { readTemperature: 'celsius', readHumidity: 'humidity', readPressure: 'pressure' }[
          method
        ];
        return (
          target.channels[rootSmart(target.type).channels.indexOf(channel)] *
          (method === 'readPressure' ? 100 : 1)
        );
      }
      function op(data) {
        if (obj.ops.length >= 256) fail('OLED command buffer is full. Use clearDisplay().');
        obj.ops.push(data);
      }
      switch (method) {
        case 'home':
          obj.x = obj.y = 0;
          break;
        case 'clear':
          obj.lines.fill(' '.repeat(obj.cols));
          obj.x = obj.y = 0;
          break;
        case 'backlight':
        case 'noBacklight':
          obj.light = method === 'backlight';
          break;
        case 'noDisplay':
          obj.on = false;
          break;
        case 'display':
          obj.on = true;
          if (oled) displays.set(target.id, { on: true, ops: obj.ops.slice() });
          break;
        case 'setCursor':
          obj.x = num(a);
          obj.y = num(b);
          break;
        case 'setTextSize':
          obj.size = num(a, 1, 8);
          break;
        case 'setTextColor':
          obj.color = +!!a;
          break;
        case 'clearDisplay':
          obj.ops = [];
          break;
        case 'drawPixel':
          op({ kind: 'fill', x: num(a), y: num(b), w: 1, h: 1, color: +!!c });
          break;
        case 'drawLine':
        case 'drawRect':
        case 'fillRect':
          op({
            kind: method === 'drawLine' ? 'line' : method === 'drawRect' ? 'rect' : 'fill',
            x: num(a),
            y: num(b),
            w: num(c, method === 'drawLine' ? -32768 : 0),
            h: num(d, method === 'drawLine' ? -32768 : 0),
            color: +!!e,
          });
          break;
        case 'println':
        case 'print': {
          const text = (
            typeof a === 'number' && b !== undefined ? a.toFixed(num(b, 0, 8)) : String(a ?? '')
          ).slice(0, 256);
          if (lcd) {
            if (obj.x >= 0 && obj.y >= 0 && obj.y < obj.rows && obj.x < obj.cols) {
              const line = obj.lines[obj.y];
              obj.lines[obj.y] = (line.slice(0, obj.x) + text + line.slice(obj.x + text.length)).slice(
                0,
                obj.cols,
              );
            }
            obj.x = Math.min(obj.cols, obj.x + text.length);
          } else {
            let run = '';
            const flush = () => {
              if (run) {
                op({ kind: 'text', text: run, x: obj.x, y: obj.y, size: obj.size, color: obj.color });
                obj.x += run.length * 6 * obj.size;
                run = '';
              }
            };
            const newline = () => {
              flush();
              obj.x = 0;
              obj.y += 8 * obj.size;
            };
            for (const ch of text) {
              if (ch === '\n') {
                newline();
                continue;
              }
              if (obj.x + (run.length + 1) * obj.size * 6 > 128) newline();
              if (obj.y >= obj.rows) break;
              run += ch;
            }
            flush();
            if (method === 'println') newline();
          }
          return text.length;
        }
      }
      return 0;
    }
    function snapshot() {
      const out = Object.create(null);
      for (const [id, obj] of displays)
        out[id] = obj.lines
          ? { on: obj.on, light: obj.light, lines: obj.lines.slice() }
          : { on: obj.on, ops: obj.ops.slice() };
      return out;
    }
    function resetSwitch(id) {
      delete controls[id];
      delete drivers[id];
      configs.delete(id);
      pointers.delete(id);
      pending.delete(id);
    }
    return { create, call, snapshot, controls, drivers, resetSwitch, environmentPackets };
  }
  const rootSmart = (type) => window.CFSmart.specs[type];
  window.CFBus = {
    ambient,
    crc8,
    decodePwm,
    switches,
    selectedMask,
    models,
    titles,
    art,
    addresses,
    screens,
    constructors,
    methods,
    runtime,
  };
})();

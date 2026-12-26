// High-level I2C transactions and display state. No host APIs or user code execution.
(() => {
  const addresses = {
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
    sht30: 0x44,
    sht31: 0x44,
    sht40: 0x44,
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
    scd40: 0x62,
    scd41: 0x62,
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
    shtc3: 0x70,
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
    sht45: 0x44,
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
    LiquidCrystal_I2C: [3],
    Adafruit_SSD1306: [4],
    Adafruit_BME280: [0],
    Adafruit_BMP280: [0],
    DHT: [2],
    Servo: [0],
  };
  function runtime(board, fail) {
    const objects = new Map([['Wire', { kind: 'Wire' }]]);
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
    function call(name, args, inputs, outputs, pullups) {
      const [key, method] = name.split('.');
      let obj = objects.get(key);
      if (!obj) fail('Initialize ' + key + ' before use.');
      const [a, b, c, d, e] = args;
      const find = (address, scan = false) => {
        if (!pair || !inputs.device) fail('Connect an I2C bus and set its pins with Wire.begin(sda,scl).');
        return inputs.device(pair, addr(address), outputs, pullups, scan);
      };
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
            if (spec && bytes.length) {
              const value = bytes.at(-1);
              pending.set(device.id, spec.enable ? value & (2 * spec.enable - 1) : selectedMask(spec, value));
            } else if (device && bytes.length === 1) pointers.set(device.id, bytes[0]);
            if (a === undefined || a) stopCondition();
            return !device ? 2 : !spec && bytes.length > 1 ? 3 : 0;
          }
          case 'requestFrom': {
            rx = [];
            const device = find(a, true),
              count = num(b, 0, 32);
            const spec = switches[device?.type];
            if (spec && count) rx = Array(count).fill(controls[device.id] ?? spec.reset);
            if (c === undefined || c) stopCondition();
            if (!device || spec) return rx.length;
            const registers = {
              bme280: [0xd0, 0x60],
              bmp280: [0xd0, 0x58],
              bmp180: [0xd0, 0x55],
              mpu6050: [0x75, 0x68],
              mpu9250: [0x75, 0x71],
              adxl345: [0, 0xe5],
              lis3dh: [0x0f, 0x33],
              lsm6ds3: [0x0f, 0x69],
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
      pending.delete(id);
    }
    return { create, call, snapshot, controls, resetSwitch };
  }
  const rootSmart = (type) => window.CFSmart.specs[type];
  window.CFBus = {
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

// Breakout modules with an ideal, decoded data interface. No wire-level bus emulation.
(() => {
  const fields = {
    shaftDeg: ['زاوية المحور °|Shaft angle °|Mil açısı °', 0, 359.99, 0.01, 90, [0, 90, 270]],
    zeroMa: ['تصحيح الصفر mA|Zero offset mA|Sıfır düzeltmesi mA', -5, 5, 0.1, 0, [-1, 0, 1]],
    zeroMv: ['تصحيح الصفر mV|Zero offset mV|Sıfır düzeltmesi mV', -10, 10, 0.1, 0, [-5, 0, 5]],
    gainIndex: ['اختيار المدى|Range index|Aralık indeksi', 0, 5, 1, 2, [0, 2, 5]],
    violetLevel: ['بنفسجي|Violet|Mor', 0, 65535, 1, 100, [0, 100, 4000]],
    yellowLevel: ['أصفر|Yellow|Sarı', 0, 65535, 1, 570, [0, 570, 4000]],
    orangeLevel: ['برتقالي|Orange|Turuncu', 0, 65535, 1, 690, [0, 690, 4000]],
    uvIndex: ['مؤشر الأشعة فوق البنفسجية|UV index|UV indeksi', 0, 20, 0.1, 3, [0, 4, 10]],
    uvCounts: ['قراءة الأشعة فوق البنفسجية|UV counts|UV sayımı', 0, 1048575, 1, 310, [2, 300, 3000]],
    ambientCounts: [
      'قراءة الضوء المرئي|Ambient counts|Ortam ışığı sayımı',
      0,
      1048575,
      1,
      2400,
      [10, 3000, 40000],
    ],
    vocIndex: ['مؤشر المركبات المتطايرة|VOC index|VOC indeksi', 1, 500, 1, 100, [20, 100, 300]],
    probeC: ['حرارة المسبار °C|Probe °C|Prob °C', -200, 1350, 0.25, 125, [25, 250, 800]],
    junctionC: ['حرارة الوصلة °C|Junction °C|Bağlantı °C', -40, 125, 0.0625, 25, [-10, 25, 60]],
    pm4: ['جسيمات PM4 µg/m³|PM4 µg/m³|PM4 µg/m³', 0, 1000, 1, 18, [3, 45, 160]],
    noxIndex: ['مؤشر أكاسيد النيتروجين|NOx index|NOx indeksi', 1, 500, 1, 5, [1, 50, 225]],
    hchoPpb: ['فورمالديهايد ppb|Formaldehyde ppb|Formaldehit ppb', 0, 1000, 0.1, 18, [5, 25, 90]],
    sizeNm: ['حجم الجسيم nm|Particle size nm|Parçacık boyutu nm', 1, 10000, 1, 520, [200, 500, 900]],
    pm1: ['جسيمات PM1 µg/m³|PM1 µg/m³|PM1 µg/m³', 0, 1000, 1, 8, [2, 15, 125]],
    pm25: ['جسيمات PM2.5 µg/m³|PM2.5 µg/m³|PM2.5 µg/m³', 0, 999, 1, 15, [5, 40, 150]],
    pm10: ['جسيمات PM10 µg/m³|PM10 µg/m³|PM10 µg/m³', 0, 999, 1, 22, [10, 55, 180]],
    celsius: ['الحرارة °C|Temperature °C|Sıcaklık °C', -55, 150, 0.1, 24, [5, 24, 40]],
    humidity: ['الرطوبة %|Humidity %|Nem %', 0, 100, 1, 50, [20, 50, 90]],
    pressure: ['الضغط hPa|Pressure hPa|Basınç hPa', 300, 1100, 1, 1013, [650, 950, 1050]],
    lux: ['الإضاءة lx|Illuminance lx|Aydınlık lx', 0, 65535, 1, 250, [1, 15, 1000]],
    rangeMm: ['المسافة mm|Distance mm|Mesafe mm', 0, 4000, 1, 450, [50, 450, 1500]],
    ax: ['تسارع X (g)|X (g)|X (g)', -16, 16, 0.1, 0, [-1, 0, 1]],
    ay: ['تسارع Y (g)|Y (g)|Y (g)', -16, 16, 0.1, 0, [-1, 0, 1]],
    az: ['تسارع Z (g)|Z (g)|Z (g)', -16, 16, 0.1, 1, [-1, 0, 1]],
    gx: ['دوران X °/s|X °/s|X °/s', -2000, 2000, 1, 0, [-90, 0, 90]],
    gy: ['دوران Y °/s|Y °/s|Y °/s', -2000, 2000, 1, 0, [-90, 0, 90]],
    gz: ['دوران Z °/s|Z °/s|Z °/s', -2000, 2000, 1, 0, [-90, 0, 90]],
    mx: ['مجال X µT|X µT|X µT', -800, 800, 1, 30, [-70, 0, 70]],
    my: ['مجال Y µT|Y µT|Y µT', -800, 800, 1, 0, [-70, 0, 70]],
    mz: ['مجال Z µT|Z µT|Z µT', -800, 800, 1, 0, [-70, 0, 70]],
    carbon: ['ثاني أكسيد الكربون ppm|CO₂ ppm|CO₂ ppm', 0, 5000, 1, 420, [420, 1200, 3200]],
    tvoc: ['المركّبات المتطايرة ppb|TVOC ppb|TVOC ppb', 0, 60000, 1, 80, [10, 80, 400]],
    eco2: ['مكافئ CO₂ ppm|eCO₂ ppm|eCO₂ ppm', 400, 60000, 1, 500, [420, 1200, 3200]],
    redLevel: ['أحمر|Red|Kırmızı', 0, 65535, 1, 800, [0, 800, 4000]],
    greenLevel: ['أخضر|Green|Yeşil', 0, 65535, 1, 450, [0, 450, 4000]],
    blueLevel: ['أزرق|Blue|Mavi', 0, 65535, 1, 150, [0, 150, 4000]],
    surfaceC: ['حرارة السطح °C|Surface °C|Yüzey °C', -70, 380, 0.1, 32, [10, 32, 80]],
    gasKohm: ['مقاومة الغاز kΩ|Gas resistance kΩ|Gaz direnci kΩ', 0, 1000, 1, 100, [5, 100, 500]],
    proxValue: ['القرب|Proximity|Yakınlık', 0, 255, 1, 50, [5, 50, 240]],
  };
  for (const [k, diameter, n] of [
    ['nc05', '0.5', 90],
    ['nc1', '1', 110],
    ['nc25', '2.5', 118],
    ['nc4', '4', 120],
    ['nc10', '10', 121],
  ]) {
    const label = 'PM' + diameter + ' / cm³';
    fields[k] = [[label, label, label].join('|'), 0, 3000, 1, n, [20, 150, 500]];
  }
  const specs = Object.create(null),
    models = {},
    titles = {};
  const axes = 'ax ay az',
    gyro = 'gx gy gz',
    mag = 'mx my mz',
    temp = 'celsius',
    weather = 'celsius humidity',
    baro = 'celsius pressure',
    rgb = 'redLevel greenLevel blueLevel';
  function add(type, name, keys, kind = 'i2c', limits = {}) {
    const channels = keys.split(' ');
    const device = CFPorts.devices[type],
      adc = device?.adc;
    const connectors =
      kind === 'spi'
        ? [
            'vcc',
            'gnd',
            'sck',
            'miso',
            ...(adc?.mosi ? ['mosi'] : []),
            'cs',
            ...(adc?.reference === 'vref' ? ['vref'] : []),
            ...(adc?.inputs ?? []),
          ]
        : kind === 'uart'
          ? device.request
            ? ['vcc', 'gnd', 'tx', 'rx']
            : ['vcc', 'gnd', 'tx']
          : kind === 'i2c'
            ? ['vcc', 'gnd', 'sda', 'scl']
            : kind === 'echo'
              ? ['vcc', 'trig', 'echo', 'gnd']
              : ['vcc', 'data', 'gnd'];
    const w = adc
        ? connectors.length * 24 + 10
        : device
          ? 140
          : kind === 'echo' || kind === 'ping'
            ? 150
            : 106,
      h = 106;
    const pins = Object.fromEntries(
      connectors.map((k, i) => [k, [w / 2 + (i - (connectors.length - 1) / 2) * 21, h - 4]]),
    );
    const defaults = adc ? { zeroMv: 0 } : Object.fromEntries(channels.map((key) => [key, fields[key][4]]));
    if (type === 'vl6180x') defaults.rangeMm = 100;
    if (kind === 'i2c') {
      if (!Object.hasOwn(CFBus.addresses, type)) throw Error('Missing device address for ' + type);
      defaults.address = CFBus.addresses[type];
    }
    specs[type] = {
      name,
      kind,
      channels,
      limits,
      ...(kind === 'echo' || kind === 'ping'
        ? { triggerUs: type === 'ping' ? 2 : type === 'jsn_sr04t' ? 12 : 10 }
        : {}),
      ...(adc ? { adc } : {}),
      ...(device?.baud ? { baud: device.baud } : {}),
      signal:
        kind === 'spi'
          ? 'miso'
          : kind === 'uart'
            ? 'tx'
            : kind === 'i2c'
              ? 'sda'
              : kind === 'echo'
                ? 'echo'
                : 'data',
      clock:
        kind === 'spi'
          ? 'sck'
          : kind === 'uart'
            ? device.request
              ? 'rx'
              : null
            : kind === 'i2c'
              ? 'scl'
              : kind === 'echo'
                ? 'trig'
                : null,
    };
    models[type] = [w, h, pins, defaults];
    titles[type] = [name, name, name].join('|');
  }
  for (const [type, bits, base, shift] of [
    ['as5600', 12, 12, 0],
    ['as5600l', 12, 12, 0],
    ['as5048b', 14, 254, 0],
    ['mt6701', 14, 3, 2],
  ]) {
    add(type, type.toUpperCase(), 'shaftDeg');
    specs[type].encoder = { bits, base, shift };
    models[type][3].shaftId = '';
  }
  add('dht11', 'DHT11', weather, 'digital', { celsius: [0, 50, 1] });
  add('dht22', 'DHT22', weather, 'digital', { celsius: [-40, 80, 0.1] });
  add('ds18b20', 'DS18B20', temp, 'digital', { celsius: [-55, 125, 0.1] });
  for (const [type, device] of Object.entries(CFPorts.devices))
    add(type, device.name, device.keys, device.baud ? 'uart' : 'spi', device.limits);
  add('hc_sr04', 'HC-SR04', 'rangeMm', 'echo', { rangeMm: [20, 4000, 1] });
  add('jsn_sr04t', 'JSN-SR04T V3', 'rangeMm', 'echo', { rangeMm: [210, 6000, 1] });
  add('us100', 'US-100', 'rangeMm', 'echo', { rangeMm: [20, 3500, 1] });
  add('ping', 'PING)))', 'rangeMm', 'ping', { rangeMm: [30, 3000, 1] });
  add('urm09', 'URM09 Trig', 'rangeMm', 'ping', { rangeMm: [20, 5000, 1] });
  add('vl53l0x', 'VL53L0X', 'rangeMm', 'i2c', { rangeMm: [0, 2000, 1] });
  add('vl53l1x', 'VL53L1X', 'rangeMm');
  for (const [type, max] of Object.entries({
    vl53l3cx: 3000,
    vl53l4cd: 1200,
    vl53l4cx: 6000,
    vl53l4ed: 1300,
  })) {
    add(type, type.toUpperCase(), 'rangeMm', 'i2c', { rangeMm: [1, max, 1] });
  }
  const zones = Array.from({ length: 64 }, (_, i) => 'zone' + i + 'Mm');
  zones.forEach((key, i) => {
    const r = Math.floor(i / 8),
      c = i % 8;
    fields[key] = [
      'منطقة ' + i + ' مم|Zone ' + i + ' mm|Bölge ' + i + ' mm',
      20,
      4000,
      1,
      r >= 2 && r <= 5 && c >= 2 && c <= 5 ? 450 : 1800,
      [100, 900, 2500],
    ];
  });
  for (const type of ['vl53l5cx', 'vl53l7cx', 'vl53l8cx', 'vl53l8ch']) {
    const max = type === 'vl53l7cx' ? 3500 : 4000;
    add(
      type,
      type.toUpperCase(),
      zones.join(' '),
      'i2c',
      Object.fromEntries(zones.map((k) => [k, [20, max, 1]])),
    );
    specs[type].grid = 8;
  }
  add('bmp180', 'BMP180', baro);
  add('bmp280', 'BMP280', baro);
  add('bmp388', 'BMP388', baro);
  add('bme280', 'BME280', weather + ' pressure');
  add('bme680', 'BME680', weather + ' pressure gasKohm');
  add('sht30', 'SHT30', weather);
  add('sht31', 'SHT31', weather);
  add('sht40', 'SHT40', weather);
  add('aht10', 'AHT10', weather);
  add('aht20', 'AHT20', weather);
  add('si7021', 'Si7021', weather);
  add('tmp102', 'TMP102', temp);
  add('mlx90614', 'MLX90614', 'surfaceC celsius');
  add('bh1750', 'BH1750', 'lux');
  add('tsl2561', 'TSL2561', 'lux');
  add('veml7700', 'VEML7700', 'lux');
  add('tcs34725', 'TCS34725', rgb);
  add('apds9960', 'APDS9960', 'proxValue ' + rgb);
  add('mpu6050', 'MPU6050', axes + ' ' + gyro + ' celsius');
  add('mpu9250', 'MPU9250', axes + ' ' + gyro + ' ' + mag);
  add('lsm6ds3', 'LSM6DS3', axes + ' ' + gyro);
  add('adxl345', 'ADXL345', axes);
  add('lis3dh', 'LIS3DH', axes);
  add('hmc5883l', 'HMC5883L', mag);
  add('qmc5883l', 'QMC5883L', mag);
  add('sgp30', 'SGP30', 'tvoc eco2');
  add('ccs811', 'CCS811', 'tvoc eco2');
  add('scd30', 'SCD30', 'carbon ' + weather);
  add('scd40', 'SCD40', 'carbon ' + weather);
  add('mcp9808', 'MCP9808', temp);
  add('pct2075', 'PCT2075', temp);
  add('tmp117', 'TMP117', temp);
  add('adt7410', 'ADT7410', temp);
  add('tmp006', 'TMP006', 'surfaceC celsius');
  add('tmp007', 'TMP007', 'surfaceC celsius');
  add('hdc1008', 'HDC1008', weather);
  add('htu21d_f', 'HTU21D-F', weather);
  add('htu31d', 'HTU31D', weather);
  add('sht45', 'SHT45', weather);
  add('am2315', 'AM2315', weather);
  add('am2320', 'AM2320', weather);
  add('hts221', 'HTS221', weather);
  add('lps22', 'LPS22', baro);
  add('lps25', 'LPS25', baro);
  add('lps33hw', 'LPS33HW', baro);
  add('lps35hw', 'LPS35HW', baro);
  add('lis331', 'LIS331', axes);
  add('mma8451', 'MMA8451', axes);
  add('adxl343', 'ADXL343', axes);
  add('lis2mdl', 'LIS2MDL', mag);
  add('lis3mdl', 'LIS3MDL', mag);
  add('itg3200', 'ITG3200', gyro);
  add('l3gd20h', 'L3GD20H', gyro);
  add('lsm6ds33', 'LSM6DS33', axes + ' ' + gyro);
  add('lsm6dsox', 'LSM6DSOX', axes + ' ' + gyro);
  add('icm_20649', 'ICM-20649', axes + ' ' + gyro);
  add('bno055', 'BNO055', axes + ' ' + gyro + ' ' + mag);
  add('bno085', 'BNO085', axes + ' ' + gyro + ' ' + mag);
  add('isl29125', 'ISL29125', rgb);
  add('vcnl4040', 'VCNL4040', 'proxValue lux');
  add('tsl2591', 'TSL2591', 'lux');
  add('vl6180x', 'VL6180X', 'rangeMm', 'i2c', { rangeMm: [0, 255, 1] });
  add('vcnl4010', 'VCNL4010', 'proxValue lux');
  add('scd41', 'SCD41', 'carbon ' + weather);
  add('mlx90393', 'MLX90393', 'mx my mz');
  add('mag3110', 'MAG3110', 'mx my mz');
  add('veml6075', 'VEML6075', 'uvIndex');
  add('pmsa003i', 'PMSA003I', 'pm1 pm25 pm10');
  add('mprls', 'MPRLS', 'pressure', 'i2c', { pressure: [0, 1724, 1] });
  add('ags02ma', 'AGS02MA', 'tvoc');
  add('fxos8700', 'FXOS8700', 'ax ay az mx my mz', 'i2c', {
    ax: [-8, 8, 0.1],
    ay: [-8, 8, 0.1],
    az: [-8, 8, 0.1],
  });
  add('as7262', 'AS7262', 'violetLevel blueLevel greenLevel yellowLevel orangeLevel redLevel');
  add('ltr390', 'LTR390', 'uvCounts ambientCounts');
  add('sgp40', 'SGP40', 'vocIndex');
  add('tlv493d', 'TLV493D', 'mx my mz');
  add('mcp9600', 'MCP9600', 'probeC junctionC');
  add('mpl115a2', 'MPL115A2', 'celsius pressure', 'i2c', { pressure: [500, 1150, 1] });
  add('mpl3115a2', 'MPL3115A2', 'celsius pressure');
  add('shtc3', 'SHTC3', 'celsius humidity');
  add('dps310', 'DPS310', 'celsius pressure');
  add('ms5607', 'MS5607', 'celsius pressure');
  add('ms5611', 'MS5611', 'celsius pressure');
  for (const [type, profile] of Object.entries(CFBus.ambient)) {
    if (!specs[type]) {
      const limits = profile.channels.includes('celsius')
        ? {
            celsius:
              profile.kind === 'scd' || profile.kind.startsWith('sen') ? [-10, 60, 0.1] : [-40, 125, 0.1],
          }
        : {};
      add(type, type.toUpperCase(), profile.channels, 'i2c', limits);
    }
    specs[type].ambient = profile;
  }
  // The virtual IMUs stream immediately. Register reads use the same channels
  // as sensorRead. Wire does not synthesize magnetometer sub-bus traffic.
  const inertialGroups = [
    [
      'mpu',
      0x68,
      {
        mpu6000: 0x68,
        mpu6050: 0x68,
        mpu6500: 0x70,
        mpu6515: 0x74,
        mpu6880: 0x78,
        mpu6886: 0x19,
        mpu9150: 0x68,
        mpu9250: 0x71,
        mpu9255: 0x73,
        icm20600: 0x11,
        icm20602: 0x12,
        icm20608: 0xaf,
        icm20608d: 0xae,
        icm20609: 0xa6,
        icm20689: 0x98,
        icm20690: 0x20,
        iam20680: 0xa9,
        iam20680hp: 0xf8,
        iam20680ht: 0xfa,
      },
    ],
    ['icm', 0x69, { icm20948: 0xea, icm_20649: 0xe1 }],
    [
      'st',
      0x6a,
      {
        lsm6ds3: 0x69,
        lsm6ds33: 0x69,
        lsm6ds3trc: 0x6a,
        lsm6dsl: 0x6a,
        lsm6dsm: 0x6a,
        ism330dlc: 0x6a,
        lsm6dsr: 0x6b,
        ism330dhcx: 0x6b,
        lsm6dsrx: 0x6b,
        lsm6dso: 0x6c,
        lsm6dsox: 0x6c,
        lsm6dst: 0x6d,
        asm330lhhx: 0x6b,
        asm330lhhxg1: 0x6b,
        lsm6dstx: 0x6d,
        asm330lhh: 0x6b,
        lsm6dsop: 0x6c,
        asm330lhb: 0x6b,
        lsm6dso32: 0x6c,
        lsm6dso32x: 0x6c,
      },
    ],
    ['stv', 0x6a, { lsm6dsv: 0x70, lsm6dsv16x: 0x70, lsm6dsv16bx: 0x71, lsm6dsv32x: 0x70 }],
    ['ispu', 0x6a, { lsm6dso16is: 0x22, ism330is: 0x22 }],
    ['legacy', 0x6a, { lsm6ds0: 0x68, lsm9ds1: 0x68 }],
    ['bmi', 0x68, { bmi160: 0xd1, bmi270: 0x24 }],
  ];
  for (const [family, address, identities] of inertialGroups) {
    for (const [type, identity] of Object.entries(identities)) {
      const wide = /32x?$/.test(type) || type === 'icm_20649';
      const nine = ['mpu9150', 'mpu9250', 'mpu9255', 'icm20948', 'lsm9ds1'].includes(type);
      if (!specs[type]) {
        CFBus.addresses[type] = address;
        const name =
          type === 'lsm6ds3trc' ? 'LSM6DS3TR-C' : type.toUpperCase().replace(/^(ICM|IAM|MPU)/, '$1-');
        const limits = wide ? Object.fromEntries(['ax', 'ay', 'az'].map((k) => [k, [-32, 32, 0.1]])) : {};
        add(type, name, axes + ' ' + gyro + (nine ? ' ' + mag : ''), 'i2c', limits);
      }
      const bosch = family === 'bmi',
        first = type === 'bmi160';
      specs[type].imu = {
        family,
        identity,
        wide,
        idReg: family === 'mpu' ? 0x75 : bosch || family === 'icm' ? 0 : 15,
        accelReg:
          family === 'mpu'
            ? 0x3b
            : family === 'icm'
              ? 0x2d
              : bosch
                ? first
                  ? 18
                  : 12
                : type === 'lsm6dsv16bx'
                  ? 0x2c
                  : 0x28,
        gyroReg:
          family === 'mpu'
            ? 0x43
            : family === 'icm'
              ? 0x33
              : bosch
                ? first
                  ? 12
                  : 18
                : family === 'legacy'
                  ? 0x18
                  : 0x22,
        bigEndian: family === 'mpu' || family === 'icm',
      };
    }
  }
  // Logical breakouts. Sensor outputs come from the circuit, never from editable channel values.
  function instrument(type, meter, inputs, channels, settings) {
    const w = Math.max(158, (4 + inputs.length) * 22 + 12);
    const pins = Object.fromEntries(
      ['vcc', 'gnd', 'sda', 'scl', ...inputs].map((k, i) => [k, [18 + i * 22, 102]]),
    );
    const name = type.toUpperCase();
    const control = Object.keys(settings)[0];
    specs[type] = {
      name,
      kind: 'i2c',
      channels,
      limits: {},
      signal: 'sda',
      clock: 'scl',
      meter: { ...meter, inputs, control },
    };
    models[type] = [w, 106, pins, { ...settings, address: CFBus.addresses[type] }];
    const label = meter.bits
      ? 'محول تناظري رقمي|ADC|ADC'
      : 'قياس التيار والجهد|Current and voltage|Akım ve gerilim';
    titles[type] = label
      .split('|')
      .map((s) => name + ' · ' + s)
      .join('|');
  }
  // Bus resolution in mV, shunt resolution in µV and virtual shunt in ohms.
  for (const [type, busStep, shuntStep, resistance, maxBus, maxShunt] of [
    ['ina219', 4, 10, 0.1, 26, 320],
    ['ina226', 1.25, 2.5, 0.1, 36, 81.92],
    ['ina260', 1.25, 2.5, 0.002, 36, 30],
    ['ina3221', 8, 40, 0.1, 26, 163.84],
    ['ina228', 0.1953125, 0.3125, 0.1, 85, 163.84],
    ['ina237', 3.125, 5, 0.1, 85, 163.84],
    ['ina238', 3.125, 5, 0.1, 85, 163.84],
  ]) {
    const lanes = type === 'ina3221' ? 3 : 1;
    const inputs = [],
      channels = [];
    for (let n = 1; n <= lanes; n++) {
      const suffix = lanes === 1 ? '' : n;
      inputs.push('p' + n, 'n' + n);
      channels.push('busV' + suffix, 'currentMa' + suffix, 'powerMw' + suffix);
    }
    if (type === 'ina228') channels.push('energyMj', 'chargeMc');
    instrument(type, { busStep, shuntStep, resistance, maxBus, maxShunt, lanes }, inputs, channels, {
      zeroMa: 0,
    });
  }
  for (const bits of [12, 16])
    for (const version of [3, 4, 5]) {
      const type = (bits === 12 ? 'ads101' : 'ads111') + version;
      const mux = version === 5,
        inputs = mux ? ['a0', 'a1', 'a2', 'a3'] : ['p', 'n'];
      const channels = mux
        ? ['a0Mv', 'a1Mv', 'a2Mv', 'a3Mv', 'diff01Mv', 'diff23Mv', 'code01', 'code23']
        : ['diffMv', 'code'];
      instrument(
        type,
        { bits, mux },
        inputs,
        channels,
        version === 3 ? { zeroMv: 0 } : { zeroMv: 0, gainIndex: 2 },
      );
    }
  // Stamp the sensing path even if the digital side has no power.
  function adcReader(adc, p, branch, voltsAt, report) {
    for (const key of adc.inputs) branch(key, 'gnd', 1e9);
    if (adc.reference === 'vref') branch('vref', 'gnd', 1e7);
    if (adc.mosi) branch('mosi', 'gnd', 1e7);
    return () => {
      const ground = voltsAt('gnd'),
        supply = voltsAt('vcc') - ground;
      const referenceMv = 1000 * (voltsAt(adc.reference) - ground);
      if (referenceMv < 1 || referenceMv > supply * 1000 + 1) {
        report('Check the ADC reference voltage.');
        return { channels: [], referenceMv };
      }
      const rawMv = adc.inputs.map((key) => {
        const v = voltsAt(key) - ground;
        if (v < -0.001 || v > supply + 0.001) report('ADC input outside supply rails.');
        return Math.min(supply, Math.max(0, v)) * 1000;
      });
      const code = (mv) =>
        Math.min(
          adc.scale - 1,
          Math.max(
            adc.bits === 13 ? -adc.scale : 0,
            Math.round(((mv - (p.zeroMv ?? 0)) * adc.scale) / referenceMv),
          ),
        );
      const differential = rawMv.map((mv, i) => code(mv - rawMv[i ^ 1]));
      return {
        rawMv,
        referenceMv,
        differential,
        channels: adc.count === 1 ? [differential[0]] : rawMv.map(code),
      };
    };
  }
  function meterReader(m, p, branch, voltsAt, amps, report) {
    if (m.bits) {
      for (const pin of m.inputs) branch(pin, 'gnd', 1e9);
      return () => {
        const ground = voltsAt('gnd'),
          supply = voltsAt('vcc') - ground;
        const full = [6144, 4096, 2048, 1024, 512, 256][Math.round(p.gainIndex ?? 2)] ?? 2048;
        const limit = 2 ** (m.bits - 1),
          lsb = full / limit;
        const code = (mv) => Math.max(-limit, Math.min(limit - 1, Math.round((mv - (p.zeroMv ?? 0)) / lsb)));
        const input = m.inputs.map((pin) => {
          const v = voltsAt(pin) - ground;
          if (v < -0.001 || v > supply + 0.001) report('ADC input outside supply rails.');
          return Math.min(supply, Math.max(0, v)) * 1000;
        });
        const a = code(input[0] - input[1]);
        if (!m.mux) return [a * lsb, a];
        const b = code(input[2] - input[3]);
        return [...input.map((v) => code(v) * lsb), a * lsb, b * lsb, a, b];
      };
    }
    const edges = Array.from({ length: m.lanes }, (_, i) => {
      branch('n' + (i + 1), 'gnd', 1e9);
      return branch('p' + (i + 1), 'n' + (i + 1), m.resistance);
    });
    return () => {
      const data = [];
      for (const [i, edge] of edges.entries()) {
        const rawV = voltsAt('n' + (i + 1)) - voltsAt('gnd');
        const rawMv = amps(edge) * m.resistance * 1000;
        if (rawV < -0.001 || rawV > m.maxBus || Math.abs(rawMv) > m.maxShunt)
          report('Monitor range exceeded on channel ' + (i + 1) + '.');
        const bus =
          (Math.round((Math.max(0, Math.min(m.maxBus, rawV)) * 1000) / m.busStep) * m.busStep) / 1000;
        const uv =
          Math.round((Math.max(-m.maxShunt, Math.min(m.maxShunt, rawMv)) * 1000) / m.shuntStep) * m.shuntStep;
        const ma = uv / (1000 * m.resistance) - (p.zeroMa ?? 0);
        data.push(bus, ma, bus * ma);
      }
      return data.map((v) => Number(v.toFixed(8)));
    };
  }
  for (const [k, [text]] of Object.entries(fields))
    if (!['pressure', 'humidity'].includes(k)) titles[k] = text;
  const range = (type, key) =>
    specs[type]?.meter || specs[type]?.adc
      ? Object.hasOwn(models[type][3], key) && fields[key]
        ? fields[key].slice(1, 4)
        : null
      : specs[type]?.channels.includes(key)
        ? specs[type].limits[key] || fields[key].slice(1, 4)
        : null;
  function art(q, id, state = {}) {
    const { name, kind } = specs[q.type],
      [w, h, pins] = models[q.type];
    const color = kind === 'digital' ? '#09798a' : kind === 'echo' ? '#155894' : '#304494';
    let body =
      '<rect x="1" y="1" width="' + (w - 2) + '" height="86" rx="7" fill="' + color + '" stroke="#0b2844"/>';
    for (const x of [10, w - 10])
      body +=
        '<circle cx="' +
        x +
        '" cy="10" r="5" fill="#d7b783"/><circle cx="' +
        x +
        '" cy="10" r="3" fill="#1a2937"/>';
    if (specs[q.type].adc) {
      const adc = specs[q.type].adc;
      body +=
        '<rect x="24" y="15" width="58" height="39" rx="3" fill="#131b30" stroke="#acbed2" stroke-width="4" stroke-dasharray="5 3"/><circle cx="30" cy="21" r="2" fill="#d1edff"/><text x="53" y="33" font-size="10" text-anchor="middle" fill="#fff">' +
        adc.bits +
        ' bit</text><text x="53" y="45" font-size="8" text-anchor="middle" fill="#68f6c3">SPI</text>';
      for (const [i, key] of adc.inputs.entries()) {
        const x = pins[key][0] - 5;
        const level = Math.round((32 * (state.rawMv?.[i] ?? 0)) / (state.referenceMv || 1));
        body +=
          '<rect x="' +
          x +
          '" y="20" width="10" height="34" rx="2" fill="#112546"/><rect x="' +
          x +
          '" y="' +
          (53 - Math.min(32, level)) +
          '" width="10" height="' +
          Math.min(32, level) +
          '" rx="1" fill="#65f5d1"/>';
      }
    } else if (specs[q.type].meter) {
      const adc = specs[q.type].meter.bits;
      const accent = adc ? '#7bd4ff' : '#68f6c3';
      body =
        '<rect x="1" y="1" width="' +
        (w - 2) +
        '" height="86" rx="8" fill="' +
        (adc ? '#163a6b' : '#07554e') +
        '" stroke="#182940"/>';
      for (const x of [10, w - 10])
        body +=
          '<circle cx="' +
          x +
          '" cy="10" r="5" fill="#eec278"/><circle cx="' +
          x +
          '" cy="10" r="3" fill="#112331"/>';
      body +=
        '<path d="M15 74V26H40M22 74V38H40M75 23H102V60M75 31H93V72" fill="none" stroke="' +
        accent +
        '" opacity=".35" stroke-width="2"/><rect x="36" y="15" width="38" height="32" rx="2" fill="#111e2b" stroke="#adc6d4" stroke-width="4" stroke-dasharray="4 3"/><circle cx="42" cy="21" r="2" fill="white"/><text x="55" y="35" fill="white" font-size="9" text-anchor="middle">' +
        (adc ? adc + ' bit' : 'I²C') +
        '</text>';
      if (adc) {
        const path = 'M90 47V40H101V32H112V24H123V16H139';
        body +=
          '<path d="' +
          path +
          '" fill="none" stroke="' +
          accent +
          '" stroke-width="3" stroke-linejoin="round"/>';
      } else {
        for (let i = 0; i < specs[q.type].meter.lanes; i++) {
          const x = 94 + 45 * i;
          body +=
            '<rect x="' + x + '" y="14" width="43" height="38" rx="3" fill="#12a477" stroke="#154635"/>';
          for (let j = 0; j < 2; j++)
            body +=
              '<circle cx="' +
              (x + 11 + 21 * j) +
              '" cy="30" r="8" fill="#d2dbe4" stroke="#304d59"/><path d="M' +
              (x + 6 + 21 * j) +
              ' 35l10 -10" stroke="#334658" stroke-width="2"/>';
        }
      }
    } else if (kind === 'spi') {
      body +=
        '<rect x="13" y="19" width="42" height="35" rx="3" fill="#1ba978" stroke="#4acb9d"/><rect x="65" y="18" width="39" height="36" rx="3" fill="#1b2233" stroke="#acb8cf" stroke-width="4" stroke-dasharray="5 4"/><circle cx="72" cy="25" r="2" fill="white"/><text x="113" y="40" fill="white" font-size="8">SPI</text>';
      for (const x of [24, 44])
        body +=
          '<circle cx="' +
          x +
          '" cy="36" r="8" fill="#c2c8cf" stroke="#18493c"/><path d="M' +
          (x - 4) +
          ' 40l8 -8" stroke="#455668" stroke-width="2"/>';
    } else if (kind === 'uart') {
      if (q.type === 'mhz19b')
        body +=
          '<rect x="19" y="11" width="102" height="46" rx="5" fill="#dfa744" stroke="#ffe3a4" stroke-width="3"/><rect x="28" y="21" width="28" height="25" rx="3" fill="#c1c7cf"/><circle cx="96" cy="34" r="11" fill="#f6e7c0" stroke="#bf8125"/>';
      else if (q.type === 'pms5003' || q.type === 'sds011') {
        body +=
          '<rect x="17" y="9" width="106" height="49" rx="4" fill="#a1b3c7"/><circle cx="44" cy="33" r="21" fill="#273143"/><circle cx="44" cy="33" r="6" fill="#6d7889"/>';
        for (let i = 0; i < 6; i++)
          body +=
            '<path d="M44 28Q32 16 44 16L50 26Z" fill="#768092" transform="rotate(' +
            i * 60 +
            ' 44 33)"/><path d="M' +
            (75 + i * 7) +
            ' 18v31" stroke="#394966" stroke-width="3"/>';
      } else {
        for (const x of q.type === 'a02yyuw' ? [70] : [43, 97])
          body +=
            '<circle cx="' +
            x +
            '" cy="34" r="24" fill="#c6d9ea" stroke="#8293a7"/><circle cx="' +
            x +
            '" cy="34" r="19" fill="#243245" stroke="#d5e1eb" stroke-width="3"/><circle cx="' +
            (x - 5) +
            '" cy="28" r="6" fill="#54627f"/>';
      }
    } else if (specs[q.type].ambient) {
      const { kind } = specs[q.type].ambient;
      if (kind.startsWith('sen') || kind === 'sps') {
        body +=
          '<rect x="12" y="12" width="82" height="46" rx="6" fill="#cedde7" stroke="#8ba5bd"/><circle cx="39" cy="35" r="19" fill="#20334b" stroke="#8c9fae" stroke-width="2"/>';
        for (let i = 0; i < 6; i++)
          body +=
            '<path d="M40 34q-6 -12 6 -13l-2 12Z" fill="#709fc3" transform="rotate(' + i * 60 + ' 39 35)"/>';
        body += '<circle cx="39" cy="35" r="5" fill="#c5dbe8"/>';
        for (let i = 0; i < 5; i++)
          body += '<rect x="67" y="' + (21 + 6 * i) + '" width="19" height="3" rx="1" fill="#334862"/>';
      } else if (kind === 'scd') {
        body +=
          '<rect x="22" y="10" width="62" height="48" rx="7" fill="#0e3442"/><rect x="28" y="14" width="50" height="40" rx="6" fill="#bf934a"/><circle cx="53" cy="34" r="16" fill="#f8db99"/><circle cx="53" cy="34" r="11" fill="#645239"/><text x="53" y="37" font-size="9" fill="white" text-anchor="middle">CO₂</text>';
      } else {
        body +=
          '<path d="M26 15V48H43M80 14V49H64" fill="none" stroke="#98d6ff" stroke-width="2"/><rect x="34" y="12" width="38" height="43" rx="4" fill="#183147" stroke="#b5c6d2" stroke-width="3" stroke-dasharray="6 4"/><rect x="41" y="18" width="24" height="31" rx="2" fill="#455b73"/><circle cx="53" cy="33" r="9" fill="#141c27"/><circle cx="53" cy="33" r="5" fill="#7cc7d7"/>';
      }
    } else if (specs[q.type].imu) {
      const { ax, ay, az } = q.props,
        length = Math.hypot(ax, ay, az) || 1;
      const x = 53 + (19 * ax) / length,
        y = 30 - (19 * ay) / length;
      body += `<path d="M24 30H82M53 5V55" stroke="#77b5ec"/><circle cx="53" cy="30" r="22" fill="#152747" stroke="#91c3ff" stroke-width="2"/><path d="M31 30H75M53 8V52" stroke="#485f84"/><circle cx="53" cy="30" r="10" fill="none" stroke="#829ac0" stroke-dasharray="2 2"/><circle cx="${x}" cy="${y}" r="4.7" fill="${az < 0 ? '#ffbc73' : '#59efc4'}" stroke="#fff"/><text x="82" y="34" fill="white" font-size="10">X</text>`;
    } else if (specs[q.type].encoder) {
      const angle = state.channels?.[0] ?? q.props.shaftDeg;
      body +=
        '<circle cx="53" cy="29" r="24" fill="#182945" stroke="#8dbedf" stroke-width="3" stroke-dasharray="2 4"/><circle cx="53" cy="29" r="16" fill="#285480" stroke="#6dbbd9"/><path d="M53 29V10" stroke="#76ffd7" stroke-width="4" stroke-linecap="round" transform="rotate(' +
        angle +
        ' 53 29)"/><circle cx="53" cy="29" r="4" fill="#fff"/>';
    } else if (q.type.startsWith('vl53')) {
      body +=
        '<path d="M12 24H30V42H18V58H88V44H72V20H94" stroke="#739bcc" stroke-width="2" fill="none"/><rect x="22" y="14" width="62" height="34" rx="5" fill="#101725" stroke="#adc5db" stroke-width="2"/><circle cx="38" cy="31" r="10" fill="#2c3f60" stroke="#777eac"/><circle cx="35" cy="28" r="3" fill="#9ed6fd"/>';
      if (specs[q.type].grid) {
        for (let i = 0; i < 64; i++)
          body +=
            '<rect x="' +
            (56 + (i % 8) * 2.8) +
            '" y="' +
            (20 + Math.floor(i / 8) * 2.8) +
            '" width="2.2" height="2.2" fill="' +
            ((state.channels?.[i] ?? q.props?.[zones[i]] ?? 2000) < 1000 ? '#ffb554' : '#4774b3') +
            '"/>';
      } else
        body +=
          '<circle cx="67" cy="31" r="8" fill="#412652" stroke="#8267a3"/><circle cx="67" cy="31" r="3" fill="#ed9cff"/>';
    } else if (q.type === 'jsn_sr04t') {
      body +=
        '<rect x="15" y="17" width="39" height="32" rx="3" fill="#1e283e" stroke="#a2aec4" stroke-dasharray="3 2" stroke-width="4"/><path d="M49 34H82" stroke="#131928" stroke-width="5"/><circle cx="108" cy="35" r="28" fill="#687487" stroke="#c6ced8" stroke-width="2"/><circle cx="108" cy="35" r="23" fill="#222e40" stroke="#aebed4"/><circle cx="108" cy="35" r="20" fill="#344057" stroke="#465772"/>';
    } else if (kind === 'echo' || kind === 'ping') {
      for (const x of [39, 111])
        body +=
          '<circle cx="' +
          x +
          '" cy="39" r="27" fill="#c3cbd5" stroke="#6d7889" stroke-width="2"/><circle cx="' +
          x +
          '" cy="39" r="21" fill="#263343" stroke="#eef6ff" stroke-width="2"/><path d="M' +
          (x - 17) +
          ' 39h34m-32 -9h30m-30 18h30" stroke="#556073" stroke-dasharray="2 1"/>';
    } else if (q.type.startsWith('dht')) {
      body +=
        '<rect x="24" y="5" width="58" height="55" rx="6" fill="' +
        (q.type === 'dht11' ? '#4fc9ff' : '#f0f2f4') +
        '"/>';
      for (let i = 0; i < 6; i++)
        body +=
          '<path d="M31 ' + (13 + i * 8) + 'h44" stroke="#314862" stroke-width="4" stroke-dasharray="8 4"/>';
    } else {
      body +=
        '<path d="M16 23h35v37h32M17 35h12v20h53" fill="none" stroke="#78a0cc"/><rect x="36" y="15" width="34" height="34" rx="3" fill="#19222f" stroke="#cad8dc" stroke-width="4" stroke-dasharray="3 2"/><circle cx="43" cy="22" r="2" fill="#81909c"/>';
      if (
        [
          'bh1750',
          'tsl2561',
          'veml7700',
          'tcs34725',
          'apds9960',
          'vl53l0x',
          'vl53l1x',
          'tsl2591',
          'vcnl4040',
          'vcnl4010',
          'vl6180x',
          'isl29125',
          'veml6075',
          'as7262',
          'ltr390',
        ].includes(q.type)
      )
        body +=
          '<circle cx="53" cy="32" r="11" fill="#7a8ba7"/><circle cx="53" cy="32" r="8" fill="#1b213d"/><circle cx="50" cy="29" r="3" fill="#b1ddfc"/>';
    }
    body +=
      '<circle cx="10" cy="70" r="3" fill="' +
      (state.powered ? '#5fff72' : '#7993ac') +
      '"/><text x="' +
      w / 2 +
      '" y="72" font-size="11" font-weight="bold" text-anchor="middle" fill="white">' +
      name +
      '</text>';
    for (const [key, [x, y]] of Object.entries(pins))
      body +=
        '<path d="M' +
        x +
        ' 86V' +
        y +
        '" stroke="#d1ac60" stroke-width="5"/><text x="' +
        x +
        '" y="83" text-anchor="middle" font-size="7.5" fill="white">' +
        key.toUpperCase() +
        '</text>';
    return body;
  }
  window.CFSmart = { adcReader, meterReader, specs, fields, models, titles, range, art };
})();

// Educational conditioned sensors. The AO transfer curves are defined here,
// independent of commercial board revisions or factory calibration.
(() => {
  const modules = {},
    models = {},
    titles = {
      responsePct: 'استجابة الحساس %|Sensor response %|Sensör yanıtı %',
      tripPct: 'عتبة المقارنة %|Comparator threshold %|Karşılaştırıcı eşiği %',
      infraredPct: 'شدة الأشعة %|IR intensity %|Kızılötesi şiddeti %',
      contactPct: 'شدة التلامس %|Contact level %|Temas seviyesi %',
      amplifier: 'مضخم قياس تفاضلي|Instrumentation amplifier|Ölçüm yükselteci',
      voltageGain: 'كسب الجهد|Voltage gain|Gerilim kazancı',
    };
  function module(type, code, label, shape, key, values, ratio = (x) => x / 100) {
    modules[type] = { code, shape, key, values, ratio };
    titles[type] = label
      .split('|')
      .map((s) => code + ' · ' + s)
      .join('|');
    models[type] = [
      138,
      124,
      { vcc: [39, 120], gnd: [59, 120], ao: [79, 120], do: [99, 120] },
      { [key]: values[1], tripPct: 55 },
    ];
  }
  for (const [n, label] of Object.entries({
    2: 'دخان|Smoke|Duman',
    3: 'كحول|Alcohol|Alkol',
    4: 'ميثان|Methane|Metan',
    5: 'غاز وقود|Fuel gas|Yakıt gazı',
    6: 'غاز مسال|LPG|LPG',
    7: 'أول أكسيد الكربون|Carbon monoxide|Karbonmonoksit',
    8: 'هيدروجين|Hydrogen|Hidrojen',
    9: 'غاز قابل للاشتعال|Combustible gas|Yanıcı gaz',
    135: 'جودة الهواء|Air quality|Hava kalitesi',
  }))
    module('mq' + n, 'MQ-' + n, label, 'gas', 'responsePct', [5, 30, 85]);
  module('ky024', 'KY-024', 'هول|Hall|Hall', 'hall', 'field', [-80, 0, 80], (v) => 0.5 + v / 200);
  module('ky025', 'KY-025', 'مفتاح مغناطيسي|Reed|Manyetik anahtar', 'reed', 'field', [-80, 0, 80], (v) =>
    Math.abs(v) >= 40 ? 0.95 : 0.05,
  );
  module('ky026', 'KY-026', 'لهب|Flame|Alev', 'ir', 'infraredPct', [5, 40, 90]);
  module(
    'ky028',
    'KY-028',
    'حرارة|Thermistor|Termistör',
    'ntc',
    'celsius',
    [5, 25, 60],
    (t) => 1 / (1 + Math.exp(3950 * (1 / (t + 273.15) - 1 / 298.15))),
  );
  module('ky036', 'KY-036', 'لمس|Metal touch|Metal temas', 'touch', 'contactPct', [0, 30, 95]);
  module(
    'ky037',
    'KY-037',
    'ميكروفون حساس|High gain mic|Hassas mikrofon',
    'mic',
    'level',
    [5, 25, 90],
    (v) => v / 50,
  );
  module('ky038', 'KY-038', 'ميكروفون|Microphone|Mikrofon', 'mic', 'level', [5, 25, 90]);
  module(
    'fc28',
    'FC-28',
    'رطوبة التربة|Soil moisture|Toprak nemi',
    'soil',
    'moisture',
    [5, 45, 90],
    (v) => 1 - v / 100,
  );
  module('yl83', 'YL-83', 'المطر|Rain|Yağmur', 'rain', 'wetness', [0, 35, 100], (v) => 1 - v / 100);
  models.amplifier = [
    144,
    110,
    { vcc: [41, 106], gnd: [61, 106], plus: [4, 28], minus: [4, 70], out: [140, 49] },
    { voltageGain: 100 },
  ];
  function stamp({ type, p, branch, outputDriver, controls, measurements, write, drop, amps, clamp }) {
    const supply = branch('vcc', 'gnd', 2500);
    if (type === 'amplifier') {
      const input = branch('plus', 'minus', 1e7),
        out = outputDriver('out', 40);
      branch('minus', 'gnd', 1e8);
      controls.push(() =>
        out.apply(clamp(drop(input) * (p.voltageGain ?? 100), 0, Math.max(0, drop(supply))), drop(supply)),
      );
      measurements.push(() =>
        write(out.voltage(), drop(supply) >= 2, amps(supply) + out.supply(), +(drop(supply) >= 2), {
          powered: drop(supply) >= 2,
          differential: drop(input),
        }),
      );
      return;
    }
    const spec = modules[type],
      ao = outputDriver('ao', 100),
      digital = outputDriver('do', 30);
    const ratio = clamp(spec.ratio(p[spec.key] ?? spec.values[1]), 0, 1);
    const tripped = ratio >= (p.tripPct ?? 55) / 100;
    controls.push(() => {
      const v = drop(supply),
        a = ao.apply(v * ratio, v);
      return digital.apply(tripped ? 0 : v, v) || a;
    });
    measurements.push(() => {
      const powered = drop(supply) >= 2;
      write(
        powered ? ao.voltage() : 0,
        powered && tripped,
        amps(supply) + ao.supply() + digital.supply(),
        powered ? ratio : 0,
        {
          powered,
          analog: powered ? ao.voltage() : 0,
          digital: powered ? digital.voltage() : 0,
          tripped: powered && tripped,
        },
      );
    });
  }
  function art(q, id, s = {}) {
    const type = q.type,
      amp = type === 'amplifier',
      spec = modules[type],
      shape = spec?.shape;
    const rect = (x, y, w, h, c, r = 2) =>
      '<rect x="' +
      x +
      '" y="' +
      y +
      '" width="' +
      w +
      '" height="' +
      h +
      '" rx="' +
      r +
      '" fill="' +
      c +
      '"/>';
    const circle = (x, y, r, c) => '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + c + '"/>';
    const label = (x, y, t, size = 9) =>
      '<text x="' +
      x +
      '" y="' +
      y +
      '" text-anchor="middle" fill="white" font-family="monospace" font-size="' +
      size +
      '" font-weight="700">' +
      t +
      '</text>';
    const metal = 'url(#' + id + 'brushed)';
    let a =
      '<defs><linearGradient id="' +
      id +
      'brushed"><stop stop-color="#6e8092"/><stop offset=".45" stop-color="#eff5fb"/><stop offset="1" stop-color="#758293"/></linearGradient></defs>';
    a +=
      rect(1, 1, amp ? 142 : 136, amp ? 99 : 113, '#112940', 8) +
      rect(
        1,
        0,
        amp ? 142 : 136,
        amp ? 98 : 112,
        amp ? '#17443e' : shape === 'gas' ? '#154db0' : '#184b65',
        8,
      );
    for (const x of [10, 127]) a += circle(x, 9, 6, '#c79f5c') + circle(x, 9, 4, '#112233');
    if (amp) {
      a +=
        '<path d="M34 15L111 49L34 82Z" fill="#112735" stroke="#adcadd" stroke-width="2"/>' +
        label(20, 32, '+', 15) +
        label(20, 74, '−', 15) +
        label(121, 41, 'OUT') +
        label(63, 54, '×' + (q.props?.voltageGain ?? 100), 12);
    } else {
      a +=
        label(91, 18, spec.code, 11) +
        rect(74, 26, 35, 31, '#3472dc') +
        circle(91, 41, 12, '#162841') +
        circle(91, 41, 10, metal) +
        '<g transform="rotate(' +
        ((q.props?.tripPct ?? 55) * 2.7 - 135) +
        ' 91 41)">' +
        rect(89, 31, 4, 13, '#36465b') +
        '</g>';
      a += rect(70, 69, 46, 17, metal);
      for (let i = 0; i < 4; i++) a += rect(75 + 10 * i, 65, 5, 25, metal);
      a += rect(70, 69, 46, 17, '#142033') + label(93, 81, 'LM393');
      a +=
        circle(123, 38, 6, s.powered ? '#93ffb9' : '#136657') +
        circle(123, 55, 6, s.tripped ? '#ffbe5a' : '#65342e');
      if (shape === 'gas' || shape === 'mic') {
        a +=
          circle(36, 51, 30, '#0b2140') +
          circle(36, 49, 29, metal) +
          circle(36, 49, 23, shape === 'gas' ? '#495b6b' : '#202736');
        if (shape === 'gas') {
          for (let i = -5; i <= 5; i++)
            for (let j = -5; j <= 5; j++)
              if (i * i + j * j < 30) a += circle(36 + 4 * i, 49 + 4 * j, 1.26, '#a8b4c0');
        } else a += circle(36, 49, 6, '#070c15');
      } else if (shape === 'rain' || shape === 'soil') {
        a += rect(16, 20, 40, 67, '#142932');
        for (let i = 0; i < (shape === 'soil' ? 2 : 9); i++)
          a += rect(
            20 + (shape === 'soil' ? 19 * i : 4 * i),
            24 + (i % 2) * 5,
            shape === 'soil' ? 13 : 2,
            52,
            '#e2c17a',
          );
      } else {
        a += rect(29, 38, 3, 45, metal) + rect(44, 38, 3, 45, metal);
        if (shape === 'reed') a += rect(25, 15, 26, 59, '#86b5ad', 10) + rect(34, 22, 6, 46, metal);
        else if (shape === 'touch') a += rect(20, 9, 35, 54, metal, 16);
        else if (shape === 'hall') a += rect(21, 16, 34, 35, '#131a23', 7) + label(38, 36, '49E');
        else a += circle(38, 33, 18, shape === 'ntc' ? '#d5914d' : '#0e1321') + circle(32, 24, 5, '#acbdcb');
      }
    }
    for (const [key, [x, y]] of Object.entries(models[type][2])) {
      a += rect(x - 3, y - 7, 6, 10, '#d8ad5d') + circle(x, y, 2, '#152234');
      if (y > 90) a += label(x, y - 14, key.toUpperCase(), 8);
    }
    return a;
  }
  window.CFDual = { models, titles, modules, stamp, art };
})();

// Lab modules share a 14-unit header pitch. All SVG paint IDs are scoped per instance.
(() => {
  const names = {
    sine: 'مولّد جيبي|Sine generator|Sinüs üreteci',
    triangle: 'مولّد مثلثي|Triangle generator|Üçgen üreteci',
    sawtooth: 'مولّد سن المنشار|Sawtooth generator|Testere dişi üreteci',
    slider: 'مقاومة منزلقة|Slide potentiometer|Sürgülü potansiyometre',
    h_bridge: 'جسر H للمحرك|H-bridge driver|H köprü sürücü',
    traffic_led: 'إشارة مرور LED|Traffic light|Trafik lambası',
    haptic: 'محرك اهتزاز|Vibration motor|Titreşim motoru',
    solenoid: 'مغناطيس ساحب|Pull solenoid|Çekme solenoidi',
    heater: 'عنصر تسخين|Heating element|Isıtıcı eleman',
    ph_sensor: 'حساس الحموضة|pH sensor|pH sensörü',
    co2: 'ثاني أكسيد الكربون|CO₂ sensor|CO₂ sensörü',
    conductivity: 'موصلية الماء|Conductivity probe|İletkenlik probu',
    turbidity: 'عكارة الماء|Turbidity sensor|Bulanıklık sensörü',
    wind: 'مقياس الرياح|Anemometer|Anemometre',
    light_gate: 'بوابة ضوئية|Photo interrupter|Optik kesici',
    proximity: 'تقارب سعوي|Capacitive proximity|Kapasitif yakınlık',
    acidity: 'درجة الحموضة pH|pH|pH',
    carbon: 'تركيز CO₂ ppm|CO₂ ppm|CO₂ ppm',
    ec: 'الموصلية mS/cm|EC mS/cm|İletkenlik mS/cm',
    ntu: 'العكارة NTU|Turbidity NTU|Bulanıklık NTU',
    speed: 'السرعة m/s|Wind m/s|Rüzgâr m/s',
    blocked: 'المسار محجوب|Beam interrupted|Işık kesildi',
    offset: 'الإزاحة V|Offset V|Ofset V',
  };
  const limits = {
    acidity: [0, 14, 0.1],
    carbon: [0, 5000, 10],
    ec: [0, 20, 0.1],
    ntu: [0, 1000, 1],
    speed: [0, 50, 0.5],
    offset: [-1000, 1000],
  };
  const header = (w, h, keys, defaults = {}) => {
    const list = keys.split(' ');
    return [
      w,
      h,
      Object.fromEntries(list.map((k, i) => [k, [w / 2 + (i - (list.length - 1) / 2) * 14, h - 3]])),
      defaults,
    ];
  };
  const sensor = (data) => header(84, 138, 'vcc out gnd', data);
  const generator = () => [150, 110, { pos: [111, 91], neg: [132, 91] }, { volts: 4, hz: 1, offset: 0 }];
  const models = {
    sine: generator(),
    triangle: generator(),
    sawtooth: generator(),
    slider: header(160, 66, 'a w b', { ohms: 10000, value: 50 }),
    h_bridge: [
      134,
      126,
      {
        vcc: [39, 123],
        gnd: [53, 123],
        en: [67, 123],
        a: [81, 123],
        b: [95, 123],
        out1: [53, 3],
        out2: [81, 3],
      },
      {},
    ],
    traffic_led: header(70, 176, 'r y g gnd'),
    haptic: header(88, 110, 'pos neg', { volts: 3 }),
    solenoid: header(146, 96, 'pos neg', { volts: 5 }),
    heater: header(114, 110, 'a b', { ohms: 25 }),
    ph_sensor: sensor({ acidity: 7 }),
    co2: sensor({ carbon: 420 }),
    conductivity: sensor({ ec: 3 }),
    turbidity: sensor({ ntu: 150 }),
    wind: sensor({ speed: 8 }),
    light_gate: sensor({ blocked: false }),
    proximity: sensor({ detected: false }),
  };
  const waves = {
    sine: (t) => Math.sin(2 * Math.PI * t),
    triangle: (t) => 1 - 4 * Math.abs(t - 0.5),
    sawtooth: (t) => 2 * t - 1,
  };
  function art(q, id, s = {}, time = 0) {
    const type = q.type,
      [w, h, pins, d] = models[type],
      p = { ...d, ...q.props };
    const white = '#edf3f9',
      dark = '#101922',
      gold = '#f2c972',
      mint = '#68ffbf';
    let svg = '',
      defs = '';
    function grad(key, colors, axis = 'x') {
      const radial = axis === 'r',
        tag = radial ? 'radialGradient' : 'linearGradient';
      defs +=
        '<' +
        tag +
        ' id="' +
        id +
        key +
        '" ' +
        (radial ? 'cx=".38" cy=".32" r=".73"' : axis === 'x' ? 'x2="1" y2="0"' : 'x2="0" y2="1"') +
        '>' +
        colors
          .split(' ')
          .map((v, i, a) => '<stop offset="' + i / (a.length - 1) + '" stop-color="#' + v + '"/>')
          .join('') +
        '</' +
        tag +
        '>';
      return 'url(#' + id + key + ')';
    }
    const steel = grad('st', '5b6677 b9c4d1 f3f6f6 9ba8b7 555d6b'),
      metal = grad('mt', '788799 e7edf2 afbcc8 5c6978', 'y'),
      body = grad('bd', '475667 283341 171e29 0d121a', 'y'),
      copper = grad('cu', '7d331b dd712c ffb65e a84116 67261c', 'y');
    const r = (x, y, W, H, c, rx = 1) =>
      (svg +=
        '<rect x="' +
        x +
        '" y="' +
        y +
        '" width="' +
        W +
        '" height="' +
        H +
        '" rx="' +
        rx +
        '" fill="' +
        c +
        '"/>');
    const o = (x, y, a, c, alpha = 1) =>
      (svg +=
        '<circle cx="' + x + '" cy="' + y + '" r="' + a + '" fill="' + c + '" opacity="' + alpha + '"/>');
    const line = (path, c, a = 1) =>
      (svg +=
        '<path d="' +
        path +
        '" stroke="' +
        c +
        '" stroke-width="' +
        a +
        '" fill="none" stroke-linecap="round" stroke-linejoin="round"/>');
    const t = (x, y, txt, size = 7, c = white) =>
      (svg +=
        '<text x="' +
        x +
        '" y="' +
        y +
        '" fill="' +
        c +
        '" text-anchor="middle" font-family="Consolas,monospace" font-weight="bold" font-size="' +
        size +
        '" direction="ltr">' +
        txt +
        '</text>');
    const screw = (x, y) => {
      o(x, y, 4, '#19212c');
      o(x, y, 3.3, metal);
      line('M' + (x - 2) + ' ' + (y + 1) + 'l4 -2', '#556170', 1.3);
    };
    const socket = (x, y, c) => {
      o(x, y, 9, dark);
      o(x, y, 8, c);
      o(x, y, 5, steel);
      o(x, y, 3, '#19222a');
    };
    const board = (y, c) => {
      r(3, y, w - 6, h - 14 - y, '#152432', 6);
      r(3, y, w - 6, h - 17 - y, c, 6);
      for (const x of [11, w - 11]) {
        o(x, y + 8, 4.7, gold);
        o(x, y + 8, 3, dark);
        line('M' + x + ' ' + (y + 16) + 'v9l5 5v7', '#ffffff35');
      }
    };
    if (!waves[type]) {
      for (const [key, [x, y]] of Object.entries(pins)) {
        if (y === 3) continue;
        r(x - 2, h - 22, 4, 21, steel);
        r(x - 6.9, h - 18, 13.8, 9, body, 2);
        r(x - 2, h - 11, 4, 2, gold);
      }
    }
    if (waves[type]) {
      r(1, 2, 148, 105, body, 10);
      r(4, 5, 142, 97, '#cbd6de', 8);
      r(7, 8, 136, 91, '#e9eff2', 6);
      r(13, 16, 85, 57, dark, 4);
      r(16, 19, 79, 51, '#103342', 2);
      for (let j = 0; j < 7; j++) line('M' + (19 + 12 * j) + ' 21v47', '#335565', 0.7);
      for (let j = 0; j < 5; j++) line('M18 ' + (24 + 10 * j) + 'h75', '#335565', 0.7);
      const pts = Array.from({ length: 151 }, (_, i) => [18 + i / 2, 44 - 16 * waves[type]((i / 75) % 1)]);
      line('M' + pts.join(' L'), mint, 1.6);
      t(55, 12.8, 'CF   •   ' + type.toUpperCase(), 6, dark);
      o(120, 40, 17, dark);
      o(120, 38, 15, steel);
      o(120, 38, 12, body);
      line('M120 38l6 -8', white, 2);
      for (let j = 0; j < 3; j++) r(101 + 14 * j, 62, 11, 7, j === 1 ? '#f4a735' : '#8194a4', 1.8);
      r(13, 78, 83, 15, '#233241', 3);
      t(54, 88, p.hz + ' Hz  ' + p.volts + ' V', 8, mint);
      socket(111, 91, '#e14243');
      socket(132, 91, '#353e4b');
      t(111, 80, '+', 9, '#c02634');
      t(132, 80, '−', 9, dark);
    } else if (type === 'slider') {
      r(2, 7, 156, 38, body, 4);
      r(4, 8, 152, 33, metal, 3);
      r(17, 17, 126, 11, dark, 5);
      for (let j = 0; j <= 10; j++) line('M' + (23 + 11.4 * j) + ' 30v' + (j % 5 ? 4 : 7), '#455265');
      screw(10, 22);
      screw(150, 22);
      const x = 23 + 1.14 * p.value;
      r(x - 9, 2, 18, 40, body, 3);
      r(x - 6, 4, 12, 35, '#354353', 2);
      r(x - 1, 4, 2, 35, '#ff9c37');
    } else if (type === 'traffic_led') {
      r(5, 1, 60, 155, body, 10);
      r(9, 4, 52, 137, '#0d151c', 7);
      for (const [j, c] of ['ff3a46', 'ffb714', '22ea93'].entries()) {
        const y = 28 + j * 44,
          L = s.segments?.[j] || 0;
        o(35, y, 21, '#354352');
        o(35, y, 19, '#080e15');
        o(35, y, 16, grad('lens' + j, c + ' ' + c + ' 151924', 'r'), 0.32 + 0.68 * L);
        if (L) {
          o(35, y, 26, '#' + c, 0.15 * L);
          o(35, y, 13, '#fffbd5', 0.46 * L);
        }
        line('M23 ' + (y - 5) + 'q9 -13 22 -5', '#ffffff47', 2);
      }
    } else if (type === 'h_bridge') {
      board(13, '#a22c38');
      for (const [x, k] of [
        [53, '1'],
        [81, '2'],
      ]) {
        r(x - 14, 1, 28, 26, '#1570a6');
        r(x - 13, 3, 26, 20, '#3299d5');
        screw(x, 6);
        r(x - 8, 13, 16, 7, dark);
        t(x, 33, 'OUT' + k, 6);
      }
      r(37, 39, 60, 41, '#111722', 3);
      for (let j = 0; j < 9; j++) {
        r(39 + 6.4 * j, 37, 5, 41, body);
        r(39 + 6.4 * j, 37, 1.1, 40, '#8898ac');
      }
      for (const x of [19, 115]) {
        o(x, 48, 11, '#141e2b');
        o(x, 47, 8.8, metal);
        line('M' + x + ' 41v12m-5 -9l10 6m-10 0l10 -6', '#6c7988');
        r(x - 5, 69, 10, 17, body);
      }
      t(67, 91, 'H-BRIDGE', 9);
      o(15, 98, 3, s.powered ? mint : dark);
      o(119, 98, 3, s.active ? gold : dark);
    } else if (type === 'solenoid') {
      r(10, 9, 96, 61, metal, 4);
      r(15, 13, 85, 51, dark, 2);
      const x = s.active ? 86 : 104;
      r(x - 76, 29, 114, 19, metal);
      r(x + 30, 23, 9, 31, steel);
      for (let j = 0; j < 23; j++) r(20 + 3.3 * j, 14, 3, 49, copper, 0.6);
      for (const a of [16, 96]) r(a, 7, 6, 65, steel);
      for (let j = 0; j < 7; j++) line('M' + (106 + (j * (x - 76)) / 7) + ' 28l3 21', '#637281', 1.7);
    } else if (type === 'heater') {
      r(3, 2, 108, 85, body, 7);
      r(7, 6, 100, 75, '#ddd8c9', 6);
      for (const x of [14, 100]) for (const y of [13, 74]) screw(x, y);
      const path =
        'M50 83V69H26Q18 69 18 61T26 53H88Q96 53 96 45T88 37H26Q18 37 18 29T26 21H78V13H103V82H64V90';
      line(path, '#5e5245', 7);
      line(path, '#9f8972', 4);
      if (s.active) {
        svg += '<g opacity="' + Math.min(1, s.value / 1.5) + '">';
        line(path, '#ff632c', 5);
        line(path, '#ffe084', 2);
        svg += '</g>';
      }
    } else if (type === 'haptic') {
      const shift = s.active ? 2 * Math.sin(time * 0.21) : 0;
      svg += '<g transform="translate(' + shift + ',0)">';
      o(44, 42, 40, body);
      o(44, 41, 38, steel);
      o(44, 41, 34, '#627180');
      o(44, 41, 32, metal);
      o(44, 41, 25, '#b4c1cd');
      o(44, 41, 23, steel);
      t(44, 39, 'VIB', 12, '#374453');
      t(44, 51, p.volts + 'V', 8, dark);
      svg += '</g>';
    } else {
      board(65, '#106b66');
      r(24, 81, 36, 16, body, 2);
      for (let i = 0; i < 6; i++) for (const y of [78, 97]) r(26 + 5.6 * i, y, 3, 4, metal);
      t(
        42,
        92,
        {
          ph_sensor: 'pH',
          co2: 'CO₂',
          conductivity: 'EC',
          turbidity: 'NTU',
          wind: 'WIND',
          light_gate: 'GATE',
          proximity: 'CAP',
        }[type],
        8,
      );
      o(70, 95, 4, dark);
      o(70, 95, 2.7, s.active ? mint : '#40776e');
      if (type === 'wind') {
        r(37, 36, 10, 40, steel);
        svg += '<g transform="rotate(' + ((time * p.speed * 0.008) % 360) + ' 42 38)">';
        for (let j = 0; j < 3; j++) {
          svg += '<g transform="rotate(' + j * 120 + ' 42 38)">';
          r(40, 9, 4, 29, steel);
          o(42, 11, 10, body);
          o(42, 10, 8, metal);
          o(42, 10, 6, body);
          svg += '</g>';
        }
        o(42, 38, 8, body);
        screw(42, 38);
        svg += '</g>';
      } else if (type === 'light_gate') {
        r(12, 48, 60, 24, body, 3);
        for (const x of [12, 54]) {
          r(x, 11, 18, 48, body, 3);
          r(x + 3, 14, 12, 9, '#627389', 2);
        }
        line('M29 33H' + (p.blocked ? 39 : 55), s.powered ? '#ff3946' : '#883843', 2);
        if (p.blocked) r(37, 4, 10, 43, steel, 2);
      } else if (type === 'proximity') {
        r(21, 12, 42, 58, steel, 4);
        for (let y = 20; y < 60; y += 4) line('M21 ' + y + 'h42', '#505e6e');
        r(20, 4, 44, 15, '#289bce', 5);
        r(14, 40, 56, 11, metal);
        r(14, 53, 56, 11, metal);
        r(35, 64, 14, 9, p.detected ? '#ff9b37' : dark);
      } else if (type === 'ph_sensor') {
        r(32, 6, 20, 70, '#addfea', 8);
        r(35, 10, 4, 56, '#edfaff');
        o(42, 10, 8, '#39b7d5', 0.67);
        r(29, 33, 26, 39, '#2163a0', 4);
        r(26, 58, 32, 8, metal);
        t(42, 50, 'pH', 10);
      } else if (type === 'conductivity') {
        for (const x of [26, 50]) {
          r(x, 3, 8, 55, steel, 3);
          r(x - 4, 42, 16, 20, body);
        }
        r(16, 53, 52, 21, '#254858', 4);
        r(17, 55, 50, 5, '#517187');
      } else if (type === 'co2') {
        r(9, 8, 66, 60, body, 6);
        r(12, 10, 60, 55, grad('brass', 'bb7827 f7d395 e7ae54 f7d08d b87328'), 4);
        for (let j = 0; j < 6; j++) r(19 + 8 * j, 17, 5, 29, '#714615', 2);
        t(42, 58, 'NDIR', 9, dark);
      } else {
        r(14, 9, 56, 62, body, 9);
        r(18, 14, 48, 41, '#8bdbee', 6);
        o(42, 34, 18, steel);
        o(42, 34, 15, body);
        o(42, 34, 11, '#5cd2f1');
        o(42, 34, 11, '#744709', (0.9 * p.ntu) / 1000);
        o(38, 31, 4, white, 0.36);
      }
    }
    if (!waves[type])
      for (const [k, [x, y]] of Object.entries(pins)) {
        if (y === 3) continue;
        const label = k === 'pos' ? '+' : k === 'neg' ? '−' : k.toUpperCase();
        r(x - 6.8, h - 27, 13.6, 10, '#172937', 0.4);
        t(x, h - 20, label, label.length > 2 ? 6 : 8, k === 'pos' || k === 'vcc' ? '#ff9a83' : white);
      }
    return '<defs>' + defs + '</defs>' + svg;
  }
  window.CFLab = { models, art, names, limits, waves };
})();

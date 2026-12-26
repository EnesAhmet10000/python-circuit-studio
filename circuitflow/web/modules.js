// CircuitFlow | Modules & instruments. Pitch = 14 editor units (0.1 in).
(() => {
  'use strict';
  // Coordinates mark the end of each exposed contact.
  const header = (w, h, names, props = {}) => {
    const fields = names.split(' ');
    return [
      w,
      h,
      Object.fromEntries(fields.map((key, i) => [key, [w / 2 + 14 * (i - (fields.length - 1) / 2), h - 3]])),
      props,
    ];
  };
  const sensor = (w, h, props) => header(w, h, 'vcc gnd out', props);
  const thermometer = () => [46, 62, { vcc: [9, 59], gnd: [37, 59], out: [23, 59] }, { celsius: 25 }];
  const models = {
    motor: [126, 78, { pos: [4, 18], neg: [4, 60] }, { volts: 6 }],
    fan: [112, 132, { pos: [42, 129], neg: [70, 129] }, { volts: 5 }],
    pump: [110, 144, { pos: [41, 141], neg: [69, 141] }, { volts: 12 }],
    sg90: [154, 130, { vcc: [77, 127], gnd: [63, 127], sig: [91, 127] }, {}],
    mg996r: [154, 130, { vcc: [77, 127], gnd: [63, 127], sig: [91, 127] }, {}],
    servo: [154, 130, { vcc: [77, 127], gnd: [63, 127], sig: [91, 127] }, {}],
    relay: [
      172,
      98,
      { coil1: [4, 28], coil2: [4, 70], com: [153, 49], no: [153, 21], nc: [153, 77] },
      { volts: 5 },
    ],
    speaker: [94, 109, { pos: [33, 106], neg: [61, 106] }, { ohms: 8, volume: 70 }],
    ammeter: [122, 108, { pos: [89, 90], neg: [33, 90] }, {}],
    wattmeter: [150, 108, { pos: [54, 90], neg: [26, 90], vp: [124, 90], vn: [96, 90] }, {}],
    sevensegment: [
      84,
      126,
      {
        a: [56, 4],
        b: [70, 4],
        c: [56, 122],
        d: [28, 122],
        e: [14, 122],
        f: [28, 4],
        g: [14, 4],
        dp: [70, 122],
        k: [42, 122],
      },
      { color: 'red' },
    ],
    joystick: header(122, 152, 'vcc gnd x y sw', { horizontal: 50, vertical: 50, pressed: false }),
    tmp36: thermometer(),
    lm35: thermometer(),
    humidity: sensor(72, 116, { humidity: 55 }),
    soil: sensor(80, 218, { moisture: 40 }),
    rain: sensor(148, 142, { wetness: 20 }),
    gas: sensor(98, 146, { ppm: 300 }),
    sound: sensor(76, 140, { level: 30 }),
    ir_distance: sensor(172, 94, { distance: 30 }),
    uv: sensor(88, 108, { uvindex: 3 }),
    hall: sensor(46, 62, { field: 0 }),
    alcohol: sensor(98, 146, { ppm: 50 }),
    pressure: sensor(108, 118, { pressure: 1013 }),
    water: sensor(100, 190, { level: 50 }),
    light: sensor(74, 126, { lux: 200 }),
    rotary: sensor(96, 128, { value: 50 }),
    pir: sensor(132, 156, { motion: false }),
    touch: sensor(82, 116, { pressed: false }),
    obstacle: sensor(86, 168, { detected: false }),
    flame: sensor(74, 126, { detected: false }),
    vibration: sensor(78, 148, { detected: false }),
    line: sensor(76, 134, { detected: false }),
  };
  const palette = {
    metal: 'x 74808b e6ecf2 ffffff b8c5cd 95a2ac d7e0e6 77858e',
    foil: 'y 778494 e5eaf1 fdfefe c5cbd2 838d99 bdc9d5 5d6c79',
    gold: 'd 92672d fde898 fff2b3 e2ad55 925e1f',
    pin: 'x 9b672e ffe191 fff1b2 d8a253 9d672c',
    black: 'y 545e67 30383f 22292f 171c20',
    rubber: 'r 626975 434952 212831 0a0e11',
    cone: 'c 0e131a 252d39 4c535b 222932 0c1017',
    red: 'y ff7563 d72e27 9a1c1b',
    green: 'd 36a887 13816f 116354',
    pine: 'd 118777 096453 05473a',
    navy: 'd 197ac4 104d9a 082f74',
    teal: 'd 03aaa4 007080 005161',
    blue: 'y 56b8ff 2289df 1557a0',
    aqua: 'd 3ee5ee 14b8e4 0b86bd',
    crimson: 'd e14c51 b11d31 810f24',
    purple: 'd 9464ca 623493 381d66',
    glow: 'c ffffff e1ff9da0 a0ff3400',
    lens: 'r ffffff fafcfc e9f0f4 becbd6 8694a1',
    tint: 'r 879aba 384b6f 17233d 0b1222',
    plastic: 'd fdfefe e7edf2 b8c5cc',
    body: 'y 345379 293e58 19293f',
    copper: 'x 923b1a f79f51 ffd287 c0591a 752d11',
  };
  const repeat = (count, draw) => Array.from({ length: count }, (_, i) => draw(i)).join('');
  function art(p, id, state = {}, timeMs = 0) {
    const t = p.type;
    if (!Object.hasOwn(models, t)) return '';
    const [w, h, pins, defaults] = models[t];
    const o = { ...defaults, ...p.props };
    const used = new Set();
    const ink = (c) => {
      if (!c.startsWith('@')) return c;
      const key = c.slice(1);
      used.add(key);
      return 'url(#' + id + '_' + key + ')';
    };
    const gradient = (key) => {
      const [axis, ...colors] = palette[key].split(' ');
      const radial = axis === 'r' || axis === 'c';
      const tag = radial ? 'radialGradient' : 'linearGradient';
      const attrs = radial
        ? axis === 'r'
          ? 'cx="32%" cy="22%" r="85%"'
          : ''
        : 'x2="' + (axis === 'y' ? 0 : 1) + '" y2="' + (axis === 'x' ? 0 : 1) + '"';
      return (
        '<' +
        tag +
        ' id="' +
        id +
        '_' +
        key +
        '" ' +
        attrs +
        '>' +
        colors
          .map((color, i) => '<stop offset="' + i / (colors.length - 1) + '" stop-color="#' + color + '"/>')
          .join('') +
        '</' +
        tag +
        '>'
      );
    };
    const dot = (x, y, r, c, outline = 'none') =>
      `<circle cx="${x}" cy="${y}" r="${r}" fill="${ink(c)}" stroke="${ink(outline)}"/>`;
    const box = (x, y, a, b, c, r = 0, outline = 'none') =>
      `<rect x="${x}" y="${y}" width="${a}" height="${b}" rx="${r}" fill="${ink(c)}" stroke="${ink(outline)}"/>`;
    const path = (d, c, stroke = 'none', sw = 1) =>
      `<path d="${d}" fill="${ink(c)}" stroke="${ink(stroke)}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"/>`;
    const line = (d, c, width) => path(d, 'none', c, width);
    const txt = (x, y, str, size = 8, c = '#fff', weight = 700) =>
      `<text x="${x}" y="${y}" direction="ltr" text-anchor="middle" font-family="Arial,sans-serif" font-size="${size}" fill="${c}" font-weight="${weight}">${str}</text>`;
    const at = (x, y, s, r = 0) => `<g transform="translate(${x} ${y}) rotate(${r})">${s}</g>`;
    const screw = (x, y, r = 20) =>
      at(
        x,
        y,
        dot(0, 0, 5, '#182233') + dot(0, -0.5, 4.3, '@metal') + line('M-3 -.5H3M0 -3.5V2.5', '#45515a', 1.4),
        r,
      );
    const smd = (x, y, r = 0, fill = '@black') =>
      at(
        x,
        y,
        box(-6, -2, 12, 6, '#04192560', 1) +
          box(-6, -3, 12, 6, '@foil', 1) +
          box(-3.3, -3, 6.6, 6, fill, 0.5) +
          line('M-2.7 -2H2.7', '#ffffff55', 0.65),
        r,
      );
    const hole = (x, y) =>
      dot(x, y, 6, '@gold') + dot(x, y, 4.7, '#0d2b3e') + dot(x, y + 0.4, 3.6, '#253f51');
    const posts = (labels) =>
      Object.values(pins)
        .map(([x, y], i) =>
          at(
            x,
            y,
            txt(0, -25, labels[i], 6.3) +
              box(-2.2, -19, 4.4, 21, '@pin', 1) +
              box(-6.9, -22, 13.8, 10, '@black', 1.5) +
              line('M-5 -21H5', '#adbcc67a'),
          ),
        )
        .join('');
    // Shared manufacturing details: gold-plated contacts, silkscreen, SOIC and trimmer.
    const n = Number.isFinite(state.value) ? state.value : 0;
    // Compress shaft speeds for display so a motor still turns visibly at low UI refresh rates.
    const spin = state.active ? (Math.sign(n) * Math.log10(1 + Math.abs(n)) * 0.145 * timeMs) % 360 : 0;
    const board = (paint, top = 2) =>
      box(2, top + 2, w - 4, h - 16 - top, '#153344', 5) +
      box(2, top, w - 4, h - 16 - top, paint, 5, '#133542') +
      line('M8 ' + (top + 1) + 'H' + (w - 8), '#ffffff69', 1.2) +
      box(5, top + 3, w - 10, h - top - 23, 'none', 4, '#ffffff45');
    const status = (x, y) => {
      const lit = state.active;
      return (
        box(x - 5, y - 3, 10, 6, '@foil', 1) +
        box(x - 3.5, y - 3, 7, 6, lit ? '#ceff39' : '#7f974a', 1) +
        (lit ? dot(x, y, 13, '@glow') + box(x - 2, y - 1, 4, 2, '#ffffdf', 0.4) : '')
      );
    };
    const soic = (x, y, angle = 0) =>
      at(
        x,
        y,
        repeat(4, (i) => box(6 * i - 11, -12, 4, 24, '@foil', 0.7)) +
          box(-14, -8, 28, 18, '#12161b', 2) +
          box(-14, -9, 28, 17, '@black', 2) +
          line('M-12 -8H12', '#757e86', 0.9) +
          dot(-10, 4, 1.6, '#111922') +
          txt(0, 1, '393', 6, '#b5bcc1'),
        angle,
      );
    const trim = (x, y) =>
      at(
        x,
        y,
        box(-13, -11, 26, 26, '#112d60', 2) +
          box(-13, -13, 26, 26, '@blue', 2) +
          line('M-11 -12H11', '#8dd5ff', 1.3) +
          dot(0, 0, 9, '#174275') +
          dot(0, -1, 8, '@gold') +
          line('M-4 4L4 -6', '#8d522a', 3.6) +
          line('M-3.5 4L4 -5', '#623814', 1.7),
      );
    const leads = (color) =>
      Object.values(pins)
        .map(
          ([x, y], i) =>
            box(x - 3, y - 25, 6, 27, color[i], 2) +
            box(x - 2, y - 6, 4, 8, '@metal', 0.5) +
            line('M' + (x - 1.7) + ' ' + (y - 23) + 'v15', '#ffffff57', 1),
        )
        .join('');
    const wires = ['#dc3125', '#252932', '#ffae2f'];
    const pair = (x, y, s) => at(x, y, s) + at(w - x, y, s);
    let s = '';
    if (t === 'motor') {
      const lug = box(2, -4, 28, 8, '@gold', 1) + dot(6, 0, 2, '#793e16');
      s =
        at(0, 18, lug) +
        at(0, 60, lug) +
        box(75, 35, 49, 8, '@foil', 1) +
        box(90, 27, 12, 24, '@foil', 2) +
        box(15, 11, 77, 56, '@black', 7) +
        box(21, 8, 74, 62, '@foil', 6, '#65737c') +
        box(16, 9, 9, 60, '@red', 3) +
        box(23, 9, 3, 60, '@foil', 1) +
        line('M86 12V66', '#626d7761', 1.3) +
        box(38, 12, 35, 5, '#20232c', 2) +
        box(38, 61, 35, 5, '#20232c', 2) +
        txt(20, 23, '+', 10) +
        txt(20, 61, '−', 10) +
        txt(56, 37, 'DC', 12, '#334155') +
        txt(56, 48, +o.volts + ' V', 8, '#344258') +
        box(103, 31, 9, 16, '@gold', 2) +
        at(
          107,
          39,
          box(-3, -16, 6, 32, '@black', 1) + dot(0, 0, 4, '@gold') + box(-2, -15, 4, 6, '#ffd054', 1),
          spin,
        );
    } else if (t === 'fan') {
      s =
        leads(wires) +
        box(2, 5, 108, 108, '#10161c', 8) +
        box(2, 2, 108, 108, '@black', 8) +
        pair(11, 11, dot(0, 0, 5, '#121721', '#737b81')) +
        pair(11, 101, dot(0, 0, 5, '#0a0e11', '#515a62')) +
        dot(56, 56, 50, '#0b1016', '#656d76') +
        dot(56, 56, 46, '#0d151d') +
        at(
          56,
          56,
          repeat(7, (i) =>
            at(
              0,
              0,
              path('M-10 -14Q-12 -37 13 -45Q25 -42 29 -34Q12 -34 9 -14Z', '@black', '#56626d'),
              (i * 360) / 7,
            ),
          ),
          spin,
        ) +
        dot(56, 56, 19, '#12181f') +
        dot(56, 56, 16, '@metal') +
        dot(56, 56, 14, '@teal') +
        txt(56, 56, 'DC', 10) +
        txt(56, 64, +o.volts + ' V', 7) +
        txt(35, 107, '+', 8) +
        txt(77, 107, '−', 8);
    } else if (t === 'pump') {
      s =
        leads(wires) +
        box(47, 3, 16, 42, '@metal', 2) +
        box(45, 4, 20, 6, '@metal', 1) +
        box(15, 28, 68, 96, '@plastic', 9, '#8495a9') +
        box(14, 45, 70, 15, '@metal', 2) +
        box(20, 88, 58, 35, '@teal', 4) +
        txt(49, 103, 'PUMP', 11) +
        txt(49, 115, +o.volts + ' V', 9) +
        box(69, 38, 39, 19, '@foil', 2) +
        box(101, 36, 6, 23, '@foil', 2) +
        dot(49, 49, 39, '@teal', '#045160') +
        dot(49, 49, 31, '#003b4c') +
        at(
          49,
          49,
          repeat(6, (i) => at(0, 0, path('M-6 -2Q-14 -18 0 -28Q-6 -13 7 -4Z', '@aqua'), i * 60)),
          spin,
        ) +
        dot(49, 49, 26, '#7ff3ff1a', '#30a5b0') +
        dot(49, 49, 11, '@metal') +
        dot(49, 49, 7, '#002d3a') +
        line('M26 47Q27 34 40 29', '#ffffff69', 2);
    } else if (['servo', 'sg90', 'mg996r'].includes(t)) {
      const casing = t === 'mg996r' ? '@black' : '@blue';
      const horn =
        path('M-9 0L-6 -43Q0 -51 6 -43L9 0Z', '@plastic', '#b9c9dd') +
        repeat(5, (i) => dot(0, -17 - i * 6, 1.8, '#657289'));
      s =
        leads(wires) +
        box(3, 30, 148, 39, casing, 4, '#113f77') +
        pair(12, 49, dot(0, 0, 4, '#142f60', '#89cfff')) +
        box(20, 13, 114, 86, '#14377d', 5) +
        box(20, 10, 114, 86, casing, 5, '#143d7f') +
        box(24, 14, 106, 78, t === 'mg996r' ? '#151c29' : '#224fa789', 3, '#9bdbff') +
        pair(30, 20, screw(0, 0)) +
        pair(30, 86, screw(0, 0)) +
        at(120, 52, txt(0, -1, t === 'servo' ? 'MICRO' : t.toUpperCase(), 7) + txt(0, 7, 'SERVO', 7), -90) +
        dot(63, 51, 31, casing, '#1559a7') +
        dot(63, 51, 23, '#1951a2') +
        at(
          63,
          51,
          horn +
            at(0, 0, horn, 180) +
            dot(0, 0, 13, '@plastic', '#99a8b7') +
            screw(0, 0) +
            path('M-4 -7L0 -13L4 -7Z', '#1a64c1'),
          state.active ? n - 90 : 0,
        ) +
        box(55, 91, 44, 14, '@black', 3) +
        txt(63, 101, '−', 9) +
        txt(77, 101, '+', 9) +
        txt(91, 101, 'S', 8);
    } else if (t === 'relay') {
      const terminal = (y, name) =>
        at(
          153,
          y,
          box(-15, -14, 30, 28, '@green', 2, '#024538') +
            dot(0, 0, 10, '#0e4237') +
            dot(0, 0, 8.7, '@metal') +
            line('M-5 5L5 -5', '#3f5456', 3) +
            txt(-20, 3, name, 7),
        );
      s =
        box(19, 6, 147, 88, '@navy', 4, '#10254a') +
        box(4, 25, 26, 6, '@foil', 1) +
        box(4, 67, 26, 6, '@foil', 1) +
        box(20, 19, 10, 60, '@black', 1) +
        txt(25, 16, '1', 8) +
        txt(25, 87, '2', 8) +
        box(34, 12, 86, 76, '#072361', 4) +
        box(34, 10, 86, 75, '@blue', 4, '#113c78') +
        box(39, 15, 76, 65, 'none', 2, '#97d9ff') +
        txt(77, 28, 'RELAY', 12) +
        txt(77, 40, +o.volts + ' V DC', 9) +
        line('M49 64H59M94 53H106M94 74H106', '#fff', 2) +
        dot(59, 64, 3, '#fff') +
        dot(94, 53, 3, '#fff') +
        dot(94, 74, 3, '#fff') +
        line(state.active ? 'M59 64L94 53' : 'M59 64L94 74', '#fff', 2.5) +
        terminal(21, 'NO') +
        terminal(49, 'C') +
        terminal(77, 'NC');
    } else if (t === 'speaker') {
      s =
        leads(wires) +
        box(24, 70, 46, 23, '@black', 2) +
        dot(47, 47, 45, '@black', '#0e151a') +
        dot(47, 47, 41, '#111820', '#686d74') +
        dot(47, 47, 37, '@rubber', '#151c28') +
        dot(47, 47, 32, '@cone') +
        dot(47, 47, state.active ? 19 : 15, '@rubber', '#0b1017') +
        line('M19 23Q46 -1 75 23', '#ffffff4d', 1.4) +
        txt(33, 88, '+', 9) +
        txt(61, 88, '−', 9) +
        (state.active
          ? repeat(2, (i) => at(47, 47, line('M25 -16Q35 0 25 16M31 -20Q42 0 31 20', '#a9ffe8', 2), i * 180))
          : '');
    } else if (t === 'ammeter' || t === 'wattmeter') {
      const amp = t === 'ammeter';
      const jack = (x, label, positive) =>
        at(
          x,
          90,
          dot(0, 1, 12, '#10181e') +
            dot(0, 0, 11, positive ? '@red' : '@black') +
            dot(0, 0, 7, '@gold') +
            dot(0, 0, 5, '#121820') +
            txt(0, -15, label, 8),
        );
      const value = amp && Math.abs(n) < 1;
      const unit = amp ? (value ? 'mA' : 'A') : 'W';
      const digits = value ? n * 1000 : n;
      const label = Math.abs(digits) >= 10000 ? 'OL' : digits.toFixed(Math.abs(digits) >= 100 ? 1 : 2);
      s =
        box(2, 5, w - 4, h - 7, '#0d1b2b', 10) +
        box(2, 2, w - 4, h - 7, '@body', 10, '#15263d') +
        box(6, 6, w - 12, h - 15, 'none', 7, '#ffffff2c') +
        pair(13, 13, screw(0, 0)) +
        txt(w / 2, 16, amp ? 'DC CURRENT' : 'DC POWER', 9) +
        box(12, 22, w - 24, 41, '#132136', 5, '#7c8fa5') +
        box(16, 26, w - 32, 33, '#acd4ba', 3) +
        txt(w / 2 - 8, 50, state.value == null ? '— — —' : label, 20, '#152d30') +
        txt(w - 29, 49, unit, 10, '#152d30') +
        path('M18 27H78L47 58H18Z', '#ffffff1e') +
        jack(pins.pos[0], amp ? '+' : 'I+', true) +
        jack(pins.neg[0], amp ? '−' : 'I−', false) +
        (amp ? '' : jack(pins.vp[0], 'V+', true) + jack(pins.vn[0], 'V−', false));
    } else if (t === 'sevensegment') {
      const color =
        {
          red: '#ff3747',
          green: '#2df56d',
          blue: '#39b8ff',
          white: '#effaff',
          yellow: '#ffe245',
          orange: '#ff8a1a',
        }[o.color] || '#ff3747';
      const seg = (i, x, y, r = 0) => {
        const level = Math.min(1, Math.max(0, +state.segments?.[i] || 0));
        const pane = i === 7 ? dot(0, 0, 4, color) : path('M-18 0L-14 -4H14L18 0L14 4H-14Z', color);
        return at(x, y, '<g opacity="' + (0.085 + 0.915 * level) + '">' + pane + '</g>', r);
      };
      s =
        repeat(5, (i) => box(12 + i * 14, i === 2 ? 12 : 2, 4, i === 2 ? 112 : 122, '@metal', 1)) +
        box(2, 11, 80, 104, '@black', 6, '#13202b') +
        box(6, 15, 72, 96, '#16191e', 3) +
        seg(0, 38, 23) +
        seg(1, 58, 43, 90) +
        seg(2, 58, 83, 90) +
        seg(3, 38, 103) +
        seg(4, 18, 83, 90) +
        seg(5, 18, 43, 90) +
        seg(6, 38, 63) +
        seg(7, 70, 103) +
        repeat(
          5,
          (i) =>
            txt(14 + i * 14, 16, ['g', 'f', '', 'a', 'b'][i], 6, '#b7c7d2') +
            txt(14 + i * 14, 114, ['e', 'd', 'K', 'c', 'dp'][i], 6, '#b7c7d2'),
        );
    } else if (t === 'joystick') {
      const dx = +o.horizontal * 0.32 - 16,
        dy = 16 - o.vertical * 0.32;
      s =
        board('@pine') +
        pair(13, 13, hole(0, 0)) +
        pair(13, 121, hole(0, 0)) +
        box(19, 21, 84, 84, '@foil', 5, '#293847') +
        box(14, 32, 19, 58, '@teal', 6) +
        box(40, 14, 48, 16, '@teal', 5) +
        box(90, 38, 20, 46, '@black', 4) +
        box(99, 48, 13, 23, '@red', 2) +
        dot(61, 63, 44, '@rubber') +
        dot(61, 63, 40, '#141c23') +
        at(
          61 + dx,
          63 + dy,
          dot(1, 4, 37, '#02081060') +
            dot(0, 0, 36, '@rubber', '#1d2633') +
            dot(0, 0, o.pressed ? 29 : 31, '@cone', o.pressed ? '#67efc8' : '#596471') +
            repeat(16, (i) => at(0, 0, dot(0, -26, 1, '#17222a'), i * 22.5)) +
            dot(0, 0, 22, '@rubber') +
            line('M-7 0H7M0 -7V7', '#0a0e1338', 4),
        ) +
        posts(['+', '−', 'X', 'Y', 'SW']);
    } else if (['tmp36', 'lm35', 'hall'].includes(t)) {
      const name = { tmp36: 'TMP36', lm35: 'LM35', hall: 'HALL' }[t];
      s =
        repeat(3, (i) => box(7 + i * 14, 23, 4, 38, '@metal', 0.8)) +
        path('M3 29V10L11 2H35L43 10V29L38 35H8Z', '#151c22') +
        path('M3 28V10L11 2H35L43 10V28Z', '@black') +
        line('M4 10L11 3H35L42 10', '#778692', 1.4) +
        txt(23, 16, name, 8, '#e4eaee') +
        txt(23, 24, { tmp36: 'GZ', lm35: 'DZ', hall: 'B' }[t], 6, '#b9bfc5') +
        txt(9, 33, '+', 7) +
        txt(pins.gnd[0], 33, '−', 7) +
        txt(pins.out[0], 33, 'O', 6);
    } else {
      const analog = !['pir', 'touch', 'obstacle', 'flame', 'vibration', 'line'].includes(t);
      const headerRow = posts(['+', '−', analog ? 'AO' : 'DO']);
      if (t === 'humidity') {
        s =
          board('@navy') +
          box(9, 8, 54, 71, '#0a5686', 4) +
          box(9, 5, 54, 70, '@aqua', 4, '#06587e') +
          line('M13 7H59', '#a2faff', 2) +
          box(14, 15, 44, 44, 'none', 2, '#00a3c4') +
          repeat(6, (i) =>
            repeat(5, (j) =>
              at(19 + 8.4 * j, 20 + 7 * i, box(-3, -2, 6, 5, '#8ae2f8', 1) + box(-3, -3, 6, 5, '#064563', 1)),
            ),
          ) +
          txt(36, 69, 'RH %', 8, '#005e7c') +
          status(60, 85);
      } else if (t === 'water' || t === 'rain' || t === 'soil') {
        const fork = t === 'soil';
        const rain = t === 'rain';
        const top = rain ? 88 : fork ? 145 : 133;
        s =
          board(fork ? '@pine' : rain ? '@navy' : '@crimson', top) +
          pair(11, top + 10, hole(0, 0)) +
          status(w - 11, h - 30) +
          txt(w / 2, top + 13, fork ? 'SOIL' : rain ? 'RAIN' : 'WATER', 9);
        if (fork) {
          const edge = 'M10 149V20L16 3Q20 -1 24 3L30 20V149Z';
          const tine =
            path(edge, '@green', '#0e4e40') +
            line('M14 145V21L20 6L26 21V145', '#efd388', 3) +
            repeat(12, (i) => box(15, 25 + 10 * i, 10, 4, '@gold', 0.6));
          s += tine + at(40, 0, tine) + trim(21, 174) + soic(55, 174) + smd(10, 194);
        } else {
          const width = w - 12;
          const count = rain ? 12 : 10;
          s +=
            box(2, 2, w - 4, top + 2, rain ? '@black' : '@crimson', 4, '#6a2428') +
            box(7, 7, w - 14, top - 8, 'none', 2, '#fffffe7c') +
            at(
              6,
              11,
              box(5, 0, width - 10, 4, '@gold', 1) +
                box(5, top - 20, width - 10, 4, '@gold', 1) +
                repeat(count, (i) =>
                  box(5 + (i * (width - 14)) / (count - 1), i % 2 ? 8 : 0, 4, top - 24, '@gold', 1),
                ),
            ) +
            smd(15, h - 32) +
            smd(w - 25, h - 38, 0, '@gold');
          if (rain)
            s += repeat(Math.floor(o.wetness / 8), (i) =>
              at(
                21 + ((i * 37) % 108),
                15 + ((i * 31) % 58),
                dot(0, 0, 5, '#3299f69c', '#9de2ff') + dot(-1, -2, 1, '#fff'),
              ),
            );
          else {
            const level = (Math.min(100, Math.max(0, o.level)) * (top - 16)) / 100;
            s += box(7, top - 5 - level, w - 14, level, '#3a99ff70', 1);
          }
        }
      } else if (t === 'gas' || t === 'alcohol') {
        const amber = t === 'alcohol';
        s =
          board(amber ? '@teal' : '@navy') +
          pair(11, 11, hole(0, 0)) +
          dot(49, 52, 44, '#052843') +
          dot(49, 49, 43, amber ? '@gold' : '@metal') +
          dot(49, 49, 39, '#1e2731') +
          dot(49, 49, 36, '@foil') +
          dot(49, 49, 33, '#454d56') +
          repeat(17, (i) => {
            const x = (i - 8) * 3.7;
            const y = Math.sqrt(31 * 31 - x * x);
            return at(
              49,
              49,
              line('M' + x + ' ' + -y + 'v' + 2 * y + 'M' + -y + ' ' + x + 'h' + 2 * y, '#bec4cc', 1.3),
              25,
            );
          }) +
          dot(49, 49, 33, 'none', '#e3eaf0') +
          txt(49, 104, amber ? 'ALCOHOL' : 'GAS', 10) +
          smd(13, 103) +
          smd(85, 103) +
          status(13, 115);
      } else if (t === 'sound') {
        s =
          board('@navy', 20) +
          box(16, 20, 44, 30, '@metal', 3) +
          dot(38, 27, 25, '@metal', '#54697a') +
          dot(38, 26, 22, '@black') +
          dot(38, 26, 19, '#161b20') +
          repeat(3, (i) =>
            repeat(6 * (i + 1), (j) => at(38, 26, dot(0, i * 5 + 5, 1.25, '#010406'), (j * 60) / (i + 1))),
          ) +
          dot(38, 26, 1.25, '#010406') +
          soic(38, 71) +
          trim(20, 96) +
          smd(11, 66, 90) +
          smd(65, 66, 90, '@gold') +
          txt(54, 100, 'MIC', 9) +
          status(65, 111);
      } else if (t === 'ir_distance') {
        s =
          board('@black', 6) +
          pair(12, 34, hole(0, 0)) +
          box(22, 2, 128, 55, '#141c22', 5) +
          pair(
            48,
            28,
            box(-24, -25, 48, 49, '@black', 5) +
              dot(0, 0, 20, '#14191e') +
              dot(0, 0, 17, '@tint', '#526374') +
              line('M-11 0Q-10 -9 -2 -11', '#ccdffd84', 2.8) +
              dot(6, 5, 4, '#10172880'),
          ) +
          box(76, 12, 20, 33, '@black', 3) +
          repeat(4, (i) => box(78, 17 + i * 7, 16, 2, '#171f26')) +
          txt(35, 68, 'IR', 9) +
          txt(128, 68, 'DIST', 8) +
          status(152, 65);
      } else if (t === 'uv' || t === 'pressure') {
        const uv = t === 'uv',
          y = uv ? 30 : 34;
        s =
          board(uv ? '@purple' : '@teal') +
          pair(12, 12, hole(0, 0)) +
          pair(13, y + 18, smd(0, 0, 90, '@gold')) +
          at(
            w / 2,
            y,
            repeat(4, (i) => box(i * 10 - 17, -21, 4, 42, '@foil', 1)) +
              box(-21, -18, 42, 36, '@black', 3) +
              box(-18, -16, 36, 32, '@metal', 3, '#727983') +
              (uv
                ? box(-13, -12, 26, 24, '@tint', 2) +
                  box(-9, -9, 18, 18, '#483380', 2) +
                  line('M-8 4L1 -8M0 6L7 -4', '#886fdf', 1.6)
                : dot(7, -5, 4, '#647681') +
                  dot(7, -5, 2.6, '#0d1a25') +
                  dot(-11, -10, 1.4, '#263238') +
                  txt(0, 10, 'BARO', 7, '#28394c')),
          ) +
          txt(w / 2, h - 41, uv ? 'UV INDEX' : 'PRESSURE', 9) +
          status(w - 13, h - 31) +
          smd(13, h - 31);
      } else if (t === 'light') {
        s =
          board('@green') +
          dot(37, 33, 29, '#133827') +
          dot(37, 32, 27, '@gold') +
          dot(37, 32, 23, '#b85425') +
          line(
            'M22 18V40Q22 46 26 46T30 40V22Q30 16 34 16T38 22V40Q38 46 42 46T46 40V22Q46 16 50 16T54 22V43',
            '#ffdf9e',
            3.8,
          ) +
          soic(24, 79) +
          trim(55, 78) +
          smd(10, 95) +
          status(64, 95);
      } else if (t === 'rotary') {
        s =
          board('@navy') +
          pair(12, 12, hole(0, 0)) +
          repeat(21, (i) => at(48, 48, box(-0.85, -42, 1.7, i % 5 ? 4 : 7, '#f6faff', 0.5), i * 13.5 - 135)) +
          dot(48, 50, 34, '#0e182f') +
          dot(48, 48, 33, '@rubber') +
          repeat(38, (i) => at(48, 48, box(-1, -33, 2, 5, '#151b22', 0.7), (i * 360) / 38)) +
          dot(48, 48, 26, '@metal') +
          dot(48, 48, 23, '@black') +
          at(48, 48, box(-2, -29, 4, 17, '#fbebc4', 2), o.value * 2.7 - 135) +
          txt(19, 86, '0', 8) +
          txt(78, 86, '100', 8);
      } else if (t === 'pir') {
        s =
          board('@pine') +
          pair(13, 12, hole(0, 0)) +
          pair(13, 124, hole(0, 0)) +
          dot(66, 58, 54, '#144232') +
          dot(66, 56, 53, '@plastic', '#798996') +
          dot(66, 56, 49, '@lens') +
          dot(66, 56, 44, 'none', '#abb9c57a') +
          repeat(3, (i) =>
            repeat(6 * (i + 1), (j) =>
              at(
                66,
                56,
                at(0, -13 * (i + 1), path('M0 -7L6 -3.5V3.5L0 7L-6 3.5V-3.5Z', '#ffffff37', '#a3b1b948')),
                (j * 60) / (i + 1) + 12 * i,
              ),
            ),
          ) +
          dot(66, 56, 7, '#ffffff8d') +
          pair(25, 105, smd(0, 0, 90, '@gold')) +
          txt(66, 118, 'PIR', 9) +
          status(95, 124);
      } else if (t === 'touch') {
        s =
          board('@crimson') +
          dot(41, 39, 32, 'none', '#fff') +
          dot(41, 39, 27, o.pressed ? '#ff9461' : '#ffbd8b30', '#ffe3a8') +
          line(
            'M26 38Q28 21 42 22Q55 23 57 36M26 48Q27 45 27 42M31 52Q32 46 32 39C32 24 50 24 51 37Q52 46 57 49M36 55Q37 49 37 39C37 31 46 31 46 39Q46 48 52 53M41 39Q41 50 46 56',
            '#ffdb9c',
            2.1,
          ) +
          smd(12, 81) +
          smd(70, 81, 0, '@gold') +
          txt(41, 79, 'TOUCH', 8) +
          status(70, 92);
      } else if (t === 'vibration') {
        s =
          board('@navy') +
          box(8, 8, 62, 46, '#123556', 4) +
          box(12, 11, 54, 40, '@green', 6) +
          box(13, 15, 52, 32, '@metal', 5) +
          box(19, 15, 40, 32, '@teal', 1) +
          line('M20 19H58', '#ceffdf6c', 2) +
          txt(39, 35, 'VIB', 11) +
          soic(31, 72) +
          smd(61, 72, 90) +
          trim(55, 101) +
          smd(15, 98, 90, '@gold') +
          status(12, 116);
      } else if (t === 'line') {
        s =
          board('@pine') +
          box(8, 8, 60, 40, '#11171d', 3) +
          pair(24, 28, box(-13, -16, 26, 32, '@black', 3) + dot(0, 0, 11, '#081318')) +
          dot(24, 28, 9, '@lens') +
          dot(52, 28, 9, '@tint') +
          txt(38, 59, 'LINE', 8) +
          trim(21, 80) +
          soic(54, 80) +
          status(64, 102);
      } else if (t === 'flame' || t === 'obstacle') {
        const dual = t === 'obstacle',
          top = dual ? 39 : 28;
        const detector = (x, frost) =>
          at(
            x,
            0,
            box(-8, 24, 3, top - 13, '@metal', 1) +
              box(5, 24, 3, top - 13, '@metal', 1) +
              path('M-13 33V16A13 13 0 0 1 13 16V33Z', frost ? '@lens' : '@tint', '#334459') +
              box(-15, 29, 30, 6, frost ? '@plastic' : '@black', 2) +
              line('M-8 22V15Q-8 10 -4 8', '#ffffff8f', 2.8),
          );
        s =
          board(dual ? '@navy' : '@crimson', top) +
          (dual ? detector(24, true) + detector(62, false) : detector(37, false)) +
          txt(w / 2, top + 25, dual ? 'IR PROX' : 'FLAME', 8) +
          (dual ? trim(43, 85) + soic(43, 118) + pair(13, 84, smd(0, 0, 90)) : trim(21, 74) + soic(54, 74)) +
          status(w - 12, h - 31) +
          smd(12, h - 31, 0, '@gold');
      }
      s += headerRow;
    }
    return '<defs>' + Array.from(used, gradient).join('') + '</defs>' + s;
  }
  window.CFModules = { models, art };
})();

// Through-hole packages, bench sources and mechanical controls. One pin pitch is 14 units.
(() => {
  'use strict';
  const axial = { a: [3, 11], k: [73, 11] };
  const radial = { a: [15, 55], b: [29, 55] };
  const smallSignal = { e: [9, 57], b: [23, 57], c: [37, 57] };
  const power = { g: [14, 82], d: [28, 82], s: [42, 82] };
  const models = {
    capacitor: [58, 58, { a: [15, 55], b: [43, 55] }, { uf: 100 }],
    electrolytic: [46, 76, { pos: [16, 73], neg: [30, 73] }, { uf: 470 }],
    inductor: [60, 70, { a: [16, 67], b: [44, 67] }, { mh: 10, ohms: 1 }],
    ntc: [44, 58, radial, { celsius: 25, ohms: 10000 }],
    ptc: [44, 58, radial, { celsius: 25, ohms: 1000 }],
    fsr: [64, 113, { a: [25, 110], b: [39, 110] }, { force: 2 }],
    flex: [60, 140, { a: [23, 137], b: [37, 137] }, { angle: 0 }],
    schottky: [76, 22, axial, {}],
    zener: [76, 22, axial, { volts: 5.1 }],
    photodiode: [44, 58, { a: [15, 55], k: [29, 55] }, { lux: 200 }],
    npn: [46, 60, smallSignal, { gain: 100 }],
    pnp: [46, 60, smallSignal, { gain: 100 }],
    nmos: [56, 85, power, { threshold: 2 }],
    pmos: [56, 85, power, { threshold: 2 }],
    regulator: [56, 85, { in: [14, 82], gnd: [28, 82], out: [42, 82] }, { volts: 5 }],
    bridge: [86, 64, { pos: [8, 61], ac1: [36, 61], ac2: [50, 61], neg: [78, 61] }, {}],
    solar: [132, 113, { pos: [38, 110], neg: [94, 110] }, { lux: 50000 }],
    lipo: [89, 122, { pos: [30, 5], neg: [58, 5] }, { volts: 3.7 }],
    cell: [44, 120, { pos: [22, 4], neg: [22, 116] }, { volts: 1.5 }],
    generator: [168, 106, { pos: [145, 84], neg: [117, 84] }, { volts: 5, hz: 1, duty: 50 }],
    reed: [90, 22, { a: [3, 11], b: [87, 11] }, { closed: false }],
    tilt: [40, 66, { a: [13, 63], b: [27, 63] }, { closed: false }],
    limit: [92, 68, { a: [17, 65], b: [73, 65] }, { closed: false }],
    ncbutton: [54, 54, { a: [6, 27], b: [48, 27] }, { closed: false }],
    dpdt: [
      62,
      64,
      { com1: [31, 4], a1: [17, 4], b1: [45, 4], com2: [31, 60], a2: [17, 60], b2: [45, 60] },
      { closed: false },
    ],
    dip4: [
      66,
      64,
      {
        a1: [12, 4],
        b1: [12, 60],
        a2: [26, 4],
        b2: [26, 60],
        a3: [40, 4],
        b3: [40, 60],
        a4: [54, 4],
        b4: [54, 60],
      },
      { s1: false, s2: false, s3: false, s4: false },
    ],
    rheostat: [120, 64, { a: [4, 49], b: [116, 49] }, { ohms: 1000, value: 50 }],
    thermocouple: [72, 124, { pos: [22, 121], neg: [50, 121] }, { celsius: 100 }],
    ground: [42, 36, { gnd: [21, 4] }, {}],
  };
  // Shape helpers keep coordinates local and render only gradients used by this part.
  const repeat = (n, draw) => Array.from({ length: n }, (_, i) => draw(i)).join('');
  const clamp = (n, max = 1) => Math.max(0, Math.min(max, n));
  const compact = (n) => (Math.abs(n) >= 1000 ? +(n / 1000).toPrecision(3) + 'k' : +n.toPrecision(3));
  const capacitance = (uf) =>
    uf >= 1000 ? [compact(uf / 1000), 'mF'] : uf < 0.1 ? [compact(uf * 1000), 'nF'] : [compact(uf), 'µF'];
  const box = (x, y, w, h, r, fill, stroke = 'none') =>
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${stroke}"/>`;
  const dot = (x, y, r, fill, stroke = 'none') =>
    `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${stroke}"/>`;
  const path = (d, fill, stroke = 'none', width = 1) =>
    `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const line = (d, c, w = 1) => path(d, 'none', c, w);
  const label = (x, y, t, size = 8, c = '#fff', width = Infinity) => {
    size = Math.min(size, width / (String(t).length * 0.59));
    return `<text x="${x}" y="${y}" text-anchor="middle" font-family="Arial,sans-serif" font-weight="700" font-size="${size}" direction="ltr" fill="${c}">${t}</text>`;
  };
  const at = (x, y, r, s) => `<g transform="translate(${x} ${y}) rotate(${r})">${s}</g>`;
  function art(q, id) {
    const t = q.type;
    if (!Object.hasOwn(models, t)) return '';
    const [w, h, pins, defaults] = models[t],
      o = { ...defaults, ...q.props };
    let defs = '',
      s = '';
    const palette = new Map();
    function grad(colors, axis = 'x') {
      const key = axis + colors;
      if (palette.has(key)) return palette.get(key);
      const name = id + '_dc' + palette.size,
        ref = 'url(#' + name + ')';
      palette.set(key, ref);
      const list = colors.split(' ');
      const stops = repeat(
        list.length,
        (i) => `<stop offset="${i / (list.length - 1)}" stop-color="#${list[i]}"/>`,
      );
      defs +=
        axis === 'r'
          ? `<radialGradient id="${name}" cx=".36" cy=".22" r=".83">${stops}</radialGradient>`
          : `<linearGradient id="${name}" x2="${axis === 'x' ? 1 : 0}" y2="${axis === 'y' ? 1 : 0}">${stops}</linearGradient>`;
      return ref;
    }
    const silver = () => grad('66717c c2cbd1 f7fafc aab7c1 687786');
    const rail = () => grad('687681 dce3e8 fffefe c4d0da 6d7984', 'y');
    const body = () => grad('505960 363e46 252c34 171c24', 'y');
    const brass = () => grad('885123 d4a143 ffe5a7 deae62 a87429');
    const black = '#171e26',
      grey = '#c9d1d5',
      ink = '#323e4a';
    const legs = (top, thick = 4) =>
      Object.values(pins)
        .map(([x, y]) => box(x - thick / 2, top, thick, y - top + 1, 1, silver()))
        .join('');
    const screw = (x, y) =>
      at(
        x,
        y,
        30,
        dot(0, 0, 4.3, black) + dot(0, -0.5, 3.6, silver()) + line('M-2.5 0H2.5M0 -2.5V2.5', ink, 1.25),
      );
    const axialWire = () => box(2, h / 2 - 2, w - 4, 4, 1, rail());
    const polar = (x1, x2, y, size = 11, c = '#fff') =>
      label(x1, y, '+', size, c) + label(x2, y, '−', size, c);

    if (t === 'capacitor') {
      const epoxy = grad('fadb71 fbc347 f0a321 df8422 c66712', 'y');
      s =
        legs(30) +
        box(3, 8, 52, 33, 5, '#9c501b') +
        box(3, 5, 52, 33, 5, epoxy, '#c17727') +
        line('M7 31V11Q7 8 11 8H49', '#ffefb6', 2) +
        label(29, 22, capacitance(o.uf).join(' '), 10, '#653912', 42) +
        label(29, 32, 'MKT', 6, '#844315');
    } else if (t === 'electrolytic') {
      const wrap = grad('0c2141 244577 2b5799 203e68 0e203e');
      s =
        legs(44) +
        box(5, 7, 36, 47, 5, black) +
        box(4, 4, 38, 47, 5, wrap) +
        box(32, 7, 7, 42, 2, grad('ebf4ff a8bece')) +
        repeat(3, (i) => label(35.5, 19 + i * 12, '−', 10, '#1e3452')) +
        box(4, 9, 38, 4, 1, '#09152766') +
        box(4, 46, 38, 2, 1, '#0004') +
        box(5, 2, 36, 9, 4, silver(), '#50647b') +
        line('M13 4L31 8M16 9L29 3', '#6e7e87', 1.15) +
        line('M9 14V43', '#b5d6ff38', 1.5) +
        label(19, 26, capacitance(o.uf)[0], 9, '#fff', 21) +
        label(19, 35, capacitance(o.uf)[1], 8) +
        label(19, 43, '16 V', 6, grey);
    } else if (t === 'inductor') {
      const copper = grad('893718 dc7230 ffc789 e67835 a64014');
      s = legs(40);
      s +=
        '<circle cx="30" cy="30" r="18" stroke="#264e44" stroke-width="15" fill="none"/>' +
        repeat(21, (i) =>
          at(
            30,
            30,
            (i * 360) / 21,
            box(-2.9, -27, 5.8, 18, 2.8, copper, '#8d421e') + line('M-1.3 -24V-15', '#ffe5a45c', 1.45),
          ),
        ) +
        box(17, 22, 26, 15, 2, '#e9e5d9', '#b0a896') +
        label(30, 32, o.mh >= 1000 ? compact(o.mh / 1000) + ' H' : compact(o.mh) + ' mH', 7, ink, 23);
    } else if (t === 'ntc' || t === 'ptc') {
      const ntc = t === 'ntc',
        glaze = grad(ntc ? '83cdfc 3588c8 1b5ca1 103873' : 'b6e58a 6ca83f 47822e 28682b', 'r');
      s =
        legs(25) +
        dot(22, 23, 19, ntc ? '#0e3162' : '#2b541e') +
        dot(22, 21, 18.5, glaze) +
        line('M8 15Q11 7 20 6', '#fff7', 2.5) +
        label(22, 21, ntc ? 'NTC' : 'PTC', 9) +
        label(22, 31, compact(o.ohms) + ' Ω', 7, '#fff', 27);
    } else if (t === 'fsr') {
      const load = clamp(Math.log10(1 + o.force) / 2);
      s =
        legs(83) +
        box(21, 45, 22, 53, 2, '#984e13') +
        box(22, 45, 20, 51, 2, '#d79032') +
        [25, 39].map((x) => box(x - 2, 57, 4, 38, 1, brass())).join('') +
        box(20, 90, 24, 12, 2, body()) +
        dot(32, 33, 30, '#171c22') +
        dot(32, 32, 29, '#988475') +
        dot(32, 32, 27, body()) +
        dot(32, 32, 24, 'none', '#8a9299') +
        repeat(4, (i) => dot(32, 32, 5 + 5 * i, 'none', i / 4 < load ? '#f4bb57' : '#4b575f')) +
        dot(32, 32, 2.3, '#87929a');
    } else if (t === 'flex') {
      const bend = clamp(Math.abs(o.angle) / 180) * 20 * Math.sign(o.angle);
      const strip = (i) => {
        const ratio = 1 - i / 12;
        return at(
          30 + bend * ratio * ratio,
          8 + 9 * i,
          (Math.atan((bend * ratio) / 54) * 180) / Math.PI,
          box(-8, -5, 16, 11, 1, '#d29136') +
            box(-6.5, -5, 13, 11, 1, '#f1b75c') +
            box(-4.5, -4, 9, 7, 1, body()) +
            line('M-2.5 -2H2.5', '#666c6e', 1),
        );
      };
      s =
        legs(120) +
        repeat(13, strip) +
        box(19, 115, 22, 12, 2, '#c88829') +
        [23, 37].map((x) => box(x - 2.5, 117, 5, 10, 1, brass())).join('') +
        box(20, 124, 20, 6, 1, body());
    } else if (t === 'schottky') {
      s =
        axialWire() +
        box(16, 3, 44, 16, 3, grad('474a4c 26292d 181a1e 0d1012', 'y'), '#151b24') +
        box(50, 3, 6, 16, 0.6, rail()) +
        label(33, 14, '5819', 8, '#f4f4ef') +
        line('M20 6H47', '#fff3', 1.5);
    } else if (t === 'zener') {
      s =
        axialWire() +
        box(21, 4, 34, 14, 3, grad('a7451b f48839 df5d1a 8b2d10', 'y'), '#963d1c') +
        [21, 51].map((x) => box(x, 5, 4, 12, 1, rail())).join('') +
        box(44, 4, 5, 14, 0.5, body()) +
        label(34.5, 13.5, compact(o.volts) + 'V', 7, '#fff', 17) +
        line('M25 7H50', '#ffefd466', 2);
    } else if (t === 'photodiode') {
      const epoxy = grad('738499 3c384e 2c263f 191528 110d1a');
      s =
        legs(27) +
        box(7, 29, 30, 9, 3, '#171522') +
        box(9, 3, 26, 33, 12, epoxy) +
        box(9, 20, 26, 13, 1, epoxy) +
        box(7, 30, 30, 6, 2, epoxy) +
        line('M12 21V15Q12 8 20 6', '#c8d9fb95', 2.4) +
        line('M10 32H34', '#9788ac', 1.5) +
        path('M17 24L21 18L26 24Z', '#ffffff7c') +
        line('M17 17H26', '#efeffa95', 1.5);
    } else if (t === 'npn' || t === 'pnp') {
      s =
        legs(26) +
        [9, 23, 37].map((x) => box(x - 3.5, 28, 7, 13, 1, silver())).join('') +
        path('M3 35V11L10 3H36L43 11V35Z', '#181f26') +
        box(3, 31, 40, 5, 1, '#10151b') +
        path('M4 10L10 3H35L42 10Z', grad('343d46 515961 25292c')) +
        box(4, 10, 38, 23, 0.6, body()) +
        line('M6 11H40', '#ffffff40') +
        dot(8, 15, 1.3, '#a1a9ad') +
        label(23, 21, t.toUpperCase(), 10) +
        label(23, 30, 'β ' + compact(o.gain), 7, grey);
    } else if (t === 'nmos' || t === 'pmos' || t === 'regulator') {
      const reg = t === 'regulator';
      s =
        legs(47, 5) +
        Object.values(pins)
          .map(([x]) => box(x - 4, 48, 8, 15, 1, silver()))
          .join('') +
        box(5, 3, 46, 39, 3, grad('7d8b91 c4cdd2 e9edef a2aeb7'), '#566471') +
        line('M8 5H48', '#fff9', 1.6) +
        dot(28, 12, 6, '#53606e') +
        dot(28, 13, 4.7, '#d6dde1') +
        dot(28, 13, 3.6, '#303940') +
        box(4, 22, 48, 34, 2, black) +
        box(4, 20, 48, 33, 2, body()) +
        line('M6 22H50', '#ffffff4f') +
        dot(9, 26, 2, '#1c2126') +
        dot(47, 26, 2, '#1c2126') +
        label(28, 34, reg ? 'V REG' : t.toUpperCase(), 10) +
        label(28, 43, reg ? compact(o.volts) + ' V' : 'VTH ' + compact(o.threshold) + ' V', 7, grey, 43) +
        (reg ? ['IN', 'GND', 'OUT'] : ['G', 'D', 'S'])
          .map((name, i) => label(14 + 14 * i, 51, name, 5.5))
          .join('');
    } else if (t === 'bridge') {
      s =
        legs(26, 5) +
        box(2, 6, 82, 42, 4, '#11171e') +
        box(2, 3, 82, 42, 4, body(), '#22282e') +
        line('M6 5H80', '#ffffff44') +
        label(43, 13, 'BRIDGE', 9) +
        line('M24 24H31L43 17L55 24H62M55 24L43 31L31 24M43 31V34', grey, 1) +
        [31, 43, 55].map((x, i) => dot(x, i === 1 ? 17 : 24, 1.4, grey)).join('') +
        polar(10, 76, 41, 12) +
        label(36, 42, '~', 12) +
        label(50, 42, '~', 12);
    } else if (t === 'solar') {
      const shade = clamp(o.lux / 100000),
        tiles = grad('2752a1 254993 17326e 102656', 'y');
      s =
        legs(82) +
        box(2, 6, 128, 92, 4, '#43505e') +
        box(2, 3, 128, 92, 4, silver(), '#667783') +
        box(6, 7, 120, 84, 1, '#162034') +
        repeat(4, (r) =>
          repeat(5, (c) =>
            at(
              8 + c * 23.5,
              9 + 20.5 * r,
              0,
              path('M0 3L3 0H19L22 3V16L19 19H3L0 16Z', tiles, '#526bad', 0.7) +
                repeat(5, (i) => line('M1 ' + (3.5 + i * 3) + 'h20', '#93b5ff70', 0.58)) +
                line('M6 0V19M16 0V19', '#acc8ee', 0.85),
            ),
          ),
        ) +
        path('M7 8H89L43 90H7Z', '#a8dfff24') +
        path('M95 8H105L59 90H49Z', '#c9f2ff19') +
        `<rect x="6" y="7" width="120" height="84" fill="#00031d" opacity="${0.35 * (1 - shade)}"/>` +
        [38, 94]
          .map((x, i) => box(x - 8, 90, 16, 12, 2, i ? body() : '#b63426') + label(x, 100, i ? '−' : '+', 11))
          .join('');
    } else if (t === 'lipo') {
      const pouch = grad('83919e d7dce0 bfc8ce eff6fc c4cbd4 cfd6dd 86939a');
      s =
        box(27, 4, 6, 22, 2, '#e53e38') +
        box(55, 4, 6, 22, 2, body()) +
        box(6, 24, 77, 95, 3, '#57646d') +
        box(5, 19, 79, 97, 4, pouch, '#818995') +
        box(10, 25, 69, 86, 5, pouch, '#a5afba') +
        box(6, 19, 77, 18, 2, grad('b15b0d e89e1e fbc143 df9116 b95d0d')) +
        line('M8 21H80', '#fff49177', 1.5) +
        polar(30, 58, 33, 13, '#763e0d') +
        box(14, 45, 61, 54, 3, '#f4f7fa', '#9fa8af') +
        box(14, 45, 61, 16, 2, '#0e797b') +
        label(44, 57, 'Li-Po', 12) +
        label(44, 80, compact(o.volts) + ' V', 14, ink, 52) +
        label(44, 92, 'RECHARGEABLE', 6, '#536574') +
        repeat(16, (i) => line('M' + (8 + i * 4.8) + ' 112v3', '#777d864d', 1.4));
    } else if (t === 'cell') {
      const foil = grad('832022 d1363b fc5540 e34235 a51c24');
      s =
        box(15, 3, 14, 15, 2, silver()) +
        box(9, 108, 26, 9, 3, silver()) +
        box(4, 11, 36, 101, 4, silver()) +
        box(4, 14, 36, 95, 2, grad('132332 3b5067 637589 38475b 131e30')) +
        box(4, 14, 36, 26, 2, foil) +
        path('M4 35H40V40L4 53Z', foil) +
        line('M5 53L39 41', '#e0e3d9', 2) +
        label(22, 34, '+', 19) +
        label(22, 67, 'AA', 15) +
        label(22, 78, compact(o.volts) + ' V', 8, '#fff', 30) +
        label(22, 104, '−', 17) +
        line('M10 17V106', '#ffffff21', 2.3);
    } else if (t === 'generator') {
      const duty = clamp(o.duty / 100);
      const signal =
        duty === 1
          ? 'M0 0H72'
          : duty === 0
            ? 'M0 12H72'
            : 'M0 12' + repeat(3, () => `v-12h${24 * duty}v12h${24 * (1 - duty)}`);
      const jack = (x, c) =>
        dot(x, 84, 11, ink) + dot(x, 83, 10, c) + dot(x, 83, 6, brass()) + dot(x, 83, 4, black);
      s =
        box(2, 6, 164, 98, 9, '#364454') +
        box(2, 2, 164, 98, 9, grad('edf1f7 c6d0da a2b0bf', 'y'), '#83909e') +
        box(6, 6, 156, 89, 6, 'none', '#ffffff7a') +
        label(55, 15, 'PULSE GENERATOR', 8, ink) +
        box(11, 20, 89, 53, 4, '#74818d') +
        box(12, 21, 87, 51, 4, body()) +
        box(16, 25, 79, 43, 2, '#0b232d') +
        label(55, 38, compact(o.hz) + ' Hz', 12, '#7bfde1') +
        repeat(7, (i) => line('M' + (20 + 12 * i) + ' 42v22', '#243b41')) +
        repeat(3, (i) => line('M20 ' + (46 + i * 6) + 'H92', '#243b41')) +
        at(20, 46, 0, line(signal, '#68edd7', 1.6)) +
        path('M16 25H77L43 67H16Z', '#ffffff08') +
        repeat(15, (i) => at(131, 38, i * 18 - 126, box(-0.8, -26, 1.6, i % 2 ? 3 : 5, 0.5, ink))) +
        dot(131, 40, 20, '#6f7882') +
        dot(131, 38, 19, black) +
        dot(131, 37, 18, body()) +
        at(131, 37, duty * 252 - 126, box(-1.5, -16, 3, 9, 1, '#ffd03e')) +
        label(131, 69, compact(o.duty) + '%', 8, ink) +
        box(16, 78, 78, 12, 3, body()) +
        label(55, 87, compact(o.volts) + ' V   •   PWM', 8, '#d1dfea') +
        jack(117, body()) +
        jack(145, '#e34338') +
        polar(158.5, 102, 86, 8, ink);
    } else if (t === 'reed') {
      const glass = grad('6595a7ac e2fdff8c bde8f316 a4d4dc61 598394a6', 'y');
      s =
        box(2, 9, 23, 4, 1, rail()) +
        box(65, 9, 23, 4, 1, rail()) +
        box(16, 4, 58, 14, 7, '#def5f6') +
        line('M18 11L29 8L49 ' + (o.closed ? 11 : 8), '#58616a', 2.4) +
        line('M72 11L61 14L41 ' + (o.closed ? 11 : 14), '#576a74', 2.4) +
        box(15, 4, 60, 14, 7, glass, '#7795a2') +
        line('M25 6H65', '#fff', 1.3) +
        [16, 67].map((x) => box(x, 6, 7, 10, 3, '#418c815c')).join('');
    } else if (t === 'tilt') {
      const y = o.closed ? 31 : 13;
      s =
        legs(35) +
        box(7, 3, 26, 45, 10, silver(), '#677887') +
        box(10, 6, 20, 36, 9, '#142633') +
        line('M14 38V42M26 38V42', '#e4b35c', 4) +
        dot(20, y, 8.4, grad('fffefd dce3ea a8b5c3 3c4856', 'r')) +
        box(10, 6, 20, 36, 9, '#a8cdee33') +
        line('M13 14V31', '#fff5', 1.2) +
        box(6, 41, 28, 9, 2, body()) +
        box(7, 44, 26, 2, 0.5, '#9ca9b8');
    } else if (t === 'limit') {
      s =
        legs(44, 6) +
        box(5, 26, 82, 29, 4, '#141d23') +
        box(5, 24, 82, 28, 4, body(), '#23262e') +
        box(9, 26, 74, 22, 3, 'none', '#63717a') +
        screw(17, 37) +
        screw(74, 37) +
        label(45, 37, 'LIMIT', 8) +
        label(45, 45, 'NO', 6, grey) +
        box(58, o.closed ? 22 : 15, 10, 11, 2, '#d62e18') +
        at(
          11,
          23,
          o.closed ? -1 : -8,
          box(-3, -4, 74, 5, 1, rail()) +
            dot(66, -5, 7.5, body(), '#1b2129') +
            dot(66, -5, 6, 'none', '#525c66') +
            dot(66, -5, 3, silver()),
        );
    } else if (t === 'ncbutton') {
      const y = o.closed ? 28 : 24;
      s =
        axialWire() +
        box(8, 7, 38, 41, 6, '#111820') +
        box(8, 6, 38, 39, 6, rail(), '#777f8b') +
        [12, 42].map((x) => dot(x, 10, 2, black) + dot(x, 41, 2, black)).join('') +
        dot(27, 26, 16, '#282324') +
        dot(27, 28, 14, '#770e19') +
        dot(27, y, 14, grad('ff8679 ec3938 cf1d32 a31019', 'r'), '#840b13') +
        line(`M17 ${y - 5}q3 -7 12 -6`, '#fff6', 2) +
        label(27, y + 4, 'NC', 10);
    } else if (t === 'dpdt' || t === 'dip4') {
      const dip = t === 'dip4';
      s = Object.values(pins)
        .map(([x, y]) => box(x - 2.5, y < 32 ? 3 : 47, 5, 14, 1, silver()))
        .join('');
      if (dip) {
        s +=
          box(2, 12, 62, 42, 3, '#751c22') +
          box(2, 10, 62, 42, 3, grad('f65947 d22c27 b72322', 'y'), '#982421') +
          line('M5 12H61', '#ff927e') +
          label(12, 19, 'ON', 7) +
          line('M23 16H58', '#ff8c82') +
          repeat(4, (i) =>
            at(
              12 + i * 14,
              20,
              0,
              box(-5, 0, 10, 22, 1, '#6a131a', '#ff8e84') +
                box(-4, o['s' + (i + 1)] ? 1 : 11, 8, 10, 1, rail()) +
                label(0, 30, i + 1, 8),
            ),
          );
      } else {
        const x = o.closed ? 31 : 10;
        s +=
          box(2, 14, 58, 39, 4, black) +
          box(2, 12, 58, 39, 4, rail(), '#757d87') +
          box(7, 19, 48, 25, 3, '#14191e') +
          box(x, 18, 21, 25, 2, body(), '#101417') +
          repeat(4, (i) => box(x + 2 + i * 5, 19, 2, 22, 0.7, '#717982')) +
          [7, 55].map((x) => dot(x, 16, 2, ink) + dot(x, 47, 2, ink)).join('');
      }
    } else if (t === 'rheostat') {
      s =
        box(3, 45, 114, 8, 2, rail()) +
        box(7, 45, 106, 16, 3, '#4f2d24') +
        box(7, 43, 106, 15, 3, grad('b5673b 935137', 'y')) +
        [12, 97].map((x) => box(x, 12, 11, 41, 2, brass()) + screw(x + 5.5, 48)).join('') +
        box(21, 21, 78, 19, 6, rail()) +
        repeat(30, (i) => box(23 + i * 2.45, 21, 2, 19, 0.6, grad('744833 fbc582 e18a47 673319', 'y'))) +
        box(14, 11, 92, 6, 2, rail()) +
        at(
          23 + 0.74 * clamp(o.value, 100),
          14,
          0,
          box(-4, -1, 8, 14, 2, brass()) + box(-8, -9, 16, 13, 3, body()) + box(-7, -7, 14, 2, 1, '#757b82'),
        ) +
        label(60, 55, compact(o.ohms) + ' Ω', 9);
    } else if (t === 'thermocouple') {
      s =
        legs(89) +
        box(31, 3, 10, 67, 4, silver(), '#626d7a') +
        box(29, 53, 14, 17, 2, brass()) +
        repeat(3, (i) => line('M31 ' + (57 + i * 4) + 'h10', '#90652a', 1.3)) +
        box(13, 69, 46, 40, 3, '#ae701b') +
        box(13, 66, 46, 40, 3, grad('ffeb8a f7bf3d f2a312', 'y'), '#c68415') +
        label(36, 81, 'K', 14, '#79521d') +
        label(36, 92, compact(o.celsius) + ' °C', 8, '#694b27', 33) +
        polar(21, 51, 78, 11, ink) +
        screw(21, 98) +
        screw(51, 98);
    } else if (t === 'ground') {
      s =
        box(18, 3, 6, 19, 1, silver()) +
        repeat(3, (i) => box(3 + i * 6, 15 + i * 7, 36 - i * 12, 5, 1.5, body()));
    }
    return '<defs>' + defs + '</defs>' + s;
  }
  window.CFDiscretes = { models, art };
})();

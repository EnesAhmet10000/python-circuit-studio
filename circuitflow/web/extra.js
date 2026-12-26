// CircuitFlow | Additional physical packages. One breadboard pitch is 14 units.
(() => {
  'use strict';
  const models = {
    rgb: [60, 76, { r: [9, 73], k: [23, 73], g: [37, 73], b: [51, 73] }, {}],
    spdt: [66, 50, { a: [19, 47], com: [33, 47], b: [47, 47] }, { closed: false }],
    coin: [86, 99, { pos: [22, 96], neg: [64, 96] }, { volts: 3 }],
    aa: [100, 150, { pos: [22, 5], neg: [78, 5] }, { volts: 3 }],
    supply: [176, 120, { pos: [138, 101], neg: [96, 101] }, { volts: 5 }],
    toggle: [92, 64, { a: [4, 48], b: [88, 48] }, { closed: false }],
    trim: [54, 59, { a: [13, 56], w: [27, 56], b: [41, 56] }, { ohms: 10000, value: 50 }],
    fuse: [90, 22, { a: [3, 11], b: [87, 11] }, { ohms: 0.05, rating: 1 }],
    bar: [42, 61, { a: [14, 58], k: [28, 58] }, { color: 'green' }],
  };
  const base = {
    coin: 'battery',
    aa: 'battery',
    supply: 'battery',
    toggle: 'switch',
    trim: 'pot',
    bar: 'led',
  };
  function expand(p) {
    const { type, id, props = {} } = p;
    const parts = [],
      wires = [];
    const wire = (pin, to) => wires.push({ from: id + '.' + pin, to });
    if (type === 'rgb') {
      for (const color of ['red', 'green', 'blue']) {
        const ch = color[0],
          sub = id + '_' + ch;
        parts.push({ type: 'led', id: sub, props: { color } });
        wire(ch, sub + '.a');
        wire('k', sub + '.k');
      }
    } else if (type === 'spdt') {
      for (const ch of ['a', 'b']) {
        const sub = id + '_' + ch;
        parts.push({ type: 'switch', id: sub, props: { closed: !!props.closed === (ch === 'b') } });
        wire('com', sub + '.a');
        wire(ch, sub + '.b');
      }
    } else if (Object.hasOwn(base, type)) {
      parts.push({ ...p, type: base[type], props: { ...models[type][3], ...props } });
    } else parts.push(p);
    return { parts, wires };
  }

  function art(p, id, on = 0) {
    const t = p.type;
    if (!Object.hasOwn(models, t)) return '';
    const o = { ...models[t][3], ...p.props };
    const pct = (f) => Math.min(1, Math.max(0, +f || 0));
    const amount = +o.volts || 0;
    let defs = '',
      s = '';
    const ink = (c) => (c[0] === '@' ? 'url(#' + id + '_' + c.slice(1) + ')' : c);
    function grad(n, colors, vertical = false) {
      const list = colors.split(' ');
      defs +=
        `<linearGradient id="${id}_${n}" x1="0" y1="0" x2="${+!vertical}" y2="${+vertical}">` +
        list.map((c, i) => `<stop offset="${i / (list.length - 1)}" stop-color="#${c}"/>`).join('') +
        '</linearGradient>';
    }
    function glow(x, y, r, c, v) {
      defs += `<radialGradient id="${id}_glow"><stop stop-color="${c}"/><stop offset=".4" stop-color="${c}" stop-opacity=".64"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`;
      return `<g class="light" opacity="${pct(v)}">${dot(x, y, r, '@glow')}</g>`;
    }
    const dot = (x, y, r, c, stroke = 'none') =>
      `<circle cx="${x}" cy="${y}" r="${r}" fill="${ink(c)}" stroke="${ink(stroke)}"/>`;
    const box = (x, y, w, h, r, c, stroke = 'none') =>
      `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${ink(c)}" stroke="${ink(stroke)}"/>`;
    const txt = (x, y, str, size = 8, c = '#fff', weight = 700, font = 'Arial,sans-serif') =>
      `<text x="${x}" y="${y}" direction="ltr" font-family="${font}" fill="${c}" text-anchor="middle" font-size="${size}" font-weight="${weight}">${str}</text>`;
    const path = (d, c, stroke = 'none', w = 1) =>
      `<path d="${d}" fill="${ink(c)}" stroke="${ink(stroke)}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
    const line = (d, c, w = 1) => path(d, 'none', c, w);
    const at = (x, y, r, a) => `<g transform="translate(${x} ${y}) rotate(${r})">${a}</g>`;
    const leads = (xs, y, h) => xs.map((x) => box(x - 2, y, 4, h, 1, '@metal')).join('');
    const screw = (x, y, ang = 0) =>
      at(
        x,
        y,
        ang,
        dot(0, 0, 4.2, '#111921') +
          dot(0, -0.3, 3.7, '@metal') +
          line('M-2.4 0H2.4M0 -2.4V2.4', '#414958', 1.1),
      );
    grad('metal', '677481 b4c1ce f9fcff aab7be 757e88');
    grad('foil', '6e7a82 e0e3e6 ffffff cdd3d7 7d8e9d', true);
    grad('black', '515863 333941 212731 171c24', true);
    grad('brass', '80522b d7a558 ffe297 f7bd62 9a5829', true);

    if (t === 'rgb') {
      const [r, g, b] = Array.isArray(on) ? on.map(pct) : [0, 0, 0];
      const power = Math.max(r, g, b);
      const c = 'rgb(' + [r, g, b].map((v) => Math.round((255 * v) / (power || 1))).join(',') + ')';
      grad('shell', '8c9dac d6ecf7 e4f4fe cbdae7 8192a2');
      const cap = 'M5 43V27A25 25 0 0 1 55 27V43Q30 52 5 43Z';
      s =
        leads([9, 23, 37, 51], 39, 34) +
        box(2, 41, 56, 10, 4, '@shell', '#8b9aa6') +
        path(cap, '@shell', '#81939e') +
        line('M10 43V31L16 26M23 46V33H37V46M50 43V31L44 26', '#788c9c', 4) +
        line('M17 25Q26 22 27 33M30 32V23M33 33Q35 24 44 25', '#8596a2', 1) +
        ['#ff525b', '#26ae77', '#4d8afa'].map((color, i) => box(14 + i * 12, 23, 8, 5, 1, color)).join('') +
        path(cap, '#eef8ff66') +
        glow(30, 25, 62, c, power) +
        `<g opacity="${power}">${path(cap, c)}${dot(30, 27, 16, '#ffffff76')}${dot(30, 27, 10, '#ffffff99')}</g>` +
        line('M12 26Q12 14 23 10', '#ffffffdf', 5) +
        line('M11 32V36M50 30V36M6 45L18 47', '#ffffffcf', 2.5);
    } else if (t === 'spdt') {
      const x = o.closed ? 35 : 11;
      s =
        leads([19, 33, 47], 27, 20) +
        box(2, 6, 62, 30, 4, '#2c333e') +
        box(2, 4, 62, 30, 4, '@foil', '#5b6675') +
        box(5, 6, 6, 26, 1, '@metal') +
        box(55, 6, 6, 26, 1, '@metal') +
        box(10, 9, 46, 20, 3, '#0e131a', '#c4cfd6') +
        box(x, 8, 20, 22, 2, '#0d1118') +
        box(x, 6, 20, 20, 2, '@black') +
        [4, 8, 12, 16]
          .map(
            (dx) =>
              box(x + dx - 1.5, 8, 3, 16, 0.8, '#68717a') + box(x + dx - 1.5, 9, 3, 15, 0.8, '@black'),
          )
          .join('');
    } else if (t === 'coin') {
      grad('coin', '828a98 d7dae5 f2f7f9 bfc7ce b4bcc4 f2f7f8 afb4bc');
      s =
        leads([22, 64], 70, 26) +
        dot(43, 45, 40, '#303842') +
        dot(43, 42, 40, '@black', '#242b35') +
        dot(43, 42, 36, '#171e26') +
        dot(43, 40, 35, '@foil') +
        dot(43, 40, 33, '@coin', '#939ca2') +
        dot(43, 40, 30, 'none', '#ffffff8c') +
        txt(43, 25, '+', 18, '#535e6d') +
        txt(43, 41, 'CR2032', 11, '#525b68') +
        txt(43, 54, amount + ' V', 9, '#545e6a') +
        txt(43, 64, 'LITHIUM', 6, '#545e6a') +
        [0, 180]
          .map((a) => at(43, 42, a, box(30, -9, 9, 18, 2, '@black') + box(29, -7, 4, 14, 1, '@metal')))
          .join('') +
        txt(22, 77, '+', 9) +
        txt(64, 77, '−', 9);
    } else if (t === 'aa') {
      grad('wrap', '232c3c 53606c 313b49 283141 12161e');
      grad('aqua', '008680 38e0d2 11c6bf 06aea6 006963');
      const cell =
        box(-18, -59, 36, 118, 4, '#0e1119') +
        box(-6, -57, 12, 8, 1, '@metal') +
        line('M-11 49L11 52L-11 54L11 56L-11 58', '@foil', 2.7) +
        box(-16, -51, 32, 100, 4, '@metal') +
        box(-16, -49, 32, 96, 2, '@wrap') +
        box(-16, -48, 32, 24, 1, '@aqua') +
        txt(0, -31, '+', 17) +
        txt(0, 43, '−', 13) +
        txt(0, -8, 'AA', 15) +
        txt(0, 4, amount / 2 + ' V', 7, '#b9cadd') +
        box(-12, -45, 2, 84, 1, '#ffffff25');
      s =
        box(16, 4, 12, 28, 3, '#db372b') +
        box(72, 4, 12, 28, 3, '@black') +
        box(2, 15, 96, 133, 7, '#131821') +
        box(2, 13, 96, 132, 7, '@black') +
        at(29, 79, 0, cell) +
        at(71, 79, 180, cell) +
        box(48, 24, 4, 111, 2, '#232a30') +
        [30, 119].map((y) => box(6, y, 8, 14, 2, '@black') + box(86, y, 8, 14, 2, '@black')).join('');
    } else if (t === 'supply') {
      grad('case', 'f2f6f8 d6dfe6 b9c5cc', true);
      grad('red', 'ff7664 dc3426 a6251b', true);
      const jack = (x, red) =>
        at(
          x,
          101,
          0,
          dot(0, 1, 12, '#586270') +
            dot(0, 0, 11.5, red ? '@red' : '@black') +
            dot(0, -1, 8, red ? '#b8211c' : '#181d26') +
            dot(0, -1, 5, '@brass') +
            dot(0, -1, 3.5, '#0e1319') +
            txt(17, 4, red ? '+' : '−', 14, '#202735'),
        );
      const dial =
        Array.from({ length: 17 }, (_, i) =>
          at(135, 49, i * 16 - 128, box(-0.7, -26, 1.4, i % 4 ? 3 : 5, 0.3, '#2f3a46')),
        ).join('') +
        dot(135, 51, 20, '#788695') +
        dot(135, 49, 20, '#222832') +
        dot(135, 48, 18.5, '@black') +
        dot(135, 48, 15, '@black', '#161d24') +
        at(135, 48, pct(amount / 30) * 256 - 128, box(-1.5, -17, 3, 11, 0.8, '#f9fafc'));
      s =
        box(2, 4, 172, 115, 10, '#475360') +
        box(2, 2, 172, 114, 9, '@case', '#738190') +
        box(9, 7, 158, 103, 5, 'none', '#ffffff6e') +
        box(14, 19, 87, 54, 5, '#57626b') +
        box(15, 20, 85, 52, 4, '@black') +
        box(19, 24, 77, 44, 2, '#091820') +
        txt(57, 15, 'DC  POWER  SUPPLY', 7, '#344553') +
        txt(135, 15, 'VOLTAGE', 7, '#344553') +
        txt(54, 48, Number(amount).toFixed(2), 19, '#58ffe0', 700, 'Consolas,monospace') +
        txt(87, 48, 'V', 10, '#64ffe1') +
        dot(28, 59, 2.5, '#67ee97') +
        txt(42, 61, 'CV', 7, '#9db0c0') +
        txt(80, 61, 'DC', 7, '#9db0c0') +
        path('M20 25H84L37 67H20Z', '#ffffff09') +
        dial +
        jack(96, false) +
        jack(138, true) +
        txt(36, 85, 'OUTPUT', 7, '#344553') +
        box(17, 89, 39, 16, 4, '#343e49') +
        box(20, 90, 33, 12, 3, '@black') +
        line('M27 96H46', '#64f2bc', 2) +
        screw(160, 13, 30) +
        screw(16, 13, 30);
    } else if (t === 'toggle') {
      grad('wood', 'c28852 a55c32 844126', true);
      grad('handle', 'ff9984 ec4134 ad2219', true);
      s =
        box(4, 44, 84, 8, 1, '@foil') +
        box(10, 33, 72, 29, 4, '#543022') +
        box(10, 30, 72, 29, 4, '@wood') +
        box(12, 31, 68, 2, 1, '#f7be79') +
        [22, 70]
          .map((x) =>
            at(
              x,
              43,
              0,
              box(-9, -12, 18, 20, 1, '@brass') +
                box(-7, -18, 14, 21, 2, '@brass', '#80542e') +
                box(-5, -18, 10, 9, 1, '#63422d') +
                screw(0, 7, 30),
            ),
          )
          .join('') +
        at(
          22,
          28,
          o.closed ? 0 : -17,
          box(-5, -4, 61, 9, 2, '#795335') +
            box(-5, -6, 61, 9, 2, '@brass') +
            box(41, -8, 23, 14, 4, '#8d1a16') +
            box(41, -9, 23, 13, 4, '@handle') +
            line('M45 -6H60', '#ffc4a5', 1.5),
        ) +
        screw(22, 27, -12);
    } else if (t === 'trim') {
      grad('blue', '48afff 237ad3 175091', true);
      const exponent = Math.floor(Math.log10(Math.max(10, +o.ohms))) - 1;
      const code = '' + Math.round(+o.ohms / 10 ** exponent) + exponent;
      s =
        leads([13, 27, 41], 36, 20) +
        box(4, 6, 46, 40, 4, '#153e6c') +
        box(4, 3, 46, 40, 4, '@blue', '#175382') +
        box(7, 5, 40, 2, 0.5, '#82ccff') +
        dot(24, 23, 16, '#0d457e') +
        dot(24, 22, 14.5, '@brass', '#79502e') +
        dot(24, 22, 11.5, '@brass', '#cc8d4c') +
        at(
          24,
          22,
          pct(o.value / 100) * 270 - 135,
          line('M0 -10V10', '#ffefbc', 5) + line('M0 -11V9', '#865323', 4) + dot(6, -6, 1.6, '#704624'),
        ) +
        at(46, 24, -90, txt(0, 0, code, 7));
    } else if (t === 'fuse') {
      grad('glass', '6c81998c c8e9fedc f3fcffb3 a3c6d03b a9b9c675 65748dc2', true);
      s =
        box(3, 9, 84, 4, 1, '@foil') +
        box(21, 3, 48, 16, 2, '#ecf9ff') +
        line(
          on ? 'M22 11H36L40 7 M52 15L56 11H68' : 'M22 11H38L42 8L47 14L51 11H68',
          on ? '#ae3030' : '#a57335',
          1.75,
        ) +
        box(20, 3, 50, 16, 2, '@glass', '#778999') +
        line('M29 6H63', '#fff', 2) +
        [12, 64]
          .map(
            (x) =>
              box(x, 2, 14, 18, 2, '@foil', '#6f7b8a') +
              box(x + 2, 3, 1.5, 16, 1, '#ffffff8c') +
              box(x + 11, 3, 1, 16, 1, '#4e596559'),
          )
          .join('');
    } else if (t === 'bar') {
      const c =
        {
          red: '#ff3447',
          green: '#00ed85',
          blue: '#2198ff',
          orange: '#ff8317',
          yellow: '#ffcc00',
          white: '#ecfbff',
        }[o.color] || '#00ed85';
      s =
        leads([14, 28], 31, 27) +
        box(3, 6, 36, 36, 4, '#151c24') +
        box(3, 4, 36, 35, 4, '@black') +
        box(6, 7, 30, 29, 2, '#17242d') +
        box(7, 8, 28, 26, 2, c) +
        box(7, 8, 28, 26, 2, '#00091555') +
        line('M9 27V10H33', '#ffffff71', 2) +
        glow(21, 21, 45, c, on) +
        `<g opacity="${pct(on)}">${box(7, 8, 28, 26, 2, c)}${box(9, 10, 24, 22, 2, '#ffffff75')}</g>` +
        line('M11 13H31', '#ffffff33', 3);
    }
    return '<defs>' + defs + '</defs>' + s;
  }
  window.CFExtra = { models, art, expand };
})();

// CircuitFlow | Original vector instruments. Nominal units share a 14 px breadboard pitch.
(() => {
  'use strict';
  const row = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('');
  const pitch = 14;
  const strips = [
    [83, 14, 'SCL SDA AREF GND D13 D12 D11 D10 D9 D8'],
    [232, 14, 'D7 D6 D5 D4 D3 D2 D1 D0'],
    [147, 248, 'IOREF RESET 3V3 5V GND2 GND3 VIN'],
    [260, 248, 'A0 A1 A2 A3 A4 A5'],
  ];
  const rows = {
    tp: 28,
    tn: 42,
    a: 82,
    b: 96,
    c: 110,
    d: 124,
    e: 138,
    f: 180,
    g: 194,
    h: 208,
    i: 222,
    j: 236,
    bp: 276,
    bn: 290,
  };

  function pins(type) {
    const p = {};
    if (type === 'uno')
      strips.forEach(([x, y, names]) =>
        names.split(' ').forEach((key, i) => (p[key] = [x + pitch * i, y])),
      );
    if (type === 'breadboard')
      Object.entries(rows).forEach(([letter, y]) => {
        for (let i = 0; i < 30; i++) p[letter + (i + 1)] = [37 + pitch * i, y];
      });
    return p;
  }

  function paint(prefix) {
    const id = (key) => prefix + '_' + key;
    const color = (key) => (key[0] === '@' ? 'url(#' + id(key.slice(1)) + ')' : key);
    const rect = (x, y, w, h, fill, r = 0, extra = '') =>
      `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${color(fill)}" ${extra}/>`;
    const circle = (x, y, r, fill, extra = '') =>
      `<circle cx="${x}" cy="${y}" r="${r}" fill="${color(fill)}" ${extra}/>`;
    const path = (d, fill, extra = '') => `<path d="${d}" fill="${color(fill)}" ${extra}/>`;
    const line = (d, stroke, width = 1, extra = '') =>
      path(d, 'none', `stroke="${color(stroke)}" stroke-width="${width}" ${extra}`);
    const txt = (x, y, t, size = 8, fill = '#f4fffe', weight = 600, extra = '') =>
      `<text x="${x}" y="${y}" direction="ltr" font-family="Arial,Helvetica,sans-serif" font-size="${size}" font-weight="${weight}" text-anchor="middle" letter-spacing="0" fill="${fill}" ${extra}>${t}</text>`;
    const at = (x, y, content, rot = 0) =>
      `<g transform="translate(${x} ${y}) rotate(${rot})">${content}</g>`;
    const use = (key, x, y, rot = 0) =>
      `<use href="#${id(key)}" transform="translate(${x} ${y}) rotate(${rot})"/>`;
    const def = (key, content) => `<g id="${id(key)}">${content}</g>`;
    const grad = (key, list, axis = 'x') => {
      const dirs = { x: '100% 0%', y: '0% 100%', d: '100% 100%' }[axis].split(' ');
      const values = list.split(' ');
      return (
        `<linearGradient id="${id(key)}" x1="0%" y1="0%" x2="${dirs[0]}" y2="${dirs[1]}">` +
        values.map((v, i) => `<stop offset="${i / (values.length - 1)}" stop-color="#${v}"/>`).join('') +
        '</linearGradient>'
      );
    };
    const shadow = (x, y, w, h, r = 2) =>
      [0, 1, 2]
        .map((i) => rect(x + 1 - i, y + 2 - i, w + i * 2, h + i * 2, '#001720', r + i, 'opacity=".13"'))
        .join('');
    return { id, color, rect, circle, path, line, txt, at, use, def, grad, shadow };
  }

  function breadboard(prefix) {
    const { grad, rect, path, line, txt, at, use, def, shadow } = paint(prefix);
    const blue = '#3089c2',
      red = '#de5141',
      gray = '#707c87';
    const bevel =
      path('M-4 -4H4L2 -2H-2Z', '#8c969d') +
      path('M-4 -4V4L-2 2V-2Z', '#a2aab0') +
      path('M-4 4H4L2 2H-2Z', '#fdfdf9') +
      path('M4 -4V4L2 2V-2Z', '#cdd1d2') +
      rect(-2.15, -2.15, 4.3, 4.3, '@socket', 0.45);
    const defs =
      grad('base', 'f6f6f1 e9eae8 d5d8d9', 'd') +
      grad('face', 'ffffff f7f8f6 f3f4f1 eceeea', 'd') +
      grad('channel', '8c989a aeb6b8 d7dcdd dee2e0 f8f9f6', 'y') +
      grad('socket', '20282b 303739 59605e', 'y') +
      grad('lip', 'eef0ee c4c9c9 bdcbcb', 'y') +
      def('hole', bevel) +
      def(
        'strip',
        row(30, (i) => use('hole', 37 + pitch * i, 0)),
      );
    const panels = [
      [2, 57],
      [61, 90],
      [167, 90],
      [259, 56],
    ]
      .map(
        ([y, h]) =>
          rect(2, y + 1, 476, h, '#bac0c0', 3) +
          rect(2, y, 476, h, '@face', 3) +
          line(`M5 ${y + 1}H475`, '#fff', 1.25) +
          line(`M6 ${y + h - 1}H474`, '#d9dddc', 1),
      )
      .join('');
    const labels = Object.entries(rows)
      .map(([key, y]) => {
        const holes = use('strip', 0, y);
        if (key.length === 1) {
          return holes + [19, 461].map((x) => txt(x, y + 3, key, 10, gray, 700)).join('');
        }
        const plus = key[1] === 'p';
        const ink = plus ? red : blue;
        return (
          holes +
          line('M29 ' + (y + (plus ? -9 : 9)) + 'H451', ink, 1.7) +
          [19, 461].map((x) => at(x, y, line('M-4 0H4' + (plus ? 'M0 -4V4' : ''), ink, 1.8))).join('')
        );
      })
      .join('');
    const numbers = [71, 253]
      .map((y) =>
        row(30, (i) => (i === 0 || (i + 1) % 5 === 0 ? txt(37 + pitch * i, y, i + 1, 9, gray, 700) : '')),
      )
      .join('');
    return (
      '<defs>' +
      defs +
      '</defs>' +
      shadow(0, 0, 480, 318, 7) +
      rect(0, 0, 480, 318, '@lip', 6) +
      rect(0, 0, 480, 316, '@base', 6) +
      rect(1, 149, 478, 20, '@channel', 2) +
      [9, 228, 447]
        .map((x) => rect(x, 153, 24, 11, '#c4cccb', 2) + rect(x + 1, 154, 22, 9, '#d9dfdc', 2))
        .join('') +
      panels +
      labels +
      numbers
    );
  }

  function uno(prefix, powered = false) {
    const { id, rect, circle, path, line, txt, at, use, def, grad, shadow } = paint(prefix);
    const steel = '@metal',
      silver = '@silver',
      ink = '#efffff';
    const outline = 'M39 1H332L342 11V31L355 44V217L342 230V255L336 261H39Q34 261 34 256V6Q34 1 39 1Z';
    const part = (key, face) =>
      def(
        key,
        shadow(-7, -3, 14, 6, 1) +
          rect(-7, -3, 14, 6, steel, 1) +
          rect(-4, -3.2, 8, 6.4, face, 0.7) +
          line('M-3 -2.4H3', '#fff', 0.7, 'opacity=".48"'),
      );
    const socket =
      rect(-7, -7, 14, 14, '#090f14', 1) +
      rect(-6.7, -6.8, 13.4, 13, '@black', 1) +
      path('M-4.4 -4.5H4.4L3 -3H-3L-3 3L-4.4 4.5Z', '#060b10') +
      path('M4.4 -4.5V4.5H-4.4L-3 3H3V-3Z', '#68747b') +
      rect(-3.2, -3.2, 6.4, 6.4, '#030608', 0.4) +
      line('M-1.8 -2.3H1.8M-1.8 2.3H1.8', '#b09963', 0.8);
    const mounting =
      circle(0, 0, 9.4, '@metal') +
      circle(0, 0, 7.2, '#064052') +
      circle(0, 0, 5.9, '#152d38') +
      line('M-5 3Q0 9 5 3', '#53717e', 1.4);
    const cap =
      circle(1.2, 2.4, 14, '#003944') +
      circle(0, 0, 13.6, '#1c2832') +
      circle(0, -1, 12.3, '@silver') +
      circle(0, -1, 10.9, '@metal') +
      path('M-10.2 -5A11 11 0 0 0 -10 3H10A11 11 0 0 0 10 -5Z', '#184957') +
      txt(0, 1.5, '47', 7, ink, 600) +
      txt(0, 8, '25V', 5, '#344455');
    const defs =
      grad('pcb', '0babb3 008f9f 007d90 006481', 'd') +
      grad('metal', '818f9b f1f4f2 d4dbe0 b3c0c5 fafcfe 85949e', 'x') +
      grad('silver', '65727f b2bfc6 f9fcfc d2dadf c5d1d8 8f9ea9 6a7785', 'y') +
      grad('gold', 'ad6e25 fcf2bb f6bc40 b67520', 'd') +
      grad('black', '53616c 2f3a41 273039 111820', 'd') +
      grad('chip', '39434b 272d33 202831 1d2329', 'y') +
      grad('plastic', '1d2227 505861 353e46 1c2128 0d1015', 'y') +
      grad('ceramic', 'f5ddb2 cc995f 935832', 'y') +
      grad('rubber', 'ff8772 dc3425 9c201c', 'd') +
      '<radialGradient id="' +
      id('halo') +
      '"><stop offset="0" stop-color="#ecff8d"/><stop offset="1" stop-color="#adff46" stop-opacity="0"/></radialGradient>' +
      part('smd', '@chip') +
      part('cer', '@ceramic') +
      def('cap', cap) +
      def('mount', mounting) +
      def('socket', socket) +
      def('via', circle(0, 0, 1.6, '#5bb8bc') + circle(0, 0, 0.85, '#00465b')) +
      def(
        'post',
        rect(-6, -6, 12, 12, '@black', 1) +
          circle(0, 0, 3.2, '#090c12') +
          rect(-2.3, -2.3, 4.6, 4.6, '@gold', 0.5),
      );
    const board =
      at(0, 3, path(outline, '#053f50')) +
      path(outline, '@pcb', 'stroke="#007384" stroke-width="1"') +
      line('M37 3H331L340 12M36 6V253', '#67dbd7', 1.5, 'opacity=".7"');
    const traces =
      row(8, (i) =>
        line(`M${330 - i * 14} 17v${26 + i * 4}l-18 18v${45 - i * 4}l-24 24v27`, '#005573', 1.8),
      ) +
      row(7, (i) =>
        line(`M${209 - i * 14} 15v${43 - i * 3}l-21 21v${22 + i * 3}l32 32v25`, '#006981', 1.7),
      ) +
      row(6, (i) => line(`M${330 - i * 14} 245v${-26 + i * 2}l-21 -21v-13`, '#005370', 2)) +
      row(4, (i) => line(`M${231 - i * 14} 246v-16l${-14 + i * 2} ${-14 + i * 2}v-24`, '#005370', 2.4)) +
      row(5, (i) => line(`M63 ${69 + i * 5}h${35 - i * 3}l28 28v25l-15 15v70`, '#005764', 1.7)) +
      line(
        'M46 70H75L104 99H126L152 125H178L185 132H247L278 101H346M70 217H102V207L117 192V166L136 147H205L223 129H269L305 93V70M88 33V66L116 94V154L77 193H68M69 242H162L196 208H243L288 163V129L337 80',
        '#8adee1',
        1.15,
      );
    const vias = [
      [87, 49],
      [108, 41],
      [212, 74],
      [235, 73],
      [246, 109],
      [256, 130],
      [249, 130],
      [236, 135],
      [144, 55],
      [95, 159],
      [119, 148],
      [124, 146],
      [305, 64],
      [311, 68],
      [316, 72],
      [322, 77],
      [235, 222],
      [241, 226],
      [137, 110],
      [142, 120],
      [309, 112],
      [318, 120],
      [130, 205],
      [197, 222],
      [202, 216],
      [56, 171],
      [56, 178],
      [68, 183],
      [42, 130],
      [42, 142],
      [46, 121],
    ]
      .map(([x, y]) => use('via', x, y))
      .join('');
    const headers =
      strips
        .map(([x, y, names], i) => {
          const keys = names.split(' ');
          if (i === 2) {
            keys.unshift('NC');
            x -= 14;
          }
          return (
            shadow(x - 7, y - 7, keys.length * 14, 14, 1) +
            keys
              .map((key, index) => {
                const px = x + 14 * index;
                const label =
                  { GND2: 'GND', GND3: 'GND', '3V3': '3.3V', NC: '' }[key] ?? key.replace(/^D(\d)/, '$1');
                const pwm = ['D3', 'D5', 'D6', 'D9', 'D10', 'D11'].includes(key);
                return (
                  use('socket', px, y) +
                  (pwm ? txt(px, 42, '~', 9) : '') +
                  (i === 2 || label.length > 2
                    ? at(px + 2.5, i === 2 ? 227 : 36, txt(0, 0, label, 7.3, ink, 700), -90)
                    : txt(px, i === 3 ? 236 : 34, label, i === 3 ? 8.5 : 9.5, ink, 700))
                );
              })
              .join('')
          );
        })
        .join('') +
      txt(213, 51, 'DIGITAL   ( ~ PWM )', 8.2) +
      line('M139 41V48H167M259 48H280V41', ink, 1) +
      txt(181, 211, 'POWER', 7.3) +
      line('M130 213V209H161M201 209H235V213', ink) +
      txt(295, 224, 'ANALOG IN', 7.3) +
      line('M254 226V222H269M321 222H335V226', ink) +
      txt(316, 45, 'TX', 7) +
      txt(330, 45, 'RX', 7);

    const usb =
      shadow(1, 51, 75, 56, 3) +
      rect(2, 48, 74, 57, '#4c626d', 2) +
      rect(1, 48, 75, 55, silver, 2) +
      rect(4, 52, 69, 47, steel, 1, 'opacity=".55"') +
      rect(1, 48, 7, 55, silver, 1) +
      line('M2 50V101M9 53H72M9 97H72', '#fff', 1.3, 'opacity=".9"') +
      line('M7 51V100M71 52V98', '#748087', 0.75) +
      [60, 90]
        .map((y) =>
          at(
            31,
            y,
            rect(-10, -3, 21, 6, '#606d78', 0.8) +
              path('M-9 -2H8L11 2H-10Z', '@silver') +
              line('M-8 -2H8', '#fff', 1),
          ),
        )
        .join('') +
      path('M17 75H42V72L48 76L42 80V77H17Z', '#74818d') +
      line('M23 75L29 69H34M27 76L33 82H38', '#74818d', 1.6) +
      circle(34, 69, 1.8, '#74818d') +
      circle(17, 76, 2.8, '#74818d') +
      rect(37, 80, 3.6, 3.6, '#74818d') +
      rect(60, 68, 4, 15, '#707780', 1) +
      rect(61, 70, 3, 13, steel, 0.75);
    const barrel =
      shadow(11, 194, 73, 49, 4) +
      rect(18, 195, 66, 48, '#151b20', 3) +
      rect(11, 197, 70, 43, '@plastic', 3) +
      rect(11, 194, 15, 48, '@plastic', 2) +
      line('M13 197H24M29 199H77M14 236H23', '#76818a', 1.3) +
      line('M26 198V238M65 197V240', '#10171e', 1.7) +
      rect(65, 207, 11, 23, '#0b1015', 1) +
      rect(67, 210, 5, 17, silver, 1) +
      rect(79, 203, 5, 31, '@plastic', 1);
    const reset =
      shadow(40, 6, 30, 30) +
      rect(40, 6, 30, 30, '#223642', 2) +
      rect(41, 6, 28, 28, steel, 2) +
      [44, 66].map((x) => circle(x, 9, 1.6, '#313e44') + circle(x, 31, 1.6, '#313e44')).join('') +
      circle(55, 20, 10.7, '#1d2428') +
      circle(55, 20, 9.3, '@rubber') +
      circle(55, 19, 7.3, '@rubber') +
      line('M49 18Q51 12 57 13', '#ffab90', 1.2) +
      txt(55, 44, 'RESET', 7.2);
    const atmega = at(
      142,
      157,
      shadow(0, 0, 174, 44, 3) +
        rect(0, 0, 174, 45, '#0b1117', 3) +
        row(14, (i) => [0, 35].map((y) => rect(4 + i * 12.4, y, 4.9, 9.1, silver, 0.8)).join('')) +
        rect(1, 5, 171, 34, '#101418', 2) +
        rect(2, 5, 169, 32, '@chip', 2) +
        line('M5 6H168', '#5d6367', 1.1) +
        line('M5 36H168', '#141b21', 1.3) +
        circle(11, 31, 2.3, '#151b21') +
        path('M2 16A6 6 0 0 1 2 28Z', '#0c1115') +
        txt(75, 21, 'ATMEGA328P-PU', 8.5, '#b6bdc0', 600) +
        txt(57, 30, '16 MHz   AVR', 6.6, '#7f8c91') +
        row(5, (i) => rect(140 + i * 2.3, 15, 1, 13, '#495658')),
    );
    const ic = at(
      95,
      123,
      row(4, (i) =>
        at(
          0,
          0,
          row(8, (j) => rect(-13 + j * 3.55, -20, 1.9, 6, steel, 0.3)),
          i * 90,
        ),
      ) +
        rect(-16, -16, 32, 32, '#10191f', 1.3) +
        rect(-15, -15, 30, 29, '@chip', 1) +
        circle(-11, -11, 1.5, '#0a151d') +
        txt(0, 0, '16U2', 5.7, '#b5bec2') +
        txt(0, 6, 'AVR', 4.6, '#98a6aa'),
      45,
    );
    const light = (x, y, label, on) =>
      at(
        x,
        y,
        txt(-14, 2.4, label, 7) +
          rect(-7, -3.4, 14, 6.8, steel, 1) +
          rect(-4, -3.5, 8, 7, on ? '#abff69' : '#dac68d', 0.7) +
          rect(-3, -2.6, 6, 5.2, on ? '#f7ffb6' : '#aa9152', 1) +
          (on ? circle(0, 0, 14, '@halo') + rect(-3.4, -1.6, 6.8, 3.2, '#feffdb', 1) : ''),
      );
    const mark =
      at(
        221,
        96,
        path('M-53 -22H12V22H-53Q-60 22 -60 15V-15Q-60 -22 -53 -22Z', ink) +
          path('M12 -21H36Q42 -21 42 -15V15Q42 21 36 21H12Z', 'none', 'stroke="#efffff" stroke-width="2"') +
          txt(-24, 9, 'UNO', 26, '#027c8e', 900) +
          txt(27, 6, 'R3', 15, ink, 800),
      ) + txt(212, 131, 'P Y T H O N   C I R C U I T', 8, ink, 700);
    const parts =
      [
        [90, 65, 'cer', 90],
        [100, 65, 'smd', 90],
        [113, 65, 'smd', 90],
        [123, 65, 'cer', 90],
        [90, 84, 'smd'],
        [109, 84, 'cer'],
        [137, 67, 'smd', 90],
        [150, 68, 'cer', 90],
        [183, 62, 'smd'],
        [202, 62, 'smd'],
        [221, 62, 'cer'],
        [290, 99, 'cer'],
        [290, 108, 'smd'],
        [266, 127, 'smd', 90],
        [276, 127, 'smd', 90],
        [56, 156, 'cer'],
        [56, 146, 'smd'],
        [153, 145, 'cer'],
        [174, 145, 'smd'],
        [229, 146, 'cer'],
        [248, 146, 'smd'],
        [267, 146, 'cer'],
        [286, 146, 'smd'],
        [121, 215, 'smd', 90],
        [113, 215, 'cer', 90],
        [129, 185, 'smd', 90],
        [98, 216, 'cer'],
        [98, 227, 'smd'],
        [98, 239, 'smd'],
        [305, 129, 'cer', 90],
        [315, 129, 'smd', 90],
      ]
        .map(([x, y, key, a]) => use(key, x, y, a))
        .join('') +
      use('cap', 74, 174) +
      use('cap', 106, 174) +
      line('M119 85V133M151 85V133', ink, 0.8) +
      light(141, 91, 'L', false) +
      light(141, 108, 'TX', false) +
      light(141, 124, 'RX', false) +
      light(294, 82, 'ON', powered) +
      row(6, (i) => use('post', 332 + 12 * (i % 2), 117 + 12 * Math.floor(i / 2))) +
      txt(338, 106, 'ICSP', 6.5) +
      row(6, (i) => use('post', 45 + 12 * (i % 2), 114 + 12 * Math.floor(i / 2))) +
      rect(193, 139, 21, 12, '#47555c', 6) +
      rect(194, 139, 19, 10, silver, 5) +
      txt(203, 146, '16.0', 5, '#47555c');
    return (
      '<defs>' +
      defs +
      '</defs>' +
      board +
      '<g opacity=".33">' +
      traces +
      vias +
      '</g>' +
      use('mount', 334, 62) +
      use('mount', 334, 189) +
      at(51, 252, '<g transform="scale(.76)">' + use('mount', 0, 0) + '</g>') +
      headers +
      mark +
      parts +
      usb +
      barrel +
      reset +
      ic +
      atmega
    );
  }
  window.CFBoards = { uno, breadboard, pins };
})();

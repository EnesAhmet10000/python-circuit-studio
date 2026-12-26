// Original vector component library. All pin coordinates are in 14-unit breadboard pitch.
(function () {
  const models = {
    uno: [356, 264, {}, {}],
    breadboard: [480, 318, {}, {}],
    led: [48, 68, { a: [17, 65], k: [31, 65] }, { color: 'red' }],
    resistor: [76, 20, { a: [3, 10], b: [73, 10] }, { ohms: 220 }],
    diode: [76, 20, { a: [3, 10], k: [73, 10] }, {}],
    battery: [92, 132, { pos: [25, 5], neg: [67, 5] }, { volts: 9 }],
    switch: [68, 40, { a: [6, 20], b: [62, 20] }, { closed: false }],
    button: [52, 52, { a: [5, 26], b: [47, 26] }, { closed: false }],
    ldr: [48, 62, { a: [17, 59], b: [31, 59] }, { lux: 200 }],
    pot: [62, 72, { a: [17, 68], w: [31, 68], b: [45, 68] }, { ohms: 10000, value: 50 }],
    lamp: [66, 100, { a: [26, 96], b: [40, 96] }, { ohms: 100 }],
    meter: [130, 170, { pos: [100, 156], neg: [30, 156] }, {}],
    buzzer: [66, 74, { pos: [19, 71], neg: [47, 71] }, { hz: 1047, volume: 55 }],
  };
  const softPalette = {
    red: ['#812021', '#ac4747', '#ff2531', '#ffbba5'],
    blue: ['#206281', '#508ca7', '#009dff', '#afeaff'],
    white: ['#828282', '#a4a4a4', '#f0f5ff', '#ffffff'],
    orange: ['#81591f', '#b78c53', '#ff8800', '#ffe090'],
    yellow: ['#807020', '#ad9844', '#ffdc15', '#fffbac'],
    green: ['#20802c', '#46a258', '#36e753', '#ccffad'],
  };
  const hues = Object.fromEntries(Object.entries(softPalette).map(([k, v]) => [k, v[2]]));
  // Soft LED 03. The 13-unit prototype is scaled to the editor's 14-unit pitch.
  // Keep existing pin centres and the rotation origin for saved documents.
  function softLed(color, id, brightness) {
    const [base, rim, light, hot] = softPalette[color] || softPalette.red;
    const a = Math.max(0, Math.min(1, Number(brightness) || 0));
    const face = 'M-3-12V-23A8.2 8.2 0 0 1 13.4-23V-12Q6-9-3-12Z';
    const ring = 'M-3.8-13.7Q5.3-10.6 14.2-14.2Q15.5-13.9 15.3-11.5Q14.9-7.7 5.2-7.7Q-2.6-8-3.8-10.3Z';
    return `<g transform="translate(17 65) scale(${14 / 13})" data-led="diffused">
      <defs>
        <radialGradient id="${id}air"><stop stop-color="${light}" stop-opacity=".98"/><stop offset=".4" stop-color="${light}" stop-opacity=".5"/><stop offset="1" stop-color="${light}" stop-opacity="0"/></radialGradient>
        <radialGradient id="${id}source" cx="47%" cy="46%" r="57%"><stop stop-color="#fff"/><stop offset=".2" stop-color="${hot}"/><stop offset=".75" stop-color="${color === 'white' ? '#ffffff' : light}"/><stop offset="1" stop-color="${light}" stop-opacity=".79"/></radialGradient>
      </defs>
      <path d="M0 0V-11 M13 0V-1.5L10.3 -5V-12" fill="none" stroke="#909091" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="${ring}" fill="${base}"/><path d="${face}" fill="${base}"/><path d="${face}" fill="${rim}" opacity=".58"/>
      <g class="light" pointer-events="none" opacity="${a}">
        <ellipse cx="5.3" cy="-21" rx="19" ry="21" fill="url(#${id}air)"/>
        <path d="${ring}" fill="${light}" opacity=".95"/><path d="${face}" fill="${light}"/>
        <path d="${face}" fill="url(#${id}source)" opacity=".94"/>
      </g>
      ${color === 'white' ? `<path d="${face}" fill="#fff" opacity="${Math.pow(a, 0.35) * 0.96}"/>` : ''}
      <path d="M-3-11.7Q5-8.3 14-11.7" fill="none" stroke="${hot}" stroke-width="1" stroke-linecap="round" opacity=".45"/>
      <path d="M-2-22Q-1-31 7-30Q-.5-27-2-22" fill="#fff" opacity=".36"/>
    </g>`;
  }
  function art(p, id, on = 0, v = 0) {
    const { type: t, props: o } = p;
    if (t === 'breadboard') return CFBoards.breadboard(id);
    if (t === 'uno') return CFBoards.uno(id, !!on);
    if (t === 'led') return softLed(o.color, id, on);
    const ref = (n) => 'url(#' + id + n + ')',
      g = (n, colors, hor = 1) =>
        `<linearGradient id="${id + n}" x2="${hor}" y2="${1 - hor}">${colors
          .split(' ')
          .map((c, i, a) => `<stop offset="${i / (a.length - 1)}" stop-color="${c}"/>`)
          .join('')}</linearGradient>`;
    const rad = (n, c, d) =>
      `<radialGradient id="${id + n}" cx=".35" cy=".23" r=".8"><stop stop-color="${c}"/><stop offset="1" stop-color="${d}"/></radialGradient>`;
    let defs =
      g('steel', '#3f4856 #adb8bf #fafbfd #a9b5c0 #586476', 0) +
      g('black', '#191e25 #4b545c #222931 #11151d') +
      g('glass', '#ffffff #ffffff00 #28204033 #00000055') +
      g('knob', '#858b8f #343941 #191d26', 0) +
      g('leg', '#626a72 #eee #8b939e');
    let s = '';
    const rect = (x, y, w, h, r, f, b = 'none') =>
      `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" stroke="${b}"/>`;
    const dot = (x, y, r, f, b = 'none') =>
      `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="${b}"/>`;
    const text = (x, y, str, size = 9, fill = 'white') =>
      `<text x="${x}" y="${y}" font-size="${size}" font-family="Inter,Arial" text-anchor="middle" font-weight="700" fill="${fill}">${str}</text>`;
    const legs = (xs, y, h) => xs.map((x) => rect(x - 2, y, 4, h, 1, ref('leg'))).join('');
    const halo = (x, y, col) => {
      defs += `<radialGradient id="${id}core"><stop stop-color="#fffff9"/><stop offset=".42" stop-color="#fffba8" stop-opacity=".9"/><stop offset=".83" stop-color="${col}" stop-opacity=".7"/><stop offset="1" stop-color="${col}" stop-opacity=".05"/></radialGradient><radialGradient id="${id}glow"><stop stop-color="${col}" stop-opacity=".93"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></radialGradient>`;
      return `<g class="light" pointer-events="none" opacity="${on}">${dot(x, y, 59, ref('glow'))}${dot(x, y, 19, ref('core'))}</g>`;
    };
    if (t === 'resistor' || t === 'diode') {
      s = rect(3, 8, 70, 4, 1, ref('steel'));
      if (t === 'diode')
        s +=
          rect(19, 2.5, 38, 15, 3, ref('knob'), '#212732') +
          rect(48, 3, 5, 14, 0, ref('steel')) +
          text(33, 13, '4148', 7);
      else {
        const colors = [
          '#2b2726',
          '#673927',
          '#d92d27',
          '#ed7e28',
          '#fed33b',
          '#169d60',
          '#315bb9',
          '#783da0',
          '#787882',
          '#fff',
        ];
        const n = Math.max(0.1, o.ohms),
          k = Math.floor(Math.log10(n)) - 1,
          m = Math.round(n / 10 ** k);
        const bands = [
          colors[Math.floor(m / 10) % 10],
          colors[m % 10],
          colors[k] || (k === -1 ? '#c59631' : '#afb2b8'),
          '#b88c28',
        ];
        defs += g('cer', '#704721 #d59d5b #ffe6b4 #e5b279 #976334', 0);
        s += `<path d="M14 10Q14 0 20 1L28 2H48L56 1Q62 0 62 10Q62 20 56 19L48 18H28L20 19Q14 20 14 10Z" fill="${ref('cer')}" stroke="#9c7148" stroke-width=".6"/>`;
        s +=
          bands
            .map((f, i) => rect([21, 29, 37, 51][i], i === 0 || i === 3 ? 1.8 : 2.2, 4, 15.8, 0.5, f))
            .join('') +
          rect(17, 4, 42, 3, 2, '#ffffff50') +
          rect(16, 13, 44, 4, 2, '#482a171f');
      }
    } else if (t === 'battery') {
      defs += g('copper', '#83380d #ef8f42 #ffc889 #e38036 #934818');
      s =
        rect(15, 4, 20, 16, 4, ref('leg')) +
        rect(53, 4, 28, 16, 5, ref('leg')) +
        rect(4, 15, 84, 115, 8, ref('black')) +
        rect(4, 15, 84, 41, 7, ref('copper')) +
        rect(4, 45, 84, 11, 0, ref('copper')) +
        text(24, 41, '+', 21) +
        text(68, 41, '−', 21) +
        text(46, 88, o.volts + 'V', 22) +
        text(46, 110, 'ALKALINE', 10) +
        rect(8, 19, 3, 104, 2, '#ffffff38');
    } else if (t === 'button') {
      s =
        rect(4, 22, 44, 8, 2, ref('steel')) +
        rect(7, 7, 38, 38, 5, '#242934') +
        rect(9, 8, 34, 34, 4, '#cad1d5') +
        [12, 40].map((x) => dot(x, 12, 2, '#222') + dot(x, 39, 2, '#222')).join('') +
        dot(26, 26, 14, '#23242b') +
        dot(26, o.closed ? 26 : 23, 12, ref('knob'), '#161b26');
    } else if (t === 'switch') {
      s =
        rect(5, 16, 58, 8, 2, ref('steel')) +
        rect(10, 4, 48, 32, 4, ref('steel')) +
        rect(14, 10, 40, 20, 3, '#17191d') +
        rect(o.closed ? 34 : 16, 9, 18, 21, 3, ref('knob')) +
        [0, 4, 8].map((x) => rect((o.closed ? 38 : 20) + x, 12, 2, 15, 1, '#9999')).join('');
    } else if (t === 'ldr') {
      s =
        legs([17, 31], 28, 31) +
        dot(24, 24, 21, '#7b4232') +
        dot(24, 22, 20, '#f4bf80', '#ba6540') +
        dot(24, 22, 16, '#e78b58', '#fff1ac') +
        `<path d="M9 17H18V10H22V34H26V10H30V28H38M14 18V30H18V22" stroke="#823827" stroke-width="2.5" fill="none"/>`;
    } else if (t === 'pot') {
      s =
        legs([17, 31, 45], 37, 31) +
        rect(4, 9, 54, 46, 7, '#1357a1') +
        dot(31, 28, 26, '#236dcd') +
        dot(31, 28, 21, ref('steel')) +
        dot(31, 28, 17, ref('knob')) +
        `<g transform="rotate(${o.value * 2.7 - 135} 31 28)">${rect(29, 12, 4, 12, 1, 'white')}</g>`;
    } else if (t === 'buzzer') {
      s =
        legs([19, 47], 45, 26) +
        dot(33, 34, 32, '#15171b') +
        dot(33, 32, 31, ref('knob')) +
        dot(33, 32, 8, '#16191c', '#848a91') +
        dot(33, 32, 5, '#020305') +
        text(18, 50, '+', 14) +
        (on ? dot(33, 32, 30, '#ffc40044') : '');
    } else if (t === 'lamp') {
      defs += rad('bulb', '#ffffff', '#b7c4cf');
      s =
        legs([26, 40], 65, 31) +
        dot(33, 33, 30, ref('bulb'), '#7c8793') +
        `<path d="M28 64L21 30l5 4 4-4 5 4 4-4 6 4-7 30" fill="none" stroke="#665b42" stroke-width="2"/>` +
        halo(33, 32, '#ffbd1c') +
        [56, 63, 70, 77].map((y) => rect(16, y, 34, 8, 4, ref('steel'))).join('');
    } else if (t === 'meter') {
      s =
        rect(4, 2, 122, 166, 12, '#eca420') +
        rect(11, 8, 108, 152, 9, '#343a42') +
        rect(17, 19, 96, 44, 4, '#bdccaa', '#202329') +
        text(65, 49, v == null ? '—' : Number(v).toFixed(2) + ' V', 20, '#202622') +
        dot(65, 104, 31, '#191c22') +
        dot(65, 104, 24, ref('knob')) +
        rect(62, 82, 6, 15, 2, '#eee') +
        dot(30, 156, 9, '#111', '#aaa') +
        dot(100, 156, 9, '#e72636', '#ff9999') +
        text(30, 142, 'COM') +
        text(100, 142, 'V');
    }
    return `<defs>${defs}</defs>${s}`;
  }
  window.CFParts = { models, art, hues };
})();

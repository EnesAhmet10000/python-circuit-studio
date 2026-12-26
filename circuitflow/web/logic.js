// Educational powered logic modules. All input names and engraved pin labels share one table.
(() => {
  'use strict';
  const specs = Object.create(null),
    models = {},
    names = {};
  function chip(type, label, title, inputs, outputs, compute, sequential = false) {
    inputs = inputs.split(' ');
    outputs = outputs.split(' ');
    specs[type] = { label, inputs, outputs, compute, sequential };
    names[type] = title;
    // Two rows of leads. The pin grid aligns with a 2.54 mm breadboard.
    const rows = [
      ['vcc', ...outputs],
      [...inputs, 'gnd'],
    ];
    const w = Math.max(7, ...rows.map((row) => row.length)) * 14 + 12;
    const pins = {};
    // Keep the longer row centered, align the other row with the same columns.
    const longest = Math.max(...rows.map((row) => row.length));
    rows.forEach((row, index) =>
      row.forEach((key, i) => {
        pins[key] = [
          w / 2 + 14 * (i + Math.floor((longest - row.length) / 2) - (longest - 1) / 2),
          index ? 87 : 3,
        ];
      }),
    );
    models[type] = [w, 90, pins, {}];
  }
  const gates = {
    and_gate: ['AND', (a, b) => a & b],
    or_gate: ['OR', (a, b) => a | b],
    nand_gate: ['NAND', (a, b) => 1 - (a & b)],
    nor_gate: ['NOR', (a, b) => 1 - (a | b)],
    xor_gate: ['XOR', (a, b) => a ^ b],
    xnor_gate: ['XNOR', (a, b) => 1 - (a ^ b)],
    inverter: ['NOT', (a) => 1 - a],
    buffer_gate: ['BUF', (a) => a],
    majority: ['MAJ', (a, b, c) => +(a + b + c >= 2)],
  };
  for (const [key, [label, fn]] of Object.entries(gates)) {
    const n = fn.length;
    chip(
      key,
      label,
      'بوابة ' + label + '|' + label + ' gate|' + label + ' kapısı',
      'a b c'.slice(0, 2 * n - 1),
      'y',
      (p) => [fn(p.a, p.b, p.c)],
    );
  }
  chip('tristate', '3-STATE', 'عازل ثلاثي الحالة|Tri-state buffer|Üç durumlu tampon', 'a en', 'y', (p) => [
    p.en ? p.a : null,
  ]);
  chip('mux2', 'MUX 2:1', 'مُختار 2 إلى 1|2:1 multiplexer|2:1 seçici', 'a b s', 'y', (p) => [
    p.s ? p.b : p.a,
  ]);
  chip('mux4', 'MUX 4:1', 'مُختار 4 إلى 1|4:1 multiplexer|4:1 seçici', 'a b c d s0 s1', 'y', (p) => [
    [p.a, p.b, p.c, p.d][p.s0 + p.s1 * 2],
  ]);
  chip('demux', 'DEMUX', 'موزّع 1 إلى 4|1:4 demultiplexer|1:4 dağıtıcı', 'a s0 s1', 'y0 y1 y2 y3', (p) =>
    oneHot(p.s0 + 2 * p.s1, 4, p.a),
  );
  const oneHot = (v, n, en = 1) => Array.from({ length: n }, (_, i) => (i === v ? en : 0));
  const word = (p, n, prefix = 'd') =>
    Array.from({ length: n }, (_, i) => p[prefix + i] << i).reduce((s, v) => s + v, 0);
  const bits = (x, n) => Array.from({ length: n }, (_, i) => (x >> i) & 1);
  chip('decoder', 'DEC 2:4', 'فك ترميز 2 إلى 4|2:4 decoder|2:4 kod çözücü', 'a b', 'y0 y1 y2 y3', (p) =>
    oneHot(p.a + 2 * p.b, 4),
  );
  chip(
    'decoder3',
    'DEC 3:8',
    'فك ترميز 3 إلى 8|3:8 decoder|3:8 kod çözücü',
    'a b c',
    'y0 y1 y2 y3 y4 y5 y6 y7',
    (p) => oneHot(p.a + 2 * p.b + 4 * p.c, 8),
  );
  chip(
    'encoder',
    'ENC 4:2',
    'مرمّز أولوية|Priority encoder|Öncelik kodlayıcı',
    'd0 d1 d2 d3',
    'y0 y1 ok',
    (p) => {
      const v = word(p, 4);
      return [...bits(Math.max(0, 31 - Math.clz32(v)), 2), +!!v];
    },
  );
  chip(
    'bcd7',
    'BCD → 7',
    'مشغّل سباعي|BCD to seven segment|BCD 7 segment sürücü',
    'd0 d1 d2 d3',
    'a b c d e f g',
    (p) => bits([63, 6, 91, 79, 102, 109, 125, 7, 127, 111][word(p, 4)] || 0, 7),
  );
  chip('half_adder', 'HALF ADD', 'نصف جامع|Half adder|Yarım toplayıcı', 'a b', 'sum cy', (p) =>
    bits(p.a + p.b, 2),
  );
  chip('full_adder', 'FULL ADD', 'جامع كامل|Full adder|Tam toplayıcı', 'a b cin', 'sum cy', (p) =>
    bits(p.a + p.b + p.cin, 2),
  );
  chip(
    'adder4',
    'ADD 4',
    'جامع 4 بت|4-bit adder|4 bit toplayıcı',
    'a0 a1 a2 a3 b0 b1 b2 b3 cin',
    's0 s1 s2 s3 cy',
    (p) => bits(word(p, 4, 'a') + word(p, 4, 'b') + p.cin, 5),
  );
  chip(
    'compare2',
    'CMP 2',
    'مقارن رقمي|2-bit comparator|2 bit karşılaştırıcı',
    'a0 a1 b0 b1',
    'lt eq gt',
    (p) => oneHot(1 + Math.sign(word(p, 2, 'a') - word(p, 2, 'b')), 3),
  );
  chip(
    'comparator',
    'COMP',
    'مقارن جهد|Voltage comparator|Gerilim karşılaştırıcı',
    'plus minus',
    'out',
    (p, n, v) => [+(v.plus > v.minus + 1e-6)],
  );
  chip('adc4', 'ADC 4', 'محول تناظري رقمي|4-bit ADC|4 bit ADC', 'vin', 'd0 d1 d2 d3', (p, n, v) =>
    bits(Math.max(0, Math.min(15, Math.floor(16 * v.vin))), 4),
  );
  chip('dac4', 'DAC 4', 'محول رقمي تناظري|4-bit DAC|4 bit DAC', 'd0 d1 d2 d3', 'out', (p) => [
    word(p, 4) / 15,
  ]);
  chip(
    'schmitt',
    'SCHMITT',
    'مشغّل شميت|Schmitt trigger|Schmitt tetikleyici',
    'a',
    'y',
    (p, n, v) => {
      if (v.a >= 0.65) n.q = 1;
      else if (v.a <= 0.35) n.q = 0;
      return [n.q];
    },
    true,
  );
  const latch = (kind, label, name, inputs, transition) =>
    chip(
      kind,
      label,
      name,
      inputs,
      'q nq',
      (p, n) => {
        n.q = p.rst ? 0 : transition(p, n.q, n.edge);
        return [n.q, 1 - n.q];
      },
      true,
    );
  latch('sr_latch', 'SR', 'مزلاج SR|SR latch|SR mandalı', 'set rst', (p, q) => p.set || q);
  latch('d_latch', 'D LATCH', 'مزلاج D|D latch|D mandalı', 'd en rst', (p, q) => (p.en ? p.d : q));
  latch('dff', 'D FF', 'قلّاب D|D flip-flop|D flip-flop', 'd clk rst', (p, q, e) => (e ? p.d : q));
  latch('tff', 'T FF', 'قلّاب T|T flip-flop|T flip-flop', 't clk rst', (p, q, e) => (e ? p.t ^ q : q));
  latch('jkff', 'JK FF', 'قلّاب JK|JK flip-flop|JK flip-flop', 'j k clk rst', (p, q, e) =>
    e ? (q ? 1 - p.k : p.j) : q,
  );
  chip(
    'counter4',
    'BIN 4',
    'عدّاد ثنائي|4-bit counter|4 bit sayaç',
    'clk rst',
    'q0 q1 q2 q3',
    (p, n) => {
      n.q = p.rst ? 0 : (n.q + n.edge) % 16;
      return bits(n.q, 4);
    },
    true,
  );
  chip(
    'decade',
    'DEC 10',
    'عدّاد عشري|Decade counter|Onluk sayaç',
    'clk rst',
    'q0 q1 q2 q3 q4 q5 q6 q7 q8 q9',
    (p, n) => {
      n.q = p.rst ? 0 : (n.q + n.edge) % 10;
      return oneHot(n.q, 10);
    },
    true,
  );
  chip(
    'shift8',
    'SHIFT 8',
    'مسجّل إزاحة|8-bit shift register|8 bit kaydırma',
    'd clk rst',
    'q0 q1 q2 q3 q4 q5 q6 q7',
    (p, n) => {
      n.q = p.rst ? 0 : n.edge ? ((n.q << 1) | p.d) & 255 : n.q;
      return bits(n.q, 8);
    },
    true,
  );
  chip(
    'window_comp',
    'WINDOW',
    'مقارن نافذة|Window comparator|Pencere karşılaştırıcı',
    'lo vin hi',
    'out',
    (p, n, v) => [+(v.lo <= v.vin + 1e-6 && v.vin <= v.hi + 1e-6)],
  );
  chip('half_sub', 'HALF SUB', 'نصف طارح|Half subtractor|Yarım çıkarıcı', 'a b', 'diff br', (p) => [
    p.a ^ p.b,
    +(p.a < p.b),
  ]);
  chip('full_sub', 'FULL SUB', 'طارح كامل|Full subtractor|Tam çıkarıcı', 'a b bin', 'diff br', (p) => [
    p.a ^ p.b ^ p.bin,
    +(p.a < p.b + p.bin),
  ]);
  chip('mul2', 'MUL 2', 'ضارب 2 بت|2-bit multiplier|2 bit çarpıcı', 'a0 a1 b0 b1', 'y0 y1 y2 y3', (p) =>
    bits(word(p, 2, 'a') * word(p, 2, 'b'), 4),
  );
  chip(
    'bin_gray',
    'BIN → GR',
    'ثنائي إلى غراي|Binary to Gray|İkiliden Gray koduna',
    'd0 d1 d2 d3',
    'y0 y1 y2 y3',
    (p) => {
      const x = word(p, 4);
      return bits(x ^ (x >> 1), 4);
    },
  );
  chip(
    'gray_bin',
    'GR → BIN',
    'غراي إلى ثنائي|Gray to binary|Gray kodundan ikiliye',
    'd0 d1 d2 d3',
    'y0 y1 y2 y3',
    (p) => {
      const x = word(p, 4);
      return bits(x ^ (x >> 1) ^ (x >> 2) ^ (x >> 3), 4);
    },
  );
  chip(
    'parity8',
    'PARITY',
    'فاحص التكافؤ|8-bit parity|8 bit eşlik',
    'd0 d1 d2 d3 d4 d5 d6 d7',
    'odd even',
    (p) => {
      const odd = Object.values(p).reduce((a, b) => a ^ b, 0);
      return [odd, 1 - odd];
    },
  );
  chip(
    'updown',
    'UP / DN',
    'عدّاد تصاعدي تنازلي|Up/down counter|İleri geri sayaç',
    'clk down en rst',
    'q0 q1 q2 q3',
    (p, n) => {
      n.q = p.rst ? 0 : (n.q + n.edge * p.en * (p.down ? -1 : 1) + 16) % 16;
      return bits(n.q, 4);
    },
    true,
  );
  chip(
    'register4',
    'REG 4',
    'مسجّل متوازٍ|Parallel register|Paralel yazmaç',
    'd0 d1 d2 d3 clk en rst',
    'q0 q1 q2 q3',
    (p, n) => {
      n.q = p.rst ? 0 : n.edge && p.en ? word(p, 4) : n.q;
      return bits(n.q, 4);
    },
    true,
  );
  function evaluate(type, pins, prev = {}) {
    const spec = specs[type],
      supply = pins.vcc - pins.gnd;
    if (!(supply >= 2)) return { drives: {}, active: false, value: 0, next: {} };
    const v = {},
      p = {},
      drives = {};
    for (const key of spec.inputs) {
      v[key] = ((pins[key] ?? pins.gnd) - pins.gnd) / supply;
      p[key] = +(v[key] >= 0.5);
    }
    const n = { q: prev.q || 0, edge: +!!(!prev.hold && p.clk && !prev.clk) };
    const result = spec.compute(p, n, v);
    spec.outputs.forEach((key, i) => {
      if (result[i] != null) drives[key] = result[i] * supply;
    });
    return {
      drives,
      active: result.some((x) => x > 0),
      value: spec.sequential ? n.q : result.reduce((s, x, i) => s + (x || 0) * (1 << i), 0),
      next: { q: n.q, clk: p.clk || 0 },
    };
  }
  function art(q, id, state = {}) {
    const [w, , pins] = models[q.type],
      { label, outputs } = specs[q.type];
    const rect = (x, y, b, h, r, fill) =>
      '<rect x="' +
      x +
      '" y="' +
      y +
      '" width="' +
      b +
      '" height="' +
      h +
      '" rx="' +
      r +
      '" fill="' +
      fill +
      '"/>';
    const dot = (x, y, r, c) => '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + c + '"/>';
    const gradient = (key, colors, dir) =>
      '<linearGradient id="' +
      id +
      key +
      '" x2="' +
      dir +
      '" y2="' +
      (1 - dir) +
      '">' +
      colors
        .split(' ')
        .map((c, i, a) => '<stop offset="' + i / (a.length - 1) + '" stop-color="#' + c + '"/>')
        .join('') +
      '</linearGradient>';
    const ink = (k) => 'url(#' + id + k + ')';
    const text = (x, y, s, f, c) =>
      '<text direction="ltr" text-anchor="middle" x="' +
      x +
      '" y="' +
      y +
      '" fill="' +
      c +
      '" font-family="Consolas,monospace" font-weight="bold" font-size="' +
      s +
      '">' +
      f +
      '</text>';
    let leads = '',
      silk = '';
    for (const [key, [x, y]] of Object.entries(pins)) {
      const top = y < 45;
      leads +=
        rect(x - 3.1, top ? 2 : 70, 6.2, 18, 1, ink('pin')) +
        rect(x - 3.8, top ? 8 : 71, 7.6, 11, 1, ink('pin'));
      const on = (state.drives?.[key] || 0) > 0.8;
      silk += text(
        x,
        top ? 24 : 71,
        key.length > 3 ? 5 : 6.2,
        key.toUpperCase(),
        key === 'vcc' ? '#ff9a84' : key === 'gnd' ? '#9bccff' : '#ccd2d6',
      );
      if (outputs.includes(key))
        silk +=
          dot(x, 29, 2.1, '#0b0e12') +
          dot(x, 29, 1.5, on ? '#69ffcb' : '#385250') +
          (on ? dot(x, 29, 3.6, '#48ffab30') : '');
    }
    return (
      '<defs>' +
      gradient('pin', '777e86 ccd3d9 f4f6f9 939eaa 6c737d', 1) +
      gradient('case', '58616c 292f38 1e232b 0c1015', 0) +
      gradient('top', '393f48 292f36 262931', 0) +
      '</defs>' +
      leads +
      rect(1, 12, w - 2, 66, 5, '#13161c') +
      rect(2, 12, w - 4, 64, 4, ink('case')) +
      rect(5, 15, w - 10, 58, 3, ink('top')) +
      dot(9, 20, 2, '#15191e') +
      '<path d="M1 37a8 8 0 0 1 0 16" fill="#14181e" stroke="#545965" stroke-width=".9"/>' +
      rect(14, 34, 3, 20, 1, '#6ed5c9') +
      text(w / 2 + 3, 48, 12, label, '#eff2f4') +
      text(w / 2 + 3, 58, 5.8, 'C I R C U I T F L O W', '#8d9aa8') +
      silk
    );
  }
  window.CFLogic = { specs, models, names, art, evaluate };
})();

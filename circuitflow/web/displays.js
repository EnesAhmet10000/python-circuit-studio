// Pixel and segment packages, switch matrix and mechanical encoder. Pitch = 14 units.
(() => {
  'use strict';
  const repeat = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('');
  const row = (names, cx, y) =>
    Object.fromEntries(names.map((name, i) => [name, [cx + 14 * (i - (names.length - 1) / 2), y]]));
  const bus = (prefix, n) => Array.from({ length: n }, (_, i) => prefix + i);
  const models = {
    matrix8: [160, 180, { ...row(bus('r', 8), 80, 3), ...row(bus('c', 8), 80, 177) }, { color: 'red' }],
    bargraph10: [154, 82, { ...row(bus('a', 10), 77, 3), ...row(bus('k', 10), 77, 79) }, {}],
    dual_led: [48, 68, { a: [17, 65], k: [31, 65] }, {}],
    rgb_anode: [60, 76, { a: [23, 73], r: [9, 73], g: [37, 73], b: [51, 73] }, {}],
    seven_anode: [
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
        com: [42, 122],
      },
      { color: 'red' },
    ],
    dual_digit: [
      154,
      126,
      {
        a: [91, 4],
        b: [105, 4],
        c: [91, 122],
        d: [63, 122],
        e: [49, 122],
        f: [63, 4],
        g: [49, 4],
        dp: [105, 122],
        k1: [77, 4],
        k2: [77, 122],
      },
      { color: 'red' },
    ],
    keypad: [160, 202, row([...bus('r', 4), ...bus('c', 4)], 80, 199), { key: -1 }],
    rotary_encoder: [104, 136, row(['com', 'a', 'b', 'sw'], 52, 133), { position: 0, pressed: false }],
  };
  const pixels = {
    ws2812b: [1, 'strip', 122, 68],
    strip8: [8, 'strip', 260, 68],
    strip16: [16, 'strip', 420, 68],
    strip30: [30, 'strip', 600, 68],
    ring12: [12, 'ring', 252, 200],
    ring16: [16, 'ring', 276, 224],
    ring24: [24, 'ring', 312, 260],
    pixel_matrix8: [64, 'matrix', 248, 232],
  };
  for (const [key, [, , w, h]] of Object.entries(pixels))
    models[key] = [
      w,
      h,
      { vcc: [5, h / 2 - 18], din: [5, h / 2], gnd: [5, h / 2 + 18], dout: [w - 5, h / 2] },
      {},
    ];

  const methods = {
    begin: [0],
    show: [0],
    clear: [0],
    numPixels: [0],
    setBrightness: [1],
    getBrightness: [0],
    Color: [3],
    setPixelColor: [2, 4],
    getPixelColor: [1],
    fill: [0, 1, 2, 3],
  };
  function pixelRuntime(board, fail) {
    const devices = new Map(),
      frames = new Map();
    const byte = (x) => Math.trunc(x) & 255;
    const rgb = (r, g, b) => (byte(r) << 16) | (byte(g) << 8) | byte(b);
    const scale = (c, f) => rgb((c >> 16) * f, ((c >> 8) & 255) * f, (c & 255) * f);
    function create(name, [n, p, format = 0x52]) {
      const pin = board.pins[p];
      if (!Number.isInteger(n) || n < 1 || n > 1024) fail('NeoPixel length must be 1 to 1024.');
      if (!Number.isInteger(p) || !pin || board.readonly.includes(pin) || board.adcOnly.includes(pin))
        fail('NeoPixel needs a writable data pin.');
      if (![0x52, 0x06].includes(format)) fail('Use NEO_GRB or NEO_RGB with NEO_KHZ800.');
      devices.set(name, { pin, format, data: new Array(n).fill(0), brightness: 255, ready: false });
    }
    function call(name, method, args) {
      const d = devices.get(name),
        buf = d.data;
      const [a = 0, b = 0, c = 0, e = 0] = args;
      const i = Math.trunc(a);
      const dim = (color) => scale(color & 0xffffff, (d.brightness + 1) / 256);
      switch (method) {
        case 'begin':
          d.ready = true;
          break;
        case 'show':
          if (!d.ready) fail('Call begin() before NeoPixel show().');
          frames.set(
            d.pin,
            buf.map((x) => (d.format === 0x52 ? x : rgb(x >> 8, x >> 16, x))),
          );
          break;
        case 'numPixels':
          return buf.length;
        case 'Color':
          return rgb(a, b, c);
        case 'clear':
          buf.fill(0);
          break;
        case 'setPixelColor':
          if (i >= 0 && i < buf.length) buf[i] = dim(args.length === 2 ? b : rgb(b, c, e));
          break;
        case 'getPixelColor':
          return scale(buf[i] ?? 0, 256 / (d.brightness + 1));
        case 'fill': {
          const start = Math.trunc(b),
            count = Math.trunc(c);
          if (start >= 0 && start < buf.length && count >= 0)
            buf.fill(dim(a), start, count ? start + count : buf.length);
          break;
        }
        case 'getBrightness':
          return d.brightness;
        case 'setBrightness': {
          const target = byte(a);
          if (target !== d.brightness) {
            const factor =
              d.brightness === 0
                ? 0
                : Math.floor((target === 255 ? 65535 : ((target + 1) << 8) - 1) / d.brightness) / 256;
            d.data = buf.map((x) => scale(x, factor));
            d.brightness = target;
          }
          break;
        }
      }
      return 0;
    }
    return {
      create,
      call,
      has: (key) => devices.has(key),
      snapshot: () => Array.from(frames, ([pin, colors]) => ({ pin, colors })),
    };
  }

  // Resolve a directed data chain on the same electrical nets as the solver.
  // An upstream package consumes its pixels before forwarding the remainder.
  function pixelSignals(project, net, controller, frames, values) {
    const sources = new Map(),
      links = new Map();
    const ground = net.find(controller.id + '.GND');
    const blocked = new Set(['GND', '5V', '3V3'].map((k) => net.find(controller.id + '.' + k)));
    function source(key, value) {
      sources.set(key, sources.has(key) ? null : value);
    }
    for (const frame of frames) source(net.find(controller.id + '.' + frame.pin), frame);
    for (const q of project.parts) {
      if (Object.hasOwn(pixels, q.type)) {
        source(net.find(q.id + '.dout'), q);
        blocked.add(net.find(q.id + '.vcc'));
        blocked.add(net.find(q.id + '.gnd'));
      } else if (q.type === 'resistor' && q.props?.ohms <= 1000) {
        const a = net.find(q.id + '.a'),
          b = net.find(q.id + '.b');
        for (const [x, y] of [
          [a, b],
          [b, a],
        ])
          links.set(x, links.has(x) ? null : y);
      }
    }
    return (id, n) => {
      const chain = new Set(),
        rails = [];
      let key = net.find(id + '.din'),
        offset = 0;
      while (!blocked.has(key) && !chain.has(key)) {
        chain.add(key);
        if (!sources.has(key) && links.get(key)) key = links.get(key);
        const driver = sources.get(key);
        if (!driver || blocked.has(key)) break;
        if (driver.colors) {
          const data = driver.colors.slice(offset, offset + n);
          return {
            data,
            valid: () =>
              net.find(id + '.gnd') === ground &&
              rails.every((v) => values.get(v) - values.get(ground) >= 2.7),
          };
        }
        if (net.find(driver.id + '.gnd') !== ground) break;
        rails.push(net.find(driver.id + '.vcc'));
        offset += pixels[driver.type][0];
        key = net.find(driver.id + '.din');
      }
    };
  }
  const palette = {
    metal: 'x 74808b e6ecf2 ffffff b8c5cd 95a2ac d7e0e6 77858e',
    gold: 'x 916327 fde898 fff2b3 e2ad55 925e1f',
    black: 'y 525a63 2c343c 1b2229 13181f',
    knob: 'r 525d69 292f39 141c25 080c11',
    lens: 'r fdfefe dbe5ec ccdae4 93a7b6',
    light: 'r ffffff f1f6fb d7e3ef aaafbf',
    indigo: 'y 8b91ff 706dea 554dc8',
    coral: 'y ff876d f7664b d53a2d',
    navy: 'd 38548f 243a6a 102249',
    pcb: 'd 009eac 017682 005363',
  };
  const lampColors = {
    red: '#ff3347',
    green: '#30f566',
    blue: '#319cff',
    white: '#f5feff',
    yellow: '#ffdb27',
    orange: '#ff8934',
  };
  function art(p, id, state = {}, timeMs = 0) {
    const t = p.type;
    if (!Object.hasOwn(models, t)) return '';
    const [w, h, pins, defaults] = models[t];
    const o = { ...defaults, ...p.props };
    const used = new Set();
    const level = (i) => Math.min(1, Math.max(0, Number(state.segments?.[i]) || 0));
    const lamp = Object.hasOwn(lampColors, o.color) ? lampColors[o.color] : lampColors.red;
    const fade = (opacity, s) => '<g opacity="' + opacity + '">' + s + '</g>';
    let s = '',
      defs = '';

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
    const contacts = (labels = true) =>
      Object.entries(pins)
        .map(([key, [x, y]]) => {
          const up = y < 10;
          return (
            box(x - 2, up ? y - 1 : y - 15, 4, 17, '@metal', 1) +
            (labels ? txt(x, up ? 18 : h - 14, key === 'com' ? '+' : key, 6, '#d0dae0') : '')
          );
        })
        .join('');
    const housing = () =>
      contacts(false) +
      box(2, 11, w - 4, h - 22, '@black', 4, '#12171d') +
      box(5, 14, w - 10, h - 28, '#141920', 3) +
      Object.entries(pins)
        .map(([key, [x, y]]) => txt(x, y < 10 ? 17 : h - 13, key === 'com' ? '+' : key, 6, '#bbc6d2'))
        .join('');
    const panelPins = (labels) =>
      Object.values(pins)
        .map(([x, y], i) =>
          at(
            x,
            y,
            txt(0, -25, labels[i], 6.5) +
              box(-2, -20, 4, 22, '@gold', 0.5) +
              box(-6.9, -22, 13.8, 10, '@black', 1.5) +
              line('M-5 -21H5', '#adbcc67a'),
          ),
        )
        .join('');
    const glow = (key, c) => {
      defs +=
        '<radialGradient id="' +
        id +
        '_' +
        key +
        '"><stop stop-color="' +
        c +
        '"/><stop offset=".45" stop-color="' +
        c +
        '" stop-opacity=".5"/><stop offset="1" stop-color="' +
        c +
        '" stop-opacity="0"/></radialGradient>';
      return 'url(#' + id + '_' + key + ')';
    };
    if (Object.hasOwn(pixels, t)) {
      const [count, kind] = pixels[t],
        cx = w / 2,
        cy = h / 2;
      const ring = kind === 'ring',
        matrix = kind === 'matrix',
        radius = cy - 23;
      s = ring
        ? dot(cx, cy, radius, 'none', '#12212a').replace('/>', ' stroke-width="44"/>') +
          dot(cx, cy, radius + 20, 'none', '#49616a') +
          dot(cx, cy, radius - 20, 'none', '#49616a')
        : box(1, 1, w - 2, h - 2, '@black', 8, '#132027') + box(3, 3, w - 6, h - 6, '#162730', 6);
      if (ring) s += box(1, cy - 26, 36, 52, '#162730', 5) + box(w - 37, cy - 12, 36, 24, '#162730', 5);
      for (const [key, [x, y]] of Object.entries(pins)) {
        s +=
          dot(x, y, 4.3, '@gold', '#a76e2e') +
          dot(x, y, 2, '#272f32') +
          txt(
            key === 'dout' ? x - 14 : x + 13,
            y + 2.6,
            { vcc: 'V+', din: 'IN', dout: 'OUT', gnd: 'G' }[key],
            7,
            '#edf7ff',
          );
      }
      if (ring) {
        s += txt(cx, cy - 4, 'WS2812B', 10, '#447482') + txt(cx, cy + 11, count + ' RGB', 9, '#698897');
      } else {
        s +=
          txt(cx, 12, 'WS2812B  ·  ' + count + ' RGB', 8, '#b7c8d5') +
          txt(cx, h - 6, '0   ▸   DATA   ▸   ' + (count - 1), 7, '#80d6d4');
      }
      const pitch = (w - 66) / count;
      for (let i = 0; i < count; i++) {
        const theta = (i * 2 * Math.PI) / count,
          row = Math.floor(i / 8);
        const x = ring
          ? cx + radius * Math.sin(theta)
          : matrix
            ? cx + 22 * ((i % 8) - 3.5)
            : 33 + (i + 0.5) * pitch;
        const y = ring ? cy - radius * Math.cos(theta) : matrix ? cy + 22 * (row - 3.5) : cy;
        const raw = Number(state.pixels?.[i]) & 0xffffff;
        // Convert linear channel intensity to perceptual brightness for the screen.
        const color =
          '#' +
          [16, 8, 0]
            .map((shift) =>
              Math.round(255 * Math.sqrt(((raw >> shift) & 255) / 255))
                .toString(16)
                .padStart(2, '0'),
            )
            .join('');
        const size = ring || matrix ? 15 : Math.min(19, pitch - 4);
        const light = raw ? dot(0, 0, size * 1.2, glow('p' + i, color)) : '';
        s += at(
          x,
          y,
          box(-size / 2, -size / 2, size, size, '@light', 2, i ? '#97a8b0' : '#ffbf53') +
            dot(0, 0, size * 0.39, raw ? color : '#485663') +
            light +
            dot(-2, -2, 1.5, '#ffffff60') +
            (i === 0 ? path('M-7 -7h5l-5 5Z', '#ffb52d') : ''),
        );
      }
    } else if (t === 'matrix8') {
      const halo = glow('air', lamp);
      s =
        housing() +
        repeat(64, (i) => {
          const v = level(i);
          return at(
            17 + 18 * (i % 8),
            27 + 18 * Math.floor(i / 8),
            dot(0, 0, 7.5, '#06080e', '#343e48') +
              dot(0, 0, 6.4, '@knob') +
              fade(0.18, dot(0, 0, 6.3, lamp)) +
              (v > 0
                ? fade(v, dot(0, 0, 12, halo) + dot(0, 0, 6.4, lamp) + dot(-0.3, -0.3, 3.6, '#ffffff42'))
                : '') +
              line('M-4 -2L-2 -4', '#ffffff50', 1.3),
          );
        });
    } else if (t === 'bargraph10') {
      s =
        housing() +
        repeat(10, (i) => {
          const color = i < 5 ? lampColors.green : i < 8 ? lampColors.yellow : lampColors.red;
          return at(
            14 + i * 14,
            41,
            box(-6, -20, 12, 40, '#050910', 1.8) +
              fade(
                0.23 + 0.77 * level(i),
                box(-5, -19, 10, 38, color, 1) + box(-3, -18, 6, 36, '#ffffff30', 0.7),
              ) +
              line('M-3 -15V-17H3', '#ffffff70', 1),
          );
        });
    } else if (t === 'dual_led' || t === 'rgb_anode') {
      const rgb = t === 'rgb_anode';
      const power = Math.max(level(0), level(1), rgb ? level(2) : 0);
      const c =
        'rgb(' +
        [level(0), level(1), rgb ? level(2) : 0].map((x) => Math.round((x * 255) / (power || 1))).join(',') +
        ')';
      const halo = glow('air', c);
      const scale = rgb ? 1.23 : 0.88;
      const y = rgb ? 49 : 46;
      const leads = Object.entries(pins)
        .map(([pin, [x, bottom]]) => {
          const dx = (w / 2 - x) * 0.32;
          return (
            line('M' + x + ' ' + bottom + 'v-6l' + dx + ' -6V' + y, '#8d969e', 3.2) +
            line('M' + (x - 0.65) + ' ' + (bottom - 0.8) + 'v-5l' + dx + ' -6V' + y, '#dde3ea', 0.9)
          );
        })
        .join('');
      s =
        leads +
        at(
          w / 2,
          y,
          '<g transform="scale(' +
            scale +
            ')">' +
            box(-19, -7, 38, 10, '@lens', 4, '#748391') +
            path('M-16 -5V-23A16 16 0 0 1 16 -23V-5Q0 1 -16 -5Z', '@lens', '#84939c') +
            fade(
              0.42,
              repeat(rgb ? 3 : 2, (i) =>
                box((i - (rgb ? 1 : 0.5)) * 8 - 3, -14, 6, 4, ['#c43746', '#0f985d', '#1674be'][i], 1),
              ),
            ) +
            fade(
              power,
              dot(0, -20, 37, halo) +
                box(-18, -7, 36, 9, c, 4) +
                path('M-16 -5V-23A16 16 0 0 1 16 -23V-5Q0 1 -16 -5Z', c) +
                dot(0, -22, 12, glow('hot', '#fff')),
            ) +
            line('M-13 -22Q-12 -33 -3 -35', '#ffffff90', 2.5) +
            line('M-15 -4Q0 1 15 -4', '#ffffff8c', 1.9) +
            '</g>',
        );
    } else if (t === 'seven_anode' || t === 'dual_digit') {
      const segment = (i, x, y, r = 0) => {
        const v = level(i);
        const face = i % 8 === 7 ? dot(0, 0, 4, lamp) : path('M-18 0L-14 -4H14L18 0L14 4H-14Z', lamp);
        return at(x, y, fade(0.085 + 0.915 * v, face), r);
      };
      s =
        housing() +
        repeat(t === 'dual_digit' ? 2 : 1, (j) => {
          const i = j * 8;
          return at(
            38 + j * 70,
            63,
            segment(i, 0, -40) +
              segment(i + 1, 20, -20, 90) +
              segment(i + 2, 20, 20, 90) +
              segment(i + 3, 0, 40) +
              segment(i + 4, -20, 20, 90) +
              segment(i + 5, -20, -20, 90) +
              segment(i + 6, 0, 0) +
              segment(i + 7, 32, 40),
          );
        });
    } else if (t === 'keypad') {
      s =
        box(2, 5, 156, 178, '#131c37', 8) +
        box(2, 2, 156, 178, '@navy', 8, '#131c37') +
        box(6, 6, 148, 151, 'none', 6, '#a7b5d787') +
        repeat(16, (i) => {
          const label = '123A456B789C*0#D'[i];
          const down = o.key === i;
          const dark = i % 4 === 3 || i === 12 || i === 14;
          const fill = dark ? (i % 4 === 3 ? '@indigo' : '@coral') : '@light';
          return (
            '<g data-key="' +
            i +
            '">' +
            at(
              26 + 36 * (i % 4),
              27 + 37 * Math.floor(i / 4),
              box(-16, -16, 32, 34, '#101a30', 6) +
                box(-15, -15, 30, 32, dark ? '#262357' : '#8190a5', 5) +
                box(-15, down ? -12 : -15, 30, 29, down ? '#ffca42' : fill, 5) +
                line(down ? 'M-10 -10H10' : 'M-10 -13H10', '#ffffff6a', 1) +
                txt(0, down ? 8 : 5, label, 17, dark && !down ? '#fff' : '#18294a'),
            ) +
            '</g>'
          );
        }) +
        panelPins(['R0', 'R1', 'R2', 'R3', 'C0', 'C1', 'C2', 'C3']);
    } else if (t === 'rotary_encoder') {
      s =
        box(2, 5, 100, 115, '#0b4254', 6) +
        box(2, 2, 100, 115, '@pcb', 6, '#064457') +
        box(6, 6, 92, 107, 'none', 4, '#ffffff42') +
        repeat(2, (i) => at(13 + 78 * i, 13, dot(0, 0, 6, '@gold') + dot(0, 0, 4, '#1b3849'))) +
        repeat(24, (i) => at(52, 53, box(-0.85, -46, 1.7, i % 3 ? 3 : 6, '#f7faff', 0.5), 15 * i)) +
        dot(52, 55, 37, '#121a24') +
        dot(52, 53, 37, '@knob') +
        at(
          52,
          53,
          repeat(36, (i) => at(0, 0, box(-1.3, -37, 2.6, 5, '#141a20', 0.8), 10 * i)) +
            dot(0, 0, 30, o.pressed ? '#5bffd2' : '@metal') +
            dot(0, 0, 27, '@black') +
            dot(0, 0, 23, '@knob') +
            box(-2, -31, 4, 18, o.pressed ? '#5affbd' : '#ffcd66', 2) +
            dot(0, 0, 8, 'none', '#ffffff24'),
          o.position * 15,
        ) +
        panelPins(['C', 'A', 'B', 'SW']);
    }
    return '<defs>' + defs + Array.from(used, gradient).join('') + '</defs>' + s;
  }
  window.CFDisplays = { models, art, pixels, methods, pixelRuntime, pixelSignals };
})();

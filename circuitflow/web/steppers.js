// Reduced STEP/DIR carriers and four-channel sink module. See MODELS.md.
(() => {
  const models = {},
    titles = {};
  const axes = { nema14: 200, nema17: 200, nema17_09: 400, nema23: 200, byj48: 2048 };
  const resolutions = {
    a4988: [1, 2, 4, 8, 0, 0, 0, 16],
    drv8825: [1, 2, 4, 8, 16, 32, 32, 32],
    tmc2209: [8, 32, 64, 16],
  };
  const colors = { a4988: '#146e59', drv8825: '#67428e', tmc2209: '#224c7a', uln2003: '#136872' };
  const coils = ['a1', 'a2', 'b1', 'b2'],
    sinks = ['out1', 'out2', 'out3', 'out4'],
    lines = ['in1', 'in2', 'in3', 'in4'];
  const names = {
    nema14: 'NEMA 14',
    nema17: 'NEMA 17',
    nema17_09: 'NEMA 17 0.9°',
    nema23: 'NEMA 23',
    byj48: '28BYJ-48',
  };
  const row = (keys, x, y, dy) => Object.fromEntries(keys.map((p, i) => [p, [x, y + dy * i]]));
  for (const [t, name] of Object.entries(names)) {
    models[t] = [188, 184, row(t === 'byj48' ? ['c1', 'c2', 'c3', 'c4', 'com'] : coils, 4, 44, 24), {}];
    titles[t] = 'محرك خطوات ' + name + '|' + name + ' stepper motor|' + name + ' adım motoru';
  }
  for (const t of Object.keys(colors)) {
    const uni = t === 'uln2003',
      tmc = t === 'tmc2209';
    const inputs = uni
      ? [...lines, 'vcc', 'gnd']
      : [
          'step',
          'dir',
          'en',
          'ms1',
          'ms2',
          ...(tmc ? [] : ['ms3', 'reset', 'sleep']),
          ...(t === 'drv8825' ? [] : ['vdd']),
          'vmot',
          'gnd',
        ];
    models[t] = [
      180,
      220,
      { ...row(inputs, 4, 20, uni ? 33 : 18), ...row(uni ? sinks : coils, 176, 60, 24) },
      {},
    ];
    titles[t] =
      'درايفر ' +
      t.toUpperCase() +
      '|' +
      t.toUpperCase() +
      ' stepper driver|' +
      t.toUpperCase() +
      ' motor sürücüsü';
  }
  const ring = [1, 3, 2, 6, 4, 12, 8, 9];
  function stamp({
    id,
    type,
    node,
    branch,
    measurements,
    write,
    drop,
    amps,
    voltsAt,
    drive,
    clocks,
    controls,
    outputs,
    net,
    controller,
    prev,
    next,
    report,
  }) {
    if (Object.hasOwn(axes, type)) {
      if (type === 'byj48') for (const pin of ['c1', 'c2', 'c3', 'c4']) branch(pin, 'com', 50);
      else {
        branch('a1', 'a2', 12);
        branch('b1', 'b2', 12);
      }
      return;
    }
    const uni = type === 'uln2003',
      power = uni ? 'vcc' : 'vmot',
      out = uni ? sinks : coils;
    const pins = Object.keys(models[type][2]),
      ins = pins.filter((p) => !out.includes(p) && ![power, 'gnd', 'vdd'].includes(p));
    const supply = branch(power, 'gnd', 2400),
      logic = pins.includes('vdd') ? branch('vdd', 'gnd', 10000) : null;
    for (const p of ins) branch(p, 'gnd', 100000);
    const legs = out.map((p) => [uni ? null : branch(power, p, 1e10), branch(p, 'gnd', 1e10)]);
    let state;
    // Capture only after the input network has settled. Play all writes that
    // occurred between samples in order, including pulses that already ended.
    clocks.push(() => {
      const min = { a4988: 8, drv8825: 8.2, tmc2209: 4.75, uln2003: 2 }[type];
      const shared = !controller || net.find(controller.id + '.GND') === node('gnd');
      const powered = drop(supply) >= min && (!logic || drop(logic) >= 2.4) && shared;
      if (!shared) report('Connect the controller and driver grounds.');
      const levels = Object.fromEntries(ins.map((p) => [p, voltsAt(p) - voltsAt('gnd') > 1.6]));
      let high = !!prev.high,
        phase = prev.phase ?? 1,
        delta = 0,
        pulses = prev.pulses ?? 0,
        divisor = 1,
        mask = 0,
        enabled = false;
      function sample() {
        if (uni) {
          mask = lines.reduce((m, p, i) => m + (levels[p] ? 1 << i : 0), 0);
          const index = ring.indexOf(mask);
          enabled = powered && index >= 0;
          if (enabled) {
            const distance = ((index - phase + 12) % 8) - 4;
            if (Math.abs(distance) <= 2) {
              delta += distance / 2;
              pulses += Math.abs(distance) / 2;
            }
            phase = index;
          }
        } else {
          divisor = resolutions[type][+levels.ms1 + 2 * levels.ms2 + (levels.ms3 ? 4 : 0)];
          enabled =
            powered && !levels.en && !!divisor && (type === 'tmc2209' || (levels.reset && levels.sleep));
          if (enabled && levels.step && !high) {
            delta += (levels.dir ? 1 : -1) / divisor;
            pulses++;
          }
          high = levels.step;
        }
      }
      const history = outputs.__steps;
      if (controller && history && history !== prev.history) {
        const mapped = new Map();
        for (const pin of history.pins) {
          const group = net.find(controller.id + '.' + pin);
          if (['GND', '5V', '3V3'].some((p) => net.find(controller.id + '.' + p) === group)) continue;
          const dest = ins.filter((p) => node(p) === group);
          if (!dest.length) continue;
          mapped.set(pin, dest);
          for (const p of dest) levels[p] = (history.start[pin] ?? 0) > 1.6;
        }
        let last;
        for (const [pin, value, us] of history.events) {
          if (!mapped.has(pin)) continue;
          if (uni && last !== undefined && last !== us) sample();
          for (const p of mapped.get(pin)) levels[p] = value;
          if (!uni) sample();
          last = us;
        }
        for (const p of ins) levels[p] = voltsAt(p) - voltsAt('gnd') > 1.6;
      }
      sample();
      if (!divisor) report('Unsupported microstep selection.');
      const steps = (prev.steps ?? 0) + delta;
      if (!uni) mask = [5, 6, 10, 9][((Math.floor(steps) % 4) + 4) % 4];
      state = {
        active: enabled,
        powered,
        steps,
        pulses,
        delta,
        divisor,
        mask: enabled ? mask : 0,
        value: steps,
      };
      next[id] = { phase, steps, pulses, high, history };
    });
    controls.push(() => {
      if (!state) return false;
      let changed = false;
      legs.forEach(([source, sink], i) => {
        const on = !!(state.mask & (1 << i));
        if (source) changed = drive(source, state.active && on ? 32 : 1e10) || changed;
        changed = drive(sink, state.active && (uni ? on : !on) ? (uni ? 3 : 32) : 1e10) || changed;
      });
      return changed;
    });
    measurements.push(() => {
      if (!state) return;
      const current =
        amps(supply) +
        (logic ? amps(logic) : 0) +
        legs.reduce((v, [source, sink]) => v + amps(source ?? sink), 0);
      write(state.value, state.active, current, +state.active, state);
    });
  }
  function finish(parts, states, net, old, next, brightness, currents) {
    const drivers = parts.filter((q) => Object.hasOwn(colors, q.type) && states[q.id]);
    const roots = (q, pins) => pins.map((p) => net.find(q.id + '.' + p));
    for (const motor of parts) {
      if (!Object.hasOwn(axes, motor.type)) continue;
      const { id, type } = motor,
        uni = type === 'byj48';
      const ends = roots(motor, uni ? ['c1', 'c2', 'c3', 'c4', 'com'] : coils);
      let driver = null,
        sign = 1;
      for (const q of drivers) {
        if (uni !== (q.type === 'uln2003')) continue;
        const pins = roots(q, uni ? [...sinks, 'vcc'] : coils);
        if (new Set(ends).size !== pins.length || new Set(pins).size !== pins.length) continue;
        const map = ends.map((p) => pins.indexOf(p));
        if (map.includes(-1)) continue;
        if (uni) {
          if (map[4] !== 4) continue;
          const dir = (map[1] - map[0] + 4) % 4;
          if (dir % 2 === 0 || map.slice(0, 4).some((p, i) => p !== (map[0] + dir * i) % 4)) continue;
          sign = dir === 1 ? 1 : -1;
        } else {
          if ((map[0] ^ map[1]) !== 1) continue;
          sign = (map[0] >= 2 ? -1 : 1) * (map[0] % 2 ? -1 : 1) * (map[2] % 2 ? -1 : 1);
        }
        driver = q;
        break;
      }
      const d = states[driver?.id],
        steps = (old[id]?.steps ?? 0) + sign * (d?.delta ?? 0);
      const angle = ((((steps % axes[type]) + axes[type]) % axes[type]) * 360) / axes[type];
      states[id] = {
        value: angle,
        angle,
        steps,
        active: !!d?.active,
        connected: !!d,
        driver: driver?.id ?? null,
      };
      next[id] = { steps };
      brightness[id] = +!!d?.active;
      currents[id] = Math.abs(currents[id] ?? 0);
    }
  }
  function art(q, id, state = {}) {
    const t = q.type;
    if (!Object.hasOwn(models, t)) return '';
    const [w, h, pins] = models[t],
      axis = Object.hasOwn(axes, t),
      c = colors[t];
    const rect = (x, y, w, h, fill, r = 3) =>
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
      fill +
      '"/>';
    const disc = (x, y, r, f) => '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + f + '"/>';
    const label = (x, y, v, size = 10, fill = '#fff') =>
      '<text x="' +
      x +
      '" y="' +
      y +
      '" font-family="monospace" text-anchor="middle" font-weight="bold" font-size="' +
      size +
      '" fill="' +
      fill +
      '">' +
      v +
      '</text>';
    const metal = 'url(#' + id + 'bevel)';
    let s =
      '<defs><linearGradient id="' +
      id +
      'bevel" x2="1" y2="1"><stop stop-color="#e9f0f5"/><stop offset=".34" stop-color="#acbcc9"/><stop offset=".57" stop-color="#f7fbff"/><stop offset="1" stop-color="#768698"/></linearGradient></defs>';
    if (axis) {
      const angle = state.angle || 0;
      s += rect(14, 5, 170, 176, '#192736', 16) + rect(19, 8, 160, 166, metal, 13);
      for (const x of [31, 167])
        for (const y of [21, 161])
          s += disc(x, y, 8, '#46586b') + disc(x, y, 5, '#192532') + rect(x - 3, y - 1, 6, 2, '#8595a8');
      s +=
        disc(101, 82, 65, '#546377') +
        disc(101, 82, 62, '#162433') +
        disc(101, 82, 46, '#314159') +
        disc(101, 82, 41, metal);
      for (let i = 0; i < 40; i++)
        s +=
          '<g transform="rotate(' +
          9 * i +
          ' 101 82)">' +
          rect(100, 24, 2, i % 5 ? 4 : 9, i % 5 ? '#748599' : '#f4f8fb', 1) +
          '</g>';
      s +=
        '<g class="rotor" transform="rotate(' +
        angle +
        ' 101 82)">' +
        disc(101, 82, 30, '#233549') +
        rect(97, 31, 8, 49, '#ff962f') +
        disc(101, 82, 18, '#0f1825') +
        disc(101, 82, 14, metal) +
        rect(92, 69, 18, 6, '#111e2c') +
        '</g>';
      s +=
        label(101, 121, names[t], 9, '#102034') +
        rect(42, 149, 119, 20, '#101f2b', 5) +
        label(
          101,
          163,
          Number(angle.toFixed(2)) + '° · ' + Number((state.steps || 0).toFixed(2)),
          10,
          state.active ? '#74f7c9' : '#e2ecf5',
        );
    } else {
      s +=
        rect(9, 5, w - 18, h - 8, '#17273b', 9) +
        rect(9, 3, w - 18, h - 9, c, 9) +
        label(97, 27, t.toUpperCase(), 14);
      for (let i = 0; i < 8; i++) s += rect(57, 55 + i * 9, 76, 5, metal, 1);
      s +=
        rect(64, 49, 62, 80, '#101e2c', 6) + rect(67, 51, 56, 74, '#273343', 4) + disc(74, 58, 3, '#818c9e');
      for (let i = 0; i < 6; i++) s += rect(73 + 8 * i, 66, 4, 46, metal, 1);
      for (let i = 0; i < 4; i++)
        s +=
          disc(68 + 18 * i, 147, 7, '#122537') +
          disc(68 + 18 * i, 147, 4, (state.mask >> i) & 1 ? '#ffbf53' : '#546e79');
      s +=
        rect(55, 165, 86, 24, '#0b2332') +
        label(98, 181, t === 'uln2003' ? '× 4' : '1 / ' + (state.divisor ?? resolutions[t][0]), 12) +
        disc(157, 201, 5, state.active ? '#70ffc4' : '#183844');
    }
    for (const [pin, [x, y]] of Object.entries(pins)) {
      const right = x > w / 2;
      s += rect(right ? x - 9 : x - 3, y - 4, 12, 8, '#cc9841', 1) + disc(x, y, 3, '#352c22');
      if (axis) s += rect(13, y - 8, 22, 16, '#13293e');
      s += label(right ? 148 : axis ? 24 : 33, y + 3, pin.toUpperCase(), axis ? 9 : 10);
    }
    return s;
  }
  window.CFSteppers = { isAxis: (type) => Object.hasOwn(axes, type), models, titles, stamp, finish, art };
})();

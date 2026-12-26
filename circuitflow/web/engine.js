/* CircuitFlow educational DC solver and bounded Arduino sketch interpreter.
 * No DOM, dynamic code execution, network or timers. Units: V, A, ohm, ms. */
(function (root) {
  'use strict';
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const num = (v, fallback) => (Number.isFinite(+v) ? +v : fallback);
  const boards = root.CFControllers;
  const fwd = { red: 1.85, yellow: 2, orange: 1.95, green: 2.15, blue: 3, white: 3, violet: 3, purple: 3 };

  // Merge only ideal connections. Conductive elements connect distinct circuit nodes.
  function network() {
    const parent = new Map();
    function find(a) {
      if (!parent.has(a)) parent.set(a, a);
      let n = a;
      while (n !== parent.get(n)) n = parent.get(n);
      while (a !== n) {
        const p = parent.get(a);
        parent.set(a, n);
        a = p;
      }
      return n;
    }
    return {
      find,
      join(a, b) {
        parent.set(find(b), find(a));
      },
      keys: () => parent.keys(),
    };
  }

  // Solve the positive definite reduced nodal system with a Cholesky factor.
  function linear(A, b) {
    const n = b.length;
    for (let i = 0; i < n; i++) {
      for (let j = 0; j <= i; j++) {
        let a = A[i][j];
        for (let k = 0; k < j; k++) a -= A[i][k] * A[j][k];
        A[i][j] = i === j ? Math.sqrt(Math.max(1e-18, a)) : a / A[j][j];
      }
      for (let j = 0; j < i; j++) b[i] -= A[i][j] * b[j];
      b[i] /= A[i][i];
    }
    for (let i = n - 1; i >= 0; i--) {
      for (let j = i + 1; j < n; j++) b[i] -= A[j][i] * b[j];
      b[i] /= A[i][i];
    }
    return b;
  }

  // Each branch follows I = (Va - Vb - E) / R. Diodes additionally block
  // negative current; a small off-state conductance stabilizes floating leads.
  const leak = 1e-10;
  function region(e, dv) {
    if (!e.diode) return 1;
    if (dv <= e.emf) return 0;
    return dv - e.emf >= e.limit * e.r ? 2 : 1;
  }
  function current(e, dv) {
    if (!e.diode) return (dv - e.emf) / e.r;
    return Math.min(Math.max(0, dv - e.emf) / e.r, e.limit) + leak * dv;
  }
  function solveIsland(edges, ground, values) {
    const index = new Map([[ground, -1]]);
    for (const e of edges)
      for (const k of ['a', 'b']) {
        if (!index.has(e[k])) index.set(e[k], index.size - 1);
        e[k + 'i'] = index.get(e[k]);
      }
    const n = index.size - 1;
    if (n > 512) throw new Error('A connected circuit may have at most 512 non-ground nodes.');
    const drop = (e, v) => (v[e.ai] ?? 0) - (v[e.bi] ?? 0);
    const nonlinear = edges.some((e) => e.diode);
    let v = new Float64Array(n);
    if (edges.some((e) => e.emf && !e.diode))
      for (let it = 0; it < 64; it++) {
        const A = Array.from({ length: n }, () => new Float64Array(n));
        const b = new Float64Array(n);
        for (const e of edges) {
          const { ai: i, bi: j } = e;
          if (i === j) continue;
          const state = region(e, drop(e, v));
          const g = (state === 1 ? 1 / e.r : 0) + (e.diode ? leak : 0);
          const source = state === 1 ? e.emf / e.r : state === 2 ? -e.limit : 0;
          if (i >= 0) {
            A[i][i] += g;
            b[i] += source;
          }
          if (j >= 0) {
            A[j][j] += g;
            b[j] -= source;
          }
          if (i >= 0 && j >= 0) {
            A[i][j] -= g;
            A[j][i] -= g;
          }
        }
        const next = linear(A, b);
        if (!nonlinear || !edges.some((e) => e.diode && region(e, drop(e, v)) !== region(e, drop(e, next)))) {
          v = next;
          break;
        }
        // Dampen a Newton step across a change in diode states. The derivative
        // of total branch energy is monotone along this search direction.
        let lo = 0,
          hi = 1;
        for (let k = 0; k < 32; k++) {
          const t = (lo + hi) / 2;
          let slope = 0;
          for (const e of edges) {
            const x = drop(e, v),
              d = drop(e, next) - x;
            slope += current(e, x + t * d) * d;
          }
          if (slope > 0) hi = t;
          else lo = t;
        }
        for (let j = 0; j < n; j++) v[j] += hi * (next[j] - v[j]);
        if (it === 63) throw new Error('DC operating point did not converge. Check the connections.');
      }
    for (const [name, i] of index) values.set(name, v[i] ?? 0);
  }

  // Each five-hole terminal strip and each power rail is an independent conductor.
  const boardStrips = [];
  for (let c = 1; c <= 30; c++)
    for (const rows of ['abcde', 'fghij']) boardStrips.push([...rows].map((row) => row + c));
  for (const rail of ['tp', 'tn', 'bp', 'bn'])
    boardStrips.push(Array.from({ length: 30 }, (_, i) => rail + (i + 1)));
  function connectivity(project) {
    const net = network(),
      grounds = [];
    for (const { from, to } of project.wires) net.join(from, to);
    let reference;
    for (const { type, id } of project.parts) {
      const p = (name) => id + '.' + name;
      if (type === 'breadboard') {
        for (const strip of boardStrips) {
          const first = p(strip[0]);
          for (const name of strip) net.join(first, p(name));
        }
      } else if (type === 'ground') {
        reference ??= p('gnd');
        net.join(reference, p('gnd'));
        grounds.unshift(reference);
      } else if (boards.has(type) && type !== 'uno') {
        net.join(p('GND'), p('GND2'));
        grounds.push(net.find(p('GND')));
      } else if (type === 'uno') {
        net.join(p('GND'), p('GND2'));
        net.join(p('GND'), p('GND3'));
        net.join(p('IOREF'), p('5V'));
        net.join(p('SDA'), p('A4'));
        net.join(p('SCL'), p('A5'));
        net.find(p('VIN'));
        net.find(p('AREF'));
        grounds.push(net.find(p('GND')));
      }
    }
    return { net, grounds };
  }
  function solve(project, outputs = {}, options = {}) {
    const controls = [],
      clocks = [],
      protection = [],
      measurements = [];
    const states = Object.create(null);
    const { memory, timeMs } = options;
    const transient = Number.isFinite(timeMs);
    const dt = transient ? Math.max(1e-6, (timeMs - (memory?.timeMs ?? 0)) * 0.001) : Infinity;
    const old = memory?.devices ?? {};
    const next = Object.create(null);
    const { net, grounds } = connectivity(project),
      islands = network(),
      edges = [],
      values = new Map();
    const currents = Object.create(null),
      volts = Object.create(null),
      brightness = Object.create(null);
    const warnings = new Set();
    const controller = project.parts.find((q) => boards.has(q.type));
    const pixelInput =
      controller && outputs.__pixels?.length
        ? root.CFDisplays.pixelSignals(project, net, controller, outputs.__pixels, values)
        : null;
    const pulses = new Map();
    if (controller && Array.isArray(outputs.__servos)) {
      for (const wave of outputs.__servos) pulses.set(net.find(controller.id + '.' + wave.pin), wave);
    }
    // Auxiliary branches use 10 GΩ for an open contact. Keeping the same
    // matrix topology across control passes prevents artificial node merges.
    function stamp(id, type, p, node, branch, ohms) {
      const open = 1e10;
      const prev = Object.hasOwn(old, id) ? old[id] : {};
      const voltsAt = (pin) => values.get(node(pin)) ?? 0;
      const drop = (edge) => values.get(edge.a) - values.get(edge.b);
      const amps = (edge) => current(edge, drop(edge));
      const clean = (i) => (Math.abs(i) < 1e-8 ? 0 : i);
      const write = (value, active, i, level = +active, extra = {}) => {
        currents[id] = clean(i);
        brightness[id] = clamp(level, 0, 1);
        states[id] = { active: Boolean(active), value, ...extra };
      };
      const report = (message) => warnings.add(id + ': ' + message);
      function drive(edge, r, emf = 0) {
        if (r === edge.r && Math.abs(edge.emf - emf) < 1e-6) return false;
        edge.r = r;
        edge.emf = emf;
        return true;
      }
      function contact(a, b, closed) {
        node(a);
        node(b);
        return closed ? branch(a, b, 0.01) : null;
      }
      // Source current from VCC, sink it through GND, or leave both paths
      // open. An ammeter on the positive rail then includes the output load.
      function outputDriver(pin, resistance) {
        const high = branch('vcc', pin, open);
        const low = branch(pin, 'gnd', open);
        return {
          pin,
          voltage: () => drop(low),
          supply: () => amps(high),
          apply(target, v) {
            const enabled = v >= 2 && Number.isFinite(target);
            const source = enabled && target > 0;
            const changed = source ? drive(high, resistance, Math.max(0, v - target)) : drive(high, open);
            return drive(low, enabled && !source ? resistance : open) || changed;
          },
        };
      }

      if (Object.hasOwn(root.CFDual.models, type))
        return root.CFDual.stamp({
          type,
          p,
          branch,
          outputDriver,
          controls,
          measurements,
          write,
          drop,
          amps,
          clamp,
        });
      if (Object.hasOwn(root.CFSteppers.models, type))
        return root.CFSteppers.stamp({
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
        });
      switch (type) {
        case 'ground':
          measurements.push(() => write(voltsAt('gnd'), true, 0));
          return;
        case 'capacitor':
        case 'electrolytic': {
          const polarized = type === 'electrolytic';
          const farads = Math.max(1e-12, num(p.uf, polarized ? 470 : 100) * 1e-6);
          // Backward Euler companion: I = C (V - V_previous) / dt.
          const cap = branch(
            polarized ? 'pos' : 'a',
            polarized ? 'neg' : 'b',
            dt / farads,
            transient ? num(prev.voltage, 0) : 0,
          );
          measurements.push(() => {
            const v = drop(cap);
            next[id] = { voltage: v };
            if (polarized && v < -0.5) report('Electrolytic capacitor is reverse biased.');
            write(v, Math.abs(v) > 0.01, transient ? amps(cap) : 0, Math.abs(v) / 5);
          });
          return;
        }
        case 'inductor': {
          const impedance = clamp((num(p.mh, 10) * 0.001) / dt, 0, 1e9);
          const coil = branch('a', 'b', ohms(1) + impedance, -impedance * num(prev.current, 0));
          measurements.push(() => {
            const i = amps(coil);
            next[id] = { current: i };
            write(i, !!clean(i), i);
          });
          return;
        }
        case 'ntc':
        case 'ptc':
        case 'fsr':
        case 'flex':
        case 'rheostat': {
          const t = clamp(num(p.celsius, 25), -100, 500);
          const r = {
            ntc: () => ohms(10000) * Math.exp(3950 * (1 / (t + 273.15) - 1 / 298.15)),
            ptc: () => ohms(1000) * (1 + 0.00385 * (t - 25)),
            fsr: () => 20000 / Math.max(0.002, num(p.force, 2)),
            flex: () => 10000 + 30000 * clamp(num(p.angle, 0) / 180, 0, 1),
            rheostat: () => ohms(1000) * clamp(num(p.value, 50) / 100, 0, 1),
          }[type]();
          const element = branch('a', 'b', r);
          measurements.push(() => write(element.r, !!clean(amps(element)), amps(element)));
          return;
        }
        case 'fuse': {
          let blown = !!prev.blown;
          const fuse = branch('a', 'b', blown ? open : ohms(0.05));
          protection.push(() => {
            if (!blown && Math.abs(amps(fuse)) > num(p.rating, 1)) {
              blown = true;
              return drive(fuse, open);
            }
            return false;
          });
          measurements.push(() => {
            next[id] = { blown };
            if (blown) report('Fuse open. Lower the load and restart the simulation.');
            write(amps(fuse), blown, amps(fuse), +blown, { blown });
          });
          return;
        }
        case 'schottky':
        case 'zener':
        case 'photodiode': {
          const forward = branch('a', 'k', 2, type === 'schottky' ? 0.28 : 0.65, true);
          const reverse =
            type === 'zener'
              ? branch('k', 'a', 5, num(p.volts, 5.1), true)
              : type === 'photodiode'
                ? branch('k', 'a', 1e6, -clamp(num(p.lux, 200) * 0.1, 0, 500))
                : null;
          measurements.push(() => {
            const i = amps(forward) - (reverse ? amps(reverse) : 0);
            write(drop(forward), !!clean(i), i);
          });
          return;
        }
        case 'bridge': {
          const pos = [];
          for (const pin of ['ac1', 'ac2']) {
            pos.push(branch(pin, 'pos', 1, 0.65, true));
            branch('neg', pin, 1, 0.65, true);
          }
          measurements.push(() => {
            const v = voltsAt('pos') - voltsAt('neg');
            write(v, v > 0.1, amps(pos[0]) + amps(pos[1]));
          });
          return;
        }
        case 'npn':
        case 'pnp': {
          const npn = type === 'npn';
          const base = npn ? branch('b', 'e', 25, 0.67, true) : branch('e', 'b', 25, 0.67, true);
          const collector = npn ? branch('c', 'e', 1, 0.12, true) : branch('e', 'c', 1, 0.12, true);
          collector.limit = 0;
          let lower, upper;
          controls.push(() => {
            const imax = clamp(clean(amps(base)) * num(p.gain, 100), 0, 10);
            const x = collector.limit;
            const residual = imax - x;
            if (Math.abs(residual) < 1e-8 || (upper && lower && upper.x - lower.x < 1e-8)) {
              lower = upper = undefined;
              return false;
            }
            // Raising Ic in an emitter follower reduces base current. Bracket
            // the zero of gain * Ib - Ic to avoid alternating between cutoff
            // and saturation. Use a secant step if both points conduct.
            if (residual > 0) {
              lower = { x, residual };
              if (upper && x >= upper.x) upper = undefined;
            } else {
              upper = { x, residual };
              if (lower && x <= lower.x) lower = undefined;
            }
            if (lower && upper) {
              const fraction =
                upper.residual <= -upper.x ? 0.5 : lower.residual / (lower.residual - upper.residual);
              collector.limit = lower.x + fraction * (upper.x - lower.x);
            } else collector.limit = imax;
            return true;
          });
          measurements.push(() => write(amps(collector), collector.limit > 0, amps(collector)));
          return;
        }
        case 'nmos':
        case 'pmos': {
          const nmos = type === 'nmos';
          const gate = branch('g', 's', 1e7);
          const channel = branch('d', 's', open);
          const body = nmos ? branch('s', 'd', 2, 0.7, true) : branch('d', 's', 2, 0.7, true);
          controls.push(() =>
            drive(channel, (nmos ? 1 : -1) * drop(gate) >= num(p.threshold, 2) ? 0.08 : open),
          );
          measurements.push(() => {
            const i = amps(channel) + (nmos ? -1 : 1) * amps(body);
            write(i, channel.r < open, i);
          });
          return;
        }
        case 'regulator': {
          const supply = branch('in', 'gnd', 5000);
          const pass = branch('in', 'out', open);
          const bleed = branch('out', 'gnd', 1e6);
          controls.push(() => {
            const vin = drop(supply);
            return vin > 1 ? drive(pass, 0.12, Math.max(1, vin - num(p.volts, 5))) : drive(pass, open);
          });
          measurements.push(() => {
            if (amps(pass) > 1) report('Regulator current above 1 A.');
            write(drop(bleed), pass.r < open, amps(pass));
          });
          return;
        }
        case 'sine':
        case 'triangle':
        case 'sawtooth':
        case 'solar':
        case 'lipo':
        case 'cell':
        case 'generator':
        case 'thermocouple': {
          const lux = clamp(num(p.lux, 50000), 0, 100000);
          const phase = (((timeMs ?? 0) * num(p.hz, 1)) / 1000) % 1;
          const wave = globalThis.CFLab?.waves[type];
          const [r, v] = wave
            ? [50, num(p.offset, 0) + num(p.volts, 4) * wave(phase)]
            : {
                solar: [(20 * 100000) / Math.max(0.001, lux), (6 * Math.log1p(lux / 10)) / Math.log1p(10000)],
                lipo: [0.08, num(p.volts, 3.7)],
                cell: [0.15, num(p.volts, 1.5)],
                generator: [50, phase < num(p.duty, 50) / 100 ? num(p.volts, 5) : 0],
                thermocouple: [5, (num(p.celsius, 100) - 25) * 41e-6],
              }[type];
          grounds.push(node('neg'));
          const source = branch('pos', 'neg', r, clamp(v, -1000, 1000));
          measurements.push(() => {
            if (source.a === source.b && v) report('Short circuit on pos.');
            else if (Math.abs(amps(source)) > 2) report('Source current above 2 A.');
            write(drop(source), Math.abs(drop(source)) > 1e-6, -amps(source));
          });
          return;
        }
        case 'reed':
        case 'tilt':
        case 'limit':
        case 'ncbutton': {
          const closed = type === 'ncbutton' ? !p.closed : !!p.closed;
          const pole = contact('a', 'b', closed);
          measurements.push(() => write(+closed, closed, pole ? amps(pole) : 0));
          return;
        }
        case 'dpdt':
        case 'dip4': {
          const poles = [];
          let mask = 0;
          if (type === 'dip4') {
            for (let i = 1; i <= 4; i++) {
              const on = p['s' + i];
              if (on) mask |= 1 << (i - 1);
              poles.push(contact('a' + i, 'b' + i, on));
            }
          } else {
            mask = +!!p.closed;
            for (const i of [1, 2]) {
              poles.push(contact('com' + i, 'a' + i, !p.closed));
              poles.push(contact('com' + i, 'b' + i, p.closed));
            }
          }
          measurements.push(() =>
            write(
              mask,
              !!mask,
              poles.reduce((s, e) => s + (e ? Math.abs(amps(e)) : 0), 0),
            ),
          );
          return;
        }
        case 'h_bridge': {
          const supply = branch('vcc', 'gnd', 2500);
          const [en, a, b] = ['en', 'a', 'b'].map((k) => branch(k, 'gnd', 1e5));
          const left = outputDriver('out1', 0.25),
            right = outputDriver('out2', 0.25);
          let enabled = false;
          controls.push(() => {
            const v = drop(supply);
            enabled = v >= 2 && drop(en) >= 2;
            const changed = left.apply(enabled ? (drop(a) >= 2 ? v : 0) : null, v);
            return right.apply(enabled ? (drop(b) >= 2 ? v : 0) : null, v) || changed;
          });
          measurements.push(() => {
            const v = left.voltage() - right.voltage(),
              i = amps(supply) + left.supply() + right.supply();
            if (i > 2) report('Source current above 2 A.');
            write(v, enabled && Math.abs(v) > 0.1, i, enabled ? 1 : 0, {
              powered: drop(supply) >= 2,
              enabled,
            });
          });
          return;
        }
        case 'heater': {
          const coil = branch('a', 'b', ohms(25));
          measurements.push(() => {
            const power = drop(coil) * amps(coil);
            write(power, power > 0.001, amps(coil), power / 1.5);
          });
          return;
        }
        case 'solenoid': {
          const rated = num(p.volts, 5),
            coil = branch('pos', 'neg', rated / 0.25);
          measurements.push(() => {
            const pulled = Math.abs(drop(coil)) >= rated * 0.7;
            write(+pulled, pulled, amps(coil));
          });
          return;
        }
        case 'traffic_led': {
          const leds = ['r', 'y', 'g'].map((k, i) => branch(k, 'gnd', 232, [1.85, 2, 2.15][i], true));
          measurements.push(() => {
            const segments = leds.map((e) => clamp(clean(amps(e)) / 0.012, 0, 1));
            const mask = segments.reduce((v, l, i) => (l > 0.01 ? v | (1 << i) : v), 0);
            if (leds.some((e) => amps(e) > 0.02))
              report('LED current above 20 mA. Increase series resistance.');
            write(
              mask,
              !!mask,
              leds.reduce((a, e) => a + amps(e), 0),
              Math.max(...segments),
              { segments },
            );
          });
          return;
        }
        case 'haptic':
        case 'motor':
        case 'fan':
        case 'pump':
        case 'speaker': {
          const [rated, currentAtRated, rpm] = {
            haptic: [3, 0.065, 12000],
            motor: [6, 0.12, 9000],
            fan: [5, 0.1, 3800],
            pump: [12, 0.25, 3000],
            speaker: [1, 1, 0],
          }[type];
          const nominal = Math.max(0.01, num(p.volts, rated));
          const load = branch('pos', 'neg', type === 'speaker' ? ohms(8) : nominal / currentAtRated);
          measurements.push(() => {
            const ratio = drop(load) / nominal;
            const level = clamp((Math.abs(ratio) - 0.1) / 0.9, 0, 1);
            if (type === 'speaker') {
              const power = amps(load) * drop(load);
              write(power, power > 1e-5, amps(load), Math.sqrt(power));
            } else {
              const reverse = ratio < 0 && type !== 'motor' && type !== 'haptic';
              if (reverse && level) report('Supply polarity reversed.');
              else if (level && Math.abs(ratio) > 1.15) report('Voltage exceeds motor rating.');
              const speed = reverse ? 0 : Math.round(Math.sign(ratio) * rpm * level) || 0;
              write(speed, !!speed, amps(load), reverse ? 0 : level);
            }
          });
          return;
        }
        case 'sg90':
        case 'mg996r':
        case 'servo': {
          const power = branch('vcc', 'gnd', 100);
          const signal = branch('sig', 'gnd', 100000);
          measurements.push(() => {
            const wave = pulses.get(node('sig'));
            const powered = drop(power) >= 3;
            const receiving =
              wave &&
              controller &&
              powered &&
              node('gnd') === net.find(controller.id + '.GND') &&
              drop(signal) > 0.01;
            const legacy = type === 'servo' && !wave && powered;
            const degrees = receiving ? wave.angle : legacy ? clamp(drop(signal) / 5, 0, 1) * 180 : 0;
            write(degrees, legacy || !!receiving, amps(power), +(legacy || !!receiving), {
              powered,
              pulseUs: receiving ? wave.servoUs : 0,
            });
          });
          return;
        }
        case 'relay': {
          const rated = num(p.volts, 5);
          const coil = branch('coil1', 'coil2', (rated * rated) / 0.36);
          const no = branch('com', 'no', open);
          const nc = branch('com', 'nc', 0.02);
          controls.push(() => {
            const on = Math.abs(drop(coil)) > 0.7 * rated;
            const changed = drive(no, on ? 0.02 : open);
            return drive(nc, on ? open : 0.02) || changed;
          });
          measurements.push(() => write(drop(coil), no.r < open, amps(coil)));
          return;
        }
        case 'ammeter':
        case 'wattmeter': {
          const shunt = branch('pos', 'neg', 0.01);
          const voltage = type === 'wattmeter' ? branch('vp', 'vn', 1e7) : null;
          measurements.push(() => {
            const i = clean(amps(shunt));
            if (Math.abs(i) > 10) report('Meter current exceeds 10 A. Connect the shunt in series.');
            write(voltage ? i * drop(voltage) : i, !!i, i);
          });
          return;
        }
        case 'scope': {
          const inputs = [branch('a', 'gnd', 1e6), branch('b', 'gnd', 1e6)];
          measurements.push(() => {
            const channels = inputs.map(drop);
            write(
              channels[0],
              channels.some((v) => Math.abs(v) > 1e-6),
              amps(inputs[0]),
              0,
              { channels },
            );
          });
          return;
        }
        case 'logic_probe': {
          const input = branch('sig', 'gnd', 1e6);
          measurements.push(() => {
            const v = drop(input);
            const fraction = v / Math.max(0.001, num(p.volts, 5));
            const level = fraction <= 0.3 ? 'low' : fraction >= 0.7 ? 'high' : 'mid';
            write(v, level === 'high', amps(input), fraction, { level });
          });
          return;
        }
        case 'keypad': {
          const key = Math.trunc(num(p.key, -1));
          for (let i = 0; i < 4; i++) {
            node('r' + i);
            node('c' + i);
          }
          const pressed = key >= 0 && key < 16;
          const pole = pressed ? contact('r' + (key >> 2), 'c' + (key % 4), true) : null;
          measurements.push(() => write(key, pressed, pole ? amps(pole) : 0));
          return;
        }
        case 'rotary_encoder': {
          const position = Math.trunc(num(p.position, 0));
          const phase = [0, 1, 3, 2][position & 3];
          const poles = [
            contact('a', 'com', phase & 1),
            contact('b', 'com', phase & 2),
            contact('sw', 'com', p.pressed),
          ];
          measurements.push(() => {
            const current = poles.reduce((sum, e) => sum + (e ? amps(e) : 0), 0);
            write(position, !!p.pressed, current, +!!p.pressed, { phase });
          });
          return;
        }
        case 'matrix8':
        case 'bargraph10':
        case 'dual_led':
        case 'rgb_anode':
        case 'seven_anode':
        case 'dual_digit':
        case 'sevensegment': {
          const leds = [];
          const emit = (a, k, color = p.color) => leds.push(branch(a, k, 12, num(fwd[color], fwd.red), true));
          const segments = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'dp'];
          if (type === 'matrix8') {
            for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) emit('r' + r, 'c' + c);
          } else if (type === 'bargraph10') {
            for (let i = 0; i < 10; i++) emit('a' + i, 'k' + i, i < 5 ? 'green' : i < 8 ? 'yellow' : 'red');
          } else if (type === 'dual_led') {
            emit('a', 'k', 'red');
            emit('k', 'a', 'green');
          } else if (type === 'rgb_anode') {
            for (const color of ['red', 'green', 'blue']) emit('a', color[0], color);
          } else if (type === 'seven_anode') {
            for (const pin of segments) emit('com', pin);
          } else {
            for (const k of type === 'dual_digit' ? ['k1', 'k2'] : ['k'])
              for (const pin of segments) emit(pin, k);
          }
          measurements.push(() => {
            const segmentCurrents = leds.map(amps);
            const segments = segmentCurrents.map((i) => clamp((i - 1e-7) / 0.012, 0, 1));
            // A 64-bit mask would lose precision in JavaScript and JSON.
            const mask =
              type === 'matrix8'
                ? segments.filter((v) => v > 0.01).length
                : segments.reduce((n, v, j) => n | (+(v > 0.01) << j), 0);
            if (segmentCurrents.some((i) => i > 0.02))
              report('LED current above 20 mA. Increase series resistance.');
            write(
              mask,
              !!mask,
              segmentCurrents.reduce((a, b) => a + b, 0),
              Math.max(...segments),
              { segments },
            );
          });
          return;
        }
        case 'joystick': {
          const axes = ['x', 'y'].map((axis, j) => {
            const w = clamp(num(j ? p.vertical : p.horizontal, 50) / 100, 0, 1);
            const top = branch('vcc', axis, 10000 * (1 - w));
            const bottom = branch(axis, 'gnd', 10000 * w);
            return { top, bottom };
          });
          contact('sw', 'gnd', p.pressed);
          measurements.push(() => {
            const [x, y] = axes.map((axis) => drop(axis.bottom));
            write(x, !!p.pressed, amps(axes[0].top) + amps(axes[1].top), +!!p.pressed, { x, y });
          });
          return;
        }
      }

      if (Object.hasOwn(root.CFDisplays.pixels, type)) {
        const n = root.CFDisplays.pixels[type][0],
          signal = pixelInput?.(id, n);
        const idle = n * 0.001;
        const power = branch('vcc', 'gnd', 5 / idle);
        branch('din', 'gnd', 1e9);
        branch('dout', 'gnd', 1e9);
        const colors = Array.from({ length: n }, (_, i) => signal?.data[i] ?? 0);
        const channels = colors.reduce((sum, c) => sum + (c >> 16) + ((c >> 8) & 255) + (c & 255), 0) / 255;
        if (signal) controls.push(() => drive(power, 5 / (idle + (signal.valid() ? channels * 0.02 : 0))));
        measurements.push(() => {
          const powered = drop(power) >= 2.7;
          const receiving = powered && !!signal?.valid() && signal.data.length > 0;
          const pixels = receiving ? colors : Array(n).fill(0);
          const lit = pixels.filter(Boolean).length;
          write(lit, lit > 0, amps(power), receiving ? channels / (3 * n) : 0, {
            pixels,
            powered,
            receiving,
          });
        });
        return;
      }
      // Powered breakout with decoded channels, no bit-level bus timing.
      if (type === 'pca9685') {
        const supply = branch('vcc', 'gnd', 3000),
          oe = branch('oe', 'gnd', 10000);
        for (const pin of ['sda', 'scl']) branch(pin, 'vcc', 10000);
        const { frequency, duties, widths, sleeping } = root.CFBus.decodePwm(outputs.__drivers?.[id]);
        const enabled = () => drop(supply) >= 2.3 && !sleeping && drop(oe) < 0.3 * drop(supply);
        const outputs16 = duties.map((_, i) => outputDriver('p' + i, 30));
        controls.push(() => {
          const on = enabled(),
            v = drop(supply);
          let changed = false;
          outputs16.forEach((pin, i) => {
            changed = pin.apply(on ? duties[i] * v : null, v) || changed;
            const us = widths[i],
              signal = node(pin.pin);
            if (
              on &&
              frequency >= 40 &&
              frequency <= 70 &&
              us >= 490 &&
              us <= 2510 &&
              controller &&
              node('gnd') === net.find(controller.id + '.GND')
            ) {
              pulses.set(signal, {
                source: id,
                angle: Math.round(clamp((us - 500) * 0.09, 0, 180)),
                servoUs: Math.round(us),
              });
            } else if (pulses.get(signal)?.source === id) pulses.delete(signal);
          });
          return changed;
        });
        measurements.push(() => {
          const powered = drop(supply) >= 2.3,
            on = enabled(),
            quiet = Array(16).fill(0);
          write(
            on ? frequency : 0,
            on,
            amps(supply) + outputs16.reduce((sum, p) => sum + p.supply(), 0),
            +on,
            {
              powered,
              enabled: on,
              frequency,
              sleeping,
              duties: on ? duties : quiet,
              widths: on ? widths : quiet,
            },
          );
        });
        return;
      }
      const hub = root.CFBus.switches[type];
      if (hub) {
        const supply = branch('vcc', 'gnd', 10000);
        for (const k of ['sda', 'scl']) branch(k, 'vcc', 10000);
        const control = outputs.__switches?.[id] ?? hub.reset;
        const mask = root.CFBus.selectedMask(hub, control);
        const edges = [];
        for (let i = 0; i < hub.count; i++) {
          edges.push([branch('sda', 'sd' + i, open), branch('scl', 'sc' + i, open)]);
        }
        controls.push(() => {
          const powered = drop(supply) >= 2;
          let changed = false;
          edges.forEach((pair, i) => {
            for (const edge of pair) changed = drive(edge, powered && mask & (1 << i) ? 4 : open) || changed;
          });
          return changed;
        });
        measurements.push(() => {
          const powered = drop(supply) >= 2;
          write(powered ? mask : 0, powered, amps(supply), +powered, {
            powered,
            mask: powered ? mask : 0,
            control: powered ? control : hub.reset,
          });
        });
        return;
      }
      if (Object.hasOwn(root.CFBus.screens, type)) {
        const power = branch('vcc', 'gnd', type.startsWith('lcd') ? 220 : 470);
        branch('sda', 'vcc', 10000);
        branch('scl', 'vcc', 10000);
        measurements.push(() => {
          const powered = drop(power) >= 2;
          const screen = powered ? outputs.__screens?.[id] : undefined;
          write(0, powered && !!screen?.on, amps(power), +powered, { powered, screen });
        });
        return;
      }
      const smart = root.CFSmart.specs[type];
      if (smart) {
        const supply = branch('vcc', 'gnd', 2500);
        const converter = smart.adc && root.CFSmart.adcReader(smart.adc, p, branch, voltsAt, report);
        const sample = smart.meter && root.CFSmart.meterReader(smart.meter, p, branch, voltsAt, amps, report);
        if (smart.kind === 'spi') branch('cs', 'vcc', 10000);
        branch(smart.signal, smart.triggerUs ? 'gnd' : 'vcc', 10000);
        if (smart.clock) branch(smart.clock, smart.triggerUs ? 'gnd' : 'vcc', 10000);
        measurements.push(() => {
          const powered = drop(supply) >= 2;
          const adc = powered && converter ? converter() : null;
          const channels = adc
            ? adc.channels
            : powered
              ? sample
                ? sample()
                : smart.channels.map((k) => p[k] ?? root.CFSmart.models[type][3][k])
              : [];
          if (type === 'ina228' && powered) {
            const seconds = transient ? Math.max(0, timeMs - (memory?.timeMs ?? timeMs)) / 1000 : 0;
            const energy = (prev.energy ?? 0) + (prev.mw ?? 0) * seconds;
            const charge = (prev.charge ?? 0) + (prev.ma ?? 0) * seconds;
            next[id] = { energy, charge, mw: channels[2], ma: channels[1] };
            channels.push(Number(energy.toFixed(6)), Number(charge.toFixed(6)));
          }
          const echoUs = smart.triggerUs && powered ? outputs.__echoes?.[id] : undefined;
          write(channels[0] ?? 0, powered, amps(supply), +powered, {
            powered,
            channels,
            ...adc,
            ...(adc && outputs.__sent?.[id] ? { transmitted: outputs.__sent[id] } : {}),
            ...(echoUs ? { echoUs } : {}),
            ...(powered && outputs.__packets?.[id] ? { received: outputs.__packets[id] } : {}),
          });
        });
        return;
      }
      // Normalized sensor responses. Digital models use active-high outputs.
      // Analog modules expose the conditioned voltage, not a raw bus protocol.
      const digital = {
        light_gate: 'blocked',
        proximity: 'detected',
        pir: 'motion',
        touch: 'pressed',
        obstacle: 'detected',
        flame: 'detected',
        vibration: 'detected',
        line: 'detected',
      };
      const analog = {
        ph_sensor: (v) => (v * num(p.acidity, 7)) / 14,
        co2: (v) => (v * num(p.carbon, 420)) / 5000,
        conductivity: (v) => (v * num(p.ec, 3)) / 20,
        turbidity: (v) => v * (1 - num(p.ntu, 150) / 1000),
        wind: (v) => (v * num(p.speed, 8)) / 50,
        tmp36: () => 0.5 + 0.01 * num(p.celsius, 25),
        lm35: () => 0.01 * num(p.celsius, 25),
        humidity: (v) => (v * num(p.humidity, 55)) / 100,
        soil: (v) => (v * num(p.moisture, 40)) / 100,
        rain: (v) => (v * num(p.wetness, 20)) / 100,
        gas: (v) => (v * num(p.ppm, 300)) / 1000,
        sound: (v) => (v * num(p.level, 30)) / 100,
        ir_distance: (v) => (v * 5) / Math.max(5, num(p.distance, 30)),
        uv: (v) => (v * num(p.uvindex, 3)) / 12,
        hall: (v) => v * (0.5 + num(p.field, 0) / 200),
        alcohol: (v) => (v * num(p.ppm, 50)) / 1000,
        pressure: (v) => (v * (num(p.pressure, 1013) - 300)) / 800,
        water: (v) => (v * num(p.level, 50)) / 100,
        light: (v) => (v * num(p.lux, 200)) / 1000,
        rotary: (v) => (v * num(p.value, 50)) / 100,
      };
      if (Object.hasOwn(digital, type) || Object.hasOwn(analog, type)) {
        const supply = branch('vcc', 'gnd', 2500);
        const binary = Object.hasOwn(digital, type);
        const output = outputDriver('out', binary ? 25 : 100);
        controls.push(() => {
          const v = drop(supply);
          const target = binary ? (p[digital[type]] ? v : 0) : analog[type](v);
          return output.apply(target, v);
        });
        measurements.push(() => {
          const enabled = drop(supply) >= 2;
          const v = enabled ? output.voltage() : 0;
          const active = enabled && (!binary || !!p[digital[type]]);
          write(
            v,
            active,
            amps(supply) + output.supply(),
            binary ? +active : enabled ? v / drop(supply) : 0,
            { powered: enabled },
          );
        });
        return;
      }

      const logic = globalThis.CFLogic;
      if (logic && Object.hasOwn(logic.specs, type)) {
        const spec = logic.specs[type];
        const supply = branch('vcc', 'gnd', 5000);
        for (const input of spec.inputs) branch(input, 'gnd', 1e6);
        const drivers = spec.outputs.map((pin) => outputDriver(pin, 25));
        const allPins = ['vcc', 'gnd', ...spec.inputs, ...spec.outputs];
        let response = {};
        const readPins = () => Object.fromEntries(allPins.map((pin) => [pin, voltsAt(pin)]));
        const clocked = spec.inputs.includes('clk');
        let sampled;
        if (clocked)
          clocks.push(() => {
            sampled = logic.evaluate(type, readPins(), prev).next;
          });
        controls.push(() => {
          const v = drop(supply);
          const inputState = clocked ? { ...(sampled ?? prev), hold: true, clk: 1 } : prev;
          response = v >= 2 ? logic.evaluate(type, readPins(), inputState) : { drives: {} };
          let changed = false;
          for (const output of drivers) if (output.apply(response.drives[output.pin], v)) changed = true;
          return changed;
        });
        measurements.push(() => {
          next[id] = drop(supply) >= 2 ? (sampled ?? response.next ?? {}) : {};
          const supplied = drivers.reduce((s, output) => s + output.supply(), amps(supply));
          write(response.value ?? 0, !!response.active, supplied, +!!response.active, {
            drives: response.drives,
            powered: drop(supply) >= 2,
          });
        });
        return;
      }
      warnings.add(id + ': ' + type + ' has no simulation model.');
    }
    for (const { id, type, props = {} } of project.parts) {
      const node = (pin) => net.find(id + '.' + pin);
      function branch(first, second, r, emf = 0, diode = false) {
        const a = node(first),
          b = node(second);
        islands.join(a, b);
        const edge = { id, type, a, b, r: clamp(r, 1e-4, 1e10), emf, diode, first, limit: Infinity };
        edges.push(edge);
        return edge;
      }
      currents[id] = 0;
      if (boards.has(type)) {
        const board = boards.profiles[type];
        if (board.volts === 5) branch('5V', 'GND', 0.02, 5);
        branch('3V3', 'GND', 0.02, 3.3);
        branch('RESET', board.rail, 10000);
        for (const pin of Object.values(board.pins)) {
          node(pin);
          if (board.readonly.includes(pin) || board.adcOnly.includes(pin)) continue;
          if (Number.isFinite(outputs[pin])) branch(pin, 'GND', 20, clamp(outputs[pin], 0, board.volts));
          else if (outputs.__pullups instanceof Set && outputs.__pullups.has(pin))
            branch(pin, 'GND', 30000, board.volts);
        }
        states[id] = { powered: true };
        continue;
      }
      const ohms = (def) => Math.max(0, num(props.ohms, def));
      switch (type) {
        case 'battery':
          grounds.push(node('neg'));
          branch('pos', 'neg', 0.01, clamp(num(props.volts, 9), -1000, 1000));
          break;
        case 'resistor':
          branch('a', 'b', ohms(220));
          break;
        case 'lamp':
          branch('a', 'b', ohms(100));
          break;
        case 'ldr':
          branch('a', 'b', clamp(10000 * (10 / Math.max(0.01, num(props.lux, 200))) ** 0.7, 50, 2e6));
          break;
        case 'slider':
        case 'pot': {
          const w = clamp(num(props.value, 50), 0, 100) / 100;
          branch('a', 'w', ohms(10000) * (1 - w));
          branch('w', 'b', ohms(10000) * w);
          break;
        }
        case 'switch':
        case 'button':
          node('a');
          node('b');
          if (props.closed) branch('a', 'b', 0.001);
          break;
        case 'led':
        case 'diode':
          branch(
            'a',
            'k',
            type === 'led' ? 12 : 2,
            type === 'led' ? num(fwd[props.color], fwd.red) : 0.65,
            true,
          );
          break;
        case 'buzzer':
          branch('pos', 'neg', ohms(150));
          break;
        case 'meter':
          branch('pos', 'neg', 1e7);
          break;
        case 'breadboard':
          break;
        default:
          stamp(id, type, props, node, branch, ohms);
      }
    }
    const refs = new Map(),
      groups = new Map();
    for (const pin of grounds) {
      const group = islands.find(net.find(pin));
      if (!refs.has(group)) refs.set(group, net.find(pin));
    }
    for (const e of edges) {
      const group = islands.find(e.a);
      if (!groups.has(group)) groups.set(group, []);
      groups.get(group).push(e);
    }
    // Evaluate controlled devices only after a complete network solve. Reuse
    // topology and stop iterating as soon as the drive states stop changing.
    for (let pass = 0; ; pass++) {
      for (const [group, es] of groups) solveIsland(es, refs.get(group) ?? es[0].b, values);
      if (!controls.length && !protection.length) break;
      if (pass >= 32) {
        warnings.add('Controlled outputs did not settle. Check for feedback or a weak supply.');
        break;
      }
      let changed = false;
      for (const update of controls) if (update()) changed = true;
      // Evaluate fuses against actual settled currents, not the initial
      // unpowered contact configuration of a relay or gate.
      if (!changed) for (const update of protection) if (update()) changed = true;
      // Sample the same settled network for every clocked device, then
      // propagate the new outputs without sampling the same edge again.
      if (!changed && clocks.length) {
        for (const capture of clocks) capture();
        clocks.length = 0;
        continue;
      }
      if (!changed) break;
    }
    for (const pin of net.keys()) volts[pin] = values.get(net.find(pin)) ?? 0;
    for (const e of edges) {
      const dv = values.get(e.a) - values.get(e.b);
      const i = current(e, dv),
        abs = Math.abs(i);
      const { id, type, first } = e;
      const warn = (msg) => warnings.add(id + ': ' + msg);
      if (boards.has(type) || type === 'battery') {
        if (e.emf) currents[id] -= i;
        const gpio = boards.has(type) && /^(?:[AD]|GPIO)\d/.test(first);
        if (e.a === e.b && e.emf) warn('Short circuit on ' + first + '.');
        else if (abs > (gpio ? 0.04 : type === 'battery' ? 2 : 0.5))
          warn('Overcurrent on ' + first + '. Check for a short circuit.');
      } else if ((type !== 'pot' && type !== 'slider') || first === 'a') currents[id] = abs < 1e-8 ? 0 : i;
      if (type === 'led') {
        brightness[id] = clamp((i - 1e-7) / 0.012, 0, 1);
        if (i > 0.02) warn('LED current above 20 mA. Increase series resistance.');
        if (dv < -5.01) warn('LED reverse voltage exceeds 5 V.');
      }
      if (type === 'lamp') brightness[id] = clamp(Math.abs(dv) / 5, 0, 1);
      if (type === 'buzzer') brightness[id] = clamp((dv - 1) / 2, 0, 1);
      if (type === 'resistor' && i * dv > 0.25) warn('Power above 0.25 W.');
    }
    for (const measure of measurements) measure();
    root.CFSteppers.finish(project.parts, states, net, old, next, brightness, currents);
    // Mechanical links are resolved after all electrical measurements, independent of drawing order.
    for (const { id, type, props } of project.parts) {
      const spec = root.CFSmart.specs[type]?.encoder,
        state = states[id];
      if (!spec || !state?.powered) continue;
      if (props.shaftId) {
        const motor = project.parts.find((q) => q.id === props.shaftId),
          source = states[props.shaftId];
        const attached =
          motor &&
          source &&
          (root.CFSteppers.isAxis(motor.type) || ['servo', 'sg90', 'mg996r'].includes(motor.type));
        if (!attached) {
          warnings.add(id + ': No shaft at ' + props.shaftId + '.');
          state.active = false;
          state.channels = [];
          state.value = 0;
          continue;
        }
        state.value = state.channels[0] = source.value;
      }
      state.raw = Math.floor((state.value * 2 ** spec.bits) / 360);
    }
    if (memory) {
      memory.devices = next;
      memory.timeMs = transient ? timeMs : 0;
    }
    return { volts, currents, brightness, states, warnings: [...warnings] };
  }

  // Small Arduino-language interpreter. The input becomes bounded instruction
  // and expression trees. No supplied strings are run by the JavaScript engine.
  function tokenize(source) {
    if (typeof source !== 'string' || source.length > 64000)
      throw new Error('Sketch must be less than 64 kB.');
    source = source.replace(
      /^[ \t]*#\s*include[ \t]*[<"](?:Adafruit_NeoPixel|Adafruit_PWMServoDriver|Stepper|Wire|LiquidCrystal_I2C|Adafruit_GFX|Adafruit_SSD1306|Adafruit_BME280|Adafruit_BMP280|Adafruit_Sensor|DHT|Servo|ESP32Servo|SPI|SoftwareSerial|HardwareSerial)\.h[>"][ \t]*/gm,
      '',
    );
    source = source.replace(
      /^[ \t]*#define[ \t]+([A-Za-z_]\w*)[ \t]+([^\r\n/]+)(?=\/\/|[\r\n]|$)/gm,
      'const int $1=$2;',
    );
    const lex =
      /\s+|\/\/[^\n]*|\/\*[\s\S]*?\*\/|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])'|0x[\da-fA-F]+|\d+(?:\.\d*)?(?:[uU][lL]?|[fFlL])?|[A-Za-z_]\w*|==|!=|<<|>>|<=|>=|&&|\|\||\+\+|--|\+=|-=|\*=|\/=|[(){}\[\].,;!~+\-*/%=<>?:&|^]/y;
    const tokens = [];
    let line = 1,
      pos = 0;
    while (pos < source.length) {
      const m = lex.exec(source);
      if (!m) throw new Error('Line ' + line + ': unexpected character ' + source[pos] + '.');
      const s = m[0];
      if (!/^(?:\s|\/\/|\/\*)/.test(s)) tokens.push({ s, line });
      line += s.split('\n').length - 1;
      pos = lex.lastIndex;
    }
    return [...tokens, { s: '<end>', line }];
  }

  const priority = new Map(
    Object.entries({
      '||': 1,
      '&&': 2,
      '|': 3,
      '^': 4,
      '&': 5,
      '==': 6,
      '!=': 6,
      '<': 7,
      '<=': 7,
      '>': 7,
      '>=': 7,
      '<<': 8,
      '>>': 8,
      '+': 9,
      '-': 9,
      '*': 10,
      '/': 10,
      '%': 10,
    }),
  );
  const arity = new Map(
    Object.entries({
      pinMode: 2,
      digitalWrite: 2,
      analogWrite: 2,
      tone: 2,
      noTone: 1,
      digitalRead: 1,
      analogRead: 1,
      sensorRead: 2,
      millis: 0,
      micros: 0,
      'Serial.begin': 1,
      'Serial.available': 0,
      'Serial.read': 0,
      'Serial.peek': 0,
      'Serial.write': 1,
      'Serial.readStringUntil': 1,
      'Serial.parseInt': 0,
      'Serial.flush': 0,
      'Serial.print': 1,
      'Serial.println': 1,
      map: 5,
      constrain: 3,
      min: 2,
      max: 2,
      abs: 1,
      sqrt: 1,
      sq: 1,
      atan2: 2,
      atan: 1,
      asin: 1,
      acos: 1,
      sin: 1,
      cos: 1,
      tan: 1,
      degrees: 1,
      radians: 1,
      round: 1,
      int16_t: 1,
      uint16_t: 1,
      int: 1,
      float: 1,
      delay: 1,
      delayMicroseconds: 1,
      pulseIn: 2,
      pulseInLong: 2,
    }),
  );
  const types = new Set([
    'int',
    'long',
    'byte',
    'bool',
    'boolean',
    'float',
    'double',
    'char',
    'short',
    'uint8_t',
    'int16_t',
    'uint16_t',
    'uint32_t',
    'String',
  ]);
  const boardConstants = (board) =>
    new Map(
      Object.entries({
        PI: Math.PI,
        TWO_PI: 2 * Math.PI,
        HALF_PI: Math.PI / 2,
        DEG_TO_RAD: Math.PI / 180,
        RAD_TO_DEG: 180 / Math.PI,
        HIGH: 1,
        LOW: 0,
        true: 1,
        false: 0,
        ...(board.led == null ? {} : { LED_BUILTIN: board.led }),
        SERIAL_8N1: 0x800001c,
        ...(root.CFPorts.defaults(board)
          ? Object.fromEntries(
              ['SCK', 'MISO', 'MOSI', 'SS'].map((key, i) => [key, root.CFPorts.defaults(board)[i]]),
            )
          : {}),
        NEO_GRB: 0x52,
        NEO_RGB: 0x06,
        NEO_KHZ800: 0,
        SSD1306_SWITCHCAPVCC: 2,
        SSD1306_WHITE: 1,
        SSD1306_BLACK: 0,
        WHITE: 1,
        BLACK: 0,
        DHT11: 11,
        DHT22: 22,
        HEX: 16,
        DEC: 10,
        BIN: 2,
        ...(board.i2c ? { SDA: board.numbers[board.i2c[0]], SCL: board.numbers[board.i2c[1]] } : {}),
        INPUT: 0,
        OUTPUT: 1,
        INPUT_PULLUP: 2,
        ...board.numbers,
      }),
    );

  function parse(source, constants) {
    const instances = new Map([
      ['Wire', 'Wire'],
      ['SPI', 'SPI'],
      ['Serial1', 'HardwareSerial'],
      ['Serial2', 'HardwareSerial'],
      ['Serial3', 'HardwareSerial'],
    ]);
    const constructors = {
      ...root.CFBus.constructors,
      Adafruit_NeoPixel: [2, 3],
      Stepper: [5],
      SoftwareSerial: [2],
      HardwareSerial: [1],
    };
    const tokens = tokenize(source),
      instructions = [],
      functions = new Map(),
      calls = [];
    let pos = 0;
    const peek = () => tokens[pos].s;
    const line = () => tokens[pos].line;
    const take = (s) => peek() === s && (++pos, true);
    const fail = (msg) => {
      throw new Error('Line ' + line() + ': ' + msg);
    };
    const expect = (s) => {
      if (!take(s)) fail('Expected "' + s + '", found "' + peek() + '".');
    };
    const ident = () => {
      if (!/^[A-Za-z_]\w*$/.test(peek())) fail('Expected an identifier, found "' + peek() + '".');
      return tokens[pos++].s;
    };
    function datatype() {
      const fixed = take('const');
      take('unsigned');
      if (!types.has(peek())) fail('Unsupported declaration "' + peek() + '".');
      return { type: tokens[pos++].s, fixed };
    }
    function args() {
      expect('(');
      const a = [];
      if (!take(')')) {
        do a.push(expression());
        while (take(','));
        expect(')');
      }
      return a;
    }
    function expression(min = 1) {
      const { s, line: l } = tokens[pos];
      let node;
      if (take('&')) {
        expect('Wire');
        node = { op: 'literal', value: -1000 };
      } else if (take('(')) {
        node = expression();
        expect(')');
      } else if (take('!') || take('-') || take('+') || take('~'))
        node = { op: 'u' + s, r: expression(11), line: l };
      else if (/^\d/.test(s)) {
        pos++;
        node = { op: 'literal', value: Number(s.startsWith('0x') ? s : s.replace(/[uUlLfF]+$/, '')) };
      } else if (s.startsWith("'")) {
        pos++;
        const ch = s.slice(1, -1);
        const code =
          ch.length === 1
            ? ch.charCodeAt(0)
            : { '\\n': 10, '\\r': 13, '\\t': 9, '\\0': 0, '\\\\': 92, "\\'": 39, '\\"': 34 }[ch];
        if (!Number.isInteger(code) || code > 255) fail('Expected a byte character.');
        node = { op: 'literal', value: code };
      } else if (s.startsWith('"')) {
        pos++;
        try {
          node = { op: 'literal', value: JSON.parse(s) };
        } catch {
          fail('Invalid string.');
        }
      } else {
        let name = ident();
        let signatures;
        if ((name === 'Serial' || instances.has(name)) && take('.')) {
          const method = ident();
          if (name !== 'Serial') {
            const api =
              instances.get(name) === 'Adafruit_NeoPixel'
                ? root.CFDisplays.methods
                : instances.get(name) === 'Stepper'
                  ? { setSpeed: [1], step: [1] }
                  : (root.CFPorts.methods[instances.get(name)] ?? root.CFBus.methods[instances.get(name)]);
            if (!Object.hasOwn(api, method)) fail('Unsupported method ' + name + '.' + method + '.');
            signatures = api[method];
          }
          name += '.' + method;
        }
        if (peek() === '(') {
          const a = args();
          if (signatures && !signatures.includes(a.length))
            fail('Incorrect argument count for ' + name + '.');
          if (!signatures && !arity.has(name)) fail('Unsupported function "' + name + '".');
          if (
            !signatures &&
            arity.get(name) !== a.length &&
            !(['Serial.print', 'Serial.println'].includes(name) && a.length === 2) &&
            !(name === 'Serial.println' && !a.length) &&
            !(name === 'sensorRead' && a.length === 4) &&
            !(['tone', 'pulseIn', 'pulseInLong', 'sensorRead'].includes(name) && a.length === 3)
          )
            fail(
              name +
                ' expects ' +
                (name === 'sensorRead'
                  ? '2, 3 or 4'
                  : ['tone', 'pulseIn', 'pulseInLong'].includes(name)
                    ? '2 or 3'
                    : arity.get(name)) +
                ' argument(s).',
            );
          node = { op: 'call', name, args: a, line: l };
        } else node = { op: 'var', name, line: l };
      }
      while (priority.get(peek()) >= min) {
        const op = tokens[pos++].s;
        node = { op, l: node, r: expression(priority.get(op) + 1), line: l };
      }
      if (min === 1 && take('?')) {
        const yes = expression();
        expect(':');
        node = { op: '?', l: node, yes, no: expression(), line: l };
      }
      return node;
    }
    const emit = (op, data = {}) => {
      const inst = { op, line: line(), ...data };
      instructions.push(inst);
      return inst;
    };
    function simple() {
      if (peek() === 'const' || peek() === 'unsigned' || types.has(peek())) {
        const info = datatype();
        do {
          const name = ident();
          if (constants.has(name)) fail('Reserved name ' + name + '.');
          const value = take('=') ? expression() : { op: 'literal', value: 0 };
          emit('declare', { name, ...info, value });
        } while (take(','));
      } else if (
        /^[A-Za-z_]\w*$/.test(peek()) &&
        ['=', '++', '--', '+=', '-=', '*=', '/='].includes(tokens[pos + 1].s)
      ) {
        const name = ident(),
          mode = tokens[pos++].s;
        const value = ['++', '--'].includes(mode) ? { op: 'literal', value: 1 } : expression();
        emit('assign', { name, mode, value });
      } else if (tokens[pos + 1]?.s === '(' && !arity.has(peek())) {
        const name = ident();
        calls.push(emit('invoke', { name, args: args() }));
      } else {
        const value = expression();
        if (value.op !== 'call') fail('Unsupported statement.');
        emit('expr', { value });
      }
    }
    function block() {
      expect('{');
      while (!take('}')) statement();
    }
    function statement() {
      if (take(';')) return;
      if (peek() === '{') {
        block();
        return;
      }
      if (take('if')) {
        expect('(');
        const test = emit('unless', { value: expression() });
        expect(')');
        statement();
        if (take('else')) {
          const end = emit('jump');
          test.to = instructions.length;
          statement();
          end.to = instructions.length;
        } else test.to = instructions.length;
      } else if (take('for') || take('while')) {
        const isFor = tokens[pos - 1].s === 'for';
        expect('(');
        if (isFor) {
          if (peek() !== ';') simple();
          expect(';');
        }
        const check = instructions.length;
        const test = emit('unless', { value: peek() === ';' ? { op: 'literal', value: 1 } : expression() });
        let repeat = check;
        if (isFor) {
          expect(';');
          const start = emit('jump');
          repeat = instructions.length;
          if (peek() !== ')') simple();
          emit('jump', { to: check });
          start.to = instructions.length;
        }
        expect(')');
        statement();
        emit('jump', { to: repeat });
        test.to = instructions.length;
      } else if (take('return')) {
        expect(';');
        emit('return');
      } else {
        simple();
        expect(';');
      }
    }
    while (peek() !== '<end>') {
      if (Object.hasOwn(constructors, peek())) {
        const kind = ident(),
          name = ident();
        if (instances.size > 32 || instances.has(name) || constants.has(name) || name === 'Serial')
          fail('Invalid or duplicate device object.');
        const params = peek() === '(' ? args() : [];
        if (!constructors[kind].includes(params.length)) fail('Check the ' + kind + ' constructor.');
        expect(';');
        instances.set(name, kind);
        emit('construct', { kind, name, params });
      } else if (take('void')) {
        const name = ident();
        if (functions.has(name)) fail('Duplicate function "' + name + '".');
        expect('(');
        const params = [];
        if (peek() !== ')' && !take('void')) {
          do params.push({ ...datatype(), name: ident() });
          while (take(','));
        }
        expect(')');
        const skip = emit('jump');
        functions.set(name, { at: instructions.length, params });
        block();
        emit('return');
        skip.to = instructions.length;
      } else {
        if (!(types.has(peek()) || peek() === 'const' || peek() === 'unsigned'))
          fail('Expected a variable or a void function.');
        simple();
        expect(';');
      }
    }
    if (!functions.has('loop') && !functions.has('setup'))
      throw new Error('Add void setup() or void loop() to the sketch.');
    if (functions.has('setup')) calls.push(emit('invoke', { name: 'setup', args: [] }));
    const loop = instructions.length;
    if (functions.has('loop')) calls.push(emit('invoke', { name: 'loop', args: [] }));
    emit('end');
    for (const c of calls) {
      const fn = functions.get(c.name);
      if (!fn || fn.params.length !== c.args.length)
        throw new Error('Line ' + c.line + ': unknown function or incorrect arguments for ' + c.name + '.');
    }
    return { instructions, functions, loop };
  }

  function compile(source, type = 'uno') {
    const board = boards.profiles[type];
    if (!board) throw Error('Unknown board: ' + type);
    const pins = board.pins,
      supply = board.volts,
      constants = boardConstants(board);
    const { instructions, functions, loop } = parse(source, constants);
    const pixels = root.CFDisplays.pixelRuntime(board, fail);
    const bus = root.CFBus.runtime(board, fail);
    const ports = root.CFPorts.runtime(board, fail),
      monitor = root.CFPorts.monitor(fail);
    const globals = new Map(),
      stack = [],
      modes = new Map(),
      pullups = new Set(),
      pwm = new Map(),
      outputs = {};
    Object.defineProperty(outputs, '__drivers', { value: bus.drivers });
    Object.defineProperty(outputs, '__servos', {
      get: () => [...pwm.values()].filter((w) => w.servoUs !== undefined),
    });
    Object.defineProperty(outputs, '__steps', { get: () => history });
    Object.defineProperty(outputs, '__switches', { value: bus.controls });
    let tone = null,
      observed = 0;
    function expire(at) {
      if (tone && tone.until !== null && at >= tone.until) {
        outputs[tone.pin] = 0;
        tone = null;
      }
    }
    let pc = 0,
      clock = 0,
      pass = 0,
      locals = globals,
      serial = [],
      partial = '',
      inputs = {},
      budget = 0,
      line = 1;
    function fail(msg) {
      throw new Error('Line ' + line + ': ' + msg);
    }
    function tick() {
      if (--budget < 0) fail('Sketch exceeded its step budget. Check for a loop without delay().');
    }
    function variable(name) {
      const item = locals.get(name) ?? globals.get(name);
      if (!item) fail('Unknown variable "' + name + '".');
      return item;
    }
    function valueOfType(type, v) {
      if (type === 'String') return String(v).slice(0, 2048);
      if (!Number.isFinite(v)) fail('Expected a finite number.');
      if (type === 'bool' || type === 'boolean') return +!!v;
      if (type === 'float' || type === 'double') return v;
      if (type === 'int16_t') return (v << 16) >> 16;
      if (type === 'uint16_t') return v & 65535;
      if (type === 'byte' || type === 'uint8_t') return v & 255;
      return Math.trunc(v);
    }
    function voltage(pin) {
      return typeof inputs === 'function' ? inputs(pin, outputs, pullups) : inputs[pin];
    }
    // Keep microsecond timing on the sketch clock. Frames are sampled independently.
    const highSince = new Map(),
      echoes = new Map(),
      recent = new Map(),
      servos = new Map(),
      owners = new Map();
    const nowUs = () => Math.round(clock * 1000);
    const advance = (us) => {
      clock = (nowUs() + us) / 1000;
    };
    function servoCall(servo, method, [a, b, c]) {
      function drive() {
        if (!servo.pin) return;
        const pin = servo.pin,
          us = servo.us;
        modes.set(pin, 1);
        pullups.delete(pin);
        if (tone?.pin === pin) tone = null;
        outputs[pin] = (supply * us) / 20000;
        pwm.set(pin, {
          pin,
          hz: 50,
          duty: us / 20000,
          until: null,
          startedUs: nowUs(),
          servoUs: us,
          angle: Math.round(((us - servo.min) * 180) / (servo.max - servo.min)),
        });
      }
      function detach() {
        if (!servo.pin) return;
        owners.delete(servo.pin);
        pwm.delete(servo.pin);
        outputs[servo.pin] = 0;
        servo.pin = null;
      }
      switch (method) {
        case 'attach': {
          const pin = pins[a];
          if (!Number.isInteger(a) || !pin || board.readonly.includes(pin) || board.adcOnly.includes(pin))
            fail('Servo needs a writable digital pin.');
          if (owners.has(pin) && owners.get(pin) !== servo) fail('Servo pin already in use.');
          const min = b ?? 544,
            max = c ?? 2400;
          if (!Number.isInteger(min) || !Number.isInteger(max) || min < 100 || max > 5000 || max <= min)
            fail('Invalid servo pulse range.');
          detach();
          owners.set(pin, servo);
          Object.assign(servo, { pin, min, max, us: clamp(servo.us, min, max) });
          drive();
          return servo.index;
        }
        case 'detach':
          detach();
          return 0;
        case 'attached':
          return +!!servo.pin;
        case 'read':
          return Math.round(((servo.us - servo.min) * 180) / (servo.max - servo.min));
        case 'readMicroseconds':
          return servo.us;
        case 'write':
        case 'writeMicroseconds':
          if (!Number.isFinite(a)) fail('Expected a servo angle or pulse width.');
          servo.us =
            method === 'write' && a < 544
              ? servo.min + Math.round(((servo.max - servo.min) * clamp(Math.trunc(a), 0, 180)) / 180)
              : clamp(Math.trunc(a), servo.min, servo.max);
          drive();
          return 0;
      }
    }
    function edge(pin, high) {
      if (high) {
        if (!highSince.has(pin)) highSince.set(pin, nowUs());
        return;
      }
      if (!highSince.has(pin)) return;
      const duration = nowUs() - highSince.get(pin);
      highSince.delete(pin);
      if (duration < 2 || !inputs.trigger) return;
      for (const { echoPin, width, id, triggerPin } of inputs.trigger(pin, duration, outputs, pullups)) {
        const start = nowUs() + 200;
        const previous = echoes.get(echoPin);
        if (previous && nowUs() >= previous.start + previous.width) recent.set(previous.id, previous);
        echoes.set(echoPin, { start, width, id, triggerPin });
      }
    }
    function pulse(pin, level, timeout = 1000000) {
      if (![0, 1].includes(level) || !Number.isInteger(timeout) || timeout < 0 || timeout > 4294967295)
        fail('Invalid pulse level or timeout.');
      const start = nowUs();
      let elapsed = Infinity,
        result = 0;
      const echo = echoes.get(pin);
      if (
        level &&
        echo &&
        echo.start >= start &&
        modes.get(pin) !== 1 &&
        inputs.echoConnected?.(pin, echo, outputs, pullups)
      ) {
        elapsed = echo.start - start + echo.width;
        result = echo.width;
      } else if (inputs.sourcePin) {
        const source = inputs.sourcePin(pin);
        const wave = pwm.get(source) ?? (tone?.pin === source ? tone : null);
        if (wave) {
          const period = 1e6 / wave.hz;
          const high = period * wave.duty;
          const offset = (start - (wave.startedUs ?? 0)) % period;
          const untilEdge = level ? period - offset : offset < high ? high - offset : period - offset + high;
          result = Math.round(level ? high : period - high);
          elapsed = Math.round(untilEdge) + result;
          if (wave.until !== null && start + elapsed > wave.until * 1000) elapsed = Infinity;
        }
      }
      advance(Math.min(timeout, elapsed));
      return elapsed <= timeout ? result : 0;
    }
    function printText(text) {
      const lines = text.slice(0, 4096).split('\n');
      for (let i = 0; i < lines.length; i++) {
        if (i) {
          if (serial.length === 100) serial.shift();
          serial.push(partial.replace(/\r$/, ''));
          partial = '';
        }
        partial = (partial + lines[i]).slice(-2048);
      }
    }
    const motors = new Map();
    let travel = null,
      history;
    function turn() {
      const { motor, dir } = travel;
      motor.phase = (motor.phase + dir + 4) % 4;
      const mask = [5, 6, 10, 9][motor.phase];
      motor.pins.forEach((pin, i) => builtin('digitalWrite', [pin, mask & (1 << i) ? 1 : 0]));
      advance(motor.us);
      if (!--travel.remaining) travel = null;
    }
    function builtin(name, args) {
      const [a, b, c, d, e] = args;
      const [instance, method] = name.split('.');
      if (method && motors.has(instance)) {
        const motor = motors.get(instance);
        if (method === 'setSpeed') {
          if (!Number.isFinite(a) || a <= 0) fail('Stepper speed must be positive.');
          motor.us = Math.max(1, Math.round(60000000 / motor.rev / a));
          if (!Number.isSafeInteger(motor.us)) fail('Invalid Stepper speed.');
        } else {
          if (!Number.isSafeInteger(a) || Math.abs(a) > 1000000) fail('Invalid Stepper distance.');
          if (a) travel = { motor, dir: Math.sign(a), remaining: Math.abs(a) };
        }
        return 0;
      }
      if (method && ports.has(instance))
        return ports.call(instance, method, args, clock, inputs, outputs, pullups);
      if (method && pixels.has(instance)) return pixels.call(instance, method, args);
      if (method && servos.has(instance)) return servoCall(servos.get(instance), method, args);
      if (name.includes('.') && !name.startsWith('Serial.'))
        return bus.call(name, args, inputs, outputs, pullups, clock);
      const pin = pins[a];
      if (
        [
          'pinMode',
          'digitalWrite',
          'analogWrite',
          'digitalRead',
          'analogRead',
          'tone',
          'noTone',
          'pulseIn',
          'pulseInLong',
        ].includes(name) &&
        (!Number.isInteger(a) || (!pin && !(name === 'analogRead' && !board.esp && board.adc[a])))
      )
        fail('Invalid pin number ' + a + '.');
      if (
        pin &&
        board.adcOnly.includes(pin) &&
        ['digitalRead', 'digitalWrite', 'pinMode', 'analogWrite', 'tone', 'pulseIn', 'pulseInLong'].includes(
          name,
        )
      )
        fail(pin + ' is analog input only.');
      if (
        pin &&
        board.readonly.includes(pin) &&
        (['digitalWrite', 'analogWrite', 'tone'].includes(name) || (name === 'pinMode' && b !== 0))
      )
        fail(pin + ' is input only.');
      expire(clock);
      if (owners.has(pin) && ['pinMode', 'digitalWrite', 'analogWrite', 'tone', 'noTone'].includes(name))
        fail('Detach the servo before changing its pin.');
      if (['analogWrite', 'tone', 'noTone', 'pinMode'].includes(name)) highSince.delete(pin);
      if (['pinMode', 'digitalWrite', 'analogWrite'].includes(name)) {
        pwm.delete(pin);
        if (tone?.pin === pin) {
          tone = null;
          outputs[pin] = 0;
        }
      }
      switch (name) {
        case 'tone': {
          if (!Number.isFinite(b) || b < 31 || b > 65535)
            fail('tone frequency must be between 31 and 65535 Hz.');
          if (c !== undefined && (!Number.isFinite(c) || c < 0 || c > 4294967295))
            fail('Invalid tone duration.');
          // The Uno model has one tone timer. A second pin waits for noTone or expiry.
          if (tone && tone.pin !== pin) return 0;
          modes.set(pin, 1);
          pwm.delete(pin);
          pullups.delete(pin);
          outputs[pin] = supply / 2;
          const duration = Math.trunc(c || 0);
          tone = {
            pin,
            startedUs: nowUs(),
            hz: Math.trunc(b),
            duty: 0.5,
            until: duration ? clock + duration : null,
          };
          return 0;
        }
        case 'noTone':
          if (tone?.pin === pin) tone = null;
          pwm.delete(pin);
          if (modes.get(pin) === 1) outputs[pin] = 0;
          return 0;
        case 'pinMode':
          if (![0, 1, 2].includes(b)) fail('Expected INPUT, OUTPUT or INPUT_PULLUP.');
          modes.set(pin, b);
          if (b === 2) pullups.add(pin);
          else pullups.delete(pin);
          if (b === 1) outputs[pin] ??= 0;
          else delete outputs[pin];
          return 0;
        case 'digitalWrite':
          if (b) ports.edge(pin);
          if (modes.get(pin) === 1) {
            outputs[pin] = b ? supply : 0;
            history.pins.add(pin);
            history.events.push([pin, !!b, nowUs()]);
            edge(pin, !!b);
          } else if (b) pullups.add(pin);
          else pullups.delete(pin);
          return 0;
        case 'analogWrite':
          modes.set(pin, 1);
          pullups.delete(pin);
          if (!board.pwm.includes(a)) {
            outputs[pin] = b < 128 ? 0 : supply;
            return 0;
          }
          outputs[pin] = (supply * clamp(b, 0, 255)) / 255;
          if (b > 0 && b < 255)
            pwm.set(pin, {
              pin,
              startedUs: nowUs(),
              hz: a === 5 || a === 6 ? 980 : 490,
              duty: b / 255,
              until: null,
            });
          return 0;
        case 'pulseIn':
        case 'pulseInLong':
          return pulse(pin, b, c);
        case 'delayMicroseconds':
          if (!Number.isInteger(a) || a < 0 || a > 4294967295) fail('Invalid microsecond delay.');
          advance(a);
          return 0;
        case 'digitalRead': {
          const echo = echoes.get(pin);
          if (
            echo &&
            nowUs() >= echo.start &&
            nowUs() < echo.start + echo.width &&
            modes.get(pin) !== 1 &&
            inputs.echoConnected?.(pin, echo, outputs, pullups)
          )
            return 1;
          return +((outputs[pin] ?? voltage(pin) ?? (pullups.has(pin) ? supply : 0)) >= supply / 2);
        }
        case 'sensorRead': {
          if (
            !pin ||
            !Number.isInteger(a) ||
            !Number.isInteger(b) ||
            b < 0 ||
            (c !== undefined && (!Number.isInteger(c) || !pins[c]))
          )
            fail('Invalid sensor pin or channel.');
          if (typeof inputs.sensor !== 'function') fail('A wired sensor is required.');
          return inputs.sensor(pin, b, pins[c], outputs, pullups, undefined, d);
        }
        case 'analogRead': {
          const channel = !board.esp && !board.adc.includes(pin) && a < board.adc.length ? board.adc[a] : pin;
          if (!board.adc.includes(channel)) fail('Use analog pins ' + board.adc.join(', ') + '.');
          return Math.round((clamp(voltage(channel) ?? 0, 0, supply) * (2 ** board.bits - 1)) / supply);
        }
        case 'millis':
          return Math.trunc(clock);
        case 'micros':
          return nowUs();
        case 'delay':
          if (!Number.isFinite(a) || a < 0) fail('Invalid delay duration.');
          advance(Math.round(a * 1000));
          return 0;
        case 'Serial.begin':
        case 'Serial.flush':
          return 0;
        case 'Serial.available':
        case 'Serial.read':
        case 'Serial.peek':
        case 'Serial.parseInt':
        case 'Serial.readStringUntil':
          return monitor.read(name, a, clock);
        case 'Serial.write': {
          if (typeof a !== 'string' && (!Number.isInteger(a) || a < 0 || a > 255))
            fail('Serial.write expects one byte or a string.');
          const text = typeof a === 'string' ? a : String.fromCharCode(a);
          printText(text);
          return text.length;
        }
        case 'Serial.print':
        case 'Serial.println':
          printText(
            (typeof a === 'number' && [16, 10, 2].includes(b)
              ? Math.trunc(a).toString(b).toUpperCase()
              : String(a ?? '')) + (name === 'Serial.println' ? '\n' : ''),
          );
          return 0;
        case 'min':
          return Math.min(a, b);
        case 'max':
          return Math.max(a, b);
        case 'int16_t':
        case 'uint16_t':
          return valueOfType(name, a);
        case 'sqrt':
        case 'atan':
        case 'asin':
        case 'acos':
        case 'sin':
        case 'cos':
        case 'tan':
        case 'atan2': {
          const v = name === 'atan2' ? Math.atan2(a, b) : Math[name](a);
          if (!Number.isFinite(v)) fail('Invalid input for ' + name + '.');
          return v;
        }
        case 'round':
          return Math.sign(a) * Math.round(Math.abs(a));
        case 'degrees':
          return (a * 180) / Math.PI;
        case 'radians':
          return (a * Math.PI) / 180;
        case 'sq':
          return a * a;
        case 'abs':
          return Math.abs(a);
        case 'constrain':
          return clamp(a, b, c);
        case 'map':
          return Math.trunc(((a - b) * (e - d)) / (c - b)) + d;
        case 'int':
          return Math.trunc(a);
        case 'float':
          return Number(a);
        default:
          fail('Unsupported function ' + name + '.');
      }
    }
    function binary(op, a, b) {
      switch (op) {
        case '+':
          return typeof a === 'string' || typeof b === 'string' ? (a + b).slice(0, 2048) : a + b;
        case '-':
          return a - b;
        case '*':
          return a * b;
        case '/':
          if (!b) fail('Division by zero.');
          return a / b;
        case '%':
          if (!b) fail('Modulo by zero.');
          return a % b;
        case '<':
          return +(a < b);
        case '>':
          return +(a > b);
        case '<=':
          return +(a <= b);
        case '>=':
          return +(a >= b);
        case '==':
          return +(a === b);
        case '!=':
          return +(a !== b);
        case '<<':
          return a << b;
        case '>>':
          return a >> b;
        case '&':
          return a & b;
        case '|':
          return a | b;
        case '^':
          return a ^ b;
        default:
          fail('Unsupported operator.');
      }
    }
    // Pause nested pulseIn expressions until the echo ends. Reuse completed calls
    // on resume so side effects (e.g. a Wire.read) cannot be replayed.
    const suspended = Symbol('waiting'),
      completed = new Map();
    function read(q) {
      tick();
      if (q.line) line = q.line;
      switch (q.op) {
        case 'literal':
          return q.value;
        case 'var':
          return constants.get(q.name) ?? variable(q.name).value;
        case 'call':
          if (completed.has(q)) return completed.get(q);
          const value = builtin(q.name, q.args.map(read));
          completed.set(q, value);
          if ((q.name === 'pulseIn' || q.name === 'pulseInLong') && clock > observed) throw suspended;
          return value;
        case 'u!':
          return +!read(q.r);
        case 'u-':
          return -read(q.r);
        case 'u+':
          return +read(q.r);
        case 'u~':
          return ~read(q.r);
        case '&&':
          return +(!!read(q.l) && !!read(q.r));
        case '||':
          return +(!!read(q.l) || !!read(q.r));
        case '?':
          return read(q.l) ? read(q.yes) : read(q.no);
        default:
          return binary(q.op, read(q.l), read(q.r));
      }
    }
    function step(nowMs, voltsByPinName = {}) {
      const now = Math.max(0, num(nowMs, 0));
      observed = now;
      inputs = voltsByPinName;
      serial = [];
      history = { start: { ...outputs }, pins: new Set(), events: [] };
      budget = 32000;
      if (pc === loop) clock = now;
      while (clock <= now) {
        tick();
        if (travel) {
          turn();
          if (budget < 1000) return result();
          continue;
        }
        const op = instructions[pc++];
        line = op.line;
        try {
          switch (op.op) {
            case 'construct':
              if (op.kind === 'Adafruit_NeoPixel') pixels.create(op.name, op.params.map(read));
              else if (op.kind === 'Stepper') {
                const [rev, ...axisPins] = op.params.map(read);
                if (!Number.isSafeInteger(rev) || rev <= 0 || new Set(axisPins).size !== 4)
                  fail('Stepper requires a positive revolution count and four distinct pins.');
                for (const pin of axisPins) builtin('pinMode', [pin, 1]);
                motors.set(op.name, { rev, pins: axisPins, phase: 0, us: 10000 });
              } else if (op.kind === 'Servo')
                servos.set(op.name, { pin: null, index: servos.size, us: 1500, min: 544, max: 2400 });
              else if (['HardwareSerial', 'SoftwareSerial'].includes(op.kind))
                ports.create(op.name, op.kind, op.params.map(read));
              else bus.create(op.name, op.kind, op.params.map(read));
              break;
            case 'declare':
              locals.set(op.name, {
                type: op.type,
                fixed: op.fixed,
                value: valueOfType(op.type, read(op.value)),
              });
              break;
            case 'assign': {
              const obj = variable(op.name);
              if (obj.fixed) fail('Cannot assign to constant ' + op.name + '.');
              const x = read(op.value);
              obj.value = valueOfType(obj.type, op.mode === '=' ? x : binary(op.mode[0], obj.value, x));
              break;
            }
            case 'expr':
              read(op.value);
              break;
            case 'unless':
              if (!read(op.value)) pc = op.to;
              break;
            case 'jump':
              pc = op.to;
              break;
            case 'invoke': {
              if (stack.length >= 16) fail('Too many nested function calls.');
              if (op.name === 'loop' && !stack.length) pass = clock;
              const fn = functions.get(op.name),
                vals = op.args.map(read);
              stack.push({ pc, locals });
              pc = fn.at;
              locals = new Map(
                fn.params.map((p, i) => [p.name, { ...p, value: valueOfType(p.type, vals[i]) }]),
              );
              break;
            }
            case 'return': {
              const caller = stack.pop();
              if (!caller) fail('Return outside a function.');
              pc = caller.pc;
              locals = caller.locals;
              break;
            }
            case 'end':
              pc = loop;
              if (clock === pass || !functions.has('loop')) {
                clock = now;
                return result();
              }
              // Limit catch-up work after a background tab is resumed.
              if (budget < 16000) {
                clock = now;
                return result();
              }
              break;
          }
          completed.clear();
        } catch (error) {
          if (error !== suspended) throw error;
          pc--;
          return result();
        }
      }
      return result();
    }
    function result() {
      expire(observed);
      if (typeof inputs.checkSwitchPower === 'function')
        inputs.checkSwitchPower(outputs, pullups, bus.resetSwitch);
      const snapshot = { ...outputs };
      for (const echo of echoes.values())
        if (observed * 1000 >= echo.start + echo.width) recent.set(echo.id, echo);
      Object.defineProperty(snapshot, '__echoes', {
        value: Object.fromEntries(
          [...recent.values()]
            .filter((e) => observed * 1000 >= e.start + e.width && observed * 1000 - e.start <= 1000000)
            .map((e) => [e.id, e.width]),
        ),
      });
      Object.defineProperty(snapshot, '__servos', {
        value: [...pwm.values()].filter((w) => w.servoUs !== undefined),
      });
      Object.defineProperty(snapshot, '__steps', { value: history });
      Object.defineProperty(snapshot, '__sent', { value: ports.sent() });
      Object.defineProperty(snapshot, '__packets', {
        value: { ...ports.snapshot(), ...bus.environmentPackets() },
      });
      Object.defineProperty(snapshot, '__pixels', { value: pixels.snapshot() });
      Object.defineProperty(snapshot, '__drivers', {
        value: Object.fromEntries(Object.entries(bus.drivers).map(([id, regs]) => [id, regs.slice()])),
      });
      Object.defineProperty(snapshot, '__switches', {
        value: Object.assign(Object.create(null), bus.controls),
      });
      Object.defineProperty(snapshot, '__screens', { value: bus.snapshot() });
      Object.defineProperty(snapshot, '__pullups', { value: new Set(pullups) });
      return { outputs: snapshot, serial, partial, signals: [...pwm.values(), ...(tone ? [tone] : [])] };
    }
    return {
      step,
      send: monitor.send,
      clearPartial() {
        partial = '';
      },
    };
  }

  const dynamic = new Set([
    'ina228',
    ...Object.keys(root.CFSteppers.models),
    'capacitor',
    'inductor',
    'electrolytic',
    'generator',
    'sine',
    'sawtooth',
    'triangle',
  ]);
  const isTransient = (q) => dynamic.has(q.type);
  // Solve on the first read and after a pin change. A probe cannot commit
  // capacitor, fuse or sequential state to the next simulation frame.
  function inputReader(net, uno, timeMs, memory) {
    let previous,
      frame,
      count = 0;
    const read = (pin, outputs, pullups) => {
      const key = JSON.stringify([
        outputs,
        [...pullups],
        hubs.length ? outputs.__switches : null,
        devices.length ? outputs.__drivers : null,
        linked ? outputs.__servos : null,
        linked ? outputs.__steps?.events.length : null,
      ]);
      if (key !== previous) {
        if (++count > 64) throw Error('Too many pin changes in one step. Add delay().');
        previous = key;
        frame = solve(
          net,
          {
            ...outputs,
            __pullups: pullups,
            __switches: outputs.__switches,
            __drivers: outputs.__drivers,
            __servos: outputs.__servos,
            __steps: outputs.__steps,
          },
          { timeMs, memory: { ...memory } },
        );
      }
      return frame.volts[uno + '.' + pin];
    };
    let connections;
    // Resolve real wire groups, including breadboard strips, at each trigger.
    const boardType = net.parts.find((q) => q.id === uno)?.type;
    const pins = Object.values(boards.profiles[boardType]?.pins ?? {});
    const ultrasonic = net.parts.filter((q) => root.CFSmart.specs[q.type]?.triggerUs);
    function group(id, pin) {
      connections ??= connectivity(net).net;
      return connections.find(id + '.' + pin);
    }
    const aliases = (pin) => pins.filter((p) => group(uno, p) === group(uno, pin));
    const shorted = (pin) => ['GND', '5V', '3V3'].some((rail) => group(uno, rail) === group(uno, pin));
    read.peripheral = (kind, [rx, tx, mosi], outputs, pullups) => {
      read(rx, outputs, pullups);
      const data = group(uno, rx),
        other = group(uno, tx),
        ground = group(uno, 'GND');
      if (data === other || shorted(rx) || shorted(tx)) return null;
      const candidates = [];
      for (const q of net.parts) {
        const spec = root.CFSmart.specs[q.type],
          state = frame.states[q.id];
        if (!spec || spec.kind !== kind || !state?.powered || group(q.id, 'gnd') !== ground) continue;
        let select;
        if (kind === 'uart') {
          if (group(q.id, 'tx') !== data || outputs[rx] !== undefined) continue;
          if (spec.clock && group(q.id, 'rx') !== other) continue;
        } else {
          if (group(q.id, 'sck') !== data || group(q.id, 'miso') !== other || outputs[tx] !== undefined)
            continue;
          const cs = group(q.id, 'cs');
          if (cs === data || cs === other) continue;
          if (spec.adc) {
            if (!state.channels.length) continue;
            const out = group(uno, mosi);
            if (
              spec.adc.mosi &&
              (group(q.id, 'mosi') !== out || shorted(mosi) || [cs, data, other].includes(out))
            )
              continue;
          }
          select = pins.find((p) => group(uno, p) === cs && outputs[p] === 0);
          if (!select || shorted(select)) continue;
        }
        candidates.push({
          id: q.id,
          type: q.type,
          channels: state.channels,
          differential: state.differential,
          select,
        });
      }
      if (candidates.length > 1) throw Error(kind.toUpperCase() + ' conflict. Select one device per input.');
      return candidates[0] ?? null;
    };
    read.sourcePin = (pin) => {
      if (shorted(pin)) return undefined;
      const sources = aliases(pin).filter((p) => p !== pin);
      return sources.length === 1 ? sources[0] : pin;
    };
    function wired(q, triggerPin, echoPin) {
      const spec = root.CFSmart.specs[q.type];
      const trigger = group(q.id, spec.clock || spec.signal),
        echo = group(q.id, spec.signal);
      return (
        trigger === group(uno, triggerPin) &&
        echo === group(uno, echoPin) &&
        (!spec.clock || trigger !== echo) &&
        group(q.id, 'gnd') === group(uno, 'GND') &&
        !shorted(triggerPin) &&
        !shorted(echoPin) &&
        frame.states[q.id]?.powered
      );
    }
    read.trigger = (triggerPin, duration, outputs, pullups) => {
      if (!ultrasonic.length) return [];
      const matches = [];
      for (const q of ultrasonic) {
        const spec = root.CFSmart.specs[q.type];
        if (group(q.id, spec.clock || spec.signal) !== group(uno, triggerPin) || duration < spec.triggerUs)
          continue;
        read(triggerPin, outputs, pullups);
        for (const echoPin of pins) {
          if (!wired(q, triggerPin, echoPin)) continue;
          if (matches.some((m) => m.echoPin === echoPin))
            throw Error('Multiple ultrasonic sensors share the echo line.');
          const distance = frame.states[q.id].channels[0];
          matches.push({ id: q.id, echoPin, triggerPin, width: Math.round(distance * 5.8) });
        }
      }
      return matches;
    };
    read.echoConnected = (pin, echo, outputs, pullups) => {
      read(pin, outputs, pullups);
      return ultrasonic.some((q) => q.id === echo.id && wired(q, echo.triggerPin, pin));
    };
    const hubs = net.parts.filter((q) => root.CFBus.switches[q.type]);
    const devices = [
      ...hubs,
      ...net.parts.filter((q) => q.type === 'pca9685' || root.CFSmart.specs[q.type]?.imu),
    ];
    const linked = net.parts.some((q) => q.props?.shaftId);
    if (devices.length)
      read.checkSwitchPower = (outputs, pullups, reset) => {
        read('GND', outputs, pullups);
        for (const hub of devices) if (!frame.states[hub.id]?.powered) reset(hub.id);
      };
    // Build a separate logical bus for this transaction. Never merge the physical wiring permanently.
    function liveBus(outputs) {
      connections ??= connectivity(net).net;
      if (!hubs.length) return connections;
      const active = network();
      for (const q of hubs) {
        const spec = root.CFBus.switches[q.type];
        const pin = (k) => connections.find(q.id + '.' + k);
        if (!frame.states[q.id]?.powered || pin('gnd') !== connections.find(uno + '.GND')) continue;
        const mask = root.CFBus.selectedMask(spec, outputs.__switches?.[q.id]);
        for (let i = 0; i < spec.count; i++)
          if (mask & (1 << i)) {
            active.join(pin('sda'), pin('sd' + i));
            active.join(pin('scl'), pin('sc' + i));
          }
      }
      return { find: (key) => active.find(connections.find(key)) };
    }
    read.device = ([data, clk], address, outputs, pullups, scan = false) => {
      read(data, outputs, pullups);
      const busNet = liveBus(outputs);
      const pin = (k) => busNet.find(uno + '.' + k);
      const sda = pin(data),
        scl = pin(clk),
        ground = pin('GND');
      if (
        sda === scl ||
        [ground, pin('5V'), pin('3V3')].some((x) => x === sda || x === scl) ||
        outputs[data] === 0 ||
        outputs[clk] === 0
      )
        throw Error('I2C bus is shorted or held low. Check SDA and SCL.');
      const devices = net.parts.filter((q) => {
        if (!Object.hasOwn(root.CFBus.addresses, q.type) || !frame.states[q.id]?.powered) return false;
        const wire = (k) => busNet.find(q.id + '.' + k);
        return (
          wire('sda') === sda &&
          wire('scl') === scl &&
          wire('gnd') === ground &&
          (q.props.address ?? root.CFBus.addresses[q.type]) === address
        );
      });
      if (devices.length > 1)
        throw Error('I2C address conflict at 0x' + address.toString(16) + '. Choose different addresses.');
      if (!devices.length) {
        if (scan) return null;
        throw Error('I2C device missing at 0x' + address.toString(16) + '. Check sensor power and wiring.');
      }
      const q = devices[0];
      return { id: q.id, type: q.type, channels: frame.states[q.id].channels };
    };
    read.sensor = (pin, channel, clock, outputs, pullups, expected, address) => {
      if (address !== undefined) {
        if (!clock || !Number.isInteger(address) || (address < 8 && address !== 6) || address > 119)
          throw Error('Invalid I2C sensor address.');
        const device = read.device([pin, clock], address, outputs, pullups);
        if (!device.channels || channel >= device.channels.length) throw Error('Invalid sensor channel.');
        return device.channels[channel];
      }
      read(pin, outputs, pullups);
      const busNet = liveBus(outputs);
      const rootPin = (key) => busNet.find(uno + '.' + key);
      const signal = rootPin(pin),
        ground = rootPin('GND');
      if (signal === ground || (clock && [signal, ground].includes(rootPin(clock))))
        throw Error('Sensor lines are shorted.');
      const candidates = net.parts.filter((q) => {
        const spec = root.CFSmart.specs[q.type];
        if (!spec || ['uart', 'spi'].includes(spec.kind) || (expected && q.type !== expected)) return false;
        const wire = (key) => busNet.find(q.id + '.' + key);
        return (
          wire(spec.signal) === signal &&
          wire('gnd') === ground &&
          (spec.clock ? clock && wire(spec.clock) === rootPin(clock) : !clock)
        );
      });
      if (candidates.length !== 1)
        throw Error('Connect one sensor per data pin and check its clock and ground.');
      const state = frame.states[candidates[0].id];
      if (!state?.powered) throw Error('Sensor is not powered.');
      if (channel >= state.channels.length) throw Error('Invalid sensor channel.');
      return state.channels[channel];
    };
    return read;
  }
  root.CFEngine = { boardStrips, connectivity, solve, compile, isTransient, inputReader };
})(typeof window === 'object' ? window : globalThis);

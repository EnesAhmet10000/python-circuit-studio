(function () {
  const models = Object.assign(
    {},
    CFParts.models,
    CFControllers.models,
    CFBus.models,
    CFSteppers.models,
    CFSmart.models,
    CFDual.models,
    window.CFExtra?.models,
    window.CFDiscretes?.models,
    window.CFModules?.models,
    window.CFDisplays?.models,
    window.CFInstruments?.models,
    window.CFLab?.models,
    window.CFLogic?.models,
  );
  for (const t of ['uno', 'breadboard']) models[t][2] = CFBoards.pins(t);
  function normal(p) {
    const { parts, wires, sketch = '' } = p;
    if (
      !Array.isArray(parts) ||
      !Array.isArray(wires) ||
      parts.length > 200 ||
      wires.length > 500 ||
      typeof sketch !== 'string' ||
      sketch.length > 60000
    )
      throw Error('Invalid circuit or size limit (200 parts / 500 wires)');
    if (parts.filter((p) => CFControllers.has(p.type)).length > 1)
      throw Error('Use one programmable board per circuit');
    const ids = new Map(),
      num = (x) => Number.isFinite(x) && Math.abs(x) <= 1e6;

    const endOfManual = parts.reduce(
      (bottom, q) =>
        Number.isFinite(q.y) && Object.hasOwn(models, q.type)
          ? Math.max(bottom, q.y + Math.max(...models[q.type].slice(0, 2)) + 85)
          : bottom,
      0,
    );
    let x = 0,
      y = endOfManual,
      h = 0;
    const out = parts.map((q) => {
      const { type, id, props = {} } = q;
      if (
        typeof id !== 'string' ||
        !/^[a-zA-Z_][a-zA-Z_0-9-]{0,63}$/.test(id) ||
        ids.has(id) ||
        id === 'prototype' ||
        id in Object.prototype
      )
        throw Error('Invalid or duplicate component ID: ' + id);
      if (typeof type !== 'string' || !Object.hasOwn(models, type)) throw Error('Unknown component: ' + type);
      const [w, height, ps, defaults] = models[type];
      ids.set(id, ps);
      const o = { ...defaults, rotation: 0 };
      for (const [k, v] of Object.entries(props)) {
        if (
          !Object.hasOwn(o, k) ||
          typeof v !== typeof o[k] ||
          (typeof v === 'number' && !Number.isFinite(v))
        )
          throw Error(id + ': invalid property ' + k);
        if (k === 'shaftId' && v !== '' && !/^[A-Za-z_][A-Za-z0-9_-]{0,63}$/.test(v))
          throw Error(id + ': invalid shaft ID');
        if (k === 'address' && type === 'mt6701' && v !== 6 && v !== 70)
          throw Error('MT6701 address must be 6 or 70');
        if (k === 'color' && !Object.hasOwn(CFParts.hues, v)) throw Error('Unknown color: ' + v);
        if (k === 'rotation' && v % 90 !== 0) throw Error('Use 90° rotation steps');
        if (
          ['ohms', 'lux', 'volts', 'value'].includes(k) &&
          (v < 0 || v > 1e10 || (k === 'ohms' && !v) || (k === 'value' && v > 100))
        )
          throw Error(id + ': invalid ' + k);
        const bounds = window.CFCatalog?.range(type, k);
        if (bounds && (v < bounds[0] || v > bounds[1]))
          throw Error(id + ': ' + k + ' (' + bounds[0] + ' … ' + bounds[1] + ')');
        if (['key', 'position', 'address', 'gainIndex'].includes(k) && !Number.isInteger(v))
          throw Error(id + ': integer required');
        o[k] = v;
      }
      let px = q.x,
        py = q.y;
      if (px == null && py == null) {
        if (x + w > 980) {
          x = 0;
          y += h + 76;
          h = 0;
        }

        px = x;
        py = y + Math.round((Math.max(132, height) - height) / 2);
        x += w + 92;
        h = Math.max(h, height, 132);
      }
      if (!num(px) || !num(py)) throw Error(id + ': invalid coordinates');
      return { id, type, x: px, y: py, props: o };
    });
    for (const p of out) {
      const tails = p.type === 'rgb' ? ['_r', '_g', '_b'] : p.type === 'spdt' ? ['_a', '_b'] : [];
      for (const tail of tails) if (ids.has(p.id + tail)) throw Error('Reserved internal ID: ' + p.id + tail);
    }

    const links = wires.map(({ from, to, color = '#16a34a', points = [], auto }) => {
      for (const k of [from, to]) {
        let [a, b, ...rest] = String(k).split('.');
        if (typeof k !== 'string' || rest.length || !ids.has(a) || !Object.hasOwn(ids.get(a), b))
          throw Error('Unknown pin: ' + k);
      }
      if (
        from === to ||
        typeof color !== 'string' ||
        !/^#[a-f0-9]{6}$/i.test(color) ||
        !Array.isArray(points) ||
        points.length > 150 ||
        points.some((a) => !Array.isArray(a) || a.length !== 2 || !a.every(num))
      )
        throw Error('Invalid wire: ' + from);
      return { from, to, color, points, ...(typeof auto === 'boolean' ? { auto } : {}) };
    });
    return { parts: out, wires: links, sketch };
  }
  function world(q, xy) {
    const [w, h] = models[q.type];
    let [u, v] = [xy[0] - w / 2, xy[1] - h / 2];
    for (let i = (((q.props.rotation || 0) % 360) + 360) % 360; i > 0; i -= 90) [u, v] = [-v, u];
    return [u + w / 2 + q.x, v + h / 2 + q.y];
  }
  const pins = (q) => Object.entries(models[q.type][2]).map(([k, pt]) => [q.id + '.' + k, world(q, pt)]);
  // Contact coordinates are shared by dragging, hover feedback and simulation.
  // Quantize sub-pixel noise only (e.g. moving a board with decimal coordinates).
  const locationKey = (x, y) => Math.round(x * 1e6) + ',' + Math.round(y * 1e6);
  const mountable = (q) => q.type !== 'breadboard' && !CFControllers.has(q.type);
  function contacts(parts, skip = null) {
    const holes = new Map(),
      placed = new Map(),
      occupied = new Set();
    for (const q of parts)
      if (q.type === 'breadboard') {
        for (const [name, pt] of pins(q)) holes.set(locationKey(...pt), { name, pt, board: q.id });
      }
    if (holes.size)
      for (const q of parts)
        if (mountable(q) && !(skip instanceof Set ? skip.has(q) : q === skip)) {
          for (const [pin, pt] of pins(q)) {
            const contact = holes.get(locationKey(...pt));
            if (contact) {
              placed.set(pin, contact.name);
              occupied.add(contact.name);
            }
          }
        }
    return { holes, placed, occupied };
  }
  function boardLayout(project, skip = null) {
    const { holes, placed, occupied } = contacts(project.parts, skip);
    if (!holes.size) return null;
    const { net } = window.CFEngine.connectivity(project);
    for (const [pin, hole] of placed) net.join(pin, hole);
    const positions = new Map(),
      bins = new Map(),
      groups = new Map(),
      strips = new Map();
    const bin = (x, y) => Math.floor(x / 16) + ',' + Math.floor(y / 16);
    for (const hole of holes.values()) {
      const { name, pt } = hole;
      positions.set(name, pt);
      const cell = bin(...pt);
      if (!bins.has(cell)) bins.set(cell, []);
      bins.get(cell).push(hole);
    }
    for (const w of project.wires)
      for (const name of [w.from, w.to]) if (positions.has(name)) occupied.add(name);
    for (const q of project.parts)
      if (q.type === 'breadboard') {
        for (const strip of window.CFEngine.boardStrips) {
          const names = strip.map((k) => q.id + '.' + k);
          for (const k of names) strips.set(k, names);
          const key = net.find(names[0]);
          if (!groups.has(key)) groups.set(key, []);
          groups.get(key).push(names);
        }
      }
    const contactsAt = (q) =>
      pins(q).map(([pin, pt]) => ({ pin, pt, hole: holes.get(locationKey(...pt))?.name }));
    // Try every nearby pin-to-hole offset. A complete fit wins over a
    // slightly closer position that would leave one or more legs floating.
    function snap(q, radius = 11) {
      if (!mountable(q)) return null;
      const legs = pins(q),
        seen = new Set();
      let best = null;
      for (const [, [x, y]] of legs) {
        for (let i = Math.floor((x - radius) / 16); i <= Math.floor((x + radius) / 16); i++)
          for (let j = Math.floor((y - radius) / 16); j <= Math.floor((y + radius) / 16); j++)
            for (const {
              pt: [hx, hy],
            } of bins.get(i + ',' + j) || []) {
              const dx = hx - x,
                dy = hy - y,
                distance = Math.hypot(dx, dy);
              if (distance > radius) continue;
              const key = locationKey(dx, dy);
              if (seen.has(key)) continue;
              seen.add(key);
              const x0 = Math.round((q.x + dx) * 1e6) / 1e6,
                y0 = Math.round((q.y + dy) * 1e6) / 1e6;
              const hits = contactsAt({ ...q, x: x0, y: y0 });
              const count = hits.filter((h) => h.hole).length;
              const blocked = hits.some((h) => occupied.has(h.hole));
              if (
                !best ||
                count > best.count ||
                (count === best.count &&
                  (distance < best.distance - 1e-6 ||
                    (Math.abs(distance - best.distance) < 1e-6 && !blocked && best.blocked)))
              ) {
                best = { x: x0, y: y0, count, distance, hits, blocked, partial: count < legs.length };
              }
            }
      }
      return best;
    }
    return {
      positions,
      placed,
      occupied,
      strips,
      contactsAt,
      snap,
      connected: (k) => groups.get(net.find(k)) || [],
    };
  }
  function expanded(p) {
    const project = normal(p),
      wires = [...project.wires],
      parts = [];
    for (const [from, to] of contacts(project.parts).placed) wires.push({ from, to });
    for (const q of project.parts) {
      if (window.CFExtra && Object.hasOwn(CFExtra.models, q.type)) {
        const a = CFExtra.expand(q);
        parts.push(...a.parts);
        wires.push(...a.wires);
      } else parts.push(q);
    }
    return { ...project, wires, parts };
  }
  function python(p) {
    const str = (x) => (typeof x === 'boolean' ? (x ? 'True' : 'False') : JSON.stringify(x));
    return [
      'from python_circuit import Circuit',
      '',
      'c = Circuit()',
      '',
      ...p.parts.map(({ type, id, x, y, props }) => {
        const keys = Object.keys(props).filter((k) => k !== 'rotation' || props[k]);
        return (
          'c.' +
          type +
          '(' +
          [str(id), 'x=' + x, 'y=' + y, ...keys.map((k) => k + '=' + str(props[k]))].join(', ') +
          ')'
        );
      }),
      '',
      ...p.wires.map(
        (w) =>
          'c.connect(' +
          [
            str(w.from),
            str(w.to),
            'color=' + str(w.color),
            ...((w.points.length || w.auto === false) && !w.auto ? ['points=' + str(w.points)] : []),
          ].join(', ') +
          ')',
      ),
      '',
      'c.show()',
    ].join('\n');
  }
  window.CFGeometry = { models, normal, world, pins, mountable, boardLayout, expanded, python };
})();

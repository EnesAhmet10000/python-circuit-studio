// Orthogonal paths on a compressed grid. Routing never changes the netlist.
(() => {
  const distance = (a, b) => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]);
  function simplify(path) {
    const out = [];
    for (const p of path) {
      const b = out.at(-1),
        a = out.at(-2);
      if (b && !distance(b, p)) continue;
      if (a && ((a[0] === b[0] && b[0] === p[0]) || (a[1] === b[1] && b[1] === p[1]))) out.pop();
      out.push(p);
    }
    return out.slice(1, -1);
  }

  function route(project, force = false, selected = null) {
    const { parts, wires } = project;
    // In single-wire mode even automatic neighbors are fixed obstacles.
    const shouldRoute = (w) => selected === null ? force || w.auto : w === selected;
    if (!wires.some(shouldRoute)) return selected === null ? 0 : 1;
    const G = window.CFGeometry;
    const terminals = new Map(),
      boxes = [],
      X = new Set(),
      Y = new Set();
    const used = new Set(wires.flatMap((w) => [w.from, w.to]));
    const add = ([x, y]) => {
      X.add(x);
      Y.add(y);
    };
    for (const part of parts) {
      const [w, h] = G.models[part.type];
      const [x, y] = G.world(part, [0, 0]),
        [x2, y2] = G.world(part, [w, h]);
      const l = Math.min(x, x2),
        r = Math.max(x, x2),
        t = Math.min(y, y2),
        b = Math.max(y, y2);
      const board = part.type === 'breadboard';
      if (!board) {
        boxes.push([l - 6, t - 6, r + 6, b + 6]);
        for (const gap of [0, 16, 30, 44]) {
          add([l - gap, t - gap]);
          add([r + gap, b + gap]);
        }
      }
      for (const [pin, p] of G.pins(part)) {
        if (!used.has(pin)) continue;
        const [u, v] = p;
        add(p);
        const exits = board
          ? [p]
          : [
              [l - 16, v],
              [r + 16, v],
              [u, t - 16],
              [u, b + 16],
            ].sort((a, b) => distance(p, a) - distance(p, b));
        // A pin on a package corner can also fan out through its other free side.
        const options = exits.filter(
          (pt, i) =>
            !i || (distance(p, pt) <= distance(p, exits[0]) + 23 && (pt[0] === u) !== (exits[0][0] === u)),
        );
        terminals.set(pin, { p, options });
      }
    }
    const jobs = wires.map((w) => ({ w, a: terminals.get(w.from), b: terminals.get(w.to) }));
    const sorted = (s) => [...s].sort((a, b) => a - b);
    const xs = sorted(X),
      ys = sorted(Y),
      W = xs.length,
      H = ys.length,
      N = W * H;
    const todo = jobs
      .filter((j) => shouldRoute(j.w))
      .sort((a, b) => distance(a.a.p, a.b.p) - distance(b.a.p, b.b.p));
    // Bound both memory and search time for very large imports.
    if (N > 480000) return todo.length;
    const col = new Map(xs.map((v, i) => [v, i])),
      row = new Map(ys.map((v, i) => [v, i]));
    const id = ([x, y]) => row.get(y) * W + col.get(x);
    const coord = (i) => [xs[i % W], ys[Math.floor(i / W)]];
    const wall = new Uint8Array(N),
      occupied = new Uint8Array(N),
      edge = new Uint8Array(N);
    const near = new Uint8Array(N);
    function lower(arr, v) {
      let lo = 0,
        hi = arr.length;
      while (lo < hi) {
        const mid = (lo + hi) >> 1;
        if (arr[mid] < v) lo = mid + 1;
        else hi = mid;
      }
      return lo;
    }
    for (const [l, t, r, b] of boxes) {
      const left = lower(xs, l),
        right = lower(xs, r);
      for (let y = lower(ys, t); y < H && ys[y] < b; y++) wall.fill(1, y * W + left, y * W + right);
    }
    function stamp(a, b) {
      const h = a[1] === b[1],
        v = a[0] === b[0];
      if (!h && !v) {
        // Reserve cells along a hand-drawn diagonal without altering the wire.
        for (let i = 0; i <= 40; i++) {
          const x = lower(xs, a[0] + ((b[0] - a[0]) * i) / 40),
            y = lower(ys, a[1] + ((b[1] - a[1]) * i) / 40);
          if (x < W && y < H) occupied[y * W + x] = 1;
        }
        return;
      }
      const along = h ? xs : ys,
        across = h ? ys : xs,
        k = h ? 0 : 1,
        at = a[1 - k];
      const start = Math.min(a[k], b[k]),
        stop = Math.max(a[k], b[k]);
      for (let j = lower(across, at - 9); j < across.length && across[j] <= at + 9; j++) {
        for (let i = Math.max(0, lower(along, start) - 1); i < along.length && along[i] <= stop; i++) {
          const n = h ? j * W + i : i * W + j;
          if (across[j] === at && along[i] >= start) occupied[n] = 1;
          if (along[i] < stop && along[i + 1] > start) {
            if (across[j] === at) edge[n] |= h ? 1 : 2;
            else near[n] |= h ? 1 : 2;
          }
        }
      }
    }
    function reserve({ w, a, b }) {
      const pts = [a.p, ...w.points, b.p];
      for (let i = 1; i < pts.length; i++) stamp(pts[i - 1], pts[i]);
    }

    const best = new Float64Array(2 * N).fill(Infinity),
      prev = new Int32Array(2 * N);
    let budget = 1100000;
    function find(a, b) {
      const touched = [],
        heap = [];
      const exitsFor = (port) => {
        const open = port.options.filter((p) => !wall[id(p)]);
        return open.filter((p) => !occupied[id(p)]).length ? open.filter((p) => !occupied[id(p)]) : open;
      };
      const goals = exitsFor(b).map((p) => [id(p), p]);
      if (!goals.some(([i]) => !wall[i])) return null;
      const push = (state, g, parent) => {
        if (g >= best[state]) return;
        if (!Number.isFinite(best[state])) touched.push(state);
        best[state] = g;
        prev[state] = parent;
        const entry = { state, g, f: g + distance(coord(state >> 1), b.p) };
        let i = heap.length;
        while (i && heap[(i - 1) >> 1].f > entry.f) {
          heap[i] = heap[(i - 1) >> 1];
          i = (i - 1) >> 1;
        }
        heap[i] = entry;
      };
      const pop = () => {
        const top = heap[0],
          last = heap.pop();
        if (heap.length) {
          let i = 0;
          while (2 * i + 1 < heap.length) {
            let k = i * 2 + 1;
            if (k + 1 < heap.length && heap[k + 1].f < heap[k].f) k++;
            if (heap[k].f >= last.f) break;
            heap[i] = heap[k];
            i = k;
          }
          heap[i] = last;
        }
        return top;
      };
      for (const pt of exitsFor(a)) {
        const i = id(pt);
        if (!wall[i])
          push(
            i * 2 + Number(pt[0] === a.p[0]),
            distance(a.p, pt) + (occupied[i] ? 85 : 0) + (pt === a.options[0] ? 0 : 60),
            -1,
          );
      }
      let result = null,
        limit = 32000;
      while (heap.length && limit-- > 0 && budget > 0) {
        budget--;
        const { state, g } = pop();
        if (g !== best[state]) continue;
        const i = state >> 1,
          x = i % W,
          y = Math.floor(i / W);
        if (goals.some(([j]) => j === i)) {
          const path = [b.p];
          for (let s = state; s >= 0; s = prev[s]) path.push(coord(s >> 1));
          path.push(a.p);
          result = simplify(path.reverse());
          break;
        }
        const move = (j, axis, len) => {
          if (wall[j]) return;
          // Do not double back over an exit stub.
          if (prev[state] < 0 && (coord(i)[axis] - a.p[axis]) * (j - i) < 0) return;
          if (goals.some(([n, p]) => j === n && (b.p[axis] - p[axis]) * (j - i) < 0)) return;
          const ix = Math.min(i, j),
            bit = 1 << axis;
          const cost =
            (edge[ix] & bit ? 1400 + len * 10 : near[ix] & bit ? len * 3 : 0) +
            (occupied[j] ? 180 : 0) +
            (goals.some(([n, pt]) => n === j && pt !== b.options[0]) ? 60 : 0) +
            ((state & 1) !== axis ? 28 + (occupied[i] ? 180 : 0) : 0);
          push(j * 2 + axis, g + len + cost, state);
        };
        if (x) move(i - 1, 0, xs[x] - xs[x - 1]);
        if (x + 1 < W) move(i + 1, 0, xs[x + 1] - xs[x]);
        if (y) move(i - W, 1, ys[y] - ys[y - 1]);
        if (y + 1 < H) move(i + W, 1, ys[y + 1] - ys[y]);
      }
      for (const state of touched) best[state] = Infinity;
      return result;
    }
    function score() {
      let cost = 0;
      const lines = [];
      for (const { w, a, b } of jobs) {
        const path = [a.p, ...w.points, b.p];
        for (let k = 1; k < path.length; k++) {
          const [x, y] = path[k - 1],
            [u, v] = path[k];
          const h = y === v;
          if (!h && x !== u) continue;
          const l = Math.min(x, u),
            r = Math.max(x, u),
            t = Math.min(y, v),
            d = Math.max(y, v);
          cost += r - l + d - t + 22;
          for (const s of lines) {
            if (s.w === w) continue;
            const dx = Math.min(r, s.r) - Math.max(l, s.l),
              dy = Math.min(d, s.d) - Math.max(t, s.t);
            if (h === s.h) {
              const overlap = h ? dx : dy,
                gap = h ? -dy : -dx;
              if (overlap > 0 && gap < 8) cost += (gap ? 250 : 2000) + overlap * 5;
            } else if (dx >= 0 && dy >= 0) {
              const px = h ? s.l : l,
                py = h ? t : s.t;
              const end = ([a, b]) => a === px && b === py;
              if (!(end(a.p) || end(b.p)) || !(end(s.a.p) || end(s.b.p))) cost += 560;
            }
          }
          lines.push({ l, r, t, d, h, w, a, b });
        }
      }
      return cost;
    }
    // Try different net orders on small schematics. Keep the cleanest whole drawing.
    const small =
      todo.length <= 26 &&
      N <= 18000 &&
      jobs.reduce((n, j) => n + (shouldRoute(j.w) ? 1 : j.w.points.length + 1), 0) <= 120;
    const orders = [todo];
    if (small && todo.length > 1) {
      orders.push([...todo].reverse());
      for (const axis of [0, 1]) {
        const far = (j) => Math.max(j.a.p[axis], j.b.p[axis]);
        const list = [...todo].sort((a, b) => far(a) - far(b));
        orders.push(list, [...list].reverse());
      }
      orders.push([...todo].sort((a, b) => a.a.p[0] - b.a.p[0]));
    }
    // Try aligned package exits when multiple wires share a terminal.
    const shared = new Set();
    if (small && todo.length <= 12) {
      const seen = new Set();
      for (const { a, b } of todo)
        for (const pin of [a, b]) {
          if (seen.has(pin)) shared.add(pin);
          seen.add(pin);
        }
      for (const axis of [0, 1]) {
        const prefer = (port) => {
          const pt = shared.has(port) ? port.options[0] : port.options.find((p) => p[axis] === port.p[axis]);
          return !pt || occupied[id(pt)] || wall[id(pt)] ? port : { p: port.p, options: [pt] };
        };
        orders.push(Object.assign(todo.slice(), { prefer }));
      }
    }
    let winner = null,
      minScore = Infinity,
      unrouted = 0;
    const original = todo.map((j) => j.w.points);
    for (const order of orders) {
      if (!budget) break;
      occupied.fill(0);
      edge.fill(0);
      near.fill(0);
      for (const j of jobs) if (!shouldRoute(j.w)) reserve(j);
      todo.forEach((j, i) => (j.w.points = original[i]));
      let missed = 0;
      for (const job of order) {
        const { a, b, w } = job;
        const pts = budget > 0 ? find(order.prefer?.(a) || a, order.prefer?.(b) || b) : null;
        if (pts && pts.length <= 150 && pts.every((p) => p.every((x) => Math.abs(x) <= 1e6))) {
          w.points = pts;
        } else missed++;
        reserve(job);
      }
      const cost = missed * 1e8 + (small ? score() : 0);
      if (cost < minScore) {
        winner = todo.map((j) => j.w.points);
        minScore = cost;
        unrouted = missed;
      }
    }
    todo.forEach((j, i) => {
      j.w.points = winner[i];
      if (winner[i] !== original[i]) j.w.auto = true;
    });
    if (small && !unrouted && todo.length <= 16) {
      for (const job of todo) {
        if (!budget) break;
        occupied.fill(0);
        edge.fill(0);
        near.fill(0);
        for (const j of jobs) if (j !== job) reserve(j);
        const before = job.w.points;
        const pts = find(job.b, job.a);
        if (!pts || pts.length > 150 || pts.some((p) => p.some((x) => Math.abs(x) > 1e6))) continue;
        job.w.points = pts.reverse();
        const cost = score();
        if (cost >= minScore) job.w.points = before;
        else minScore = cost;
      }
    }
    return unrouted;
  }
  window.CFRoute = route;
})();

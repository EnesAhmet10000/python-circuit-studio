// A path includes both physical pins. Functions return new paths; every frame
// uses the pointer-down path, even when the live preview loses a bend.
const same = (a, b) => a[0] === b[0] && a[1] === b[1];
const along = (a, b) => (Math.abs(a[0] - b[0]) >= Math.abs(a[1] - b[1]) ? 0 : 1);
const set = (p, axis, v) => (axis === 0 ? [v, p[1]] : [p[0], v]);
const orthogonal = (pts) => pts.every((p, i) => !i || p[0] === pts[i - 1][0] || p[1] === pts[i - 1][1]);
function simplify(pts) {
  const out = [];
  for (const p of pts) {
    while (out.length >= 2) {
      const a = out.at(-2),
        b = out.at(-1);
      if (![0, 1].some((k) => a[k] === b[k] && b[k] === p[k])) break;
      out.pop();
    }
    if (!out.length || !same(out.at(-1), p)) out.push(p);
  }
  if (out.length === 1) out.push(pts.at(-1));
  return out;
}
// Convert a diagonal between two waypoints to an elbow. Prefer continuing
// the current direction of travel when the user finishes a manual run.
function extend(pts, p) {
  const a = pts.at(-1);
  if (a[0] === p[0] || a[1] === p[1]) return [p];
  const axis = pts.length > 1 ? 1 - along(pts.at(-2), a) : along(a, p);
  return [set(a, axis, p[axis]), p];
}
function square(pts) {
  const out = [pts[0]];
  for (const p of pts.slice(1)) out.push(...extend(out, p));
  return simplify(out);
}
function segment(points, i) {
  const axis = 1 - along(points[i - 1], points[i]);
  let left = i - 1,
    right = i;
  while (left > 0 && points[left - 1][axis] === points[left][axis]) left--;
  while (right + 1 < points.length && points[right + 1][axis] === points[right][axis]) right++;
  return { left, right, axis };
}
function slide(pts, span, value) {
  const { left, right, axis } = span;
  const a = set(pts[left], axis, value),
    b = set(pts[right], axis, value);
  // Keep pins at their original coordinates. At either end the old pin and
  // its projection form a short new segment instead of moving the component.
  const path = square([
    ...pts.slice(0, Math.max(left, 1)),
    a,
    b,
    ...pts.slice(Math.min(right + 1, pts.length - 1)),
  ]);
  return { path, grip: [a, b] };
}
function corner(pts, i, p) {
  const a = pts[i - 1],
    b = pts[i + 1],
    incoming = along(a, pts[i]),
    outgoing = along(pts[i], b);
  const left = set(a, 1 - incoming, p[1 - incoming]);
  const right = set(b, 1 - outgoing, p[1 - outgoing]);
  return square([
    ...pts.slice(0, Math.max(1, i - 1)),
    left,
    p,
    right,
    ...pts.slice(Math.min(i + 2, pts.length - 1)),
  ]);
}
function removeCorner(pts, i) {
  const out = pts.slice();
  if (!orthogonal(pts)) out.splice(i, 1);
  else {
    // Flip the elbow, then merge the adjacent collinear runs.
    const prev = pts[i - 1],
      next = pts[i + 1],
      axis = along(pts[i], next);
    out[i] = set(prev, axis, next[axis]);
  }
  return simplify(out);
}
function attach(pts, a, b) {
  if (same(a, pts[0]) && same(b, pts.at(-1))) return pts;
  const path = simplify(pts);
  if (!orthogonal(path)) return [a, ...pts.slice(1, -1), b];
  const first = along(path[0], path[1]),
    last = along(path.at(-1), path.at(-2));
  if (path.length === 2) {
    const mid = (a[first] + b[first]) / 2;
    return simplify([a, set(a, first, mid), set(b, first, mid), b]);
  }
  if (path.length === 3) return simplify([a, set(a, first, b[first]), b]);
  path[0] = a;
  path[1] = set(path[1], 1 - first, a[1 - first]);
  path[path.length - 2] = set(path.at(-2), 1 - last, b[1 - last]);
  path[path.length - 1] = b;
  return simplify(path);
}
module.exports = { segment, slide, corner, attach, orthogonal, extend, simplify, removeCorner };

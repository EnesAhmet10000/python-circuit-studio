const W = require('../wire-edit.cjs');
const test = require('node:test');
const assert = require('node:assert/strict');
const pts = [
  [0, 0],
  [20, 0],
  [20, 60],
  [120, 60],
  [120, 90],
  [180, 90],
];
const move = (ps, i, k) => W.slide(ps, W.segment(ps, i), k).path;
test('horizontal run keeps both neighboring tracks', () => {
  assert.deepEqual(move(pts, 3, 80), [
    [0, 0],
    [20, 0],
    [20, 80],
    [120, 80],
    [120, 90],
    [180, 90],
  ]);
});
test('vertical run moves as a unit, without mutating the source', () => {
  const backup = structuredClone(pts);
  assert.deepEqual(move(pts, 2, 54), [
    [0, 0],
    [54, 0],
    [54, 60],
    [120, 60],
    [120, 90],
    [180, 90],
  ]);
  assert.deepEqual(pts, backup);
});
test('snap a jog flat and drag out again using the same reference', () => {
  assert.deepEqual(move(pts, 3, 0), [
    [0, 0],
    [120, 0],
    [120, 90],
    [180, 90],
  ]);
  assert.deepEqual(move(pts, 3, 60), pts);
});
test('first, last and only segments leave their pins fixed', () => {
  assert.deepEqual(move(pts, 1, 20), [[0, 0], [0, 20], [20, 20], ...pts.slice(2)]);
  assert.deepEqual(move(pts, 5, 110), [...pts.slice(0, 4), [120, 110], [180, 110], [180, 90]]);
  assert.deepEqual(
    move(
      [
        [15, 0],
        [15, 40],
      ],
      1,
      -10,
    ),
    [
      [15, 0],
      [-10, 0],
      [-10, 40],
      [15, 40],
    ],
  );
});
test('dragging over extra collinear points moves one full span', () => {
  const a = [
    [3, 10],
    [3, 15],
    [3, 60],
    [10, 60],
    [10, 90],
  ];
  assert.deepEqual(move(a, 2, -4), [
    [3, 10],
    [-4, 10],
    [-4, 60],
    [10, 60],
    [10, 90],
  ]);
});
test('corner handles move both legs and keep right angles', () => {
  assert.deepEqual(W.corner(pts, 2, [50, 40]), [
    [0, 0],
    [50, 0],
    [50, 40],
    [120, 40],
    [120, 90],
    [180, 90],
  ]);
  assert.deepEqual(W.removeCorner(pts, 2), [
    [0, 0],
    [120, 0],
    [120, 90],
    [180, 90],
  ]);
});
test('a diagonal imported wire becomes square when pulled', () => {
  const a = [
    [0, 0],
    [80, 45],
  ];
  assert.deepEqual(move(a, 1, 70), [
    [0, 0],
    [0, 70],
    [80, 70],
    [80, 45],
  ]);
});
test('reverse, fractional, collapsed and crossing motions keep both endpoints and valid corners', () => {
  for (const path of [
    pts,
    [...pts].reverse(),
    [
      [2.5, 6],
      [2.5, 88],
      [65, 88],
    ],
    [
      [6, 1],
      [6, 11],
    ],
  ]) {
    const check = (r) => {
      assert.ok(W.orthogonal(r));
      assert.deepEqual(r[0], path[0]);
      assert.deepEqual(r.at(-1), path.at(-1));
      for (let i = 1; i < r.length - 1; i++) {
        const [a, b, c] = r.slice(i - 1, i + 2);
        assert.notDeepEqual(a, b);
        assert.notDeepEqual(b, c);
        assert.equal(Math.abs((a[0] - b[0]) * (c[0] - b[0]) + (a[1] - b[1]) * (c[1] - b[1])), 0);
      }
    };
    for (let i = 1; i < path.length; i++)
      for (const v of [-40, -0.5, 0, 6, 11, 60, 120, 240]) {
        check(move(path, i, v));
        if (i + 1 < path.length) check(W.corner(path, i, [v, v + 5]));
        const reattached = W.attach(path, [v, 12], [34, -v]);
        assert.ok(W.orthogonal(reattached));
        assert.deepEqual(reattached[0], [v, 12]);
        assert.deepEqual(reattached.at(-1), [34, -v]);
      }
  }
});

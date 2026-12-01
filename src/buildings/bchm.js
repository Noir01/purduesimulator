// Biochemistry Building: 1939 red-brick L on South University Street (east wing along the street, south wing running
// west) on a raised limestone basement, under clay-tile slopes with copper arched dormers around a flat deck. A
// limestone pilastered entrance bay sits mid-facade on the east (under the brick-and-copper cupola) and on the south.
// The flat-roofed annex fills the west end of the outline.
const WALL = 0x94503a, TILE = 0x9c4b36, DECK = 0x4b4f55, VERDI = 0x6f9f8d, DARK = 0x23282c;
const H = 14.6, IN = 4.5, RISE = 2.8, TOP = H + RISE;
// footprint from world.json, metres
const FP = [[-197, 457.5], [-197.1, 458.6], [-209, 458.3], [-209.2, 465.5], [-197.2, 465.8], [-197.8, 490], [-206.6, 489.8], [-206.8, 500], [-213.8, 499.8], [-213.9, 501.1], [-215.8, 501.1], [-215.6, 493.4], [-237.4, 492.9], [-237.7, 505.2], [-242.5, 505], [-242.6, 509], [-237.7, 509.2], [-237.9, 516.7], [-213.8, 517.3], [-213.8, 516.5], [-180.2, 517.4], [-179.8, 501.8], [-178.9, 501.9], [-178.2, 474.1], [-178.9, 474.1], [-178.4, 458]];
// footprint pushed outwards by d (the ring runs with the building on its left on the map)
const grow = d => FP.map((p, i) => {
  const n = FP.length, a = FP[(i + n - 1) % n], c = FP[(i + 1) % n];
  const e = (p, q) => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]); return [-(q[1] - p[1]) / l, (q[0] - p[0]) / l]; };
  const m = e(a, p), k = e(p, c), s = d / Math.max(0.5, 1 + m[0] * k[0] + m[1] * k[1]);
  return [p[0] + (m[0] + k[0]) * s, p[1] + (m[1] + k[1]) * s];
});
// eaves of the tiled L (east wing + south wing) and the deck edge inside the slopes
const EAVE = [[-197.7, 457], [-177.8, 457], [-179.3, 517.9], [-216.2, 517.9], [-216.2, 499.5], [-197.7, 499.5]];
const RIDGE = [[-197.7 + IN, 457 + IN], [-178 - IN, 457 + IN], [-179.3 - IN, 517.9 - IN], [-216.2 + IN, 517.9 - IN], [-216.2 + IN, 499.5 + IN], [-197.7 + IN, 499.5 + IN]];

export default {
  match: 'Biochemistry Building',
  style: { wall: WALL, roof: 0xb7b4ac, h: H, floors: 3, win: 1, bay: 3.4, base: 2.1, top: 0.9 },
  build({ at, box, prism, poly, tris, LIME, GLASS, STEP }) {
    // belt course under the top-floor windows
    poly(LIME, grow(0.15), 9.75, 0.4);

    // tile slopes and the flat deck of the 1939 L
    const t = [];
    EAVE.forEach((a, i) => {
      const j = (i + 1) % EAVE.length, b = EAVE[j], c = RIDGE[j], d = RIDGE[i];
      t.push([a[0], H, a[1]], [b[0], H, b[1]], [c[0], TOP, c[1]], [a[0], H, a[1]], [c[0], TOP, c[1]], [d[0], TOP, d[1]]);
    });
    tris(TILE, t);
    poly(DECK, RIDGE, TOP - 0.25, 0.3);

    // limestone entrance bay: four pilasters, glazing between them, entablature, door up `n` steps
    const bay = (o, n) => {
      box(o, LIME, 13.4, H - 0.6, 1.3, 0, 0, 0.3);
      box(o, GLASS, 9.6, 9.6, 0.2, 0, 2.6, 0.95);
      for (const y of [5.9, 9.6]) box(o, LIME, 9.6, 1, 0.3, 0, y, 1);
      for (const x of [-5.3, -1.77, 1.77, 5.3]) box(o, LIME, 1.1, 10.4, 0.6, x, 2.1, 1.15);
      box(o, LIME, 14, 1.5, 1.9, 0, 12.5, 0.55);
      box(o, LIME, 2.9, 3.7, 0.5, 0, 0.4 * n, 1.2);
      box(o, DARK, 1.9, 2.9, 0.2, 0, 0.4 * n, 1.4);
      for (let i = 0; i < n; i++) box(o, STEP, 6.4, 0.4 * (n - i), 0.9, 0, 0, 1.9 + i * 0.9);
    };
    const e = at(-178.5, 488, 1, 0), s = at(-198, 517.2, 0, 1);
    bay(e, 5); bay(s, 2);
    for (const x of [-3.9, 3.9]) box(e, LIME, 1, 2.6, 4.2, x, 0, 3.5);

    // copper dormers with arched hoods on the street and south slopes
    const arc = Array.from({ length: 9 }, (_, i) => [1.1 * Math.cos(Math.PI * i / 8), 0.85 * Math.sin(Math.PI * i / 8)]);
    const dormer = (o, x) => {
      box(o, VERDI, 1.9, 1.2, 3.2, x, H + 0.4, -2.5);
      box(o, GLASS, 1.3, 1.1, 0.2, x, H + 0.7, -0.85);
      prism(o, VERDI, arc, 3.5, x, H + 1.6, -4.3);
    };
    for (const x of [-21, -13, -5, 5, 13, 21]) dormer(e, x);
    for (const x of [-11.5, 11.5]) dormer(s, x);

    // cupola over the street entrance: brick base with louvres, copper lantern
    const c = at(-188, 488, 1, 0);
    box(c, WALL, 3.6, 3.4, 3.6, 0, TOP, 0);
    for (const [x, z, w, d] of [[0, 1.75, 1.3, 0.2], [0, -1.75, 1.3, 0.2], [1.75, 0, 0.2, 1.3], [-1.75, 0, 0.2, 1.3]]) box(c, DARK, w, 2.1, d, x, TOP + 0.8, z);
    box(c, LIME, 4, 0.35, 4, 0, TOP + 3.4, 0);
    box(c, VERDI, 2.5, 2.3, 2.5, 0, TOP + 3.75, 0);
    box(c, VERDI, 3, 0.3, 3, 0, TOP + 6.05, 0);

    // annex at the west end: parapet above the eaves and a mechanical penthouse
    poly(0x8a4a38, [[-237.9, 492.7], [-215.4, 493.2], [-215.6, 517.5], [-238.1, 516.9]], H - 0.1, 1.5);
    const a = at(-226.7, 505, 0, 1);
    box(a, 0xb7b4ac, 21.3, 0.2, 23, 0, H + 1.1, 0);
    box(a, 0xa8a49b, 13, 3, 12, 0, H + 1.3, 0);
  },
};

// Stanley Coulter Hall (1917, north addition 1994): dark red brick on a raised limestone basement, a limestone band under
// the third floor, a low hipped red-tile roof with deep dark eaves around a courtyard, and the columned stone entrance in
// the recessed centre of the south front between two shallow end pavilions.
const FP = [[-54.6, 70.7], [-54.2, 96.7], [-53.9, 110.7], [-39.7, 110.4], [-39.7, 107.7], [-25.5, 107.5], [-11.8, 107.3], [-11.7, 109.9],
  [1.8, 109.6], [1.4, 70.2], [-0.4, 70.3], [-0.5, 55.7], [-4.8, 55.6], [-42.1, 56.4], [-52.8, 56.6], [-52.5, 70.6]];
const YARD = [[-40.4, 72.3], [-40.2, 85.9], [-12.3, 85.5], [-12.5, 71.8]];
const WALL = 0x7d3b2f, TILE = 0x9c4b36, EAVE = 0x3a2a24, DOOR = 0x1f2a33;
export default {
  match: 'Stanley Coulter',
  style: { wall: WALL, roof: TILE, h: 14, floors: 3, win: 1, bay: 3.0, base: 2.6, top: 0.9 },
  build({ at, put, box, cyl, tris, THREE, LIME, STEP }) {
    const n = FP.length, H = 14, RISE = 3.4, RUN = 7.2;
    const nor = i => { const [x0, z0] = FP[i], [x1, z1] = FP[(i + 1) % n], l = Math.hypot(x1 - x0, z1 - z0); return [-(z1 - z0) / l, (x1 - x0) / l]; };
    // limestone band under the third-floor windows, on every outer wall
    FP.forEach(([x0, z0], i) => {
      const [x1, z1] = FP[(i + 1) % n], [nx, nz] = nor(i);
      box(at((x0 + x1) / 2, (z0 + z1) / 2, nx, nz), LIME, Math.hypot(x1 - x0, z1 - z0) + 0.3, 0.4, 0.3, 0, 9.2, 0);
    });
    // eaves: the footprint pushed out 1.2 m, as a dark soffit slab with the courtyard left open
    const eave = FP.map(([x, z], i) => { const a = nor((i + n - 1) % n), c = nor(i), k = 1.2 / (1 + a[0] * c[0] + a[1] * c[1]); return [x + (a[0] + c[0]) * k, z + (a[1] + c[1]) * k]; });
    const path = (P, pts) => { pts.forEach(([x, z], i) => i ? P.lineTo(x, -z) : P.moveTo(x, -z)); return P; };
    const slab = path(new THREE.Shape(), eave); slab.holes.push(path(new THREE.Path(), YARD));
    put(new THREE.ExtrudeGeometry(slab, { depth: 0.35, bevelEnabled: false }).rotateX(-Math.PI / 2), EAVE, { x: 0, z: 0, ang: 0 }, 0, H - 0.2, 0);
    // hipped tile roof: slopes rise from the eaves and from the courtyard rim to a flat ring
    const xs = eave.map(p => p[0]), zs = eave.map(p => p[1]), cl = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
    const X0 = Math.min(...xs) + RUN, X1 = Math.max(...xs) - RUN, Z0 = Math.min(...zs) + RUN, Z1 = Math.max(...zs) - RUN;
    const y0 = H + 0.15, y1 = y0 + RISE, T = [];
    const slope = (ring, top) => ring.forEach((a, i) => {
      const j = (i + 1) % ring.length, b = ring[j], A = [a[0], y0, a[1]], B = [b[0], y0, b[1]], C = [top[j][0], y1, top[j][1]], D = [top[i][0], y1, top[i][1]];
      T.push(A, B, C); if (Math.hypot(C[0] - D[0], C[2] - D[2]) > 0.01) T.push(A, C, D);
    });
    slope(eave, eave.map(([x, z]) => [cl(x, X0, X1), cl(z, Z0, Z1)]));
    const I = [[-46.4, 66.3], [-46.4, 91.9], [-6.3, 91.9], [-6.3, 66.3]]; // courtyard rim pushed out 6 m
    slope(YARD, I);
    const O = [[X0, Z0], [X0, Z1], [X1, Z1], [X1, Z0]];
    for (let i = 0; i < 4; i++) { const j = (i + 1) % 4, P = ([x, z]) => [x, y1, z]; T.push(P(O[i]), P(O[j]), P(I[j]), P(O[i]), P(I[j]), P(I[i])); }
    tris(TILE, T);
    // main entrance, centre of the south front: stone surround, two columns, entablature, steps
    const o = at(-25.7, 107.5, 0, 1);
    box(o, LIME, 7.4, 7.0, 0.5, 0, 0, 0.25);
    box(o, DOOR, 3.4, 4.7, 0.1, 0, 1.2, 0.52);
    for (const s of [-1, 1]) {
      box(o, LIME, 1.1, 4.9, 1.0, s * 2.9, 1.2, 0.5);
      cyl(o, LIME, 0.33, 4.9, s * 1.45, 1.2, 0.85);
      box(o, LIME, 0.7, 1.6, 4.2, s * 3.3, 0, 2.1);
    }
    box(o, LIME, 7.8, 1.0, 1.2, 0, 6.1, 0.6);
    box(o, LIME, 8.2, 0.3, 1.5, 0, 7.1, 0.75);
    box(o, STEP, 5.9, 1.2, 2.0, 0, 0, 1.0);
    for (let i = 0; i < 5; i++) box(o, STEP, 5.9, 1.0 - i * 0.2, 0.42, 0, 0, 2.21 + i * 0.42);
    // side door on the west wall
    const w = at(-54.3, 92.5, -1, 0);
    box(w, LIME, 3.2, 4.4, 0.4, 0, 0, 0.2);
    box(w, DOOR, 1.8, 3.0, 0.1, 0, 0.3, 0.42);
    box(w, LIME, 3.6, 0.3, 0.8, 0, 4.4, 0.4);
  },
};

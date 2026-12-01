// Forney Hall of Chemical Engineering: 1939 brick block facing Purdue Mall (limestone arched doorway, copper eaves,
// low clay-tile roof) with the flat-roofed 2004 addition behind it (limestone bands, glass stair tower and the
// curved limestone auditorium wall on the north-east side).
const B = [-38.7, -257.3], U = [0.634, 0.773], V = [0.773, -0.634]; // west corner; u runs to the mall front, v to the north-east side
const W = (u, v) => [B[0] + u * U[0] + v * V[0], B[1] + u * U[1] + v * V[1]];
const RING = [[-25.1, -268.4], B, [4.4, -204.7], [49.2, -241.1], [47.7, -243.2], [40.9, -251.6], [38.1, -254.7], [36.3, -253.5],
  [33.4, -257], [28.1, -263.5], [26.2, -268.6], [22.1, -275.5], [17.3, -280.5], [11.4, -284.6], [7.2, -281.2], [-0.5, -290.5],
  [-5.8, -286.2], [-1.4, -280.8], [-21.7, -264.3]];
const TILE = 0x9c4b36, VERDIGRIS = 0x6f9a8a, DARK = 0x1f2a33, FRAME = 0x2b3238;

export default {
  match: 'Forney',
  style: { wall: 0x8a4a36, h: 17.5, floors: 4, bay: 3.4, base: 0.7, top: 0.5, roof: 0x55585c },
  build({ at, put, box, poly, tris, THREE, LIME, GLASS, STEP }) {
    // thin band hugging the wall along a run of footprint points (closed = all the way round)
    const band = (hex, pts, y, h, t, closed) => {
      const n = pts.length, out = pts.map((p, i) => {
        const a = pts[closed ? (i + n - 1) % n : Math.max(i - 1, 0)], c = pts[closed ? (i + 1) % n : Math.min(i + 1, n - 1)];
        const nrm = (p, q) => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; return [-(q[1] - p[1]) / l, (q[0] - p[0]) / l]; };
        const n0 = a === p ? nrm(p, c) : nrm(a, p), n1 = c === p ? n0 : nrm(p, c), k = t / Math.max(0.5, 1 + n0[0] * n1[0] + n0[1] * n1[1]);
        return [p[0] + (n0[0] + n1[0]) * k, p[1] + (n0[1] + n1[1]) * k];
      });
      for (let i = 0; i < (closed ? n : n - 1); i++) { const j = (i + 1) % n; poly(hex, [pts[i], pts[j], out[j], out[i]], y, h); }
    };
    band(LIME, RING, 4.2, 0.55, 0.3, true); // belt course above the ground floor, all round
    const add = [W(45.5, 55.6), ...RING.slice(8), RING[0], B]; // addition: north-east recess round to the west corner
    for (const y of [8.5, 12.8]) band(LIME, add, y, 0.45, 0.25);
    band(LIME, add, 17.1, 0.6, 0.3);
    band(LIME, RING.slice(9, 14), 0, 5.6, 0.5); // curved limestone wall of the auditorium
    band(LIME, RING.slice(9, 14), 5.6, 0.35, 0.8);

    // 1939 block along the mall: copper eaves and a low hipped tile roof
    const u0 = 50.5, u1 = 68.1, v0 = 0, v1 = 57.8, e = 0.5, y = 17.5;
    band(VERDIGRIS, [W(u0, v1), W(u1, v1), W(u1, v0), W(u0, v0)], y - 0.5, 0.9, e);
    const R = (u, v, h) => { const [x, z] = W(u, v); return [x, h, z]; };
    const E = [R(u0, v0 - e, y + 0.4), R(u1 + e, v0 - e, y + 0.4), R(u1 + e, v1 + e, y + 0.4), R(u0, v1 + e, y + 0.4)];
    const T = [R(u0 + 4, v0 + 4, y + 2.8), R(u1 - 4, v0 + 4, y + 2.8), R(u1 - 4, v1 - 4, y + 2.8), R(u0 + 4, v1 - 4, y + 2.8)];
    for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; tris(TILE, [E[i], E[j], T[j], E[i], T[j], T[i]]); }
    tris(TILE, [T[0], T[1], T[2], T[0], T[2], T[3]]);

    // mall entrance: limestone arched surround, medallion above, steps
    const f = at(...W(u1, 28.9), U[0], U[1]);
    box(f, LIME, 5.2, 7.6, 0.7, 0, 0, 0.2);
    box(f, DARK, 2.4, 4.4, 0.2, 0, 0.9, 0.5);
    put(new THREE.CylinderGeometry(1.2, 1.2, 0.2, 16, 1, false, 0, Math.PI).rotateX(Math.PI / 2).rotateZ(Math.PI / 2), DARK, f, 0, 5.3, 0.5);
    put(new THREE.CylinderGeometry(1.1, 1.1, 0.3, 20).rotateX(Math.PI / 2), LIME, f, 0, 10.6, 0.1);
    for (const s of [-1, 1]) box(f, LIME, 1.3, 1.5, 3.6, s * 4.6, 0, 2.2);
    for (let i = 0; i < 3; i++) box(f, STEP, 7.9, 0.3, 1.1, 0, 0.6 - i * 0.3, 1.1 + i * 1.1);

    // north-east side: glass stair tower rising past the roof, glazed entrance beside it, rooftop plant
    poly(GLASS, [W(45.5, 54), W(50.5, 54), W(50.5, 56.7), W(45.5, 56.7)], 0, 20);
    const g = at(...W(48, 56.7), V[0], V[1]);
    for (const x of [-2.5, -0.83, 0.83, 2.5]) box(g, FRAME, 0.18, 20, 0.2, x, 0, 0);
    for (let h = 4; h <= 20; h += 4) box(g, FRAME, 5.2, 0.18, 0.2, 0, h - 0.18, 0);
    const d = at(...W(41.5, 55.6), V[0], V[1]);
    box(d, GLASS, 7.4, 3.3, 0.3, 0, 0, 0.1);
    box(d, LIME, 8, 0.8, 1.6, 0, 3.3, 0.6);
    poly(0x6b6f73, [W(36, 42), W(50, 42), W(50, 53), W(36, 53)], y, 3.2);
  },
};

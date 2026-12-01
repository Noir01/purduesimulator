// Windsor Halls (Vawter, Warren, Wood): Tudor Gothic red-brick residence halls in three V-shaped wings around a
// central block. Steep slate roofs, brick cross gables with limestone coping, and at the bend of each V a gabled
// entrance pavilion with a three-storey limestone bay over an arched door.
const WALL = 0x86463a, SLATE = 0x555960, DARK = 0x1f262d, H = 11.5, RISE = 5.6;
// Each V: apex of the roof at the bend, then two arms as [outer bend, outer end, inner end, inner bend] eave corners (x, z).
const HALLS = [
  { apex: [-564, 18.6], arms: [ // Vawter (north)
    { q: [[-555.6, 12.3], [-530.2, 38.7], [-538.2, 46.9], [-560.9, 25.1]], end: 1, out: [0.6], inn: [0.3, 0.72] },
    { q: [[-572.4, 12.2], [-593.6, 33.4], [-588.1, 46.4], [-566.9, 25.2]], out: [0.42] }] },
  { apex: [-563.7, 90.2], arms: [ // Warren (middle)
    { q: [[-555.4, 96.6], [-529.5, 69.8], [-538.1, 61.3], [-560.8, 83.5]], end: 1, out: [0.6], inn: [0.3, 0.72] },
    { q: [[-571.9, 96.6], [-600.2, 68.3], [-594.9, 55.2], [-566.6, 83.5]], out: [0.3] }] },
  { apex: [-634.2, 107], arms: [ // Wood (west)
    { q: [[-641, 95], [-610.6, 64.6], [-597.3, 69.5], [-627.7, 99.9]], out: [0.35], inn: [0.3, 0.62] },
    { q: [[-641, 119], [-617.7, 142.3], [-604.2, 136.8], [-627.5, 113.5]], out: [0.45], inn: [0.3, 0.68] }] },
];
// entrance pavilions: point on the wall at the bend, outward direction, width, index into HALLS
const DOORS = [
  [-564, 25.2, 0, 1, 8, 0], [-564, 12, 0, -1, 9, 0], [-563.7, 83.5, 0, -1, 8, 1], [-563.4, 96.8, 0, 1, 9, 1],
  [-627.6, 106.8, 1, 0, 9, 2], [-641, 107, -1, 0, 9, 2],
];
const BLOCK = [[-567, 37.9], [-567, 71], [-580, 74], [-600, 72], [-612, 66], [-616.8, 60.9], [-611.2, 47.3], [-611.2, 43.9], [-606.3, 38.9], [-590, 38]];

export default {
  match: 'Windsor Halls',
  style: { wall: WALL, roof: SLATE, h: H, floors: 3, win: 0, bay: 3.1, base: 1.1, top: 0.45 },
  build({ at, put, box, prism, tris, THREE, LIME, STEP }) {
    const slate = [], brick = [];
    const P = ([x, z], y = H) => [x, y, z], mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    // local (x, z) of a frame from at() -> world (x, z)
    const W = (o, x, z) => [o.x + x * Math.cos(o.ang) + z * Math.sin(o.ang), o.z - x * Math.sin(o.ang) + z * Math.cos(o.ang)];
    // brick cross gable flush with a wall, its small roof running back into the main slope
    const gable = (o, w, hg, back) => {
      prism(o, LIME, [[-w / 2 - 0.3, 0], [w / 2 + 0.3, 0], [0, hg + 0.45]], 0.4, 0, H, -0.25);
      prism(o, WALL, [[-w / 2, 0], [w / 2, 0], [0, hg]], 0.5, 0, H, -0.1);
      const pk = P(W(o, 0, 0), H + hg), bk = P(back, H + (back.y ?? hg));
      slate.push(P(W(o, -w / 2 - 0.3, 0)), pk, bk, P(W(o, w / 2 + 0.3, 0)), pk, bk);
    };
    for (const { apex, arms } of HALLS) {
      const A = P(apex, H + RISE);
      for (const { q: [a, b, c, d], end, out = [], inn = [] } of arms) {
        const r = mid(b, c), R = P(r, H + RISE);
        slate.push(P(a), P(b), R, P(a), R, A, P(d), P(c), R, P(d), R, A);
        (end ? brick : slate).push(P(b), P(c), R);
        const side = (p0, p1, ts) => {
          const l = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]), ux = (p1[0] - p0[0]) / l, uz = (p1[1] - p0[1]) / l;
          let nx = -uz, nz = ux; if ((r[0] - p0[0]) * nx + (r[1] - p0[1]) * nz > 0) { nx = -nx; nz = -nz; }
          for (const t of ts) {
            const o = at(p0[0] + ux * l * t, p0[1] + uz * l * t, nx, nz);
            box(o, WALL, 5.6, H, 0.5, 0, 0, 0.15); gable(o, 5.6, 3.7, W(o, 0, -4.4));
          }
        };
        side(a, b, out); side(d, c, inn);
        // chimney on the ridge near the bend
        const o = at(apex[0] + (r[0] - apex[0]) * 0.3, apex[1] + (r[1] - apex[1]) * 0.3, r[0] - apex[0], r[1] - apex[1]);
        box(o, WALL, 1.1, RISE + 2.2, 1.6, 0, H, 0); box(o, LIME, 1.4, 0.35, 1.9, 0, H + RISE + 2.2, 0);
      }
      slate.push(P(arms[0].q[0]), P(arms[1].q[0]), A, P(arms[0].q[3]), P(arms[1].q[3]), A);
    }
    // low parallel range at the south end of Wood
    { const [a, b, c, d] = [[-632.6, 140.8], [-616, 156.2], [-611.5, 151.7], [-628.1, 136.3]], y = H + 2.8, m = P(mid(a, d), y), n = P(mid(b, c), y);
      slate.push(P(a), P(b), n, P(a), n, m, P(d), P(c), n, P(d), n, m); brick.push(P(a), P(d), m, P(b), P(c), n); }
    // central block: slate slopes up to a flat deck
    { const cx = BLOCK.reduce((s, p) => s + p[0], 0) / BLOCK.length, cz = BLOCK.reduce((s, p) => s + p[1], 0) / BLOCK.length;
      const top = BLOCK.map(([x, z]) => [cx + (x - cx) * 0.62, cz + (z - cz) * 0.62]), y = H + RISE - 0.6;
      BLOCK.forEach((p, i) => { const j = (i + 1) % BLOCK.length; slate.push(P(p), P(BLOCK[j]), P(top[j], y), P(p), P(top[j], y), P(top[i], y)); });
      for (let i = 1; i < top.length - 1; i++) slate.push(P(top[0], y), P(top[i], y), P(top[i + 1], y)); }
    for (const [x, z, ox, oz, w, hi] of DOORS) {
      const o = at(x, z, ox, oz), back = [...HALLS[hi].apex]; back.y = RISE;
      box(o, WALL, w, H, 1.2, 0, 0, 0.2);
      gable(at(...W(o, 0, 0.8), ox, oz), w, 5.4, back);
      box(o, LIME, 0.4, 1.3, 0.4, 0, H + 5.4, 0.75); // finial
      // limestone bay: half an octagon standing out of the wall, two bands of leaded windows, arched door
      put(new THREE.CylinderGeometry(2.7, 2.7, 9.8, 8, 1, false, Math.PI / 8), LIME, o, 0, 4.9, 0.9);
      for (const y of [4.3, 7.3]) put(new THREE.CylinderGeometry(2.74, 2.74, 1.7, 8, 1, false, Math.PI / 8), DARK, o, 0, y + 0.85, 0.9);
      for (const sx of [-1, 1]) box(o, LIME, 0.25, 4.9, 0.3, sx * 1.04, 4.2, 3.4); // corner mullions of the front face
      prism(o, 0x3a2a22, [[-0.8, 0], [0.8, 0], [0.8, 2.1], [0.45, 2.7], [0, 2.9], [-0.45, 2.7], [-0.8, 2.1]], 0.12, 0, 0.5, 3.4);
      box(o, STEP, 6.4, 0.5, 2.6, 0, 0, 4.2);
    }
    tris(SLATE, slate); tris(WALL, brick);
  },
};

// Hall of Data Science and AI (formerly Schleman Hall): three-storey red brick wings with limestone piers and belt
// course under clay-tile hip roofs, wrapped around a flat roof; a one-storey green-roof terrace faces the fountain.
// The styled footprint is only the ground floor (terrace height); the upper two floors are built here.
const A = [0.795, -0.607], B = [0.607, 0.795]; // wing axes: a runs towards Purdue Mall (ENE), b towards Hovde (SSE)
const w = (a, b) => [a * A[0] + b * B[0], a * A[1] + b * B[1]];
const TILE = 0x9c4b36, EAVE = 0x3b2f2b, DARK = 0x2c3843, WALL = 0x91503a, T = 5.4, H = 13.4;
// Upper floors: the OSM footprint minus the terrace. [x, z, 1 if the edge starting here is an outside wall]
const UP = [[-75.3, -212, 1], [-69.7, -204.6, 1], [-98.5, -182.8, 0], [-98.8, -181.1, 1], [-74.5, -150.8, 1], [-64.3, -158.4, 0],
  [-65.3, -159.8, 0], [-57.5, -165.9, 0], [-66.1, -177.3, 0], [-53.6, -186.7, 0], [-48.3, -178.4, 1], [-34.7, -189.5, 1], [-61.8, -223.2, 1]];

export default {
  match: 'Data Science',
  style: { wall: WALL, h: T, floors: 1, fh: 3.6, win: 1, bay: 2.4, base: 1.0, top: 0.5, roof: 0x8f8b82 },
  build({ at, box, poly, tris, LIME, STEP }) {
    poly(WALL, UP, T, H - T);
    poly(0x5f5c57, UP, H, 0.3); // flat roof between the tiled wings
    UP.forEach(([x0, z0, outer], i) => {
      const [x1, z1] = UP[(i + 1) % UP.length], L = Math.hypot(x1 - x0, z1 - z0);
      if (L < 5) return;
      const o = at((x0 + x1) / 2, (z0 + z1) / 2, -(z1 - z0) / L, (x1 - x0) / L), n = Math.max(1, Math.round((L - 2) / 4.2)), bay = (L - 2) / n;
      box(o, DARK, L - 2, 2.3, 0.3, 0, 6.1, 0); // second-floor windows
      box(o, DARK, L - 2, 2.9, 0.3, 0, 9.9, 0); // third-floor windows and dark spandrels, up to the eaves
      for (let k = 1; k < n; k++) box(o, WALL, 1.5, 7.2, 0.5, -L / 2 + 1 + k * bay, 5.8, 0);
      box(o, LIME, L, 0.5, 0.7, 0, 8.8, 0); // belt course
      for (const s of [-1, 1]) box(o, LIME, 1.1, H - (outer ? 0 : T), 0.6, s * (L / 2 - 0.55), outer ? 0 : T, 0); // corner piers
    });
    // hip roof over the rectangle a0..a1 x b0..b1 (wing frame), with a dark overhanging eave
    const hip = (a0, a1, b0, b1, rise) => {
      a0 -= 1; a1 += 1; b0 -= 1; b1 += 1;
      const P = (a, b, y) => { const [x, z] = w(a, b); return [x, y, z]; }, y = H + 0.3;
      poly(EAVE, [w(a0, b0), w(a1, b0), w(a1, b1), w(a0, b1)], H - 0.1, 0.4);
      const c = [P(a0, b0, y), P(a1, b0, y), P(a1, b1, y), P(a0, b1, y)], along = b1 - b0 > a1 - a0, half = (along ? a1 - a0 : b1 - b0) / 2;
      const r0 = along ? P((a0 + a1) / 2, b0 + half, y + rise) : P(a0 + half, (b0 + b1) / 2, y + rise);
      const r1 = along ? P((a0 + a1) / 2, b1 - half, y + rise) : P(a1 - half, (b0 + b1) / 2, y + rise);
      if (along) tris(TILE, [c[0], c[1], r0, c[1], c[2], r1, c[1], r1, r0, c[2], c[3], r1, c[3], c[0], r0, c[3], r0, r1]);
      else tris(TILE, [c[0], c[1], r1, c[0], r1, r0, c[1], c[2], r1, c[2], c[3], r0, c[2], r0, r1, c[3], c[0], r0]);
    };
    hip(68.8, 87.3, -215, -171.5, 4.2); // 1920s wing along Purdue Mall
    hip(32, 45, -205, -165, 3);         // south-west wing (main entrance side)
    hip(45, 68.8, -205, -198, 1.8);     // north-west wing
    hip(45, 68.8, -189, -181, 2);       // link across the middle
    hip(45, 55, -181, -166.7, 2.3);     // pavilion beside the terrace
    // main entrance on the south-west face, near its south end: limestone portal, glass doors, flat canopy
    const e = at(-79.4, -156.9, -B[1], B[0]);
    box(e, LIME, 7, 4.8, 1.2, 0, 0, 0.2); box(e, DARK, 4.6, 3.2, 0.3, 0, 0, 0.75); box(e, EAVE, 6, 0.25, 2.2, 0, 3.3, 1.6);
    box(e, STEP, 8, 0.2, 3, 0, 0, 1.8);
    // terrace: planting beds, stair kiosk, red railing along the open edges
    poly(0x5d7a3a, [w(56, -180), w(66, -180), w(66, -175.5), w(58.5, -175.5), w(58.5, -163), w(56, -163)], T, 0.15);
    poly(WALL, [w(60.5, -172.5), w(63.5, -172.5), w(63.5, -167.5), w(60.5, -167.5)], T, 2.6);
    poly(TILE, [w(60, -173), w(64, -173), w(64, -167), w(60, -167)], T + 2.6, 0.35);
    const rail = [[-60.5, -163.6], [-57, -159.2], [-50.8, -164.5], [-57.9, -174.1], [-52.2, -179.1], [-56.2, -184.6]];
    for (let i = 0; i < rail.length - 1; i++) {
      const [x0, z0] = rail[i], [x1, z1] = rail[i + 1], L = Math.hypot(x1 - x0, z1 - z0);
      box(at((x0 + x1) / 2, (z0 + z1) / 2, -(z1 - z0) / L, (x1 - x0) / L), TILE, L, 0.9, 0.15, 0, T, -0.2);
    }
  },
};

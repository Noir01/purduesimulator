// Hangar 6 West (HGR6), Purdue Airport: a tall pale metal-sided hangar with full-width sliding doors on the apron
// (south) side and "6 W" high on the blank street wall. A low shop annex with a roll-up door fills the north-east
// corner on Aviation Drive, and a low office wing with a dark blue roof runs along the west wall.
// The map merges the hangar and the annex into one outline, so the footprint is a thin slab and the volumes are built here.
// The lower east bay is a separate footprint ("Hangar 6") and is left alone.
export default {
  match: 'Hangar 6W',
  style: { wall: 0xb9b6ac, trim: 0xb9b6ac, roof: 0xb4b2aa, h: 0.2, base: 0, top: 0, solid: 9 },
  build({ at, box, cyl, put, poly, tris, THREE }) {
    const WALL = 0xcfccc0, DOOR = 0xdad8ce, SEAM = 0x8f8d86, FASCIA = 0x6f6f6c, ROOF = 0xb9bab6, WHITE = 0xe3e2dc, DARK = 0x2b2f33, BLUE = 0x39465c;
    const U = [0.9864, 0.1644], S = [-0.1644, 0.9864]; // along the fronts (east), towards the apron (south)
    const mv = ([x, z], u, s) => [x + U[0] * u + S[0] * s, z + U[1] * u + S[1] * s];
    const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    const grow = (pts, d) => { const c = pts.reduce((a, p) => [a[0] + p[0] / pts.length, a[1] + p[1] / pts.length], [0, 0]); return pts.map(p => { const l = Math.hypot(p[0] - c[0], p[1] - c[1]); return [p[0] + (p[0] - c[0]) * d / l, p[1] + (p[1] - c[1]) * d / l]; }); };
    const up = (p, y) => [p[0], y, p[1]];
    const south = p => at(p[0], p[1], S[0], S[1]), north = p => at(p[0], p[1], -S[0], -S[1]); // local +x: east / west

    // 6W: the tall west bay, shallow gable with the ridge north-south
    const A = [-1737.3, 1156.4], B = [-1743.8, 1195.4], C = [-1710.7, 1200.9], H = [-1704.2, 1161.9], e6 = 10.4, r6 = e6 + 0.4;
    poly(WALL, [A, B, C, H], 0, e6); poly(FASCIA, grow([A, B, C, H], 0.35), e6, 0.4);
    const Rn = up(mid(A, H), r6 + 0.6), Rs = up(mid(B, C), r6 + 0.6);
    tris(ROOF, [up(A, r6), up(B, r6), Rs, up(A, r6), Rs, Rn, up(H, r6), Rn, Rs, up(H, r6), Rs, up(C, r6)]);
    tris(FASCIA, [up(A, r6), Rn, up(H, r6), up(B, r6), up(C, r6), Rs]);
    // shop annex in the north-east corner, set back from the street behind a concrete pad
    const D = [-1706.8, 1177.4], E = [-1704.3, 1177.8], F = [-1677.4, 1182.2], N1 = mv(H, 0, 3), N2 = mv([-1674.9, 1166.7], 0, 3), an = [N1, N2, F, E, D];
    poly(WALL, an, 0, 4.4); poly(FASCIA, grow(an, 0.3), 4.4, 0.3); poly(ROOF, grow(an, -0.4), 4.7, 0.2);
    // office wing along the west wall (outside the mapped outline)
    const W1 = mv(A, 0, 5), W2 = mv(A, 0, 31), wing = [mv(W1, -7.5, 0), mv(W2, -7.5, 0), W2, W1];
    poly(WALL, wing, 0, 4); poly(BLUE, grow(wing, 0.35), 4, 0.5);
    const ww = at(...mid(wing[0], wing[1]), -U[0], -U[1]);
    box(ww, DARK, 20, 1.3, 0.2, 0, 1.4, 0); box(ww, DARK, 1.1, 2.2, 0.25, -11.5, 0, 0);

    // sliding hangar doors on the apron side: leaves, seams, track header, side pockets
    const doors = (p, w, h, n) => {
      const o = south(p);
      box(o, DOOR, w, h, 0.4, 0, 0, 0.1); box(o, SEAM, w + 1.6, 0.7, 0.9, 0, h, 0.15);
      for (let i = 0; i <= n; i++) box(o, SEAM, 0.25, h, 0.5, -w / 2 + i * w / n, 0, 0.12);
      box(o, DARK, w - 0.6, 0.9, 0.46, 0, h * 0.55, 0.1); // row of glazing across the leaves
    };
    doors(mid(B, C), 30.5, 8.4, 6);
    // north wall of 6W on Aviation Drive: "6W" sign, window, door, wall light
    const n6 = north(mid(A, H));
    box(n6, DARK, 2.4, 1.1, 0.2, -12.5, 8.6, 0); box(n6, DARK, 1.3, 1.5, 0.2, -5.5, 1.6, 0); box(n6, DARK, 1.3, 1.5, 0.2, 6, 1.6, 0);
    box(n6, 0xd8a13a, 0.6, 0.45, 0.35, -2, 4.3, 0);
    // annex street front: roll-up door and a person door beside it, the conifer on the lawn
    const na = north(mid(N1, N2));
    box(na, WHITE, 3.8, 3.6, 0.25, 9.5, 0, 0); box(na, SEAM, 4.2, 0.3, 0.3, 9.5, 3.6, 0); box(na, DARK, 1.1, 2.2, 0.25, 5.6, 0, 0);
    for (const u of [-3, -9]) box(na, DARK, 1.2, 1, 0.2, u, 1.5, 0);
    cyl(na, 0x4a3a2c, 0.3, 1.2, 0.5, 0, 6.5); put(new THREE.ConeGeometry(3, 8, 10), 0x2f4a33, na, 0.5, 4.8, 6.5);
    // roof vents
    for (const [p, y] of [[mv(N1, 8, 6), 4.9], [mv(N1, 21, 7), 4.9]]) cyl(at(p[0], p[1], 0, 1), SEAM, 0.45, 0.8, 0, y, 0);
  },
};

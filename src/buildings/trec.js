// Turf Recreation Exercise Center (TREC): pre-engineered indoor turf hall. Red-brick wainscot, tan vertical metal siding
// above, low white metal gable roof with the ridge running north-south, clerestory ribbons along the long sides, louvres
// in the gable ends and a two-storey glass entrance corner with a metal canopy at the north-east (towards the CoRec).
export default {
  match: 'Turf Recreation',
  style: { wall: 0xbdb59e, roof: 0xdedfdb, h: 9.6, floors: 1, bay: 999, base: 0, top: 0 }, // bay 999: windowless siding
  build({ poly, tris }) {
    const RED = 0x8a4334, TAN = 0xbdb59e, WHITE = 0xe9e9e5, GLASS = 0x6f9bb8, FRAME = 0xaab1b5, LOUVRE = 0x62676a, DOOR = 0x5e2a26;
    const NW = [-885.5, -173], SW = [-887.3, -99.5], SE = [-844.2, -98.4], NE = [-842.4, -171.9]; // hall corners (slightly skewed)
    const EAVE = 9.6, RIDGE = 12.3, SILL = 4.3;
    // slab on the wall from p to q, between u0 and u1 metres from p, standing out by t (p to q runs clockwise seen from above)
    const strip = (hex, p, q, u0, u1, y0, h, t) => {
      const L = Math.hypot(q[0] - p[0], q[1] - p[1]), dx = (q[0] - p[0]) / L, dz = (q[1] - p[1]) / L, nx = dz, nz = -dx;
      const P = (u, o) => [p[0] + dx * u + nx * o, p[1] + dz * u + nz * o];
      poly(hex, [P(u0, -0.1), P(u1, -0.1), P(u1, t), P(u0, t)], y0, h);
    };
    const walls = [[NW, NE], [NE, SE], [SE, SW], [SW, NW]], len = ([p, q]) => Math.hypot(q[0] - p[0], q[1] - p[1]);
    for (const w of walls) { // brick wainscot with a metal drip cap, gutter under the eaves of the long sides
      strip(RED, ...w, -0.2, len(w) + 0.2, 0, SILL, 0.2);
      strip(FRAME, ...w, -0.3, len(w) + 0.3, SILL, 0.2, 0.3);
    }
    // roof: two shallow slopes with an overhang, tan gable infill at both ends
    const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], N = mid(NW, NE), S = mid(SW, SE), O = 0.7, y = EAVE + 0.05;
    const nw = [NW[0] - O, y, NW[1] - O], ne = [NE[0] + O, y, NE[1] - O], se = [SE[0] + O, y, SE[1] + O], sw = [SW[0] - O, y, SW[1] + O];
    const rn = [N[0], RIDGE, N[1] - O], rs = [S[0], RIDGE, S[1] + O];
    tris(WHITE, [nw, rn, rs, nw, rs, sw, ne, se, rs, ne, rs, rn]);
    tris(TAN, [[NW[0], EAVE, NW[1]], [NE[0], EAVE, NE[1]], [N[0], RIDGE - 0.1, N[1]], [SW[0], EAVE, SW[1]], [SE[0], EAVE, SE[1]], [S[0], RIDGE - 0.1, S[1]]]);
    for (const w of [walls[1], walls[3]]) strip(WHITE, ...w, -O, len(w) + O, EAVE - 0.35, 0.4, O);
    // clerestory ribbons in the siding of the long sides (one strip per structural bay)
    for (const w of [walls[1], walls[3]]) for (let i = 0; i < 5; i++) strip(GLASS, ...w, 9 + i * 11.6, 18.6 + i * 11.6, 6.7, 1.3, 0.12);
    // gable ends: louvres high in the siding, doors in the brick, one large window near the entrance corner
    for (const w of [walls[0], walls[2]]) {
      for (const u of [9, 21.5, 34]) strip(LOUVRE, ...w, u - 2.2, u + 2.2, 7.2, 1.3, 0.15);
      for (const u of [15, 27]) strip(DOOR, ...w, u - 0.6, u + 0.6, 0, 2.3, 0.28);
    }
    strip(GLASS, NW, NE, 33.6, 37.4, 1.1, 2.6, 0.28);
    // north-east entrance: glass corner the full height of the wall, flat cap, canopy at the top of the brick
    const X0 = -846.5, X1 = -841.2, Z0 = -173.1, Z1 = -167;
    poly(GLASS, [[X0, Z0], [X1, Z0], [X1, Z1], [X0, Z1]], 0, 9);
    poly(FRAME, [[X0 - 0.15, Z0 - 0.15], [X1 + 0.15, Z0 - 0.15], [X1 + 0.15, Z1 + 0.15], [X0 - 0.15, Z1 + 0.15]], 9, 0.35);
    poly(FRAME, [[X0 - 0.4, Z0 - 1.6], [X1 + 1.6, Z0 - 1.6], [X1 + 1.6, Z1 + 0.4], [X0 - 0.4, Z1 + 0.4]], SILL, 0.5);
    for (const [x, z] of [[X0, Z0], [X1, Z0], [X1, Z1], [(X0 + X1) / 2, Z0], [X1, (Z0 + Z1) / 2]])
      poly(FRAME, [[x - 0.14, z - 0.14], [x + 0.14, z - 0.14], [x + 0.14, z + 0.14], [x - 0.14, z + 0.14]], 0, 9);
    poly(0x2b3238, [[X1 - 0.1, -171.6], [X1 + 0.12, -171.6], [X1 + 0.12, -168.4], [X1 - 0.1, -168.4]], 0, 2.4); // doors
  },
};

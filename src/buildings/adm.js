// ADM Agricultural Innovation Center: single-storey pre-engineered metal shop. Tan ribbed siding, low-pitch red metal
// gable roof (ridge east-west) with skylight strips, and a lower lean-to office/classroom front on the south with the entrance.
const W = -524.3, E = -433.1, N = 1196.4, S = 1220.6; // high-bay hall
const BW = -488.3, BE = -447.6, BS = 1228.2;          // south lean-to
const LOW = 3.9, LEAN = 4.7, EAVE = 6.6, RISE = 1.5, ZC = (N + S) / 2, HW = (S - N) / 2;
const TAN = 0xc2b393, RED = 0x9a3a32, DARK = 0x2a2d30, DOOR = 0xc9c4b4, SKY = 0xe3ddcf;

export default {
  match: 'ADM Agricultural Innovation',
  // the footprint is extruded only to the lean-to eave; the hall is built below and `solid` keeps it impassable
  style: { wall: TAN, trim: TAN, roof: TAN, h: LOW, solid: EAVE, floors: 1, fh: LOW, bay: 999, win: 0, base: 0, top: 0 },
  build({ at, box, prism, poly, tris }) {
    const o = 0.12, quad = (a, b, c, d) => [a, b, c, a, c, d];
    // hall walls and gable infill
    poly(TAN, [[W - o, N - o], [W - o, S + o], [E + o, S + o], [E + o, N - o]], 0, EAVE);
    prism(at(W - o, ZC, -1, 0), TAN, [[-HW - o, 0], [HW + o, 0], [0, RISE]], E - W + 2 * o, 0, EAVE, -(E - W + 2 * o));
    // red roof: two slopes with a small overhang, eave and rake trim
    const x0 = W - 0.6, x1 = E + 0.6, ye = EAVE - 0.02, yr = EAVE + RISE + 0.1, ov = 0.6;
    tris(RED, [
      ...quad([x0, ye, N - ov], [x1, ye, N - ov], [x1, yr, ZC], [x0, yr, ZC]),
      ...quad([x0, ye, S + ov], [x0, yr, ZC], [x1, yr, ZC], [x1, ye, S + ov]),
    ]);
    for (const z of [N - ov, S + ov]) box(at((W + E) / 2, z, 0, 1), RED, x1 - x0, 0.35, 0.25, 0, EAVE - 0.3, 0);
    for (const [x, ox] of [[x0, -1], [x1, 1]])
      prism(at(x, ZC, ox, 0), RED, [[-HW - ov, -0.3], [-HW - ov, 0], [0, RISE + 0.12], [HW + ov, 0], [HW + ov, -0.3], [0, RISE - 0.22]], 0.2, 0, EAVE, -0.1);
    // translucent skylight strips on both slopes
    const sk = [];
    for (let x = W + 7; x < E - 3; x += 9.6) for (const s of [-1, 1]) {
      const y = t => EAVE + RISE * (1 - t / HW) + 0.16, z = t => ZC + s * t;
      sk.push(...quad([x, y(4), z(4)], [x + 1, y(4), z(4)], [x + 1, y(8.5), z(8.5)], [x, y(8.5), z(8.5)]));
    }
    tris(SKY, sk);
    // lean-to: shed roof from the hall wall down to the south eave, side infill
    tris(RED, quad([BW - 0.4, LEAN, S + o], [BW - 0.4, LOW + 0.2, BS + 0.5], [BE + 0.4, LOW + 0.2, BS + 0.5], [BE + 0.4, LEAN, S + o]));
    for (const x of [BW, BE]) tris(TAN, [[x, LOW, S], [x, LOW, BS], [x, LEAN - 0.05, S]]);
    box(at((BW + BE) / 2, BS + 0.5, 0, 1), RED, BE - BW + 0.8, 0.3, 0.2, 0, LOW - 0.08, 0);
    // south front: recessed glazed entrance, a few punched windows (dark glass), downspouts on the hall wall
    const f = at(-463, BS, 0, 1);
    box(f, 0x8f8266, 4.2, 2.6, 0.2, 0, 0, 0.02); box(f, DARK, 2.6, 2.3, 0.2, 0, 0, 0.08);
    box(f, 0xa9a59b, 5, 0.12, 2.2, 0, 0, 1.1);
    for (const u of [-14, -8, 5.5, 10, 13.5]) box(f, DARK, u < 0 ? 2 : 1.3, 1.6, 0.15, u, 1.1, -u * 0.0123); // the front wall is slightly skewed
    for (const x of [-510, -497, -472, -440]) box(at(x, S + o, 0, 1), TAN, 0.25, EAVE - 0.4, 0.2, 0, 0, 0.1);
    // north side: overhead doors to the high-bay lab and machine shop, service door at the east end
    const n = at((W + E) / 2, N - o, 0, -1);
    for (const u of [-30, -12, 8, 28]) box(n, DOOR, 5, 4.6, 0.15, u, 0, 0);
    box(at(E + o, ZC + 5, 1, 0), DOOR, 4.2, 4.2, 0.15, 0, 0, 0);
    box(at(E + o, ZC - 6, 1, 0), DARK, 1.1, 2.2, 0.15, 0, 0, 0);
  },
};

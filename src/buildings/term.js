// Terminal Building (Hangar No. 2, 1943): a low-gabled hangar hall (ridge east-west, sliding doors in both gable ends
// between brick door-pocket pylons) between two flat-roofed two-storey brick office strips. The north strip faces
// Aviation Drive with the 1984 entrance: a deep concrete sign fascia on brick piers. The south strip faces the apron.
const W = -1464, E = -1400.8, N = 1195.1, S = 1245.3, HN = 1205.6, HS = 1234.8, ZC = (HN + HS) / 2, XC = (W + E) / 2;
const H = 8.2, EAVE = 9.6, RISE = 3.8, HW = (HS - HN) / 2;
const WALL = 0x8a4a3a, DARK = 0x33373b, ROOF = 0xd6d3cb, DOOR = 0xdcdad2, CONC = 0xcfc9bb;

export default {
  match: '(TERM)',
  style: { wall: WALL, roof: ROOF, h: H, floors: 2, fh: 3.7, win: 0, bay: 3.6, base: 0.4, top: 0.5, solid: EAVE + RISE },
  build({ at, box, prism, poly, LIME, GLASS }) {
    const rect = (x0, z0, x1, z1) => [[x0, z0], [x0, z1], [x1, z1], [x1, z0]];
    // hangar hall above the office strips: metal clerestory band and low gable roof
    poly(DARK, rect(W, HN, E, HS), H, EAVE - H);
    prism(at(W, ZC, -1, 0), ROOF, [[-HW - 0.5, 0], [HW + 0.5, 0], [0, RISE]], E - W + 0.8, 0, EAVE, -(E - W) - 0.4);
    // gable ends: dark siding above pale sliding doors with a glazed strip, brick door pockets at each side
    for (const [x, out] of [[E, 1], [W, -1]]) {
      const o = at(x, ZC, out, 0);
      prism(o, DARK, [[-HW, 6.2], [HW, 6.2], [HW, EAVE + 0.2], [0, EAVE + RISE + 0.2], [-HW, EAVE + 0.2]], 0.4, 0, 0, -0.1);
      box(o, DOOR, 2 * HW - 3, 6.2, 0.3, 0, 0, 0);
      box(o, GLASS, 2 * HW - 5, 1.1, 0.2, 0, 3.6, 0.1);
      for (const u of [-7.3, 0, 7.3]) box(o, DARK, 0.25, 6.2, 0.2, u, 0, 0.1);
      for (const z of [HN, HS]) {
        poly(WALL, rect(x + out * 0.6, z - 1.6, x - out * 3, z + 1.6), 0, 10.8);
        poly(CONC, rect(x + out * 0.7, z - 1.7, x - out * 3.1, z + 1.7), 10.8, 0.3);
      }
    }
    // south strip: taller brick block with a buff band behind the apron front, boiler chimney near the east end
    poly(WALL, rect(W + 6.5, HS, E - 9.5, HS + 5.4), H, 3.2);
    poly(CONC, rect(W + 6.4, HS - 0.1, E - 9.4, HS + 5.5), H + 2.5, 0.8);
    poly(WALL, rect(E - 8.6, HS + 1, E - 6.6, HS + 3), H, 5.6);
    poly(CONC, rect(E - 8.7, HS + 0.9, E - 6.5, HS + 3.1), H + 5.6, 0.25);
    // one-storey lean-to at the south-west corner, and the flat canopy over the east apron door
    poly(WALL, rect(W - 3.6, HS + 0.4, W, S), 0, 3.4);
    poly(CONC, rect(W - 3.8, HS + 0.2, W, S + 0.2), 3.4, 0.25);
    box(at(E, (HS + S) / 2 + 1.5, 1, 0), CONC, 6.5, 0.25, 1.6, 0, 3.3, 0.8);
    box(at(E, (HS + S) / 2 + 1.5, 1, 0), DARK, 2, 2.4, 0.2, 0, 0, 0.05);
    // north front: dark metal fascia along the roof line, entrance vestibule and sign canopy on brick piers
    const n = at(XC + 4.4, N, 0, -1);
    poly(DARK, rect(W - 0.15, N - 0.15, E + 0.15, N + 0.3), H - 1.1, 1.25);
    box(n, WALL, 10.4, 4.2, 5.5, 0, 0, 2.75);
    box(n, GLASS, 6.4, 2.7, 0.3, 0, 0, 5.5);
    for (const u of [-4.3, 4.3]) box(n, WALL, 2.2, 3.7, 2.4, u, 0, 7.6);
    prism(n, CONC, [[-5.4, 3.7], [5.4, 3.7], [6.3, 6.7], [-6.3, 6.7]], 9.2, 0, 0, 0);
    box(n, DARK, 7.6, 0.5, 0.15, 0, 5.3, 9.2); // lettering band
    // rooftop vents on the north strip
    for (const x of [XC - 16, XC + 2, XC + 5, XC + 19]) box(at(x, N + 5.5, 0, -1), 0xb8bcc0, 1.2, 1, 1.2, 0, H, 0);
  },
};

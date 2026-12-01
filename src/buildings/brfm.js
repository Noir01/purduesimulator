// David and Bonnie Brunner Farm Animal Hospital: low red-brick block with a limestone parapet band and belt course under
// a flat white roof; hipped red-tile roofs over the client wing (north, Entrance D) and the east wing; trailer drive
// aisle along the west side with tall overhead doors.
export default {
  match: 'Brunner Farm Animal Hospital',
  style: { wall: 0x8f4a36, h: 6.8, floors: 1, fh: 6.8, bay: 999, base: 0.3, top: 0.9, roof: 0xd9d8d0, solid: 9 },
  build({ at, box, poly, tris, LIME, GLASS }) {
    const TILE = 0x9c4b36, EAVE = 0x4a3a33, DOOR = 0x2b2c2e, METAL = 0xb4b6b4, H = 6.8;
    // f: thin panel on a wall, centred at world (x, z), facing (ox, oz)
    const f = (x, z, ox, oz, hex, w, h, y, d = 0.3) => box(at(x, z, ox, oz), hex, w, h, d, 0, y, 0.05);
    // hipped tile roof with a dark overhanging eave over the rectangle x0..x1, z0..z1
    const hip = (x0, x1, z0, z1, rise) => {
      x0 -= 0.9; x1 += 0.9; z0 -= 0.9; z1 += 0.9;
      poly(EAVE, [[x0, z0], [x1, z0], [x1, z1], [x0, z1]], H - 0.15, 0.35);
      const y = H + 0.2, ew = x1 - x0 > z1 - z0, half = (ew ? z1 - z0 : x1 - x0) / 2;
      const c = [[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]];
      const r0 = ew ? [x0 + half, y + rise, z0 + half] : [x0 + half, y + rise, z0 + half];
      const r1 = ew ? [x1 - half, y + rise, z0 + half] : [x0 + half, y + rise, z1 - half];
      if (ew) tris(TILE, [c[0], c[1], r1, c[0], r1, r0, c[1], c[2], r1, c[2], c[3], r0, c[2], r0, r1, c[3], c[0], r0]);
      else tris(TILE, [c[0], c[1], r0, c[1], c[2], r1, c[1], r1, r0, c[2], c[3], r1, c[3], c[0], r0, c[3], r0, r1]);
    };
    hip(245.5, 270.1, 989.4, 1001.2, 2.7); // client wing, ridge east-west
    hip(272.4, 284.3, 1002.1, 1034.2, 2.7); // east wing, ridge north-south
    // raised middle roof with rooftop units
    poly(0xcfcdc4, [[246, 1004.5], [271, 1004.5], [271, 1031], [246, 1031]], H, 1.3);
    const m = at(258.5, 1017.5, 0, 1);
    box(m, METAL, 4, 1.8, 9, 3, H + 1.3, -1); box(m, METAL, 6, 1.4, 3, -5, H + 1.3, -7); box(m, METAL, 3, 1.5, 3, -6, H + 1.3, 6);
    // limestone belt course at door-head height
    const B = 3.0;
    f(222.15, 1018, -1, -0.026, LIME, 42.7, 0.28, B);
    f(229.3, 996.85, 0, -1, LIME, 13.3, 0.28, B); f(240.7, 994, 0, -1, LIME, 9.5, 0.28, B);
    f(258, 989.7, 0, -1, LIME, 24.8, 0.28, B); f(275, 994.75, 0, -1, LIME, 10, 0.28, B);
    f(250.25, 1040, -0.026, 1, LIME, 57.4, 0.28, B); f(283.65, 1018.3, 1, 0.041, LIME, 31.9, 0.28, B);
    f(235.95, 995.4, -1, 0, LIME, 3, 0.28, B); f(245.5, 991.7, -1, 0, LIME, 4.8, 0.28, B);
    // drive aisle: trailer exit (north-west corner) and entry (south, inferred), louvre on the west wall
    f(227.6, 996.8, 0, -1, DOOR, 5.6, 4.4, 0); f(227.3, 1039.5, 0, 1, DOOR, 5.6, 4.4, 0);
    f(222.6, 1000.5, -1, -0.026, 0x55585a, 2.2, 3.4, 1.4);
    // service doors on the north face between the drive aisle and the client wing
    f(241.6, 994, 0, -1, DOOR, 3.2, 3.9, 0); f(238.3, 994, 0, -1, DOOR, 1.1, 2.3, 0);
    // Entrance D at the west end of the client wing's north face, tall windows between limestone piers beside it
    f(248.3, 989.5, 0, -1, DOOR, 2.3, 2.7, 0); f(248.3, 989.5, 0, -1, LIME, 2.9, 0.3, 2.7, 0.5);
    f(257.5, 989.5, 0, -1, GLASS, 9.2, 3.3, 1.0);
    for (let i = 0; i < 6; i++) f(252.9 + i * 1.84, 989.5, 0, -1, 0x8f4a36, 0.8, 4.6, 0.3, 0.45);
  },
};

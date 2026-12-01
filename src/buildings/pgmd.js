// McCutcheon Drive Parking Garage: five open decks of tan precast spandrels between red-brick piers with dark grey
// caps. The 2007 south half has stair towers of dark glass under a grey panel fascia, each beside a taller grey
// elevator shaft; the 1990 north half (across a narrow light slot) has plainer brick stair towers.
export default {
  match: 'Parking Garage, McCutcheon',
  style: { wall: 0xcbb890, trim: 0xd6c8a6, roof: 0xa9a7a0, h: 15, floors: 5, fh: 3, win: 2, bay: 9, base: 0.5, top: 1.2 },
  build({ poly }) {
    const BRICK = 0x8f4636, PANE = 0x566b7c, GREY = 0x4b4e52, DARK = 0x1c1e21, H = 15;
    const W = -1241.2, E = -1153.1, N = 17.6, S = 145.6; // wall lines
    const rect = (hex, x0, z0, x1, z1, y0, h) => poly(hex, [[x0, z0], [x1, z0], [x1, z1], [x0, z1]], y0, h);
    const pier = (x, z, ew) => { // ew: pier on an east/west wall (long axis along z)
      const a = ew ? 0.45 : 0.7, b = ew ? 0.7 : 0.45;
      rect(BRICK, x - a, z - b, x + a, z + b, 0, H - 1.5);
      rect(GREY, x - a - 0.1, z - b - 0.1, x + a + 0.1, z + b + 0.1, H - 1.5, 2.1);
    };
    for (const z of [32, 44, 56, 93, 104, 115, 126]) { pier(E + 0.15, z, 1); pier(W - 0.15, z, 1); }
    for (const x of [-1232, -1218, -1204, -1190, -1176, -1162]) pier(x, S + 0.15, 0);
    // south-half towers: [x of outer face, direction outward, z of glass stair start/end, z of shaft start/end]
    for (const [x, d, g0, g1, s0, s1] of [
      [E, 1, 137.6, 146, 133.4, 137.6], [W, -1, 138.4, 146, 134.2, 138.4],
      [E, 1, 74.3, 80, 80, 84], [W, -1, 74.6, 80, 80, 84],
    ]) {
      const xo = x + d * 2.2, xi = x - d * 4.5;
      rect(PANE, Math.min(xo, xi), g0, Math.max(xo, xi), g1, 0, H + 1);
      rect(GREY, Math.min(xo + d * 0.5, xi), g0 - 0.5, Math.max(xo + d * 0.5, xi), g1 + 0.5, H + 1, 2.2);
      rect(GREY, Math.min(xo + d * 0.4, xi + d), s0, Math.max(xo + d * 0.4, xi + d), s1, 0, H + 5.2);
    }
    // north-half stair towers: north-east corner, and either end of the light slot
    for (const [x0, z0, x1, z1] of [[-1158, 17.2, -1151.6, 23], [-1157, 64.5, -1151.7, 69.3], [W - 1.4, 64.8, W + 4, 69.3]]) {
      rect(BRICK, x0, z0, x1, z1, 0, H + 1.6);
      rect(GREY, x0 - 0.3, z0 - 0.3, x1 + 0.3, z1 + 0.3, H + 1.6, 1.2);
    }
    // vehicle entrances on the west side
    for (const z of [38, 98.5]) rect(DARK, W - 0.12, z - 3.5, W + 0.5, z + 3.5, 0, 2.7);
  },
};

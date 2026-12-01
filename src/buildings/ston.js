// Winthrop E. Stone Hall (1957, Home Economics Administration): four-storey red-brick L on State Street. The south wing
// and east bar carry a red-tile mansard around a flat mechanical deck; the north-west block has a plain flat roof.
// Three-bay limestone entrance frames with fluted panels and stepped terraces face State Street and Oval Drive.
const H = 15, RISE = 2.5, WALL = 0x93503a, TILE = 0x9c4b36, PANEL = 0xc4c8c6, DARK = 0x22282e, DECK = 0x8d8c86;
// tiled part of the footprint (east bar + south wing), and the rim of its flat deck
const L = [[-84.1, 262.0], [-83.0, 317.2], [-138.8, 318.3], [-139.2, 299.8], [-101.7, 299.5], [-101.7, 262.3]];
const RIM = [[-88.4, 266.3], [-87.3, 313.0], [-134.6, 313.9], [-134.9, 304.0], [-97.4, 303.7], [-97.4, 266.5]];
const EAVE = [[-83.5, 261.4], [-82.4, 317.8], [-139.4, 318.9], [-139.8, 299.2], [-102.3, 298.9], [-102.3, 261.7]];

export default {
  match: 'Stone Hall (STON)',
  style: { wall: WALL, roof: DECK, h: H, floors: 4, fh: 3.2, bay: 3.4, win: 0, base: 1.4, top: 0.8 },
  build({ at, box, poly, tris, LIME, GLASS, STEP }) {
    // limestone belt under the top-floor windows on the outer faces of the L
    for (const i of [0, 1, 2, 3, 5]) {
      const [x0, z0] = L[i], [x1, z1] = L[(i + 1) % 6], len = Math.hypot(x1 - x0, z1 - z0);
      box(at((x0 + x1) / 2, (z0 + z1) / 2, (z1 - z0) / len, (x0 - x1) / len), LIME, len + 0.3, 0.4, 0.3, 0, 11.1, 0);
    }
    // eaves, tile slopes up to the deck rim, deck and rooftop plant
    poly(LIME, EAVE, H, 0.25);
    const T = [], y0 = H + 0.25, y1 = H + RISE;
    EAVE.forEach(([ax, az], i) => {
      const j = (i + 1) % 6, [bx, bz] = EAVE[j], c = RIM[j], d = RIM[i];
      T.push([ax, y0, az], [bx, y0, bz], [c[0], y1, c[1]], [ax, y0, az], [c[0], y1, c[1]], [d[0], y1, d[1]]);
    });
    tris(TILE, T);
    poly(DECK, RIM, H, RISE - 0.3);
    poly(0x9a9c9a, [[-96, 270], [-96, 296], [-89.5, 296], [-89.5, 270]], H, RISE + 1.2);
    poly(0x9a9c9a, [[-128, 305.5], [-128, 312], [-100, 312], [-100, 305.5]], H, RISE + 1.0);
    poly(WALL, [[-113.5, 262.5], [-113.5, 268.5], [-107.5, 268.5], [-107.5, 262.5]], H, 2.6); // penthouse on the north-west block

    // entrances: State Street (south) and Oval Drive (east end of the south wing)
    for (const o of [at(-101.5, 317.6, 0, 1), at(-83.2, 308.5, 1, 0)]) {
      box(o, LIME, 10.2, 12.4, 0.8, 0, 0, 0.1);
      for (const u of [-3.1, 0, 3.1]) {
        box(o, GLASS, 2.3, 10.2, 0.2, u, 1.5, 0.45);
        box(o, PANEL, 2.3, 1.6, 0.3, u, 4.6, 0.45);
        box(o, PANEL, 2.3, 1.6, 0.3, u, 8.3, 0.45);
      }
      box(o, DARK, 2.0, 2.4, 0.3, 0, 1.5, 0.47);
      box(o, STEP, 9.4, 1.5, 2.6, 0, 0, 1.8);
      for (let i = 0; i < 3; i++) box(o, STEP, 7, 1.12 - i * 0.37, 0.45, 0, 0, 3.32 + i * 0.45);
      for (const u of [-4.7, 4.7]) box(o, LIME, 1.4, 2.0, 4.6, u, 0, 2.6);
    }
  },
};

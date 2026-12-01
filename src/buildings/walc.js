// Wilmeth Active Learning Center: two red-brick end wings under hipped tile roofs with deep dark eaves; between them,
// set back on the west (Bell Tower) side, the limestone reading-room front: seven tall dark-framed windows over a
// ground-floor arcade of limestone piers, canopies and the main entrance. Skylight monitor over the central atrium.
const TILE = 0x9c4b36, EAVE = 0x2f2a27, FRAME = 0x3b3631, DECK = 0x56514d, PATINA = 0x5f7a6a;
const H = 16;

export default {
  match: 'Wilmeth Active Learning Center',
  style: { wall: 0x8f4a36, roof: DECK, h: H, floors: 3, fh: 4.6, win: 0, bay: 3.6, base: 1.2, top: 1.0 },
  build({ at, box, poly, tris, LIME, GLASS }) {
    const W = at(0, 0, 0, 1); // world-aligned frame
    // truncated hip roof over the rectangle x0..x1, z0..z1: dark eave slab, tile slopes, flat deck
    const hip = (x0, x1, z0, z1, ov = 1.7, inset = 6.5, rise = 3.2) => {
      const y = H + 0.05, t = y + rise;
      box(W, EAVE, x1 - x0 + 2 * ov, 0.35, z1 - z0 + 2 * ov, (x0 + x1) / 2, H - 0.3, (z0 + z1) / 2);
      const e = [[x0 - ov, y, z0 - ov], [x1 + ov, y, z0 - ov], [x1 + ov, y, z1 + ov], [x0 - ov, y, z1 + ov]];
      const r = [[x0 + inset, t, z0 + inset], [x1 - inset, t, z0 + inset], [x1 - inset, t, z1 - inset], [x0 + inset, t, z1 - inset]];
      const quad = (a, b, c, d) => ((b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]) < 0 ? [a, c, b, a, d, c] : [a, b, c, a, c, d]);
      for (let i = 0; i < 4; i++) tris(TILE, quad(e[i], e[(i + 1) % 4], r[(i + 1) % 4], r[i]));
      tris(DECK, quad(...r));
    };
    hip(45.5, 96.2, -27, 5.5, 1.2); // centre block (reading room on the west, atrium behind)
    hip(41.5, 100.2, -55.9, -26); // north wing
    hip(41.9, 101, 4.9, 27.2); // south wing
    box(W, GLASS, 20, 2, 9, 71, H + 3.2, -10.7); // atrium skylight monitor
    box(W, 0x8f999e, 21, 0.3, 10, 71, H + 5.2, -10.7);

    // reading-room front, facing west between the wings (local +x runs south, +z west)
    const o = at(45.5, -11.4, -1, 0);
    box(o, LIME, 28.3, H - 0.3, 0.5, 0, 0, 0.25);
    box(o, GLASS, 27, 3.5, 0.2, 0, 0.3, 0.55); // ground-floor storefront
    box(o, 0x2a2622, 3.2, 3.0, 0.3, -12, 0.3, 0.6); // entrance doors (north end)
    box(o, PATINA, 27.4, 0.25, 2.6, 0, 3.9, 1.8); // canopies
    box(o, FRAME, 17, 0.55, 0.12, 0, 4.75, 0.52); // lettering band
    for (let i = 0; i < 8; i++) box(o, LIME, 1.0, 5.4, 1.0, -14 + i * 4, 0, 0.9); // piers
    for (let i = 0; i < 7; i++) {
      const x = -12 + i * 4;
      box(o, FRAME, 3.0, 9.3, 0.35, x, 5.9, 0.55);
      box(o, GLASS, 2.5, 8.7, 0.15, x, 6.2, 0.72);
      box(o, FRAME, 0.16, 8.7, 0.2, x, 6.2, 0.75);
      box(o, FRAME, 2.5, 0.16, 0.2, x, 12.3, 0.75);
    }

    // limestone belt course above the ground floor of the brick wings (west, north and south faces)
    const belt = (x, z, ox, oz, len) => box(at(x, z, ox, oz), LIME, len, 0.5, 0.3, 0, 5.1, 0.1);
    belt(41.5, -44.6, -1, 0, 22.8); belt(41.9 + 0.5, 15.9, -1, 0, 22.2);
    belt(70.8, -55.9, 0, -1, 59); belt(82.3, 27.3, 0, 1, 37.4);
    belt(100.2, -40.8, 1, 0, 30.4); belt(101.1, 15.9, 1, 0, 22.4);

    // glazed bay projecting from the south wing near its west corner
    poly(GLASS, [[46.6, 27.4], [50.1, 32.0], [60.4, 31.4], [63.6, 27.4]], 1.2, 13.2);
    for (const [y, h] of [[5.0, 0.7], [9.7, 0.7], [14.4, 1.4]]) poly(LIME, [[46.4, 27.4], [50.0, 32.2], [60.5, 31.6], [63.9, 27.4]], y, h);
    for (const x of [52.7, 55.25, 57.8]) box(W, LIME, 0.5, 14.4, 0.5, x, 0, 31.75 - (x - 50.1) * 0.058);
    for (const [x, z] of [[50.1, 31.9], [60.4, 31.3]]) box(W, LIME, 0.8, 14.4, 0.8, x, 0, z);
  },
};

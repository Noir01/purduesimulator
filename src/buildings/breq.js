// David and Bonnie Brunner Small Animal and Equine Hospitals (one map outline): two-storey red-brick small animal
// hospital along the west car park (long bar between two hip-roofed pavilions, glass stair links, limestone ground
// floor, Entrance B in the south pavilion), equine wings to the south-east. Clay-tile hip roofs on deep dark eaves
// around flat white roof decks; limestone frieze under the eaves.
const WALL = 0x9a5741, TILE = 0xa24a32, EAVE = 0x3b322c, DECK = 0xdcdad2, FRAME = 0x2b3036, H = 10.4;
export default {
  match: 'Brunner Veterinary',
  style: { wall: WALL, roof: DECK, h: H, floors: 2, fh: 4.7, bay: 3.6, base: 0.9, top: 1.2, win: 0 },
  build({ at, box, poly, tris, LIME, GLASS }) {
    // hip roof over a rectangle: dark eave slab overhanging by e, tile slopes in by `inset` (full hip when it reaches
    // the middle), white deck on top otherwise
    const hip = (x0, z0, x1, z1, inset, e = 1.4, lift = 0) => {
      const y = H + lift, half = Math.min(x1 - x0, z1 - z0) / 2 + e, k = Math.min(inset, half), r = k * 0.5;
      const a = [x0 - e, z0 - e, x1 + e, z1 + e], b = [a[0] + k, a[1] + k, a[2] - k, a[3] - k];
      if (lift) poly(LIME, [[x0, z0], [x1, z0], [x1, z1], [x0, z1]], H, lift);
      poly(EAVE, [[a[0], a[1]], [a[2], a[1]], [a[2], a[3]], [a[0], a[3]]], y, 0.4);
      const P = (c, i, j, yy) => [c[i], yy, c[j]], y0 = y + 0.4, y1 = y0 + r, t = [];
      for (const [i, j, m, n] of [[0, 1, 2, 1], [2, 1, 2, 3], [2, 3, 0, 3], [0, 3, 0, 1]])
        t.push(P(a, i, j, y0), P(a, m, n, y0), P(b, m, n, y1), P(a, i, j, y0), P(b, m, n, y1), P(b, i, j, y1));
      tris(TILE, t);
      if (k < half) poly(DECK, [[b[0], b[1]], [b[2], b[1]], [b[2], b[3]], [b[0], b[3]]], y1 - 0.25, 0.3);
    };
    // ---- small animal hospital (west, facing the car park)
    hip(50.2, 797.5, 88.5, 815, 99, 1.6, 0.5);    // north pavilion (emergency)
    hip(64.5, 819.5, 92.5, 865, 5.5);           // long bar
    hip(60.7, 866.5, 86, 888, 99, 1.6, 0.5);    // south pavilion (Entrance B)
    box(at(78, 835, 0, 1), 0xc9c9c4, 9, 2.2, 14, 0, H + 3, 0); // rooftop plant
    box(at(79, 853, 0, 1), 0xc9c9c4, 7, 1.8, 8, 0, H + 3, 0);
    // limestone ground storey with large windows between piers (n piers), on a facade frame o
    const store = (o, w, n) => {
      box(o, LIME, w, 4.8, 0.35, 0, 0, 0.1); box(o, GLASS, w - 3, 2.7, 0.2, 0, 1.2, 0.25);
      for (let i = 0; i < n; i++) box(o, LIME, 1.5, 4.5, 0.3, (i - (n - 1) / 2) * (w - 1.5) / (n - 1), 0, 0.3);
    };
    store(at(64.4, 842.5, -1, -0.028), 43, 5); // west front of the bar
    // glass stair links at each end of the bar
    for (const [x, z, w] of [[65.4, 817.9, 4.6], [67.9, 865.7, 2.6]]) {
      const g = at(x, z, -1, 0);
      box(g, GLASS, w, H - 0.4, 0.9, 0, 0, 0.1); box(g, FRAME, w + 0.3, 0.5, 1.1, 0, H - 0.4, 0.1);
    }
    // Entrance B: glazed doors under a canopy, big window above, in a limestone frame
    const en = at(60.7, 877.2, -1, -0.028);
    box(en, LIME, 9.6, 9.2, 0.4, 0, 0, 0.1);
    box(en, GLASS, 7.6, 3.3, 0.3, 0, 0, 0.3); box(en, GLASS, 7.6, 3.4, 0.3, 0, 5.2, 0.3);
    box(en, FRAME, 9, 0.35, 2.6, 0, 3.7, 1.4);
    // emergency entrance on the west face of the north pavilion: doors, canopy, red sign
    const em = at(50.2, 809, -1, 0);
    box(em, GLASS, 5, 3, 0.3, 0, 0, 0.1); box(em, FRAME, 6.4, 0.35, 2.4, 0, 3.3, 1.2); box(em, 0xb02a26, 5, 0.7, 0.25, 0, 3.65, 2.3);
    // one-storey look for the link to Lynn Hall: limestone piers and glass on its north face
    store(at(48.2, 887.55, 0.028, -1), 23.5, 3); store(at(23, 888.55, 0.027, -1), 25, 3);
    // ---- equine hospital and shared core (south and east)
    hip(60.5, 888.5, 118.5, 925, 7);            // core behind the south pavilion
    hip(36.5, 900.5, 54, 966, 5);               // south-west wing
    hip(34.5, 966.5, 60, 982, 99, 1.4, 0.6);    // its end pavilion
    hip(99.5, 925, 118.5, 967.5, 5);            // middle wing
    hip(132, 913, 160, 963, 6);                 // east (equine wards)
    hip(63.5, 925, 91.5, 942.5, 5);             // surgery block
  },
};

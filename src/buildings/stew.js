// Stewart Center: long red-brick block with clay-tile roof rims. West front (Loeb Playhouse lobby) has three tall
// limestone-framed glass openings above a wide flight of steps; the south front has two hipped entrance pavilions;
// the old library at the east end keeps its hipped roofs; a blank stage house rises near the north-west corner.
const TILE = 0x9c4b36, WALL = 0x8f4c38, PANEL = 0xaeb4b6, DARK = 0x1f2a33;
export default {
  match: 'Stewart Center',
  // clay-tile rim roof set here directly: importing CLASSIC from ../styles.js is circular and arrives undefined
  style: { wall: WALL, roof: TILE, tile: 2.6, h: 13.5, floors: 3, win: 1, bay: 3.4, base: 1.2, top: 1.0 },
  build({ at, box, poly, tris, LIME, GLASS, STEP }) {
    // hipped roof over the rectangle x0..x1, z0..z1, eaves at y0, ridge at y1 along the longer side
    const hip = (x0, x1, z0, z1, y0, y1) => {
      const ns = z1 - z0 > x1 - x0, k = Math.min(x1 - x0, z1 - z0) / 2;
      const a = [x0, y0, z0], b = [x1, y0, z0], c = [x1, y0, z1], d = [x0, y0, z1];
      const p = ns ? [(x0 + x1) / 2, y1, z0 + k] : [x0 + k, y1, (z0 + z1) / 2], q = ns ? [(x0 + x1) / 2, y1, z1 - k] : [x1 - k, y1, (z0 + z1) / 2];
      tris(TILE, ns ? [a, b, p, b, c, q, b, q, p, c, d, q, d, a, p, d, p, q] : [a, b, q, a, q, p, b, c, q, c, d, p, c, p, q, d, a, p]);
    };

    // west front: flat-topped lobby block standing proud of the wall, three framed openings, steps
    const w = at(51.1, 255, -1, 0);
    box(w, WALL, 44, 11.6, 1.6, 0, 0, 0.8);
    box(w, LIME, 44.4, 0.7, 2.0, 0, 11.6, 0.8);
    box(w, LIME, 44.2, 1.0, 1.8, 0, 0, 0.8);
    for (const x of [-13, 0, 13]) {
      box(w, LIME, 9.0, 10.6, 0.5, x, 0.6, 1.7);
      box(w, GLASS, 7.0, 9.6, 0.3, x, 0.9, 1.95);
      box(w, LIME, 7.0, 1.1, 0.4, x, 3.5, 1.95);
      box(w, DARK, 7.0, 0.25, 0.4, x, 3.25, 1.95);
    }
    for (let i = 0; i < 4; i++) box(w, STEP, 40, 0.22, 1.4 + i * 0.9, 0, 0.66 - i * 0.22, 2.3 + i * 0.45);

    // south front: entrance pavilions with three tall bays in a limestone surround under their own hipped roof
    const pavilion = (x0, x1, z0, z1) => {
      const cx = (x0 + x1) / 2, o = at(cx, z1, 0, 1), W = x1 - x0;
      poly(WALL, [[x0 - 0.2, z0], [x1 + 0.2, z0], [x1 + 0.2, z1 + 0.2], [x0 - 0.2, z1 + 0.2]], 0, 15.2);
      poly(LIME, [[x0 - 0.5, z0], [x1 + 0.5, z0], [x1 + 0.5, z1 + 0.5], [x0 - 0.5, z1 + 0.5]], 15.2, 0.7);
      box(o, LIME, W + 0.6, 1.2, 0.5, 0, 0, 0.2);
      box(o, LIME, W + 0.6, 0.5, 0.5, 0, 9.4, 0.2);
      hip(x0 - 0.9, x1 + 0.9, z0 - 3, z1 + 0.9, 15.9, 19.6);
      box(o, LIME, 9.2, 8.8, 0.5, 0, 0, 0.35);
      for (const x of [-2.8, 0, 2.8]) {
        box(o, GLASS, 2.0, 8.0, 0.3, x, 0.3, 0.55);
        box(o, PANEL, 2.0, 1.9, 0.34, x, 3.0, 0.55);
        box(o, LIME, 2.6, 2.6, 0.3, x, 10.6, 0.25);
        box(o, GLASS, 2.0, 2.0, 0.3, x, 10.9, 0.33);
      }
      for (let i = 0; i < 2; i++) box(o, STEP, 11, 0.2, 1.2 + i, 0, 0.2 - i * 0.2, 0.8 + i * 0.5);
    };
    pavilion(78.6, 93.5, 276, 288.7);
    pavilion(147, 162.3, 278, 288.5);

    // old library at the east end: hipped tile roofs rising from the roof deck (two north wings and a cross range)
    hip(137.6, 149, 210.5, 236, 15.1, 18.6);
    hip(159.5, 170.7, 210.5, 236, 15.1, 18.6);
    hip(137.6, 170, 236, 255, 15.1, 20.2);

    // stage house: blank brick box above the roofs near the north-west corner
    poly(WALL, [[83.1, 196.8], [97.8, 196.8], [97.8, 231], [83.1, 231]], 0, 19);
    poly(LIME, [[82.8, 196.5], [98.1, 196.5], [98.1, 231.3], [82.8, 231.3]], 19, 0.6);
  },
};

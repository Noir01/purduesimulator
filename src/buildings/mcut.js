// John T. McCutcheon Residence Hall (1964): an "H" of two eight-storey red-brick slabs running east-west, with
// stacked window-and-blue-spandrel strips between brick piers over a limestone ground floor, joined by a low
// flat-roofed commons whose east front is glazed behind precast concrete screen panels.
const WALL = 0x9b4b3a, STRIP = 0x6f8ea6, PANE = 0x2f3c48, SCREEN = 0xbdb5a3, METAL = 0xb8bab8, ROOF = 0x9c988d;
const H = 26.5, LOW = 7, GROUND = 3.7;
export default {
  match: 'McCutcheon Hall',
  // the OSM outline (slabs, links and commons in one) becomes the low commons; the slabs are built below
  style: { wall: WALL, roof: ROOF, h: LOW, solid: H, floors: 2, fh: 3.5, win: 1, bay: 4, base: 0.9, top: 0.7 },
  build({ at, box, poly, LIME }) {
    const rect = (x0, z0, x1, z1, g) => [[x0 - g, z0 - g], [x1 + g, z0 - g], [x1 + g, z1 + g], [x0 - g, z1 + g]];
    for (const [x0, z0, x1, z1] of [[-1220.4, 203.8, -1157.4, 216.2], [-1220, 277, -1156.8, 289.7]]) {
      const xc = (x0 + x1) / 2, zc = (z0 + z1) / 2, len = x1 - x0, n = 10, step = len / n;
      poly(LIME, rect(x0, z0, x1, z1, 0.4), 0, GROUND);
      poly(WALL, rect(x0, z0, x1, z1, 0.2), GROUND, H - GROUND);
      poly(LIME, rect(x0, z0, x1, z1, 0.4), H, 0.5);
      // window strips on the long faces, corridor windows in the end walls
      for (const [oz, z] of [[-1, z0 - 0.2], [1, z1 + 0.2]]) {
        const o = at(xc, z, 0, oz);
        for (let k = 0; k < n; k++) box(o, STRIP, 2, H - GROUND - 1.6, 0.3, (k - (n - 1) / 2) * step, GROUND + 0.4, 0);
      }
      for (const [ox, x] of [[-1, x0 - 0.2], [1, x1 + 0.2]]) box(at(x, zc, ox, 0), STRIP, 1.8, H - 2.2, 0.3, 0, 1, 0);
      // lift and plant penthouse
      box(at(xc, zc, 0, 1), METAL, 15, 3.6, 7.5, 0, H + 0.5, 0);
    }
    // commons: east front of glass behind concrete screen panels under a metal fascia; rooftop plant
    for (const [x, z, w, us] of [[-1151.5, 259.25, 13.5, [-4.5, 0, 4.5]], [-1154, 247.75, 9.5, [-2.4, 2.4]]]) {
      const o = at(x, z, 1, 0);
      box(o, PANE, w - 0.4, LOW - 1.5, 0.3, 0, 0.6, 0.1);
      for (const u of us) box(o, SCREEN, 3.2, LOW - 1.6, 0.5, u, 0.6, 0.5);
      box(o, METAL, w + 0.4, 0.8, 1.4, 0, LOW - 0.8, 0.5);
    }
    box(at(-1188, 246.5, 0, 1), METAL, 18, 2.6, 12, 0, LOW, 0);
  },
};

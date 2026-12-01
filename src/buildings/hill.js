// Hillenbrand Hall (1993): two eight-storey red-brick residence towers, each an L with raised stair blocks, either
// side of a low dining and commons block that runs diagonally between them. The commons end has octagonal corner
// pavilions under green standing-seam roofs with lanterns, and green-fascia entrance canopies to the north and east.
const WALL = 0x9a4a3c, DARK = 0x6e372d, GREEN = 0x78ab93, SEAM = 0x5f8f79, PANE = 0x2b3a46, FLAT = 0x8f8a80;
const POD = 6.5, H = 27, FH = 3.3;
const NW = [[-1082.7, 9], [-1087.2, 9.1], [-1087.2, 6.1], [-1098.1, 6.1], [-1098.2, 35.4], [-1099.8, 37.2], [-1126, 37.1],
  [-1126, 41.2], [-1128.8, 41.2], [-1128.9, 52.2], [-1089.5, 52.3], [-1082.8, 52.3]];
const SE = [[-1057.4, 77.6], [-1014.7, 77.6], [-1014.7, 81.8], [-1011.3, 81.8], [-1011.3, 92.8], [-1040.9, 92.8],
  [-1042.7, 94.6], [-1042.6, 120.8], [-1046.5, 120.8], [-1046.5, 123.3], [-1057.3, 123.3]];

export default {
  match: 'Hillenbrand',
  // the OSM footprint (towers and commons in one outline) becomes the low commons block; the towers are built below
  style: { wall: WALL, trim: DARK, roof: FLAT, h: POD, floors: 1, fh: POD, win: 1, bay: 5.5, base: 0.8, top: 0.7 },
  build({ at, put, box, prism, poly, THREE }) {
    const sign = p => Math.sign(p.reduce((a, [x, z], i) => { const [u, v] = p[(i + 1) % p.length]; return a + x * v - u * z; }, 0));
    // unit outward normal of edge i
    const out = (p, i, s) => { const [x, z] = p[i], [u, v] = p[(i + 1) % p.length], l = Math.hypot(u - x, v - z); return [s * (v - z) / l, -s * (u - x) / l, l]; };
    const grow = (p, d) => {
      const s = sign(p);
      return p.map(([x, z], i) => {
        const a = out(p, (i + p.length - 1) % p.length, s), b = out(p, i, s), k = d / (1 + a[0] * b[0] + a[1] * b[1]);
        return [x + (a[0] + b[0]) * k, z + (a[1] + b[1]) * k];
      });
    };
    const tower = (p, roof, blocks) => {
      const q = grow(p, 0.2), s = sign(q);
      poly(WALL, q, 0, H);
      poly(DARK, grow(p, 0.45), H, 0.6);
      poly(roof, grow(p, -0.5), H + 0.6, 0.1);
      for (const [x0, z0, x1, z1] of blocks) { // stair and lift blocks rising above the parapet
        poly(WALL, [[x0, z0], [x1, z0], [x1, z1], [x0, z1]], H, 2.6);
        poly(DARK, [[x0 - 0.2, z0 - 0.2], [x1 + 0.2, z0 - 0.2], [x1 + 0.2, z1 + 0.2], [x0 - 0.2, z1 + 0.2]], H + 2.6, 0.4);
      }
      q.forEach(([x, z], i) => { // punched windows on every face long enough to hold rooms
        const [u, v] = q[(i + 1) % q.length], [nx, nz, len] = out(q, i, s);
        if (len < 8) return;
        const o = at((x + u) / 2, (z + v) / 2, nx, nz), n = Math.floor((len - 2) / 3.6);
        for (let f = 0; f < 8; f++) {
          box(o, DARK, len, 0.25, 0.1, 0, f * FH + 0.15, 0);
          for (let k = 0; k < n; k++) box(o, PANE, 1.3, 1.7, 0.12, (k - (n - 1) / 2) * 3.6, f * FH + 1.1, 0);
        }
      });
    };
    tower(NW, 0xa9a59b, [[-1095.5, 6.5, -1088, 11.5], [-1128.4, 42.5, -1123.5, 50.5], [-1098, 38, -1089.5, 46.5]]);
    tower(SE, 0x4b4d50, [[-1016, 82.3, -1011.8, 90.5], [-1055.5, 118, -1047.5, 122.8], [-1057, 78, -1048.5, 86.5]]);

    // octagonal pavilions on the chamfered corners of the commons, and on the south bump beside the loading dock
    const O = at(0, 0, 0, 1), oct = (rt, rb, h) => new THREE.CylinderGeometry(rt, rb, h, 8).rotateY(Math.PI / 8);
    for (const [x, z, r] of [[-1062.7, 34, 8.7], [-1039.3, 34.1, 8.7], [-1039.3, 57.2, 8.7], [-1088.7, 109.3, 8.3]]) {
      put(oct(r, r, 1.3), GREEN, O, x, POD + 0.65, z);
      put(oct(r * 0.38, r - 0.4, 2.6), SEAM, O, x, POD + 2.6, z);
      put(oct(r * 0.36, r * 0.36, 1.3), PANE, O, x, POD + 4.55, z);
      put(oct(r * 0.42, r * 0.42, 0.3), GREEN, O, x, POD + 5.35, z);
      put(oct(0.2, r * 0.42, 0.9), SEAM, O, x, POD + 5.95, z);
    }
    // entrances in the recesses facing the two drop-off circles: glazed doors under a deep green fascia on brick piers
    for (const [x, z, ox, oz, w] of [[-1051, 28.7, 0, -1, 11.7], [-1034, 45.7, 1, 0, 11.2]]) {
      const o = at(x, z, ox, oz);
      box(o, PANE, w - 1, 3.3, 0.3, 0, 0, 0.1);
      box(o, GREEN, w + 1.5, 1.5, 3.6, 0, 3.4, 1.4);
      for (const s of [-1, 1]) box(o, WALL, 1, 3.4, 1, s * (w / 2 + 0.1), 0, 2.6);
    }
    // long green ridge roof down the commons towards the dock, and rooftop plant
    const spine = at(-1117, 102.2, 1, -1);
    prism(spine, GREEN, [[-3.6, 0], [3.6, 0], [0, 1.9]], 54, 0, POD, 0);
    box(spine, 0x77797a, 5, 1.6, 9, 7.5, POD, 44); box(spine, 0x77797a, 4, 1.3, 5, 8, POD, 33);
  },
};

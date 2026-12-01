// Niswonger Aviation Technology Building: low flat-roofed red brick blocks beside the airport ramp. The 2009 addition
// (north) and the 1930s terminal/hangar (south) are joined by a glazed concourse under a white mono-pitch roof that
// rises to the south and juts out over the west entrance: glass wall, deep beige canopy and a brick pier at its corner.
const WALL = 0xa8553f, ROOF = 0x3b3d41, TEAL = 0x4f9a9c, DARK = 0x20262b, BEIGE = 0xcdc6b6, METAL = 0xdcdcd8, H = 5.5;
export default {
  match: 'Niswonger',
  style: { wall: WALL, roof: ROOF, h: H, floors: 1, bay: 999, base: 0.3, top: 0.35, solid: 8 },
  build({ at, box, poly, tris, LIME }) {
    const roofY = z => 10.2 - 0.3 * (1207.8 - z); // concourse roof plane, high edge on the south
    const quad = (hex, a, b, c, d) => tris(hex, [a, b, c, a, c, d]);
    // glass wall from (x0, z0) to (x1, z1), from y0 up to the underside of the sloping roof
    const glass = (x0, z0, x1, z1, y0) => quad(TEAL, [x0, y0, z0], [x1, y0, z1], [x1, roofY(z1) - 0.4, z1], [x0, roofY(z0) - 0.4, z0]);
    // limestone coping with the dark roof set just inside it
    const cap = (pts, y) => {
      const cx = pts.reduce((t, q) => t + q[0], 0) / pts.length, cz = pts.reduce((t, q) => t + q[1], 0) / pts.length;
      poly(LIME, pts, y, 0.3); poly(ROOF, pts.map(([x, z]) => [x + Math.sign(cx - x) * 0.4, z + Math.sign(cz - z) * 0.4]), y, 0.34);
    };

    // taller parts: service strip along the east side, the old building on the south with its ramp-side tower bay
    const NE = [[-1288.5, 1168.3], [-1273, 1168.2], [-1272.5, 1205.7], [-1288.5, 1205.7]];
    const SE = [[-1288.4, 1205.7], [-1276.1, 1205.7], [-1275.4, 1241.7], [-1288, 1241.5]];
    const OLD = [[-1318.4, 1207.4], [-1288.4, 1207.4], [-1288.4, 1238.2], [-1298.9, 1238.2], [-1300.5, 1239.8], [-1305.8, 1239.6], [-1307.4, 1238.1], [-1318.3, 1237.7]];
    const TOWER = [[-1307.4, 1238.1], [-1305.8, 1239.6], [-1300.5, 1239.8], [-1298.9, 1238.2], [-1298.9, 1233.5], [-1307.4, 1233.5]];
    poly(WALL, NE, H, 2.7); cap(NE, H + 2.7);
    poly(WALL, SE, H, 2); cap(SE, H + 2);
    poly(WALL, OLD, H, 2); cap(OLD, H + 2);
    poly(WALL, TOWER, H + 2, 2.6); poly(TEAL, TOWER.map(([x, z]) => [-1303.15 + (x + 1303.15) * 0.9, 1236.6 + (z - 1236.6) * 0.9]), H + 4.6, 1.8); cap(TOWER, H + 6.4);
    // tall windows of the old building (west and south, towards the ramp)
    const ow = at(-1318.4, 1222.3, -1, 0), os = at(-1303.2, 1238.1, 0, 1);
    box(ow, DARK, 24, 3, 0.25, 0, 1.6, 0);
    for (const u of [-10, 10]) box(os, DARK, 7, 3, 0.25, u, 1.6, 0);
    box(os, DARK, 2.4, 2.6, 0.25, 0, 0, 1.75);

    // concourse: white roof slab, glass west end and clerestories
    const [a, b, c, d] = [[-1336, 1194.5], [-1288.5, 1204], [-1288.5, 1207.8], [-1336, 1207.8]];
    const T = [a, b, c, d].map(([x, z]) => [x, roofY(z), z]), B = T.map(([x, y, z]) => [x, y - 0.45, z]);
    quad(METAL, ...T); quad(METAL, ...B);
    for (let i = 0; i < 4; i++) quad(METAL, T[i], T[(i + 1) % 4], B[(i + 1) % 4], B[i]);
    glass(-1331.2, 1195.6, -1288.5, 1204.2, H); // north clerestory over the addition's roof
    glass(-1331.2, 1195.6, -1333.0, 1203.6, H); // west end
    glass(-1333.0, 1203.6, -1318.9, 1206.6, H);
    glass(-1318.9, 1207.2, -1288.5, 1207.2, H + 2.3); // south clerestory over the old building

    // west front; local x runs south along the slanted wall from its north corner
    const w = at(-1325.8, 1169.8, -0.977, -0.211);
    box(w, TEAL, 10.6, 4.3, 0.5, 26.8, 0, 0.05); // glazed entrance
    for (const u of [23.3, 26.8, 30.3]) box(w, DARK, 0.2, 4.3, 0.6, u, 0, 0.05);
    box(w, DARK, 2.2, 2.5, 0.3, 30.6, 0, 0.3);
    box(w, WALL, 2.4, 6.3, 2.6, 33.5, 0, -0.5); box(w, LIME, 2.7, 0.3, 2.9, 33.5, 6.3, -0.5); // corner pier
    box(w, BEIGE, 21.5, 0.8, 2.8, 21.4, 4.3, 0.9); // canopy
    box(w, TEAL, 9.6, 1, 0.25, 15.6, 3.25, 0); box(w, TEAL, 1.4, 3.2, 0.25, 20.6, 0.4, 0);
    box(w, DARK, 15, 1, 0.25, 9.5, 1.9, 0); box(w, TEAL, 5, 0.8, 0.3, 6.5, 2, 0); box(w, 0xe8e8e4, 4, 0.3, 0.3, 14, 2.4, 0); // sign band
    // north wall ribbons (local x runs west)
    const n = at(-1307, 1169.8, 0, -1);
    box(n, TEAL, 11, 1, 0.25, -8.5, 3.3, 0); box(n, TEAL, 1.2, 2.6, 0.25, -13.4, 0.8, 0); box(n, DARK, 16, 0.9, 0.25, 7, 2, 0);
  },
};

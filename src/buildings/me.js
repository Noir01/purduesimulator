// Mechanical Engineering: 1930s red-brick block with a tile roof and a limestone arched door facing the Purdue Mall,
// plus the 2011 Gatewood Wing at the south-west end (flat roof, dark metal cornice, limestone arch at its west corner,
// skylights over the Hollander Atrium). Footprint from world.json, in metres.
const P = [[63.2, -112.7], [66.5, -108.7], [64.4, -107], [62.6, -109.2], [47.1, -96.6], [42.7, -92.9], [43, -75.2], [89.1, -67.2],
  [89.9, -71.5], [94.4, -70.8], [95.1, -75], [99.7, -74.3], [104.1, -73.6], [104.6, -77.2], [114.8, -85.5], [115.9, -84.1],
  [119.7, -87.2], [127.2, -77.9], [129.6, -79.8], [131.8, -77.2], [135.8, -80.5], [137.2, -77.9], [144.5, -79.1], [143.3, -91],
  [113.6, -127.9], [118.3, -131.7], [147.6, -95], [159.2, -104.4], [130, -141.3], [130.8, -142], [117.9, -157.5]];
const H = 17.5, WALL = 0x96503a, DARK = 0x1f2a33, METAL = 0x4a302a;
// Gatewood Wing: the part south-west of the notch in the mall front (footprint points 2..8, closed along the old building's end)
const GW = [P[2], P[3], P[5], P[6], P[7], P[8], [93.3, -71.5]];
const grow = (pts, k) => { const cx = pts.reduce((a, p) => a + p[0], 0) / pts.length, cz = pts.reduce((a, p) => a + p[1], 0) / pts.length; return pts.map(([x, z]) => [cx + (x - cx) * k, cz + (z - cz) * k]); };
const arch = (r, w, n = 10) => { // half-ring profile: outer radius r, thickness w
  const a = []; for (let i = 0; i <= n; i++) a.push([-r * Math.cos(Math.PI * i / n), r * Math.sin(Math.PI * i / n)]);
  for (let i = n; i >= 0; i--) a.push([-(r - w) * Math.cos(Math.PI * i / n), (r - w) * Math.sin(Math.PI * i / n)]);
  return a;
};

export default {
  match: 'Mechanical Engineering',
  // CLASSIC's roof values written out: in the built bundle ../styles.js is not initialised yet when this module runs
  style: { wall: WALL, roof: 0x9c4b36, tile: 2.6, h: H, floors: 4, win: 1, bay: 3.2, base: 1.0, top: 1.0 },
  build({ at, box, prism, poly, put, THREE, LIME, GLASS, STEP }) {
    // limestone belt courses: water table above the ground floor on every long wall, sill band under the top floor
    for (let i = 0; i < P.length; i++) {
      const [x0, z0] = P[i], [x1, z1] = P[(i + 1) % P.length], L = Math.hypot(x1 - x0, z1 - z0);
      if (L < 8) continue;
      const o = at((x0 + x1) / 2, (z0 + z1) / 2, (z1 - z0) / L, (x0 - x1) / L);
      box(o, LIME, L + 0.3, 0.5, 0.3, 0, 4.6, 0);
      if (i > 12) box(o, LIME, L + 0.3, 0.35, 0.3, 0, 12.5, 0);
    }

    // old main entrance on the mall front, towards the north-east end: limestone surround, arched door, plaque, steps
    const m = at(104.8, -146.8, -0.634, -0.773);
    box(m, LIME, 6.2, 6.4, 0.7, 0, 0.9, 0.2);
    prism(m, LIME, arch(3.1, 3.1, 12).slice(0, 13), 0.7, 0, 7.3, -0.15);
    box(m, DARK, 3, 4.6, 0.2, 0, 0.9, 0.52);
    prism(m, DARK, arch(1.5, 1.5, 10).slice(0, 11), 0.2, 0, 5.5, 0.42);
    put(new THREE.CylinderGeometry(1.1, 1.1, 0.3, 16).rotateX(Math.PI / 2), LIME, m, 0, 12.2, 0.2);
    for (let i = 0; i < 3; i++) box(m, STEP, 7.5, 0.3, 0.8, 0, 0.6 - i * 0.3, 0.95 + i * 0.8);

    // Gatewood Wing: brick parapet over the tile roof, dark metal cornice, skylights over the atrium
    poly(WALL, GW, H - 0.2, 2.4);
    poly(METAL, grow(GW, 1.03), H + 2.2, 0.6);
    const s = at(74.4, -85.2, -0.773, 0.634);
    for (let i = 0; i < 5; i++) box(s, GLASS, 3.2, 1.3, 7, -9 + i * 4.5, H + 2.8, 0);

    // Gatewood entrance at the west end of its mall front: free-standing limestone arch in front of a glazed lobby
    const g = at(47.6, -97, -0.634, -0.773);
    box(g, DARK, 5.2, 4.6, 0.3, 0, 0, 0.05);
    for (const x of [-2.6, 2.6]) { box(g, LIME, 1.1, 4.6, 1.1, x, 0, 0.75); box(g, LIME, 1.4, 0.45, 1.4, x, 0, 0.75); }
    box(g, LIME, 6.3, 0.7, 1.1, 0, 4.2, 0.75);
    prism(g, LIME, arch(3.15, 1.0, 12), 1.1, 0, 4.9, 0.2);
    box(g, LIME, 0.9, 1.1, 1.2, 0, 7.5, 0.75);
    box(g, WALL, 4.6, 3.2, 0.2, 0, 4.9, 0.1);
    // brick corner pier with the date stone, right of the arch
    const c = at(43.9, -93.9, -0.634, -0.773);
    box(c, WALL, 2.6, H + 2, 0.7, 0, 0, 0.1);
    box(c, LIME, 2.8, 1.1, 0.8, 0, 4.3, 0.1);
    box(c, LIME, 1, 0.7, 0.1, 0, 1.6, 0.5);
  },
};

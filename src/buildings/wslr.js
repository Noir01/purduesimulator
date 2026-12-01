// Whistler Hall of Agricultural Research (1983) and Pfendler Hall (1902), which share one OpenStreetMap outline.
// Whistler (south): near-windowless brick boxes with dark red copings, thin ribbon windows, an entrance recessed
// into the north-west corner, lower stepped blocks at both ends, a rooftop duct rack and a greenhouse on the south.
// Pfendler (north, towards State Street): limestone basement, two tall storeys of windows, clay-tile hipped roofs
// over the main bar and two rear wings, and a taller centre pavilion with three arched doors.
const WB = 0x8b4c3d, COPE = 0x6b2c2a, FLAT = 0xb4b2ac, DARK = 0x1c2228, PB = 0x96513a, TILE = 0x94503c, PANE = 0x3d5468;
const H = 13.5, BASE = 2.4, EAVE = 12.2, CORN = 13;

// rectilinear outline helpers; d > 0 moves inwards
const turn = p => Math.sign(p.reduce((a, [x, z], i) => { const [u, v] = p[(i + 1) % p.length]; return a + x * v - u * z; }, 0));
const inward = (p, i, s) => { const [x, z] = p[i], [u, v] = p[(i + 1) % p.length], l = Math.hypot(u - x, v - z); return [-(v - z) / l * s, (u - x) / l * s]; };
const off = (p, d) => { const s = turn(p); return p.map(([x, z], i) => { const a = inward(p, (i + p.length - 1) % p.length, s), b = inward(p, i, s); return [x + (a[0] + b[0]) * d, z + (a[1] + b[1]) * d]; }); };
// cut a window notch every `bay` metres into each long edge, leaving brick piers between them
const comb = (p, bay, w, d) => {
  const s = turn(p), out = [];
  p.forEach(([x, z], i) => {
    const [u, v] = p[(i + 1) % p.length], len = Math.hypot(u - x, v - z), n = Math.floor((len - 1.2) / bay), [nx, nz] = inward(p, i, s);
    out.push([x, z]);
    for (let k = 0; k < n; k++) for (const [t, e] of [[-w / 2, 0], [-w / 2, d], [w / 2, d], [w / 2, 0]]) {
      const f = (len / 2 + (k - (n - 1) / 2) * bay + t) / len;
      out.push([x + (u - x) * f + nx * e, z + (v - z) * f + nz * e]);
    }
  });
  return out;
};
const rect = (x0, z0, x1, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];

const MAIN = [[-140.3, 448.3], [-108.8, 448.3], [-108.8, 509.5], [-134.5, 509.5], [-134.5, 473], [-140.3, 473]];
const DOOR = [...MAIN, [-140.3, 455.8], [-137.3, 455.8], [-137.3, 450.3], [-140.3, 450.3]]; // recessed entrance
const PFEN = [[-140.4, 391.4], [-121, 391.4], [-121, 389.9], [-107.9, 389.9], [-107.9, 391.4], [-88.5, 391.4], [-88.5, 412.8],
  [-95.2, 412.8], [-95.2, 436.5], [-131.8, 436.5], [-131.8, 412.4], [-140.4, 412.4]];

export default {
  match: 'Whistler Hall',
  // the outline (two buildings, low blocks and a greenhouse) becomes a plinth; the volumes are built below
  style: { wall: WB, trim: WB, roof: FLAT, h: 0.6, solid: H, floors: 1, bay: 999, base: 0, top: 0 },
  build({ at, box, prism, poly, tris, LIME, STEP }) {
    // brick block with a dark red coping and a flat roof inside the parapet
    const mass = (p, h, roof = FLAT, y0 = 0) => {
      poly(WB, p, y0, h - y0); poly(COPE, off(p, -0.12), h, 0.3); poly(roof, off(p, 0.45), h + 0.3, 0.05);
    };
    const hip = (x0, z0, x1, z1, y, r) => { // hipped roof over a rectangle, ridge along the longer side
      const ew = x1 - x0 >= z1 - z0, s = Math.min(x1 - x0, z1 - z0) / 2;
      const a = ew ? [x0 + s, y + r, z0 + s] : [x0 + s, y + r, z0 + s], b = ew ? [x1 - s, y + r, z0 + s] : [x0 + s, y + r, z1 - s];
      const nw = [x0, y, z0], ne = [x1, y, z0], se = [x1, y, z1], sw = [x0, y, z1];
      tris(TILE, ew ? [nw, ne, b, nw, b, a, se, sw, a, se, a, b, sw, nw, a, ne, se, b] : [sw, nw, a, sw, a, b, ne, se, b, ne, b, a, nw, ne, a, se, sw, b]);
    };

    // ---- Whistler Hall
    poly(WB, DOOR, 0, 3.1); mass(MAIN, H, FLAT, 3.1);
    box(at(-137.3, 453.05, -1, 0), DARK, 5.3, 2.9, 0.2, 0, 0, 0.12); // glazed doors at the back of the recess
    const w = at(-140.3, 460.65, -1, 0), e = at(-108.8, 479, 1, 0);
    box(w, DARK, 22.6, 0.8, 0.16, 0.7, 7, 0); box(w, DARK, 14.5, 1.7, 0.16, 3.3, 0.9, 0); // west ribbons either side of the door
    box(at(-134.5, 484.85, -1, 0), DARK, 20, 0.8, 0.16, 0, 7, 0);
    box(e, DARK, 56, 0.8, 0.16, 0, 7, 0); box(e, DARK, 56, 0.8, 0.16, 0, 3.2, 0);
    // stepped link towards Pfendler, low south-west block, service strip and greenhouse on the south
    mass(rect(-135.2, 438.6, -124.5, 448.3), 6); mass(rect(-130.6, 438.6, -124.5, 448.3), 9.2, FLAT, 6);
    mass(rect(-124.5, 436.4, -108.8, 448.3), 11.4);
    mass(rect(-140.6, 496.7, -134.5, 509.5), 8.5);
    mass([[-138.2, 509.5], [-109.7, 509.5], [-109.7, 515.2], [-131.4, 515.2], [-131.4, 513.3], [-138.2, 513.3]], 5, COPE);
    const GH = rect(-126.3, 515.2, -110.4, 525.1);
    poly(WB, GH, 0, 0.9); poly(0xa9c4c8, off(GH, 0.1), 0.9, 2.5); poly(0xe8e8e2, GH, 3.4, 0.2);
    prism(at(-110.4, 520.15, -1, 0), 0xb6ced0, [[-4.95, 0], [4.95, 0], [0, 1.7]], 15.9, 0, 3.6, 0);
    // roof: exhaust duct rack along the east side, two air handlers
    const r = at(-113.2, 480, 0, 1);
    box(r, 0x9aa1a6, 3.2, 1.5, 54, 0, H + 0.3, 0); box(r, 0x8a9096, 12, 1, 1.4, -6, H + 0.3, 4);
    box(r, 0xa7a9a6, 6, 2.4, 9, -11, H + 0.3, -16); box(r, 0xa7a9a6, 5, 2, 7, -10, H + 0.3, 17);

    // ---- Pfendler Hall: glass core behind a comb of brick piers, brick spandrels between the two window rows
    poly(LIME, off(PFEN, -0.15), 0, BASE + 0.3);
    poly(PANE, off(PFEN, 0.22), BASE, EAVE - BASE);
    poly(PB, comb(PFEN, 3.2, 1.5, 0.3), BASE, EAVE - BASE);
    for (const [y, h] of [[BASE, 1], [6.6, 1.4], [11.2, 1]]) poly(PB, PFEN, y, h);
    poly(LIME, off(PFEN, -0.35), EAVE, CORN - EAVE);
    poly(FLAT, rect(-122.5, 413, -105, 436), CORN, 0.12); // flat roof between the rear wings
    hip(-140.8, 391, -88.1, 413.3, CORN, 5.6);
    hip(-132.2, 404, -121.8, 437, CORN, 3.2); hip(-105.8, 404, -95.4, 437, CORN, 3.2);
    // centre pavilion: raised attic, pyramid roof, limestone ground storey with three arched doors and steps
    poly(PB, rect(-121.2, 389.7, -107.7, 401.5), CORN, 1.4); poly(LIME, rect(-121.5, 389.4, -107.4, 401.8), CORN + 1.4, 0.4);
    hip(-121.8, 389.1, -107.1, 402.1, CORN + 1.8, 4.6);
    const n = at(-114.45, 389.9, 0, -1);
    box(n, LIME, 13.5, 6.9, 0.5, 0, 0, 0);
    const arch = [[-1.1, 0], [1.1, 0], [1.1, 2.6], [0.78, 3.38], [0, 3.7], [-0.78, 3.38], [-1.1, 2.6]];
    for (const u of [-3.6, 0, 3.6]) prism(n, 0x2a1f1a, arch, 0.15, u, 1.6, 0.2);
    for (let i = 0; i < 2; i++) box(n, STEP, 11, 0.8, 1.6, 0, 0.8 - i * 0.8, 1.05 + i * 1.6);
  },
};

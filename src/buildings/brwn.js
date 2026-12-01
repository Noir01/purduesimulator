// Herbert C. Brown Laboratory of Chemistry (1973): long five-storey red-brick bar with windowless ends, slit windows
// running the full height of each bay, white concrete service piers that break the roofline on both long sides, a
// ribbed concrete parapet, and a lower concrete-and-glass link to Wetherill on the west.
const H = 22.5, PAR = 19.9, BASE = 4.2, WALL = 0x96503a, CONC = 0xd8d4c8, DARK = 0x262c33, DECK = 0x6f6c66;
const N = 60.45, NC = 57.05, S = 94.35; // north face, projecting north centre, south face
// main block, slightly outside the map outline so it hides the link-height walls the style draws there
const MAIN = [[143.55, N], [172.95, N], [172.95, NC], [196.05, NC], [196.05, N], [225.75, N], [225.75, 67.5], [233.4, 67.5],
  [233.4, 74.45], [236.65, 74.45], [236.65, 79.05], [233.4, 79.05], [233.4, 86.05], [226.1, 86.05], [226.1, S], [143.55, S],
  [143.55, 87.15], [139.15, 87.15], [139.15, 68.05], [143.55, 68.05]];
const grow = d => MAIN.map(([x, z]) => [x + Math.sign(x - 188) * d, z + Math.sign(z - 77) * d]);

export default {
  match: 'BRWN',
  // the style draws the west link (concrete fins over glass, four storeys); the brick bar is built below
  style: { wall: CONC, trim: CONC, roof: DECK, h: 16, solid: H, floors: 1, win: 3, pil: 1, bay: 2.1, base: 0.5, top: 1.3 },
  build({ at, box, poly, tris }) {
    const o = at(0, 0, 0, 1); // world-aligned frame
    poly(CONC, MAIN, 0, BASE); // concrete ground floor
    poly(WALL, MAIN, BASE, PAR - BASE);
    poly(CONC, grow(0.35), PAR, H - PAR); // overhanging parapet band
    poly(DECK, grow(-0.7), H, 0.06);
    poly(CONC, [[162, 70], [208, 70], [208, 85], [162, 85]], H, 3); // mechanical penthouse

    // slit windows: every bay between the piers, none on the end blocks
    const slits = [], strip = (x, z, out) => {
      const a = x - 0.32 * out, b = x + 0.32 * out, zz = z + 0.06 * out; // out: -1 north face, +1 south face
      slits.push([a, BASE + 0.5, zz], [b, BASE + 0.5, zz], [b, PAR, zz], [a, BASE + 0.5, zz], [b, PAR, zz], [a, PAR, zz]);
    };
    const run = (x0, x1, z, out) => { const n = Math.round((x1 - x0) / 1.55); for (let i = 0; i < n; i++) strip(x0 + (i + 0.5) * (x1 - x0) / n, z, out); };
    for (const [x0, x1] of [[152, 156.6], [160.4, 169.6], [199.4, 208.6], [212.3, 217]]) run(x0, x1, N, -1);
    for (const [x0, x1] of [[173.6, 182.4], [186.6, 195.4]]) run(x0, x1, NC, -1);
    for (const [x0, x1] of [[152, 156.9], [160.9, 170.1], [173.9, 182.5], [187.2, 196], [199.7, 208.9], [212.7, 217]]) run(x0, x1, S, 1);
    tris(DARK, slits);

    // concrete piers, taller than the parapet
    for (const x of [158.5, 171.4, 197.6, 210.5]) box(o, CONC, 4, H + 1.3, 2.4, x, 0, 60.3);
    box(o, CONC, 4, H + 1.3, 1.6, 184.5, 0, 57.4);
    for (const x of [158.9, 172, 197.85, 210.8]) box(o, CONC, 4, H + 1.3, 2.6, x, 0, 94.2);
    box(o, CONC, 4.9, H + 1.3, 4.4, 184.85, 0, 95.1);

    // shadowed ground-floor recesses between the piers on the north side, doors on the south side and east end
    for (const x of [165, 204]) box(o, DARK, 8.6, 3.3, 0.3, x, 0.2, N);
    for (const x of [178, 191]) box(o, DARK, 8, 3.3, 0.3, x, 0.2, NC);
    for (const x of [165.5, 204.3]) { box(o, DARK, 3, 2.7, 0.3, x, 0.2, S); box(o, CONC, 4.4, 0.35, 1.8, x, 3, S + 0.8); }
    box(o, DARK, 0.3, 2.9, 3.2, 236.65, 0.2, 76.75);
    // open passage under the link
    for (const z of [69.2, 86.2]) box(o, DARK, 15, 3.4, 0.3, 130, 0.2, z);
  },
};

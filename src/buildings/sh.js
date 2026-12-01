// South Hall (2026): eight-storey red-brick residence hall in a zig-zag plan south of Hillenbrand. Limestone band over
// the ground floor, a limestone entrance bay with a glass lounge stack and black canopy in the south courtyard corner,
// limestone-framed glass lounge stacks wrapping the wing corners, tall limestone-framed glazed strips on the main bar.
const WALL = 0x8e4d3c, PANE = 0x6f93a8, DARK = 0x23262b, H = 28, G = 4.4, F = (H - G) / 7;
const P = [[-1120.6, 155.7], [-1111.6, 163.6], [-1098.9, 152.4], [-1058.3, 151.5], [-1058.2, 165], [-1009.3, 165.6], [-1009.1, 151],
  [-1041.7, 150.9], [-1041.5, 138.8], [-1067.7, 138.9], [-1069.6, 110.1], [-1082.8, 120.5], [-1081.9, 139], [-1102.7, 138.7]];
export default {
  match: 'South Hall (SH)',
  style: { wall: WALL, roof: 0x8d8f8c, h: H, floors: 8, fh: H / 8, bay: 3.3, base: 0.5, top: 0.6, win: 0 },
  build({ at, box, poly, LIME }) {
    // limestone band over the ground floor, on every face
    let area = 0; P.forEach(([x, z], i) => { const [x2, z2] = P[(i + 1) % P.length]; area += x * z2 - x2 * z; });
    const s = Math.sign(area);
    P.forEach(([x, z], i) => {
      const [x2, z2] = P[(i + 1) % P.length], dx = x2 - x, dz = z2 - z, len = Math.hypot(dx, dz);
      box(at((x + x2) / 2, (z + z2) / 2, s * dz / len, -s * dx / len), LIME, len + 0.3, 0.55, 0.4, 0, G - 0.55, 0.05);
    });

    // entrance bay at the east end of the bar's south face: limestone, glass lounges on the right, black canopy
    const e = at(-1063.1, 151.6, 0, 1);
    box(e, LIME, 9.4, H + 0.9, 1.2, 0, 0, 0);
    box(e, PANE, 4.4, H - G - 1.2, 0.3, 2, G + 0.6, 0.55);
    for (const x of [-3.4, -1.3]) box(e, PANE, 1.1, H - G - 3, 0.3, x, G + 1.6, 0.55);
    for (let f = 1; f < 7; f++) box(e, LIME, 9.4, 0.6, 0.4, 0, G + f * F - 0.2, 0.55);
    box(e, 0x4a6272, 9, G - 1, 0.3, 0, 0, 0.6);
    box(e, DARK, 9.6, 0.9, 3.6, -0.1, G - 1, 2.2);
    for (const x of [-4.6, 4.4]) box(e, DARK, 0.6, G - 1, 1.4, x, 0, 1.1);

    // glass lounge stack wrapping a wing corner at (x, z): la along unit direction a, lb along b; na, nb = outward normals
    const corner = (x, z, a, na, la, b, nb, lb, t = 0.5) => {
      const q = k => [[x + a[0] * la, z + a[1] * la], [x + a[0] * la + na[0] * k, z + a[1] * la + na[1] * k],
        [x + (na[0] + nb[0]) * k, z + (na[1] + nb[1]) * k], [x + b[0] * lb + nb[0] * k, z + b[1] * lb + nb[1] * k],
        [x + b[0] * lb, z + b[1] * lb], [x - (na[0] + nb[0]) * 0.3, z - (na[1] + nb[1]) * 0.3]];
      poly(PANE, q(t), G, H - G);
      for (let f = 0; f <= 7; f++) poly(LIME, q(t + 0.2), f === 7 ? H - 0.6 : G + f * F - 0.2, f % 7 ? 0.35 : 1.2);
      box(at(x + a[0] * (la + 0.4), z + a[1] * (la + 0.4), na[0], na[1]), LIME, 0.9, H - G + 0.6, t + 0.5, 0, G, t / 2);
      box(at(x + b[0] * (lb + 0.4), z + b[1] * (lb + 0.4), nb[0], nb[1]), LIME, 0.9, H - G + 0.6, t + 0.5, 0, G, t / 2);
    };
    corner(-1058.25, 165, [0, -1], [-1, 0], 6.5, [1, 0], [0, 1], 4.5);          // courtyard wing, south-west corner
    corner(-1009.25, 165.6, [0, -1], [1, 0], 6.5, [-1, 0], [0, 1], 4.5);        // east end
    corner(-1111.6, 163.6, [-0.75, -0.66], [-0.66, 0.75], 5.5, [0.75, -0.66], [0.66, 0.75], 4.5); // angled west wing tip

    // tall limestone-framed glazed strips: bar south face (two) and the courtyard wing's west face
    const strip = (o, x, w) => { box(o, LIME, w + 0.8, H - G - 2.2, 0.5, x, G + 1.2, 0); box(o, PANE, w, H - G - 3, 0.3, x, G + 1.6, 0.2); };
    const bar = at(-1090, 152.2, 0, 1); strip(bar, -3, 2.6); strip(bar, 2.2, 2.2);
    strip(at(-1058.25, 155.6, -1, 0), 0, 2.4);

    // rooftop mechanical penthouse
    box(at(-1072, 145.3, 0, 1), 0xa9aaa6, 26, 3, 7, 0, H, 0);
  },
};

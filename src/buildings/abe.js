// Agricultural and Biological Engineering (ABE): the 1930s three-storey brick bar on the north (red tile hipped roof,
// wide dark eaves) and, south of a low glazed lobby link, the 2020 research block: red brick piers with tall
// grey-framed window bays (projecting on the south front), a glazed top storey under a broad eave and a tile roof ring.
const OLD = 0x8a4634, NEW = 0x9a5440, TILE = 0x9c4b36, EAVE = 0x4a3b34, FRAME = 0xb4b8ba, PANE = 0x44627a, DARK = 0x23292e;
const H1 = 13.4, H2 = 17.6, H3 = 21;
// research block walls (world.json footprint south of the link) and the outline of its roof eave
const BLOCK = [[-242.9, 611.9], [-249.1, 611.7], [-249.1, 612.5], [-250.4, 612.5], [-251, 634.2], [-249.9, 634.3],
  [-250, 634.9], [-243.6, 635.1], [-243.8, 641.1], [-237.3, 641.3], [-237.4, 643.1], [-194.8, 644.3], [-194.8, 642.5],
  [-188, 642.7], [-187.8, 636.8], [-184.3, 636.9], [-184.3, 636.3], [-182.7, 636.4], [-182.1, 614.5], [-183.8, 614.4],
  [-183.7, 613.7], [-184.3, 613.7], [-184.3, 613.1]];
const EAVES = [[-252.6, 610.2], [-180.6, 612.2], [-181.3, 638.2], [-193.6, 637.9], [-193.8, 645.9], [-238.6, 644.6],
  [-238.4, 636.6], [-253.3, 636.2]];

export default {
  match: 'Agricultural and Biological Engineering',
  style: { wall: OLD, roof: 0x8f8a80, h: H1, floors: 3, fh: 4.1, bay: 3.4, base: 1.5, top: 0.7, solid: H3 },
  build({ at, box, poly, tris, LIME }) {
    const sign = p => Math.sign(p.reduce((a, [x, z], i) => { const [u, v] = p[(i + 1) % p.length]; return a + x * v - u * z; }, 0));
    const out = (p, i, s) => { const [x, z] = p[i], [u, v] = p[(i + 1) % p.length], l = Math.hypot(u - x, v - z); return [s * (v - z) / l, -s * (u - x) / l]; };
    const grow = (p, d) => { // offset an outline outwards by d
      const s = sign(p);
      return p.map(([x, z], i) => {
        const a = out(p, (i + p.length - 1) % p.length, s), b = out(p, i, s), k = d / (1 + a[0] * b[0] + a[1] * b[1]);
        return [x + (a[0] + b[0]) * k, z + (a[1] + b[1]) * k];
      });
    };

    // ---- old building: eave board and hipped tile roof (ridge east-west)
    const x0 = -246, x1 = -180.4, z0 = 588.2, z1 = 607.3, zr = 597.8, rise = 4.6, e = H1 + 0.35;
    box(at(-213.2, zr, 0, 1), EAVE, x1 - x0, 0.35, z1 - z0, 0, H1, 0);
    const A = [x0, e, z0], B = [x1, e, z0], C = [x1, e, z1], D = [x0, e, z1], R0 = [x0 + 9.5, e + rise, zr], R1 = [x1 - 9.5, e + rise, zr];
    tris(TILE, [A, R0, R1, A, R1, B, B, R1, C, C, R1, R0, C, R0, D, D, R0, A]);
    poly(LIME, grow([[-244.3, 589.6], [-181.7, 591.4], [-182.4, 606.8], [-245, 605.2]], 0.12), 9.1, 0.35);

    // ---- research block: brick body over a limestone base, parapet coping
    poly(NEW, grow(BLOCK, 0.25), 0, H2);
    poly(LIME, grow(BLOCK, 0.36), 0, 1);
    poly(FRAME, grow(BLOCK, 0.4), H2, 0.35);
    // glazed top storey, broad eave, low tile roof ring around the flat plant roof
    poly(PANE, grow(EAVES, -2.4), H2 + 0.35, H3 - H2 - 0.35);
    poly(FRAME, EAVES, H3, 0.35);
    const lo = grow(EAVES, -0.3).map(([x, z]) => [x, H3 + 0.35, z]), hi = grow(EAVES, -4.4).map(([x, z]) => [x, H3 + 2, z]), ring = [];
    for (let i = 0; i < lo.length; i++) { const j = (i + 1) % lo.length; ring.push(lo[i], hi[i], hi[j], lo[i], hi[j], lo[j]); }
    tris(TILE, ring);
    poly(0xc9c8c2, grow(EAVES, -4.4), H3 + 0.35, 1.6);
    box(at(-216, 628, 0, 1), 0x8d9296, 16, 2.6, 8, 0, H3 + 1.9, 0);

    // window bay: grey metal frame through the two tall upper storeys, glass above and below a spandrel, shopfront at grade
    const bay = (o, x, w, d) => {
      box(o, FRAME, w, H2 - 6, d, x, 5.6, d / 2);
      box(o, PANE, w - 0.7, 4.3, 0.3, x, 6.6, d);
      box(o, PANE, w - 0.7, 4.3, 0.3, x, 12.2, d);
      box(o, PANE, w - 1.2, 3.5, 0.3, x, 1, 0.2);
    };
    const s = at(-216.1, 643.7, -0.028, 1), ea = at(-182.4, 625.4, 1, 0.027);
    for (let i = -2; i <= 2; i++) bay(s, i * 8.3, 5.8, 1.3); // projecting bays of the south front
    for (let i = -1; i <= 1; i++) bay(ea, i * 7.1, 5.2, 0.5); // flat bays towards South University Street
    bay(at(-240.6, 641.2, -0.028, 1), 0, 4.2, 0.5); bay(at(-191.4, 642.6, -0.028, 1), 0, 4.2, 0.5);
    const we = at(-250.7, 623.4, -1, -0.027);
    box(we, PANE, 19, 4.3, 0.3, 0, 6.6, 0.3); box(we, PANE, 19, 4.3, 0.3, 0, 12.2, 0.3);
    const no = at(-214, 612.9, 0.028, -1); // above the link roof
    box(no, PANE, 50, 3.2, 0.3, 0, H1 + 0.6, 0.3);

    // ---- entrances: glass vestibule with a dark sign fascia on the east end of the link, canopy at the south-east corner
    const v = at(-183.6, 609.6, 1, 0.027);
    box(v, 0x5f8196, 6.4, 4.2, 3.4, 0, 0, 1.7); box(v, FRAME, 9, 0.9, 4.6, 0.6, 4.2, 2); box(v, DARK, 2.4, 2.6, 0.2, 0, 0, 3.45);
    const c = at(-185.4, 636.9, -0.028, 1);
    box(c, FRAME, 4.6, 0.3, 2.8, 0, 3.7, 1.6); box(c, DARK, 2.6, 2.7, 0.3, 0, 0, 0.3);
  },
};

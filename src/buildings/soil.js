// National Soil Erosion Research Laboratory (USDA-ARS, 1981): flat-roofed, single-storey red-brick lab. A taller
// windowless entrance block faces South Russell Street on the east (recessed dark doorway, metal lettering above);
// the L-shaped high-bay hydraulics hall runs along the west side. White membrane roofs behind dark copings.
const WALL = 0x94503c, COPE = 0x4b3d34, ROOF = 0xdcd9d0, DARK = 0x1c1a19, METAL = 0xd9d3c2, UNIT = 0xa9adad;
const LOW = 5, ENTRY = 6.4, HALL = 8;
const grow = (pts, d) => { // push an outline out (d > 0) or in from its centroid by about d metres
  const cx = pts.reduce((s, p) => s + p[0], 0) / pts.length, cz = pts.reduce((s, p) => s + p[1], 0) / pts.length;
  return pts.map(([x, z]) => { const l = Math.hypot(x - cx, z - cz); return [x + (x - cx) / l * d, z + (z - cz) / l * d]; });
};

export default {
  match: 'National Soil Erosion',
  style: { wall: WALL, trim: COPE, roof: ROOF, h: LOW, floors: 1, fh: 3.6, bay: 4.2, win: 0, base: 0, top: 0.35 },
  build({ at, box, poly, STEP }) {
    // blank brick volume from the ground up, dark coping, white roof
    const block = (pts, h) => {
      poly(WALL, pts, 0, h - 0.35); poly(COPE, grow(pts, 0.2), h - 0.35, 0.35); poly(ROOF, grow(pts, -0.5), h, 0.05);
    };
    block([[-547.5, 633.0], [-525.4, 633.7], [-526.9, 673.4], [-538.3, 673.0], [-538.6, 682.86], [-549.2, 682.5]], HALL);
    block([[-499.0, 645.8], [-484.0, 646.2], [-484.5, 659.6], [-499.4, 659.2]], ENTRY);

    // east front (local +x runs north): recessed doorway north of centre, three lines of lettering, paved landing
    const e = at(-484.23, 652.9, 0.999, 0.038);
    box(e, DARK, 3.2, 2.7, 0.3, 1.9, 0, -0.12);
    box(e, COPE, 3.6, 0.25, 0.4, 1.9, 2.7, -0.1);
    box(e, METAL, 6.4, 0.34, 0.08, 0, 4.55, 0); box(e, METAL, 4.3, 0.2, 0.08, 0, 4.05, 0); box(e, METAL, 4.0, 0.2, 0.08, 0, 3.65, 0);
    box(e, STEP, 5, 0.12, 3.2, 1.9, 0, 1.6);

    // roof plant: penthouse and skylight on the hall, air handlers on the low roof
    const r = at(-529.3, 657.4, 0, 1);
    box(r, ROOF, 4.4, 1.3, 3.6, 0, HALL, 0); box(r, 0x3b4852, 3.8, 0.4, 5.4, 0, HALL, -4.6);
    box(at(-522.6, 659.8, 0, 1), UNIT, 5, 1.3, 2, 0, LOW, 0);
    box(at(-518.5, 665.5, 0, 1), UNIT, 2.2, 1.1, 4.5, 0, LOW, 0);
    // service yard on the west: chillers and a tank
    const y = at(-553.4, 646, 0, 1);
    box(y, UNIT, 5, 2.2, 4.2, 0, 0, 2.2); box(y, 0xc4c7c5, 5.6, 1.6, 1.6, 0, 0.4, -2.2); box(y, UNIT, 3, 1.8, 3, 0.6, 0, 7.5);
  },
};

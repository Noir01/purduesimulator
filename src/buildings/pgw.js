// Wood Street Parking Garage: seven-level bare-concrete deck, long side on Grant Street. Precast spandrel bands between
// full-height columns, a glazed stair tower on the south-west corner, and an elevator tower rising above the roof
// half-way along the Grant Street (west) face.
const NW = [327.0, 432.0], NE = [362.0, 431.6], SE = [363.5, 545.7], SW = [328.4, 546.1];
const TOP = 22.4, CONC = 0xc6bfb0, DARK = 0x23272b;

export default {
  match: 'Wood Street Garage',
  style: { wall: 0xb4ad9e, trim: 0xb4ad9e, roof: 0x8a8a88, h: TOP, floors: 7, win: 2, bay: 9.5, base: 0, top: 1.1 },
  build({ at, box, cyl, poly, GLASS }) {
    // columns at every bay line; the south face bays follow the footprint vertices
    const col = (a, b, t, ox, oz) => box(at(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, ox, oz), CONC, 0.9, TOP, 0.6, 0, 0, 0.1);
    for (let i = 0; i <= 12; i++) { col(NW, SW, i / 12, -1, 0); col(NE, SE, i / 12, 1, 0); }
    for (let i = 1; i < 4; i++) col(NW, NE, i / 4, 0, -1);
    for (const x of [337.6, 346.35, 355.1]) box(at(x, 545.9, 0, 1), CONC, 0.9, TOP, 0.6, 0, 0, 0.1);

    // south-west stair tower: glass towards Grant Street, corner pier, narrow glass strip towards Wood Street
    poly(CONC, [[327.6, 540.2], [327.6, 547.6], [333.2, 547.6], [333.2, 540.2]], 0, TOP + 1.2);
    const sw = at(327.6, 543.9, -1, 0), ss = at(329.9, 547.6, 0, 1);
    box(sw, GLASS, 3.6, TOP - 0.2, 0.3, 0, 0.4, 0);
    for (let f = 1; f <= 5; f++) box(sw, DARK, 3.6, 0.25, 0.4, 0, f * 3.6, 0);
    box(sw, DARK, 1.4, 2.3, 0.4, 0, 0.3, 0);
    box(ss, GLASS, 1.3, TOP - 0.2, 0.3, 0, 0.4, 0);

    // elevator and stair tower on the west face, taller than the deck, dark machine-room band at the top
    poly(CONC, [[323.8, 480.8], [323.8, 487.8], [331, 487.8], [331, 480.8]], 0, TOP + 4);
    const el = at(323.8, 484.3, -1, 0);
    box(el, GLASS, 2.8, TOP - 0.4, 0.3, 0, 0.4, 0);
    box(el, DARK, 5.4, 1.5, 0.3, 0, TOP + 1.6, 0);
    box(el, DARK, 1.6, 2.3, 0.4, 0, 0.2, 0);

    // vehicle entry and exit on the south face, where the map's two driveways from Wood Street meet the deck
    for (const x of [337.6, 355.1]) {
      const p = at(x, 545.9, 0, 1);
      box(p, DARK, 6.4, 2.7, 1, 0, 0, 0.1);
      box(p, 0xcfb991, 6.8, 0.4, 1.2, 0, 2.7, 0.1);
    }
    // roof-deck light poles
    for (const z of [450, 476, 502, 528]) {
      cyl(at(345.2, z, 0, 1), 0x5a5d60, 0.12, 6, 0, TOP, 0);
      box(at(345.2, z, 0, 1), 0x5a5d60, 2.4, 0.2, 0.5, 0, TOP + 6, 0);
    }
  },
};

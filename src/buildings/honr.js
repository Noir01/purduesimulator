// Honors College and Residences (North and South): six-storey red brick bars along Russell Street under steep
// slate gable roofs with brick gable ends, stacked glass bays that break through the eaves, limestone-and-glass
// entrance bays in the gable ends, and (North) two angled wings around a courtyard west of the bar.
const WALL = 0x96553f, SLATE = 0x43464d, DORMER = 0x2c3037, PANE = 0x5b7f96, FRAME = 0x2a3138, H = 21, F = 3.5;
export default {
  match: 'Honors College',
  style: { wall: WALL, roof: SLATE, h: H, floors: 6, bay: 3.2, base: 1.0, top: 0.5 },
  build({ at, box, prism, LIME }) {
    // gable roof: ridge from (x, z) along the unit direction (dx, dz); ends: 1 = brick gable wall at the start, 2 = at the end
    const gable = (x, z, dx, dz, w, len, ends = 3, dormers = []) => {
      const o = at(x, z, dx, dz), a = w / 2 + 0.3, rise = w * 0.37, tri = (k, r) => [[-k, 0], [k, 0], [0, r]];
      prism(o, SLATE, tri(a, rise), len, 0, H, 0);
      if (ends & 1) prism(o, WALL, tri(a + 0.3, rise + 0.5), 0.5, 0, H, -0.15);
      if (ends & 2) prism(o, WALL, tri(a + 0.3, rise + 0.5), 0.5, 0, H, len - 0.35);
      for (const [side, d] of dormers) box(o, DORMER, 2.8, 2.5, 2.3, side * (w / 2 - 1.9), H + 0.3, d);
      return o;
    };
    // stack of glazed lounges on a long facade: limestone sill, glass through the eave, limestone floor bands and cap
    const bay = (x, z, ox, w = 6.4) => {
      const o = at(x, z, ox, 0);
      box(o, PANE, w, 3.5 * F + 9.2, 2.6, 0, F, -0.4);
      for (const x of [-w / 6, w / 6]) box(o, FRAME, 0.25, 3.5 * F + 9.2, 2.7, x, F, -0.4);
      for (let f = 1; f <= 7; f++) box(o, LIME, w + 0.3, f === 1 || f === 7 ? 0.7 : 0.4, 2.8, 0, f === 7 ? H + 3.4 : f * F - 0.2, -0.4);
    };
    // entrance bay in a gable end: two limestone storeys with a dark doorway, glass above
    const entry = (x, z, oz, w, d, top) => {
      const o = at(x, z, 0, oz);
      box(o, LIME, w + 0.3, 2 * F, d + 0.3, 0, 0, -d / 2 + 0.1);
      box(o, 0x1f2a33, w * 0.45, 2.9, 0.3, 0, 0, 0.15);
      box(o, PANE, w * 0.6, 2.4, 0.3, 0, F + 0.5, 0.15);
      box(o, PANE, w, top - 2 * F, d + 0.2, 0, 2 * F, -d / 2 + 0.1);
      for (let y = 3 * F; y <= top; y += F) box(o, LIME, w + 0.3, 0.45, d + 0.4, 0, Math.min(y, top) - 0.2, -d / 2 + 0.1);
    };

    // ---- North: bar along Russell Street
    gable(-461.5, 15.3, 0, 1, 23, 77.2, 3, [[-1, 22], [-1, 28], [-1, 34], [-1, 40], [1, 21], [1, 29], [1, 48], [1, 56]]);
    gable(-460.45, 92, 0, 1, 12.7, 6.1, 2);
    for (const z of [26.8, 53.8, 80.8]) bay(-449.4, z, 1);
    entry(-461.05, 12.5, -1, 7.1, 2.8, 25);
    entry(-460.6, 98.8, 1, 10.2, 0.8, H);
    // one-storey Honors Hall glazing on the courtyard side
    const hall = at(-473, 54, -1, 0);
    box(hall, PANE, 28, 5, 0.5, 0, 0, 0.1); box(hall, LIME, 29, 0.6, 0.9, 0, 5, 0.1);
    for (let i = -3; i <= 3; i++) box(hall, LIME, 0.7, 5, 0.8, i * 4.5, 0, 0.1);
    // connectors and the two angled wings that close the courtyard
    const s = Math.SQRT1_2;
    gable(-497.8, 25.85, 1, 0, 14.1, 33, 0);
    gable(-497.3, 82.05, 1, 0, 14.3, 33, 0);
    gable(-493.5, 24.8, -s, s, 14.5, 22.4, 2, [[-1, 6], [-1, 14], [1, 8], [1, 16]]);
    gable(-493, 83.5, -s, -s, 14.4, 22.2, 2, [[-1, 8], [-1, 16], [1, 6], [1, 14]]);

    // ---- South: bar in four stepped sections
    gable(-460.65, 120.2, 0, 1, 12.3, 6.1, 1);
    gable(-461.5, 125.8, 0, 1, 23, 22.8, 3, [[-1, 6], [-1, 16], [1, 3.5], [1, 19]]);
    gable(-458.6, 148, 0, 1, 15.8, 9.4, 0);
    gable(-455.75, 156.8, 0, 1, 21.1, 49.7, 3, [[-1, 4], [-1, 24.5], [-1, 46], [1, 8], [1, 18], [1, 32], [1, 42]]);
    gable(-460.05, 202.1, 0, 1, 21.7, 10.3, 2);
    bay(-449.2, 137.15, 1);
    bay(-467, 168.2, -1, 6.3); bay(-467, 195.25, -1, 6.6);
    entry(-460.8, 119.4, -1, 10.2, 0.8, H);
  },
};

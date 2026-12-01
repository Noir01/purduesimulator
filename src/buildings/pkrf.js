// Frieda Parker Residence Hall: six-storey red-brick bar along Russell Street with a west wing. A skewed glass lounge
// tower with an oversailing roof stands on the east front beside a glass link that bridges the pedestrian mall;
// a limestone stair tower marks the courtyard side, glazed strips the ends, storefronts the ground floor.
const WALL = 0x8f4d3a, PANE = 0x86abc0, FRAME = 0x2b3239, DARK = 0x1c2329, H = 23, F = 3.7, G = 4.4;
export default {
  match: 'Frieda Parker',
  style: { wall: WALL, roof: 0x8d8f8c, h: H, floors: 6, fh: F, bay: 3.4, base: G, top: 0.6 },
  build({ at, box, cyl, LIME }) {
    // floor bands across a glazed face of width w, depth d, centred at local z
    const bands = (o, w, d, z, top) => { for (let y = G; y < top; y += F) box(o, FRAME, w, 0.35, d, 0, y, z); };

    // lounge tower (east): rotated like the footprint's skewed bay, glass from the first floor to above the roof
    const t = at(-443.55, -118.35, 0.976, 0.218), TW = 9.4, TD = 7.6, TH = 27.6;
    box(t, PANE, TW, TH - G, TD, 0, G, 0.3 - TD / 2);
    bands(t, TW + 0.2, TD + 0.2, 0.3 - TD / 2, TH);
    for (const x of [-TW / 6, TW / 6]) box(t, FRAME, 0.25, TH - G, 0.2, x, G, 0.35);
    box(t, 0xcfd2d0, TW + 2.2, 0.5, TD + 2.2, 0, TH, 0.3 - TD / 2);
    box(t, DARK, TW - 1.2, G, TD - 1, 0, 0, -0.2 - TD / 2 + 0.5);
    for (const x of [-TW / 2 + 0.4, 0 - 1.6, 1.6, TW / 2 - 0.4]) cyl(t, LIME, 0.4, G, x, 0, -0.1);

    // glass link over the mall passage: east face, then the part of the west face left of the stair tower
    const e = at(-450.1, -110.5, 1, 0);
    box(e, PANE, 9.6, H - 1 - G, 0.6, 0, G, 0); bands(e, 9.6, 0.7, 0, H - 1);
    box(e, FRAME, 9.6, 0.5, 0.8, 0, H - 1, 0);
    box(e, DARK, 8.6, G - 0.5, 0.5, 0, 0, 0.1);
    for (const x of [-4.4, 0, 4.4]) cyl(e, LIME, 0.4, G, x, 0, 0.5);
    const w = at(-457.8, -113, -1, 0);
    box(w, PANE, 4.6, H - 1 - G, 0.5, 0, G, 0); bands(w, 4.6, 0.6, 0, H - 1);
    box(w, DARK, 4.2, G - 0.5, 0.5, 0, 0, 0);

    // limestone stair tower in the courtyard corner, glazed on the west
    const s = at(-464.4, -108.1, -1, 0);
    box(s, LIME, 5.4, H + 3, 6.8, 0, 0, -3.4);
    box(s, PANE, 2.6, H - G, 0.3, 0, G, 0); bands(s, 2.6, 0.4, 0, H);

    // glazed strips: the two ends, and the Russell Street front near each end
    for (const [x, z, ox, oz, ww] of [[-455, -159.7, 0, -1, 3.4], [-455.7, -60.8, 0, 1, 3.8], [-445.55, -152.5, 1, 0, 3], [-445.6, -68, 1, 0, 3]]) {
      const o = at(x, z, ox, oz);
      box(o, PANE, ww, H - 1.4 - G, 0.5, 0, G, 0);
    }

    // ground-floor storefronts on Russell Street, either side of the tower
    for (const [z, len] of [[-142, 30], [-84, 38]]) {
      const o = at(-445.55, z, 1, 0);
      box(o, PANE, len, 2.9, 0.3, 0, 0.5, 0);
      for (let x = -len / 2; x <= len / 2 + 0.1; x += len / Math.round(len / 6.5)) box(o, LIME, 0.7, 3.6, 0.5, x, 0, 0);
    }
  },
};

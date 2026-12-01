// Herrick Laboratories, two footprints that share one style:
// - "Herrick Laboratories" (HERL, west): the 1920s brick horse barn. Gambrel barn roof running north-south with a
//   cupola, a cross roof over the north office range with two shed dormers and a gabled entrance, flat-roofed lab wings.
// - "Ray W. Herrick Laboratories" (HLAB, 2013, east): windowless brick high-bay block on the north; on the south a
//   brick-framed block with ribbon windows in grey metal panel, a dark zinc box cantilevered over the south-east
//   corner, the glazed entrance slot beside it, and a glass rooftop storey under a sunshade facing south.
// The style height suits the old building; the new one is drawn over its footprint with `poly`.
const WALL = 0x8e4a38, SHINGLE = 0x6e4f40, PANEL = 0xc3c7ca, ZINC = 0x4b524f, PANE = 0x6d93a8, WHITE = 0xe6e8e8, ROOF = 0xd6d7d4, DARK = 0x1f2a33;
export default {
  match: 'Herrick',
  style: { wall: WALL, roof: 0x3a3c40, h: 6.5, solid: 10.5, floors: 2, bay: 3.6, base: 0.6, top: 0.4 },
  build({ at, box, cyl, prism, poly, put, THREE, LIME, GLASS }) {
    const R = (hex, x0, z0, x1, z1, y0, h) => poly(hex, [[x0, z0], [x1, z0], [x1, z1], [x0, z1]], y0, h);
    const gambrel = (a, r1, r2, k = 0.62) => [[-a, 0], [-a * k, r1], [0, r2], [a * k, r1], [a, 0]];

    // ---- old building (HERL)
    const H = 6.5;
    prism(at(-598.4, 476.3, 1, 0), SHINGLE, gambrel(7.1, 3, 4.4), 31.8, 0, H, 0); // north office range, ridge east-west
    const barn = at(-585, 478, 0, 1);
    prism(barn, SHINGLE, gambrel(8.5, 3.6, 5.6), 28.2, 0, H, 0); // barn, ridge north-south
    prism(barn, WALL, gambrel(8.8, 3.8, 5.9), 0.4, 0, H, 28.1); // brick south gable end
    box(barn, WHITE, 1.7, 2.2, 0.3, 0, H + 1.6, 28.4);
    box(barn, WHITE, 2, 1.8, 2, 0, H + 5.4, 11); // cupola
    put(new THREE.ConeGeometry(1.9, 2.4, 4).rotateY(Math.PI / 4), SHINGLE, barn, 0, H + 8.4, 11);
    cyl(barn, DARK, 0.06, 1.6, 0, H + 9.4, 11);
    const n = at(-582.7, 467.5, 0, -1); // entrance front, facing north
    prism(n, SHINGLE, [[-7, 0], [7, 0], [0, 3.4]], 7, 0, H, -7);
    prism(n, LIME, [[-6.6, 0], [6.6, 0], [0, 3.2]], 0.3, 0, H, -0.1);
    box(n, DARK, 2.6, 1.3, 0.3, 0, H + 0.5, 0.1);
    box(n, LIME, 7, 0.3, 1.8, 0, 3, 0.9); box(n, DARK, 2.6, 2.7, 0.3, 0, 0, 0.1);
    for (const x of [-3.2, 3.2]) box(n, LIME, 0.3, 3, 0.3, x, 0, 1.6);
    for (const x of [-9.5, 9.5]) { box(n, SHINGLE, 3.6, 1.5, 3, x, H + 1.3, -5.1); box(n, WHITE, 3, 0.8, 0.2, x, H + 1.7, -3.55); }
    for (const x of [-596, -571.5]) R(WHITE, x - 1.5, 488, x + 1.5, 490.6, H, 0.7); // skylights on the lab wings

    // ---- new building (HLAB)
    R(WALL, -516.4, 514.5, -481.4, 552.9, 0, 8.3); R(ROOF, -516.5, 514.4, -481.3, 553, 8.3, 0.2); // high-bay block
    R(PANEL, -510, 517.5, -487, 521, 8.3, 1.6); // rooftop plant
    R(PANEL, -514, 542, -492, 552.8, 8.3, 2.2);
    R(PANEL, -515.4, 552.6, -487.4, 563.6, 6.3, 4.2); // link
    R(PANE, -515.7, 553.2, -515.3, 563.2, 0, 6.3); // west lobby glazing
    poly(WALL, [[-519.5, 563.4], [-481.1, 563.4], [-481.1, 569.5], [-478.4, 569.5], [-478.4, 577.8], [-477.6, 577.8], [-477.6, 592.5], [-487.4, 592.5],
      [-487.4, 587.6], [-522.4, 587.6], [-522.4, 569.5], [-519.5, 569.5]], 0, 10.5); // south block
    R(ROOF, -522.5, 563.3, -481, 587.7, 10.5, 0.2);
    R(WALL, -519.8, 563.3, -517.5, 569.6, 0, 14); R(PANE, -520, 564.4, -519.7, 568.6, 1, 12.4); // west stair tower
    R(PANEL, -522.6, 571, -522.3, 586, 0.6, 8.4); // west face: panel and two ribbons inside the brick frame
    for (const y of [1.3, 5.7]) { R(GLASS, -522.75, 571.4, -522.5, 585.6, y, 2.3); R(GLASS, -516.4, 587.6, -497.2, 587.95, y, 2.3); }
    R(PANEL, -516.6, 587.5, -497, 587.8, 0, 9); // south face between the piers
    R(WALL, -518.2, 587.4, -494.3, 588.1, 9, 1.5);
    R(WALL, -518.2, 587.4, -516.6, 588.1, 0, 9); R(WALL, -497, 587.4, -494.3, 588.4, 0, 9);
    R(PANE, -522.6, 587.3, -518.3, 588.2, 0.3, 9.9); // glazed south-west stair
    R(PANE, -494.3, 587.3, -490.2, 588, 0, 10.5); R(DARK, -493.2, 587.9, -491.2, 588.15, 0, 2.6); // entrance slot
    R(PANEL, -495, 587.6, -489.6, 590.8, 3.5, 0.35);
    R(WALL, -490.2, 587.4, -487.6, 589.2, 0, 12.6);
    R(PANEL, -487.6, 577.6, -477.4, 592.7, 0, 4.6); // south-east corner: glazed ground floor under the zinc box
    R(GLASS, -486.8, 578.4, -477.25, 592.85, 1, 2.7);
    R(ZINC, -488, 577.4, -476.7, 593.4, 4.6, 7.6);
    R(PANEL, -478.6, 569.6, -478.2, 577.6, 0, 10.5);
    R(PANEL, -520, 565, -484, 586.4, 10.5, 6.5); // rooftop storey, glass to the south
    R(PANE, -519.6, 586.3, -488.4, 586.9, 10.7, 6.3);
    for (const y of [12.8, 14.9]) R(WHITE, -519.6, 586.3, -488.4, 587, y, 0.15);
    R(WHITE, -520.4, 584.6, -479.5, 589, 17.1, 0.25); // sunshade
    for (const x of [-487, -480]) R(WHITE, x, 588.5, x + 0.3, 588.8, 12.2, 4.9);
  },
};

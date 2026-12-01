// Physics Building: 1941 red-brick L (entrance on Northwestern Avenue: three doors under three tall glass-block
// panels and a carved "PHYSICS" limestone panel) plus the 1970 north addition. Limestone belt courses, dark bracketed
// eaves, clay-tile slopes around flat roof decks.
const WALL = 0x99523b, DECK = 0xb9b6ae, EAVE = 0x39423a, H = 17.5, RISE = 4.5 * 0.62;
// footprint from world.json, metres
const FP = [[68.2, -304.7], [38.9, -281], [53.1, -263.7], [62.3, -252.4], [84.6, -270.5], [88.3, -273.4], [90.7, -275.4], [105.4, -287.2], [83.7, -313.7], [61.9, -339.6], [54.5, -333.7], [48.3, -341.4], [52.7, -345.1], [54.6, -343.5], [55.9, -344.1], [56.9, -345.3], [35.4, -371.6], [-0.5, -341.8], [8.5, -330.2], [6.2, -328.6], [13.2, -320], [12, -319], [15.2, -315], [16.9, -316.4], [20.7, -311.8], [18.1, -309.7], [29.2, -296.1], [31.1, -297.6], [32.5, -295.9], [38.3, -300.6], [40.8, -297.6], [43.6, -299.8], [47.1, -295.6], [57.7, -304.1], [50.3, -313.1], [56.9, -318.5]];
// footprint pushed outwards by d (the ring runs with the building on its left on the map)
const grow = d => FP.map((p, i) => {
  const n = FP.length, a = FP[(i + n - 1) % n], c = FP[(i + 1) % n];
  const e = (p, q) => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]); return [-(q[1] - p[1]) / l, (q[0] - p[0]) / l]; };
  const m = e(a, p), k = e(p, c), s = d / Math.max(0.5, 1 + m[0] * k[0] + m[1] * k[1]);
  return [p[0] + (m[0] + k[0]) * s, p[1] + (m[1] + k[1]) * s];
});

export default {
  match: 'Physics Building',
  style: { wall: WALL, roof: 0x9c4b36, tile: 4.5, h: H, floors: 4, win: 1, bay: 3.6, base: 0.6, top: 0.9 },
  build({ at, box, poly, LIME, STEP }) {
    // belt courses above the ground floor and under the top floor, then the dark eaves
    poly(LIME, grow(0.18), 4.35, 0.5);
    poly(LIME, grow(0.18), 12.35, 0.5);
    poly(EAVE, grow(0.75), H - 0.85, 0.8);

    // Northwestern Avenue front: x runs north-west along the facade, z out towards the street
    const o = at(83.65, -313.4, 0.769, -0.639);
    box(o, WALL, 12.8, 13.4, 0.5, 0, 0.6, 0.1);
    box(o, LIME, 12.8, 1.6, 0.8, 0, 12.3, 0.1);
    for (const x of [-5.55, -1.85, 1.85, 5.55]) box(o, LIME, 1, 0.55, 0.8, x, 13.9, 0.1);
    for (const x of [-3.7, 0, 3.7]) {
      box(o, 0x9fb6bd, 2.1, 7.5, 0.2, x, 4.7, 0.3);
      box(o, LIME, 3.1, 4.5, 1, x, 0, 0.5);
      box(o, 0x20272c, 1.9, 3.1, 0.2, x, 0.3, 0.95);
    }
    box(o, STEP, 14, 0.3, 4, 0, 0, 2.2);

    // flat roof decks inside the tile slopes, and the penthouse on the addition
    const y = H + RISE - 0.25;
    box(o, DECK, 55, 0.45, 5, 0, y, -8.7);
    box(o, DECK, 24, 0.45, 38, -15, y, -30);
    box(o, DECK, 29, 0.45, 35, 55, y, -23.5);
    box(o, 0xa8a49b, 19, 3.6, 20, 58.5, y, -23);
  },
};

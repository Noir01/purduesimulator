// Psychological Sciences Building (1980): four-storey block whose three upper floors are beige precast-concrete panels
// with narrow slit windows, overhanging a red-brick ground floor; brick stair towers at the north-east corner and at
// the junction with the one-storey west wing, which carries a deep dark concrete fascia. Low brick link south to Peirce.
const W = -88.1, E = -40, N = 10.7, S = 38, G = 4.2, TOP = 16.8, TWR = 19.4;
const CONC = 0xc2b8a3, FASCIA = 0x7d756a, DARK = 0x2b3238, WALL = 0x8a4a38;
const rect = (o, w = W, e = E, n = N, s = S) => [[w - o, n - o], [w - o, s + o], [e + o, s + o], [e + o, n - o]];

export default {
  match: 'Psychological Sciences',
  // the whole outline is extruded as the brick ground floor; the upper block is built below and made solid
  style: { wall: WALL, trim: CONC, roof: 0x8e8a82, h: G, floors: 1, fh: G, win: 0, bay: 3.4, base: 0.3, top: 0.2, solid: TOP },
  build({ at, box, poly, GLASS }) {
    // upper floors: dark window layer, concrete spandrel bands, then wide panels that leave slit windows between them
    poly(DARK, rect(0.15), G, TOP - G);
    for (const [y, h] of [[G, 2], [7.8, 2.4], [11.8, 2.4], [15.8, TOP - 15.8]]) poly(CONC, rect(0.5), y, h);
    const o = at(0, 0, 0, 1), H = 15.8 - G - 2;
    const row = (a, b, n, f) => { const p = (b - a) / n; for (let i = 0; i < n; i++) f(a + (i + 0.5) * p, p - 0.9); };
    row(-81.6, -43.9, 11, (x, w) => box(o, CONC, w, H, 0.5, x, G + 2, N - 0.4));
    row(W, E, 14, (x, w) => box(o, CONC, w, H, 0.5, x, G + 2, S + 0.4));
    row(18.4, S, 6, (z, w) => box(o, CONC, 0.5, H, w, E + 0.4, G + 2, z));
    row(17.9, S, 6, (z, w) => box(o, CONC, 0.5, H, w, W - 0.4, G + 2, z));
    // brick stair towers rising past the parapet, rooftop plant
    poly(WALL, [[-43.6, 10.2], [-43.6, 18.1], [-36.3, 18.1], [-36.3, 10.2]], 0, TWR);
    poly(WALL, [[-88.8, 10], [-88.8, 17.6], [-81.9, 17.6], [-81.9, 10]], 0, TWR);
    poly(FASCIA, rect(0, -74, -54, 19, 30), TOP, 2.2);
    // west wing: overhanging dark fascia above the brick, recessed glass entrance beside the tower (north side)
    poly(FASCIA, [[-111.2, 14.4], [-88.2, 14.1], [-88.2, 42.3], [-107.8, 42.6], [-107.8, 39.5], [-114.7, 39.6], [-114.8, 33.8], [-111, 33.8]], 3.1, 2.5);
    box(o, GLASS, 5.2, 2.6, 0.3, -92.4, 0.1, 14.7);
    box(o, CONC, 6.4, 0.3, 2.2, -92.4, 2.8, 13.5);
  },
};

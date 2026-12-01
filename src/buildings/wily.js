// Wiley Residence Hall (1958): H-plan men's hall. Two long four-storey wings, limestone ground floor under three floors
// of red brick with flat roofs, joined by a low limestone lounge block whose glazed entrances face the two courts.
const WALL = 0x96483a, STONE = 0xcfc6b0, PANE = 0x34444f, FRAME = 0xe6e2d6, FLAT = 0x8f8a80;
const POD = 7.2, G = 3.7, FH = 3.1, TOP = G + 3 * FH + 0.3; // lounge height, top of the stone ground floor, wing parapet
const EAST = [[-532.6, -279.4], [-531.5, -279.4], [-531.5, -293.8], [-519.1, -293.8], [-519.1, -286.5], [-518.1, -286.5],
  [-518.1, -282.4], [-519.3, -282.4], [-519.3, -274.9], [-520.2, -274.9], [-520.4, -242.4], [-519.5, -242.4],
  [-519.5, -238.1], [-520.4, -238.1], [-520.6, -205.4], [-519.5, -205.4], [-519.5, -198.3], [-518.7, -198.3],
  [-518.7, -194], [-519.6, -194], [-519.6, -186.3], [-532, -186.4], [-532, -200.9], [-532.6, -200.9]];
const WEST = [[-593.7, -201.3], [-594.8, -201.3], [-594.8, -186.7], [-607.1, -186.7], [-607.1, -194.2], [-608.2, -194.2],
  [-608.2, -198.3], [-606.8, -198.3], [-606.8, -205.5], [-605.9, -205.5], [-605.8, -238.5], [-607, -238.5],
  [-607, -242.5], [-606, -242.5], [-605.8, -275.2], [-606.8, -275.2], [-606.8, -282.6], [-607.8, -282.6],
  [-607.8, -286.8], [-606.8, -286.8], [-606.8, -293.7], [-594.7, -293.9], [-594.8, -279.9], [-593.7, -279.9]];

export default {
  match: 'Wiley (Harvey W.) Residence Hall',
  // the OSM footprint (wings and lounge in one outline) becomes the stone lounge and ground floor; the brick is built below
  style: { wall: STONE, trim: 0xbdb5a1, roof: FLAT, h: POD, floors: 2, fh: 3.4, win: 0, bay: 3.4, base: 0.4, top: 0.5, solid: TOP },
  build({ at, box, poly }) {
    const sign = p => Math.sign(p.reduce((a, [x, z], i) => { const [u, v] = p[(i + 1) % p.length]; return a + x * v - u * z; }, 0));
    const out = (p, i, s) => { const [x, z] = p[i], [u, v] = p[(i + 1) % p.length], l = Math.hypot(u - x, v - z); return [s * (v - z) / l, -s * (u - x) / l]; };
    const grow = (p, d) => {
      const s = sign(p);
      return p.map(([x, z], i) => {
        const a = out(p, (i + p.length - 1) % p.length, s), b = out(p, i, s), k = d / (1 + a[0] * b[0] + a[1] * b[1]);
        return [x + (a[0] + b[0]) * k, z + (a[1] + b[1]) * k];
      });
    };
    // wings: [outline, outer face x, court face x, outward sign of the outer face]
    for (const [p, xo, xi, s] of [[EAST, -520.4, -532.6, 1], [WEST, -605.9, -593.7, -1]]) {
      poly(STONE, grow(p, 0.3), G - 0.3, 0.3);
      poly(WALL, grow(p, 0.15), G, TOP - G - 0.3);
      poly(STONE, grow(p, 0.3), TOP - 0.3, 0.3);
      poly(FLAT, [[xo - s * 0.8, -293.2], [xo - s * 0.8, -187], [xi + s * 0.6, -187], [xi + s * 0.6, -293.2]], TOP - 0.1, 0.15);
      // window bands: [face x, outward, z from, z to]; the outer face is split by the three stair bays
      const runs = [[xo, s, -274, -243.5], [xo, s, -237, -206.5], [xo + s, s, -292.8, -287.6], [xo + s, s, -193, -187.4],
        [xi, -s, -292.5, -268.5], [xi, -s, -215, -188]];
      for (const [x, o, z0, z1] of runs) {
        const f = at(x + o * 0.15, (z0 + z1) / 2, o, 0);
        for (let k = 0; k < 3; k++) box(f, PANE, Math.abs(z1 - z0), 1.5, 0.16, 0, G + k * FH + 1, 0);
      }
      // stair bays: tall glazed slot in each of the three projections on the outer face
      for (const z of [-284.5, -240.4, -196.2]) box(at(xo + s * 1.25, z, s, 0), PANE, 2, TOP - G - 2.2, 0.16, 0, G + 1, 0);
    }
    // lounge entrances facing the north and south courts: full-height glazing, doors, flat canopy slab, steps and planters
    for (const [x, z, oz] of [[-560.5, -268.9, -1], [-563, -216.6, 1]]) {
      const o = at(x, z, 0, oz);
      box(o, PANE, 10, POD - 1.2, 0.3, 0, 0.5, 0.05);
      for (const u of [-5.15, -1.7, 1.7, 5.15]) box(o, FRAME, 0.3, POD - 1.2, 0.5, u, 0.5, 0.05);
      for (const y of [3, 5]) box(o, FRAME, 10, 0.2, 0.45, 0, y, 0.05);
      box(o, STONE, 12.5, 0.45, 2.4, 0, POD - 0.7, 1);
      box(o, STONE, 10.6, 0.5, 2.2, 0, 0, 1.1);
      box(o, STONE, 9, 0.25, 3.4, 0, 0, 1.7);
      for (const u of [-6.6, 6.6]) box(o, 0xbdb5a1, 2.6, 0.9, 2.6, u, 0, 1.3);
    }
  },
};

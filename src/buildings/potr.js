// A. A. Potter Engineering Center (1977, brick brutalist): brick ground floor under three floors of narrow precast
// concrete panels with small deep-set windows, blank brick corner blocks, and round-ended brick stair towers
// at the north-east and south-east corners. Entrances under a concrete canopy beside the south-east tower.
const BRK = 0x9c5a44, PRECAST = 0xcdc5b3, DARK = 0x1f2a33, H = 17, TOP = 18.4;
export default {
  match: 'Potter Engineering Center',
  style: { wall: PRECAST, trim: BRK, h: H, floors: 3, win: 0, bay: 1.65, base: 4.3, top: 0, roof: 0x5a5c5e },
  build({ at, box, poly, BRICK, STEP }) {
    // blank brick blocks, pushed 0.2 m outside the footprint and rising past the roof
    poly(BRK, [[156.5, -10], [156.5, 0.3], [156.95, 1.45], [157.9, 2.2], [159.1, 2.5], [160.2, 2.4], [161.05, 1.75], [161.7, 0.55],
      [161.7, -2], [166.5, -2], [166.5, -5.1], [167.5, -5.1], [167.5, -10]], 0, TOP); // south-east stair tower and corner
    poly(BRK, [[156.3, -50], [156.3, -60.75], [156.85, -61.75], [157.8, -62.4], [158.9, -62.6], [160, -62.4], [160.95, -61.55], [161.5, -60.45],
      [161.5, -57.8], [165.8, -57.8], [165.8, -54.9], [167.4, -54.9], [167.4, -50]], 0, TOP); // north-east stair tower and corner
    poly(BRK, [[116.9, -8], [116.9, 4.6], [127, 4.6], [127, 5.3], [131.4, 5.3], [131.4, 4.5], [134.3, 4.5], [134.3, -8]], 0, TOP); // south-west block
    poly(BRK, [[116.9, -3.2], [114.8, -3.2], [113.9, -2.6], [113.5, -1.6], [113.9, -0.6], [114.8, 0], [116.9, 0]], 0, TOP); // small west stair tower
    poly(BRICK, [[138, -42], [158, -42], [158, -24], [138, -24]], H, 3.6); // mechanical penthouse
    // projecting precast bands at each floor line: [facade midpoint x, z, outward x, z, length]
    for (const [x, z, ox, oz, len] of [[167.25, -30, 1, 0, 40], [145.4, -5.05, 0, 1, 22.2], [117.05, -26, -1, 0, 36], [141.5, -55.1, 0, -1, 29.6]]) {
      const o = at(x, z, ox, oz);
      for (const y of [4.3, 8.5, 12.7, 16.5]) box(o, PRECAST, len, 0.5, 0.5, 0, y, 0.2);
    }
    // south face: seven large ground-floor windows, then the doors beside the tower
    const s = at(145.4, -5.05, 0, 1);
    for (let i = 0; i < 7; i++) box(s, DARK, 2, 3.1, 0.2, -9.6 + i * 2.5, 0.8, 0.05);
    box(s, DARK, 3.6, 2.7, 0.2, 8.8, 0, 0.05);
    box(s, PRECAST, 4.6, 0.6, 2.4, 8.7, 3, 1.2);
    // south-east entrance: thick concrete canopy on a brick pier, steps down
    const e = at(164.1, -1.8, 0, 1);
    box(e, DARK, 3.4, 2.7, 0.2, 0, 0.45, 0.05);
    box(e, PRECAST, 5.4, 1, 3.8, 0.2, 3.2, 1.9);
    box(e, BRK, 1.1, 3.2, 1.1, 1.6, 0, 3);
    for (let i = 0; i < 3; i++) box(e, STEP, 6.4, 0.45 - i * 0.15, 3.8 + i * 0.9, 0.2, 0, 1.9 + i * 0.45);
    // north-east door beside the north tower (position from the floor plan)
    const n = at(163.7, -57.8, 0, -1);
    box(n, DARK, 3, 2.7, 0.2, 0, 0, 0.05);
    box(n, PRECAST, 4.4, 0.6, 2.2, 0, 3, 1.1);
    // window slot in the south-west block
    box(at(124.5, 4.6, 0, 1), DARK, 1.2, 11.5, 0.2, 0, 4.6, 0.03);
  },
};

// Wetherill Laboratory of Chemistry: limestone ground floor, brick above with a limestone belt under the top floor,
// green copper cornice, tile roof bristling with silver fume-hood exhaust stacks, triple-door entrance on Oval Drive.
const FP = [[120.9, 117.9], [97, 118], [97, 120.7], [68, 120.7], [68, 118.1], [43.7, 118.2], [43.5, 58.9], [64.5, 58.8], [64.5, 61.5],
  [99.5, 61.3], [99.5, 58.7], [120.6, 58.6]];
const grow = d => FP.map(([x, z]) => [x + Math.sign(x - 82) * d, z + Math.sign(z - 90) * d]);
const VERDIGRIS = 0x5f7f6c, STACK = 0xc4c9cc, DOOR = 0x1f2a33;

export default {
  match: 'Wetherill',
  // colours spelled out rather than spreading CLASSIC: styles.js imports this folder, so CLASSIC is still undefined here
  style: { wall: 0x8f4a36, roof: 0x9c4b36, tile: 4.5, h: 19, floors: 3, win: 1, bay: 3.1, base: 4.4, top: 1.0 },
  build({ at, box, cyl, poly, LIME, STEP }) {
    poly(LIME, grow(0.2), 13.2, 0.6); // belt course below the top floor
    poly(LIME, grow(0.25), 4.2, 0.4); // water table above the limestone ground floor
    poly(VERDIGRIS, grow(0.55), 18.3, 0.8); // copper cornice and gutter

    // exhaust stacks in clusters along the flat roof deck (ring of labs around the courtyards)
    const o0 = at(0, 0, 0, 1), top = 21.7;
    const ring = [[52, 68], [52, 82], [52, 97], [52, 110], [64, 111], [76, 112], [89, 112], [101, 111], [112, 110], [112, 96], [112, 82],
      [112, 68], [101, 68], [89, 69], [76, 69], [64, 68]];
    ring.forEach(([x, z], i) => {
      box(o0, STACK, 0.7, 2.6 + (i * 7 % 5) * 0.5, 0.7, x, top, z);
      box(o0, STACK, 0.6, 3.4 + (i * 3 % 4) * 0.5, 0.6, x + (i % 2 ? 1.6 : -1.5), top, z + (i % 3 ? 1.4 : -1.6));
    });

    // main entrance, south pavilion facing Oval Drive: three doors between limestone piers, steps down
    const s = at(82.5, 120.7, 0, 1);
    box(s, LIME, 15, 5.2, 0.6, 0, 0, 0.2);
    for (const x of [-4.4, 0, 4.4]) box(s, DOOR, 2.7, 3.5, 0.3, x, 0.5, 0.45);
    for (const x of [-6.9, -2.2, 2.2, 6.9]) box(s, LIME, 1.0, 8.4, 0.5, x, 4.8, 0.2); // pilasters up to the belt course
    for (let i = 0; i < 3; i++) box(s, STEP, 15, 0.5 - i * 0.17, 0.7, 0, 0, 0.85 + i * 0.7);

    // side doors where the footpaths meet the west and east fronts
    for (const [x, z, ox] of [[43.6, 82, -1], [43.6, 109, -1], [120.8, 78, 1], [120.8, 108, 1]]) {
      const o = at(x, z, ox, 0);
      box(o, LIME, 4.6, 4.8, 0.5, 0, 0, 0.15);
      box(o, DOOR, 2.4, 3.2, 0.3, 0, 0.3, 0.35);
      box(o, STEP, 4.6, 0.3, 1.2, 0, 0, 0.9);
    }
  },
};

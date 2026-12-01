// Krannert Building: seven-storey limestone slab on State Street with full-height dark window slots, standing on a
// recessed red-granite ground floor, ribbed metal penthouse on the roof; low wings to the south and west.
export default {
  match: 'Krannert School',
  style: { wall: 0x7b4a3e, trim: 0xcfc6b0, h: 5.2, floors: 1, fh: 5.2, win: 1, bay: 4.2, base: 0.5, top: 0.7, roof: 0x6f7072 },
  build({ at, box, poly, LIME }) {
    const STONE = 0xcdc4ad, SLOT = 0x2b333c, METAL = 0xb4b8b9;
    const x0 = 237.6, x1 = 299.1, z0 = 379.8, z1 = 402.8; // slab outline, oversailing the ground floor by 0.6 m
    poly(STONE, [[x0, z0], [x1, z0], [x1, z1], [x0, z1]], 5.2, 22.8);
    const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
    const n = at(cx, z0, 0, -1), s = at(cx, z1, 0, 1);
    for (const o of [n, s]) {
      for (let i = 0; i < 14; i++) box(o, SLOT, 1.5, 19.6, 0.3, (i - 6.5) * 4.2, 7.2, -0.1);
      for (let f = 1; f < 6; f++) box(o, 0x59626a, 56.2, 0.9, 0.34, 0, 7.2 + f * 3.3 - 0.45, -0.1); // spandrels
      for (let i = 0; i < 15; i++) box(o, STONE, 2.7, 19.8, 0.4, (i - 7) * 4.2, 7.1, -0.1); // piers between the slots
    }
    box(n, METAL, 52, 3.4, 15, 0, 28, -cz + z0); // mechanical penthouse, set back
    for (const o of [n, s]) for (const x of [-17, -4, 9, 20]) box(o, 0x6d7478, 5, 2.2, 0.2, x, 28.6, -4.05);
    box(n, LIME, 18.2, 0.5, 8, 0, 5.2, 3.2); // canopy over the north entrance block
    box(n, SLOT, 9, 3.6, 0.3, 0, 0.3, 6.4);
  },
};

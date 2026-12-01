// Birck Nanotechnology Center: two-storey grey metal-panel lab wings with ribbon windows around a taller cleanroom
// block; on the north front a bowed glass curtain wall with a terracotta-panel centre bay between two low entrance
// vestibules.
const CX = -895, Z0 = 458.5, R = 44, HG = 14.5; // bow: centre line, northmost point, radius, glass height
const arc = (half, off, n = 12) => Array.from({ length: n + 1 }, (_, i) => {
  const d = -half + (2 * half * i) / n;
  return [CX + d, Z0 - off + R - Math.sqrt(R * R - d * d)];
});
const bow = (half, off, back) => [...arc(half, off), [CX + half, back], [CX - half, back]];

export default {
  match: 'Birck Nanotechnology',
  style: { wall: 0xc6c9ca, trim: 0x9da3a8, roof: 0x8d8f8e, h: 11, solid: 17, floors: 2, fh: 5.2, win: 2, bay: 5.4, base: 0.9, top: 0.7 },
  build({ at, box, poly, GLASS }) {
    const PANEL = 0xd2d4d4, FRAME = 0x8b9197, TERRA = 0xc0602f, DARK = 0x27313a;
    // cleanroom / mechanical block rising above the wings
    poly(PANEL, [[-941, 474], [-849, 474], [-849, 546], [-941, 546]], 11, 6);
    poly(FRAME, [[-941.3, 473.7], [-848.7, 473.7], [-848.7, 546.3], [-941.3, 546.3]], 16.6, 0.5);
    for (const [x, z, ox, oz, w] of [[-895, 474, 0, -1, 80], [-895, 546, 0, 1, 80], [-941, 510, -1, 0, 60], [-849, 510, 1, 0, 60]])
      box(at(x, z, ox, oz), 0x7d848a, w, 1.6, 0.3, 0, 13.4, 0); // louvre band
    // bowed curtain wall
    poly(GLASS, bow(20, 0, 469), 0, HG);
    for (const y of [3.6, 7.2, 10.8]) poly(FRAME, bow(20.1, 0.15, 469), y, 0.22);
    poly(PANEL, bow(20.7, 0.7, 469.5), HG, 0.6);
    for (const [x, z] of arc(20, 0.1, 10)) box(at(x, z, 0, -1), FRAME, 0.25, HG, 0.3, 0, 0, 0);
    // terracotta bay
    box(at(CX, Z0 - 0.3, 0, -1), TERRA, 9.4, 13.6, 2.2, 0, 0, 0);
    box(at(CX, Z0 - 0.3, 0, -1), 0xcfd0cc, 9.8, 0.5, 2.5, 0, 0, 0);
    // entrance vestibules
    for (const s of [-1, 1]) {
      const o = at(CX + s * 10.6, 459.6, 0, -1);
      box(o, DARK, 4.6, 3.1, 3.2, 0, 0, 0.6);
      box(o, FRAME, 5.6, 0.45, 4.2, 0, 3.1, 0.7);
    }
  },
};

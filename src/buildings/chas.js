// Chaney-Hale Hall of Science: L-shaped brick lab block under a wide flat roof with a wood soffit. Glass "billboards" on the
// south-west end (wrapping onto the north-west side) and along the north-east plaza front, each over an entrance canopy.
const P0 = [-164.9, -140.7], P3 = [-141.6, -113.6], P5 = [-116.6, -133.8], P6 = [-99.8, -113.3], P7 = [-96.8, -115.1],
  P8 = [-81.5, -127.6], P10 = [-123.8, -176.7], P12 = [-146.1, -156.2];
const H = 21, FH = 4.2, BLUE = 0x5f86ad, DARK = 0x2a3640, WOOD = 0xd09450, METAL = 0x5b6066;

// footprint grown outward by d (mitred corners); the outline runs with the outside on the (-dz, dx) side
const grow = (pts, d) => pts.map((p, i) => {
  const a = pts[(i + pts.length - 1) % pts.length], b = pts[(i + 1) % pts.length];
  const n = (u, v) => { const l = Math.hypot(v[0] - u[0], v[1] - u[1]); return [-(v[1] - u[1]) / l, (v[0] - u[0]) / l]; };
  const [ax, az] = n(a, p), [bx, bz] = n(p, b), k = d / (1 + ax * bx + az * bz);
  return [p[0] + (ax + bx) * k, p[1] + (az + bz) * k];
});

export default {
  match: 'Chaney-Hale',
  style: { wall: 0x8f4a36, h: H, floors: 5, fh: FH, win: 1, bay: 3.0, base: 0.5, top: 0.6, roof: METAL },
  build({ at, box, poly, LIME }) {
    // frame centred on the wall from a to b: +x towards b, +z outward; len is the wall length
    const face = (a, b) => { const dx = b[0] - a[0], dz = b[1] - a[1], len = Math.hypot(dx, dz); return { o: at((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, -dz / len, dx / len), len }; };
    // curtain wall from x0 to x1 (upper floors proud of the brick), limestone floor bands and fins, canopy and doors at xd if given
    const billboard = (o, x0, x1, xd) => {
      const w = x1 - x0, c = (x0 + x1) / 2;
      box(o, DARK, w, FH, 0.3, c, 0, 0.05);
      box(o, BLUE, w, H - FH - 0.3, 1.0, c, FH, 0.3);
      for (const y of [FH - 0.25, FH * 4 - 0.2]) box(o, LIME, w + 0.4, 0.5, 1.4, c, y, 0.3);
      for (const y of [FH * 2, FH * 3]) box(o, DARK, w, 0.9, 1.1, c, y - 0.45, 0.3); // spandrels
      for (let x = x0; x <= x1 + 0.01; x += w / Math.round(w / 5)) box(o, LIME, 0.3, FH * 3 - 0.5, 0.3, x, FH + 0.25, 0.95);
      if (xd === undefined) return;
      box(o, METAL, 9, 0.3, 3.2, xd, 3.1, 1.6);
      box(o, 0x161c22, 5, 2.6, 0.2, xd, 0, 0.25);
    };
    const sw = face(P0, P3), nw = face(P12, P0), ne = face(P8, P10);
    billboard(sw.o, -sw.len / 2, sw.len / 2 - 5, sw.len / 2 - 9);
    billboard(nw.o, nw.len / 2 - 11, nw.len / 2 + 0.8); // the glass turns the west corner
    billboard(ne.o, -ne.len / 2 + 1.5, ne.len / 2 - 18, -13);
    const eave = grow([P0, P3, P5, P6, P7, P8, P10, P12], 3.2);
    poly(WOOD, eave, H - 0.3, 0.3);
    poly(METAL, eave, H, 0.5);
  },
};

// Lawson Computer Science Building: three-storey dark red brick; curved limestone entrance block with a canopy on the
// south-east corner (University St at Third St) under a limestone tower, a curved glass bay high on the south wall and
// a full-height curved glass curtain wall on the east side.
export default {
  match: 'Lawson',
  style: { wall: 0x7e4233, h: 17, floors: 3, fh: 5, bay: 3.6, win: 0, base: 1.2, top: 0.7, roof: 0x55585c },
  build({ poly, LIME, STEP }) {
    const DARK = 0x263a48, TINT = 0x4f7389, FRAME = 0x9aa0a4, DARK2 = 0x41657c;
    // local frame on the chamfered south-east corner: +z points out (south-east), +x along the chamfer
    const P = [-235.2, -18.3], n = [0.78, 0.63], L = (x, z) => [P[0] + x * n[1] + z * n[0], P[1] - x * n[0] + z * n[1]];
    // bowed-front slab: half-width w, front at z = f in the middle (circle of radius r), back at z = b
    const bow = (hex, w, f, b, y, h, r = 15) => {
      const pts = [];
      for (let i = 0; i <= 10; i++) { const x = -w + i * w / 5; pts.push(L(x, f - r + Math.sqrt(r * r - x * x))); }
      poly(hex, [...pts, L(w, b), L(-w, b)], y, h);
    };
    for (let i = 0; i < 3; i++) bow(STEP, 7 + i * 1.2, 5 + i * 0.9, 0, 0, 0.6 - i * 0.2, 22); // steps
    bow(LIME, 8, 1.8, -5, 0, 11.4);          // two-storey limestone entrance block
    bow(DARK, 5.2, 2, 0, 0.6, 4.1);        // recessed glass doors
    for (const x of [-3.2, -1.1, 1.1, 3.2]) poly(LIME, [L(x - 0.2, 1.6), L(x + 0.2, 1.6), L(x + 0.2, 2.15), L(x - 0.2, 2.15)], 0.6, 4.1); // door piers
    bow(LIME, 8.8, 3.4, -4, 4.7, 1.7);       // canopy with the name band
    bow(TINT, 4.8, 1.95, 0, 7.6, 1.8);       // second-floor window strip
    bow(LIME, 8.3, 2.1, -5, 11.4, 0.5);      // cap
    bow(LIME, 5, 1, -8.5, 0, 20.4, 60);    // tower rising behind, above the parapet
    bow(TINT, 3, 1.15, -1, 14.2, 2.4, 60);
    bow(LIME, 5.3, 1.3, -8.8, 20.4, 0.6, 60);

    // curved glass bay on the third floor of the south wall
    const bay = (hex, d, y, h) => poly(hex, [[-259.7, -15], [-257.4, -14.9 + d], [-254.7, -14.6 + d], [-251.9, -14.8 + d], [-249.7, -15], [-249.7, -16.5], [-259.7, -16.5]], y, h);
    bay(LIME, 0.8, 10.6, 0.9); bay(TINT, 0.6, 11.5, 4.3); bay(LIME, 0.8, 15.8, 0.5);

    // full-height curved glass curtain wall on the east side
    const wall = (hex, d, y, h) => poly(hex, [[-233.7, -38], [-232.3 + d, -42.5], [-231.8 + d, -47.5], [-232.2 + d, -52.6], [-233.5, -57.5], [-235, -57.5], [-235, -38]], y, h);
    wall(DARK2, 0.35, 0, 17.6);
    for (const y of [5.6, 11.4, 17.6]) wall(FRAME, 0.55, y, 0.4);
    for (const [x, z] of [[-232.6, -40.3], [-231.6, -42.6], [-231.3, -45], [-231.1, -47.5], [-231.3, -50], [-231.6, -52.5], [-232.5, -55]]) poly(FRAME, [[x, z - 0.12], [x + 0.25, z - 0.12], [x + 0.25, z + 0.12], [x, z + 0.12]], 0, 17.6);
  },
};

// France A. Córdova Recreational Sports Center (CoRec): windowless brick gym boxes joined by the 2013 glass-and-limestone
// additions: the east entry box under a roof slab that rises towards Jischke Drive, pier-and-glass fitness wings south of it,
// a framed glass pavilion on the south end, and the atrium clerestory running east-west across the roof.
export default {
  match: 'Recreational Sports Center',
  style: { wall: 0x8b4b3a, h: 13, bay: 999, base: 0.8, top: 0.7, roof: 0x8a8d8f }, // bay 999: no windows in the brick
  build({ at, box, tris, LIME, GLASS: DARK }) {
    const GLASS = 0x6a97b8, FRAME = 0xb4bcc2;
    // closed volume over a convex footprint [[x, z], ...] whose bottom and top heights vary with x (sloped slabs, glass under them)
    const vol = (hex, pts, yb, yt) => {
      const v = [], n = pts.length, P = (i, f) => [pts[i][0], f(pts[i][0]), pts[i][1]];
      for (let i = 0; i < n; i++) {
        const j = (i + 1) % n;
        v.push(P(i, yb), P(j, yb), P(j, yt), P(i, yb), P(j, yt), P(i, yt));
        if (i > 0 && i < n - 1) v.push(P(0, yt), P(i, yt), P(j, yt), P(0, yb), P(j, yb), P(i, yb));
      }
      tris(hex, v);
    };
    const flat = y => () => y, roofY = x => 14.5 + (x + 676) * 0.2; // entry roof: 14.5 m over the atrium, 19 m at the east eave

    // east entry: glass box on the skewed footprint tip, stone side wall, tilted roof slab, canopy over the doors
    vol(GLASS, [[-673, -128.2], [-655.5, -128.2], [-665.4, -163], [-673, -163]], flat(0), x => roofY(x) - 0.9);
    vol(LIME, [[-673, -164.3], [-664.6, -164.3], [-664.6, -162.9], [-673, -162.9]], flat(0), x => roofY(x) - 0.9);
    vol(LIME, [[-676, -125.5], [-652.5, -125.5], [-663.6, -165], [-676, -165]], x => roofY(x) - 1, roofY);
    vol(LIME, [[-670, -126.2], [-653.4, -126.2], [-657.7, -142], [-670, -142]], flat(4), flat(4.8));
    vol(DARK, [[-668, -128], [-655.3, -128], [-658.7, -140], [-668, -140]], flat(0), flat(4)); // shaded entry under the canopy
    for (let i = 1; i < 8; i++) { // mullions on the skewed east face, then two floor bands
      const x = -655.5 - i * 1.2375, m = at(x, -128.2 - i * 4.35, 0.961, -0.273);
      box(m, FRAME, 0.25, roofY(x) - 0.9, 0.3, 0, 0, 0.1);
    }
    for (const y of [5.6, 10.4]) box(at(-660.45, -145.6, 0.961, -0.273), FRAME, 36, 0.5, 0.3, 0, y, 0.1);

    // two-storey curtain wall between limestone piers, under a stone fascia (fitness wings along Jischke Drive)
    const wing = (o, len, piers) => {
      box(o, GLASS, len - 0.6, 11.4, 0.5, 0, 0.8, 0.15);
      box(o, LIME, len, 0.8, 0.9, 0, 0, 0.3);
      box(o, DARK, len - 0.6, 0.7, 0.6, 0, 5.6, 0.15);
      box(o, LIME, len + 0.4, 1.3, 1.5, 0, 12, 0.45);
      for (let i = 0; i < piers; i++) box(o, LIME, 0.9, 12, 1.1, (i / (piers - 1) - 0.5) * (len - 0.9), 0, 0.45);
    };
    wing(at(-667.95, -109.3, 0.9992, 0.0392), 38.6, 7);
    wing(at(-672.4, -65.9, 0.9998, 0.0208), 38.4, 7);

    // south pavilion: glass box in a limestone frame, floating over a dark recessed ground floor
    const s = at(-702.7, -29.4, 0.051, 0.9987);
    box(s, 0x2b3238, 42, 3, 0.3, 0, 0, 0.1);
    box(s, GLASS, 42.4, 9, 0.6, 0, 3.6, 0.3);
    box(s, LIME, 43.6, 0.7, 2, 0, 3, 0.6);
    box(s, LIME, 44.6, 0.9, 3, 0, 12.5, 1);
    for (const x of [-21.6, 21.6]) box(s, LIME, 0.8, 9, 2, x, 3.6, 0.6);
    for (let i = 1; i < 6; i++) box(s, FRAME, 0.25, 8.9, 0.3, -21.6 + i * 7.2, 3.6, 0.65);

    // atrium clerestory across the roof from the east entry towards the west entry
    const c = at(-709, -142, 0, 1);
    box(c, 0xc4c2ba, 66, 2.6, 16, 0, 13, 0);
    for (const z of [-8, 8]) box(c, GLASS, 64, 1.5, 0.2, 0, 13.6, z);

    // west entry (towards the Aquatic Center): glass front with a canopy
    const w = at(-754.95, -152.35, -0.974, 0.219);
    box(w, GLASS, 11, 11, 0.5, 0, 0.8, 0.15);
    box(w, LIME, 11.6, 1.2, 1.2, 0, 11.8, 0.4);
    box(w, LIME, 8, 0.5, 3, 0, 3.6, 1.6);
  },
};

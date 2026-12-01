// Union Club Hotel (Purdue Memorial Union Club): three-storey red brick wings under steep slate gable roofs with
// parapet gable ends, zig-zagging north from the Union along Grant Street; a four-storey flat-topped tower with a
// limestone bay window; and the gabled brick porte-cochere on Grant Street in front of the low slate-roofed lobby.
// The footprint is kept one storey high (the lobby and canopy are that low); the upper floors are built here.
const WALL = 0x8c4833, SLATE = 0x5c636b, VOID = 0x221d1a, G = 4.6, H = 11.4, K = 0.62;
export default {
  match: 'Union Club Hotel',
  style: { wall: WALL, roof: SLATE, h: G, solid: H, floors: 1, bay: 3.4, base: 0.9, top: 0.35 },
  build({ at, box, prism, poly, tris, LIME, GLASS }) {
    const tri = (a, r) => [[-a, 0], [a, 0], [0, r]];
    const chevron = (a, r) => [[-a - 0.3, 0], [0, r + 0.4], [a + 0.3, 0], [a, 0], [0, r], [-a, 0]];
    // slate gable roof: ridge from (x, z) along (dx, dz); ends: 1 = brick parapet gable at the start, 2 = at the end,
    // 4 = limestone coping on the end gable
    const gable = (x, z, dx, dz, w, len, ends = 0, y = H) => {
      const o = at(x, z, dx, dz), a = w / 2 + 0.3, r = a * K;
      prism(o, SLATE, tri(a, r), len, 0, y, 0);
      if (ends & 1) prism(o, WALL, tri(a + 0.3, r + 0.5), 0.5, 0, y, -0.15);
      if (ends & 2) prism(o, WALL, tri(a + 0.3, r + 0.5), 0.5, 0, y, len - 0.35);
      if (ends & 4) prism(o, LIME, chevron(a + 0.3, r + 0.5), 0.6, 0, y, len - 0.4);
    };
    // second- and third-floor windows of one facade: a glass sheet behind a single brick comb (no per-window parts)
    const wins = (x, z, ox, oz, len) => {
      const o = at(x, z, ox, oz), n = Math.max(1, Math.floor(len / 3.4)), p = len / n, lo = [], hi = [];
      for (let i = 0; i < n; i++) {
        const l = -len / 2 + i * p + (p - 1.8) / 2, r = l + 1.8;
        lo.push([l, 5.5], [l, 7.3], [r, 7.3], [r, 5.5]); hi.unshift([l, 10.7], [l, 8.9], [r, 8.9], [r, 10.7]);
      }
      box(o, GLASS, len - 1, 5.2, 0.1, 0, 5.5, 0.05);
      prism(o, WALL, [[-len / 2, 5.5], ...lo, [len / 2, 5.5], [len / 2, 10.7], ...hi, [-len / 2, 10.7]], 0.12, 0, 0, 0.08);
    };

    // ---- upper floors of the four wings (the tower stands in the notch of the middle wing)
    poly(WALL, [[273.2, 151.5], [299, 151.5], [299, 153.8], [301.7, 153.8], [301.7, 164], [299.1, 164], [299.1, 166.65], [282.25, 166.65], [273.2, 166.65]], G, H - G);
    poly(WALL, [[266.4, 155.4], [282.25, 155.4], [282.25, 187.6], [281.05, 193.8], [271.2, 193.8], [271.2, 191.5], [266.5, 191.5]], G, H - G);
    poly(WALL, [[282.25, 187.6], [290.4, 187.6], [290.4, 191], [293.8, 191], [293.8, 193.6], [297.25, 193.6], [297.3, 217.5], [288.4, 217.5], [288.4, 229.4], [281.05, 225.5], [281.05, 193.8]], G, H - G);
    poly(WALL, [[271.35, 228.1], [274.9, 228], [274.9, 225.5], [281.05, 225.5], [288.4, 229.4], [288.4, 261.5], [271.4, 261.5]], G, H - G);
    gable(273.2, 159.05, 1, 0, 15.1, 25.85, 3); // north wing, ridge east-west
    gable(297, 158.9, 1, 0, 10.2, 4.9, 6); // its gabled end bay on Grant Street
    gable(274.3, 155.4, 0, 1, 15.8, 37.3, 3); // west wing
    gable(289.15, 193.7, 0, 1, 16.3, 23.8, 1); // middle wing, up to the tower
    gable(279.9, 225.6, 0, 1, 17, 35.9, 1); // south wing, running into the Union
    wins(286.1, 151.5, 0, -1, 25.8); wins(290.65, 166.65, 0, 1, 16.9); wins(301.7, 158.9, 1, 0, 10.2);
    wins(266.45, 173.45, -1, 0, 36.1); wins(282.25, 177.15, 1, 0, 20.9);
    wins(297.27, 205.55, 1, 0, 23.9); wins(281.05, 209.65, -1, 0, 31.7);
    wins(288.4, 245.45, 1, 0, 32.1); wins(271.37, 244.8, -1, 0, 33.4);
    // cross gables on the courtyard (east) side of the south wing
    for (const z of [233, 257]) {
      const o = at(280, z, 1, 0);
      prism(o, SLATE, tri(3.5, 3.6), 8.4, 0, H, 0);
      prism(o, WALL, tri(3.8, 4.1), 0.5, 0, H, 8.05);
    }

    // ---- tower: four storeys, limestone bands, flat parapet; lift block behind; limestone bay on the east face
    poly(WALL, [[288.4, 217.5], [297.3, 217.5], [297.4, 229.4], [288.4, 229.4]], G, 16.8 - G);
    const t = at(292.88, 223.45, 0, 1);
    box(t, LIME, 9.3, 0.4, 12.2, 0, 12, 0); box(t, LIME, 9.4, 0.6, 12.3, 0, 16.3, 0);
    box(t, SLATE, 8.6, 0.1, 11.5, 0, 16.85, 0); box(at(284.85, 221.5, 0, 1), SLATE, 6.6, 0.1, 7.5, 0, 18.55, 0);
    wins(297.36, 220.45, 1, 0, 5.9); wins(292.9, 229.4, 0, 1, 9);
    box(at(297.38, 223.4, 1, 0), GLASS, 7.6, 1.9, 0.12, 0, 13, 0.02);
    box(at(292.9, 229.4, 0, 1), GLASS, 5.4, 1.9, 0.12, 0, 13, 0.02);
    poly(WALL, [[281.3, 217.5], [288.4, 217.5], [288.4, 225.5], [281.3, 225.5]], H, 7.2);
    poly(LIME, [[297.3, 223.4], [298.9, 224.7], [299, 226.9], [297.4, 228.3]], 0, 11.9);
    const b = at(298.95, 225.8, 1, 0);
    box(b, GLASS, 1.6, 9.3, 0.1, 0, 1.5, 0.05);
    for (const y of [3.6, 7.3]) box(b, LIME, 1.8, 1.6, 0.12, 0, y, 0.08);

    // ---- lobby: slate lean-to against the south wing with brick end walls
    tris(SLATE, [[297.1, G, 243.6], [297.1, G, 261.5], [288.4, 7.6, 261.5], [297.1, G, 243.6], [288.4, 7.6, 261.5], [288.4, 7.6, 243.6]]);
    prism(at(292.6, 243.9, 0, -1), WALL, [[-4.2, 0], [4.2, 0], [4.2, 3.4], [-4.2, 0.4]], 0.4, 0, G, -0.4);
    prism(at(292.6, 261.5, 0, 1), WALL, [[-4.2, 0], [4.2, 0], [4.2, 0.4], [-4.2, 3.4]], 0.4, 0, G, -0.4);

    // ---- porte-cochere: brick piers, limestone beam, dark openings, slate gable facing Grant Street
    const c = at(302.35, 255.6, 1, 0); // local +x north, +z east
    box(c, LIME, 7.5, 0.9, 11.4, 0, 3.8, 0);
    for (const [u, v] of [[-3.3, 5.2], [3.3, 5.2], [-3.3, -0.4], [3.3, -0.4]]) box(c, WALL, 1.2, 3.8, 1.2, u, 0, v);
    box(c, VOID, 5.4, 3.8, 0.2, 0, 0, 5.6);
    for (const s of [-1, 1]) box(c, VOID, 0.2, 3.8, 4.4, s * 3.65, 0, 2.4);
    gable(296.8, 255.6, 1, 0, 7.4, 11.6, 6, G + 0.1);
  },
};

// Smith Hall: the 1913 two-storey brick block facing State Street keeps its red clay-tile hipped roof with wide eaves
// and a limestone "SMITH HALL" doorway; lower flat-roofed brick additions wrap both ends and run south on the west,
// and the old creamery block sits behind under a dark hipped roof.
const W = -255.2, E = -218, N = 396.7, S = 418; // the 1913 block inside the merged OSM outline
const WING = 8.2, EAVE = 9.6, WALL = 0x8a4734, TILE = 0xb2553c, DARK = 0x57463f;

export default {
  match: 'Smith Hall',
  style: { wall: WALL, roof: 0xb1afa8, h: WING, floors: 2, fh: 4.1, bay: 3.6, win: 0, base: 1.0, top: 0.5, solid: EAVE },
  build({ at, box, poly, tris, LIME, GLASS, STEP }) {
    // hipped roof over the rectangle (x0, z0)-(x1, z1), ridge east-west
    const hip = (hex, x0, z0, x1, z1, y, rise) => {
      const zm = (z0 + z1) / 2, d = (z1 - z0) / 2, a = [x0, y, z0], b = [x1, y, z0], c = [x1, y, z1], e = [x0, y, z1];
      const r0 = [x0 + d, y + rise, zm], r1 = [x1 - d, y + rise, zm];
      tris(hex, [a, b, r1, a, r1, r0, c, e, r0, c, r0, r1, e, a, r0, b, c, r1]);
    };
    const rect = (x0, z0, x1, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];

    // 1913 block: rises above the additions, limestone frieze, deep soffit, tile roof
    poly(WALL, rect(W, N, E, S), WING, 0.9);
    poly(LIME, rect(W - 0.15, N - 0.15, E + 0.15, S + 0.15), WING + 0.9, EAVE - WING - 0.9);
    poly(0x6d5a4c, rect(W - 1.4, N - 1.4, E + 1.4, S + 1.4), EAVE, 0.25);
    hip(TILE, W - 1.5, N - 1.5, E + 1.5, S + 1.5, EAVE + 0.25, 5.2);

    // north doorway: shallow brick bay, limestone surround with the name lintel, window above, planter walls and steps
    const o = at((W + E) / 2, N, 0, -1);
    box(o, WALL, 7.2, WING + 0.9, 0.5, 0, 0, 0.25);
    box(o, LIME, 4.4, 4.7, 0.5, 0, 0, 0.6);
    box(o, LIME, 5, 0.45, 0.8, 0, 4.7, 0.6);
    box(o, 0x2a2420, 2.2, 3.1, 0.2, 0, 0.3, 0.8);
    box(o, GLASS, 3.2, 2.4, 0.2, 0, 5.7, 0.45);
    for (const u of [-3.6, 3.6]) { box(o, WALL, 2.6, 1.0, 3, u, 0, 2); box(o, LIME, 2.8, 0.2, 3.2, u, 1.0, 2); }
    for (let i = 0; i < 2; i++) box(o, STEP, 4.4, 0.3 - i * 0.15, 1.2, 0, 0, 1.5 + i * 1.2);

    // creamery block behind (south): dark low hipped roof
    hip(DARK, -248.6, 423.3, -224.6, 437.2, WING + 0.5, 2.6);

    // rooftop plant on the flat-roofed west wing
    box(at(-265.5, 430, 0, 1), 0x8f9294, 6, 1.6, 9, 0, WING + 0.5, 0);
    box(at(-265.5, 452, 0, 1), 0x8f9294, 5, 1.3, 5, 0, WING + 0.5, 0);
  },
};

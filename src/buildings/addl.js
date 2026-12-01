// Willie M. Reed Animal Disease Diagnostic Laboratory (1991): plain three-storey red-brown brick lab block with paired
// wide windows between brick piers and a dark shingle fascia; stair tower and hip-roofed entrance canopy on the west
// front; single-storey necropsy wing with a shingle mansard edge at the south end.
const WALL = 0x8a4b3a, UP = 0xa25844, SHINGLE = 0x4b372e, DARK = 0x20262b;
const G = 4.6, FH = 4.2, EAVE = G + 2 * FH, TOP = EAVE + 1.3; // ground-floor height, upper floor height, eave, fascia top
// three-storey block (OSM outline north of the necropsy wing); the footprint itself is extruded only to G
const BLOCK = [[-179.6, 973.1], [-180.5, 1009.4], [-183.9, 1009.3], [-184.1, 1019.5], [-180.3, 1019.6], [-180.4, 1026.3],
  [-152.2, 1026.2], [-150.8, 974.2], [-153, 974.1], [-152.9, 970.5], [-162.4, 970.3], [-162.5, 973.6]];
const grow = (pts, d, cx, cz) => pts.map(([x, z]) => [x + Math.sign(x - cx) * d, z + Math.sign(z - cz) * d]);

export default {
  match: 'Animal Disease Diagnostic',
  style: { wall: WALL, roof: 0x8d8a84, h: G, solid: TOP, floors: 1, fh: G, win: 0, bay: 3.7, base: 0.4, top: 0.35 },
  build({ at, box, prism, poly, LIME, GLASS }) {
    poly(UP, BLOCK, G, EAVE - G);
    poly(SHINGLE, grow(BLOCK, 0.55, -166, 998), EAVE, TOP - EAVE);
    poly(0x8d8a84, [[-176, 980], [-176, 1020], [-156, 1020], [-156, 980]], TOP, 0.25);

    // upper floors: one glass strip per floor, cut into paired windows by brick piers (wide at bay lines, narrow between)
    const face = (a, b, bays, blocks) => {
      const len = Math.hypot(b[0] - a[0], b[1] - a[1]), ox = (b[1] - a[1]) / len, oz = -(b[0] - a[0]) / len;
      const o = at((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, ox, oz), w = len / bays;
      for (let f = 0; f < 2; f++) box(o, GLASS, len - 2.4, 1.7, 0.2, 0, G + 1 + f * FH, -0.04);
      for (let i = 1; i < bays; i++) {
        box(o, UP, 2.3, EAVE, 0.3, -len / 2 + i * w, 0, 0);
        if (blocks) box(o, LIME, 2.4, 0.45, 0.4, -len / 2 + i * w, G - 0.45, 0);
      }
      for (let i = 0; i < bays; i++) box(o, UP, 0.7, EAVE - G, 0.24, -len / 2 + (i + 0.5) * w, G, 0);
    };
    face([-180.5, 1009.4], [-179.6, 973.1], 5, true); // west front
    face([-150.8, 974.2], [-152.2, 1026.2], 7, false); // east
    face([-179.6, 973.1], [-162.5, 973.6], 2, false); // north

    // stair tower: rises above the eave, limestone band over the ground floor, small landing windows
    poly(UP, [[-183.9, 1009.3], [-184.1, 1019.5], [-180.3, 1019.6], [-180.3, 1009.4]], EAVE, 2.1);
    poly(SHINGLE, [[-184.5, 1008.7], [-184.7, 1020.1], [-179.8, 1020.2], [-179.8, 1008.8]], TOP + 0.8, 1.2);
    const t = at(-184, 1014.4, -1, 0);
    box(t, LIME, 10.3, 0.5, 0.25, 0, G - 0.5, 0);
    for (let f = 0; f < 2; f++) box(t, GLASS, 1.5, 1.5, 0.2, 2.6, G + 1.2 + f * FH, 0);

    // main entrance beside the tower: brick piers, limestone fascia, hipped shingle roof, recessed glass doors
    const e = at(-180.4, 1005.2, -1, 0);
    for (const u of [-3.1, 3.1]) box(e, UP, 1.3, 3.1, 4.6, u, 0, 2.3);
    box(e, LIME, 8.2, 0.6, 5, 0, 3.1, 2.5);
    prism(e, SHINGLE, [[-4.6, 0], [4.6, 0], [3.3, 1.1], [-3.3, 1.1]], 5.5, 0, 3.7, 0);
    box(e, DARK, 4.9, 2.9, 0.3, 0, 0, 0.1); box(e, GLASS, 3.4, 2.5, 0.3, 0, 0, 0.2);

    // necropsy wing: shingle mansard edge, loading dock doors on the south side
    poly(SHINGLE, grow([[-180.9, 1026.9], [-180.9, 1043.6], [-168.2, 1043.9], [-168.3, 1047.6], [-145.9, 1048.2], [-145.4, 1026.9]],
      0.5, -163, 1037), G, 1.3);
    box(at(-157, 1048, 0, 1), DARK, 7, 3.4, 0.25, 0, 0, 0);
  },
};

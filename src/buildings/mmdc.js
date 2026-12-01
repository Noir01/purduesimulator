// Materials Management and Distribution Center (700 Ahlers Drive): a tan ribbed-metal warehouse in four parts. A tall
// high-bay block with a low-pitched gable roof (ridge east-west) stands in the middle; a lower strip runs along its
// west side; the Central Receiving block to the south has a row of dock doors under a canopy and the black Purdue "P"
// on its east wall; a low brown-brick office wing with a deep dark fascia sits on the west.
const TAN = 0xc4b48e, SEAM = 0xa99a76, ROOF = 0xe6e4dd, BROWN = 0x86644c, FASCIA = 0x4b3b31, NAVY = 0x232a3a,
  DOOR = 0xdcd8cc, BLACK = 0x1c1c1e, UNIT = 0x9da0a0;

export default {
  match: 'Materials Management and Distribution',
  // the OSM outline merges parts of different height: it becomes a plinth and the volumes are built below
  style: { wall: TAN, trim: TAN, roof: ROOF, h: 0.6, solid: 7, floors: 1, fh: 0.6, bay: 999, base: 0, top: 0 },
  build({ at, box, prism, poly, GLASS }) {
    const rect = (x0, z0, x1, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
    // flat-roofed volume: walls 0.1 m outside the plinth, white roof inside a low parapet
    const vol = (hex, x0, z0, x1, z1, h) => {
      poly(hex, rect(x0 - 0.1, z0 - 0.1, x1 + 0.1, z1 + 0.1), 0, h);
      poly(ROOF, rect(x0 + 0.3, z0 + 0.3, x1 - 0.3, z1 - 0.3), h, 0.06);
    };

    // high-bay block: gable roof, panel seams on the north and east walls
    poly(TAN, rect(-333.1, 1302.3, -292.6, 1339.8), 0, 11.4);
    prism(at(-292.6, 1321.05, 1, 0), ROOF, [[-19, 0], [19, 0], [0, 1.6]], 40.9, 0, 11.4, -40.7);
    for (const [x, ox] of [[-292.6, 1], [-333.1, -1]]) // tan gable ends
      prism(at(x, 1321.05, ox, 0), TAN, [[-18.75, 0], [18.75, 0], [0, 1.45]], 0.3, 0, 11.4, -0.2);
    for (const x of [-12, -4, 4, 12]) box(at(-312.8, 1302.3, 0, -1), SEAM, 0.35, 11.4, 0.2, x, 0, 0.05);
    for (const x of [-9.4, 0, 9.4]) box(at(-292.6, 1321, 1, 0), SEAM, 0.35, 11.4, 0.2, x, 0, 0.05);

    // west strip, its north end, and the recessed dock door with a flat canopy in the corner beside the high bay
    vol(TAN, -345.8, 1290.5, -333, 1351.1, 6.4);
    vol(TAN, -333, 1296.9, -323.5, 1302.3, 5);
    const n = at(-328.2, 1296.8, 0, -1);
    box(n, DOOR, 4.2, 3.6, 0.2, 0, 0, 0.05); box(n, FASCIA, 9.6, 0.4, 2.4, 0, 4, 1.2);
    box(at(-339.4, 1290.4, 0, -1), DOOR, 3.6, 3.6, 0.2, 0, 0, 0.05);

    // link between the high bay and Central Receiving: glass vestibule and canopy at its east end
    vol(TAN, -333, 1339.7, -301.8, 1351.2, 5);
    const v = at(-301.7, 1345.4, 1, 0);
    box(v, GLASS, 6, 2.8, 0.3, 0, 0, 0.1); box(v, TAN, 11.6, 0.7, 2.6, 0, 3.2, 1.3);

    // Central Receiving block
    poly(TAN, [[-339, 1351], [-339, 1388.2], [-307.1, 1388], [-305.8, 1351]], 0, 7);
    poly(ROOF, [[-338.6, 1351.4], [-338.6, 1387.8], [-307.5, 1387.6], [-306.2, 1351.4]], 7, 0.06);
    const e = at(-306.5, 1369.5, 0.9994, 0.0354); // east wall; local +x runs north
    for (let i = 0; i < 5; i++) { // dock doors in dark shelters
      box(e, NAVY, 2.9, 3.6, 0.5, 3.4 + i * 3.3, 0.9, 0.2);
      box(e, DOOR, 2, 2.5, 0.2, 3.4 + i * 3.3, 1.1, 0.4);
    }
    box(e, 0x9b958a, 17, 0.9, 1.2, 10, 0, 0.6); // dock ledge
    box(e, TAN, 18.4, 1.2, 2.6, 10, 4.9, 1.3); // canopy fascia over the docks
    // Purdue "P" (slanted, four strokes) and the two lines of "CENTRAL RECEIVING"
    const k = 0.38, bar = (x0, x1, y0, y1) =>
      prism(e, BLACK, [[x0 + k * y0, y0], [x1 + k * y0, y0], [x1 + k * y1, y1], [x0 + k * y1, y1]], 0.15, -12.6, 2.4, 0.02);
    bar(0, 1.5, 0, 1.3); bar(0.6, 5.2, 1.3, 2); bar(0.6, 5.2, 2.9, 3.6); bar(0.6, 2, 2, 2.9); bar(3.9, 5.2, 2, 2.9);
    for (const y of [3.9, 4.8]) box(e, BLACK, 3.3, 0.55, 0.12, -3.6, y, 0.05);
    // truck doors on the west wall (yard side)
    const w = at(-339, 1359.5, -1, 0);
    for (const x of [-4.4, 0, 4.4]) box(w, DOOR, 3, 3.4, 0.2, x, 0.9, 0.05);

    // office wing: brown brick, ribbon of dark glass, deep overhanging fascia
    poly(BROWN, rect(-361.6, 1312.8, -345.8, 1340.4), 0, 2.9);
    box(at(-361.6, 1326.6, -1, 0), GLASS, 22, 1.3, 0.2, 0, 1, 0.05);
    poly(FASCIA, rect(-362.3, 1312.1, -345.9, 1341.1), 2.9, 1.3);
    poly(ROOF, rect(-361.2, 1313.2, -346.1, 1340), 4.2, 0.08);

    // rooftop units
    box(at(-353, 1328, 0, 1), UNIT, 3.4, 1.4, 2.6, 0, 4.2, 0);
    box(at(-318, 1353, 0, 1), UNIT, 3.6, 1.6, 3, 0, 7, 0);
    box(at(-317, 1377, 0, 1), UNIT, 3.6, 1.6, 3, 0, 7, 0);
  },
};

// Creighton Hall of Animal Sciences + Land O'Lakes Center (2017): three-storey red-brick laboratory bar running
// east-west with tall paired windows between limestone bands, a lower concrete-and-glass lobby pavilion on the north
// front, and a concrete stair tower with a glazed face on the east end. South of the east end, the Land O'Lakes Center:
// a one-storey brick wing round a metal-clad processing block, a concrete entrance frame at its south-east corner, and
// the Purina Pavilion, a brick show arena under a red hipped roof with a clerestory lantern.
const WALL = 0x8e4b3b, CONC = 0xc9c4b8, PANE = 0x2c3a45, ATRIUM = 0x587889, METAL = 0xb4b7b6, TILE = 0x9c4b36, MECH = 0x8d9092;
const G = 5.5, TOP = 16.4; // ground-storey height (the extruded footprint), parapet of the three-storey bar
const rect = (x0, z0, x1, z1, g = 0) => [[x0 - g, z0 - g], [x1 + g, z0 - g], [x1 + g, z1 + g], [x0 - g, z1 + g]];
const BAR = [[-448.3, 644.2], [-436.2, 644.4], [-395.5, 645.2], [-363.7, 645.7], [-363.9, 672.9], [-407.7, 672], [-449.3, 671.2]];
const grow = (pts, g) => pts.map(([x, z]) => [x + (x > -406 ? g : -g), z + (z > 658 ? g : -g)]);

export default {
  match: 'Creighton',
  // the OSM outline merges the bar, lobby and one-storey wing: it is extruded as the brick ground storey and the taller
  // volumes are built on top; `solid` keeps the whole outline closed up to the bar's parapet
  style: { wall: WALL, roof: 0x55585c, h: G, solid: TOP, floors: 1, fh: G, win: 1, bay: 4.4, base: 0.9, top: 0.5 },
  build({ at, box, cyl, poly, tris, LIME }) {
    // laboratory bar: two upper storeys, limestone bands at the floor lines and the parapet
    poly(WALL, BAR, G, TOP - G);
    poly(WALL, rect(-454, 652.6, -449.2, 665.8), G, TOP - G - 0.6);
    // upper windows: one tall strip per bay, crossed by the third-floor band; (a -> b) runs clockwise seen from above
    const face = (ax, az, bx, bz, n) => {
      const dx = bx - ax, dz = bz - az, l = Math.hypot(dx, dz), o = at((ax + bx) / 2, (az + bz) / 2, dz / l, -dx / l);
      for (let k = 0; k < n; k++) box(o, PANE, 2.4, 9.1, 0.12, (k + 0.5 - n / 2) * l / n, G + 0.9, 0.02);
    };
    face(-448.3, 644.2, -436.2, 644.4, 2); face(-436.2, 644.4, -395.5, 645.2, 6); face(-395.5, 645.2, -363.7, 645.7, 5);
    face(-407.7, 672, -449.3, 671.2, 7);
    face(-449.2, 652.6, -448.4, 644.2, 1); face(-449.3, 671.2, -449.2, 665.8, 1); face(-363.7, 645.7, -363.8, 654.1, 1);
    poly(LIME, grow(BAR, 0.2), G, 0.45); poly(LIME, grow(BAR, 0.2), 10.7, 0.5); poly(LIME, grow(BAR, 0.25), TOP, 0.4);
    poly(0x55585c, grow(BAR, -0.6), TOP, 0.45);
    // rooftop exhaust plenum and stacks
    box(at(-404, 657, 0, 1), MECH, 13, 1.5, 6, 0, TOP, 0);
    for (const x of [-408, -405.5, -403]) cyl(at(x, 662.5, 0, 1), METAL, 0.5, 3.4, 0, TOP, 0);

    // north lobby: glass box (east half) and concrete piers (west half) under one projecting concrete roof
    poly(CONC, rect(-436.4, 637.5, -416, 645), 0, 11.6);
    poly(ATRIUM, rect(-416, 637.6, -395.3, 645.2), 0, 11.6);
    poly(CONC, rect(-437.6, 636.2, -394.2, 645.2), 11.6, 0.7);
    const n = at(-426.2, 637.5, 0, -1); // +x runs west along the north front
    for (const u of [-7.4, -2.5, 2.5, 7.4]) box(n, PANE, 2.9, 10.2, 0.12, u, 0.7, 0.02);
    box(n, CONC, 4.4, 0.3, 2.4, -7.4, 3.5, 1.2);
    for (const x of [-395.5, -405.8]) box(at(x, 637.7, 0, -1), CONC, 0.8, 11.6, 0.8, 0, 0, 0);
    // east stair tower, glazed towards Russell Street; secondary entrance beside it on the north front
    poly(CONC, rect(-366.5, 654.1, -359, 668.1), 0, 18.4);
    poly(CONC, rect(-366.5, 654.1, -359, 668.1, 0.35), 18.4, 0.4);
    box(at(-359, 661.1, 1, 0), ATRIUM, 9, 16.4, 0.16, 0, 1, 0.02);
    const e = at(-370.5, 645.6, 0, -1);
    box(e, PANE, 5, 3.3, 0.16, 0, 0.2, 0.02); box(e, CONC, 6.4, 0.35, 3, 0, 3.6, 1.5);

    // Land O'Lakes Center: metal-clad processing block above the brick wing, entrance frame at the south-east corner
    poly(METAL, rect(-407.9, 672.9, -377, 709.4), G, 3.6);
    poly(CONC, rect(-372.4, 698.6, -360.4, 716), 0, 6.3);
    poly(CONC, rect(-373.2, 697.4, -357.4, 718.6), 6.3, 0.45);
    box(at(-360.4, 707.3, 1, 0), PANE, 13, 4.4, 0.16, 0, 0.4, 0.02);
    box(at(-366.4, 716, 0, 1), PANE, 8.5, 4.4, 0.16, 0, 0.4, 0.02);
    // Purina Pavilion: brick walls, red hipped roof, clerestory lantern with its own hipped roof
    const E = 7.4, L = 10.6, C = 12.2, R = 13.9;
    poly(WALL, rect(-412.8, 709.5, -376.3, 728.2), G, E - G);
    const a = [-413.7, 708.6, -375.4, 729.1], b = [-406.6, 715.7, -382.5, 722];
    const quad = (p, q, r, s) => [p, q, r, p, r, s];
    const ring = (o, yo, i, yi) => [ // four roof planes from an outer rectangle up to an inner one
      ...quad([o[0], yo, o[1]], [o[2], yo, o[1]], [i[2], yi, i[1]], [i[0], yi, i[1]]),
      ...quad([o[2], yo, o[1]], [o[2], yo, o[3]], [i[2], yi, i[3]], [i[2], yi, i[1]]),
      ...quad([o[2], yo, o[3]], [o[0], yo, o[3]], [i[0], yi, i[3]], [i[2], yi, i[3]]),
      ...quad([o[0], yo, o[3]], [o[0], yo, o[1]], [i[0], yi, i[1]], [i[0], yi, i[3]])];
    tris(TILE, ring(a, E, b, L));
    poly(PANE, rect(b[0], b[1], b[2], b[3], -0.5), L, C - L);
    tris(TILE, ring([b[0] - 0.3, b[1] - 0.3, b[2] + 0.3, b[3] + 0.3], C, [b[0] + 3.4, 718.8, b[2] - 3.4, 718.9], R));
    poly(TILE, rect(-426.5, 722, -412.8, 726.2, 0.4), G, 0.3); // lean-to on the pavilion's west side
  },
};

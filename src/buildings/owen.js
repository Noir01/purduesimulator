// Owen Hall (1957): an H of two long four-storey residence wings either side of a low limestone lounge and lobby
// block. The wings have a limestone ground floor under three red-brick storeys banded with limestone sills, narrow
// windows over turquoise spandrel panels, and limestone stair towers glazed full height over the side doors.
const WALL = 0x96493a, STONE = 0xcbc2ad, PANE = 0x26323c, TEAL = 0x5fa3ad, DECK = 0x9b9992, DOOR = 0xdfe3e4;
const G = 3.3, FH = 3.1, H = G + 3 * FH, LOW = 5;
// wings as [west x, east x, north z, south z, outward x direction, stair tower centres (z)]
const WINGS = [[-605.2, -592.9, -603.8, -496.4, -1, [-594.3, -550.3, -506.1]], [-531.4, -519.3, -603.5, -496.6, 1, [-594.2, -550, -506]]];

export default {
  match: 'Owen (Richard)',
  // the footprint (wings and centre in one outline) becomes the low centre block; the wings are built below
  style: { wall: STONE, trim: STONE, roof: DECK, h: LOW, solid: H, floors: 1, fh: LOW, win: 1, bay: 4.2, base: 0.5, top: 0.4 },
  build({ at, box, poly, tris }) {
    const rect = (x0, x1, z0, z1, g = 0) => [[x0 - g, z0 - g], [x1 + g, z0 - g], [x1 + g, z1 + g], [x0 - g, z1 + g]];
    const pane = [], teal = [];
    // flat window quads just off a wall: on a face of constant x (ax = 0) or constant z (ax = 1), centred at c
    const quad = (list, ax, f, c, w, y0, y1) => {
      const p = (s, y) => ax ? [c + s * w / 2, y, f] : [f, y, c + s * w / 2];
      list.push(p(-1, y0), p(1, y0), p(1, y1), p(-1, y0), p(1, y1), p(-1, y1));
    };
    const column = (ax, f, c, w) => {
      quad(pane, ax, f, c, w, 1.1, 2.8);
      for (let k = 0; k < 3; k++) { const y = G + k * FH; quad(teal, ax, f, c, w, y + 0.3, y + 1.1); quad(pane, ax, f, c, w, y + 1.1, y + 2.6); }
    };
    for (const [x0, x1, z0, z1, dir, stairs] of WINGS) {
      poly(STONE, rect(x0, x1, z0, z1, 0.15), 0, G);
      poly(WALL, rect(x0, x1, z0, z1, 0.1), G, H - G);
      for (let k = 0; k < 3; k++) poly(STONE, rect(x0, x1, z0, z1, 0.22), G + k * FH, 0.28); // sill bands
      poly(STONE, rect(x0, x1, z0, z1, 0.3), H, 0.35); // coping
      poly(DECK, rect(x0, x1, z0, z1, -0.4), H + 0.35, 0.06);
      const xo = dir < 0 ? x0 : x1, xi = dir < 0 ? x1 : x0; // outer (street) and inner (courtyard) faces
      for (let z = z0 + 2.6; z < z1 - 1; z += 3.3) {
        if (stairs.some(s => Math.abs(z - s) < 3.6)) continue;
        column(0, xo + dir * 0.26, z, 1.15); column(0, xi - dir * 0.26, z, 1.15);
      }
      for (const [z, s] of [[z0, -1], [z1, 1]]) for (const t of [-3.6, 0, 3.6]) column(1, z + s * 0.26, (x0 + x1) / 2 + t, 1.9);
      stairs.forEach((z, i) => {
        const o = at(xo, z, dir, 0);
        box(o, STONE, 4.8, H + 0.9, 1.6, 0, 0, 0.3); // limestone stair tower standing out of the wall
        box(o, PANE, 2.9, H - 3.6, 0.2, 0, 3.6, 1.05);
        for (let k = 1; k < 4; k++) box(o, STONE, 2.9, 0.22, 0.3, 0, G + k * FH - 0.9, 1.05);
        box(o, DOOR, 2.3, 2.3, 0.2, 0, 1, 1.08);
        box(o, STONE, 4.4, 1, 2.6, 0, 0, 2.3); box(o, STONE, 3.6, 0.5, 1.2, 0, 0, 4.1); // landing and steps
        if (i === 1) { // the middle stair crosses the wing: tower on the courtyard side and a roof penthouse
          box(at(xi, z, -dir, 0), STONE, 4.6, H + 0.9, 1.2, 0, 0, 0.3);
          box(o, STONE, 5.2, 2.3, x1 - x0 - 1.5, 0, H + 0.35, -(x1 - x0) / 2);
        }
      });
    }
    tris(PANE, pane); tris(TEAL, teal);

    // two-storey limestone annex at the south-east corner of the centre block, beside the main entrance
    poly(STONE, rect(-541.2, -531.5, -532, -524.1, 0.1), 0, 6.8);
    poly(DECK, rect(-541.2, -531.5, -532, -524.1, 0.35), 6.8, 0.3);
    for (const y of [1.2, 4.3]) { quad(pane, 0, -541.35, -526.3, 1.3, y, y + 1.9); }
    tris(PANE, [[-539, 1.2, -523.95], [-534, 1.2, -523.95], [-534, 3.1, -523.95], [-539, 1.2, -523.95], [-534, 3.1, -523.95], [-539, 3.1, -523.95],
      [-539, 4.3, -523.95], [-534, 4.3, -523.95], [-534, 6.2, -523.95], [-539, 4.3, -523.95], [-534, 6.2, -523.95], [-539, 6.2, -523.95]]);
    // main entrance in the south face of the lobby: glazed wall with doors, broad steps between limestone planters
    const e = at(-548.6, -526.3, 0, 1);
    box(e, PANE, 7.4, 3.9, 0.25, 0, 0.6, 0.05);
    for (const x of [-3.7, -1.25, 1.25, 3.7]) box(e, DOOR, 0.16, 3.9, 0.3, x, 0.6, 0.1);
    for (const y of [2.9, 4.4]) box(e, DOOR, 7.4, 0.16, 0.3, 0, y, 0.1);
    box(e, 0x2c3238, 0.9, 0.7, 0.1, 5, 2.6, 0.05); // hall plaque
    box(e, STONE, 9.6, 0.6, 3.4, 0, 0, 1.7); box(e, STONE, 8.4, 0.4, 1, 0, 0, 3.9); box(e, STONE, 8.4, 0.2, 1, 0, 0, 4.9);
    for (const x of [-6.2, 6.2]) { box(e, STONE, 2.8, 1, 3, x, 0, 1.6); box(e, 0x55683c, 2.3, 0.35, 2.5, x, 1, 1.6); }
    // rooftop plant on the lounge block and the loading dock canopy on the north side
    const r = at(-562, -550, 0, 1);
    box(r, 0x86888a, 4, 1.5, 3, -9, LOW, -6); box(r, 0x86888a, 2.5, 1.1, 2.5, 6, LOW, 4); box(r, STONE, 30, 0.9, 0.3, 0, LOW, 23.3);
    box(at(-555, -578.4, 0, -1), DECK, 9, 0.35, 3, 0, 3.2, 1.5);
  },
};

// Mollenkopf Athletic Center + Kozuch Football Performance Complex (one OSM outline). Kozuch is the glass bar along the
// north: its west half has a roof plane rising to a canted silver prow with the black "P" above the lobby, the east half
// is flat. Mollenkopf is the long gabled metal-panel practice hall behind it (26 m ridge), with a flat-roofed office
// block and the low brick-and-dark-metal entrance at the south end.
const SILVER = 0xc6c9cb, PANEL = 0xb3b7ba, WHITE = 0xe6e6e2, CHAR = 0x33363b, GOLD = 0xb39758, DARK = 0x1c2026, PANE = 0x7397ae;
const EAVE = 14, RIDGE = 26, W0 = 11.6, RISE = 4.5 / 101; // hall eave and ridge; Kozuch roof height at the wing joint, slope

export default {
  match: 'Purdue Football Performance Complex',
  // the outline becomes a low plinth; every volume is built below, so collide to the height of the Kozuch roof
  style: { wall: CHAR, trim: CHAR, roof: 0x8f9296, h: 0.6, floors: 1, base: 0, top: 0, solid: 12 },
  build({ at, box, cyl, prism, BRICK }) {
    // The whole complex is turned 2.7 degrees off the grid. Frame at its north-west corner: local x (u) runs east along
    // the north front, local z (v) runs south. Kozuch is u 0..175, the hall u 50.5..121 / v 22..162.
    const S = at(-319.2, -1013.5, 0.0464, 0.9989);
    const roofY = u => W0 + (101 - u) * RISE;

    // Mollenkopf practice hall: gabled section extruded north-south, lighter standing-seam roof, dark base course
    prism(S, PANEL, [[50.5, 0], [121, 0], [121, EAVE], [85.75, RIDGE], [50.5, EAVE]], 140, 0, 0, 22);
    prism(S, 0xdcddd9, [[49.6, EAVE - 0.2], [85.75, RIDGE + 0.1], [121.9, EAVE - 0.2], [121.9, EAVE + 0.5], [85.75, RIDGE + 0.8], [49.6, EAVE + 0.5]], 141.6, 0, 0, 21.2);
    box(S, CHAR, 70.9, 1.4, 107, 85.75, 0, 108.5);

    // Kozuch west wing: two glass storeys between dark bands, roof plane rising west and sailing over the lobby end
    prism(S, PANE, [[0, 0], [101, 0], [101, W0], [0, roofY(0)]], 33.5, 0, 0, 0);
    box(S, CHAR, 101.3, 1.2, 33.8, 50.5, 0, 16.75);
    box(S, CHAR, 101.3, 1.2, 33.8, 50.5, 5.3, 16.75);
    prism(S, WHITE, [[-7, roofY(-7)], [101.4, W0 - 0.02], [101.4, W0 + 0.9], [-7, roofY(-7) + 0.9]], 39, 0, 0, -3);
    prism(S, GOLD, [[-6.8, roofY(-6.8) - 0.12], [101, W0 - 0.14], [101, W0 - 0.02], [-6.8, roofY(-6.8)]], 38.6, 0, 0, -2.8);
    for (let u = 25; u < 175; u += 12.5) box(S, WHITE, 0.5, W0 - 0.4, 0.5, u, 0, -0.3); // fins along the north front
    box(S, GOLD, 3.4, 1.3, 34.3, -1.5, 5.25, 16.75); // gold band over the lobby doors
    for (const v of [3, 12, 21.5, 31]) cyl(S, 0x8f9194, 0.45, roofY(-5.2), -5.2, 0, v);
    for (let i = 0; i < 3; i++) box(S, 0xbdb6a8, 2.2 + i * 1.2, 0.2, 30, -1.1 - i * 0.6, 0.4 - i * 0.2, 16.75);

    // prow: silver panel leaning west on the north front, black slanted block P (read from the practice field)
    const lean = 0.45, U0 = 13, R = (r, y) => [U0 - r - lean * (y - 5.6), y];
    prism(S, SILVER, [R(0, 5.6), R(14, 5.6), R(14, 16.2), R(0, 16.2)], 0.9, 0, 0, -1.1);
    const P = [[0.4, 0], [3, 0], [3, 0.8], [2.4, 0.8], [2.4, 2.2], [5.2, 2.2], [6, 3], [6, 5.2], [5.2, 6], [0, 6], [0, 5.2], [1, 5.2], [1, 0.8], [0.4, 0.8]];
    prism(S, DARK, P.map(([r, y]) => R(r + 3.6, y + 7.6)), 0.15, 0, 0, -1.25);
    prism(S, SILVER, [[2.4, 3.5], [4.5, 3.5], [4.5, 4.6], [2.4, 4.6]].map(([r, y]) => R(r + 3.6, y + 7.6)), 0.1, 0, 0, -1.32);

    // Kozuch east wing: deeper, flat-roofed, dark metal with the glass front continuing along the north
    box(S, CHAR, 74, 12.2, 54.7, 138, 0, 27.35);
    box(S, WHITE, 76, 0.9, 58.2, 138.4, 12.2, 26.6);
    box(S, PANE, 73.4, 3.9, 0.3, 138, 1.3, -0.1);
    box(S, PANE, 73.4, 4.9, 0.3, 138, 6.6, -0.1);
    box(S, PANE, 0.3, 3.4, 48, 175.05, 7.2, 27.35);
    box(S, PANE, 50, 3.4, 0.3, 148.5, 7.2, 54.75);

    // south end of Mollenkopf: flat-roofed office block with two ribbon-window bands, low entrance at its south-east corner
    box(S, SILVER, 43.3, 11, 31.1, 90.05, 0, 177.55);
    box(S, SILVER, 8.4, 11, 23, 64.3, 0, 173.5);
    box(S, 0x55585c, 43.7, 0.4, 31.5, 90.05, 11, 177.55);
    for (const y of [4.3, 7.8]) box(S, DARK, 43.6, 1.2, 31.4, 90.05, y, 177.55);
    box(S, DARK, 12, 3.3, 9.6, 106.5, 0, 191.2);
    for (const u of [99.9, 113.1]) box(S, BRICK, 1.6, 3.3, 10, u, 0, 191.2);
    box(S, CHAR, 15.2, 1.7, 10.4, 106.5, 3.3, 191.2);
  },
};

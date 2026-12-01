// Meredith Hall (1952): X-shaped red-brick residence hall, four wings at 45 degrees off a central block, flat roof,
// continuous limestone bands at every window sill and head, flat porch canopies on thin posts in the east and west
// re-entrant courts, small roof penthouses. Meredith Hall South (2020): six-storey brick bar along First Street with
// a glazed ground floor behind limestone columns, a stacked glass lounge at the south-east corner, glass stair
// towers at the offsets between its three sections and screened roof plant.
const WALL = 0x96533f, PANE = 0x6f8f9f, DARK = 0x27313a, WHITE = 0xe3e1d8, METAL = 0xb9bcba;
const M = [[-825.2, 57.7], [-834.9, 67.4], [-802.6, 99.3], [-802.6, 101.1], [-805.7, 101.2], [-805.6, 111.4],
  [-806.6, 111.4], [-806.5, 116.5], [-802.9, 116.4], [-834.2, 148.1], [-824.7, 157.3], [-796.8, 129.7], [-771.2, 130.1],
  [-743.3, 157.5], [-733.7, 147.8], [-760.7, 121.3], [-759.5, 120.1], [-759.9, 94.2], [-758.9, 95.2], [-755.8, 92],
  [-757.5, 90.3], [-734.1, 66.6], [-743.9, 57], [-772, 85.5], [-796.9, 85.7]];
const S = [[-843.1, 176.9], [-843, 183.8], [-844.7, 183.8], [-844.7, 190.5], [-842.7, 190.7], [-842.5, 196], [-839.3, 196],
  [-839.3, 197.5], [-798.4, 197.5], [-798.4, 190.8], [-791.4, 190.9], [-791.4, 192], [-789.6, 192.8], [-751.9, 193.1],
  [-751.9, 198.5], [-748.4, 198.4], [-748.5, 200.1], [-703.3, 200.1], [-703.2, 198.3], [-700.7, 198.4], [-699.3, 192.3],
  [-697.4, 192.7], [-696.8, 188.5], [-746.3, 177.4], [-746.4, 174], [-750.8, 174], [-750.8, 172.3], [-791.6, 172.2],
  [-791.5, 180.9], [-798.4, 180.8], [-798.4, 176.9]];

export default {
  match: 'Meredith Hall',
  // heights come from the map (18 m and 20 m); fh 3.3 turns them into five and six window rows
  style: { wall: WALL, roof: 0xc9c7bf, fh: 3.3, bay: 3.3, base: 1.0, top: 0.6, win: 0 },
  build({ at, box, cyl, poly, LIME, STEP }) {
    const grow = (p, d) => { // offset a clockwise-or-not outline outwards by d
      const s = Math.sign(p.reduce((a, [x, z], i) => { const [u, v] = p[(i + 1) % p.length]; return a + x * v - u * z; }, 0));
      const out = i => { const [x, z] = p[i], [u, v] = p[(i + 1) % p.length], l = Math.hypot(u - x, v - z); return [s * (v - z) / l, -s * (u - x) / l]; };
      return p.map(([x, z], i) => {
        const a = out((i + p.length - 1) % p.length), b = out(i), k = d / Math.max(0.5, 1 + a[0] * b[0] + a[1] * b[1]);
        return [x + (a[0] + b[0]) * k, z + (a[1] + b[1]) * k];
      });
    };

    // ---- Meredith Hall: limestone sill and head bands on all five window rows
    const band = grow(M, 0.12), F = 16.4 / 5;
    for (let i = 0; i < 5; i++) { poly(LIME, band, 1 + (i + 0.2) * F, 0.24); poly(LIME, band, 1 + (i + 0.8) * F, 0.24); }
    // porches in the east and west courts: raised deck, glazed lounge front, flat white canopy on thin posts
    const porch = (x, z, ox, w) => {
      const o = at(x, z, ox, 0);
      box(o, STEP, w, 1.1, 4.2, 0, 0, 2.1);
      box(o, PANE, w - 2, 2.7, 0.3, 0, 1.2, 0.15);
      box(o, DARK, 2.2, 2.5, 0.35, 0, 1.2, 0.2);
      box(o, WHITE, w + 1, 0.4, 5, 0, 4.2, 2.5);
      for (let u = -w / 2 + 0.6; u <= w / 2; u += (w - 1.2) / 4) cyl(o, WHITE, 0.13, 3.1, u, 1.1, 4);
      box(o, STEP, 5, 0.55, 0.9, 0, 0, 4.65);
    };
    porch(-759.6, 107.3, 1, 24);
    porch(-806.2, 108.8, -1, 13);
    // roof penthouses: one on the central block, one near the root of each wing
    box(at(-782, 107.5, 0, 1), WALL, 9, 2.6, 7, 0, 18, 0);
    for (const [x, z] of [[-812, 79.5], [-752.5, 79], [-811.5, 135.5], [-753, 136]]) {
      box(at(x, z, Math.sign(x + 782) * Math.SQRT1_2, Math.sign(z - 107.5) * Math.SQRT1_2), WALL, 5, 2.2, 5, 0, 18, 0);
    }

    // ---- Meredith Hall South
    poly(LIME, grow(S, 0.12), 3.7, 0.6);
    poly(LIME, grow(S, 0.1), 16.6, 0.3);
    // glazed ground floor on First Street with round limestone columns
    const g = at(-727, 200.1, 0, 1);
    box(g, PANE, 43, 3.4, 0.3, 0, 0.3, 0.1);
    for (let u = -20; u <= 20; u += 8) cyl(g, LIME, 0.5, 3.7, u, 0, 0.7);
    const g2 = at(-771, 193, 0, 1);
    box(g2, PANE, 34, 3.4, 0.3, 0, 0.3, 0.1);
    // south-east corner: five stacked glass lounges over the entrance, limestone floor edges
    const corner = [[-707.5, 200.5], [-700.3, 200.5], [-698.7, 193.6], [-707.5, 193.6]];
    poly(PANE, corner, 4.3, 15.9);
    for (let i = 1; i < 5; i++) poly(WHITE, grow(corner, 0.15), 4.1 + i * 3.18, 0.35);
    poly(WHITE, grow(corner, 0.2), 20, 0.45);
    for (const [x, z] of [[-706.6, 199.8], [-701.3, 199.8], [-700, 194.3]]) cyl(at(x, z, 0, 1), LIME, 0.5, 3.7, 0, 0, 0);
    // glass stair and lounge towers at the offsets between the sections
    const tower = (x, z, oz, w, d, h) => {
      const o = at(x, z, 0, oz);
      box(o, PANE, w, h - 0.3, d, 0, 0.3, d / 2 - 0.2);
      box(o, METAL, w + 0.3, 0.5, d + 0.3, 0, h, d / 2 - 0.2);
    };
    tower(-794.9, 190.8, 1, 7, 2.2, 22.6);
    tower(-794.9, 180.9, -1, 7, 2.2, 22.6);
    tower(-750.2, 198.4, 1, 3.5, 0.6, 20);
    // roof plant behind white louvred screens
    box(at(-728, 191.5, 0, 1), WHITE, 30, 2.4, 6, 0, 20, 0);
    box(at(-771, 182.5, 0, 1), WHITE, 26, 2.4, 9, 0, 20, 0);
    box(at(-820, 187, 0, 1), WHITE, 28, 2.4, 9, 0, 20, 0);
  },
};

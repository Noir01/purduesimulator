// Bindley Bioscience Center: two-storey metal-panel lab block (2005) with a glass curtain wall and louvred penthouse
// on the east side, and the taller Multidisciplinary Cancer Research Facility addition (2013) to the south. Between
// them, facing the Discovery Park lawn: curved metal drum, limestone tower, entrance canopy and dark stone name wall.
const PANEL = 0xc9cdd1, SHINE = 0xd9dcdf, TINT = 0x5f8298, DARK = 0x263842, LOUVRE = 0x878c90, STONE = 0x4b4e50, MECH = 0xaeb2b5;
const H = 14, HA = 18.5; // original block, addition
// footprint of the addition (south part of the OSM outline), pushed out 0.2 m so its walls cover the styled ones
const ADD = [[-783.5, 510.2], [-783.2, 526.5], [-783.8, 526.7], [-783.7, 540], [-784.7, 540], [-784.7, 541.9], [-785.3, 541.9],
  [-785.3, 543.2], [-787.1, 543.2], [-787.1, 545.7], [-787.9, 545.7], [-787.9, 544.2], [-793.5, 544.3], [-793.5, 545.7],
  [-796.2, 545.7], [-796.2, 547.4], [-808.8, 547.5], [-808.8, 544.1], [-810, 544.1], [-810.1, 519.4], [-806.6, 519.4],
  [-806.6, 515.6], [-803, 515.6], [-803, 510.2]].map(([x, z]) => [-796.6 + (x + 796.6) * 1.015, 528.8 + (z - 528.8) * 1.011]);
export default {
  match: 'Bindley',
  style: { wall: PANEL, trim: 0xe1e3e5, roof: 0x8f9396, h: H, solid: HA, floors: 2, fh: 4.6, win: 2, bay: 4.2, base: 0.6, top: 3.4 },
  build({ at, box, poly, LIME, STEP }) {
    // --- addition ---
    poly(PANEL, ADD, 0, HA);
    poly(0x8f9396, ADD, HA, 0.15);
    poly(MECH, [[-806, 520], [-787, 520], [-787, 540], [-806, 540]], HA, 2.6); // set-back plant room
    const e = at(-783.9, 525, 1, 0); // east face; +x runs north
    box(e, TINT, 12.4, 15.6, 0.7, -8.4, 1.2, 0); // four-storey glass curtain wall
    for (const y of [5, 8.9, 12.8]) box(e, SHINE, 12.6, 0.25, 0.9, -8.4, y, 0);
    for (const x of [-12.5, -8.4, -4.3]) box(e, SHINE, 0.2, 15.6, 0.9, x, 1.2, 0);
    box(e, SHINE, 13.4, 0.7, 1.3, -8.4, 16.8, 0); // projecting head of the curtain wall
    box(e, TINT, 1, 14, 0.7, -17.3, 1.5, -1); // stair slot beside the corner fin
    for (const y of [6.6, 11.4]) box(e, LOUVRE, 10.5, 1.7, 0.7, 4.2, y, 0.2); // louvre bands
    box(e, LOUVRE, 1.8, 3.4, 0.7, 11.2, 8.6, 0.2);
    box(e, STONE, 9.2, 4.6, 1.6, 2.6, 0, 0.7); // dark stone name wall
    box(e, DARK, 3.6, 3, 0.7, 9.3, 0, 0.2); // entrance doors
    box(e, SHINE, 4.6, 0.3, 3.2, 9.6, 3.3, 1.6); // canopy
    poly(LIME, [[-787.9, 543.1], [-785.2, 543.1], [-785.2, 546], [-787.9, 546]], 0, HA + 0.8); // limestone fin, south-east corner
    box(e, STEP, 3, 0.9, 4.5, -17.5, 0, 2.4); // entrance steps at the south-east corner
    const s = at(-790.7, 544.4, 0, 1); // south face, east bay; +x runs west
    for (const y of [2.6, 10.6]) {
      box(s, TINT, 5, 5.4, 0.6, 0, y, 0);
      box(s, DARK, 2.2, 5.4, 0.6, -4.2, y, 1.4); // recessed slot
      box(at(-802.5, 547.75, 0, 1), DARK, 10.4, 1, 0.5, 0, y + 2.6, 0); // lab windows in the panel wall
    }
    box(at(-803.5, 547.75, 0, 1), 0xbdb8ac, 13, 3, 1, 0, 0, 0.5); // concrete yard wall
    const w = at(-810.3, 531.8, -1, 0); // west face (not seen in photos)
    for (const y of [3, 7.2, 11.4, 15]) box(w, DARK, 21, 1.3, 0.5, 0, y, 0);

    // --- link: limestone tower and curved metal drum ---
    poly(LIME, [[-783.6, 510], [-778.4, 510], [-778.4, 514.2], [-783.6, 514.2]], 0, 16.2);
    poly(SHINE, [[-779, 501], [-774.9, 501], [-774, 501.5], [-773.6, 502.4], [-774.4, 509.1], [-775, 509.9], [-776, 510.2], [-779, 510.2]], 0, 16.8);
    poly(PANEL, [[-784, 501], [-778.9, 501], [-778.9, 510.3], [-784, 510.3]], 0, 17.4); // stepped block behind the drum
    box(at(-777.2, 510.25, 1, 0), TINT, 1.5, 14, 0.5, 0, 1.2, 0); // glass slot between tower and drum
    box(at(-773.95, 505.7, 0.993, -0.12), DARK, 5.6, 1.1, 0.4, 0, 1, 0); // low strip window on the drum

    // --- original block, east face ---
    const o = at(-777.25, 483, 1, 0);
    box(o, TINT, 31.6, 9, 0.5, 0, 0.9, 0); // two-storey atrium curtain wall
    box(o, SHINE, 32.4, 0.4, 0.8, 0, 5.2, 0);
    box(o, SHINE, 32.8, 0.7, 1, 0, 9.9, 0);
    for (let i = 1; i < 6; i++) box(o, SHINE, 0.25, 9, 0.7, -15.8 + i * 5.27, 0.9, 0);
    box(o, LOUVRE, 31, 2.4, 0.4, 0, 11.1, 0); // louvred penthouse band
    // north-east entrance: dark stone wall, canopy and doors, glazed corner block in a charcoal frame
    box(at(-777.9, 465.5, 1, 0), STONE, 1.9, 4.8, 3.6, 0, 0, 1.8);
    box(at(-780.3, 463.7, 1, 0), DARK, 1.8, 3, 0.4, 0, 0, 0);
    box(at(-778.6, 463.2, 1, 0), SHINE, 3.4, 0.3, 3.4, 0, 3.3, 0);
    const n = at(-778.45, 455, 1, 0);
    box(n, TINT, 5.6, 4, 0.5, 0, 0.8, 0);
    box(n, TINT, 5.6, 4.2, 0.5, 0, 6.6, 0);
    box(n, STONE, 6.9, 15.4, 0.3, 0, 0, -0.05); // charcoal frame around it
  },
};

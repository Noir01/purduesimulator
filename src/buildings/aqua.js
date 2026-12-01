// Morgan J. Burke Boilermaker Aquatic Center: windowless red-brick natatorium. Low perimeter rooms wrap a taller
// competition-pool hall under a shallow dark barrel roof; the diving well on the south end is a higher box framed in
// dark standing-seam metal whose roof curls down to the west. Entrance canopy and glazing face the plaza on the north.
import { LIME } from '../palette.js';

const WALL = 0x8e4a39, METAL = 0x4b4743, ROOF = 0x6f7274, WHITE = 0xe6e3da, LOW = 8.5;
const HW = -805, HE = -759.5, HN = -138, HS = -80, HALL = 12.5; // pool hall above the low rooms
const DW = -801, DE = -770.6, DS = -45.7; // diving well

export default {
  match: 'Boilermaker Aquatic Center',
  style: { wall: WALL, roof: 0x6a6b69, h: LOW, solid: HALL, bay: 999, base: 1, top: 0.5 }, // bay 999: no windows in the brick
  build({ at, box, prism, poly, GLASS }) {
    const ring = d => [[HW - d, HN - d], [HE + d, HN - d], [HE + d, HS], [HW - d, HS]];
    poly(WALL, ring(0), LOW, HALL - LOW);
    poly(LIME, ring(0.15), 10.3, 0.3);
    poly(LIME, ring(0.2), HALL - 0.4, 0.4);
    const hw = (HE - HW) / 2 - 0.5, arc = [];
    for (let i = 0; i <= 12; i++) { const u = (i / 6 - 1) * hw; arc.push([u, 0.3 + 2.8 * (1 - (u / hw) ** 2)]); }
    prism(at((HW + HE) / 2, HS, 0, -1), ROOF, [[-hw, 0], ...arc, [hw, 0]], HS - HN - 0.5, 0, HALL, 0);

    // diving well: metal shell with a quarter-round west eave, brick panel framed in metal on the south face
    const d = at((DW + DE) / 2, DS, 0, 1), dw = (DE - DW) / 2, curl = [];
    for (let i = 0; i <= 6; i++) { const a = i / 6 * Math.PI / 2; curl.push([-dw + 4.5 * (1 - Math.cos(a)), 6.5 + 4.5 * Math.sin(a)]); }
    curl.reverse(); // from the flat roof down to the west wall
    prism(d, METAL, [[-dw, 0], [dw, 0], [dw, 11], ...curl], DS - HS, 0, LOW, HS - DS);
    box(d, WALL, 2 * dw - 6.4, 6.6, 0.4, 0, LOW, 0);
    box(d, LIME, 2 * dw - 6.4, 0.3, 0.5, 0, LOW + 3.2, 0);

    // north front: storefront glazing on a pale sill, clerestory ribbon, entrance under a white canopy
    const front = (x0, z0, x1, z1) => { const l = Math.hypot(x1 - x0, z1 - z0); return [at((x0 + x1) / 2, (z0 + z1) / 2, (z1 - z0) / l, (x0 - x1) / l), l]; };
    const faces = [front(-804.1, -141.7, -794.6, -141.5), front(-794.6, -140.6, -788.3, -141.8), front(-788.3, -141.8, -782.2, -142.4)];
    faces.forEach(([o, l], i) => {
      box(o, GLASS, l - 0.6, 1.1, 0.3, 0, 5.6, 0);
      if (i === 2) return;
      box(o, WHITE, l - 0.6, 1, 0.4, 0, 0, 0);
      box(o, GLASS, l - 0.6, 2.4, 0.3, 0, 1, 0);
    });
    const e = faces[2][0];
    box(e, 0x20262b, 5.4, 3, 0.4, 0, 0, 0);
    box(e, WHITE, 5.8, 0.6, 0.3, 0, 4.4, 0); // lettering band
    box(e, WHITE, 8, 0.25, 5.6, 0, 3.6, 2.9);
    prism(e, WHITE, [[-4, 0], [4, 0], [0, 0.7]], 5.6, 0, 3.85, 0.1);
    for (const x of [-3.6, 3.6]) for (const z of [1.6, 5.3]) box(e, WHITE, 0.35, 3.6, 0.35, x, 0, z);

    // west wall: deck-level windows between brick piers
    const [w, wl] = front(-806.9, -71.4, -805.4, -132.7);
    box(w, GLASS, wl - 4, 2.2, 0.3, 0, 1.2, 0);
    box(w, LIME, wl - 4, 0.3, 0.4, 0, 3.4, 0);
    for (let i = 0; i < 9; i++) box(w, WALL, 1.4, 4, 0.6, (i - 4) * 6.6, 0, 0);

    for (const z of [-112, -98, -84, -70]) box(at(-756.3, z, 1, 0), 0x9a9c9b, 4, 1.5, 3, 0, LOW, 0); // rooftop units, east side
  },
};

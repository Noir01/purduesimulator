// Flex Lab (Ennead / Jacobs, 2017): long three-storey bar on the west edge of the Discovery Park lawn. The east front
// is a glass curtain wall that steps out in four bays, each held between red-brick fin walls; the entrance vestibule
// and its cantilevered canopy sit in the northern recess. The west and end walls are brick with full-height glass slots.
const H = 15.5, SILL = 0.4, TOP = 14.9, WALL = 0x9a4a36, MULL = 0x2c3238, FIN = 0xb9c0c4, ROOF = 0xb4b3ae, SKY = 0x6f8ea6;
const BAYS = [[590.5, 603.1], [616.1, 628.7], [641.4, 654.0], [667.1, 679.6]]; // glass between the fin walls (z range)
const RECESS = [[603.8, 615.4], [629.4, 640.8], [654.6, 666.5]];
const WEST = [591.9, 602.2, 616.7, 627.7, 642.2, 653.2, 667.9, 678.1]; // slot centres, just inside each pair of piers

export default {
  match: 'Flex Lab',
  style: { wall: WALL, trim: MULL, roof: ROOF, h: H, floors: 3, fh: 4.9, bay: 999, base: 0.4, top: 0.5 },
  build({ at, cyl, poly, GLASS }) {
    const R = (hex, x0, x1, z0, z1, y0, h) => poly(hex, [[x0, z0], [x1, z0], [x1, z1], [x0, z1]], y0, h);
    const wall = (x, z0, z1) => { // curtain wall on an east-facing plane, with a spandrel line at each upper floor
      R(SKY, x - 0.4, x + 0.35, z0, z1, SILL, TOP - SILL);
      for (const y of [5.0, 9.9]) R(MULL, x - 0.4, x + 0.45, z0, z1, y, 0.4);
    };
    BAYS.forEach(([z0, z1], b) => {
      wall(-797.9, z0, z1);
      // staggered projecting aluminium fins
      for (let i = 0; i < 4; i++) {
        const z = z0 + (i + 0.5) * (z1 - z0) / 4 + (i % 2 ? 0.5 : -0.5), y = SILL + [5.2, 0.6, 9.4, 3.4][(i + b) % 4];
        R(FIN, -797.6, -797.05, z - 0.12, z + 0.12, y, 5);
      }
    });
    for (const [z0, z1] of RECESS) wall(-802.6, z0, z1);

    // entrance: glass vestibule and tapered canopy in the northern recess
    R(GLASS, -802.4, -799.6, 606.4, 610.2, 0, 3.5);
    R(FIN, -802.5, -799.4, 606.2, 610.4, 3.5, 0.3);
    R(FIN, -802.4, -795.8, 605.1, 611.5, 4.6, 0.25);
    R(FIN, -802.4, -797.5, 606.0, 610.6, 4.2, 0.4);

    // west front and the two end walls: full-height glass slots in the brick
    for (const z of WEST) R(GLASS, -825.55, -825.2, z - 0.9, z + 0.9, SILL, TOP - SILL);
    R(GLASS, -808.6, -806.8, 585.65, 586.0, 1, TOP - 1);
    R(GLASS, -808.6, -806.8, 684.1, 684.45, 1, TOP - 1);

    // roof: mechanical penthouse and the lab exhaust stacks above the entrance
    R(0x8f9498, -822, -808, 600, 668, H, 2.4);
    for (let i = 0; i < 4; i++) cyl(at(-812 , 607.5 + i * 1.6, 0, 1), FIN, 0.55, 3.2, 0, H + 2.4, 0);
  },
};

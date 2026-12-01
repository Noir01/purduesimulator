// Harrison Street Parking Garage: five-level red-brick deck on a limestone ground storey with a limestone parapet band;
// brick stair towers with tall glass strips and a limestone top storey rise above the deck at the corners.
const WALL = 0x8e4937, DARK = 0x23262a, DECK = 0x9b978d;
const BASE = 3.5, EAVE = 15.2, TOP = 19.6;

export default {
  match: 'Harrison Street Parking Garage',
  style: { wall: WALL, roof: DECK, h: EAVE, floors: 4, win: 1, bay: 2.3, base: BASE, top: 1.3 },
  build({ at, box, cyl, poly, LIME, GLASS }) {
    // stair towers: [outline, [face midpoint x, z, outward x, z, glass strip offsets along the face]...]
    const towers = [
      [[[-331.4, 722], [-331.4, 731], [-322.6, 731], [-322.6, 722]], // south-west, towards Harrison Street
        [-331.4, 726.5, -1, 0, [0]], [-327, 731, 0, 1, [0]]],
      [[[-284.5, 646.8], [-284.5, 660.5], [-274.3, 660.5], [-274.3, 646.8]], // north-east, facing Lyles-Porter Hall
        [-274.3, 653.65, 1, 0, [-4.2, -1.4, 1.4, 4.2]], [-279.4, 646.8, 0, -1, [0]]],
      [[[-315.5, 646.8], [-321.5, 646.8], [-330.1, 655], [-330.1, 663], [-315.5, 663]], // north-west, chamfered corner
        [-325.8, 650.9, -0.69, -0.72, [0]], [-330.1, 659, -1, 0, [0]], [-318.5, 646.8, 0, -1, [0]]],
      [[[-282, 724], [-282, 731.9], [-276, 731.9], [-276, 724]], // south-east
        [-279, 731.9, 0, 1, [0]], [-276, 728, 1, 0, [0]]],
    ];
    for (const [pts, ...faces] of towers) {
      poly(LIME, pts, 0, BASE + 0.6);
      poly(WALL, pts, BASE + 0.6, EAVE - BASE - 0.6);
      poly(LIME, pts, EAVE, TOP - EAVE);
      for (const [x, z, ox, oz, strips] of faces) {
        const o = at(x, z, ox, oz);
        for (const u of strips) {
          box(o, GLASS, 2.2, EAVE - BASE - 2, 0.3, u, BASE + 1.2, 0); // stair glazing through the brick storeys
          box(o, GLASS, 2.2, 2.3, 0.3, u, EAVE + 1.2, 0); // top-storey window
        }
      }
    }
    box(at(-331.4, 724.2, -1, 0), GLASS, 1.6, 2.5, 0.3, 0, 0, 0); // stair door beside the street corner

    // open ground storey: dark band between the towers on every face (segment ends, outward normal)
    for (const [x0, z0, x1, z1, ox, oz] of [
      [-329.65, 663, -330, 692, -1, 0], [-330, 692, -330.6, 722, -1, 0], [-322.6, 730.4, -282, 731.25, 0, 1],
      [-275.75, 695, -276.45, 724, 1, 0], [-274.85, 660.5, -275.25, 676.5, 1, 0], [-315.5, 647.35, -284.5, 648, 0, -1],
    ]) {
      const len = Math.hypot(x1 - x0, z1 - z0), nx = (z1 - z0) / len, nz = -(x1 - x0) / len, s = nx * ox + nz * oz > 0 ? 1 : -1;
      box(at((x0 + x1) / 2, (z0 + z1) / 2, nx * s, nz * s), DARK, len, 1.7, 0.3, 0, 1.2, 0);
    }
    // vehicle entrances: two lanes on the north drive, one each from Clinic Drive (east) and the west service road
    for (const [x, z, ox, oz, w] of [[-306, 647.5, 0, -1, 5.5], [-296, 647.8, 0, -1, 5.5], [-275.1, 667, 1, 0, 7], [-330, 691.5, -1, 0, 7]]) {
      const o = at(x, z, ox, oz);
      box(o, DARK, w, 3, 0.5, 0, 0, 0);
      box(o, LIME, w + 1.2, 0.5, 0.7, 0, 3, 0);
    }
    // raised parapet blocks that break the long west and east parapets
    box(at(-330.1, 692, -1, 0), LIME, 7, 1, 0.8, 0, EAVE, -0.3);
    box(at(-275.8, 700, 1, 0), LIME, 7, 1, 0.8, 0, EAVE, -0.3);
    // link to Lyles-Porter Hall on the east side: limestone cap on the projecting bay
    poly(LIME, [[-276, 677.1], [-276, 694.1], [-271.9, 694.1], [-271.9, 677.1]], EAVE, 0.9);
    // roof deck: light poles along the parking aisles
    for (const x of [-312, -294]) for (const z of [672, 692, 712]) cyl(at(x, z, 0, 1), 0x5a5d60, 0.13, 5.5, 0, EAVE, 0);
    // monument sign at the Harrison Street corner
    const g = at(-327, 735.5, 0, 1);
    box(g, WALL, 3.2, 0.8, 0.9, 0, 0, 0); box(g, 0x1c1c1e, 2.8, 2.3, 0.45, 0, 0.8, 0); box(g, LIME, 3, 0.25, 0.6, 0, 3.1, 0);
  },
};

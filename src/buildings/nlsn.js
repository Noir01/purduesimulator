// Philip E. Nelson Hall of Food Science: 1998 three-storey red-brick lab block with limestone belt courses and a flat
// roof. The north front has a shallow gabled entrance pavilion with a two-storey recessed porch behind two square
// piers; a hipped clay-tile mechanical penthouse sits across the roof behind it.
const WALL = 0x9a5340, TILE = 0x9c4b36, DARK = 0x23282d, H = 15.6;
const FOOT = [[-147, 599.8], [-147.2, 608.6], [-148.2, 608.6], [-148.5, 619.9], [-147.6, 619.9], [-148.4, 649], [-148.7, 663.4],
  [-97.6, 664.8], [-97.4, 652.6], [-94.6, 652.6], [-94.5, 647.5], [-93.8, 621.2], [-93, 621.2], [-92.7, 610.2], [-93.6, 610.2],
  [-93.4, 601.3], [-113.7, 600.7], [-113.7, 599.5], [-126.5, 599.1], [-126.5, 600.3]];
const CX = -120.7, CZ = 632;
const ring = k => FOOT.map(([x, z]) => [CX + (x - CX) * k, CZ + (z - CZ) * k]);

export default {
  match: 'Nelson Hall of Food Science',
  style: { wall: WALL, roof: 0xc9c7c0, h: H, floors: 3, fh: 4.6, bay: 3.9, win: 0, base: 1.1, top: 1.1 },
  build({ at, box, prism, poly, tris, LIME, GLASS }) {
    // limestone belt courses at the first- and second-floor heads
    poly(LIME, ring(1.006), 4.75, 0.4);
    poly(LIME, ring(1.006), 9.35, 0.4);

    // north entrance pavilion (the footprint bump, x -126.5..-113.7): parapet gable, recessed porch, two piers
    const o = at(-120.1, 599.3, 0, -1);
    prism(o, WALL, [[-6.4, 0], [6.4, 0], [6.4, 0.9], [0, 4], [-6.4, 0.9]], 2.6, 0, H, -2.6);
    prism(o, LIME, [[-6.7, 0.9], [0, 4], [6.7, 0.9], [6.7, 1.3], [0, 4.45], [-6.7, 1.3]], 2.9, 0, H, -2.7);
    box(o, DARK, 6.2, 9.3, 0.3, 0, 0, 0);
    box(o, GLASS, 5.6, 4.2, 0.2, 0, 4.9, 0.1);
    box(o, GLASS, 3.4, 2.5, 0.2, 0, 0.2, 0.1);
    box(o, LIME, 6.2, 0.5, 0.5, 0, 4.2, 0.1);
    box(o, LIME, 7, 0.6, 0.6, 0, 9.3, 0.1);
    for (const u of [-1.5, 1.5]) { box(o, LIME, 0.9, 9.3, 0.9, u, 0, 0.5); box(o, LIME, 1.2, 0.5, 1.2, u, 0, 0.5); }
    box(o, 0xa8684f, 5, 0.08, 7, 0, 0.02, 4); // brick walk up to the door

    // mechanical penthouse with hipped tile roof, set back from the north front
    const x0 = -143.5, x1 = -98, z0 = 607.6, z1 = 620.4, e = H + 3.2, r = e + 3.4, xa = x0 + 6.4, xb = x1 - 6.4, zm = (z0 + z1) / 2;
    poly(WALL, [[x0 + 0.8, z0 + 0.8], [x0 + 0.8, z1 - 0.8], [x1 - 0.8, z1 - 0.8], [x1 - 0.8, z0 + 0.8]], H, 3.2);
    const A = [x0, e, z0], B = [x1, e, z0], C = [x1, e, z1], D = [x0, e, z1], P = [xa, r, zm], Q = [xb, r, zm];
    tris(TILE, [A, B, Q, A, Q, P, C, D, P, C, P, Q, D, A, P, B, C, Q]);

    // rooftop air handlers behind the penthouse, low south roof plant
    for (const x of [-129.6, -112.7]) box(at(x, 636, 0, 1), 0x8f9498, 4.5, 2.6, 6.5, 0, H, 0);
    box(at(-121, 658, 0, 1), 0x8f9498, 9, 1.8, 4, 0, H, 0);

    // black and gold Purdue sign on a brick base, on the lawn north-west of the entrance
    const s = at(-136, 591.5, -0.4, -1);
    box(s, WALL, 3, 0.8, 0.9, 0, 0, 0); box(s, LIME, 3.2, 0.15, 1.1, 0, 0.8, 0);
    box(s, 0x1b1b1d, 2.8, 1.5, 0.5, 0, 0.95, 0); box(s, 0xc9a24b, 2.9, 0.3, 0.56, 0, 2.25, 0);
  },
};

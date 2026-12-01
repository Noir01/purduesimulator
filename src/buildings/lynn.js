// Charles J. Lynn Hall of Veterinary Medicine: 1960 three-storey flat-roofed red-brick ring around a courtyard with
// ribbon windows towards Harrison Street, a taller windowless lecture block at the north-east corner with the raised
// main entrance in the notch beside it, and the 1995 east wing under a long red hipped metal roof. The lower clinic
// wings to the south stay at the two-storey footprint height. "Continuum" bronze group on the plaza in front.
const WALL = 0x8e4a3a, F = 4.2, H2 = 2 * F, H3 = 3 * F, HB = 14, SEAM = 0xa5503c, DARK = 0x23282d, BRONZE = 0x4b3b2c, ROOF = 0x55585a;
export default {
  match: 'Lynn Hall',
  style: { wall: WALL, roof: ROOF, h: H2, floors: 2, fh: F, win: 2, bay: 3.4, base: 0.7, top: 0.35, solid: H3 },
  build({ at, put, box, poly, tris, THREE, LIME, GLASS, STEP }) {
    // third floor of the original ring: north bar + entrance link, west wing, south bar (courtyard stays open)
    const ring = [[-95.9, 794.7], [-34.2, 796.2], [-34.2, 798.2], [-26.1, 798.4], [-26.3, 825], [-35.7, 824.8], [-35.5, 816.3],
      [-75.8, 815.8], [-76.5, 844.1], [-28.5, 845.2], [-28.5, 861.6], [-97.5, 860.8]];
    poly(WALL, ring, H2, F);
    poly(LIME, ring, H3, 0.35);
    for (const [a, b, c, d] of [[-95.2, 795.5, -26.8, 815.4], [-96.6, 795.5, -77, 860.4], [-96.6, 845.6, -29.2, 860.8], [-34.9, 799, -26.9, 824.3]])
      poly(ROOF, [[a, b], [c, b], [c, d], [a, d]], H3 + 0.3, 0.1);
    // ribbon window along a wall from a to b (outside on the left of a -> b when +z is drawn downwards)
    const strip = ([ax, az], [bx, bz], inset = 1.5) => {
      const dx = bx - ax, dz = bz - az, len = Math.hypot(dx, dz);
      box(at((ax + bx) / 2, (az + bz) / 2, dz / len, -dx / len), GLASS, len - 2 * inset, 1.75, 0.2, 0, H2 + 1.5, 0);
    };
    strip(ring[0], ring[1]); strip(ring[2], ring[3], 0.6); strip(ring[11], ring[0]); // street, link and west fronts
    strip(ring[6], ring[5], 1); strip(ring[7], ring[6], 1); strip(ring[8], ring[7], 1); // courtyard faces
    box(at(-66, 852.5, 0, 1), 0x8d9093, 50, 1.9, 5, 0, H3 + 0.4, 0); // rooftop plant on the south bar

    // windowless lecture block: brick box with limestone courses, red metal roof around the plant well
    const blk = d => [[-26.1 - d, 796.4 - d], [12.3 + d, 797.2 - d], [11.5 + d, 835.6 + d], [-26.4 - d, 835.4 + d]];
    poly(WALL, blk(0.15), 0, HB);
    for (const y of [4.6, 10.2, HB]) poly(LIME, blk(0.3), y, y === HB ? 0.4 : 0.25);
    poly(ROOF, blk(-0.5), HB + 0.35, 0.1);
    const top = at(-7, 814.5, 0, 1);
    put(new THREE.CylinderGeometry(8.2, 15.6, 3.4, 4).rotateY(Math.PI / 4), SEAM, top, 0, HB + 2.1, 0);
    box(top, DARK, 11.2, 0.15, 11.2, 0, HB + 3.75, 0);

    // main entrance in the notch between bar and block: glazed bay, canopy slab, landing and steps down to the plaza
    const e = at(-30.15, 798.3, 0, -1);
    box(e, DARK, 7.4, 2.7, 0.3, 0, 1.2, 0.05); box(e, GLASS, 7.4, 3.6, 0.3, 0, 4.5, 0.05);
    box(e, LIME, 8.1, 0.4, 3.4, 0, 3.9, 1.7);
    box(e, STEP, 8.1, 1.2, 3.2, 0, 0, 1.6);
    for (let i = 0; i < 4; i++) box(e, STEP, 8.1, 0.9 - i * 0.3, 0.6, 0, 0, 3.5 + i * 0.6);
    for (const u of [-4.3, 4.3]) box(e, WALL, 0.5, 2, 5.8, u, 0, 2.9);

    // 1995 east wing: hipped standing-seam roof with its ridge running north-south over the flat roofs
    const x0 = -21, x1 = -6, z0 = 842.5, z1 = 917, xc = (x0 + x1) / 2, e0 = H2 + 1.2, r = e0 + 4.6, k = 7.5;
    poly(WALL, [[x0, z0], [x1, z0], [x1, z1], [x0, z1]], H2, 1.2);
    const A = [x0, e0, z0], B = [x1, e0, z0], C = [x1, e0, z1], D = [x0, e0, z1], P = [xc, r, z0 + k], Q = [xc, r, z1 - k];
    tris(SEAM, [A, P, B, B, P, Q, B, Q, C, C, Q, D, D, Q, P, D, P, A].map(([x, y, z]) => [x - Math.sign(xc - x) * 0.5, y, z + (z < 880 ? -0.5 : 0.5) * (y === e0)]));

    // "Continuum" (Larry Anderson, 2000): cave wall, horse, veterinarian, calf and dog on a terracotta strip
    const c = at(-58, 781, 0, -1);
    box(c, 0xb8704f, 18, 0.06, 3.2, 0, 0, 0);
    box(c, BRONZE, 0.25, 2.7, 2.6, 7.5, 0, 0);
    box(c, BRONZE, 2.1, 0.75, 0.6, 5, 0.9, 0); box(c, BRONZE, 0.45, 1.1, 0.5, 4.1, 1.2, 0);
    for (const u of [4.2, 5.8]) box(c, BRONZE, 0.25, 0.9, 0.5, u, 0, 0);
    box(c, BRONZE, 0.55, 1.85, 0.4, 0.5, 0, 0.2);
    box(c, BRONZE, 1.2, 0.95, 0.4, 2.2, 0, -0.2);
    box(c, BRONZE, 0.95, 0.6, 0.3, -4.5, 0, 0);
  },
};

// University Hall (1877): red brick over a rough stone basement, low hipped end blocks with deep eaves, slate mansard
// with dormers over the middle, and on the east front a gabled tower with a slate spire (south bay), a taller mansard
// pavilion (north bay) and two stoops.
const SLATE = 0x4a4e57, DARK = 0x1f2a33;
const FOOT = [[-104.6, 200.8], [-104.6, 209.8], [-106.1, 209.8], [-106.1, 217.4], [-104.9, 217.3], [-104.9, 227.3], [-105.9, 227.3], [-105.9, 234.8], [-103.8, 234.8], [-103.8, 243.8],
  [-85.8, 243.7], [-85.8, 234.4], [-84.2, 234.3], [-84.2, 227.5], [-85.4, 227.5], [-85.4, 216.7], [-84.4, 216.7], [-84.4, 209.7], [-86.4, 209.7], [-86.4, 200.7]];
export default {
  match: 'University Hall',
  style: { wall: 0x8f4a36, h: 15.6, floors: 3, win: 4, bay: 3.0, base: 2.2, top: 0.9, roof: SLATE, tile: 1.6 },
  build({ at, put, box, cyl, prism, poly, tris, THREE, LIME, BRICK, STEP }) {
    const W = at(0, 0, 0, 1); // building is square to the grid, so this frame is plain world x/z
    const grow = d => FOOT.map(([x, z]) => [x + Math.sign(x + 95) * d, z + Math.sign(z - 222.3) * d]);
    poly(LIME, grow(0.7), 15.15, 0.45); // bracketed eaves
    poly(LIME, grow(0.12), 6.3, 0.35); // belt course above the first floor
    // mansard: rectangle at y0 sloping in by `inx`/`inz` to a flat deck at y0 + h
    const mansard = (x0, x1, z0, z1, y0, h, inx, inz) => {
      const b = [[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]], y = y0 + h;
      const t = [[x0 + inx, y, z0 + inz], [x1 - inx, y, z0 + inz], [x1 - inx, y, z1 - inz], [x0 + inx, y, z1 - inz]];
      const p = [];
      for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; p.push(b[j], b[i], t[i], b[j], t[i], t[j]); }
      p.push(t[0], t[3], t[2], t[0], t[2], t[1]);
      tris(SLATE, p);
      box(W, LIME, x1 - x0 - 2 * inx + 0.3, 0.25, z1 - z0 - 2 * inz + 0.3, (x0 + x1) / 2, y, (z0 + z1) / 2);
    };
    mansard(-105.6, -84.9, 210.4, 233.6, 15.6, 3.2, 1.5, 0.4);
    mansard(-90.4, -84.0, 209.9, 216.5, 15.6, 4.8, 1.1, 1.1); // north pavilion
    const dormer = (x, y, z) => { box(W, LIME, 1.6, 2.0, 1.4, x, y, z); box(W, DARK, 0.1, 1.3, 0.8, x + 0.8, y + 0.35, z); };
    for (const z of [219.4, 222.1, 224.8]) dormer(-85.3, 16.3, z);
    dormer(-84.4, 17.2, 213.2);
    for (const z of [219.4, 222.1, 224.8]) { box(W, LIME, 1.6, 2.0, 1.4, -105.2, 16.3, z); box(W, DARK, 0.1, 1.3, 0.8, -106, 16.65, z); }

    // tower on the south bay of the east front
    const tz = 230.9, tx = -86.7, T = at(tx, tz, 1, 0);
    box(W, BRICK, 5.2, 4.6, 5.2, tx, 15.6, tz);
    box(W, LIME, 5.6, 0.4, 5.6, tx, 20.0, tz);
    for (const o of [T, at(tx, tz, 0, 1)]) { // cross gable: lime rake, slate slopes, brick gable ends
      prism(o, LIME, [[-3.1, 0], [3.1, 0], [0, 3.3]], 5.8, 0, 20.2, -2.9);
      prism(o, SLATE, [[-3.15, 0.1], [3.15, 0.1], [0, 3.45]], 5.0, 0, 20.2, -2.5);
      prism(o, BRICK, [[-2.5, 0], [2.5, 0], [0, 2.66]], 5.84, 0, 20.2, -2.92);
    }
    for (const s of [-0.55, 0.55]) box(T, DARK, 0.8, 2.8, 0.1, s, 17.4, 2.6); // paired lancets on the front
    put(new THREE.ConeGeometry(2.4, 9, 4).rotateY(Math.PI / 4), SLATE, W, tx, 21.2 + 4.5, tz);
    cyl(W, 0x2a2c30, 0.07, 1.6, tx, 30.1, tz);

    // stoops at the two projecting bays
    for (const [x, z] of [[-84.2, 230.9], [-84.4, 213.2]]) {
      const o = at(x, z, 1, 0);
      box(o, LIME, 2.3, 3.6, 0.2, 0, 2.2, 0);
      box(o, DARK, 1.5, 3.0, 0.3, 0, 2.2, 0);
      box(o, STEP, 3.2, 2.2, 2.0, 0, 0, 1.0);
      for (let i = 1; i <= 6; i++) box(o, STEP, 3.2, 2.2 - i * 0.32, 0.4, 0, 0, 1.8 + i * 0.4);
    }
  },
};

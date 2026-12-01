// Fred and Mary Ford Dining Court: low brick dining wing whose curved west wall climbs to a sharp prow at the south
// tip (towards Stadium Avenue), a glass storefront on the south-east face under a raked brick band, and a two-storey
// block along the east side under clay-tile gable roofs (south gable, cross gables, north gable).
const WALL = 0x8a4532, TILE = 0x8b5540, DARK = 0x26323b, LOW = 7, EAVE = 10.5, RISE = 6.2;
export default {
  match: 'Ford Dining Court',
  style: { wall: WALL, roof: 0x8d8a84, h: LOW, solid: EAVE, floors: 1, win: 1, bay: 4.2, base: 1.0, top: 0.5 },
  build({ at, box, prism, poly, tris, LIME, GLASS }) {
    // frame on the wall from a to b (footprint order, outward to the left of travel): +x runs a -> b
    const seg = (a, b) => {
      const dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz);
      return { o: at((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, -dz / L, dx / L), L };
    };
    const quad = (hex, a, b, c, d) => tris(hex, [a, b, c, a, c, d]);

    // ---- curved west wall rising to the prow, with the raked limestone band
    const C = [[-492.9, -548.4], [-492.2, -537.3], [-491, -528.5], [-489.4, -520.9], [-487.2, -512.7], [-484.3, -505.2], [-481.6, -498.8], [-477.1, -490.1], [-473.4, -484.7]];
    const top = i => LOW + 0.6 + 8.6 * Math.pow(i / (C.length - 1), 1.8), band = i => LOW + 0.62 * (top(i) - LOW - 0.6);
    for (let i = 0; i < C.length - 1; i++) {
      const { o, L } = seg(C[i], C[i + 1]), k = L / 2, y0 = i === 7 ? 0 : i === 6 ? 4.75 : LOW;
      prism(o, WALL, [[-k, y0], [k, y0], [k, top(i + 1)], [-k, top(i)]], 0.8, 0, 0, -0.72);
      if (i > 1) prism(o, LIME, [[-k, band(i)], [k, band(i + 1)], [k, band(i + 1) + 0.7], [-k, band(i) + 0.7]], 0.12, 0, 0, 0.03);
    }
    // recessed entrance under the wall, limestone pier at the tip
    const r = seg(C[6], C[7]);
    box(r.o, DARK, r.L - 0.6, 4.4, 0.3, 0, 0, 0.02); box(r.o, LIME, r.L - 0.4, 0.35, 0.5, 0, 4.4, 0.05);
    const t = seg(C[7], C[8]);
    box(t.o, LIME, 3.2, 3.4, 1.2, t.L / 2 - 1.5, 0, -0.45);

    // ---- south-east storefront: glass under a limestone lintel and a brick band raked up to the prow
    const s = seg(C[8], [-456.1, -495.4]), k = s.L / 2, g0 = -k + 2.6;
    box(s.o, LIME, 3.2, 3.4, 1.2, -k + 1.5, 0, -0.45);
    box(s.o, GLASS, k - g0, 4.3, 0.3, (g0 + k) / 2, 0.5, 0.05); box(s.o, LIME, k - g0, 0.5, 0.4, (g0 + k) / 2, 0, 0.05);
    for (let x = g0 + 2.2; x < k - 1; x += 2.2) box(s.o, 0x59615f, 0.14, 4.3, 0.36, x, 0.5, 0.05);
    box(s.o, DARK, 3.4, 2.6, 0.34, k - 3.2, 0.5, 0.06);
    box(s.o, LIME, k - g0 + 0.3, 0.4, 0.9, (g0 + k) / 2, 4.8, 0.3);
    prism(s.o, WALL, [[-k, 5.2], [k, 5.2], [k, 7.2], [-k, 9.6]], 0.8, 0, 0, -0.72);
    prism(s.o, LIME, [[-k, 9.6], [k, 7.2], [k, 7.55], [-k, 9.95]], 1.0, 0, 0, -0.82);

    // ---- two-storey block on the east side
    const X0 = -476, X1 = -451.5, ZN = -580, ZS = -499, xm = (X0 + X1) / 2, R = EAVE + RISE;
    poly(WALL, [[X0, ZS], [-456.1, ZS], [-456.1, -498.5], [-451.6, -498.5], [-451.6, -512.2], [-452.4, -512.2], [-452.4, -517.9], [-451.6, -517.9], [-451.1, -521.9], [-451.1, -537.4], [-452.3, -541.1], [-452.3, -547.4], [-451.5, -547.4], [-451.6, -560.7], [-452.4, -560.7], [-452.4, -583.2], [-462.5, -583.2], [-462.5, ZN], [X0, ZN]], LOW, EAVE - LOW);
    poly(LIME, [[X0 - 0.3, ZS + 0.3], [X1 + 0.5, ZS + 0.3], [X1 + 0.5, ZN - 0.3], [X0 - 0.3, ZN - 0.3]], EAVE - 0.45, 0.45);
    // gable roof with its ridge along z (x = centre, hw = half-width) or along x; ends get a brick gable with stone coping
    const roofZ = (xc, hw, z0, z1, ends) => {
      quad(TILE, [xc - hw, EAVE, z0], [xc, R, z0], [xc, R, z1], [xc - hw, EAVE, z1]);
      quad(TILE, [xc + hw, EAVE, z0], [xc, R, z0], [xc, R, z1], [xc + hw, EAVE, z1]);
      for (const [z, d] of ends) {
        tris(LIME, [[xc - hw - 0.5, EAVE, z + d * 0.1], [xc + hw + 0.5, EAVE, z + d * 0.1], [xc, R + 0.5, z + d * 0.1]]);
        tris(WALL, [[xc - hw + 0.4, EAVE, z + d * 0.2], [xc + hw - 0.4, EAVE, z + d * 0.2], [xc, R - 0.4, z + d * 0.2]]);
      }
    };
    const roofX = (zc, hw, x0, x1) => {
      quad(TILE, [x0, EAVE, zc - hw], [x0, R, zc], [x1, R, zc], [x1, EAVE, zc - hw]);
      quad(TILE, [x0, EAVE, zc + hw], [x0, R, zc], [x1, R, zc], [x1, EAVE, zc + hw]);
      for (const [x, d] of [[x0, -1], [x1, 1]]) {
        tris(LIME, [[x + d * 0.1, EAVE, zc - hw - 0.5], [x + d * 0.1, EAVE, zc + hw + 0.5], [x + d * 0.1, R + 0.5, zc]]);
        tris(WALL, [[x + d * 0.2, EAVE, zc - hw + 0.4], [x + d * 0.2, EAVE, zc + hw - 0.4], [x + d * 0.2, R - 0.4, zc]]);
      }
    };
    roofZ(xm, (X1 - X0) / 2 + 0.4, ZN - 0.2, -516, [[ZN - 0.2, -1]]); // main roof, north gable
    roofX(-508, 8.6, X0 - 0.2, X1 + 0.3); // cross gable at the south end (gables east and west)
    roofX(-566, 7.5, xm, X1 + 0.3); // east-facing cross gable near the north end
    roofZ(-466, 8.2, -509, ZS + 0.2, [[ZS + 0.2, 1]]); // south gable towards Stadium Avenue
    const sg = at(-466, ZS + 0.4, 0, 1);
    box(sg, LIME, 0.9, 2.6, 0.2, 0, EAVE + 1.6, 0); box(sg, DARK, 0.45, 2.0, 0.24, 0, EAVE + 1.9, 0);
    // east front: tall glazed bay, chimneys on the ridge
    const e = at(-451.1, -529.6, 1, 0);
    box(e, LIME, 11.6, 9.6, 0.5, 0, 0.4, 0); box(e, GLASS, 10.4, 8.4, 0.6, 0, 1, 0);
    for (const x of [-2.6, 0, 2.6]) box(e, LIME, 0.3, 8.4, 0.7, x, 1, 0);
    for (const z of [-527, -552]) { const c = at(xm, z, 0, 1); box(c, WALL, 2.4, 2.2, 2.4, 0, R - 0.6, 0); box(c, LIME, 2.8, 0.35, 2.8, 0, R + 1.6, 0); }
  },
};

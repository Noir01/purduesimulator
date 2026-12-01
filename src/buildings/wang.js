// Seng-Liang Wang Hall: long four-storey red-brick bar along Northwestern Avenue. Limestone-and-glass ground floor
// (shops), a taller central atrium bay with a full-height glass front and a shallow curved metal roof, flat entrance
// canopies on both sides of the atrium, and a stair tower on the south-east end.
const U = [0.6382, 0.7699], V = [-0.7699, 0.6382]; // u runs along the bar (NW to SE), v points out to Northwestern Avenue
const P = (u, v) => [u * U[0] + v * V[0], u * U[1] + v * V[1]];
const R = (u0, u1, v0, v1) => [P(u0, v0), P(u1, v0), P(u1, v1), P(u0, v1)];
const NW = -241.3, SE = -138, FRONT = -307.5, BACK = -338.5; // main bar in the (u, v) frame
const T0 = -200.5, T1 = -180.5, TF = -305.2, TB = -340.9, TC = (T0 + T1) / 2; // atrium bay, proud of both long faces
const H = 17.6, TH = 20.4, G = 4.6, WALL = 0x8e4a38, METAL = 0x9aa0a3, DARK = 0x27323b, CANOPY = 0x6f7478;

export default {
  match: 'Wang Hall',
  style: { wall: WALL, roof: 0x8d8a84, h: H, floors: 3, win: 1, bay: 3.45, base: G, top: 0.7 },
  build({ at, box, prism, poly, LIME, GLASS }) {
    // atrium bay: brick above the main parapet, limestone band, curved standing-seam roof
    poly(WALL, R(T0, T1, TB, TF), H, TH - H);
    poly(LIME, R(T0 - 0.3, T1 + 0.3, TB - 0.3, TF + 0.3), TH, 0.6);
    const arc = [];
    for (let i = 0; i <= 10; i++) { const t = i / 10 * 2 - 1; arc.push([t * 10.6, 2.6 * (1 - t * t)]); }
    prism(at(...P(TC, TF), ...V), METAL, arc, TF - TB + 1.2, 0, TH + 0.6, -(TF - TB) - 0.6);

    for (const [v, s] of [[TF, 1], [TB, -1]]) {
      const o = at(...P(TC, v), V[0] * s, V[1] * s);
      box(o, GLASS, 9.6, 12, 0.3, 0, 5.4, 0); // atrium curtain wall
      for (const x of [-1.6, 1.6]) box(o, LIME, 0.45, 12, 0.5, x, 5.4, 0);
      box(o, LIME, 10.6, 0.7, 0.6, 0, 17.4, 0);
      box(o, DARK, 9.6, 3.6, 0.3, 0, 0.4, 0); // doors
      box(o, CANOPY, 26, 0.6, 4.4, 0, G - 0.3, 2.1); // entrance canopy
      for (const x of [-12, -4, 4, 12]) box(o, LIME, 0.8, G - 0.3, 0.8, x, 0, 3.6);
    }

    // wings: glazed shopfronts between limestone piers on the ground floor, belt course under the top floor
    for (const [u0, u1] of [[NW, T0], [T1, SE]]) {
      const L = u1 - u0, c = (u0 + u1) / 2, n = Math.round(L / 6.9);
      for (const [v, s] of [[FRONT, 1], [BACK, -1]]) {
        const o = at(...P(c, v), V[0] * s, V[1] * s);
        box(o, DARK, L - 1.6, 3.1, 0.3, 0, 0.5, -0.05);
        box(o, LIME, L, 0.5, 0.5, 0, 13.3, 0);
        if (s > 0) for (let i = 0; i <= n; i++) box(at(...P(u0 + 0.6 + i * (L - 1.2) / n, v), ...V), LIME, 1.2, G, 0.6, 0, 0, 0);
      }
    }
    box(at(...P(NW, (FRONT + BACK) / 2), -U[0], -U[1]), LIME, FRONT - BACK, 0.5, 0.5, 0, 13.3, 0);
    box(at(...P(NW, (FRONT + BACK) / 2), -U[0], -U[1]), DARK, FRONT - BACK - 3, 3.1, 0.3, 0, 0.5, -0.05);

    // south-east end: stair tower rising above the parapet
    poly(WALL, R(SE - 4, SE + 3.3, -339.7, -321), H, 1.8);
    poly(LIME, R(SE - 4.2, SE + 3.5, -339.9, -320.8), H + 1.8, 0.4);
    box(at(...P(SE + 3.3, -330.3), ...U), GLASS, 3, 11.5, 0.3, 0, 5.4, 0);

    // rooftop mechanical screens
    poly(METAL, R(NW + 9, T0 - 7, BACK + 8, FRONT - 8), H, 2.6);
    poly(METAL, R(T1 + 7, SE - 10, BACK + 8, FRONT - 8), H, 2.6);
  },
};

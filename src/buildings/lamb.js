// Lambert Fieldhouse and Gymnasium: gabled fieldhouse hall (ridge east-west) whose stepped gable ends carry limestone
// piers and glass-block windows; flat-roofed gymnasium on the south with a limestone entrance bay towards Stadium Ave.
export default {
  match: 'Lambert',
  style: { wall: 0x97493a, h: 14, floors: 3, fh: 3.6, win: 2, bay: 4.2, base: 3.4, top: 0.8, roof: 0x9a9892 },
  build({ at, box, prism, poly, LIME, GLASS, STEP }) {
    const RED = 0x97493a, METAL = 0x77808a, BLOCK = 0xc9d2d2;
    const zc = -563.5, hw = 19, eave = 17, rise = 10; // hall centreline, half-span of the gable, eave height, ridge rise
    const rake = u => eave + rise * (1 - Math.abs(u) / hw);
    // hall above the aisles: brick clerestory, metal gable roof
    poly(RED, [[-204, zc - hw], [-112, zc - hw], [-112, zc + hw], [-204, zc + hw]], 14, eave - 14);
    box(at(-158, zc, 0, 1), LIME, 92.3, 0.5, 2 * hw + 0.3, 0, eave - 0.5, 0);
    prism(at(-204, zc, -1, 0), METAL, [[-hw - 0.6, 0], [hw + 0.6, 0], [0, rise]], 91, 0, eave, -91.5);
    // gable ends (west, east): parapet gable, projecting centre bay, stepped piers, glass block between them
    for (const [xw, xp, ox] of [[-204, -208.2, -1], [-112, -108.2, 1]]) {
      const w = at(xw, zc, ox, 0), p = at(xp, zc, ox, 0), d = Math.abs(xp - xw);
      prism(w, RED, [[-hw, 0], [hw, 0], [hw, 0.9], [0, rise + 0.9], [-hw, 0.9]], 0.9, 0, eave, -0.6);
      prism(p, RED, [[-14, 14], [14, 14], [14, rake(14) + 0.9], [0, rake(0) + 0.9], [-14, rake(14) + 0.9]], d + 0.3, 0, 0, -d - 0.3);
      for (const u of [-14, -8.5, -3, 3, 8.5, 14]) box(p, LIME, 1.5, rake(u) + 2.6, 1.1, u, 0, 0.1);
      for (const u of [-19, 19]) box(w, LIME, 1.5, eave + 2.2, 1.1, u, 0, 0.1);
      for (const [u, ww] of [[-11.25, 4], [-5.75, 4], [0, 4.5], [5.75, 4], [11.25, 4]]) {
        box(p, BLOCK, ww, rake(Math.abs(u) + ww / 2) - 2 - 6.5, 0.3, u, 6.5, 0);
        box(p, LIME, ww, 0.6, 0.4, u, rake(Math.abs(u) + ww / 2) - 2, 0);
      }
    }
    // gymnasium: entrance bay in the middle of the south front, four roof monitors
    const s = at(-158.7, -496, 0, 1);
    box(s, RED, 14.5, 1.6, 7, 0, 14, -3.5); box(s, LIME, 14.8, 0.4, 7.3, 0, 15.6, -3.5);
    box(s, LIME, 9.5, 16.4, 0.8, 0, 0, 0.1);
    for (const u of [-3, 0, 3]) { box(s, GLASS, 1.7, 9.2, 0.3, u, 5.4, 0.45); box(s, 0x2a2420, 1.9, 2.9, 0.3, u, 1, 0.45); }
    box(s, LIME, 10.5, 0.5, 2.2, 0, 4.2, 1.2);
    for (let i = 0; i < 2; i++) box(s, STEP, 11, 0.5, 1, 0, 0.5 - i * 0.5, 1.2 + i);
    for (const x of [-178.6, -164.8, -151.2, -137.4]) {
      const m = at(x, -521, 0, 1);
      box(m, 0xb9bcba, 7, 1.8, 17, 0, 14, 0); box(m, GLASS, 7.1, 1.1, 0.3, 0, 14.4, -8.5);
    }
  },
};

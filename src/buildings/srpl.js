// Surplus Operations Building (former Printing Services Facility, 2007): a tan ribbed-metal warehouse under a
// low-pitched metal gable roof (ridge east-west), with the black Purdue Surplus Store sign on its blank north wall,
// and a lower office wing along the east side with a brick wainscot, punched windows and a brick entrance bay
// in the south-east notch.
const TAN = 0xb7aa8f, BRK = 0x8a5642, METAL = 0xcdd0cd, FASCIA = 0xe2ddd0, DARK = 0x23282d, INK = 0x17181a;
const WING = 4.4, EAVE = 7.2, RISE = 1.7; // office wing height, warehouse eave height, ridge rise
const X0 = -288.1, X1 = -243.8, ZN = 1296.4, ZS = 1342.1, ZC = (ZN + ZS) / 2, HW = (ZS - ZN) / 2 + 0.2;

export default {
  match: 'Printing Services Facility',
  // the footprint is extruded to the office-wing height; the warehouse block is raised above it in build()
  style: { wall: TAN, trim: FASCIA, roof: 0xbfc1bd, h: WING, floors: 1, bay: 999, base: 0, top: 0, solid: EAVE },
  build({ at, box, cyl, prism, poly }) {
    // warehouse: upper walls, gable ends and overhanging metal roof
    poly(TAN, [[X0, ZS], [X1, ZS], [X1 + 0.2, 1297.4], [X0 + 0.2, 1296.1]], WING, EAVE - WING);
    const g = at(X1 + 0.1, ZC, 1, 0), L = X1 - X0 + 0.1;
    prism(g, TAN, [[-HW, 0], [HW, 0], [0, RISE]], L, 0, EAVE, -L);
    prism(g, METAL, [[-HW - 0.6, 0], [HW + 0.6, 0], [0, RISE + 0.05]], L - 0.1, 0, EAVE + 0.15, -L + 0.05);
    box(g, FASCIA, 2 * HW + 1.2, 0.3, L + 0.2, 0, EAVE - 0.12, -L / 2);
    for (const [x, z] of [[-281, 1305], [-262, 1309], [-250, 1330]]) cyl(at(x, z, 0, 1), 0xa9adab, 0.45, 1.1, 0, EAVE + 0.9, 0);

    // north wall: Purdue "P", lettering, customer door, louvre and the chiller on the ground
    const n = at(-256, 1296.75, 0, -1), nx = x => -256 - x; // local x from world x
    prism(n, INK, [[-1.5, 0], [0.9, 0], [1.5, 1.7], [-0.9, 1.7]], 0.15, nx(-254.6), 4.6, 0);
    box(n, INK, 2.6, 0.55, 0.15, nx(-258.9), 5.75, 0);
    box(n, INK, 4.6, 0.55, 0.15, nx(-259.4), 4.75, 0);
    box(n, DARK, 1.3, 2.3, 0.15, nx(-259.6), 0, 0);
    box(n, 0x8f8672, 2.2, 1.7, 0.15, nx(-249.2), 4.6, 0.1);
    box(n, 0x8d9396, 3.6, 1.3, 1.4, nx(-252.2), 0, 0.9);

    // south wall: dock door and a high window
    const s = at(-266, ZS, 0, 1);
    box(s, 0xe4e2dc, 4, 4.2, 0.15, -6, 0, 0);
    box(s, DARK, 2.4, 1.1, 0.15, 14, 4.9, 0);

    // office wing: brick wainscot, fascia, grouped windows
    const wing = d => [[X1, 1297.4 - d], [-226.1 + d, 1297.9 - d], [-226.5 + d, 1333.1 + d], [X1, 1333.5 + d]];
    poly(BRK, wing(0.12), 0, 1);
    poly(FASCIA, wing(0.25), WING - 0.35, 0.4);
    const e = at(-226.3, 1315.5, 1, 0);
    for (let i = 0; i < 7; i++) box(e, DARK, 1.5, 1.5, 0.15, -12.6 + i * 4.2, 1.3, 0);
    box(e, DARK, 1.2, 2.3, 0.15, 15.6, 0, 0);
    const wn = at(-235, 1297.65, 0, -1);
    box(wn, DARK, 4.6, 1.5, 0.15, 3.4, 1.3, 0); box(wn, DARK, 1.5, 1.5, 0.15, -4.5, 1.3, 0);

    // entrance in the south-east notch: brick bay, glass doors, flat canopy
    const d = at(-237, 1333.4, 0, 1);
    box(d, BRK, 6.4, WING + 0.25, 0.7, 0, 0, 0.3);
    box(d, DARK, 2.6, 2.5, 0.15, 0, 0, 0.62);
    box(d, 0x3a3d40, 3.6, 0.2, 1.3, 0, 2.7, 1.2);
    box(d, DARK, 1.5, 1.5, 0.15, 5.6, 1.3, 0); box(d, DARK, 1.5, 1.5, 0.15, -5.4, 1.3, 0);
  },
};

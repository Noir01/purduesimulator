// Tarkington Residence Hall (1958): H plan. Two long four-storey red-brick dormitory wings (limestone-faced ground
// floor, near-blank brick ends, stair bays on the outer sides) joined by a low two-storey lounge block whose upper
// floor is a concrete frame with red spandrel panels under a deep fascia; one-storey corridors link it to the wings.
const WALL = 0x8f4a38, STONE = 0xcfc8b8, CONC = 0xb3aea2, PANEL = 0xc8564a, PANE = 0x46596a, FLAT = 0x7d7a74;
const G = 3.4, H = 14.2, L = 7.6, FH = 3.4; // ground storey, wing height, lounge height, floor height
const R = (x0, x1, z0, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
export default {
  match: 'Tarkington',
  // the footprint itself is only the limestone ground storey; the brick wings and the lounge are built on top of it
  style: { wall: STONE, roof: FLAT, h: G, solid: H, floors: 1, bay: 999, base: 0.5, top: 0.3 },
  build({ at, box, poly, GLASS, STEP }) {
    // wing: [x west, x east, z north, z south], side of the outer face (-1 west, 1 east), stair bays on that face
    const wing = (x0, x1, z0, z1, side, stairs) => {
      poly(WALL, R(x0, x1, z0, z1), G, H - G);
      poly(STONE, R(x0 - 0.25, x1 + 0.25, z0 - 0.25, z1 + 0.25), G - 0.15, 0.4);
      poly(STONE, R(x0 - 0.2, x1 + 0.2, z0 - 0.2, z1 + 0.2), H, 0.35);
      poly(FLAT, R(x0 + 0.3, x1 - 0.3, z0 + 0.3, z1 - 0.3), H + 0.35, 0.06);
      const zc = (z0 + z1) / 2, len = z1 - z0 - 7;
      for (const [x, ox] of [[x0, -1], [x1, 1]]) {
        const o = at(x, zc, ox, 0);
        for (let f = 0; f < 3; f++) box(o, PANE, len, 1.4, 0.2, 0, G + 1.2 + f * FH, 0);
      }
      const xo = side < 0 ? x0 : x1;
      for (const z of stairs) {
        const o = at(xo, z, side, 0);
        box(o, WALL, 4.6, H - G + 0.5, 1.2, 0, G, 0.5);
        box(o, PANE, 1.6, H - G - 2.4, 0.2, 0, G + 1.2, 1.1);
      }
    };
    wing(-532.2, -518.9, -424, -316.2, 1, [-413.9, -369.9, -325.6]);
    wing(-606.8, -593.1, -424.3, -317, -1, [-414.5, -370.3, -326.1]);
    // south head of the west wing, slightly wider than the wing
    poly(WALL, R(-608.9, -593.7, -317.5, -305.1), G, H - G);
    poly(STONE, R(-609.1, -593.5, -317.5, -304.9), H, 0.35);

    // lounge block between the wings
    const X0 = -581.5, X1 = -544.2, XC = (X0 + X1) / 2, W = X1 - X0;
    poly(CONC, R(X0, X1, -394, -345.5), G, L - G - 0.9);
    poly(CONC, R(X0 - 0.9, X1 + 0.9, -394.9, -344.6), L - 0.9, 0.9);
    poly(FLAT, R(X0 - 0.5, X1 + 0.5, -394.5, -345), L, 0.08);
    for (const [z, oz] of [[-345.5, 1], [-394, -1]]) {
      const o = at(XC, z, 0, oz);
      box(o, GLASS, W - 1, 1.5, 0.2, 0, 1.0, 0.05);
      box(o, PANEL, W - 0.6, 1.1, 0.25, 0, G + 0.25, 0.05);
      box(o, GLASS, W - 0.6, 2.0, 0.2, 0, G + 1.35, 0.02);
      for (let i = 0; i <= 8; i++) box(o, CONC, 0.7, L - 0.9, 0.55, -W / 2 + 0.35 + i * (W - 0.7) / 8, 0, 0.15);
    }
    // south entrance in the one-storey bay that projects from the lounge
    const e = at(-555.25, -341.4, 0, 1);
    box(e, GLASS, 5, 2.5, 0.25, 0, 0.3, 0.05);
    box(e, 0x23282d, 2.4, 2.4, 0.3, 0, 0.3, 0.1);
    box(e, CONC, 7, 0.35, 3.2, 0, G - 0.2, 1.5);
    for (let i = 0; i < 2; i++) box(e, STEP, 6, 0.16, 0.8, 0, 0.16 - i * 0.16, 0.9 + i * 0.8);
  },
};

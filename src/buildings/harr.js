// Benjamin Harrison Residence Hall (1966): two eight-storey red-brick slabs running east-west, joined by a tall link,
// above a one-storey commons faced in precast concrete screens under a white flat roof. Main entrance on the west,
// in the corner between the commons and the south wing. The OSM outline (wings and commons in one) becomes the
// single-storey base; the brick volumes are built on top of it.
const WALL = 0x8f4734, PANE = 0x48657c, WHITE = 0xe9e5db, METAL = 0xb4b7b6, ROOF = 0xa29e94;
const POD = 4.6, H = 27;

export default {
  match: 'Harrison Hall',
  style: { wall: 0xcbc3b0, trim: WHITE, roof: ROOF, h: POD, floors: 1, fh: POD, win: 1, bay: 4.2, base: 0.6, top: 0.6, solid: H },
  build({ poly, LIME, STEP }) {
    const rect = (hex, x0, z0, x1, z1, y, h) => poly(hex, [[x0, z0], [x1, z0], [x1, z1], [x0, z1]], y, h);
    // wings: brick slab, limestone coping, window strips running the full height of both long sides and each end wall
    for (const [x0, z0, x1, z1] of [[-1108.5, 203, -1041.6, 215.5], [-1108, 276.4, -1041.4, 289]]) {
      rect(WALL, x0, z0, x1, z1, POD, H - POD);
      rect(LIME, x0 - 0.25, z0 - 0.25, x1 + 0.25, z1 + 0.25, H, 0.4);
      rect(ROOF, x0 + 0.4, z0 + 0.4, x1 - 0.4, z1 - 0.4, H + 0.4, 0.05);
      const xc = (x0 + x1) / 2, zc = (z0 + z1) / 2;
      for (let i = 0; i < 16; i++) { const x = xc + (i - 7.5) * 3.9; rect(PANE, x - 0.9, z0 - 0.12, x + 0.9, z1 + 0.12, POD + 0.9, H - POD - 1.9); }
      rect(PANE, x0 - 0.12, zc - 1.2, x0 + 0.5, zc + 1.2, POD, H - POD - 1);
      rect(PANE, x1 - 0.5, zc - 1.2, x1 + 0.12, zc + 1.2, POD, H - POD - 1);
    }
    // link between the wings (east side of the commons), with a metal plant room on its roof
    const LINK = [[-1082.3, 226.6], [-1063.3, 226.6], [-1063.3, 215.4], [-1054.5, 215.4], [-1054.5, 276.5], [-1063.3, 276.5], [-1063.3, 265.2], [-1082.3, 265.2]];
    poly(WALL, LINK, POD, H - POD);
    poly(LIME, [[-1082.55, 226.35], [-1054.25, 226.35], [-1054.25, 265.45], [-1082.55, 265.45]], H, 0.4);
    rect(ROOF, -1082.1, 226.8, -1054.7, 265, H + 0.4, 0.05);
    for (const z of [232.5, 241.5, 250.5, 259.5]) {
      rect(PANE, -1082.42, z - 0.9, -1081.8, z + 0.9, POD + 0.9, H - POD - 1.9);
      rect(PANE, -1055, z - 0.9, -1054.38, z + 0.9, POD + 0.9, H - POD - 1.9);
    }
    rect(METAL, -1076, 238, -1060, 254, H, 4);
    // white roof slab oversailing the commons on the west (stepped front) and east
    poly(WHITE, [[-1104, 225.8], [-1082.3, 225.8], [-1082.3, 266.1], [-1111.3, 266.3], [-1111.4, 251.4], [-1108.6, 251.4], [-1108.6, 241.8], [-1104, 241.8]], POD, 0.5);
    rect(WHITE, -1054.5, 225.7, -1048, 265.9, POD, 0.5);
    // west entrance: glazed doors under a white canopy on two piers, on a low stepped platform
    rect(0x26323b, -1087.1, 267, -1086.3, 275, 0.4, 2.9);
    rect(WHITE, -1094.5, 265.6, -1086.5, 276.3, 3.4, 0.45);
    for (const z of [266.5, 275.4]) rect(LIME, -1094.2, z - 0.3, -1093.6, z + 0.3, 0, 3.4);
    rect(STEP, -1095.3, 265.6, -1086.5, 276.3, 0, 0.4);
    rect(STEP, -1096.3, 265.6, -1095.3, 276.3, 0, 0.2);
  },
};

// Aspire at Discovery Park, Building C (1225 Mitch Daniels Blvd): the east four-storey courtyard block of the
// apartment complex. Red-brick blocks about 12 m long separated by narrow recessed grey-panel-and-glass slots,
// some blocks clad in white panels, a thin white roof slab that overhangs the walls, and glazed links at the
// breezeways through the middle of the south and north ranges.
// The map gives Buildings A, B and C the same name, so this style applies to all three; build() covers C only.
const H = 15, BRICK = 0x8a4636, WHITE = 0xe9e7e0, GREY = 0x85888e, PANE = 0x7399ae, CMU = 0xa9a8a2, DARK = 0x1f2a33;
export default {
  match: 'Aspire at Discovery Park',
  style: { wall: BRICK, trim: WHITE, roof: 0xdcdad3, h: H, floors: 4, fh: 3.5, bay: 3.1, base: 0, top: 0.6, win: 0 },
  build({ poly }) {
    const rect = (hex, x0, x1, z0, z1, y0, h) => poly(hex, [[x0, z0], [x1, z0], [x1, z1], [x0, z1]], y0, h);
    // panel on a facade: side E/W runs along z at x = c, side S/N runs along x at z = c; d is how far it stands proud
    const face = (side, hex, a0, a1, c, d, y0, h) => {
      const e = c + (side === 'E' || side === 'S' ? d : -d);
      if (side === 'E' || side === 'W') rect(hex, c, e, a0, a1, y0, h); else rect(hex, a0, a1, c, e, y0, h);
    };
    // recessed slot between two brick blocks: grey panels with a strip of glazing
    const slot = (side, a0, a1, c) => {
      const m = (a0 + a1) / 2, w = Math.min(0.8, (a1 - a0) / 2 - 0.3);
      face(side, GREY, a0, a1, c, 0.15, 0, H); face(side, PANE, m - w, m + w, c, 0.3, 1, H - 2.2);
    };
    // white-panelled block with two stacks of windows and spandrels
    const bay = (side, a0, a1, c) => {
      const w = (a1 - a0) * 0.12;
      face(side, WHITE, a0 - 0.1, a1 + 0.1, c, 0.3, 0, H);
      for (const t of [0.28, 0.72]) face(side, PANE, a0 + (a1 - a0) * t - w, a0 + (a1 - a0) * t + w, c, 0.45, 1, H - 2.2);
    };

    // overhanging roof slab, in four bands around the courtyard
    rect(WHITE, -876.3, -785.6, 357.2, 366, H - 0.1, 0.5);
    rect(WHITE, -876.3, -866, 366, 422, H - 0.1, 0.5);
    rect(WHITE, -797, -786.5, 366, 422, H - 0.1, 0.5);
    poly(WHITE, [[-876.3, 422], [-786.5, 422], [-791.4, 422.6], [-791.4, 429.7], [-794.2, 429.7], [-794.2, 432.2], [-815.5, 433.3],
      [-865.3, 433.3], [-865.3, 434.9], [-873.3, 434.9], [-873.3, 430.3], [-876.3, 430.3]], H - 0.1, 0.5);

    for (const [a0, a1] of [[373.8, 377.5], [389.9, 391.9], [404.2, 407.7]]) slot('E', a0, a1, -790.9);
    for (const [a0, a1] of [[384.5, 386.7], [398.8, 402.4], [414.7, 416.8]]) slot('W', a0, a1, -871.8);
    slot('S', -866.4, -862.5, 428.1); slot('S', -847.3, -845.7, 429.1); slot('S', -816.2, -814.8, 429.2);

    bay('E', 377.5, 389.9, -787.6); bay('E', 407.7, 419.9, -787.7);
    bay('W', 386.7, 398.8, -874.8); bay('W', 416.8, 429.1, -875.1);
    bay('S', -857.4, -850.5, 431.1); bay('S', -811.1, -804.7, 431);

    // south breezeway: glazed lounges over the doors, block stair tower, canopy
    face('S', PANE, -833.4, -830.3, 429.2, 0.4, 0, H);
    for (const y of [3.3, 6.8, 10.3]) face('S', WHITE, -833.4, -830.3, 429.2, 0.6, y, 0.6);
    rect(CMU, -830.4, -828.5, 429.2, 432.4, 0, H + 0.7);
    face('S', DARK, -833.1, -830.7, 429.2, 0.7, 0, 2.6);
    rect(WHITE, -833.7, -830.3, 429.3, 433.2, 2.9, 0.3);
    // north breezeway
    face('N', PANE, -836, -830.3, 357.5, 0.35, 0, H);
    face('N', DARK, -834.5, -831.8, 357.5, 0.6, 0, 2.6);
    rect(WHITE, -836.2, -830.1, 355.4, 357.4, 2.9, 0.3);

    // "ASPIRE" sign on the lawn towards Mitch Daniels Boulevard
    rect(0x9c9c98, -844, -837.4, 439.6, 440.4, 0, 0.9); rect(0xf2f2ee, -843.6, -838.6, 439.8, 440.2, 0.9, 1);
  },
};

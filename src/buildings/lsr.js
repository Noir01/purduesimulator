// Life Science Ranges: research greenhouses south of Lilly Hall. A flat-roofed service corridor runs north-south; low
// gabled glass ranges on concrete knee walls branch off it east and west (ridges east-west). At the south end stands
// the taller corn house (ranges 13-14) with a row of north-south gables and exhaust fans along its south wall; at the
// north-west corner is the windowless precast box of the Ag Alumni Seed Phenotyping Facility.
// The styled footprint is only the knee wall; `solid` keeps the ranges from being walked through.
const PANE = 0x8fb0c0, ROOF = 0xb3d0dc, ALU = 0xd3d8da, CONC = 0xbdb9ae, PRECAST = 0xcfc8b8, FAN = 0x6f767b;
const KNEE = 0.9, EAVE = 3.3, RISE = 2.5, TALL = 6.2;
const EAST = [[470.8, 481.6], [486.1, 496.8], [501.4, 512.3], [516.6, 527.7], [531.9, 543.2], [546.9, 558.3]];
const WEST = [[484.9, 496], [500.2, 511.3], [516.3, 527.2], [531.1, 542.1], [546.1, 557.3]];

export default {
  match: 'Life Science Ranges (LSR)',
  style: { wall: CONC, trim: CONC, roof: 0x8d9092, h: KNEE, floors: 1, base: 0, top: 0, bay: 999, solid: EAVE },
  build({ at, box, prism, poly }) {
    // one low range: glass walls, aluminium eave gutters, glass gable roof running out from the corridor
    const range = (x0, x1, z0, z1, dir) => {
      const o = at(dir > 0 ? x0 : x1, (z0 + z1) / 2, dir, 0), L = x1 - x0, hw = (z1 - z0) / 2;
      poly(PANE, [[x0, z0], [x1, z0], [x1, z1], [x0, z1]], KNEE, EAVE - KNEE);
      box(o, ALU, 2 * hw + 0.5, 0.22, L + 0.3, 0, EAVE, L / 2);
      prism(o, ROOF, [[-hw, 0], [hw, 0], [0, RISE]], L, 0, EAVE + 0.22, 0);
    };
    for (const [z0, z1] of EAST) range(-394.8, -361.5, z0, z1, 1);
    for (const [z0, z1] of WEST) range(-433.2, -399.4, z0, z1, -1);
    poly(0x8f9496, [[-444, 517.8], [-433.2, 517.8], [-433.2, 527], [-444, 527]], KNEE, 2); // plant room on range 9
    // service corridor
    poly(0xa9adac, [[-399.4, 468.6], [-394.8, 468.6], [-394.8, 566.4], [-399.4, 566.4]], KNEE, EAVE + 0.5 - KNEE);
    // phenotyping facility (precast concrete, dark loading door band on the west end)
    poly(PRECAST, [[-450.5, 464.7], [-432.4, 464.8], [-432.4, 468.3], [-398.8, 468.7], [-399.2, 484.3], [-451.2, 483.8]], KNEE, 8.2 - KNEE);
    poly(0x8a8d8c, [[-451.4, 464.5], [-398.6, 464.5], [-398.9, 484.5], [-451.4, 484]], 8.2, 0.35);
    // tall corn house: six gables with north-south ridges
    const x0 = -438.3, x1 = -377.3, z0 = 566.4, z1 = 590.5, n = 6, gw = (x1 - x0) / n;
    poly(PANE, [[x0, z0], [x1, z0], [x1, z1], [x0, z1]], KNEE, TALL - KNEE);
    const s = at((x0 + x1) / 2, z1, 0, 1);
    box(s, ALU, x1 - x0 + 0.5, 0.25, z1 - z0 + 0.5, 0, TALL, -(z1 - z0) / 2);
    for (let i = 0; i < n; i++) prism(at(x0 + (i + 0.5) * gw, z0, 0, 1), ROOF, [[-gw / 2, 0], [gw / 2, 0], [0, RISE]], z1 - z0, 0, TALL + 0.25, 0);
    for (let i = 0; i < 2 * n; i++) box(s, FAN, 1.5, 1.5, 0.9, (i + 0.5 - n) * gw / 2, KNEE + 0.1, 0.45);
  },
};

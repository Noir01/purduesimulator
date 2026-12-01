// Purdue Village Administration Building (250 Nimitz Dr): one-storey pre-engineered metal building of 1980. Long
// tan-sided shop/storage block under a low gable roof with a covered loading dock in its north-east end, and a
// lower grey-sided office wing on the north-west whose recessed brick entrance sits in the corner between the two.
export default {
  match: 'Purdue Village Administration',
  style: { wall: 0xb4b2a8, trim: 0x9d9b92, roof: 0xc4c4be, h: 4.6, floors: 1, bay: 999, base: 0, top: 0.5, solid: 6 },
  build({ at, box, prism, poly, GLASS }) {
    const TAN = 0x8a7a62, CONC = 0xa9a79f, ROOF = 0xc9c9c3, DARK = 0x3b3631, DOOR = 0xd3d0c6, BRICK = 0x6e3a2e, EAVE = 5.4;
    const main = [[-824.8, 746.4], [-802.8, 768.1], [-850.4, 815.7], [-872.2, 794.3]];
    poly(TAN, main, 0, EAVE);
    poly(CONC, [[-825, 746.1], [-802.5, 768.1], [-850.4, 816], [-872.5, 794.3]], 0, 0.9); // concrete base course
    // low gable roof, ridge along the long axis, carried 3 m past the north-east end over the dock
    const ne = at(-813.9, 757.3, 0.707, -0.707);
    prism(ne, ROOF, [[-15.9, 0], [15.9, 0], [15.9, 0.35], [0, 2.2], [-15.9, 0.35]], 70.6, 0, EAVE, -67.4);
    // loading dock: side walls, shadowed recess, platform, three roll-up doors
    for (const u of [-15.3, 15.3]) box(ne, TAN, 0.5, EAVE, 3, u, 0, 1.5);
    box(ne, DARK, 30, EAVE - 1.1, 0.3, 0, 1.1, 0.1);
    box(ne, CONC, 30, 1.1, 2.6, 0, 0, 1.3);
    for (const u of [-8, 0, 8]) box(ne, DOOR, 3.2, 3.2, 0.2, u, 1.1, 0.3);
    // office entrance in the corner notch: brick wall under the wing's deep metal fascia, glazed doors, flat canopy
    const en = at(-839.9, 754.9, 0.84, -0.54);
    box(en, BRICK, 9.6, 3, 0.4, 0, 0, 0);
    box(en, GLASS, 4.2, 2.6, 0.3, 0, 0, 0.15);
    box(en, 0x9d9b92, 10, 0.3, 1.4, 0, 3, 0.6);
    // rooftop units on the office wing
    box(at(-852, 760, 0.707, -0.707), 0x8d9093, 2.4, 1.1, 1.8, 0, 4.6, 0);
    box(at(-846, 757, 0.707, -0.707), 0x8d9093, 1.6, 0.9, 1.6, 0, 4.6, 0);
  },
};

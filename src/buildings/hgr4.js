// Hangar No. 4 (Purdue Airport, home of the PURT drone facility): white metal cantilever hangar. Sliding doors fill the
// apron (south-east) side and park in a pylon past the north-east gable; the ridge sits near the doors and the long
// back slope hangs from exposed steel trusses above the roof; low lean-to along the north-west side.
export default {
  match: 'Hangar 4',
  style: { wall: 0xdcdcd4, trim: 0xdcdcd4, roof: 0x55595d, h: 7.2, solid: 12, floors: 1, bay: 999, base: 0, top: 0 },
  build({ at, box, prism }) {
    const WHITE = 0xdcdcd4, DOOR = 0xc9cbc6, DOOR2 = 0xbfc2be, DARK = 0x55595d, STEEL = 0xe4e4de, INK = 0x26282b;
    const bx = -1612.2, bz = 1364.3, ux = 0.7536, uz = -0.6573; // south corner; u runs along the doors to the north-east
    const g = at(bx, bz, ux, uz);   // x = depth from the door line towards the lean-to, z = distance along the hangar
    const d = at(bx, bz, -uz, ux); // door face: x = distance along the hangar, z = out towards the apron
    const L = 83, RT = 11, RY = 13.2, ET = 36, EY = 8.2, DY = 11.5; // length, ridge depth/height, back eave depth/height, door eave
    const roofY = t => t < RT ? DY + (RY - DY) * t / RT : RY - (RY - EY) * (t - RT) / (ET - RT);
    prism(g, WHITE, [[-0.05, 0], [-0.05, DY], [RT, RY], [ET, EY], [ET, 0]], L + 0.1, 0, 0, -0.05);
    prism(g, 0xecece8, [[-0.5, DY - 0.08], [RT, RY], [RT, RY + 0.3], [-0.5, DY + 0.22]], L + 0.8, 0, 0, -0.4);
    prism(g, DARK, [[RT, RY], [ET + 0.4, EY - 0.08], [ET + 0.4, EY + 0.22], [RT, RY + 0.3]], L + 0.8, 0, 0, -0.4);
    // door pylon past the north-east gable, block "P" on its apron face
    box(g, WHITE, 4.4, 12.5, 10, 2.15, 0, L + 5);
    box(d, INK, 0.5, 3, 0.15, L + 4.2, 7, 0.1); box(d, INK, 1.8, 0.45, 0.15, L + 5.1, 9.55, 0.1);
    box(d, INK, 1.8, 0.45, 0.15, L + 5.1, 8.3, 0.1); box(d, INK, 0.45, 1.7, 0.15, L + 5.8, 8.3, 0.1);
    // sliding door leaves on staggered tracks, one bay left open
    for (let i = 0; i < 8; i++) {
      if (i === 6) { box(d, 0x3a3d38, 10.2, 9.6, 0.1, 5.2 + i * 10.375, 0, 0.06); continue; }
      box(d, i % 2 ? DOOR2 : DOOR, 10.2, 9.6, 0.25, 5.2 + i * 10.375, 0, i % 2 ? 0.14 : 0.3);
    }
    box(d, 0x9a9c98, L, 0.35, 0.5, L / 2, 9.6, 0.25);
    // north-east gable: service doors under a canopy on the lean-to end, building number
    box(g, DOOR, 13.5, 4.9, 0.2, 37, 0, L + 0.1); box(g, 0xecece8, 20, 0.25, 1.3, 34, 5.1, L + 0.65);
    box(g, INK, 0.5, 0.8, 0.1, 26.5, 8.4, L + 0.06);
    // exposed roof trusses: mast, back stay to the lean-to, top chord to the ridge, strut
    const bar = (t0, y0, t1, y1, w, z) => {
      const l = Math.hypot(t1 - t0, y1 - y0), nx = -(y1 - y0) / l * w / 2, ny = (t1 - t0) / l * w / 2;
      prism(g, STEEL, [[t0 - nx, y0 - ny], [t1 - nx, y1 - ny], [t1 + nx, y1 + ny], [t0 + nx, y0 + ny]], 0.4, 0, 0, z - 0.2);
    };
    for (let i = 1; i <= 9; i++) {
      const z = i * 8.3, MT = 27, MY = 17;
      bar(MT, roofY(MT), MT, MY, 0.5, z); bar(MT, MY, ET, EY, 0.45, z); bar(MT, MY, RT, RY + 0.2, 0.45, z);
      bar(19, roofY(19), 19, MY - (MY - RY) * 0.5, 0.35, z);
    }
  },
};

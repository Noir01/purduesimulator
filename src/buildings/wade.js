// Walter W. Wade Utility Plant: windowless grey metal-clad boiler house stepping down from west to east, four
// flue stacks along the north side, concrete coal silos and a round baghouse on the south (rail) side, and the
// coal conveyor gallery that climbs to the roof from the south.
export default {
  match: 'Wade Utility',
  style: { wall: 0x8a8e90, trim: 0x9a9da0, roof: 0xb4b5b1, h: 12, solid: 30, floors: 2, fh: 6, bay: 999, base: 0, top: 0.5 },
  build({ at, put, box, cyl, poly, THREE }) {
    const DARK = 0x777b7f, MID = 0x8a8e90, PALE = 0xc3c5c4, CONC = 0xa89f8c, RUST = 0x8a4a35, SOOT = 0x3b3e41, TAN = 0x8c6f52;
    const o = at(0, 0, 0, 1); // world-aligned frame
    const rect = (hex, x0, z0, x1, z1, y0, h) => poly(hex, [[x0, z0], [x1, z0], [x1, z1], [x0, z1]], y0, h);
    // boiler house: tall west block, central block, lower east block; pale penthouse where the conveyor arrives
    rect(DARK, 84.2, 1092.4, 108, 1128.4, 12, 26);
    rect(MID, 108, 1080, 160, 1128.8, 12, 18);
    rect(DARK, 160, 1090, 184.7, 1128.9, 12, 13);
    rect(PALE, 100, 1108, 112, 1120, 30, 11);
    rect(PALE, 126, 1096, 150, 1112, 30, 2.5);
    // low wings: tan roof on the north-east shop, baghouse annex on the south
    rect(TAN, 160.3, 1078.6, 203.3, 1089.8, 12, 0.4); rect(TAN, 185, 1089.8, 203.3, 1100.5, 12, 0.4);
    rect(MID, 141.5, 1142.7, 151.8, 1154.1, 12, 4);
    // round baghouse on the octagonal footprint, with its conical roof and duct back to the boiler house
    cyl(o, PALE, 6, 9, 146.7, 12, 1135);
    put(new THREE.ConeGeometry(6.3, 3, 12), DARK, o, 146.7, 22.5, 1135);
    cyl(o, PALE, 1.1, 8, 146.7, 23, 1135);
    box(o, PALE, 2.2, 2.2, 7, 146.7, 28, 1131.5);
    // concrete silos against the south wall
    cyl(o, CONC, 3.6, 26, 113, 0, 1132.4); cyl(o, CONC, 3.6, 26, 120.4, 0, 1132.4);
    box(o, PALE, 11, 3, 6, 116.7, 26, 1131.5);
    // flue stacks: [x, z, radius, top, colour], each with a service platform
    for (const [x, z, r, top, hex] of [[96, 1097, 1.2, 62, RUST], [119, 1088, 0.9, 55, DARK], [149, 1089, 1.0, 58, RUST], [172, 1098, 1.8, 66, SOOT]]) {
      const y0 = x < 108 ? 38 : x < 160 ? 30 : 25;
      cyl(o, hex, r, top - y0, x, y0, z);
      cyl(o, SOOT, r + 0.9, 0.5, x, top - 9, z);
      cyl(o, SOOT, r + 0.25, 1.2, x, top - 1.2, z);
    }
    // coal conveyor gallery: sloping tube from the penthouse towards the coal yard south of the tracks
    const a = [106, 39, 1120], b = [97.6, 23, 1200], d = b.map((v, i) => v - a[i]), len = Math.hypot(...d);
    const tube = new THREE.CylinderGeometry(1.5, 1.5, len, 10);
    tube.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(...d).normalize()));
    put(tube, PALE, o, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2);
    for (const t of [0.42, 0.72, 1]) { // trestle bents
      const x = a[0] + d[0] * t, y = a[1] + d[1] * t, z = a[2] + d[2] * t;
      for (const s of [-1.6, 1.6]) box(o, DARK, 0.4, y - 1.2, 0.4, x + s, 0, z - 0.4);
      box(o, DARK, 3.6, 0.4, 0.4, x, y * 0.5, z - 0.4);
    }
  },
};

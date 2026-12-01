// Aerospace Science Lab (Hangar No. 3, 1946): long hangar hall under a low bowed corrugated-metal roof, with a lower
// flat-roofed lean-to of offices along the north (car park) side and a white horizontal gas tank at the east end.
// The footprint is extruded to the lean-to height; the taller hall and its roof are built here.
export default {
  match: '(AERO)',
  style: { wall: 0xcbc5b4, trim: 0xb9b4a6, roof: 0xb2b5b4, h: 4.4, solid: 10, floors: 1, fh: 4.4, win: 0, bay: 4.4, base: 0.9, top: 0.3 },
  build({ at, put, box, cyl, prism, THREE }) {
    const SIDING = 0xbfc3c2, ROOF = 0xc6c9c8, RIM = 0x8f9494, DOOR = 0x4a5258, TANK = 0xe9ebe8;
    const cx = -1230.3, cz = 1207.4, ax = 0.99986, az = -0.0165; // footprint centre, unit vector along the long (east) axis
    const S = at(cx, cz, -az, ax); // +x east along the building, +z south
    const E = at(cx, cz, ax, az); // +x north, +z east: roof profile drawn across the span
    const L = 39.45, zc = 3.1, hw = 16.3, eave = 6.8, rise = 3.6; // half length; hall centre (south of centre), half span
    // hall above the lean-to height: metal siding, then the bowed roof with wall-coloured end infill
    box(S, SIDING, 2 * L, eave - 4.4, 2 * hw, 0, 4.4, zc);
    const arc = (w, r) => Array.from({ length: 15 }, (_, i) => { const u = -1 + i / 7; return [-zc + u * w, r * (1 - u * u)]; });
    prism(E, ROOF, arc(hw + 0.5, rise), 2 * L - 0.1, 0, eave, -L + 0.05);
    prism(E, RIM, [[-zc - hw - 0.5, -0.3], [-zc + hw + 0.5, -0.3], [-zc + hw + 0.5, 0], [-zc - hw - 0.5, 0]], 2 * L - 0.1, 0, eave, -L + 0.05);
    for (const z of [-L - 0.05, L - 0.15]) prism(E, SIDING, arc(hw - 0.2, rise - 0.45), 0.2, 0, eave, z);
    // east end: roll-up door, horizontal tank on saddles, small upright tanks and a shed
    box(S, DOOR, 0.3, 4.6, 5.5, L, 0, zc + 4);
    put(new THREE.CylinderGeometry(1.8, 1.8, 13, 14).rotateX(Math.PI / 2), TANK, S, L + 3.4, 2.7, -8.1);
    for (const z of [-14.6, -1.6]) put(new THREE.SphereGeometry(1.8, 12, 8), TANK, S, L + 3.4, 2.7, z);
    for (const z of [-12, -4.2]) box(S, 0x9a9c9a, 3, 1.3, 0.6, L + 3.4, 0, z);
    cyl(S, TANK, 0.9, 3.4, L + 1.2, 0, -17.6); cyl(S, TANK, 0.75, 2.4, L + 1.1, 0, -2.4);
    box(S, 0x6b5648, 2.2, 2.6, 4, L + 1.3, 0, 12);
    // south side: small domed tank; north lean-to: two entrances under flat canopies
    cyl(S, TANK, 1.3, 1.4, 10.3, 0, 20.9); put(new THREE.SphereGeometry(1.3, 12, 8), TANK, S, 10.3, 1.4, 20.9);
    for (const x of [-21, 17]) {
      box(S, DOOR, 2, 2.3, 0.3, x, 0, -19.4); box(S, RIM, 3.6, 0.25, 1.8, x, 2.6, -20.2);
    }
  },
};

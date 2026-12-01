// Hampton Hall of Civil Engineering: dark red brick with punched limestone-trimmed windows under a clay-tile roof skirt.
// Three tall limestone-framed glass entrance bays on the mall (south-west) front, a pyramid-roofed stair tower at the
// north-west end, a roof penthouse, and the orange steel teaching sculpture off the south-east wing.
const TILE = 0x9c4b36, PANEL = 0x8f959b, DARK = 0x1f2a33, ORANGE = 0xd9601f;
export default {
  match: 'Hampton',
  style: { wall: 0x84463a, roof: TILE, h: 19.5, floors: 5, fh: 3.6, bay: 3.1, win: 0, base: 1.4, top: 1.1, tile: 2.4 },
  build({ at, put, box, THREE, LIME, STEP }) {
    // limestone frame, glass, mullions and a band of grey relief panels, with steps down to the mall
    const entry = (x, z, n, top) => {
      const o = at(x, z, -0.77, 0.64), w = n * 2.7; // outward direction of the south-west front
      box(o, LIME, w + 1.6, top - 1, 0.5, 0, 1.4, 0.2);
      box(o, DARK, w, top - 2.2, 0.3, 0, 2, 0.4);
      box(o, PANEL, w, 2.3, 0.3, 0, top - 5.6, 0.47);
      for (let i = 0; i <= n; i++) box(o, LIME, 0.55, top - 2.2, 0.45, (i - n / 2) * 2.7, 2, 0.5);
      for (let i = 0; i < n; i++) box(o, LIME, 1.1, 1.2, 0.2, (i + 0.5 - n / 2) * 2.7, top - 5.05, 0.6);
      for (let i = 0; i < 4; i++) box(o, STEP, w + 1.6 + i * 0.6, 0.5, 1.2 + i * 0.8, 0, 1.5 - i * 0.5, 0.6 + i * 0.4);
    };
    entry(-80.4, -306, 5, 13.2);
    entry(-56.6, -279, 3, 13.2);
    entry(-102.5, -335, 3, 13.2);

    // stair tower with a pyramid tile roof rising out of the north-west block, and a mechanical penthouse
    const t = at(-91, -352.5, -0.77, 0.64);
    box(t, 0x84463a, 12.5, 4.2, 12.5, 0, 19, 0);
    box(t, LIME, 13, 0.7, 13, 0, 23.2, 0);
    put(new THREE.ConeGeometry(9.8, 4.4, 4).rotateY(Math.PI / 4), TILE, t, 0, 26.1, 0);
    box(at(-69, -347, -0.77, 0.64), 0xb8b4aa, 8, 3, 7, 0, 20.5, 0);

    // orange steel connections sculpture on the lawn by the south-east wing
    const s = at(-24.5, -284.5, 0.63, 0.775);
    box(s, ORANGE, 0.5, 6.5, 0.5, 0, 0, 0);
    box(s, ORANGE, 4.6, 0.6, 0.4, 0, 1.6, 0);
    box(s, ORANGE, 0.4, 0.6, 4, 0.4, 3.3, 0);
    box(s, ORANGE, 2.4, 0.5, 0.4, 0.3, 5.6, 0);
  },
};

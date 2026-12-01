// Yue-Kong Pao Hall of Visual and Performing Arts: long, mostly windowless tan-brick block whose south front curves
// inward, seven tall glass bays at the entrance, glass stair tower on the east side, white metal fly tower behind.
const PANE = 0x587c98, TAN = 0xcbb894, METAL = 0xe2e3e0, FRAME = 0xc9ced2, HEAD = 0xa9603f;
export default {
  match: 'Pao Hall',
  style: { wall: 0xa67c5c, trim: 0x99704f, roof: 0x6a6c6e, h: 16, bay: 999, base: 0.6, top: 0.5 },
  build({ at, box, cyl, put, poly, THREE }) {
    const W = at(0, 0, 0, 1); // world-aligned frame: +x east, +z south
    // south entrance front: seven full-height glazed bays (the outer two sit on the footprint's small projections)
    for (let i = 0; i < 7; i++) {
      const x = 78 + i * 4.22, z = i % 6 ? 550.2 + Math.max(0, x - 90.6) * 0.062 : 552.25;
      box(W, PANE, 2.9, 11.7, 0.3, x, 0.3, z + 0.1);
      for (const y of [2.7, 5.7, 8.7]) box(W, FRAME, 2.9, 0.18, 0.4, x, y, z + 0.1);
    }
    box(W, FRAME, 22, 0.25, 2.2, 90.6, 2.9, 551.4); // door canopy
    box(W, PANE, 6.5, 7.5, 0.3, 58, 0.3, 551.3); // glazed side entrance at the west end of the front
    box(W, FRAME, 7, 0.25, 1.6, 58, 3.4, 552);
    // east side: three tall windows in the brick wall, glass stair tower at the step in the footprint
    const e = at(135.2, 530.6, 0.974, 0.225);
    for (const d of [-7, -11.5, -16]) box(e, PANE, 3.2, 8, 0.3, d, 4.2, 0.05);
    poly(PANE, [[132.6, 520.5], [139.6, 520.5], [139.6, 531.2], [132.6, 531.2]], 0, 17.6);
    box(W, FRAME, 7.4, 0.5, 11.1, 136.1, 17.6, 525.85);
    // north-east theatre wing: tan panels with punched windows, fly tower above
    poly(TAN, [[114.9, 492], [139.6, 492], [139.6, 520.5], [114.9, 520.5]], 0, 16.4);
    for (const z of [498, 504, 510, 516]) for (const y of [5, 9.5]) box(W, PANE, 0.3, 2.2, 1.6, 139.65, y, z);
    box(W, TAN, 24, 5.5, 20, 119, 16, 512);
    box(W, METAL, 21, 6, 17, 119, 21.5, 512);
    box(W, 0xb9bdc0, 34, 2.6, 16, 84, 16, 520); // mechanical penthouse
    // brick head sculptures on the entrance plaza
    for (const x of [70, 111]) {
      cyl(W, 0xbdb6a8, 1.3, 0.5, x, 0, 562);
      put(new THREE.SphereGeometry(1.25, 12, 9).scale(0.85, 1.15, 1), HEAD, W, x, 1.85, 562);
    }
  },
};

import { CLASSIC } from '../palette.js';

// Hovde Hall of Administration: red brick, limestone portico with six columns under a pediment, steps down to the mall.
export default {
  match: 'Hovde',
  style: { ...CLASSIC, h: 17, floors: 4, base: 3.2, wall: 0x93503a },
  build({ at, put, box, prism, THREE, LIME, STEP }) {
    const o = at(-22.5, -117, 0.78, -0.62); // point on the facade, then the outward direction (x, z)
    box(o, LIME, 17, 3.4, 5.5, 0, 0, 1.2);
    for (let i = 0; i < 6; i++) put(new THREE.CylinderGeometry(0.55, 0.62, 9.6, 10), LIME, o, -6.75 + i * 2.7, 8.2, 3.2);
    box(o, LIME, 17, 1.3, 5.5, 0, 13, 1.2);
    prism(o, LIME, [[-9, 0], [9, 0], [0, 3.6]], 5.9, 0, 14.3, -1.6);
    box(o, 0x1f2a33, 13, 8.6, 0.3, 0, 3.6, -1.3);
    for (let i = 0; i < 7; i++) box(o, STEP, 13, 0.5, 0.9, 0, 3 - i * 0.5, 4.4 + i * 0.9);
  },
};

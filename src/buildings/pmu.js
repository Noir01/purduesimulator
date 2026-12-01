// Purdue Memorial Union: long brick wings with tall arched windows under slate roofs, and the square, flat-topped
// memorial tower on the south (State Street) side with its limestone entrance porch, piers and stacked great windows.
const SLATE = 0x5c636b, DOOR = 0x4a3020, IRON = 0x1c1c1c;
const arch = (w, y0, y1) => { // rectangle of width w from y0, closed by a round arch that peaks at y1
  const r = w / 2, pts = [[-r, y0], [r, y0]];
  for (let i = 0; i <= 10; i++) pts.push([r * Math.cos(Math.PI * i / 10), y1 - r + r * Math.sin(Math.PI * i / 10)]);
  return pts;
};
export default {
  match: 'Purdue Student Union',
  style: { wall: 0x8a4633, roof: SLATE, tile: 3, h: 12, floors: 2, fh: 4.6, win: 4, bay: 4.4, base: 2.6, top: 0.8 },
  build({ at, put, box, cyl, prism, THREE, LIME, GLASS, BRICK, STEP }) {
    const o = at(252.5, 303.4, 0, 1); // centre of the tower's south face, facing State Street
    box(o, BRICK, 14.6, 21, 14, 0, 0, -7);
    for (const y of [13.6, 15.4, 17.2, 19]) box(o, LIME, 14.8, 0.35, 14.2, 0, y, -7);
    box(o, LIME, 15, 0.6, 14.4, 0, 20.6, -7);
    box(o, SLATE, 13.6, 0.3, 13, 0, 21.1, -7);
    // limestone centre bay with the two great windows
    prism(o, LIME, arch(6.6, 0, 17.6), 0.4, 0, 0, 0);
    prism(o, GLASS, arch(5, 13, 16.6), 0.2, 0, 0, 0.3);
    box(o, GLASS, 5, 3.6, 0.2, 0, 8.2, 0.4);
    for (let i = -1; i <= 1; i++) box(o, LIME, 0.22, 8.2, 0.3, i * 1.25, 8.2, 0.4);
    box(o, LIME, 5.4, 1.2, 0.3, 0, 11.8, 0.4);
    // entrance porch with sculpted piers, arched doorway, steps and lamps
    box(o, LIME, 8.2, 7.4, 2.4, 0, 0, 1.2);
    for (const s of [-1, 1]) {
      box(o, LIME, 1.7, 11.6, 2, s * 3.6, 0, 1.6);
      box(o, LIME, 1.4, 1.9, 1.4, s * 4.4, 0, 5.6);
      cyl(o, IRON, 0.09, 2.3, s * 4.4, 1.9, 5.6);
      put(new THREE.SphereGeometry(0.34, 10, 8), 0xf4efdc, o, s * 4.4, 4.4, 5.6);
    }
    prism(o, DOOR, arch(4.8, 1.5, 6.2), 0.2, 0, 0, 2.3);
    prism(o, GLASS, arch(4.2, 4.1, 5.9), 0.1, 0, 0, 2.45);
    for (let i = 0; i < 5; i++) box(o, STEP, 6.6, 0.3, 3.4 - i * 0.55, 0, i * 0.3, 2.4 + (3.4 - i * 0.55) / 2);
    // brick gables breaking the slate roof of the wings either side of the tower
    for (const [x, z, w] of [[221, 299.3, 9], [268, 294.2, 7]]) {
      const g = at(x, z, 0, 1);
      prism(g, BRICK, [[-w / 2, 0], [w / 2, 0], [0, w * 0.55]], 3.2, 0, 12, -3.1);
      prism(g, LIME, [[-w / 2 - 0.3, 0], [0, w * 0.55 + 0.35], [w / 2 + 0.3, 0], [w / 2, 0], [0, w * 0.55], [-w / 2, 0]], 3.3, 0, 12, -3.1);
    }
  },
};

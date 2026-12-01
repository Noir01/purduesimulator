import * as THREE from 'three';

// Hand-placed features on buildings around the Engineering Mall, merged into one mesh.
const LIME = 0xd9cfb8, GLASS = 0x3d5a70, COPPER = 0x6e4034, BRICK = 0x8a4633, STEP = 0xbdb6a8;

export function buildCampus(scene) {
  const parts = [], col = new THREE.Color();
  // local frame: +x along the facade, +z out of it; ang is the heading of the outward direction
  const put = (geo, hex, o, x, y, z) => {
    geo = geo.index ? geo.toNonIndexed() : geo; geo.deleteAttribute('uv');
    geo.applyMatrix4(new THREE.Matrix4().makeTranslation(x, y, z)).applyMatrix4(new THREE.Matrix4().makeRotationY(o.ang)).applyMatrix4(new THREE.Matrix4().makeTranslation(o.x, 0, o.z));
    const n = geo.attributes.position.count, c = new Float32Array(n * 3); col.setHex(hex);
    for (let i = 0; i < n; i++) col.toArray(c, i * 3);
    geo.setAttribute('color', new THREE.BufferAttribute(c, 3)); parts.push(geo);
  };
  const box = (o, hex, w, h, d, x, y, z) => put(new THREE.BoxGeometry(w, h, d), hex, o, x, y + h / 2, z);
  const at = (x, z, ox, oz) => ({ x, z, ang: Math.atan2(ox, oz) });
  const prism = (o, hex, pts, depth, x, y, z) => { // extrude a profile drawn in the facade plane
    const s = new THREE.Shape(); pts.forEach(([px, py], i) => i ? s.lineTo(px, py) : s.moveTo(px, py));
    put(new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false }), hex, o, x, y, z);
  };

  // Hovde Hall: limestone portico, six columns under a pediment, steps down to the mall
  const hv = at(-22.5, -117, 0.78, -0.62);
  box(hv, LIME, 17, 3.4, 5.5, 0, 0, 1.2);
  for (let i = 0; i < 6; i++) put(new THREE.CylinderGeometry(0.55, 0.62, 9.6, 10), LIME, hv, -6.75 + i * 2.7, 8.2, 3.2);
  box(hv, LIME, 17, 1.3, 5.5, 0, 13, 1.2);
  prism(hv, LIME, [[-9, 0], [9, 0], [0, 3.6]], 5.9, 0, 14.3, -1.6);
  box(hv, 0x1f2a33, 13, 8.6, 0.3, 0, 3.6, -1.3);
  for (let i = 0; i < 7; i++) box(hv, STEP, 13, 0.5, 0.9, 0, 3 - i * 0.5, 4.4 + i * 0.9);

  // Elliott Hall of Music: the tall stage house behind the rounded auditorium
  const el = at(-58, -88, 0.78, -0.62);
  box(el, BRICK, 44, 34, 17, 0, 0, -6);
  box(el, LIME, 44.4, 1.2, 17.4, 0, 34, -6);
  for (const y of [14, 24]) box(el, LIME, 44.3, 0.6, 17.3, 0, y, -6);

  // Armstrong Hall: glass atrium at the east corner under the swept-up copper roof
  const ar = at(-10, -401, 0.8, 0.6);
  const tip = [[-17, -427], [2, -401], [4, -398], [-3, -396], [-27, -377]], gs = new THREE.Shape(); // footprint corner, pushed out past the brick
  tip.forEach(([x, z], i) => { const px = -9 + (x + 9) * 1.05, py = -(-400 + (z + 400) * 1.05); i ? gs.lineTo(px, py) : gs.moveTo(px, py); });
  put(new THREE.ExtrudeGeometry(gs, { depth: 15, bevelEnabled: false }).rotateX(-Math.PI / 2), GLASS, { x: 0, z: 0, ang: 0 }, 0, 0, 0);
  const roof = new THREE.BufferGeometry();
  const A = [-34, 17, -18], B = [-30, 17, 12], C = [12, 17.5, -24], T = [14, 29, 10];
  roof.setAttribute('position', new THREE.Float32BufferAttribute([...A, ...B, ...T, ...A, ...T, ...C], 3)); roof.computeVertexNormals();
  put(roof, COPPER, ar, 0, 0, 0);

  const geo = new THREE.BufferGeometry(), n = parts.reduce((a, g) => a + g.attributes.position.count, 0);
  for (const k of ['position', 'normal', 'color']) {
    const arr = new Float32Array(n * 3); let o = 0;
    for (const g of parts) { arr.set(g.attributes[k].array, o); o += g.attributes[k].array.length; }
    geo.setAttribute(k, new THREE.BufferAttribute(arr, 3));
  }
  const m = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }));
  m.castShadow = m.receiveShadow = true; scene.add(m);
}

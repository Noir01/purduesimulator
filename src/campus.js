import * as THREE from 'three';
import { BUILDINGS } from './styles.js';

// Hand-built features from ./buildings/*.js, merged into one mesh (visual only, no collision).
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

  const cyl = (o, hex, r, h, x, y, z) => put(new THREE.CylinderGeometry(r, r, h, 12), hex, o, x, y + h / 2, z);
  // extrude a world-space footprint [[x, z], ...] from y0 up by h (flat-topped volume: wings, atriums, towers)
  const poly = (hex, pts, y0, h) => {
    const s = new THREE.Shape(); pts.forEach(([x, z], i) => i ? s.lineTo(x, -z) : s.moveTo(x, -z));
    put(new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: false }).rotateX(-Math.PI / 2), hex, { x: 0, z: 0, ang: 0 }, 0, y0, 0);
  };
  // flat triangles from world-space points [[x, y, z], ...] (sloped roofs, canopies)
  const tris = (hex, pts) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pts.flat(), 3)); g.computeVertexNormals(); put(g, hex, { x: 0, z: 0, ang: 0 }, 0, 0, 0); };
  const kit = { THREE, at, put, box, cyl, prism, poly, tris, LIME, GLASS, COPPER, BRICK, STEP };
  for (const m of BUILDINGS) m.build?.(kit);

  const geo = new THREE.BufferGeometry(), n = parts.reduce((a, g) => a + g.attributes.position.count, 0);
  for (const k of ['position', 'normal', 'color']) {
    const arr = new Float32Array(n * 3); let o = 0;
    for (const g of parts) { arr.set(g.attributes[k].array, o); o += g.attributes[k].array.length; }
    geo.setAttribute(k, new THREE.BufferAttribute(arr, 3));
  }
  const m = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }));
  m.castShadow = m.receiveShadow = true; scene.add(m);
}

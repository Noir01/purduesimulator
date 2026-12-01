import * as THREE from 'three';

// Blocky people drawn as instanced boxes; one pool serves NPCs, another remote players, another the local player.
const PARTS = [ // size, pivot (from the feet), centre offset from pivot, swing sign, colour slot
  { s: [0.5, 0.62, 0.28], p: [0, 1.12, 0], o: [0, 0, 0], sw: 0, c: 'shirt' },
  { s: [0.3, 0.3, 0.3], p: [0, 1.6, 0], o: [0, 0, 0], sw: 0, c: 'skin' },
  { s: [0.33, 0.16, 0.33], p: [0, 1.77, 0.01], o: [0, 0, 0], sw: 0, c: 'hair' },
  { s: [0.2, 0.82, 0.22], p: [-0.13, 0.82, 0], o: [0, -0.41, 0], sw: 1, c: 'pants', leg: 1 },
  { s: [0.2, 0.82, 0.22], p: [0.13, 0.82, 0], o: [0, -0.41, 0], sw: -1, c: 'pants', leg: 1 },
  { s: [0.15, 0.6, 0.18], p: [-0.33, 1.4, 0], o: [0, -0.3, 0], sw: -1, c: 'shirt' },
  { s: [0.15, 0.6, 0.18], p: [0.33, 1.4, 0], o: [0, -0.3, 0], sw: 1, c: 'shirt' },
];
export const LOOKS = {
  shirt: [0xcfb991, 0x151515, 0xf2f2ee, 0x8e6f3e, 0x555960, 0x9b2c2c, 0x2f4f8f, 0x3d6b4a],
  pants: [0x23262e, 0x3b4a66, 0x6b6456, 0x151515, 0x8a7a5c],
  skin: [0xf1c9a5, 0xd9a47a, 0xb07b55, 0x7d5236, 0x54372a],
  hair: [0x1b1512, 0x4a2f1c, 0x8a6a3c, 0xd9c08a, 0x7a2e1e, 0x9a9a9a],
};
const box = new THREE.BoxGeometry(1, 1, 1);
const M = new THREE.Matrix4(), A = new THREE.Matrix4(), X = new THREE.Vector3(), col = new THREE.Color();

export class Characters {
  constructor(scene, capacity, shadows) {
    this.capacity = capacity;
    this.meshes = PARTS.map(() => {
      const m = new THREE.InstancedMesh(box, new THREE.MeshLambertMaterial(), capacity);
      m.count = 0; m.frustumCulled = false; m.castShadow = !!shadows; scene.add(m); return m;
    });
  }
  setCount(n) { for (const m of this.meshes) m.count = n; }
  setLook(i, look) {
    PARTS.forEach((part, k) => { this.meshes[k].setColorAt(i, col.setHex(look[part.c])); this.meshes[k].instanceColor.needsUpdate = true; });
  }
  // phase drives the stride, amp is 0 standing .. 1 running; riding sits the figure on a bike
  pose(i, x, y, z, yaw, phase, amp, riding) {
    const swing = Math.sin(phase) * 0.85 * amp, bob = riding ? 0.18 : Math.abs(Math.cos(phase)) * 0.05 * amp;
    PARTS.forEach((part, k) => {
      let ang = swing * part.sw;
      if (riding) ang = part.leg ? 0.55 + Math.sin(phase + (part.sw > 0 ? 0 : Math.PI)) * 0.4 : part.sw ? 1.0 : -0.18; // +x rotation swings limbs forward (-z)
      M.makeTranslation(x, y + bob, z); M.multiply(A.makeRotationY(yaw));
      M.multiply(A.makeTranslation(part.p[0], part.p[1], part.p[2] + (riding ? 0.3 : 0))); // riders sit over the seat, behind the bike's centre
      if (ang) M.multiply(A.makeRotationX(ang));
      M.multiply(A.makeTranslation(part.o[0], part.o[1], part.o[2])); M.scale(X.set(part.s[0], part.s[1], part.s[2]));
      this.meshes[k].setMatrixAt(i, M);
    });
  }
  commit() { for (const m of this.meshes) m.instanceMatrix.needsUpdate = true; }
}

export function makeBike() {
  const g = new THREE.Group(), dark = new THREE.MeshLambertMaterial({ color: 0x18181a }), frame = new THREE.MeshLambertMaterial({ color: 0xcfb991 });
  const wheel = new THREE.TorusGeometry(0.34, 0.035, 6, 18).rotateY(Math.PI / 2);
  const w1 = new THREE.Mesh(wheel, dark), w2 = new THREE.Mesh(wheel, dark); w1.position.set(0, 0.37, -0.56); w2.position.set(0, 0.37, 0.56);
  const bar = (len, y, z, rx, mat = frame) => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, len), mat); m.position.set(0, y, z); m.rotation.x = rx; return m; };
  const handle = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.04, 0.04), dark); handle.position.set(0, 1.0, -0.42);
  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.05, 0.3), dark); seat.position.set(0, 0.95, 0.3);
  g.add(w1, w2, bar(0.95, 0.72, -0.05, 0), bar(0.75, 0.68, -0.48, 1.15), bar(0.7, 0.62, 0.38, -1.0), bar(0.62, 0.52, 0.12, 0.75), handle, seat);
  g.traverse(o => { o.castShadow = true; });
  return g;
}

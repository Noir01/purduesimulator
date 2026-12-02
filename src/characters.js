import * as THREE from 'three';

export const BIKE_LIFT = 0.06;

// Blocky people drawn as instanced boxes; one pool serves NPCs, another remote players, another the local player.
const PARTS = [ // size, pivot (from the feet), centre offset from pivot, swing sign, colour slot
  { s: [0.5, 0.62, 0.28], p: [0, 1.12, 0], o: [0, 0, 0], sw: 0, c: 'shirt', lean: 1 },
  { s: [0.3, 0.3, 0.3], p: [0, 1.6, 0], o: [0, 0, 0], sw: 0, c: 'skin', lean: 1 },
  { s: [0.33, 0.16, 0.33], p: [0, 1.77, 0.01], o: [0, 0, 0], sw: 0, c: 'hair', lean: 1 },
  { s: [0.2, 0.42, 0.22], p: [-0.13, 0.82, 0], o: [0, -0.21, 0], sw: 1, c: 'pants', leg: 'thigh' },
  { s: [0.2, 0.42, 0.22], p: [0.13, 0.82, 0], o: [0, -0.21, 0], sw: -1, c: 'pants', leg: 'thigh' },
  { s: [0.17, 0.42, 0.2], p: [-0.13, 0.82, 0], o: [0, -0.21, 0], sw: 1, c: 'pants', leg: 'shin' },
  { s: [0.17, 0.42, 0.2], p: [0.13, 0.82, 0], o: [0, -0.21, 0], sw: -1, c: 'pants', leg: 'shin' },
  { s: [0.15, 0.6, 0.18], p: [-0.33, 1.4, 0], o: [0, -0.3, 0], sw: -1, c: 'shirt', arm: 1 },
  { s: [0.15, 0.6, 0.18], p: [0.33, 1.4, 0], o: [0, -0.3, 0], sw: 1, c: 'shirt', arm: 1 },
];
export const LOOKS = {
  shirt: [0xcfb991, 0x151515, 0xf2f2ee, 0x8e6f3e, 0x555960, 0x9b2c2c, 0x2f4f8f, 0x3d6b4a],
  pants: [0x23262e, 0x3b4a66, 0x6b6456, 0x151515, 0x8a7a5c],
  skin: [0xf1c9a5, 0xd9a47a, 0xb07b55, 0x7d5236, 0x54372a],
  hair: [0x1b1512, 0x4a2f1c, 0x8a6a3c, 0xd9c08a, 0x7a2e1e, 0x9a9a9a],
};
const box = new THREE.BoxGeometry(1, 1, 1);
const M = new THREE.Matrix4(), A = new THREE.Matrix4(), X = new THREE.Vector3(), col = new THREE.Color();
const Q = new THREE.Quaternion(), V1 = new THREE.Vector3(), V2 = new THREE.Vector3();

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
    const swing = Math.sin(phase) * 0.85 * amp, bob = riding ? 0 : Math.abs(Math.cos(phase)) * 0.05 * amp;
    const riderY = riding ? 0.15 + BIKE_LIFT : 0, riderZ = riding ? 0.3 : 0, legAngles = new Map();
    if (riding) for (const sw of [1, -1]) {
      const pedalPhase = phase + (sw > 0 ? 0 : Math.PI);
      const hipY = 0.97 + BIKE_LIFT, hipZ = 0.3, pedalY = 0.32 + BIKE_LIFT + 0.17 * Math.cos(pedalPhase), pedalZ = 0.08 - 0.17 * Math.sin(pedalPhase);
      const dy = pedalY - hipY, dz = pedalZ - hipZ, distance = Math.hypot(dy, dz), reach = Math.min(0.84, distance);
      const targetY = hipY + dy / distance * reach, targetZ = hipZ + dz / distance * reach;
      const bend = Math.sqrt(Math.max(0, 0.42 * 0.42 - reach * reach / 4));
      const kneeY = hipY + (targetY - hipY) / 2 - (targetZ - hipZ) / reach * bend;
      const kneeZ = hipZ + (targetZ - hipZ) / 2 + (targetY - hipY) / reach * bend;
      const thigh = Math.atan2(-(kneeZ - hipZ), -(kneeY - hipY));
      const shin = Math.atan2(-(targetZ - kneeZ), -(targetY - kneeY)) - thigh;
      legAngles.set(sw, { thigh, shin });
    }
    PARTS.forEach((part, k) => {
      M.makeTranslation(x, y + bob, z); M.multiply(A.makeRotationY(yaw));
      if (riding) M.multiply(A.makeTranslation(0, riderY, riderZ));
      if (part.leg) {
        const angles = legAngles.get(part.sw), ang = riding ? angles.thigh : swing * part.sw;
        M.multiply(A.makeTranslation(part.p[0], part.p[1], part.p[2]));
        if (ang) M.multiply(A.makeRotationX(ang));
        if (part.leg === 'shin') {
          M.multiply(A.makeTranslation(0, -0.42, 0));
          if (riding && angles.shin) M.multiply(A.makeRotationX(angles.shin));
        }
        M.multiply(A.makeTranslation(part.o[0], part.o[1], part.o[2]));
        M.scale(X.set(part.s[0], part.s[1], part.s[2]));
      } else if (riding && part.arm) {
        const lean = -0.4, dy = part.p[1] - 0.82, dz = part.p[2];
        const shoulderY = 0.97 + BIKE_LIFT + dy * Math.cos(lean) - dz * Math.sin(lean);
        const shoulderZ = 0.3 + dy * Math.sin(lean) + dz * Math.cos(lean);
        const gripX = part.p[0] < 0 ? -0.3 : 0.3, gripY = 1.05 + BIKE_LIFT, gripZ = -0.36;
        V1.set(gripX - part.p[0], gripY - shoulderY, gripZ - shoulderZ);
        const distance = V1.length(); V1.normalize();
        M.multiply(A.makeTranslation(part.p[0], shoulderY - riderY, shoulderZ - riderZ));
        M.multiply(A.makeRotationFromQuaternion(Q.setFromUnitVectors(V2.set(0, -1, 0), V1)));
        M.multiply(A.makeTranslation(0, -distance / 2, 0));
        M.scale(X.set(part.s[0], distance, part.s[2]));
      } else {
        if (riding && part.lean) {
          M.multiply(A.makeTranslation(0, 0.82, 0));
          M.multiply(A.makeRotationX(-0.4));
          M.multiply(A.makeTranslation(0, -0.82, 0));
        }
        M.multiply(A.makeTranslation(part.p[0], part.p[1], part.p[2]));
        const ang = riding ? 0 : swing * part.sw;
        if (ang) M.multiply(A.makeRotationX(ang));
        M.multiply(A.makeTranslation(part.o[0], part.o[1], part.o[2]));
        M.scale(X.set(part.s[0], part.s[1], part.s[2]));
      }
      this.meshes[k].setMatrixAt(i, M);
    });
  }
  commit() { for (const m of this.meshes) m.instanceMatrix.needsUpdate = true; }
}

export function makeBike() {
  const g = new THREE.Group(), frameRoot = new THREE.Group();
  frameRoot.position.y = BIKE_LIFT;
  g.add(frameRoot);
  const frame = new THREE.MeshLambertMaterial({ color: 0xcfb991 });
  const dark = new THREE.MeshLambertMaterial({ color: 0x18181a });
  const rubber = new THREE.MeshLambertMaterial({ color: 0x111112 });
  const alloy = new THREE.MeshLambertMaterial({ color: 0x969a9d });
  const tubeGeometries = new Map(), up = new THREE.Vector3(0, 1, 0), direction = new THREE.Vector3();
  const tube = (a, b, radius, mat) => {
    let geometry = tubeGeometries.get(radius);
    if (!geometry) { geometry = new THREE.CylinderGeometry(radius, radius, 1, 6); tubeGeometries.set(radius, geometry); }
    direction.subVectors(b, a);
    const mesh = new THREE.Mesh(geometry, mat);
    mesh.position.copy(a).add(b).multiplyScalar(0.5);
    mesh.quaternion.setFromUnitVectors(up, direction.normalize());
    mesh.scale.y = a.distanceTo(b);
    frameRoot.add(mesh);
    return mesh;
  };
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const BB = V(0, 0.32, 0.08), S = V(0, 0.88, 0.28), H1 = V(0, 0.92, -0.38), H2 = V(0, 0.74, -0.43);
  const R = V(0, 0.35, 0.55), F = V(0, 0.35, -0.55);
  tube(S, H1, 0.03, frame); tube(BB, H2, 0.03, frame); tube(BB, S, 0.03, frame); tube(H2, H1, 0.03, frame);
  for (const x of [-0.05, 0.05]) {
    tube(V(x, BB.y, BB.z), V(x, R.y, R.z), 0.025, frame);
    tube(V(x, S.y, S.z), V(x, R.y, R.z), 0.025, frame);
  }
  for (const x of [-0.04, 0.04]) tube(V(x, H2.y, H2.z), V(x, F.y, F.z), 0.025, frame);

  const tire = new THREE.TorusGeometry(0.33, 0.045, 8, 28).rotateY(Math.PI / 2);
  const rim = new THREE.TorusGeometry(0.30, 0.015, 6, 24).rotateY(Math.PI / 2);
  for (const centerZ of [-0.55, 0.55]) {
    for (const [geometry, material] of [[tire, rubber], [rim, alloy]]) {
      const wheel = new THREE.Mesh(geometry, material); wheel.position.set(0, 0.35, centerZ); frameRoot.add(wheel);
    }
    tube(V(-0.06, 0.35, centerZ), V(0.06, 0.35, centerZ), 0.035, alloy);
    for (let i = 0; i < 6; i++) {
      const a = i * Math.PI / 3, x = i % 2 ? 0.035 : -0.035;
      tube(V(x, 0.35, centerZ), V(x, 0.35 + Math.cos(a) * 0.30, centerZ + Math.sin(a) * 0.30), 0.006, alloy);
    }
  }
  tube(S, V(0, 0.95, 0.30), 0.025, frame);
  const saddle = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.06, 0.27), dark); saddle.position.set(0, 0.95, 0.30); frameRoot.add(saddle);
  const handle = V(0, 1.05, -0.36);
  tube(H1, handle, 0.025, frame);
  tube(V(-0.3, handle.y, handle.z), V(0.3, handle.y, handle.z), 0.018, dark);
  tube(V(-0.3, handle.y, handle.z), V(-0.23, handle.y, handle.z), 0.023, rubber);
  tube(V(0.23, handle.y, handle.z), V(0.3, handle.y, handle.z), 0.023, rubber);
  const chainring = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.035, 16).rotateZ(Math.PI / 2), alloy);
  chainring.position.set(0.07, BB.y, BB.z); frameRoot.add(chainring);
  const crank = new THREE.Group(); crank.position.copy(BB);
  const arm = new THREE.CylinderGeometry(0.018, 0.018, 0.17, 6), pedal = new THREE.BoxGeometry(0.14, 0.04, 0.08);
  for (const [x, sign] of [[-0.11, 1], [0.11, -1]]) {
    const crankArm = new THREE.Mesh(arm, frame); crankArm.position.set(x, sign * 0.085, 0); crank.add(crankArm);
    const foot = new THREE.Mesh(pedal, dark); foot.position.set(x, sign * 0.17, 0); crank.add(foot);
  }
  g.userData.crank = crank; frameRoot.add(crank);
  g.traverse(o => { if (o.isMesh) o.castShadow = true; });
  return g;
}

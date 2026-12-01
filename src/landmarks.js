import * as THREE from 'three';

// Hand-built Purdue landmarks placed on top of the OpenStreetMap base.
const LAT0 = 40.42728, LON0 = -86.91407, KX = Math.cos(LAT0 * Math.PI / 180) * 111320, KZ = 110574;
const xz = (lat, lon) => [(lon - LON0) * KX, -(lat - LAT0) * KZ];
const lam = (color, extra) => new THREE.MeshLambertMaterial({ color, ...extra });
const BRICK = lam(0x8f4e38), STONE = lam(0xcfc4ad), BRONZE = lam(0x6b4a2a), DARK = lam(0x1d1d20), CONCRETE = lam(0xbdb6a8), GOLD = lam(0xcfb991);

function mesh(geo, mat, x, y, z, parent) { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; parent.add(m); return m; }
const boxAt = (w, h, d, mat, x, y, z, parent) => mesh(new THREE.BoxGeometry(w, h, d), mat, x, y + h / 2, z, parent);

function clockTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
  g.fillStyle = '#f4efe2'; g.beginPath(); g.arc(128, 128, 124, 0, 7); g.fill();
  g.strokeStyle = '#1a1a1a'; g.lineWidth = 10; g.beginPath(); g.arc(128, 128, 118, 0, 7); g.stroke();
  for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; g.lineWidth = i % 3 ? 5 : 10; g.beginPath(); g.moveTo(128 + Math.sin(a) * 92, 128 - Math.cos(a) * 92); g.lineTo(128 + Math.sin(a) * 110, 128 - Math.cos(a) * 110); g.stroke(); }
  return c;
}

function bellTower(g, x, z, state) {
  const t = new THREE.Group(); t.position.set(x, 0, z); g.add(t);
  boxAt(8.4, 4, 8.4, STONE, 0, 0, 0, t);
  boxAt(6.6, 30, 6.6, BRICK, 0, 4, 0, t);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) boxAt(0.9, 30, 0.9, STONE, sx * 3.1, 4, sz * 3.1, t);
  for (const y of [14, 24]) boxAt(6.9, 0.5, 6.9, STONE, 0, y, 0, t);
  boxAt(7.4, 6.4, 7.4, STONE, 0, 34, 0, t);
  boxAt(6.2, 4, 6.2, BRICK, 0, 40.4, 0, t);
  for (let i = 0; i < 4; i++) { // belfry openings and clock faces on each side
    const a = i * Math.PI / 2, s = Math.sin(a), c = Math.cos(a);
    const o = boxAt(2.2, 2.8, 0.2, DARK, s * 3.06, 40.9, c * 3.06, t); o.rotation.y = a;
    const tex = new THREE.CanvasTexture(clockTexture()); tex.colorSpace = THREE.SRGBColorSpace;
    const mat = new THREE.MeshLambertMaterial({ map: tex, emissive: 0xffe2b0, emissiveMap: tex, emissiveIntensity: 0 });
    const face = mesh(new THREE.CircleGeometry(2.5, 32), mat, s * 3.73, 37.2, c * 3.73, t); face.rotation.y = a; face.castShadow = false;
    const hands = new THREE.Group(); hands.position.set(s * 3.78, 37.2, c * 3.78); hands.rotation.y = a; t.add(hands);
    const hr = new THREE.Mesh(new THREE.BoxGeometry(0.2, 1.3, 0.04).translate(0, 0.55, 0), DARK), mn = new THREE.Mesh(new THREE.BoxGeometry(0.13, 2.0, 0.04).translate(0, 0.9, 0), DARK);
    hands.add(hr, mn); state.clocks.push({ hr, mn, mat });
  }
  boxAt(7, 0.5, 7, STONE, 0, 44.4, 0, t);
  const roof = mesh(new THREE.ConeGeometry(4.6, 4.2, 4), lam(0x4e5a54), 0, 47, 0, t); roof.rotation.y = Math.PI / 4;
  mesh(new THREE.CylinderGeometry(0.05, 0.08, 2.4, 5), DARK, 0, 50, 0, t);
}

function fountain(g, x, z, state, fins) {
  const f = new THREE.Group(); f.position.set(x, 0, z); g.add(f);
  mesh(new THREE.CylinderGeometry(13, 13, 0.2, 40), CONCRETE, 0, 0.12, 0, f);
  mesh(new THREE.CylinderGeometry(5.5, 5.8, 0.5, 32), STONE, 0, 0.4, 0, f);
  mesh(new THREE.CylinderGeometry(5, 5, 0.1, 32), lam(0x5f9cc4), 0, 0.68, 0, f);
  if (fins) { // Engineering Fountain: four concrete fins sweeping up from a wide base, on a brick-paved plaza
    mesh(new THREE.RingGeometry(13, 19, 48).rotateX(-Math.PI / 2), lam(0xa8705a), 0, 0.13, 0, f).castShadow = false;
    const sh = new THREE.Shape(); sh.moveTo(0.9, 0); sh.lineTo(8.6, 0); sh.lineTo(8.6, 0.5);
    sh.bezierCurveTo(4.6, 1.2, 2.6, 4.5, 1.9, 11.6); sh.lineTo(1.25, 11.6); sh.bezierCurveTo(1.2, 7, 1.1, 3, 0.9, 0);
    const fg = new THREE.ExtrudeGeometry(sh, { depth: 1.1, bevelEnabled: false, curveSegments: 10 }).translate(0, 0, -0.55), white = lam(0xe2ddd0);
    for (let i = 0; i < 4; i++) { const fin = mesh(fg, white, 0, 0.6, 0, f); fin.rotation.y = i * Math.PI / 2 + Math.PI / 4; }
  }
  const n = 320, pos = new Float32Array(n * 3), seed = [];
  for (let i = 0; i < n; i++) seed.push([Math.random(), Math.random() * 6.283, 0.3 + Math.random() * 0.7]);
  const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const pts = new THREE.Points(pg, new THREE.PointsMaterial({ color: 0xe8f4ff, size: 0.28, transparent: true, opacity: 0.8, depthWrite: false })); pts.frustumCulled = false; f.add(pts);
  state.tick.push(time => {
    for (let i = 0; i < n; i++) {
      const [ph, ang, sp] = seed[i], t = (time * 0.55 + ph) % 1, r = t * 2.6 * sp;
      pos[3 * i] = Math.sin(ang) * r; pos[3 * i + 2] = Math.cos(ang) * r; pos[3 * i + 1] = 0.8 + 38 * t * (1 - t) * (0.6 + 0.4 * sp);
    }
    pg.attributes.position.needsUpdate = true;
  });
}

function statue(g, x, z, seated) {
  const s = new THREE.Group(); s.position.set(x, 0, z); g.add(s);
  boxAt(2.2, 0.9, 2.2, STONE, 0, 0, 0, s);
  const y = 0.9;
  if (seated) { boxAt(0.5, 0.5, 0.9, BRONZE, 0, y + 0.45, 0.25, s); boxAt(0.45, 0.5, 0.2, BRONZE, 0, y, 0.75, s); boxAt(0.55, 0.7, 0.32, BRONZE, 0, y + 0.9, -0.05, s); boxAt(0.32, 0.34, 0.32, BRONZE, 0, y + 1.62, -0.05, s); }
  else { boxAt(0.5, 0.95, 0.3, BRONZE, 0, y, 0, s); boxAt(0.62, 0.75, 0.34, BRONZE, 0, y + 0.95, 0, s); boxAt(0.34, 0.36, 0.34, BRONZE, 0, y + 1.72, 0, s); boxAt(0.16, 0.7, 0.2, BRONZE, -0.4, y + 1.0, 0, s); boxAt(0.16, 0.7, 0.2, BRONZE, 0.4, y + 1.0, 0, s); }
}

function blockP(g, x, z) {
  const s = new THREE.Group(); s.position.set(x, 0, z); g.add(s);
  boxAt(3, 0.5, 2, STONE, 0, 0, 0, s);
  boxAt(0.7, 3, 0.6, GOLD, -0.7, 0.5, 0, s); boxAt(1.5, 0.6, 0.6, GOLD, 0.4, 2.9, 0, s); boxAt(1.5, 0.6, 0.6, GOLD, 0.4, 1.7, 0, s); boxAt(0.6, 1.8, 0.6, GOLD, 0.95, 1.7, 0, s);
}

function stadium(g, world, outline) {
  let cx = 0, cz = 0; const n = outline.length / 2;
  for (let i = 0; i < n; i++) { cx += outline[2 * i]; cz += outline[2 * i + 1]; } cx /= n; cz /= n;
  const N = 180, rad = new Float32Array(N), H = 19, IN = 0.52, RIM = 0.96;
  for (let k = 0; k < N; k++) { // distance from the centre to the outline along each bearing
    const a = k / N * Math.PI * 2, dx = Math.sin(a), dz = Math.cos(a); let best = 0;
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n, ax = outline[2 * i] - cx, az = outline[2 * i + 1] - cz, ex = outline[2 * j] - cx - ax, ez = outline[2 * j + 1] - cz - az;
      const den = dx * ez - dz * ex; if (Math.abs(den) < 1e-9) continue;
      const t = (ax * ez - az * ex) / den, u = (ax * dz - az * dx) / den;
      if (t > 0 && u >= 0 && u <= 1) best = Math.max(best, t);
    }
    rad[k] = best || 60;
  }
  const P = [], C = [], col = new THREE.Color();
  const pt = (k, s, y) => { const a = (k % N) / N * Math.PI * 2, r = rad[k % N] * s; return [cx + Math.sin(a) * r, y, cz + Math.cos(a) * r]; };
  const quad = (a, b, c, d, hex) => { col.setHex(hex); for (const v of [a, b, c, a, c, d]) { P.push(...v); C.push(col.r, col.g, col.b); } };
  const tiers = 9;
  for (let k = 0; k < N; k++) {
    for (let t = 0; t < tiers; t++) {
      const s0 = IN + (RIM - IN) * t / tiers, s1 = IN + (RIM - IN) * (t + 1) / tiers, y0 = 0.4 + H * t / tiers, y1 = 0.4 + H * (t + 1) / tiers;
      quad(pt(k, s0, y0), pt(k + 1, s0, y0), pt(k + 1, s1, y1), pt(k, s1, y1), (t + (k >> 2)) % 5 === 0 ? 0xcfb991 : t % 2 ? 0x2c2c30 : 0x3a3a40);
    }
    quad(pt(k, RIM, H + 0.4), pt(k + 1, RIM, H + 0.4), pt(k + 1, 1, H + 0.4), pt(k, 1, H + 0.4), 0x9a9690);
    quad(pt(k, 1, 0), pt(k + 1, 1, 0), pt(k + 1, 1, H + 1.4), pt(k, 1, H + 1.4), 0x8f4e38);
    quad(pt(k, IN, 0), pt(k + 1, IN, 0), pt(k + 1, IN, 0.4), pt(k, IN, 0.4), 0x2c2c30);
    quad(pt(k, 0, 0.16), pt(k, IN, 0.16), pt(k + 1, IN, 0.16), pt(k, 0, 0.16), 0x4f7f45);
  }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, flatShading: true })); m.castShadow = m.receiveShadow = true; g.add(m);
  // field
  const c = document.createElement('canvas'); c.width = 256; c.height = 512; const x = c.getContext('2d');
  x.fillStyle = '#3f8a3c'; x.fillRect(0, 0, 256, 512); x.fillStyle = '#1b1b1b'; x.fillRect(0, 0, 256, 43); x.fillRect(0, 469, 256, 43);
  x.strokeStyle = '#fff'; x.lineWidth = 2; for (let i = 0; i <= 20; i++) { const y = 43 + i * 21.3; x.beginPath(); x.moveTo(0, y); x.lineTo(256, y); x.stroke(); }
  x.strokeRect(1, 1, 254, 510); x.fillStyle = '#cfb991'; x.font = 'bold 30px sans-serif'; x.textAlign = 'center'; x.fillText('PURDUE', 128, 32);
  x.save(); x.translate(128, 480); x.rotate(Math.PI); x.fillText('BOILERMAKERS', 0, -8, 240); x.restore();
  x.font = 'bold 64px sans-serif'; x.fillText('P', 128, 278);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  const field = mesh(new THREE.PlaneGeometry(49, 110).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ map: tex }), cx, 0.2, cz, g); field.castShadow = false;
  world.groundFns.push((px, pz) => {
    const dx = px - cx, dz = pz - cz, d = Math.hypot(dx, dz); if (d > 220) return 0;
    let a = Math.atan2(dx, dz); if (a < 0) a += Math.PI * 2;
    const s = d / rad[Math.floor(a / (Math.PI * 2) * N) % N];
    return s > IN && s < RIM + 0.03 ? 0.4 + H * Math.min(1, (s - IN) / (RIM - IN)) : 0;
  });
  return [cx, cz];
}

export function buildLandmarks(scene, world) {
  const g = new THREE.Group(); scene.add(g);
  const state = { clocks: [], tick: [], pois: [], fountains: [] };
  const B = name => world.data.buildings.find(b => b.n && b.n.startsWith(name));
  const poi = (n, x, z, r = 14) => state.pois.push({ n, x, z, r });

  const bt = B('Purdue Bell Tower'); if (bt) { bellTower(g, bt.cx, bt.cz, state); poi('Purdue Bell Tower · 160 feet, 1995', bt.cx, bt.cz, 22); }
  const ef = xz(40.42861, -86.91389); const fount = (n, x, z) => { fountain(g, x, z, state, n.startsWith('Engineering')); poi(n, x, z, 16); state.fountains.push({ n: n.split(' · ')[0], x, z }); };
  fount('Engineering Fountain · 1989', ef[0], ef[1]);
  { const [x, z] = xz(40.42551, -86.91582); if (!world.buildingAt(x, z)) fount('Loeb Fountain · Founders Park', x, z); }
  const arms = xz(40.43052, -86.91478); statue(g, arms[0], arms[1], true); poi('Neil Armstrong statue', arms[0], arms[1], 10);
  for (const p of world.data.pois) {
    if (p.n === 'John Purdue Statue') { statue(g, p.x, p.z, false); poi(p.n, p.x, p.z, 10); }
    else if (p.n === 'Unfinished Block P') { blockP(g, p.x, p.z); poi(p.n, p.x, p.z, 10); }
    else if (p.k === 'fountain') fount(p.n, p.x, p.z);
  }
  if (world.data.stadium) { const [x, z] = stadium(g, world, world.data.stadium); poi('Ross–Ade Stadium · home of Boilermaker football', x, z, 150); }
  const mk = B('Mackey Arena');
  if (mk) {
    const r = Math.min(mk.bb[2] - mk.bb[0], mk.bb[3] - mk.bb[1]) / 2 * 0.97;
    const dome = mesh(new THREE.SphereGeometry(r, 32, 8, 0, Math.PI * 2, 0, Math.PI / 2), lam(0xd9d6cf), mk.cx, mk.h - 0.2, mk.cz, g); dome.scale.y = 0.3;
  }
  state.update = (time, hour, night) => {
    for (const f of state.tick) f(time);
    for (const c of state.clocks) { c.hr.rotation.z = -(hour % 12) / 12 * Math.PI * 2; c.mn.rotation.z = -(hour % 1) * Math.PI * 2; c.mat.emissiveIntensity = night * 0.9; }
  };
  return state;
}

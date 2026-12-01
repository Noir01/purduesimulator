import * as THREE from 'three';
import { styleFor, CAMPUS } from './styles.js';

// Everything static about the campus: ground, landuse, roads, buildings, trees, lamps, plus the spatial queries
// (collision, names, ground height) the rest of the game asks for.

const BRICK = [0x8a4a36, 0x96553c, 0x7d4332, 0xa0603f, 0x8f5038, 0x84463a, 0x9a5a44, 0xb7a78c];
const HOUSE = [0xe8e2d4, 0xd9cdb4, 0xb9c0c4, 0x9a6a4e, 0xcfd3c8, 0xa9b4a0, 0xc9b79c, 0x8d98a6];
const BLOCK = [0xa8a29a, 0xbcae96, 0x8e5a44, 0x9aa0a6, 0xc4b8a4, 0x7f8388];
const ROOF = [0x4a4a50, 0x55504c, 0x3f4348, 0x5a5550];
const HROOF = [0x4e4640, 0x5c4a40, 0x44484e, 0x6a5348];
const AREA = {
  grass: [0x6f9150, 0.03], scrub: [0x587a44, 0.05], wood: [0x4c6e3c, 0.04], parking: [0x53545a, 0.06], pitch: [0x5fa052, 0.07],
  track: [0xa5553f, 0.065], sand: [0xd8c79a, 0.075], water: [0x4f87b5, 0.08],
};
const ROAD = [[0x3c3d44, 0.1], [0xcbbfaa, 0.14], [0xb3a894, 0.12], [0x5a5048, 0.11]];

function hash(i) { let x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }

class Geo { // growing position/colour(/uv) buffers that become one merged mesh
  constructor(uv) { this.p = []; this.c = []; this.n = []; this.uv = uv ? [] : null; }
  tri(a, b, c, col, n) {
    this.p.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2]);
    for (let i = 0; i < 3; i++) { this.c.push(col.r, col.g, col.b); this.n.push(n[0], n[1], n[2]); }
  }
  build() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3));
    if (this.uv) g.setAttribute('uv', new THREE.Float32BufferAttribute(this.uv, 2));
    return g;
  }
}

const toV2 = p => { const o = []; for (let i = 0; i < p.length; i += 2) o.push(new THREE.Vector2(p[i], p[i + 1])); return o; };
const UP = [0, 1, 0];

function fillPoly(geo, pts, holes, y, col) {
  const c = toV2(pts), hs = (holes || []).map(toV2);
  const all = c.concat(...hs);
  for (const f of THREE.ShapeUtils.triangulateShape(c, hs)) {
    const [a, b, d] = f.map(i => [all[i].x, y, all[i].y]);
    // wind so the face looks up
    if ((b[0] - a[0]) * (d[2] - a[2]) - (b[2] - a[2]) * (d[0] - a[0]) > 0) geo.tri(a, d, b, col, UP); else geo.tri(a, b, d, col, UP);
    if (geo.uv) geo.uv.push(0, -1, 0, -1, 0, -1);
  }
}

export function pointInPoly(p, x, z) {
  let inside = false;
  for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) {
    const xi = p[i], zi = p[i + 1], xj = p[j], zj = p[j + 1];
    if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) inside = !inside;
  }
  return inside;
}

export async function loadWorld(onProgress) {
  const [res, treeData] = await Promise.all([
    fetch('data/world.json'),
    fetch('data/trees.json').then(r => r.ok ? r.json() : null).catch(() => null),
  ]);
  const total = +res.headers.get('content-length') || 0;
  let data;
  if (res.body && total) {
    const reader = res.body.getReader(); const chunks = []; let got = 0;
    for (;;) { const { done, value } = await reader.read(); if (done) break; chunks.push(value); got += value.length; onProgress?.(Math.min(1, got / total)); }
    data = JSON.parse(await new Blob(chunks).text());
  } else data = await res.json();
  onProgress?.(1);
  const m = a => { for (let i = 0; i < a.length; i++) a[i] /= 10; return a; };
  const treeValues = Array.isArray(treeData?.t) ? treeData.t : [];
  data.treeInstances = treeValues.slice(0, Math.floor(treeValues.length / 5) * 5);
  for (let i = 0; i < data.treeInstances.length; i += 5) {
    data.treeInstances[i] /= 10;
    data.treeInstances[i + 1] /= 10;
    data.treeInstances[i + 2] /= 10;
    data.treeInstances[i + 3] /= 10;
  }
  for (const b of data.buildings) { m(b.p); b.i?.forEach(m); }
  for (const r of data.roads) m(r.p);
  for (const a of data.areas) m(a.p);
  m(data.trees); if (data.stadium) m(data.stadium);
  return data;
}

export function buildWorld(data, scene, uNight) {
  const col = new THREE.Color();
  const world = { data, group: new THREE.Group(), lampGlow: null, lampBulb: null };
  scene.add(world.group);
  const add = (geo, mat, cast, recv) => { const mesh = new THREE.Mesh(geo, mat); mesh.castShadow = !!cast; mesh.receiveShadow = !!recv; mesh.matrixAutoUpdate = false; world.group.add(mesh); return mesh; };

  // ---- ground and landuse
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(9000, 9000), new THREE.MeshLambertMaterial({ color: 0x64844a }));
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; world.group.add(ground);
  const flatGeo = new Geo();
  for (const a of data.areas) {
    const k = AREA[a.k]; if (!k) continue;
    col.setHex(k[0]).offsetHSL(0, 0, (hash(a.p[0] * 3.1 + a.p[1]) - 0.5) * 0.04);
    fillPoly(flatGeo, a.p, null, k[1], col);
  }

  // ---- roads and paths
  for (const r of data.roads) {
    const p = r.p, n = p.length / 2; if (n < 2) continue;
    const [hex, y] = ROAD[r.k]; col.setHex(hex);
    const hw = r.w / 2, L = [], R = [];
    for (let i = 0; i < n; i++) {
      let nx = 0, nz = 0, cnt = 0;
      for (const j of [i - 1, i]) {
        if (j < 0 || j >= n - 1) continue;
        const dx = p[2 * j + 2] - p[2 * j], dz = p[2 * j + 3] - p[2 * j + 1], l = Math.hypot(dx, dz) || 1;
        nx += -dz / l; nz += dx / l; cnt++;
      }
      const l = Math.hypot(nx, nz) || 1, k = hw / Math.max(0.5, l / cnt); nx = nx / l * k; nz = nz / l * k;
      L.push([p[2 * i] + nx, y, p[2 * i + 1] + nz]); R.push([p[2 * i] - nx, y, p[2 * i + 1] - nz]);
    }
    for (let i = 0; i < n - 1; i++) { flatGeo.tri(L[i], L[i + 1], R[i], col, UP); flatGeo.tri(R[i], L[i + 1], R[i + 1], col, UP); }
  }
  add(flatGeo.build(), new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), false, true);

  // ---- buildings
  const bg = new Geo(true), wallCol = new THREE.Color(), roofCol = new THREE.Color(), trimCol = new THREE.Color();
  bg.st = [];
  const skip = new Set(['Purdue Bell Tower']);
  const NOWIN = [0, -1, 0, -1, 0, -1, 0, -1, 0, -1, 0, -1];
  data.buildings.forEach((b, bi) => {
    if (skip.has(b.n)) return;
    const h1 = hash(bi + 1), h2 = hash(bi * 7 + 3);
    const pal = b.k === 1 ? HOUSE : b.k === 2 ? BLOCK : BRICK;
    // named brick buildings get the campus look (limestone base and cornice); styles.js refines individual ones
    const st = styleFor(b) || (b.k === 0 && b.n && b.h > 7 ? CAMPUS : null);
    if (st?.h) b.h = st.h;
    wallCol.setHex(st?.wall ?? pal[Math.floor(h1 * pal.length)]).offsetHSL(0, 0, st?.wall ? 0 : (h2 - 0.5) * 0.05);
    roofCol.setHex(st?.roof ?? (b.k === 1 ? HROOF : ROOF)[Math.floor(h2 * 4)]);
    if (st) trimCol.setHex(st.trim);
    const base = st ? Math.min(st.base, b.h * 0.3) : 0, top = st ? Math.min(st.top, b.h * 0.2) : 0;
    const floors = st?.floors ?? Math.max(1, Math.round((b.h - base - top) / (st?.fh ?? 3.7))), seed = Math.floor(h1 * 400) * 16;
    const bay = st?.bay ?? 3.3, wk = st?.win ?? 0, pil = st?.pil ? 1 : 0;
    const pitched = b.k === 1 && !b.i && b.p.length <= 24;
    const quad = (x0, z0, x1, z1, y0, y1, col, nor, uv) => {
      if (y1 - y0 < 0.01) return;
      const a = [x0, y0, z0], c = [x1, y0, z1], d = [x1, y1, z1], e = [x0, y1, z0];
      bg.tri(a, c, d, col, nor); bg.tri(a, d, e, col, nor); bg.uv.push(...uv);
      for (let k = 0; k < 6; k++) bg.st.push(wk, pil);
    };
    for (const ring of [b.p, ...(b.i || [])]) {
      const n = ring.length / 2;
      for (let i = 0; i < n; i++) {
        const j = (i + 1) % n, x0 = ring[2 * i], z0 = ring[2 * i + 1], x1 = ring[2 * j], z1 = ring[2 * j + 1];
        const len = Math.hypot(x1 - x0, z1 - z0); if (len < 0.05) continue;
        const nor = [-(z1 - z0) / len, 0, (x1 - x0) / len];
        const cols = Math.round(len / bay), u0 = seed + i * 16, u1 = u0 + cols;
        quad(x0, z0, x1, z1, 0, base, trimCol, nor, NOWIN);
        quad(x0, z0, x1, z1, base, b.h - top, wallCol, nor, cols < 1 || b.h < 3 ? NOWIN : [u0, 0, u1, 0, u1, floors, u0, 0, u1, floors, u0, floors]);
        quad(x0, z0, x1, z1, b.h - top, b.h, trimCol, nor, NOWIN);
      }
    }
    if (pitched) { // hip roof: shrink the outline towards the centroid and lift it
      let cx = 0, cz = 0; const n = b.p.length / 2;
      for (let i = 0; i < n; i++) { cx += b.p[2 * i]; cz += b.p[2 * i + 1]; } cx /= n; cz /= n;
      const top = [], rise = 2.4, s = 0.35;
      for (let i = 0; i < n; i++) top.push(cx + (b.p[2 * i] - cx) * s, cz + (b.p[2 * i + 1] - cz) * s);
      for (let i = 0; i < n; i++) {
        const j = (i + 1) % n;
        const a = [b.p[2 * i], b.h, b.p[2 * i + 1]], c = [b.p[2 * j], b.h, b.p[2 * j + 1]], d = [top[2 * j], b.h + rise, top[2 * j + 1]], e = [top[2 * i], b.h + rise, top[2 * i + 1]];
        const ux = c[0] - a[0], uz = c[2] - a[2], vx = e[0] - a[0], vy = rise, vz = e[2] - a[2];
        let nn = [-uz * vy, uz * vx - ux * vz, ux * vy];
        const l = Math.hypot(...nn) || 1; nn = nn.map(v => v / l);
        bg.tri(a, c, d, roofCol, nn); bg.tri(a, d, e, roofCol, nn); bg.uv.push(...NOWIN);
      }
      fillPoly(bg, top, null, b.h + rise, roofCol);
    } else if (st?.tile && !b.i) {
      // hipped clay-tile roof: slope in from the eaves to a flat top
      const r = []; for (let i = 0; i < b.p.length; i += 2) { const m = r.length; if (!m || Math.hypot(b.p[i] - r[m - 2], b.p[i + 1] - r[m - 1]) > 0.3) r.push(b.p[i], b.p[i + 1]); }
      let n = r.length / 2; if (Math.hypot(r[0] - r[2 * n - 2], r[1] - r[2 * n - 1]) < 0.3) { r.length -= 2; n--; }
      let area = 0; for (let i = 0; i < n; i++) { const j = (i + 1) % n; area += r[2 * i] * r[2 * j + 1] - r[2 * j] * r[2 * i + 1]; }
      const sg = area > 0 ? 1 : -1, inset = st.tile, rise = inset * 0.62, top = [];
      const en = i => { const j = (i + 1) % n, dx = r[2 * j] - r[2 * i], dz = r[2 * j + 1] - r[2 * i + 1], l = Math.hypot(dx, dz) || 1; return [-dz / l * sg, dx / l * sg]; };
      for (let i = 0; i < n; i++) {
        const a = en((i + n - 1) % n), c = en(i), k = inset / Math.max(0.45, 1 + a[0] * c[0] + a[1] * c[1]);
        top.push(r[2 * i] + (a[0] + c[0]) * k, r[2 * i + 1] + (a[1] + c[1]) * k);
      }
      for (let i = 0; i < n; i++) {
        const j = (i + 1) % n, e = en(i), nn = [-e[0] * 0.53, 0.85, -e[1] * 0.53];
        const a = [r[2 * i], b.h, r[2 * i + 1]], c = [r[2 * j], b.h, r[2 * j + 1]], d = [top[2 * j], b.h + rise, top[2 * j + 1]], f = [top[2 * i], b.h + rise, top[2 * i + 1]];
        bg.tri(a, c, d, roofCol, nn); bg.tri(a, d, f, roofCol, nn); bg.uv.push(...NOWIN);
      }
      try { fillPoly(bg, top, null, b.h + rise, roofCol); } catch { fillPoly(bg, b.p, null, b.h, roofCol); }
      b.h += rise; // players land on the raised roof deck
    } else fillPoly(bg, b.p, b.i, b.h, roofCol);
    while (bg.st.length < bg.uv.length) bg.st.push(0, 0); // roofs carry no window style
    if (st?.solid) b.h = st.solid; // hand-built volumes stand on a low footprint: collide up to their real height
  });
  const bmat = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
  bmat.defines = { USE_UV: '' };
  bmat.onBeforeCompile = sh => {
    sh.uniforms.uNight = uNight;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 aSt; varying vec2 vSt;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvSt = aSt;');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform float uNight; varying vec2 vSt;\nfloat h21(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}\nfloat bx(vec2 p, vec2 lo, vec2 hi){return step(lo.x,p.x)*step(p.x,hi.x)*step(lo.y,p.y)*step(p.y,hi.y);}\nvec3 winGlow = vec3(0.0);')
      .replace('#include <color_fragment>', `#include <color_fragment>
        vec2 wc = floor(vUv), wf = fract(vUv);
        float on = step(0.0, vUv.y), k = floor(vSt.x + 0.5);
        float fade = clamp(1.6 - max(fwidth(vUv.x), fwidth(vUv.y)) * 2.2, 0.0, 1.0);
        vec3 lime = vec3(0.70, 0.64, 0.50), glass = vec3(0.13, 0.17, 0.22);
        float win, sill = 0.0;
        if (k < 0.5) { win = bx(wf, vec2(0.2, 0.28), vec2(0.8, 0.8)); sill = bx(wf, vec2(0.16, 0.21), vec2(0.84, 0.28)); }
        else if (k < 1.5) { win = bx(wf, vec2(0.3, 0.14), vec2(0.7, 0.86)); sill = bx(wf, vec2(0.26, 0.07), vec2(0.74, 0.14)) + bx(wf, vec2(0.26, 0.86), vec2(0.74, 0.92)); }
        else if (k < 2.5) { win = bx(wf, vec2(-1.0, 0.36), vec2(2.0, 0.78)) * step(0.04, wf.x); }
        else if (k < 3.5) { win = bx(wf, vec2(0.03, 0.03), vec2(0.97, 0.97)); glass = vec3(0.24, 0.36, 0.46); }
        else { win = max(bx(wf, vec2(0.26, 0.16), vec2(0.74, 0.62)), step(length((wf - vec2(0.5, 0.62)) * vec2(1.0, 0.75)), 0.24) * step(0.62, wf.y)); sill = bx(wf, vec2(0.22, 0.09), vec2(0.78, 0.16)); }
        float pil = step(0.5, vSt.y) * (1.0 - step(0.09, wf.x) * step(wf.x, 0.91));
        win *= on * fade * (1.0 - pil);
        diffuseColor.rgb = mix(diffuseColor.rgb, lime, clamp(sill + pil, 0.0, 1.0) * on * fade);
        diffuseColor.rgb = mix(diffuseColor.rgb, glass, win * 0.92);
        float lit = step(0.5, h21(wc));
        winGlow = win * lit * uNight * vec3(1.0, 0.74, 0.4) * (0.7 + 0.6 * h21(wc + 7.0));`)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += winGlow;');
  };
  const bgeo = bg.build(); bgeo.setAttribute('aSt', new THREE.Float32BufferAttribute(bg.st, 2));
  add(bgeo, bmat, true, true);

  // ---- collision grid
  const CELL = 24, grid = new Map();
  const key = (cx, cz) => cx * 4096 + cz;
  data.buildings.forEach((b, bi) => {
    let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9;
    for (let i = 0; i < b.p.length; i += 2) { x0 = Math.min(x0, b.p[i]); x1 = Math.max(x1, b.p[i]); z0 = Math.min(z0, b.p[i + 1]); z1 = Math.max(z1, b.p[i + 1]); }
    b.bb = [x0, z0, x1, z1]; b.cx = (x0 + x1) / 2; b.cz = (z0 + z1) / 2;
    for (let cx = Math.floor(x0 / CELL); cx <= Math.floor(x1 / CELL); cx++) for (let cz = Math.floor(z0 / CELL); cz <= Math.floor(z1 / CELL); cz++) {
      const k = key(cx, cz); if (!grid.has(k)) grid.set(k, []); grid.get(k).push(bi);
    }
  });
  const TREE_CELL = 8, treeGrid = new Map();
  for (let i = 0; i + 4 < (data.treeInstances || []).length; i += 5) {
    const kind = data.treeInstances[i + 4];
    if (kind !== 0 && kind !== 1) continue;
    const tree = {
      x: data.treeInstances[i],
      z: data.treeInstances[i + 1],
      r: Math.min(0.6, 0.25 + 0.04 * data.treeInstances[i + 2]),
      h: data.treeInstances[i + 3] * (kind === 1 ? 1 : 0.42),
    };
    const k = key(Math.floor(tree.x / TREE_CELL), Math.floor(tree.z / TREE_CELL));
    if (!treeGrid.has(k)) treeGrid.set(k, []);
    treeGrid.get(k).push(tree);
  }
  const near = (x, z, r, out) => {
    out.length = 0;
    for (let cx = Math.floor((x - r) / CELL); cx <= Math.floor((x + r) / CELL); cx++) for (let cz = Math.floor((z - r) / CELL); cz <= Math.floor((z + r) / CELL); cz++) {
      const l = grid.get(key(cx, cz)); if (l) for (const bi of l) if (!out.includes(bi)) out.push(bi);
    }
    return out;
  };
  const tmp = [];
  const inBuilding = b => (x, z) => pointInPoly(b.p, x, z) && !(b.i && b.i.some(h => pointInPoly(h, x, z)));
  world.buildingAt = (x, z) => { for (const bi of near(x, z, 0.1, tmp)) { const b = data.buildings[bi]; if (inBuilding(b)(x, z)) return b; } return null; };
  // nearest point on a building's outline: [dist, px, pz]
  const nearestEdge = (b, x, z) => {
    let best = 1e9, bx = 0, bz = 0;
    for (const ring of [b.p, ...(b.i || [])]) for (let i = 0, n = ring.length; i < n; i += 2) {
      const j = (i + 2) % n, ax = ring[i], az = ring[i + 1], dx = ring[j] - ax, dz = ring[j + 1] - az;
      const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1)));
      const px = ax + dx * t, pz = az + dz * t, d = Math.hypot(x - px, z - pz);
      if (d < best) { best = d; bx = px; bz = pz; }
    }
    return [best, bx, bz];
  };
  const cl = [];
  // Collision is the OpenStreetMap footprint extruded to one height (b.h) per building. Geometry from src/buildings/*.js
  // is visual only, so open space inside a footprint (canopies, arcades) is solid. See src/buildings/README.md.
  world.collide = (pos, r, y = 0) => { // push a circle out of walls and trunks, in place
    for (let it = 0; it < 2; it++) {
      for (const bi of near(pos.x, pos.z, r + 0.5, cl)) {
        const b = data.buildings[bi];
        if (y > b.h - 0.5 || pos.x < b.bb[0] - r || pos.x > b.bb[2] + r || pos.z < b.bb[1] - r || pos.z > b.bb[3] + r) continue;
        const [d, px, pz] = nearestEdge(b, pos.x, pos.z), inside = inBuilding(b)(pos.x, pos.z);
        if (inside) { const l = d || 1e-3; pos.x = px + (px - pos.x) / l * r; pos.z = pz + (pz - pos.z) / l * r; }
        else if (d < r) { const l = d || 1e-3; pos.x = px + (pos.x - px) / l * r; pos.z = pz + (pos.z - pz) / l * r; }
      }
      const cx = Math.floor(pos.x / TREE_CELL), cz = Math.floor(pos.z / TREE_CELL);
      for (let x = cx - 1; x <= cx + 1; x++) for (let z = cz - 1; z <= cz + 1; z++) {
        for (const tree of treeGrid.get(key(x, z)) || []) {
          if (y >= tree.h) continue;
          const dx = pos.x - tree.x, dz = pos.z - tree.z, min = r + tree.r, d2 = dx * dx + dz * dz;
          if (d2 >= min * min) continue;
          const d = Math.sqrt(d2);
          if (d) { pos.x = tree.x + dx / d * min; pos.z = tree.z + dz / d * min; }
          else { pos.x = tree.x + min; pos.z = tree.z; }
        }
      }
    }
  };
  const named = data.buildings.filter(b => b.n), namedAreas = data.areas.filter(a => a.n);
  world.nearestNamed = (x, z, maxD) => {
    let best = maxD, hit = null;
    for (const b of named) {
      if (x < b.bb[0] - best || x > b.bb[2] + best || z < b.bb[1] - best || z > b.bb[3] + best) continue;
      const d = inBuilding(b)(x, z) ? 0 : nearestEdge(b, x, z)[0]; if (d < best) { best = d; hit = b; }
    }
    return hit;
  };
  world.placeName = (x, z) => {
    for (let i = namedAreas.length - 1; i >= 0; i--) if (pointInPoly(namedAreas[i].p, x, z)) return namedAreas[i].n;
    const b = world.nearestNamed(x, z, 90); if (b) return b.n.replace(/\s*\([A-Z0-9]+\)$/, '');
    let best = 60, name = null;
    for (const r of data.roads) { if (!r.n) continue; for (let i = 0; i < r.p.length; i += 2) { const d = Math.abs(r.p[i] - x) + Math.abs(r.p[i + 1] - z); if (d < best) { best = d; name = r.n; } } }
    return name || 'West Lafayette';
  };

  // ---- trees
  const broadleaf = [], conifers = [], shrubs = [], trunks = [];
  for (let i = 0; i + 4 < data.treeInstances.length; i += 5) {
    const tree = { x: data.treeInstances[i], z: data.treeInstances[i + 1], r: data.treeInstances[i + 2], h: data.treeInstances[i + 3], kind: data.treeInstances[i + 4], seed: i / 5 };
    if (tree.kind === 2) shrubs.push(tree);
    else if (tree.kind === 1) { conifers.push(tree); trunks.push(tree); }
    else { broadleaf.push(tree); trunks.push(tree); }
  }
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), S = new THREE.Vector3(), P = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0);
  const colorTree = (mesh, i, tree, palette) => {
    const a = hash(tree.seed * 3 + 1), b = hash(tree.seed * 3 + 2), c = hash(tree.seed * 3 + 3);
    if (palette === 'conifer') col.setHSL(0.36 + c * 0.06, 0.3 + a * 0.1, 0.16 + b * 0.06);
    else if (palette === 'shrub') col.setHSL(0.24 + c * 0.1, 0.42 + a * 0.15, 0.19 + b * 0.08);
    else col.setHSL(0.24 + c * 0.1, 0.42 + a * 0.15, 0.24 + b * 0.1);
    mesh.setColorAt(i, col);
  };
  if (trunks.length) {
    const trunk = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.16, 0.26, 1, 5).translate(0, 0.5, 0), new THREE.MeshLambertMaterial({ color: 0x5a4433 }), trunks.length);
    for (let i = 0; i < trunks.length; i++) {
      const tree = trunks[i], trunkHeight = tree.h * (tree.kind === 1 ? 0.25 : 0.42), width = 0.55 + tree.r * 0.12;
      M.compose(P.set(tree.x, 0, tree.z), Q.identity(), S.set(width, trunkHeight, width));
      trunk.setMatrixAt(i, M);
    }
    trunk.instanceMatrix.needsUpdate = true; trunk.castShadow = true; world.group.add(trunk);
  }
  if (broadleaf.length) {
    const crown = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1).translate(0, 1, 0), new THREE.MeshLambertMaterial({ flatShading: true }), broadleaf.length);
    for (let i = 0; i < broadleaf.length; i++) {
      const tree = broadleaf[i], trunkHeight = tree.h * 0.42, turn = hash(tree.seed * 3 + 3) * 6.28;
      M.compose(P.set(tree.x, trunkHeight, tree.z), Q.setFromAxisAngle(Y, turn), S.set(tree.r, (tree.h - trunkHeight) * 0.5 + 0.2, tree.r));
      crown.setMatrixAt(i, M); colorTree(crown, i, tree, 'broadleaf');
    }
    crown.instanceMatrix.needsUpdate = true; crown.instanceColor.needsUpdate = true; crown.castShadow = true; world.group.add(crown);
  }
  if (conifers.length) {
    const crown = new THREE.InstancedMesh(new THREE.ConeGeometry(1, 1, 7), new THREE.MeshLambertMaterial({ flatShading: true }), conifers.length);
    for (let i = 0; i < conifers.length; i++) {
      const tree = conifers[i], trunkHeight = tree.h * 0.25, crownHeight = tree.h - 0.6 * trunkHeight;
      M.compose(P.set(tree.x, 0.35 * trunkHeight + crownHeight / 2, tree.z), Q.identity(), S.set(tree.r, crownHeight, tree.r));
      crown.setMatrixAt(i, M); colorTree(crown, i, tree, 'conifer');
    }
    crown.instanceMatrix.needsUpdate = true; crown.instanceColor.needsUpdate = true; crown.castShadow = true; world.group.add(crown);
  }
  if (shrubs.length) {
    const crown = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 0).translate(0, 1, 0), new THREE.MeshLambertMaterial({ flatShading: true }), shrubs.length);
    for (let i = 0; i < shrubs.length; i++) {
      const tree = shrubs[i];
      M.compose(P.set(tree.x, 0, tree.z), Q.identity(), S.set(tree.r, tree.h / 2, tree.r));
      crown.setMatrixAt(i, M); colorTree(crown, i, tree, 'shrub');
    }
    crown.instanceMatrix.needsUpdate = true; crown.instanceColor.needsUpdate = true; crown.castShadow = true; world.group.add(crown);
  }

  // ---- path lamps
  const lamps = [];
  for (const r of data.roads) {
    if (r.k !== 1 || r.w < 2) continue;
    let acc = 20 + hash(r.p[0] + r.p[1]) * 30;
    for (let i = 0; i + 3 < r.p.length && lamps.length < 1600; i += 2) {
      const ax = r.p[i], az = r.p[i + 1], dx = r.p[i + 2] - ax, dz = r.p[i + 3] - az, l = Math.hypot(dx, dz);
      if (Math.hypot(ax, az) > 1300) break;
      while (acc < l) { const x = ax + dx * acc / l - dz / l * (r.w / 2 + 0.6), z = az + dz * acc / l + dx / l * (r.w / 2 + 0.6); if (!world.buildingAt(x, z)) lamps.push(x, z); acc += 55; }
      acc -= l;
    }
  }
  const nL = lamps.length / 2;
  const pole = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.06, 0.09, 4, 5).translate(0, 2, 0), new THREE.MeshLambertMaterial({ color: 0x1c1c1e }), nL);
  const bulb = new THREE.InstancedMesh(new THREE.SphereGeometry(0.24, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffd9a0 }), nL);
  const cv = document.createElement('canvas'); cv.width = cv.height = 64; const g2 = cv.getContext('2d');
  const gr = g2.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,190,110,1)'); gr.addColorStop(0.5, 'rgba(255,170,90,.35)'); gr.addColorStop(1, 'rgba(255,160,80,0)');
  g2.fillStyle = gr; g2.fillRect(0, 0, 64, 64);
  const glow = new THREE.InstancedMesh(new THREE.PlaneGeometry(18, 18).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(cv), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0 }), nL);
  for (let i = 0; i < nL; i++) {
    M.makeTranslation(lamps[2 * i], 0, lamps[2 * i + 1]); pole.setMatrixAt(i, M);
    M.makeTranslation(lamps[2 * i], 4.1, lamps[2 * i + 1]); bulb.setMatrixAt(i, M);
    M.makeTranslation(lamps[2 * i], 0.22, lamps[2 * i + 1]); glow.setMatrixAt(i, M);
  }
  glow.renderOrder = 2; world.group.add(pole, bulb, glow); world.lampGlow = glow; world.lampBulb = bulb;

  world.groundFns = [];
  world.groundY = (x, z) => { for (const f of world.groundFns) { const y = f(x, z); if (y) return y; } return 0; };
  return world;
}

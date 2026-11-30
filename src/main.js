import * as THREE from 'three';
import { loadWorld, buildWorld } from './world.js';
import { createSky } from './sky.js';
import { Characters, LOOKS, makeBike } from './characters.js';
import { buildLandmarks } from './landmarks.js';
import { createNPCs } from './npc.js';
import { createMinimap } from './minimap.js';
import { createNet } from './net.js';

const $ = id => document.getElementById(id);
const title = $('title'), boot = $('boot'), bar = $('bar'), note = $('title-note');
const setBar = f => { bar.style.transform = `scaleX(${f})`; };
const fail = m => { if (!document.body.classList.contains('in-game') && !title.classList.contains('ready')) note.textContent = 'Could not start the game: ' + String(m).slice(0, 140) + '. Try reloading, or a newer browser.'; };
addEventListener('error', e => fail(e.message)); addEventListener('unhandledrejection', e => fail(e.reason?.message ?? e.reason));

const saved = (() => { try { return JSON.parse(localStorage.getItem('purdue-sim') || '{}'); } catch { return {}; } })();
const look = Object.assign({ shirt: LOOKS.shirt[0], pants: LOOKS.pants[0], skin: LOOKS.skin[1], hair: LOOKS.hair[0] }, saved.look);
let playerName = saved.name || '';
const save = () => { try { localStorage.setItem('purdue-sim', JSON.stringify({ look, name: playerName })); } catch {} };

async function start() {
  const canvas = $('view');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  const gl = renderer.getContext(), dbg = gl.getExtension('WEBGL_debug_renderer_info');
  const software = /swiftshader|llvmpipe|software/i.test(dbg ? gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) : '');
  renderer.setPixelRatio(software ? 1 : Math.min(devicePixelRatio, 1.75));
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0;
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(58, 1, 0.3, 4200);
  const resize = () => { renderer.setSize(innerWidth, innerHeight, false); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); };
  addEventListener('resize', resize); resize();

  const data = await loadWorld(f => setBar(0.7 * f));
  bar.className = 'build'; setBar(0.96);
  await new Promise(r => setTimeout(r, 30));
  const uNight = { value: 0 };
  const sky = createSky(scene, renderer); sky.shadows = !software; $('shadows').checked = sky.shadows;
  const world = buildWorld(data, scene, uNight);
  const marks = buildLandmarks(scene, world);
  const npcs = createNPCs(scene, world, software ? 60 : 140);
  const minimap = createMinimap($('minimap'), world);

  // ---- player
  const me = new Characters(scene, 1, true); me.setCount(1); me.setLook(0, look);
  const bike = makeBike(); bike.visible = false; scene.add(bike);
  const P = { pos: new THREE.Vector3(8, 0, 30), vel: new THREE.Vector3(), vy: 0, yaw: Math.PI, phase: 0, amp: 0, riding: false, grounded: true };
  world.collide(P.pos, 0.4);
  const cam = { yaw: Math.PI, pitch: 0.22, dist: 7 };
  const keys = new Set(); let mode = 'title', hour = 18.9, freeze = false, blend = 0, titleAng = 0.6, moved = false;
  const stick = { x: 0, y: 0 };

  // ---- other players
  const others = new Characters(scene, 64, false), tags = new Map();
  const net = createNet(() => mode === 'play' ? { x: +P.pos.x.toFixed(2), y: +P.pos.y.toFixed(2), z: +P.pos.z.toFixed(2), yaw: +P.yaw.toFixed(2), a: +P.amp.toFixed(2), r: P.riding ? 1 : 0, n: playerName, c: [look.shirt, look.pants, look.skin, look.hair] } : null);

  // ---- input
  const play = () => { mode = 'play'; title.classList.add('off'); document.body.classList.add('in-game'); canvas.requestPointerLock?.()?.catch?.(() => {}); setTimeout(() => $('help').classList.add('fade'), 9000); };
  title.addEventListener('click', e => {
    const act = e.target.closest('[data-act]')?.dataset.act;
    if (act === 'play') play();
    else if (act === 'look') { mode = 'look'; title.classList.add('sub'); $('look').hidden = false; }
    else if (act === 'done') { mode = 'title'; title.classList.remove('sub'); $('look').hidden = true; }
  });
  for (const el of document.querySelectorAll('.sw')) {
    const slot = el.dataset.slot;
    for (const hex of LOOKS[slot]) {
      const b = document.createElement('button'); b.style.background = '#' + hex.toString(16).padStart(6, '0'); b.classList.toggle('on', look[slot] === hex);
      b.onclick = () => { look[slot] = hex; me.setLook(0, look); save(); el.querySelectorAll('button').forEach(o => o.classList.toggle('on', o === b)); };
      el.append(b);
    }
  }
  $('name').value = playerName; $('name').oninput = e => { playerName = e.target.value.trim(); save(); };
  addEventListener('keydown', e => {
    if (e.target.tagName === 'INPUT') return;
    keys.add(e.code);
    if (mode !== 'play') { if (e.code === 'Enter' && mode === 'title') play(); return; }
    if (e.code === 'KeyE') P.riding = !P.riding;
    if (e.code === 'Space' && P.grounded) { P.vy = P.riding ? 4.5 : 6.2; P.grounded = false; }
    if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault();
  });
  addEventListener('keyup', e => keys.delete(e.code)); addEventListener('blur', () => keys.clear());
  let dragging = false;
  canvas.addEventListener('mousedown', () => { if (mode === 'play') { dragging = true; if (document.pointerLockElement !== canvas) canvas.requestPointerLock?.()?.catch?.(() => {}); } });
  addEventListener('mouseup', () => { dragging = false; });
  addEventListener('mousemove', e => {
    if (mode !== 'play' || !(document.pointerLockElement === canvas || dragging)) return;
    cam.yaw -= e.movementX * 0.0026; cam.pitch = Math.max(-0.25, Math.min(1.35, cam.pitch + e.movementY * 0.0022));
  });
  addEventListener('wheel', e => { if (mode === 'play') cam.dist = Math.max(2.5, Math.min(60, cam.dist * (e.deltaY > 0 ? 1.12 : 0.89))); }, { passive: true });
  // touch: left half is a movement stick, right half looks around
  const touches = new Map();
  canvas.addEventListener('touchstart', e => { document.body.classList.add('is-touch'); for (const t of e.changedTouches) touches.set(t.identifier, { x0: t.clientX, y0: t.clientY, x: t.clientX, y: t.clientY, left: t.clientX < innerWidth / 2 }); e.preventDefault(); }, { passive: false });
  canvas.addEventListener('touchmove', e => {
    for (const t of e.changedTouches) {
      const s = touches.get(t.identifier); if (!s) continue;
      if (s.left) { stick.x = Math.max(-1, Math.min(1, (t.clientX - s.x0) / 50)); stick.y = Math.max(-1, Math.min(1, (t.clientY - s.y0) / 50)); }
      else { cam.yaw -= (t.clientX - s.x) * 0.006; cam.pitch = Math.max(-0.25, Math.min(1.35, cam.pitch + (t.clientY - s.y) * 0.005)); }
      s.x = t.clientX; s.y = t.clientY;
    }
    e.preventDefault();
  }, { passive: false });
  const tend = e => { for (const t of e.changedTouches) { if (touches.get(t.identifier)?.left) stick.x = stick.y = 0; touches.delete(t.identifier); } };
  canvas.addEventListener('touchend', tend); canvas.addEventListener('touchcancel', tend);
  for (const b of document.querySelectorAll('.touch button')) b.addEventListener('touchstart', e => { e.preventDefault(); dispatchEvent(new KeyboardEvent('keydown', { code: b.dataset.key })); dispatchEvent(new KeyboardEvent('keyup', { code: b.dataset.key })); }, { passive: false });
  // settings
  $('gear').onclick = () => { $('panel').hidden = !$('panel').hidden; document.exitPointerLock?.(); };
  $('time').oninput = e => { hour = +e.target.value; }; $('freeze').onchange = e => { freeze = e.target.checked; };
  $('shadows').onchange = e => { sky.shadows = e.target.checked; };
  $('to-title').onclick = () => { mode = 'title'; $('panel').hidden = true; title.classList.remove('off'); document.body.classList.remove('in-game'); document.exitPointerLock?.(); };

  // ---- frame
  const camPos = new THREE.Vector3(), camAt = new THREE.Vector3(), tPos = new THREE.Vector3(), tAt = new THREE.Vector3(), focus = new THREE.Vector3(), v = new THREE.Vector3();
  const clock = new THREE.Clock(); let time = 0, slow = 0, lastPlace = 0, frames = 0;
  const fmt = h => { const m = Math.floor(h * 60) % 1440, hh = Math.floor(m / 60), mm = m % 60; return `${hh % 12 || 12}:${String(mm).padStart(2, '0')} ${hh < 12 ? 'AM' : 'PM'}`; };

  function stepPlayer(dt) {
    let ix = (keys.has('KeyD') || keys.has('ArrowRight') ? 1 : 0) - (keys.has('KeyA') || keys.has('ArrowLeft') ? 1 : 0) + stick.x;
    let iz = (keys.has('KeyW') || keys.has('ArrowUp') ? 1 : 0) - (keys.has('KeyS') || keys.has('ArrowDown') ? 1 : 0) - stick.y;
    const l = Math.hypot(ix, iz); if (l > 1) { ix /= l; iz /= l; }
    const run = keys.has('ShiftLeft') || keys.has('ShiftRight'), top = P.riding ? (run ? 16 : 10.5) : (run ? 8.5 : 4.6);
    const fx = -Math.sin(cam.yaw), fz = -Math.cos(cam.yaw);
    v.set((fx * iz - fz * ix) * top, 0, (fz * iz + fx * ix) * top);
    P.vel.lerp(v, Math.min(1, dt * (P.riding ? 3.5 : 10)));
    const sp = Math.hypot(P.vel.x, P.vel.z);
    if (sp > 0.3) { moved = true; let d = Math.atan2(-P.vel.x, -P.vel.z) - P.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); P.yaw += d * Math.min(1, dt * (P.riding ? 7 : 12)); }
    P.pos.x += P.vel.x * dt; P.pos.z += P.vel.z * dt;
    P.pos.x = Math.max(-2300, Math.min(1100, P.pos.x)); P.pos.z = Math.max(-1900, Math.min(1600, P.pos.z));
    world.collide(P.pos, 0.42);
    const gy = world.groundY(P.pos.x, P.pos.z);
    if (!P.grounded) { P.vy -= 18 * dt; P.pos.y += P.vy * dt; if (P.pos.y <= gy) { P.pos.y = gy; P.grounded = true; P.vy = 0; } }
    else P.pos.y += (gy - P.pos.y) * Math.min(1, dt * 14);
    P.amp += ((P.riding ? Math.min(1, sp / 8) : Math.min(1, sp / 7.5)) - P.amp) * Math.min(1, dt * 10);
    P.phase += dt * (P.riding ? sp * 0.9 : 5.5 + sp * 0.9) * (sp > 0.2 ? 1 : 0);
  }

  function frame() {
    requestAnimationFrame(frame);
    const dt = Math.min(0.05, clock.getDelta()); time += dt; frames++;
    if (!freeze) hour = (hour + dt / 60) % 24;
    if (mode === 'play') stepPlayer(dt);
    npcs.update(dt);
    me.pose(0, P.pos.x, P.pos.y, P.pos.z, P.yaw, P.phase, P.amp, P.riding); me.commit();
    bike.visible = P.riding; bike.position.copy(P.pos); bike.rotation.y = P.yaw;

    // camera: title flyover, character close-up, or third person; `blend` eases between flyover and the player
    titleAng += dt * 0.045;
    tPos.set(Math.sin(titleAng) * 185, 78, Math.cos(titleAng) * 185); tAt.set(0, 30, 0);
    const cp = Math.cos(cam.pitch);
    if (mode === 'look') { camPos.set(P.pos.x + Math.sin(P.yaw + Math.PI + 0.5) * 4.2, 1.9, P.pos.z + Math.cos(P.yaw + Math.PI + 0.5) * 4.2); camAt.set(P.pos.x, 1.1, P.pos.z); }
    else {
      camAt.set(P.pos.x, P.pos.y + 1.55, P.pos.z);
      let dist = cam.dist;
      for (let i = 1; i <= 10; i++) { // pull the camera in front of any wall between it and the player
        const d = cam.dist * i / 10, x = camAt.x + Math.sin(cam.yaw) * cp * d, z = camAt.z + Math.cos(cam.yaw) * cp * d, b = world.buildingAt(x, z);
        if (b && camAt.y + Math.sin(cam.pitch) * d < b.h + 0.5) { dist = Math.max(0.6, cam.dist * (i - 1) / 10); break; }
      }
      camPos.set(camAt.x + Math.sin(cam.yaw) * cp * dist, camAt.y + Math.sin(cam.pitch) * dist, camAt.z + Math.cos(cam.yaw) * cp * dist);
      camPos.y = Math.max(camPos.y, world.groundY(camPos.x, camPos.z) + 0.35);
    }
    blend += ((mode === 'title' ? 0 : 1) - blend) * Math.min(1, dt * 2.2);
    const e = blend * blend * (3 - 2 * blend);
    camera.position.lerpVectors(tPos, camPos, e); v.lerpVectors(tAt, camAt, e); camera.lookAt(v);
    focus.lerpVectors(tAt, P.pos, e); focus.y = 0;

    sky.set(hour, focus); uNight.value = sky.night;
    world.lampGlow.material.opacity = sky.night * 0.5; world.lampBulb.material.color.setHex(0xffd9a0).multiplyScalar(0.25 + sky.night * 1.6);
    marks.update(time, hour, sky.night);

    // remote players
    let n = 0; const dots = [];
    for (const [id, o] of net.players) {
      if (o.gone || n >= others.capacity) { tags.get(id)?.remove(); tags.delete(id); if (o.gone) net.players.delete(id); continue; }
      const k = Math.min(1, dt * 10); o.x += (o.tx - o.x) * k; o.y += (o.ty - o.y) * k; o.z += (o.tz - o.z) * k;
      let d = o.tyaw - o.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); o.yaw += d * k; o.phase += dt * (5 + 6 * o.amp) * (o.amp > 0.05 ? 1 : 0);
      if (o.look?.length === 4) others.setLook(n, { shirt: o.look[0], pants: o.look[1], skin: o.look[2], hair: o.look[3] });
      others.pose(n, o.x, o.y, o.z, o.yaw, o.phase, o.amp, !!o.riding); n++; dots.push(o);
      let tag = tags.get(id); if (!tag) { tag = document.createElement('div'); tag.className = 'tag'; document.body.append(tag); tags.set(id, tag); }
      v.set(o.x, o.y + 2.15, o.z).project(camera);
      const show = mode === 'play' && v.z < 1 && Math.abs(v.x) < 1 && Math.abs(v.y) < 1 && camera.position.distanceTo(o) < 120;
      tag.style.display = show ? '' : 'none';
      if (show) { tag.textContent = o.name || 'Boilermaker ' + id; tag.style.left = (v.x + 1) / 2 * innerWidth + 'px'; tag.style.top = (1 - v.y) / 2 * innerHeight + 'px'; }
    }
    others.setCount(n); others.commit();

    // HUD
    if (mode === 'play') {
      minimap.draw(P.pos.x, P.pos.z, P.yaw, dots);
      if (time - lastPlace > 0.4) {
        lastPlace = time;
        $('place').textContent = world.placeName(P.pos.x, P.pos.z); $('clock').textContent = fmt(hour);
        if (document.activeElement !== $('time')) $('time').value = hour;
        const poi = marks.pois.find(p => Math.hypot(p.x - P.pos.x, p.z - P.pos.z) < p.r), b = poi ? null : world.nearestNamed(P.pos.x, P.pos.z, 9);
        const text = poi ? poi.n : b ? b.n : '';
        $('prompt').classList.toggle('on', !!text); if (text) $('prompt').textContent = text;
        $('keys').innerHTML = P.riding ? '<b>E</b> Get off' : '<b>E</b> Ride';
      }
    } else if (frames % 30 === 0) $('title-count').textContent = net.online > 1 ? net.online + ' online' : '';

    renderer.render(scene, camera);
    if (frames === 3) { setBar(1); boot.classList.add('done'); title.classList.replace('loading', 'ready'); setTimeout(() => boot.remove(), 1500); }
    // a struggling GPU gives up shadows on its own
    if (dt > 0.045 && sky.shadows && frames > 20) { if (++slow > 40) { sky.shadows = false; $('shadows').checked = false; } } else slow = Math.max(0, slow - 1);
  }
  window.sim = { P, cam, world, sky, net, setHour: h => { hour = h; }, play, get mode() { return mode; } };
  frame();
}

if (!document.createElement('canvas').getContext('webgl2')) note.textContent = 'This browser has no WebGL 2, which the game needs.';
else start().catch(e => { console.error(e); fail(e.message || e); });

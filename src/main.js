import * as THREE from 'three';
import { loadWorld, buildWorld } from './world.js';
import { createSky } from './sky.js';
import { Characters, LOOKS, makeBike } from './characters.js';
import { buildLandmarks } from './landmarks.js';
import { buildCampus } from './campus.js';
import { createNPCs } from './npc.js';
import { createMinimap } from './minimap.js';
import { createNet } from './net.js';
import { createWeather, realHour } from './weather.js';
import { createTag, mmss } from './tag.js';

const $ = id => document.getElementById(id);
const title = $('title'), boot = $('boot'), bar = $('bar'), note = $('title-note');
const setBar = f => { bar.style.transform = `scaleX(${f})`; };
const fail = m => { if (!document.body.classList.contains('in-game') && !title.classList.contains('ready')) note.textContent = 'Could not start the game: ' + String(m).slice(0, 140) + '. Try reloading, or a newer browser.'; };
addEventListener('error', e => fail(e.message)); addEventListener('unhandledrejection', e => fail(e.reason?.message ?? e.reason));

const saved = (() => { try { return JSON.parse(localStorage.getItem('purdue-sim') || '{}'); } catch { return {}; } })();
const look = Object.assign({ shirt: LOOKS.shirt[0], pants: LOOKS.pants[0], skin: LOOKS.skin[1], hair: LOOKS.hair[0] }, saved.look);
let playerName = saved.name || '';
const opts = Object.assign({ fun: false, liveTime: true, wx: 'live', fps: false, best: 0 }, saved.opts);
const save = () => { try { localStorage.setItem('purdue-sim', JSON.stringify({ look, name: playerName, opts })); } catch {} };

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
  buildCampus(scene);
  const marks = buildLandmarks(scene, world);
  const npcs = createNPCs(scene, world, software ? 60 : 140);
  const minimap = createMinimap($('minimap'), world);
  const weather = createWeather(scene, sky); weather.mode = opts.wx;
  // ---- small HUD helpers
  let toastT = 0;
  const ui = {
    toast(a, b) { const t = $('toast'); t.children[0].textContent = a; t.children[1].textContent = b || ''; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 3600); },
    status(t) { if ($('status').textContent !== t) $('status').textContent = t; },
  };
  const tag = createTag(world, npcs, ui);
  const hop = { on: false, t: 0, seen: new Set() };
  const glider = new THREE.Mesh(new THREE.ConeGeometry(1.7, 2.2, 3).rotateX(-Math.PI / 2).scale(1, 0.06, 1), new THREE.MeshLambertMaterial({ color: 0xcfb991, side: THREE.DoubleSide })); glider.visible = false; scene.add(glider);

  // ---- player
  const me = new Characters(scene, 1, true); me.setCount(1); me.setLook(0, look);
  const bike = makeBike(); bike.visible = false; scene.add(bike);
  const P = { pos: new THREE.Vector3(8, 0, 30), vel: new THREE.Vector3(), vy: 0, yaw: Math.PI, phase: 0, amp: 0, riding: false, grounded: true, jumps: 0, charge: 0, glide: false };
  world.collide(P.pos, 0.4);
  const cam = { yaw: Math.PI, pitch: 0.22, dist: 7, fp: false };
  const keys = new Set(); let mode = 'title', hour = 18.9, freeze = false, blend = 0, titleAng = 0.6, moved = false;
  const stick = { x: 0, y: 0 };

  // ---- other players
  const others = new Characters(scene, 64, false), tags = new Map(), bubbles = new Map(), remoteBikes = [];
  const getRemoteBike = i => {
    if (!remoteBikes[i]) { remoteBikes[i] = makeBike(); scene.add(remoteBikes[i]); }
    return remoteBikes[i];
  };
  const mkTag = cls => { const t = document.createElement('div'); t.className = 'tag ' + (cls || ''); t.style.display = 'none'; document.body.append(t); return t; };
  const esc = t => String(t).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
  const place = (el, x, y, z, html, maxD) => { // pin a label over a world point
    v.set(x, y, z).project(camera);
    const show = mode === 'play' && $('bigmap').hidden && v.z < 1 && Math.abs(v.x) < 1 && Math.abs(v.y) < 1 && Math.hypot(camera.position.x - x, camera.position.z - z) < maxD;
    el.style.display = show ? '' : 'none';
    if (show) { if (el._h !== html) { el.innerHTML = html; el._h = html; } el.style.left = (v.x + 1) / 2 * innerWidth + 'px'; el.style.top = (1 - v.y) / 2 * innerHeight + 'px'; }
  };
  const myTag = mkTag(), npcTags = Array.from({ length: 8 }, () => mkTag('npc')); let nearNpcs = [];
  const say = (id, name, text) => {
    bubbles.set(String(id), { text, until: performance.now() + 7000 });
    const p = document.createElement('p'); p.innerHTML = `<b>${esc(name)}</b>${esc(text)}`; $('chat-log').append(p);
    while ($('chat-log').children.length > 6) $('chat-log').firstChild.remove();
    setTimeout(() => p.classList.add('old'), 14000); setTimeout(() => p.remove(), 15500);
  };
  const bubble = id => { const b = bubbles.get(String(id)); return b && b.until > performance.now() ? `<i>${esc(b.text)}</i>` : ''; };
  const net = createNet(() => mode === 'play' ? { x: +P.pos.x.toFixed(2), y: +P.pos.y.toFixed(2), z: +P.pos.z.toFixed(2), yaw: +P.yaw.toFixed(2), a: +P.amp.toFixed(2), r: P.riding ? 1 : 0, n: playerName, c: [look.shirt, look.pants, look.skin, look.hair] } : null);
  net.onChat = c => say(c.id === net.id ? 'me' : c.id, c.id === net.id ? (playerName || 'You') : (c.n || 'Boilermaker ' + c.id), c.t);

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
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT') return;
    keys.add(e.code);
    if (mode !== 'play') { if (e.code === 'Enter' && mode === 'title') play(); return; }
    if (e.repeat) { if (e.code === 'Space') e.preventDefault(); return; }
    if (e.code === 'KeyE' && !tag.game) P.riding = !P.riding;
    if (e.code === 'Space') {
      if (P.grounded) { P.vy = P.riding ? 4.5 : 6.2; P.grounded = false; P.jumps = 1; }
      else if (opts.fun && P.jumps < 2) { P.vy = 7.5; P.jumps = 2; }
    }
    if (e.code === 'KeyG' && opts.fun && !P.grounded) P.glide = !P.glide;
    if (e.code === 'KeyT') { if (tag.game) tag.end(true); else if (tag.near) { P.riding = false; tag.start(tag.near); } }
    if (e.code === 'KeyH' && hop.on) { hop.on = false; ui.status(''); ui.toast('Run abandoned', 'Hop any fountain to try again'); }
    if (e.code === 'KeyV') cam.fp = !cam.fp;
    if (e.code === 'KeyM') { $('bigmap').hidden = !$('bigmap').hidden; if (!$('bigmap').hidden) drawMap(); }
    if (e.code === 'Backquote') { opts.fps = !opts.fps; $('showfps').checked = opts.fps; $('fps').hidden = !opts.fps; save(); }
    if (e.code === 'Enter' || e.code === 'Slash') { e.preventDefault(); const i = $('chat-in'); i.hidden = false; document.exitPointerLock?.(); keys.clear(); i.focus(); }
    if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault();
  });
  addEventListener('keyup', e => {
    keys.delete(e.code);
    if (e.code === 'KeyC' && P.charge > 0.15 && P.grounded && mode === 'play') { P.vy = 7 + Math.min(1, P.charge / 1.2) * 17; P.grounded = false; P.jumps = 1; }
    if (e.code === 'KeyC') P.charge = 0;
  });
  $('chat-in').addEventListener('keydown', e => {
    const i = e.target;
    if (e.code === 'Enter' || e.code === 'NumpadEnter') { const t = i.value.trim(); if (t && !net.say(t)) say('me', playerName || 'You', t); }
    if (e.code === 'Enter' || e.code === 'NumpadEnter' || e.code === 'Escape') { i.value = ''; i.hidden = true; i.blur(); canvas.requestPointerLock?.()?.catch?.(() => {}); }
    e.stopPropagation();
  });
  const drawMap = () => {
    const c = $('bigmap-c'), r = c.getBoundingClientRect(); c.width = r.width * 2; c.height = r.height * 2; const g2 = c.getContext('2d'); g2.setTransform(1, 0, 0, 1, 0, 0);
    const pts = marks.fountains.map(f => ({ x: f.x, z: f.z, n: f.n, c: hop.seen.has(f) ? '#7a8a94' : '#2b7fc4' }));
    for (const p of marks.pois) if (!marks.fountains.some(f => f.x === p.x && f.z === p.z)) pts.push({ x: p.x, z: p.z, n: p.n.split(' · ')[0], c: '#8e6f3e' });
    if (tag.game) pts.push({ x: tag.game.npc.x, z: tag.game.npc.z, n: tag.game.npc.name, c: '#d6452f' });
    minimap.full(c, P.pos.x, P.pos.z, P.yaw, pts);
  }; addEventListener('blur', () => keys.clear());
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
  if (opts.liveTime) hour = realHour();
  $('time').oninput = e => { hour = +e.target.value; opts.liveTime = $('livetime').checked = false; save(); };
  $('livetime').checked = opts.liveTime; $('livetime').onchange = e => { opts.liveTime = e.target.checked; save(); };
  $('wx').value = opts.wx; $('wx').onchange = e => { weather.mode = opts.wx = e.target.value; save(); };
  $('fun').checked = opts.fun; $('fun').onchange = e => { opts.fun = e.target.checked; save(); };
  $('showfps').checked = opts.fps; $('fps').hidden = !opts.fps; $('showfps').onchange = e => { opts.fps = e.target.checked; $('fps').hidden = !opts.fps; save(); };
  const showBoard = top => { $('board').innerHTML = top?.length ? '<b>Fountain run board</b>' + top.slice(0, 5).map((r, i) => `${i + 1}. ${esc(r.name)} · ${mmss(r.ms / 1000)}${r.fun ? ' · fun' : ''}`).join('<br>') : ''; };
  fetch('api/hop').then(r => r.json()).then(showBoard).catch(() => {}); $('freeze').onchange = e => { freeze = e.target.checked; };
  $('shadows').onchange = e => { sky.shadows = e.target.checked; };
  $('to-title').onclick = () => { mode = 'title'; $('panel').hidden = true; title.classList.remove('off'); document.body.classList.remove('in-game'); document.exitPointerLock?.(); };

  // ---- frame
  const camPos = new THREE.Vector3(), camAt = new THREE.Vector3(), tPos = new THREE.Vector3(), tAt = new THREE.Vector3(), focus = new THREE.Vector3(), v = new THREE.Vector3();
  const clock = new THREE.Clock(); let time = 0, slow = 0, lastPlace = 0, frames = 0, fpsN = 0, fpsT = 0;
  const fmt = h => { const m = Math.floor(h * 60) % 1440, hh = Math.floor(m / 60), mm = m % 60; return `${hh % 12 || 12}:${String(mm).padStart(2, '0')} ${hh < 12 ? 'AM' : 'PM'}`; };

  function stepPlayer(dt) {
    let ix = (keys.has('KeyD') || keys.has('ArrowRight') ? 1 : 0) - (keys.has('KeyA') || keys.has('ArrowLeft') ? 1 : 0) + stick.x;
    let iz = (keys.has('KeyW') || keys.has('ArrowUp') ? 1 : 0) - (keys.has('KeyS') || keys.has('ArrowDown') ? 1 : 0) - stick.y;
    const l = Math.hypot(ix, iz); if (l > 1) { ix /= l; iz /= l; }
    if (tag.frozen) ix = iz = 0;
    if (opts.fun && keys.has('KeyC') && P.grounded) { P.charge += dt; ix *= 0.3; iz *= 0.3; }
    const run = keys.has('ShiftLeft') || keys.has('ShiftRight'), top = P.glide ? 13 : P.riding ? (run ? 16 : 10.5) : (run ? 8.5 : 4.6);
    const fx = -Math.sin(cam.yaw), fz = -Math.cos(cam.yaw);
    v.set((fx * iz - fz * ix) * top, 0, (fz * iz + fx * ix) * top);
    P.vel.lerp(v, Math.min(1, dt * (P.riding ? 3.5 : 10)));
    const sp = Math.hypot(P.vel.x, P.vel.z);
    if (sp > 0.3) { moved = true; let d = Math.atan2(-P.vel.x, -P.vel.z) - P.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); P.yaw += d * Math.min(1, dt * (P.riding ? 7 : 12)); }
    P.pos.x += P.vel.x * dt; P.pos.z += P.vel.z * dt;
    P.pos.x = Math.max(-2300, Math.min(1100, P.pos.x)); P.pos.z = Math.max(-1900, Math.min(1600, P.pos.z));
    world.collide(P.pos, 0.42, P.pos.y);
    const under = world.buildingAt(P.pos.x, P.pos.z), gy = Math.max(world.groundY(P.pos.x, P.pos.z), under && P.pos.y > under.h - 0.5 ? under.h : 0);
    if (P.grounded && P.pos.y > gy + 0.7) { P.grounded = false; P.vy = 0; P.jumps = 1; } // stepped off a roof
    if (!P.grounded) {
      P.vy -= 18 * dt; if (P.glide) P.vy = Math.max(P.vy, -1.7);
      P.pos.y += P.vy * dt; if (P.pos.y <= gy) { P.pos.y = gy; P.grounded = true; P.vy = 0; P.jumps = 0; P.glide = false; }
    } else P.pos.y += (gy - P.pos.y) * Math.min(1, dt * 14);
    P.amp += ((P.riding ? Math.min(1, sp / 8) : Math.min(1, sp / 7.5)) - P.amp) * Math.min(1, dt * 10);
    P.phase += dt * (P.riding ? sp * 0.9 : 5.5 + sp * 0.9) * (sp > 0.2 ? 1 : 0);
  }

  function frame() {
    requestAnimationFrame(frame);
    const rdt = clock.getDelta(), dt = Math.min(0.05, rdt); time += dt; frames++; fpsN++;
    if (opts.liveTime) hour = realHour(); else if (!freeze) hour = (hour + dt / 60) % 24;
    if (mode === 'play') stepPlayer(dt);
    if (mode === 'play') tag.update(dt, P);
    npcs.update(dt);
    me.setCount(cam.fp && mode === 'play' ? 0 : 1);
    glider.visible = P.glide; if (P.glide) { glider.position.set(P.pos.x, P.pos.y + 2.5, P.pos.z); glider.rotation.y = P.yaw + Math.PI; }
    me.pose(0, P.pos.x, P.pos.y, P.pos.z, P.yaw, P.phase, P.amp, P.riding); me.commit();
    bike.visible = P.riding; bike.position.copy(P.pos); bike.rotation.y = P.yaw;
    bike.userData.crank.rotation.x = -P.phase;

    // camera: title flyover, character close-up, or third person; `blend` eases between flyover and the player
    titleAng += dt * 0.045;
    tPos.set(Math.sin(titleAng) * 185, 78, Math.cos(titleAng) * 185); tAt.set(0, 30, 0);
    const cp = Math.cos(cam.pitch);
    if (mode === 'look') { camPos.set(P.pos.x + Math.sin(P.yaw + Math.PI + 0.5) * 4.2, 1.9, P.pos.z + Math.cos(P.yaw + Math.PI + 0.5) * 4.2); camAt.set(P.pos.x, 1.1, P.pos.z); }
    else {
      camAt.set(P.pos.x, P.pos.y + 1.55, P.pos.z);
      let dist = cam.fp ? 0.01 : cam.dist;
      for (let i = 1; i <= 10 && !cam.fp; i++) { // pull the camera in front of any wall between it and the player
        const d = dist * i / 10, x = camAt.x + Math.sin(cam.yaw) * cp * d, z = camAt.z + Math.cos(cam.yaw) * cp * d, b = world.buildingAt(x, z);
        if (b && camAt.y + Math.sin(cam.pitch) * d < b.h + 0.5) { dist = Math.max(0.6, dist * (i - 1) / 10); break; }
      }
      camPos.set(camAt.x + Math.sin(cam.yaw) * cp * dist, camAt.y + Math.sin(cam.pitch) * dist, camAt.z + Math.cos(cam.yaw) * cp * dist);
      camPos.y = Math.max(camPos.y, world.groundY(camPos.x, camPos.z) + 0.35);
    }
    blend += ((mode === 'title' ? 0 : 1) - blend) * Math.min(1, dt * 2.2);
    const e = blend * blend * (3 - 2 * blend);
    if (cam.fp && mode === 'play') camAt.set(camPos.x - Math.sin(cam.yaw) * cp, camPos.y - Math.sin(cam.pitch), camPos.z - Math.cos(cam.yaw) * cp);
    camera.position.lerpVectors(tPos, camPos, e); v.lerpVectors(tAt, camAt, e); camera.lookAt(v);
    focus.lerpVectors(tAt, P.pos, e); focus.y = 0;

    sky.set(hour, focus); uNight.value = sky.night; weather.update(dt, camera, focus);
    world.lampGlow.material.opacity = sky.night * 0.5; world.lampBulb.material.color.setHex(0xffd9a0).multiplyScalar(0.25 + sky.night * 1.6);
    marks.update(time, hour, sky.night);

    // remote players
    let n = 0, ridingN = 0; const dots = [];
    for (const [id, o] of net.players) {
      if (o.gone || n >= others.capacity) { tags.get(id)?.remove(); tags.delete(id); if (o.gone) net.players.delete(id); continue; }
      const k = Math.min(1, dt * 10); o.x += (o.tx - o.x) * k; o.y += (o.ty - o.y) * k; o.z += (o.tz - o.z) * k;
      let d = o.tyaw - o.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); o.yaw += d * k; o.phase += dt * (5 + 6 * o.amp) * (o.amp > 0.05 ? 1 : 0);
      if (o.look?.length === 4) others.setLook(n, { shirt: o.look[0], pants: o.look[1], skin: o.look[2], hair: o.look[3] });
      others.pose(n, o.x, o.y, o.z, o.yaw, o.phase, o.amp, !!o.riding); n++; dots.push(o);
      if (o.riding) {
        const remoteBike = getRemoteBike(ridingN++);
        remoteBike.visible = true; remoteBike.position.set(o.x, o.y, o.z); remoteBike.rotation.y = o.yaw;
        remoteBike.userData.crank.rotation.x = -o.phase;
      }
      let el = tags.get(id); if (!el) { el = mkTag(); tags.set(id, el); }
      place(el, o.x, o.y + 2.15, o.z, bubble(id) + esc(o.name || 'Boilermaker ' + id), 120);
    }
    for (let i = ridingN; i < remoteBikes.length; i++) remoteBikes[i].visible = false;
    others.setCount(n); others.commit();
    place(myTag, P.pos.x, P.pos.y + 2.15, P.pos.z, bubble('me'), bubble('me') ? 80 : 0);
    npcTags.forEach((el, i) => { const q = nearNpcs[i]; if (q) place(el, q.x, q.y + 2.1, q.z, esc(q.name) + (tag.game?.npc === q && tag.game.it === 'npc' ? ' · IT' : ''), tag.game?.npc === q ? 400 : 32); else el.style.display = 'none'; el.classList.toggle('it', !!q && tag.game?.npc === q); });
    if (tag.game) dots.push({ x: tag.game.npc.x, z: tag.game.npc.z, c: '#d6452f' });

    // fountain run: touch every fountain, fastest time wins
    if (mode === 'play') for (const f of marks.fountains) {
      if (Math.hypot(f.x - P.pos.x, f.z - P.pos.z) > 7 || hop.seen.has(f) && hop.on) continue;
      if (!hop.on) { if (hop.cool > time) continue; hop.on = true; hop.t = 0; hop.seen = new Set(); hop.fun = opts.fun; ui.toast('Fountain run', `Hop all ${marks.fountains.length} fountains · M shows them · H gives up`); }
      hop.seen.add(f);
      if (hop.seen.size === marks.fountains.length) {
        hop.on = false; hop.cool = time + 8; ui.status(''); const ms = Math.round(hop.t * 1000), best = !opts.best || ms < opts.best; if (best) { opts.best = ms; save(); }
        ui.toast('All fountains hopped', `${mmss(hop.t)}${best ? ' · personal best' : ' · best ' + mmss(opts.best / 1000)}`);
        fetch('api/hop', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: playerName, ms, fun: hop.fun }) }).then(r => r.json()).then(r => { showBoard(r.top); if (r.rank) ui.toast('All fountains hopped', `${mmss(ms / 1000)} · #${r.rank} on the campus board`); }).catch(() => {});
      } else if (hop.seen.size > 1) ui.toast(f.n, `${hop.seen.size} of ${marks.fountains.length}`);
    }
    if (hop.on) { hop.t += rdt; hop.fun = hop.fun || opts.fun; if (!tag.game) ui.status(`Fountain run · ${hop.seen.size}/${marks.fountains.length} · ${mmss(hop.t)}`); }

    // HUD
    if (mode === 'play') {
      minimap.draw(P.pos.x, P.pos.z, P.yaw, dots);
      if (time - lastPlace > 0.4) {
        lastPlace = time;
        $('place').textContent = world.placeName(P.pos.x, P.pos.z); $('clock').textContent = fmt(hour); $('weather').textContent = weather.text();
        tag.findNear(P);
        nearNpcs = npcs.npcs.map(q => [Math.hypot(q.x - P.pos.x, q.z - P.pos.z), q]).filter(a => a[0] < 32 || tag.game?.npc === a[1]).sort((a, b) => a[0] - b[0]).slice(0, 8).map(a => a[1]);
        if (!$('bigmap').hidden) drawMap();
        if (opts.fps) $('fps').textContent = Math.round(fpsN / (time - fpsT)) + ' fps'; fpsN = 0; fpsT = time;
        if (document.activeElement !== $('time')) $('time').value = hour;
        const poi = marks.pois.find(p => Math.hypot(p.x - P.pos.x, p.z - P.pos.z) < p.r), b = poi ? null : world.nearestNamed(P.pos.x, P.pos.z, 9);
        const text = poi ? poi.n : b ? b.n : '';
        $('prompt').classList.toggle('on', !!text); if (text) $('prompt').textContent = text;
        $('keys').innerHTML = tag.game ? '<b>T</b> Leave the game' : (P.riding ? '<b>E</b> Get off' : '<b>E</b> Ride') + (tag.near ? ` &nbsp; · &nbsp; <b>T</b> Challenge ${esc(tag.near.name)} to tag` : '');
      }
    } else if (frames % 30 === 0) $('title-count').textContent = net.online > 1 ? net.online + ' online' : '';

    renderer.render(scene, camera);
    if (frames === 3) { setBar(1); boot.classList.add('done'); title.classList.replace('loading', 'ready'); setTimeout(() => boot.remove(), 1500); }
    // a struggling GPU gives up shadows on its own
    if (dt > 0.045 && sky.shadows && frames > 20) { if (++slow > 40) { sky.shadows = false; $('shadows').checked = false; } } else slow = Math.max(0, slow - 1);
  }
  window.sim = { P, cam, world, sky, net, weather, tag, hop, marks, npcs, opts, setHour: h => { hour = h; opts.liveTime = false; }, play, get mode() { return mode; } };
  frame();
}

if (!document.createElement('canvas').getContext('webgl2')) note.textContent = 'This browser has no WebGL 2, which the game needs.';
else start().catch(e => { console.error(e); fail(e.message || e); });

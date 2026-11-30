// Tag against a student: 3 minutes, whoever spends the least time "it" wins.
const LEN = 180, REACH = 1.5;
export const mmss = s => { s = Math.max(0, Math.round(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };

export function createTag(world, npcs, ui) {
  const T = { game: null, near: null, frozen: false };
  T.findNear = P => {
    let best = 7, hit = null;
    for (const n of npcs.npcs) { const d = Math.hypot(n.x - P.pos.x, n.z - P.pos.z); if (d < best) { best = d; hit = n; } }
    T.near = T.game ? null : hit;
  };
  T.start = n => {
    if (T.game || !n) return;
    n.free = true; n.y = 0;
    const meIt = Math.random() < 0.5;
    T.game = { npc: n, it: meIt ? 'me' : 'npc', count: 5, left: LEN, me: 0, them: 0, immune: 0, det: 0, detT: 0, sign: 1 };
    ui.toast(meIt ? "You're it" : n.name + ' is it', meIt ? 'Count to five, then chase' : '3 minutes · least time "it" wins · run!');
  };
  T.end = left => {
    const g = T.game; if (!g) return;
    T.game = null; T.frozen = false; npcs.release(g.npc);
    if (left) ui.toast('You left the game', '');
    else ui.toast(g.me < g.them ? 'You win' : g.me > g.them ? g.npc.name + ' wins' : 'Tie', `Time spent "it" · you ${mmss(g.me)} · ${g.npc.name} ${mmss(g.them)}`);
    ui.status('');
  };
  T.update = (dt, P) => {
    const g = T.game; if (!g) return;
    const n = g.npc, dx = P.pos.x - n.x, dz = P.pos.z - n.z, d = Math.hypot(dx, dz) || 0.01, meIt = g.it === 'me';
    g.immune -= dt;
    if (g.count > 0) g.count -= dt; else { g.left -= dt; if (meIt) g.me += dt; else g.them += dt; }
    T.frozen = meIt && g.count > 0;
    // the student: chase when it, otherwise keep away (and drift back toward campus when far out)
    let ang = meIt ? Math.atan2(-dx, -dz) : Math.atan2(dx, dz), speed = meIt ? (d < 45 ? 7.6 : 2.5) : (g.count > 0 ? 0 : 8.8);
    if (meIt) { const r = Math.hypot(n.x, n.z); if (r > 650) { const home = Math.atan2(-n.x, -n.z); let k = home - ang; k = Math.atan2(Math.sin(k), Math.cos(k)); ang += k * Math.min(0.8, (r - 650) / 300); } }
    if (g.detT > 0) { ang += g.det; g.detT -= dt; }
    const ox = n.x, oz = n.z;
    n.x += Math.sin(ang) * speed * dt; n.z += Math.cos(ang) * speed * dt; world.collide(n, 0.42, 0);
    const mx = n.x - ox, mz = n.z - oz, moved = Math.hypot(mx, mz);
    if (speed > 0 && moved < speed * dt * 0.45 && g.detT <= 0) { if (Math.random() < 0.3) g.sign = -g.sign; g.det = g.sign * 1.35; g.detT = 0.9; }
    if (moved > 1e-4) { let k = Math.atan2(-mx, -mz) - n.yaw; k = Math.atan2(Math.sin(k), Math.cos(k)); n.yaw += k * Math.min(1, dt * 10); }
    n.amp += ((moved > 1e-3 ? 1 : 0) - n.amp) * Math.min(1, dt * 8); n.phase += dt * (speed > 0 ? 5.5 + speed * 0.9 : 0);
    n.y = world.groundY(n.x, n.z);
    if (d < REACH && Math.abs(P.pos.y - n.y) < 2.2 && g.immune <= 0 && g.count <= 0) {
      g.it = meIt ? 'npc' : 'me'; g.immune = 1.5; g.count = 3;
      ui.toast(meIt ? 'You tagged ' + n.name : "Tagged! You're it", meIt ? n.name + ' is it · run!' : 'Count to three, then chase');
    }
    if (g.left <= 0) return T.end(false);
    const who = g.it === 'me' ? "You're it" : n.name + ' is it';
    ui.status(g.count > 0 ? `${who} · ${Math.ceil(g.count)}` : `${who} · ${mmss(g.left)} · you ${mmss(g.me)} – ${mmss(g.them)} ${n.name} · ${Math.round(d)} m`);
  };
  return T;
}

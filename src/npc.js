import { Characters, LOOKS } from './characters.js';

// Students wandering the footpath network.
const pick = (a, r) => a[Math.floor(r * a.length) % a.length];
const NAMES = 'Alex Sam Priya Jordan Wei Maya Diego Aisha Noah Emma Liam Olivia Arjun Sofia Ethan Hana Lucas Zoe Omar Chloe Ben Nia Kai Ava Ravi Leah Mateo Grace Yuki Isaac Tara Cole Mei Jack Ana Dev Ella Finn Ivy Jin Kate Leo Mia Nate Rosa Seth Uma Vik Wren Zane'.split(' ');

export function createNPCs(scene, world, count) {
  const nodes = new Map(), list = [];
  const node = (x, z) => { const k = x + ',' + z; let n = nodes.get(k); if (!n) { n = { x, z, e: [] }; nodes.set(k, n); list.push(n); } return n; };
  for (const r of world.data.roads) {
    if (r.k !== 1 && r.k !== 2) continue;
    for (let i = 0; i + 3 < r.p.length; i += 2) {
      if (Math.hypot(r.p[i], r.p[i + 1]) > 950) continue;
      const a = node(r.p[i], r.p[i + 1]), b = node(r.p[i + 2], r.p[i + 3]); if (a !== b) { a.e.push(b); b.e.push(a); }
    }
  }
  const walkable = list.filter(n => n.e.length > 0);
  const chars = new Characters(scene, count, false); chars.setCount(count);
  const npcs = [];
  for (let i = 0; i < count; i++) {
    const a = walkable[Math.floor(Math.random() * walkable.length)], b = a.e[Math.floor(Math.random() * a.e.length)];
    const run = Math.random() < 0.12;
    npcs.push({ a, b, t: Math.random(), speed: run ? 3.6 + Math.random() : 1.25 + Math.random() * 0.6, amp: run ? 1 : 0.55, phase: Math.random() * 6, side: (Math.random() - 0.5) * 1.4, x: a.x, z: a.z, yaw: 0, y: 0, free: false, name: NAMES[i % NAMES.length] + ' ' + 'ABCDEFGHJKLMNPRSTW'[Math.floor(Math.random() * 18)] + '.' });
    chars.setLook(i, { shirt: pick(LOOKS.shirt, Math.random() * 0.75), pants: pick(LOOKS.pants, Math.random()), skin: pick(LOOKS.skin, Math.random()), hair: pick(LOOKS.hair, Math.random()) });
  }
  return {
    npcs,
    // hand a student back to the path network after a tag game
    release(n) {
      let best = 1e9, node = walkable[0];
      for (const w of walkable) { const d = Math.abs(w.x - n.x) + Math.abs(w.z - n.z); if (d < best) { best = d; node = w; } }
      n.a = node; n.b = node.e[0]; n.t = 0; n.free = false; n.amp = n.speed > 3 ? 1 : 0.55; n.y = 0;
    },
    update(dt) {
      npcs.forEach((n, i) => {
        if (n.free) { chars.pose(i, n.x, n.y, n.z, n.yaw, n.phase, n.amp, false); return; } // driven by the tag game
        const dx = n.b.x - n.a.x, dz = n.b.z - n.a.z, len = Math.hypot(dx, dz) || 0.01;
        n.t += n.speed * dt / len;
        if (n.t >= 1) { // pick the next leg, avoiding a U-turn when there is a choice
          const opts = n.b.e.filter(e => e !== n.a), next = opts.length ? opts[Math.floor(Math.random() * opts.length)] : n.a;
          n.a = n.b; n.b = next; n.t = 0; return;
        }
        const yaw = Math.atan2(-dx, -dz); let d = yaw - n.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); n.yaw += d * Math.min(1, dt * 6);
        n.x = n.a.x + dx * n.t - dz / len * n.side; n.z = n.a.z + dz * n.t + dx / len * n.side; n.phase += dt * n.speed * 2.6;
        chars.pose(i, n.x, world.groundY(n.x, n.z), n.z, n.yaw, n.phase, n.amp, false);
      });
      chars.commit();
    },
  };
}

// North-up round minimap: the whole campus is drawn once to an offscreen canvas, then blitted around the player.
const S = 0.6; // px per metre

export function createMinimap(canvas, world) {
  const d = world.data; let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9;
  for (const b of d.buildings) { x0 = Math.min(x0, b.bb[0]); x1 = Math.max(x1, b.bb[2]); z0 = Math.min(z0, b.bb[1]); z1 = Math.max(z1, b.bb[3]); }
  x0 -= 60; z0 -= 60; x1 += 60; z1 += 60;
  const off = document.createElement('canvas'); off.width = Math.ceil((x1 - x0) * S); off.height = Math.ceil((z1 - z0) * S);
  const g = off.getContext('2d'); g.fillStyle = '#dfe6cf'; g.fillRect(0, 0, off.width, off.height);
  const path = p => { g.beginPath(); for (let i = 0; i < p.length; i += 2) g[i ? 'lineTo' : 'moveTo']((p[i] - x0) * S, (p[i + 1] - z0) * S); };
  const fills = { grass: '#bcd6a0', scrub: '#a9c78e', wood: '#9dbf85', parking: '#d6d4cf', pitch: '#9fcf8a', track: '#d9a48f', sand: '#ecdfb8', water: '#9cc4e4' };
  for (const a of d.areas) { path(a.p); g.closePath(); g.fillStyle = fills[a.k]; g.fill(); }
  if (d.stadium) { path(d.stadium); g.closePath(); g.fillStyle = '#c9c2b2'; g.fill(); }
  g.lineCap = g.lineJoin = 'round';
  for (const pass of [0, 1]) for (const r of d.roads) {
    if ((r.k === 0) !== (pass === 1)) continue;
    path(r.p); g.strokeStyle = r.k === 0 ? '#ffffff' : r.k === 3 ? '#9a938a' : '#f3ecdc'; g.lineWidth = Math.max(0.8, r.w * S * (r.k === 0 ? 1 : 0.8)); g.stroke();
  }
  for (const b of d.buildings) { path(b.p); g.closePath(); g.fillStyle = b.k === 0 ? '#c9a37f' : '#d8cbb8'; g.fill(); }
  const ctx = canvas.getContext('2d'), R = canvas.width / 2, ZOOM = 1.15;
  return {
    // whole-campus view for the M map
    full(c, px, pz, yaw, marks) {
      const g2 = c.getContext('2d'), k = Math.min(c.width / off.width, c.height / off.height), ox = (c.width - off.width * k) / 2, oy = (c.height - off.height * k) / 2;
      g2.fillStyle = '#dfe6cf'; g2.fillRect(0, 0, c.width, c.height); g2.drawImage(off, ox, oy, off.width * k, off.height * k);
      const X = x => ox + (x - x0) * S * k, Z = z => oy + (z - z0) * S * k;
      g2.font = '500 11px Inter, sans-serif'; g2.textAlign = 'center';
      for (const m of marks) { g2.fillStyle = m.c; g2.beginPath(); g2.arc(X(m.x), Z(m.z), 4, 0, 7); g2.fill(); if (m.n) { g2.fillStyle = '#1a1a1a'; g2.fillText(m.n, X(m.x), Z(m.z) - 8); } }
      g2.save(); g2.translate(X(px), Z(pz)); g2.rotate(-yaw); g2.beginPath(); g2.moveTo(0, -11); g2.lineTo(7, 8); g2.lineTo(0, 4); g2.lineTo(-7, 8); g2.closePath();
      g2.fillStyle = '#cfb991'; g2.strokeStyle = '#111'; g2.lineWidth = 2; g2.stroke(); g2.fill(); g2.restore();
    },
    draw(px, pz, yaw, others) {
      ctx.save(); ctx.clearRect(0, 0, R * 2, R * 2);
      ctx.beginPath(); ctx.arc(R, R, R, 0, 7); ctx.clip(); ctx.fillStyle = '#dfe6cf'; ctx.fillRect(0, 0, R * 2, R * 2);
      ctx.translate(R, R); ctx.scale(ZOOM, ZOOM); ctx.drawImage(off, -(px - x0) * S, -(pz - z0) * S);
      ctx.fillStyle = '#1d1d1d';
      for (const o of others) { ctx.fillStyle = o.c || '#1d1d1d'; ctx.beginPath(); ctx.arc((o.x - px) * S, (o.z - pz) * S, 2.2, 0, 7); ctx.fill(); }
      ctx.restore();
      ctx.save(); ctx.translate(R, R); ctx.rotate(-yaw);
      ctx.beginPath(); ctx.moveTo(0, -9); ctx.lineTo(6, 7); ctx.lineTo(0, 3.5); ctx.lineTo(-6, 7); ctx.closePath();
      ctx.fillStyle = '#cfb991'; ctx.strokeStyle = '#111'; ctx.lineWidth = 2; ctx.stroke(); ctx.fill(); ctx.restore();
    },
  };
}

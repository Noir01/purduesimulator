// Optional presence: share position with everyone else on the page. The game runs fine if the socket never opens.
export function createNet(getState) {
  const net = { id: null, players: new Map(), online: 0, onChat: null, say: t => { if (ws?.readyState === 1) { ws.send(JSON.stringify({ chat: t })); return true; } return false; } };
  let ws, timer;
  const connect = () => {
    try { const u = new URL('ws', location.href); u.protocol = u.protocol === 'https:' ? 'wss:' : 'ws:'; ws = new WebSocket(u); } catch { return; }
    ws.onmessage = ev => {
      let m; try { m = JSON.parse(ev.data); } catch { return; }
      if (m.chat) { net.onChat?.(m.chat); return; }
      net.id = m.you; net.online = Object.keys(m.p).length;
      const seen = new Set();
      for (const id in m.p) {
        if (id === String(m.you)) continue; seen.add(id);
        const s = m.p[id]; let p = net.players.get(id);
        if (!p) { p = { x: s.x, y: s.y, z: s.z, yaw: s.yaw, phase: 0, fresh: true }; net.players.set(id, p); }
        if (p.name !== s.n || String(p.look) !== String(s.c)) p.fresh = true;
        Object.assign(p, { tx: s.x, ty: s.y, tz: s.z, tyaw: s.yaw, riding: s.r, amp: s.a, name: s.n, look: s.c });
      }
      for (const id of net.players.keys()) if (!seen.has(id)) { net.players.get(id).gone = true; }
    };
    ws.onopen = () => { timer = setInterval(() => { const s = getState(); if (s && ws.readyState === 1) ws.send(JSON.stringify(s)); }, 100); };
    ws.onclose = () => { clearInterval(timer); net.online = 0; for (const p of net.players.values()) p.gone = true; setTimeout(connect, 4000); };
    ws.onerror = () => {};
  };
  connect();
  return net;
}

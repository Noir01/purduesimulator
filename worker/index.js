// Cloudflare Worker: static files come from dist/ (see wrangler.jsonc); /ws and /api/hop go to one
// Durable Object that relays presence and chat and keeps the fountain-run leaderboard.
import { DurableObject } from 'cloudflare:workers';

const num = (v, lim) => (typeof v === 'number' && isFinite(v) ? Math.max(-lim, Math.min(lim, v)) : 0);
const clean = s => String(s || '').replace(/[^\p{L}\p{N} ._'-]/gu, '').trim().slice(0, 16);
const json = (obj, status = 200) => new Response(JSON.stringify(obj), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });

export class Campus extends DurableObject {
  players = new Map(); nextId = 1; timer = null;

  async fetch(req) {
    const path = new URL(req.url).pathname;
    if (path.endsWith('/api/hop')) return this.hop(req);
    if (req.headers.get('Upgrade') !== 'websocket') return new Response('Expected WebSocket', { status: 426 });
    if (this.players.size >= 200) return new Response('Campus is full', { status: 503 });
    const [client, ws] = Object.values(new WebSocketPair());
    ws.accept(); this.join(ws);
    return new Response(null, { status: 101, webSocket: client });
  }

  join(ws) {
    const me = { id: this.nextId++, state: null, said: 0 }; this.players.set(ws, me);
    const leave = () => { this.players.delete(ws); if (!this.players.size) { clearInterval(this.timer); this.timer = null; } };
    ws.addEventListener('close', leave); ws.addEventListener('error', leave);
    ws.addEventListener('message', ev => {
      try {
        if (typeof ev.data !== 'string' || ev.data.length > 2048) return;
        const m = JSON.parse(ev.data);
        if (typeof m.chat === 'string') { // campus chat: one short line a second
          const t = m.chat.replace(/\s+/g, ' ').trim().slice(0, 120), now = Date.now();
          if (!t || now - me.said < 1000) return; me.said = now;
          this.send(() => JSON.stringify({ chat: { id: me.id, n: me.state?.n || '', t } }));
          return;
        }
        me.state = { x: num(m.x, 5000), y: num(m.y, 500), z: num(m.z, 5000), yaw: num(m.yaw, 100), a: num(m.a, 1), r: m.r ? 1 : 0, n: String(m.n || '').slice(0, 20), c: Array.isArray(m.c) ? m.c.slice(0, 4).map(v => num(v, 0xffffff) | 0) : [] };
      } catch {}
    });
    this.timer ??= setInterval(() => {
      const p = {}; for (const { id, state } of this.players.values()) if (state) p[id] = state;
      this.send(({ id }) => JSON.stringify({ you: id, p }));
    }, 100);
  }

  send(make) {
    for (const [ws, me] of this.players) { try { ws.send(make(me)); } catch { this.players.delete(ws); } }
  }

  // The body is read before the board so no request can interleave between the storage get and put.
  async hop(req) {
    if (req.method === 'GET') return json(((await this.ctx.storage.get('board')) || []).slice(0, 10));
    if (req.method !== 'POST') return json({}, 405);
    let m; try { m = JSON.parse(await req.text()); } catch { return json({}, 400); }
    const ms = Math.round(m?.ms), name = clean(m?.name) || 'Boilermaker';
    if (!(ms >= 15000 && ms < 36e5) || typeof m.fun !== 'boolean') return json({}, 400);
    let board = (await this.ctx.storage.get('board')) || [];
    board.push({ name, ms, fun: m.fun, at: Date.now() }); board.sort((a, b) => a.ms - b.ms); board = board.slice(0, 50);
    await this.ctx.storage.put('board', board);
    return json({ rank: board.findIndex(b => b.ms === ms && b.name === name) + 1, top: board.slice(0, 10) });
  }
}

// Reads at most `max` bytes of a request body in the stateless Worker, so an oversized upload never reaches the Durable Object.
async function capped(req, max) {
  if (+req.headers.get('Content-Length') > max) return null;
  const chunks = []; let size = 0;
  for await (const c of req.body || []) { size += c.byteLength; if (size > max) return null; chunks.push(c); }
  return new Blob(chunks);
}

export default {
  async fetch(req, env) {
    const path = new URL(req.url).pathname;
    if (path === '/api/hop' && req.method === 'POST') {
      const body = await capped(req, 500); if (!body) return json({}, 413);
      req = new Request(req.url, { method: 'POST', body });
    }
    if (path === '/ws' || path === '/api/hop') return env.CAMPUS.get(env.CAMPUS.idFromName('campus')).fetch(req);
    return env.ASSETS.fetch(req);
  },
};

// Production server: static files from dist/ plus a tiny WebSocket presence relay at /ws.
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import zlib from 'node:zlib';
import { WebSocketServer } from 'ws';

const __dirname = fileURLToPath(new URL('.', import.meta.url));

const ROOT = path.join(__dirname, 'dist'), PORT = +process.env.PORT || 3000;
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.ico': 'image/x-icon' };
const cache = new Map();

// fountain-run leaderboard, kept in a small JSON file
const BOARD = path.join(process.env.DATA_DIR || __dirname, 'board.json');
let board = []; try { board = JSON.parse(fs.readFileSync(BOARD, 'utf8')); } catch {}
const clean = s => String(s || '').replace(/[^\p{L}\p{N} ._'-]/gu, '').trim().slice(0, 16);
function api(req, res) {
  const send = (code, obj) => { res.writeHead(code, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }); res.end(JSON.stringify(obj)); };
  if (req.method === 'GET') return send(200, board.slice(0, 10));
  if (req.method !== 'POST') return send(405, {});
  let body = ''; req.on('data', c => { body += c; if (body.length > 500) req.destroy(); });
  req.on('end', () => {
    try {
      const m = JSON.parse(body), ms = Math.round(m.ms), name = clean(m.name) || 'Boilermaker';
      if (!(ms >= 15000 && ms < 36e5) || typeof m.fun !== 'boolean') return send(400, {});
      board.push({ name, ms, fun: m.fun, at: Date.now() }); board.sort((a, b) => a.ms - b.ms); board = board.slice(0, 50);
      fs.writeFile(BOARD, JSON.stringify(board), () => {});
      send(200, { rank: board.findIndex(b => b.ms === ms && b.name === name) + 1, top: board.slice(0, 10) });
    } catch { send(400, {}); }
  });
}

const server = http.createServer((req, res) => {
  if (req.url.split('?')[0].endsWith('/api/hop')) return api(req, res);
  let p = decodeURIComponent(req.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html';
  const file = path.join(ROOT, path.normalize(p));
  if (!file.startsWith(ROOT)) { res.writeHead(403); return res.end(); }
  fs.readFile(file, (err, buf) => {
    if (err) { res.writeHead(404); return res.end('Not found'); }
    const ext = path.extname(file), head = { 'Content-Type': TYPES[ext] || 'application/octet-stream', 'Cache-Control': p.startsWith('/assets/') ? 'public, max-age=31536000, immutable' : 'no-cache' };
    if (/\.(js|css|json|html|svg)$/.test(ext) && /\bgzip\b/.test(req.headers['accept-encoding'] || '')) {
      if (!cache.has(file) || cache.get(file).len !== buf.length) cache.set(file, { len: buf.length, gz: zlib.gzipSync(buf) });
      head['Content-Encoding'] = 'gzip'; buf = cache.get(file).gz;
    }
    head['Content-Length'] = buf.length; res.writeHead(200, head); res.end(buf);
  });
});

const wss = new WebSocketServer({ server, path: '/ws', maxPayload: 2048 });
const players = new Map(); let nextId = 1;
const num = (v, lim) => (typeof v === 'number' && isFinite(v) ? Math.max(-lim, Math.min(lim, v)) : 0);
wss.on('connection', ws => {
  if (players.size >= 200) return ws.close();
  const id = nextId++; players.set(ws, { id, state: null });
  ws.on('message', data => {
    try {
      const m = JSON.parse(data), me = players.get(ws);
      if (typeof m.chat === 'string') { // campus chat: one short line a second
        const t = m.chat.replace(/\s+/g, ' ').trim().slice(0, 120), now = Date.now();
        if (!t || now - (me.said || 0) < 1000) return; me.said = now;
        const out = JSON.stringify({ chat: { id, n: me.state?.n || '', t } });
        for (const c of players.keys()) if (c.readyState === 1) c.send(out);
        return;
      }
      players.get(ws).state = { x: num(m.x, 5000), y: num(m.y, 500), z: num(m.z, 5000), yaw: num(m.yaw, 100), a: num(m.a, 1), r: m.r ? 1 : 0, n: String(m.n || '').slice(0, 20), c: Array.isArray(m.c) ? m.c.slice(0, 4).map(v => num(v, 0xffffff) | 0) : [] };
    } catch {}
  });
  ws.on('close', () => players.delete(ws));
  ws.on('error', () => players.delete(ws));
});
setInterval(() => {
  const p = {}; for (const { id, state } of players.values()) if (state) p[id] = state;
  for (const [ws, { id }] of players) if (ws.readyState === 1) ws.send(JSON.stringify({ you: id, p }));
}, 100);

server.listen(PORT, () => console.log('Purdue Simulator on http://localhost:' + PORT));

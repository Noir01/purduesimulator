// Production server: static files from dist/ plus a tiny WebSocket presence relay at /ws.
const http = require('http'), fs = require('fs'), path = require('path'), zlib = require('zlib');
const { WebSocketServer } = require('ws');

const ROOT = path.join(__dirname, 'dist'), PORT = +process.env.PORT || 3000;
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.ico': 'image/x-icon' };
const cache = new Map();

const server = http.createServer((req, res) => {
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
      const m = JSON.parse(data);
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

// Dev tool: screenshots of the running game through a Chrome DevTools endpoint (default http://localhost:29229).
// Run `npm run build && PORT=3000 node server.js` first (restart the server after every build), then:
//   node tools/shot.mjs name x z yaw pitch dist [name x z yaw pitch dist ...]
import WebSocket from 'ws';
import fs from 'fs';
const a = process.argv.slice(2); fs.mkdirSync('shots', { recursive: true });
const t = await (await fetch('http://localhost:29229/json/new?about:blank', { method: 'PUT' })).json();
const ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise(r => ws.on('open', r));
let id = 0; const pend = new Map(); const logs = [];
ws.on('message', m => { const d = JSON.parse(m); if (d.id) pend.get(d.id)?.(d); else if (d.method === 'Log.entryAdded') logs.push(JSON.stringify(d.params).slice(0, 500)); else if (d.method === 'Runtime.exceptionThrown' || (d.method === 'Runtime.consoleAPICalled' && ['error', 'warning'].includes(d.params.type))) logs.push(JSON.stringify(d.params).slice(0, 400)); });
const send = (method, params = {}) => new Promise(r => { pend.set(++id, r); ws.send(JSON.stringify({ id, method, params })); });
const ev = async e => (await send('Runtime.evaluate', { expression: e, awaitPromise: true, returnByValue: true })).result?.result?.value;
const sleep = ms => new Promise(r => setTimeout(r, ms));
await send('Runtime.enable'); await send('Log.enable'); await send('Network.enable'); await send('Network.setCacheDisabled', { cacheDisabled: true }); await send('Page.navigate', { url: 'http://localhost:3000/?t=' + Date.now() }); await sleep(3000); await send('Page.bringToFront');
await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 720, deviceScaleFactor: 1, mobile: false });
for (let i = 0; i < 90 && !(await ev('!!window.sim')); i++) await sleep(1000);
console.log('sim', await ev('!!window.sim'), logs.join('\n')); if (!(await ev('!!window.sim'))) process.exit(1);
await ev('sim.play(); sim.setHour(14); sim.opts.weather = "clear"; 1');
for (let i = 0; i < a.length; i += 6) {
  const [n, x, z, yaw, pitch, dist] = a.slice(i, i + 6);
  await ev(`sim.P.pos.set(${x},0,${z}); sim.cam.yaw=${yaw}; sim.cam.pitch=${pitch}; sim.cam.dist=${dist}; 1`);
  await sleep(7000);
  const s = await send('Page.captureScreenshot', { format: 'jpeg', quality: 80 });
  fs.writeFileSync(`shots/${n}.jpg`, Buffer.from(s.result.data, 'base64'));
}
console.log(logs.join('\n') || 'no console errors');
await fetch('http://localhost:29229/json/close/' + t.id); ws.close();

// Brain Racers - tiny relay server. Serves the game and syncs players over WebSocket.
const http = require('http');
const fs = require('fs');
const path = require('path');
const { WebSocketServer } = require('ws');

const PORT = process.env.PORT || 3000;
const INDEX = path.join(__dirname, 'public', 'index.html');

const server = http.createServer((req, res) => {
  fs.readFile(INDEX, (err, data) => {
    if (err) { res.writeHead(500); return res.end('index.html missing'); }
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(data);
  });
});

const wss = new WebSocketServer({ server, maxPayload: 8 * 1024 });
const rooms = new Map(); // roomName -> Map(id -> {ws, presence})
let counter = 0;

function send(ws, obj) { if (ws.readyState === 1) ws.send(JSON.stringify(obj)); }

wss.on('connection', (ws, req) => {
  const url = new URL(req.url, 'http://x');
  const roomName = (url.searchParams.get('room') || 'lobby').slice(0, 32).replace(/[^\w-]/g, '') || 'lobby';
  if (!rooms.has(roomName)) rooms.set(roomName, new Map());
  const room = rooms.get(roomName);
  if (room.size >= 8) { send(ws, { t: 'full' }); return ws.close(); }

  const id = 'p' + String(++counter).padStart(8, '0'); // sortable = join order
  const me = { ws, presence: {} };
  room.set(id, me);

  const snapshot = {};
  room.forEach((v, k) => { snapshot[k] = v.presence; });
  send(ws, { t: 'hello', id, peers: snapshot });
  room.forEach((v, k) => { if (k !== id) send(v.ws, { t: 'u', id, patch: {} }); });

  ws.on('message', (raw) => {
    let m; try { m = JSON.parse(raw); } catch { return; }
    if (m.t !== 'p' || typeof m.patch !== 'object' || !m.patch) return;
    for (const k of Object.keys(m.patch)) {
      if (m.patch[k] === null) delete me.presence[k]; else me.presence[k] = m.patch[k];
    }
    room.forEach((v, k) => { if (k !== id) send(v.ws, { t: 'u', id, patch: m.patch }); });
  });

  ws.on('close', () => {
    room.delete(id);
    room.forEach((v) => send(v.ws, { t: 'l', id }));
    if (!room.size) rooms.delete(roomName);
  });
});

server.listen(PORT, () => console.log('Brain Racers running on http://localhost:' + PORT));

// Servidor do ROUBA-BOSS: entrega a pasta dist/ e hospeda salas online (WebSocket em /ws).
// A simulação roda aqui (autoritativa, 30 passos/s); os clientes mandam só entradas e recebem estados a 20 Hz.
import http from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { WebSocketServer } from 'ws';
import { cleanLook } from '../src/shared/look.js';
import { Sim, TICK } from '../src/shared/sim.js';
import { MODES, BOSSES } from '../src/shared/bosses.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST = path.join(root, 'dist');
const PORT = +(process.env.PORT || 8080);
const HOST = process.env.HOST || '0.0.0.0';
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.json': 'application/json' };

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, 'http://x');
    if (url.pathname === '/health') { res.writeHead(200, { 'content-type': 'application/json' }); res.end(JSON.stringify({ ok: true, rooms: rooms.size })); return; }
    let p = decodeURIComponent(url.pathname); if (p.endsWith('/')) p += 'index.html';
    const file = path.normalize(path.join(DIST, p));
    if (!file.startsWith(DIST)) { res.writeHead(403); res.end(); return; }
    const st = await stat(file).catch(() => null);
    if (!st || !st.isFile()) { res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' }); res.end('Não encontrado. Rode "npm run build" antes de "npm start".'); return; }
    const body = await readFile(file);
    res.writeHead(200, { 'content-type': TYPES[path.extname(file)] || 'application/octet-stream', 'cache-control': p.endsWith('sw.js') || p.endsWith('.html') ? 'no-cache' : 'public, max-age=3600' });
    res.end(body);
  } catch (e) { res.writeHead(500); res.end('erro'); }
});

// ------------------------------------------------------------------ salas
const rooms = new Map();
const ALPHA = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
const code = () => { let c; do { c = Array.from({ length: 4 }, () => ALPHA[Math.floor(Math.random() * ALPHA.length)]).join(''); } while (rooms.has(c)); return c; };
const clean = (s, n = 14) => String(s || '').replace(/[<>]/g, '').trim().slice(0, n) || 'Guerreiro';
const BOT_NAMES = ['Brasa', 'Faísca', 'Trovão', 'Raio', 'Pedrita', 'Cometa', 'Vulcão', 'Nimbus'];
function sanitizeCfg(c = {}) {
  return {
    mode: MODES[c.mode] ? c.mode : 'rouba',
    boss: c.boss === 'aleatorio' || BOSSES[c.boss] ? c.boss : 'aleatorio',
    players: Math.max(2, Math.min(8, +c.players || 4)),
    difficulty: ['facil', 'normal', 'dificil'].includes(c.difficulty) ? c.difficulty : 'normal',
  };
}
let nextId = 1;
function roomState(r, you) { return { t: 'room', code: r.code, you, host: r.host, players: r.clients.map((c) => ({ id: c.id, name: c.name })), cfg: r.cfg, playing: !!r.sim }; }
function broadcastRoom(r) { for (const c of r.clients) send(c.ws, roomState(r, c.id)); }
function send(ws, m) { if (ws.readyState === 1) ws.send(typeof m === 'string' ? m : JSON.stringify(m)); }

function startMatch(r) {
  const cfg = r.cfg; const n = cfg.mode === 'duelo' ? 2 : Math.max(cfg.players, r.clients.length);
  const players = r.clients.slice(0, cfg.mode === 'duelo' ? 2 : 8).map((c) => ({ id: c.id, name: c.name, bot: false, look: c.look }));
  for (let i = players.length; i < n; i++) players.push({ id: 'bot' + i, name: BOT_NAMES[i % BOT_NAMES.length], bot: true });
  r.seed = `sala-${r.code}-${Date.now()}`;
  r.sim = new Sim({ seed: r.seed, mode: cfg.mode, players, bossChoice: cfg.boss, difficulty: cfg.difficulty });
  r.fx = []; r.tick = 0;
  for (const c of r.clients) { c.ops = 0; send(c.ws, { t: 'start', seed: r.seed, you: c.id, cfg }); }
  r.timer = setInterval(() => stepRoom(r), TICK * 1000);
  r.endAt = 0;
}
function stepRoom(r) {
  const s = r.sim; if (!s) return;
  s.step(); r.fx.push(...s.takeFx()); r.tick++;
  if (r.tick % 2 === 0 || s.over) { // 15 Hz, com os eventos acumulados
    const { ops, opsAt, opsEnd, ...rest } = s.snapshot(s.world.ops.length);
    for (const c of r.clients) {
      if (!s.player(c.id)) continue;
      const msg = { ...rest, k: 'snap', opsAt: c.ops, ops: s.world.ops.slice(c.ops), opsEnd: s.world.ops.length, fx: r.fx };
      c.ops = s.world.ops.length;
      send(c.ws, msg);
    }
    r.fx = [];
  }
  if (s.over) {
    r.endAt = r.endAt || Date.now();
    if (Date.now() - r.endAt > 4000) { clearInterval(r.timer); r.sim = null; broadcastRoom(r); }
  }
}
function leave(c) {
  const r = c.room; if (!r) return;
  r.clients = r.clients.filter((x) => x !== c); c.room = null;
  if (r.sim) { const p = r.sim.player(c.id); if (p) { p.bot = true; p.connected = false; } }
  if (!r.clients.length) { clearInterval(r.timer); rooms.delete(r.code); return; }
  if (r.host === c.id) r.host = r.clients[0].id;
  broadcastRoom(r);
}

const wss = new WebSocketServer({ server, path: '/ws', maxPayload: 16 * 1024, perMessageDeflate: { threshold: 512 } });
wss.on('connection', (ws) => {
  const c = { ws, id: 'p' + nextId++, name: 'Guerreiro', look: null, room: null, ops: 0, last: 0 };
  ws.on('message', (data) => {
    let m; try { m = JSON.parse(data); } catch { return; }
    if (!m || typeof m.t !== 'string') return;
    if (m.t === 'create') {
      if (c.room) leave(c);
      c.name = clean(m.name); c.look = cleanLook(m.look);
      const r = { code: code(), host: c.id, clients: [c], cfg: sanitizeCfg(m.cfg), sim: null };
      rooms.set(r.code, r); c.room = r; broadcastRoom(r);
    } else if (m.t === 'join') {
      const r = rooms.get(String(m.code || '').toUpperCase());
      if (!r) { send(ws, { t: 'err', msg: 'Sala não encontrada.' }); return; }
      if (r.clients.length >= 8) { send(ws, { t: 'err', msg: 'Sala cheia (8 jogadores).' }); return; }
      if (c.room) leave(c);
      c.name = clean(m.name); c.look = cleanLook(m.look); c.room = r; r.clients.push(c); broadcastRoom(r);
      if (r.sim && !r.sim.over) { // entra no meio da partida como jogador novo, se houver vaga
        if (r.cfg.mode !== 'duelo' && r.sim.players.length < 8 && r.sim.addPlayer({ id: c.id, name: c.name, look: c.look })) { c.ops = 0; send(ws, { t: 'start', seed: r.seed, you: c.id, cfg: r.cfg }); }
      }
    } else if (m.t === 'look') {
      c.look = cleanLook(m.look); if (c.room?.sim) c.room.sim.setLook(c.id, c.look);
    } else if (m.t === 'cfg') {
      const r = c.room; if (!r || r.host !== c.id || r.sim) return;
      r.cfg = sanitizeCfg(m.cfg); broadcastRoom(r);
    } else if (m.t === 'start') {
      const r = c.room; if (!r || r.host !== c.id || r.sim) return;
      startMatch(r);
    } else if (m.t === 'leave') leave(c);
    else if (m.t === 'in') {
      const r = c.room; if (!r || !r.sim || !m.i) return;
      r.sim.setInput(c.id, m.i);
    }
  });
  ws.on('close', () => leave(c));
});

server.listen(PORT, HOST, () => {
  console.log(`ROUBA-BOSS rodando em http://localhost:${PORT}  (rede local: http://<seu-ip>:${PORT})`);
});

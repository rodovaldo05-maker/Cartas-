// Teste do servidor online: sala por código, entrada de um segundo jogador, início, estados e entradas.
import test from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import WebSocket from 'ws';

const root = fileURLToPath(new URL('..', import.meta.url));
const PORT = 18000 + Math.floor(Math.random() * 1000);

function client() {
  const ws = new WebSocket(`ws://127.0.0.1:${PORT}/ws`);
  const box = { ws, msgs: [], waiters: [] };
  ws.on('message', (d) => { const m = JSON.parse(d); box.msgs.push(m); for (const w of box.waiters.slice()) if (w.f(m)) { box.waiters.splice(box.waiters.indexOf(w), 1); w.res(m); } });
  box.wait = (f, ms = 5000) => new Promise((res, rej) => { const hit = box.msgs.find(f); if (hit) return res(hit); box.waiters.push({ f, res }); setTimeout(() => rej(new Error('tempo esgotado')), ms); });
  box.send = (m) => ws.send(JSON.stringify(m));
  box.open = new Promise((r) => ws.on('open', r));
  return box;
}

test('servidor: cria sala, segundo jogador entra, partida começa e envia estados', async (t) => {
  const srv = spawn(process.execPath, ['server/index.js'], { cwd: root, env: { ...process.env, PORT: String(PORT), HOST: '127.0.0.1' }, stdio: ['ignore', 'pipe', 'inherit'] });
  t.after(() => srv.kill());
  await new Promise((r) => srv.stdout.on('data', (d) => { if (String(d).includes('rodando')) r(); }));

  const A = client(); await A.open;
  A.send({ t: 'create', name: 'Ana', cfg: { mode: 'rouba', players: 4 } });
  const room = await A.wait((m) => m.t === 'room');
  assert.match(room.code, /^[A-Z]{4}$/);

  const Bc = client(); await Bc.open;
  Bc.send({ t: 'join', code: 'zzzz' });
  assert.equal((await Bc.wait((m) => m.t === 'err')).msg, 'Sala não encontrada.');
  Bc.send({ t: 'join', code: room.code.toLowerCase(), name: 'Beto', look: '-.2E7BD6.FF0000.-.-.-.-.-.-.-:3', evil: '<script>' });
  const r2 = await A.wait((m) => m.t === 'room' && m.players.length === 2);
  assert.deepEqual(r2.players.map((p) => p.name), ['Ana', 'Beto']);

  Bc.send({ t: 'start' }); // só o anfitrião pode começar
  await new Promise((r) => setTimeout(r, 200));
  assert.ok(!Bc.msgs.some((m) => m.t === 'start'));

  A.send({ t: 'start' });
  const st = await Bc.wait((m) => m.t === 'start');
  assert.ok(st.seed && st.you);
  const s1 = await Bc.wait((m) => m.k === 'snap');
  assert.equal(s1.pl.length, 4, '2 humanos + 2 bots');
  // o visual escolhido viaja até os outros jogadores; texto inválido vira o original
  assert.equal(s1.pl.find((p) => p.n === 'Beto').lk, '-.2E7BD6.FF0000.-.-.-.-.-.-.-:3');
  A.send({ t: 'look', look: 'zz:<b>' });
  await new Promise((r) => setTimeout(r, 300));
  assert.equal(Bc.msgs.filter((m) => m.k === 'snap').at(-1).pl.find((p) => p.n === 'Ana').lk, '-.-.-.-.-.-.-.-.-.-:0');
  Bc.send({ t: 'in', i: { mx: 0, mz: 1, press: { jump: true } } });
  await new Promise((r) => setTimeout(r, 600));
  const snaps = Bc.msgs.filter((m) => m.k === 'snap');
  assert.ok(snaps.length >= 8, `recebeu ${snaps.length} estados`);
  assert.ok(snaps.at(-1).t > s1.t);
  A.ws.close(); Bc.ws.close();
});

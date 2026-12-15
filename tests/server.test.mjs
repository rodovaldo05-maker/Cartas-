// Testes de protocolo do servidor online: contas, social, salas por código, duelo completo entre dois clientes
// independentes, antitrapaça, idempotência, reconexão, relógios e recordes transacionais.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { startServer } from '../server/index.js';
import { NetClient } from './netclient.mjs';
import { randomAnswer } from '../scripts/fuzz.mjs';

const silent = { debug() {}, info() {}, warn() {}, error(...a) { if (process.env.DEBUG_TEST) console.error(...a); } };
const tmpDb = () => path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'eclipse-')), 'test.sqlite');
const mulberry = (a) => () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const cmd = () => crypto.randomUUID();
let uniq = 0;
const P = (...a) => { if (process.env.DEBUG_TEST) process.stderr.write(a.join(' ') + '\n'); };
const uname = (p) => `${p}${Date.now().toString(36).slice(-4)}${uniq++}`;

async function boot(extra = {}) {
  const sqlitePath = extra.sqlitePath || tmpDb();
  const s = await startServer({ port: 0, host: '127.0.0.1', sqlitePath, databaseUrl: process.env.TEST_DATABASE_URL || '', secureCookies: false, dev: true, log: silent, registerPerHour: 1000, ...extra });
  return { ...s, base: `http://127.0.0.1:${s.port}`, sqlitePath };
}

/** bot que joga com ações legais aleatórias a partir das projeções recebidas */
function attachBot(c, seed, { surrenderAtTurn = null } = {}) {
  const R = mulberry(seed);
  c.bot = { last: null, actedRev: -1, done: false, rejected: 0 };
  const act = () => {
    const m = c.bot.last; if (!m || c.bot.done) return;
    const v = m.view;
    if (v.result) { c.bot.done = true; return; }
    if (c.bot.actedRev === m.revision) return;
    let action = null;
    if (v.prompt) action = { type: 'answer', promptId: v.prompt.id, value: c.bot.retry ? (v.prompt.kind === 'respond' ? { pass: true } : v.prompt.cancelable ? { cancel: true } : { values: v.prompt.options.slice(0, Math.max(1, v.prompt.min ?? 1)).map((o) => o.v) }) : randomAnswer(v.prompt, R) };
    else if (!v.waiting && v.active === v.viewer && v.legal.length) {
      if (surrenderAtTurn && v.turn >= surrenderAtTurn) action = { type: 'surrender' };
      else {
        const non = v.legal.filter((a) => a.type !== 'surrender' && a.type !== 'answer');
        if (!non.length) return;
        const w = non.map((a) => (a.type === 'endTurn' ? 0.4 : a.type === 'nextPhase' ? 1 : a.type === 'attack' ? 6 : 3));
        let r = R() * w.reduce((x, y) => x + y, 0), i = 0; while (r > w[i]) { r -= w[i]; i++; }
        action = non[Math.min(i, non.length - 1)];
      }
    }
    if (!action) return;
    c.bot.actedRev = m.revision; c.bot.retry = false;
    c.send({ t: 'ACTION_REQUEST', matchId: m.matchId, commandId: cmd(), expectedRevision: m.revision, action });
  };
  c.onMsg = (m) => {
    if ((m.t === 'EVENTS' || m.t === 'STATE_SNAPSHOT') && m.view) { if (!c.bot.last || m.revision >= c.bot.last.revision) c.bot.last = m; act(); }
    if (m.t === 'ACTION_RESULT' && !m.ok) {
      c.bot.rejected++;
      if (m.code === 'illegal') { c.bot.retry = true; c.bot.actedRev = -1; act(); }
      if (m.code === 'rate_limit') setTimeout(() => { c.bot.actedRev = -1; act(); }, 1100);
    }
    if (m.t === 'MATCH_END') c.bot.done = true;
  };
  act();
}

async function pair(s, { format = 'supremo' } = {}) {
  const A = new NetClient(s.base), B = new NetClient(s.base);
  await A.register(uname('ana')); await B.register(uname('bia'));
  await A.connect(); await B.connect();
  return { A, B };
}
async function roomMatch(A, B, { format = 'supremo', deckA = 'off:oficial_roger', deckB = 'off:oficial_carlao' } = {}) {
  const st = await A.request({ t: 'ROOM_CREATE', format }, (m) => m.t === 'ROOM_STATE' && m.room);
  const code = st.room.code;
  await B.request({ t: 'ROOM_JOIN', code }, (m) => m.t === 'ROOM_STATE' && m.room?.members.length === 2);
  await A.request({ t: 'DECK_SELECTED', deckRef: deckA }, (m) => m.t === 'ROOM_STATE' && m.room.members.find((x) => x.userId === A.user.id)?.hasDeck);
  await B.request({ t: 'DECK_SELECTED', deckRef: deckB }, (m) => m.t === 'ROOM_STATE' && m.room.members.find((x) => x.userId === B.user.id)?.hasDeck);
  await A.request({ t: 'READY', ready: true }, (m) => m.t === 'ROOM_STATE' && m.room.members.find((x) => x.userId === A.user.id)?.ready);
  await B.request({ t: 'READY', ready: true }, (m) => m.t === 'ROOM_STATE' && m.room.state === 'pronta');
  const startA = A.wait((m) => m.t === 'MATCH_START'); const startB = B.wait((m) => m.t === 'MATCH_START');
  const snapA = A.wait((m) => m.t === 'STATE_SNAPSHOT'); const snapB = B.wait((m) => m.t === 'STATE_SNAPSHOT');
  A.send({ t: 'ROOM_START' });
  const [ma, mb] = await Promise.all([startA, startB]);
  return { code, ma, mb, sa: await snapA, sb: await snapB };
}

test('contas: cadastro, login, sessão, CSRF, senha, recuperação, enumeração e isolamento', async () => {
  const s = await boot();
  try {
    const A = new NetClient(s.base);
    const name = uname('Joao');
    // validações
    assert.equal((await A.api('POST', '/api/auth/register', { username: 'ab', password: 'x'.repeat(12), confirm: 'x'.repeat(12) })).status, 400);
    assert.equal((await A.api('POST', '/api/auth/register', { username: name, password: 'curta', confirm: 'curta' })).status, 400);
    assert.equal((await A.api('POST', '/api/auth/register', { username: name, password: 'x'.repeat(12), confirm: 'y'.repeat(12) })).status, 400);
    const reg = await A.register(name);
    assert.equal(reg.recoveryCodes.length, 8);
    assert.ok(!JSON.stringify(reg).includes('password_hash'));
    // nome normalizado sem acento/maiúsculas não pode repetir
    const B = new NetClient(s.base);
    const dup = await B.api('POST', '/api/auth/register', { username: name.toUpperCase(), password: 'senha-muito-segura-123', confirm: 'senha-muito-segura-123' });
    assert.equal(dup.status, 409);
    // senha nunca em texto puro no banco
    const row = await s.db.get('SELECT password_hash FROM users WHERE id = $1', [reg.user.id]);
    assert.match(row.password_hash, /^\$argon2id\$|^scrypt\$/);
    // /me exige sessão; mutação exige CSRF
    assert.equal((await B.api('GET', '/api/me')).status, 401);
    assert.equal((await A.api('GET', '/api/me')).status, 200);
    assert.equal((await A.api('PATCH', '/api/me', { displayName: 'Novo Nome' }, { csrf: false })).status, 403);
    assert.equal((await A.api('PATCH', '/api/me', { displayName: 'Novo <b>Nome</b>' })).user.displayName, 'Novo <b>Nome</b>');
    // login errado: mesma mensagem para usuário inexistente e senha incorreta
    const w1 = await B.login(name, 'senha-errada-0000');
    const w2 = await B.login('naoexiste' + uniq, 'senha-errada-0000');
    assert.equal(w1.status, 401); assert.equal(w2.status, 401); assert.equal(w1.error, w2.error);
    // login em "outro dispositivo"
    const B2 = new NetClient(s.base); assert.equal((await B2.login(name)).status, 200);
    // troca de senha encerra sessões antigas
    const ch = await A.api('POST', '/api/auth/password', { current: 'senha-muito-segura-123', newPassword: 'nova-senha-bem-longa-1', confirm: 'nova-senha-bem-longa-1' });
    assert.equal(ch.status, 200);
    assert.equal((await B2.api('GET', '/api/me')).status, 401);
    assert.equal((await A.api('GET', '/api/me')).status, 200);
    // recuperação com código de uso único
    const R = new NetClient(s.base);
    const rec = await R.api('POST', '/api/auth/recover', { username: name, code: reg.recoveryCodes[0], newPassword: 'recuperada-senha-123', confirm: 'recuperada-senha-123' });
    assert.equal(rec.status, 200); assert.equal(rec.recoveryCodesLeft, 7);
    const again = await new NetClient(s.base).api('POST', '/api/auth/recover', { username: name, code: reg.recoveryCodes[0], newPassword: 'recuperada-senha-456', confirm: 'recuperada-senha-456' });
    assert.equal(again.status, 400);
    assert.equal((await A.api('GET', '/api/me')).status, 401, 'recuperação encerra sessões antigas');
    assert.equal((await new NetClient(s.base).login(name, 'recuperada-senha-123')).status, 200);
    // rate limit de login por conta
    const L = new NetClient(s.base); let last;
    for (let i = 0; i < 11; i++) last = await L.login(name, 'errada-errada-errada');
    assert.equal(last.status, 429);
    // logout revoga
    assert.equal((await R.api('POST', '/api/auth/logout')).status, 200);
    assert.equal((await R.api('GET', '/api/me')).status, 401);
  } finally { await s.close(); }
});

test('amizades, bloqueio, baralhos e acesso a recursos de outra conta', async () => {
  const s = await boot();
  try {
    const A = new NetClient(s.base), B = new NetClient(s.base), C = new NetClient(s.base);
    await A.register(uname('amg')); await B.register(uname('bmg')); await C.register(uname('cmg'));
    assert.equal((await A.api('POST', '/api/friends/requests', { publicId: A.user.publicId })).status, 400, 'auto-solicitação');
    const rq = await A.api('POST', '/api/friends/requests', { publicId: B.user.publicId }); assert.equal(rq.status, 200);
    assert.equal((await A.api('POST', '/api/friends/requests', { publicId: B.user.publicId })).status, 409, 'duplicata');
    assert.equal((await C.api('POST', `/api/friends/requests/${rq.requestId}/accept`)).status, 404, 'terceiro não aceita');
    const fb = await B.api('GET', '/api/friends'); assert.equal(fb.incoming.length, 1);
    assert.equal((await B.api('POST', `/api/friends/requests/${rq.requestId}/accept`)).status, 200);
    assert.equal((await A.api('GET', '/api/friends')).friends.length, 1);
    // recusa
    const rq2 = await C.api('POST', '/api/friends/requests', { username: A.user.username }); assert.equal(rq2.status, 200);
    assert.equal((await A.api('POST', `/api/friends/requests/${rq2.requestId}/decline`)).status, 200);
    // remover e bloquear
    assert.equal((await A.api('DELETE', `/api/friends/${B.user.id}`)).status, 200);
    assert.equal((await A.api('GET', '/api/friends')).friends.length, 0);
    assert.equal((await A.api('POST', `/api/blocks/${C.user.id}`)).status, 200);
    assert.equal((await C.api('POST', '/api/friends/requests', { publicId: A.user.publicId })).status, 404, 'bloqueado não envia');
    // baralhos: validação e propriedade
    const off = (await import('../shared/decks.js')).default.decks[0];
    const d = await A.api('POST', '/api/decks', { name: 'Meu Roger', format: 'supremo', cards: off.cards });
    assert.equal(d.status, 200); assert.equal(d.deck.valid, true);
    assert.equal((await A.api('POST', '/api/decks', { name: 'x', format: 'supremo', cards: { 999: 1 } })).status, 400);
    assert.equal((await B.api('PATCH', `/api/decks/${d.deck.id}`, { name: 'roubado' })).status, 404, 'outra conta não edita');
    assert.equal((await B.api('DELETE', `/api/decks/${d.deck.id}`)).status, 404);
    assert.equal((await A.api('PATCH', `/api/decks/${d.deck.id}`, { name: 'v2', revision: 99 })).status, 409, 'conflito de revisão');
    assert.equal((await A.api('PATCH', `/api/decks/${d.deck.id}`, { name: 'v2', revision: 1 })).deck.revision, 2);
    // busca e perfil público
    const sr = await B.api('GET', `/api/players/search?q=${encodeURIComponent(A.user.username.slice(0, 4))}`);
    assert.ok(sr.players.some((p) => p.id === A.user.id));
    assert.ok(!JSON.stringify(sr).includes('hash'));
    const ex = await A.api('GET', '/api/me/export'); assert.equal(ex.decks.length, 1);
  } finally { await s.close(); }
});

test('salas por código: erros, terceiro jogador, formato, troca de deck e duelo completo com recordes únicos', async () => {
  const s = await boot();
  try {
    const { A, B } = await pair(s);
    const C = new NetClient(s.base); await C.register(uname('cc')); await C.connect();
    P('// código inválido');
    // código inválido
    const bad = await C.request({ t: 'ROOM_JOIN', code: 'ZZZZZZZZ' }, (m) => m.t === 'ERROR');
    assert.equal(bad.code, 'room_code');
    const st = await A.request({ t: 'ROOM_CREATE', format: 'supremo' }, (m) => m.t === 'ROOM_STATE' && m.room);
    assert.match(st.room.code, /^[A-HJ-NP-Z2-9]{8}$/);
    await B.request({ t: 'ROOM_JOIN', code: st.room.code.toLowerCase() }, (m) => m.t === 'ROOM_STATE' && m.room?.members.length === 2);
    const full = await C.request({ t: 'ROOM_JOIN', code: st.room.code }, (m) => m.t === 'ERROR');
    assert.equal(full.code, 'room_full');
    P('// formato incompatível de deck');
    // formato incompatível de deck
    const wrong = await B.request({ t: 'DECK_SELECTED', deckRef: 'off:oficial_carlao_classico' }, (m) => m.t === 'ERROR');
    assert.equal(wrong.code, 'deck_format');
    await A.request({ t: 'DECK_SELECTED', deckRef: 'off:oficial_roger' }, (m) => m.t === 'ROOM_STATE');
    await B.request({ t: 'DECK_SELECTED', deckRef: 'off:oficial_carlao' }, (m) => m.t === 'ROOM_STATE');
    await A.request({ t: 'READY', ready: true }, (m) => m.t === 'ROOM_STATE');
    P('// B não vê o deck de A');
    // B não vê o deck de A
    const bv = await B.request({ t: 'READY', ready: true }, (m) => m.t === 'ROOM_STATE' && m.room.state === 'pronta');
    const aMember = bv.room.members.find((x) => x.userId === A.user.id);
    assert.equal(aMember.deckName, undefined); assert.equal(aMember.deckRef, undefined);
    P('// troca de deck após pronto');
    // troca de deck após pronto invalida prontidão
    const sw = await B.request({ t: 'DECK_SELECTED', deckRef: 'off:oficial_alfredo' }, (m) => m.t === 'ROOM_STATE' && m.room.state === 'aguardando');
    assert.equal(sw.room.members.find((x) => x.userId === B.user.id).ready, false);
    P('// somente o anfitrião inicia');
    // somente o anfitrião inicia e somente com ambos prontos
    assert.equal((await A.request({ t: 'ROOM_START' }, (m) => m.t === 'ERROR')).code, 'not_ready');
    await B.request({ t: 'READY', ready: true }, (m) => m.t === 'ROOM_STATE' && m.room.state === 'pronta');
    assert.equal((await B.request({ t: 'ROOM_START' }, (m) => m.t === 'ERROR')).code, 'host');
    P('// mudança de formato invalida');
    // mudança de formato invalida prontidão
    await A.request({ t: 'ROOM_FORMAT', format: 'classico' }, (m) => m.t === 'ROOM_STATE' && m.room.format === 'classico' && m.room.state === 'aguardando');
    await A.request({ t: 'ROOM_FORMAT', format: 'supremo' }, (m) => m.t === 'ROOM_STATE' && m.room.format === 'supremo');
    await A.request({ t: 'READY', ready: true }, (m) => m.t === 'ROOM_STATE');
    await B.request({ t: 'READY', ready: true }, (m) => m.t === 'ROOM_STATE' && m.room.state === 'pronta');
    const startA = A.wait((m) => m.t === 'MATCH_START'); const startB = B.wait((m) => m.t === 'MATCH_START');
    const sa = A.wait((m) => m.t === 'STATE_SNAPSHOT'); const sb = B.wait((m) => m.t === 'STATE_SNAPSHOT');
    A.send({ t: 'ROOM_START' });
    const [ma] = await Promise.all([startA, startB]);
    const [snapA, snapB] = await Promise.all([sa, sb]);
    P('// após começar, o código');
    // após começar, o código não admite novo duelista
    assert.equal((await C.request({ t: 'ROOM_JOIN', code: st.room.code }, (m) => m.t === 'ERROR')).code, 'room_started');
    P('// visão isolada');
    // visão isolada: mão rival oculta, sem semente
    const oppHand = snapB.view.players[snapA.seat].hand;
    assert.ok(oppHand.length === 5 && oppHand.every((c) => c.id === null && c.hidden));
    const seed = (await s.db.get('SELECT seed FROM matches WHERE id = $1', [ma.matchId])).seed;
    assert.ok(!A.frames.join('').includes(seed) && !B.frames.join('').includes(seed), 'semente nunca enviada');

    P('// antitrapaça');
    // antitrapaça: revisão antiga, ação inventada, terceiro, comando repetido
    const me = snapA.view.active === snapA.seat ? A : B; const other = me === A ? B : A;
    const mySnap = me === A ? snapA : snapB;
    const stale = await me.request({ t: 'ACTION_REQUEST', matchId: ma.matchId, commandId: cmd(), expectedRevision: mySnap.revision - 1, action: mySnap.view.legal.find((a) => a.type === 'endTurn') }, (m) => m.t === 'ACTION_RESULT');
    assert.equal(stale.code, 'stale');
    const fake = await me.request({ t: 'ACTION_REQUEST', matchId: ma.matchId, commandId: cmd(), expectedRevision: mySnap.revision, action: { type: 'damage', amount: 8000 } }, (m) => m.t === 'ACTION_RESULT');
    assert.equal(fake.ok, false); assert.equal(fake.code, 'illegal');
    const notMine = await other.request({ t: 'ACTION_REQUEST', matchId: ma.matchId, commandId: cmd(), expectedRevision: mySnap.revision, action: { type: 'endTurn' } }, (m) => m.t === 'ACTION_RESULT');
    assert.equal(notMine.ok, false);
    const hiddenUid = (me === A ? snapA : snapB).view.players[1 - mySnap.seat].hand[0].uid;
    const steal = await me.request({ t: 'ACTION_REQUEST', matchId: ma.matchId, commandId: cmd(), expectedRevision: mySnap.revision, action: { type: 'summon', uid: hiddenUid, pos: 'atk', slot: 0 } }, (m) => m.t === 'ACTION_RESULT');
    assert.equal(steal.ok, false, 'carta não pertencente ao jogador');
    const third = await C.request({ t: 'ACTION_REQUEST', matchId: ma.matchId, commandId: cmd(), expectedRevision: mySnap.revision, action: { type: 'endTurn' } }, (m) => m.t === 'ACTION_RESULT');
    assert.equal(third.code, 'forbidden');
    const id = cmd();
    const end1 = await me.request({ t: 'ACTION_REQUEST', matchId: ma.matchId, commandId: id, expectedRevision: mySnap.revision, action: mySnap.view.legal.find((a) => a.type === 'endTurn') }, (m) => m.t === 'ACTION_RESULT' && m.commandId === id);
    assert.equal(end1.ok, true);
    const revAfter = end1.revision;
    const end2 = await me.request({ t: 'ACTION_REQUEST', matchId: ma.matchId, commandId: id, expectedRevision: mySnap.revision, action: mySnap.view.legal.find((a) => a.type === 'endTurn') }, (m) => m.t === 'ACTION_RESULT' && m.commandId === id);
    assert.equal(end2.ok, true); assert.equal(end2.duplicate, true); assert.equal(end2.revision, revAfter, 'repetição não altera estado');

    P('// jogo completo até o fim');
    // jogo completo até o fim com bots de ações legais
    const endA = A.wait((m) => m.t === 'MATCH_END', 120000); const endB = B.wait((m) => m.t === 'MATCH_END', 120000);
    attachBot(A, 11, { surrenderAtTurn: 60 }); attachBot(B, 22, { surrenderAtTurn: 60 });
    A.send({ t: 'SNAPSHOT_REQUEST', matchId: ma.matchId }); B.send({ t: 'SNAPSHOT_REQUEST', matchId: ma.matchId });
    const dbg = process.env.DEBUG_TEST ? setInterval(() => { for (const c of [A, B]) { const v = c.bot.last?.view; P(c === A ? 'A' : 'B', 'rev', c.bot.last?.revision, 'turn', v?.turn, 'phase', v?.phase, 'active', v?.active, 'viewer', v?.viewer, 'prompt', v?.prompt?.kind, 'waiting', JSON.stringify(v?.waiting), 'legal', v?.legal?.map((a) => a.type).join(','), 'acted', c.bot.actedRev, 'rej', c.bot.rejected); } }, 2000) : null;
    const [ea, eb] = await Promise.all([endA, endB]);
    clearInterval(dbg);
    assert.equal(ea.result.reason, eb.result.reason);
    const outcomes = [ea.result.outcome, eb.result.outcome].sort();
    assert.ok(JSON.stringify(outcomes) === '["derrota","vitoria"]' || JSON.stringify(outcomes) === '["empate","empate"]');
    // nenhum frame de B traz a lista de ações legais de A nem o prompt privado de A
    for (const f of B.frames) { const m = JSON.parse(f); if (m.view?.prompt) assert.equal(m.view.prompt.player, snapB.seat); }
    P('// recordes: exatamente');
    // recordes: exatamente uma partida contada para cada um, e iguais em "outro dispositivo"
    const ra = await A.api('GET', '/api/records/me');
    const rs = ra.records.find((r) => r.format === 'supremo' && r.mode === 'privado');
    assert.equal(rs.played, 1);
    assert.equal(rs.wins + rs.losses + rs.draws, 1);
    const A2 = new NetClient(s.base); await A2.login(A.user.username);
    assert.deepEqual((await A2.api('GET', '/api/records/me')).records, ra.records);
    // reprocessar o mesmo resultado não conta duas vezes
    const m = s.hub.matches.get(ma.matchId);
    const dupProc = await (await import('../server/store.js')).makeStore(s.db).finishMatch(m, { status: 'finalizada', winner: 0, reason: 'pv' });
    assert.equal(dupProc, null);
    assert.equal((await A.api('GET', '/api/records/me')).records.find((r) => r.mode === 'privado').played, 1);
    const hist = await A.api('GET', '/api/matches/history');
    assert.equal(hist.total, 1); assert.equal(hist.matches[0].status, 'finalizada');
    const sum = await B.api('GET', `/api/matches/${ma.matchId}/summary`);
    assert.ok(!JSON.stringify(sum).includes('deck_snapshot'));
    assert.equal((await C.api('GET', `/api/matches/${ma.matchId}/summary`)).status, 404);
    P('// revanche exige');
    // revanche exige aceite dos dois e cria nova partida
    const rmA = A.wait((m2) => m2.t === 'MATCH_START' && m2.matchId !== ma.matchId);
    A.onMsg = null; B.onMsg = null;
    A.send({ t: 'REMATCH', matchId: ma.matchId });
    await B.wait((m2) => m2.t === 'REMATCH' && m2.state === 'pedida');
    B.send({ t: 'REMATCH', matchId: ma.matchId });
    const rm = await rmA; assert.notEqual(rm.matchId, ma.matchId);
    [A, B, C].forEach((x) => x.close());
  } finally { await s.close(); }
});

test('convites de amigos, fila casual com confirmação e Origin do WebSocket', async () => {
  const s = await boot();
  try {
    const { A, B } = await pair(s);
    // WebSocket sem sessão e com Origin estranha são recusados
    await assert.rejects(new NetClient(s.base).connect(), /401/);
    const X = new NetClient(s.base); X.cookies = { ...A.cookies };
    await assert.rejects(X.connect({ origin: 'https://site-malicioso.exemplo' }), /403/);
    // convite exige amizade
    await A.request({ t: 'ROOM_CREATE', format: 'classico' }, (m) => m.t === 'ROOM_STATE' && m.room);
    assert.equal((await A.request({ t: 'INVITE', userId: B.user.id }, (m) => m.t === 'ERROR')).code, 'invite');
    const rq = await A.api('POST', '/api/friends/requests', { publicId: B.user.publicId });
    await B.api('POST', `/api/friends/requests/${rq.requestId}/accept`);
    const inv = B.wait((m) => m.t === 'INVITE');
    A.send({ t: 'INVITE', userId: B.user.id });
    const got = await inv;
    assert.equal((await B.api('GET', '/api/invites')).invites.length, 1);
    await B.request({ t: 'INVITE_ACCEPT', inviteId: got.invite.id }, (m) => m.t === 'ROOM_STATE' && m.room?.members.length === 2);
    // convite já usado é rejeitado
    assert.equal((await B.request({ t: 'INVITE_ACCEPT', inviteId: got.invite.id }, (m) => m.t === 'ERROR')).code, 'invite');
    // sair antes do início libera o lugar; anfitrião sair transfere
    await A.request({ t: 'ROOM_LEAVE' }, (m) => m.t === 'ROOM_STATE' && m.room === null);
    const bst = await B.request({ t: 'ROOM_STATE' }, (m) => m.t === 'ROOM_STATE');
    assert.equal(bst.room.isHost, true); assert.equal(bst.room.members.length, 1);
    await B.request({ t: 'ROOM_LEAVE' }, (m) => m.t === 'ROOM_STATE' && m.room === null);
    // fila casual: formatos não se misturam; recusa devolve o outro à fila
    const C = new NetClient(s.base); await C.register(uname('fila')); await C.connect();
    await A.request({ t: 'QUEUE_JOIN', format: 'supremo', deckRef: 'off:oficial_roger' }, (m) => m.t === 'QUEUE_STATE' && m.searching);
    await C.request({ t: 'QUEUE_JOIN', format: 'classico', deckRef: 'off:oficial_roger_classico' }, (m) => m.t === 'QUEUE_STATE' && m.searching);
    const fa = A.wait((m) => m.t === 'MATCH_FOUND'); const fb = B.wait((m) => m.t === 'MATCH_FOUND');
    B.send({ t: 'QUEUE_JOIN', format: 'supremo', deckRef: 'off:oficial_alfredo' });
    const [pa] = await Promise.all([fa, fb]);
    const back = A.wait((m) => m.t === 'QUEUE_STATE' && m.searching && m.reason);
    B.send({ t: 'MATCH_CONFIRM', proposalId: pa.proposalId, accept: false });
    await back;
    const fa2 = A.wait((m) => m.t === 'MATCH_FOUND'); const fb2 = B.wait((m) => m.t === 'MATCH_FOUND');
    B.send({ t: 'QUEUE_JOIN', format: 'supremo', deckRef: 'off:oficial_alfredo' });
    const [p2] = await Promise.all([fa2, fb2]);
    const msA = A.wait((m) => m.t === 'MATCH_START'); const msB = B.wait((m) => m.t === 'MATCH_START');
    A.send({ t: 'MATCH_CONFIRM', proposalId: p2.proposalId, accept: true });
    B.send({ t: 'MATCH_CONFIRM', proposalId: p2.proposalId, accept: true });
    const [m1] = await Promise.all([msA, msB]);
    assert.equal(m1.mode, 'casual');
    // o mesmo jogador não entra em duas partidas
    assert.equal((await A.request({ t: 'ROOM_CREATE', format: 'supremo' }, (m) => m.t === 'ERROR')).code, 'busy');
    const endA = A.wait((m) => m.t === 'MATCH_END');
    const snap = await A.request({ t: 'SNAPSHOT_REQUEST', matchId: m1.matchId }, (m) => m.t === 'STATE_SNAPSHOT');
    A.send({ t: 'ACTION_REQUEST', matchId: m1.matchId, commandId: cmd(), expectedRevision: snap.revision, action: { type: 'surrender' } });
    const e = await endA; assert.equal(e.result.reason, 'desistencia'); assert.equal(e.result.outcome, 'derrota');
    const rec = (await B.api('GET', '/api/records/me')).records.find((r) => r.mode === 'casual');
    assert.equal(rec.wins, 1);
    [A, B, C].forEach((x) => x.close());
  } finally { await s.close(); }
});

test('reconexão, relógios de turno/reação, abandono, ambos desconectados e reinício do servidor', async () => {
  const sqlitePath = tmpDb();
  let s = await boot({ sqlitePath, turnMs: 700, reactionMs: 500, reconnectMs: 1500, maxTimeouts: 2 });
  try {
    // 1) expiração do relógio: passa ações e, após 2 expirações seguidas, abandono
    let { A, B } = await pair(s);
    let { ma, sa } = await roomMatch(A, B);
    const end = A.wait((m) => m.t === 'MATCH_END', 20000);
    const timeouts = [];
    A.onMsg = (m) => { if (m.t === 'EVENTS') timeouts.push(...m.events.filter((e) => e.type === 'timeout')); };
    const e = await end;
    assert.equal(e.result.reason, 'abandono');
    assert.ok(timeouts.length >= 2, 'expirações anunciadas como eventos');
    A.close(); B.close();

    // 2) reconexão dentro do prazo restaura snapshot sem perder estado
    ({ A, B } = await pair(s));
    ({ ma, sa } = await roomMatch(A, B));
    const revBefore = sa.revision;
    B.close();
    await A.wait((m) => m.t === 'OPPONENT_STATUS' && m.presence.some((p) => !p.connected));
    const B2 = new NetClient(s.base); B2.cookies = { ...B.cookies };
    const snapPromise = new Promise((res) => { B2.onMsg = (m) => { if (m.t === 'STATE_SNAPSHOT') res(m); }; });
    await B2.connect();
    assert.equal(B2.hello.activeMatch.matchId, ma.matchId);
    const snap = await snapPromise;
    assert.ok(snap.revision >= revBefore);
    assert.equal(snap.view.players[snap.seat].hand.every((c) => c.id), true, 'própria mão visível após reconectar');
    // 3) desconexão além do prazo: derrota por abandono do ausente
    const endAb = A.wait((m) => m.t === 'MATCH_END', 20000);
    B2.close();
    const ab = await endAb;
    assert.equal(ab.result.reason, 'abandono');
    A.close();

    // 4) ambos desconectados: partida anulada, sem vitória/derrota
    ({ A, B } = await pair(s));
    ({ ma } = await roomMatch(A, B));
    const mid = ma.matchId;
    A.close(); B.close();
    await new Promise((r) => setTimeout(r, 2600));
    const row = await s.db.get('SELECT status, result_reason FROM matches WHERE id = $1', [mid]);
    assert.equal(row.status, 'anulada');
    const recs = await s.db.all("SELECT voided, played FROM player_records WHERE mode = 'privado' AND user_id IN (SELECT user_id FROM match_players WHERE match_id = $1)", [mid]);
    assert.ok(recs.every((r) => r.voided === 1 && r.played === 0));

    // 5) reinício do servidor: partida em andamento recuperada do snapshot durável
    await s.close();
    s = await boot({ sqlitePath, turnMs: 60000, reactionMs: 60000, reconnectMs: 60000 });
    ({ A, B } = await pair(s));
    ({ ma, sa } = await roomMatch(A, B));
    const rev0 = sa.revision; const id2 = ma.matchId;
    A.close(); B.close();
    await s.close();
    s = await boot({ sqlitePath, turnMs: 60000, reactionMs: 60000, reconnectMs: 60000 });
    assert.ok(s.hub.matches.has(id2), 'partida restaurada após reinício');
    const A3 = new NetClient(s.base); A3.cookies = { ...A.cookies };
    const sp = new Promise((res) => { A3.onMsg = (m) => { if (m.t === 'STATE_SNAPSHOT') res(m); }; });
    await A3.connect();
    const s3 = await sp; assert.equal(s3.revision, rev0); assert.equal(s3.matchId, id2);
    A3.close();
  } finally { await s.close(); }
});

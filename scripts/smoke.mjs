// Teste de fumaça contra um servidor ECLIPSE já em execução (local, Docker ou hospedado).
// Uso: node --no-warnings scripts/smoke.mjs https://seu-dominio   (padrão: http://localhost:8080)
// Cria duas contas temporárias, abre sala por código, inicia uma partida real, um jogador desiste,
// confere o recorde oficial das duas contas e, ao final, EXCLUI as duas contas.
// Requer REGISTER_PER_HOUR >= 2 para o IP que roda o script.
import { randomBytes } from 'node:crypto';
import { NetClient } from '../tests/netclient.mjs';

const base = (process.argv[2] || 'http://localhost:8080').replace(/\/$/, '');
const PASS = 'smoke-' + randomBytes(9).toString('hex');
const tag = randomBytes(3).toString('hex');
const step = (s) => console.log('•', s);
const fail = (s) => { console.error('FALHOU:', s); process.exitCode = 1; };
const cmd = () => randomBytes(12).toString('hex');

const A = new NetClient(base), B = new NetClient(base);
let created = [];
try {
  const h = await (await fetch(base + '/api/health')).json();
  if (!h.ok) throw new Error('health não ok');
  step(`health ok (banco: ${h.db})`);

  await A.register('smokeA_' + tag, PASS, 'Smoke A'); created.push(A);
  await B.register('smokeB_' + tag, PASS, 'Smoke B'); created.push(B);
  step('duas contas criadas');
  await A.connect(); await B.connect();
  step('WebSocket conectado (HELLO_OK)');

  const st = await A.request({ t: 'ROOM_CREATE', format: 'supremo' }, (m) => m.t === 'ROOM_STATE' && m.room);
  const code = st.room.code;
  await B.request({ t: 'ROOM_JOIN', code }, (m) => m.t === 'ROOM_STATE' && m.room?.members.length === 2);
  step(`sala ${code} criada e acessada pelo código`);
  const mem = (m, c) => m.t === 'ROOM_STATE' && m.room?.members.find((x) => x.userId === c.user.id);
  await A.request({ t: 'DECK_SELECTED', deckRef: 'off:oficial_roger' }, (m) => mem(m, A)?.hasDeck);
  await B.request({ t: 'DECK_SELECTED', deckRef: 'off:oficial_carlao' }, (m) => mem(m, B)?.hasDeck);
  await A.request({ t: 'READY', ready: true }, (m) => mem(m, A)?.ready);
  await B.request({ t: 'READY', ready: true }, (m) => m.t === 'ROOM_STATE' && m.room.state === 'pronta');
  const snapA = A.wait((m) => m.t === 'STATE_SNAPSHOT', 15000);
  A.send({ t: 'ROOM_START' });
  const sa = await snapA;
  step(`partida ${sa.matchId} iniciada (revisão ${sa.revision})`);
  const opp = sa.view.players[1 - sa.view.viewer].hand, own = sa.view.players[sa.view.viewer].hand;
  if (!opp.length || opp.some((c) => c.id !== null || !c.hidden) || own.some((c) => !c.id)) fail('projeção de mão incorreta (informação oculta)');
  else step(`informação oculta preservada: ${opp.length} cartas do rival sem identidade, ${own.length} próprias visíveis`);

  const endA = A.wait((m) => m.t === 'MATCH_END', 20000), endB = B.wait((m) => m.t === 'MATCH_END', 20000);
  const res = await A.request({ t: 'ACTION_REQUEST', matchId: sa.matchId, commandId: cmd(), expectedRevision: sa.revision, action: { type: 'surrender' } }, (m) => m.t === 'ACTION_RESULT');
  if (!res.ok) throw new Error('desistência recusada: ' + (res.code || res.error));
  const [ea, eb] = await Promise.all([endA, endB]);
  step(`fim: A=${ea.result.outcome} B=${eb.result.outcome} (${ea.result.reason})`);
  if (ea.result.outcome !== 'derrota' || eb.result.outcome !== 'vitoria') fail('resultado inesperado');

  const ra = await A.api('GET', '/api/records/me'), rb = await B.api('GET', '/api/records/me');
  const sum = (r, k) => (r.records || []).reduce((s, x) => s + (x[k] || 0), 0);
  if (sum(ra, 'losses') !== 1 || sum(rb, 'wins') !== 1) fail(`recordes inesperados A=${JSON.stringify(ra.records)} B=${JSON.stringify(rb.records)}`);
  else step('recordes oficiais gravados: A 1 derrota, B 1 vitória');
} catch (e) {
  fail(e.message); if (process.env.DEBUG_SMOKE) console.log(A.msgs.slice(-4), B.msgs.slice(-4));
} finally {
  A.close(); B.close();
  for (const c of created) {
    const r = await c.api('DELETE', '/api/me', { password: PASS }).catch((e) => ({ status: 0, error: e.message }));
    if (r.status !== 200) fail(`não foi possível excluir a conta temporária ${c.user?.username}: ${r.status} ${r.error || ''}`);
  }
  if (created.length) step('contas temporárias excluídas');
  console.log(process.exitCode ? 'SMOKE: FALHOU' : 'SMOKE: OK');
}

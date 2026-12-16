import test from 'node:test';
import assert from 'node:assert/strict';
import { CONFIG, catalog, decks, validateDeck, project, maskState, createDuel, legalActions, applyAction, blockReasons, viewFor } from '../shared/engine/index.js';
import { H, atkOf, defOf, addSt, addFx, rankIndex } from '../shared/engine/core.js';
import { scenario, place, toZone, act, answer, settle, goBattle, endTurn, C, deckOf } from './helpers.mjs';
import { playRandom } from '../scripts/fuzz.mjs';

const isAct = (c, key) => (a) => a.type === 'activate' && a.uid === c.uid && a.key === key;

test('catálogo: 150 cartas únicas, categorias e ranks oficiais', () => {
  assert.equal(catalog.cards.length, 150);
  assert.equal(new Set(catalog.cards.map((c) => c.id)).size, 150);
  const cat = {}; for (const c of catalog.cards) cat[c.categoria] = (cat[c.categoria] || 0) + 1;
  assert.deepEqual(cat, { ataque: 59, defesa: 44, armadilha: 20, especial: 27 });
  for (const id of ['005', '038']) assert.equal(catalog.cards.find((c) => c.id === id).atk ?? null, null, `${id} não tem ATK`);
});

test('todas as 150 cartas têm handler registrado', () => {
  for (const c of catalog.cards) assert.ok(H[c.id], `handler ausente ${c.id}`);
});

test('validação de baralhos', () => {
  for (const d of decks.decks) assert.deepEqual(validateDeck(d.cards, d.format), [], d.id);
  const bad = { ...deckOf('oficial_roger'), '001': 4 };
  assert.ok(validateDeck(bad).some((e) => /máximo 3/.test(e)));
  assert.ok(validateDeck(deckOf('oficial_roger'), 'classico').some((e) => /Clássico/.test(e)));
  assert.ok(validateDeck({ '001': 3 }).some((e) => /mínimo/.test(e)));
});

test('visibilidade: mão e cartas viradas do adversário não vazam', () => {
  const st = scenario();
  const set = place(st, 0, '003', { zone: 'support', faceUp: false });
  const v = project(st, 1);
  for (const h of v.players[0].hand) { assert.equal(h.id, null); assert.equal(h.hidden, true); }
  assert.equal(v.players[0].support[set.slot].id, null);
  const own = project(st, 0);
  assert.ok(own.players[0].hand.every((h) => h.id));
  const m = maskState(st, 1);
  for (const u of st.players[0].hand) assert.equal(m.cards[u].id, 'UNK');
  for (const u of st.players[0].deck) assert.equal(m.cards[u].id, 'UNK');
  assert.equal(m.cards[set.uid].id, 'UNK');
  assert.notDeepEqual(m.rng, st.rng);
});

test('batalha ATK×ATK destrói o menor e causa diferença aos PV', () => {
  const st = scenario();
  const a = place(st, 0, '108'); // 1900
  const b = place(st, 1, '113'); // ATK menor
  const A = atkOf(st, a), B = atkOf(st, b);
  assert.ok(A > B);
  goBattle(st);
  act(st, 0, (x) => x.type === 'attack' && x.uid === a.uid && x.target === b.uid);
  settle(st);
  assert.equal(C(st, b.uid).zone, 'grave');
  assert.equal(st.players[1].pv, 8000 - (A - B));
});

test('defesa sem perfuração não causa dano aos PV; 008 perfura', () => {
  const st = scenario();
  const a = place(st, 0, '008');
  const b = place(st, 1, '106', { pos: 'def' });
  goBattle(st);
  act(st, 0, (x) => x.type === 'attack' && x.uid === a.uid);
  settle(st);
  assert.equal(C(st, b.uid).zone, 'grave');
  assert.ok(st.players[1].pv < 8000, 'perfurou');
});

test('001 envenena antes do dano e 002 executa inimigo envenenado', () => {
  const st = scenario();
  const r = place(st, 0, '001');
  const big = place(st, 1, '009', { pos: 'def' });
  goBattle(st);
  act(st, 0, (x) => x.type === 'attack' && x.uid === r.uid);
  settle(st);
  assert.ok(C(st, big.uid).st.some((s) => s.k === 'poison'));
  // novo turno do jogador 0 com 002
  st.phase = 'main1'; st.turn += 2; st.battle = null;
  const ex = place(st, 0, '002');
  act(st, 0, isAct(ex, 'exec'));
  answer(st, { values: [big.uid] });
  settle(st);
  assert.notEqual(C(st, big.uid)?.zone, 'combat');
});

test('091 Decreto de Vael bloqueia ataques e armadilhas inimigas', () => {
  const st = scenario();
  const v = place(st, 0, '091');
  const foe = place(st, 1, '108');
  act(st, 0, isAct(v, 'decree'));
  settle(st);
  assert.equal(st.players[0].pv, 7000);
  assert.ok(st.fx.some((f) => f.k === 'vaelDomain'));
  assert.ok(foe.st.some((s) => s.k === 'vaelDecree'));
  endTurn(st);
  st.phase = 'battle';
  assert.ok(!legalActions(st, 1).some((a) => a.type === 'attack'), 'inimigo não pode atacar');
});

test('092 revive exatamente 3 personagens e aplica consequências', () => {
  const st = scenario();
  const k = place(st, 0, '092');
  for (const id of ['025', '026', '106']) toZone(st, 0, id, 'grave');
  act(st, 0, isAct(k, 'rebirth'));
  const opts = st.prompt.options.map((o) => o.v);
  answer(st, { values: opts.slice(0, 3) });
  settle(st);
  assert.equal(st.players[0].combat.filter(Boolean).length, 4);
  assert.ok(k.st.some((s) => s.k === 'kaelInc'));
  assert.equal(atkOf(st, k), 0);
});

test('093 congela 1 carta do baralho e 2 inimigas; 017 rank S descongela', () => {
  const st = scenario();
  const e = place(st, 0, '093');
  const x1 = place(st, 1, '106'), x2 = place(st, 1, '107');
  act(st, 0, isAct(e, 'zero'));
  answer(st, { values: [st.prompt.options[0].v] });
  settle(st);
  assert.ok(C(st, x1.uid).frozen && C(st, x2.uid).frozen);
  const own = Object.values(st.cards).find((c) => c.owner === 0 && c.frozen);
  assert.ok(own, 'carta própria congelada');
  const thawer = place(st, 0, '017');
  assert.ok(rankIndex(catalog.cards.find((c) => c.id === '017').rank) >= rankIndex('S'));
  act(st, 0, isAct(thawer, 'thaw'));
  answer(st, { values: [own.uid] });
  settle(st);
  assert.ok(!Object.values(st.cards).some((c) => c.owner === 0 && c.frozen));
});

test('094 elimina definitivamente e infecta com veneno demoníaco', () => {
  const st = scenario();
  const r = place(st, 0, '094');
  for (let i = 0; i < 3; i++) toZone(st, 0, '088', 'grave');
  const t = place(st, 1, '009');
  const other = place(st, 1, '113');
  act(st, 0, isAct(r, 'sentence'));
  answer(st, { values: st.prompt.options.slice(0, 3).map((o) => o.v) }); // custo
  answer(st, { values: [t.uid] });
  settle(st);
  assert.equal(C(st, t.uid).zone, 'eliminated');
  assert.ok(other.st.some((s) => s.k === 'dpoison'));
  assert.equal(st.players[0].eliminated.length, 5); // custo: 2 do baralho + 3 do cemitério
  assert.equal(st.players[1].eliminated.length, 1);
});

test('095 purificação reduz intensidade conforme o rank da origem', () => {
  const st = scenario();
  const al = place(st, 0, '095');
  const ally = place(st, 0, '106');
  addSt(st, ally, { k: 'teste', atk: -1000, neg: true, exp: st.turn + 6, srcId: '098', by: 1 });
  const eff = CONFIG.purification[catalog.cards.find((c) => c.id === '098').rank];
  act(st, 0, isAct(al, 'absolve'));
  settle(st);
  const s = ally.st.find((x) => x.k === 'teste');
  assert.ok(Math.abs(s.int - (1 - eff)) < 1e-9);
  assert.ok(al.st.some((x) => x.k === 'alfredoWeak'));
});

test('096 Lobo Carmesim: transformação e Retiro Espiritual após 5 rodadas', () => {
  const st = scenario();
  const c = place(st, 0, '096');
  c.hp = 1000;
  act(st, 0, isAct(c, 'crimson'));
  settle(st);
  assert.equal(c.crimson, true);
  assert.equal(atkOf(st, c), 4160);
  for (let i = 0; i < 10; i++) { st.phase = 'main1'; endTurn(st); }
  assert.equal(C(st, c.uid).zone, 'retiro');
});

test('097 Colapso da Realidade causa 300 HP', () => {
  const st = scenario();
  const k = place(st, 0, '097');
  const t = place(st, 1, '009');
  const hp = t.hp;
  st.players[0].keiusSince = 0;
  act(st, 0, isAct(k, 'collapse'));
  answer(st, { values: [t.uid] });
  settle(st);
  assert.equal(hp - C(st, t.uid).hp, 300);
  assert.equal(st.players[0].pv, 8000 - 1200);
});

test('100 Ruptura Continental interdita colunas vazias', () => {
  const st = scenario();
  const d = place(st, 0, '100', { slot: 0 });
  act(st, 0, isAct(d, 'rift'));
  answer(st, { values: ['col3', 'col4'] });
  settle(st);
  assert.ok(st.fx.some((f) => f.k === 'interdict' && f.slot === 3));
});

test('101 Legião: servos com 60% dos atributos e HP 50%', () => {
  const st = scenario();
  const t = place(st, 0, '101');
  const g = toZone(st, 1, '009', 'grave');
  act(st, 0, isAct(t, 'legion'));
  answer(st, { values: [g.uid] });
  settle(st);
  const s = C(st, g.uid);
  assert.equal(s.zone, 'combat'); assert.equal(s.ctrl, 0); assert.ok(s.servant);
  const d = catalog.cards.find((c) => c.id === '009');
  assert.equal(atkOf(st, s), Math.floor(d.atk * 0.6));
  assert.equal(s.hp, Math.floor(d.hp * 0.5));
});

test('104 Sequência do Nocaute aplica golpes 100/200/400', () => {
  const st = scenario();
  const m = place(st, 0, '104');
  const t = place(st, 1, '045', { pos: 'def' });
  act(st, 0, isAct(m, 'combo'));
  settle(st);
  goBattle(st);
  const hp = t.hp;
  act(st, 0, (x) => x.type === 'attack' && x.uid === m.uid);
  settle(st);
  const alive = C(st, t.uid);
  if (alive && alive.zone === 'combat') assert.ok(hp - alive.hp >= 700, 'golpes extras aplicados');
});

test('105 Roda do Destino: esquiva cancela ataque e fere o atacante', () => {
  const st = scenario();
  const j = place(st, 1, '105');
  addFx(st, { k: 'janetWheel', owner: 1, src: j.uid, exp: st.turn + 4, used: {} });
  const a = place(st, 0, '108');
  goBattle(st);
  const hpA = a.hp;
  act(st, 0, (x) => x.type === 'attack' && x.uid === a.uid && x.target === j.uid);
  // janela: atacante passa, defensor responde com a esquiva
  if (st.prompt.player === 0) answer(st, { pass: true });
  const opt = st.prompt.options.find((o) => o.v.endsWith('|wheelDodge'));
  assert.ok(opt, 'opção de esquiva disponível');
  answer(st, { v: opt.v });
  settle(st);
  assert.equal(C(st, j.uid).zone, 'combat');
  assert.equal(hpA - C(st, a.uid).hp, 200);
});

/** responde a janela atual com a carta/efeito indicado (passando as janelas de quem não é o dono) */
function respondWith(st, owner, uid) {
  for (let i = 0; i < 6 && st.prompt; i++) {
    const pr = st.prompt;
    if (pr.kind === 'respond' && pr.player === owner) {
      const opt = pr.options.find((o) => String(o.v).startsWith(uid) || o.uid === uid);
      if (opt) { answer(st, { v: opt.v }); return true; }
    }
    if (pr.kind === 'respond') answer(st, { pass: true }); else return false;
  }
  return false;
}

test('039 Portão dos Mortos: gasta 1 Alma e invoca inimigo banido anulado até o fim do turno', () => {
  const st = scenario();
  const thiago = place(st, 1, '038'); thiago.cnt.souls = 2;
  const trap = place(st, 1, '039', { zone: 'support', faceUp: false });
  const ban = toZone(st, 0, '046', 'banished');
  const a = place(st, 0, '108');
  goBattle(st);
  act(st, 0, (x) => x.type === 'attack' && x.uid === a.uid);
  assert.ok(respondWith(st, 1, trap.uid), 'armadilha disponível na janela de ataque');
  answer(st, { values: [ban.uid] });
  settle(st);
  const g = C(st, ban.uid);
  assert.equal(thiago.cnt.souls, 1, 'uma Alma consumida');
  assert.equal(g.zone, 'combat'); assert.equal(g.ctrl, 1); assert.equal(g.pos, 'def'); assert.ok(g.flags.negated);
  st.phase = 'main2'; endTurn(st);
  assert.equal(C(st, ban.uid).zone, 'banished', 'banido de novo no fim do turno');
});

test('071 Contrapeso Arcano: invocação por tributo inimiga permite invocar nível ≤4 da mão em defesa', () => {
  const st = scenario();
  place(st, 0, '046');
  const big = toZone(st, 0, '011', 'hand');
  const trap = place(st, 1, '071', { zone: 'support', faceUp: false });
  const small = toZone(st, 1, '047', 'hand');
  act(st, 0, (x) => x.type === 'summon' && x.uid === big.uid);
  if (st.prompt?.kind === 'select' && st.prompt.player === 0) answer(st, { values: [st.prompt.options[0].v] });
  assert.ok(respondWith(st, 1, trap.uid), 'Contrapeso disponível após invocação por tributo');
  answer(st, { values: [small.uid] });
  settle(st);
  const s = C(st, small.uid);
  assert.equal(s.zone, 'combat'); assert.equal(s.pos, 'def'); assert.equal(s.ctrl, 1);
});

test('103 Cerimônia da Lua Sangrenta: paga 600 HP, marca até 3 e causa 150 HP a cada', () => {
  const st = scenario();
  const z = place(st, 0, '103');
  const t1 = place(st, 1, '009'), t2 = place(st, 1, '045');
  const hp0 = z.hp, h1 = t1.hp, h2 = t2.hp;
  act(st, 0, isAct(z, 'moon'));
  answer(st, { values: [t1.uid, t2.uid] });
  settle(st);
  assert.equal(hp0 - C(st, z.uid).hp, 600);
  assert.equal(h1 - C(st, t1.uid).hp, 150); assert.equal(h2 - C(st, t2.uid).hp, 150);
  const f = st.fx.find((x) => x.k === 'zuleicaMarks');
  assert.ok(f && f.marked.length === 2, 'marcas ativas por 3 rodadas');
});

test('determinismo: mesma semente e ações produzem o mesmo estado', () => {
  const a = playRandom(77), b = playRandom(77);
  assert.equal(JSON.stringify(a.players), JSON.stringify(b.players));
  assert.deepEqual(a.result, b.result);
});

test('fuzz: 60 partidas aleatórias sem exceção', () => {
  for (let s = 5000; s < 5060; s++) { const st = playRandom(s, { checkMask: true }); assert.ok(st.result || st.turn > 0); }
});

test('motivos de bloqueio: explicam por que uma carta não tem ação, sem expor cartas do rival', () => {
  const st = scenario();
  for (const u of [...st.players[0].hand]) C(st, u).zone = 'grave';
  st.players[0].hand = [];
  const big = toZone(st, 0, '009', 'hand'); // nível 8: 2 tributos
  const small = toZone(st, 0, '004', 'hand'); // nível 4: sem tributo
  let r = blockReasons(st, 0);
  assert.match(r[big.uid], /2 tributos/);
  assert.equal(r[small.uid], undefined, 'carta jogável não recebe motivo');
  // depois da invocação normal, a outra carta explica o limite de 1 por turno
  act(st, 0, (x) => x.type === 'summon' && x.uid === small.uid && x.pos === 'atk'); settle(st);
  const third = toZone(st, 0, '001', 'hand');
  r = blockReasons(st, 0);
  assert.match(r[third.uid], /invocação normal/);
  // a visão do jogador traz os motivos só das próprias cartas
  const v = viewFor(st, 0);
  const oppHand = new Set(st.players[1].hand);
  assert.ok(Object.keys(v.blocked).length > 0);
  assert.ok(Object.keys(v.blocked).every((u) => !oppHand.has(u) && C(st, u).owner === 0));
  assert.deepEqual(viewFor(st, 1).blocked, {}, 'fora do próprio turno não há motivos');
});

test('formato rápido experimental: 4000 PV, exatamente 30 cartas, baralhos oficiais de 40 intactos', () => {
  const q = decks.decks.filter((d) => d.format === 'rapido');
  assert.equal(q.length, 3);
  for (const d of q) assert.deepEqual(validateDeck(d.cards, 'rapido'), [], d.id);
  const off = decks.decks.find((d) => d.id === 'oficial_roger');
  assert.equal(Object.values(off.cards).reduce((a, b) => a + b, 0), 40, 'oficial continua com 40');
  assert.ok(validateDeck(off.cards, 'rapido').length > 0, '40 cartas não vale no rápido');
  const st = createDuel({ decks: [q[0].cards, q[1].cards], seed: 'r', format: 'rapido' });
  assert.deepEqual(st.players.map((p) => p.pv), [4000, 4000]);
  const so = createDuel({ decks: [off.cards, off.cards], seed: 'r' });
  assert.deepEqual(so.players.map((p) => p.pv), [8000, 8000], 'formato oficial inalterado');
});

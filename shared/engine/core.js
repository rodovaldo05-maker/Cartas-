// Núcleo do motor ECLIPSE: estado, zonas, atributos, dano, estados, fila de tarefas e prompts.
// Sem DOM, sem timers, sem rede. Estado 100% serializável em JSON.
import catalog from '../catalog.js';
import { CONFIG, RULES_VERSION, rankIndex, formatRules } from './config.js';
import { seedState, rand, randInt, shuffle } from './rng.js';
import { H, OPS, FN } from './registry.js';

export { CONFIG, RULES_VERSION, rand, randInt, shuffle, H, OPS, FN };

// ---------------------------------------------------------------- definições
export const DEFS = {};
for (const c of catalog.cards) DEFS[c.id] = c;
// Fichas e máscaras (IDs internos não colecionáveis)
DEFS.T_LOBO = { id: 'T_LOBO', nome: 'Lobo Espiritual', titulo: 'Ficha', nome_completo: 'Lobo Espiritual (ficha)', categoria: 'ataque', tipo: 'combatente', rank: 'C', nivel: 3, atk: 1200, def: 1200, hp: 800, raca: 'lobo', fisico: true, token: true, pwr: 0, efeito: 'Ficha criada por Carlão — Guardião do Lobo (009). Não serve de tributo nem de material.', display: { efeito: 'Ficha: não serve de tributo nem de material.' } };
DEFS.UNK = { id: 'UNK', nome: '?', titulo: '', nome_completo: 'Carta oculta', categoria: null, tipo: 'oculta', rank: 'B', nivel: 4, atk: 1500, def: 1500, hp: 1000, fisico: true, hidden: true, pwr: 0, efeito: '', display: {} };
export const CATALOG_VERSION = catalog.version;

export const D = (id) => DEFS[id];
export const opp = (p) => 1 - p;
export const isPhysicalDef = (d) => !!d && (d.tipo === 'combatente' || d.tipo === 'suporte_fisico' || d.token || d.id === 'UNK');
export const isSupportDef = (d) => d?.tipo === 'suporte_fisico';
export const isCharacterDef = (d) => !!d?.personagem_id && isPhysicalDef(d);
export const isSpellDef = (d) => ['magia', 'magia_rapida', 'buff', 'buff_rapido', 'debuff', 'equipamento'].includes(d?.tipo);
export const isTrapDef = (d) => d?.tipo === 'armadilha' || d?.tipo === 'contra_armadilha';
export const variantOf = (d, who) => d?.personagem_id === who;
export const inferiorVariant = (d, who) => variantOf(d, who) && !d.suprema;
export const isDragonDef = (d) => /drag/.test(d?.raca || '');

// ---------------------------------------------------------------- utilidades básicas
export const C = (st, uid) => st.cards[uid];
export const DC = (st, uid) => D(st.cards[uid]?.id);
export function pushFront(st, ...tasks) { st.q.unshift(...tasks.filter(Boolean)); }
export function ask(st, player, spec, fn, data = {}) {
  pushFront(st, { op: 'prompt', player, spec, then: { fn, data } });
}
export function log(st, msg, vis) {
  st.logN = (st.logN || 0) + 1;
  st.log.push({ n: st.logN - 1, t: st.turn, msg, vis: vis === undefined ? 'all' : vis });
  if (st.log.length > 600) st.log.splice(0, st.log.length - 600);
}
export function ev(st, e, vis) {
  st.events.push({ ...e, vis: vis === undefined ? 'all' : vis });
}
export const pname = (st, p) => st.players[p].name;
export function cardName(st, uid) {
  const c = C(st, uid); if (!c) return '?';
  const d = D(c.id);
  return c.crimson ? `${d.nome_completo} (Carmesim)` : d.nome_completo;
}
// nome público: se a carta não está revelada, não revela identidade
export function pubName(st, uid) {
  const c = C(st, uid);
  if (!c) return 'uma carta';
  if (c.faceUp || ['grave', 'banished', 'eliminated', 'retiro'].includes(c.zone)) return cardName(st, uid);
  return 'uma carta oculta';
}

// ---------------------------------------------------------------- criação do duelo
export function newInstance(st, id, owner) {
  const uid = 'c' + (st.nextUid++).toString(36) + randInt(st, 1296).toString(36);
  st.cards[uid] = { uid, id, owner, ctrl: owner, zone: 'deck', slot: null, faceUp: false, pos: 'def', hp: D(id)?.hp ?? null, st: [], eqs: [], eqTo: null, cnt: {}, flags: {} };
  return uid;
}

export function createDuel({ decks, names = ['Jogador 1', 'Jogador 2'], seed = 'eclipse', first = null, mode = 'offline', format = 'supremo' }) {
  const st = {
    v: RULES_VERSION, catalogVersion: CATALOG_VERSION, mode, format,
    rng: seedState(seed), seed: String(seed),
    turn: 0, active: 0, first: 0, phase: 'setup',
    players: [0, 1].map((p) => ({
      name: names[p], pv: formatRules(format).startPV, deck: [], hand: [], grave: [], banished: [], eliminated: [], retiro: [],
      combat: [null, null, null, null, null], support: [null, null, null, null, null],
      marks: { vael: 0, kael: 0, eirlys: 0, roger: 0, keiusPv: 0, shagrat: 0, john: 0, dllong: 0, thiago: 0, claude: 0, zuleica: 0, mona: 0, janet: 0 },
      markTurns: {}, normalUsed: false, reinforceUsed: false, attackedThisTurn: false, attacksDeclared: 0,
      stats: { dmgPV: 0, healPV: 0, dmgHP: 0, destroyed: 0, supremes: 0, turns: 0 },
      keiusSince: null,
    })),
    cards: {}, nextUid: 1, q: [], prompt: null, pending: null, chain: [], resolving: 0,
    battle: null, fx: [], once: {}, onceDuel: {}, log: [], events: [], result: null, rev: 0, promptSeq: 0,
  };
  // instâncias: IDs opacos e embaralhamento dentro do motor
  for (const p of [0, 1]) {
    const list = [];
    for (const [id, n] of Object.entries(decks[p])) for (let i = 0; i < n; i++) list.push(id);
    shuffle(st, list);
    for (const id of list) { const uid = newInstance(st, id, p); st.players[p].deck.push(uid); }
  }
  st.first = first === null ? randInt(st, 2) : first;
  st.active = st.first;
  for (const p of [0, 1]) for (let i = 0; i < CONFIG.startHand; i++) drawCard(st, p, { silent: true });
  log(st, `Duelo iniciado. ${pname(st, st.first)} começa (não compra nem batalha no primeiro turno).`);
  ev(st, { type: 'start', first: st.first });
  st.q.push({ op: 'startTurn', initial: true });
  run(st);
  return st;
}

// ---------------------------------------------------------------- zonas
export function zoneArr(st, c) {
  const P = st.players[c.zone === 'combat' || c.zone === 'support' ? c.ctrl : c.owner];
  return P[c.zone];
}
function removeFromZone(st, c) {
  if (c.zone === 'combat' || c.zone === 'support') {
    const arr = st.players[c.ctrl][c.zone];
    if (arr[c.slot] === c.uid) arr[c.slot] = null;
  } else if (c.zone) {
    const arr = st.players[c.owner][c.zone];
    const i = arr.indexOf(c.uid); if (i >= 0) arr.splice(i, 1);
  }
}
export const onField = (c) => !!c && (c.zone === 'combat' || c.zone === 'support');
export const inCombat = (c) => !!c && c.zone === 'combat';
export const isActiveUnit = (c) => inCombat(c) && !c.frozen;
export const isRevealedActive = (c) => isActiveUnit(c) && c.faceUp;
export function freeSlot(st, p, zone, prefer) {
  const arr = st.players[p][zone];
  const ok = (i) => arr[i] === null && !(zone === 'combat' && isInterdicted(st, p, i));
  if (prefer !== undefined && prefer !== null && ok(prefer)) return prefer;
  for (let i = 0; i < arr.length; i++) if (ok(i)) return i;
  return -1;
}
export function isInterdicted(st, p, slot) {
  return st.fx.some((f) => f.k === 'interdict' && f.slot === slot && (f.player === p || f.player === 'both'));
}
export function fieldUnits(st, p, f = () => true) {
  return st.players[p].combat.filter(Boolean).map((u) => C(st, u)).filter(f);
}
export function fieldSupport(st, p, f = () => true) {
  return st.players[p].support.filter(Boolean).map((u) => C(st, u)).filter(f);
}
export const allField = (st) => [0, 1].flatMap((p) => [...fieldUnits(st, p), ...fieldSupport(st, p)]);

// limpeza ao sair do campo
function leaveField(st, c, toZone) {
  const was = c.zone;
  // equipamentos do portador vão ao cemitério
  for (const e of [...(c.eqs || [])]) {
    const ec = C(st, e);
    if (ec && onField(ec)) moveCard(st, e, 'grave', { reason: 'portador saiu' });
  }
  c.eqs = [];
  if (c.eqTo) { const b = C(st, c.eqTo); if (b) b.eqs = b.eqs.filter((x) => x !== c.uid); c.eqTo = null; }
  // estados que acompanham a instância (veneno demoníaco permanente) são preservados em flags
  const keep = c.st.filter((s) => s.follow);
  c.st = keep;
  c.cnt = {};
  const persist = { noRevive: c.flags.noRevive, banishOnLeave: c.flags.banishOnLeave, alfredoResolved: c.flags.alfredoResolved, rogerSentence: c.flags.rogerSentence };
  c.flags = {};
  for (const k in persist) if (persist[k]) c.flags[k] = persist[k];
  c.crimson = false; c.servant = null; c.frozen = null; c.knownBy = undefined;
  // dependências: servos de Thiago, vínculos, marcas
  for (const f of [...st.fx]) {
    if (f.src === c.uid && f.endsOnLeave) endFx(st, f, 'fonte saiu da arena');
  }
  if (H[c.id]?.onLeave) H[c.id].onLeave(st, c, was, toZone);
}

export function moveCard(st, uid, zone, opts = {}) {
  let c = C(st, uid);
  if (!c) return null;
  const from = c.zone;
  const fieldBefore = onField(c);
  // Eliminação definitiva e retiro não retornam
  if (from === 'eliminated' || from === 'retiro') return null;
  if (fieldBefore && zone !== 'combat' && zone !== 'support') {
    // cartas que devem ser banidas ao sair (027)
    if (c.flags.banishOnLeave && zone !== 'banished' && zone !== 'eliminated') zone = 'banished';
    leaveField(st, c, zone);
  }
  removeFromZone(st, c);
  // fichas deixam de existir fora do campo
  if (c.token && zone !== 'combat') { delete st.cards[uid]; ev(st, { type: 'vanish', uid }); return null; }
  if (zone === 'combat' || zone === 'support') {
    const p = opts.ctrl ?? c.ctrl ?? c.owner;
    c.ctrl = p;
    const slot = opts.slot ?? freeSlot(st, p, zone);
    if (slot < 0 || st.players[p][zone][slot] !== null) { // sem espaço: vai ao cemitério
      c.zone = 'grave'; c.ctrl = c.owner; st.players[c.owner].grave.push(uid);
      return c;
    }
    st.players[p][zone][slot] = uid;
    c.zone = zone; c.slot = slot;
    c.faceUp = opts.faceUp ?? true; c.pos = opts.pos ?? (zone === 'combat' ? 'atk' : 'def');
    if (!fieldBefore) {
      c.enterTurn = st.turn; c.attacks = 0; c.posTurn = null;
      const d = D(c.id); if (isPhysicalDef(d)) c.hp = maxHpOf(st, c);
    }
    return c;
  }
  c.ctrl = c.owner; c.slot = null;
  if (zone === 'deck') {
    // novo ID opaco ao entrar no baralho (impede rastreamento de cartas embaralhadas)
    const nu = 'c' + (st.nextUid++).toString(36) + randInt(st, 1296).toString(36);
    delete st.cards[uid];
    c.uid = nu; st.cards[nu] = c; uid = nu;
    c.st = c.st.filter((s) => s.follow);
    c.faceUp = false; c.zone = 'deck'; c.knownBy = undefined; c.flags = {}; c.cnt = {};
    const deck = st.players[c.owner].deck;
    if (opts.toTop) deck.unshift(nu); else deck.push(nu);
    if (opts.shuffle !== false && !opts.toTop) shuffle(st, deck);
    return c;
  }
  c.zone = zone;
  c.faceUp = zone !== 'hand' && zone !== 'deck';
  if (zone === 'hand') c.st = c.st.filter((s) => s.follow);
  st.players[c.owner][zone].push(uid);
  if (fieldBefore && D(c.id) && isPhysicalDef(D(c.id))) c.hp = D(c.id).hp;
  return c;
}

export function drawCard(st, p, opts = {}) {
  const P = st.players[p];
  if (!P.deck.length) return false;
  const uid = P.deck.shift();
  const c = C(st, uid);
  c.zone = 'hand'; c.faceUp = false; P.hand.push(uid);
  if (!opts.silent) {
    ev(st, { type: 'draw', p, uid }, opp(p));
    ev(st, { type: 'draw', p, uid, id: c.id }, p);
    log(st, `${pname(st, p)} comprou uma carta.`, opp(p));
    log(st, `Você comprou ${cardName(st, uid)}.`, p);
  }
  return uid;
}

// ---------------------------------------------------------------- estados (status)
export function hasSt(c, k) { return !!c && c.st.some((s) => s.k === k); }
export function getSt(c, k) { return c?.st.find((s) => s.k === k); }
export function removeSt(c, k) { if (c) c.st = c.st.filter((s) => s.k !== k); }
export function effNegated(st, c) {
  return !!c && (hasSt(c, 'negated') || !!c.servant || c.flags?.negated || c.frozen || c.id === 'UNK');
}

/** Aplica estado. s = {k, atk, def, atkPct, defPct, exp, neg, purif, src, data, follow, noStack} */
export function addSt(st, c, s) {
  if (!c) return null;
  const src = s.src ? C(st, s.src) : null;
  const srcId = s.srcId ?? src?.id ?? null;
  const item = { int: 1, neg: false, purif: true, ...s, srcId, srcRank: s.srcRank ?? (srcId ? D(srcId)?.rank : null), by: s.by ?? src?.ctrl ?? null, at: st.turn };
  // imunidades
  if (item.neg && item.purif && H[c.id]?.immune?.(st, c, item) && !effNegated(st, c)) { log(st, `${cardName(st, c.uid)} é imune a ${s.k}.`); return null; }
  // Bênção Celestial (084): bloqueia a próxima redução convencional de atributos por efeito inimigo
  if (item.neg && item.purif && (item.atk < 0 || item.def < 0) && item.by !== null && item.by !== c.ctrl) {
    const b = getSt(c, 'blessing');
    if (b) { removeSt(c, 'blessing'); log(st, `Bênção Celestial protegeu ${cardName(st, c.uid)} da redução.`); ev(st, { type: 'vfx', key: 'bless', uid: c.uid }); return null; }
  }
  // Presença Celestial (095): variantes de Alfredo recebem 20% menos intensidade de novos debuffs convencionais
  if (item.neg && item.purif && variantOf(D(c.id), 'Alfredo') && fieldUnits(st, c.ctrl, (u) => u.id === '095' && u.faceUp && !effNegated(st, u)).length) item.int *= 0.8;
  if (item.noStack) {
    const ex = c.st.find((x) => x.k === item.k);
    if (ex) { if (item.exp !== null && (ex.exp === null || ex.exp < item.exp)) ex.exp = item.exp; return ex; }
  }
  c.st.push(item);
  ev(st, { type: 'status', uid: c.uid, k: item.k, neg: item.neg }, c.faceUp ? 'all' : c.ctrl);
  return item;
}

// Durações (ver Anexo A — RODADAS)
export function endOfNextTurnOf(st, p) { return st.active === p ? st.turn + 2 : st.turn + 1; }
/** fim da k-ésima rodada de efeito do controlador ctrl (rodada termina no fim do turno adversário) */
export function roundsEnd(st, ctrl, k) { return st.active === ctrl ? st.turn + 1 + 2 * (k - 1) : st.turn + 2 * k; }

// efeitos globais
export function addFx(st, f) { const fx = { id: 'fx' + (st.nextUid++), at: st.turn, ...f }; st.fx.push(fx); return fx; }
export function endFx(st, f, why) {
  const i = st.fx.indexOf(f); if (i < 0) return;
  st.fx.splice(i, 1);
  if (f.onEnd && FN[f.onEnd]) FN[f.onEnd](st, f, why);
}
export const fxOf = (st, k, f = () => true) => st.fx.filter((x) => x.k === k && f(x));

// ---------------------------------------------------------------- atributos efetivos
export function maxHpOf(st, c) {
  const d = D(c.id); if (!isPhysicalDef(d)) return null;
  let m = c.crimson ? 2400 : d.hp;
  if (c.servant) m = Math.floor(m * 0.5);
  return m;
}

/** b = contexto de batalha opcional: {att, tgt, attacker:bool} */
export function stats(st, c, b = null) {
  const d = D(c.id);
  if (!isPhysicalDef(d)) return { atk: null, def: null, maxHp: null, hp: null };
  const support = isSupportDef(d);
  let atk = support ? null : (c.crimson ? 4160 : d.atk);
  let def = c.crimson ? 2400 : d.def;
  if (c.servant) { atk = atk === null ? null : Math.floor(atk * 0.6); def = Math.floor(def * 0.6); }
  let fa = 0, fd = 0, pa = 1, pd = 1, zeroAtk = false, zeroDef = false, swap = false;
  for (const s of c.st) {
    if (s.exp === 'battle' && !b) continue;
    const k = s.neg && s.purif ? s.int : 1;
    if (s.atk) fa += s.atk * k;
    if (s.def) fd += s.def * k;
    if (s.atkPct) pa *= 1 + s.atkPct * k;
    if (s.defPct) pd *= 1 + s.defPct * k;
    if (s.atkZero) zeroAtk = true;
    if (s.defZero) zeroDef = true;
    if (s.k === 'swapAD') swap = true;
  }
  const neg = effNegated(st, c);
  const add = (m) => { if (!m) return; fa += m.atk || 0; fd += m.def || 0; if (m.atkPct) pa *= 1 + m.atkPct; if (m.defPct) pd *= 1 + m.defPct; };
  if (!neg && H[c.id]?.selfMod) add(H[c.id].selfMod(st, c, b));
  if (!neg && b && H[c.id]?.battleMod) add(H[c.id].battleMod(st, c, b));
  // auras de outras cartas do mesmo controlador (não acumulam por ID)
  if (inCombat(c)) {
    const seen = new Set();
    for (const a of fieldUnits(st, c.ctrl)) {
      if (a.uid === c.uid || !a.faceUp || a.frozen || effNegated(st, a) || seen.has(a.id) || !H[a.id]?.aura) continue;
      const m = H[a.id].aura(st, a, c, b);
      if (m) { seen.add(a.id); add(m); }
    }
    // auras globais
    for (const f of st.fx) if (f.mod && FN[f.mod]) add(FN[f.mod](st, f, c, b));
    // equipamentos (suspensos pelo Decreto de Vael inimigo)
    const suspended = fxOf(st, 'vaelDomain', (f) => f.owner !== c.ctrl).length > 0;
    if (!suspended) for (const e of c.eqs) { const ec = C(st, e); if (ec && H[ec.id]?.equipMod) add(H[ec.id].equipMod(st, ec, c, b)); }
  }
  let A = atk === null ? null : Math.max(0, Math.floor((atk + fa) * pa));
  let Df = Math.max(0, Math.floor((def + fd) * pd));
  if (zeroAtk && A !== null) A = 0;
  if (zeroDef) Df = 0;
  if (swap && A !== null) [A, Df] = [Df, A];
  return { atk: A, def: Df, maxHp: maxHpOf(st, c), hp: c.hp };
}
export const atkOf = (st, c, b) => stats(st, c, b).atk ?? 0;
export const defOf = (st, c, b) => stats(st, c, b).def ?? 0;

// ---------------------------------------------------------------- once
export const onceKey = (p, k) => `${p}:${k}`;
export function usedTurn(st, p, k) { return st.once[onceKey(p, k)] === st.turn; }
export function markTurn(st, p, k) { st.once[onceKey(p, k)] = st.turn; }
export function usedDuel(st, p, k) { return !!st.onceDuel[onceKey(p, k)]; }
export function markDuel(st, p, k) { st.onceDuel[onceKey(p, k)] = true; }

// marcas de ascensão (registro público por jogador)
export function addMark(st, p, key, n = 1, { perTurn = 1, perTurnKey } = {}) {
  const P = st.players[p];
  if (P.markBlock && P.markBlock[key] && P.markBlock[key] >= st.turn) return false;
  const tk = perTurnKey || key;
  const mt = P.markTurns[tk] || { turn: -1, n: 0 };
  if (mt.turn !== st.turn) { mt.turn = st.turn; mt.n = 0; }
  if (perTurn && mt.n >= perTurn) return false;
  mt.n += 1; P.markTurns[tk] = mt;
  P.marks[key] += n;
  log(st, `${pname(st, p)} ganhou marca de ascensão (${key}): ${P.marks[key]}.`);
  ev(st, { type: 'mark', p, key, value: P.marks[key] });
  return true;
}

// ---------------------------------------------------------------- dano e cura
/** dano individual (HP). info: {src, kind:'battle'|'pressure'|'effect'|'poison'|'reflect', magic, by} */
export function damageHP(st, c, amount, info = {}) {
  if (!c || !isActiveUnit(c) || amount <= 0) return 0;
  const src = info.src ? C(st, info.src) : null;
  let mult = 1;
  // bônus da fonte
  if (src && !effNegated(st, src)) {
    if (variantOf(D(src.id), 'Roger') && hasSt(c, 'dpoison')) mult *= 1 + CONFIG.rogerInfectedBonus;
    if (src.crimson) mult *= 1.3;
  }
  // reduções do alvo
  const prot = carlaoProtection(st, c.ctrl);
  if (prot && info.kind !== 'poison') mult *= 0.8;
  if (!effNegated(st, c)) {
    if (c.id === '091' && info.magic) mult *= 0.7;
    if (c.id === '100' && (info.kind === 'effect' || info.kind === 'poison') && info.by !== c.ctrl) mult *= 0.75;
  }
  if (getSt(c, 'kaelVuln') && (info.kind === 'effect' || info.kind === 'poison')) mult *= 1.5;
  let dmg = Math.floor(amount * mult);
  if (info.kind === 'poison' && amount > 0) dmg = Math.max(1, dmg);
  const eff = Math.min(dmg, c.hp);
  if (eff <= 0) return 0;
  c.hp -= eff;
  st.players[opp(c.ctrl)].stats.dmgHP += eff;
  ev(st, { type: 'hp', uid: c.uid, amount: -eff, kind: info.kind }, c.faceUp ? 'all' : c.ctrl);
  // espinhos de Carlão (não refletem reflexão)
  if (prot && src && info.kind !== 'reflect' && (info.kind === 'battle' || info.kind === 'pressure') && isActiveUnit(src) && src.ctrl !== c.ctrl) {
    const r = Math.floor(eff * 0.2);
    if (r > 0) { log(st, `Espinhos refletem ${r} HP em ${cardName(st, src.uid)}.`); ev(st, { type: 'vfx', key: 'thorns', uid: src.uid }); damageHP(st, src, r, { kind: 'reflect', src: c.uid }); }
  }
  // roubo de vida (não a partir de reflexão)
  if (src && info.kind !== 'reflect' && isActiveUnit(src) && !effNegated(st, src)) lifeSteal(st, src, c, eff, info);
  if (c.hp <= 0) {
    log(st, `${pubName(st, c.uid)} chegou a 0 HP.`);
    pushFront(st, { op: 'hpDeath', uid: c.uid, by: info.src || null });
  }
  return eff;
}
function lifeSteal(st, src, tgt, eff, info) {
  let pct = 0;
  if (src.id === '102') pct = Math.max(pct, 0.2);
  if (src.id === '103' && (info.kind === 'battle' || info.kind === 'pressure')) pct = Math.max(pct, 0.2);
  let cap = Infinity;
  const marks = fxOf(st, 'zuleicaMarks', (f) => f.owner === src.ctrl && f.marked.includes(tgt.uid));
  if (marks.length) {
    const f = marks[0];
    const z = variantOf(D(src.id), 'Zuleica') ? 0.7 : 0.5;
    const intensity = f.int ?? 1;
    if (z * intensity > pct) {
      pct = z * intensity;
      const used = (f.healed[src.uid] && f.healed[src.uid].r === roundsIndex(st, f)) ? f.healed[src.uid].n : 0;
      cap = Math.min(200, 500 - used);
      const healed = healHP(st, src, Math.min(cap, Math.floor(eff * pct)));
      f.healed[src.uid] = { r: roundsIndex(st, f), n: used + healed };
      return;
    }
  }
  if (pct > 0) healHP(st, src, Math.floor(eff * pct));
}
function roundsIndex(st, f) { return Math.floor((st.turn - f.at) / 2); }

export function healHP(st, c, amount) {
  if (!c || !isActiveUnit(c) || amount <= 0) return 0;
  if (hasSt(c, 'noHeal')) return 0;
  const m = maxHpOf(st, c);
  const eff = Math.min(amount, m - c.hp);
  if (eff <= 0) return 0;
  c.hp += eff;
  ev(st, { type: 'hp', uid: c.uid, amount: eff }, c.faceUp ? 'all' : c.ctrl);
  return eff;
}

export function damagePV(st, p, amount, info = {}) {
  amount = Math.max(0, Math.floor(amount));
  if (amount <= 0 || st.result) return 0;
  const P = st.players[p];
  P.pv -= amount;
  st.players[opp(p)].stats.dmgPV += amount;
  ev(st, { type: 'pv', p, amount: -amount, kind: info.battle ? 'battle' : 'effect' });
  log(st, `${pname(st, p)} perdeu ${amount} PV (${P.pv}).`);
  return amount;
}

/** cura de PV; src = uid da carta responsável (para 023 Vigor Oni e registro de Zuleica) */
export function healPV(st, p, amount, src = null) {
  amount = Math.floor(amount);
  if (amount <= 0 || st.result) return 0;
  const P = st.players[p];
  const before = P.pv;
  P.pv += amount;
  if (CONFIG.pvCap) P.pv = Math.min(P.pv, Math.max(CONFIG.pvCap, before));
  const eff = P.pv - before;
  P.stats.healPV += eff;
  ev(st, { type: 'pv', p, amount: eff });
  log(st, `${pname(st, p)} recuperou ${eff} PV (${P.pv}).`);
  const sc = src ? C(st, src) : null;
  // 023 Zuleica — Vigor Oni
  for (const z of fieldUnits(st, p, (u) => u.id === '023' && u.faceUp && !effNegated(st, u))) {
    if (sc && sc.uid === z.uid) continue;
    addSt(st, z, { k: 'vigorOni', def: 400, exp: endOfNextTurnOf(st, p), noStack: true, src: z.uid });
  }
  // registro de Zuleica 103 (cura efetiva por variantes)
  if (sc && inferiorVariant(D(sc.id), 'Zuleica')) {
    P.marks.zuleica += eff; ev(st, { type: 'mark', p, key: 'zuleica', value: P.marks.zuleica });
  }
  return eff;
}

/** pagamento de PV como custo; nunca pode zerar (salvo sacrifício explícito) */
export function canPayPV(st, p, amount) { return st.players[p].pv > amount; }
export function payPV(st, p, amount, src = null, { voluntary = true } = {}) {
  const P = st.players[p];
  P.pv -= amount;
  ev(st, { type: 'pv', p, amount: -amount, kind: 'cost' });
  log(st, `${pname(st, p)} pagou ${amount} PV (${P.pv}).`);
  const sc = src ? C(st, src) : null;
  // 040 Claude — Predador Vampírico do adversário
  for (const cl of fieldUnits(st, opp(p), (u) => u.id === '040' && u.faceUp && !effNegated(st, u))) {
    healPV(st, opp(p), Math.min(500, amount), cl.uid);
    break;
  }
  // 102 selos hemáticos: pagamento voluntário de PV inimigo com variante de Claude revelada
  if (voluntary && fieldUnits(st, opp(p), (u) => inferiorVariant(D(u.id), 'Claude') && u.faceUp).length) addMark(st, opp(p), 'claude');
  // 079 Manoplas do Caos: primeira vez por turno que o controlador paga PV para ativar efeito
  if (!usedTurn(st, p, '079pay')) {
    let any = false;
    for (const e of fieldSupport(st, p, (x) => x.id === '079' && x.eqTo)) {
      const b = C(st, e.eqTo); if (b) { addSt(st, b, { k: 'manoplas', atk: 300, exp: st.turn, src: e.uid }); any = true; }
    }
    if (any) markTurn(st, p, '079pay');
  }
  // registro de Keius (097)
  if (sc && inferiorVariant(D(sc.id), 'Keius')) {
    if (P.keiusSince !== null) P.keiusSince += amount; else { P.marks.keiusPv += amount; ev(st, { type: 'mark', p, key: 'keiusPv', value: P.marks.keiusPv }); }
  }
  return amount;
}

// ---------------------------------------------------------------- proteções
export function carlaoProtection(st, p) {
  return fxOf(st, 'carlaoProtect', (f) => f.owner === p && !f.suspended).length > 0;
}

// ---------------------------------------------------------------- destruição / remoção
/**
 * destrói carta. info: {battle, by (uid), byP (jogador responsável), effect, simultaneous}
 * retorna true se destruiu.
 */
export function destroyCard(st, uid, info = {}) {
  const c = C(st, uid);
  if (!c || !onField(c) || c.frozen) return false;
  const d = D(c.id);
  const byEnemyEffect = info.effect && info.byP !== undefined && info.byP !== c.ctrl;
  // proteções contra destruição por efeito
  if (info.effect && !effNegated(st, c)) {
    if (c.id === '043' && !usedTurn(st, c.ctrl, '043:' + c.uid)) { markTurn(st, c.ctrl, '043:' + c.uid); log(st, `Escamas de Pedra impediram a destruição de ${cardName(st, uid)}.`); ev(st, { type: 'vfx', key: 'stone', uid }); return false; }
  }
  if (info.effect && c.zone === 'support') {
    const sc = fieldUnits(st, c.ctrl, (u) => u.id === '054' && u.faceUp && u.pos === 'def' && !effNegated(st, u))[0];
    if (sc && !usedTurn(st, c.ctrl, '054:' + sc.uid)) { markTurn(st, c.ctrl, '054:' + sc.uid); log(st, `Sentinela de Cerco protegeu ${pubName(st, uid)}.`); return false; }
  }
  const wasFaceUp = c.faceUp;
  const ctrl = c.ctrl;
  let to = 'grave';
  if (info.battle && info.by) {
    const a = C(st, info.by);
    if (a && a.id === '032' && !effNegated(st, a) && isPhysicalDef(d)) to = 'banished';
  }
  if (d && isPhysicalDef(d)) { st.players[opp(ctrl)].stats.destroyed += 1; }
  log(st, `${cardName(st, uid)} foi destruída${info.battle ? ' em batalha' : ''}.`);
  ev(st, { type: 'destroy', uid, id: c.id, p: ctrl, battle: !!info.battle, to });
  const pre = { ...c, eqs: [...c.eqs], st: [...c.st] };
  if (to === 'banished') banishCard(st, uid, { by: info.by, byP: info.byP ?? opp(ctrl), noReplace: true, quiet: true });
  else moveCard(st, uid, to, { reason: 'destruída' });
  // gatilhos de destruição
  const ctx = { uid, pre, info, wasFaceUp, ctrl, byEnemyEffect };
  for (const fn of destroyListeners) fn(st, ctx);
  return true;
}
export const destroyListeners = [];

export function banishCard(st, uid, info = {}) {
  const c = C(st, uid);
  if (!c) return false;
  // 081 Amuleto da Fênix: banimento por efeito inimigo vira cemitério
  if (!info.noReplace && onField(c) && info.byP !== undefined && info.byP !== c.ctrl) {
    const am = c.eqs.map((e) => C(st, e)).find((e) => e && e.id === '081');
    if (am) {
      log(st, `Amuleto da Fênix: ${cardName(st, uid)} vai ao cemitério em vez de ser banida.`);
      moveCard(st, am.uid, 'grave');
      moveCard(st, uid, 'grave');
      ev(st, { type: 'destroy', uid, id: c.id, to: 'grave' });
      return false;
    }
  }
  const wasField = onField(c);
  const ctrl = c.ctrl;
  const d = D(c.id);
  if (!info.quiet) { log(st, `${cardName(st, uid)} foi banida.`); ev(st, { type: 'banish', uid, id: c.id, p: ctrl }); }
  moveCard(st, uid, 'banished');
  if (wasField && info.byP !== undefined && info.byP !== ctrl && isCharacterDef(d)) {
    for (const fn of banishListeners) fn(st, { uid, byP: info.byP, by: info.by, ctrl, def: d });
  }
  return true;
}
export const banishListeners = [];

export function eliminateCard(st, uid, info = {}) {
  const c = C(st, uid); if (!c) return false;
  log(st, `${cardName(st, uid)} foi ELIMINADA definitivamente.`);
  ev(st, { type: 'eliminate', uid, id: c.id, p: c.ctrl });
  if (onField(c)) leaveField(st, c, 'eliminated');
  removeFromZone(st, c);
  if (c.token) { delete st.cards[uid]; return true; }
  c.zone = 'eliminated'; c.slot = null; c.ctrl = c.owner; c.faceUp = true;
  st.players[c.owner].eliminated.push(uid);
  return true;
}

export function canBeTribute(st, c, forId) {
  if (!c || !isActiveUnit(c)) return false;
  if (c.token || c.servant) return false;
  if (hasSt(c, 'noTribute')) return false;
  if (c.flags.reinforcedTurn === st.turn) return false;
  if (c.flags.revivedTurn === st.turn) return false;
  if (c.flags.thiagoGate) return false;
  return true;
}

// ---------------------------------------------------------------- vitória
export function checkWin(st) {
  if (st.result) return true;
  const a = st.players[0].pv <= 0, b = st.players[1].pv <= 0;
  if (a || b) {
    st.result = a && b ? { winner: null, reason: 'empate' } : { winner: a ? 1 : 0, reason: 'pv' };
    finish(st);
    return true;
  }
  return false;
}
export function lose(st, p, reason) {
  if (st.result) return;
  st.result = { winner: opp(p), reason };
  finish(st);
}
function finish(st) {
  st.q = []; st.prompt = null; st.pending = null; st.chain = [];
  const r = st.result;
  log(st, r.winner === null ? 'Empate!' : `${pname(st, r.winner)} venceu (${({ pv: 'PV zerados', compra: 'compra impossível', desistencia: 'desistência', abandono: 'abandono' })[r.reason] || r.reason}).`);
  ev(st, { type: 'end', result: r });
}

// ---------------------------------------------------------------- execução
export function run(st, budget = 20000) {
  while (!st.result && !st.prompt && st.q.length) {
    if (--budget <= 0) throw new Error('Motor: limite de passos excedido (possível laço)');
    const t = st.q.shift();
    const op = OPS[t.op];
    if (!op) throw new Error('Operação desconhecida: ' + t.op);
    op(st, t);
    checkWin(st);
  }
}

OPS.prompt = (st, t) => {
  st.promptSeq += 1;
  st.prompt = { id: st.promptSeq, player: t.player, ...t.spec };
  st.pending = t.then;
};

OPS.call = (st, t) => { FN[t.fn](st, t.data); };

export function validateAnswer(pr, ans) {
  if (!pr) return 'sem decisão pendente';
  if (ans && ans.cancel) return pr.cancelable ? null : 'não é possível cancelar após o custo';
  if (pr.kind === 'yesno') return typeof ans?.yes === 'boolean' ? null : 'resposta inválida';
  if (pr.kind === 'respond') {
    if (ans?.pass) return null;
    return pr.options.some((o) => o.v === ans?.v) ? null : 'resposta inválida';
  }
  if (pr.kind === 'select' || pr.kind === 'order') {
    const vals = ans?.values;
    if (!Array.isArray(vals)) return 'resposta inválida';
    if (new Set(vals).size !== vals.length) return 'opção repetida';
    const ok = new Set(pr.options.map((o) => o.v));
    if (!vals.every((v) => ok.has(v))) return 'opção inexistente';
    const min = pr.kind === 'order' ? pr.options.length : pr.min, max = pr.kind === 'order' ? pr.options.length : pr.max;
    if (vals.length < min || vals.length > max) return `escolha entre ${min} e ${max}`;
    return null;
  }
  return 'tipo de decisão desconhecido';
}

export function answerPrompt(st, player, ans) {
  const pr = st.prompt;
  if (!pr || pr.player !== player) return { ok: false, error: 'não é sua decisão' };
  const err = validateAnswer(pr, ans);
  if (err) return { ok: false, error: err };
  const then = st.pending;
  st.prompt = null; st.pending = null;
  if (ans.cancel) {
    if (pr.aid) st.q = st.q.filter((t) => t.aid !== pr.aid);
    if (then.data?.onCancel && FN[then.data.onCancel]) FN[then.data.onCancel](st, then.data);
    log(st, 'Ação cancelada antes do pagamento.', player);
  } else {
    FN[then.fn](st, then.data, ans);
  }
  run(st);
  return { ok: true };
}

// helper de seleção
export function selectSpec(title, uids, st, { min = 1, max = 1, cancelable = false, aid, labels } = {}) {
  return { kind: 'select', title, min, max, cancelable, aid, options: uids.map((u, i) => (typeof u === 'object' ? u : { v: u, uid: st.cards[u] ? u : undefined, label: labels ? labels[i] : (st.cards[u] ? cardLabel(st, u) : String(u)) })) };
}
export function cardLabel(st, uid) {
  const c = C(st, uid); if (!c) return '?';
  const d = D(c.id);
  const where = { combat: 'arena', support: 'suporte', hand: 'mão', grave: 'cemitério', banished: 'banimento', deck: 'baralho' }[c.zone] || c.zone;
  return `${d.nome_completo} (${where}${c.slot !== null && c.slot !== undefined ? ' ' + (c.slot + 1) : ''})`;
}

export { rankIndex };

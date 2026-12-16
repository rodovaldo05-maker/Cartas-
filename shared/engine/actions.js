// Ações legais (contrato único para UI, IA e servidor) e sua aplicação.
import {
  OPS, FN, H, C, D, opp, log, ev, pushFront, ask, pname, cardName, pubName, run, answerPrompt, lose,
  fieldUnits, fieldSupport, freeSlot, isActiveUnit, effNegated, hasSt, getSt, addSt, moveCard, isPhysicalDef,
  isSupportDef, isSpellDef, isTrapDef, isDragonDef, variantOf, inferiorVariant, canBeTribute, selectSpec, onField, maxHpOf, addMark,
} from './core.js';
import { actsOf, canActivate } from './flow.js';
import { attackBlock, attackTargets } from './battle.js';

// ---------------------------------------------------------------- tributos
export function baseTributes(d) {
  if (!d.nivel || d.suprema) return 0;
  if (d.nivel <= 4) return 0;
  if (d.nivel <= 6) return 1;
  return 2;
}
function tributeValue(st, c, summonDef) {
  if (c.id === '056' && !effNegated(st, c) && isDragonDef(summonDef)) return 2;
  return 1;
}
export function tributeCandidates(st, p) {
  return fieldUnits(st, p, (u) => canBeTribute(st, u));
}
/** valida conjunto de tributos para invocar `d`; retorna erro ou null */
export function validateTributes(st, p, d, uids) {
  const need = baseTributes(d);
  const cs = uids.map((u) => C(st, u));
  if (cs.some((c) => !c || c.ctrl !== p || !canBeTribute(st, c))) return 'tributo inválido';
  const val = cs.reduce((a, c) => a + tributeValue(st, c, d), 0);
  if (val < need) return `são necessários ${need} tributo(s)`;
  if (cs.length > need) return 'tributos em excesso';
  if (H[d.id]?.tributeRule) { const e = H[d.id].tributeRule(st, p, cs); if (e) return e; }
  return null;
}
function canSummonSomehow(st, p, d) {
  const need = baseTributes(d);
  const cand = tributeCandidates(st, p);
  if (need === 0) return freeSlot(st, p, 'combat') >= 0;
  // busca combinações pequenas (no máx 5 candidatos)
  const n = cand.length;
  for (let mask = 1; mask < 1 << n; mask++) {
    const pick = cand.filter((_, i) => mask & (1 << i)).map((c) => c.uid);
    if (pick.length > need) continue;
    if (validateTributes(st, p, d, pick)) continue;
    // espaço: tributos liberam slots
    if (freeSlot(st, p, 'combat') >= 0 || pick.some((u) => !isInterdictedSlot(st, p, C(st, u).slot))) return true;
  }
  return false;
}
function isInterdictedSlot(st, p, slot) { return st.fx.some((f) => f.k === 'interdict' && f.slot === slot && (f.player === p || f.player === 'both')); }

// ---------------------------------------------------------------- lista de ações legais
export function legalActions(st, p) {
  const out = [];
  if (st.result) return out;
  if (st.prompt) {
    if (st.prompt.player === p) out.push({ type: 'answer', promptId: st.prompt.id });
    out.push({ type: 'surrender' });
    return out;
  }
  out.push({ type: 'surrender' });
  if (st.active !== p || st.q.length || st.chain.length) return out;
  const P = st.players[p];
  const main = st.phase === 'main1' || st.phase === 'main2';
  if (main) {
    for (const u of P.hand) {
      const c = C(st, u); const d = D(c.id);
      if (isPhysicalDef(d) && !d.suprema && !P.normalUsed && canSummonSomehow(st, p, d)) {
        if (!isSupportDef(d)) out.push({ type: 'summon', uid: u, pos: 'atk' });
        out.push({ type: 'summon', uid: u, pos: 'def' });
        out.push({ type: 'set', uid: u });
      }
      if (c.id === '002' && !P.normalUsed && altRoger(st, p)) out.push({ type: 'summon', uid: u, pos: 'atk', alt: 'roger073' });
      if (d.suprema && !P.normalUsed && freeSlot(st, p, 'combat') >= 0 && H[c.id]?.ascend && !H[c.id].ascend.can(st, p, c)) {
        out.push({ type: 'ascend', uid: u, pos: 'atk' }); out.push({ type: 'ascend', uid: u, pos: 'def' });
      }
      if (d.reforco && !P.reinforceUsed && freeSlot(st, p, 'combat') >= 0 && reinforceOk(st, p, d)) out.push({ type: 'reinforce', uid: u });
      if (H[c.id]?.handSummon && H[c.id].handSummon(st, p, c) && freeSlot(st, p, 'combat') >= 0) out.push({ type: 'spsummon', uid: u });
      if ((isSpellDef(d) || isTrapDef(d)) && freeSlot(st, p, 'support') >= 0) out.push({ type: 'setST', uid: u });
    }
    // ativações (mão e campo)
    const pool = [...P.hand.map((u) => C(st, u)), ...fieldUnits(st, p), ...fieldSupport(st, p)];
    for (const c of pool) for (const a of actsOf(c)) {
      if (a.react || a.trigger) continue;
      if (canActivate(st, c, a, p, null)) out.push({ type: 'activate', uid: c.uid, key: a.key, label: a.label });
    }
    // mudança de posição
    for (const c of fieldUnits(st, p)) if (!posBlock(st, c)) out.push({ type: 'changePos', uid: c.uid });
    out.push({ type: 'nextPhase', to: st.phase === 'main1' ? (st.turn === 1 ? 'main2' : 'battle') : 'end' });
    out.push({ type: 'endTurn' });
  } else if (st.phase === 'battle') {
    for (const c of fieldUnits(st, p)) {
      if (attackBlock(st, c)) continue;
      for (const t of attackTargets(st, c)) out.push({ type: 'attack', uid: c.uid, target: t });
    }
    out.push({ type: 'nextPhase', to: 'main2' });
    out.push({ type: 'endTurn' });
  }
  return out;
}

/**
 * Motivos, em linguagem simples, de uma carta do próprio jogador não ter ação agora (para a interface explicar o
 * bloqueio). Usa só informação que o jogador já conhece: as próprias cartas, o próprio estado e o que é público.
 * Retorna { uid: texto } apenas para cartas sem nenhuma ação legal.
 */
export function blockReasons(st, p, legal = legalActions(st, p)) {
  const out = {};
  if (st.result || st.prompt || st.active !== p || st.q.length || st.chain.length) return out;
  const P = st.players[p];
  const has = new Set(legal.filter((a) => a.uid).map((a) => a.uid));
  const main = st.phase === 'main1' || st.phase === 'main2';
  for (const u of P.hand) {
    if (has.has(u)) continue;
    const c = C(st, u); const d = D(c.id); let why = null;
    if (!main) why = st.phase === 'battle' ? 'Na batalha só se ataca. Cartas da mão são jogadas no momento Jogar (antes ou depois da batalha).' : 'Cartas da mão são jogadas no momento Jogar.';
    else if (isPhysicalDef(d)) {
      if (P.normalUsed) why = 'Você já fez a invocação normal deste turno (1 por turno).';
      else if (d.suprema) {
        const r = freeSlot(st, p, 'combat') < 0 ? 'Sem casa de combate livre.' : (H[c.id]?.ascend?.can(st, p, c) || null);
        why = r ? (r.startsWith('Sem casa') ? r : 'Ascensão ainda indisponível — ' + r) : 'Ascensão indisponível agora.';
      } else {
        const need = baseTributes(d), have = tributeCandidates(st, p).length;
        if (need > have) why = `Nível ${d.nivel}: precisa de ${need} tributo${need > 1 ? 's' : ''} no seu campo; você tem ${have}.`;
        else if (freeSlot(st, p, 'combat') < 0) why = 'Sem casa de combate livre.';
        else why = 'Os tributos disponíveis não servem para esta invocação.';
      }
    } else if ((isSpellDef(d) || isTrapDef(d)) && freeSlot(st, p, 'support') < 0) why = 'Sem casa de suporte livre.';
    else if (isTrapDef(d)) why = 'Armadilhas são posicionadas viradas e só ativam a partir do turno seguinte.';
    else why = 'A condição desta carta não está cumprida agora.';
    out[u] = why;
  }
  for (const c of fieldUnits(st, p)) {
    if (has.has(c.uid)) continue;
    let why;
    if (st.phase === 'battle') why = 'Não pode atacar: ' + (attackBlock(st, c) || 'nenhum alvo válido') + '.';
    else if (main && c.pos === 'atk' && c.faceUp && !isSupportDef(D(c.id))) why = st.turn === 1 ? 'Ninguém ataca no primeiro turno do duelo.' : 'Ataques acontecem no momento Batalhar.';
    else why = 'Sem ação disponível agora.';
    out[c.uid] = why;
  }
  return out;
}

export function altRoger(st, p) {
  return fieldUnits(st, p, (u) => u.id === '001' && u.faceUp && isActiveUnit(u) && u.eqs.some((e) => C(st, e)?.id === '073')).length > 0;
}

export function reinforceOk(st, p, d) {
  const mine = fieldUnits(st, p, isActiveUnit).length;
  const theirs = fieldUnits(st, opp(p), isActiveUnit).length;
  if (!mine && theirs) return true;
  return fieldUnits(st, p, (u) => u.faceUp && isActiveUnit(u) && variantOf(D(u.id), d.personagem_relacionado)).length > 0;
}

export function posBlock(st, c) {
  if (!isActiveUnit(c)) return 'inativa';
  const d = D(c.id);
  if (isSupportDef(d)) return 'suporte permanece em defesa';
  if (c.enterTurn === st.turn) return 'entrou neste turno';
  if (c.flags.attackedTurn === st.turn) return 'atacou neste turno';
  if (c.posTurn === st.turn && !(c.flags.extraPosTurn === st.turn)) return 'já mudou de posição';
  if (hasSt(c, 'frost')) return 'Geada';
  if (hasSt(c, 'noPosChange')) return 'impedida de mudar de posição';
  return null;
}

// ---------------------------------------------------------------- aplicação
export function keyOf(a) { return [a.type, a.uid || '', a.pos || '', a.target || '', a.key || '', a.alt || ''].join('|'); }

export function applyAction(st, p, action) {
  if (!action || typeof action !== 'object') return { ok: false, error: 'ação inválida' };
  if (st.result) return { ok: false, error: 'duelo encerrado' };
  if (action.type === 'answer') {
    if (!st.prompt || st.prompt.id !== action.promptId) return { ok: false, error: 'decisão expirada' };
    const r = answerPrompt(st, p, action.value || {});
    if (r.ok) st.rev += 1;
    return r;
  }
  if (action.type === 'surrender') { log(st, `${pname(st, p)} desistiu.`); lose(st, p, 'desistencia'); st.rev += 1; return { ok: true }; }
  const legal = legalActions(st, p);
  const k = keyOf(action);
  const match = legal.find((a) => keyOf(a) === k);
  if (!match) return { ok: false, error: 'ação ilegal neste momento' };
  // slot opcional
  let slot = Number.isInteger(action.slot) && action.slot >= 0 && action.slot < 5 ? action.slot : undefined;
  const A = { ...match, slot };
  EXEC[A.type](st, p, A);
  run(st);
  st.rev += 1;
  return { ok: true };
}

const EXEC = {
  summon(st, p, a) { pushFront(st, { op: 'summonDecl', p, uid: a.uid, pos: a.pos, slot: a.slot, alt: a.alt, aid: 's' + st.turn + '_' + st.log.length }); },
  set(st, p, a) { pushFront(st, { op: 'summonDecl', p, uid: a.uid, pos: 'def', set: true, slot: a.slot, aid: 's' + st.turn + '_' + st.log.length }); },
  ascend(st, p, a) { pushFront(st, { op: 'ascendDecl', p, uid: a.uid, pos: a.pos, slot: a.slot, aid: 'x' + st.turn + '_' + st.log.length }); },
  reinforce(st, p, a) {
    const c = C(st, a.uid);
    st.players[p].reinforceUsed = true;
    moveCard(st, a.uid, 'combat', { faceUp: true, pos: 'def', slot: freeSlot(st, p, 'combat', a.slot) });
    c.flags.reinforcedTurn = st.turn; c.flags.summonHow = 'reinforce';
    log(st, `${pname(st, p)} chamou o reforço ${cardName(st, a.uid)} (defesa).`);
    ev(st, { type: 'summon', uid: a.uid, id: c.id, p, how: 'reinforce', slot: c.slot });
    afterSummon(st, c, { how: 'special', reinforce: true });
  },
  spsummon(st, p, a) {
    const c = C(st, a.uid);
    moveCard(st, a.uid, 'combat', { faceUp: true, pos: H[c.id].handSummonPos || 'atk', slot: freeSlot(st, p, 'combat', a.slot) });
    c.flags.summonHow = 'special';
    if (H[c.id].afterHandSummon) H[c.id].afterHandSummon(st, c);
    log(st, `${pname(st, p)} invocou especialmente ${cardName(st, a.uid)}.`);
    ev(st, { type: 'summon', uid: a.uid, id: c.id, p, how: 'special', slot: c.slot });
    afterSummon(st, c, { how: 'special' });
  },
  setST(st, p, a) {
    const c = C(st, a.uid);
    moveCard(st, a.uid, 'support', { faceUp: false, pos: 'def', slot: freeSlot(st, p, 'support', a.slot) });
    c.setTurn = st.turn;
    log(st, `${pname(st, p)} posicionou uma carta virada.`, opp(p));
    log(st, `Você posicionou ${cardName(st, a.uid)}.`, p);
    ev(st, { type: 'set', uid: a.uid, p, zone: 'support', slot: c.slot });
    pushFront(st, { op: 'alarmCheck', uid: a.uid, p });
  },
  activate(st, p, a) { pushFront(st, { op: 'activateDecl', uid: a.uid, key: a.key, p, ctx: null }); },
  changePos(st, p, a) {
    const c = C(st, a.uid);
    if (!c.faceUp) { c.faceUp = true; c.pos = 'atk'; log(st, `${pname(st, p)} revelou ${cardName(st, c.uid)} em ataque.`); ev(st, { type: 'flip', uid: c.uid, id: c.id }); c.flags.flipTurn = st.turn; }
    else { c.pos = c.pos === 'atk' ? 'def' : 'atk'; log(st, `${cardName(st, c.uid)} mudou para ${c.pos === 'atk' ? 'ataque' : 'defesa'}.`); }
    if (c.posTurn === st.turn && c.flags.extraPosTurn === st.turn) { c.flags.extraPosUsed = st.turn; c.flags.noAttackTurn = st.turn; }
    c.posTurn = st.turn; c.flags.posChangedTurn = st.turn;
    ev(st, { type: 'pos', uid: c.uid, pos: c.pos });
    FN.janetMark(st, c);
    FN.voluntaryAction(st, c);
    if (c.faceUp && H[c.id]?.onFlip) H[c.id].onFlip(st, c);
  },
  attack(st, p, a) { pushFront(st, { op: 'attackDecl', uid: a.uid, target: a.target }); },
  nextPhase(st, p, a) { pushFront(st, { op: 'enterPhase', phase: a.to }); },
  endTurn(st) { pushFront(st, { op: 'enterPhase', phase: 'end' }); },
};

// registro de Janet (105): mudanças voluntárias legais em turnos diferentes
FN.janetMark = (st, c) => {
  if (!inferiorVariant(D(c.id), 'Janet')) return;
  const P = st.players[c.ctrl]; P.janetTurns = P.janetTurns || [];
  if (!P.janetTurns.includes(st.turn)) { P.janetTurns.push(st.turn); addMark(st, c.ctrl, 'janet'); }
};

// 064 Fio de Alarme
OPS.alarmCheck = (st, t) => {
  pushFront(st, { op: 'window', ctx: { ev: 'setST', uid: t.uid, p: t.p }, p: opp(t.p), passes: 0 });
};

// ---------------------------------------------------------------- invocação normal / set
OPS.summonDecl = (st, t) => {
  const c = C(st, t.uid); const d = D(c.id);
  if (t.alt === 'roger073') {
    const r = fieldUnits(st, t.p, (u) => u.id === '001' && u.faceUp && isActiveUnit(u) && u.eqs.some((e) => C(st, e)?.id === '073'))[0];
    pushFront(st, { ...t, op: 'summonDo', tributes: [r.uid], altConsume: true });
    return;
  }
  const need = baseTributes(d);
  if (need === 0) { pushFront(st, { ...t, op: 'summonDo', tributes: [] }); return; }
  const cand = tributeCandidates(st, t.p).map((x) => x.uid);
  const max = need;
  ask(st, t.p, { ...selectSpec(`Escolha ${need} tributo(s) para ${d.nome_completo}`, cand, st, { min: 1, max, cancelable: true, aid: t.aid }) }, 'tributesChosen', { t });
};
FN.tributesChosen = (st, d, ans) => {
  const t = d.t; const c = C(st, t.uid);
  const err = validateTributes(st, t.p, D(c.id), ans.values);
  if (err) { log(st, `Tributos inválidos: ${err}.`, t.p); return; }
  pushFront(st, { ...t, op: 'summonDo', tributes: ans.values });
};

OPS.summonDo = (st, t) => {
  const c = C(st, t.uid); const d = D(c.id); const P = st.players[t.p];
  const tribDefs = t.tributes.map((u) => ({ ...C(st, u), def: D(C(st, u).id) }));
  P.normalUsed = true;
  for (const u of t.tributes) {
    const tc = C(st, u);
    if (t.altConsume) { for (const e of [...tc.eqs]) moveCard(st, e, 'grave'); }
    log(st, `${cardName(st, u)} foi oferecida como tributo.`);
    ev(st, { type: 'tribute', uid: u, id: tc.id, p: t.p });
    moveCard(st, u, 'grave');
    FN.onTributed(st, tc, t.p);
  }
  const slot = freeSlot(st, t.p, 'combat', t.slot);
  if (slot < 0) { log(st, 'Sem espaço para invocar.'); P.normalUsed = false; return; }
  moveCard(st, t.uid, 'combat', { faceUp: !t.set, pos: t.pos, slot });
  c.flags.summonHow = t.tributes.length ? 'tribute' : 'normal';
  c.flags.tributeIds = tribDefs.map((x) => x.id);
  if (t.set) {
    log(st, `${pname(st, t.p)} colocou um combatente virado em defesa.`, opp(t.p));
    log(st, `Você colocou ${cardName(st, t.uid)} virado.`, t.p);
    ev(st, { type: 'set', uid: t.uid, p: t.p, zone: 'combat', slot });
    return;
  }
  log(st, `${pname(st, t.p)} invocou ${cardName(st, t.uid)}${t.tributes.length ? ' por tributo' : ''} em ${t.pos === 'atk' ? 'ataque' : 'defesa'}.`);
  ev(st, { type: 'summon', uid: t.uid, id: c.id, p: t.p, how: c.flags.summonHow, slot });
  afterSummon(st, c, { how: c.flags.summonHow, tributes: tribDefs, normal: true });
};

FN.onTributed = (st, tc, p) => {
  // 029 John — Guardião Dracônico: +300 DEF por aliado tributado (máx +900)
  for (const j of fieldUnits(st, p, (u) => u.id === '029' && u.faceUp && !effNegated(st, u))) {
    j.cnt.jdef = Math.min(900, (j.cnt.jdef || 0) + 300);
  }
  if (tc.id === '050' && !tc.flags?.negated) {
    const eqs = st.players[p].grave.filter((u) => D(C(st, u).id).tipo === 'equipamento');
    if (eqs.length) ask(st, p, selectSpec('Golem de Ferro: recupere 1 equipamento do cemitério', eqs, st), 'toHand', { p });
  }
};
FN.toHand = (st, d, ans) => { for (const u of ans.values) { log(st, `${cardName(st, u)} foi para a mão.`); moveCard(st, u, 'hand'); } };

export function afterSummon(st, c, info) {
  if (c.faceUp && !effNegated(st, c) && H[c.id]?.onSummon) H[c.id].onSummon(st, c, info);
  pushFront(st, { op: 'window', ctx: { ev: 'summon', uid: c.uid, p: c.ctrl, how: info.how, tribute: info.how === 'tribute' }, p: opp(c.ctrl), passes: 0 });
}

// ---------------------------------------------------------------- ascensão suprema
OPS.ascendDecl = (st, t) => {
  const c = C(st, t.uid); const A = H[c.id].ascend;
  if (A.offerSpec) {
    const spec = A.offerSpec(st, t.p, c);
    ask(st, t.p, { ...spec, cancelable: true, aid: t.aid }, 'ascendOffer', { t });
    return;
  }
  pushFront(st, { ...t, op: 'ascendDo' });
};
FN.ascendOffer = (st, d, ans) => {
  const c = C(st, d.t.uid); const A = H[c.id].ascend;
  const err = A.validateOffer(st, d.t.p, ans.values);
  if (err) { log(st, `Oferendas inválidas: ${err}.`, d.t.p); return; }
  pushFront(st, { ...d.t, op: 'ascendDo', offer: ans.values });
};
OPS.ascendDo = (st, t) => {
  const c = C(st, t.uid); const d = D(c.id); const P = st.players[t.p];
  const A = H[c.id].ascend;
  if (A.can(st, t.p, c)) return;
  P.normalUsed = true;
  A.pay(st, t.p, c, t.offer);
  moveCard(st, t.uid, 'combat', { faceUp: true, pos: t.pos, slot: freeSlot(st, t.p, 'combat', t.slot) });
  c.flags.summonHow = 'ascend';
  P.stats.supremes += 1;
  log(st, `✦ ASCENSÃO SUPREMA: ${pname(st, t.p)} invoca ${cardName(st, t.uid)}! ✦`);
  ev(st, { type: 'supreme', uid: t.uid, id: c.id, p: t.p, slot: c.slot });
  ev(st, { type: 'summon', uid: t.uid, id: c.id, p: t.p, how: 'ascend', slot: c.slot });
  afterSummon(st, c, { how: 'ascend' });
};

export { maxHpOf };

// Fluxo de turno, janelas de resposta, correntes e ativações.
import {
  OPS, FN, H, C, D, opp, log, ev, pushFront, ask, pname, cardName, pubName, drawCard, lose, moveCard,
  fieldUnits, fieldSupport, freeSlot, selectSpec, effNegated, endFx, isSpellDef, isTrapDef, isActiveUnit,
  hasSt, getSt, damageHP, addSt, payPV, canPayPV, healHP, healPV, CONFIG, onField, run,
} from './core.js';

// ---------------------------------------------------------------- turno
OPS.startTurn = (st, t) => {
  if (!t.initial) st.active = opp(st.active);
  st.turn += 1;
  const p = st.active;
  const P = st.players[p];
  P.normalUsed = false; P.reinforceUsed = false; P.attacksDeclared = 0; P.stats.turns += 1;
  P.attackedThisTurn = false;
  st.battle = null;
  st.phase = 'draw';
  log(st, `— Turno ${st.turn}: ${pname(st, p)} —`);
  ev(st, { type: 'turn', p, turn: st.turn });
  pushFront(st, { op: 'drawPhase' });
};

OPS.drawPhase = (st) => {
  const p = st.active;
  if (st.turn === 1) log(st, 'Primeiro jogador não compra no primeiro turno.');
  else if (!drawCard(st, p)) { log(st, `${pname(st, p)} não pode comprar: baralho vazio.`); lose(st, p, 'compra'); return; }
  st.phase = 'standby'; ev(st, { type: 'phase', phase: 'standby' });
  pushFront(st, { op: 'standbyPhase' });
};

OPS.standbyPhase = (st) => {
  const p = st.active;
  for (const c of [...fieldUnits(st, p), ...fieldSupport(st, p)]) {
    if (c.faceUp && !effNegated(st, c) && H[c.id]?.onStandby) H[c.id].onStandby(st, c);
  }
  for (const f of [...st.fx]) if (f.onStandby && FN[f.onStandby]) FN[f.onStandby](st, f);
  pushFront(st, { op: 'enterPhase', phase: 'main1' });
};

OPS.enterPhase = (st, t) => {
  st.phase = t.phase;
  ev(st, { type: 'phase', phase: t.phase });
  if (t.phase === 'battle') {
    log(st, 'Fase de Batalha.');
    pushFront(st, { op: 'window', ctx: { ev: 'battleStart', p: st.active }, p: opp(st.active), passes: 0 });
  } else if (t.phase === 'end') {
    log(st, 'Encerramento.');
    pushFront(st, { op: 'window', ctx: { ev: 'endPhase', p: st.active }, p: opp(st.active), passes: 0 }, { op: 'endTriggers' }, { op: 'handLimit' }, { op: 'expire' }, { op: 'startTurn' });
  }
};

OPS.endTriggers = (st) => {
  const p = st.active;
  for (const c of [...fieldUnits(st, 0), ...fieldUnits(st, 1), ...fieldSupport(st, 0), ...fieldSupport(st, 1)]) {
    if (C(st, c.uid) && onField(c) && !effNegated(st, c) && H[c.id]?.onEndTurn) H[c.id].onEndTurn(st, c);
  }
  for (const f of [...st.fx]) if (f.onEndTurn && FN[f.onEndTurn] && st.fx.includes(f)) FN[f.onEndTurn](st, f);
  st.players[p].attackedThisTurn = st.players[p].attacksDeclared > 0;
};

OPS.handLimit = (st) => {
  const p = st.active;
  const hand = st.players[p].hand;
  const over = hand.length - CONFIG.handLimit;
  if (over > 0) {
    ask(st, p, selectSpec(`Limite de mão: descarte ${over} carta(s)`, [...hand], st, { min: over, max: over }), 'discardChosen', { p });
  }
};
FN.discardChosen = (st, d, ans) => {
  for (const u of ans.values) { log(st, `${pname(st, d.p)} descartou ${cardName(st, u)}.`); ev(st, { type: 'discard', uid: u, id: C(st, u).id, p: d.p }); moveCard(st, u, 'grave'); }
};

OPS.expire = (st) => {
  const T = st.turn;
  for (const c of Object.values(st.cards)) {
    if (!c.st.length) continue;
    const before = c.st.length;
    c.st = c.st.filter((s) => s.exp === null || s.exp === undefined || s.exp === 'battle' ? s.exp !== 'battle' : s.exp > T);
    if (c.st.length !== before) ev(st, { type: 'statusEnd', uid: c.uid }, c.faceUp ? 'all' : c.ctrl);
  }
  for (const f of [...st.fx]) if (f.exp !== null && f.exp !== undefined && f.exp <= T) endFx(st, f, 'expirou');
};

// ---------------------------------------------------------------- ativáveis
/** Lista de habilidades/efeitos de uma carta (handler acts) */
export function actsOf(c) {
  return H[c.id]?.acts || [];
}
export function getAct(st, uid, key) {
  const c = C(st, uid); if (!c) return null;
  return actsOf(c).find((a) => a.key === key) || null;
}
export function actSpeed(c, a) {
  if (a.speed) return a.speed;
  const d = D(c.id);
  if (d.tipo === 'contra_armadilha') return 3;
  if (d.tipo === 'armadilha' || d.tipo === 'magia_rapida' || d.tipo === 'buff_rapido') return 2;
  return 1;
}

/** Pode ativar `a` de `c` por p agora? ctx = contexto da janela (null = ação principal) */
export function canActivate(st, c, a, p, ctx) {
  const d = D(c.id);
  if (c.frozen) return false;
  const kind = a.kind || (isTrapDef(d) ? 'trap' : isSpellDef(d) ? 'spell' : 'ability');
  if (kind === 'ability') {
    if (!onField(c) || c.ctrl !== p || !c.faceUp || effNegated(st, c)) return false;
    if (hasSt(c, 'noActivate') || c.flags.revivedTurn === st.turn) return false;
    if (!a.passiveReaction && blockedByTithe(st, c)) return false;
  } else if (kind === 'trap') {
    if (c.zone !== 'support' || c.ctrl !== p || c.faceUp || c.setTurn === st.turn) return false;
    if (st.fx.some((f) => f.k === 'vaelDomain' && f.owner !== p && f.trapsUntil >= st.turn)) return false;
  } else { // spell/equip
    if (c.ctrl !== p) return false;
    if (c.zone === 'hand') {
      if (freeSlot(st, p, 'support') < 0) return false;
    } else if (c.zone === 'support') {
      if (c.faceUp) return false;
      if (c.setTurn === st.turn && actSpeed(c, a) >= 2) return false;
    } else return false;
  }
  if (a.name && st.fx.some((f) => f.k === 'nameBlock' && f.player === p && f.id === c.id && f.exp >= st.turn)) return false;
  const sp = actSpeed(c, a);
  if (!ctx) {
    // ação principal: própria fase principal, sem corrente aberta
    if (st.active !== p || !['main1', 'main2'].includes(st.phase) || st.chain.length) return false;
    if (a.react) return false;
    if (kind === 'trap') return false;
    if (a.main1Only && st.phase !== 'main1') return false;
  } else {
    if (sp < 2) return false;
    if (kind === 'ability' && FN.combatRespBlocked && FN.combatRespBlocked(st, p, ctx)) return false;
    if (kind === 'spell' && c.zone === 'hand' && st.active !== p) return false;
    const top = st.chain[st.chain.length - 1];
    if (top) { const tc = C(st, top.uid); if (tc && sp < actSpeed(tc, getAct(st, top.uid, top.key) || {})) return false; }
  }
  try {
    if (ctx && a.trigger && !a.trigger(st, c, p, ctx) && !(ctx.base && a.trigger(st, c, p, ctx.base))) return false;
    if (ctx && !a.trigger && !a.quick) return false;
    if (a.can && !a.can(st, c, p, ctx)) return false;
    if (a.targets) { const spec = a.targets(st, c, p, ctx); if (spec && spec.options.length < (spec.min || 0)) return false; if (spec === false) return false; }
  } catch (e) { return false; }
  return true;
}

// 102 Dízimo de Sangue: combatentes inimigos pagam custo extra (tratado em activateDecl)
function blockedByTithe() { return false; }

export function responseOptions(st, p, ctx) {
  const out = [];
  const pool = [...fieldUnits(st, p), ...fieldSupport(st, p), ...st.players[p].hand.map((u) => C(st, u))];
  for (const c of pool) {
    for (const a of actsOf(c)) {
      if (!a.trigger && !a.quick) continue;
      if (canActivate(st, c, a, p, ctx)) out.push({ v: `${c.uid}|${a.key}`, uid: c.uid, label: `${D(c.id).nome_completo}: ${a.label || 'ativar'}` });
    }
  }
  return out;
}

// ---------------------------------------------------------------- janela de resposta / corrente
OPS.window = (st, t) => {
  if (st.result) return;
  if (t.passes >= 2) { if (st.chain.length) pushFront(st, { op: 'resolveChain' }); return; }
  if (st.resolving && !st.chain.length) { /* janelas suprimidas durante resolução */ }
  const opts = st.resolving ? [] : responseOptions(st, t.p, t.ctx);
  if (!opts.length) { pushFront(st, { ...t, p: opp(t.p), passes: t.passes + 1 }); return; }
  const titles = { attack: 'Ataque declarado', activate: 'Ativação na corrente', summon: 'Invocação', setST: 'Carta posicionada', battleStart: 'Início da batalha', endPhase: 'Encerramento', attackDone: 'Ataque resolvido' };
  ask(st, t.p, { kind: 'respond', title: `${titles[t.ctx.ev] || 'Janela'} — responder?`, options: opts, chain: st.chain.length }, 'windowAnswer', { ctx: t.ctx, p: t.p, passes: t.passes });
};

FN.windowAnswer = (st, d, ans) => {
  if (ans.pass) { pushFront(st, { op: 'window', ctx: d.ctx, p: opp(d.p), passes: d.passes + 1 }); return; }
  const [uid, key] = ans.v.split('|');
  const ret = { op: 'window', ctx: d.ctx, p: d.p, passes: d.passes };
  pushFront(st, { op: 'activateDecl', uid, key, p: d.p, ctx: d.ctx, cancelTask: ret });
};

let aidSeq = 0;
OPS.activateDecl = (st, t) => {
  const c = C(st, t.uid); const a = getAct(st, t.uid, t.key);
  if (!c || !a || !canActivate(st, c, a, t.p, t.ctx || null)) { log(st, 'Ativação inválida.', t.p); if (t.cancelTask) pushFront(st, t.cancelTask); return; }
  const aid = 'a' + (++aidSeq) + '_' + st.turn + '_' + st.log.length;
  const link = { uid: t.uid, key: t.key, p: t.p, targets: [], cost: [], data: {}, ctx: t.ctx || null, aid };
  const tasks = [];
  const steps = a.targetsFirst ? ['targets', 'cost'] : ['cost', 'targets'];
  for (const s of steps) {
    if (s === 'cost' && a.costSel) tasks.push({ op: 'actStep', step: 'cost', link, aid });
    if (s === 'targets' && a.targets) tasks.push({ op: 'actStep', step: 'targets', link, aid });
  }
  if (a.targets2) tasks.push({ op: 'actStep', step: 'targets2', link, aid });
  // 102 Dízimo de Sangue — custo adicional para ativação voluntária de combatente
  if ((a.kind || 'ability') === 'ability' && !a.passiveReaction && !a.notCombatant && st.fx.some((f) => f.k === 'claudeTithe' && f.owner !== t.p && f.left > 0 && f.exp >= st.turn)) tasks.push({ op: 'actStep', step: 'tithe', link, aid });
  tasks.push({ op: 'actPay', link, aid, cancelTask: t.cancelTask });
  pushFront(st, ...tasks);
  if (t.cancelTask) link.cancelTask = t.cancelTask;
};

OPS.actStep = (st, t) => {
  const { link } = t; const c = C(st, link.uid); const a = getAct(st, link.uid, link.key);
  if (t.step === 'cost') {
    const spec = a.costSel(st, c, link.p, link);
    if (!spec) return;
    ask(st, link.p, { ...spec, cancelable: true, aid: t.aid }, 'actGot', { link, field: 'cost', onCancel: link.cancelTask ? 'pushCancelTask' : null, cancelTask: link.cancelTask });
  } else if (t.step === 'targets') {
    const spec = a.targets(st, c, link.p, link.ctx, link);
    if (!spec) return;
    ask(st, link.p, { ...spec, cancelable: true, aid: t.aid }, 'actGot', { link, field: 'targets', onCancel: link.cancelTask ? 'pushCancelTask' : null, cancelTask: link.cancelTask });
  } else if (t.step === 'targets2') {
    const spec = a.targets2(st, c, link.p, link.ctx, link);
    if (!spec) return;
    ask(st, link.p, { ...spec, cancelable: true, aid: t.aid }, 'actGot', { link, field: 'targets2', onCancel: link.cancelTask ? 'pushCancelTask' : null, cancelTask: link.cancelTask });
  } else if (t.step === 'tithe') {
    const f = st.fx.find((x) => x.k === 'claudeTithe' && x.owner !== link.p && x.left > 0);
    const opts = [];
    if (canPayPV(st, link.p, 300)) opts.push({ v: 'pv', label: 'Pagar 300 PV' });
    if (c.hp > 150) opts.push({ v: 'hp', label: `Pagar 150 HP de ${D(c.id).nome_completo}` });
    opts.push({ v: 'no', label: 'Desistir da ativação' });
    ask(st, link.p, { kind: 'select', title: 'Dízimo de Sangue: custo adicional', options: opts, min: 1, max: 1, cancelable: true, aid: t.aid }, 'titheGot', { link, fx: f.id, aid: t.aid });
  }
};
FN.pushCancelTask = (st, d) => { if (d.cancelTask) pushFront(st, d.cancelTask); };
FN.actGot = (st, d, ans) => { d.link[d.field] = ans.values; };
FN.titheGot = (st, d, ans) => {
  const f = st.fx.find((x) => x.id === d.fx);
  const v = ans.values[0];
  if (v === 'no' || !f) { st.q = st.q.filter((t) => t.aid !== d.aid); log(st, 'Ativação abandonada (Dízimo de Sangue).'); if (d.link.cancelTask) pushFront(st, d.link.cancelTask); return; }
  const c = C(st, d.link.uid);
  if (v === 'pv') payPV(st, d.link.p, 300, null);
  else { c.hp -= 150; ev(st, { type: 'hp', uid: c.uid, amount: -150, kind: 'cost' }); }
  f.left -= 1;
  const cl = C(st, f.src);
  if (cl && isActiveUnit(cl)) healHP(st, cl, 50);
  for (const v2 of fieldUnits(st, f.owner, (u) => u.uid !== f.src && u.faceUp && D(u.id).personagem_id === 'Claude')) healHP(st, v2, 50);
  const paidPV = v === 'pv' ? 300 : 0;
  if (paidPV) {
    const healed = Math.min(Math.floor(paidPV / 2), 450 - (f.turnHeal?.t === st.turn ? f.turnHeal.n : 0));
    if (healed > 0) { healPV(st, f.owner, healed, f.src); f.turnHeal = { t: st.turn, n: (f.turnHeal?.t === st.turn ? f.turnHeal.n : 0) + healed }; }
  }
  log(st, `Dízimo de Sangue cobrado (${v === 'pv' ? '300 PV' : '150 HP'}).`);
};

OPS.actPay = (st, t) => {
  const { link } = t; const c = C(st, link.uid); const a = getAct(st, link.uid, link.key);
  if (!c || !a) return;
  const d = D(c.id);
  // revalida (alvos devem existir)
  if (a.validate) { const err = a.validate(st, c, link); if (err) { log(st, `Ativação inválida: ${err}`, link.p); if (link.cancelTask) pushFront(st, link.cancelTask); return; } }
  // posiciona/revela a carta
  const kind = a.kind || (isTrapDef(d) ? 'trap' : isSpellDef(d) ? 'spell' : 'ability');
  if (kind === 'spell' && c.zone === 'hand') moveCard(st, c.uid, 'support', { faceUp: true, slot: freeSlot(st, link.p, 'support') });
  else if (kind === 'spell' || kind === 'trap') c.faceUp = true;
  if (a.pay) a.pay(st, c, link.p, link);
  link.kind = kind;
  link.speed = actSpeed(c, a);
  link.id = d.id;
  link.combatant = kind === 'ability' && !a.notCombatant;
  link.n = st.chain.length + 1;
  st.chain.push(link);
  if (a.once === 'turn') st.once[`${link.p}:${a.onceKey ? a.onceKey(c) : c.id + ':' + a.key}`] = st.turn;
  if (a.once === 'duel') st.onceDuel[`${link.p}:${a.onceKey ? a.onceKey(c) : c.id + ':' + a.key}`] = true;
  log(st, `${pname(st, link.p)} ativou ${d.nome_completo}${a.label ? ' — ' + a.label : ''} (elo ${link.n}).`);
  ev(st, { type: 'activate', uid: c.uid, id: d.id, p: link.p, key: link.key, n: link.n, targets: link.targets, vfx: a.vfx || H[c.id]?.vfx || null });
  if (a.voluntary !== false && kind === 'ability' && !a.notCombatant) FN.voluntaryAction(st, c);
  pushFront(st, { op: 'window', ctx: { ev: 'activate', link, base: link.ctx && link.ctx.ev !== 'activate' ? link.ctx : link.ctx?.base }, p: opp(link.p), passes: 0 });
};

OPS.resolveChain = (st) => {
  if (!st.chain.length) { st.resolving = 0; return; }
  st.resolving += 1;
  const link = st.chain.pop();
  pushFront(st, { op: 'linkResolve', link }, { op: 'linkCleanup', link }, { op: 'resolveChain' });
};

OPS.linkResolve = (st, t) => {
  const { link } = t; const c = C(st, link.uid); const a = getAct(st, link.uid, link.key) || (c && actsOf(c).find((x) => x.key === link.key));
  if (link.negated) { log(st, `Elo ${link.n} (${D(link.id).nome_completo}) foi negado.`); ev(st, { type: 'negated', uid: link.uid, id: link.id }); return; }
  if (!c || !a) return;
  if (link.kind === 'ability' && (!onField(c) || effNegated(st, c) && !a.ignoreNegate)) { log(st, `Elo ${link.n}: a fonte não está mais apta; sem efeito.`); return; }
  a.resolve(st, c, link);
};

OPS.linkCleanup = (st, t) => {
  const { link } = t; const c = C(st, link.uid);
  if (!c) return;
  if ((link.kind === 'spell' || link.kind === 'trap') && c.zone === 'support' && !c.eqTo && !c.flags.stays) moveCard(st, c.uid, 'grave');
};

// ação voluntária própria: veneno demoníaco (094) — passivas e ações forçadas não disparam
FN.voluntaryAction = (st, c) => {
  const s = getSt(c, 'dpoison');
  if (!s || !isActiveUnit(c)) return;
  s.data.n = (s.data.n || 0) + 1;
  const base = 10 * Math.pow(2, s.data.n - 1);
  const dmg = base * (s.int ?? 1);
  log(st, `Veneno Demoníaco: ${cardName(st, c.uid)} sofre ${Math.max(1, Math.floor(dmg))} HP (ação ${s.data.n}).`);
  ev(st, { type: 'vfx', key: 'dpoison', uid: c.uid });
  damageHP(st, c, dmg, { kind: 'poison', by: s.by });
};


export { run };

// Fase de batalha: declaração, janela de reação, cálculo, pressão, PV e gatilhos.
import {
  OPS, FN, H, C, D, opp, log, ev, pushFront, ask, pname, cardName, pubName, CONFIG,
  fieldUnits, fieldSupport, isActiveUnit, effNegated, hasSt, getSt, addSt, removeSt, stats, atkOf, defOf,
  destroyCard, damageHP, damagePV, healPV, payPV, canPayPV, isSupportDef, isPhysicalDef, isCharacterDef,
  variantOf, inferiorVariant, addMark, fxOf, moveCard, usedDuel, markDuel, usedTurn, markTurn, drawCard, selectSpec,
  roundsEnd, endOfNextTurnOf, rand,
} from './core.js';

const t1 = (st) => st.turn === 1;

export function attacksAllowed(st, c) {
  if (c.flags.furyTurn === st.turn) return 3; // 099
  if (c.id === '011' && !effNegated(st, c)) return 2;
  return 1;
}

/** motivo pelo qual c não pode atacar, ou null */
export function attackBlock(st, c) {
  if (st.phase !== 'battle' || st.active !== c.ctrl) return 'fora da fase de batalha';
  if (t1(st)) return 'primeiro turno';
  if (st.battle) return 'ataque em andamento';
  if (!isActiveUnit(c) || !c.faceUp) return 'unidade inativa';
  if (c.pos !== 'atk') return 'em defesa';
  const d = D(c.id);
  if (isSupportDef(d)) return 'suporte físico não ataca';
  if (c.flags.reinforcedTurn === st.turn) return 'reforço não ataca neste turno';
  if (c.flags.revivedTurn === st.turn) return 'revivido neste turno';
  if (c.flags.noAttackTurn === st.turn) return 'renunciou ao ataque neste turno';
  if (hasSt(c, 'noAttack')) return 'impedido de atacar';
  if ((c.attacks || 0) >= attacksAllowed(st, c)) return 'já atacou';
  for (const f of st.fx) {
    if (f.k === 'vaelDomain') {
      if (f.owner !== c.ctrl && f.noAttackUntil >= st.turn) return 'Decreto da Negação: ataques bloqueados';
      if (f.owner === c.ctrl && f.onlyVaelTurn === st.turn && !variantOf(d, 'Vael')) return 'somente variantes de Vael atacam neste turno';
    }
    if (f.k === 'singleAttack' && f.player === c.ctrl && f.turn === st.turn && st.players[c.ctrl].attacksDeclared >= 1) return 'Inverno Eterno: apenas 1 ataque nesta fase';
  }
  const eq77 = c.eqs.map((e) => C(st, e)).find((e) => e && e.id === '077');
  if (eq77 && !canPayPV(st, c.ctrl, 300)) return 'PV insuficientes para Correntes Douradas';
  if (H[c.id]?.canAttack && !effNegated(st, c)) { const r = H[c.id].canAttack(st, c); if (r) return r; }
  return null;
}

export function attackTargets(st, c) {
  const foes = fieldUnits(st, opp(c.ctrl), isActiveUnit);
  let list = foes.map((f) => f.uid);
  const bound = getSt(c, 'bound');
  if (bound) {
    const cl = C(st, bound.data.to);
    if (cl && isActiveUnit(cl) && cl.faceUp && c.faceUp) list = list.filter((u) => u === cl.uid);
  }
  const done = c.flags.attackedTurn === st.turn ? c.flags.attackedUids || [] : [];
  if (c.id === '011' || c.flags.furyTurn === st.turn) list = list.filter((u) => !done.includes(u));
  const out = [...list];
  const noDirect = (c.flags.noDirectTurn === st.turn) || c.servant || hasSt(c, 'noDirect') || (c.id === '011' && done.length > 0) || c.flags.furyTurn === st.turn || c.flags.monaCombo === st.turn;
  if (!foes.length && !noDirect && !(c.flags.attackedTurn === st.turn && done.includes('direct'))) out.push('direct');
  if (c.id === '011' && done.includes('direct')) return [];
  return out;
}

// ---------------------------------------------------------------- declaração
OPS.attackDecl = (st, t) => {
  const att = C(st, t.uid);
  const P = st.players[att.ctrl];
  // custo de Correntes Douradas (077)
  const eq77 = att.eqs.map((e) => C(st, e)).find((e) => e && e.id === '077');
  if (eq77) { log(st, 'Correntes Douradas: 300 PV para declarar ataque.'); payPV(st, att.ctrl, 300, eq77.uid, { voluntary: false }); }
  att.attacks = (att.attacks || 0) + 1;
  if (att.flags.attackedTurn !== st.turn) { att.flags.attackedTurn = st.turn; att.flags.attackedUids = []; }
  att.flags.attackedUids.push(t.target);
  P.attacksDeclared += 1;
  st.battle = { att: att.uid, tgt: t.target, n: P.attacksDeclared, redirected: false, ended: false, flags: {} };
  const tgt = t.target === 'direct' ? null : C(st, t.target);
  log(st, `${cardName(st, att.uid)} declara ataque ${tgt ? 'contra ' + pubName(st, tgt.uid) : 'direto'}.`);
  ev(st, { type: 'attack', a: att.uid, t: t.target, p: att.ctrl });
  // passivas na declaração
  if (tgt) {
    if (tgt.id === '035' && tgt.faceUp && tgt.pos === 'def' && !effNegated(st, tgt)) {
      tgt.pos = 'atk'; addSt(st, tgt, { k: 'gingaIntocavel', atk: 700, exp: 'battle', src: tgt.uid });
      log(st, 'Ginga Intocável: Janet muda para ataque e ganha 700 ATK nesta batalha.'); ev(st, { type: 'pos', uid: tgt.uid, pos: 'atk' });
    }
    if (tgt.id === '047' && tgt.faceUp && tgt.pos === 'def' && !effNegated(st, tgt)) {
      const sets = fieldSupport(st, att.ctrl, (x) => !x.faceUp);
      if (sets.length) ask(st, tgt.ctrl, selectSpec('Lobo Vigia: examine 1 carta posicionada inimiga', sets.map((x) => x.uid), st, { labels: sets.map((x) => `Carta posicionada (zona ${x.slot + 1})`) }), 'peek', { p: tgt.ctrl });
    }
    // 096 interceptação (Instinto do Guardião)
    tryIntercept(st, att, tgt);
  }
  pushFront(st,
    { op: 'window', ctx: { ev: 'attack', att: att.uid, tgt: st.battle.tgt, p: att.ctrl }, p: att.ctrl, passes: 0 },
    { op: 'damageStep' },
    { op: 'attackEnd' },
  );
};
FN.peek = (st, d, ans) => {
  const c = C(st, ans.values[0]); if (!c) return;
  c.knownBy = [...new Set([...(c.knownBy || []), d.p])];
  log(st, `Você examinou: ${cardName(st, c.uid)}.`, d.p);
  ev(st, { type: 'peek', uid: c.uid, id: c.id }, d.p);
};

function tryIntercept(st, att, tgt) {
  const f = fxOf(st, 'carlaoProtect', (x) => x.owner === tgt.ctrl && !x.suspended)[0];
  if (!f) return;
  const carl = C(st, f.src);
  if (!carl || !isActiveUnit(carl) || !carl.faceUp || carl.crimson || carl.uid === tgt.uid || effNegated(st, carl)) return;
  if ((f.intercepts || 0) >= CONFIG.carlaoInterceptMax) return;
  const r = rand(st);
  if (r < CONFIG.carlaoInterceptChance) {
    f.intercepts = (f.intercepts || 0) + 1;
    st.battle.tgt = carl.uid; st.battle.redirected = true; st.battle.flags.useDef = carl.uid;
    log(st, `Instinto do Guardião: Carlão intercepta o ataque! (${f.intercepts}/${CONFIG.carlaoInterceptMax})`);
    ev(st, { type: 'vfx', key: 'intercept', uid: carl.uid, from: tgt.uid });
  }
}

export function redirectAttack(st, newTgt, why) {
  const b = st.battle; if (!b || b.redirected) return false;
  b.tgt = newTgt; b.redirected = true;
  log(st, `Ataque redirecionado para ${pubName(st, newTgt)}${why ? ' (' + why + ')' : ''}.`);
  ev(st, { type: 'redirect', uid: newTgt });
  return true;
}

// ---------------------------------------------------------------- dano
OPS.damageStep = (st) => {
  const b = st.battle; if (!b || b.ended) return;
  const att = C(st, b.att);
  if (!att || !isActiveUnit(att) || att.pos !== 'atk') { log(st, 'O ataque foi interrompido.'); b.ended = true; return; }
  if (b.tgt === 'direct') {
    if (fieldUnits(st, opp(att.ctrl), isActiveUnit).length) { log(st, 'Ataque direto cancelado: há unidade inimiga ativa.'); b.ended = true; return; }
  } else {
    const tgt = C(st, b.tgt);
    if (!tgt || !isActiveUnit(tgt) || tgt.ctrl === att.ctrl) { log(st, 'O alvo não está mais disponível; o ataque termina.'); b.ended = true; return; }
    if (!tgt.faceUp) { tgt.faceUp = true; log(st, `${cardName(st, tgt.uid)} é revelada pelo ataque.`); ev(st, { type: 'flip', uid: tgt.uid, id: tgt.id }); tgt.flags.flipTurn = st.turn; if (H[tgt.id]?.onFlip) H[tgt.id].onFlip(st, tgt); }
    // gatilhos antes do dano
    for (const [c, role] of [[att, 'att'], [tgt, 'tgt']]) if (C(st, c.uid) && !effNegated(st, c) && H[c.id]?.beforeDamage) H[c.id].beforeDamage(st, c, b, role);
  }
  pushFront(st, { op: 'battleCalc' });
};

function piercing(st, att, b) {
  if (effNegated(st, att)) return false;
  if (H[att.id]?.piercing?.(st, att, b)) return true;
  if (att.flags.shagratPierce === st.turn) return true;
  return false;
}

OPS.battleCalc = (st) => {
  const b = st.battle; if (!b || b.ended) return;
  const att = C(st, b.att);
  const A = atkOf(st, att, { ...b, role: 'att' });
  b.atkValue = A;
  if (b.tgt === 'direct') {
    ev(st, { type: 'impact', a: att.uid, t: 'direct', p: opp(att.ctrl) });
    pushFront(st, { op: 'battlePV', p: opp(att.ctrl), amount: A, src: att.uid });
    b.result = { direct: true };
    return;
  }
  const tgt = C(st, b.tgt);
  const dT = D(tgt.id);
  const res = { attDestroyed: false, tgtDestroyed: false, pv: null };
  ev(st, { type: 'impact', a: att.uid, t: tgt.uid });
  if (isSupportDef(dT)) {
    const D2 = defOf(st, tgt, { ...b, role: 'tgt' });
    const dmg = Math.max(0, A - D2);
    log(st, `Suporte físico: ${cardName(st, tgt.uid)} recebe ${dmg} de dano em HP (ATK ${A} − DEF ${D2}).`);
    if (dmg > 0) damageHP(st, tgt, dmg, { src: att.uid, kind: 'battle', by: att.ctrl });
    b.result = res; return;
  }
  const defMode = tgt.pos === 'def' || b.flags.useDef === tgt.uid;
  if (!defMode) {
    const T = atkOf(st, tgt, { ...b, role: 'tgt' });
    log(st, `Batalha: ATK ${A} × ATK ${T}.`);
    if (A > T) { res.tgtDestroyed = true; res.pv = { p: tgt.ctrl, n: A - T }; }
    else if (A < T) { res.attDestroyed = true; res.pv = { p: att.ctrl, n: T - A }; }
    else if (A > 0) { res.attDestroyed = true; res.tgtDestroyed = true; }
  } else {
    const Dv = b.flags.useAtk === tgt.uid ? atkOf(st, tgt, { ...b, role: 'tgt' }) : defOf(st, tgt, { ...b, role: 'tgt' });
    log(st, `Batalha: ATK ${A} × ${b.flags.useAtk === tgt.uid ? 'ATK' : 'DEF'} ${Dv}.`);
    if (A > Dv) {
      res.tgtDestroyed = true;
      if (piercing(st, att, b)) {
        let n = A - Dv;
        if (fieldUnits(st, tgt.ctrl, (u) => u.id === '014' && u.faceUp && u.pos === 'def' && !effNegated(st, u)).length) { n = Math.floor(n / 2); log(st, 'Fortaleza Orc reduz a perfuração pela metade.'); }
        res.pv = { p: tgt.ctrl, n };
      }
    } else if (A < Dv) res.pv = { p: att.ctrl, n: Dv - A };
  }
  // proteções contra destruição em batalha
  if (res.tgtDestroyed) res.tgtDestroyed = !battleProtect(st, tgt, att, b);
  if (res.attDestroyed) res.attDestroyed = !battleProtect(st, att, tgt, b);
  b.result = res;
  pushFront(st, { op: 'battleApply' });
};

function battleProtect(st, victim, other, b) {
  // 099 ignora a primeira proteção convencional
  const ignore = other.flags.furyTurn === st.turn && !other.flags.furyIgnored;
  if (victim.id === '017' && !effNegated(st, victim) && !usedDuel(st, victim.ctrl, '017')) {
    if (ignore) { other.flags.furyIgnored = true; log(st, 'Fúria do Dragão Primordial ignora a Crisálida Glacial.'); return false; }
    markDuel(st, victim.ctrl, '017');
    addSt(st, victim, { k: 'crisalida', defZero: true, exp: endOfNextTurnOf(st, victim.ctrl), purif: false, src: victim.uid });
    log(st, 'Crisálida Glacial impede a destruição; DEF de Eirlys fica 0 até o fim do próximo turno dela.');
    ev(st, { type: 'vfx', key: 'ice', uid: victim.uid });
    return true;
  }
  return false;
}

OPS.battleApply = (st) => {
  const b = st.battle; const res = b.result;
  const att = C(st, b.att); const tgt = C(st, b.tgt);
  const preTgt = tgt ? { ...tgt } : null; const preAtt = { ...att };
  if (res.tgtDestroyed) destroyCard(st, tgt.uid, { battle: true, by: att.uid, byP: att.ctrl });
  if (res.attDestroyed) destroyCard(st, att.uid, { battle: true, by: tgt.uid, byP: tgt.ctrl });
  // pressão individual (camada experimental)
  const attAlive = isActiveUnit(C(st, att.uid) || {});
  const tgtAlive = tgt && isActiveUnit(C(st, tgt.uid) || {});
  if (attAlive && tgtAlive && !res.tgtDestroyed && !res.attDestroyed && !isSupportDef(D(tgt.id))) {
    const A = b.atkValue;
    if (A > 0) {
      const p = Math.max(CONFIG.pressureMin, Math.floor(A * CONFIG.pressurePct));
      log(st, `Pressão individual: ${p} HP em ${cardName(st, tgt.uid)}.`);
      damageHP(st, tgt, p, { src: att.uid, kind: 'pressure', by: att.ctrl });
    }
  }
  // gatilhos de vitória em batalha
  if (res.tgtDestroyed && C(st, att.uid) && !effNegated(st, att) && H[att.id]?.onBattleWin) H[att.id].onBattleWin(st, att, preTgt, b);
  if (res.attDestroyed && tgt && C(st, tgt.uid) && !effNegated(st, tgt) && H[tgt.id]?.onBattleWin) H[tgt.id].onBattleWin(st, tgt, preAtt, b);
  // registros de ascensão
  if (res.tgtDestroyed && inferiorVariant(D(att.id), 'John')) addJohn(st, att.ctrl);
  if (res.attDestroyed && tgt && inferiorVariant(D(tgt.id), 'John')) addJohn(st, tgt.ctrl);
  if (tgt && !res.attDestroyed && inferiorVariant(D(att.id), 'Mona') && C(st, att.uid) && isActiveUnit(C(st, att.uid))) {
    const P = st.players[att.ctrl]; P.monaTurns = P.monaTurns || [];
    if (!P.monaTurns.includes(st.turn)) { P.monaTurns.push(st.turn); addMark(st, att.ctrl, 'mona'); }
  }
  if (tgt && tgtAlive && preTgt.pos === 'def' && inferiorVariant(D(tgt.id), 'Dllong')) addMark(st, tgt.ctrl, 'dllong');
  // Geada (016) — ao batalhar contra inimigo revelado
  for (const [me, foe] of [[att, tgt], [tgt, att]]) {
    if (!me || !foe) continue;
    const m = C(st, me.uid) || me;
    if (me.id === '016' && !effNegated(st, m) && foe.faceUp !== false && C(st, foe.uid) && isActiveUnit(C(st, foe.uid))) FN.applyFrost(st, C(st, foe.uid), me);
  }
  // passiva de Mona 104
  if (att.id === '104' && C(st, att.uid) && isActiveUnit(C(st, att.uid))) C(st, att.uid).flags.monaRhythm = true;
  if (res.pv) pushFront(st, { op: 'battlePV', p: res.pv.p, amount: res.pv.n, src: res.pv.p === att.ctrl ? (tgt?.uid) : att.uid });
};

function addJohn(st, p) {
  const P = st.players[p]; P.johnTurns = P.johnTurns || [];
  if (!P.johnTurns.includes(st.turn)) { P.johnTurns.push(st.turn); addMark(st, p, 'john'); }
}

FN.applyFrost = (st, foe, src) => {
  if (!foe || !isActiveUnit(foe)) return;
  if (foe.id === '093' && !effNegated(st, foe)) { log(st, 'Imperatriz do Gelo é imune à Geada.'); return; }
  const s = addSt(st, foe, { k: 'frost', neg: true, exp: endOfNextTurnOf(st, foe.ctrl), src: src.uid, noStack: true });
  if (s) {
    log(st, `Geada aplicada em ${cardName(st, foe.uid)}.`);
    ev(st, { type: 'vfx', key: 'frost', uid: foe.uid });
    // cristais de Eirlys: instâncias distintas ou turnos distintos; máx 1 por turno
    const P = st.players[src.ctrl]; P.frostLog = P.frostLog || [];
    const novel = !P.frostLog.some((x) => x.u === foe.uid) || !P.frostLog.some((x) => x.t === st.turn);
    if (inferiorVariant(D(src.id), 'Eirlys') && novel && addMark(st, src.ctrl, 'eirlys')) P.frostLog.push({ u: foe.uid, t: st.turn });
  }
};

OPS.battlePV = (st, t) => {
  if (t.amount <= 0) return;
  const p = t.p;
  // 024 Zuleica — Véu de Pétalas
  const veil = fieldSupport(st, p, (x) => x.id === '024' && !x.faceUp && x.setTurn !== st.turn)[0];
  const zul = fieldUnits(st, p, (u) => variantOf(D(u.id), 'Zuleica') && u.faceUp && isActiveUnit(u)).length;
  const trapsBlocked = st.fx.some((f) => f.k === 'vaelDomain' && f.owner !== p && f.trapsUntil >= st.turn);
  if (veil && zul && !trapsBlocked && !t.asked) {
    ask(st, p, { kind: 'yesno', title: `Ativar Véu de Pétalas? Você vai receber ${t.amount} de dano de batalha (reduz até 1000 e encerra a fase de batalha).` }, 'veilAns', { ...t, veil: veil.uid });
    return;
  }
  applyBattlePV(st, t);
};
FN.veilAns = (st, d, ans) => {
  if (ans.yes) {
    const v = C(st, d.veil); v.faceUp = true;
    log(st, `${pname(st, d.p)} ativou Véu de Pétalas.`); ev(st, { type: 'activate', uid: v.uid, id: v.id, p: d.p, vfx: 'petals' });
    moveCard(st, v.uid, 'grave');
    d.amount = Math.max(0, d.amount - 1000);
    if (st.battle) st.battle.endBP = true;
  }
  applyBattlePV(st, { ...d, asked: true });
};
function applyBattlePV(st, t) {
  const n = damagePV(st, t.p, t.amount, { battle: true, src: t.src });
  const src = t.src ? C(st, t.src) : null;
  if (!src || n <= 0 || src.ctrl === t.p) return;
  // gatilhos de dano de batalha causado
  if (src.id === '022' && !effNegated(st, src)) healPV(st, src.ctrl, Math.min(800, Math.floor(n / 2)), src.uid);
  for (const e of src.eqs.map((x) => C(st, x)).filter((x) => x && x.id === '076')) {
    if (drawCard(st, src.ctrl)) ask(st, src.ctrl, selectSpec('Leques Carmesins: descarte 1 carta', [...st.players[src.ctrl].hand], st), 'discardChosen', { p: src.ctrl });
  }
  if (inferiorVariant(D(src.id), 'Claude') && src.faceUp) addMark(st, src.ctrl, 'claude');
}

OPS.attackEnd = (st) => {
  const b = st.battle; if (!b) return;
  const att = C(st, b.att);
  const tgt = b.tgt !== 'direct' ? C(st, b.tgt) : null;
  const res = b.result || {};
  const attAlive = att && isActiveUnit(att);
  const tgtAlive = tgt && isActiveUnit(tgt);
  // gatilhos pós-ataque opcionais
  if (attAlive && !effNegated(st, att)) {
    if (att.id === '019' && tgtAlive && tgt.ctrl !== att.ctrl && !b.ended) ask(st, att.ctrl, { kind: 'yesno', title: `Mona: devolver ${pubName(st, tgt.uid)} à mão?` }, 'monaReturn', { uid: tgt.uid, by: att.uid });
    if (att.id === '034' && !b.ended) ask(st, att.ctrl, { kind: 'yesno', title: 'Janet sobreviveu: mudar de posição?' }, 'janetPos', { uid: att.uid });
    if (att.flags.monaComboArmed === st.turn && tgtAlive && !b.ended) { att.flags.monaComboArmed = null; pushFront(st, { op: 'monaHit', uid: att.uid, tgt: tgt.uid, i: 0 }); }
  }
  if (tgtAlive && !effNegated(st, tgt) && tgt.id === '034' && tgt.ctrl !== st.active) ask(st, tgt.ctrl, { kind: 'yesno', title: 'Janet sobreviveu: mudar de posição?' }, 'janetPos', { uid: tgt.uid });
  if (attAlive) att.flags.attackedSurvived = st.turn;
  pushFront(st, { op: 'window', ctx: { ev: 'attackDone', att: b.att, tgt: b.tgt, n: b.n, p: st.active }, p: opp(st.active), passes: 0 }, { op: 'attackCleanup' });
};
FN.monaReturn = (st, d, ans) => { if (ans.yes) pushFront(st, { op: 'returnHand', uid: d.uid, byP: C(st, d.by)?.ctrl }); };
FN.janetPos = (st, d, ans) => {
  const c = C(st, d.uid); if (!ans.yes || !c || !isActiveUnit(c)) return;
  c.pos = c.pos === 'atk' ? 'def' : 'atk'; c.flags.posChangedTurn = st.turn; c.posTurn = st.turn;
  log(st, `Janet muda para ${c.pos === 'atk' ? 'ataque' : 'defesa'}.`); ev(st, { type: 'pos', uid: c.uid, pos: c.pos });
  FN.janetMark(st, c);
};

OPS.attackCleanup = (st) => {
  const b = st.battle;
  for (const c of Object.values(st.cards)) if (c.st.some((s) => s.exp === 'battle')) c.st = c.st.filter((s) => s.exp !== 'battle');
  const att = b && C(st, b.att);
  if (att && isActiveUnit(att)) FN.voluntaryAction(st, att);
  st.battle = null;
  if (b && b.endBP && st.phase === 'battle') { log(st, 'A fase de batalha foi encerrada.'); pushFront(st, { op: 'enterPhase', phase: 'main2' }); }
};

// devolução à mão com checagem de Âncora Dimensional (067)
OPS.returnHand = (st, t) => {
  const c = C(st, t.uid); if (!c || !(c.zone === 'combat' || c.zone === 'support')) return;
  const owner = c.ctrl;
  const anchor = fieldSupport(st, owner, (x) => x.id === '067' && !x.faceUp && x.setTurn !== st.turn)[0];
  const trapsBlocked = st.fx.some((f) => f.k === 'vaelDomain' && f.owner !== owner && f.trapsUntil >= st.turn);
  if (t.byP !== undefined && t.byP !== owner && anchor && !trapsBlocked && st.players[owner].hand.length && !t.asked) {
    ask(st, owner, { kind: 'yesno', title: `Âncora Dimensional: descartar 1 carta para impedir que ${cardName(st, c.uid)} volte à mão?` }, 'anchorAns', { ...t, anchor: anchor.uid });
    return;
  }
  log(st, `${pubName(st, c.uid)} voltou à mão.`);
  ev(st, { type: 'bounce', uid: c.uid, id: c.faceUp ? c.id : undefined, p: c.owner });
  moveCard(st, c.uid, 'hand');
};
FN.anchorAns = (st, d, ans) => {
  if (!ans.yes) { pushFront(st, { ...d, op: 'returnHand', asked: true }); return; }
  const a = C(st, d.anchor); a.faceUp = true;
  log(st, 'Âncora Dimensional ativada.'); ev(st, { type: 'activate', uid: a.uid, id: a.id, p: a.ctrl });
  moveCard(st, a.uid, 'grave');
  ask(st, a.owner, selectSpec('Âncora Dimensional: descarte 1 carta', [...st.players[a.owner].hand], st), 'discardChosen', { p: a.owner });
};

// golpes extras da Sequência do Nocaute (104)
OPS.monaHit = (st, t) => {
  const m = C(st, t.uid), x = C(st, t.tgt);
  const dmg = [100, 200, 400][t.i];
  if (!m || !x || !isActiveUnit(m) || !isActiveUnit(x) || dmg === undefined) return;
  pushFront(st, { op: 'window', ctx: { ev: 'comboHit', att: m.uid, tgt: x.uid, p: m.ctrl }, p: opp(m.ctrl), passes: 0 }, { ...t, op: 'monaHitApply' });
};
OPS.monaHitApply = (st, t) => {
  const m = C(st, t.uid), x = C(st, t.tgt);
  const dmg = [100, 200, 400][t.i];
  if (!m || !x || !isActiveUnit(m) || !isActiveUnit(x)) { log(st, 'Sequência do Nocaute interrompida.'); return; }
  log(st, `Golpe ${t.i + 1} da Sequência do Nocaute: ${dmg} HP.`);
  ev(st, { type: 'vfx', key: 'combo', uid: x.uid, i: t.i });
  damageHP(st, x, dmg, { src: m.uid, kind: 'effect', by: m.ctrl });
  if (t.i < 2) pushFront(st, { op: 'monaHit', uid: t.uid, tgt: t.tgt, i: t.i + 1 });
};

// morte por HP zero
OPS.hpDeath = (st, t) => {
  const c = C(st, t.uid);
  if (!c || !isActiveUnit(c) || c.hp > 0) return;
  destroyCard(st, c.uid, { hp: true, by: t.by, byP: t.by ? C(st, t.by)?.ctrl : undefined });
};

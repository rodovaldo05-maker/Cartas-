// Handlers das 150 cartas (001–150). Cada handler converte a ficha técnica em regras verificáveis.
// Interpretações não confirmadas pela fonte estão marcadas com "INTERPRETAÇÃO" e listadas em docs/HANDLERS.md.
import {
  H, OPS, FN, C, D, opp, log, ev, pushFront, ask, pname, cardName, pubName, CONFIG, rand, randInt, shuffle,
  fieldUnits, fieldSupport, freeSlot, isActiveUnit, effNegated, hasSt, getSt, addSt, removeSt, addFx, endFx, fxOf,
  moveCard, destroyCard, banishCard, eliminateCard, damageHP, healHP, damagePV, healPV, payPV, canPayPV, drawCard,
  isPhysicalDef, isSupportDef, isCharacterDef, isSpellDef, isTrapDef, isDragonDef, variantOf, inferiorVariant,
  selectSpec, usedTurn, markTurn, usedDuel, markDuel, addMark, roundsEnd, endOfNextTurnOf, stats, atkOf, defOf,
  maxHpOf, destroyListeners, banishListeners, rankIndex, newInstance, onField, inCombat, cardLabel,
} from './core.js';
import { redirectAttack } from './battle.js';
import { afterSummon } from './actions.js';

// ---------------------------------------------------------------- utilidades
const faceActive = (c) => !!c && isActiveUnit(c) && c.faceUp;
const hasVar = (st, p, who, f) => fieldUnits(st, p, (u) => faceActive(u) && variantOf(D(u.id), who) && (!f || f(u))).length > 0;
const varActive = (st, p, who) => hasVar(st, p, who);
export function targetable(st, c, byP) {
  if (!c) return false;
  if (c.ctrl === byP) return true;
  if (H[c.id]?.untargetable && !effNegated(st, c) && H[c.id].untargetable(st, c)) return false;
  return true;
}
const foesRevealed = (st, p, f) => fieldUnits(st, opp(p), (u) => faceActive(u) && targetable(st, u, p) && (!f || f(u)));
const foesActive = (st, p, f) => fieldUnits(st, opp(p), (u) => isActiveUnit(u) && targetable(st, u, p) && (!f || f(u)));
const sel = (st, title, uids, o = {}) => selectSpec(title, uids, st, o);
const alive = (st, uid, f = () => true) => { const c = C(st, uid); return c && f(c) ? c : null; };
const isPoisoned = (c) => hasSt(c, 'poison') || hasSt(c, 'dpoison');
const graveChars = (st, p, f = () => true) => st.players[p].grave.map((u) => C(st, u)).filter((c) => isCharacterDef(D(c.id)) && f(c));
const noAttackThisTurn = (st, c) => { c.flags.noAttackTurn = st.turn; };
const anyEnemyFrost = (st, p) => fieldUnits(st, opp(p), (u) => faceActive(u) && hasSt(u, 'frost')).length > 0;
const otherCharInGrave = (st, c) => st.players[c.ctrl].grave.some((u) => isCharacterDef(D(C(st, u).id)));
const inGrave = (st, p, who) => st.players[p].grave.some((u) => variantOf(D(C(st, u).id), who));

export function canRevive(st, c) {
  if (!c || c.zone !== 'grave' || c.flags.noRevive) return false;
  if (!isPhysicalDef(D(c.id))) return false;
  if (st.fx.some((f) => f.k === 'curse090' && f.id === c.id && f.exp >= st.turn)) return false;
  return true;
}
export function revive(st, uid, p, { pos = 'def', restrict = true } = {}) {
  const c = C(st, uid);
  const slot = freeSlot(st, p, 'combat');
  if (slot < 0) return null;
  moveCard(st, uid, 'combat', { faceUp: true, pos, slot, ctrl: p });
  c.flags.summonHow = 'special';
  if (restrict) c.flags.revivedTurn = st.turn;
  // maldições permanentes da mesma instância são reaplicadas (estados 'follow' já preservados)
  log(st, `${cardName(st, uid)} foi ressuscitada.`);
  ev(st, { type: 'revive', uid, id: c.id, p, slot });
  return c;
}

// dano de efeito aos PV (com Espelho do Impacto 063)
OPS.effPV = (st, t) => {
  if (t.amount <= 0) return;
  const p = t.p;
  if (!t.reflected && t.byP !== undefined && t.byP !== p && !t.asked) {
    const m = fieldSupport(st, p, (x) => x.id === '063' && !x.faceUp && x.setTurn !== st.turn)[0];
    const blocked = st.fx.some((f) => f.k === 'vaelDomain' && f.owner !== p && f.trapsUntil >= st.turn);
    if (m && !blocked && canPayPV(st, p, 500)) {
      ask(st, p, { kind: 'yesno', title: `Espelho do Impacto: pagar 500 PV para anular ${t.amount} de dano e refletir ${Math.floor(t.amount / 2)}?` }, 'mirrorAns', { ...t, m: m.uid });
      return;
    }
  }
  damagePV(st, p, t.amount, { effect: true, src: t.src });
};
FN.mirrorAns = (st, d, ans) => {
  if (!ans.yes) { pushFront(st, { ...d, op: 'effPV', asked: true }); return; }
  const m = C(st, d.m); m.faceUp = true;
  log(st, `${pname(st, d.p)} ativou Espelho do Impacto.`); ev(st, { type: 'activate', uid: m.uid, id: m.id, p: d.p, vfx: 'mirror' });
  moveCard(st, m.uid, 'grave');
  payPV(st, d.p, 500, null, { voluntary: false });
  pushFront(st, { op: 'effPV', p: d.byP, amount: Math.floor(d.amount / 2), byP: d.p, reflected: true });
};
const effPV = (st, p, amount, src, byP) => pushFront(st, { op: 'effPV', p, amount, src, byP });

// destruição por efeito com checagens 070 (alvo) e 066 (simultânea)
function destroyByEffect(st, uids, byP, src) {
  const per = { 0: 0, 1: 0 };
  for (const u of uids) {
    const c = C(st, u); if (!c || !onField(c)) continue;
    const ctrl = c.ctrl;
    if (destroyCard(st, u, { effect: true, byP, by: src })) if (ctrl !== byP) per[ctrl] += 1;
  }
  for (const p of [0, 1]) if (per[p] >= 2) {
    const cof = fieldSupport(st, p, (x) => x.id === '066' && !x.faceUp && x.setTurn !== st.turn)[0];
    if (cof) ask(st, p, { kind: 'yesno', title: 'Cofre de Reserva: comprar 2 cartas?' }, 'cofreAns', { p, uid: cof.uid });
  }
}
FN.cofreAns = (st, d, ans) => {
  if (!ans.yes) return;
  const c = C(st, d.uid); if (!c || c.zone !== 'support') return;
  c.faceUp = true; ev(st, { type: 'activate', uid: c.uid, id: c.id, p: d.p }); log(st, 'Cofre de Reserva: compra 2 cartas.');
  moveCard(st, c.uid, 'grave'); drawCard(st, d.p); drawCard(st, d.p);
};
// 070 Falso Relicário: alvo de destruição
function targetedForDestruction(st, uids) {
  for (const u of uids) {
    const c = C(st, u);
    if (c && c.id === '070' && c.zone === 'support' && !c.faceUp && c.setTurn !== st.turn) {
      ask(st, c.ctrl, { kind: 'yesno', title: 'Falso Relicário foi alvo de destruição: ativar (compre 2, descarte 1)?' }, 'relicAns', { uid: u, p: c.ctrl });
    }
  }
}
// destruição por efeito que escolhe alvos: 070 reage antes da destruição
function destroyTargeted(st, uids, byP, by) {
  pushFront(st, { op: 'call', fn: 'axeST2', data: { uids, p: byP, by } });
  targetedForDestruction(st, uids);
}
const baseCtx = (link, evName) => (link.ctx?.ev === evName ? link.ctx : link.ctx?.base?.ev === evName ? link.ctx.base : link.ctx);
FN.relicAns = (st, d, ans) => {
  if (!ans.yes) return;
  const c = C(st, d.uid); if (!c || c.zone !== 'support') return;
  c.faceUp = true; ev(st, { type: 'activate', uid: c.uid, id: c.id, p: d.p }); log(st, 'Falso Relicário: compra 2, descarta 1.');
  moveCard(st, c.uid, 'grave'); drawCard(st, d.p); drawCard(st, d.p);
  ask(st, d.p, sel(st, 'Falso Relicário: descarte 1 carta', [...st.players[d.p].hand]), 'discardChosen', { p: d.p });
};

function forcePos(st, c, pos, byP) {
  if (!c || !isActiveUnit(c)) return false;
  if (c.id === '049' && c.faceUp && c.pos === 'def' && byP !== c.ctrl && !effNegated(st, c)) { log(st, 'Golem de Lastro não pode ter a posição alterada por efeito inimigo.'); return false; }
  if (isSupportDef(D(c.id))) return false;
  c.faceUp = true; c.pos = pos;
  ev(st, { type: 'pos', uid: c.uid, pos });
  return true;
}

const poison = (st, tgt, src) => {
  if (!tgt || !isActiveUnit(tgt)) return;
  const s = addSt(st, tgt, { k: 'poison', atk: -400, neg: true, exp: endOfNextTurnOf(st, tgt.ctrl), src: src.uid, noStack: true });
  if (s) { log(st, `${cardName(st, tgt.uid)} foi envenenada (−400 ATK).`); ev(st, { type: 'vfx', key: 'poison', uid: tgt.uid }); }
};

const healInjured = (title, amount, bonusWho, bonus) => ({
  onSummon(st, c, info) {
    if (!info.normal || usedTurn(st, c.ctrl, 'heal:' + c.id)) return;
    const hurt = fieldUnits(st, c.ctrl, (u) => u.uid !== c.uid && isActiveUnit(u) && u.hp < maxHpOf(st, u));
    if (!hurt.length) return;
    markTurn(st, c.ctrl, 'heal:' + c.id);
    ask(st, c.ctrl, sel(st, title, hurt.map((u) => u.uid)), 'healPick', { amount, bonusWho, bonus, src: c.uid });
  },
});
FN.healPick = (st, d, ans) => {
  const t = C(st, ans.values[0]); if (!t) return;
  const n = variantOf(D(t.id), d.bonusWho) ? d.bonus : d.amount;
  const e = healHP(st, t, n); log(st, `${cardName(st, t.uid)} recuperou ${e} HP.`); ev(st, { type: 'vfx', key: 'heal', uid: t.uid });
};

// estado aplicado no fim de um turno futuro (penalidades em "rodadas seguintes")
function delayedSt(st, c, atTurn, spec) {
  addFx(st, { k: 'delayed', uid: c.uid, exp: atTurn, spec, onEnd: 'applyDelayed' });
}
FN.applyDelayed = (st, f, why) => {
  const c = C(st, f.uid);
  if (why === 'expirou' && c && isActiveUnit(c)) addSt(st, c, f.spec);
};

// ---------------------------------------------------------------- equipamento genérico
function equipAct(extra = {}) {
  return {
    key: 'equip', label: 'Equipar', kind: 'spell',
    targets(st, c, p) {
      const foeSide = extra.enemy;
      const side = foeSide ? opp(p) : p;
      const list = fieldUnits(st, side, (u) => faceActive(u) && !isSupportDef(D(u.id)) && u.eqs.length < CONFIG.maxEquipsPerBearer && !hasSt(u, 'noEquip') && targetable(st, u, p) && (!extra.can || extra.can(st, u)));
      return sel(st, `Equipar ${D(c.id).nome_completo} em`, list.map((u) => u.uid));
    },
    resolve(st, c, link) {
      const b = alive(st, link.targets[0], (x) => faceActive(x) && x.eqs.length < CONFIG.maxEquipsPerBearer);
      if (!b) { log(st, 'Equipamento sem portador válido.'); return; }
      c.eqTo = b.uid; b.eqs.push(c.uid);
      log(st, `${D(c.id).nome_completo} equipado em ${cardName(st, b.uid)}.`);
      ev(st, { type: 'equip', uid: c.uid, to: b.uid });
    },
  };
}

// ---------------------------------------------------------------- listeners de destruição/banimento
destroyListeners.push((st, x) => {
  const { pre, info, ctrl } = x;
  const d = D(pre.id);
  const src = info.by ? C(st, info.by) : null;
  const srcDef = src ? D(src.id) : null;
  const enemyDid = src && src.ctrl !== ctrl;
  // marcas de Caçada (094)
  if (enemyDid && isCharacterDef(d) && inferiorVariant(srcDef, 'Roger')) addMark(st, src.ctrl, 'roger', 1, { perTurn: 0 });
  // registro de Shagrat (098)
  if (enemyDid && inferiorVariant(srcDef, 'Shagrat')) addMark(st, src.ctrl, 'shagrat', 1, { perTurn: 0 });
  // marcas de Cinzas (092): personagem aliado destruído com variante de Kaelthar revelada
  if (isCharacterDef(d) && fieldUnits(st, ctrl, (u) => faceActive(u) && inferiorVariant(D(u.id), 'Kaelthar')).length) addMark(st, ctrl, 'kael', 1, { perTurn: 2 });
  // passiva 092
  if (enemyDid && isCharacterDef(d) && variantOf(srcDef, 'Kaelthar')) for (const k of fieldUnits(st, src.ctrl, (u) => u.id === '092' && faceActive(u) && !effNegated(st, u))) healHP(st, k, 20);
  // 075 Relíquia do Querubim
  if (info.battle && pre.eqs.some((e) => C(st, e)?.id === '075')) { log(st, 'Relíquia do Querubim: +800 PV.'); healPV(st, ctrl, 800, pre.eqs.find((e) => C(st, e)?.id === '075')); }
  // 037 Thiago — Ceifador de Almas
  if (info.battle && d.tipo === 'combatente' && C(st, pre.uid)?.zone === 'grave') {
    const th = fieldUnits(st, opp(ctrl), (u) => u.id === '037' && faceActive(u) && !effNegated(st, u))[0];
    if (th) ask(st, th.ctrl, { kind: 'yesno', title: `Ceifador de Almas: banir ${D(pre.id).nome_completo} do cemitério?` }, 'reaperAns', { uid: pre.uid, by: th.uid });
  }
  // 048 Lobo Ancestral
  if (info.battle && pre.id === 'T_LOBO') {
    const la = st.players[ctrl].hand.map((u) => C(st, u)).find((c) => c.id === '048');
    if (la && freeSlot(st, ctrl, 'combat') >= 0) ask(st, ctrl, { kind: 'yesno', title: 'Lobo Ancestral: invocar especialmente da mão em defesa?' }, 'ancestralAns', { uid: la.uid, p: ctrl });
  }
  // 055 Fragmento Guardião
  if (info.battle && pre.id === '055' && !pre.flags?.negated) {
    const eqs = st.players[pre.owner].banished.filter((u) => D(C(st, u).id).tipo === 'equipamento');
    if (eqs.length) ask(st, pre.owner, sel(st, 'Fragmento Guardião: devolva 1 equipamento banido ao baralho', eqs), 'toDeck', {});
  }
  // 069 Estopim Rúnico
  if (d.tipo === 'equipamento' && x.byEnemyEffect) {
    const es = fieldSupport(st, ctrl, (y) => y.id === '069' && !y.faceUp && y.setTurn !== st.turn)[0];
    if (es) ask(st, ctrl, { kind: 'yesno', title: 'Estopim Rúnico: causar 500 de dano ao adversário?' }, 'fuseAns', { uid: es.uid, p: ctrl });
  }
  // 095 Descida Celestial / nunca revive
  if (pre.id === '095') {
    const c = C(st, pre.uid); if (c) c.flags.noRevive = true;
    if ((pre.flags?.alfredoResolved || 0) >= 2) {
      addFx(st, { k: 'alfredoManifest', owner: pre.owner, next: st.turn + 4, onStandby: 'alfredoManifest', exp: null });
      log(st, 'Descida Celestial: Alfredo se manifestará a cada 2 rodadas completas.');
    }
  }
  if (pre.id === '091' && pre.flags?.vaelUsed) { const c = C(st, pre.uid); if (c) c.flags.noRevive = true; }
});
FN.reaperAns = (st, d, ans) => { if (ans.yes && C(st, d.uid)?.zone === 'grave') banishCard(st, d.uid, { by: d.by, byP: C(st, d.by)?.ctrl ?? 0, fromGrave: true, viaReaper: true }); };
FN.ancestralAns = (st, d, ans) => {
  if (!ans.yes) return;
  const c = C(st, d.uid); if (!c || c.zone !== 'hand') return;
  moveCard(st, c.uid, 'combat', { faceUp: true, pos: 'def' }); c.flags.summonHow = 'special';
  log(st, 'Lobo Ancestral invocado especialmente.'); ev(st, { type: 'summon', uid: c.uid, id: c.id, p: d.p, how: 'special', slot: c.slot });
};
FN.toDeck = (st, d, ans) => { for (const u of ans.values) { log(st, `${cardName(st, u)} voltou ao baralho.`); moveCard(st, u, 'deck'); } };
FN.fuseAns = (st, d, ans) => {
  if (!ans.yes) return;
  const c = C(st, d.uid); if (!c) return;
  c.faceUp = true; ev(st, { type: 'activate', uid: c.uid, id: c.id, p: d.p }); log(st, 'Estopim Rúnico ativado.');
  moveCard(st, c.uid, 'grave'); effPV(st, opp(d.p), 500, c.uid, d.p);
};
FN.alfredoManifest = (st, f) => {
  if (st.active !== f.owner || st.turn < f.next) return;
  f.next = st.turn + 4;
  const vs = fieldUnits(st, f.owner, (u) => faceActive(u) && inferiorVariant(D(u.id), 'Alfredo'));
  log(st, '✦ Descida Celestial: Alfredo se manifesta e abençoa suas variantes. ✦');
  ev(st, { type: 'vfx', key: 'celestial', p: f.owner });
  for (const v of vs) {
    addSt(st, v, { k: 'descida', atkPct: 0.25, defPct: 0.3, exp: roundsEnd(st, f.owner, 1), srcId: '095', noStack: true });
    healHP(st, v, Math.floor(maxHpOf(st, v) * 0.2));
  }
};

banishListeners.push((st, x) => {
  const src = x.by ? C(st, x.by) : null;
  const sd = src ? D(src.id) : null;
  const P = st.players[x.byP];
  // 038 Almas
  if (x.def.tipo === 'combatente' && !(P.soulBlock >= st.turn)) {
    const nec = fieldUnits(st, x.byP, (u) => u.id === '038' && faceActive(u) && !effNegated(st, u) && (u.cnt.souls || 0) < 2)[0];
    if (nec) { nec.cnt.souls = (nec.cnt.souls || 0) + 1; log(st, `Necromante Funéreo ganhou 1 Alma (${nec.cnt.souls}/2).`); ev(st, { type: 'vfx', key: 'soul', uid: nec.uid }); }
  }
  if (sd && inferiorVariant(sd, 'Thiago')) addMark(st, x.byP, 'thiago');
  if (sd && variantOf(sd, 'Thiago') && !usedTurn(st, x.byP, '101heal')) {
    for (const t of fieldUnits(st, x.byP, (u) => u.id === '101' && faceActive(u) && !effNegated(st, u))) { healHP(st, t, 100); markTurn(st, x.byP, '101heal'); }
  }
  if (sd && inferiorVariant(sd, 'Vael')) addMark(st, x.byP, 'vael');
});

// 030 John — Fúria do Guardião: sem respostas de combatentes aos ataques de John no turno da invocação
FN.combatRespBlocked = (st, p, ctx) => {
  const c = ctx && (ctx.ev === 'attack' ? ctx : ctx.base?.ev === 'attack' ? ctx.base : null);
  if (!c) return false;
  const a = C(st, c.att);
  return !!a && a.id === '030' && a.ctrl !== p && a.flags.johnRage === st.turn && !effNegated(st, a);
};

// ================================================================= CARTAS
// ---- Roger
H['001'] = {
  beforeDamage(st, c, b, role) {
    const foe = C(st, role === 'att' ? b.tgt : b.att);
    if (foe && foe.faceUp && D(foe.id).tipo === 'combatente') poison(st, foe, c);
  },
};
H['002'] = {
  canAttack(st, c) { return c.flags.execTurn === st.turn ? 'usou Execução neste turno' : null; },
  acts: [{
    key: 'exec', label: 'Execução (destruir inimigo envenenado)', main1Only: true, once: 'turn', onceKey: () => '002:exec',
    can(st, c, p) { return !usedTurn(st, p, '002:exec') && c.flags.attackedTurn !== st.turn; },
    targets(st, c, p) { return sel(st, 'Execução: escolha um inimigo envenenado', foesActive(st, p, isPoisoned).map((u) => u.uid)); },
    pay(st, c) { c.flags.execTurn = st.turn; },
    resolve(st, c, link) {
      const t = alive(st, link.targets[0], (x) => isActiveUnit(x) && isPoisoned(x));
      if (!t) { log(st, 'Execução: alvo inválido.'); return; }
      removeSt(t, 'poison');
      ev(st, { type: 'vfx', key: 'execute', uid: t.uid });
      destroyByEffect(st, [t.uid], c.ctrl, c.uid);
    },
  }],
};
H['003'] = {
  acts: [{
    key: 'trap', label: 'Emboscada Fantasma',
    trigger(st, c, p, ctx) { if (ctx.ev !== 'attack' || ctx.tgt === 'direct' || ctx.p === p) return false; const t = C(st, ctx.tgt); return !!t && t.ctrl === p && variantOf(D(t.id), 'Roger') && isActiveUnit(t); },
    resolve(st, c, link) {
      const ctx = link.ctx?.ev === 'attack' ? link.ctx : link.ctx?.base;
      const t = C(st, ctx.tgt); const a = C(st, ctx.att);
      if (st.battle) st.battle.ended = true;
      if (t && onField(t)) { log(st, 'Emboscada Fantasma: Roger volta à mão e o ataque é cancelado.'); pushFront(st, { op: 'returnHand', uid: t.uid, byP: link.p }); }
      if (a && isActiveUnit(a)) addSt(st, a, { k: 'ambush', atk: -500, neg: true, exp: st.turn, src: c.uid, by: link.p });
      ev(st, { type: 'vfx', key: 'shadow', uid: ctx.att });
    },
  }],
};
// ---- Alfredo
H['004'] = {
  onBattleWin(st, c) {
    const allies = fieldUnits(st, c.ctrl, (u) => u.uid !== c.uid && isActiveUnit(u) && u.st.some((s) => s.neg && s.purif && s.exp !== null && s.exp !== undefined));
    if (allies.length) ask(st, c.ctrl, sel(st, 'Guerreiro Celestial: remover 1 efeito negativo de outro aliado', allies.map((u) => u.uid)), 'cleanse1', {});
  },
};
FN.cleanse1 = (st, d, ans) => {
  const t = C(st, ans.values[0]); if (!t) return;
  const i = t.st.findIndex((s) => s.neg && s.purif && s.exp !== null && s.exp !== undefined);
  if (i >= 0) { log(st, `Efeito negativo (${t.st[i].k}) removido de ${cardName(st, t.uid)}.`); t.st.splice(i, 1); ev(st, { type: 'vfx', key: 'purify', uid: t.uid }); }
};
H['005'] = {
  onStandby(st, c) { if (usedTurn(st, c.ctrl, '005')) return; markTurn(st, c.ctrl, '005'); log(st, 'Guardião da Luz: +500 PV.'); ev(st, { type: 'vfx', key: 'heal', uid: c.uid }); healPV(st, c.ctrl, 500, c.uid); },
};
H['006'] = {
  acts: [{
    key: 'spell', label: 'Ressuscitar combatente', kind: 'spell',
    can(st, c, p) { return hasVar(st, p, 'Alfredo') && freeSlot(st, p, 'combat') >= 0; },
    targets(st, c, p) {
      const ext = st.players[p].pv < 2000 && !usedDuel(st, p, '006ext') && canPayPV(st, p, 800);
      const list = st.players[p].grave.map((u) => C(st, u)).filter((x) => D(x.id).tipo === 'combatente' && canRevive(st, x) && (D(x.id).nivel <= 4 || (ext && D(x.id).nivel <= 6)));
      return sel(st, 'Toque do Querubim: escolha um combatente (nível ≤4; ≤6 pagando 800 PV)', list.map((x) => x.uid));
    },
    pay(st, c, p, link) { const t = C(st, link.targets[0]); if (D(t.id).nivel > 4) { markDuel(st, p, '006ext'); payPV(st, p, 800, c.uid); link.data.ext = true; } },
    resolve(st, c, link) { const t = C(st, link.targets[0]); if (!canRevive(st, t)) { log(st, 'Alvo não pode mais ser ressuscitado.'); return; } ev(st, { type: 'vfx', key: 'celestial', uid: t.uid }); revive(st, t.uid, link.p, { pos: 'def' }); },
  }],
};
// ---- Carlão
H['007'] = {
  acts: [{
    key: 'redirect', label: 'Redirecionar ataque para Carlão', speed: 2, once: 'turn', onceKey: () => '007',
    trigger(st, c, p, ctx) { return ctx.ev === 'attack' && ctx.p !== p && ctx.tgt !== 'direct' && st.battle && !st.battle.redirected && st.battle.tgt !== c.uid && C(st, st.battle.tgt)?.ctrl === p; },
    can(st, c, p) { return c.pos === 'def' && !usedTurn(st, p, '007'); },
    resolve(st, c) { if (isActiveUnit(c) && c.pos === 'def') { redirectAttack(st, c.uid, 'Sentinela da Floresta'); ev(st, { type: 'vfx', key: 'roots', uid: c.uid }); } },
  }],
};
H['008'] = { piercing: () => true };
H['009'] = {
  tributeRule(st, p, cs) { return cs.some((x) => D(x.id).categoria === 'defesa') ? null : 'pelo menos 1 tributo da categoria Defesa'; },
  onSummon(st, c, info) {
    if (info.how !== 'tribute') return;
    const slot = freeSlot(st, c.ctrl, 'combat');
    if (slot < 0) return;
    const u = newInstance(st, 'T_LOBO', c.ctrl);
    const w = C(st, u); w.token = true;
    moveCard(st, u, 'combat', { faceUp: true, pos: 'atk', slot });
    c.flags.wolf = u;
    log(st, 'Lobo Espiritual surge ao lado de Carlão.'); ev(st, { type: 'summon', uid: u, id: 'T_LOBO', p: c.ctrl, how: 'token', slot });
  },
  untargetable(st, c) { return c.pos === 'def' && c.flags.wolf && inCombat(C(st, c.flags.wolf) || {}); },
  canAttack(st, c) { return c.enterTurn === st.turn ? 'não ataca no turno da invocação' : null; },
};
// ---- Keius
H['010'] = {
  acts: [{
    key: 'chaos', label: 'Pagar 400 PV: +600 ATK nesta batalha', speed: 2, once: 'turn', onceKey: () => '010',
    trigger(st, c, p, ctx) { if (ctx.ev !== 'attack' || !st.battle || st.battle.tgt === 'direct') return false; return st.battle.att === c.uid || st.battle.tgt === c.uid; },
    can(st, c, p) { return canPayPV(st, p, 400) && !usedTurn(st, p, '010'); },
    pay(st, c, p) { payPV(st, p, 400, c.uid); },
    resolve(st, c) { if (isActiveUnit(c)) { addSt(st, c, { k: 'chaosFist', atk: 600, exp: 'battle', src: c.uid }); ev(st, { type: 'vfx', key: 'chaos', uid: c.uid }); } },
  }],
};
H['011'] = {};
H['012'] = {
  acts: [{
    key: 'spell', label: 'Fenda Aberta', kind: 'spell',
    can(st, c, p) { return hasVar(st, p, 'Keius') && canPayPV(st, p, 800) && [...fieldUnits(st, opp(p)), ...fieldSupport(st, opp(p))].some((x) => !x.frozen && targetable(st, x, p)) && [...fieldUnits(st, p), ...fieldSupport(st, p)].some((x) => x.uid !== c.uid && !x.frozen); },
    costSel(st, c, p) { return sel(st, 'Custo: destrua outra carta aliada', [...fieldUnits(st, p), ...fieldSupport(st, p)].filter((x) => x.uid !== c.uid && !x.frozen).map((x) => x.uid)); },
    targets(st, c, p) { return sel(st, 'Destrua 1 carta inimiga', [...fieldUnits(st, opp(p)), ...fieldSupport(st, opp(p))].filter((x) => !x.frozen && targetable(st, x, p)).map((x) => x.uid)); },
    pay(st, c, p, link) {
      payPV(st, p, 800, c.uid);
      destroyCard(st, link.cost[0], { effect: true, byP: p, cost: true });
      for (const k of fieldUnits(st, p, (u) => variantOf(D(u.id), 'Keius'))) noAttackThisTurn(st, k);
    },
    resolve(st, c, link) {
      ev(st, { type: 'vfx', key: 'chaos', uid: link.targets[0] });
      if (st.players[link.p].pv < 2000) pushFront(st, { op: 'call', fn: 'riftNegate', data: { p: link.p } });
      destroyTargeted(st, link.targets, link.p, c.uid);
    },
  }],
};
FN.riftNegate = (st, d) => {
  const others = foesRevealed(st, d.p).map((u) => u.uid);
  if (others.length) ask(st, d.p, sel(st, 'Fenda Aberta: anular os efeitos de outro combatente inimigo até o fim do turno (opcional)', others, { min: 0, max: 1 }), 'negatePick', { p: d.p });
};
FN.negatePick = (st, d, ans) => { for (const u of ans.values) { const t = C(st, u); if (t) { addSt(st, t, { k: 'negated', neg: true, exp: st.turn, by: d.p, srcId: d.srcId || '012' }); log(st, `Efeitos de ${cardName(st, u)} anulados até o fim do turno.`); ev(st, { type: 'vfx', key: 'seal', uid: u }); } } };
// ---- Shagrat
H['013'] = {
  onBattleWin(st, c) {
    const s = fieldSupport(st, opp(c.ctrl), (x) => !x.frozen && targetable(st, x, c.ctrl));
    if (s.length) ask(st, c.ctrl, sel(st, 'Guerreiro Canhoto: destrua 1 carta na zona de armadilha/especial inimiga', s.map((x) => x.uid), { labels: s.map((x) => x.faceUp ? cardLabel(st, x.uid) : `Carta posicionada (zona ${x.slot + 1})`) }), 'axeST', { by: c.uid, p: c.ctrl });
  },
};
FN.axeST = (st, d, ans) => destroyTargeted(st, ans.values, d.p, d.by);
FN.axeST2 = (st, d) => destroyByEffect(st, d.uids, d.p, d.by);
H['014'] = {};
H['015'] = {
  onSummon(st, c, info) { if (info.how === 'tribute' && info.tributes?.some((t) => variantOf(t.def, 'Shagrat'))) { c.flags.unlock = true; log(st, 'Machado do Pai: poder desbloqueado.'); } },
  beforeDamage(st, c, b, role) {
    if (role !== 'att' || !c.flags.unlock || usedTurn(st, c.ctrl, '015:' + c.uid)) return;
    const t = C(st, b.tgt);
    if (t && t.faceUp && t.pos === 'def' && forcePos(st, t, 'atk', c.ctrl)) { markTurn(st, c.ctrl, '015:' + c.uid); log(st, `Machado do Pai força ${cardName(st, t.uid)} à posição de ataque.`); }
  },
};
// ---- Eirlys
H['016'] = {};
H['017'] = {
  acts: [thawAct()],
};
H['018'] = {
  acts: [{
    key: 'spell', label: 'Inverno Eterno', kind: 'spell',
    can(st, c, p) { const target = st.active === p ? st.turn + 1 : st.turn + 2; return hasVar(st, p, 'Eirlys') && anyEnemyFrost(st, p) && st.players[p].lastWinterTarget !== target - 2 && st.players[p].lastWinterTarget !== target; },
    resolve(st, c, link) {
      const p = link.p; const target = st.active === p ? st.turn + 1 : st.turn + 2;
      st.players[p].lastWinterTarget = target;
      addFx(st, { k: 'singleAttack', player: opp(p), turn: target, exp: target });
      for (const e of fieldUnits(st, p, (u) => variantOf(D(u.id), 'Eirlys'))) noAttackThisTurn(st, e);
      log(st, 'Inverno Eterno: o adversário só poderá declarar 1 ataque na próxima fase de batalha.'); ev(st, { type: 'vfx', key: 'blizzard', p: opp(p) });
    },
  }],
};
// ---- Mona
H['019'] = {};
H['020'] = {
  battleMod(st, c, b) {
    if (c.flags.summonHow !== 'tribute') return null;
    const foe = C(st, c.uid === b.att ? b.tgt : b.att);
    if (foe && foe.enterTurn === st.turn - 1 && ['special', 'reinforce', 'ascend'].includes(foe.flags.summonHow)) return { atk: 500 };
    return null;
  },
};
H['021'] = {
  acts: [{
    key: 'trap', label: 'Giro Ascendente',
    trigger(st, c, p, ctx) { if (ctx.ev !== 'attack' || ctx.p === p || !st.battle) return false; const t = C(st, st.battle.tgt); return !!t && t.ctrl === p && variantOf(D(t.id), 'Mona') && t.pos === 'def' && isActiveUnit(t); },
    resolve(st, c) { if (st.battle) { st.battle.flags.useAtk = st.battle.tgt; log(st, 'Giro Ascendente: Mona usa ATK no lugar da DEF.'); ev(st, { type: 'vfx', key: 'kick', uid: st.battle.tgt }); } },
  }],
};
// ---- Zuleica
H['022'] = {};
H['023'] = {};
H['024'] = {}; // ativação inline em battlePV
// ---- Kaelthar
H['025'] = {
  onBattleWin(st, c) {
    const target = opp(c.ctrl);
    const due = endOfNextTurnOf(st, target);
    addFx(st, { k: 'ashes', target, due, src: c.uid, srcId: '025', by: c.ctrl, exp: due, onEndTurn: 'ashesTick', neg: true });
    log(st, `Cinzas aplicadas: ${pname(st, target)} perderá 500 PV no fim do próximo turno dele.`); ev(st, { type: 'vfx', key: 'ember', p: target });
  },
};
FN.ashesTick = (st, f) => { if (st.turn === f.due && st.active === f.target) { const n = Math.floor(500 * (f.int ?? 1)); log(st, `Cinzas: ${n} de dano.`); effPV(st, f.target, n, f.src, f.by); } };
H['026'] = {
  onSummon(st, c, info) {
    if (info.how !== 'tribute') return;
    const list = fieldSupport(st, opp(c.ctrl), (x) => x.faceUp && (D(x.id).tipo === 'equipamento' || x.flags.stays) && targetable(st, x, c.ctrl));
    if (list.length) ask(st, c.ctrl, sel(st, 'Arauto das Cinzas: destrua 1 especial contínuo inimigo revelado', list.map((x) => x.uid)), 'destroyPick', { p: c.ctrl, by: c.uid });
    else log(st, 'Arauto das Cinzas: sem alvo, o efeito não é executado.');
  },
};
FN.destroyPick = (st, d, ans) => destroyTargeted(st, ans.values, d.p, d.by);
H['027'] = {
  acts: [{
    key: 'spell', label: 'Terceira Morte', kind: 'spell', once: 'duel', onceKey: () => '027', targetsFirst: true,
    can(st, c, p) { return !usedDuel(st, p, '027') && freeSlot(st, p, 'combat') >= 0 && st.players[p].grave.length >= 3 && st.players[p].grave.some((u) => variantOf(D(C(st, u).id), 'Kaelthar') && canRevive(st, C(st, u))); },
    targets(st, c, p) { return sel(st, 'Terceira Morte: escolha o Kaelthar a reviver', st.players[p].grave.filter((u) => variantOf(D(C(st, u).id), 'Kaelthar') && canRevive(st, C(st, u)))); },
    costSel(st, c, p, link) { return sel(st, 'Custo: bana 2 outras cartas do seu cemitério', st.players[p].grave.filter((u) => u !== link.targets[0]), { min: 2, max: 2 }); },
    pay(st, c, p, link) { for (const u of link.cost) banishCard(st, u, { byP: p, cost: true }); },
    resolve(st, c, link) {
      const t = C(st, link.targets[0]); if (!canRevive(st, t)) return;
      ev(st, { type: 'vfx', key: 'phoenix', uid: t.uid });
      const r = revive(st, t.uid, link.p, { pos: 'atk', restrict: false });
      if (r) r.flags.banishOnLeave = true;
    },
  }],
};
// ---- John
H['028'] = { selfMod(st, c) { return st.players[c.ctrl].pv <= 2400 ? { atk: 500 } : null; } };
H['029'] = { selfMod(st, c) { return c.cnt.jdef ? { def: c.cnt.jdef } : null; } };
H['030'] = {
  tributeRule(st, p, cs) { return cs.length >= 2 && cs.every((x) => isDragonDef(D(x.id))) ? null : 'exige 2 dragões como tributo'; },
  onSummon(st, c, info) { if (info.how === 'tribute') c.flags.johnRage = st.turn; },
};
// ---- Vael
H['031'] = {
  acts: [{
    key: 'banish', label: 'Banir temporariamente 1 inimigo', main1Only: true, once: 'turn', onceKey: () => '031', tags: { banish: true },
    can(st, c, p) { return c.enterTurn < st.turn && c.flags.flipTurn !== st.turn && c.flags.attackedTurn !== st.turn && !usedTurn(st, p, '031'); },
    targets(st, c, p) { const last = c.cnt.lastBanish; return sel(st, 'Presença do Vazio: escolha um inimigo revelado', foesRevealed(st, p, (u) => !(last && last.uid === u.uid && last.turn === st.turn - 2)).map((u) => u.uid)); },
    pay(st, c) { noAttackThisTurn(st, c); },
    resolve(st, c, link) {
      const t = alive(st, link.targets[0], faceActive); if (!t) return;
      const info = { uid: t.uid, owner: t.owner, pos: t.pos };
      c.cnt.lastBanish = { uid: t.uid, turn: st.turn };
      ev(st, { type: 'vfx', key: 'void', uid: t.uid });
      if (banishCard(st, t.uid, { by: c.uid, byP: link.p })) addFx(st, { k: 'tempBanish', ...info, exp: st.turn, onEnd: 'tempReturn' });
    },
  }],
};
FN.tempReturn = (st, f) => {
  const c = C(st, f.uid);
  if (!c || c.zone !== 'banished') return;
  const slot = freeSlot(st, f.owner, 'combat');
  if (slot < 0) { moveCard(st, f.uid, 'grave'); log(st, `${cardName(st, f.uid)} não tem espaço para retornar e vai ao cemitério.`); return; }
  st.players[f.owner].banished = st.players[f.owner].banished.filter((u) => u !== f.uid);
  c.zone = null;
  moveCard(st, f.uid, 'combat', { faceUp: true, pos: f.pos, slot, ctrl: f.owner });
  log(st, `${cardName(st, f.uid)} retorna do banimento temporário.`); ev(st, { type: 'summon', uid: f.uid, id: c.id, p: f.owner, how: 'return', slot });
};
H['032'] = {};
H['033'] = {
  acts: [{
    key: 'spell', label: 'Presença Nula', kind: 'spell', quick: true,
    targets(st, c, p) { return sel(st, 'Anule as habilidades de um combatente inimigo revelado', foesRevealed(st, p).map((u) => u.uid)); },
    resolve(st, c, link) {
      const t = alive(st, link.targets[0], faceActive); if (!t) return;
      addSt(st, t, { k: 'negated', neg: true, exp: st.turn, src: c.uid, by: link.p });
      log(st, `Habilidades de ${cardName(st, t.uid)} anuladas até o fim do turno.`); ev(st, { type: 'vfx', key: 'seal', uid: t.uid });
      addMark(st, link.p, 'vael');
    },
  }],
};
// ---- Janet
const janetReact = {
  key: 'ginga', label: 'Ginga: mudar de posição (afinidade de 105)', speed: 2,
  trigger(st, c, p, ctx) { return ctx.ev === 'attack' && hasVar(st, p, 'Janet', (u) => u.id === '105' && !effNegated(st, u)); },
  can(st, c, p) { return !usedTurn(st, p, 'ginga:' + c.id) && !hasSt(c, 'frost') && !hasSt(c, 'noPosChange') && !isSupportDef(D(c.id)); },
  pay(st, c, p) { markTurn(st, p, 'ginga:' + c.id); },
  resolve(st, c) { if (!isActiveUnit(c)) return; c.pos = c.pos === 'atk' ? 'def' : 'atk'; c.flags.posChangedTurn = st.turn; c.flags.gingaReady = true; ev(st, { type: 'pos', uid: c.uid, pos: c.pos }); log(st, `${cardName(st, c.uid)} muda de posição na janela de reação.`); FN.janetMark(st, c); },
};
H['034'] = { acts: [janetReact] };
H['035'] = { acts: [janetReact] };
H['036'] = {
  acts: [{
    key: 'trap', label: 'Roda Final',
    trigger(st, c, p, ctx) { if (ctx.ev !== 'attack' || ctx.p !== p || ctx.tgt === 'direct') return false; const a = C(st, ctx.att); const t = C(st, ctx.tgt); return !!a && variantOf(D(a.id), 'Janet') && a.flags.posChangedTurn === st.turn && !!t && t.faceUp; },
    resolve(st, c) { const t = st.battle && C(st, st.battle.tgt); if (t && faceActive(t)) { addSt(st, t, { k: 'swapAD', neg: true, exp: st.turn, src: c.uid }); log(st, `Roda Final: ATK e DEF de ${cardName(st, t.uid)} trocados até o fim do turno.`); ev(st, { type: 'vfx', key: 'spin', uid: t.uid }); } },
  }],
};
// ---- Thiago
H['037'] = {};
H['038'] = { selfMod(st, c) { return c.cnt.souls ? { def: 300 * c.cnt.souls } : null; } };
H['039'] = {
  acts: [{
    key: 'trap', label: 'Portão dos Mortos',
    trigger(st, c, p, ctx) { return ctx.ev === 'attack' && ctx.p !== p; },
    can(st, c, p) { return fieldUnits(st, p, (u) => u.id === '038' && faceActive(u) && (u.cnt.souls || 0) > 0).length > 0 && freeSlot(st, p, 'combat') >= 0 && st.players[opp(p)].banished.some((u) => { const d = D(C(st, u).id); return d.tipo === 'combatente' && d.nivel <= 4; }); },
    targets(st, c, p) { return sel(st, 'Portão dos Mortos: invoque um combatente inimigo banido (nível ≤4)', st.players[opp(p)].banished.filter((u) => { const d = D(C(st, u).id); return d.tipo === 'combatente' && d.nivel <= 4; })); },
    pay(st, c, p) { const n = fieldUnits(st, p, (u) => u.id === '038' && faceActive(u) && (u.cnt.souls || 0) > 0)[0]; n.cnt.souls -= 1; log(st, 'Uma Alma foi consumida.'); },
    resolve(st, c, link) {
      const t = C(st, link.targets[0]); if (!t || t.zone !== 'banished') return;
      const slot = freeSlot(st, link.p, 'combat'); if (slot < 0) return;
      moveCard(st, t.uid, 'combat', { faceUp: true, pos: 'def', slot, ctrl: link.p });
      t.flags.thiagoGate = true; t.flags.negated = true; t.flags.summonHow = 'special';
      addFx(st, { k: 'gateReturn', uid: t.uid, exp: st.turn, onEnd: 'gateEnd' });
      log(st, `Portão dos Mortos: ${cardName(st, t.uid)} serve a ${pname(st, link.p)} até o fim do turno.`); ev(st, { type: 'revive', uid: t.uid, id: t.id, p: link.p, slot, vfx: 'souls' });
    },
  }],
};
FN.gateEnd = (st, f) => { const c = C(st, f.uid); if (c && onField(c)) banishCard(st, c.uid, { quiet: false }); };
// ---- Claude
H['040'] = {};
H['041'] = {
  acts: [{
    key: 'bind', label: 'Vincular inimigo revelado', once: 'turn', onceKey: () => '041',
    can(st, c, p) { return c.flags.summonHow === 'tribute' && !usedTurn(st, p, '041'); },
    targets(st, c, p) { return sel(st, 'Senhor das Correntes: vincule um inimigo revelado', foesRevealed(st, p).map((u) => u.uid)); },
    resolve(st, c, link) { const t = alive(st, link.targets[0], faceActive); if (!t) return; addSt(st, t, { k: 'bound', neg: true, exp: endOfNextTurnOf(st, t.ctrl), src: c.uid, data: { to: c.uid } }); log(st, `${cardName(st, t.uid)} está vinculado: só pode atacar Claude.`); ev(st, { type: 'vfx', key: 'chains', uid: t.uid, from: c.uid }); },
  }],
};
H['042'] = {
  acts: [{
    key: 'trap', label: 'Selo Hemático (600 de dano)',
    trigger(st, c, p, ctx) { return ctx.ev === 'activate' && ctx.link.p !== p && ctx.link.combatant; },
    resolve(st, c, link) { ev(st, { type: 'vfx', key: 'blood', p: opp(link.p) }); effPV(st, opp(link.p), 600, c.uid, link.p); },
  }],
};
// ---- Dllong
H['043'] = {};
H['044'] = {
  onSummon(st, c, info) {
    if (info.how !== 'tribute') return;
    const list = foesRevealed(st, c.ctrl, (u) => u.pos === 'def' && (D(u.id).nivel || 0) < (D(c.id).nivel || 0));
    if (list.length) ask(st, c.ctrl, sel(st, 'Punho Sísmico: devolva à mão 1 inimigo em defesa de nível inferior', list.map((u) => u.uid)), 'bouncePick', { p: c.ctrl });
  },
};
FN.bouncePick = (st, d, ans) => { for (const u of ans.values) pushFront(st, { op: 'returnHand', uid: u, byP: d.p }); };
H['045'] = {
  tributeRule(st, p, cs) { return cs.some((x) => /drag[aã]o (da terra|terrestre)|golem/.test(D(x.id).raca || '')) ? null : 'exige um dragão da terra ou golem entre os tributos'; },
  onSummon(st, c, info) {
    if (info.how !== 'tribute') return;
    const eqs = [...fieldSupport(st, 0), ...fieldSupport(st, 1)].filter((x) => x.faceUp && D(x.id).tipo === 'equipamento' && !x.frozen);
    log(st, 'Queda da Montanha: destrói todos os equipamentos e cartas de campo reveladas.'); ev(st, { type: 'vfx', key: 'quake', p: null });
    destroyByEffect(st, eqs.map((x) => x.uid), c.ctrl, c.uid);
  },
};
// ---- complementares
H['046'] = {
  onSummon(st, c, info) {
    if (!info.normal) return;
    const top = st.players[c.ctrl].deck.slice(0, 2);
    if (top.length < 2) return;
    for (const u of top) C(st, u).knownBy = [c.ctrl];
    ask(st, c.ctrl, { kind: 'order', title: 'Lobo Batedor: ordene as 2 cartas do topo (primeira = topo)', options: top.map((u) => ({ v: u, uid: u, label: D(C(st, u).id).nome_completo })) }, 'reorderTop', { p: c.ctrl });
  },
};
FN.reorderTop = (st, d, ans) => { const deck = st.players[d.p].deck; const rest = deck.filter((u) => !ans.values.includes(u)); st.players[d.p].deck = [...ans.values, ...rest]; log(st, 'Topo do baralho reorganizado.', d.p); };
H['047'] = {};
H['048'] = {};
H['049'] = {};
H['050'] = {};
H['051'] = {
  onEndTurn(st, c) {
    if (st.active === c.ctrl || st.players[st.active].attacksDeclared > 0 || !faceActive(c)) return;
    if (drawCard(st, c.ctrl)) { log(st, 'Golem de Obsidiana: inimigo não atacou — compra 1 e descarta 1.'); ask(st, c.ctrl, sel(st, 'Golem de Obsidiana: descarte 1 carta', [...st.players[c.ctrl].hand]), 'discardChosen', { p: c.ctrl }); }
  },
};
H['052'] = {
  handSummon(st, p) { return fieldSupport(st, opp(p), (x) => !x.faceUp).length > fieldSupport(st, p, (x) => !x.faceUp).length && !usedTurn(st, p, '052'); },
  afterHandSummon(st, c) { c.flags.noDirectTurn = st.turn; markTurn(st, c.ctrl, '052'); },
};
H['053'] = {
  onSummon(st, c, info) {
    if (!info.normal) return;
    const top = st.players[c.ctrl].deck[0]; if (!top) return;
    const t = C(st, top); const d = D(t.id);
    log(st, `Sentinela de Inspeção revela o topo: ${d.nome_completo}.`); ev(st, { type: 'reveal', uid: top, id: t.id, p: c.ctrl });
    if (isTrapDef(d)) {
      moveCard(st, top, 'hand'); FN.deckSearch(st, c.ctrl, t.id);
      const others = st.players[c.ctrl].hand.filter((u) => u !== top);
      if (others.length) ask(st, c.ctrl, sel(st, 'Sentinela de Inspeção: descarte outra carta', others), 'discardChosen', { p: c.ctrl });
    } else { t.knownBy = [0, 1]; }
  },
};
H['054'] = {};
H['055'] = {};
H['056'] = {};
H['057'] = {
  onSummon(st, c, info) {
    if (!info.normal) return;
    const eqs = st.players[c.ctrl].hand.filter((u) => D(C(st, u).id).tipo === 'equipamento');
    if (eqs.length) ask(st, c.ctrl, sel(st, 'Guardião de Safira: descartar 1 equipamento para comprar 1 (opcional)', eqs, { min: 0, max: 1 }), 'safira', { p: c.ctrl });
  },
};
FN.safira = (st, d, ans) => { if (!ans.values.length) return; moveCard(st, ans.values[0], 'grave'); drawCard(st, d.p); };
// 058: adição do baralho fora da compra normal
FN.deckSearch = (st, p, id) => {
  const d = D(id);
  if (!(isTrapDef(d) || d.categoria === 'especial')) return;
  if (fieldUnits(st, opp(p), (u) => u.id === '058' && faceActive(u) && !effNegated(st, u)).length) {
    addFx(st, { k: 'nameBlock', player: p, id, exp: st.turn });
    log(st, `Guardião Prismático: cartas "${d.nome_completo}" não podem ser ativadas até o fim do turno.`);
  }
};
H['058'] = {};
H['059'] = {
  acts: [{
    key: 'trap', label: 'Campo de Adagas (encerrar batalha)',
    trigger(st, c, p, ctx) { return ctx.ev === 'attackDone' && ctx.p !== p && ctx.n === 2; },
    resolve(st) { if (st.battle) st.battle.endBP = true; log(st, 'Campo de Adagas: a fase de batalha será encerrada.'); ev(st, { type: 'vfx', key: 'daggers', p: st.active }); },
  }],
};
H['060'] = {
  acts: [{
    key: 'trap', label: 'Selo do Vazio (negar banimento)',
    trigger(st, c, p, ctx) {
      if (ctx.ev !== 'activate' || ctx.link.p === p) return false;
      const a = ctx.link; const act = (H[C(st, a.uid)?.id]?.acts || []).find((x) => x.key === a.key);
      const src = C(st, a.uid);
      if (src && hasSt(src, 'keiusNoTrapNeg')) return false;
      return !!act?.tags?.banish && a.targets.some((u) => { const t = C(st, u); return t && t.ctrl === p && onField(t); });
    },
    resolve(st, c, link) { const target = link.ctx.link; target.negated = true; log(st, 'Selo do Vazio nega a ativação.'); ev(st, { type: 'vfx', key: 'seal', uid: target.uid }); },
  }],
};
H['061'] = {
  acts: [{
    key: 'trap', label: 'Prisão Funérea',
    trigger(st, c, p, ctx) { return ctx.ev === 'summon' && ctx.p !== p && !!C(st, ctx.uid); },
    resolve(st, c, link) { const ctx = link.ctx.ev === 'summon' ? link.ctx : link.ctx.base; const t = C(st, ctx.uid); if (t && inCombat(t)) { addSt(st, t, { k: 'noTribute', neg: true, exp: endOfNextTurnOf(st, t.ctrl), src: c.uid }); log(st, `${cardName(st, t.uid)} não pode servir de tributo.`); ev(st, { type: 'vfx', key: 'chains', uid: t.uid }); } },
  }],
};
H['062'] = {
  acts: [{
    key: 'trap', label: 'Estilhaços Glaciais',
    trigger(st, c, p, ctx) { if (ctx.ev !== 'attackDone' || ctx.p === p) return false; const a = C(st, ctx.att); return !!a && isActiveUnit(a) && a.pos === 'atk'; },
    resolve(st, c, link) { const a = C(st, baseCtx(link, 'attackDone').att); if (a && forcePos(st, a, 'def', link.p)) { log(st, `${cardName(st, a.uid)} é posto em defesa.`); ev(st, { type: 'vfx', key: 'ice', uid: a.uid }); } },
  }],
};
H['063'] = {}; // inline em effPV
H['064'] = {
  acts: [{
    key: 'trap', label: 'Fio de Alarme (examinar)',
    trigger(st, c, p, ctx) { return ctx.ev === 'setST' && ctx.p !== p && !!C(st, ctx.uid); },
    resolve(st, c, link) { const t = C(st, baseCtx(link, 'setST').uid); if (t) { t.knownBy = [...new Set([...(t.knownBy || []), link.p])]; log(st, `Fio de Alarme: a carta posicionada é ${cardName(st, t.uid)}.`, link.p); ev(st, { type: 'peek', uid: t.uid, id: t.id }, link.p); } },
  }],
};
H['065'] = {
  acts: [{
    key: 'trap', label: 'Runa Desarmadora',
    trigger(st, c, p, ctx) { if (ctx.ev !== 'attack' || ctx.p === p) return false; const a = C(st, ctx.att); return !!a && a.eqs.length > 0; },
    targets(st, c, p, ctx) { const cx = ctx.ev === 'attack' ? ctx : ctx.base; const a = C(st, cx.att); return sel(st, 'Runa Desarmadora: destrua um equipamento do atacante', a.eqs); },
    resolve(st, c, link) { const e = alive(st, link.targets[0], onField); if (e) { ev(st, { type: 'vfx', key: 'rune', uid: e.uid }); destroyByEffect(st, [e.uid], link.p, c.uid); } },
  }],
};
H['066'] = {}; // inline em destroyByEffect
H['067'] = {}; // inline em returnHand
H['068'] = {
  acts: [{
    key: 'trap', label: 'Laço de Ferro',
    trigger(st, c, p, ctx) { if (ctx.ev !== 'attack' || ctx.p === p || !st.battle) return false; const t = C(st, st.battle.tgt); return !!t && t.ctrl === p && faceActive(t) && t.pos === 'atk'; },
    resolve(st, c, link) { const t = st.battle && C(st, st.battle.tgt); if (t && t.ctrl === link.p && forcePos(st, t, 'def', link.p)) { log(st, `Laço de Ferro: ${cardName(st, t.uid)} vai para defesa.`); ev(st, { type: 'vfx', key: 'chains', uid: t.uid }); } },
  }],
};
H['069'] = {}; // inline
H['070'] = {}; // inline
H['071'] = {
  acts: [{
    key: 'trap', label: 'Contrapeso Arcano',
    trigger(st, c, p, ctx) { return ctx.ev === 'summon' && ctx.p !== p && ctx.tribute; },
    can(st, c, p) { return fieldUnits(st, p, isActiveUnit).length === 0 && freeSlot(st, p, 'combat') >= 0 && st.players[p].hand.some((u) => D(C(st, u).id).tipo === 'combatente' && D(C(st, u).id).nivel <= 4); },
    targets(st, c, p) { return sel(st, 'Contrapeso Arcano: invoque da mão um combatente nível ≤4 em defesa', st.players[p].hand.filter((u) => D(C(st, u).id).tipo === 'combatente' && D(C(st, u).id).nivel <= 4)); },
    resolve(st, c, link) {
      const t = C(st, link.targets[0]); if (!t || t.zone !== 'hand' || freeSlot(st, link.p, 'combat') < 0) return;
      moveCard(st, t.uid, 'combat', { faceUp: true, pos: 'def' }); t.flags.summonHow = 'special';
      log(st, `Contrapeso Arcano: ${cardName(st, t.uid)} invocado em defesa.`); ev(st, { type: 'summon', uid: t.uid, id: t.id, p: link.p, how: 'special', slot: t.slot });
    },
  }],
};
H['072'] = {
  acts: [{
    key: 'trap', label: 'Lacre de Ossos',
    trigger(st, c, p, ctx) { return ctx.ev === 'activate' && ctx.link.p !== p && ctx.link.targets.some((u) => { const t = C(st, u); return t && t.zone === 'grave' && t.owner === p && D(t.id).tipo === 'combatente'; }); },
    resolve(st, c, link) {
      for (const u of link.ctx.link.targets) { const t = C(st, u); if (t && t.zone === 'grave' && t.owner === link.p) { log(st, `Lacre de Ossos: ${cardName(st, u)} volta ao baralho.`); moveCard(st, u, 'deck'); } }
    },
  }],
};
// ---- equipamentos
H['073'] = {
  acts: [equipAct(), {
    key: 'armor', label: 'Armadura: negar efeito sobre o portador', kind: 'ability', speed: 2, notCombatant: true, once: 'turn', onceKey: (c) => '073:' + c.uid,
    trigger(st, c, p, ctx) { return ctx.ev === 'activate' && ctx.link.p !== p && !!c.eqTo && ctx.link.targets.length === 1 && ctx.link.targets[0] === c.eqTo; },
    can(st, c, p) { return !usedTurn(st, p, '073:' + c.uid) && !!c.eqTo; },
    resolve(st, c, link) { link.ctx.link.negated = true; log(st, 'Armadura do Assassino anula o efeito sobre o portador.'); ev(st, { type: 'vfx', key: 'shield', uid: c.eqTo }); },
  }],
};
H['074'] = { acts: [equipAct()], equipMod(st, e, b) { return b.pos === 'def' ? { def: 600 } : null; } };
H['075'] = { acts: [equipAct()] };
H['076'] = { acts: [equipAct()] };
H['077'] = { acts: [equipAct({ enemy: true })] };
H['078'] = {
  acts: [equipAct({ can: (st, u) => { const d = D(u.id); return (d.def ?? 0) > (d.atk ?? 0); } })],
  equipMod(st, e, b, bt) { if (!bt) return null; const foe = C(st, bt.att === b.uid ? bt.tgt : bt.att); return foe && foe.pos === 'atk' ? { atk: 400 } : null; },
};
H['079'] = { acts: [equipAct()] };
H['080'] = { acts: [equipAct()], equipMod(st, e, b) { return fieldSupport(st, opp(b.ctrl), (x) => !x.faceUp).length >= 2 ? { atk: 500 } : null; } };
H['081'] = { acts: [equipAct()] };
H['082'] = {
  acts: [equipAct()],
  onEndTurn(st, e) {
    const b = e.eqTo && C(st, e.eqTo);
    if (!b || st.active !== b.ctrl || b.flags.attackedSurvived !== st.turn) return;
    ask(st, b.ctrl, { kind: 'yesno', title: `Botas da Ginga: devolver ${cardName(st, b.uid)} à mão?` }, 'bootsAns', { b: b.uid, e: e.uid });
  },
};
FN.bootsAns = (st, d, ans) => { if (!ans.yes) return; const e = C(st, d.e); if (e && onField(e)) moveCard(st, d.e, 'grave'); pushFront(st, { op: 'returnHand', uid: d.b, byP: C(st, d.b)?.ctrl }); };
// ---- buffs / debuffs
H['083'] = {
  acts: [{
    key: 'spell', label: 'Instinto do Assassino', kind: 'spell',
    can(st, c, p) { return hasVar(st, p, 'Roger'); },
    targets(st, c, p) { return sel(st, 'Até 2 outros aliados ganham 300 ATK', fieldUnits(st, p, (u) => faceActive(u) && !variantOf(D(u.id), 'Roger') && !isSupportDef(D(u.id))).map((u) => u.uid), { min: 1, max: 2 }); },
    resolve(st, c, link) { for (const u of link.targets) { const t = alive(st, u, faceActive); if (t) { addSt(st, t, { k: 'instinto', atk: 300, exp: st.turn, src: c.uid }); ev(st, { type: 'vfx', key: 'buffAtk', uid: u }); } } },
  }],
};
H['084'] = {
  acts: [{
    key: 'spell', label: 'Bênção Celestial', kind: 'spell',
    targets(st, c, p) { return sel(st, 'Proteja um aliado', fieldUnits(st, p, faceActive).map((u) => u.uid)); },
    resolve(st, c, link) { const t = alive(st, link.targets[0], faceActive); if (t) { addSt(st, t, { k: 'blessing', exp: endOfNextTurnOf(st, opp(link.p)), src: c.uid, noStack: true }); ev(st, { type: 'vfx', key: 'bless', uid: t.uid }); } },
  }],
};
H['085'] = {
  acts: [{
    key: 'spell', label: 'Couraça Bestial (+800 DEF)', kind: 'spell', quick: true,
    targets(st, c, p) { return sel(st, 'Um aliado em defesa ganha 800 DEF', fieldUnits(st, p, (u) => isActiveUnit(u) && u.pos === 'def').map((u) => u.uid)); },
    resolve(st, c, link) { const t = alive(st, link.targets[0], (x) => isActiveUnit(x) && x.pos === 'def'); if (t) { addSt(st, t, { k: 'couraca', def: 800, exp: endOfNextTurnOf(st, opp(link.p)), src: c.uid }); ev(st, { type: 'vfx', key: 'buffDef', uid: t.uid }); } },
  }],
};
H['086'] = {
  acts: [{
    key: 'spell', label: 'Concentração Caótica', kind: 'spell',
    can(st, c, p) { return canPayPV(st, p, 600); },
    targets(st, c, p) { return sel(st, 'Escolha um Keius', fieldUnits(st, p, (u) => faceActive(u) && variantOf(D(u.id), 'Keius')).map((u) => u.uid)); },
    pay(st, c, p) { payPV(st, p, 600, c.uid); },
    resolve(st, c, link) { const t = alive(st, link.targets[0], faceActive); if (t) addSt(st, t, { k: 'keiusNoTrapNeg', exp: st.turn, src: c.uid }); },
  }],
};
H['087'] = {
  acts: [{
    key: 'spell', label: 'Ritmo da Roda', kind: 'spell',
    targets(st, c, p) { return sel(st, 'Aliado que já mudou de posição', fieldUnits(st, p, (u) => isActiveUnit(u) && u.posTurn === st.turn).map((u) => u.uid)); },
    resolve(st, c, link) { const t = alive(st, link.targets[0], isActiveUnit); if (t) { t.flags.extraPosTurn = st.turn; log(st, `${cardName(st, t.uid)} pode mudar de posição mais uma vez (não poderá atacar depois).`); } },
  }],
};
H['088'] = {
  acts: [{
    key: 'spell', label: 'Veneno Sombrio', kind: 'spell',
    targets(st, c, p) { return sel(st, 'Envenene um inimigo', foesRevealed(st, p).map((u) => u.uid)); },
    resolve(st, c, link) { poison(st, alive(st, link.targets[0], faceActive), c); },
  }],
};
H['089'] = {
  acts: [{
    key: 'spell', label: 'Fadiga Sísmica', kind: 'spell',
    targets(st, c, p) { return sel(st, 'Inimigo com DEF ≥ 2500', foesRevealed(st, p, (u) => defOf(st, u) >= 2500).map((u) => u.uid)); },
    resolve(st, c, link) { const t = alive(st, link.targets[0], (x) => faceActive(x) && defOf(st, x) >= 2500); if (t) { addSt(st, t, { k: 'fadiga', def: -700, neg: true, exp: endOfNextTurnOf(st, t.ctrl), src: c.uid }); ev(st, { type: 'vfx', key: 'quake', uid: t.uid }); } },
  }],
};
H['090'] = {
  acts: [{
    key: 'spell', label: 'Maldição Funérea', kind: 'spell',
    targets(st, c, p) { return sel(st, 'Combatente do cemitério inimigo', st.players[opp(p)].grave.filter((u) => D(C(st, u).id).tipo === 'combatente')); },
    resolve(st, c, link) { const t = C(st, link.targets[0]); if (!t) return; addFx(st, { k: 'curse090', id: t.id, exp: endOfNextTurnOf(st, opp(link.p)), by: link.p }); log(st, `Maldição Funérea: "${D(t.id).nome_completo}" não pode ser invocado especialmente de cemitérios.`); },
  }],
};

// ================================================================= SUPREMAS 091–105
const markAscend = (key, need, label) => ({
  can(st, p) { return st.players[p].marks[key] >= need ? null : `${label}: ${st.players[p].marks[key]}/${need}`; },
  pay(st, p) { st.players[p].marks[key] -= need; ev(st, { type: 'mark', p, key, value: st.players[p].marks[key] }); },
});
const supremeAct = (o) => ({ main1Only: true, once: o.once === undefined ? 'duel' : o.once, onceKey: o.onceKey || ((c) => c.id + ':' + o.key), vfx: o.vfx, ...o,
  can(st, c, p, ctx) {
    if (o.once !== null && o.once !== 'turn' && usedDuel(st, p, (o.onceKey || ((x) => x.id + ':' + o.key))(c))) return false;
    if (o.once === 'turn' && usedTurn(st, p, (o.onceKey || ((x) => x.id + ':' + o.key))(c))) return false;
    if (o.noAttackAfter && c.flags.attackedTurn === st.turn) return false;
    return o.can ? o.can(st, c, p, ctx) : true;
  },
});

H['091'] = {
  ascend: markAscend('vael', 3, 'Marcas do Vazio'),
  acts: [supremeAct({
    key: 'decree', label: 'Decreto da Negação Absoluta (1000 PV)', vfx: 'void',
    can(st, c, p) { return canPayPV(st, p, 1000); },
    pay(st, c, p) { payPV(st, p, 1000, c.uid); c.flags.vaelUsed = true; c.flags.noRevive = true; },
    resolve(st, c, link) {
      const p = link.p;
      const until3 = roundsEnd(st, p, 3);
      addFx(st, { k: 'vaelDomain', owner: p, src: c.uid, srcId: '091', srcRank: 'EX+', noAttackUntil: roundsEnd(st, p, 2), trapsUntil: until3, onlyVaelTurn: st.turn, exp: until3, endsOnLeave: true, neg: true });
      for (const u of fieldUnits(st, opp(p), isActiveUnit)) addSt(st, u, { k: 'vaelDecree', atk: -500, def: -500, neg: true, exp: until3, src: c.uid });
      addSt(st, c, { k: 'vaelGuard', def: 1000, exp: until3, src: c.uid });
      addFx(st, { k: 'vaelSacrifice', uid: c.uid, exp: until3, onEnd: 'vaelSacrifice' });
      log(st, '✦ Decreto da Negação Absoluta: ataques e armadilhas inimigas bloqueados, equipamentos suspensos. ✦');
      ev(st, { type: 'vfx', key: 'domainVoid', p });
    },
  })],
  immune: () => false,
};
FN.vaelSacrifice = (st, f) => {
  const c = C(st, f.uid); if (!c) return;
  c.flags.noRevive = true;
  if (c.zone === 'combat' || c.zone === 'support' || c.zone === 'hand' || c.zone === 'banished') { log(st, 'Vael cumpre o sacrifício e vai ao cemitério.'); ev(st, { type: 'destroy', uid: c.uid, id: c.id, to: 'grave' }); moveCard(st, c.uid, 'grave'); C(st, f.uid) && (C(st, f.uid).flags.noRevive = true); }
};

H['092'] = {
  ascend: markAscend('kael', 3, 'Marcas de Cinzas'),
  acts: [supremeAct({
    key: 'rebirth', label: 'Ressurgimento das Cinzas Eternas', vfx: 'phoenix', noAttackAfter: true,
    can(st, c, p) { return eligible092(st, p).length >= 3 && emptySlots(st, p) >= 3; },
    targets(st, c, p) { return sel(st, 'Reviva exatamente 3 personagens (rank abaixo de EX)', eligible092(st, p).map((x) => x.uid), { min: 3, max: 3 }); },
    resolve(st, c, link) {
      const p = link.p;
      const ok = link.targets.map((u) => C(st, u)).filter((x) => canRevive(st, x));
      if (ok.length < 3 || emptySlots(st, p) < 3) { log(st, 'Ressurgimento: alvos insuficientes; efeito de número exato não resolve.'); }
      else for (const t of ok) {
        const r = revive(st, t.uid, p, { pos: 'def' });
        if (r && inferiorVariant(D(r.id), 'Kaelthar')) addSt(st, r, { k: 'kaelAff', atkPct: 0.2, exp: roundsEnd(st, p, 2), src: c.uid });
      }
      let hit = 0;
      for (const u of fieldUnits(st, opp(p), isActiveUnit)) if (damageHP(st, u, 50, { src: c.uid, kind: 'effect', by: p }) > 0) hit++;
      if (hit) healHP(st, c, 20 * hit);
      effPV(st, opp(p), 50, c.uid, p);
      addSt(st, c, { k: 'kaelInc', atkZero: true, defPct: -0.5, exp: roundsEnd(st, p, 2), purif: false, neg: true, src: c.uid });
      addSt(st, c, { k: 'noAttack', exp: roundsEnd(st, p, 2), purif: false, neg: true, src: c.uid });
      addSt(st, c, { k: 'noActivate', exp: roundsEnd(st, p, 2), purif: false, neg: true, src: c.uid });
      addSt(st, c, { k: 'noPosChange', exp: roundsEnd(st, p, 2), purif: false, neg: true, src: c.uid });
      delayedSt(st, c, roundsEnd(st, p, 2), { k: 'kaelWeak', atkPct: -0.5, defPct: -0.5, exp: roundsEnd(st, p, 4), purif: false, neg: true, srcId: '092' });
      addSt(st, c, { k: 'kaelVuln', exp: roundsEnd(st, p, 4), purif: false, neg: true, src: c.uid });
      log(st, '✦ Ressurgimento das Cinzas Eternas! ✦'); ev(st, { type: 'vfx', key: 'phoenixRise', p });
    },
  })],
};
const eligible092 = (st, p) => graveChars(st, p, (x) => rankIndex(D(x.id).rank) < rankIndex('EX') && canRevive(st, x));
const emptySlots = (st, p) => [0, 1, 2, 3, 4].filter((i) => st.players[p].combat[i] === null && !st.fx.some((f) => f.k === 'interdict' && f.slot === i && (f.player === p || f.player === 'both'))).length;

function thawAct() {
  return {
    key: 'thaw', label: 'Degelo (descongelar carta aliada)',
    can(st, c, p) {
      if (rankIndex(D(c.id).rank) < rankIndex('S')) return false;
      if (usedDuel(st, p, 'thaw:' + c.uid)) return false;
      return frozenOwn(st, p, c).length > 0 && (c.flags.attackedTurn !== st.turn);
    },
    targets(st, c, p) { return sel(st, 'Escolha uma carta congelada do seu lado', frozenOwn(st, p, c).map((x) => x.uid)); },
    pay(st, c, p, link) {
      markDuel(st, p, 'thaw:' + c.uid);
      const t = C(st, link.targets[0]);
      if (!(t?.frozen?.credit >= 0.5)) noAttackThisTurn(st, c);
    },
    resolve(st, c, link) {
      const t = C(st, link.targets[0]); if (!t || !t.frozen) return;
      const fromDeck = t.frozen.fromDeck;
      t.frozen = null;
      ev(st, { type: 'thaw', uid: t.uid });
      if (fromDeck) { log(st, `Degelo: ${cardName(st, t.uid)} volta ao baralho.`); moveCard(st, t.uid, 'deck'); }
      else log(st, `Degelo: ${pubName(st, t.uid)} foi descongelada.`);
    },
  };
}
const frozenOwn = (st, p, c) => [...fieldUnits(st, p), ...fieldSupport(st, p)].filter((x) => x.frozen && x.frozen.by !== c.uid);

H['093'] = {
  ascend: markAscend('eirlys', 3, 'Cristais'),
  immune(st, c, s) { return s.k === 'frost'; },
  acts: [supremeAct({
    key: 'zero', label: 'Sepulcro do Zero Absoluto', vfx: 'blizzard', noAttackAfter: true,
    can(st, c, p) {
      const targets = [...fieldUnits(st, opp(p)), ...fieldSupport(st, opp(p))].filter((x) => !x.frozen);
      return targets.length >= 2 && st.players[p].deck.length > 0 && (freeSlot(st, p, 'combat') >= 0 || freeSlot(st, p, 'support') >= 0);
    },
    targets(st, c, p) {
      const okC = freeSlot(st, p, 'combat') >= 0, okS = freeSlot(st, p, 'support') >= 0;
      const list = st.players[p].deck.filter((u) => (isPhysicalDef(D(C(st, u).id)) ? okC : okS));
      return sel(st, 'Escolha 1 carta do seu baralho para congelar para sempre', list, { labels: list.map((u) => D(C(st, u).id).nome_completo) });
    },
    resolve(st, c, link) {
      const p = link.p;
      const own = C(st, link.targets[0]);
      const enemies = [...fieldUnits(st, opp(p)), ...fieldSupport(st, opp(p))].filter((x) => !x.frozen);
      if (!own || own.zone !== 'deck' || enemies.length < 2) { log(st, 'Sepulcro do Zero Absoluto: requisitos não atendidos na resolução.'); return; }
      const zone = isPhysicalDef(D(own.id)) ? 'combat' : 'support';
      const slot = freeSlot(st, p, zone);
      if (slot < 0) return;
      st.players[p].deck = st.players[p].deck.filter((u) => u !== own.uid);
      own.zone = null;
      moveCard(st, own.uid, zone, { faceUp: true, pos: 'def', slot, ctrl: p });
      own.frozen = { by: c.uid, fromDeck: true, credit: 0 };
      shuffle(st, st.players[p].deck);
      ev(st, { type: 'freeze', uid: own.uid, id: own.id });
      const picks = [];
      const pool = [...enemies];
      for (let i = 0; i < 2; i++) { const j = randInt(st, pool.length); picks.push(pool.splice(j, 1)[0]); }
      for (const t of picks) { t.frozen = { by: c.uid, fromDeck: false, credit: 0 }; ev(st, { type: 'freeze', uid: t.uid, id: t.faceUp ? t.id : undefined }); }
      log(st, `✦ Sepulcro do Zero Absoluto: ${D(own.id).nome_completo} e 2 cartas inimigas congeladas para sempre. ✦`);
      ev(st, { type: 'vfx', key: 'blizzardBig', p: opp(p) });
      addSt(st, c, { k: 'noAttack', exp: roundsEnd(st, p, 3), purif: false, neg: true, src: c.uid });
      delayedSt(st, c, roundsEnd(st, p, 3), { k: 'eirlysWeak', atkPct: -0.5, defPct: -0.5, exp: roundsEnd(st, p, 4), purif: false, neg: true, srcId: '093' });
    },
  }), thawAct()],
};

H['094'] = {
  ascend: markAscend('roger', 2, 'Marcas de Caçada'),
  immune(st, c, s) { return s.k === 'poison'; },
  acts: [supremeAct({
    key: 'sentence', label: 'Sentença da Caçada Eterna', vfx: 'hunt',
    can(st, c, p) { return st.players[p].deck.length >= 2 && st.players[p].grave.length >= 3 && foesRevealed(st, p, (u) => !u.token).length > 0; },
    costSel(st, c, p) { return sel(st, 'Custo: elimine 3 cartas do seu cemitério', [...st.players[p].grave], { min: 3, max: 3 }); },
    targets(st, c, p) { return sel(st, 'Elimine permanentemente 1 carta física inimiga revelada', foesRevealed(st, p).map((u) => u.uid)); },
    pay(st, c, p, link) {
      const deck = st.players[p].deck;
      for (let i = 0; i < 2; i++) { const u = deck[randInt(st, deck.length)]; eliminateCard(st, u, { cost: true }); }
      for (const u of link.cost) eliminateCard(st, u, { cost: true });
    },
    resolve(st, c, link) {
      const p = link.p;
      const t = alive(st, link.targets[0], faceActive);
      if (t) eliminateCard(st, t.uid, { byP: p });
      for (const u of fieldUnits(st, opp(p), (x) => isActiveUnit(x) && isCharacterDef(D(x.id)))) {
        if (hasSt(u, 'dpoison')) continue;
        addSt(st, u, { k: 'dpoison', neg: true, exp: null, follow: true, src: c.uid, srcId: '094', srcRank: 'EX+', data: { n: 0 } });
        ev(st, { type: 'vfx', key: 'dpoison', uid: u.uid });
      }
      log(st, '✦ Sentença da Caçada Eterna: inimigos infectados com Veneno Demoníaco. ✦'); ev(st, { type: 'vfx', key: 'huntWave', p: opp(p) });
    },
  })],
};

const PROTECT_IDS = ['054', '073', '074', '075', '081', '084', '085']; // INTERPRETAÇÃO: cura/proteção/purificação
H['095'] = {
  ascend: {
    can(st, p) { return offerPool(st, p).length >= 3 && offerPool(st, p).some((c) => PROTECT_IDS.includes(c.id)) ? null : 'Oferendas: 3 complementares (≥1 de cura/proteção)'; },
    offerSpec(st, p) { return sel(st, 'Oferendas de Alfredo: bana 3 cartas complementares (≥1 de cura/proteção)', offerPool(st, p).map((c) => c.uid), { min: 3, max: 3 }); },
    validateOffer(st, p, uids) { const cs = uids.map((u) => C(st, u)); if (cs.length !== 3 || cs.some((c) => !offerPool(st, p).includes(c))) return 'oferenda inválida'; return cs.some((c) => PROTECT_IDS.includes(c.id)) ? null : 'inclua 1 carta de cura/proteção'; },
    pay(st, p, c, offer) { for (const u of offer || []) banishCard(st, u, { byP: p, cost: true }); },
  },
  acts: [supremeAct({
    key: 'absolve', label: 'Absolvição Divina', vfx: 'celestial', once: 'turn', onceKey: () => '095:absolve',
    can(st, c, p) { return purifiable(st, p).count > 0; },
    resolve(st, c, link) {
      const p = link.p; const n = purify(st, p);
      log(st, `✦ Absolvição Divina purificou ${n} efeito(s). ✦`); ev(st, { type: 'vfx', key: 'absolution', p });
      c.flags.alfredoResolved = (c.flags.alfredoResolved || 0) + 1;
      const weak = getSt(c, 'alfredoWeak');
      if (weak) { c.cnt.risk = Math.min(CONFIG.alfredoRisk.length, (c.cnt.risk || 0) + 1); weak.exp = roundsEnd(st, p, 6); log(st, `Risco de destruição de Alfredo: ${Math.round(CONFIG.alfredoRisk[c.cnt.risk - 1] * 100)}% no fim da rodada.`); }
      else { c.cnt.risk = 0; addSt(st, c, { k: 'alfredoWeak', atkPct: -0.4, defPct: -0.4, exp: roundsEnd(st, p, 6), purif: false, neg: true, src: c.uid }); }
    },
  })],
  onEndTurn(st, c) {
    if (st.active === c.ctrl || !c.cnt.risk || !faceActive(c)) return;
    if (!getSt(c, 'alfredoWeak')) { c.cnt.risk = 0; return; }
    const r = CONFIG.alfredoRisk[c.cnt.risk - 1];
    const roll = rand(st);
    log(st, `Risco celestial (${Math.round(r * 100)}%)…`);
    if (roll < r) { log(st, 'Alfredo sucumbe ao esforço divino.'); destroyCard(st, c.uid, { effect: true, byP: c.ctrl, self: true }); }
  },
};
const offerPool = (st, p) => [...fieldSupport(st, p), ...fieldUnits(st, p), ...st.players[p].grave.map((u) => C(st, u))].filter((c) => c && !c.frozen && Number(c.id) >= 46 && Number(c.id) <= 90 && !D(c.id).personagem_id && !c.token);
function purifiable(st, p) {
  let count = 0;
  for (const c of [...fieldUnits(st, p), ...fieldSupport(st, p)]) {
    count += c.st.filter((s) => s.neg && s.purif && s.by !== p).length;
    if (c.frozen && C(st, c.frozen.by)?.ctrl !== p && (c.frozen.credit || 0) < 1) count++;
  }
  count += st.fx.filter((f) => f.neg && (f.owner !== undefined ? f.owner !== p : f.target === p) && ['vaelDomain', 'ashes', 'zuleicaMarks', 'claudeTithe'].includes(f.k)).length;
  return { count };
}
const effOf = (rank) => CONFIG.purification[rank] ?? 0.9;
function purify(st, p) {
  let n = 0;
  for (const c of [...fieldUnits(st, p), ...fieldSupport(st, p)]) {
    for (const s of [...c.st]) {
      if (!s.neg || !s.purif || s.by === p) continue;
      const e = effOf(s.srcRank);
      n++;
      const numeric = s.atk || s.def || s.atkPct || s.defPct || s.k === 'dpoison';
      if (numeric) s.int = (s.int ?? 1) * (1 - e);
      if (!numeric || s.atk || s.def) {
        if (typeof s.exp === 'number') {
          const rem = s.exp - st.turn + (s.frac || 0);
          const left = rem * (1 - e);
          const keep = Math.floor(left + 0.5);
          s.frac = left - keep;
          if (keep <= 0 && !numeric) c.st.splice(c.st.indexOf(s), 1); else if (!numeric) s.exp = st.turn + keep;
        }
      }
      ev(st, { type: 'vfx', key: 'purify', uid: c.uid });
    }
    if (c.frozen && C(st, c.frozen.by)?.ctrl !== p) { const fr = C(st, c.frozen.by); c.frozen.credit = Math.min(1, (c.frozen.credit || 0) + effOf(fr ? D(fr.id).rank : 'EX')); n++; }
  }
  for (const f of st.fx) {
    if (!f.neg) continue;
    const affectsMe = f.owner !== undefined ? f.owner !== p : f.target === p;
    if (!affectsMe) continue;
    const e = effOf(f.srcRank || D(f.srcId || '')?.rank || 'A');
    n++;
    if (f.k === 'vaelDomain') {
      const shrink = (until) => { const rem = until - st.turn; const keep = Math.floor(rem * (1 - e) + 0.5); return st.turn + keep; };
      f.noAttackUntil = shrink(f.noAttackUntil); f.trapsUntil = shrink(f.trapsUntil);
    } else if (f.k === 'claudeTithe') f.left = Math.floor(f.left * (1 - e) + 0.5);
    else f.int = (f.int ?? 1) * (1 - e);
  }
  return n;
}

H['096'] = {
  ascend: { can: () => null, pay() {} },
  acts: [
    supremeAct({
      key: 'protect', label: 'Proteção da Floresta Ancestral', vfx: 'forest', once: 'turn', onceKey: () => '096:protect',
      can(st, c) { return !c.crimson; },
      resolve(st, c, link) {
        for (const f of fxOf(st, 'carlaoProtect', (x) => x.owner === link.p)) endFx(st, f, 'renovada');
        addFx(st, { k: 'carlaoProtect', owner: link.p, src: c.uid, exp: roundsEnd(st, link.p, 3), intercepts: 0, endsOnLeave: true, mod: 'carlaoProtectMod' });
        log(st, '✦ Proteção da Floresta Ancestral: +600 DEF, −20% dano e espinhos para todos os aliados (3 rodadas). ✦'); ev(st, { type: 'vfx', key: 'forestShield', p: link.p });
      },
    }),
    supremeAct({
      key: 'crimson', label: 'Pacto do Lobo Carmesim', vfx: 'crimson', onceKey: () => '096:crimson',
      can(st, c) { return !c.crimson && c.hp <= maxHpOf(st, c) / 2; },
      resolve(st, c, link) {
        c.crimson = true; c.hp = Math.min(c.hp, 2400);
        for (const f of fxOf(st, 'carlaoProtect', (x) => x.owner === link.p)) f.suspended = true;
        addFx(st, { k: 'crimson', src: c.uid, owner: link.p, exp: roundsEnd(st, link.p, 5), onEnd: 'carlaoRetiro', endsOnLeave: true });
        log(st, '✦ Pacto do Lobo Carmesim: Carlão assume a forma carmesim com o Lobo Espiritual. ✦'); ev(st, { type: 'transform', uid: c.uid, to: 'crimson' }); ev(st, { type: 'vfx', key: 'crimsonWolf', uid: c.uid });
      },
    }),
  ],
};
FN.carlaoProtectMod = (st, f, c) => (c.ctrl === f.owner && !f.suspended && isPhysicalDef(D(c.id)) ? { def: 600 } : null);
FN.carlaoRetiro = (st, f, why) => {
  if (why !== 'expirou') return;
  const c = C(st, f.src); if (!c || !isActiveUnit(c)) return;
  log(st, 'Carlão encerra a forma carmesim e parte ao Retiro Espiritual para cuidar do lobo.');
  ev(st, { type: 'retiro', uid: c.uid, id: c.id, p: c.ctrl });
  moveCard(st, c.uid, 'retiro');
  c.crimsonRetiro = true;
};

H['097'] = {
  ascend: {
    can(st, p) { return st.players[p].marks.keiusPv >= 1600 ? null : `Registro de PV pagos: ${st.players[p].marks.keiusPv}/1600`; },
    pay(st, p) { st.players[p].marks.keiusPv = 0; st.players[p].keiusSince = 0; ev(st, { type: 'mark', p, key: 'keiusPv', value: 0 }); },
  },
  selfMod(st, c) { return st.players[c.ctrl].pv <= 2000 ? { atk: 600 } : null; },
  acts: [supremeAct({
    key: 'collapse', label: 'Colapso da Realidade (1200 PV)', vfx: 'chaos',
    can(st, c, p) { return canPayPV(st, p, 1200) && foesActive(st, p).length > 0; },
    targets(st, c, p) { return sel(st, 'Até 2 inimigos', foesActive(st, p).map((u) => u.uid), { min: 1, max: 2 }); },
    pay(st, c, p) { payPV(st, p, 1200, c.uid); },
    resolve(st, c, link) {
      const p = link.p; const P = st.players[p];
      const dmg = Math.min(700, 300 + 100 * Math.floor((P.keiusSince || 0) / 400));
      for (const u of link.targets) {
        const t = alive(st, u, isActiveUnit); if (!t) continue;
        t.st = t.st.filter((s) => !(s.def > 0 && !s.neg && s.purif !== false));
        damageHP(st, t, dmg, { src: c.uid, kind: 'effect', by: p });
        ev(st, { type: 'vfx', key: 'rupture', uid: u });
      }
      for (const k of fieldUnits(st, p, (u) => faceActive(u) && inferiorVariant(D(u.id), 'Keius'))) addSt(st, k, { k: 'keiusAff', atk: 400, exp: st.turn, src: c.uid });
      addSt(st, c, { k: 'keiusPen', defPct: -0.3, exp: roundsEnd(st, p, 2), purif: false, neg: true, src: c.uid });
      log(st, `✦ Colapso da Realidade: ${dmg} HP por alvo. ✦`);
    },
  })],
};

H['098'] = {
  ascend: markAscend('shagrat', 2, 'Registro de destruições'),
  battleMod(st, c, b) { const foe = C(st, b.att === c.uid ? b.tgt : b.att); return foe && foe.pos === 'def' ? { atk: 400 } : null; },
  acts: [supremeAct({
    key: 'ruin', label: 'Ruína das Fortalezas', vfx: 'axe',
    targets(st, c, p) { const l = fieldSupport(st, opp(p), (x) => !x.frozen && (!x.faceUp || D(x.id).tipo === 'equipamento') && targetable(st, x, p)); return sel(st, 'Destrua até 2 equipamentos/armadilhas posicionadas', l.map((x) => x.uid), { min: 0, max: 2, labels: l.map((x) => x.faceUp ? cardLabel(st, x.uid) : `Carta posicionada (zona ${x.slot + 1})`) }); },
    targets2(st, c, p) { return sel(st, 'Force até 2 defensores revelados para ataque', foesRevealed(st, p, (u) => u.pos === 'def').map((u) => u.uid), { min: 0, max: 2 }); },
    resolve(st, c, link) {
      const p = link.p;
      for (const u of link.targets2 || []) { const t = alive(st, u, faceActive); if (t && t.pos === 'def') forcePos(st, t, 'atk', p); }
      destroyTargeted(st, link.targets.filter((u) => onField(C(st, u) || {})), p, c.uid);
      addFx(st, { k: 'shagratAff', owner: p, exp: st.turn, mod: 'shagratAffMod' });
      for (const s of fieldUnits(st, p, (u) => inferiorVariant(D(u.id), 'Shagrat'))) s.flags.shagratPierce = st.turn;
      c.flags.noDirectTurn = st.turn;
      delayedSt(st, c, st.turn, { k: 'noAttack', exp: roundsEnd(st, p, 2), purif: false, neg: true, srcId: '098' });
      delayedSt(st, c, st.turn, { k: 'noEquip', exp: roundsEnd(st, p, 3), purif: false, neg: true, srcId: '098' });
      log(st, '✦ Ruína das Fortalezas! ✦'); ev(st, { type: 'vfx', key: 'axeRuin', p: opp(p) });
    },
  })],
};
FN.shagratAffMod = (st, f, c, b) => {
  if (!b || c.ctrl !== f.owner || !inferiorVariant(D(c.id), 'Shagrat')) return null;
  const foe = C(st, b.att === c.uid ? b.tgt : b.att);
  return foe && D(foe.id).tipo === 'combatente' ? { atk: 600 } : null;
};

H['099'] = {
  ascend: markAscend('john', 2, 'Batalhas vencidas'),
  selfMod(st, c) { return c.hp < maxHpOf(st, c) / 2 ? { atk: 500 } : null; },
  acts: [supremeAct({
    key: 'fury', label: 'Fúria do Dragão Primordial', vfx: 'dragon', noAttackAfter: true,
    resolve(st, c, link) {
      const p = link.p;
      c.flags.furyTurn = st.turn; c.flags.furyIgnored = false;
      addSt(st, c, { k: 'fury', atk: 800, exp: st.turn, src: c.uid });
      for (const j of fieldUnits(st, p, (u) => faceActive(u) && inferiorVariant(D(u.id), 'John'))) addSt(st, j, { k: 'johnAff', atk: 300, exp: st.turn, src: c.uid });
      delayedSt(st, c, st.turn, { k: 'johnPen', defPct: -0.5, exp: roundsEnd(st, p, 3), purif: false, neg: true, srcId: '099' });
      delayedSt(st, c, st.turn, { k: 'noAttack', exp: roundsEnd(st, p, 3), purif: false, neg: true, srcId: '099' });
      log(st, '✦ Fúria do Dragão Primordial: até 3 ataques contra combatentes distintos (+800 ATK). ✦'); ev(st, { type: 'vfx', key: 'dragonRoar', uid: c.uid });
    },
  })],
};

H['100'] = {
  ascend: markAscend('dllong', 3, 'Marcas tectônicas'),
  acts: [supremeAct({
    key: 'rift', label: 'Ruptura Continental', vfx: 'quake', noAttackAfter: true,
    targets(st) { return { kind: 'select', title: 'Escolha 2 colunas', min: 2, max: 2, options: [0, 1, 2, 3, 4].map((i) => ({ v: 'col' + i, label: `Coluna ${i + 1}` })) }; },
    resolve(st, c, link) {
      const p = link.p; const cols = link.targets.map((v) => Number(String(v).slice(3)));
      for (const u of fieldUnits(st, opp(p), (x) => !x.frozen)) {
        if (!cols.includes(u.slot) || variantOf(D(u.id), 'Dllong')) continue;
        const cand = [u.slot - 1, u.slot + 1].filter((s) => s >= 0 && s < 5 && !cols.includes(s) && st.players[u.ctrl].combat[s] === null);
        if (cand.length) {
          const s = cand[0]; st.players[u.ctrl].combat[u.slot] = null; st.players[u.ctrl].combat[s] = u.uid; u.slot = s;
          ev(st, { type: 'move', uid: u.uid, slot: s }); log(st, `${pubName(st, u.uid)} foi deslocado para a coluna ${s + 1}.`);
        } else damageHP(st, u, 250, { src: c.uid, kind: 'effect', by: p });
      }
      const eqKill = [];
      for (const side of [0, 1]) for (const u of fieldUnits(st, side, (x) => !x.frozen && cols.includes(x.slot))) { const e = u.eqs.find((x) => !C(st, x)?.frozen); if (e) eqKill.push(e); }
      destroyByEffect(st, eqKill, p, c.uid);
      for (const side of [0, 1]) for (const s of cols) if (st.players[side].combat[s] === null) addFx(st, { k: 'interdict', player: side, slot: s, exp: roundsEnd(st, p, 2) });
      noAttackThisTurn(st, c);
      delayedSt(st, c, st.turn, { k: 'dllongPen', defPct: -0.3, exp: roundsEnd(st, p, 2), purif: false, neg: true, srcId: '100' });
      log(st, `✦ Ruptura Continental nas colunas ${cols.map((x) => x + 1).join(' e ')}. ✦`); ev(st, { type: 'vfx', key: 'rift', cols, p });
    },
  })],
};

H['101'] = {
  ascend: markAscend('thiago', 3, 'Marcas de Alma'),
  acts: [supremeAct({
    key: 'legion', label: 'Legião dos Condenados', vfx: 'souls',
    can(st, c, p) { return eligible101(st, p).length > 0 && freeSlot(st, p, 'combat') >= 0; },
    targets(st, c, p) { return sel(st, 'Invoque até 2 personagens do cemitério inimigo como servos', eligible101(st, p).map((x) => x.uid), { min: 1, max: Math.min(2, emptySlots(st, p)) }); },
    resolve(st, c, link) {
      const p = link.p; const servants = [];
      for (const u of link.targets) {
        const t = C(st, u); if (!canRevive(st, t) || t.owner === p) continue;
        const slot = freeSlot(st, p, 'combat'); if (slot < 0) break;
        moveCard(st, u, 'combat', { faceUp: true, pos: 'atk', slot, ctrl: p });
        t.servant = { by: c.uid }; t.hp = maxHpOf(st, t); t.flags.summonHow = 'special';
        servants.push(u);
        ev(st, { type: 'revive', uid: u, id: t.id, p, slot, vfx: 'souls' });
      }
      addFx(st, { k: 'legion', src: c.uid, owner: p, servants, exp: roundsEnd(st, p, 3), endsOnLeave: true, onEnd: 'legionEnd', mod: 'legionMod' });
      log(st, `✦ Legião dos Condenados: ${servants.length} servo(s) erguidos. ✦`);
    },
  })],
};
const eligible101 = (st, p) => graveChars(st, opp(p), (x) => rankIndex(D(x.id).rank) < rankIndex('EX+') && canRevive(st, x));
FN.legionEnd = (st, f) => {
  for (const u of f.servants) { const s = C(st, u); if (s && onField(s) && s.servant) { log(st, `${cardName(st, u)} retorna ao cemitério original.`); moveCard(st, u, 'grave'); } }
  const P = st.players[f.owner]; P.markBlock = P.markBlock || {}; P.markBlock.thiago = st.turn + 4; P.soulBlock = st.turn + 4;
};
FN.legionMod = (st, f, c) => (c.ctrl === f.owner && inferiorVariant(D(c.id), 'Thiago') && f.servants.some((u) => C(st, u)?.servant) ? { def: 300 } : null);

H['102'] = {
  ascend: markAscend('claude', 3, 'Selos hemáticos'),
  acts: [supremeAct({
    key: 'tithe', label: 'Dízimo de Sangue', vfx: 'blood',
    resolve(st, c, link) {
      const p = link.p; const until = roundsEnd(st, p, 2);
      addFx(st, { k: 'claudeTithe', owner: p, src: c.uid, srcId: '102', left: 3, exp: until, endsOnLeave: true, neg: true, onEnd: 'titheEnd' });
      addSt(st, c, { k: 'tithePen', defPct: -0.3, exp: until, purif: false, neg: true, src: c.uid });
      log(st, '✦ Dízimo de Sangue: as próximas 3 ativações de combatentes inimigos exigem custo extra. ✦'); ev(st, { type: 'vfx', key: 'bloodSeal', p: opp(p) });
    },
  })],
};
FN.titheEnd = (st, f) => { const c = C(st, f.src); if (c) removeSt(c, 'tithePen'); };

H['103'] = {
  ascend: { can(st, p) { return st.players[p].marks.zuleica >= 1200 ? null : `Cura registrada: ${st.players[p].marks.zuleica}/1200`; }, pay(st, p) { st.players[p].marks.zuleica -= 1200; } },
  acts: [supremeAct({
    key: 'moon', label: 'Cerimônia da Lua Sangrenta', vfx: 'petals',
    can(st, c, p) { return c.hp > 600 && foesActive(st, p).length > 0; },
    targets(st, c, p) { return sel(st, 'Marque até 3 inimigos', foesActive(st, p).map((u) => u.uid), { min: 1, max: 3 }); },
    pay(st, c) { c.hp -= 600; ev(st, { type: 'hp', uid: c.uid, amount: -600, kind: 'cost' }); },
    resolve(st, c, link) {
      const p = link.p; const marked = [];
      for (const u of link.targets) { const t = alive(st, u, isActiveUnit); if (!t) continue; marked.push(u); damageHP(st, t, 150, { src: c.uid, kind: 'effect', by: p }); ev(st, { type: 'vfx', key: 'moonMark', uid: u }); }
      addFx(st, { k: 'zuleicaMarks', owner: p, src: c.uid, srcId: '103', marked, healed: {}, int: 1, exp: roundsEnd(st, p, 3), endsOnLeave: true, neg: true, onEnd: 'moonEnd' });
      log(st, '✦ Cerimônia da Lua Sangrenta! ✦');
    },
  })],
};
FN.moonEnd = (st, f) => { const c = C(st, f.src); if (c && isActiveUnit(c)) addSt(st, c, { k: 'noHeal', exp: roundsEnd(st, c.ctrl, 2), purif: false, neg: true, src: c.uid }); };

H['104'] = {
  ascend: markAscend('mona', 3, 'Ataques bem-sucedidos'),
  beforeDamage(st, c) { if (c.flags.monaRhythm) { c.flags.monaRhythm = false; addSt(st, c, { k: 'rhythm', atk: 300, exp: 'battle', src: c.uid }); } },
  acts: [supremeAct({
    key: 'combo', label: 'Sequência do Nocaute Absoluto', vfx: 'combo', noAttackAfter: true,
    resolve(st, c, link) {
      const p = link.p;
      c.flags.monaComboArmed = st.turn; c.flags.monaCombo = st.turn;
      for (const m of fieldUnits(st, p, (u) => faceActive(u) && inferiorVariant(D(u.id), 'Mona'))) addSt(st, m, { k: 'monaAff', atk: 300, exp: st.turn, src: c.uid });
      delayedSt(st, c, st.turn, { k: 'noAttack', exp: roundsEnd(st, p, 2), purif: false, neg: true, srcId: '104' });
      log(st, '✦ Sequência do Nocaute armada: o próximo ataque de Mona contra um combatente desencadeia o combo. ✦');
    },
  })],
};

H['105'] = {
  ascend: markAscend('janet', 3, 'Mudanças de posição'),
  beforeDamage(st, c) { if (c.flags.gingaReady) { c.flags.gingaReady = false; addSt(st, c, { k: 'gingaPerfeita', def: 400, exp: 'battle', src: c.uid }); } },
  acts: [
    supremeAct({
      key: 'wheel', label: 'Roda do Destino', vfx: 'spin',
      resolve(st, c, link) { addFx(st, { k: 'janetWheel', owner: link.p, src: c.uid, exp: roundsEnd(st, link.p, 2), endsOnLeave: true, used: {}, onEnd: 'wheelEnd' }); log(st, '✦ Roda do Destino ativa por 2 turnos inimigos. ✦'); ev(st, { type: 'vfx', key: 'wheel', uid: c.uid }); },
    }),
    {
      key: 'wheelRedirect', label: 'Roda do Destino: redirecionar ataque', speed: 2, passiveReaction: true,
      trigger(st, c, p, ctx) { return ctx.ev === 'attack' && ctx.p !== p && ctx.tgt !== 'direct' && !!st.battle && !st.battle.redirected && !st.battle.flags.wheel && wheelOk(st, p, 'r'); },
      targets(st, c, p) { return sel(st, 'Redirecione para outro aliado', fieldUnits(st, p, (u) => isActiveUnit(u) && st.battle && u.uid !== st.battle.tgt).map((u) => u.uid)); },
      pay(st, c, p) { wheelUse(st, p, 'r'); },
      resolve(st, c, link) { const t = alive(st, link.targets[0], isActiveUnit); if (t && st.battle) { st.battle.flags.wheel = true; redirectAttack(st, t.uid, 'Roda do Destino'); } },
    },
    {
      key: 'wheelDodge', label: 'Roda do Destino: esquivar (200 HP no atacante)', speed: 2, passiveReaction: true,
      trigger(st, c, p, ctx) { return ctx.ev === 'attack' && ctx.p !== p && ctx.tgt !== 'direct' && !!st.battle && !st.battle.flags.wheel && wheelOk(st, p, 'd'); },
      pay(st, c, p) { wheelUse(st, p, 'd'); },
      resolve(st, c) { const b = st.battle; if (!b) return; b.flags.wheel = true; b.ended = true; const a = C(st, b.att); log(st, 'Roda do Destino: esquiva completa!'); ev(st, { type: 'vfx', key: 'dodge', uid: b.tgt }); if (a) damageHP(st, a, 200, { src: c.uid, kind: 'effect', by: c.ctrl }); },
    },
  ],
};
const wheelOk = (st, p, k) => { const f = fxOf(st, 'janetWheel', (x) => x.owner === p)[0]; return !!f && f.used[k] !== st.turn; };
const wheelUse = (st, p, k) => { const f = fxOf(st, 'janetWheel', (x) => x.owner === p)[0]; if (f) f.used[k] = st.turn; };
FN.wheelEnd = (st, f) => { const c = C(st, f.src); if (c && isActiveUnit(c)) addSt(st, c, { k: 'noPosChange', exp: roundsEnd(st, f.owner, 1), purif: false, neg: true, src: c.uid }); };

// ================================================================= SECUNDÁRIOS 106–150
const cond = (fn) => ({ selfMod: fn });
H['107'] = cond((st, c) => { const p = fieldUnits(st, opp(c.ctrl), (u) => faceActive(u) && isPoisoned(u)).length > 0; return p ? { atk: 150 + (varActive(st, c.ctrl, 'Roger') ? 100 : 0) } : null; });
H['108'] = { battleMod(st, c, b) { if (b.att !== c.uid) return null; const t = C(st, b.tgt); return t && isPoisoned(t) ? { atk: 300 + (varActive(st, c.ctrl, 'Roger') ? 150 : 0) } : null; } };
const auraTo = (who, mod) => ({ aura(st, a, c) { return variantOf(D(c.id), who) ? mod : null; } });
H['110'] = auraTo('Alfredo', { def: 150 });
H['111'] = healInjured('Médico Celestial: cure um aliado ferido', 150, 'Alfredo', 250);
H['113'] = cond((st, c) => (c.pos === 'def' ? { def: 150 + (varActive(st, c.ctrl, 'Carlão') ? 100 : 0) } : null));
H['114'] = auraTo('Carlão', { def: 300 });
H['116'] = cond((st, c) => (st.players[c.ctrl].pv <= 3000 ? { atk: 150 + (varActive(st, c.ctrl, 'Keius') ? 100 : 0) } : null));
H['117'] = cond((st, c) => (st.players[c.ctrl].pv <= 3000 ? { atk: 300 + (varActive(st, c.ctrl, 'Keius') ? 100 : 0) } : null));
H['119'] = { battleMod(st, c, b) { if (b.att !== c.uid) return null; const t = C(st, b.tgt); return t && t.pos === 'def' ? { atk: 150 + (varActive(st, c.ctrl, 'Shagrat') ? 100 : 0) } : null; } };
H['120'] = { battleMod(st, c, b) { if (b.att !== c.uid) return null; const t = C(st, b.tgt); return t && t.pos === 'def' ? { atk: 300 + (varActive(st, c.ctrl, 'Shagrat') ? 100 : 0) } : null; } };
H['122'] = cond((st, c) => (anyEnemyFrost(st, c.ctrl) ? { def: 150 + (varActive(st, c.ctrl, 'Eirlys') ? 100 : 0) } : null));
H['123'] = cond((st, c) => (anyEnemyFrost(st, c.ctrl) ? { def: 300 + (varActive(st, c.ctrl, 'Eirlys') ? 100 : 0) } : null));
H['125'] = cond((st, c) => (varActive(st, c.ctrl, 'Mona') ? { atk: 100 } : null));
H['126'] = auraTo('Mona', { atk: 200 });
H['128'] = cond((st, c) => (varActive(st, c.ctrl, 'Zuleica') ? { atk: 200 } : null));
H['129'] = healInjured('Dama das Pétalas: cure um aliado ferido', 120, 'Zuleica', 200);
H['131'] = cond((st, c) => (otherCharInGrave(st, c) ? { atk: 150 + (inGrave(st, c.ctrl, 'Kaelthar') ? 100 : 0) } : null));
H['132'] = cond((st, c) => (otherCharInGrave(st, c) ? { atk: 250 + (inGrave(st, c.ctrl, 'Kaelthar') ? 150 : 0) } : null));
H['134'] = cond((st, c) => (varActive(st, c.ctrl, 'John') ? { atk: 200 } : null));
H['135'] = auraTo('John', { atk: 500 });
H['137'] = cond((st, c) => (c.pos === 'def' ? { def: 100 + (varActive(st, c.ctrl, 'Vael') ? 150 : 0) } : null));
H['138'] = auraTo('Vael', { def: 400 });
H['140'] = cond((st, c) => (varActive(st, c.ctrl, 'Janet') ? { atk: 100 } : null));
H['141'] = cond((st, c) => (c.pos === 'def' ? { def: 200 + (varActive(st, c.ctrl, 'Janet') ? 100 : 0) } : null));
H['143'] = cond((st, c) => (otherCharInGrave(st, c) ? { def: 150 + (inGrave(st, c.ctrl, 'Thiago') ? 100 : 0) } : null));
H['144'] = cond((st, c) => (otherCharInGrave(st, c) ? { def: 250 + (inGrave(st, c.ctrl, 'Thiago') ? 100 : 0) } : null));
H['146'] = cond((st, c) => (varActive(st, c.ctrl, 'Claude') ? { atk: 200 } : null));
H['147'] = healInjured('Cavaleiro Hemático: cure um aliado ferido', 100, 'Claude', 150);
H['149'] = cond((st, c) => (c.pos === 'def' ? { def: 150 + (varActive(st, c.ctrl, 'Dllong') ? 100 : 0) } : null));
H['150'] = cond((st, c) => (c.pos === 'def' ? { def: 200 + (varActive(st, c.ctrl, 'Dllong') ? 100 : 0) } : null));
// reforços puros (regra genérica de reforço; sem habilidade especial)
for (const id of ['106', '109', '112', '115', '118', '121', '124', '127', '130', '133', '136', '139', '142', '145', '148']) H[id] = H[id] || {};
// 125 e 140 têm bônus + reforço (bônus acima; reforço pelo campo 'reforco' do catálogo)

// tabela de VFX por personagem (usada pelo renderer)
export const VFX_BY_CHAR = {
  Roger: 'shadow', Alfredo: 'celestial', 'Carlão': 'forest', Keius: 'chaos', Shagrat: 'axe', Eirlys: 'ice', Mona: 'kick', Zuleica: 'petals',
  Kaelthar: 'ember', John: 'dragon', Vael: 'void', Janet: 'spin', Thiago: 'souls', Claude: 'blood', Dllong: 'quake',
  Neris: 'shadow', Seraphiel: 'celestial', Faelan: 'forest', Ravik: 'chaos', Gorvak: 'axe', Iskra: 'ice', Lina: 'kick', Akemi: 'petals',
  Azhren: 'ember', Rhazor: 'dragon', Noctis: 'void', Dara: 'spin', Morthen: 'souls', Vesper: 'blood', Torren: 'quake',
};

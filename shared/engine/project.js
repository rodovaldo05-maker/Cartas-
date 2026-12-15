// Visibilidade: projeção do estado por espectador. Nada oculto sai daqui.
// - project(st, viewer): visão para UI/rede (viewer = 0 | 1 | null para espectador público)
// - maskState(st, viewer): clone completo do estado com cartas desconhecidas trocadas por 'UNK'
//   e RNG re-semeado (usado pela IA para simular sem trapacear).
import { C, D, onField, stats, maxHpOf, isPhysicalDef, effNegated, CONFIG } from './core.js';
import { seedState } from './rng.js';

const PUBLIC_ZONES = ['grave', 'banished', 'eliminated', 'retiro'];

export function canSee(st, c, viewer) {
  if (!c) return false;
  if (PUBLIC_ZONES.includes(c.zone)) return true;
  const known = viewer !== null && viewer !== undefined && Array.isArray(c.knownBy) && c.knownBy.includes(viewer);
  if (onField(c)) return c.faceUp || (viewer !== null && c.ctrl === viewer) || known;
  if (c.zone === 'hand') return (viewer !== null && c.owner === viewer) || known;
  if (c.zone === 'deck') return known;
  return false;
}

const visOk = (vis, viewer) => vis === 'all' || (viewer !== null && viewer !== undefined && vis === viewer);

function statusView(s) {
  return { k: s.k, neg: !!s.neg, atk: s.atk ? Math.round(s.atk * (s.neg && s.purif ? s.int : 1)) : 0, def: s.def ? Math.round(s.def * (s.neg && s.purif ? s.int : 1)) : 0, atkPct: s.atkPct || 0, defPct: s.defPct || 0, exp: s.exp ?? null, int: s.int ?? 1, srcId: s.srcId || null, purif: s.purif !== false };
}

export function cardView(st, c, viewer) {
  const see = canSee(st, c, viewer);
  const base = { uid: c.uid, owner: c.owner, ctrl: c.ctrl, zone: c.zone, slot: c.slot, faceUp: !!c.faceUp, pos: c.pos };
  if (c.frozen) base.frozen = { fromDeck: !!c.frozen.fromDeck, credit: c.frozen.credit || 0 };
  if (!see) return { ...base, id: null, hidden: true };
  const d = D(c.id);
  const v = { ...base, id: c.id, token: !!c.token };
  if (onField(c) && isPhysicalDef(d)) {
    const s = stats(st, c);
    Object.assign(v, { atk: s.atk, def: s.def, hp: c.hp, maxHp: maxHpOf(st, c), baseAtk: d.atk ?? null, baseDef: d.def ?? null });
    v.st = c.st.map(statusView);
    v.eqs = [...c.eqs];
    v.negated = effNegated(st, c) && c.id !== 'UNK';
    if (c.crimson) v.crimson = true;
    if (c.servant) v.servant = true;
    if (c.cnt?.souls) v.souls = c.cnt.souls;
    if (c.cnt?.jdef) v.jdef = c.cnt.jdef;
    if (c.cnt?.risk) v.risk = c.cnt.risk;
    v.enterTurn = c.enterTurn;
    v.attacks = c.attacks || 0;
  }
  if (c.eqTo) v.eqTo = c.eqTo;
  if (c.zone === 'support') v.setTurn = c.setTurn ?? null;
  return v;
}

function fxView(f) {
  const out = { id: f.id, k: f.k, owner: f.owner ?? null, exp: f.exp ?? null, src: f.src || null, srcId: f.srcId || null };
  for (const k of ['player', 'slot', 'turn', 'target', 'due', 'left', 'intercepts', 'suspended', 'noAttackUntil', 'trapsUntil', 'onlyVaelTurn', 'int', 'marked', 'servants']) if (f[k] !== undefined) out[k] = f[k];
  return out;
}

export function project(st, viewer = null) {
  const P = st.players;
  const view = {
    v: st.v, catalogVersion: st.catalogVersion, mode: st.mode, format: st.format, rev: st.rev,
    turn: st.turn, active: st.active, first: st.first, phase: st.phase, viewer,
    result: st.result,
    players: P.map((pl, p) => ({
      name: pl.name, pv: pl.pv,
      deckCount: pl.deck.length, handCount: pl.hand.length,
      hand: pl.hand.map((u) => cardView(st, C(st, u), viewer)),
      combat: pl.combat.map((u) => (u ? cardView(st, C(st, u), viewer) : null)),
      support: pl.support.map((u) => (u ? cardView(st, C(st, u), viewer) : null)),
      grave: pl.grave.map((u) => cardView(st, C(st, u), viewer)),
      banished: pl.banished.map((u) => cardView(st, C(st, u), viewer)),
      eliminated: pl.eliminated.map((u) => cardView(st, C(st, u), viewer)),
      retiro: pl.retiro.map((u) => cardView(st, C(st, u), viewer)),
      deckKnown: viewer === p ? pl.deck.map((u) => C(st, u)).filter((c) => c.knownBy?.includes(viewer)).map((c) => ({ pos: pl.deck.indexOf(c.uid), id: c.id })) : [],
      marks: { ...pl.marks },
      normalUsed: pl.normalUsed, reinforceUsed: pl.reinforceUsed, attacksDeclared: pl.attacksDeclared,
      stats: { ...pl.stats },
    })),
    chain: st.chain.map((l) => ({ n: l.n, uid: l.uid, id: l.id, p: l.p, key: l.key, targets: (l.targets || []).filter((u) => typeof u !== 'string' || !st.cards[u] || canSee(st, C(st, u), viewer) || onField(C(st, u))), negated: !!l.negated })),
    battle: st.battle ? { att: st.battle.att, tgt: st.battle.tgt, n: st.battle.n } : null,
    fx: st.fx.filter((f) => f.k !== 'delayed').map(fxView),
    prompt: null, waiting: null,
    config: { handLimit: CONFIG.handLimit, maxEquips: CONFIG.maxEquipsPerBearer },
  };
  if (st.prompt) {
    if (viewer !== null && st.prompt.player === viewer) view.prompt = st.prompt;
    else view.waiting = { player: st.prompt.player, kind: st.prompt.kind };
  }
  return view;
}

export function filterLog(st, viewer, from = 0) {
  return st.log.filter((l) => l.n >= from && visOk(l.vis, viewer)).map(({ vis, ...r }) => r);
}

/** eventos visíveis ao espectador; remove ids de cartas que ele não pode ver */
export function filterEvents(events, viewer) {
  return events.filter((e) => visOk(e.vis, viewer)).map(({ vis, ...r }) => r);
}

/** clone mascarado: tudo que o espectador não conhece vira UNK; RNG re-semeado. */
export function maskState(st, viewer, seed = 'mask') {
  const m = JSON.parse(JSON.stringify(st));
  for (const c of Object.values(m.cards)) {
    if (!canSee(st, st.cards[c.uid], viewer)) {
      c.id = 'UNK'; c.st = c.st.filter((s) => s.neg); c.cnt = {}; c.flags = { ...c.flags };
      if (c.hp !== null && c.hp !== undefined) c.hp = D('UNK').hp;
    }
  }
  m.rng = seedState(seed + ':' + st.rev + ':' + st.turn);
  m.events = []; m.log = [];
  if (m.prompt && m.prompt.player !== viewer) {
    // opções da decisão adversária podem conter informação oculta
    m.prompt = { ...m.prompt, options: (m.prompt.options || []).map((o) => ({ v: o.v, uid: o.uid, label: '?' })) };
  }
  return m;
}

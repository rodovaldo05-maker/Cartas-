// Inteligência artificial do ECLIPSE.
// Regra de ouro: a IA só enxerga o que o jogador que ela controla enxergaria.
// Toda simulação acontece sobre maskState(st, p): cartas desconhecidas viram 'UNK' e o RNG é re-semeado.
import { legalActions, applyAction, maskState, D } from '../engine/index.js';
import { stats, isActiveUnit, rankIndex, C } from '../engine/core.js';

export const LEVELS = {
  iniciante: { label: 'Iniciante', noise: 0.45, simActions: false, simPrompts: false, reply: false, beam: 1, maxActions: 40 },
  normal: { label: 'Normal', noise: 0.22, simActions: true, simPrompts: false, reply: false, beam: 1, maxActions: 50 },
  dificil: { label: 'Difícil', noise: 0.03, simActions: true, simPrompts: true, reply: 2, beam: 1, maxActions: 60 },
  especialista: { label: 'Especialista', noise: 0, simActions: true, simPrompts: true, reply: 3, beam: 1, maxActions: 60 },
  mestre: { label: 'Mestre', noise: 0, simActions: true, simPrompts: true, reply: 4, beam: 1, maxActions: 70 },
  lendario: { label: 'Lendário', noise: 0, simActions: true, simPrompts: true, reply: 6, beam: 1, maxActions: 80 },
};

// Perfis por personagem: pesos de agressividade e preferência por recursos
export const PROFILES = {
  default: { aggro: 1, board: 1, hand: 1, pv: 1 },
  Roger: { aggro: 1.25, board: 0.95, hand: 1, pv: 1 },
  Alfredo: { aggro: 0.9, board: 1.1, hand: 1, pv: 1.15 },
  'Carlão': { aggro: 0.85, board: 1.2, hand: 1, pv: 1.1 },
  Keius: { aggro: 1.2, board: 1, hand: 1, pv: 0.85 },
  Shagrat: { aggro: 1.3, board: 1, hand: 0.9, pv: 0.95 },
  Eirlys: { aggro: 0.95, board: 1.15, hand: 1, pv: 1 },
  Mona: { aggro: 1.2, board: 1, hand: 1, pv: 1 },
  Zuleica: { aggro: 1, board: 1.05, hand: 1, pv: 1.1 },
  Kaelthar: { aggro: 1.05, board: 1, hand: 1.1, pv: 1 },
  John: { aggro: 1.25, board: 1, hand: 1, pv: 1 },
  Vael: { aggro: 1, board: 1.1, hand: 1.05, pv: 1 },
  Janet: { aggro: 1.1, board: 1, hand: 1, pv: 1 },
  Thiago: { aggro: 1, board: 1.1, hand: 1, pv: 1 },
  Claude: { aggro: 1.05, board: 1, hand: 1, pv: 1.1 },
  Dllong: { aggro: 0.9, board: 1.25, hand: 1, pv: 1 },
};

function mulberry(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const clone = (x) => JSON.parse(JSON.stringify(x));

// ---------------------------------------------------------------- avaliação
function unitValue(st, c) {
  if (c.id === 'UNK') return 1500;
  const d = D(c.id); if (!d) return 0;
  const s = stats(st, c);
  let v = (s.atk ?? 0) * 0.55 + (s.def ?? 0) * 0.3 + (c.hp ?? 0) * 0.35 + (d.nivel || 0) * 40;
  if (d.suprema) v += 900;
  if (c.servant) v *= 0.8;
  for (const st2 of c.st) if (st2.k === 'dpoison') v -= 250;
  if (!c.faceUp) v *= 0.95;
  return v;
}
export function evaluate(st, p, prof = PROFILES.default) {
  if (st.result) return st.result.winner === p ? 1e7 : st.result.winner === null ? 0 : -1e7;
  const me = st.players[p], op = st.players[1 - p];
  let s = 0;
  s += (me.pv - op.pv) * 0.9 * prof.pv;
  if (op.pv <= 2000) s += (2000 - op.pv) * 0.6 * prof.aggro;
  if (me.pv <= 2000) s -= (2000 - me.pv) * 0.6;
  for (const [pl, sign] of [[p, 1], [1 - p, -1]]) {
    const P = st.players[pl];
    for (const u of P.combat) if (u) { const c = st.cards[u]; if (c) s += sign * (c.frozen ? 150 : unitValue(st, c)) * prof.board; }
    for (const u of P.support) if (u) { const c = st.cards[u]; if (c) s += sign * (c.faceUp ? 250 : 380); }
    s += sign * P.hand.length * (sign > 0 ? 330 : 260) * prof.hand;
    // ameaças: unidades expostas a atacantes inimigos mais fortes
    const foe = st.players[1 - pl];
    let maxFoe = 0, sumFoe = 0;
    for (const u of foe.combat) if (u) { const c = st.cards[u]; if (c && !c.frozen && c.pos === 'atk' && c.faceUp) { const a = c.id === 'UNK' ? 1500 : (stats(st, c).atk ?? 0); maxFoe = Math.max(maxFoe, a); sumFoe += a; } }
    const w = st.active === pl ? 0.25 : 0.6; // quem joga a seguir ameaça mais
    let mine = 0;
    for (const u of P.combat) if (u) {
      const c = st.cards[u]; if (!c || c.frozen) continue; mine++;
      if (!c.faceUp || c.id === 'UNK') continue;
      const cs = stats(st, c);
      if (c.pos === 'atk' && (cs.atk ?? 0) < maxFoe) s -= sign * w * (maxFoe - (cs.atk ?? 0) + unitValue(st, c) * 0.5);
      if (c.pos === 'def' && cs.def < maxFoe) s -= sign * w * unitValue(st, c) * 0.4;
    }
    if (!mine) s -= sign * w * sumFoe * 0.8;
    if (P.deck.length < 4) s -= sign * (4 - P.deck.length) * 500;
    const m = P.marks; s += sign * ((m.vael + m.kael + m.eirlys + m.roger + m.shagrat + m.john + m.dllong + m.thiago + m.claude + m.mona + m.janet) * 120 + (m.keiusPv + m.zuleica) * 0.1);
  }
  return s;
}

// ---------------------------------------------------------------- política rápida (dentro das simulações)
function fastAnswer(st, pr, p) {
  if (pr.kind === 'respond') return { pass: true };
  if (pr.kind === 'yesno') return { yes: true };
  if (pr.kind === 'order') return { values: pr.options.map((o) => o.v) };
  if (pr.kind === 'select') {
    // para seleções, prefere alvos inimigos fortes quando o seletor é quem age; senão os primeiros
    const n = Math.max(pr.min ?? 1, Math.min(pr.max ?? 1, pr.min ?? 1));
    const scored = pr.options.map((o) => {
      const c = o.uid && st.cards[o.uid];
      let sc = 0;
      if (c && c.zone === 'combat') sc = (c.ctrl === p ? -1 : 1) * (c.id === 'UNK' ? 1500 : unitValue(st, c));
      else if (c && c.zone === 'support') sc = c.ctrl === p ? -300 : 300;
      else if (c && c.zone === 'hand') sc = -(D(c.id)?.pwr || 0) / 10;
      else if (c) sc = (D(c.id)?.pwr || 0) / 10;
      return { v: o.v, sc };
    }).sort((a, b) => b.sc - a.sc);
    return { values: scored.slice(0, n).map((x) => x.v) };
  }
  return { pass: true };
}
/** avança a simulação até o jogador p voltar a ter decisão livre (ou fim/limite) */
function rollout(sim, p, limit = 120) {
  let k = 0;
  while (!sim.result && sim.prompt && k++ < limit) {
    const pr = sim.prompt;
    const r = applyAction(sim, pr.player, { type: 'answer', promptId: pr.id, value: fastAnswer(sim, pr, pr.player) });
    if (!r.ok) {
      const alt = pr.kind === 'respond' ? { pass: true } : pr.cancelable ? { cancel: true } : null;
      if (!alt || !applyAction(sim, pr.player, { type: 'answer', promptId: pr.id, value: alt }).ok) break;
    }
  }
  return sim;
}
function tryApply(sim, p, a) {
  try { const r = applyAction(sim, p, a); return r.ok; } catch (e) { return false; }
}

// turno do oponente simulado de forma gulosa (para níveis altos)
function opponentReply(sim, me, prof, budget = 14) {
  const op = 1 - me;
  let n = 0;
  while (!sim.result && sim.active === op && n++ < budget) {
    if (sim.prompt) { rollout(sim, me); continue; }
    const acts = legalActions(sim, op).filter((a) => a.type !== 'surrender');
    let best = null, bestV = -Infinity;
    for (const a of acts) {
      const s2 = clone(sim);
      if (!tryApply(s2, op, a)) continue;
      rollout(s2, op);
      const v = a.type === 'endTurn' ? evaluate(s2, op) - 50 : evaluate(s2, op);
      if (v > bestV) { bestV = v; best = a; }
    }
    if (!best) break;
    tryApply(sim, op, best); rollout(sim, op);
    if (best.type === 'endTurn') break;
  }
  return sim;
}

// completa o turno do jogador p com escolhas gulosas de 1 passo
function finishTurn(sim, p, prof, budget = 12) {
  let n = 0;
  while (!sim.result && sim.active === p && n++ < budget) {
    if (sim.prompt) { rollout(sim, p); if (sim.prompt) break; continue; }
    const acts = legalActions(sim, p).filter((a) => a.type !== 'surrender' && a.type !== 'changePos');
    let best = null, bestV = -Infinity;
    for (const a of acts) {
      const s2 = clone(sim);
      if (!tryApply(s2, p, a)) continue;
      rollout(s2, p);
      const v = evaluate(s2, p, prof) - (a.type === 'endTurn' ? 60 : 0);
      if (v > bestV) { bestV = v; best = a; }
    }
    if (!best) break;
    tryApply(sim, p, best); rollout(sim, p);
    if (best.type === 'endTurn') break;
  }
  if (!sim.result && sim.active === p && !sim.prompt) { const e = legalActions(sim, p).find((a) => a.type === 'endTurn'); if (e) { tryApply(sim, p, e); rollout(sim, p); } }
  return sim;
}

// ---------------------------------------------------------------- decisões
export class EclipseAI {
  constructor({ level = 'normal', seed = 1, character = null } = {}) {
    this.cfg = LEVELS[level] || LEVELS.normal;
    this.level = level;
    this.R = mulberry(typeof seed === 'number' ? seed : String(seed).split('').reduce((a, ch) => a * 31 + ch.charCodeAt(0) | 0, 7));
    this.prof = PROFILES[character] || PROFILES.default;
    this.turnActs = 0; this.turnSeen = -1;
  }

  /** escolhe a próxima ação para o jogador p a partir do estado REAL (mascarado internamente) */
  decide(st, p) {
    if (st.result) return null;
    if (st.prompt) return st.prompt.player === p ? { type: 'answer', promptId: st.prompt.id, value: this.answer(st, p) } : null;
    if (st.active !== p) return null;
    if (this.turnSeen !== st.turn) { this.turnSeen = st.turn; this.turnActs = 0; }
    const acts = legalActions(st, p).filter((a) => a.type !== 'surrender');
    if (!acts.length) return null;
    if (++this.turnActs > this.cfg.maxActions) return acts.find((a) => a.type === 'endTurn') || acts[0];
    if (this.R() < this.cfg.noise) {
      const pool = acts.filter((a) => a.type !== 'endTurn' || this.R() < 0.2);
      return pool[Math.floor(this.R() * pool.length)] || acts[0];
    }
    if (!this.cfg.simActions) return this.heuristicPick(st, p, acts);
    const masked = maskState(st, p, 'ai' + this.level);
    const scored = [];
    for (const a of acts) {
      const sim = clone(masked);
      if (!tryApply(sim, p, a)) continue;
      rollout(sim, p);
      let v = evaluate(sim, p, this.prof);
      if (a.type === 'nextPhase' && a.to === 'end') v -= 30;
      if (a.type === 'endTurn') v -= 60; // prefere esgotar ações úteis antes de encerrar
      if (a.type === 'changePos') v -= 40;
      scored.push({ a, v, sim });
    }
    if (!scored.length) return acts[0];
    scored.sort((x, y) => y.v - x.v);
    // níveis altos: completa o próprio turno de forma gulosa e simula a resposta do oponente
    if (this.cfg.reply) {
      for (const x of scored.slice(0, this.cfg.reply)) {
        const s2 = clone(x.sim);
        finishTurn(s2, p, this.prof);
        opponentReply(s2, p, this.prof);
        x.v2 = evaluate(s2, p, this.prof);
      }
      const ref = scored.slice(0, this.cfg.reply);
      ref.sort((x, y) => y.v2 - x.v2);
      return ref[0].a;
    }
    return scored[0].a;
  }

  heuristicPick(st, p, acts) {
    const order = ['ascend', 'summon', 'activate', 'attack', 'reinforce', 'spsummon', 'setST', 'set', 'nextPhase', 'endTurn'];
    const pick = (t) => acts.filter((a) => a.type === t);
    for (const t of order) {
      const list = pick(t);
      if (!list.length) continue;
      if (t === 'attack') {
        // ataca o alvo mais fraco que consegue destruir
        let best = null, bv = -Infinity;
        for (const a of list) {
          const att = C(st, a.uid); const A = stats(st, att).atk ?? 0;
          if (a.target === 'direct') return a;
          const t2 = C(st, a.target);
          if (!t2.faceUp) { if (A >= 1800 && bv < 0) { best = a; bv = 0; } continue; }
          const s2 = stats(st, t2); const T = t2.pos === 'def' ? s2.def : s2.atk;
          const v = A > T ? 2000 - T : A - T;
          if (v > bv) { bv = v; best = a; }
        }
        if (best && bv >= 0) return best;
        continue;
      }
      if (t === 'summon') return list.find((a) => a.pos === 'atk') || list[0];
      if (t === 'nextPhase') return list[0];
      return list[Math.floor(this.R() * list.length)];
    }
    return acts.find((a) => a.type === 'endTurn') || acts[0];
  }

  answer(st, p) {
    const pr = st.prompt;
    if (!this.cfg.simPrompts) {
      if (pr.kind === 'respond') {
        // níveis baixos respondem às vezes com a primeira opção
        if (pr.options.length && this.R() < 0.35) return { v: pr.options[0].v };
        return { pass: true };
      }
      return fastAnswer(st, pr, p);
    }
    const masked = maskState(st, p, 'aiP' + this.level);
    const cands = [];
    if (pr.kind === 'respond') { cands.push({ pass: true }); for (const o of pr.options) cands.push({ v: o.v }); }
    else if (pr.kind === 'yesno') { cands.push({ yes: true }, { yes: false }); }
    else if (pr.kind === 'order') { cands.push({ values: pr.options.map((o) => o.v) }); if (pr.options.length === 2) cands.push({ values: pr.options.map((o) => o.v).reverse() }); }
    else if (pr.kind === 'select') {
      const vals = pr.options.map((o) => o.v);
      const min = pr.min ?? 1, max = Math.min(pr.max ?? 1, vals.length);
      const combos = [];
      const rec = (start, cur) => {
        if (combos.length > 40) return;
        if (cur.length >= min && cur.length <= max) combos.push([...cur]);
        if (cur.length === max) return;
        for (let i = start; i < vals.length; i++) { cur.push(vals[i]); rec(i + 1, cur); cur.pop(); }
      };
      rec(0, []);
      for (const c of combos) cands.push({ values: c });
      if (!cands.length) cands.push(fastAnswer(st, pr, p));
    }
    let best = cands[0], bv = -Infinity;
    for (const ans of cands) {
      const sim = clone(masked);
      const r = (() => { try { return applyAction(sim, p, { type: 'answer', promptId: pr.id, value: ans }); } catch (e) { return { ok: false }; } })();
      if (!r.ok) continue;
      rollout(sim, p);
      let v = evaluate(sim, p, this.prof);
      if (ans.pass) v += 25; // leve preferência por guardar recursos
      if (v > bv) { bv = v; best = ans; }
    }
    return best;
  }
}

/** executa uma decisão da IA; retorna a ação aplicada (para métricas) ou false se não houve ação */
export function aiStep(ai, st, p) {
  const a = ai.decide(st, p);
  if (!a) return false;
  const r = applyAction(st, p, a);
  if (!r.ok) {
    // fallback seguro: nunca travar o duelo
    if (st.prompt && st.prompt.player === p) {
      const pr = st.prompt;
      const alt = pr.kind === 'respond' ? { pass: true } : pr.kind === 'yesno' ? { yes: false } : fastAnswer(st, pr, p);
      const fa = { type: 'answer', promptId: pr.id, value: alt };
      return applyAction(st, p, fa).ok ? fa : false;
    }
    const end = legalActions(st, p).find((x) => x.type === 'endTurn');
    return end && applyAction(st, p, end).ok ? end : false;
  }
  return a;
}
export { rankIndex, isActiveUnit };

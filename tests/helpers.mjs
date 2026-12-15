// Utilitários de teste: montam cenários diretamente no estado do motor.
import { createDuel, legalActions, applyAction, decks } from '../shared/engine/index.js';
import { newInstance, moveCard, C, run } from '../shared/engine/core.js';

export const deckOf = (id) => decks.decks.find((d) => d.id === id).cards;

/** duelo no turno 3, fase principal 1 do jogador 0, campos vazios */
export function scenario({ seed = 't', format = 'supremo' } = {}) {
  const st = createDuel({ decks: [deckOf('oficial_roger'), deckOf('oficial_carlao')], names: ['P0', 'P1'], seed, first: 0, format });
  st.turn = 3; st.active = 0; st.phase = 'main1';
  return st;
}

export function place(st, p, id, { zone = 'combat', pos = 'atk', faceUp = true, old = true, slot } = {}) {
  const uid = newInstance(st, id, p);
  moveCard(st, uid, zone, { faceUp, pos, ctrl: p, slot });
  const c = C(st, uid);
  if (old) c.enterTurn = st.turn - 2;
  if (zone === 'support') c.setTurn = st.turn - 1;
  return c;
}
export function toZone(st, p, id, zone) {
  const uid = newInstance(st, id, p);
  const c = C(st, uid);
  c.zone = null;
  st.players[p][zone].push(uid); c.zone = zone; c.faceUp = zone !== 'hand' && zone !== 'deck';
  return c;
}

export function legal(st, p) { return legalActions(st, p); }
export function find(st, p, f) { return legalActions(st, p).find(f); }
export function act(st, p, f) {
  const a = typeof f === 'function' ? find(st, p, f) : f;
  if (!a) throw new Error('ação não encontrada; legais: ' + JSON.stringify(legalActions(st, p).map((x) => [x.type, x.uid, x.key, x.target])));
  const r = applyAction(st, p, a);
  if (!r.ok) throw new Error('rejeitada: ' + r.error);
  return r;
}
export function answer(st, value) {
  const pr = st.prompt;
  if (!pr) throw new Error('sem prompt');
  const r = applyAction(st, pr.player, { type: 'answer', promptId: pr.id, value });
  if (!r.ok) throw new Error('resposta rejeitada: ' + r.error + ' ' + JSON.stringify(pr).slice(0, 400));
  return r;
}
/** passa janelas de resposta (e opcionalmente responde sim/não com `yes`) até não haver prompt */
export function settle(st, { yes = false, max = 50 } = {}) {
  while (st.prompt && max-- > 0) {
    const pr = st.prompt;
    if (pr.kind === 'respond') answer(st, { pass: true });
    else if (pr.kind === 'yesno') answer(st, { yes });
    else if (pr.kind === 'select') answer(st, { values: pr.options.slice(0, pr.min ?? 1).map((o) => o.v) });
    else if (pr.kind === 'order') answer(st, { values: pr.options.map((o) => o.v) });
    else break;
  }
}
export function goBattle(st) { act(st, st.active, (a) => a.type === 'nextPhase' && a.to === 'battle'); settle(st); }
export function endTurn(st) { act(st, st.active, (a) => a.type === 'endTurn'); settle(st); }
export { C, run };

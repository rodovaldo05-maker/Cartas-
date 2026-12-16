// Métricas de duelo (sem rede): usadas na simulação IA × IA (scripts/duel-metrics.mjs) e na telemetria local do
// cliente offline (fica só no aparelho). Definições:
// - ação real: invocar, colocar, posicionar, ativar (inclusive em resposta), atacar, mudar posição, ascender, reforço;
// - turno sem ação: turno em que o jogador ativo não fez nenhuma ação real;
// - combo: turno com 3 ou mais ações reais do jogador ativo, sendo ao menos 1 ativação;
// - tempo ocioso (só no cliente): a parte de cada espera por decisão do jogador humano que passa de 20 s.
const REAL = new Set(['summon', 'set', 'setST', 'activate', 'attack', 'changePos', 'ascend', 'reinforce', 'spsummon']);
export const IDLE_AFTER_MS = 20000;

export function newMetrics() {
  return { turns: 0, actions: [0, 0], noActionTurns: [0, 0], playedTurns: [0, 0], combos: [0, 0], ascensions: [0, 0], activations: [0, 0], attacks: [0, 0],
    surrender: null, result: null, endTurn: null, _turn: null, _active: null, _cur: null };
}
function closeTurn(m) {
  const c = m._cur; if (!c) return;
  m.playedTurns[c.p]++;
  if (c.real === 0) m.noActionTurns[c.p]++;
  if (c.real >= 3 && c.acts >= 1) m.combos[c.p]++;
  m._cur = null;
}
/** chamar depois de aplicar cada ação com sucesso */
export function trackAction(m, st, p, a) {
  if (m._turn === null) { m._turn = st.turn; m._active = st.active; m._cur = { p: st.active, real: 0, acts: 0 }; }
  const isReal = REAL.has(a.type) || (a.type === 'answer' && a.value && a.value.v);
  if (isReal) {
    m.actions[p]++;
    if (m._cur && m._cur.p === p) { m._cur.real++; if (a.type === 'activate' || a.type === 'answer') m._cur.acts++; }
    if (a.type === 'activate' || a.type === 'answer') m.activations[p]++;
    if (a.type === 'attack') m.attacks[p]++;
    if (a.type === 'ascend') m.ascensions[p]++;
  }
  if (a.type === 'surrender') m.surrender = p;
  if (st.turn !== m._turn) { closeTurn(m); m.turns += st.turn - m._turn; m._turn = st.turn; m._active = st.active; m._cur = { p: st.active, real: 0, acts: 0 }; }
  if (st.result && m.result === null) { closeTurn(m); m.result = { winner: st.result.winner ?? null, reason: st.result.reason || null }; m.endTurn = st.turn; }
}
export function summary(m) {
  const { _turn, _active, _cur, ...pub } = m;
  return pub;
}

// Simulação IA × IA do formato oficial para medir ritmo: turnos por duelo, turnos sem ação, combos, Ascensões.
// Uso: node scripts/duel-metrics.mjs [duelos=30] [nivel=normal] [formato=supremo|rapido]
// Não mede tempo humano: a duração real só vem da telemetria local do cliente (Recordes → Métricas).
import { createDuel, decks, applyAction } from '../shared/engine/index.js';
import { EclipseAI } from '../shared/ai/ai.js';
import { newMetrics, trackAction, summary } from '../shared/metrics.js';
import { legalActions } from '../shared/engine/index.js';

export function simulate({ deckA, deckB, level = 'normal', seed = 1, maxTurns = 120, format }) {
  const d = (id) => decks.decks.find((x) => x.id === id);
  const st = createDuel({ decks: [d(deckA).cards, d(deckB).cards], names: [deckA, deckB], seed: 'm' + seed, format: format || d(deckA).format });
  const ais = [new EclipseAI({ level, seed }), new EclipseAI({ level, seed: seed + 77 })];
  const m = newMetrics(); let guard = 0;
  while (!st.result && st.turn <= maxTurns && guard++ < 30000) {
    const p = st.prompt ? st.prompt.player : st.active;
    let a = ais[p].decide(st, p);
    let r = a ? applyAction(st, p, a) : { ok: false };
    if (!r.ok) { // mesma salvaguarda do aiStep, mas registrando a ação aplicada
      const pr = st.prompt;
      a = pr && pr.player === p ? { type: 'answer', promptId: pr.id, value: pr.kind === 'respond' ? { pass: true } : pr.kind === 'yesno' ? { yes: false } : { values: pr.options.slice(0, pr.min ?? 1).map((o) => o.v) } } : legalActions(st, p).find((x) => x.type === 'endTurn');
      if (!a) break; r = applyAction(st, p, a); if (!r.ok) break;
    }
    trackAction(m, st, p, a);
  }
  const s = summary(m);
  s.limit = !st.result; s.pvLeft = st.players.map((x) => x.pv); s.turn = st.turn;
  return s;
}

const q = (arr, f) => { const s = [...arr].sort((a, b) => a - b); return s[Math.min(s.length - 1, Math.floor(f * s.length))]; };
if (process.argv[1].endsWith('duel-metrics.mjs')) {
  const n = Number(process.argv[2] || 30), level = process.argv[3] || 'normal', fmt = process.argv[4] || 'supremo';
  const sfx = fmt === 'rapido' ? '_rapido' : '';
  const pairs = [['oficial_roger', 'oficial_carlao'], ['oficial_alfredo', 'oficial_roger'], ['oficial_carlao', 'oficial_alfredo']];
  const rows = []; const t0 = Date.now();
  for (let i = 0; i < n; i++) { const [a, b] = pairs[i % 3]; rows.push(simulate({ deckA: (i % 2 ? b : a) + sfx, deckB: (i % 2 ? a : b) + sfx, level, seed: i + 1, format: fmt })); }
  const turns = rows.map((r) => r.endTurn ?? r.turn);
  const played = rows.reduce((s, r) => s + r.playedTurns[0] + r.playedTurns[1], 0);
  const idle = rows.reduce((s, r) => s + r.noActionTurns[0] + r.noActionTurns[1], 0);
  const sum = (k) => rows.reduce((s, r) => s + r[k][0] + r[k][1], 0) / rows.length;
  const reasons = {}; for (const r of rows) { const k = r.limit ? 'limite de turnos' : r.result?.reason || '?'; reasons[k] = (reasons[k] || 0) + 1; }
  const out = {
    duelos: n, nivelIA: level, formato: fmt === 'rapido' ? 'rápido experimental (4000 PV, 30 cartas)' : 'oficial Supremo (8000 PV, baralhos oficiais de 40)',
    turnosMediana: q(turns, 0.5), turnosP10: q(turns, 0.1), turnosP90: q(turns, 0.9), turnosMedia: +(turns.reduce((a, b) => a + b, 0) / n).toFixed(1),
    pctTurnosSemAcao: +(100 * idle / played).toFixed(1), combosPorDuelo: +sum('combos').toFixed(2), ascensoesPorDuelo: +sum('ascensions').toFixed(2),
    ativacoesPorDuelo: +sum('activations').toFixed(1), ataquesPorDuelo: +sum('attacks').toFixed(1), desistencias: rows.filter((r) => r.surrender !== null).length,
    fim: reasons, ms: Date.now() - t0,
  };
  console.log(JSON.stringify(out, null, 2));
}

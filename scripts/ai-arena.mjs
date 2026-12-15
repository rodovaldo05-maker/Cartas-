// Partidas IA × IA para medir força relativa e desempenho dos níveis.
import { createDuel, decks } from '../shared/engine/index.js';
import { EclipseAI, aiStep } from '../shared/ai/ai.js';

export function aiDuel(levelA, levelB, seed, { deckA = 'oficial_roger', deckB = 'oficial_carlao', maxTurns = 120 } = {}) {
  const d = (id) => decks.decks.find((x) => x.id === id);
  const st = createDuel({ decks: [d(deckA).cards, d(deckB).cards], names: [levelA, levelB], seed: 's' + seed, format: d(deckA).format });
  const ais = [new EclipseAI({ level: levelA, seed }), new EclipseAI({ level: levelB, seed: seed + 99 })];
  let guard = 0; const t0 = Date.now(); let decisions = 0;
  while (!st.result && st.turn <= maxTurns && guard++ < 20000) {
    const p = st.prompt ? st.prompt.player : st.active;
    decisions++;
    if (!aiStep(ais[p], st, p)) break;
  }
  return { st, ms: Date.now() - t0, decisions };
}

if (process.argv[1].endsWith('ai-arena.mjs')) {
  const [a = 'dificil', b = 'iniciante', n = '6'] = process.argv.slice(2);
  const w = { [a]: 0, [b]: 0, nenhum: 0 }; let ms = 0, dec = 0;
  for (let i = 0; i < Number(n); i++) {
    // alterna assento e baralhos de forma independente para não confundir nível com força do baralho
    const swap = i % 2 === 1; const deckSwap = Math.floor(i / 2) % 2 === 1;
    const pairs = [['oficial_roger', 'oficial_carlao'], ['oficial_alfredo', 'oficial_roger'], ['oficial_carlao', 'oficial_alfredo']];
    const [d0, d1] = pairs[Math.floor(i / 4) % 3];
    const r = aiDuel(swap ? b : a, swap ? a : b, i + 1, { deckA: deckSwap ? d1 : d0, deckB: deckSwap ? d0 : d1 });
    ms += r.ms; dec += r.decisions;
    const win = r.st.result?.winner;
    const name = win === null || win === undefined ? 'nenhum' : r.st.players[win].name;
    w[name] = (w[name] || 0) + 1;
    console.log(`partida ${i + 1}: vencedor ${name} (turno ${r.st.turn}, ${r.ms} ms, ${r.decisions} decisões)`);
  }
  console.log(w, `média ${(ms / dec).toFixed(1)} ms/decisão`);
}

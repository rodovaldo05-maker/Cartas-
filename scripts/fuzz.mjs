// Simulador de partidas aleatórias (fuzz) para detectar travamentos e exceções no motor.
import { createDuel, legalActions, applyAction, decks, catalog, project, maskState } from '../shared/engine/index.js';

function mulberry(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

export function randomAnswer(pr, R) {
  const pick = (arr) => arr[Math.floor(R() * arr.length)];
  if (pr.kind === 'yesno') return { yes: R() < 0.6 };
  if (pr.kind === 'respond') return R() < 0.5 ? { pass: true } : { v: pick(pr.options).v };
  if (pr.kind === 'order') { const v = pr.options.map((o) => o.v).sort(() => R() - 0.5); return { values: v }; }
  if (pr.kind === 'select') {
    if (pr.cancelable && R() < 0.05) return { cancel: true };
    const opts = pr.options.map((o) => o.v).sort(() => R() - 0.5);
    const min = pr.min ?? 1, max = Math.min(pr.max ?? 1, opts.length);
    const n = min + Math.floor(R() * (max - min + 1));
    return { values: opts.slice(0, n) };
  }
  throw new Error('prompt desconhecido ' + pr.kind);
}

export function randomDeck(R, focus = null) {
  const ids = catalog.cards.map((c) => c.id);
  const cards = {}; let n = 0; let sup = 0;
  const pool = focus ? ids.filter((id) => focus.includes(catalog.cards.find((c) => c.id === id).personagem_id) || Number(id) >= 46 && Number(id) <= 90) : ids;
  while (n < 40) {
    const id = pool[Math.floor(R() * pool.length)];
    const isSup = Number(id) >= 91 && Number(id) <= 105;
    if (isSup && (cards[id] || sup >= 3)) continue;
    if ((cards[id] || 0) >= 3) continue;
    cards[id] = (cards[id] || 0) + 1; n++; if (isSup) sup++;
  }
  return { cards, format: 'supremo', id: 'random' };
}
const CHARS = ['Roger', 'Alfredo', 'Carlão', 'Keius', 'Shagrat', 'Eirlys', 'Mona', 'Zuleica', 'Kaelthar', 'John', 'Vael', 'Janet', 'Thiago', 'Claude', 'Dllong'];
const SEC = { Roger: 'Neris', Alfredo: 'Seraphiel', 'Carlão': 'Faelan', Keius: 'Ravik', Shagrat: 'Gorvak', Eirlys: 'Iskra', Mona: 'Lina', Zuleica: 'Akemi', Kaelthar: 'Azhren', John: 'Rhazor', Vael: 'Noctis', Janet: 'Dara', Thiago: 'Morthen', Claude: 'Vesper', Dllong: 'Torren' };

export function playRandom(seed, { maxSteps = 6000, deckA, deckB, format, checkMask = false } = {}) {
  const R = mulberry(seed);
  const list = decks.decks.filter((d) => !format || d.format === format);
  const mk = () => { if (R() < 0.6) { const ch = CHARS[Math.floor(R() * 15)]; return randomDeck(R, [ch, SEC[ch]]); } return null; };
  const da = deckA || mk() || list[Math.floor(R() * list.length)];
  const db = deckB || (da.format === 'supremo' && mk()) || list.filter((d) => d.format === da.format)[Math.floor(R() * 3)];
  const st = createDuel({ decks: [da.cards, db.cards], names: ['A', 'B'], seed: 'f' + seed, format: da.format });
  let steps = 0;
  while (!st.result && steps++ < maxSteps) {
    if (st.turn > 300) break;
    const p = st.prompt ? st.prompt.player : st.active;
    if (checkMask && steps % 25 === 0) { project(st, 0); project(st, 1); maskState(st, 0); }
    const legal = legalActions(st, p);
    let act;
    if (st.prompt) act = { type: 'answer', promptId: st.prompt.id, value: randomAnswer(st.prompt, R) };
    else {
      const non = legal.filter((a) => a.type !== 'surrender');
      const weights = non.map((a) => (a.type === 'endTurn' ? 0.3 : a.type === 'nextPhase' ? 1 : a.type === 'attack' ? 6 : 3));
      let r = R() * weights.reduce((x, y) => x + y, 0), i = 0;
      while (r > weights[i]) { r -= weights[i]; i++; }
      act = non[Math.min(i, non.length - 1)];
    }
    const res = applyAction(st, p, act);
    if (!res.ok && act.type !== 'answer') throw new Error(`ação legal rejeitada: ${JSON.stringify(act)} → ${res.error}`);
    if (!res.ok && act.type === 'answer' && !act.value.cancel) {
      // resposta inválida gerada pelo fuzz: tenta passar/cancelar
      const pr = st.prompt;
      const alt = pr.kind === 'respond' ? { pass: true } : pr.cancelable ? { cancel: true } : null;
      if (!alt) throw new Error(`resposta rejeitada sem alternativa: ${res.error} ${JSON.stringify(pr).slice(0, 300)}`);
      applyAction(st, p, { type: 'answer', promptId: pr.id, value: alt });
    }
  }
  return st;
}

if (process.argv[1] && process.argv[1].endsWith('fuzz.mjs')) {
  const N = Number(process.argv[2] || 200);
  const start = Number(process.argv[3] || 1);
  let fin = 0, turns = 0; const reasons = {};
  for (let s = start; s < start + N; s++) {
    try {
      const st = playRandom(s, { checkMask: true });
      if (st.result) { fin++; reasons[st.result.reason] = (reasons[st.result.reason] || 0) + 1; }
      turns += st.turn;
    } catch (e) { console.error('SEED', s, e.stack.split('\n').slice(0, 6).join('\n')); process.exitCode = 1; }
  }
  console.log(`partidas: ${N}, concluídas: ${fin}, turnos médios: ${(turns / N).toFixed(1)}`, reasons);
}

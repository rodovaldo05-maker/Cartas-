// Baralhos do formato rápido EXPERIMENTAL (30 cartas), derivados dos baralhos oficiais Supremo por regra fixa:
// enquanto houver mais de 30 cartas, retira 1 cópia da carta com mais cópias, preferindo cartas que não são do
// personagem principal do baralho e nunca retirando a última cópia de uma Suprema; empate → maior ID.
// Os baralhos oficiais de 40 cartas não mudam.
import catalog from './catalog.js';

const DEF = Object.fromEntries(catalog.cards.map((c) => [c.id, c]));
function mainChar(cards) {
  const cnt = {};
  for (const [id, n] of Object.entries(cards)) { const p = DEF[id]?.personagem_id; if (p) cnt[p] = (cnt[p] || 0) + n; }
  return Object.entries(cnt).sort((a, b) => b[1] - a[1])[0]?.[0] || null;
}
export function shrinkDeck(cards, size = 30) {
  const out = { ...cards }; const hero = mainChar(cards);
  let total = Object.values(out).reduce((a, b) => a + b, 0);
  while (total > size) {
    const cand = Object.entries(out).filter(([id, n]) => n > 0 && !(DEF[id]?.suprema && n <= 1));
    cand.sort(([ia, na], [ib, nb]) => nb - na || ((DEF[ia]?.personagem_id === hero) - (DEF[ib]?.personagem_id === hero)) || (ib > ia ? 1 : -1));
    const [id] = cand[0]; out[id]--; if (!out[id]) delete out[id]; total--;
  }
  return out;
}
export function quickDecks(official) {
  return official.filter((d) => d.format === 'supremo').map((d) => ({ ...d, id: d.id + '_rapido', name: d.name + ' • Rápido', format: 'rapido', size: 30, cards: shrinkDeck(d.cards, 30), experimental: true }));
}

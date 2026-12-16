// API pública do motor ECLIPSE (mesma lógica no cliente offline e no servidor).
import './cards.js';
import { createDuel as _create, D, DEFS, CONFIG, RULES_VERSION, CATALOG_VERSION, run } from './core.js';
import { legalActions, applyAction, keyOf, blockReasons } from './actions.js';
import { project, filterLog, filterEvents, maskState, canSee, cardView } from './project.js';
import catalog from '../catalog.js';
import officialDecks from '../decks.js';
import { FORMAT_RULES, formatRules } from './config.js';
import { quickDecks } from '../quick-decks.js';

// baralhos oficiais + versões de 30 cartas do formato rápido experimental (derivadas por regra fixa)
const decks = { ...officialDecks, decks: [...officialDecks.decks, ...quickDecks(officialDecks.decks)] };

export { FORMAT_RULES, formatRules, blockReasons, legalActions, applyAction, keyOf, project, filterLog, filterEvents, maskState, canSee, cardView, D, DEFS, CONFIG, RULES_VERSION, CATALOG_VERSION, catalog, decks, run };

const SUPREME_RANGE = (id) => Number(id) >= 91 && Number(id) <= 105;

/** valida baralho {id: n}; retorna lista de erros (vazia = válido) */
export function validateDeck(cards, format = 'supremo') {
  const errs = [];
  if (!cards || typeof cards !== 'object') return ['baralho inválido'];
  let total = 0; const supremes = [];
  for (const [id, n] of Object.entries(cards)) {
    const d = DEFS[id];
    if (!d || d.token || d.hidden || !/^\d{3}$/.test(id)) { errs.push(`carta inexistente: ${id}`); continue; }
    if (!Number.isInteger(n) || n < 0) { errs.push(`quantidade inválida para ${id}`); continue; }
    if (n === 0) continue;
    total += n;
    if (n > CONFIG.maxCopies) errs.push(`${d.nome_completo}: máximo ${CONFIG.maxCopies} cópias`);
    if (d.suprema || SUPREME_RANGE(id)) {
      if (!formatRules(format).supremes) errs.push(`${d.nome_completo}: Supremas não são permitidas no formato Clássico`);
      if (n > CONFIG.supremeCopies) errs.push(`${d.nome_completo}: máximo ${CONFIG.supremeCopies} cópia de cada Suprema`);
      supremes.push(id);
    }
  }
  const FR = formatRules(format);
  if (FR.deckMin === FR.deckMax && total !== FR.deckMin) errs.push(`o formato ${FR.label} usa exatamente ${FR.deckMin} cartas (atual ${total})`);
  else if (total < FR.deckMin) errs.push(`mínimo de ${FR.deckMin} cartas (atual ${total})`);
  else if (total > FR.deckMax) errs.push(`máximo de ${FR.deckMax} cartas (atual ${total})`);
  if (supremes.length > CONFIG.maxSupremesDistinct) errs.push(`máximo de ${CONFIG.maxSupremesDistinct} Supremas distintas`);
  return errs;
}

export function createDuel(opts) {
  for (const p of [0, 1]) {
    const e = validateDeck(opts.decks[p], opts.format || 'supremo');
    if (e.length && !opts.skipValidation) throw new Error(`Baralho ${p + 1} inválido: ${e.join('; ')}`);
  }
  return _create(opts);
}

/** visão completa para um jogador: estado projetado + ações legais */
export function viewFor(st, p) {
  const v = project(st, p);
  v.legal = p === null ? [] : legalActions(st, p);
  v.blocked = p === null ? {} : blockReasons(st, p, v.legal);
  return v;
}

/** consome eventos pendentes, já filtrados por espectador */
export function drainEvents(st) {
  const evs = st.events; st.events = [];
  return evs;
}

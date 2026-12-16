// ECLIPSE — Duelo dos Naipes: aplicativo do cliente (menus, coleção, baralhos, configurações e duelo offline).
import { catalog, decks as officialDecks, validateDeck, D, CONFIG, RULES_VERSION, CATALOG_VERSION, formatRules } from '../../shared/engine/index.js';
import { LEVELS } from '../../shared/ai/ai.js';
import { renderCard, cardDetailHTML, ASSET, importedArt, CAT_LABEL } from './cards.js';
import { h, esc, toast, modal, confirmDialog, download, pickFile } from './ui.js';
import { settings, deckStore, localRecords, duelMetrics, saveArt, loadArts, deleteArt } from './store.js';
import { sfx, music, applyVolumes } from './audio.js';
import { startBackground } from './fx.js';
import { Arena } from './arena.js';
import { LocalDuel } from './local.js';
import { startTutorial, LessonDuel, mountLesson, LESSONS } from './tutorial.js';

const app = document.getElementById('app');
export const APP = { go, app };
const CHARS = ['Roger', 'Alfredo', 'Carlão', 'Keius', 'Shagrat', 'Eirlys', 'Mona', 'Zuleica', 'Kaelthar', 'John', 'Vael', 'Janet', 'Thiago', 'Claude', 'Dllong'];

function applyBodySettings() {
  document.body.classList.toggle('reduced-motion', !!settings.get('reducedMotion'));
  document.body.classList.toggle('high-contrast', !!settings.get('highContrast'));
  document.documentElement.style.setProperty('--text-scale', settings.get('textScale') || 1);
}
document.addEventListener('settings', applyBodySettings);

let current = null;
function go(name, arg) {
  if (current?.destroy) current.destroy();
  current = null;
  app.innerHTML = '';
  const screens = { menu: menuScreen, play: playScreen, collection: collectionScreen, decks: decksScreen, editor: editorScreen, settings: settingsScreen, rules: rulesScreen, credits: creditsScreen, records: recordsScreen, online: onlineScreen };
  (screens[name] || menuScreen)(arg);
  if (name !== 'duel') music('menu');
}
APP.startLocalDuel = startLocalDuel;

function topbar(title, back = 'menu', extra = []) {
  return h('div', { class: 'topbar' }, h('button', { class: 'btn small', onclick: () => { sfx('click'); go(back); } }, '← Voltar'), h('h2', {}, title), ...extra);
}

// ---------------------------------------------------------------- menu
function menuScreen() {
  const s = h('div', { class: 'screen menu' },
    h('div', { class: 'logo' }, h('div', { class: 'eclipse' }), h('h1', {}, 'ECLIPSE'),
      h('div', { class: 'orn' }, h('img', { src: ASSET.ornL, alt: '' }), h('span', { class: 'sub' }, 'DUELO DOS NAIPES'), h('img', { src: ASSET.ornR, alt: '' }))),
    h('div', { class: 'suits-row' }, ...['♠', '♥', '♣', '♦'].map((n) => h('img', { src: ASSET.suitSmall[n], alt: n }))),
    h('nav', { class: 'menu-items' },
      h('button', { class: 'btn primary', onclick: () => go('play') }, 'Duelo contra a IA'),
      h('button', { class: 'btn', onclick: () => go('online') }, 'Multiplayer online'),
      h('button', { class: 'btn', onclick: () => go('decks') }, 'Baralhos'),
      h('button', { class: 'btn', onclick: () => go('collection') }, 'Coleção — 150 cartas'),
      h('button', { class: 'btn', onclick: () => go('rules') }, 'Como jogar & treino'),
      h('div', { class: 'row', style: { justifyContent: 'center' } },
        h('button', { class: 'btn small', onclick: () => go('records') }, 'Recordes'),
        h('button', { class: 'btn small', onclick: () => go('settings') }, 'Configurações'),
        h('button', { class: 'btn small', onclick: () => go('credits') }, 'Créditos'))),
    h('div', { class: 'menu-foot' }, `Regras ${RULES_VERSION} · Catálogo ${CATALOG_VERSION} · ${catalog.cards.length} cartas`));
  app.append(s);
}

// ---------------------------------------------------------------- jogar offline
function allDecks(format) {
  const off = officialDecks.decks.filter((d) => !format || d.format === format).map((d) => ({ ...d, official: true }));
  const mine = deckStore.list().filter((d) => !format || d.format === format);
  return [...off, ...mine];
}
function deckChar(d) {
  const cnt = {};
  for (const [id, n] of Object.entries(d.cards)) { const p = D(id)?.personagem_id; if (p && CHARS.includes(p)) cnt[p] = (cnt[p] || 0) + n; }
  return Object.entries(cnt).sort((a, b) => b[1] - a[1])[0]?.[0] || null;
}
function playScreen() {
  let format = settings.get('lastFormat') || 'supremo';
  let my = settings.get('lastDeck'); let foe = 'random'; let level = settings.get('aiLevel') || 'normal'; let first = 'random';
  const body = h('div', { class: 'content' });
  const draw = () => {
    body.innerHTML = '';
    const list = allDecks(format);
    if (!list.find((d) => d.id === my)) my = list[0]?.id;
    if (foe !== 'random' && !list.find((d) => d.id === foe)) foe = 'random';
    const fmt = h('div', { class: 'tabs' }, ...[['supremo', 'Supremo (com Supremas)'], ['classico', 'Clássico (sem 091–105)'], ['rapido', 'Rápido · experimental (4000 PV, 30 cartas)']].map(([k, l]) => h('button', { class: 'btn small' + (format === k ? ' on' : ''), onclick: () => { format = k; settings.set('lastFormat', k); draw(); } }, l)));
    const deckTile = (d, selId, onSel) => {
      const errs = validateDeck(d.cards, d.format);
      return h('button', { class: 'tile' + (selId === d.id ? ' sel' : ''), onclick: () => { sfx('click'); onSel(d.id); draw(); }, disabled: errs.length > 0 },
        h('h3', {}, d.name), h('div', { class: 'meta' }, `${Object.values(d.cards).reduce((a, b) => a + b, 0)} cartas · ${d.official ? 'Oficial' : 'Seu baralho'}${errs.length ? ' · inválido' : ''}`));
    };
    const lv = h('div', { class: 'tiles' }, ...Object.entries(LEVELS).map(([k, L], i) => h('button', { class: 'tile' + (level === k ? ' sel' : ''), onclick: () => { level = k; settings.set('aiLevel', k); sfx('click'); draw(); } },
      h('h3', {}, L.label), h('div', { class: 'lvl-dots' }, ...[0, 1, 2, 3, 4, 5].map((j) => h('i', { class: j <= i ? 'on' : '' }))),
      h('div', { class: 'meta' }, ['Erra com frequência; ótimo para aprender.', 'Joga com critério, comete deslizes.', 'Simula ações e respostas.', 'Considera a resposta do oponente.', 'Busca mais ampla de respostas.', 'Busca máxima; sem trapaças.'][i]))));
    body.append(
      h('div', { class: 'panel col' }, h('h3', {}, 'Formato'), fmt,
        format === 'rapido' ? h('p', { class: 'muted', style: { margin: '8px 0 0' } }, 'Formato experimental, só offline: 4000 PV e baralhos de exatamente 30 cartas. Os recordes ficam separados dos oficiais e as regras das cartas não mudam.') : ''),
      h('div', { class: 'grid2', style: { marginTop: '16px' } },
        h('div', { class: 'panel' }, h('h3', {}, 'Seu baralho'), h('div', { class: 'tiles' }, ...list.map((d) => deckTile(d, my, (id) => { my = id; settings.set('lastDeck', id); })))),
        h('div', { class: 'panel' }, h('h3', {}, 'Baralho da IA'), h('div', { class: 'tiles' },
          h('button', { class: 'tile' + (foe === 'random' ? ' sel' : ''), onclick: () => { foe = 'random'; draw(); } }, h('h3', {}, 'Aleatório'), h('div', { class: 'meta' }, 'Um baralho oficial do formato')),
          ...list.filter((d) => d.official).map((d) => deckTile(d, foe, (id) => { foe = id; }))))),
      h('div', { class: 'panel', style: { marginTop: '16px' } }, h('h3', {}, 'Dificuldade da IA'), lv,
        h('div', { class: 'row', style: { marginTop: '14px' } }, h('span', { class: 'muted' }, 'Quem começa:'),
          ...[['random', 'Sorteio'], ['me', 'Eu'], ['ai', 'IA']].map(([k, l]) => h('button', { class: 'btn small' + (first === k ? ' on primary' : ''), onclick: () => { first = k; draw(); } }, l)))),
      h('div', { class: 'row', style: { justifyContent: 'center', margin: '20px 0 40px' } }, h('button', { class: 'btn primary', style: { fontSize: '1.2rem', padding: '.9em 2.4em' }, onclick: () => {
        const md = list.find((d) => d.id === my); if (!md) { toast('Escolha um baralho válido.', { err: true }); return; }
        const offs = list.filter((d) => d.official);
        const fd = foe === 'random' ? offs[Math.floor(Math.random() * offs.length)] : list.find((d) => d.id === foe);
        startLocalDuel({ deckMe: md, deckAI: fd, level, format, first: first === 'random' ? null : first === 'me' ? 0 : 1 });
      } }, 'Iniciar duelo ⚔')));
  };
  app.append(h('div', { class: 'screen' }, topbar('Duelo contra a IA'), body));
  draw();
}

export function startLocalDuel({ deckMe, deckAI, level, format, first = null, tutorial = false }) {
  app.innerHTML = '';
  const root = h('div', { class: 'screen', style: { animation: 'none' } });
  app.append(root);
  const make = () => new LocalDuel({ deckMe: deckMe.cards, deckAI: deckAI.cards, nameMe: settings.get('playerName') || 'Você', nameAI: deckAI.name, level, format, aiCharacter: deckChar(deckAI), first });
  let duel = make();
  const mount = () => {
    const arena = new Arena(root, duel, { onExit: () => go('menu') });
    duel.onRematch = () => { duel.leave(); arena.destroy(); duel = make(); mount(); };
    if (tutorial) startTutorial(arena, duel);
    current = { destroy: () => { duel.leave(); arena.destroy(); } };
  };
  mount();
}

/** tutorial prático: 5 situações curtas (invocar, atacar, defender, armadilha, combo) */
export function startLessons(i = 0) {
  if (current) { current.destroy(); current = null; }
  app.innerHTML = '';
  const root = h('div', { class: 'screen', style: { animation: 'none' } });
  app.append(root);
  const dk = (id) => officialDecks.decks.find((x) => x.id === id).cards;
  const duel = new LessonDuel(LESSONS[i], [dk('oficial_roger_classico'), dk('oficial_carlao_classico')]);
  const arena = new Arena(root, duel, { onExit: () => go('menu') });
  current = { destroy: () => { duel.leave(); arena.destroy(); } };
  mountLesson(arena, duel, i, {
    onNext: () => { if (i + 1 < LESSONS.length) startLessons(i + 1); else { settings.set('lessonsDone', true); go('play'); } },
    onRetry: () => startLessons(i),
    onExit: () => go('rules'),
  });
}

// ---------------------------------------------------------------- coleção
function cardMatches(d, f) {
  if (f.q && !(`${d.id} ${d.nome_completo} ${d.raca || ''} ${d.efeito || ''} ${d.personagem_id || ''}`.toLowerCase().includes(f.q.toLowerCase()))) return false;
  if (f.cat && d.categoria !== f.cat) return false;
  if (f.rank && d.rank !== f.rank) return false;
  if (f.char && d.personagem_id !== f.char && d.personagem !== f.char) return false;
  if (f.col === 'suprema' && !d.suprema) return false;
  if (f.col === 'personagem' && !(Number(d.id) <= 45)) return false;
  if (f.col === 'complementar' && !(Number(d.id) >= 46 && Number(d.id) <= 90)) return false;
  if (f.col === 'secundario' && !(Number(d.id) >= 106)) return false;
  return true;
}
function filterBar(f, onChange) {
  const sel = (k, opts, label) => h('select', { 'aria-label': label, onchange: (e) => { f[k] = e.target.value || null; onChange(); } }, h('option', { value: '' }, label), ...opts.map(([v, l]) => h('option', { value: v, selected: f[k] === v }, l)));
  return h('div', { class: 'filters' },
    h('input', { type: 'search', placeholder: 'Buscar nome, ID, raça, efeito…', value: f.q || '', oninput: (e) => { f.q = e.target.value; onChange(); } }),
    sel('cat', Object.entries(CAT_LABEL), 'Categoria'),
    sel('rank', ['F', 'E', 'D', 'C', 'B', 'A', 'S', 'S+', 'EX', 'EX+'].map((r) => [r, 'Rank ' + r]), 'Rank'),
    sel('char', CHARS.map((c) => [c, c]), 'Personagem'),
    sel('col', [['personagem', 'Personagens 001–045'], ['complementar', 'Complementares 046–090'], ['suprema', 'Supremas 091–105'], ['secundario', 'Secundários 106–150']], 'Coleção'));
}
function collectionScreen() {
  const f = {}; const grid = h('div', { class: 'coll-grid' }); const det = h('div', { class: 'detail panel' }, h('p', { class: 'muted' }, 'Selecione uma carta.'));
  const showDetail = (id) => {
    det.innerHTML = '';
    det.append(renderCard(id, { size: 'full' }), h('div', { html: cardDetailHTML(id) }),
      h('div', { class: 'row', style: { marginTop: '10px' } },
        h('button', { class: 'btn small', onclick: () => importArtFor(id, () => { draw(); showDetail(id); }) }, 'Importar arte…'),
        importedArt[id] ? h('button', { class: 'btn small danger', onclick: async () => { await deleteArt(id); URL.revokeObjectURL(importedArt[id].url); delete importedArt[id]; draw(); showDetail(id); } }, 'Remover arte importada') : null));
  };
  const draw = () => {
    grid.innerHTML = '';
    for (const d of catalog.cards.filter((x) => cardMatches(x, f))) {
      const c = renderCard(d.id, { size: 'full' });
      grid.append(h('div', { class: 'cell', tabindex: 0, onclick: () => showDetail(d.id), onkeydown: (e) => { if (e.key === 'Enter') showDetail(d.id); } }, c, h('div', { class: 'lbl' }, `${d.id} · ${d.nome_completo}`)));
    }
    if (!grid.children.length) grid.append(h('p', { class: 'muted' }, 'Nenhuma carta encontrada.'));
  };
  app.append(h('div', { class: 'screen' }, topbar('Coleção'), h('div', { class: 'content' }, filterBar(f, draw), h('div', { class: 'coll', style: { height: 'calc(100% - 60px)' } }, grid, det))));
  draw();
}
async function importArtFor(id, done) {
  const file = await pickFile('image/png,image/jpeg,image/webp');
  if (!file) return;
  if (file.size > 8 * 1024 * 1024) { toast('Imagem muito grande (máx. 8 MB).', { err: true }); return; }
  const kind = await new Promise((res) => {
    const close = modal(h('div', {}, h('h3', {}, `Arte para ${id}`), h('p', {}, 'Que tipo de imagem é esta?'),
      h('div', { class: 'acts' }, h('button', { class: 'btn', onclick: () => { close(); res('illustration'); } }, 'Ilustração (vai dentro da moldura)'), h('button', { class: 'btn', onclick: () => { close(); res('full_card'); } }, 'Carta completa já diagramada'))), { onClose: () => res(null) });
  });
  if (!kind) return;
  const buf = await file.arrayBuffer();
  const blob = new Blob([buf], { type: file.type });
  await saveArt({ cardId: id, kind, blob, name: file.name, added: Date.now() });
  importedArt[id] = { kind, url: URL.createObjectURL(blob) };
  toast('Arte importada (salva apenas neste navegador).');
  done?.();
}

// ---------------------------------------------------------------- baralhos
function decksScreen() {
  const body = h('div', { class: 'content' });
  const draw = () => {
    body.innerHTML = '';
    const mine = deckStore.list();
    const tile = (d, official) => {
      const errs = validateDeck(d.cards, d.format);
      const n = Object.values(d.cards).reduce((a, b) => a + b, 0);
      return h('div', { class: 'tile' }, h('h3', {}, d.name), h('div', { class: 'meta' }, `${n} cartas · ${formatRules(d.format).label} · ${official ? 'Oficial' : 'Personalizado'}`),
        errs.length ? h('div', { class: 'deck-errors' }, errs[0]) : h('div', { class: 'deck-ok' }, 'Válido'),
        h('div', { class: 'row', style: { marginTop: '8px' } },
          official ? h('button', { class: 'btn small', onclick: () => { const c = deckStore.save({ name: d.name + ' (cópia)', format: d.format, cards: { ...d.cards } }); go('editor', c.id); } }, 'Duplicar e editar') : h('button', { class: 'btn small', onclick: () => go('editor', d.id) }, 'Editar'),
          h('button', { class: 'btn small', onclick: () => download(`${d.name.replace(/[^\w-]+/g, '_')}.eclipse-deck.json`, JSON.stringify({ format: 'eclipse-deck', version: 1, catalogVersion: CATALOG_VERSION, name: d.name, deckFormat: d.format, cards: d.cards }, null, 1)) }, 'Exportar'),
          official ? null : h('button', { class: 'btn small danger', onclick: async () => { if (await confirmDialog(`Excluir "${d.name}"?`, { danger: true, ok: 'Excluir' })) { deckStore.remove(d.id); draw(); } } }, 'Excluir')));
    };
    body.append(
      h('div', { class: 'row', style: { marginBottom: '14px' } },
        h('button', { class: 'btn primary', onclick: () => { const d = deckStore.save({ name: 'Novo baralho', format: 'supremo', cards: {} }); go('editor', d.id); } }, '+ Novo baralho'),
        h('button', { class: 'btn', onclick: importDeck }, 'Importar JSON')),
      h('h3', {}, 'Seus baralhos'), mine.length ? h('div', { class: 'tiles' }, ...mine.map((d) => tile(d, false))) : h('p', { class: 'muted' }, 'Nenhum baralho personalizado ainda.'),
      h('h3', { style: { marginTop: '20px' } }, 'Baralhos oficiais iniciais'), h('div', { class: 'tiles' }, ...officialDecks.decks.map((d) => tile(d, true))));
  };
  async function importDeck() {
    const f = await pickFile('application/json,.json'); if (!f) return;
    try {
      const j = JSON.parse(await f.text());
      if (!j || typeof j.cards !== 'object') throw new Error('arquivo sem lista de cartas');
      const cards = {};
      for (const [id, n] of Object.entries(j.cards)) { if (!D(id) || !/^\d{3}$/.test(id)) throw new Error(`carta inexistente: ${id}`); cards[id] = Math.max(0, Math.min(99, Math.floor(Number(n) || 0))); }
      const d = deckStore.save({ name: String(j.name || 'Importado').slice(0, 40), format: ['classico', 'rapido'].includes(j.deckFormat) ? j.deckFormat : 'supremo', cards });
      const errs = validateDeck(d.cards, d.format);
      toast(errs.length ? `Importado com pendências: ${errs[0]}` : 'Baralho importado.');
      draw();
    } catch (e) { toast('Falha ao importar: ' + e.message, { err: true }); }
  }
  app.append(h('div', { class: 'screen' }, topbar('Baralhos'), body));
  draw();
}

function editorScreen(id) {
  const deck = deckStore.list().find((d) => d.id === id);
  if (!deck) { go('decks'); return; }
  const f = {}; const grid = h('div', { class: 'coll-grid' }); const side = h('div', { class: 'panel deck-list' });
  const total = () => Object.values(deck.cards).reduce((a, b) => a + b, 0);
  const add = (cid, n) => { const v = (deck.cards[cid] || 0) + n; if (v <= 0) delete deck.cards[cid]; else deck.cards[cid] = v; deckStore.save(deck); sfx(n > 0 ? 'place' : 'click'); drawSide(); drawGrid(); };
  const drawGrid = () => {
    grid.innerHTML = '';
    for (const d of catalog.cards.filter((x) => cardMatches(x, f))) {
      const blocked = !formatRules(deck.format).supremes && d.suprema;
      const cell = h('div', { class: 'cell', title: blocked ? 'Supremas não são permitidas no Clássico' : 'Clique: adicionar · Botão direito: remover', style: blocked ? { opacity: 0.35 } : {}, onclick: () => !blocked && add(d.id, 1), oncontextmenu: (e) => { e.preventDefault(); add(d.id, -1); } },
        renderCard(d.id, { size: 'full' }), h('div', { class: 'lbl' }, `${d.id} · ${d.nome_completo}`));
      if (deck.cards[d.id]) cell.append(h('span', { class: 'cnt' }, '×' + deck.cards[d.id]));
      grid.append(cell);
    }
  };
  const drawSide = () => {
    side.innerHTML = '';
    const errs = validateDeck(deck.cards, deck.format);
    const byCat = {}; for (const [cid, n] of Object.entries(deck.cards)) byCat[D(cid).categoria] = (byCat[D(cid).categoria] || 0) + n;
    side.append(
      h('label', { class: 'f' }, 'Nome', h('input', { type: 'text', maxlength: 40, value: deck.name, oninput: (e) => { deck.name = e.target.value; deckStore.save(deck); } })),
      h('div', { class: 'row', style: { margin: '8px 0' } }, ...[['supremo', 'Supremo'], ['classico', 'Clássico'], ['rapido', 'Rápido (exp.)']].map(([k, l]) => h('button', { class: 'btn small' + (deck.format === k ? ' on primary' : ''), onclick: () => { deck.format = k; deckStore.save(deck); drawSide(); drawGrid(); } }, l))),
      h('div', { class: 'deck-stats' }, h('b', {}, `${total()} / ${formatRules(deck.format).deckMin === formatRules(deck.format).deckMax ? formatRules(deck.format).deckMin : `${formatRules(deck.format).deckMin}–${formatRules(deck.format).deckMax}`}`), ...Object.entries(byCat).map(([k, n]) => h('span', {}, `${CAT_LABEL[k].replace('Carta ', '').replace('de ', '')}: ${n}`))),
      errs.length ? h('div', { class: 'deck-errors' }, ...errs.map((e) => h('div', {}, '• ' + e))) : h('div', { class: 'deck-ok' }, '✓ Baralho válido'),
      h('div', { class: 'deck-rows', style: { marginTop: '8px' } }, ...Object.keys(deck.cards).sort().map((cid) => {
        const d = D(cid);
        return h('div', { class: 'deck-row' + (d.suprema ? ' sup' : ''), title: 'Clique para remover 1', onclick: () => add(cid, -1) }, h('span', { class: 'id' }, cid), h('span', {}, d.nome_completo), h('span', { class: 'rk' }, d.rank), h('b', {}, '×' + deck.cards[cid]));
      })),
      h('div', { class: 'row', style: { marginTop: '8px' } },
        h('button', { class: 'btn small', onclick: async () => { if (await confirmDialog('Limpar todas as cartas do baralho?', { danger: true })) { deck.cards = {}; deckStore.save(deck); drawSide(); drawGrid(); } } }, 'Limpar'),
        h('button', { class: 'btn small primary', disabled: errs.length > 0, onclick: () => go('play') }, 'Jogar com ele')));
  };
  app.append(h('div', { class: 'screen' }, topbar('Editor de baralho', 'decks'), h('div', { class: 'content' }, filterBar(f, drawGrid), h('div', { class: 'editor', style: { height: 'calc(100% - 60px)' } }, grid, side))));
  drawGrid(); drawSide();
}

// ---------------------------------------------------------------- configurações
function settingsScreen() {
  const row = (label, input) => h('label', { class: 'f' }, label, input);
  const range = (k, min, max, step) => h('input', { type: 'range', min, max, step, value: settings.get(k), oninput: (e) => { settings.set(k, Number(e.target.value)); applyVolumes(); } });
  const check = (k, label) => h('label', { class: 'row' }, h('input', { type: 'checkbox', checked: !!settings.get(k), onchange: (e) => settings.set(k, e.target.checked) }), label);
  const body = h('div', { class: 'content' }, h('div', { class: 'grid2' },
    h('div', { class: 'panel form' }, h('h3', {}, 'Áudio'), row('Música', range('music', 0, 1, 0.05)), row('Efeitos sonoros', range('sfx', 0, 1, 0.05)), check('muted', 'Silenciar tudo')),
    h('div', { class: 'panel form' }, h('h3', {}, 'Jogo'),
      row('Seu nome nos duelos offline', h('input', { type: 'text', maxlength: 24, value: settings.get('playerName') || '', oninput: (e) => settings.set('playerName', e.target.value) })),
      row('Velocidade das animações', h('select', { onchange: (e) => settings.set('animSpeed', Number(e.target.value)) }, ...[[0.6, 'Lenta'], [1, 'Normal'], [1.6, 'Rápida'], [3, 'Muito rápida']].map(([v, l]) => h('option', { value: v, selected: settings.get('animSpeed') === v }, l)))),
      row('Qualidade dos efeitos', h('select', { onchange: (e) => settings.set('vfxQuality', e.target.value) }, ...[['alta', 'Alta'], ['media', 'Média'], ['baixa', 'Baixa']].map(([v, l]) => h('option', { value: v, selected: settings.get('vfxQuality') === v }, l)))),
      check('confirmEndTurn', 'Confirmar ao encerrar turno sem batalhar'),
      check('referenceArts', 'Exibir artes em revisão (ilustrações enviadas e cartas-modelo)'),
      check('preferIllustration', 'Usar a ilustração montada em camadas em vez da carta completa do autor')),
    h('div', { class: 'panel form' }, h('h3', {}, 'Acessibilidade'), check('reducedMotion', 'Reduzir movimento'), check('reduceFlash', 'Reduzir clarões (sem flashes de tela)'), check('highContrast', 'Alto contraste'),
      row('Tamanho do texto', h('select', { onchange: (e) => settings.set('textScale', Number(e.target.value)) }, ...[[0.9, 'Pequeno'], [1, 'Normal'], [1.15, 'Grande'], [1.3, 'Muito grande']].map(([v, l]) => h('option', { value: v, selected: settings.get('textScale') === v }, l))))),
    h('div', { class: 'panel form' }, h('h3', {}, 'Servidor online'),
      row('Endereço do servidor (vazio = mesmo endereço desta página)', h('input', { type: 'text', placeholder: 'https://seu-servidor.exemplo', value: settings.get('serverUrl') || '', onchange: (e) => settings.set('serverUrl', e.target.value.trim()) })),
      h('p', { class: 'muted' }, 'Use HTTPS em produção. Nenhuma chave secreta é guardada no cliente.'))));
  app.append(h('div', { class: 'screen' }, topbar('Configurações'), body));
}

// ---------------------------------------------------------------- recordes locais
function recordsScreen() {
  const all = localRecords.get();
  const table = (r) => h('table', { class: 'rec' }, h('tr', {}, h('th', {}, 'Partidas'), h('th', {}, 'Vitórias'), h('th', {}, 'Derrotas'), h('th', {}, 'Empates'), h('th', { title: 'Melhor sequência de vitórias' }, 'Sequência')),
    h('tr', {}, h('td', {}, r.played), h('td', {}, r.wins), h('td', {}, r.losses), h('td', {}, r.draws), h('td', {}, r.best)));
  const levels = (r) => h('table', { class: 'rec' }, h('tr', {}, h('th', {}, 'Nível'), h('th', {}, 'V'), h('th', {}, 'D'), h('th', {}, 'E')),
    ...Object.entries(LEVELS).map(([k, L]) => { const b = r.byLevel?.[k] || { w: 0, l: 0, d: 0 }; return h('tr', {}, h('td', {}, L.label), h('td', {}, b.w), h('td', {}, b.l), h('td', {}, b.d)); }));
  const empty = { played: 0, wins: 0, losses: 0, draws: 0, best: 0, streak: 0, byLevel: {} };
  const r = all.offline || empty, rq = all.offline_rapido || empty;
  // métricas locais (últimos 50 duelos)
  const ms = duelMetrics.list();
  const fmtMin = (x) => `${Math.floor(x / 60000)} min ${String(Math.round((x % 60000) / 1000)).padStart(2, '0')} s`;
  const byFmt = (f) => ms.filter((m) => (f === 'rapido') === (m.format === 'rapido') && !m.abandoned);
  const avg = (arr, k) => (arr.length ? arr.reduce((a, b) => a + (Number(b[k]) || 0), 0) / arr.length : 0);
  const mrow = (label, arr) => h('tr', {}, h('td', {}, label), h('td', {}, arr.length), h('td', {}, arr.length ? fmtMin(avg(arr, 'ms')) : '—'), h('td', {}, arr.length ? fmtMin(avg(arr, 'idleMs')) : '—'),
    h('td', {}, arr.length ? avg(arr, 'turns').toFixed(1) : '—'), h('td', {}, arr.length ? avg(arr, 'noActionTurns').toFixed(1) : '—'), h('td', {}, arr.length ? avg(arr, 'combos').toFixed(1) : '—'),
    h('td', {}, arr.length ? avg(arr, 'ascensions').toFixed(2) : '—'), h('td', {}, arr.filter((m) => m.surrendered).length));
  app.append(h('div', { class: 'screen' }, topbar('Recordes'), h('div', { class: 'content' }, h('div', { class: 'grid2' },
    h('div', { class: 'panel' }, h('h3', {}, 'Offline oficial (este dispositivo)'), table(r), h('h3', { style: { marginTop: '16px' } }, 'Por dificuldade'), levels(r)),
    h('div', { class: 'panel' }, h('h3', {}, 'Formato rápido · experimental'), h('p', { class: 'muted' }, 'Recordes separados: 4000 PV e baralhos de 30 cartas.'), table(rq), h('h3', { style: { marginTop: '16px' } }, 'Por dificuldade'), levels(rq)),
    h('div', { class: 'panel', style: { gridColumn: '1 / -1' } }, h('h3', {}, 'Métricas dos seus duelos (últimos 50, só neste aparelho)'),
      h('p', { class: 'muted' }, 'Tempo ocioso = a parte de cada espera pela sua decisão que passou de 20 s. Turno sem ação = turno seu sem invocar, posicionar, ativar, atacar ou mudar posição. Combo = turno com 3+ ações suas, sendo ao menos 1 ativação. Duelos abandonados não entram nas médias.'),
      h('table', { class: 'rec' }, h('tr', {}, ...['Formato', 'Duelos', 'Duração média', 'Ocioso médio', 'Turnos', 'Turnos sem ação', 'Combos', 'Ascensões', 'Desistências'].map((x) => h('th', {}, x))),
        mrow('Oficial', byFmt('oficial')), mrow('Rápido (exp.)', byFmt('rapido'))),
      h('div', { class: 'row', style: { marginTop: '10px' } }, h('button', { class: 'btn small', onclick: () => download('eclipse-metricas.json', JSON.stringify(ms, null, 1)) }, 'Exportar métricas (JSON)'),
        h('button', { class: 'btn small danger', onclick: async () => { if (await confirmDialog('Apagar as métricas locais?', { danger: true })) { duelMetrics.clear(); go('records'); } } }, 'Apagar métricas'))),
    h('div', { class: 'panel' }, h('h3', {}, 'Recordes oficiais online'), h('p', { class: 'muted' }, 'Os recordes oficiais são registrados pelo servidor em partidas online ranqueadas por conta.'), h('button', { class: 'btn', onclick: () => go('online', 'records') }, 'Abrir recordes online'))))));
}

// ---------------------------------------------------------------- regras / treino
function rulesScreen() {
  const sec = (t, ...p) => h('div', { class: 'panel', style: { marginBottom: '14px' } }, h('h3', {}, t), ...p.map((x) => h('p', { html: x })));
  app.append(h('div', { class: 'screen' }, topbar('Como jogar'), h('div', { class: 'content', style: { maxWidth: '980px', margin: '0 auto' } },
    h('div', { class: 'row', style: { marginBottom: '14px' } },
      h('button', { class: 'btn primary', onclick: () => startLessons(0) }, 'Tutorial prático (5 situações)'),
      h('button', { class: 'btn', onclick: () => { const d = officialDecks.decks.find((x) => x.id === 'oficial_roger_classico'); const f = officialDecks.decks.find((x) => x.id === 'oficial_carlao_classico'); startLocalDuel({ deckMe: d, deckAI: f, level: 'iniciante', format: 'classico', first: 0, tutorial: true }); } }, 'Duelo guiado com dicas')),
    sec('Objetivo', 'Cada duelista começa com <b>8000 PV</b>. Reduza os PV do adversário a zero. Quem precisar comprar com o baralho vazio também perde.'),
    sec('Turno', 'Fases: <b>Compra</b> → <b>Preparação</b> → <b>Principal 1</b> → <b>Batalha</b> → <b>Principal 2</b> → <b>Encerramento</b>. Quem começa não compra nem batalha no primeiro turno. Limite de mão: 6 cartas no encerramento.'),
    sec('Arena', 'Cada lado tem <b>5 zonas de combate</b> (combatentes e suportes físicos) e <b>5 zonas de suporte</b> (armadilhas, magias e equipamentos). Cada combatente tem ATK, DEF e <b>HP individual</b>; estrelas indicam o <b>nível</b>, nunca o rank.'),
    sec('Invocação', 'Uma invocação normal por turno: nível 1–4 sem tributo, 5–6 com 1 tributo, 7+ com 2. Supremas (091–105) entram por <b>Ascensão</b>, cumprindo seus registros (marcas). Reforços secundários entram em defesa uma vez por turno sob condição.'),
    sec('Batalha', 'ATK contra ATK: o menor é destruído e seu controlador perde a diferença em PV. ATK contra DEF: o defensor é destruído se a DEF for menor; sem perfuração não há dano aos PV. Se nada for destruído, o defensor sofre <b>pressão individual</b> (5% do ATK, mín. 10 HP).'),
    sec('Correntes e respostas', 'Ativações formam uma <b>corrente</b>: o último elo resolve primeiro. Velocidades: 1 (ações principais), 2 (armadilhas, rápidas, reações) e 3 (contra-armadilhas). Janelas de resposta abrem em ataques, invocações, ativações e mudanças de fase.'),
    sec('Informação oculta', 'Cartas viradas e a mão do adversário nunca são reveladas pela interface, pelo registro nem pela rede. A IA joga apenas com a mesma informação que um jogador teria.'),
    sec('Comandos', 'Clique em uma carta para ver as ações legais. Botão direito amplia a carta. <b>Enter</b> passa uma janela de resposta; <b>Esc</b> cancela uma escolha.'))));
}

function creditsScreen() {
  app.append(h('div', { class: 'screen' }, topbar('Créditos'), h('div', { class: 'content', style: { maxWidth: '860px', margin: '0 auto' } }, h('div', { class: 'panel' },
    h('h3', {}, 'ECLIPSE — Duelo dos Naipes'),
    h('p', {}, 'Design de regras, cartas e direção de arte: Projeto Mestre V2.0 (fornecido pelo autor do jogo).'),
    h('p', {}, 'Componentes gráficos (molduras, placas, faixas, números, naipes, ícones, verso e referências 001–004): pacote assets.zip do projeto. Componentes derivados (molduras 2:3, dígitos tingidos, escudo roxo) gerados por scripts/derive-assets.py a partir desses originais.'),
    h('p', {}, 'Fontes: Cinzel, Cinzel Decorative e EB Garamond — SIL Open Font License 1.1 (licenças em assets/fonts).'),
    h('p', {}, 'Áudio: sintetizado em tempo real via WebAudio; nenhum arquivo de terceiros.'),
    h('p', { class: 'muted' }, 'Artes finais das cartas 005–150 estão em produção; o jogo exibe composição modular por camadas enquanto isso.')))));
}

async function onlineScreen(tab) {
  const m = await import('./online.js');
  m.onlineScreen(app, { go, topbar, tab, startArena: (ctrl) => { app.innerHTML = ''; const root = h('div', { class: 'screen', style: { animation: 'none' } }); app.append(root); const arena = new Arena(root, ctrl, { onExit: () => go('online') }); current = { destroy: () => { ctrl.leave?.(); arena.destroy(); } }; return arena; } });
}

// ---------------------------------------------------------------- inicialização
(async function boot() {
  applyBodySettings();
  startBackground();
  try { for (const a of await loadArts()) { try { importedArt[a.cardId] = { kind: a.kind, url: URL.createObjectURL(a.blob) }; } catch (e) { /* ignora */ } } } catch (e) { /* IndexedDB indisponível: segue sem artes importadas */ }
  // PWA: somente quando hospedado em HTTPS (ou localhost); o pacote offline aberto como arquivo não usa service worker
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) navigator.serviceWorker.register('sw.js').catch(() => {});
  const hash = location.hash.replace('#', '');
  go(['play', 'collection', 'decks', 'settings', 'rules', 'online', 'records'].includes(hash) ? hash : 'menu');
  if (!settings.get('tutorialDone') && !hash) {
    settings.set('tutorialDone', true);
    toast('Bem-vindo! Novo no ECLIPSE? Abra "Como jogar & treino".', { ms: 5000 });
  }
})();

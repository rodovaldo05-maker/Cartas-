// Persistência local do cliente: configurações, baralhos do jogador e artes importadas (IndexedDB).
const LS = (() => { try { const k = '__t'; localStorage.setItem(k, '1'); localStorage.removeItem(k); return localStorage; } catch (e) { const m = {}; return { getItem: (k) => m[k] ?? null, setItem: (k, v) => { m[k] = String(v); }, removeItem: (k) => { delete m[k]; } }; } })();

const DEFAULTS = {
  referenceArts: true, // mostra artes em revisão (ilustrações enviadas pelo autor e cartas-modelo 001–004)
  preferIllustration: false, // cartas com carta completa do autor E ilustração: usar a ilustração montada em camadas
  music: 0.5, sfx: 0.8, muted: false,
  animSpeed: 1, reducedMotion: false, reduceFlash: false, vfxQuality: 'alta',
  aiLevel: 'normal', confirmEndTurn: true, autoPass: true, showLog: true,
  turnTimer: false, highContrast: false, textScale: 1, serverUrl: '',
  tutorialDone: false,
};

export const settings = {
  _c: null,
  all() { if (!this._c) { try { this._c = { ...DEFAULTS, ...JSON.parse(LS.getItem('eclipse.settings') || '{}') }; } catch (e) { this._c = { ...DEFAULTS }; } } return this._c; },
  get(k) { return this.all()[k]; },
  set(k, v) { this.all()[k] = v; LS.setItem('eclipse.settings', JSON.stringify(this._c)); document.dispatchEvent(new CustomEvent('settings', { detail: { k, v } })); },
};

export const deckStore = {
  list() { try { return JSON.parse(LS.getItem('eclipse.decks') || '[]'); } catch (e) { return []; } },
  save(deck) {
    const all = this.list();
    deck.updated = Date.now();
    if (!deck.id) deck.id = 'd' + Date.now().toString(36) + Math.floor(Math.random() * 1e4).toString(36);
    const i = all.findIndex((d) => d.id === deck.id);
    if (i >= 0) all[i] = deck; else all.push(deck);
    LS.setItem('eclipse.decks', JSON.stringify(all));
    return deck;
  },
  remove(id) { LS.setItem('eclipse.decks', JSON.stringify(this.list().filter((d) => d.id !== id))); },
};

export const localRecords = {
  get() { try { return JSON.parse(LS.getItem('eclipse.records') || '{}'); } catch (e) { return {}; } },
  // o formato rápido experimental tem recordes separados dos oficiais
  key(format) { return format === 'rapido' ? 'offline_rapido' : 'offline'; },
  add(result, format) {
    const r = this.get();
    const k = this.key(format);
    r[k] = r[k] || { played: 0, wins: 0, losses: 0, draws: 0, streak: 0, best: 0, byLevel: {} };
    const x = r[k]; x.played++;
    if (result === 'win') { x.wins++; x.streak++; x.best = Math.max(x.best, x.streak); } else if (result === 'loss') { x.losses++; x.streak = 0; } else x.draws++;
    LS.setItem('eclipse.records', JSON.stringify(r));
    return x;
  },
  addLevel(level, result, format) {
    const k = this.key(format);
    const r = this.get(); const x = r[k] || { byLevel: {} }; x.byLevel = x.byLevel || {};
    const b = x.byLevel[level] = x.byLevel[level] || { w: 0, l: 0, d: 0 };
    if (result === 'win') b.w++; else if (result === 'loss') b.l++; else b.d++;
    r[k] = x; LS.setItem('eclipse.records', JSON.stringify(r));
  },
};

/** métricas dos últimos 50 duelos offline (só neste aparelho; nada é enviado) */
export const duelMetrics = {
  list() { try { return JSON.parse(LS.getItem('eclipse.metrics') || '[]'); } catch (e) { return []; } },
  add(m) { const all = this.list(); all.push(m); LS.setItem('eclipse.metrics', JSON.stringify(all.slice(-50))); },
  clear() { LS.removeItem('eclipse.metrics'); },
};

// ---------------------------------------------------------------- artes importadas (IndexedDB)
function idb() {
  return new Promise((res, rej) => {
    if (!('indexedDB' in globalThis)) { rej(new Error('IndexedDB indisponível')); return; }
    const r = indexedDB.open('eclipse-arts', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('arts', { keyPath: 'cardId' });
    r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
  });
}
export async function saveArt(entry) {
  const db = await idb();
  await new Promise((res, rej) => { const t = db.transaction('arts', 'readwrite'); t.objectStore('arts').put(entry); t.oncomplete = res; t.onerror = () => rej(t.error); });
}
export async function deleteArt(cardId) {
  const db = await idb();
  await new Promise((res, rej) => { const t = db.transaction('arts', 'readwrite'); t.objectStore('arts').delete(cardId); t.oncomplete = res; t.onerror = () => rej(t.error); });
}
export async function loadArts() {
  try {
    const db = await idb();
    return await new Promise((res, rej) => { const t = db.transaction('arts', 'readonly'); const q = t.objectStore('arts').getAll(); q.onsuccess = () => res(q.result); q.onerror = () => rej(q.error); });
  } catch (e) { return []; }
}

// Multiplayer online: conta oficial, amigos, convites, salas por código, busca casual, recordes e duelo remoto.
// O servidor é a autoridade: o cliente só envia intenções (ACTION_REQUEST) e recebe a própria projeção.
import { RULES_VERSION, CATALOG_VERSION, decks as officialDecks, validateDeck, D, catalog } from '../../shared/engine/index.js';
import { h, toast, modal, confirmDialog, download } from './ui.js';
import { settings, deckStore } from './store.js';
import { sfx } from './audio.js';
import { renderCard } from './cards.js';

// ---------------------------------------------------------------- utilitários
const rid = () => { const b = new Uint8Array(16); crypto.getRandomValues(b); return [...b].map((x) => x.toString(16).padStart(2, '0')).join(''); };
const fmtMs = (ms) => { const s = Math.max(0, Math.ceil(ms / 1000)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
const FORMAT_LABEL = { supremo: 'Supremo', classico: 'Clássico' };
const REASON = { pv: 'PV zerados', compra: 'compra impossível', desistencia: 'desistência', abandono: 'abandono', empate: 'empate', ambos_desconectados: 'ambos desconectados (anulada)', falha_servidor: 'falha do servidor (anulada)', falha_motor: 'falha interna (anulada)' };
const RESULT = { vitoria: 'Vitória', derrota: 'Derrota', empate: 'Empate', anulada: 'Anulada' };
const avatarOf = (id) => (id && D(id) ? D(id).nome : null);

// ---------------------------------------------------------------- rede
class Net {
  constructor() {
    this.user = null; this.csrf = null; this.ws = null; this.status = 'offline'; this.handlers = new Set();
    this.retry = 0; this.wantWs = false; this.helloInfo = null; this.serverNowOffset = 0;
  }
  get base() {
    const s = (settings.get('serverUrl') || '').trim().replace(/\/+$/, '');
    if (s) return s;
    return location.protocol.startsWith('http') ? location.origin : '';
  }
  get crossOrigin() { return this.base && location.protocol.startsWith('http') && new URL(this.base).origin !== location.origin; }
  async api(method, path, body) {
    if (!this.base) throw new Error('Configure o endereço do servidor em Configurações (o pacote offline aberto como arquivo não tem servidor).');
    const headers = {};
    if (body !== undefined) headers['Content-Type'] = 'application/json';
    if (this.csrf && method !== 'GET') headers['X-CSRF-Token'] = this.csrf;
    let res;
    try { res = await fetch(this.base + path, { method, headers, body: body === undefined ? undefined : JSON.stringify(body), credentials: this.crossOrigin ? 'include' : 'same-origin' }); } catch (e) {
      throw Object.assign(new Error('Servidor indisponível. Verifique sua conexão ou o endereço do servidor.'), { network: true });
    }
    const data = await res.json().catch(() => ({}));
    if (data.csrf) this.csrf = data.csrf;
    if (!res.ok) throw Object.assign(new Error(data.error || `Erro ${res.status}`), { status: res.status, code: data.code });
    return data;
  }
  async restore() {
    try { const me = await this.api('GET', '/api/me'); this.user = me.user; this.me = me; return me; } catch (e) { if (e.status === 401) { this.user = null; return null; } throw e; }
  }
  on(fn) { this.handlers.add(fn); return () => this.handlers.delete(fn); }
  emit(m) { for (const fn of [...this.handlers]) { try { fn(m); } catch (e) { console.error(e); } } }
  setStatus(s) { this.status = s; this.emit({ t: '_status', status: s }); }
  connect() {
    this.wantWs = true;
    if (this.ws && (this.ws.readyState === 0 || this.ws.readyState === 1)) return;
    const url = this.base.replace(/^http/, 'ws') + '/ws';
    this.setStatus(this.retry ? 'reconectando' : 'conectando');
    const ws = new WebSocket(url); this.ws = ws;
    ws.onopen = () => { this.retry = 0; ws.send(JSON.stringify({ t: 'HELLO', rulesVersion: RULES_VERSION, catalogVersion: CATALOG_VERSION })); };
    ws.onmessage = (ev) => {
      let m; try { m = JSON.parse(ev.data); } catch { return; }
      if (m.serverNow) this.serverNowOffset = m.serverNow - Date.now();
      if (m.t === 'HELLO_OK') { this.helloInfo = m; this.setStatus('online'); }
      if (m.t === 'ERROR' && m.code === 'version') { this.wantWs = false; this.setStatus('versao'); }
      this.emit(m);
    };
    ws.onclose = (ev) => {
      if (this.ws !== ws) return;
      this.ws = null;
      if (ev.code === 4001) { this.wantWs = false; this.user = null; this.setStatus('offline'); this.emit({ t: '_logout' }); return; }
      if (!this.wantWs) { this.setStatus('offline'); return; }
      this.retry++;
      this.setStatus('reconectando');
      const delay = Math.min(15000, 500 * 2 ** Math.min(this.retry, 5)) * (0.75 + Math.random() * 0.5);
      clearTimeout(this.retryTimer); this.retryTimer = setTimeout(() => this.connect(), delay);
    };
    ws.onerror = () => {};
    clearInterval(this.pingTimer);
    this.pingTimer = setInterval(() => this.send({ t: 'PING', at: Date.now() }), 20000);
  }
  disconnect() { this.wantWs = false; clearTimeout(this.retryTimer); clearInterval(this.pingTimer); try { this.ws?.close(); } catch { /* ignora */ } this.ws = null; this.setStatus('offline'); }
  send(m) { if (this.ws && this.ws.readyState === 1) { this.ws.send(JSON.stringify(m)); return true; } return false; }
  now() { return Date.now() + this.serverNowOffset; }
}
export const net = new Net();

// ---------------------------------------------------------------- controlador de duelo remoto (mesmo contrato do LocalDuel)
export class RemoteDuel {
  constructor(info) {
    this.matchId = info.matchId; this.me = info.seat; this.info = info;
    this.rev = -1; this.logN = 0; this.pending = new Map(); this.listener = null; this.buffer = [];
    this.deadline = null; this.presence = null; this.ended = false; this.extraEl = null; this.endMsg = null;
    this.off = net.on((m) => this.onMsg(m));
    this.tick = setInterval(() => this.updateTimer(), 250);
  }
  onUpdate(cb) { this.listener = cb; const b = this.buffer; this.buffer = []; for (const m of b) this.onMsg(m); if (this.rev < 0) net.send({ t: 'SNAPSHOT_REQUEST', matchId: this.matchId }); }
  onMsg(m) {
    if (m.t === '_status') { this.arena?.setConn?.(m.status); if (m.status !== 'online') this.arena?.setTimer(m.status === 'reconectando' ? 'Reconectando…' : 'Sem conexão', true); return; }
    if (m.matchId !== this.matchId) return;
    if (!this.listener && (m.t === 'STATE_SNAPSHOT' || m.t === 'EVENTS')) { this.buffer.push(m); return; }
    if (m.t === 'STATE_SNAPSHOT') {
      this.rev = m.revision; this.deadline = m.deadline; this.presence = m.presence;
      const logs = (m.logs || []).filter((l) => l.n >= this.logN); if (m.logs?.length) this.logN = m.logs[m.logs.length - 1].n + 1;
      this.listener(m.view, [], logs);
    } else if (m.t === 'EVENTS') {
      if (m.revision <= this.rev) return; // duplicado/antigo
      this.rev = m.revision; this.deadline = m.deadline; this.presence = m.presence;
      const logs = (m.logs || []).filter((l) => l.n >= this.logN); if (logs.length) this.logN = logs[logs.length - 1].n + 1;
      for (const e of m.events) if (e.type === 'timeout') toast(e.abandon ? 'Tempo esgotado repetidamente: derrota por abandono.' : e.seat === this.me ? 'Seu tempo esgotou: ação automática aplicada.' : 'O tempo do rival esgotou.', { err: e.seat === this.me });
      this.listener(m.view, m.events, logs);
    } else if (m.t === 'ACTION_RESULT') {
      const p = this.pending.get(m.commandId); if (p) { this.pending.delete(m.commandId); clearTimeout(p.timer); p.resolve(m.ok ? { ok: true } : { ok: false, error: m.error }); }
    } else if (m.t === 'OPPONENT_STATUS') {
      const was = this.presence?.[1 - this.me]?.connected;
      this.presence = m.presence; const now = m.presence[1 - this.me];
      if (was !== false && now && !now.connected) toast('O rival desconectou. Ele tem até 2 minutos para voltar.', { ms: 5000 });
      if (was === false && now?.connected) toast('O rival reconectou.');
    } else if (m.t === 'MATCH_END') {
      this.ended = true; this.endMsg = m; this.fillExtra();
      if (m.result.outcome === 'anulada') modal(h('div', { class: 'result draw' }, h('div', { class: 'res-title' }, 'Partida anulada'), h('p', {}, `Motivo: ${REASON[m.result.reason] || m.result.reason}. Não conta como vitória nem derrota.`), h('div', { class: 'acts' }, h('button', { class: 'btn primary', onclick: () => { document.querySelector('.modal-back')?.remove(); this.arena?.exit(); } }, 'Voltar'))), { dismissable: false });
    } else if (m.t === 'REMATCH') {
      if (m.state === 'pedida') toast('O rival pediu revanche. Abra o menu do resultado e toque em "Revanche" para aceitar.', { ms: 6000 });
      if (m.state === 'recusada') toast('Revanche recusada.');
      if (m.state === 'aguardando') toast('Pedido de revanche enviado. Aguardando o rival…');
    }
  }
  updateTimer() {
    if (!this.arena) return;
    if (net.status !== 'online') return;
    const opp = this.presence?.[1 - this.me];
    if (opp && !opp.connected && opp.deadline) { this.arena.setTimer(`Rival desconectado ${fmtMs(opp.deadline - net.now())}`, true); return; }
    const d = this.deadline;
    if (!d || this.ended) { this.arena.setTimer(''); return; }
    const left = d.at - net.now();
    const who = d.seat === this.me ? (d.kind === 'reaction' ? 'Sua reação' : 'Seu tempo') : (d.kind === 'reaction' ? 'Reação do rival' : 'Tempo do rival');
    this.arena.setTimer(`${who} ${fmtMs(left)}`, d.seat === this.me && left < 15000);
  }
  send(action) {
    if (this.ended) return Promise.resolve({ ok: false, error: 'A partida terminou.' });
    const commandId = rid();
    return new Promise((resolve) => {
      if (!net.send({ t: 'ACTION_REQUEST', matchId: this.matchId, commandId, expectedRevision: this.rev, action })) { resolve({ ok: false, error: 'Sem conexão com o servidor. Reconectando…' }); return; }
      const timer = setTimeout(() => { this.pending.delete(commandId); resolve({ ok: false, error: 'O servidor não respondeu a tempo.' }); net.send({ t: 'SNAPSHOT_REQUEST', matchId: this.matchId }); }, 12000);
      this.pending.set(commandId, { resolve, timer });
    });
  }
  resultExtra() { this.extraEl = h('div', { class: 'online-extra' }, h('p', { class: 'muted' }, 'Registrando resultado oficial…')); this.fillExtra(); return this.extraEl; }
  fillExtra() {
    if (!this.extraEl || !this.endMsg) return;
    const { stats, record } = this.endMsg;
    this.extraEl.innerHTML = '';
    this.extraEl.append(
      h('p', {}, `Dano ao PV: ${stats.pvDamage} · Cura: ${stats.pvHeal} · Dano HP: ${stats.hpDamage} · Destruídas: ${stats.destroyed} · Supremas: ${stats.supremes}`),
      record ? h('p', { class: 'muted' }, `Recorde oficial (${FORMAT_LABEL[record.format]}/${record.mode}): ${record.wins}V ${record.losses}D ${record.draws}E · sequência ${record.streak} (melhor ${record.bestStreak})`) : h('p', { class: 'muted' }, 'Resultado registrado no servidor.'));
  }
  rematch() { net.send({ t: 'REMATCH', matchId: this.matchId, accept: true }); }
  leave() { this.dispose(); }
  dispose() { this.off?.(); clearInterval(this.tick); for (const p of this.pending.values()) clearTimeout(p.timer); this.pending.clear(); }
}

// ---------------------------------------------------------------- tela online
let ctx = null; // { app, go, topbar, startArena }
let liveDuel = null; let liveArena = null;
let state = { tab: 'jogar', room: null, queue: null, proposal: null, invites: [], friends: null };
let globalOff = null;

function ensureGlobalHandlers() {
  if (globalOff) return;
  globalOff = net.on((m) => {
    if (m.t === 'MATCH_START') { startRemote(m); return; }
    if (m.t === 'ROOM_STATE') { state.room = m.room; if (state.tab === 'sala' || state.tab === 'jogar') refresh(); }
    if (m.t === 'ROOM_JOINED') { state.tab = 'sala'; }
    if (m.t === 'ROOM_CLOSED') { state.room = null; toast(m.reason || 'Sala encerrada.'); refresh(); }
    if (m.t === 'INVITE') { sfx('chain'); state.invites = [m.invite, ...state.invites.filter((i) => i.id !== m.invite.id)]; toast(`${m.invite.from.name} convidou você para um duelo (${FORMAT_LABEL[m.invite.format]}).`, { ms: 6000 }); refresh(); }
    if (m.t === 'INVITE_UPDATE') { toast(m.status === 'aceita' ? 'Convite aceito.' : 'Convite recusado.'); }
    if (m.t === 'QUEUE_STATE') { state.queue = m.searching ? m : null; if (m.reason) toast(m.reason); if (!m.searching) state.proposal = null; refresh(); }
    if (m.t === 'MATCH_FOUND') { sfx('chain'); state.proposal = m; showProposal(m); }
    if (m.t === 'FRIENDS_CHANGED' || m.t === 'PRESENCE') { if (state.tab === 'amigos') loadFriends(); }
    if (m.t === 'HELLO_OK') { state.room = m.room; if (m.activeMatch && !liveDuel) startRemote(m.activeMatch); refresh(); }
    if (m.t === 'ERROR') { if (m.code === 'version') { toast(m.message, { err: true, ms: 9000 }); refresh(); } else if (m.code !== 'hello') toast(m.message, { err: true }); }
    if (m.t === '_status') updateStatusBadge();
    if (m.t === '_logout') { toast('Sessão encerrada.'); refresh(); }
  });
}

function startRemote(info) {
  if (liveDuel && liveDuel.matchId === info.matchId) return;
  if (liveDuel) { liveDuel.dispose(); liveDuel = null; }
  document.querySelectorAll('.modal-back').forEach((x) => x.remove());
  state.proposal = null; state.queue = null;
  liveDuel = new RemoteDuel(info);
  sfx('supreme');
  const duel = liveDuel;
  const orig = duel.leave.bind(duel);
  duel.leave = () => { orig(); if (liveDuel === duel) liveDuel = null; };
  liveArena = ctx.startArena(duel);
  duel.arena = liveArena;
}

export async function onlineScreen(app, c) {
  ctx = { app, ...c };
  if (c.tab) state.tab = c.tab === 'records' ? 'recordes' : c.tab;
  ensureGlobalHandlers();
  const wrap = h('div', { class: 'screen' }, ctx.topbar('Multiplayer online', 'menu', [h('span', { class: 'net-status', id: 'net-status' })]), h('div', { class: 'content', id: 'online-body' }, h('p', { class: 'muted' }, 'Conectando ao servidor…')));
  app.append(wrap);
  updateStatusBadge();
  try {
    if (!net.user) await net.restore();
  } catch (e) {
    body().replaceChildren(h('div', { class: 'panel' }, h('h3', {}, 'Servidor indisponível'), h('p', {}, e.message), h('p', { class: 'muted' }, 'O modo offline continua disponível normalmente.'),
      h('div', { class: 'row' }, h('button', { class: 'btn primary', onclick: () => ctx.go('online') }, 'Tentar novamente'), h('button', { class: 'btn', onclick: () => ctx.go('settings') }, 'Endereço do servidor'))));
    return;
  }
  if (net.user) net.connect();
  refresh();
}
const body = () => document.getElementById('online-body');
function updateStatusBadge() {
  const el = document.getElementById('net-status'); if (!el) return;
  const map = { online: ['● online', 'on'], conectando: ['● conectando…', 'wait'], reconectando: ['● reconectando…', 'wait'], offline: ['● desconectado', 'off'], versao: ['● versão incompatível', 'off'] };
  const [txt, cls] = map[net.status] || map.offline;
  el.textContent = net.user ? `${net.user.displayName} ${txt}` : ''; el.className = 'net-status ' + cls;
}

function refresh() {
  const b = body(); if (!b) return;
  updateStatusBadge();
  if (!net.user) { b.replaceChildren(authView()); return; }
  if (net.status === 'versao') { b.replaceChildren(h('div', { class: 'panel' }, h('h3', {}, 'Versão incompatível'), h('p', {}, 'O servidor usa outra versão de regras/catálogo. Atualize o cliente (recarregue a página) para jogar online.'))); return; }
  const tabs = [['jogar', 'Jogar'], ['sala', state.room ? `Sala ${state.room.code}` : 'Sala'], ['amigos', 'Amigos'], ['convites', `Convites${state.invites.length ? ` (${state.invites.length})` : ''}`], ['recordes', 'Recordes'], ['baralhos', 'Baralhos online'], ['conta', 'Conta']];
  const bar = h('div', { class: 'tabs', role: 'tablist' }, ...tabs.map(([k, l]) => h('button', { class: 'btn small' + (state.tab === k ? ' on' : ''), role: 'tab', 'aria-selected': String(state.tab === k), onclick: () => { state.tab = k; refresh(); } }, l)));
  const panel = h('div', {});
  b.replaceChildren(bar, panel);
  const views = { jogar: playView, sala: roomView, amigos: friendsView, convites: invitesView, recordes: recordsView, baralhos: decksView, conta: accountView };
  (views[state.tab] || playView)(panel);
}

// ---------------------------------------------------------------- autenticação
function authView() {
  let mode = 'login';
  const box = h('div', { class: 'panel form auth-box', style: { maxWidth: '460px', margin: '0 auto' } });
  const draw = () => {
    const err = h('p', { class: 'err', role: 'alert' });
    const f = {};
    const field = (k, label, type = 'text', extra = {}) => h('label', { class: 'field' }, h('span', {}, label), f[k] = h('input', { type, autocomplete: extra.ac || 'off', maxlength: extra.max || 256, ...extra.attrs }));
    const submit = async (e) => {
      e.preventDefault(); err.textContent = '';
      try {
        if (mode === 'login') { const r = await net.api('POST', '/api/auth/login', { username: f.u.value, password: f.p.value }); net.user = r.user; }
        else if (mode === 'register') {
          const r = await net.api('POST', '/api/auth/register', { username: f.u.value, password: f.p.value, confirm: f.c.value, displayName: f.d.value });
          net.user = r.user; showRecoveryCodes(r.recoveryCodes);
        } else {
          const r = await net.api('POST', '/api/auth/recover', { username: f.u.value, code: f.k.value, newPassword: f.p.value, confirm: f.c.value });
          net.user = r.user; toast(`Senha redefinida. Restam ${r.recoveryCodesLeft} códigos de recuperação.`);
        }
        sfx('summon'); net.connect(); refresh();
        offerDeckImport();
      } catch (ex) { err.textContent = ex.message; sfx('error'); }
    };
    const kids = [h('div', { class: 'tabs' }, ...[['login', 'Entrar'], ['register', 'Criar conta'], ['recover', 'Recuperar']].map(([k, l]) => h('button', { type: 'button', class: 'btn small' + (mode === k ? ' on' : ''), onclick: () => { mode = k; draw(); } }, l)))];
    kids.push(field('u', 'Nome de usuário', 'text', { ac: 'username', max: 24 }));
    if (mode === 'register') kids.push(field('d', 'Nome público (opcional)', 'text', { max: 32 }));
    if (mode === 'recover') kids.push(field('k', 'Código de recuperação (ex.: ABCD-EFGH-JKLM)', 'text', { max: 20 }));
    kids.push(field('p', mode === 'login' ? 'Senha' : 'Nova senha (mínimo 12 caracteres)', 'password', { ac: mode === 'login' ? 'current-password' : 'new-password' }));
    if (mode !== 'login') kids.push(field('c', 'Confirmar senha', 'password', { ac: 'new-password' }));
    if (mode === 'register') kids.push(h('p', { class: 'muted small' }, 'Nome: 3–24 caracteres (letras, números, ponto, hífen, sublinhado). Acentos e maiúsculas não diferenciam nomes (João = joao). A senha é guardada apenas como hash Argon2id no servidor.'));
    if (mode === 'recover') kids.push(h('p', { class: 'muted small' }, 'Use um dos códigos de uso único exibidos no cadastro. Sem código válido não é possível recuperar a conta apenas pelo nome.'));
    kids.push(err, h('button', { class: 'btn primary', type: 'submit' }, mode === 'login' ? 'Entrar' : mode === 'register' ? 'Criar conta oficial' : 'Redefinir senha'));
    kids.push(h('p', { class: 'muted small' }, `Servidor: ${net.base || '(não configurado)'} · regras ${RULES_VERSION}`));
    box.replaceChildren(h('h3', {}, 'Conta oficial ECLIPSE'), h('form', { onsubmit: submit }, ...kids));
  };
  draw();
  return box;
}
function showRecoveryCodes(codes) {
  const text = `ECLIPSE — códigos de recuperação de ${net.user.username}\n(uso único; guarde em local seguro)\n\n${codes.join('\n')}\n`;
  modal(h('div', {}, h('h3', {}, 'Códigos de recuperação'), h('p', {}, 'Guarde estes códigos. Eles são exibidos apenas agora e permitem redefinir a senha se você esquecê-la. Cada um funciona uma única vez.'),
    h('pre', { class: 'codes' }, codes.join('\n')),
    h('div', { class: 'acts' }, h('button', { class: 'btn', onclick: () => download('eclipse-codigos-recuperacao.txt', text, 'text/plain') }, 'Baixar .txt'), h('button', { class: 'btn', onclick: () => navigator.clipboard?.writeText(codes.join('\n')).then(() => toast('Copiado.')) }, 'Copiar'), h('button', { class: 'btn primary', onclick: () => document.querySelector('.modal-back')?.remove() }, 'Já guardei'))), { dismissable: false });
}
async function offerDeckImport() {
  const local = deckStore.list().filter((d) => validateDeck(d.cards, d.format).length === 0);
  if (!local.length) return;
  try {
    const { decks } = await net.api('GET', '/api/decks');
    const missing = local.filter((d) => !decks.some((s) => s.name === d.name && JSON.stringify(s.cards) === JSON.stringify(d.cards)));
    if (!missing.length) return;
    if (await confirmDialog(`Você tem ${missing.length} baralho(s) local(is) válido(s). Deseja copiá-los para a sua conta? Nada no servidor será sobrescrito.`, { ok: 'Copiar para a conta' })) {
      for (const d of missing) await net.api('POST', '/api/decks', { name: d.name, format: d.format, cards: d.cards });
      toast('Baralhos copiados para a conta.');
    }
  } catch (e) { /* opcional */ }
}

// ---------------------------------------------------------------- seleção de baralho (oficiais + conta)
async function deckOptions(format) {
  let mine = [];
  try { mine = (await net.api('GET', '/api/decks')).decks.filter((d) => d.format === format && d.valid); } catch { /* ignora */ }
  return [...officialDecks.decks.filter((d) => d.format === format).map((d) => ({ ref: `off:${d.id}`, name: `${d.name} (oficial)` })), ...mine.map((d) => ({ ref: d.id, name: d.name }))];
}
function deckSelect(opts, value, onchange) {
  return h('select', { onchange: (e) => onchange(e.target.value) }, h('option', { value: '' }, '— escolha um baralho —'), ...opts.map((o) => h('option', { value: o.ref, selected: o.ref === value }, o.name)));
}

// ---------------------------------------------------------------- jogar
function playView(p) {
  let format = settings.get('onlineFormat') || 'supremo';
  const codeIn = h('input', { type: 'text', maxlength: 9, placeholder: 'CÓDIGO', class: 'code-input', autocomplete: 'off', style: { textTransform: 'uppercase', letterSpacing: '.2em' } });
  const fmtSel = h('select', { onchange: (e) => { format = e.target.value; settings.set('onlineFormat', format); drawQueueDecks(); } }, ...Object.entries(FORMAT_LABEL).map(([k, l]) => h('option', { value: k, selected: k === format }, l)));
  const qDeck = h('span', {});
  let qRef = '';
  const drawQueueDecks = async () => { const opts = await deckOptions(format); qRef = opts[0]?.ref || ''; qDeck.replaceChildren(deckSelect(opts, qRef, (v) => { qRef = v; })); };
  drawQueueDecks();
  const inRoom = state.room;
  p.append(
    h('div', { class: 'grid2' },
      h('div', { class: 'panel' }, h('h3', {}, 'Duelo privado por código'),
        h('p', { class: 'muted' }, 'Crie uma sala e compartilhe o código de 8 caracteres. Não é preciso ser amigo para entrar com um código válido. A sala expira em 30 minutos se a partida não começar.'),
        h('div', { class: 'row' }, h('label', {}, 'Formato ', fmtSel)),
        inRoom ? h('p', {}, `Você está na sala ${inRoom.code}. `, h('button', { class: 'btn small', onclick: () => { state.tab = 'sala'; refresh(); } }, 'Abrir sala'))
          : h('div', { class: 'row' }, h('button', { class: 'btn primary', onclick: () => net.send({ t: 'ROOM_CREATE', format }) }, 'Criar sala')),
        h('hr'),
        h('form', { class: 'row', onsubmit: (e) => { e.preventDefault(); net.send({ t: 'ROOM_JOIN', code: codeIn.value.trim() }); } }, codeIn, h('button', { class: 'btn', type: 'submit' }, 'Entrar por código'))),
      h('div', { class: 'panel' }, h('h3', {}, 'Encontrar adversário (casual)'),
        h('p', { class: 'muted' }, 'Busca um rival do mesmo formato e versão. Filas Clássica e Suprema não se misturam. Partidas casuais contam em recordes casuais.'),
        state.queue ? h('div', {}, h('p', { class: 'searching' }, `Procurando adversário (${FORMAT_LABEL[state.queue.format] || ''})…`), h('button', { class: 'btn danger', onclick: () => net.send({ t: 'QUEUE_LEAVE' }) }, 'Cancelar busca'))
          : h('div', { class: 'col' }, h('div', { class: 'row' }, h('span', {}, `Formato: ${FORMAT_LABEL[format]} · Baralho: `), qDeck), h('button', { class: 'btn primary', onclick: () => { if (!qRef) return toast('Escolha um baralho.', { err: true }); net.send({ t: 'QUEUE_JOIN', format, deckRef: qRef }); } }, 'Buscar partida')))),
    liveDuel ? h('div', { class: 'panel' }, h('p', {}, 'Você tem uma partida em andamento.'), h('button', { class: 'btn primary', onclick: () => { const d = liveDuel; liveDuel = null; startRemote(d.info); } }, 'Voltar à partida')) : null,
    h('div', { class: 'panel' }, h('h3', {}, 'Relógios desta edição'), h('p', { class: 'muted' }, `Decisão de turno: ${(net.helloInfo?.net?.turnMs || 90000) / 1000}s · reação: ${(net.helloInfo?.net?.reactionMs || 20000) / 1000}s · reconexão: ${(net.helloInfo?.net?.reconnectMs || 120000) / 1000}s. Ao expirar, reações são passadas e efeitos opcionais recusados; escolhas obrigatórias usam a primeira opção válida na ordem canônica. ${net.helloInfo?.net?.maxTimeouts || 3} expirações seguidas do relógio de turno = derrota por abandono. Se ambos ficarem desconectados além do prazo, a partida é anulada.`)));
}
function showProposal(m) {
  let left = m.expiresAt - net.now();
  const t = h('span', {}, fmtMs(left));
  const iv = setInterval(() => { left = m.expiresAt - net.now(); t.textContent = fmtMs(left); if (left <= 0) { clearInterval(iv); close(); } }, 250);
  const close = modal(h('div', {}, h('h3', {}, 'Adversário encontrado!'), h('p', {}, `${m.opponent} · ${FORMAT_LABEL[m.format]}. Confirmar em `, t),
    h('div', { class: 'acts' }, h('button', { class: 'btn', onclick: () => { net.send({ t: 'MATCH_CONFIRM', proposalId: m.proposalId, accept: false }); close(); } }, 'Recusar'),
      h('button', { class: 'btn primary', onclick: (e) => { net.send({ t: 'MATCH_CONFIRM', proposalId: m.proposalId, accept: true }); e.target.disabled = true; e.target.textContent = 'Aguardando rival…'; } }, 'Aceitar'))), { dismissable: false, onClose: () => clearInterval(iv) });
}

// ---------------------------------------------------------------- sala
function roomView(p) {
  const r = state.room;
  if (!r) { p.append(h('div', { class: 'panel' }, h('p', {}, 'Você não está em nenhuma sala.'), h('button', { class: 'btn primary', onclick: () => { state.tab = 'jogar'; refresh(); } }, 'Criar ou entrar'))); return; }
  const me = r.members.find((m) => m.userId === net.user.id);
  const deckBox = h('span', {});
  deckOptions(r.format).then((opts) => deckBox.replaceChildren(deckSelect(opts, me?.deckRef, (v) => v && net.send({ t: 'DECK_SELECTED', deckRef: v }))));
  const seat = (m, i) => h('div', { class: 'seat panel' + (m?.ready ? ' ready' : '') },
    m ? [h('div', { class: 'seat-name' }, m.avatarId ? h('span', { class: 'avatar' }, renderCard(m.avatarId, { size: 'mini' })) : null, h('b', {}, m.name), m.host ? ' 👑' : '', ` #${m.publicId}`),
      h('div', { class: 'muted' }, m.connected ? 'conectado' : 'desconectado', ' · ', m.hasDeck ? (m.deckValid ? 'baralho escolhido' : 'baralho inválido') : 'sem baralho', ' · ', m.ready ? 'PRONTO' : 'aguardando')]
      : h('div', { class: 'muted' }, `Lugar ${i + 1} livre — compartilhe o código`));
  const seats = [0, 1].map((i) => seat(r.members.find((m) => m.seat === i), i));
  const expires = h('span', {}); const iv = setInterval(() => { if (!document.body.contains(expires)) return clearInterval(iv); expires.textContent = r.state === 'em_partida' ? '' : `Expira em ${fmtMs(r.expiresAt - net.now())}`; }, 500);
  p.append(h('div', { class: 'panel room' },
    h('div', { class: 'row', style: { justifyContent: 'space-between' } }, h('h3', {}, `Sala ${r.mode === 'casual' ? 'casual' : 'privada'} · ${FORMAT_LABEL[r.format]}`), expires),
    h('div', { class: 'room-code', title: 'Código da sala' }, r.code),
    h('div', { class: 'row', style: { justifyContent: 'center' } },
      h('button', { class: 'btn small', onclick: () => navigator.clipboard?.writeText(r.code).then(() => toast('Código copiado.'), () => toast(r.code)) }, 'Copiar código'),
      navigator.share ? h('button', { class: 'btn small', onclick: () => navigator.share({ title: 'ECLIPSE', text: `Entre na minha sala do ECLIPSE: ${r.code}` }).catch(() => {}) }, 'Compartilhar') : null),
    h('div', { class: 'grid2' }, ...seats),
    r.state === 'em_partida' ? h('p', {}, 'Partida em andamento.', liveDuel ? h('button', { class: 'btn small', onclick: () => { const d = liveDuel; liveDuel = null; startRemote(d.info); } }, 'Voltar à partida') : null) : h('div', { class: 'col' },
      r.isHost ? h('div', { class: 'row' }, h('label', {}, 'Formato ', h('select', { onchange: (e) => net.send({ t: 'ROOM_FORMAT', format: e.target.value }) }, ...Object.entries(FORMAT_LABEL).map(([k, l]) => h('option', { value: k, selected: k === r.format }, l)))), h('span', { class: 'muted small' }, 'Mudar o formato invalida a prontidão.')) : null,
      h('div', { class: 'row' }, h('span', {}, 'Seu baralho: '), deckBox),
      h('div', { class: 'row' },
        h('button', { class: 'btn' + (me?.ready ? '' : ' primary'), onclick: () => net.send({ t: 'READY', ready: !me?.ready }) }, me?.ready ? 'Cancelar pronto' : 'Pronto'),
        r.isHost ? h('button', { class: 'btn primary', disabled: !r.canStart, onclick: () => net.send({ t: 'ROOM_START' }) }, 'Iniciar partida') : h('span', { class: 'muted' }, 'O anfitrião inicia quando ambos estiverem prontos.'),
        h('button', { class: 'btn danger', onclick: () => net.send({ t: 'ROOM_LEAVE' }) }, 'Sair da sala')),
      r.members.length < 2 ? inviteFriendsBox() : null),
    h('p', { class: 'muted small' }, `Versão da sala: regras ${r.rulesVersion} · catálogo ${r.catalogVersion}. O conteúdo e a ordem do baralho rival nunca são exibidos.`)));
}
function inviteFriendsBox() {
  const box = h('div', { class: 'panel inner' }, h('h4', {}, 'Convidar amigo'), h('p', { class: 'muted' }, 'Carregando amigos…'));
  net.api('GET', '/api/friends').then((f) => {
    const list = f.friends.filter((x) => x.presence === 'online');
    box.replaceChildren(h('h4', {}, 'Convidar amigo'), list.length ? h('div', { class: 'col' }, ...list.map((x) => h('div', { class: 'friend' }, h('span', { class: 'dot on' }), h('span', { class: 'nm' }, x.displayName), h('button', { class: 'btn small', onclick: () => { net.send({ t: 'INVITE', userId: x.id }); toast(`Convite enviado a ${x.displayName}.`); } }, 'Convidar')))) : h('p', { class: 'muted' }, 'Nenhum amigo online agora.'));
  }).catch(() => {});
  return box;
}

// ---------------------------------------------------------------- amigos
async function loadFriends() { try { state.friends = await net.api('GET', '/api/friends'); } catch (e) { toast(e.message, { err: true }); } if (state.tab === 'amigos') refresh(); }
function friendsView(p) {
  if (!state.friends) { p.append(h('p', { class: 'muted' }, 'Carregando…')); loadFriends(); return; }
  const f = state.friends;
  const act = async (fn, ok) => { try { await fn(); if (ok) toast(ok); await loadFriends(); } catch (e) { toast(e.message, { err: true }); } };
  const q = h('input', { type: 'text', placeholder: 'Nome de usuário ou ID público (#XXXXXXXX)', maxlength: 32 });
  const results = h('div', { class: 'col' });
  const search = async (e) => {
    e.preventDefault();
    try {
      const r = await net.api('GET', `/api/players/search?q=${encodeURIComponent(q.value.trim())}`);
      results.replaceChildren(...(r.players.length ? r.players.map((u) => h('div', { class: 'friend' }, h('span', { class: 'nm' }, `${u.displayName} (@${u.username}) #${u.publicId}`), h('button', { class: 'btn small', onclick: () => act(() => net.api('POST', '/api/friends/requests', { publicId: u.publicId }), 'Solicitação enviada.') }, 'Adicionar'))) : [h('p', { class: 'muted' }, 'Nenhum jogador encontrado.')]));
    } catch (ex) { toast(ex.message, { err: true }); }
  };
  const dot = (pr) => h('span', { class: 'dot' + (pr === 'online' ? ' on' : pr === 'em_partida' ? ' match' : ''), title: pr });
  p.append(
    h('div', { class: 'panel' }, h('h3', {}, 'Adicionar amigo'), h('p', { class: 'muted' }, `Seu ID público: #${net.user.publicId}`), h('form', { class: 'row', onsubmit: search }, q, h('button', { class: 'btn', type: 'submit' }, 'Buscar')), results),
    f.incoming.length ? h('div', { class: 'panel' }, h('h3', {}, 'Solicitações recebidas'), ...f.incoming.map((r) => h('div', { class: 'friend' }, h('span', { class: 'nm' }, `${r.user.displayName} #${r.user.publicId}`),
      h('button', { class: 'btn small primary', onclick: () => act(() => net.api('POST', `/api/friends/requests/${r.id}/accept`), 'Amizade aceita.') }, 'Aceitar'),
      h('button', { class: 'btn small', onclick: () => act(() => net.api('POST', `/api/friends/requests/${r.id}/decline`)) }, 'Recusar')))) : null,
    f.outgoing.length ? h('div', { class: 'panel' }, h('h3', {}, 'Solicitações enviadas'), ...f.outgoing.map((r) => h('div', { class: 'friend' }, h('span', { class: 'nm' }, `${r.user.displayName} #${r.user.publicId}`), h('button', { class: 'btn small', onclick: () => act(() => net.api('POST', `/api/friends/requests/${r.id}/cancel`)) }, 'Cancelar')))) : null,
    h('div', { class: 'panel' }, h('h3', {}, `Amigos (${f.friends.length})`), f.friends.length ? h('div', { class: 'col' }, ...f.friends.map((x) => h('div', { class: 'friend' }, dot(x.presence), h('span', { class: 'nm' }, `${x.displayName} #${x.publicId}`, h('span', { class: 'muted small' }, ` ${({ online: 'online', em_partida: 'em partida', offline: 'offline', oculto: '' })[x.presence]}`)),
      state.room && x.presence === 'online' ? h('button', { class: 'btn small', onclick: () => { net.send({ t: 'INVITE', userId: x.id }); toast('Convite enviado.'); } }, 'Convidar') : null,
      h('button', { class: 'btn small', onclick: async () => { if (await confirmDialog(`Remover ${x.displayName} dos amigos?`)) act(() => net.api('DELETE', `/api/friends/${x.id}`), 'Amizade removida.'); } }, 'Remover'),
      h('button', { class: 'btn small danger', onclick: async () => { if (await confirmDialog(`Bloquear ${x.displayName}? Solicitações e convites entre vocês serão cancelados.`, { danger: true, ok: 'Bloquear' })) act(() => net.api('POST', `/api/blocks/${x.id}`), 'Jogador bloqueado.'); } }, 'Bloquear')))) : h('p', { class: 'muted' }, 'Você ainda não tem amigos adicionados.')),
    f.blocked.length ? h('div', { class: 'panel' }, h('h3', {}, 'Bloqueados'), ...f.blocked.map((u) => h('div', { class: 'friend' }, h('span', { class: 'nm' }, u.displayName), h('button', { class: 'btn small', onclick: () => act(() => net.api('DELETE', `/api/blocks/${u.id}`), 'Desbloqueado.') }, 'Desbloquear')))) : null);
}

// ---------------------------------------------------------------- convites
function invitesView(p) {
  const box = h('div', { class: 'panel' }, h('h3', {}, 'Convites recebidos'), h('p', { class: 'muted' }, 'Carregando…'));
  p.append(box);
  net.api('GET', '/api/invites').then((r) => {
    state.invites = r.invites.map((i) => ({ id: i.id, from: { name: i.from.displayName, publicId: i.from.publicId }, format: i.format, expiresAt: i.expiresAt }));
    box.replaceChildren(h('h3', {}, 'Convites recebidos'), state.invites.length ? h('div', { class: 'col' }, ...state.invites.map((i) => h('div', { class: 'friend' }, h('span', { class: 'nm' }, `${i.from.name} · ${FORMAT_LABEL[i.format]} · expira em ${fmtMs(i.expiresAt - net.now())}`),
      h('button', { class: 'btn small primary', onclick: () => { net.send({ t: 'INVITE_ACCEPT', inviteId: i.id }); state.invites = state.invites.filter((x) => x.id !== i.id); state.tab = 'sala'; } }, 'Aceitar'),
      h('button', { class: 'btn small', onclick: () => { net.send({ t: 'INVITE_DECLINE', inviteId: i.id }); state.invites = state.invites.filter((x) => x.id !== i.id); refresh(); } }, 'Recusar')))) : h('p', { class: 'muted' }, 'Nenhum convite pendente.'));
  }).catch((e) => toast(e.message, { err: true }));
}

// ---------------------------------------------------------------- recordes e histórico
function recordsView(p) {
  const box = h('div', {}, h('p', { class: 'muted' }, 'Carregando…'));
  p.append(box);
  let page = 1; let format = ''; let mode = '';
  const load = async () => {
    try {
      const [{ records }, hist] = await Promise.all([net.api('GET', '/api/records/me'), net.api('GET', `/api/matches/history?page=${page}&size=15${format ? `&format=${format}` : ''}${mode ? `&mode=${mode}` : ''}`)]);
      const pct = (r) => (r.winRateDenominator ? `${Math.round(r.winRate * 100)}% (${r.wins}/${r.winRateDenominator})` : '—');
      const sel = (val, opts, on) => h('select', { onchange: (e) => { on(e.target.value); page = 1; load(); } }, ...opts.map(([v, l]) => h('option', { value: v, selected: v === val }, l)));
      box.replaceChildren(
        h('div', { class: 'panel' }, h('h3', {}, 'Recordes oficiais (calculados pelo servidor)'),
          records.length ? h('table', { class: 'rec' }, h('thead', {}, h('tr', {}, ...['Formato', 'Modo', 'Partidas', 'V', 'D', 'E', 'Taxa de vitórias', 'Sequência', 'Melhor seq.', 'Abandonos (V/D)', 'Anuladas', 'Maior dano', 'Maior cura', 'Vitória mais rápida'].map((x) => h('th', {}, x)))),
            h('tbody', {}, ...records.map((r) => h('tr', {}, ...[FORMAT_LABEL[r.format], r.mode, r.played, r.wins, r.losses, r.draws, pct(r), r.streak, r.bestStreak, `${r.abandonWins}/${r.abandonLosses}`, r.voided, r.bestDamage, r.bestHeal, r.fastestWinTurns ? `${r.fastestWinTurns} turnos` : '—'].map((x) => h('td', {}, String(x))))))) : h('p', { class: 'muted' }, 'Nenhuma partida online concluída ainda.'),
          h('p', { class: 'muted small' }, 'Taxa de vitórias = vitórias ÷ partidas concluídas válidas (denominador exibido). Empates contam no denominador; anuladas não contam. Resultados offline nunca viram recordes oficiais.')),
        h('div', { class: 'panel' }, h('div', { class: 'row', style: { justifyContent: 'space-between' } }, h('h3', {}, `Histórico (${hist.total})`),
          h('div', { class: 'row' }, sel(format, [['', 'Todos os formatos'], ['supremo', 'Supremo'], ['classico', 'Clássico']], (v) => { format = v; }), sel(mode, [['', 'Todos os modos'], ['privado', 'Privado'], ['casual', 'Casual']], (v) => { mode = v; }))),
          hist.matches.length ? h('table', { class: 'rec' }, h('thead', {}, h('tr', {}, ...['Data', 'Rival', 'Formato', 'Modo', 'Resultado', 'Motivo', 'Turnos', 'Dano PV', 'Cura'].map((x) => h('th', {}, x)))),
            h('tbody', {}, ...hist.matches.map((m) => h('tr', {}, ...[new Date(m.startedAt).toLocaleString(), m.opponent, FORMAT_LABEL[m.format], m.mode, RESULT[m.result] || m.result, REASON[m.reason] || m.reason || '', m.turns, m.stats?.pvDamage ?? '—', m.stats?.pvHeal ?? '—'].map((x) => h('td', {}, String(x ?? ''))))))) : h('p', { class: 'muted' }, 'Sem partidas.'),
          h('div', { class: 'row' }, h('button', { class: 'btn small', disabled: page <= 1, onclick: () => { page--; load(); } }, '← Anterior'), h('span', {}, `Página ${page} de ${Math.max(1, Math.ceil(hist.total / 15))}`), h('button', { class: 'btn small', disabled: page * 15 >= hist.total, onclick: () => { page++; load(); } }, 'Próxima →'))));
    } catch (e) { box.replaceChildren(h('p', { class: 'err' }, e.message)); }
  };
  load();
}

// ---------------------------------------------------------------- baralhos sincronizados
function decksView(p) {
  const box = h('div', { class: 'panel' }, h('p', { class: 'muted' }, 'Carregando…'));
  p.append(box);
  const load = async () => {
    try {
      const { decks } = await net.api('GET', '/api/decks');
      const local = deckStore.list();
      box.replaceChildren(h('h3', {}, `Baralhos da conta (${decks.length})`),
        h('p', { class: 'muted' }, 'Baralhos da conta ficam disponíveis em qualquer dispositivo ao entrar. Edite-os no editor local e envie novamente; conflitos de revisão são detectados.'),
        decks.length ? h('div', { class: 'col' }, ...decks.map((d) => h('div', { class: 'friend' }, h('span', { class: 'nm' }, `${d.name} · ${FORMAT_LABEL[d.format]} · ${Object.values(d.cards).reduce((a, b) => a + b, 0)} cartas · rev ${d.revision} ${d.valid ? '' : '· inválido'}`),
          h('button', { class: 'btn small', onclick: () => { deckStore.save({ name: d.name + ' (da conta)', format: d.format, cards: d.cards }); toast('Copiado para os baralhos locais.'); } }, 'Copiar para local'),
          h('button', { class: 'btn small danger', onclick: async () => { if (await confirmDialog(`Excluir "${d.name}" da conta?`, { danger: true, ok: 'Excluir' })) { try { await net.api('DELETE', `/api/decks/${d.id}`); load(); } catch (e) { toast(e.message, { err: true }); } } } }, 'Excluir')))) : h('p', { class: 'muted' }, 'Nenhum baralho na conta. Os oficiais estão sempre disponíveis.'),
        h('h4', {}, 'Enviar baralho local para a conta'),
        local.length ? h('div', { class: 'col' }, ...local.map((d) => { const errs = validateDeck(d.cards, d.format); return h('div', { class: 'friend' }, h('span', { class: 'nm' }, `${d.name} · ${FORMAT_LABEL[d.format]} ${errs.length ? '· inválido' : ''}`), h('button', { class: 'btn small', disabled: errs.length > 0, onclick: async () => { try { await net.api('POST', '/api/decks', { name: d.name, format: d.format, cards: d.cards }); toast('Enviado.'); load(); } catch (e) { toast(e.message, { err: true }); } } }, 'Enviar')); })) : h('p', { class: 'muted' }, 'Sem baralhos locais.'));
    } catch (e) { box.replaceChildren(h('p', { class: 'err' }, e.message)); }
  };
  load();
}

// ---------------------------------------------------------------- conta
function accountView(p) {
  const u = net.user;
  const name = h('input', { type: 'text', value: u.displayName, maxlength: 32 });
  const supremeIds = catalog.cards.filter((c) => Number(c.id) <= 15 || (Number(c.id) >= 91 && Number(c.id) <= 105)).map((c) => c.id);
  const avatar = h('select', {}, h('option', { value: '' }, 'Sem avatar'), ...supremeIds.map((id) => h('option', { value: id, selected: u.avatarId === id }, `${id} · ${D(id).nome_completo}`)));
  const showOnline = h('input', { type: 'checkbox', checked: net.me?.user?.showOnline !== false });
  const save = async () => { try { const r = await net.api('PATCH', '/api/me', { displayName: name.value, avatarId: avatar.value || null, showOnline: showOnline.checked }); net.user = { ...net.user, ...r.user }; toast('Perfil salvo.'); refresh(); } catch (e) { toast(e.message, { err: true }); } };
  const pw = {}; const pf = (k, l) => h('label', { class: 'field' }, h('span', {}, l), pw[k] = h('input', { type: 'password', autocomplete: k === 'cur' ? 'current-password' : 'new-password' }));
  p.append(
    h('div', { class: 'panel form' }, h('h3', {}, 'Perfil'), h('p', {}, `Usuário: @${u.username} · ID público: #${u.publicId}`),
      h('label', { class: 'field' }, h('span', {}, 'Nome público'), name), h('label', { class: 'field' }, h('span', {}, 'Avatar (personagem do catálogo)'), avatar),
      h('label', { class: 'check' }, showOnline, ' Mostrar meu estado online para amigos'), h('button', { class: 'btn primary', onclick: save }, 'Salvar perfil')),
    h('div', { class: 'panel form' }, h('h3', {}, 'Trocar senha'), pf('cur', 'Senha atual'), pf('new', 'Nova senha (mín. 12)'), pf('conf', 'Confirmar nova senha'),
      h('button', { class: 'btn', onclick: async () => { try { await net.api('POST', '/api/auth/password', { current: pw.cur.value, newPassword: pw.new.value, confirm: pw.conf.value }); toast('Senha alterada. Outras sessões foram encerradas.'); net.connect(); } catch (e) { toast(e.message, { err: true }); } } }, 'Alterar senha'),
      h('p', { class: 'muted small' }, `Códigos de recuperação restantes: ${net.me?.recoveryCodesLeft ?? '?'}`),
      h('button', { class: 'btn small', onclick: async () => { const pwd = prompt('Confirme sua senha para gerar novos códigos (os antigos deixam de valer):'); if (!pwd) return; try { const r = await net.api('POST', '/api/auth/recovery-codes', { password: pwd }); showRecoveryCodes(r.recoveryCodes); } catch (e) { toast(e.message, { err: true }); } } }, 'Gerar novos códigos de recuperação')),
    h('div', { class: 'panel' }, h('h3', {}, 'Sessão e dados'),
      h('div', { class: 'row' },
        h('button', { class: 'btn', onclick: async () => { try { await net.api('POST', '/api/auth/logout'); } catch { /* ignora */ } net.disconnect(); net.user = null; net.csrf = null; refresh(); } }, 'Sair da conta'),
        h('button', { class: 'btn', onclick: async () => { if (!(await confirmDialog('Encerrar a sessão em todos os dispositivos?'))) return; try { await net.api('POST', '/api/auth/logout-all'); } catch { /* ignora */ } net.disconnect(); net.user = null; refresh(); } }, 'Sair de todos os dispositivos'),
        h('button', { class: 'btn', onclick: async () => { try { const d = await net.api('GET', '/api/me/export'); download(`eclipse-dados-${u.username}.json`, JSON.stringify(d, null, 2)); } catch (e) { toast(e.message, { err: true }); } } }, 'Exportar meus dados'),
        h('button', { class: 'btn danger', onclick: async () => { const pwd = prompt('Excluir conta permanentemente. Digite sua senha para confirmar:'); if (!pwd) return; try { await net.api('DELETE', '/api/me', { password: pwd }); net.disconnect(); net.user = null; toast('Conta excluída.'); refresh(); } catch (e) { toast(e.message, { err: true }); } } }, 'Excluir conta')),
      h('p', { class: 'muted small' }, 'A exclusão remove perfil, amizades, baralhos e recordes; partidas concluídas permanecem apenas de forma anônima para a integridade do histórico do rival.')));
}

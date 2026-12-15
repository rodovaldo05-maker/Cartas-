// Hub em tempo real: presença, WebSocket, salas por código, convites, fila casual e partidas ao vivo.
import crypto from 'node:crypto';
import { WebSocketServer } from 'ws';
import { createDuel, validateDeck, decks as officialDecks, RULES_VERSION, CATALOG_VERSION } from '../shared/engine/index.js';
import { LiveMatch } from './match.js';
import { uuid, randomCode, randomToken } from './auth.js';
import { parseCookies } from './http.js';

const FORMATS = ['supremo', 'classico'];
const LIVE_ROOM = ['aguardando', 'pronta', 'em_partida'];
const MAX_MSG = 16 * 1024;

export class Hub {
  constructor({ db, cfg, auth, store, log, limiter }) {
    Object.assign(this, { db, cfg, auth, store, log, limiter });
    this.sockets = new Map(); // userId -> Set<ws>
    this.matches = new Map(); // matchId -> LiveMatch
    this.userMatch = new Map(); // userId -> matchId (partida ao vivo)
    this.queue = new Map(FORMATS.map((f) => [f, []]));
    this.proposals = new Map();
    this.roomChain = Promise.resolve();
    this.sweeper = setInterval(() => this.sweep().catch((e) => log.error?.('[hub] sweep', e)), 15000);
    this.sweeper.unref?.();
  }

  /** serializa mutações de salas/fila (servidor de processo único) */
  lock(fn) { const p = this.roomChain.then(fn, fn); this.roomChain = p.catch(() => {}); return p; }

  // ------------------------------------------------------------ presença
  isConnected(userId) { const s = this.sockets.get(userId); return !!(s && s.size); }
  sendToUser(userId, msg) {
    const set = this.sockets.get(userId); if (!set) return;
    const data = JSON.stringify(msg);
    for (const ws of set) if (ws.readyState === 1) ws.send(data);
  }
  presenceOf(userId) { return this.userMatch.has(userId) ? 'em_partida' : this.isConnected(userId) ? 'online' : 'offline'; }
  async notifyFriends(userId) {
    const rows = await this.db.all('SELECT user_low, user_high FROM friends WHERE user_low = $1 OR user_high = $1', [userId]);
    const u = await this.db.get('SELECT show_online FROM users WHERE id = $1', [userId]);
    const presence = u?.show_online ? this.presenceOf(userId) : 'oculto';
    for (const r of rows) { const other = r.user_low === userId ? r.user_high : r.user_low; this.sendToUser(other, { t: 'PRESENCE', userId, presence }); }
  }

  // ------------------------------------------------------------ WebSocket
  attach(server) {
    this.wss = new WebSocketServer({ noServer: true, maxPayload: MAX_MSG });
    server.on('upgrade', async (req, socket, head) => {
      try {
        const url = new URL(req.url, 'http://x');
        if (url.pathname !== '/ws') { socket.destroy(); return; }
        if (!this.originOk(req)) { socket.write('HTTP/1.1 403 Forbidden\r\n\r\n'); socket.destroy(); return; }
        const sess = await this.auth.sessionFromToken(parseCookies(req.headers.cookie).eclipse_session);
        if (!sess) { socket.write('HTTP/1.1 401 Unauthorized\r\n\r\n'); socket.destroy(); return; }
        this.wss.handleUpgrade(req, socket, head, (ws) => this.onSocket(ws, sess));
      } catch (e) { this.log.error?.('[ws] upgrade', e); socket.destroy(); }
    });
    this.heartbeat = setInterval(() => {
      for (const set of this.sockets.values()) for (const ws of set) {
        if (ws.alive === false) { ws.terminate(); continue; }
        ws.alive = false; try { ws.ping(); } catch { /* ignora */ }
      }
    }, 15000);
    this.heartbeat.unref?.();
  }
  originOk(req) {
    const origin = req.headers.origin;
    if (!origin) return true; // clientes não-navegador (testes de protocolo); cookies continuam obrigatórios
    if (this.cfg.allowedOrigins.includes(origin)) return true;
    try { return new URL(origin).host === req.headers.host; } catch { return false; }
  }
  onSocket(ws, sess) {
    const userId = sess.user.id;
    ws.user = sess.user; ws.sid = sess.sid; ws.alive = true; ws.hello = false;
    ws.bucket = { t: Date.now(), n: 0 };
    if (!this.sockets.has(userId)) this.sockets.set(userId, new Set());
    const wasOnline = this.isConnected(userId);
    this.sockets.get(userId).add(ws);
    ws.on('pong', () => { ws.alive = true; });
    ws.on('message', (data, isBinary) => this.onMessage(ws, data, isBinary));
    ws.on('close', () => {
      const set = this.sockets.get(userId); set?.delete(ws);
      if (!set?.size) {
        this.sockets.delete(userId);
        this.leaveQueue(userId, true);
        const mid = this.userMatch.get(userId); if (mid) this.matches.get(mid)?.onDisconnect(userId);
        this.lock(() => this.broadcastRoomOf(userId)).catch(() => {});
        this.notifyFriends(userId).catch(() => {});
      }
    });
    if (!wasOnline) this.notifyFriends(userId).catch(() => {});
  }
  send(ws, msg) { if (ws.readyState === 1) ws.send(JSON.stringify(msg)); }
  err(ws, message, code = 'erro', extra = {}) { this.send(ws, { t: 'ERROR', code, message, ...extra }); }

  async onMessage(ws, data, isBinary) {
    const now = Date.now();
    if (isBinary || data.length > MAX_MSG) { this.err(ws, 'Mensagem fora do formato.', 'schema'); return; }
    let msg; try { msg = JSON.parse(String(data)); } catch { this.err(ws, 'JSON inválido.', 'schema'); return; }
    if (!msg || typeof msg !== 'object' || typeof msg.t !== 'string') { this.err(ws, 'Mensagem fora do formato.', 'schema'); return; }
    if (now - ws.bucket.t > 1000) ws.bucket = { t: now, n: 0 };
    if (++ws.bucket.n > 30) {
      if (msg.t === 'ACTION_REQUEST') this.send(ws, { t: 'ACTION_RESULT', matchId: msg.matchId ?? null, commandId: msg.commandId ?? null, ok: false, error: 'Mensagens demais; aguarde um instante.', code: 'rate_limit' });
      else this.err(ws, 'Mensagens demais; aguarde.', 'rate_limit');
      return;
    }
    // sessão revogada (logout/troca de senha) encerra o socket
    const user = ws.user;
    try {
      if (msg.t === 'PING') return this.send(ws, { t: 'PONG', at: msg.at ?? null, serverNow: Date.now() });
      if (msg.t === 'HELLO') return await this.hello(ws, msg);
      if (!ws.hello) return this.err(ws, 'Envie HELLO primeiro.', 'hello');
      switch (msg.t) {
        case 'ROOM_CREATE': return await this.lock(() => this.roomCreate(ws, user, msg.format));
        case 'ROOM_JOIN': return await this.lock(() => this.roomJoinCode(ws, user, msg.code));
        case 'ROOM_LEAVE': return await this.lock(() => this.roomLeave(ws, user));
        case 'ROOM_FORMAT': return await this.lock(() => this.roomFormat(ws, user, msg.format));
        case 'DECK_SELECTED': return await this.lock(() => this.roomDeck(ws, user, msg.deckRef));
        case 'READY': return await this.lock(() => this.roomReady(ws, user, !!msg.ready));
        case 'ROOM_START': return await this.lock(() => this.roomStart(ws, user));
        case 'ROOM_STATE': return await this.lock(() => this.broadcastRoomOf(user.id, ws));
        case 'INVITE': return await this.lock(() => this.invite(ws, user, msg.userId));
        case 'INVITE_ACCEPT': return await this.lock(() => this.inviteAccept(ws, user, msg.inviteId));
        case 'INVITE_DECLINE': return await this.lock(() => this.inviteDecline(ws, user, msg.inviteId));
        case 'QUEUE_JOIN': return await this.lock(() => this.queueJoin(ws, user, msg.format, msg.deckRef));
        case 'QUEUE_LEAVE': return await this.lock(() => { this.leaveQueue(user.id); this.send(ws, { t: 'QUEUE_STATE', searching: false }); });
        case 'MATCH_CONFIRM': return await this.lock(() => this.proposalAnswer(ws, user, msg.proposalId, !!msg.accept));
        case 'ACTION_REQUEST': return await this.action(ws, user, msg);
        case 'SNAPSHOT_REQUEST': return this.snapshotReq(ws, user, msg.matchId);
        case 'REMATCH': return await this.lock(() => this.rematch(ws, user, msg.matchId, msg.accept !== false));
        default: return this.err(ws, 'Tipo de mensagem desconhecido.', 'schema');
      }
    } catch (e) {
      this.log.error?.('[ws] erro', msg.t, e);
      this.err(ws, e.userMessage || 'Erro interno do servidor.', e.code || 'erro');
    }
  }
  async hello(ws, msg) {
    if (msg.rulesVersion !== RULES_VERSION || msg.catalogVersion !== CATALOG_VERSION) {
      this.send(ws, { t: 'ERROR', code: 'version', message: `Versão incompatível. Servidor: regras ${RULES_VERSION}, catálogo ${CATALOG_VERSION}. Atualize o cliente.`, server: { rulesVersion: RULES_VERSION, catalogVersion: CATALOG_VERSION } });
      return;
    }
    ws.hello = true;
    const mid = this.userMatch.get(ws.user.id);
    const room = await this.currentRoom(ws.user.id);
    this.send(ws, {
      t: 'HELLO_OK', user: ws.user, serverNow: Date.now(), rulesVersion: RULES_VERSION, catalogVersion: CATALOG_VERSION,
      net: { turnMs: this.cfg.turnMs, reactionMs: this.cfg.reactionMs, reconnectMs: this.cfg.reconnectMs, maxTimeouts: this.cfg.maxTimeouts },
      activeMatch: mid ? this.matches.get(mid)?.info(this.matches.get(mid).seatOf(ws.user.id)) : null,
      room: room ? await this.roomView(room, ws.user.id) : null,
    });
    if (mid) this.matches.get(mid)?.onConnect(ws.user.id);
    else if (room) await this.lock(() => this.broadcastRoom(room.id));
  }

  // ------------------------------------------------------------ baralhos
  async resolveDeck(userId, ref) {
    if (typeof ref !== 'string' || ref.length > 80) return null;
    if (ref.startsWith('off:')) {
      const d = officialDecks.decks.find((x) => x.id === ref.slice(4));
      return d ? { ref, name: d.name, format: d.format, cards: { ...d.cards }, official: true } : null;
    }
    const row = await this.db.get('SELECT id, name, format FROM decks WHERE id = $1 AND owner_id = $2', [ref, userId]);
    if (!row) return null;
    const cards = {};
    for (const c of await this.db.all('SELECT card_id, quantity FROM deck_cards WHERE deck_id = $1', [ref])) cards[c.card_id] = Number(c.quantity);
    return { ref, name: row.name, format: row.format, cards };
  }

  // ------------------------------------------------------------ salas
  async currentRoom(userId) {
    return this.db.get(`SELECT r.* FROM rooms r JOIN room_members m ON m.room_id = r.id WHERE m.user_id = $1 AND r.state IN ('aguardando','pronta','em_partida') ORDER BY r.created_at DESC LIMIT 1`, [userId]);
  }
  async members(roomId) { return this.db.all('SELECT m.*, u.display_name, u.public_id, u.avatar_id FROM room_members m JOIN users u ON u.id = m.user_id WHERE m.room_id = $1 ORDER BY m.seat', [roomId]); }
  async roomView(room, viewerId) {
    const ms = await this.members(room.id);
    const out = [];
    for (const m of ms) {
      const deck = m.deck_id ? await this.resolveDeck(m.user_id, m.deck_id) : null;
      const valid = !!deck && deck.format === room.format && validateDeck(deck.cards, room.format).length === 0;
      out.push({
        seat: m.seat, userId: m.user_id, name: m.display_name, publicId: m.public_id, avatarId: m.avatar_id,
        host: m.user_id === room.host_id, connected: this.isConnected(m.user_id), ready: !!m.ready, hasDeck: !!deck, deckValid: valid,
        // o deck do rival nunca é revelado: só o próprio jogador vê nome/referência
        deckName: m.user_id === viewerId && deck ? deck.name : undefined, deckRef: m.user_id === viewerId ? m.deck_id : undefined,
      });
    }
    const full = out.length === 2;
    return {
      id: room.id, code: room.code, format: room.format, mode: room.mode, state: room.state, expiresAt: room.expires_at, matchId: room.match_id,
      revision: room.revision, rulesVersion: RULES_VERSION, catalogVersion: CATALOG_VERSION, members: out,
      canStart: room.state === 'pronta' && full && out.every((m) => m.ready && m.deckValid && m.connected) && room.host_id === viewerId,
      isHost: room.host_id === viewerId,
    };
  }
  async broadcastRoom(roomId) {
    const room = await this.db.get('SELECT * FROM rooms WHERE id = $1', [roomId]); if (!room) return;
    for (const m of await this.members(roomId)) this.sendToUser(m.user_id, { t: 'ROOM_STATE', room: await this.roomView(room, m.user_id) });
  }
  async broadcastRoomOf(userId, ws) {
    const room = await this.currentRoom(userId);
    if (!room) { if (ws) this.send(ws, { t: 'ROOM_STATE', room: null }); return; }
    await this.broadcastRoom(room.id);
  }
  async busyReason(userId, exceptRoomId = null) {
    if (this.userMatch.has(userId)) return 'Você já está em uma partida.';
    const r = await this.currentRoom(userId);
    if (r && r.id !== exceptRoomId) return `Você já está na sala ${r.code}. Saia dela primeiro.`;
    if ([...this.queue.values()].some((q) => q.some((e) => e.userId === userId))) return 'Você está na fila de busca. Cancele a busca primeiro.';
    return null;
  }
  async newCode(t) {
    for (let i = 0; i < 20; i++) {
      const code = randomCode(8);
      const ex = await t.get(`SELECT 1 AS x FROM rooms WHERE code = $1 AND state IN ('aguardando','pronta','em_partida')`, [code]);
      if (!ex) return code;
    }
    throw Object.assign(new Error('sem código'), { userMessage: 'Não foi possível gerar um código agora. Tente novamente.' });
  }
  async roomCreate(ws, user, format, mode = 'privado') {
    if (!FORMATS.includes(format)) return this.err(ws, 'Formato inválido.', 'format');
    if (!this.limiter.hit(`room-create:${user.id}`, 10, 60000)) return this.err(ws, 'Muitas salas criadas; aguarde um minuto.', 'rate_limit');
    const busy = await this.busyReason(user.id); if (busy) return this.err(ws, busy, 'busy');
    const id = uuid(); const now = Date.now();
    await this.db.tx(async (t) => {
      const code = await this.newCode(t);
      await t.run('INSERT INTO rooms (id, code, host_id, format, mode, state, created_at, expires_at) VALUES ($1,$2,$3,$4,$5,$6,$7,$8)', [id, code, user.id, format, mode, 'aguardando', now, now + this.cfg.roomTtlMs]);
      await t.run('INSERT INTO room_members (room_id, user_id, seat, ready, joined_at) VALUES ($1,$2,$3,0,$4)', [id, user.id, 0, now]);
    });
    this.send(ws, { t: 'ROOM_JOINED', roomId: id });
    await this.broadcastRoom(id);
  }
  async roomJoinCode(ws, user, code) {
    const ipKey = `room-join:${user.id}`;
    if (!this.limiter.hit(ipKey, 12, 60000)) return this.err(ws, 'Muitas tentativas de entrada; aguarde um minuto.', 'rate_limit');
    const c = String(code || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
    const generic = () => this.err(ws, 'Código inválido, expirado ou sala indisponível.', 'room_code');
    if (c.length !== 8) return generic();
    const room = await this.db.get(`SELECT * FROM rooms WHERE code = $1 AND state IN ('aguardando','pronta','em_partida')`, [c]);
    if (!room || room.expires_at < Date.now() && room.state !== 'em_partida') return generic();
    return this.joinRoom(ws, user, room);
  }
  async joinRoom(ws, user, room) {
    const ms = await this.members(room.id);
    if (ms.some((m) => m.user_id === user.id)) { this.send(ws, { t: 'ROOM_JOINED', roomId: room.id }); await this.broadcastRoom(room.id); if (room.match_id && this.matches.has(room.match_id)) this.matches.get(room.match_id).onConnect(user.id); return; }
    if (room.state === 'em_partida') return this.err(ws, 'A partida desta sala já começou.', 'room_started');
    if (room.mode !== 'privado') return this.err(ws, 'Código inválido, expirado ou sala indisponível.', 'room_code');
    if (ms.length >= 2) return this.err(ws, 'A sala está cheia.', 'room_full');
    const busy = await this.busyReason(user.id); if (busy) return this.err(ws, busy, 'busy');
    if (ms.length && await this.blocked(user.id, ms[0].user_id)) return this.err(ws, 'Código inválido, expirado ou sala indisponível.', 'room_code');
    const seat = ms.some((m) => m.seat === 0) ? 1 : 0;
    await this.db.tx(async (t) => {
      await t.run('INSERT INTO room_members (room_id, user_id, seat, ready, joined_at) VALUES ($1,$2,$3,0,$4)', [room.id, user.id, seat, Date.now()]);
      await t.run("UPDATE rooms SET revision = revision + 1, state = 'aguardando' WHERE id = $1", [room.id]);
    });
    this.send(ws, { t: 'ROOM_JOINED', roomId: room.id });
    await this.broadcastRoom(room.id);
  }
  async roomLeave(ws, user) {
    const room = await this.currentRoom(user.id);
    if (!room) { this.send(ws, { t: 'ROOM_STATE', room: null }); return; }
    if (room.state === 'em_partida') return this.err(ws, 'A partida está em andamento. Use "Desistir" para sair.', 'in_match');
    const others = (await this.members(room.id)).filter((m) => m.user_id !== user.id);
    await this.db.tx(async (t) => {
      await t.run('DELETE FROM room_members WHERE room_id = $1 AND user_id = $2', [room.id, user.id]);
      if (!others.length) await t.run("UPDATE rooms SET state = 'fechada', revision = revision + 1 WHERE id = $1", [room.id]);
      else {
        // anfitrião sai: transfere ao outro; prontidão é reiniciada
        await t.run("UPDATE rooms SET host_id = $1, state = 'aguardando', revision = revision + 1 WHERE id = $2", [room.host_id === user.id ? others[0].user_id : room.host_id, room.id]);
        await t.run('UPDATE room_members SET ready = 0 WHERE room_id = $1', [room.id]);
      }
      await t.run("UPDATE invitations SET status = 'cancelada' WHERE room_id = $1 AND sender_id = $2 AND status = 'pendente'", [room.id, user.id]);
    });
    this.send(ws, { t: 'ROOM_STATE', room: null });
    await this.broadcastRoom(room.id);
  }
  async roomFormat(ws, user, format) {
    if (!FORMATS.includes(format)) return this.err(ws, 'Formato inválido.', 'format');
    const room = await this.currentRoom(user.id);
    if (!room || room.state === 'em_partida') return this.err(ws, 'Sem sala editável.', 'room');
    if (room.host_id !== user.id) return this.err(ws, 'Apenas o anfitrião muda o formato.', 'host');
    await this.db.tx(async (t) => {
      await t.run("UPDATE rooms SET format = $1, state = 'aguardando', revision = revision + 1 WHERE id = $2", [format, room.id]);
      await t.run('UPDATE room_members SET ready = 0 WHERE room_id = $1', [room.id]); // mudança de formato invalida prontidão
    });
    await this.broadcastRoom(room.id);
  }
  async roomDeck(ws, user, deckRef) {
    const room = await this.currentRoom(user.id);
    if (!room || room.state === 'em_partida') return this.err(ws, 'Sem sala editável.', 'room');
    const deck = await this.resolveDeck(user.id, deckRef);
    if (!deck) return this.err(ws, 'Baralho não encontrado.', 'deck');
    if (deck.format !== room.format) return this.err(ws, `Este baralho é do formato ${deck.format}; a sala é ${room.format}.`, 'deck_format');
    const errs = validateDeck(deck.cards, room.format);
    if (errs.length) return this.err(ws, `Baralho inválido: ${errs.slice(0, 3).join('; ')}`, 'deck_invalid');
    await this.db.tx(async (t) => {
      await t.run('UPDATE room_members SET deck_id = $1, ready = 0 WHERE room_id = $2 AND user_id = $3', [deck.ref, room.id, user.id]); // trocar deck invalida prontidão
      await t.run("UPDATE rooms SET state = 'aguardando', revision = revision + 1 WHERE id = $1", [room.id]);
    });
    await this.broadcastRoom(room.id);
  }
  async roomReady(ws, user, ready) {
    const room = await this.currentRoom(user.id);
    if (!room || room.state === 'em_partida') return this.err(ws, 'Sem sala editável.', 'room');
    const me = (await this.members(room.id)).find((m) => m.user_id === user.id);
    if (ready) {
      const deck = me.deck_id ? await this.resolveDeck(user.id, me.deck_id) : null;
      if (!deck || deck.format !== room.format || validateDeck(deck.cards, room.format).length) return this.err(ws, 'Escolha um baralho válido para o formato da sala antes de confirmar.', 'deck');
    }
    await this.db.run('UPDATE room_members SET ready = $1 WHERE room_id = $2 AND user_id = $3', [ready ? 1 : 0, room.id, user.id]);
    const ms = await this.members(room.id);
    const state = ms.length === 2 && ms.every((m) => m.ready) ? 'pronta' : 'aguardando';
    await this.db.run('UPDATE rooms SET state = $1, revision = revision + 1 WHERE id = $2', [state, room.id]);
    await this.broadcastRoom(room.id);
  }
  async roomStart(ws, user) {
    const room = await this.currentRoom(user.id);
    if (!room) return this.err(ws, 'Sem sala.', 'room');
    if (room.host_id !== user.id) return this.err(ws, 'Apenas o anfitrião inicia a partida.', 'host');
    if (room.state !== 'pronta') return this.err(ws, 'Os dois duelistas precisam estar prontos.', 'not_ready');
    const ms = await this.members(room.id);
    if (ms.length !== 2 || !ms.every((m) => m.ready && this.isConnected(m.user_id))) return this.err(ws, 'Os dois duelistas precisam estar conectados e prontos.', 'not_ready');
    const decks = [];
    for (const m of ms) {
      const d = await this.resolveDeck(m.user_id, m.deck_id);
      if (!d || d.format !== room.format || validateDeck(d.cards, room.format).length) return this.err(ws, 'Um dos baralhos deixou de ser válido.', 'deck');
      decks[m.seat] = d.cards;
    }
    const matchId = uuid();
    const r = await this.db.run("UPDATE rooms SET state = 'em_partida', match_id = $1, revision = revision + 1 WHERE id = $2 AND state = 'pronta'", [matchId, room.id]);
    if (r.changes !== 1) return this.err(ws, 'A sala mudou; tente novamente.', 'conflict');
    const seats = []; ms.forEach((m) => { seats[m.seat] = { userId: m.user_id, name: m.display_name }; });
    await this.startMatch({ matchId, roomId: room.id, mode: room.mode, format: room.format, seats, decks });
    await this.broadcastRoom(room.id);
  }

  async startMatch({ matchId, roomId, mode, format, seats, decks }) {
    const seed = randomToken(18);
    const first = crypto.randomInt(2);
    const st = createDuel({ decks, names: seats.map((s) => s.name), seed, format, mode: 'online', first });
    st.events = [];
    const m = new LiveMatch({ id: matchId, roomId, mode, format, seats, st, hub: this, cfg: this.cfg, store: this.store, log: this.log });
    try { await this.store.createMatch({ id: matchId, roomId, mode, format, seed, seats, decks, st }); } catch (e) {
      this.log.error?.('[hub] falha ao criar partida', e);
      if (roomId) await this.db.run("UPDATE rooms SET state = 'aguardando', match_id = NULL WHERE id = $1", [roomId]);
      throw Object.assign(e, { userMessage: 'Falha ao criar a partida no banco de dados.' });
    }
    this.matches.set(matchId, m);
    for (const s of seats) { this.userMatch.set(s.userId, matchId); this.leaveQueue(s.userId, true); }
    seats.forEach((s, i) => { this.sendToUser(s.userId, { t: 'MATCH_START', ...m.info(i) }); m.sendSnapshot(i); });
    for (const [i, s] of seats.entries()) if (!this.isConnected(s.userId)) m.markDisconnected(i, Date.now());
    m.schedule();
    m.broadcast([]);
    for (const s of seats) this.notifyFriends(s.userId).catch(() => {});
    this.log.info?.(`[match] ${matchId} iniciada (${format}/${mode})`);
    return m;
  }
  onMatchEnded(m) {
    for (const s of m.seats) if (this.userMatch.get(s.userId) === m.id) this.userMatch.delete(s.userId);
    for (const s of m.seats) this.notifyFriends(s.userId).catch(() => {});
    // mantém a partida em memória por alguns minutos para revanche/snapshot final
    setTimeout(() => { if (this.matches.get(m.id) === m) { m.dispose(); this.matches.delete(m.id); } }, 10 * 60000).unref?.();
    if (m.roomId) this.lock(() => this.broadcastRoom(m.roomId)).catch(() => {});
  }

  async action(ws, user, msg) {
    const m = this.matches.get(String(msg.matchId || ''));
    if (!m) return this.send(ws, { t: 'ACTION_RESULT', matchId: msg.matchId ?? null, commandId: msg.commandId ?? null, ok: false, error: 'Partida não encontrada.', code: 'no_match' });
    const seat = m.seatOf(user.id);
    if (seat < 0) return this.send(ws, { t: 'ACTION_RESULT', matchId: m.id, commandId: msg.commandId ?? null, ok: false, error: 'Você não participa desta partida.', code: 'forbidden' });
    const r = await m.request(seat, msg);
    this.send(ws, r);
    if (!r.ok && r.code === 'stale') this.send(ws, m.snapshot(seat));
  }
  snapshotReq(ws, user, matchId) {
    const m = this.matches.get(String(matchId || ''));
    const seat = m ? m.seatOf(user.id) : -1;
    if (!m || seat < 0) return this.err(ws, 'Partida não encontrada.', 'no_match');
    this.send(ws, m.snapshot(seat));
  }
  async rematch(ws, user, matchId, accept) {
    const m = this.matches.get(String(matchId || ''));
    const seat = m ? m.seatOf(user.id) : -1;
    if (!m || seat < 0 || !m.ended) return this.err(ws, 'Revanche indisponível.', 'rematch');
    if (m.rematchDone) return this.err(ws, 'Revanche já iniciada.', 'rematch');
    const other = m.seats[1 - seat].userId;
    if (!accept) { m.rematch.clear(); this.sendToUser(other, { t: 'REMATCH', matchId: m.id, state: 'recusada' }); return; }
    if (this.userMatch.has(user.id) || this.userMatch.has(other)) return this.err(ws, 'Um dos jogadores já está em outra partida.', 'busy');
    m.rematch.add(seat);
    if (m.rematch.size < 2) { this.sendToUser(other, { t: 'REMATCH', matchId: m.id, state: 'pedida' }); this.send(ws, { t: 'REMATCH', matchId: m.id, state: 'aguardando' }); return; }
    if (!this.isConnected(other)) return this.err(ws, 'O rival não está conectado.', 'offline');
    m.rematchDone = true;
    const decks = (await this.db.all('SELECT seat, deck_snapshot FROM match_players WHERE match_id = $1 ORDER BY seat', [m.id])).map((r) => JSON.parse(r.deck_snapshot));
    const matchId2 = uuid();
    if (m.roomId) await this.db.run("UPDATE rooms SET state = 'em_partida', match_id = $1, revision = revision + 1 WHERE id = $2", [matchId2, m.roomId]);
    await this.startMatch({ matchId: matchId2, roomId: m.roomId, mode: m.mode, format: m.format, seats: m.seats, decks });
  }

  // ------------------------------------------------------------ convites
  async blocked(a, b) {
    return !!(await this.db.get('SELECT 1 AS x FROM blocks WHERE (blocker_id = $1 AND blocked_id = $2) OR (blocker_id = $2 AND blocked_id = $1)', [a, b]));
  }
  async areFriends(a, b) {
    const [lo, hi] = a < b ? [a, b] : [b, a];
    return !!(await this.db.get('SELECT 1 AS x FROM friends WHERE user_low = $1 AND user_high = $2', [lo, hi]));
  }
  async invite(ws, user, toId) {
    if (typeof toId !== 'string' || toId === user.id) return this.err(ws, 'Convite inválido.', 'invite');
    if (!this.limiter.hit(`invite:${user.id}`, 20, 60000)) return this.err(ws, 'Convites demais; aguarde.', 'rate_limit');
    const room = await this.currentRoom(user.id);
    if (!room || room.state === 'em_partida' || room.mode !== 'privado') return this.err(ws, 'Crie uma sala antes de convidar.', 'room');
    if ((await this.members(room.id)).length >= 2) return this.err(ws, 'A sala já está cheia.', 'room_full');
    if (!(await this.areFriends(user.id, toId)) || await this.blocked(user.id, toId)) return this.err(ws, 'Só é possível convidar amigos.', 'invite');
    const id = uuid(); const now = Date.now();
    await this.db.run("UPDATE invitations SET status = 'substituida' WHERE sender_id = $1 AND recipient_id = $2 AND status = 'pendente'", [user.id, toId]);
    await this.db.run('INSERT INTO invitations (id, sender_id, recipient_id, room_id, status, created_at, expires_at) VALUES ($1,$2,$3,$4,$5,$6,$7)', [id, user.id, toId, room.id, 'pendente', now, now + this.cfg.inviteTtlMs]);
    const inv = { id, from: { userId: user.id, name: user.displayName, publicId: user.publicId }, format: room.format, expiresAt: now + this.cfg.inviteTtlMs };
    this.sendToUser(toId, { t: 'INVITE', invite: inv });
    this.send(ws, { t: 'INVITE_SENT', inviteId: id, to: toId });
  }
  async inviteAccept(ws, user, inviteId) {
    const inv = await this.db.get('SELECT * FROM invitations WHERE id = $1 AND recipient_id = $2', [String(inviteId || ''), user.id]);
    if (!inv || inv.status !== 'pendente') return this.err(ws, 'Convite inválido ou cancelado.', 'invite');
    if (inv.expires_at < Date.now()) { await this.db.run("UPDATE invitations SET status = 'expirada' WHERE id = $1", [inv.id]); return this.err(ws, 'O convite expirou.', 'invite_expired'); }
    if (await this.blocked(user.id, inv.sender_id)) return this.err(ws, 'Convite inválido ou cancelado.', 'invite');
    const room = await this.db.get(`SELECT * FROM rooms WHERE id = $1 AND state IN ('aguardando','pronta')`, [inv.room_id]);
    if (!room || room.expires_at < Date.now()) return this.err(ws, 'A sala do convite não está mais disponível.', 'invite_room');
    await this.db.run("UPDATE invitations SET status = 'aceita' WHERE id = $1", [inv.id]);
    await this.joinRoom(ws, user, room);
    this.sendToUser(inv.sender_id, { t: 'INVITE_UPDATE', inviteId: inv.id, status: 'aceita' });
  }
  async inviteDecline(ws, user, inviteId) {
    const inv = await this.db.get('SELECT * FROM invitations WHERE id = $1 AND recipient_id = $2', [String(inviteId || ''), user.id]);
    if (!inv || inv.status !== 'pendente') return this.err(ws, 'Convite inválido.', 'invite');
    await this.db.run("UPDATE invitations SET status = 'recusada' WHERE id = $1", [inv.id]);
    this.sendToUser(inv.sender_id, { t: 'INVITE_UPDATE', inviteId: inv.id, status: 'recusada' });
    this.send(ws, { t: 'INVITE_UPDATE', inviteId: inv.id, status: 'recusada' });
  }

  // ------------------------------------------------------------ fila casual
  async queueJoin(ws, user, format, deckRef) {
    if (!FORMATS.includes(format)) return this.err(ws, 'Formato inválido.', 'format');
    const busy = await this.busyReason(user.id); if (busy) return this.err(ws, busy, 'busy');
    const deck = await this.resolveDeck(user.id, deckRef);
    if (!deck || deck.format !== format || validateDeck(deck.cards, format).length) return this.err(ws, 'Escolha um baralho válido para o formato.', 'deck');
    if ([...this.proposals.values()].some((p) => p.entries.some((e) => e.userId === user.id))) return this.err(ws, 'Confirme a partida encontrada.', 'busy');
    const q = this.queue.get(format);
    q.push({ userId: user.id, name: user.displayName, deck: deck.cards, at: Date.now() });
    this.send(ws, { t: 'QUEUE_STATE', searching: true, format, since: Date.now() });
    await this.tryPair(format);
  }
  leaveQueue(userId, silent = false) {
    for (const q of this.queue.values()) { const i = q.findIndex((e) => e.userId === userId); if (i >= 0) q.splice(i, 1); }
    if (!silent) this.sendToUser(userId, { t: 'QUEUE_STATE', searching: false });
  }
  async tryPair(format) {
    const q = this.queue.get(format);
    for (let i = 0; i < q.length; i++) for (let j = i + 1; j < q.length; j++) {
      const a = q[i], b = q[j];
      if (a.userId === b.userId || await this.blocked(a.userId, b.userId)) continue;
      q.splice(j, 1); q.splice(i, 1);
      const id = uuid();
      const p = { id, format, entries: [a, b], accepted: new Set(), timer: null };
      p.timer = setTimeout(() => this.lock(() => this.proposalTimeout(id)), this.cfg.matchConfirmMs); p.timer.unref?.();
      this.proposals.set(id, p);
      for (const e of p.entries) this.sendToUser(e.userId, { t: 'MATCH_FOUND', proposalId: id, format, expiresAt: Date.now() + this.cfg.matchConfirmMs, opponent: (e === a ? b : a).name });
      return this.tryPair(format);
    }
  }
  async proposalAnswer(ws, user, id, accept) {
    const p = this.proposals.get(String(id || ''));
    if (!p || !p.entries.some((e) => e.userId === user.id)) return this.err(ws, 'Proposta expirada.', 'proposal');
    if (!accept) return this.proposalFail(p, [user.id]);
    p.accepted.add(user.id);
    if (p.accepted.size < 2) { this.send(ws, { t: 'QUEUE_STATE', searching: true, confirmed: true, format: p.format }); return; }
    clearTimeout(p.timer); this.proposals.delete(p.id);
    if (!p.entries.every((e) => this.isConnected(e.userId))) return this.proposalFail(p, p.entries.filter((e) => !this.isConnected(e.userId)).map((e) => e.userId));
    // casual: sala técnica sem código público
    const roomId = uuid(); const matchId = uuid(); const now = Date.now();
    await this.db.tx(async (t) => {
      const code = await this.newCode(t);
      await t.run('INSERT INTO rooms (id, code, host_id, format, mode, state, match_id, created_at, expires_at) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)', [roomId, code, p.entries[0].userId, p.format, 'casual', 'em_partida', matchId, now, now + this.cfg.roomTtlMs]);
      for (const [i, e] of p.entries.entries()) await t.run('INSERT INTO room_members (room_id, user_id, seat, ready, joined_at) VALUES ($1,$2,$3,1,$4)', [roomId, e.userId, i, now]);
    });
    await this.startMatch({ matchId, roomId, mode: 'casual', format: p.format, seats: p.entries.map((e) => ({ userId: e.userId, name: e.name })), decks: p.entries.map((e) => e.deck) });
  }
  async proposalFail(p, failedUserIds) {
    clearTimeout(p.timer); this.proposals.delete(p.id);
    for (const e of p.entries) {
      if (failedUserIds.includes(e.userId)) this.sendToUser(e.userId, { t: 'QUEUE_STATE', searching: false, reason: 'Partida recusada ou não confirmada.' });
      else { this.queue.get(p.format).unshift({ ...e, at: Date.now() }); this.sendToUser(e.userId, { t: 'QUEUE_STATE', searching: true, format: p.format, reason: 'O adversário não confirmou; voltando à fila.' }); }
    }
    await this.tryPair(p.format);
  }
  async proposalTimeout(id) {
    const p = this.proposals.get(id); if (!p) return;
    await this.proposalFail(p, p.entries.filter((e) => !p.accepted.has(e.userId)).map((e) => e.userId));
  }

  // ------------------------------------------------------------ manutenção
  async sweep() {
    const now = Date.now();
    const expired = await this.db.all("SELECT id FROM rooms WHERE state IN ('aguardando','pronta') AND expires_at < $1", [now]);
    for (const r of expired) {
      await this.lock(async () => {
        const ms = await this.members(r.id);
        await this.db.run("UPDATE rooms SET state = 'expirada', revision = revision + 1 WHERE id = $1 AND state IN ('aguardando','pronta')", [r.id]);
        for (const m of ms) this.sendToUser(m.user_id, { t: 'ROOM_CLOSED', roomId: r.id, reason: 'A sala expirou (30 minutos sem iniciar).' });
      });
    }
    await this.db.run("UPDATE invitations SET status = 'expirada' WHERE status = 'pendente' AND expires_at < $1", [now]);
    await this.db.run('DELETE FROM sessions WHERE expires_at < $1 OR (revoked_at IS NOT NULL AND revoked_at < $2)', [now, now - 7 * 86400000]);
  }

  /** após reinício: recupera partidas em andamento a partir do último snapshot durável, ou anula com motivo */
  async recover() {
    const list = await this.store.loadActiveMatches();
    for (const { row, snap, players, seq } of list) {
      const seats = players.map((p) => ({ userId: p.user_id, name: p.display_name }));
      let st = null, stats = null;
      try { if (snap) { st = JSON.parse(snap); stats = st.__meta?.stats || null; delete st.__meta; st.events = []; } } catch { st = null; }
      if (!st || st.rev !== row.revision || seats.length !== 2) {
        const fake = { id: row.id, roomId: row.room_id, format: row.format, mode: row.mode, seats, st: st || { turn: row.turns, rev: row.revision }, stats: [{}, {}] };
        await this.store.finishMatch(fake, { status: 'anulada', winner: null, reason: 'falha_servidor' });
        this.log.warn?.(`[recover] partida ${row.id} anulada (snapshot ausente/divergente)`);
        continue;
      }
      const m = new LiveMatch({ id: row.id, roomId: row.room_id, mode: row.mode, format: row.format, seats, st, stats, seq, hub: this, cfg: this.cfg, store: this.store, log: this.log });
      this.matches.set(m.id, m);
      for (const s of seats) this.userMatch.set(s.userId, m.id);
      const now = Date.now();
      seats.forEach((_, i) => m.markDisconnected(i, now));
      if (st.result) await m.serial(() => m.finish()); else m.schedule();
      this.log.info?.(`[recover] partida ${row.id} restaurada na revisão ${st.rev}`);
    }
  }
  close() { clearInterval(this.sweeper); clearInterval(this.heartbeat); for (const m of this.matches.values()) m.dispose(); for (const p of this.proposals.values()) clearTimeout(p.timer); for (const set of this.sockets.values()) for (const ws of set) ws.terminate(); this.wss?.close(); }
  /** encerra sockets de um usuário (logout em todos os dispositivos) */
  kick(userId, sid = null) { const set = this.sockets.get(userId); if (!set) return; for (const ws of set) if (!sid || ws.sid === sid) ws.close(4001, 'sessão encerrada'); }
}

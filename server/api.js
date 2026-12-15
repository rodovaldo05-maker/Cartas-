// API HTTP JSON: contas, perfil, baralhos, jogadores, amizades, bloqueios, convites, salas, recordes e histórico.
import { Router, HttpError, readJson, sendJson, setCookie, parseCookies, clientIp, str } from './http.js';
import { hashPassword, verifyPassword, dummyVerify, needsRehash, usernameKey, validateUsername, validatePassword, cleanDisplayName, uuid, publicIdNew, PASSWORD_ALGO } from './auth.js';
import { validateDeck, DEFS, RULES_VERSION, CATALOG_VERSION, decks as officialDecks } from '../shared/engine/index.js';
import { recordView } from './store.js';

const COOKIE = 'eclipse_session';
const FORMATS = ['supremo', 'classico'];
const pageArgs = (q) => { const page = Math.max(1, Math.min(1000, Number(q.get('page')) || 1)); const size = Math.max(1, Math.min(50, Number(q.get('size')) || 20)); return { page, size, offset: (page - 1) * size }; };
const userPublic = (u) => ({ id: u.id, username: u.username, displayName: u.display_name ?? u.displayName, publicId: u.public_id ?? u.publicId, avatarId: u.avatar_id ?? u.avatarId ?? null });

export function makeApi({ db, cfg, auth, hub, limiter, log }) {
  const r = new Router();
  const authed = { auth: true };
  const open = { auth: false, csrf: false };

  const startSession = async (res, t, userId, req) => {
    const s = await auth.createSession(t, userId, req.headers['user-agent']);
    setCookie(res, COOKIE, s.token, { maxAge: cfg.sessionDays * 86400, secure: cfg.secureCookies, sameSite: cfg.cookieSameSite });
    return s;
  };
  const audit = (t, userId, kind, detail) => t.run('INSERT INTO audit_log (id, at, user_id, kind, detail) VALUES ($1,$2,$3,$4,$5)', [uuid(), Date.now(), userId, kind, detail ? JSON.stringify(detail) : null]);

  // ------------------------------------------------------------ sistema
  r.add('GET', '/api/health', async () => {
    try { await db.get('SELECT 1 AS ok'); } catch { throw new HttpError(503, 'Banco de dados indisponível.', 'db_down'); }
    return { ok: true, db: db.kind, time: Date.now() };
  }, open);
  r.add('GET', '/api/version', async () => ({ rulesVersion: RULES_VERSION, catalogVersion: CATALOG_VERSION, passwordAlgo: PASSWORD_ALGO, net: { turnMs: cfg.turnMs, reactionMs: cfg.reactionMs, reconnectMs: cfg.reconnectMs, maxTimeouts: cfg.maxTimeouts }, roomTtlMs: cfg.roomTtlMs }), open);

  // ------------------------------------------------------------ contas
  r.add('POST', '/api/auth/register', async ({ req, res, body, ip }) => {
    limiter.check(`register:${ip}`, cfg.registerPerHour, 3600000, 'Muitos cadastros a partir deste endereço. Tente mais tarde.');
    const e1 = validateUsername(body.username); if (e1) throw new HttpError(400, e1, 'username');
    const e2 = validatePassword(body.password, body.confirm); if (e2) throw new HttpError(400, e2, 'password');
    const username = body.username.trim(); const key = usernameKey(username);
    const display = cleanDisplayName(body.displayName, username);
    const hash = await hashPassword(body.password);
    const id = uuid(); const now = Date.now();
    try {
      return await db.tx(async (t) => {
        if (await t.get('SELECT 1 AS x FROM users WHERE username_key = $1', [key])) throw new HttpError(409, 'Este nome de usuário não está disponível.', 'username_taken');
        let pid; for (let i = 0; i < 10; i++) { pid = publicIdNew(); if (!(await t.get('SELECT 1 AS x FROM users WHERE public_id = $1', [pid]))) break; }
        await t.run('INSERT INTO users (id, username, username_key, display_name, public_id, password_hash, created_at, last_seen_at) VALUES ($1,$2,$3,$4,$5,$6,$7,$8)', [id, username, key, display, pid, hash, now, now]);
        const codes = await auth.newRecoveryCodes(t, id);
        const s = await startSession(res, t, id, req);
        await audit(t, id, 'register');
        return { user: userPublic({ id, username, display_name: display, public_id: pid }), csrf: s.csrf, recoveryCodes: codes };
      });
    } catch (e) {
      if (e instanceof HttpError) throw e;
      if (/unique|UNIQUE/.test(String(e.message))) throw new HttpError(409, 'Este nome de usuário não está disponível.', 'username_taken');
      throw e;
    }
  }, open);

  r.add('POST', '/api/auth/login', async ({ req, res, body, ip }) => {
    const username = str(body.username, 64); const pw = str(body.password, 300);
    const key = usernameKey(username.trim());
    limiter.check(`login-ip:${ip}`, 30, 15 * 60000);
    limiter.check(`login-user:${key}`, 10, 15 * 60000, 'Muitas tentativas para esta conta. Aguarde 15 minutos.');
    const u = await db.get('SELECT * FROM users WHERE username_key = $1', [key]);
    const ok = u && u.status === 'active' ? await verifyPassword(u.password_hash, pw) : await dummyVerify(pw);
    if (!ok) throw new HttpError(401, 'Usuário ou senha incorretos.', 'login');
    limiter.reset(`login-user:${key}`);
    if (needsRehash(u.password_hash)) await db.run('UPDATE users SET password_hash = $1 WHERE id = $2', [await hashPassword(pw), u.id]);
    return db.tx(async (t) => {
      const s = await startSession(res, t, u.id, req);
      await t.run('UPDATE users SET last_seen_at = $1 WHERE id = $2', [Date.now(), u.id]);
      await audit(t, u.id, 'login');
      return { user: userPublic(u), csrf: s.csrf };
    });
  }, open);

  r.add('POST', '/api/auth/logout', async ({ res, sess }) => {
    await auth.revokeSession(sess.sid);
    setCookie(res, COOKIE, '', { maxAge: 0, secure: cfg.secureCookies, sameSite: cfg.cookieSameSite });
    hub.kick(sess.user.id, sess.sid);
    return { ok: true };
  }, authed);

  r.add('POST', '/api/auth/logout-all', async ({ res, sess }) => {
    await db.tx((t) => auth.revokeAll(t, sess.user.id));
    await auth.revokeSession(sess.sid);
    setCookie(res, COOKIE, '', { maxAge: 0, secure: cfg.secureCookies, sameSite: cfg.cookieSameSite });
    hub.kick(sess.user.id);
    return { ok: true };
  }, authed);

  r.add('POST', '/api/auth/recover', async ({ req, res, body, ip }) => {
    limiter.check(`recover-ip:${ip}`, 10, 3600000);
    const key = usernameKey(str(body.username, 64).trim());
    limiter.check(`recover-user:${key}`, 5, 3600000, 'Muitas tentativas de recuperação para esta conta. Tente mais tarde.');
    const e2 = validatePassword(body.newPassword, body.confirm); if (e2) throw new HttpError(400, e2, 'password');
    const u = await db.get('SELECT * FROM users WHERE username_key = $1', [key]);
    const generic = new HttpError(400, 'Usuário ou código de recuperação inválido.', 'recover');
    if (!u || u.status !== 'active') throw generic;
    const hash = await hashPassword(body.newPassword);
    return db.tx(async (t) => {
      if (!(await auth.useRecoveryCode(t, u.id, str(body.code, 40)))) throw generic;
      await t.run('UPDATE users SET password_hash = $1, revision = revision + 1 WHERE id = $2', [hash, u.id]);
      await auth.revokeAll(t, u.id);
      const s = await startSession(res, t, u.id, req);
      const left = await t.get('SELECT COUNT(*) AS n FROM recovery_codes WHERE user_id = $1 AND used_at IS NULL', [u.id]);
      await audit(t, u.id, 'recover');
      hub.kick(u.id);
      return { user: userPublic(u), csrf: s.csrf, recoveryCodesLeft: Number(left.n) };
    });
  }, open);

  r.add('POST', '/api/auth/password', async ({ req, res, body, sess }) => {
    limiter.check(`pw:${sess.user.id}`, 10, 3600000);
    const u = await db.get('SELECT password_hash FROM users WHERE id = $1', [sess.user.id]);
    if (!(await verifyPassword(u.password_hash, str(body.current, 300)))) throw new HttpError(400, 'Senha atual incorreta.', 'password');
    const e2 = validatePassword(body.newPassword, body.confirm); if (e2) throw new HttpError(400, e2, 'password');
    const hash = await hashPassword(body.newPassword);
    return db.tx(async (t) => {
      await t.run('UPDATE users SET password_hash = $1, revision = revision + 1 WHERE id = $2', [hash, sess.user.id]);
      await auth.revokeAll(t, sess.user.id); // encerra todas as sessões antigas
      await t.run('UPDATE sessions SET revoked_at = $1 WHERE id = $2', [Date.now(), sess.sid]);
      const s = await startSession(res, t, sess.user.id, req);
      await audit(t, sess.user.id, 'password_change');
      hub.kick(sess.user.id);
      return { ok: true, csrf: s.csrf };
    });
  }, authed);

  r.add('POST', '/api/auth/recovery-codes', async ({ body, sess }) => {
    const u = await db.get('SELECT password_hash FROM users WHERE id = $1', [sess.user.id]);
    if (!(await verifyPassword(u.password_hash, str(body.password, 300)))) throw new HttpError(400, 'Senha incorreta.', 'password');
    return db.tx(async (t) => ({ recoveryCodes: await auth.newRecoveryCodes(t, sess.user.id) }));
  }, authed);

  // ------------------------------------------------------------ perfil
  r.add('GET', '/api/me', async ({ sess }) => {
    const u = await db.get('SELECT * FROM users WHERE id = $1', [sess.user.id]);
    const left = await db.get('SELECT COUNT(*) AS n FROM recovery_codes WHERE user_id = $1 AND used_at IS NULL', [u.id]);
    return { user: { ...userPublic(u), createdAt: u.created_at, showOnline: !!u.show_online, revision: u.revision }, csrf: sess.csrf, recoveryCodesLeft: Number(left.n), rulesVersion: RULES_VERSION, catalogVersion: CATALOG_VERSION };
  }, { auth: true, csrf: false });

  // estado da sessão sem erro quando não autenticado (evita 401 ruidoso no carregamento do cliente)
  r.add('GET', '/api/session', async ({ req }) => {
    const sess = await auth.sessionFromToken(parseCookies(req.headers.cookie)[COOKIE]);
    if (!sess) return { user: null };
    const u = await db.get('SELECT * FROM users WHERE id = $1', [sess.user.id]);
    const left = await db.get('SELECT COUNT(*) AS n FROM recovery_codes WHERE user_id = $1 AND used_at IS NULL', [u.id]);
    return { user: { ...userPublic(u), createdAt: u.created_at, showOnline: !!u.show_online, revision: u.revision }, csrf: sess.csrf, recoveryCodesLeft: Number(left.n), rulesVersion: RULES_VERSION, catalogVersion: CATALOG_VERSION };
  }, open);

  r.add('PATCH', '/api/me', async ({ body, sess }) => {
    const sets = []; const vals = [];
    if (body.displayName !== undefined) { vals.push(cleanDisplayName(body.displayName, sess.user.username)); sets.push(`display_name = $${vals.length}`); }
    if (body.avatarId !== undefined) {
      const a = body.avatarId === null ? null : str(body.avatarId, 3);
      if (a !== null && (!DEFS[a] || !/^\d{3}$/.test(a))) throw new HttpError(400, 'Avatar inválido.', 'avatar');
      vals.push(a); sets.push(`avatar_id = $${vals.length}`);
    }
    if (body.showOnline !== undefined) { vals.push(body.showOnline ? 1 : 0); sets.push(`show_online = $${vals.length}`); }
    if (!sets.length) throw new HttpError(400, 'Nada para alterar.');
    vals.push(sess.user.id);
    await db.run(`UPDATE users SET ${sets.join(', ')}, revision = revision + 1 WHERE id = $${vals.length}`, vals);
    const u = await db.get('SELECT * FROM users WHERE id = $1', [sess.user.id]);
    return { user: { ...userPublic(u), showOnline: !!u.show_online } };
  }, authed);

  r.add('GET', '/api/me/export', async ({ sess }) => {
    const id = sess.user.id;
    const u = await db.get('SELECT id, username, display_name, public_id, avatar_id, created_at, last_seen_at, show_online FROM users WHERE id = $1', [id]);
    const decks = await listDecks(id);
    const friends = await friendList(id);
    const records = (await db.all('SELECT * FROM player_records WHERE user_id = $1', [id])).map(recordView);
    const matches = await db.all('SELECT m.id, m.format, m.mode, m.status, m.result_reason, m.started_at, m.ended_at, m.turns, p.seat, p.result, p.stats FROM match_players p JOIN matches m ON m.id = p.match_id WHERE p.user_id = $1 ORDER BY m.started_at DESC', [id]);
    return { exportedAt: Date.now(), user: u, decks, friends: friends.friends.map((f) => ({ publicId: f.publicId, displayName: f.displayName, since: f.since })), records, matches: matches.map((m) => ({ ...m, stats: m.stats ? JSON.parse(m.stats) : null })) };
  }, { auth: true, csrf: false });

  r.add('DELETE', '/api/me', async ({ res, body, sess }) => {
    const u = await db.get('SELECT password_hash FROM users WHERE id = $1', [sess.user.id]);
    if (!(await verifyPassword(u.password_hash, str(body.password, 300)))) throw new HttpError(400, 'Senha incorreta.', 'password');
    if (hub.userMatch.has(sess.user.id)) throw new HttpError(409, 'Termine a partida em andamento antes de excluir a conta.');
    await db.tx(async (t) => {
      // partidas concluídas são preservadas de forma anônima (user_id vira NULL via ON DELETE SET NULL)
      await t.run("UPDATE match_players SET display_name = 'Conta excluída' WHERE user_id = $1", [sess.user.id]);
      await t.run('DELETE FROM users WHERE id = $1', [sess.user.id]);
      await audit(t, null, 'account_deleted');
    });
    setCookie(res, COOKIE, '', { maxAge: 0, secure: cfg.secureCookies, sameSite: cfg.cookieSameSite });
    hub.kick(sess.user.id);
    return { ok: true };
  }, authed);

  // ------------------------------------------------------------ baralhos
  async function listDecks(userId) {
    const rows = await db.all('SELECT * FROM decks WHERE owner_id = $1 ORDER BY updated_at DESC', [userId]);
    const out = [];
    for (const d of rows) {
      const cards = {}; for (const c of await db.all('SELECT card_id, quantity FROM deck_cards WHERE deck_id = $1', [d.id])) cards[c.card_id] = Number(c.quantity);
      out.push({ id: d.id, name: d.name, format: d.format, catalogVersion: d.catalog_version, revision: d.revision, cards, createdAt: d.created_at, updatedAt: d.updated_at, valid: validateDeck(cards, d.format).length === 0 });
    }
    return out;
  }
  const checkDeckBody = (b, partial = false) => {
    const out = {};
    if (!partial || b.name !== undefined) { out.name = cleanDisplayName(b.name, 'Baralho'); }
    if (!partial || b.format !== undefined) { if (!FORMATS.includes(b.format)) throw new HttpError(400, 'Formato inválido.', 'format'); out.format = b.format; }
    if (!partial || b.cards !== undefined) {
      if (!b.cards || typeof b.cards !== 'object' || Array.isArray(b.cards) || Object.keys(b.cards).length > 160) throw new HttpError(400, 'Lista de cartas inválida.', 'cards');
      const cards = {};
      for (const [id, n] of Object.entries(b.cards)) { if (!/^\d{3}$/.test(id) || !DEFS[id] || !Number.isInteger(n) || n < 0 || n > 3) throw new HttpError(400, `Carta inválida: ${String(id).slice(0, 8)}`, 'cards'); if (n > 0) cards[id] = n; }
      out.cards = cards;
    }
    return out;
  };
  const writeCards = async (t, deckId, cards) => {
    await t.run('DELETE FROM deck_cards WHERE deck_id = $1', [deckId]);
    for (const [id, n] of Object.entries(cards)) await t.run('INSERT INTO deck_cards (deck_id, card_id, quantity) VALUES ($1,$2,$3)', [deckId, id, n]);
  };
  r.add('GET', '/api/decks', async ({ sess }) => ({ decks: await listDecks(sess.user.id), official: officialDecks.decks.map((d) => ({ id: `off:${d.id}`, name: d.name, format: d.format, official: true })) }), { auth: true, csrf: false });
  r.add('POST', '/api/decks', async ({ body, sess }) => {
    const d = checkDeckBody(body);
    const n = await db.get('SELECT COUNT(*) AS n FROM decks WHERE owner_id = $1', [sess.user.id]);
    if (Number(n.n) >= 50) throw new HttpError(400, 'Limite de 50 baralhos por conta.');
    const id = uuid(); const now = Date.now();
    await db.tx(async (t) => {
      await t.run('INSERT INTO decks (id, owner_id, name, format, catalog_version, revision, created_at, updated_at) VALUES ($1,$2,$3,$4,$5,1,$6,$6)', [id, sess.user.id, d.name, d.format, CATALOG_VERSION, now]);
      await writeCards(t, id, d.cards);
    });
    return { deck: (await listDecks(sess.user.id)).find((x) => x.id === id), errors: validateDeck(d.cards, d.format) };
  }, authed);
  r.add('PATCH', '/api/decks/:id', async ({ params, body, sess }) => {
    const d = checkDeckBody(body, true);
    const cur = await db.get('SELECT * FROM decks WHERE id = $1 AND owner_id = $2', [params.id, sess.user.id]);
    if (!cur) throw new HttpError(404, 'Baralho não encontrado.');
    if (body.revision !== undefined && body.revision !== cur.revision) throw new HttpError(409, 'Este baralho foi alterado em outro dispositivo. Recarregue e escolha qual versão manter.', 'deck_conflict');
    await db.tx(async (t) => {
      await t.run('UPDATE decks SET name = $1, format = $2, catalog_version = $3, revision = revision + 1, updated_at = $4 WHERE id = $5', [d.name ?? cur.name, d.format ?? cur.format, CATALOG_VERSION, Date.now(), cur.id]);
      if (d.cards) await writeCards(t, cur.id, d.cards);
    });
    const deck = (await listDecks(sess.user.id)).find((x) => x.id === cur.id);
    return { deck, errors: validateDeck(deck.cards, deck.format) };
  }, authed);
  r.add('DELETE', '/api/decks/:id', async ({ params, sess }) => {
    const x = await db.run('DELETE FROM decks WHERE id = $1 AND owner_id = $2', [params.id, sess.user.id]);
    if (!x.changes) throw new HttpError(404, 'Baralho não encontrado.');
    return { ok: true };
  }, authed);

  // ------------------------------------------------------------ jogadores
  r.add('GET', '/api/players/search', async ({ query, sess }) => {
    limiter.check(`search:${sess.user.id}`, 60, 60000);
    const q = str(query.get('q'), 32).trim();
    if (q.length < 2) return { players: [] };
    const key = usernameKey(q).replace(/[%_\\]/g, '');
    const rows = await db.all(`SELECT id, username, display_name, public_id, avatar_id FROM users WHERE status = 'active' AND id <> $1 AND (username_key LIKE $2 OR public_id = $3)
      AND id NOT IN (SELECT blocker_id FROM blocks WHERE blocked_id = $1) ORDER BY username_key LIMIT 20`, [sess.user.id, `${key}%`, q.toUpperCase().replace(/^#/, '')]);
    return { players: rows.map(userPublic) };
  }, { auth: true, csrf: false });
  r.add('GET', '/api/players/:publicId', async ({ params, sess }) => {
    const u = await db.get("SELECT id, username, display_name, public_id, avatar_id, created_at FROM users WHERE public_id = $1 AND status = 'active'", [str(params.publicId, 12).toUpperCase()]);
    if (!u) throw new HttpError(404, 'Jogador não encontrado.');
    const records = (await db.all('SELECT * FROM player_records WHERE user_id = $1', [u.id])).map(recordView);
    return { player: { ...userPublic(u), createdAt: u.created_at }, records, friend: await hub.areFriends(sess.user.id, u.id) };
  }, { auth: true, csrf: false });

  // ------------------------------------------------------------ amizades
  async function friendList(userId) {
    const fr = await db.all(`SELECT u.id, u.username, u.display_name, u.public_id, u.avatar_id, u.show_online, u.last_seen_at, f.created_at AS since FROM friends f
      JOIN users u ON u.id = CASE WHEN f.user_low = $1 THEN f.user_high ELSE f.user_low END WHERE f.user_low = $1 OR f.user_high = $1 ORDER BY u.display_name`, [userId]);
    const inc = await db.all("SELECT r.id, r.created_at, u.id AS uid, u.username, u.display_name, u.public_id, u.avatar_id FROM friend_requests r JOIN users u ON u.id = r.sender_id WHERE r.receiver_id = $1 AND r.status = 'pending' ORDER BY r.created_at DESC", [userId]);
    const out = await db.all("SELECT r.id, r.created_at, u.id AS uid, u.username, u.display_name, u.public_id, u.avatar_id FROM friend_requests r JOIN users u ON u.id = r.receiver_id WHERE r.sender_id = $1 AND r.status = 'pending' ORDER BY r.created_at DESC", [userId]);
    const bl = await db.all('SELECT u.id, u.username, u.display_name, u.public_id, u.avatar_id FROM blocks b JOIN users u ON u.id = b.blocked_id WHERE b.blocker_id = $1', [userId]);
    const req = (x) => ({ id: x.id, createdAt: x.created_at, user: userPublic({ id: x.uid, username: x.username, display_name: x.display_name, public_id: x.public_id, avatar_id: x.avatar_id }) });
    return {
      friends: fr.map((f) => ({ ...userPublic(f), since: f.since, presence: f.show_online ? hub.presenceOf(f.id) : 'oculto' })),
      incoming: inc.map(req), outgoing: out.map(req), blocked: bl.map(userPublic),
    };
  }
  r.add('GET', '/api/friends', async ({ sess }) => friendList(sess.user.id), { auth: true, csrf: false });
  r.add('POST', '/api/friends/requests', async ({ body, sess }) => {
    limiter.check(`friendreq:${sess.user.id}`, 20, 3600000, 'Muitas solicitações de amizade; tente mais tarde.');
    const target = body.publicId ? await db.get("SELECT id FROM users WHERE public_id = $1 AND status = 'active'", [str(body.publicId, 12).toUpperCase().replace(/^#/, '')])
      : body.username ? await db.get("SELECT id FROM users WHERE username_key = $1 AND status = 'active'", [usernameKey(str(body.username, 64).trim())]) : null;
    const notFound = new HttpError(404, 'Jogador não encontrado.', 'not_found');
    if (!target) throw notFound;
    const me = sess.user.id, other = target.id;
    if (other === me) throw new HttpError(400, 'Você não pode enviar solicitação para si mesmo.', 'self');
    if (await hub.blocked(me, other)) throw notFound; // não revela bloqueio
    if (await hub.areFriends(me, other)) throw new HttpError(409, 'Vocês já são amigos.', 'already');
    const now = Date.now();
    return db.tx(async (t) => {
      const reverse = await t.get("SELECT id FROM friend_requests WHERE sender_id = $1 AND receiver_id = $2 AND status = 'pending'", [other, me]);
      if (reverse) { // solicitação cruzada: vira amizade
        await t.run("UPDATE friend_requests SET status = 'accepted', updated_at = $1 WHERE id = $2", [now, reverse.id]);
        const [lo, hi] = me < other ? [me, other] : [other, me];
        await t.run('INSERT INTO friends (user_low, user_high, created_at) VALUES ($1,$2,$3) ON CONFLICT DO NOTHING', [lo, hi, now]);
        hub.sendToUser(other, { t: 'FRIENDS_CHANGED' });
        return { ok: true, friends: true };
      }
      if (await t.get("SELECT 1 AS x FROM friend_requests WHERE sender_id = $1 AND receiver_id = $2 AND status = 'pending'", [me, other])) throw new HttpError(409, 'Solicitação já enviada.', 'duplicate');
      const id = uuid();
      await t.run('INSERT INTO friend_requests (id, sender_id, receiver_id, status, created_at, updated_at) VALUES ($1,$2,$3,$4,$5,$5)', [id, me, other, 'pending', now]);
      hub.sendToUser(other, { t: 'FRIENDS_CHANGED' });
      return { ok: true, requestId: id };
    });
  }, authed);
  const respond = (action) => async ({ params, sess }) => {
    const rq = await db.get('SELECT * FROM friend_requests WHERE id = $1', [params.id]);
    if (!rq || rq.status !== 'pending') throw new HttpError(404, 'Solicitação não encontrada.');
    const me = sess.user.id;
    if (action === 'cancel' ? rq.sender_id !== me : rq.receiver_id !== me) throw new HttpError(404, 'Solicitação não encontrada.');
    const now = Date.now();
    await db.tx(async (t) => {
      const status = action === 'accept' ? 'accepted' : action === 'decline' ? 'declined' : 'canceled';
      const x = await t.run("UPDATE friend_requests SET status = $1, updated_at = $2 WHERE id = $3 AND status = 'pending'", [status, now, rq.id]);
      if (x.changes !== 1) throw new HttpError(409, 'Solicitação já respondida.');
      if (action === 'accept') { const [lo, hi] = rq.sender_id < rq.receiver_id ? [rq.sender_id, rq.receiver_id] : [rq.receiver_id, rq.sender_id]; await t.run('INSERT INTO friends (user_low, user_high, created_at) VALUES ($1,$2,$3) ON CONFLICT DO NOTHING', [lo, hi, now]); }
    });
    hub.sendToUser(action === 'cancel' ? rq.receiver_id : rq.sender_id, { t: 'FRIENDS_CHANGED' });
    return { ok: true };
  };
  r.add('POST', '/api/friends/requests/:id/accept', respond('accept'), authed);
  r.add('POST', '/api/friends/requests/:id/decline', respond('decline'), authed);
  r.add('POST', '/api/friends/requests/:id/cancel', respond('cancel'), authed);
  r.add('DELETE', '/api/friends/:id', async ({ params, sess }) => {
    const me = sess.user.id, other = params.id; const [lo, hi] = me < other ? [me, other] : [other, me];
    const x = await db.run('DELETE FROM friends WHERE user_low = $1 AND user_high = $2', [lo, hi]);
    if (!x.changes) throw new HttpError(404, 'Amizade não encontrada.');
    hub.sendToUser(other, { t: 'FRIENDS_CHANGED' });
    return { ok: true };
  }, authed);
  r.add('POST', '/api/blocks/:id', async ({ params, sess }) => {
    const me = sess.user.id, other = params.id;
    if (me === other) throw new HttpError(400, 'Você não pode bloquear a si mesmo.');
    if (!(await db.get('SELECT 1 AS x FROM users WHERE id = $1', [other]))) throw new HttpError(404, 'Jogador não encontrado.');
    const [lo, hi] = me < other ? [me, other] : [other, me]; const now = Date.now();
    await db.tx(async (t) => {
      await t.run('INSERT INTO blocks (blocker_id, blocked_id, created_at) VALUES ($1,$2,$3) ON CONFLICT DO NOTHING', [me, other, now]);
      await t.run('DELETE FROM friends WHERE user_low = $1 AND user_high = $2', [lo, hi]);
      await t.run("UPDATE friend_requests SET status = 'canceled', updated_at = $1 WHERE status = 'pending' AND ((sender_id = $2 AND receiver_id = $3) OR (sender_id = $3 AND receiver_id = $2))", [now, me, other]);
      await t.run("UPDATE invitations SET status = 'cancelada' WHERE status = 'pendente' AND ((sender_id = $1 AND recipient_id = $2) OR (sender_id = $2 AND recipient_id = $1))", [me, other]);
    });
    hub.sendToUser(other, { t: 'FRIENDS_CHANGED' });
    return { ok: true };
  }, authed);
  r.add('DELETE', '/api/blocks/:id', async ({ params, sess }) => {
    await db.run('DELETE FROM blocks WHERE blocker_id = $1 AND blocked_id = $2', [sess.user.id, params.id]);
    return { ok: true };
  }, authed);

  // ------------------------------------------------------------ convites e salas (estado consultável por HTTP; operações ao vivo via WebSocket)
  r.add('GET', '/api/invites', async ({ sess }) => {
    const rows = await db.all(`SELECT i.id, i.expires_at, i.created_at, r.format, u.id AS uid, u.username, u.display_name, u.public_id, u.avatar_id FROM invitations i
      JOIN users u ON u.id = i.sender_id JOIN rooms r ON r.id = i.room_id WHERE i.recipient_id = $1 AND i.status = 'pendente' AND i.expires_at > $2 AND r.state IN ('aguardando','pronta') ORDER BY i.created_at DESC`, [sess.user.id, Date.now()]);
    return { invites: rows.map((x) => ({ id: x.id, format: x.format, expiresAt: x.expires_at, from: userPublic({ id: x.uid, username: x.username, display_name: x.display_name, public_id: x.public_id, avatar_id: x.avatar_id }) })) };
  }, { auth: true, csrf: false });
  r.add('GET', '/api/rooms/current', async ({ sess }) => {
    const room = await hub.currentRoom(sess.user.id);
    return { room: room ? await hub.roomView(room, sess.user.id) : null };
  }, { auth: true, csrf: false });
  r.add('GET', '/api/rooms/:id', async ({ params, sess }) => {
    const room = await db.get('SELECT r.* FROM rooms r JOIN room_members m ON m.room_id = r.id WHERE r.id = $1 AND m.user_id = $2', [params.id, sess.user.id]);
    if (!room) throw new HttpError(404, 'Sala não encontrada.');
    return { room: await hub.roomView(room, sess.user.id) };
  }, { auth: true, csrf: false });

  // ------------------------------------------------------------ recordes e histórico
  r.add('GET', '/api/records/me', async ({ sess }) => ({ records: (await db.all('SELECT * FROM player_records WHERE user_id = $1 ORDER BY format, mode', [sess.user.id])).map(recordView) }), { auth: true, csrf: false });
  r.add('GET', '/api/matches/history', async ({ query, sess }) => {
    const { page, size, offset } = pageArgs(query);
    const conds = ['p.user_id = $1', "m.status <> 'em_andamento'"]; const vals = [sess.user.id];
    const fmt = query.get('format'); if (FORMATS.includes(fmt)) { vals.push(fmt); conds.push(`m.format = $${vals.length}`); }
    const mode = query.get('mode'); if (['privado', 'casual'].includes(mode)) { vals.push(mode); conds.push(`m.mode = $${vals.length}`); }
    const total = await db.get(`SELECT COUNT(*) AS n FROM match_players p JOIN matches m ON m.id = p.match_id WHERE ${conds.join(' AND ')}`, vals);
    vals.push(size, offset);
    const rows = await db.all(`SELECT m.id, m.format, m.mode, m.status, m.result_reason, m.winner_seat, m.turns, m.started_at, m.ended_at, m.rules_version, p.seat, p.result, p.stats,
      (SELECT o.display_name FROM match_players o WHERE o.match_id = m.id AND o.seat <> p.seat) AS opponent
      FROM match_players p JOIN matches m ON m.id = p.match_id WHERE ${conds.join(' AND ')} ORDER BY m.started_at DESC LIMIT $${vals.length - 1} OFFSET $${vals.length}`, vals);
    return { page, size, total: Number(total.n), matches: rows.map((x) => ({ id: x.id, format: x.format, mode: x.mode, status: x.status, reason: x.result_reason, result: x.result, seat: x.seat, opponent: x.opponent, turns: x.turns, startedAt: x.started_at, endedAt: x.ended_at, rulesVersion: x.rules_version, stats: x.stats ? JSON.parse(x.stats) : null })) };
  }, { auth: true, csrf: false });
  r.add('GET', '/api/matches/:id/summary', async ({ params, sess }) => {
    const me = await db.get('SELECT seat FROM match_players WHERE match_id = $1 AND user_id = $2', [params.id, sess.user.id]);
    if (!me) throw new HttpError(404, 'Partida não encontrada.');
    const m = await db.get('SELECT id, format, mode, status, result_reason, winner_seat, turns, started_at, ended_at, rules_version, catalog_version FROM matches WHERE id = $1', [params.id]);
    const ps = await db.all('SELECT seat, display_name, result, stats FROM match_players WHERE match_id = $1 ORDER BY seat', [params.id]);
    // o deck do rival não é liberado após o duelo
    return { match: { ...m, players: ps.map((p) => ({ seat: p.seat, name: p.display_name, result: p.result, stats: p.stats ? JSON.parse(p.stats) : null })), yourSeat: me.seat } };
  }, { auth: true, csrf: false });

  // ------------------------------------------------------------ despacho
  return async function handle(req, res, url) {
    const m = r.match(req.method, url.pathname);
    if (!m) return sendJson(res, 404, { error: 'Rota não encontrada.', code: 'not_found' });
    if (m.notAllowed) return sendJson(res, 405, { error: 'Método não permitido.', code: 'method' });
    const { route, params } = m; const opts = route.opts;
    const ip = clientIp(req, cfg.trustProxy);
    try {
      if (!limiter.hit(`api:${ip}`, 600, 60000)) throw new HttpError(429, 'Muitas requisições.', 'rate_limit');
      // mutações: Origin precisa ser a própria (ou permitida)
      if (req.method !== 'GET' && req.headers.origin && !hub.originOk(req)) throw new HttpError(403, 'Origem não permitida.', 'origin');
      const body = await readJson(req);
      let sess = null;
      if (opts.auth !== false) {
        sess = await auth.sessionFromToken(parseCookies(req.headers.cookie)[COOKIE]);
        if (!sess) throw new HttpError(401, 'Entre na sua conta para continuar.', 'auth');
        if (req.method !== 'GET' && opts.csrf !== false && req.headers['x-csrf-token'] !== sess.csrf) throw new HttpError(403, 'Token CSRF inválido. Recarregue a página.', 'csrf');
      }
      const out = await route.handler({ req, res, body, params, query: url.searchParams, sess, ip });
      sendJson(res, 200, out ?? { ok: true });
    } catch (e) {
      if (e instanceof HttpError) return sendJson(res, e.status, { error: e.message, code: e.code });
      log.error?.('[api]', req.method, url.pathname, e);
      sendJson(res, 500, { error: 'Erro interno do servidor.', code: 'internal' });
    }
  };
}

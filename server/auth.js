// Autenticação: hash de senha (Argon2id; fallback scrypt do Node), sessões revogáveis, CSRF e códigos de recuperação.
import crypto from 'node:crypto';

let argon2 = null;
try { argon2 = (await import('argon2')).default; } catch { argon2 = null; }
export const PASSWORD_ALGO = argon2 ? 'argon2id' : 'scrypt';

const ARGON_OPTS = { type: 2 /* argon2id */, memoryCost: 19456, timeCost: 2, parallelism: 1 };
const SCRYPT = { N: 32768, r: 8, p: 1, keylen: 32, maxmem: 64 * 1024 * 1024 };

export async function hashPassword(pw) {
  if (argon2) return argon2.hash(pw, ARGON_OPTS);
  const salt = crypto.randomBytes(16);
  const key = await new Promise((res, rej) => crypto.scrypt(pw, salt, SCRYPT.keylen, SCRYPT, (e, k) => (e ? rej(e) : res(k))));
  return `scrypt$${SCRYPT.N}$${SCRYPT.r}$${SCRYPT.p}$${salt.toString('base64')}$${key.toString('base64')}`;
}

export async function verifyPassword(hash, pw) {
  if (!hash) return false;
  if (hash.startsWith('$argon2')) {
    if (!argon2) throw new Error('hash Argon2 armazenado, mas o pacote argon2 não está instalado');
    try { return await argon2.verify(hash, pw); } catch { return false; }
  }
  const m = /^scrypt\$(\d+)\$(\d+)\$(\d+)\$([^$]+)\$([^$]+)$/.exec(hash);
  if (!m) return false;
  const [N, r, p] = [m[1], m[2], m[3]].map(Number);
  const salt = Buffer.from(m[4], 'base64'); const expected = Buffer.from(m[5], 'base64');
  const key = await new Promise((res, rej) => crypto.scrypt(pw, salt, expected.length, { N, r, p, maxmem: SCRYPT.maxmem }, (e, k) => (e ? rej(e) : res(k))));
  return crypto.timingSafeEqual(key, expected);
}

/** precisa re-hash? (ex.: conta criada com scrypt e argon2 agora disponível) */
export const needsRehash = (hash) => argon2 && !hash.startsWith('$argon2id');

// hash fictício para igualar o tempo de resposta quando o usuário não existe (evita enumeração)
let dummyHash = null;
export async function dummyVerify(pw) { dummyHash ||= await hashPassword('eclipse-dummy-password-0000'); await verifyPassword(dummyHash, pw); return false; }

// ---------------------------------------------------------------- nomes
/** chave normalizada: sem acentos, minúsculas (João = joao = JOAO) */
export function usernameKey(name) {
  return String(name).normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase();
}
export function validateUsername(name) {
  if (typeof name !== 'string') return 'Nome de usuário obrigatório.';
  const n = name.trim();
  if (n.length < 3 || n.length > 24) return 'O nome de usuário deve ter de 3 a 24 caracteres.';
  if (!/^[\p{L}\p{N}_.-]+$/u.test(n)) return 'Use apenas letras, números, ponto, hífen ou sublinhado (sem espaços).';
  if (!/^[\p{L}\p{N}]/u.test(n)) return 'O nome deve começar com letra ou número.';
  return null;
}
export function validatePassword(pw, confirm) {
  if (typeof pw !== 'string' || pw.length < 12) return 'A senha deve ter pelo menos 12 caracteres.';
  if (pw.length > 256) return 'Senha longa demais (máximo 256 caracteres).';
  if (confirm !== undefined && confirm !== pw) return 'A confirmação não confere com a senha.';
  return null;
}
export function cleanDisplayName(name, fallback) {
  const s = String(name ?? '').replace(/[\p{C}]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 32);
  return s || fallback;
}

// ---------------------------------------------------------------- tokens
export const randomToken = (bytes = 32) => crypto.randomBytes(bytes).toString('base64url');
export const sha256 = (s) => crypto.createHash('sha256').update(s).digest('hex');
export const uuid = () => crypto.randomUUID();
const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // sem I, O, 0, 1
export function randomCode(len) {
  let out = '';
  const bytes = crypto.randomBytes(len);
  for (let i = 0; i < len; i++) out += ALPHABET[bytes[i] % 32];
  return out;
}
export const publicIdNew = () => randomCode(8);

export function makeAuth(db, cfg) {
  const pepper = cfg.serverSecret || 'eclipse-sem-pepper';
  const tokenHash = (t) => sha256(`${pepper}:session:${t}`);
  const codeHash = (userId, c) => sha256(`${pepper}:recovery:${userId}:${String(c).toUpperCase().replace(/[^A-Z0-9]/g, '')}`);

  async function createSession(t, userId, ua) {
    const token = randomToken(32); const csrf = randomToken(24); const now = Date.now();
    await t.run('INSERT INTO sessions (id, user_id, token_hash, csrf_token, user_agent, created_at, last_used_at, expires_at) VALUES ($1,$2,$3,$4,$5,$6,$7,$8)',
      [uuid(), userId, tokenHash(token), csrf, String(ua || '').slice(0, 200), now, now, now + cfg.sessionDays * 86400000]);
    return { token, csrf };
  }
  async function sessionFromToken(token) {
    if (!token || typeof token !== 'string' || token.length > 100) return null;
    const row = await db.get(`SELECT s.id AS sid, s.csrf_token, s.expires_at, s.last_used_at, u.id, u.username, u.display_name, u.public_id, u.avatar_id, u.status, u.created_at
      FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.token_hash = $1 AND s.revoked_at IS NULL`, [tokenHash(token)]);
    if (!row || row.expires_at < Date.now() || row.status !== 'active') return null;
    if (Date.now() - row.last_used_at > 60000) {
      // renovação deslizante
      await db.run('UPDATE sessions SET last_used_at = $1, expires_at = $2 WHERE id = $3', [Date.now(), Date.now() + cfg.sessionDays * 86400000, row.sid]);
      await db.run('UPDATE users SET last_seen_at = $1 WHERE id = $2', [Date.now(), row.id]);
    }
    return { sid: row.sid, csrf: row.csrf_token, user: { id: row.id, username: row.username, displayName: row.display_name, publicId: row.public_id, avatarId: row.avatar_id, createdAt: row.created_at } };
  }
  async function revokeSession(sid) { await db.run('UPDATE sessions SET revoked_at = $1 WHERE id = $2 AND revoked_at IS NULL', [Date.now(), sid]); }
  async function revokeAll(t, userId, exceptSid = null) {
    await t.run('UPDATE sessions SET revoked_at = $1 WHERE user_id = $2 AND revoked_at IS NULL AND id <> $3', [Date.now(), userId, exceptSid || '']);
  }
  async function newRecoveryCodes(t, userId) {
    await t.run('DELETE FROM recovery_codes WHERE user_id = $1', [userId]);
    const codes = [];
    for (let i = 0; i < 8; i++) {
      const c = randomCode(12); const pretty = `${c.slice(0, 4)}-${c.slice(4, 8)}-${c.slice(8)}`;
      codes.push(pretty);
      await t.run('INSERT INTO recovery_codes (id, user_id, code_hash, created_at) VALUES ($1,$2,$3,$4)', [uuid(), userId, codeHash(userId, c), Date.now()]);
    }
    return codes;
  }
  async function useRecoveryCode(t, userId, code) {
    const row = await t.get('SELECT id FROM recovery_codes WHERE user_id = $1 AND code_hash = $2 AND used_at IS NULL', [userId, codeHash(userId, code)]);
    if (!row) return false;
    const r = await t.run('UPDATE recovery_codes SET used_at = $1 WHERE id = $2 AND used_at IS NULL', [Date.now(), row.id]);
    return r.changes === 1;
  }
  return { createSession, sessionFromToken, revokeSession, revokeAll, newRecoveryCodes, useRecoveryCode, tokenHash };
}

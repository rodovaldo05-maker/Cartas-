// Configuração do servidor ECLIPSE via variáveis de ambiente (nenhum segredo fixo no código).
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { NET_DEFAULTS } from '../shared/engine/config.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const num = (v, d) => (v === undefined || v === '' || Number.isNaN(Number(v)) ? d : Number(v));
const bool = (v, d) => (v === undefined || v === '' ? d : /^(1|true|yes|sim|on)$/i.test(v));

export function loadConfig(env = process.env, argv = process.argv) {
  const dev = argv.includes('--dev') || env.NODE_ENV === 'development';
  const cfg = {
    root: ROOT,
    dev,
    host: env.HOST || '0.0.0.0',
    port: num(env.PORT, 8080),
    // PostgreSQL recomendado (DATABASE_URL=postgres://...). Sem ele, SQLite embutido do Node (node:sqlite).
    databaseUrl: env.DATABASE_URL || '',
    sqlitePath: env.SQLITE_PATH || path.join(ROOT, 'server', 'data', 'eclipse.sqlite'),
    // origens permitidas para WebSocket/CORS (separadas por vírgula). Vazio = somente a própria origem.
    allowedOrigins: (env.ALLOWED_ORIGINS || '').split(',').map((s) => s.trim()).filter(Boolean),
    // cookie Secure: obrigatório em produção (HTTPS). Em localhost/dev pode ser desligado.
    secureCookies: bool(env.SECURE_COOKIES, !dev),
    trustProxy: bool(env.TRUST_PROXY, false),
    sessionDays: num(env.SESSION_DAYS, 30),
    // segredo opcional usado como "pepper" no hash de códigos de recuperação e tokens (defina em produção)
    serverSecret: env.SERVER_SECRET || '',
    roomTtlMs: num(env.ROOM_TTL_MS, 30 * 60 * 1000),
    inviteTtlMs: num(env.INVITE_TTL_MS, 10 * 60 * 1000),
    reconnectMs: num(env.RECONNECT_MS, NET_DEFAULTS.reconnectMs),
    turnMs: num(env.TURN_MS, NET_DEFAULTS.turnMs),
    reactionMs: num(env.REACTION_MS, NET_DEFAULTS.reactionMs),
    // após N expirações consecutivas do relógio de turno do mesmo jogador: derrota por abandono
    maxTimeouts: num(env.MAX_TIMEOUTS, 3),
    // cadastros por endereço IP por hora (anti-spam)
    registerPerHour: num(env.REGISTER_PER_HOUR, 5),
    matchConfirmMs: num(env.MATCH_CONFIRM_MS, 20000),
    staticDir: env.STATIC_DIR || '',
    logLevel: env.LOG_LEVEL || (dev ? 'debug' : 'info'),
  };
  cfg.cookieSameSite = env.COOKIE_SAMESITE || (cfg.allowedOrigins.length && cfg.secureCookies ? 'None' : 'Lax');
  return cfg;
}

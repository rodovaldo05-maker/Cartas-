// Servidor ECLIPSE: HTTP JSON + WebSocket autoritativo + arquivos estáticos do cliente.
// Uso: node server/index.js [--dev]   (variáveis em docs/HOSPEDAGEM.md)
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadConfig } from './config.js';
import { openDb } from './db.js';
import { makeAuth, PASSWORD_ALGO } from './auth.js';
import { makeStore } from './store.js';
import { Hub } from './hub.js';
import { makeApi } from './api.js';
import { RateLimiter, sendJson } from './http.js';
import { serveStatic } from './static.js';
import { RULES_VERSION, CATALOG_VERSION } from '../shared/engine/index.js';

function makeLogger(level) {
  const order = { debug: 0, info: 1, warn: 2, error: 3 };
  const min = order[level] ?? 1;
  const out = (lv, fn) => (...a) => { if (order[lv] >= min) fn(new Date().toISOString(), lv.toUpperCase(), ...a); };
  return { debug: out('debug', console.log), info: out('info', console.log), warn: out('warn', console.warn), error: out('error', console.error) };
}

export async function startServer(overrides = {}) {
  const cfg = { ...loadConfig(), ...overrides };
  const log = overrides.log || makeLogger(cfg.logLevel);
  const db = await openDb(cfg, log);
  const auth = makeAuth(db, cfg);
  const store = makeStore(db);
  const limiter = new RateLimiter();
  const hub = new Hub({ db, cfg, auth, store, log, limiter });
  await hub.recover();
  const api = makeApi({ db, cfg, auth, hub, limiter, log });

  const csp = [
    "default-src 'self'", "script-src 'self'", "style-src 'self' 'unsafe-inline'", "img-src 'self' data: blob:", "font-src 'self'",
    `connect-src 'self' ws: wss:${cfg.allowedOrigins.length ? ' ' + cfg.allowedOrigins.join(' ') : ''}`, "media-src 'self' blob:", "object-src 'none'", "base-uri 'self'", "frame-ancestors 'none'", "form-action 'self'",
  ].join('; ');

  const server = http.createServer(async (req, res) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'same-origin');
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('Content-Security-Policy', csp);
    if (cfg.secureCookies) res.setHeader('Strict-Transport-Security', 'max-age=15552000');
    let url;
    try { url = new URL(req.url, 'http://localhost'); } catch { res.writeHead(400); res.end(); return; }
    // CORS restritivo: só origens configuradas explicitamente (frontend hospedado em outro domínio)
    const origin = req.headers.origin;
    if (origin && cfg.allowedOrigins.includes(origin)) {
      res.setHeader('Access-Control-Allow-Origin', origin);
      res.setHeader('Access-Control-Allow-Credentials', 'true');
      res.setHeader('Vary', 'Origin');
      if (req.method === 'OPTIONS') {
        res.writeHead(204, { 'Access-Control-Allow-Methods': 'GET, POST, PATCH, DELETE', 'Access-Control-Allow-Headers': 'Content-Type, X-CSRF-Token', 'Access-Control-Max-Age': '600' });
        res.end(); return;
      }
    }
    if (url.pathname.startsWith('/api/')) return api(req, res, url);
    if (req.method !== 'GET' && req.method !== 'HEAD') return sendJson(res, 405, { error: 'Método não permitido.' });
    const distDir = cfg.staticDir ? path.resolve(cfg.staticDir) : null;
    if (!serveStatic(req, res, { distDir })) { res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }); res.end('Não encontrado'); }
  });
  hub.attach(server);
  await new Promise((resolve) => server.listen(cfg.port, cfg.host, resolve));
  const addr = server.address();
  log.info(`[eclipse] servidor em http://${cfg.host === '0.0.0.0' ? 'localhost' : cfg.host}:${addr.port} — banco ${db.kind}, senha ${PASSWORD_ALGO}, regras ${RULES_VERSION}, catálogo ${CATALOG_VERSION}`);
  if (!cfg.secureCookies) log.warn('[eclipse] cookies sem "Secure" (desenvolvimento). Em produção use HTTPS e SECURE_COOKIES=1.');
  if (!cfg.serverSecret && !cfg.dev) log.warn('[eclipse] SERVER_SECRET não definido: recomenda-se definir um valor aleatório longo em produção.');

  const close = async () => { hub.close(); await new Promise((r) => server.close(() => r())); server.closeAllConnections?.(); await db.close(); };
  return { server, port: addr.port, cfg, db, hub, close };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const s = await startServer();
  const stop = async (sig) => { console.log(`\n[eclipse] ${sig}: encerrando…`); await s.close(); process.exit(0); };
  process.on('SIGINT', () => stop('SIGINT'));
  process.on('SIGTERM', () => stop('SIGTERM'));
}

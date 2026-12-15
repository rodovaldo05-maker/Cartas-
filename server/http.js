// Utilitários HTTP: roteador mínimo, cookies, corpo JSON limitado, limitador de taxa e erros amigáveis.

export class HttpError extends Error {
  constructor(status, message, code) { super(message); this.status = status; this.code = code || 'erro'; }
}

export function parseCookies(header) {
  const out = {};
  for (const part of String(header || '').split(';')) {
    const i = part.indexOf('='); if (i < 0) continue;
    const k = part.slice(0, i).trim(); if (!k) continue;
    try { out[k] = decodeURIComponent(part.slice(i + 1).trim()); } catch { /* ignora */ }
  }
  return out;
}

export function setCookie(res, name, value, { maxAge, secure, httpOnly = true, sameSite = 'Lax', path = '/' } = {}) {
  let c = `${name}=${encodeURIComponent(value)}; Path=${path}; SameSite=${sameSite}`;
  if (httpOnly) c += '; HttpOnly';
  if (secure) c += '; Secure';
  if (maxAge !== undefined) c += `; Max-Age=${Math.floor(maxAge)}`;
  const prev = res.getHeader('Set-Cookie');
  res.setHeader('Set-Cookie', prev ? [].concat(prev, c) : c);
}

export async function readJson(req, limit = 64 * 1024) {
  const type = String(req.headers['content-type'] || '');
  if (req.method === 'GET' || req.method === 'HEAD') return {};
  return new Promise((resolve, reject) => {
    let size = 0; const chunks = [];
    req.on('data', (c) => { size += c.length; if (size > limit) { reject(new HttpError(413, 'Requisição grande demais.')); req.destroy(); } else chunks.push(c); });
    req.on('end', () => {
      if (!chunks.length) return resolve({});
      if (!type.includes('application/json')) return reject(new HttpError(415, 'Envie JSON (Content-Type: application/json).'));
      try { const v = JSON.parse(Buffer.concat(chunks).toString('utf8')); resolve(v && typeof v === 'object' && !Array.isArray(v) ? v : {}); } catch { reject(new HttpError(400, 'JSON inválido.')); }
    });
    req.on('error', reject);
  });
}

export function sendJson(res, status, body, extraHeaders = {}) {
  const data = JSON.stringify(body);
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...extraHeaders });
  res.end(data);
}

/** roteador: add('GET', '/api/x/:id', handler) */
export class Router {
  constructor() { this.routes = []; }
  add(method, pattern, handler, opts = {}) {
    const keys = [];
    const re = new RegExp('^' + pattern.replace(/\/:([a-zA-Z_]+)/g, (_, k) => { keys.push(k); return '/([^/]+)'; }) + '/?$');
    this.routes.push({ method, re, keys, handler, opts });
  }
  match(method, pathname) {
    let allowed = false;
    for (const r of this.routes) {
      const m = r.re.exec(pathname); if (!m) continue;
      allowed = true;
      if (r.method !== method) continue;
      const params = {}; r.keys.forEach((k, i) => { try { params[k] = decodeURIComponent(m[i + 1]); } catch { params[k] = ''; } });
      return { route: r, params };
    }
    return allowed ? { notAllowed: true } : null;
  }
}

/** limitador por janela deslizante simples (memória do processo) */
export class RateLimiter {
  constructor() { this.buckets = new Map(); setInterval(() => this.sweep(), 60000).unref(); }
  hit(key, max, windowMs) {
    const now = Date.now();
    let b = this.buckets.get(key);
    if (!b || now - b.start > windowMs) { b = { start: now, n: 0, windowMs }; this.buckets.set(key, b); }
    b.n++;
    return b.n <= max;
  }
  check(key, max, windowMs, msg = 'Muitas tentativas. Aguarde um pouco e tente novamente.') {
    if (!this.hit(key, max, windowMs)) throw new HttpError(429, msg, 'rate_limit');
  }
  reset(key) { this.buckets.delete(key); }
  sweep() { const now = Date.now(); for (const [k, b] of this.buckets) if (now - b.start > b.windowMs) this.buckets.delete(k); }
}

export function clientIp(req, trustProxy) {
  if (trustProxy) { const f = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim(); if (f) return f; }
  return req.socket.remoteAddress || '?';
}

export const str = (v, max = 200) => (typeof v === 'string' ? v.slice(0, max) : '');

// Cliente de teste independente (cookie jar próprio + WebSocket próprio) para testes de protocolo.
import WebSocket from 'ws';
import { RULES_VERSION, CATALOG_VERSION } from '../shared/engine/index.js';

export class NetClient {
  constructor(base) { this.base = base; this.cookies = {}; this.csrf = null; this.msgs = []; this.waiters = []; this.ws = null; this.frames = []; }
  cookieHeader() { return Object.entries(this.cookies).map(([k, v]) => `${k}=${v}`).join('; '); }
  async api(method, path, body, { csrf = true, headers = {} } = {}) {
    const h = { ...headers };
    if (body !== undefined) h['Content-Type'] = 'application/json';
    if (csrf && this.csrf && method !== 'GET') h['X-CSRF-Token'] = this.csrf;
    if (Object.keys(this.cookies).length) h.Cookie = this.cookieHeader();
    const res = await fetch(this.base + path, { method, headers: h, body: body === undefined ? undefined : JSON.stringify(body) });
    for (const c of res.headers.getSetCookie?.() || []) {
      const [kv] = c.split(';'); const i = kv.indexOf('='); const k = kv.slice(0, i); const v = kv.slice(i + 1);
      if (/Max-Age=0/.test(c)) delete this.cookies[k]; else this.cookies[k] = v;
    }
    const data = await res.json().catch(() => ({}));
    if (data.csrf) this.csrf = data.csrf;
    return { status: res.status, ...data };
  }
  async register(username, password = 'senha-muito-segura-123', displayName) {
    const r = await this.api('POST', '/api/auth/register', { username, password, confirm: password, displayName });
    if (r.status !== 200) throw new Error(`register ${username}: ${r.status} ${r.error}`);
    this.user = r.user; return r;
  }
  async login(username, password = 'senha-muito-segura-123') { const r = await this.api('POST', '/api/auth/login', { username, password }); if (r.user) this.user = r.user; return r; }
  connect({ hello = true, origin } = {}) {
    return new Promise((resolve, reject) => {
      const headers = { Cookie: this.cookieHeader() };
      if (origin) headers.Origin = origin;
      const ws = new WebSocket(this.base.replace(/^http/, 'ws') + '/ws', { headers });
      this.ws = ws;
      ws.on('unexpected-response', (_, res) => reject(new Error(`ws ${res.statusCode}`)));
      ws.on('error', reject);
      ws.on('message', (d) => {
        const s = String(d); this.frames.push(s);
        const m = JSON.parse(s); this.msgs.push(m);
        for (const w of [...this.waiters]) if (w.pred(m)) { this.waiters.splice(this.waiters.indexOf(w), 1); clearTimeout(w.timer); w.resolve(m); }
        this.onMsg?.(m);
      });
      ws.on('open', async () => {
        if (!hello) return resolve(this);
        this.send({ t: 'HELLO', rulesVersion: RULES_VERSION, catalogVersion: CATALOG_VERSION });
        try { this.hello = await this.wait((m) => m.t === 'HELLO_OK' || m.t === 'ERROR'); resolve(this); } catch (e) { reject(e); }
      });
    });
  }
  send(m) { this.ws.send(JSON.stringify(m)); }
  wait(pred, ms = 20000, { past = false } = {}) {
    if (past) { const f = this.msgs.find(pred); if (f) return Promise.resolve(f); }
    return new Promise((resolve, reject) => {
      const w = { pred, resolve, timer: setTimeout(() => { this.waiters.splice(this.waiters.indexOf(w), 1); reject(new Error('timeout esperando mensagem')); }, ms) };
      this.waiters.push(w);
    });
  }
  async request(m, pred, ms) { const p = this.wait(pred, ms); this.send(m); return p; }
  close() { try { this.ws?.close(); } catch { /* ignora */ } }
}

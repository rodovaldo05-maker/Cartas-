// Camada de banco: PostgreSQL (recomendado, via DATABASE_URL) ou SQLite embutido do Node (node:sqlite).
// Todas as consultas são parametrizadas ($1, $2...). As transações são seriais por conexão.
import fs from 'node:fs';
import path from 'node:path';
import { MIGRATIONS } from './migrations.js';

const norm = (params) => (params || []).map((v) => (v === undefined ? null : typeof v === 'boolean' ? (v ? 1 : 0) : v));

export async function openDb(cfg, log = console) {
  const db = cfg.databaseUrl ? await openPg(cfg.databaseUrl) : await openSqlite(cfg.sqlitePath);
  await migrate(db, log);
  return db;
}

// ---------------------------------------------------------------- PostgreSQL
async function openPg(url) {
  let pg;
  try { pg = (await import('pg')).default; } catch { throw new Error('DATABASE_URL definido, mas o pacote "pg" não está instalado (npm install pg).'); }
  pg.types.setTypeParser(20, (v) => (v === null ? null : Number(v))); // BIGINT → number
  const pool = new pg.Pool({ connectionString: url, max: 10 });
  const wrap = (client) => ({
    async all(sql, params) { return (await client.query(sql, norm(params))).rows; },
    async get(sql, params) { return (await client.query(sql, norm(params))).rows[0] || null; },
    async run(sql, params) { const r = await client.query(sql, norm(params)); return { changes: r.rowCount }; },
    async exec(sql) { await client.query(sql); },
  });
  const base = wrap(pool);
  return {
    kind: 'postgres',
    ...base,
    async tx(fn) {
      const client = await pool.connect();
      try {
        await client.query('BEGIN');
        const r = await fn(wrap(client));
        await client.query('COMMIT');
        return r;
      } catch (e) { try { await client.query('ROLLBACK'); } catch { /* ignora */ } throw e; } finally { client.release(); }
    },
    async close() { await pool.end(); },
  };
}

// ---------------------------------------------------------------- SQLite (node:sqlite)
async function openSqlite(file) {
  const { DatabaseSync } = await import('node:sqlite');
  if (file !== ':memory:') fs.mkdirSync(path.dirname(file), { recursive: true });
  const raw = new DatabaseSync(file);
  raw.exec('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON; PRAGMA busy_timeout = 5000; PRAGMA synchronous = NORMAL;');
  const cache = new Map();
  const prep = (sql) => {
    let s = cache.get(sql);
    if (!s) { s = raw.prepare(sql.replace(/\$(\d+)/g, '?$1')); cache.set(sql, s); if (cache.size > 500) cache.delete(cache.keys().next().value); }
    return s;
  };
  const direct = {
    async all(sql, params) { return prep(sql).all(...norm(params)).map((r) => ({ ...r })); },
    async get(sql, params) { const r = prep(sql).get(...norm(params)); return r ? { ...r } : null; },
    async run(sql, params) { const r = prep(sql).run(...norm(params)); return { changes: Number(r.changes) }; },
    async exec(sql) { raw.exec(sql); },
  };
  // fila global: garante que operações fora da transação não se intercalem dentro dela
  let chain = Promise.resolve();
  const lock = (fn) => { const p = chain.then(fn, fn); chain = p.catch(() => {}); return p; };
  return {
    kind: 'sqlite',
    all: (s, p) => lock(() => direct.all(s, p)),
    get: (s, p) => lock(() => direct.get(s, p)),
    run: (s, p) => lock(() => direct.run(s, p)),
    exec: (s) => lock(() => direct.exec(s)),
    tx(fn) {
      return lock(async () => {
        raw.exec('BEGIN IMMEDIATE');
        try { const r = await fn(direct); raw.exec('COMMIT'); return r; } catch (e) { try { raw.exec('ROLLBACK'); } catch { /* ignora */ } throw e; }
      });
    },
    async close() { await chain; raw.close(); },
  };
}

// ---------------------------------------------------------------- migrações
export async function migrate(db, log = console) {
  await db.exec('CREATE TABLE IF NOT EXISTS schema_migrations (version INTEGER PRIMARY KEY, name TEXT NOT NULL, applied_at BIGINT NOT NULL)');
  const done = new Set((await db.all('SELECT version FROM schema_migrations')).map((r) => Number(r.version)));
  for (const m of MIGRATIONS) {
    if (done.has(m.version)) continue;
    await db.tx(async (t) => {
      for (const stmt of m.sql.split(/;\s*\n/).map((s) => s.trim()).filter(Boolean)) await t.exec(stmt);
      await t.run('INSERT INTO schema_migrations (version, name, applied_at) VALUES ($1, $2, $3)', [m.version, m.name, Date.now()]);
    });
    log.info?.(`[db] migração ${m.version} aplicada: ${m.name}`);
  }
}

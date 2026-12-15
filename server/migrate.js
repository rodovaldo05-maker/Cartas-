// Aplica as migrações do banco configurado (DATABASE_URL ou SQLite) e encerra.
import { loadConfig } from './config.js';
import { openDb } from './db.js';

const cfg = loadConfig();
const db = await openDb(cfg, { info: console.log });
const rows = await db.all('SELECT version, name, applied_at FROM schema_migrations ORDER BY version');
for (const r of rows) console.log(`v${r.version} ${r.name} (${new Date(Number(r.applied_at)).toISOString()})`);
console.log(`Banco ${db.kind} atualizado.`);
await db.close();

// Servidor de arquivos estáticos do cliente (sem dependências). Mapeia:
//   /          → client/
//   /assets/*  → assets/
//   /shared/*  → shared/
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.txt': 'text/plain; charset=utf-8', '.ico': 'image/x-icon', '.webmanifest': 'application/manifest+json' };
const MOUNTS = [['/assets/', path.join(ROOT, 'assets')], ['/shared/', path.join(ROOT, 'shared')], ['/', path.join(ROOT, 'client')]];

export function serveStatic(req, res, { distDir = null } = {}) {
  let url;
  try { url = decodeURIComponent(new URL(req.url, 'http://x').pathname); } catch (e) { res.writeHead(400); res.end(); return true; }
  if (url.includes('\0')) { res.writeHead(400); res.end(); return true; }
  const mounts = distDir ? [['/', distDir]] : MOUNTS;
  for (const [prefix, dir] of mounts) {
    if (!url.startsWith(prefix)) continue;
    let rel = url.slice(prefix.length);
    if (rel === '' || rel.endsWith('/')) rel += 'index.html';
    const file = path.resolve(dir, rel);
    if (!file.startsWith(dir + path.sep) && file !== dir) { res.writeHead(403); res.end(); return true; }
    // nunca servir arquivos sensíveis
    if (/(^|\/)\.|\.sqlite|\.env/.test(rel)) { res.writeHead(404); res.end(); return true; }
    let st;
    try { st = fs.statSync(file); } catch (e) { continue; }
    if (!st.isFile()) continue;
    const ext = path.extname(file).toLowerCase();
    const headers = { 'Content-Type': MIME[ext] || 'application/octet-stream', 'Content-Length': st.size, 'X-Content-Type-Options': 'nosniff' };
    headers['Cache-Control'] = /\.(png|jpg|woff2)$/.test(ext) ? 'public, max-age=86400' : 'no-cache';
    res.writeHead(200, headers);
    if (req.method === 'HEAD') { res.end(); return true; }
    fs.createReadStream(file).pipe(res);
    return true;
  }
  return false;
}

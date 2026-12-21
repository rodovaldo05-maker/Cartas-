// Gera dist/: index.html, estilos, app.js (Three.js empacotado, sem CDN) e o manifesto PWA.
import * as esbuild from 'esbuild';
import { cp, mkdir, rm, writeFile, readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const out = path.join(root, 'dist');
const watch = process.argv.includes('--watch');
const dev = watch || process.argv.includes('--dev');

await rm(out, { recursive: true, force: true });
await mkdir(out, { recursive: true });

async function statics() {
  await cp(path.join(root, 'src/client/index.html'), path.join(out, 'index.html'));
  await cp(path.join(root, 'src/client/style.css'), path.join(out, 'style.css'));
  await cp(path.join(root, 'src/client/icon.svg'), path.join(out, 'icon.svg'));
  const version = JSON.parse(await readFile(path.join(root, 'package.json'), 'utf8')).version;
  await writeFile(path.join(out, 'manifest.webmanifest'), JSON.stringify({
    name: 'ROUBA-BOSS', short_name: 'Rouba-Boss', start_url: './', display: 'fullscreen', orientation: 'landscape',
    background_color: '#0b1430', theme_color: '#ff8a1e', icons: [{ src: 'icon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any' }],
  }, null, 1));
  // service worker simples: cache da versão atual para abrir sem rede (modo contra bots)
  await writeFile(path.join(out, 'sw.js'), `const V='rb-${version}-${Date.now()}';
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(['./','index.html','style.css','app.js','icon.svg','manifest.webmanifest'])));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))));self.clients.claim()});
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.pathname.startsWith('/ws'))return;e.respondWith(fetch(e.request).then(r=>{const c=r.clone();caches.open(V).then(x=>x.put(e.request,c));return r}).catch(()=>caches.match(e.request)))});`);
}

const options = {
  entryPoints: [path.join(root, 'src/client/main.js')],
  bundle: true, format: 'esm', target: ['es2020'], outfile: path.join(out, 'app.js'),
  minify: !dev, sourcemap: dev ? 'inline' : false, legalComments: 'none',
  loader: { '.webp': 'dataurl' },
  define: { 'process.env.NODE_ENV': dev ? '"development"' : '"production"' },
  plugins: [{ name: 'statics', setup(b) { b.onEnd(async (r) => { if (!r.errors.length) { await statics(); console.log(`[build] ok ${new Date().toLocaleTimeString()}`); } }); } }],
};
if (watch) { const ctx = await esbuild.context(options); await ctx.watch(); console.log('[build] observando alterações…'); }
else { await esbuild.build(options); }

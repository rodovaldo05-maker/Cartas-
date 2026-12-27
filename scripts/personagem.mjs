// Gera ArenaPersonagem.html: o jogo de teste do personagem num único arquivo (abre direto do disco).
// Uso: npm run personagem
import * as esbuild from 'esbuild';
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { empacota } from './pacote.mjs';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), src = path.join(root, 'src/personagem');
// os modelos vão compactados na página, em texto, e abrem no navegador um de cada vez (main.js, `abre`)
const compacta = { name: 'glb-pacote', setup(b) { b.onLoad({ filter: /\.glb$/ }, (a) => ({ contents: empacota(readFileSync(a.path)).toString('base64'), loader: 'text' })); } };
const r = await esbuild.build({ entryPoints: [path.join(src, 'main.js')], bundle: true, format: 'esm', target: ['es2022'], minify: true, legalComments: 'none', write: false, loader: { '.webp': 'dataurl', '.bin': 'binary' }, plugins: [compacta] });
const js = r.outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
const css = ['style.css', 'menus.css'].map((f) => readFileSync(path.join(src, f), 'utf8')).join('\n').replace(/url\((fontes\/[^)]+)\)/g, (_, f) => `url(data:font/woff2;base64,${readFileSync(path.join(src, f)).toString('base64')})`);
let html = readFileSync(path.join(src, 'index.html'), 'utf8');
for (const [a, b] of [['<link rel="stylesheet" href="style.css">\n<link rel="stylesheet" href="menus.css">', `<style>\n${css}</style>`], ['<script type="module" src="app.js"></script>', `<script type="module">\n${js}</script>`]]) {
  if (!html.includes(a)) throw new Error('não achei: ' + a);
  html = html.replace(a, () => b);
}
writeFileSync(path.join(root, 'ArenaPersonagem.html'), html);
console.log('ArenaPersonagem.html', (html.length / 1048576).toFixed(2), 'MB');

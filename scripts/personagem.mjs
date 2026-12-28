// Gera ArenaPersonagem.html: o jogo de teste do personagem num único arquivo (abre direto do disco).
// Uso: npm run personagem
import * as esbuild from 'esbuild';
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { empacota } from './pacote.mjs';
import { adensa } from '../src/personagem/denso.js';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), src = path.join(root, 'src/personagem');
// os modelos vão compactados na página, em texto, cada um na sua etiqueta, e abrem quando alguém os chama (main.js, `abre`)
const textos = [];
const compacta = { name: 'glb-pacote', setup(b) { b.onLoad({ filter: /\.glb$/ }, async (a) => { const nome = path.basename(a.path, '.glb'); textos.push(`<script type="text/plain" id="m-${nome}">${adensa(await empacota(readFileSync(a.path)))}</script>\n`); return { contents: nome, loader: 'text' }; }); b.onLoad({ filter: /\.bin$/ }, (a) => ({ contents: `import { dilui } from ${JSON.stringify(path.join(src, 'denso.js'))}; export default dilui(${JSON.stringify(adensa(readFileSync(a.path)))});`, loader: 'js', resolveDir: src })); } };
const r = await esbuild.build({ entryPoints: [path.join(src, 'main.js')], bundle: true, format: 'esm', target: ['es2022'], minify: true, legalComments: 'none', write: false, loader: { '.webp': 'dataurl' }, plugins: [compacta] });
const js = r.outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
const css = ['style.css', 'menus.css'].map((f) => readFileSync(path.join(src, f), 'utf8')).join('\n').replace(/url\((fontes\/[^)]+)\)/g, (_, f) => `url(data:font/woff2;base64,${readFileSync(path.join(src, f)).toString('base64')})`);
let html = readFileSync(path.join(src, 'index.html'), 'utf8');
for (const [a, b] of [['<link rel="stylesheet" href="style.css">\n<link rel="stylesheet" href="menus.css">', `<style>\n${css}</style>`], ['<script type="module" src="app.js"></script>', `${textos.join('')}<script type="module">\n${js}</script>`]]) {
  if (!html.includes(a)) throw new Error('não achei: ' + a);
  html = html.replace(a, () => b);
}
const saida = process.env.SAIDA || path.join(root, 'ArenaPersonagem.html'); // SAIDA: outro arquivo, para testar sem mexer no do jogo
writeFileSync(saida, html);
console.log(saida, (html.length / 1048576).toFixed(2), 'MB');

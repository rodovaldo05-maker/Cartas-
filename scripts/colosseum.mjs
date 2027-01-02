// Gera Colosseum.html: o jogo oficial num único arquivo (abre direto do disco).
// Uso: npm run colosseum        SAIDA=arquivo grava em outro lugar
// src/colosseum/index.html é a casca. Cada @@caminho@@ vira o conteúdo daquele arquivo: estilo, código, imagem, som ou modelo.
// O código são pedaços de um mesmo módulo, colados na ordem dos números: um pedaço enxerga os nomes dos outros, sem import.
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { transformSync } from 'esbuild';
import { empacota } from './pacote.mjs';
import { adensa } from '../src/personagem/denso.js';
const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), src = path.join(raiz, 'src/colosseum'), MARCA = /@@([\w./-]+)@@/g;
const MIME = { webp: 'image/webp', png: 'image/png', jpg: 'image/jpeg', svg: 'image/svg+xml', woff2: 'font/woff2' };
const pronto = new Map();
/** Modelos próprios desta versão ficam em assets/colosseum; os demais são os de assets/personagem. */
export const modelo = (nome) => ['colosseum', 'personagem'].map((d) => path.join(raiz, 'assets', d, nome + '.glb')).find(existsSync);
/** Encurta o código (espaços, comentários e escritas longas); os nomes e a lógica ficam iguais. */
const enxuto = (js) => transformSync(js, { minifyWhitespace: true, minifySyntax: true, legalComments: 'none', charset: 'utf8', format: 'esm', target: 'esnext' }).code;
function poe(nome) {
  if (pronto.has(nome)) return pronto.get(nome);
  if (nome === 'codigo') return abre(enxuto(readdirSync(path.join(src, 'codigo')).sort().map((f) => readFileSync(path.join(src, 'codigo', f), 'utf8')).join('')));
  const b = readFileSync(path.join(src, nome)), tipo = MIME[path.extname(nome).slice(1)];
  return tipo ? `data:${tipo};base64,${b.toString('base64')}` : nome.endsWith('.bin') ? adensa(b) : abre(b.toString('utf8'));
}
const abre = (t) => t.replace(MARCA, (_, nome) => poe(nome));
export async function monta() {
  const casca = readFileSync(path.join(src, 'index.html'), 'utf8'), nomes = [...casca.matchAll(/@@modelo\/([\w-]+)@@/g)].map((m) => m[1]);
  await Promise.all(nomes.map(async (n) => { const arq = modelo(n); if (!arq) throw new Error('falta o modelo ' + n); pronto.set('modelo/' + n, adensa(await empacota(readFileSync(arq)))); }));
  return abre(casca);
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const html = await monta(), saida = process.env.SAIDA || path.join(raiz, 'Colosseum.html');
  writeFileSync(saida, html); console.log(saida, (Buffer.byteLength(html) / 1048576).toFixed(2), 'MB');
}

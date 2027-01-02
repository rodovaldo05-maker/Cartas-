// O projeto do Colosseum tem de montar inteiro: nenhuma marca sem arquivo, nenhum arquivo solto e código que o navegador aceita.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import * as esbuild from 'esbuild';
import { modelo } from '../scripts/colosseum.mjs';
const src = new URL('../src/colosseum/', import.meta.url), le = (f) => readFileSync(new URL(f, src), 'utf8');
const textos = ['index.html', 'falha.js', ...readdirSync(new URL('estilos', src)).map((f) => 'estilos/' + f), ...readdirSync(new URL('codigo', src)).map((f) => 'codigo/' + f)];
const marcas = new Set(textos.flatMap((f) => [...le(f).matchAll(/@@([\w./-]+)@@/g)].map((m) => m[1])));
test('cada marca tem o seu arquivo e cada arquivo é usado', () => {
  for (const m of marcas) { if (m === 'codigo') continue; if (m.startsWith('modelo/')) assert.ok(modelo(m.slice(7)), m); else assert.ok(readFileSync(new URL(m, src)).length >= 0, m); }
  for (const d of ['estilos', 'arte', 'sons']) for (const f of readdirSync(new URL(d, src))) assert.ok(marcas.has(`${d}/${f}`), `${d}/${f} sobrando`);
});
test('os pedaços do código formam um módulo válido', async () => {
  const js = readdirSync(new URL('codigo', src)).sort().map((f) => le('codigo/' + f)).join('');
  await esbuild.transform(js, { loader: 'js', format: 'esm', logLevel: 'silent' });
});

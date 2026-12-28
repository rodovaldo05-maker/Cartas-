// Compacta um GLB para a página: separa os números por atributo, guarda a diferença entre vizinhos em planos de bytes e só então passa o LZMA (módulo lzma do Python). As texturas, que já vêm comprimidas, vão cruas.
// O inverso é src/personagem/pacote.js, que devolve um GLB com a mesma estrutura. Posição arredondada a 0,02 mm, direção a 1/1000; o resto volta igual, byte a byte.
import { spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
const GUARDA = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../node_modules/.cache/pacote'); // o LZMA leva uns segundos por modelo: o que não mudou não é refeito
const PY = `import sys,lzma
d=sys.stdin.buffer.read()
sys.stdout.buffer.write(min((lzma.compress(d,format=lzma.FORMAT_RAW,filters=[dict(id=lzma.FILTER_LZMA1,preset=9|lzma.PRESET_EXTREME,dict_size=1<<24,lc=0,lp=0,pb=0,nice_len=n)]) for n in (64,273)),key=len))`;
/** @returns {Promise<Buffer>} */
const lzma = (dados) => new Promise((ok, erro) => { const p = spawn('python3', ['-I', '-c', PY], { stdio: ['pipe', 'pipe', 'inherit'] }), s = []; p.stdout.on('data', (x) => s.push(x)); p.on('error', erro); p.on('close', (c) => (c ? erro(new Error('o LZMA do Python falhou')) : ok(Buffer.concat(s)))); p.stdin.end(dados); });
let vagas = 3; const espera = []; const vaga = async () => { if (vagas) vagas--; else await new Promise((ok) => espera.push(ok)); }, larga = () => { if (espera.length) espera.shift()(); else vagas++; };
const BYTES = { 5120: 1, 5121: 1, 5122: 2, 5123: 2, 5125: 4, 5126: 4 }, N = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4, MAT4: 16 };
const FINO = { POSITION: 5e4, NORMAL: 1e3, TEXCOORD_1: 2e4, _VEIO: 2e4 };

/** @returns {Promise<Buffer>} u32 do tamanho aberto, u32 do tamanho do LZMA, o LZMA de { u32 do cabeçalho, cabeçalho JSON { j, n, a: [[início, passo, quantos, componentes, bytes, escala]], r: [[início, tamanho]] }, planos dos atributos } e, depois dele, os trechos crus (texturas). */
export async function empacota(glb) {
  const nj = glb.readUInt32LE(12), j = JSON.parse(glb.subarray(20, 20 + nj)), bin = glb.subarray(28 + nj), nb = j.buffers[0].byteLength, usado = new Uint8Array(nb), a = [], planos = [], nome = new Map();
  for (const m of j.meshes || []) for (const p of m.primitives) for (const [k, i] of Object.entries(p.attributes)) nome.set(i, k);
  j.accessors.forEach((ac, i) => {
    const v = j.bufferViews[ac.bufferView], c = N[ac.type], b = BYTES[ac.componentType], passo = v.byteStride || c * b, o = (v.byteOffset || 0) + (ac.byteOffset || 0), q = ac.count, e = ac.componentType === 5126 ? FINO[nome.get(i)] || 0 : 0;
    a.push([o, passo, q, c, b, e]); const w = e ? 4 : b, dados = Buffer.alloc(q * c * w);
    for (let k = 0; k < c; k++) { let ant = 0; for (let l = 0; l < q; l++) {
      const x = o + l * passo + k * b; usado.fill(1, x, x + b);
      if (e || w > 1) { const at = e ? Math.round(bin.readFloatLE(x) * e) | 0 : bin.readUIntLE(x, b), d = w === 2 ? ((at - ant) << 16) >> 16 : (at - ant) | 0, z = ((d << 1) ^ (d >> 31)) >>> 0; ant = at; for (let h = 0; h < w; h++) dados[(k * w + h) * q + l] = (z >>> (8 * h)) & 255; }
      else { dados[k * q + l] = (bin[x] - ant) & 255; ant = bin[x]; }
    } }
    planos.push(dados);
  });
  const r = [], crus = []; for (let i = 0; i < nb;) { if (usado[i]) { i++; continue; } let f = i, z = false; while (f < nb && !usado[f]) z = !!bin[f++] || z; if (z) { r.push([i, f - i]); crus.push(bin.subarray(i, f)); } i = f; }
  const cab = Buffer.from(JSON.stringify({ j, n: nb, a, r })), t = Buffer.alloc(4); t.writeUInt32LE(cab.length);
  const aberto = Buffer.concat([t, cab, ...planos]), arq = path.join(GUARDA, createHash('sha256').update(PY).update(aberto).digest('hex').slice(0, 32)); let z;
  if (existsSync(arq)) z = readFileSync(arq); else { await vaga(); try { z = await lzma(aberto); } finally { larga(); } mkdirSync(GUARDA, { recursive: true }); const novo = arq + '.' + process.pid; writeFileSync(novo, z); renameSync(novo, arq); }
  const c = Buffer.alloc(8); c.writeUInt32LE(aberto.length); c.writeUInt32LE(z.length, 4); return Buffer.concat([c, z, ...crus]);
}

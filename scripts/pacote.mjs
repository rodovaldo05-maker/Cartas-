// Compacta um GLB para a página: separa os números por atributo, guarda a diferença entre vizinhos em planos de bytes e só então passa o gzip.
// O inverso é src/personagem/pacote.js, que devolve um GLB com a mesma estrutura. Posição arredondada a 0,02 mm, direção a 1/1000; o resto volta igual, byte a byte.
import { gzipSync } from 'node:zlib';
const BYTES = { 5120: 1, 5121: 1, 5122: 2, 5123: 2, 5125: 4, 5126: 4 }, N = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4, MAT4: 16 };
const FINO = { POSITION: 5e4, NORMAL: 1e3, TEXCOORD_1: 2e4, _VEIO: 2e4 };

/** @returns {Buffer} gzip de: u32 do cabeçalho, cabeçalho JSON { j, n, a: [[início, passo, quantos, componentes, bytes, escala]], r: [[início, tamanho]] }, planos dos atributos e os trechos crus (texturas). */
export function empacota(glb) {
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
  return gzipSync(Buffer.concat([t, cab, ...planos, ...crus]), { level: 9 });
}

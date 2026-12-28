import { deslzma } from './lzma.js';

/** Refaz o GLB que scripts/pacote.mjs separou em planos de bytes. @param {Uint8Array} z @returns {ArrayBuffer} */
export function desempacota(z) {
  const Z = new DataView(z.buffer, z.byteOffset), u = deslzma(z, 8, new Uint8Array(Z.getUint32(0, true)));
  const nc = new DataView(u.buffer, u.byteOffset).getUint32(0, true), { j, n, a, r } = JSON.parse(new TextDecoder().decode(u.subarray(4, 4 + nc))), txt = new TextEncoder().encode(JSON.stringify(j)), nj = (txt.length + 3) & ~3, nb = (n + 3) & ~3;
  const sai = new ArrayBuffer(28 + nj + nb), v = new DataView(sai), b = new Uint8Array(sai), B = 28 + nj; let p = 4 + nc;
  [0x46546c67, 2, sai.byteLength, nj, 0x4e4f534a].forEach((x, i) => v.setUint32(i * 4, x, true)); b.fill(32, 20, 20 + nj); b.set(txt, 20); v.setUint32(20 + nj, nb, true); v.setUint32(24 + nj, 0x004e4942, true);
  for (const [o, passo, q, c, t, e] of a) { const w = e ? 4 : t; for (let k = 0; k < c; k++) { let x = B + o + k * t, ant = 0;
    if (w === 1) for (let l = 0; l < q; l++, x += passo) b[x] = ant = (ant + u[p + l]) & 255;
    else { const p1 = p + q, p2 = p1 + q, p3 = p2 + q; for (let l = 0; l < q; l++, x += passo) { const z = w === 4 ? u[p + l] | (u[p1 + l] << 8) | (u[p2 + l] << 16) | (u[p3 + l] << 24) : u[p + l] | (u[p1 + l] << 8); ant = (ant + ((z >>> 1) ^ -(z & 1))) | 0; if (e) v.setFloat32(x, ant / e, true); else if (w === 4) v.setInt32(x, ant, true); else v.setUint16(x, ant & 65535, true); } }
    p += q * w; } }
  p = 8 + Z.getUint32(4, true); for (const [o, t] of r) { b.set(z.subarray(p, p + t), B + o); p += t; }
  return sai;
}

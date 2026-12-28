/** Abre um trecho LZMA cru (lc = lp = pb = 0, sem marca de fim), feito por scripts/pacote.mjs. Ocupa uns 14% menos que o gzip nos planos dos modelos. @param {Uint8Array} u @param {number} i onde começa @param {Uint8Array} sai do tamanho exato do resultado */
export function deslzma(u, i, sai) {
  const P = new Uint16Array(1846).fill(1024), total = sai.length; // probabilidades: 0 literais (0x300) e, depois, as das cópias
  const COPIA = 768, REP = 780, REP0 = 792, REP1 = 804, REP2 = 816, LONGO = 828, VAGA = 840, DIST = 1096, FIM = 1211, TAM = 1227, TAMR = 1501; // TAM e TAMR: 2 escolhas, 8 baixos, 8 médios, 256 altos
  let r = -1 >>> 0, c = 0, n = 0, est = 0, d0 = 1, d1 = 1, d2 = 1, d3 = 1; i++; for (let k = 0; k < 4; k++) c = ((c << 8) | u[i++]) >>> 0;
  const bit = (p) => { const v = P[p], m = (r >>> 11) * v; let b; if (c < m) { r = m; P[p] = v + ((2048 - v) >> 5); b = 0; } else { r -= m; c -= m; P[p] = v - (v >> 5); b = 1; } if (r < 16777216) { r = (r << 8) >>> 0; c = ((c << 8) | u[i++]) >>> 0; } return b; };
  const arvore = (p, bits) => { let m = 1; for (let k = 0; k < bits; k++) m = (m << 1) | bit(p + m); return m - (1 << bits); };
  const inversa = (p, bits) => { let m = 1, s = 0; for (let k = 0; k < bits; k++) { const b = bit(p + m); m = (m << 1) | b; s |= b << k; } return s; };
  const tamanho = (p) => (!bit(p) ? arvore(p + 2, 3) : !bit(p + 1) ? 8 + arvore(p + 10, 3) : 16 + arvore(p + 18, 8));
  while (n < total) {
    if (!bit(COPIA + est)) {
      let m = 1; if (est >= 7) { let x = sai[n - d0], igual = true; while (m < 256 && igual) { const q = (x >> 7) & 1; x <<= 1; const b = bit(((1 + q) << 8) + m); m = (m << 1) | b; igual = q === b; } } while (m < 256) m = (m << 1) | bit(m);
      sai[n++] = m; est = est < 4 ? 0 : est < 10 ? est - 3 : est - 6; continue;
    }
    let t;
    if (bit(REP + est)) {
      if (!bit(REP0 + est)) { if (!bit(LONGO + est)) { est = est < 7 ? 9 : 11; sai[n] = sai[n - d0]; n++; continue; } }
      else { let d; if (!bit(REP1 + est)) d = d1; else { if (!bit(REP2 + est)) d = d2; else { d = d3; d3 = d2; } d2 = d1; } d1 = d0; d0 = d; }
      t = tamanho(TAMR) + 2; est = est < 7 ? 8 : 11;
    } else {
      d3 = d2; d2 = d1; d1 = d0; t = tamanho(TAM) + 2; est = est < 7 ? 7 : 10; const v = arvore(VAGA + (Math.min(t - 2, 3) << 6), 6); let d = v;
      if (v > 3) { const e = (v >> 1) - 1; d = (2 | (v & 1)) << e; if (v < 14) d += inversa(DIST + d - v, e); else { let x = 0; for (let k = e - 4; k; k--) { r >>>= 1; let b = 0; if (c >= r) { c -= r; b = 1; } if (r < 16777216) { r = (r << 8) >>> 0; c = ((c << 8) | u[i++]) >>> 0; } x = (x << 1) | b; } d = d + x * 16 + inversa(FIM, 4); } }
      d0 = d + 1;
    }
    if (d0 > n) throw new Error('modelo corrompido'); for (let a = n - d0, f = Math.min(total, n + t); n < f;) sai[n++] = sai[a++];
  }
  return sai;
}

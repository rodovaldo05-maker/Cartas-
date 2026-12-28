// A cabeça de Kaelen no corpo: leva a forma (kaelen-forma.mjs, esculpida pelas duas folhas de pele clara) para a escala e o esqueleto dele, com a pintura própria (kaelen-tinta.py, pelo estudo escuro). Chamado por corpo-kaelen.mjs.
// Um ponto da cabeça é [d, y, X] em pixels do estudo: d a partir do meio do rosto (positivo = lado esquerdo dele), y para baixo, X maior = mais à frente.
import { writeFileSync } from 'node:fs';
import { V } from './kit-blocos.mjs';
import { GRAU, lerp, sm } from './kit-folha.mjs';
import { CAIXA, MAXILAR, naPele, naTinta, OLHO, TINTA, tudo } from './kaelen-forma.mjs';

const KC = 0.3245; // pixels da folha do corpo por pixel do estudo
/** Do estudo para a folha do corpo. */
export const daCabeca = ([d, y, X]) => [d * KC, 141 + (y - 660) * KC, 934 + (2475 - X) * KC];
/** Ossos das mechas: onde cada um nasce. A: topete; B: espeto; C e D: lados direito e esquerdo dele; E: franja; F: costas. */
export const MECHAS = { CabeloA1: [30, 384, 2200], CabeloB1: [97, 420, 2150], CabeloC1: [-120, 440, 2300], CabeloD1: [150, 500, 2280], CabeloE1: [0, 500, 2470], CabeloF1: [0, 470, 2100] };

/** Grava onde cada ponto da pintura cai na forma, para kaelen-tinta.py. */
export const cartas = (arquivo) => { const o = { olho: OLHO, osso: Array.from({ length: 25 }, (_, i) => [1, 2, 3].map((k) => +MAXILAR(1 - i / 24 * 0.98, k).toFixed(2))) }; for (const m of tudo()) if (/^(pele|pescoco|orelha|nuca|casco)$/.test(m.nome)) o[m.nome] = { P: m.P.map((p) => [p.x, -p.y, p.z].map((x) => +x.toFixed(2))), UV: m.UV.map((u) => u.slice(0, 2).map((x) => +x.toFixed(5))), F: m.F }; writeFileSync(arquivo, JSON.stringify(o)); };

/** Põe a cabeça em `k.tris`. Devolve a função que devolve a ela as normais da escultura, para depois do acabamento do corpo. */
export function cabecaKaelen({ k, CX, M, pose }) {
  const { tris, dq, tinta, nova, pesos, so, pw, malha } = k, CABE = pw('Head'), P3 = (q) => dq(daCabeca(q)), minhas = [];
  // o pescoço dobra entre a cabeça e o peito; a nuca raspada acompanha a pele
  const gira = (y) => { const a = 1 - sm(y, 740, 850), c = sm(y, 850, 905); return pesos({ Head: a, Neck: (1 - a) * (1 - c), Spine2: (1 - a) * c }); }, CABECA = pesos({ Head: 1 });
  const MATERIA = { pele: M.breu, pescoco: M.breu, orelha: M.breu, olho: M.breu, casco: M.cabelo, nuca: M.cabelo, cabelo: M.cabelo };
  tudo().forEach((m, vol) => {
    const Q = m.P.map((p, i) => { const s = P3([p.x, -p.y, p.z]).add(V(CX, 0, 0)), o = m.osso[i], w = o ? pesos({ Head: 1 - o[1], [o[0]]: o[1] }) : /^(pescoco|nuca)$/.test(m.nome) ? gira(-p.y) : CABECA, uv = CAIXA[m.nome] && naTinta(m.nome, m.UV[i]); // `UV` do olho: 0 no miolo, 1 na beira
      return { p: pose.abre(s, w), s, w, uv: [0.5, 0.5], mix: [m.nome === 'olho' ? lerp(1, 0.74, sm(m.UV[i][0], 0.3, 1)) : 0, MATERIA[m.nome], 0.5, 0], ...(uv ? { ladrilho: ['tinta', uv[0] / TINTA[0], uv[1] / TINTA[1]] } : {}) }; });
    m.F.forEach((f, i) => { const t = f.map((q) => ({ ...Q[q] })); if (t[1].p.clone().sub(t[0].p).cross(t[2].p.clone().sub(t[0].p)).lengthSq() < 1e-16) return; Object.assign(t, { vol: 9000 + vol, osso: [...t[0].w].sort((a, b) => b[1] - a[1])[0][0], peca: /^(casco|nuca|cabelo)$/.test(m.nome) ? 'cabelo' : 'cabeca', tag: 'kc_' + m.nome, zona: 'principal', parte: uvs(m) ? 'tinta' : null }); minhas.push([t, m.N[i].map((n, j) => pose.abreDir(n, t[j].w))]); tris.push(t); });
  });
  // a rachadura que sai do canto de fora de cada olho e quebra em direção à têmpora, e as faíscas que saltam dele, soltas no ar
  const peca = (P, f) => malha('cabeca', 'faisca', Object.fromEntries(Object.entries(P).map(([n, q]) => [n, P3(q)])), f, CABE, { ...so, funda: 0 });
  nova(null, () => { tinta(M.breu, 0.5, 0.74); for (const s of [1, -1]) { const C = s > 0 ? [[108, 642, 1.7], [117, 640, 1.6], [121, 645, 1.4], [129, 637, 1.2], [137, 631, 0.3]] : [[108, 642, 1.7], [115, 647, 1.6], [120, 642, 1.4], [128, 647, 1.2], [137, 640, 0.3]], R = {}, l = []; C.forEach(([d, y, g], i) => { const X = d < 122 ? naPele(d, y)[2] + 3 : lerp(naPele(122, y)[2] + 3, 2296, (d - 122) / 15); R['a' + i] = [s * d, y - g, X]; R['b' + i] = [s * d, y + g, X]; R['c' + i] = [s * (d - 4), y, X - 7]; if (i) l.push(`a${i - 1} a${i} b${i} b${i - 1}`, `a${i - 1} a${i} c${i} c${i - 1}`, `b${i - 1} b${i} c${i} c${i - 1}`); }); l.push('a0 b0 c0', 'a4 b4 c4'); peca(R, l); }
    for (const [d, y, X, r, g] of [[-188, 684, 2350, 6, 40], [-222, 660, 2330, 3, 20], [214, 600, 2340, 5, -50], [208, 640, 2352, 4.5, -20], [186, 661, 2366, 4.5, -35], [160, 706, 2384, 2.8, 30], [-206, 668, 2352, 2.6, 60]]) { const c = 1.5 * Math.cos(g * GRAU), n = 1.5 * Math.sin(g * GRAU); peca({ a: [d - r * c, y - r * n, X], b: [d + r * c, y + r * n, X], c: [d + r * 0.34 * n, y - r * 0.34 * c, X], d: [d - r * 0.34 * n, y + r * 0.34 * c, X], e: [d, y, X + r * 0.4], f: [d, y, X - r * 0.4] }, ['a c e', 'c b e', 'b d e', 'd a e', 'c a f', 'b c f', 'd b f', 'a d f']); } });
  return () => { for (const [t, N] of minhas) for (let i = 0; i < 3; i++) t[i] = { ...t[i], nt: N[i], uv: [0.5, 0.5] }; };
}
const uvs = (m) => !!CAIXA[m.nome];

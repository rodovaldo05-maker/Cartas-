// Grava as faces de um corpo, já postas em cada vista da folha de referência, para scripts/folha-pintura.py tirar dela a pintura de cada parte.
import { writeFileSync } from 'node:fs';
/** Um vértice com `pinta` ({ F, E }: pontos na pose da folha) tira a cor dali, e não de onde ele está. `folhas`: [{ nome, vistas(parte) → ['F', 'T', 'E'], mapa(vista, parte) → [d, y, p] → [coluna, linha], direito: a vista de lado é a do lado direito dele }]. Frente: o que tem menor p fica na frente; costas: maior p; lado: maior d. */
export function exportaFaces(arquivo, tris, px, { folhas, ...resto }) {
  const FUNDO = { F: ([, , p]) => p, T: ([, , p]) => -p, E: ([d]) => -d }, r = (x) => Math.round(x * 100) / 100, saida = folhas.map(({ nome, vistas, mapa, direito }) => {
    const memo = new Map(), m = (v, P) => { const c = v + P; if (!memo.has(c)) memo.set(c, mapa(v, P)); return memo.get(c); }, V = {};
    // no mapa de profundidade entra tudo, até o que não é pintado (`-`): ele tapa o que está atrás
    for (const v of ['F', 'T', 'E']) V[v] = tris.map((t) => { const P = t[0].ladrilho ? '-' : t.parte || '-'; return [P, t.tag, P !== '-' && vistas(P).includes(v) ? 1 : 0, ...t.flatMap((q) => { const k = px(q.f), c = q.pinta?.[v]; return [...m(v, P)(c ? px(c) : k), direito && v === 'E' ? k[0] : FUNDO[v](k)].map(r); })]; });
    return { nome, V };
  });
  writeFileSync(arquivo, JSON.stringify({ ...resto, folhas: saida }));
}

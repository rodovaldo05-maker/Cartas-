// O que as chegadas têm em comum. Cada lutador entra em três tempos: o escuro do túnel anuncia quem vem, ele anda devagar até o lugar dele e, parado, a arena responde. Ninguém dá golpe: quem se mexe é o mundo em volta.
// Um roteiro tem { dur, anda: [começa, para, metros], auge: quando o nome aparece, planos, cena(P, c) }; `cena` devolve o mesmo que uma provocação (clima, marcos, anda) e mais `pisa(p, pe, n)`, a cada passo dele, e `move(c, t, dt)`, para quem não vem só andando.
// Coordenadas da cena: z = 0 no lugar dele, o portão em z = −6,9 (4,9 m de vão) e o túnel até −12; x é a esquerda dele. Nos planos, x é sempre o lado da arquibancada.
import { V, vai, mola, sorte, poe } from '../provocacoes/base.js';

/** Enquadramentos, que a câmera percorre numa tomada só (trilho.js), deslizando de um para o outro em volta do lutador: de onde, olhando para onde, até onde e em quantos segundos; f = abertura da lente; com = a câmera anda com ele. Quase todos de baixo para cima: é o que faz alguém parecer grande. */
const PLANOS = {
  portao: { de: [3.4, 1.3, 3.4], olha: [0, 2.3, -7], ate: [1.7, 0.6, 0.4], para: [0, 2, -7], dura: 3.4, f: [46, 40] },
  vulto: { de: [0.7, 0.55, -1.6], olha: [0, 1.75, -9], ate: [0.4, 0.45, -3], para: [0, 1.8, -6.6], dura: 2.2, f: [36, 38] },
  pes: { com: 1, de: [1.75, 0.34, 2], olha: [0, 0.34, 0.1], ate: [1.6, 0.3, 1.6], dura: 1.8, f: 36 },
  frente: { com: 1, de: [1.5, 0.45, 4.7], olha: [0, 1.25, 0], ate: [1, 0.4, 3.7], para: [0, 1.32, 0], dura: 2.8, f: 40 },
  flanco: { com: 1, de: [3, 0.95, -1.35], olha: [-0.1, 1.35, 0.7], ate: [3.2, 0.7, -0.5], para: [0, 1.3, 0.3], dura: 2.8, f: 46 },
  grua: { com: 1, de: [0.95, 1.9, 3.7], olha: [0, 1.3, 0], ate: [0.35, 2.65, 4.3], para: [0, 1.2, 0], dura: 2.6, f: 44 }, // por dentro do corredor, para nada ficar na frente dele
  lado: { com: 1, de: [4.3, 0.75, 0.9], olha: [0, 1.15, 0.3], ate: [3.7, 0.7, 1.5], dura: 2.6, f: 42 },
  rosto: { cab: 1, de: [0.85, -0.2, 1.9], olha: [0, 0.02, 0], ate: [0.55, -0.24, 1.5], dura: 2, f: 32 },
  alto: { de: [4.6, 5.8, 4.2], olha: [0, 1.1, -2.6], ate: [4, 5, 4.6], dura: 2.4, f: 50 },
  gigante: { de: [1.5, 0.24, 2.6], olha: [0, 1.5, -0.4], ate: [0.45, 0.25, 3.35], para: [0, 1.95, -0.9], dura: 2.8, f: [54, 60], em: 1.2 },
  heroi: { de: [1.35, 0.3, 3.3], olha: [0, 1.35, 0], ate: [1, 0.27, 2.8], para: [0, 1.4, 0], dura: 2.8, f: 46 },
};
export const plano = (t, nome, op) => ({ t, ...PLANOS[nome], ...op });
/** Coisas que nascem em lugares e horas diferentes: `solta(x, z, t)` planta uma; `cresce(t)` põe cada uma no tamanho certo. */
export function canteiro(malha, n, { y = 0, s = 1, dura = 0.4, torto = 0.2 } = {}) { const L = []; return { L, solta(x, z, t, k = 1) { if (L.length >= n) L.shift(); L.push({ x, z, t, k: s * k * (0.75 + 0.5 * sorte(L.length * 3 + x * 7)), g: sorte(x * 13 + z * 5) * 6.28 }); }, cresce(t, fica = 1) { L.forEach((q, i) => poe(malha, i, [q.x, y, q.z], [torto * (sorte(i) - 0.5), q.g, torto * (sorte(i + 9) - 0.5)], q.k * mola((t - q.t) / dura, 1.2) * fica)); } }; }
/** De um ponto do mundo para as coordenadas da cena: [x, z]. */
export const local = (P, p) => { const d = V().copy(p).sub(P.p0); return [d.dot(P.lado), d.dot(P.dir)]; };
/** De que lado da cena está a arquibancada: 1 ou −1. */
export const perto = (P) => (P.lado.x < 0 ? 1 : -1);
/** Poeira e lascas que caem da verga do portão. */
export const esfarela = (P, n, cores = ['#8b8178', '#6b635e', '#a59a90']) => { for (let i = 0; i < n; i++) P.fx.estilhaca(P.mundo((Math.random() - 0.5) * 4.4, 4.5 + Math.random() * 0.5, -6.3), 2, cores, { f: 0.5, g: 8, t: 0.09, d: 1, cima: 0 }); };
/** Sobe do chão até o lugar entre `a` e `b`. */
export const sobe = (t, a, b, de) => de * (1 - vai(t, a, b));

// As cores do fogo do Guerreiro das Chamas. As da folha são laranja; quem troca a cor da energia no guarda-roupa troca o fogo inteiro: a mesma conta leva o laranja à cor escolhida, o amarelo ao tom vizinho mais claro
// e deixa preto e branco como estão. Vale para as labaredas, a lava, o feixe, a barreira e as cenas dele.
import * as T from 'three';

export const BRASA = { claro: '#fff0a8', sol: '#ffc53a', fogo: '#ff7a1e', magma: '#e8380c', cinza: '#3a3230', fuligem: '#1d1815' };
/** A fumaça. O floco de vapor é âmbar por baixo: sobre o fogo laranja dá um cinza quente; nas cores frias a conta desfaz o âmbar e puxa o cinza para a cor do fogo. */
const FUMO = ['#3b3432', '#2a2524', '#4c4341'];
/** As cores que uma labareda atravessa, do nascimento ao fim. */
const VIDA = [['#fff3b8', 0], ['#ffcf45', 0.18], ['#ff8a1f', 0.42], ['#e8430f', 0.68], ['#7a1d0c', 0.86], ['#2a1512', 1]];

/** O vizinho claro de uma cor: o amarelo do laranja, o ciano do azul. A mesma curva que o cabelo usa (`brasa`, em materiais.js). */
const clareia = ({ r, g, b }) => { const m = Math.min(r, g, b), M = Math.max(r, g, b); return new T.Color(...[r, g, b].map((x) => Math.max(x, 0.004) ** (1.2 - 0.6 * (0.95 + 0.75 * ((x - m) / Math.max(M - m, 1e-3)) ** 0.3)))); };
const base3 = (e) => { const s = clareia(e); return new T.Matrix3().set(1, e.r, s.r, 1, e.g, s.g, 1, e.b, s.b); }, DE = base3(new T.Color(BRASA.fogo)).invert();
/** O laranja de fábrica do Kaelen já é o da folha dele: conta como o do fogo, sem troca. */
const CODIGO = '#ff9a2a';
const c = new T.Color(), feitas = new Map();
/** `tom`: a matriz, para os shaders; `q(hex)`: a mesma conta numa cor solta; `vida`: as cores da labareda; e as cores de BRASA já trocadas. */
export function paleta(energia) {
  const id = (energia || BRASA.fogo).toLowerCase().replace(CODIGO, BRASA.fogo); if (feitas.has(id)) return feitas.get(id);
  const e = new T.Color(id); for (const k of 'rgb') e[k] = Math.max(e[k], 0.004); const igual = id === BRASA.fogo, tom = igual ? new T.Matrix3() : base3(e).multiply(DE), memo = new Map();
  const troca = (o) => { if (igual) return o; const v = new T.Vector3(o.r, o.g, o.b).applyMatrix3(tom); return o.setRGB(...v.toArray().map((x) => Math.min(1, Math.max(0, x)))); }, q = (hex) => { if (igual) return hex; let r = memo.get(hex); if (!r) memo.set(hex, r = '#' + troca(c.set(hex)).getHexString()); return r; };
  const M = Math.max(e.r, e.g, e.b), frio = e.b / M, fumo = FUMO.map((h) => { const o = c.set(h).toArray(), l = (o[0] + o[1] + o[2]) / 3; return '#' + c.setRGB(...e.toArray().map((x, i) => o[i] + ([1, 2, 5][i] * l * (0.5 + 0.7 * x / M) - o[i]) * frio)).getHexString(); }); // `frio`: quanto a cor foge das quentes
  const p = { id, tom, q, fumo: igual ? FUMO : fumo, vida: VIDA.map(([h, t]) => [troca(new T.Color(h)), t]), ...Object.fromEntries(Object.entries(BRASA).map(([k, h]) => [k, q(h)])) }; feitas.set(id, p); return p;
}
/** De quem é o fogo que está sendo solto: do próprio lutador ou, se ele não tem fogo, do rival. */
const temFogo = (l) => !!(l?.nat.calor || l?.nat.pavor || l?.nat.brasaLatente || l?.nat.sincronia || l?.nat.blindagem || l?.nat.fase);
export const donoDoFogo = (l) => (temFogo(l) ? l : temFogo(l?.rival) ? l.rival : null);

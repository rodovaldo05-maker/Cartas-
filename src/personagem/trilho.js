// O trilho da câmera das cinemáticas: uma tomada só, sem cortes. Cada plano é uma função que diz, a cada quadro, onde a câmera ficaria; ao trocar de plano, o antigo continua se mexendo enquanto o novo ganha peso, e o movimento nunca para nem dá tranco.
import * as T from 'three';

const { lerp, clamp: limita } = T.MathUtils, V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
/** Arranca e para sem tranco nenhum: velocidade e aceleração zeradas nas duas pontas. */
export const suave = (x) => { x = limita(x, 0, 1); return x * x * x * (x * (x * 6 - 15) + 10); };
/** Para que lado a câmera olha, de −90° a 270°: assim, meia-volta passa sempre pelo lado oposto ao da arquibancada, e nunca de um quadro para o outro pelo caminho contrário. */
const rumo = (x, z) => { const a = Math.atan2(x, z); return a < -Math.PI / 2 ? a + 2 * Math.PI : a; };
/** Entre dois planos { p, o, f }. Com `centro`, a câmera dá a volta em torno dele, sem atravessá-lo; sem, vai em linha reta e gira o olhar, e `sobe` levanta o meio do caminho. */
export function mistura(a, b, w, centro, sobe = 0) {
  if (w <= 0) return a; if (w >= 1) return b; const f = lerp(a.f, b.f, w);
  if (centro) {
    const A = Math.atan2(a.p.x - centro.x, a.p.z - centro.z), g = Math.atan2(b.p.x - centro.x, b.p.z - centro.z) - A, G = Math.atan2(Math.sin(g), Math.cos(g)), n = A + G * w, r = lerp(Math.hypot(a.p.x - centro.x, a.p.z - centro.z), Math.hypot(b.p.x - centro.x, b.p.z - centro.z), w);
    return { p: V(centro.x + Math.sin(n) * r, lerp(a.p.y, b.p.y, w), centro.z + Math.cos(n) * r), o: a.o.clone().lerp(b.o, w), f };
  }
  const x = a.o.clone().sub(a.p), y = b.o.clone().sub(b.p), l = x.length(), m = y.length(), giro = lerp(rumo(x.x, x.z), rumo(y.x, y.z), w), pende = lerp(Math.asin(x.y / l), Math.asin(y.y / m), w), d = lerp(l, m, w), h = Math.cos(pende) * d, p = a.p.clone().lerp(b.p, w); p.y += sobe * Math.sin(Math.PI * w) ** 2;
  return { p, o: V(p.x + Math.sin(giro) * h, p.y + Math.sin(pende) * d, p.z + Math.cos(giro) * h), f };
}
/** Quantos segundos uma troca pede, pelo tanto que a câmera anda e gira. */
export function calma(a, b, centro, [de, ate] = [1.4, 3]) {
  const x = centro ? a.p.clone().sub(centro).setY(0) : a.o.clone().sub(a.p), y = centro ? b.p.clone().sub(centro).setY(0) : b.o.clone().sub(b.p); return limita(Math.max(x.angleTo(y) / 0.8, a.p.distanceTo(b.p) / 3), de, ate);
}
export function criarTrilho() {
  let L = [];
  return {
    /** Começa de novo, já no plano `q`: só com a tela tapada. */
    zera(q) { L = [{ q, t: 9, s: 1 }]; },
    /** Passa ao plano `q` em `s` segundos. `op`: { centro(), sobe } */
    vai(q, s, op = {}) { L.push({ q, t: 0, s, ...op }); },
    passo(dt) { for (const e of L) e.t += dt; while (L.length > 1 && L[1].t >= L[1].s) L.shift(); },
    /** O último plano pedido, inteiro. */ get alvo() { return L.at(-1)?.q; }, get vivos() { return L.length; },
    olha() { return L.reduce((v, e) => (v ? mistura(v, e.q(), suave(e.t / e.s), e.centro?.(), e.sobe) : e.q()), null); },
  };
}

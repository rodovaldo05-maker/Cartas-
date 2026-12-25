// O fim de cada luta: quem ganhou provoca, e a provocação destrói quem perdeu. A cena de cada um está em provocacoes/finais.js; aqui ficam o lugar dos dois, os planos de câmera e a hora de acabar.
import * as T from 'three';

const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), limita = T.MathUtils.clamp, macio = (x) => { x = limita(x, 0, 1); return x * x * (3 - 2 * x); };
const ATRAS = -2.2, FRENTE = 1.8, POSE = 2.1; // onde fica quem venceu, onde fica o outro e quantos segundos dura a pose depois
/** Planos da provocação, iguais para todos; do golpe em diante valem os da própria finalização. [quando, de onde, olhando, até onde, olhando, em quantos segundos], em metros a partir do vencedor (x para a esquerda dele, z para a frente). */
const COMUNS = [[0, [-2.7, 0.75, 3.4], [0, 1.35, 0.1], [-2, 0.7, 2.9], [0, 1.55, 0], 1.5], [1.42, [-8.6, 0.7, 5.8], [0, 2.5, 0.8], [-7.6, 0.6, 5.4], [0, 2.3, 1], 1.9]];

/** Avisos: `nome(vencedor, texto)`, `cala()`, `fim(vencedor)`. `festeja(l)`: a pose de vitória dele. */
export function criarFinal({ fx, luzes, som, retrato, festeja, avisos }) {
  let g = null, p = null, t = 0, fase = '', plano = -1, corte = false, dito = 0; const P0 = V(), v1 = V(), v2 = V();
  const planos = () => (g.final ? [...COMUNS, ...g.final.cam] : COMUNS), por = ([x, y, z], o = V()) => o.set(P0.x + x, y, P0.z + z);
  return {
    get fase() { return fase; }, get t() { return t; }, get vencedor() { return g; },
    comeca(ganhou, perdeu) { g = ganhou; p = perdeu; g.nasce(0, ATRAS, 0); p.nasce(0, FRENTE, Math.PI); P0.copy(g.p); p.tonto = 99; p.b.fazer('atordoado'); p.b.tAcao = 0.3; g.rematar(); fase = 'golpe'; t = 0; plano = -1; dito = 0; luzes.vibra(1); som('torcida'); },
    para() { fase = ''; },
    foco: () => (fase === 'pose' ? g.p : V(0, 0, 0)),
    passo(dt) {
      if (!fase) return; if (fase === 'golpe') {
        if (g.acao === 'remate') t = g.b.tAcao; else if (t > 1) { fase = 'pose'; t = 0; corte = true; p.morto = true; p.b.raiz.visible = false; g.dir = Math.PI; g.b.raiz.rotation.y = Math.PI; g.p.y = 0; festeja(g); luzes.vibra(1); som('torcida'); return; } else t += dt;
        if (dito < 1 && t > 0.35) { dito = 1; avisos.nome(g, g.final?.nome || ''); } if (dito < 2 && t > 3) { dito = 2; avisos.cala(); }
      } else { t += dt; if (t > POSE) { fase = ''; avisos.fim(g); } }
    },
    cortou() { const c = corte; corte = false; return c; },
    /** Câmera da cena: [lugar, para onde olha]. */
    camera() {
      const em = retrato(); if (fase === 'pose') { const k = 0.9 + 0.35 * g.nat.raio, z = -1, a = 0.5 - 0.25 * macio(t / POSE), R = (em ? 5.6 : 3.7) * k; return [v1.set(g.p.x - Math.sin(a) * R, 0.75 * k, g.p.z + z * Math.cos(a) * R).clone(), v2.set(g.p.x, 1.3 * k, g.p.z).clone()]; }
      const L = planos(); let i = 0; while (i < L.length - 1 && t >= L[i + 1][0]) i++; if (i !== plano) { plano = i; corte = true; } const [q, a, b, c, d, s] = L[i], k = macio((t - q) / s * 0.5 + 0.25) * 1.45 - 0.225, o = por(b).lerp(por(d, v2), k), r = por(a).lerp(por(c, v1), k); if (em) r.sub(o).multiplyScalar(1.42).add(o).setY(Math.max(0.5, r.y)); return [r, o];
    },
  };
}

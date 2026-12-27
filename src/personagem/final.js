// O fim de cada luta: quem ganhou provoca, e a provocação destrói quem perdeu. A cena de cada um está em provocacoes/finais.js; aqui ficam o lugar dos dois, os planos de câmera e a hora de acabar.
import * as T from 'three';
import { QUADROS, inteiro } from './quadros.js';
import { criarTrilho, calma, suave } from './trilho.js';

const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), limita = T.MathUtils.clamp, macio = (x) => { x = limita(x, 0, 1); return x * x * (3 - 2 * x); };
const ATRAS = -2.2, FRENTE = 1.8, POSE = 2.9; // onde fica quem venceu, onde fica o outro e quantos segundos dura a pose depois
/** Planos da provocação, iguais para todos; do golpe em diante valem os da própria finalização. [quando, de onde, olhando, até onde, olhando, em quantos segundos], em metros a partir do vencedor (x para a esquerda dele, z para a frente). A câmera desliza de um para o outro em volta do vencedor; um 7º item muda isso: { em: 'rival' ou 'reta', leva: segundos da troca }. */
const COMUNS = [[0, [-2.7, 0.75, 3.4], [0, 1.35, 0.1], [-2, 0.7, 2.9], [0, 1.55, 0], 1.5], [1.42, [-8.6, 0.7, 5.8], [0, 2.5, 0.8], [-7.6, 0.6, 5.4], [0, 2.3, 1], 1.9]];

/** Avisos: `fim(vencedor)`, `sai(vencedor)` (a cena termina com ele fora da arena: não há pose). `festeja(l)`: a pose de vitória dele. */
/** `meia()`: metade do que a lente abre para os lados, em radianos. */
export function criarFinal({ fx, luzes, som, retrato, meia, festeja, avisos }) {
  let g = null, p = null, t = 0, tCena = 0, tPose = 0, fase = '', plano = 0, saiu = false, trilho = criarTrilho(); const P0 = V(), v1 = V(), v2 = V();
  const planos = () => (g.final ? g.final.so ? g.final.cam : [...COMUNS, ...g.final.cam] : COMUNS), por = ([x, y, z], o = V()) => o.set(P0.x + x, y, P0.z + z);
  /** Celular em pé: se o plano mostra os dois deitado, mira no meio deles e se afasta até caberem os dois. */
  function cabem(r, o) {
    const ang = (x, z) => Math.atan2(x - r.x, z - r.z), volta = (a) => Math.atan2(Math.sin(a), Math.cos(a)), mira = ang(o.x, o.z), A = volta(ang(P0.x, P0.z) - mira), B = volta(ang(P0.x, P0.z + FRENTE - ATRAS) - mira); if (Math.max(Math.abs(A), Math.abs(B)) > 0.62) return;
    const longe = Math.hypot(P0.x - r.x, P0.z + (FRENTE - ATRAS) / 2 - r.z), quer = Math.abs(A - B) / 2 + 1.15 / longe, tem = meia(), giro = mira + (A + B) / 2, d = Math.hypot(o.x - r.x, o.z - r.z); o.x = r.x + Math.sin(giro) * d; o.z = r.z + Math.cos(giro) * d;
    if (quer > tem) { const mais = longe * Math.min(0.7, Math.tan(quer) / Math.tan(tem) - 1); r.x -= Math.sin(giro) * mais; r.z -= Math.cos(giro) * mais; }
  }
  /** Um plano da cena, no compasso dela: a câmera desliza de um ponto ao outro e, passado o tempo, ainda deriva um pouco. */
  const cena = ([q, a, b, c, d, s]) => () => {
    const x = (tCena - q) / s, k = x < 0 ? 0.1 * (Math.exp(x) - 1) : x < 1 ? x * 0.55 + 0.45 * macio(x) : 1 + 0.55 * 0.4 * (1 - Math.exp((1 - x) / 0.4)), o = por(b).lerp(por(d, v2), k), r = por(a).lerp(por(c, v1), k); if (retrato()) { r.sub(o).multiplyScalar(1.42).add(o).setY(Math.max(0.5, r.y)); cabem(r, o); } r.y = Math.max(0.3, r.y); return { p: r, o, f: 0 };
  };
  /** O enquadramento de quem venceu (quadros.js), do lado em que a câmera já estava. */
  let vira = 0; const pose = () => { const em = retrato(), Q = QUADROS[g.id].vitoria, a = vira + Q.a + (Q.a < 0 ? -0.22 : 0.22) * (1 - suave(tPose / 4)), { d: R, y } = inteiro(Q, em ? 58 : 50, 0.86, 0.9, Math.tan(meia()) / Math.tan((em ? 29 : 25) * Math.PI / 180), true); return { p: V(g.p.x + Math.sin(a) * R, Q.cam, g.p.z + Math.cos(a) * R), o: V(g.p.x, y, g.p.z), f: 0 }; };
  const MEIO = { rival: () => por([0, 0, FRENTE - ATRAS]), reta: null };
  const troca = () => { const q = planos()[plano + 1]; if (!q || tCena < q[0] - 1.7) return; const novo = cena(q), op = q[6] || {}, centro = op.em ? MEIO[op.em] : () => P0, dura = op.leva || calma(trilho.olha(), novo(), centro?.(), [0.9, 1.7]); if (tCena >= q[0] - dura * 0.55) { plano++; trilho.vai(novo, dura, { centro }); } };
  return {
    get fase() { return fase; }, get t() { return t; }, get vencedor() { return g; },
    comeca(ganhou, perdeu) { g = ganhou; p = perdeu; g.nasce(0, ATRAS, 0); p.nasce(0, FRENTE, Math.PI); P0.copy(g.p); p.tonto = 99; p.b.fazer('atordoado'); p.b.tAcao = 0.3; g.rematar(luzes.portas[0]); saiu = false; fase = 'golpe'; t = tCena = 0; plano = 0; trilho.zera(() => cena(planos()[0])()); /* a cena só diz os planos dela no primeiro quadro do gesto */ luzes.vibra(1); },
    para() { fase = ''; },
    foco: () => (fase === 'pose' ? g.p : g.final?.foco?.() || V(0, 0, 0)),
    passo(dt) {
      if (!fase) return; trilho.passo(dt); if (fase === 'golpe') {
        if (g.acao === 'remate') { t = g.b.tAcao; if (g.final?.sai && t > g.final.sai && !saiu) { saiu = true; p.morto = true; avisos.sai(g); } tCena = t; } else if (g.final?.sai) { if (!saiu) { saiu = true; p.morto = true; avisos.sai(g); } } else if (t > 1) { fase = 'pose'; t = tPose = 0; vira = g.dir; p.morto = true; p.b.raiz.visible = false; g.p.y = 0; festeja(g); trilho.vai(pose, calma(trilho.olha(), pose(), g.p, [1.8, 2.5]), { centro: () => g.p }); luzes.vibra(1); return; } else { t += dt; tCena += dt; } troca();
      } else { t += dt; tPose += dt; tCena += dt; if (t > POSE) { fase = ''; avisos.fim(g); } }
    },
    /** Câmera da cena: [lugar, para onde olha]. */
    camera() { const v = trilho.olha(); return [v.p, v.o]; },
  };
}

// As figuras gigantes das provocações: cada lutador tem a sua, e ela nasce atrás dele, abre e amedronta o rival. A hora de cada coisa e o cenário em volta vêm de ./palco.js.
// Cada figura mora em ./figuras e devolve { corpo, cores, halo, marcos: [[segundo, o que acontece]], estala, anda }.
import { V, TAU, hex } from './palco.js';
import { paleta } from './figuras/talha.js';
import { caveira } from './figuras/caveira.js';
import { ceifador } from './figuras/ceifador.js';
import { anciao } from './figuras/anciao.js';
import { colosso } from './figuras/colosso.js';
import { hidra } from './figuras/hidra.js';
import { bastiao } from './figuras/bastiao.js';
import { aguia } from './figuras/aguia.js';
import { fornalha } from './figuras/fornalha.js';
import { oni } from './figuras/oni.js';
import { lobo } from './figuras/lobo.js';

export const FIGURAS = { caveira, ceifador, anciao, colosso, hidra, bastiao, aguia, fornalha, oni, lobo };

/** Recebe os efeitos já prontos e devolve a função que ergue a figura de `A.figura` atrás de um lutador. */
export function criarAssombro(fx, { ritual, atras, palco }) {
  return function assombro(lut, A) {
    const k = paleta(lut.b.cor.energia.value), raiz = atras(lut, A.longe), p0 = lut.p.clone().setY(0), F = FIGURAS[A.figura](fx, lut, A, raiz, k), cenario = palco(raiz, F.corpo, k, F.halo), pend = [...(F.marcos || [])]; let pulso = 0, gota = 0;
    return ritual(lut, A, raiz, { estala() {
      fx.clarao(lut.b.osso('Head', V()), hex(k.claro), 1.1); fx.clarao(V(0, 2.5, 0.2).applyMatrix4(raiz.matrixWorld), hex(k.ponta), 4.2); for (const [r, q, f] of [[3.4, 0.5, false], [6.5, 0.75, true], [9.2, 1, false]]) fx.anel(p0, hex(k.meio), 0.5, r, q, { chao: true, fino: f }); fx.racha(p0, 2.4, hex(k.meio)); fx.estilhaca(V(p0.x, 0.2, p0.z), 26, F.cores, { f: 9, cima: 1.6, t: 0.2, d: 0.6, g: 8, raio: 0.8, alonga: 0.8 }); F.estala?.();
    }, anda(e) {
      const { t, dt, vivo, aberto } = e; while (vivo && pend.length && t >= pend[0][0]) pend.shift()[1](); F.anda(e); cenario(e);
      if (!vivo || t < A.cresce * 0.8) return; // energia sobe do chão; a cada meio segundo um anel corre para dentro dele
      gota -= dt; while (gota < 0) { gota += 0.03; const a = Math.random() * TAU, r = 0.7 + Math.random() * 2; fx.estilhaca(V(p0.x + Math.cos(a) * r, 0.08, p0.z + Math.sin(a) * r), 1, F.cores, { f: 0.7, g: -3.2, cima: 2, d: 0.9, t: 0.08, raio: 0.05, alonga: 1.5 }); }
      if (t - pulso > 0.5) { pulso = t; fx.anel(p0, hex(k.meio), aberto ? 0.6 : 3.4, aberto ? 4.6 : 0.4, 0.55, { chao: true, fino: !aberto }); }
    } });
  };
}

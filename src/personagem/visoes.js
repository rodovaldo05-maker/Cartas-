// As visões da luta. A padrão, de costas, fica em main.js (`costas`); aqui estão as duas de lado:
// panorâmica: acompanha os dois de lado, um pouco do alto, girando devagar para eles nunca ficarem um na frente do outro;
// lateral: ângulo fixo, como num jogo de luta. Os dois só andam para a esquerda e para a direita, e a borda da tela segura quem se afasta demais.
import * as T from 'three';

export const VISOES = [['padrao', 'Padrão'], ['panoramica', 'Panorâmica'], ['lateral', 'Lateral fixa']];
export const CAMPO = 9.5; // de lado, os dois lutam numa área menor, para a câmera nunca bater no muro
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), limita = T.MathUtils.clamp, amort = (k, dt) => 1 - Math.exp(-k * dt), graus = Math.PI / 180;
const difAng = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));

/** Na lateral fixa, a maior distância entre os dois: além dela a tela não alcança. */
export const maxEntre = (aspecto) => (aspecto < 1 ? 5.2 : 8.6);

export function criarLateral() {
  const c = { yaw: Math.PI / 2, d: 8, y: 1.15, m: V(), lente: 46, seco: true };
  return {
    /** Para onde a câmera olha: é a "frente" do direcional. */
    get yaw() { return c.yaw; }, get lente() { return c.lente; }, corta() { c.seco = true; },
    /** `a` e `b`: os lutadores; `livre`: que fração da largura não tem botões por cima; `gigante`: há uma provocação em cena. Devolve [lugar, para onde olha]. */
    passo(visao, a, b, dt, { aspecto, livre = 1, gigante = false }) {
      const fixa = visao === 'lateral', em_pe = aspecto < 1, seco = c.seco, e = b.p.clone().sub(a.p).setY(0), L = e.length(), am = (k) => (seco ? 1 : amort(k, dt)); c.seco = false;
      if (fixa) c.yaw += difAng(Math.PI / 2, c.yaw) * am(5);
      else if (L > 0.9 && !a.pego && !b.pego) { const g = Math.atan2(e.z, -e.x), alvo = seco || Math.abs(difAng(g, c.yaw)) <= Math.PI / 2 ? g : g + Math.PI; c.yaw += difAng(alvo, c.yaw) * am(2.6); } // quem começa à esquerda só troca de lado se atravessar o outro
      c.lente += ((em_pe ? 54 : fixa ? 33 : 46) - c.lente) * am(2.4);
      const alto = Math.max(0, a.p.y, b.p.y), meia = L / 2 + (em_pe ? 0.95 : 1.35), th = Math.tan(c.lente * graus / 2), perto = fixa ? 2.25 : 2.75; // `perto`: metade da altura que aparece quando os dois estão colados
      const d = Math.min(14.6, Math.max(meia / (th * aspecto * livre), (perto + alto * 0.35 + (gigante ? 1.5 : 0)) / th * (fixa ? 0.96 : 0.92))); c.d += (d - c.d) * am(d > c.d ? 4.5 : 2.2);
      const larg = c.d * th * aspecto * livre, M = a.p.clone().add(b.p).multiplyScalar(0.5).setY(0); if (fixa) { const z = Math.max(0, CAMPO + 1.5 - larg); M.set(0, 0, limita(M.z, -z, z)); } c.m.lerp(M, am(fixa ? 7 : 6));
      const olha = (fixa ? 1.3 : 1.02) + alto * 0.42 + (gigante ? 0.75 : 0); c.y += (olha - c.y) * am(6); const f = V(Math.sin(c.yaw), 0, Math.cos(c.yaw));
      return [c.m.clone().addScaledVector(f, -c.d).setY(fixa ? 1.35 + c.d * 0.012 : 1.1 + c.d * 0.2), c.m.clone().setY(c.y)];
    },
  };
}

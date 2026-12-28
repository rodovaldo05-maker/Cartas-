// O enquadramento de cada lutador: de que lado, de que altura e com que lente a câmera o mostra em cada tela. Medidas em metros, tiradas do corpo com a arma (pose, guarda e comemoração).
import { MathUtils } from 'three';

/** No início e na torre todos olham para a direita da tela, como nas fotos de perfil. */
export const LADO = -0.5;

/**
 * `a`: ângulo da câmera a partir da frente dele, em radianos (positivo mostra o lado esquerdo dele); `cam`: altura da câmera (baixa engrandece, alta mostra por cima);
 * `topo`: até onde ele vai para cima; `larg`: largura; `lente`: abertura em graus (aberta exagera o tamanho, fechada achata e afina); `tomba`: inclinação do quadro.
 *
 * palco: início e torre; o ângulo é o mesmo para todos (LADO). duelo: tela do rival, da cintura para cima (`mira`: altura do meio do quadro; `alto`: quanto aparece; o lado sai do lugar de cada um).
 * luta: por cima do ombro (`D`: distância; `lado`: quanto ele sai do meio; `sobe`: altura sobre o ombro; `abre`: quanto a câmera anda para o lado, para o corpo não tapar o rival).
 * vitoria: comemoração, finalização e resultado.
 */
export const QUADROS = {
  // equilibrado: na altura do peito
  original: { palco: { cam: 1.3, topo: 2.85, larg: 1.5, lente: 46 }, duelo: { a: 0.55, cam: 1.75, mira: 1.9, alto: 1.42, lente: 38 }, luta: { D: 4.45, lado: 1.04, sobe: 0.68, abre: 0.03 }, vitoria: { a: 0.35, cam: 1, topo: 3.4, larg: 1.6, lente: 48 } },
  // assombração: do chão, com a cartola no alto e o gato ao lado
  espantalho: { palco: { cam: 0.6, topo: 3.45, larg: 2.5, lente: 50 }, duelo: { a: 0.6, cam: 1.3, mira: 2.05, alto: 1.75, lente: 44 }, luta: { D: 4.8, lado: 1.3, sobe: 0.85, abre: 0.09 }, vitoria: { a: 0.35, cam: 0.6, topo: 3.5, larg: 2.7, lente: 52 } },
  // montanha: do chão, com lente aberta
  behemoth: { palco: { cam: 0.4, topo: 3.05, larg: 2.3, lente: 60 }, duelo: { a: 0.55, cam: 1.15, mira: 1.86, alto: 1.75, lente: 52 }, luta: { D: 4.95, lado: 1.46, sobe: 0.82, abre: 0.11 }, vitoria: { a: 0.2, cam: 0.35, topo: 3.05, larg: 2.8, lente: 58 } },
  bruto: { palco: { cam: 0.4, topo: 2.95, larg: 2.05, lente: 64 }, duelo: { a: 0.55, cam: 1.15, mira: 1.86, alto: 1.6, lente: 56 }, luta: { D: 4.85, lado: 1.42, sobe: 0.82, abre: 0.1 }, vitoria: { a: 0.1, cam: 0.35, topo: 2.9, larg: 2.6, lente: 62 } },
  // à espreita: quadro torto
  peste: { palco: { cam: 0.55, topo: 3.3, larg: 2, lente: 52 }, duelo: { a: 0.6, cam: 1.35, mira: 2.05, alto: 1.7, lente: 46 }, luta: { D: 4.75, lado: 1.32, sobe: 0.86, abre: 0.1 }, vitoria: { a: 0.3, cam: 0.5, topo: 3.35, larg: 2.4, lente: 54 } },
  septico: { palco: { cam: 0.75, topo: 2.95, larg: 1.95, lente: 54, tomba: 0.07 }, duelo: { a: 0.7, cam: 1.35, mira: 1.72, alto: 1.6, lente: 52, tomba: 0.07 }, luta: { D: 4.8, lado: 1.5, sobe: 0.88, abre: 0.16 }, vitoria: { a: -0.5, cam: 0.6, topo: 4.1, larg: 2.4, lente: 58, tomba: 0.06 } },
  // muralha: lente fechada, o escudo na frente
  vanguarda: { palco: { cam: 1.15, topo: 2.95, larg: 2, lente: 36 }, duelo: { a: 0.62, cam: 1.6, mira: 1.88, alto: 1.5, lente: 34 }, luta: { D: 4.9, lado: 1.36, sobe: 0.8, abre: 0.09 }, vitoria: { a: -0.45, cam: 0.9, topo: 2.95, larg: 2.3, lente: 38 } },
  // estátua: de baixo, com a lança inteira
  imperial: { palco: { cam: 0.45, topo: 3.68, larg: 2.1, lente: 50 }, duelo: { a: 0.55, cam: 1.3, mira: 2.02, alto: 1.62, lente: 44 }, luta: { D: 4.7, lado: 1.3, sobe: 0.78, abre: 0.08 }, vitoria: { a: 0.05, cam: 0.45, topo: 4.35, larg: 3.2, lente: 52 } },
  // máquina: um pouco de cima, para mostrar as chaminés e o relógio do peito
  automato: { palco: { cam: 2.15, topo: 2.95, larg: 1.6, lente: 42 }, duelo: { a: 0.55, cam: 2.25, mira: 1.9, alto: 1.5, lente: 38 }, luta: { D: 4.5, lado: 1.14, sobe: 0.8, abre: 0.05 }, vitoria: { a: -0.3, cam: 1.9, topo: 3.2, larg: 2.4, lente: 46 } },
  // chefão: de baixo, para o chapéu ficar por cima de todos
  cronos: { palco: { cam: 0.7, topo: 3.0, larg: 1.9, lente: 50 }, duelo: { a: 0.55, cam: 1.35, mira: 2.0, alto: 1.62, lente: 46 }, luta: { D: 4.85, lado: 1.4, sobe: 0.8, abre: 0.1 }, vitoria: { a: 0.2, cam: 0.6, topo: 3.3, larg: 2.5, lente: 52 } },
  // lâmina: lente fechada
  laminar: { palco: { cam: 1.25, topo: 2.85, larg: 1.45, lente: 30 }, duelo: { a: 0.95, cam: 1.8, mira: 1.9, alto: 1.35, lente: 28 }, luta: { D: 4.35, lado: 1.12, sobe: 0.7, abre: 0.06 }, vitoria: { a: -0.75, cam: 1.1, topo: 2.85, larg: 2.4, lente: 34 } },
  // demônio: de baixo, com a katana inteira
  lord: { palco: { cam: 0.5, topo: 3.42, larg: 1.75, lente: 46 }, duelo: { a: 0.55, cam: 1.3, mira: 1.92, alto: 1.5, lente: 40 }, luta: { D: 4.2, lado: 1.12, sobe: 0.68, abre: 0.07 }, vitoria: { a: 0.3, cam: 0.55, topo: 3.6, larg: 2.6, lente: 48 } },
  // fera: rente ao chão
  lobisomem: { palco: { cam: 0.6, topo: 2.95, larg: 2.05, lente: 56, tomba: -0.05 }, duelo: { a: 0.75, cam: 1.3, mira: 1.92, alto: 1.5, lente: 50, tomba: -0.05 }, luta: { D: 4.65, lado: 1.28, sobe: 0.78, abre: 0.11 }, vitoria: { a: -0.35, cam: 0.45, topo: 2.95, larg: 2.5, lente: 60, tomba: -0.04 } },
  // juiz: de baixo e de longe, com o bastão inteiro e as orelhas no alto
  anubis: { palco: { cam: 0.55, topo: 3.2, larg: 2, lente: 48 }, duelo: { a: 0.65, cam: 1.3, mira: 2, alto: 1.62, lente: 44 }, luta: { D: 4.75, lado: 1.3, sobe: 0.8, abre: 0.09 }, vitoria: { a: 0.3, cam: 0.5, topo: 3.3, larg: 2.6, lente: 52 } },
  // tempestade: de baixo, com lente aberta
  arauto: { palco: { cam: 0.5, topo: 2.8, larg: 1.9, lente: 54 }, duelo: { a: 0.6, cam: 1.25, mira: 1.86, alto: 1.5, lente: 48 }, luta: { D: 4.6, lado: 1.26, sobe: 0.78, abre: 0.09 }, vitoria: { a: 0.5, cam: 0.4, topo: 2.85, larg: 2, lente: 56 } },
  trovao: { palco: { cam: 0.5, topo: 2.85, larg: 1.8, lente: 54 }, duelo: { a: 0.6, cam: 1.25, mira: 1.86, alto: 1.5, lente: 48 }, luta: { D: 4.6, lado: 1.24, sobe: 0.76, abre: 0.08 }, vitoria: { a: 0.6, cam: 0.4, topo: 3.35, larg: 1.9, lente: 56 } },
  // senhor: de baixo, com a juba e o sobretudo inteiros
  espectro: { luta: { D: 4.95, lado: 1.34, sobe: 0.98, abre: 0.11 } },
  colosso: { luta: { D: 5.35, lado: 1.62, sobe: 1.28, abre: 0.13 } }, // só aparece na luta: é o Kaelen transformado
  kaelen: { palco: { cam: 0.6, topo: 2.8, larg: 1.75, lente: 42 }, duelo: { a: 0.12, cam: 1.65, mira: 1.9, alto: 1.42, lente: 38 }, luta: { D: 4.7, lado: 1.22, sobe: 0.8, abre: 0.1 }, vitoria: { a: 0.25, cam: 0.6, topo: 2.9, larg: 1.9, lente: 44 } },
  vael: { palco: { cam: 0.6, topo: 2.95, larg: 1.75, lente: 42 }, duelo: { a: 0.6, cam: 1.45, mira: 1.98, alto: 1.42, lente: 38 }, luta: { D: 4.6, lado: 1.2, sobe: 0.78, abre: 0.08 }, vitoria: { a: 0.12, cam: 0.6, topo: 3.0, larg: 1.9, lente: 44 } },
  // aparição: de longe, com lente fechada
  eclipse: { palco: { cam: 0.5, topo: 2.98, larg: 2, lente: 48 }, duelo: { a: 0.6, cam: 1.3, mira: 1.86, alto: 1.5, lente: 44 }, luta: { D: 4.7, lado: 1.26, sobe: 0.78, abre: 0.09 }, vitoria: { a: 0.3, cam: 0.4, topo: 3.05, larg: 2.1, lente: 50 } },
  chamas: { palco: { cam: 0.5, topo: 2.75, larg: 1.9, lente: 40 }, duelo: { a: 0.6, cam: 1.3, mira: 1.8, alto: 1.5, lente: 40 }, luta: { D: 4.6, lado: 1.24, sobe: 0.76, abre: 0.08 }, vitoria: { a: 0.3, cam: 0.4, topo: 3.0, larg: 2.1, lente: 48 } },
  almas: { palco: { cam: 0.8, topo: 2.85, larg: 1.6, lente: 28 }, duelo: { a: 0.55, cam: 1.6, mira: 1.88, alto: 1.38, lente: 28 }, luta: { D: 4.5, lado: 1.26, sobe: 0.78, abre: 0.1 }, vitoria: { a: 0, cam: 0.6, topo: 2.85, larg: 1.8, lente: 32 } },
  sombra: { palco: { cam: 0.8, topo: 2.85, larg: 1.6, lente: 28 }, duelo: { a: 0.55, cam: 1.6, mira: 1.88, alto: 1.38, lente: 28 }, luta: { D: 4.5, lado: 1.26, sobe: 0.78, abre: 0.1 }, vitoria: { a: 0, cam: 0.6, topo: 2.85, larg: 1.8, lente: 32 } },
};

/** Distância para caberem `alto` × `larg` metros num pedaço da tela: `h` e `w` são as frações da altura e da largura livres, `asp` a proporção da tela. */
export const cabe = (alto, larg, lente, h, w, asp) => { const k = 2 * Math.tan(MathUtils.degToRad(lente) / 2); return Math.max(alto / (k * h), larg / (k * w * asp)); };
const LONGE = 11; // mais que isso, a câmera sairia da arena
/** Abre a lente até a distância que `conta(lente)` pede caber na arena (celular em pé, tela estreita). */
const naArena = (lente, conta) => { let d = conta(lente); while (d > LONGE && lente < 75) d = conta(lente += 1); return [Math.min(d, LONGE), lente]; };
/** Um pedaço dele, sem sair da arena: `{ d, lente }`. */
export function trecho(alto, larg, lente, h, w, asp) { const [d, l] = naArena(lente, (x) => cabe(alto, larg, x, h, w, asp)); return { d, lente: l }; }
/** De corpo inteiro: a distância `d`, a altura `y` para onde olhar e a lente, com os pés e o topo encostando no quadro, seja qual for a altura da câmera (de baixo, a cabeça fica mais longe e encolheria). `fixa`: a lente é da cena e não abre. */
export function inteiro({ topo, larg, cam }, lente0, h, w, asp, fixa) {
  const T = topo + 0.06, conta = (l) => { const q = T / Math.tan(2 * Math.atan(Math.tan(MathUtils.degToRad(l) / 2) * h)); return Math.max((q + Math.sqrt(q * q + 4 * (T - cam) * cam)) / 2, cabe(0, larg, l, h, w, asp)); };
  const [d, lente] = fixa ? [conta(lente0), lente0] : naArena(lente0, conta); return { d, lente, y: cam + d * Math.tan((Math.atan((T - cam) / d) - Math.atan(cam / d)) / 2) };
}

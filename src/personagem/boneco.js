// Boneco: monta o personagem a partir das peças do GLB e anima o esqueleto.
// O arquivo só traz a animação "Guarda"; todo o resto (andar, correr, pular, golpes…) é calculado aqui.
import * as T from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { clone as clonar } from 'three/examples/jsm/utils/SkeletonUtils.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

const RAD = Math.PI / 180;
const Q = (x = 0, y = 0, z = 0, ordem = 'XYZ') => new T.Quaternion().setFromEuler(new T.Euler(x * RAD, y * RAD, z * RAD, ordem));
const limita = T.MathUtils.clamp;
const EIXO_X = new T.Vector3(1, 0, 0);

export async function carregarModelo(buffer) {
  const g = await new GLTFLoader().parseAsync(buffer, ''), catalogo = {}, malhas = [], corpo = [];
  g.scene.updateMatrixWorld(true);
  g.scene.traverse((o) => { const u = o.userData; if (u.slot) { (catalogo[u.slot] ??= []).push(u); if (u.slot === 'corpo') corpo.push(o); } if (o.isSkinnedMesh) malhas.push(o); });
  for (const m of malhas) prepara(m.geometry);
  // as 15 peças do corpo viram uma malha só no jogo: menos trabalho para o celular. `rosto` guarda a zona de cor: 0 placas, 1 rosto, 2 juntas
  const { pose, garra } = g.scene.userData;
  const pele = malhas.filter((m) => corpo.some((n) => { let q = m; while (q && q !== n) q = q.parent; return q; }));
  for (const m of pele) { let n = m; while (!n.userData.slot) n = n.parent; const G = m.geometry, N = G.attributes.normal, P = G.attributes.position, rosto = new Float32Array(N.count).fill({ junta: 2, sombra: 3 }[m.material.name] || 0); if (n.userData.opcao === 'cabeca' && !pose) for (let i = 0; i < N.count; i++) rosto[i] = P.getZ(i) > 0.12 && Math.abs(P.getX(i)) < 0.15 ? 1 : 0; G.setAttribute('rosto', new T.BufferAttribute(rosto, 1)); }
  const tudo = new T.SkinnedMesh(mergeGeometries(pele.map((m) => m.geometry)), pele[0].material); tudo.name = 'corpo_inteiro'; tudo.userData = { slot: 'corpo', opcao: 'inteiro', rotulo: 'Corpo' };
  const pai = corpo[0].parent; pai.add(tudo); tudo.bind(pele[0].skeleton, pele[0].bindMatrix); corpo.forEach((n) => n.removeFromParent());
  return { cena: g.scene, clipe: g.animations[0], catalogo, pose, garra };
}
/** Atributos do traço: `suave` (normal média de cada bloco, para o contorno sair fechado) e `tom` (pequena variação de cor por face). */
function prepara(g) {
  const P = g.attributes.position, N = g.attributes.normal, soma = new Map(), k = (i) => `${Math.round(P.getX(i) * 5e3)},${Math.round(P.getY(i) * 5e3)},${Math.round(P.getZ(i) * 5e3)}`;
  for (let i = 0; i < P.count; i++) { const c = k(i); if (!soma.has(c)) soma.set(c, []); const l = soma.get(c), n = new T.Vector3().fromBufferAttribute(N, i); if (!l.some((q) => q.dot(n) > 0.995)) l.push(n); }
  const s = new Float32Array(P.count * 3), t = new Float32Array(P.count);
  for (let i = 0; i < P.count; i++) { const n = new T.Vector3(); for (const q of soma.get(k(i))) n.add(q); n.normalize().toArray(s, i * 3); const h = Math.sin(N.getX(i) * 91.7 + N.getY(i) * 47.3 + N.getZ(i) * 71.1) * 437.5; t[i] = h - Math.floor(h); }
  g.setAttribute('suave', new T.BufferAttribute(s, 3)); g.setAttribute('tom', new T.BufferAttribute(t, 1));
}

// ---------- poses ----------
// Ângulos em graus. Braço: [azimute (0 lado, 90 frente), elevação (+ cima), giro, cotovelo, mão, giro do antebraço].
// Perna: [coxa à frente, joelho, abertura]. Tronco e cabeça: [inclina à frente, gira p/ esquerda, tomba].
function monta({ tronco = [0, 0, 0], cabeca, R, L, pD, pE, quadril = [0, 0, 0] }) {
  const p = {};
  const t = Q(tronco[0] / 3, tronco[1] / 3, tronco[2] / 3);
  p.Spine = t; p.Spine1 = t; p.Spine2 = t;
  p.Hips = Q(...quadril);
  p.Head = cabeca ? Q(...cabeca) : Q(-tronco[0] * 0.5, -tronco[1] * 0.75, 0);
  const braco = (a, lado, l) => {
    if (!a) return;
    p[lado + 'Shoulder'] = Q(0, l * -a[0] * 0.08, l * a[1] * 0.12);
    p[lado + 'Arm'] = Q(a[2], -l * a[0], l * a[1], 'YZX');
    p[lado + 'ForeArm'] = Q(0, -l * a[3], 0); if (a[5]) p[lado + 'ForeArm'].multiply(Q(a[5]));
    p[lado + 'Hand'] = Q(0, -l * (a[4] || 0), 0);
  };
  braco(L, 'Left', 1); braco(R, 'Right', -1);
  const perna = (a, lado, l) => {
    if (!a) return;
    p[lado + 'UpLeg'] = Q(-a[0], 0, l * (a[2] || 4));
    p[lado + 'Leg'] = Q(a[1], 0, 0);
    p[lado + 'Foot'] = Q((a[0] - a[1]) * 0.9, 0, -l * ((a[2] || 4) - 4));
  };
  perna(pE, 'Left', 1); perna(pD, 'Right', -1);
  return p;
}
/** Cada ação: quadros [tempo, pose], janela de acerto, quando já aceita encadear, membro que bate e arco do efeito.
 *  G_D e G_E são os braços em guarda; BASE, as pernas da postura de luta. */
const tabela = ({ G_D, G_E, BASE }) => ({
  soco1: { dur: 0.36, acerto: [0.08, 0.17], encadeia: 0.2, membro: 'Left', quadros: [ // direto de esquerda
    [0.0, monta({ tronco: [8, 10, 0], R: G_D, L: [56, -34, -70, 118], ...BASE })],
    [0.1, monta({ tronco: [13, -34, 0], cabeca: [-6, 30, 0], R: [46, -44, -72, 122], L: [96, 10, -84, 3], pE: [36, 40, 8], pD: [-24, 14, 10] })],
    [0.18, monta({ tronco: [13, -36, 0], cabeca: [-6, 32, 0], R: [46, -44, -72, 122], L: [97, 9, -84, 5], pE: [36, 40, 8], pD: [-24, 14, 10] })],
    [0.32, monta({ tronco: [9, -12, 0], R: G_D, L: G_E, ...BASE })]] },
  soco2: { dur: 0.46, acerto: [0.1, 0.2], encadeia: 0.27, membro: 'Right', arco: { incl: 0.2, de: -1.5, ate: 0.9, raio: 1.5, alto: 1.75 }, quadros: [ // cruzado de direita
    [0.0, monta({ tronco: [8, -38, -4], cabeca: [-4, 34, 0], R: [14, -26, -72, 116], L: G_E, pE: [16, 28, 9], pD: [-12, 28, 11] })],
    [0.12, monta({ tronco: [17, 44, -5], cabeca: [-10, -36, 0], R: [104, 11, -84, 3], L: [54, -44, -72, 122], pE: [40, 46, 8], pD: [-34, 18, 10] })],
    [0.22, monta({ tronco: [19, 52, -5], cabeca: [-12, -42, 0], R: [112, 6, -84, 8], L: [52, -44, -72, 122], pE: [42, 48, 8], pD: [-36, 18, 10] })],
    [0.4, monta({ tronco: [9, -6, 0], R: G_D, L: G_E, ...BASE })]] },
  soco3: { dur: 0.68, acerto: [0.17, 0.3], encadeia: 0.5, membro: 'Right', forte: true, arco: { incl: 1.35, de: -1.7, ate: 1.1, raio: 1.55, alto: 1.5 }, quadros: [ // gancho de baixo para cima
    [0.0, monta({ tronco: [24, -40, -10], cabeca: [-14, 36, 0], R: [22, -66, -40, 74], L: G_E, pE: [58, 78, 10], pD: [10, 60, 12] })],
    [0.12, monta({ tronco: [22, -30, -10], cabeca: [-14, 28, 0], R: [40, -62, -50, 80], L: G_E, pE: [56, 76, 10], pD: [8, 58, 12] })],
    [0.24, monta({ tronco: [-10, 40, 8], cabeca: [8, -34, 0], R: [94, 12, -90, 82], L: [40, -50, -60, 116], pE: [26, 20, 8], pD: [-24, 8, 10] })],
    [0.36, monta({ tronco: [-14, 50, 10], cabeca: [10, -42, 0], R: [100, 44, -90, 74], L: [36, -52, -60, 116], pE: [22, 14, 8], pD: [-26, 6, 10] })],
    [0.58, monta({ tronco: [8, -8, 0], R: G_D, L: G_E, ...BASE })]] },
  chute1: { dur: 0.62, acerto: [0.16, 0.29], encadeia: 0.42, membro: 'Pe', lado: 'Right', arco: { incl: 0.32, de: -2.1, ate: 1.1, raio: 1.75, alto: 1.35 }, quadros: [ // chute giratório de direita
    [0.0, monta({ tronco: [4, -14, 0], R: G_D, L: G_E, quadril: [0, 6, 0], pE: [8, 18, 6], pD: [30, 80, 14] })],
    [0.1, monta({ tronco: [-6, -18, 6], cabeca: [4, -14, 0], R: [20, -50, -40, 60], L: [70, -20, -70, 100], quadril: [-4, 38, -6], pE: [2, 14, 4], pD: [86, 104, 26] })],
    [0.21, monta({ tronco: [-10, -30, 14], cabeca: [6, -30, 0], R: [-20, -56, -20, 30], L: [66, -14, -70, 96], quadril: [-8, 76, -14], pE: [0, 10, 2], pD: [84, 5, 50] })],
    [0.32, monta({ tronco: [-8, -26, 12], cabeca: [6, -50, 0], R: [-24, -56, -20, 30], L: [62, -18, -70, 96], quadril: [-8, 98, -12], pE: [0, 12, 2], pD: [74, 14, 44] })],
    [0.52, monta({ tronco: [8, -14, 0], R: G_D, L: G_E, ...BASE })]] },
  chute2: { dur: 0.66, acerto: [0.17, 0.29], encadeia: 0.6, membro: 'Pe', lado: 'Left', forte: true, arco: { incl: 1.45, de: -1.8, ate: 0.4, raio: 1.7, alto: 1.2 }, quadros: [ // chute frontal de empurrar
    [0.0, monta({ tronco: [10, 10, 0], R: G_D, L: G_E, pE: [40, 80, 6], pD: [6, 26, 8] })],
    [0.12, monta({ tronco: [2, 14, 0], cabeca: [4, -8, 0], R: G_D, L: [50, -44, -60, 90], pE: [104, 122, 6], pD: [4, 22, 8] })],
    [0.21, monta({ tronco: [-24, 6, 0], cabeca: [22, -4, 0], R: [20, -48, -40, 70], L: [10, -46, -30, 50], quadril: [-10, 0, 0], pE: [92, 4, 4], pD: [-8, 14, 8] })],
    [0.34, monta({ tronco: [-20, 4, 0], cabeca: [18, -4, 0], R: [22, -48, -40, 72], L: [14, -46, -30, 54], quadril: [-8, 0, 0], pE: [86, 16, 4], pD: [-6, 16, 8] })],
    [0.56, monta({ tronco: [9, -14, 0], R: G_D, L: G_E, ...BASE })]] },
  defesa: { dur: Infinity, quadros: [ // antebraços fechados na frente do rosto
    [0.0, monta({ tronco: [14, 0, 0], cabeca: [4, 0, 0], R: [88, -14, -86, 122, -10], L: [92, -8, -86, 122, -10], pE: [30, 46, 9], pD: [-14, 40, 11] })]] },
  habilidade: { dur: 1.0, acerto: [0.5, 0.56], encadeia: 0.9, membro: 'Right', forte: true, arco: { incl: 1.5, de: 2.1, ate: -0.8, raio: 1.9, alto: 1.3 }, quadros: [ // carrega e soca o chão
    [0.0, monta({ tronco: [6, -20, 0], R: [20, -20, -60, 90], L: G_E, pE: [30, 50, 10], pD: [4, 46, 12] })],
    [0.22, monta({ tronco: [-14, -36, 0], cabeca: [4, 26, 0], R: [20, 74, -80, 74], L: [84, 4, -80, 50], pE: [6, 24, 10], pD: [6, 30, 12] })],
    [0.42, monta({ tronco: [-18, -40, 0], cabeca: [6, 30, 0], R: [16, 84, -80, 80], L: [86, 8, -80, 46], pE: [10, 20, 10], pD: [2, 26, 12] })],
    [0.52, monta({ tronco: [64, 22, 0], cabeca: [-34, -14, 0], R: [92, -52, -90, 4], L: [-10, -20, 0, 50], quadril: [10, 0, 0], pE: [92, 112, 12], pD: [-6, 96, 12] })],
    [0.76, monta({ tronco: [62, 20, 0], cabeca: [-34, -12, 0], R: [92, -54, -90, 6], L: [-10, -24, 0, 50], quadril: [10, 0, 0], pE: [90, 112, 12], pD: [-6, 98, 12] })],
    [0.96, monta({ tronco: [12, -10, 0], R: G_D, L: G_E, ...BASE })]] },
  agarrar: { dur: 0.5, acerto: [0.12, 0.24], encadeia: 0.45, aberta: true, quadros: [
    [0.0, monta({ tronco: [10, 0, 0], R: [56, -6, -60, 70], L: [56, -6, -60, 70], ...BASE })],
    [0.14, monta({ tronco: [24, 0, 0], cabeca: [-14, 0, 0], R: [94, -2, -80, 14], L: [94, -2, -80, 14], pE: [48, 52, 8], pD: [-34, 18, 10] })],
    [0.26, monta({ tronco: [25, 0, 0], cabeca: [-14, 0, 0], R: [97, -4, -80, 18], L: [97, -4, -80, 18], pE: [48, 52, 8], pD: [-34, 18, 10] })],
    [0.46, monta({ tronco: [9, -10, 0], R: G_D, L: G_E, ...BASE })]] },
  arremessar: { dur: 0.98, solta: 0.56, aberta: true, quadros: [ // ergue o rival acima da cabeça e lança para a frente
    [0.0, monta({ tronco: [22, 0, 0], R: [97, -4, -80, 22], L: [97, -4, -80, 22], pE: [48, 52, 8], pD: [-34, 18, 10] })],
    [0.2, monta({ tronco: [-6, 0, 0], cabeca: [-8, 0, 0], R: [84, 74, -80, 14], L: [84, 74, -80, 14], pE: [22, 34, 12], pD: [-10, 26, 14] })],
    [0.36, monta({ tronco: [-15, 0, 0], cabeca: [4, 0, 0], R: [84, 80, -80, 26], L: [84, 80, -80, 26], pE: [14, 24, 12], pD: [-6, 30, 14] })],
    [0.54, monta({ tronco: [38, 0, 0], cabeca: [-20, 0, 0], R: [96, 6, -80, 6], L: [96, 6, -80, 6], pE: [54, 62, 9], pD: [-36, 18, 11] })],
    [0.7, monta({ tronco: [42, 0, 0], cabeca: [-22, 0, 0], R: [92, -26, -80, 12], L: [92, -26, -80, 12], pE: [54, 62, 9], pD: [-36, 18, 11] })],
    [0.96, monta({ tronco: [9, -12, 0], R: G_D, L: G_E, ...BASE })]] },
  preso: { dur: 1.2, aberta: true, quadros: [
    [0.0, monta({ tronco: [-14, 0, 0], cabeca: [16, 0, 0], R: [30, 10, -40, 50], L: [30, 10, -40, 50], pE: [16, 40, 10], pD: [4, 36, 10] })],
    [0.3, monta({ tronco: [-24, 14, 0], cabeca: [20, 0, 0], R: [10, 34, -40, 40], L: [20, 30, -40, 50], pE: [44, 60, 14], pD: [20, 70, 14] })]] },
  esquiva: { dur: 0.32, quadros: [
    [0.0, monta({ tronco: [40, 0, 0], R: [-50, -50, -40, 30], L: [-50, -50, -40, 30], pE: [60, 62], pD: [-42, 40] })]] },
  dano: { dur: 0.36, quadros: [
    [0.0, monta({ tronco: [-22, 24, 8], cabeca: [-12, 20, 8], R: [40, -34, -40, 80], L: [40, -20, -40, 80], pE: [16, 26, 8], pD: [-18, 30, 10] })]] },
  dano2: { dur: 0.36, quadros: [
    [0.0, monta({ tronco: [-16, -28, -8], cabeca: [-10, -24, -8], R: [44, -24, -40, 80], L: [36, -34, -40, 80], pE: [10, 24, 8], pD: [-14, 28, 10] })]] },
  atordoado: { dur: Infinity, laco: [0.22, 1.02], quadros: [ // cambaleia de cabeça baixa até passar
    [0.0, monta({ tronco: [-26, 14, 6], cabeca: [18, 10, 0], R: [30, 10, -30, 40], L: [30, 14, -30, 40], pE: [26, 30, 10], pD: [-20, 40, 12] })],
    [0.22, monta({ tronco: [24, 12, 10], cabeca: [16, -8, 12], R: [14, -64, -10, 26], L: [20, -58, -10, 30], pE: [30, 52, 13], pD: [4, 46, 14] })],
    [0.62, monta({ tronco: [29, -12, -10], cabeca: [18, 10, -12], R: [20, -58, -10, 30], L: [14, -64, -10, 26], pE: [14, 46, 13], pD: [20, 56, 14] })],
    [1.02, monta({ tronco: [24, 12, 10], cabeca: [16, -8, 12], R: [14, -64, -10, 26], L: [20, -58, -10, 30], pE: [30, 52, 13], pD: [4, 46, 14] })]] },
  tombo: { dur: 0.95, quadros: [
    [0.0, monta({ tronco: [-20, 10, 0], cabeca: [14, 0, 0], R: [30, -10, 0, 40], L: [30, -5, 0, 50], pE: [40, 50, 8], pD: [24, 60, 10] })],
    [0.6, monta({ tronco: [8, 6, 0], cabeca: [16, 0, 0], R: [10, -25, 0, 30], L: [15, -10, 0, 40], pE: [30, 60, 10], pD: [40, 80, 10] })]] },
  queda: { dur: Infinity, quadros: [
    [0.0, monta({ tronco: [-20, 10, 0], R: [30, -10, 0, 40], L: [30, -5, 0, 50], pE: [20, 40], pD: [10, 50] })],
    [0.55, monta({ tronco: [4, 6, 0], R: [10, -25, 0, 20], L: [15, -10, 0, 30], pE: [12, 20, 10], pD: [30, 60, 8] })]] },
  pose: { dur: Infinity, quadros: [ // parado no menu: peito aberto, punhos fechados, pernas afastadas
    [0.0, monta({ tronco: [-3, 0, 0], cabeca: [2, 12, 0], R: [4, -60, 0, 20], L: [4, -60, 0, 20], pE: [5, 6, 12], pD: [-3, 4, 12] })]] },
  vitoria: { dur: Infinity, quadros: [
    [0.0, monta({ tronco: [6, 0, 0], R: [60, -30, -90, 70], L: [40, -60, 0, 60], pE: [6, 12, 8], pD: [6, 12, 8] })],
    [0.45, monta({ tronco: [-8, -8, 0], R: [50, 88, -90, 10, 30], L: [20, -62, 0, 85], pE: [8, 8, 11], pD: [-6, 6, 12] })]] },
});
const JEITO = { G_D: [52, -42, -72, 116], G_E: [74, -26, -74, 102], BASE: { pE: [20, 30, 9], pD: [-16, 24, 11] }, tronco: [9, -16, 0], cabeca: [-4, 14, 0] }; // punhos na frente do rosto
/** Ações e postura de luta (joelhos dobrados, corpo de lado e punhos altos) de cada natureza. `proprias` troca ou acrescenta ações. */
export function criarAcoes({ jeito = {}, proprias } = {}) { const j = { ...JEITO, ...jeito }, a = { ...tabela(j), ...proprias?.(monta, j) }; a.postura = monta({ tronco: j.tronco, cabeca: j.cabeca, R: j.G_D, L: j.G_E, ...j.BASE }); return a; }
const INTEIRA = /chute|esquiva|habilidade|trombada|agarrar|arremessar|preso|atordoado|tombo|queda/; // nestas ações as pernas não seguem os passos
const AR_SOBE = monta({ tronco: [6, 0, 0], R: [10, -30, -30, 45], L: [20, 0, -30, 50], pE: [70, 85, 8], pD: [-6, 40, 8] });
const AR_DESCE = monta({ tronco: [14, 0, 0], R: [5, 10, -20, 30], L: [5, 12, -20, 30], pE: [32, 38, 10], pD: [6, 34, 10] });
const PERNAS = new Set(['LeftUpLeg', 'RightUpLeg', 'LeftLeg', 'RightLeg', 'LeftFoot', 'RightFoot', 'Hips']);
const suave = (x) => x * x * (3 - 2 * x);
const golpe = (x) => 1 - (1 - x) ** 3;

// ---------- materiais ----------
/** Cel-shading: quatro tons chapados por face. */
const TONS = new T.DataTexture(new Uint8Array([60, 118, 205, 255]), 4, 1, T.RedFormat); TONS.minFilter = TONS.magFilter = T.NearestFilter; TONS.needsUpdate = true;
/** Pinceladas da pedra: manchas angulosas que nascem de uma quina dura e somem, como na folha do Bruto. Vermelho = claro/escuro, verde = quente/frio. Repete sem emenda. */
let pinceladas;
function pintura() {
  if (pinceladas) return pinceladas;
  const N = 512, c = document.createElement('canvas'), g = c.getContext('2d'); c.width = c.height = N; g.fillStyle = 'rgb(128,120,0)'; g.fillRect(0, 0, N, N);
  let s = 7; const R = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 120; i++) {
    const L = 40 + R() * 110, H = 20 + R() * 60, a = -1.05 + (R() - 0.5) * 1.1, x = R() * N, y = R() * N, claro = R() < 0.52, t = claro ? 175 + R() * 70 : 20 + R() * 60, q = claro ? 90 + R() * 150 : R() * 150, f = 0.22 + R() * 0.38;
    const P = [[-L / 2, -H / 2 + R() * H * 0.3], [-L * 0.1, -H / 2], [L / 2, -H / 2 + R() * H * 0.4], [L * 0.36, H / 2], [-L * 0.3, H / 2 - R() * H * 0.2]];
    for (const dx of [-N, 0, N]) for (const dy of [-N, 0, N]) { // cópias vizinhas: a textura fecha nas bordas
      g.setTransform(Math.cos(a), Math.sin(a), -Math.sin(a), Math.cos(a), x + dx, y + dy); const d = g.createLinearGradient(0, -H / 2, L * 0.12, H / 2); d.addColorStop(0, `rgba(${t},${q},0,${f})`); d.addColorStop(0.55, `rgba(${t},${q},0,${f * 0.6})`); d.addColorStop(1, `rgba(${t},${q},0,0)`);
      g.fillStyle = d; g.beginPath(); P.forEach((p, k) => (k ? g.lineTo(...p) : g.moveTo(...p))); g.fill();
    }
  }
  // azul = poros da pele mutada: furos redondos, de tamanhos variados, com a borda dura
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 620; i++) { const r = 1.2 + R() ** 3 * 5.5, x = R() * N, y = R() * N, a = R() * 3; g.fillStyle = `rgb(0,0,${150 + R() * 105 | 0})`; for (const dx of [-N, 0, N]) for (const dy of [-N, 0, N]) { g.beginPath(); g.ellipse(x + dx, y + dy, r, r * 0.72, a, 0, 7); g.fill(); } }
  pinceladas = new T.CanvasTexture(c); pinceladas.wrapS = pinceladas.wrapT = T.RepeatWrapping; pinceladas.anisotropy = 4; return pinceladas;
}
/** Trechos do shader que só a pedra usa: pinceladas presas ao bloco, faces de cima claras, faces de baixo em ardósia e quinas claras. */
const PEDRA = {
  vert: '\nattribute vec2 uv1;varying vec2 vPin;', vertPos: 'vPin=uv1;', frag: '\nvarying vec2 vPin;uniform sampler2D uPintura;',
  cor: `vec3 pin=texture2D(uPintura,vPin*1.25).rgb;float fp=eJunta>.5?.45:1.;
    diffuseColor.rgb*=mix(1.,mix(.62,1.42,pin.r),fp)*mix(vec3(1.),mix(vec3(.9,.97,1.1),vec3(1.12,1.,.88),smoothstep(.25,.75,pin.g)),fp);`,
  luz: `vec3 nW=inverseTransformDirection(normal,viewMatrix);float plano=smoothstep(.12,1.02,.33+.38*normal.z+.62*nW.y-.14*normal.x);
    outgoingLight*=mix(vec3(.31,.335,.4),TOPO,plano);
    #ifdef USE_MAP
    float quina=smoothstep(.9,1.,li);outgoingLight=mix(outgoingLight*(1.-.3*quina*(1.-plano)),outgoingLight*1.5+.07,quina*smoothstep(.45,.9,plano));
    #endif`,
};
/** Mistura de cores por vértice (Séptico): ácido, carne, tom (0,5 = neutro; abaixo escurece; até 0,75 clareia e daí em diante vira osso) e poros. */
const MISTURA = {
  vert: 'attribute vec4 _mistura;varying vec4 vMix;', vertPos: 'vMix=_mistura;', frag: 'varying vec4 vMix;',
  base: `float eJunta=vMix.y;diffuseColor.rgb=mix(mix(diffuseColor.rgb,uRosto,vMix.x),uJunta,eJunta);
    diffuseColor.rgb=vMix.z<.5?diffuseColor.rgb*mix(.1,1.,vMix.z*2.):mix(diffuseColor.rgb*min(2.*vMix.z,1.5),vec3(.78,.74,.52),max(0.,vMix.z*4.-3.));`,
  poros: 'float poro=smoothstep(.3,.6,texture2D(uPintura,vPin*2.6).b)*vMix.w;diffuseColor.rgb*=1.-.62*poro;',
};
/** Linha de tinta entre os blocos: o cordão cresce com a distância para não sumir de longe. */
const TINTA = new T.MeshBasicMaterial({ color: 0x0b0c13, side: T.DoubleSide, fog: false });
TINTA.onBeforeCompile = (s) => { s.vertexShader = s.vertexShader.replace('#include <begin_vertex>', 'float dist=-(modelViewMatrix*vec4(0.,1.3,0.,1.)).z;vec3 transformed=position+normal*clamp(dist*.0017,.0055,.02);').replace('#include <project_vertex>', '#include <project_vertex>\nvec4 frente=projectionMatrix*vec4(mvPosition.xyz+vec3(0.,0.,.003),1.);gl_Position.z=frente.z/frente.w*gl_Position.w;'); };
TINTA.customProgramCacheKey = () => 'linha';
/** Luz de contorno: quente do lado do sol, fria do outro, mais forte nos ombros e nas costas. */
function tinta(m, zona, c) {
  const a = m.material, r = new T.MeshToonMaterial({ color: a.color, map: a.map, vertexColors: !!m.geometry.attributes.color, gradientMap: TONS, side: a.map ? T.FrontSide : T.DoubleSide });
  if (r.map) r.map.anisotropy = 8;
  const rosto = !!m.geometry.attributes.rosto, pedra = !!c.relevo.value, mix = pedra && !!m.geometry.attributes._mistura;
  r.onBeforeCompile = (s) => {
    s.uniforms.uFrio = c.frio; s.uniforms.uQuente = c.quente; s.uniforms.uRosto = c.rosto; s.uniforms.uSombra = c.sombra; s.uniforms.uJunta = c.junta; s.uniforms.uAceso = c.aceso; if (pedra) s.uniforms.uPintura = { value: pintura() };
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nattribute float tom;varying float vTom;${rosto ? 'attribute float rosto;' : ''}varying float vRosto;${pedra ? PEDRA.vert : ''}${mix ? MISTURA.vert : ''}`).replace('#include <begin_vertex>', `#include <begin_vertex>\nvTom=tom;vRosto=${rosto ? 'rosto' : '0.'};${pedra ? PEDRA.vertPos : ''}${mix ? MISTURA.vertPos : ''}`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vTom,vRosto;uniform vec3 uFrio,uQuente,uRosto,uSombra,uJunta;uniform float uAceso;' + (pedra ? PEDRA.frag : '') + (mix ? MISTURA.frag : ''))
      .replace('#include <map_fragment>', `#ifdef USE_MAP\nfloat li=texture2D(map,vMapUv).r;${mix ? MISTURA.base : 'float eJunta=step(1.5,vRosto)*step(vRosto,2.5);diffuseColor.rgb=mix(mix(diffuseColor.rgb,uRosto,step(.5,vRosto)),uJunta,eJunta);diffuseColor.rgb*=1.-.86*step(2.5,vRosto);'}${pedra ? PEDRA.cor + (mix ? MISTURA.poros : '') : 'diffuseColor.rgb*=mix(.8,1.12,smoothstep(.9,1.,li));'}\n#endif\ndiffuseColor.rgb*=${pedra ? '.86+.28*vTom' : '.9+.18*vTom'};`)
      .replace('#include <opaque_fragment>', `vec3 V0=normalize(vViewPosition);float borda=1.-abs(dot(V0,normal)),topo=clamp(normal.y*.75+.4,0.,1.);
        float lado=0.;
        #if NUM_DIR_LIGHTS > 0
        lado=smoothstep(-.15,.35,dot(normalize(normal.xz+1e-4),normalize(directionalLights[0].direction.xz+1e-4)));
        #endif
        ${pedra ? PEDRA.luz.replace('TOPO', mix ? 'vec3(1.72,1.7,1.55)' : 'vec3(1.95,1.88,1.76)') : 'float faixa=floor(clamp(dot(normal,vec3(-.35,.74,.57))*.5+.5,0.,.999)*5.)/4.; outgoingLight*=mix(.66,1.1,faixa);'}
        outgoingLight+=diffuseColor.rgb*uSombra*(1.-topo);
        #ifdef USE_MAP
        outgoingLight=mix(outgoingLight,vec3(1.35,.4,.06),.85*uAceso*eJunta);
        #endif
        outgoingLight+=mix(uFrio,uQuente,lado)*smoothstep(.42,.86,borda)*${mix ? '.8*topo*(1.-.7*vMix.y)' : pedra ? '.8*topo' : '(.3+.7*topo)'}; // a carne do Séptico é fosca: quase não pega a luz de contorno
        #include <opaque_fragment>`);
  };
  r.customProgramCacheKey = () => 'tinta' + rosto + pedra + mix; // o texto do shader muda com `rosto` e com a pedra
  return r;
}
/** Contorno a tinta: casca invertida. `forte` fica recuada e só aparece na silhueta; a fina marca a divisão das placas. */
const traco = (min, k, max, recuo, cor = 0x0c0e18) => {
  const m = new T.MeshBasicMaterial({ color: cor, side: T.BackSide, fog: false });
  m.onBeforeCompile = (s) => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 suave;').replace('#include <begin_vertex>', `float dist=-(modelViewMatrix*vec4(0.,1.3,0.,1.)).z;vec3 transformed=position+suave*clamp(dist*${k},${min},${max});`).replace('#include <project_vertex>', `#include <project_vertex>\nvec4 atras=projectionMatrix*vec4(mvPosition.xyz-vec3(0.,0.,${recuo}),1.);gl_Position.z=atras.z/atras.w*gl_Position.w;`); };
  m.customProgramCacheKey = () => 'traco' + [min, k, max, recuo]; return m;
};
const TRACO_FINO = traco('.004', '.0013', '.016', '.0'), TRACO_FORTE = traco('.012', '.0042', '.045', '.3');
/** Halo das fendas: casca macia somada à cena. */
function halo(c, raio) {
  const m = new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false });
  m.onBeforeCompile = (s) => { s.uniforms.uEnergia = c.energia; s.uniforms.uForca = c.forca;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 suave;varying vec3 vS,vP;').replace('#include <begin_vertex>', `vec3 transformed=position+suave*${raio};`).replace('#include <beginnormal_vertex>', 'vec3 objectNormal=suave;').replace('#include <fog_vertex>', '#include <fog_vertex>\nvec3 oN=suave;\n#ifdef USE_SKINNING\noN=(skinMatrix*vec4(oN,0.)).xyz;\n#endif\nvS=normalize(normalMatrix*oN);vP=mvPosition.xyz;');
    s.vertexShader = s.vertexShader.replace('#include <skinbase_vertex>', '#include <skinbase_vertex>').replace('#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )', '#if 1');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vS,vP;uniform vec3 uEnergia;uniform float uForca;').replace('#include <opaque_fragment>', 'float q=max(0.,dot(normalize(vS),normalize(-vP)));gl_FragColor=vec4(uEnergia*pow(q,2.)*.5*uForca,1.);'); };
  m.customProgramCacheKey = () => 'halo' + raio; return m;
}

export class Boneco {
  constructor(modelo, visual, acoes) {
    this.modelo = modelo; this.acoes = acoes; this.armadura = 0;
    this.raiz = new T.Group();       // posição e direção no mundo
    this.corpo = clonar(modelo.cena); // ajustes de altura e queda
    this.raiz.add(this.corpo);
    this.pecas = {}; this.brilho = 0; this.carga = 0;
    this.cor = { frio: { value: new T.Color(0.3, 0.52, 0.66) }, quente: { value: new T.Color(1, 0.74, 0.46) }, rosto: { value: new T.Color() }, sombra: { value: new T.Color(0.02, 0.2, 0.3) }, energia: { value: new T.Color('#35e0ff') }, forca: { value: 1 }, junta: { value: new T.Color('#9a5f46') }, relevo: { value: modelo.pose ? 1 : 0 }, aceso: { value: 0 } };
    const malhas = [];
    this.corpo.traverse((o) => { if (o.isSkinnedMesh) malhas.push(o); });
    const esqueleto = malhas.find((m) => m.userData.slot === 'corpo').skeleton;
    for (const m of malhas) {
      m.bind(esqueleto, m.bindMatrix); // um esqueleto só para todas as peças
      let no = m; while (!no.userData.slot) no = no.parent;
      const { slot, opcao } = no.userData, zona = m.material.name, padrao = m.material.color.clone();
      const filha = (mat, ordem = 0) => { const c = new T.SkinnedMesh(m.geometry, mat); c.frustumCulled = false; c.renderOrder = ordem; c.bind(esqueleto, m.bindMatrix); m.add(c); return c; };
      m.frustumCulled = false;
      if (slot === 'fendas') { m.material = new T.MeshBasicMaterial({ fog: false }); filha(halo(this.cor, '.02'), 2); }
      else if (zona === 'tinta') m.material = TINTA;
      else { m.material = tinta(m, zona, this.cor); m.castShadow = m.receiveShadow = true; filha(TRACO_FINO); if (slot !== 'capa') filha(TRACO_FORTE); }
      const peca = ((this.pecas[slot] ??= {})[opcao] ??= { nos: [], zonas: {}, info: no.userData });
      peca.nos.push(no); peca.zonas[zona] = { mat: m.material, padrao };
    }
    if (modelo.pose) this.acoes = { ...acoes, pose: { dur: Infinity, quadros: [[0, Object.fromEntries(Object.entries(modelo.pose).map(([n, q]) => [n, new T.Quaternion(...q)]))]] } }; // parado no menu: a pose da folha de referência
    // ossos: guarda a pose T e as conversões para girar cada osso nos eixos do personagem
    this.ossos = {}; this.corpo.updateMatrixWorld(true);
    this.corpo.traverse((o) => {
      if (!/^(mixamorig|Capa\d|Rabo\d|Pano[FT])/.test(o.name)) return;
      const n = o.name.replace(/^mixamorig:?/, ''), pai = o.parent.getWorldQuaternion(new T.Quaternion());
      this.ossos[n] = { o, pre: pai.clone().invert(), pos: pai.multiply(o.quaternion), alvo: new T.Quaternion(), aberto: o.quaternion.clone() };
    });
    this.lista = Object.entries(this.ossos);
    this.trilhas = modelo.clipe.tracks.filter((t) => t.name.endsWith('.quaternion')).map((t) => ({ osso: this.ossos[t.name.split('.')[0].replace(/^mixamorig:?/, '')], f: t.createInterpolant() })).filter((t) => t.osso);
    this.pes = ['LeftFoot', 'LeftToeBase', 'LeftToe_End', 'RightFoot', 'RightToeBase', 'RightToe_End'].map((n) => { const o = this.ossos[n].o; return { o, y: Math.max(0, o.getWorldPosition(new T.Vector3()).y) + (/Foot/.test(n) || modelo.pose ? 0 : 0.02) }; });
    this.dedos = this.lista.filter(([n]) => /Hand(Index|Middle|Ring|Pinky|Thumb)[123]$/.test(n)).map(([n, o]) => [o, n.startsWith('Left') ? 'Left' : 'Right']); // o punho fechado vem na animação do GLB
    this.mao = { Left: 1, Right: 1 }; this.pano = { x: 6, vx: 0, z: 0, vz: 0 }; this.giroAntes = 0;
    this.t = Math.random() * 9; this.fase = 0; this.vel = 0; this.angulo = 0; this.pesoAr = 0; this.pesoAcao = 0;
    this.acao = null; this.tAcao = 0; this.ritmo = 1; this.apoio = 0; this.tomba = 0; this.luta = 0; this.pesoLuta = 0;
    this.vestir(visual);
  }

  /** visual = { slot: { op: id|null, cor: '#hex'|null }, metal, pele, rosto, energia: '#hex' } */
  vestir(visual) {
    this.visual = visual; const c = this.cor;
    c.rosto.value.set(visual.rosto || visual.pele); if (visual.energia) c.energia.value.set(visual.energia); if (visual.junta) c.junta.value.set(visual.junta);
    if (visual.contra) { c.frio.value.set(visual.contra[0]); c.quente.value.set(visual.contra[1]); c.sombra.value.set(visual.contra[2]); }
    for (const [slot, ops] of Object.entries(this.pecas)) for (const [id, p] of Object.entries(ops)) {
      const v = visual[slot] || {};
      let mostra = slot === 'corpo' || slot === 'tracos' || v.op === id;
      if (slot === 'cabelo' && visual.elmo?.op) mostra = false; // elmo cobre o cabelo
      if (slot === 'fendas') mostra = !visual.peito?.op && !visual.pernas?.op; // a roupa cobre as fendas
      p.nos.forEach((n) => { n.visible = mostra; }); p.mostra = mostra;
      for (const [zona, z] of Object.entries(p.zonas)) {
        if (zona === 'tinta') continue;
        const cor = slot === 'corpo' ? visual.pele : slot === 'fendas' ? visual.energia : zona === 'principal' ? v.cor || (p.info.pele && visual[p.info.pele === true ? 'pele' : p.info.pele]) : zona === 'pano' ? v.cor : zona === 'metal' ? visual.metal : null;
        z.mat.color.copy(cor ? new T.Color(cor) : z.padrao);
        if (slot === 'fendas') this.miolo = { mat: z.mat, base: z.mat.color.clone() };
      }
    }
  }

  fazer(nome, ritmo = 1) {
    this.antes = this.acao && this.pesoAcao > 0.05 ? this.poseAcao() : null;
    this.acao = this.acoes[nome]; this.nomeAcao = nome; this.tAcao = 0; this.ritmo = ritmo; this.saindo = false;
  }
  soltar() { this.saindo = true; }

  poseAcao() {
    const { quadros: k, laco } = this.acao, t = laco && this.tAcao > laco[1] ? laco[0] + (this.tAcao - laco[0]) % (laco[1] - laco[0]) : this.tAcao; // `laco`: trecho que se repete
    let i = 0; while (i < k.length - 1 && t >= k[i + 1][0]) i++;
    const a = k[i], b = k[Math.min(i + 1, k.length - 1)], x = b === a ? 0 : golpe(limita((t - a[0]) / (b[0] - a[0]), 0, 1));
    const r = {};
    for (const n in a[1]) {
      r[n] = a[1][n].clone().slerp(b[1][n] || a[1][n], x);
      if (this.antes?.[n] && t < 0.1) r[n].slerp(this.antes[n], 1 - suave(t / 0.1));
    }
    return r;
  }

  /** e = { vel, angulo (direção do passo em relação à frente), noChao, vy } */
  atualizar(dt, e) {
    this.t += dt;
    const s = this;
    s.vel += (e.vel - s.vel) * Math.min(1, dt * 12);
    let da = e.angulo - s.angulo; da = Math.atan2(Math.sin(da), Math.cos(da)); s.angulo += da * Math.min(1, dt * 14);
    s.pesoAr += ((e.noChao ? 0 : 1) - s.pesoAr) * Math.min(1, dt * (e.noChao ? 14 : 18));

    // 1. base: animação original do arquivo
    const dur = s.modelo.clipe.duration;
    for (const { osso, f } of s.trilhas) osso.alvo.fromArray(f.evaluate(s.t % dur));
    const aplica = (pose, peso, filtro) => {
      if (peso < 0.002) return;
      for (const n in pose) {
        const o = s.ossos[n]; if (!o) continue;
        const w = filtro ? filtro(n) * peso : peso;
        if (w > 0.001) o.alvo.slerp(tmp.copy(o.pre).multiply(pose[n]).multiply(o.pos), w);
      }
    };

    // 2. passos
    const andar = limita(s.vel / 1.6, 0, 1), corre = limita((s.vel - 2) / 4, 0, 1);
    const passo = T.MathUtils.lerp(2.3, 4.9, corre);
    s.fase = (s.fase + dt * s.vel / passo * Math.PI * 2) % (Math.PI * 2);
    // em luta: postura de guarda, que se desfaz na corrida
    s.pesoLuta += (s.luta - s.pesoLuta) * Math.min(1, dt * 6);
    if (s.pesoLuta > 0.002) aplica(s.acoes.postura, s.pesoLuta * 0.92);
    if (andar > 0.002) { const solto = 1 - s.pesoLuta * (1 - corre) * 0.9; aplica(s.poseCorrida(corre, andar), suave(andar), (n) => (/Arm|Hand|Shoulder/.test(n) ? solto : 1)); }

    // 3. ar
    const cai = limita(0.5 - e.vy / 8, 0, 1);
    aplica(AR_SOBE, s.pesoAr * (1 - cai)); aplica(AR_DESCE, s.pesoAr * cai);

    // 4. ação por cima; andando, as pernas continuam com os passos
    if (s.acao) {
      s.tAcao += dt * s.ritmo;
      if (s.tAcao >= s.acao.dur) s.saindo = true;
      s.pesoAcao += ((s.saindo ? 0 : 1) - s.pesoAcao) * Math.min(1, dt * (s.saindo ? 10 : 26));
      if (s.saindo && s.pesoAcao < 0.01) { s.acao = null; s.pesoAcao = 0; }
      else { const livre = INTEIRA.test(s.nomeAcao) ? 1 : 1 - Math.max(andar, s.pesoAr); aplica(s.poseAcao(), s.pesoAcao, (n) => (PERNAS.has(n) ? livre : 1)); }
    }
    // dedos: punho fechado; a mão abre para agarrar e na queda
    const abre = s.acao && !s.saindo && (s.acao.aberta || s.nomeAcao === 'queda'), alvoMao = { Left: abre ? 0.12 : 1, Right: abre ? 0.12 : 1 };
    for (const l in alvoMao) s.mao[l] += (alvoMao[l] - s.mao[l]) * Math.min(1, dt * 16);
    for (const [o, l] of s.dedos) o.alvo.slerp(o.aberto, 1 - s.mao[l]);
    s.balancar(dt, e);
    for (const [, o] of s.lista) o.o.quaternion.copy(o.alvo);

    // 5. queda e apoio: o pé (ou o corpo) mais baixo sempre encosta no chão
    const deitado = s.acao && (s.nomeAcao === 'queda' || (s.nomeAcao === 'tombo' && s.tAcao < 0.62)) ? 1 : 0;
    s.tomba += (deitado - s.tomba) * Math.min(1, dt * (deitado ? 5.5 : 9));
    s.corpo.rotation.x = -s.tomba * 86 * RAD - (s.gira || 0); s.corpo.position.set(0, 0, 0);
    s.raiz.updateMatrixWorld(true);
    const chao = s.raiz.position.y; let baixo = Infinity;
    for (const p of s.pes) baixo = Math.min(baixo, v.setFromMatrixPosition(p.o.matrixWorld).y - chao - p.y);
    const salto = corre * andar * Math.abs(Math.sin(s.fase)) * 0.07;
    const alvo = T.MathUtils.lerp(T.MathUtils.lerp(-baixo, 0, s.pesoAr * 0.6) + salto, 0.17, s.tomba);
    s.apoio = alvo; s.corpo.position.y = alvo;
    s.corpo.position.z = s.tomba * 1.1;

    // clarão ao levar dano; as fendas pulsam e acendem com a carga
    s.brilho = Math.max(0, s.brilho - dt * 9); s.carga = Math.max(0, s.carga - dt * 2.2);
    const c = s.corBrilho || BRANCO, forca = 0.85 + Math.sin(s.t * 2.6) * 0.15 + s.carga * 1.6; s.cor.forca.value = forca;
    s.cor.aceso.value += (s.armadura - s.cor.aceso.value) * Math.min(1, dt * 14);
    if (s.miolo) s.miolo.mat.color.copy(s.miolo.base).lerp(CLARO, (s.modelo.pose ? 0.12 : 0.45) + Math.min(0.45, s.carga * 0.45));
    if (s.brilho > 0 || s.aceso) { s.aceso = s.brilho > 0; for (const ops of Object.values(s.pecas)) for (const p of Object.values(ops)) if (p.mostra) for (const m of Object.values(p.zonas)) m.mat.emissive?.copy(c).multiplyScalar(s.brilho * 0.2); }
  }

  /** Capa e rabo de cavalo: molas que ficam para trás no movimento, abrem no giro e sobem na queda. */
  balancar(dt, e) {
    const p = this.pano, h = Math.min(dt, 0.033), ry = this.raiz.rotation.y, g = Math.atan2(Math.sin(ry - this.giroAntes), Math.cos(ry - this.giroAntes)) / Math.max(dt, 0.001); this.giroAntes = ry;
    const ax = limita(5 + e.vel * Math.cos(e.angulo) * 5.5 + (e.noChao ? 0 : -e.vy * 5) + Math.sin(this.t * 2.1) * 2, 0, 75), az = limita(g * 3 - e.vel * Math.sin(e.angulo) * 3, -30, 30);
    p.vx += ((ax - p.x) * 70 - p.vx * 9) * h; p.x = limita(p.x + p.vx * h, 0, 80); p.vz += ((az - p.z) * 60 - p.vz * 8) * h; p.z += p.vz * h;
    const onda = Math.sin(this.t * 7) * Math.min(4, e.vel);
    for (const [n, x, z] of [['Capa1', 0.5, 0.35], ['Capa2', 0.32, 0.4], ['Capa3', 0.25, 0.45], ['Rabo1', 0.5, 0.6], ['Rabo2', 0.4, 0.6]]) {
      const o = this.ossos[n]; if (o) o.alvo.copy(o.pre).multiply(Q(Math.max(0, p.x * x + (n === 'Capa1' ? 0 : onda)), 0, p.z * z)).multiply(o.pos);
    }
    // tanga: cai reta, mas a coxa que sobe empurra o pano para a frente (ou para trás)
    const { PanoF, PanoT } = this.ossos; if (!PanoF) return;
    const coxa = (n) => { const o = this.ossos[n]; v.set(0, -1, 0).applyQuaternion(tmp.copy(o.pre).invert().multiply(o.alvo).multiply(q2.copy(o.pos).invert())); return Math.atan2(v.z, -v.y) / RAD; };
    const a = coxa('LeftUpLeg'), b = coxa('RightUpLeg'), f = Math.max(0, Math.max(a, b) * 0.92 - 6), t = Math.max(0, -Math.min(a, b) * 0.9 - 4 + p.x * 0.35), k = Math.min(1, dt * 22);
    p.f = (p.f || 0) + (f - (p.f || 0)) * k; p.t = (p.t || 0) + (t - (p.t || 0)) * k;
    PanoF.alvo.copy(PanoF.pre).multiply(Q(-p.f - onda * 0.5, 0, p.z * 0.3)).multiply(PanoF.pos); PanoT.alvo.copy(PanoT.pre).multiply(Q(p.t + onda * 0.5, 0, p.z * 0.3)).multiply(PanoT.pos);
  }

  poseCorrida(corre, andar) {
    const L = T.MathUtils.lerp, f = this.fase, a = this.angulo;
    const lateral = Math.abs(Math.sin(a)), frente = Math.cos(a);
    const amp = L(25, 50, corre) * (1 - lateral * 0.62) * L(0.5, 1, andar), dobra = L(42, 92, corre);
    const eixo = new T.Vector3(Math.cos(a), 0, -Math.sin(a));
    const p = {}, giro = Math.sin(f) * L(6, 14, corre) * frente;
    p.Hips = Q(0, -giro * 0.5, Math.cos(f) * 3);
    const sp = Q(L(3, 16, corre) / 3 * frente, giro / 2.2, -Math.sin(a) * 2 * corre);
    p.Spine = p.Spine1 = p.Spine2 = sp;
    p.Head = Q(-L(2, 9, corre) * frente, -giro * 0.8, 0);
    for (const [lado, l, d] of [['Left', 1, 0], ['Right', -1, Math.PI]]) {
      const g = f + d, vai = Math.sin(g);
      const joelho = L(7, 14, corre) + dobra * Math.max(0, Math.cos(g + 0.35 * Math.sign(frente || 1))) ** 1.4 * (1 - lateral * 0.35);
      const coxa = vai * amp + L(5, 12, corre);
      p[lado + 'UpLeg'] = new T.Quaternion().setFromAxisAngle(eixo, -vai * amp * RAD).multiply(Q(-L(5, 12, corre), 0, l * 3));
      p[lado + 'Leg'] = Q(joelho, 0, 0);
      p[lado + 'Foot'] = Q((coxa * frente - joelho) * 0.45 - Math.max(0, vai) * 12 + Math.max(0, -vai) * 16 * corre, 0, 0);
      // braço contrário à perna
      const b = -vai * L(20, 42, corre) * (0.35 + 0.65 * Math.abs(frente));
      p[lado + 'Shoulder'] = Q(0, 0, 0);
      p[lado + 'Arm'] = new T.Quaternion().setFromAxisAngle(EIXO_X, -b * RAD).multiply(Q(-10, 0, -l * L(70, 66, corre), 'YZX'));
      p[lado + 'ForeArm'] = Q(0, -l * (L(22, 78, corre) + b * 0.35), 0);
      p[lado + 'Hand'] = Q(0, 0, 0);
    }
    return p;
  }

  /** Trecho do punho ou do pé que bate, no mundo: de `a` (junta) até `b` (ponta). */
  membro(n, a, b) {
    if (/Pe$/.test(n)) { const l = n.startsWith('Left') ? 'Left' : 'Right'; this.osso(l + 'Leg', a); this.osso(l + 'ToeBase', b); a.lerp(b, 0.62); b.lerp(a, -0.25); return; }
    if (n === 'Right' && this.modelo.garra) { this.osso('RightHand', a); this.osso(this.modelo.garra, b); b.lerp(a, -0.35); return; }
    this.osso(n + 'ForeArm', a); this.osso(n + 'Hand', b); const x = b.clone().sub(a); a.addScaledVector(x, 0.55); b.addScaledVector(x, 0.45);
  }
  osso(n, alvo) { return alvo.setFromMatrixPosition(this.ossos[n].o.matrixWorld); }
}
const tmp = new T.Quaternion(), q2 = new T.Quaternion(), v = new T.Vector3(), BRANCO = new T.Color(1, 0.75, 0.6), CLARO = new T.Color(1, 1, 1);

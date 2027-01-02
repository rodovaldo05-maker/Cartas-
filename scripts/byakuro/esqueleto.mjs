// Esqueleto do Byakuro, em pixels da folha com 2000 px de largura (ver kit-folha.mjs): juntas, dedos e os ossos do cabelo, do quimono, do manto e das armas.
import * as T from 'three';
import { criarEsqueleto } from '../kit-folha.mjs';
export const ESC = 475, PERFIL = 905, CHAO = 1297, CX = 0.01;
const EIXO = { Hips: [0, 600, 908], Spine: [0, 520, 908], Spine1: [0, 440, 912], Spine2: [0, 350, 932], Neck: [0, 226, 957], Head: [0, 188, 942], HeadTop_End: [0, 74, 935] };
const PAR = { Shoulder: [26, 246, 955], Arm: [112, 268, 966], ForeArm: [187, 430, 987], Hand: [254, 571, 1003], UpLeg: [52, 625, 916], Leg: [107, 975, 940], Foot: [127, 1192, 941] };
/** Dedos no molde da mão (folha maos): [para os dedos, para o dorso, para o polegar], em pixels. */
export const DEDOS = { Index: [[76, 2, 26], [103, 3.2, 28.5], [121, 2.4, 30], [138, 0, 31]], Middle: [[80, 3, 2], [110, 4.4, 2], [130, 3.4, 2], [147, 1, 2]], Ring: [[76, 2, -21], [104, 3.2, -23.5], [122, 2.2, -25], [138, 0, -26]], Pinky: [[68, 0, -38], [89, 1, -43], [102, 0.2, -46.5], [115, -2, -50]], Thumb: [[18, -5, 20], [44, -7, 40], [63, -8, 53], [82, -10, 65]] };
const FECHA = { Index: [58, 78, 46], Middle: [60, 80, 46], Ring: [62, 80, 46], Pinky: [64, 78, 46], Thumb: [10, 26, 34] };
const E = {}, lados = (f) => { for (const [s, l] of [['Left', 1], ['Right', -1]]) f(s, l); }, fio = (n, pai, l, herda = null) => l.forEach((p, i) => { E[n + (i + 1)] = [p, i ? n + i : pai, herda]; });
lados((s, l) => {
  E[s + 'Ombreira'] = [[l * 112, 268, 966], s + 'Shoulder', s + 'Ombreira'];
  fio(s + 'Manga', s + 'ForeArm', [[l * 150, 440, 984], [l * 142, 510, 990]], s + 'ForeArm');
  fio(s + 'SaiaF', 'Hips', [[l * 40, 530, 848], [l * 70, 660, 840], [l * 95, 790, 834]]);
  fio(s + 'SaiaS', 'Hips', [[l * 86, 530, 915], [l * 124, 660, 922], [l * 160, 790, 930]]);
  fio(s + 'SaiaT', 'Hips', [[l * 42, 530, 972], [l * 60, 660, 1000], [l * 76, 790, 1024]]);
});
import { maisOssos } from './ossos-extras.mjs'; maisOssos(E, fio, lados);
const DEDO = { Left: {}, Right: {} }; for (const s of ['Left', 'Right']) for (const n in DEDOS) DEDO[s][n] = DEDOS[n].map(() => [0, 0, 0]);
const ESQ = criarEsqueleto({ ESC, PERFIL, CHAO, CX, EIXO, PAR, PE: 8, DEDO, FECHA: { Left: FECHA, Right: FECHA }, extras: E, mao: [54, -138, 4], meio: ['Ombreira'], giroMao: 8, giroAnte: 4 });
for (const [s, l] of [['Left', 1], ['Right', -1]]) for (const n in DEDOS) DEDOS[n].forEach(([a, b, c], i) => { const p = new T.Vector3(l * a / ESC, b / ESC, c / ESC).applyQuaternion(ESQ.GIRO[s + 'Hand']).add(ESQ.S[s + 'Hand']); DEDO[s][n][i] = [p.x * ESC * l, CHAO - p.y * ESC, PERFIL - p.z * ESC]; });
export const { POSE, ajustarOssos, paraT, poseFolha, S, TP, GIRO } = ESQ;
/** Ponto do molde da mão na pose T. l = 1 esquerda, −1 direita. */
export const deMao = (l, a, b, c) => TP[(l > 0 ? 'Left' : 'Right') + 'Hand'].clone().add(new T.Vector3(CX + l * a / ESC, b / ESC, c / ESC));

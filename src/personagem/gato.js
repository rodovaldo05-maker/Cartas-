// GATO DE BRASA, o companheiro do Espantalho das Cinzas. O corpo (scripts/corpo-gato.mjs) foi montado sentado, com os ossos sem giro; aqui ele senta, anda, galopa, salta e se esfrega.
// Cada quadro é uma pose em números (quadril, lombo, peito, cabeça e o lugar das quatro patas); as pernas são resolvidas a partir do chão. Unidade: a do modelo (1,05 m sentado), reduzida por `TAMANHO` na arena.
import * as T from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { clone as clonar } from 'three/examples/jsm/utils/SkeletonUtils.js';
import { PELAGENS, TRACO_FINO, TRACO_FORTE, tinta } from './materiais.js';
import { Boneco, prepara } from './boneco.js';
import ENFEITES_GATO from './enfeites/gato.js';
import { Fio } from './estopa.js';
import { Fogueira } from './labaredas.js';
import { corDe } from './enfeites/montagem.js';

export const TAMANHO = 0.66; const CLARO = new T.Color(1, 1, 1);
const RAD = Math.PI / 180, limita = T.MathUtils.clamp, mix = T.MathUtils.lerp, suave = (x, a = 0, b = 1) => { x = limita((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); }, frac = (x) => x - Math.floor(x), sen = (x) => Math.sin(x * 2 * Math.PI), pico = (x, a, b, c, d) => suave(x, a, b) * (1 - suave(x, c, d));
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), Q = () => new T.Quaternion(), EU = new T.Euler(), giro = (l, q = Q()) => q.setFromEuler(EU.set(l[0] * RAD, l[1] * RAD, (l[2] || 0) * RAD, 'YXZ')), LADO = V(1, 0, 0), UM = Q();
const CAUDA = [1, 2, 3, 4, 5, 6].map((i) => 'Cauda' + i);

/** Abre o GLB e prepara a malha: traço, e a altura e o rumo de cada língua de fogo. */
export async function carregarGato(buffer) {
  const g = await new GLTFLoader().parseAsync(buffer, ''); g.scene.updateMatrixWorld(true);
  g.scene.traverse((o) => { if (!o.isSkinnedMesh) return; const G = o.geometry; prepara(G, undefined, 'estopa'); const v = G.attributes._veio; if (!v) return; const n = v.count, C = new Float32Array(n * 2), S = new Float32Array(n * 3), d = V(); for (let i = 0; i < n; i++) { d.set(v.getY(i), v.getZ(i), v.getW(i)); C[i * 2] = v.getX(i); C[i * 2 + 1] = v.getX(i) * d.length(); d.normalize().toArray(S, i * 3); } G.setAttribute('chama', new T.BufferAttribute(C, 2)); G.setAttribute('sobe', new T.BufferAttribute(S, 3)); });
  return { cena: g.scene, enfeites: ENFEITES_GATO };
}
/** As peças do guarda-roupa dele, na ordem em que aparecem, e as que já vêm no modelo. */
export const PECAS_GATO = { gCabeca: 'Cabeça', gRosto: 'Rosto', gPescoco: 'Pescoço', gPeito: 'Peito', gCostas: 'Costas', gCauda: 'Cauda', gPatas: 'Patas' };
const DE_FABRICA = { gPescoco: ['sino', 'Coleira com sino'], gPeito: ['estopa', 'Peitoral de estopa'] };
const MANCHA = { tigrado: '#a8642a', siames: '#cdbb98', pintado: '#a8743a' };
export const catalogoDoGato = () => Object.fromEntries([...Object.keys(PECAS_GATO).map((s) => [s, [...(DE_FABRICA[s] ? [DE_FABRICA[s]] : []), ...ENFEITES_GATO[s].map((d) => [d.op, d.rotulo])]]), ['gPelo', PELAGENS]].map(([s, l]) => [s, l.map(([opcao, rotulo]) => ({ slot: s, opcao, rotulo }))]));
/** O corpo dele, para os enfeites se apoiarem (./enfeites/montagem.js): cada triângulo, de que osso é, e onde nasce cada osso. */
function medidas(malha, E, r) {
  const G = malha.geometry, P = G.attributes.position, I = G.index, S = G.attributes.skinIndex, W = G.attributes.skinWeight, dono = G.userData.dono = new Uint8Array(P.count); for (let i = 0; i < P.count; i++) { let m = 0; for (let j = 1; j < 4; j++) if (W.getComponent(i, j) > W.getComponent(i, m)) m = j; dono[i] = S.getComponent(i, m); }
  const faces = new Float32Array(I.count * 3), D = new Uint8Array(I.count / 3); for (let i = 0; i < I.count; i++) { const k = I.getX(i); faces[i * 3] = P.getX(k); faces[i * 3 + 1] = P.getY(k); faces[i * 3 + 2] = P.getZ(k); if (i % 3 === 0) D[i / 3] = dono[k]; }
  return { cx: 0, r, nomes: E.bones.map((b) => b.name), malha, faces, dono: D };
}

// ---------- poses ----------
// q: quadril [x, y, z] somado ao lugar dele sentado · qr, l, t, n: giro do quadril, do lombo, do peito e do pescoço [para a frente, para a esquerda, tomba] · c: giro da cabeça no espaço dele · m: boca, em graus · o: orelhas para trás [esquerda, direita]
// fE, fD: pulso da frente [x, y, z, dobra da pata] · hE, hD: ponta do pé de trás [x, y, z, calcanhar erguido] · r: cauda (0 em volta do corpo, 1 erguida atrás, 2 esticada) · rs: quanto ela varre de um lado ao outro · s: assento recolhido, para a garupa ficar curta em pé · z: pálpebras [esquerda, direita], 0 abertas e 1 fechadas · b: canto da boca que sobe [esquerdo, direito] · rb: cauda pendurada, com a ponta virada para cima
const SENTADO = { q: [0, 0, 0], qr: [0, 0, 0], l: [0, 0, 0], t: [0, 0, 0], n: [0, 0, 0], c: [0, 0, 0], m: 0, o: [0, 0], fE: [0.085, 0.075, 0.173, 0], fD: [-0.085, 0.075, 0.173, 0], hE: [0.163, 0.021, -0.02, 0], hD: [-0.163, 0.021, -0.02, 0], r: 0, rs: 0.3, a: 0, s: 0, z: [0, 0], b: [0, 0], rb: 0 };
const EM_PE = { q: [0, 0.302, -0.122], qr: [52, 0, 0], l: [-3, 0, 0], t: [-31, 0, 0], n: [-18, 0, 0], c: [0, 0, 0], m: 0, o: [0, 0], fE: [0.08, 0.075, 0.2, 0], fD: [-0.08, 0.075, 0.165, 0], hE: [0.13, 0.021, -0.16, 58], hD: [-0.13, 0.021, -0.29, 66], r: 1, rs: 1, a: 0, s: 1, z: [0, 0], b: [0, 0], rb: 0 }; // como na folha dele de pé: a cabeça fica na altura de quando está sentado, e um pé de trás à frente do outro
const NO_PASSO = { ...EM_PE, q: [0, 0.285, -0.12], fE: [0.08, 0.075, 0.14, 0], fD: [-0.08, 0.075, 0.14, 0], hE: [0.13, 0.021, -0.25, 58], hD: [-0.13, 0.021, -0.25, 58] };
const mescla = (a, b, k) => { if (k <= 0) return a; if (k >= 1) return b; const r = {}; for (const n in a) r[n] = Array.isArray(a[n]) ? a[n].map((x, i) => mix(x, b[n][i], k)) : mix(a[n], b[n], k); return r; };
const muda = (p, o) => { const r = { ...p }; for (const n in o) r[n] = o[n]; return r; }, soma = (p, o) => { const r = { ...p }; for (const n in o) r[n] = Array.isArray(p[n]) ? p[n].map((x, i) => x + (o[n][i] || 0)) : p[n] + o[n]; return r; };

/** Lugar da pata no ciclo: apoiada, vai para trás com o chão; no ar, volta por cima. */
const pata = (f, apoio, largo, alto) => { f = frac(f); if (f < apoio) return [0, largo * (0.5 - f / apoio), 0]; const t = (f - apoio) / (1 - apoio), e = t - Math.sin(t * 2 * Math.PI) / (2 * Math.PI) * 0.8; return [alto * Math.sin(Math.PI * t) ** 0.8, largo * (e - 0.5), Math.sin(Math.PI * Math.min(1, t * 1.25))]; };
function andando(f, largo, furtivo = 0) { // passo de gato: as quatro patas em fila, a escápula sobe e desce, a cabeça vai firme
  const p = muda(NO_PASSO, {}), L = { hE: pata(f, 0.62, largo, 0.07), fE: pata(f + 0.75, 0.62, largo, 0.085), hD: pata(f + 0.5, 0.62, largo, 0.07), fD: pata(f + 0.25, 0.62, largo, 0.085) }, b = sen(f * 2), x = sen(f + 0.1);
  for (const [n, [y, z, d]] of Object.entries(L)) { const a = p[n], frente = n[0] === 'f'; p[n] = [a[0] * (frente ? 0.62 : 0.72), a[1] + y, a[2] + z, frente ? d * 62 : a[3] + (z < 0 ? -z / largo * 26 : 0) + d * 14]; }
  return soma(p, { q: [0.012 * x, -0.012 + 0.007 * b - 0.06 * furtivo, 0], qr: [1.2 * b, 5 * x, 3.4 * x], l: [0, -4 * x, -1.5 * x], t: [-1 * b, -4 * x, -4 * x], n: [2 - 16 * furtivo * -1, 2 * x, 0], c: [1.4 * b + 5 * furtivo, 1.5 * x, 0], rs: 0.3 });
}
function galopando(f, largo) { // galope: recolhe as quatro sob o corpo e se estica no ar
  const p = muda(NO_PASSO, {}), g = sen(f + 0.04), L = { hE: pata(f, 0.34, largo * 0.8, 0.06), hD: pata(f - 0.09, 0.34, largo * 0.8, 0.06), fE: pata(f + 0.52, 0.32, largo, 0.13), fD: pata(f + 0.42, 0.32, largo, 0.13) };
  for (const [n, [y, z, d]] of Object.entries(L)) { const a = p[n], frente = n[0] === 'f'; p[n] = [a[0] * 0.8, a[1] + y, a[2] + z + (frente ? 0.03 : -0.03), frente ? d * 70 + Math.max(0, -z / largo) * 40 : a[3] + (z < 0 ? -z / largo * 40 : -z / largo * 50) + d * 6]; }
  return soma(p, { q: [0, 0.012 + 0.03 * sen(f - 0.2), 0.02 * g], qr: [-15 * g, 0, 0], l: [6 * g, 0, 0], t: [15 * g, 0, 0], n: [-5 - 5 * g, 0, 0], c: [3 + 3 * g, 0, 0], o: [38, 38], r: 0.75, rs: 0.25 });
}
/** Salto: `k` de 0 a 1 do impulso ao pouso; `v`: inclinação do voo, em graus. */
function saltando(k, v) {
  v = limita(v, -40, 46) * 0.8;
  const impulso = 1 - suave(k, 0, 0.16), meio = pico(k, 0.1, 0.3, 0.62, 0.86), pouso = suave(k, 0.7, 1);
  return soma(EM_PE, { q: [0, -0.05 * impulso + 0.02 * meio, 0], qr: [-v * 0.9 - 6 * impulso + 8 * pouso, 0, 0], l: [-3 * meio + 5 * pouso, 0, 0], t: [-3 * meio, 0, 0], n: [v * 0.45, 0, 0], c: [v * 0.12, 0, 0], o: [30, 30], fE: [-0.02, 0.17 * meio + 0.1 * impulso, 0.17 * meio + 0.1 * pouso, 44 * meio * (1 - pouso)], fD: [0.02, 0.12 * meio + 0.12 * impulso, 0.21 * meio + 0.1 * pouso, 34 * meio * (1 - pouso)], hE: [-0.01, 0.1 * meio + 0.06 * pouso, -0.2 * meio + 0.16 * pouso - 0.02 * impulso, 34 * meio], hD: [0.01, 0.13 * meio + 0.06 * pouso, -0.16 * meio + 0.18 * pouso - 0.02 * impulso, 30 * meio], r: 0.9, rs: -0.8 });
}
/** Gestos: f(k, t, pose de base) → pose. `senta`: começa sentado (senão, em pé). */
const GESTOS = {
  lambe: { dur: 4.4, senta: true, f: (k, t, p) => { const e = pico(k, 0, 0.12, 0.86, 1), b = sen(t * 1.5) * e; return soma(p, { t: [5 * e, -3 * e, -2 * e], n: [16 * e, 0, 0], c: [(20 + 9 * b) * e, -9 * e, -8 * e], m: (9 + 6 * b) * e, fD: [0.06 * e, (0.45 + 0.014 * b) * e, 0.16 * e, 62 * e], q: [0.02 * e, 0, 0], o: [8 * e, 14 * e] }); } }, // limpa a pata
  coca: { dur: 2.2, senta: true, f: (k, t, p) => { const e = pico(k, 0, 0.16, 0.84, 1), b = sen(t * 6.5) * e; return soma(p, { q: [-0.05 * e, 0.01 * e, 0], qr: [0, 0, 7 * e], n: [10 * e, 14 * e, -10 * e], c: [6 * e, 24 * e, (-34 + 3 * b) * e], hE: [0.07 * e, (0.42 + 0.03 * b) * e, (0.17 + 0.02 * b) * e, -48 * e], o: [30 * e, 0], m: 8 * e }); } }, // coça a orelha com a pata de trás
  boceja: { dur: 2.3, senta: true, f: (k, t, p) => { const e = pico(k, 0.05, 0.4, 0.62, 0.95); return soma(p, { t: [-6 * e, 0, 0], n: [-14 * e, 0, 0], c: [-20 * e, 0, 0], m: 40 * e, o: [46 * e, 46 * e] }); } },
  espreguica: { dur: 2.4, f: (k, t, p) => { const e = pico(k, 0, 0.35, 0.68, 1); return soma(p, { q: [0, 0.04 * e, -0.07 * e], qr: [22 * e, 0, 0], l: [6 * e, 0, 0], t: [-6 * e, 0, 0], n: [-34 * e, 0, 0], c: [-14 * e, 0, 0], fE: [0, 0, 0.24 * e, 0], fD: [0, 0, 0.24 * e, 0], m: 24 * e, o: [40 * e, 40 * e], rs: 0.6 }); } }, // peito no chão, garupa no alto
  arrepia: { dur: 1.5, f: (k, t, p) => { const e = pico(k, 0, 0.12, 0.8, 1), b = sen(t * 14) * 0.6; return soma(p, { q: [0, 0.075 * e, 0.05 * e], qr: [-26 * e, 0, b * e], l: [26 * e, 0, 0], t: [24 * e, 0, 0], n: [-14 * e, 0, 0], c: [10 * e, 0, 0], m: (30 + 4 * b) * e, o: [78 * e, 78 * e], fE: [0, 0, -0.05 * e, 0], fD: [0, 0, -0.05 * e, 0], hE: [0, 0, 0.08 * e, 10 * e], hD: [0, 0, 0.08 * e, 10 * e], rs: 0.6 * e, a: e }); } }, // lombo em arco, orelhas coladas, bufa
  ronrona: { dur: 3, senta: true, f: (k, t, p) => { const e = pico(k, 0, 0.14, 0.86, 1), b = sen(t * 0.55), v = sen(t * 23) * 0.5; return soma(p, { t: [-5 * e, 0, 4 * b * e], n: [-16 * e, 0, 5 * b * e], c: [(-13 + v) * e, 8 * b * e, 15 * b * e], o: [16 * e, 16 * e], m: 3 * e, rs: 0.6 * e }); } }, // empurra a cabeça na mão dele
  bate: { dur: 0.62, f: (k, t, p) => { const e = pico(k, 0, 0.3, 0.7, 1), b = suave(k, 0.3, 0.52); return soma(p, { qr: [-14 * e, -10 * e + 22 * b * e, 0], t: [-10 * e, 0, 0], fD: [-0.06 * e + 0.14 * b * e, (0.34 - 0.18 * b) * e, 0.2 * e, (-10 + 40 * b) * e], m: 26 * e, o: [60 * e, 60 * e], c: [6 * e, 0, 0] }); } }, // patada
  mia: { dur: 0.8, senta: true, f: (k, t, p) => { const e = pico(k, 0, 0.25, 0.6, 1); return soma(p, { n: [-7 * e, 0, 0], c: [-10 * e, 0, 0], m: 26 * e, o: [10 * e, 10 * e] }); } },
};
/** Deitado de barriga, com as patas da frente esticadas e as de trás dobradas debaixo da garupa. */
const DEITADO = { ...EM_PE, q: [0, 0.07, -0.13], qr: [58, 0, 0], l: [-2, 0, 0], t: [-30, 0, 0], n: [-20, 0, 0], fE: [0.075, 0.05, 0.36, 40], fD: [-0.075, 0.05, 0.33, 40], hE: [0.15, 0.03, 0.02, 4], hD: [-0.15, 0.03, 0, 4], r: 0.9, rs: 0.6, rb: 1 };
/** Debruçado no ombro: a barriga em cima dele, as patas penduradas dos dois lados e o pescoço comprido à frente, na altura do rosto. */
const DEBRUCADO = { ...EM_PE, q: [0, -0.03, -0.13], qr: [60, 0, 0], l: [2, 0, 0], t: [-14, 0, 0], n: [22, 0, 0], fE: [0.1, -0.12, 0.27, 30], fD: [-0.1, -0.15, 0.25, 30], hE: [0.17, -0.09, -0.02, 20], hD: [-0.17, -0.11, -0.06, 20], r: 0.9, rs: 0.8 };
/** Os lugares em que ele fica junto do dono (../companheiro.js, `posa`). f(pose de base, tempo ali, o gato) → pose. */
const POSAS = {
  // no braço esquerdo: aninhado, com as pálpebras a meio pau e um canto da boca erguido, encarando o rival enquanto a mão passa na bochecha dele
  colo: (p, t, g) => { const m = g.mimo || 0, b = sen(t * 0.62), v = sen(t * 23) * 0.4, pis = pico(frac(t / 3.7), 0.8, 0.84, 0.88, 0.94); return soma(DEITADO, { q: [0, 0.004 * b, 0], n: [-3, 0, 4 * m * b], c: [-7 + v, 0, (9 + 5 * b) * m], o: [12 + 8 * m, 6], m: 2, z: [0.6 + 0.4 * pis, 0.46 + 0.5 * pis], b: [1, 0.15], rs: -0.1 }); },
  // no ombro: empurra a testa, a bochecha e o focinho no rosto dele, de trás para a frente, com os olhos fechados
  ombro: (p, t) => { const f = frac(t / 1.5), vai = sen(f - 0.25) * 0.5 + 0.5, a = suave(t, 0.1, 0.5), v = sen(t * 23) * 0.4; return soma(DEBRUCADO, { q: [0.012 * a * sen(f), 0.012 * vai * a, 0.07 * (vai - 0.5) * a], t: [-4 * vai * a, 7 * a, -3 * a], n: [(-10 + 8 * vai) * a, (16 + 6 * vai) * a, -8 * a], c: [(12 - 26 * vai + v) * a, (26 + 16 * vai) * a, (-20 + 14 * vai) * a], o: [26 * a * vai, 8 * a], z: [0.86 * a, 0.86 * a], b: [0.6 * a, 0.9 * a], m: 2 * a, fE: [0, 0.02 * a * suave(sen(f)), 0, 0] }); },
  // na perna: o corpo encosta e pesa, o lombo sobe, a cabeça vira e empurra a canela. `roca`: quanto encosta; `lado`: de que lado dele está a perna (+1 = esquerda)
  perna: (p, t, g) => { const r = g.roca || 0, s = g.ladoPerna || 1, h = g.testa || 0; return soma(p, { q: [0.03 * s * r, 0.03 * r, 0], qr: [-3 * r, 0, -s * 9 * r], l: [7 * r, 0, -s * 4 * r], t: [-3 * r, s * 4 * r, s * 3 * r], n: [-8 * h, s * 16 * h, 0], c: [-8 * h, s * 24 * h, -s * 26 * h], o: [14 * r, 14 * r], z: [0.85 * r, 0.85 * r], b: [0.7 * r, 0.7 * r], rs: 0.5 * r }); },
};
export const DURA = Object.fromEntries(Object.entries(GESTOS).map(([n, g]) => [n, g.dur]));

const base_ = (d, x, m = new T.Matrix4()) => { const y = d.clone().normalize(), e = x.clone().addScaledVector(y, -x.dot(y)).normalize(); return m.makeBasis(e, y, e.clone().cross(y)); };
/** Giro que leva o segmento de repouso `d0` a apontar para `d`, com o lado `x`. */
const alinha = (d0, d, x = LADO) => Q().setFromRotationMatrix(base_(d, x).multiply(base_(d0, LADO).transpose()));

export class Gato {
  static EM_PE = EM_PE;
  /** `dono`: o boneco do Espantalho, com quem ele divide as cores e a energia. */
  constructor(modelo, dono) {
    this.dono = dono; this.recolhe = V(); this.raiz = new T.Group(); this.corpo = clonar(modelo.cena); this.corpo.scale.setScalar(TAMANHO); this.raiz.add(this.corpo); const c0 = dono.cor;
    this.cor = { ...c0, corpo: 'estopa', chama: { value: new T.Vector4() }, pressao: { value: 0 }, aceso: { value: 0 }, energia: { value: c0.energia.value.clone() }, tinta2: { value: new T.Color('#e8ecf2') }, acendeK: { value: 0 }, onda: { value: -1 }, breu: { value: 0 }, padrao: { value: 0 }, acabado: { value: 0 } };
    const malhas = []; this.corpo.traverse((o) => { if (o.isSkinnedMesh) malhas.push(o); }); const E = this.esqueleto = malhas[0].skeleton; this.mats = [];
    this.fixas = {}; this.pecas = {}; this.vivos = []; this.modelo = modelo; this.ninho = this.ninho2 = 0; for (const m of malhas) { (this.fixas[m.userData.slot] ??= []).push(m); m.bind(E, m.bindMatrix); m.frustumCulled = false; const fogo = !!m.geometry.attributes.chama; m.material = tinta(m, 'principal', fogo ? { ...this.cor, padrao: { value: 0 } } : this.cor); this.mats.push(m.material); if (fogo) continue; m.castShadow = m.receiveShadow = true; for (const t of [TRACO_FINO, TRACO_FORTE]) { const c = new T.SkinnedMesh(m.geometry, t); c.frustumCulled = false; c.bind(E, m.bindMatrix); m.add(c); } }
    this.o = {}; this.P0 = {}; this.d0 = {}; this.pai = {}; this.corpo.updateMatrixWorld(true); const inv = this.corpo.matrixWorld.clone().invert();
    for (const o of E.bones) { this.o[o.name] = o; this.P0[o.name] = o.getWorldPosition(V()).applyMatrix4(inv); this.pai[o.name] = o.parent.isBone ? o.parent.name : null; this.d0[o.name] = o.position.clone(); }
    this.ordem = E.bones.map((o) => o.name); this.Rw = Object.fromEntries(this.ordem.map((n) => [n, Q()])); this.Pw = Object.fromEntries(this.ordem.map((n) => [n, V()]));
    this.fios = [new Fio([this.o.Sino], { f: [3.2, 3.2], z: 0.12, prumo: 0.9, lim: 70, ponta: 0.07, rumo: [0, -1, 0.3] }), new Fio([this.o.Ponta], { f: [3, 3], z: 0.2, prumo: 0.8, lim: 60, ponta: 0.06, rumo: [-0.2, -1, 0.2] })];
    // línguas soltas e fagulhas que sobem do dorso, da nuca e da cauda
    const M = (n) => E.boneInverses[E.bones.indexOf(this.o[n])], R = (p, t, d, k, brasa, up = [0, 1, 0]) => ({ p: V(...p), rumo: V(...up).multiplyScalar(k), t, d, brasa }), sobe = V(0, 1, 0);
    this.fogos = [['Peito', [R([0, 0.6, -0.02], 0.15, 0.9, 1.1, false, [0, 0.8, -0.6]), R([0.04, 0.55, -0.06], 0.02, 1.7, 1, true), R([-0.05, 0.6, -0.04], 0.018, 2.1, 1, true)]], ['Lombo', [R([0, 0.5, -0.11], 0.15, 0.8, 1.1, false, [0, 0.8, -0.6]), R([0.03, 0.44, -0.13], 0.02, 1.9, 1, true)]], ['Cabeca', [R([0, 0.9, 0.06], 0.14, 0.75, 1.1, false, [0, 0.7, -0.8]), R([0, 0.98, 0.2], 0.1, 0.7, 1), R([0.02, 0.9, 0.05], 0.02, 1.6, 1, true)]], ['Cauda6', [R([-0.3, 0.55, -0.4], 0.17, 0.85, 1.1), R([-0.34, 0.5, -0.4], 0.13, 0.7, 1.05), R([-0.28, 0.6, -0.39], 0.022, 1.5, 1.2, true), R([-0.33, 0.55, -0.4], 0.018, 1.9, 1.2, true)]]].map(([n, l]) => new Fogueira(this.o[n], M(n), this.cor, l, sobe));
    // estado
    this.corpoInteiro = this.fixas.corpo[0]; modelo.medidas ??= medidas(this.corpoInteiro, E, this.P0); dono.gato = this;
    this.t = Math.random() * 9; this.pos = this.raiz.position; this.dir = 0; this.vel = 0; this.fase = 0; this.pe = 0; this.p = SENTADO; this.gesto = null; this.salto = null; this.olho = null; this.olha = [0, 0]; this.vira = 0; this.lateral = 0; this.vLat = 0; this.alvo = null; this.calor = 0; this.erica = 0; this.chamaDe = 1; this.tique = 0; this.orelha = [0, 0]; this.respira = 0; this.ocio = 3 + Math.random() * 4; this.mostra = 1; this.posa = null; this.nPosa = 'colo'; this.kPosa = this.tPosa = 0; this.inclina = [0, 0]; this.pisca = 2;
    this.vestir(dono.visual); this.vive(0);
  }
  /** O visual do dono traz o dele nas chaves que começam com `g`; sem cor própria, ele usa as do dono. */
  vestir(v) {
    const c = this.cor, P = (s) => v[s] || {}, tapa = new Set(); c.energia.value.set(P('gBrasa').cor || v.energia); c.padrao.value = P('gPelo').op ? 9 + PELAGENS.findIndex(([k]) => k === P('gPelo').op) : 0; c.tinta2.value.set(P('gMancha').cor || MANCHA[P('gPelo').op] || '#d8cdb8'); this.pinta(P('gPelo').cor || v.pele);
    for (const s in ENFEITES_GATO) { if (P(s).op) this.enfeita(s, P(s).op); for (const t of this.pecas[s]?.[P(s).op]?.info.tapa || []) tapa.add(t); }
    for (const [s, l] of Object.entries(this.fixas)) for (const m of l) m.visible = s in DE_FABRICA ? !v[s] || v[s].op === DE_FABRICA[s][0] : !tapa.has(s);
    this.fogos.forEach((f, i) => { f.malha.visible = !tapa.has(['dorso', 'dorso', 'topete'][i]); });
    for (const [s, ops] of Object.entries(this.pecas)) for (const [op, p] of Object.entries(ops)) { p.mostra = P(s).op === op; for (const n of p.nos) n.visible = p.mostra; if (p.mostra) for (const [z, { mat }] of Object.entries(p.zonas)) { mat.color.set(corDe(p.def, z, { ...v, energia: P('gBrasa').cor || v.energia }, P(s).cor)); if (z === 'energia') mat.color.lerp(CLARO, 0.16); } }
  }
  pinta(pele) { if (pele) for (const m of this.mats) { const c = m.color.set(pele), k = 1 - limita(Math.max(c.r, c.g, c.b) * 2.5, 0, 1); c.r *= 1 - 0.42 * k; c.g *= 1 - 0.2 * k; } } // o sol da arena é alaranjado: sem esfriar a cor, o carvão da folha vira marrom
  poe(x, z, dir = this.dir) { this.posa = null; this.kPosa = 0; this.inclina = [0, 0]; this.pos.set(x, 0, z); this.dir = dir; this.alvo = this.salto = null; this.vel = 0; for (const f of this.fios) for (const l of f.l) l.livre = true; }
  /** Vai até (x, z) à velocidade `v` (m/s); `ao` é chamado na chegada; `dir`: para onde fica virado depois. */
  ir(x, z, v = 1.3, { dir = null, ao = null, perto = 0.06, furtivo = 0 } = {}) { this.alvo = { x, z, v, dir, ao, perto, furtivo }; if (this.gesto && !this.gesto.fixo) this.gesto = null; }
  para(dir = null) { this.alvo = null; if (dir !== null) this.virar = dir; }
  /** Salta até (x, z), passando pela altura `alto`; `de`/`ate`: altura do chão na saída e na chegada. */
  pula(x, z, { alto = 0.6, dur = 0.5, ate = 0, ao = null, agacha = 0.12 } = {}) { this.alvo = null; this.gesto = null; this.salto = { x0: this.pos.x, z0: this.pos.z, y0: this.pos.y, x, z, ate, alto, dur, t: -agacha, agacha, ao }; if (Math.hypot(x - this.pos.x, z - this.pos.z) > 0.1) this.virar = Math.atan2(x - this.pos.x, z - this.pos.z); }
  faz(nome, ritmo = 1) { const g = GESTOS[nome]; if (!g) return; this.gesto = { ...g, nome, t: 0, ritmo }; }
  get parado() { return !this.alvo && !this.salto && this.vel < 0.05; }
  /** Ponto do mundo em que está um osso. */
  onde(n, v = V()) { return this.o[n].getWorldPosition(v); }

  vive(dt) {
    const h = Math.min(dt, 0.05); this.t += h; let quer = 0; const S = this.salto, A = this.alvo, vira = (alvo, k) => { const d = Math.atan2(Math.sin(alvo - this.dir), Math.cos(alvo - this.dir)); const g = limita(d, -k * h, k * h); this.dir += g; return Math.abs(d - g) < 0.02; };
    const antes = this.dir;
    if (S) { S.t += h; if (this.virar != null && vira(this.virar, 16)) this.virar = null; const k = limita(S.t / S.dur, 0, 1); if (S.t > 0) { this.pos.x = mix(S.x0, S.x, k); this.pos.z = mix(S.z0, S.z, k); this.pos.y = mix(S.y0, S.ate, k) + (S.alto - Math.max(0, S.ate - S.y0)) * 4 * k * (1 - k); } if (S.t >= S.dur) { this.salto = null; this.pos.y = S.ate; this.assenta = 0.16; S.ao?.(this); } }
    else if (A) { const dx = A.x - this.pos.x, dz = A.z - this.pos.z, d = Math.hypot(dx, dz); if (d < A.perto) { this.alvo = null; if (A.dir !== null) this.virar = A.dir; A.ao?.(this); } else { const para = Math.atan2(dx, dz); vira(para, A.v > 2.6 ? 13 : 7); const erro = Math.cos(para - this.dir); quer = Math.min(A.v, 0.5 + d * 4.5) * limita(erro * 1.4 - 0.2, 0.12, 1); this.furtivo = A.furtivo; } }
    else if (this.virar != null && vira(this.virar, 6)) this.virar = null;
    if (this.corre) this.vel = this.corre; /* quem o leva é a cena: só as patas acompanham */ else this.vel += (quer - this.vel) * Math.min(1, h * 9); if (!S && !this.corre && this.vel > 0.01) { this.pos.x += Math.sin(this.dir) * this.vel * h; this.pos.z += Math.cos(this.dir) * this.vel * h; }
    this.raiz.rotation.set(this.inclina[0], this.dir, this.inclina[1], 'YXZ'); const vg = h > 0 ? (this.dir - antes) / h : 0; this.vira += (limita(vg, -9, 9) - this.vira) * Math.min(1, h * 10);
    // pose de base: sentado quando para, em pé quando anda ou tem o que fazer
    const v = this.vel / TAMANHO, galope = suave(this.vel, 1.9, 2.9), G = this.gesto, quieto = !S && this.vel < 0.08 && !A; this.tQuieto = quieto && !(G && !G.senta) ? (this.tQuieto || 0) + h : 0; const pe = S || !quieto || (G && !G.senta) || this.empe || this.posa || Math.abs(this.vira) > 1.5 || (this.tQuieto < 0.35 && this.pe > 0.5) ? 1 : 0; this.pe += (pe - this.pe) * Math.min(1, h * (pe ? 11 : 5.5));
    const largo = mix(limita(v * 0.2, 0.08, 0.34), limita(0.3 + v * 0.035, 0.3, 0.62), galope), apoio = mix(0.62, 0.33, galope), T1 = v > 0.05 ? Math.max(mix(0.34, 0.27, galope), largo / apoio / v) : 1; if (this.vel > 0.03 && !S) this.fase = frac(this.fase + h / T1); const anda = suave(this.vel, 0.03, 0.4);
    let p = mescla(SENTADO, mescla(EM_PE, mescla(andando(this.fase, largo, this.furtivo || 0), galopando(this.fase, largo), galope), anda), suave(this.pe)); const giraParado = !S && anda < 0.5 ? limita(Math.abs(this.vira) / 3, 0, 1) : 0; if (giraParado > 0.02) { const a = andando(this.t * 2.4, 0.09); p = mescla(p, a, giraParado * (1 - anda)); }
    if (this.assenta > 0) { this.assenta -= h; const e = Math.sin(limita(this.assenta / 0.16, 0, 1) * Math.PI); p = soma(p, { q: [0, -0.07 * e, 0], t: [5 * e, 0, 0], n: [6 * e, 0, 0] }); }
    if (S) { const k = limita(S.t / S.dur, 0, 1), incl = Math.atan2((S.ate - S.y0) / S.dur + (S.alto - Math.max(0, S.ate - S.y0)) * 4 * (1 - 2 * k) / S.dur, Math.hypot(S.x - S.x0, S.z - S.z0) / S.dur + 0.4) / RAD; p = S.t < 0 ? soma(EM_PE, { q: [0, -0.1 * suave(1 + S.t / S.agacha), -0.03], qr: [-4, 0, 0], n: [12, 0, 0], c: [4, 0, 0], o: [24, 24], r: 0.4 }) : mescla(EM_PE, saltando(k, incl), suave(k, 0, 0.1)); }
    { const N = (!S || this.vaiPara) && this.posa; if (N && N !== this.nPosa) { this.nPosa = N; this.tPosa = 0; } if (N) this.tPosa += h; else if (this.kPosa < 0.02) this.tPosa = 0; this.kPosa += ((N ? 1 : 0) - this.kPosa) * Math.min(1, h * (N ? 8 : 12)); if (this.kPosa > 0.01) p = mescla(p, POSAS[this.nPosa](p, this.tPosa, this), suave(this.kPosa)); }
    if (G) { G.t += h * G.ritmo; const k = G.t / G.dur; if (k >= 1) this.gesto = null; else p = G.f(k, G.t, p); }
    // vida: respiração, olhar, orelhas que giram e a ponta da cauda
    this.respira += h * (0.32 + 0.9 * suave(this.vel, 0.5, 4)); const res = sen(this.respira), sent = 1 - suave(this.pe); p = soma(p, { q: [0, 0.002 * res, 0], t: [-0.9 * res * sent, 0, 0], n: [0.7 * res, 0, 0] });
    this.tique -= h; if (this.tique < 0) { this.tique = 1.1 + Math.random() * 3; this.orelha = Math.random() < 0.6 ? [26, 0] : [0, 26]; } this.orelha = this.orelha.map((x) => x * Math.exp(-7 * h)); p = soma(p, { o: this.orelha }); this.pisca -= h; if (this.pisca < 0.16) { const e = Math.sin(limita(this.pisca / 0.16, 0, 1) * Math.PI); p = muda(p, { z: p.z.map((x) => Math.max(x, e)) }); if (this.pisca <= 0) this.pisca = 2.2 + Math.random() * 3.5; }
    let ya = 0, pa = 0; if (this.olho) { const c = this.onde('Cabeca', V()), d = (this.olho.isVector3 ? this.olho : this.olho()).clone().sub(c); const g = Math.atan2(d.x, d.z) - this.dir; ya = Math.atan2(Math.sin(g), Math.cos(g)) / RAD; pa = -Math.atan2(d.y, Math.hypot(d.x, d.z)) / RAD; if (Math.abs(ya) > 125) { ya = pa = 0; } ya = limita(ya, -74, 74); pa = limita(pa, -38, 30); }
    const kO = Math.min(1, h * 6), quanto = (G ? 0.35 : 1) * (S ? 0.4 : 1) * (1 - 0.7 * galope); this.olha[0] += (ya * quanto - this.olha[0]) * kO; this.olha[1] += (pa * quanto - this.olha[1]) * kO; const [oy, ox] = this.olha; p = soma(p, { t: [0, oy * 0.14, 0], n: [ox * 0.3, oy * 0.3, 0], c: [ox, oy, 0] });
    p = soma(p, { l: [0, limita(this.vira * 5, -16, 16) * suave(this.pe), 0], t: [0, limita(this.vira * 5, -16, 16) * suave(this.pe), 0] }); this.p = p; this.resolve(p, h);
    // fogo: mais alto quando corre, bufa ou o Pavor cresce
    const U = this.cor.chama.value; this.calor += (((this.forca || 0) * 0.5 + p.a + 0.5 * galope) - this.calor) * Math.min(1, h * 5); U.x += h * (0.85 + 0.5 * this.calor); U.y = this.calor * 1.3; this.cor.pressao.value = limita((this.forca || 0) * 0.9 + p.a * 0.5, 0, 1); for (const f of this.fogos) f.forca.value = (0.75 + 0.5 * this.calor) * this.chamaDe;
    for (const f of this.fios) f.passo(h, this.t, limita(this.vel / 4, 0, 1), 0, LADO);
  }

  /** Da pose em números aos ossos: a coluna de trás para a frente, as pernas a partir do chão e a cauda por direções. */
  resolve(p, h) {
    const { Rw, Pw, P0, d0 } = this, poe = (n, q) => { const f = this.pai[n]; Rw[n].copy(q); if (f) Pw[n].copy(d0[n]).applyQuaternion(Rw[f]).add(Pw[f]); else Pw[n].copy(P0[n]); }, q = Q(), filho = (n, l) => poe(n, Rw[this.pai[n]].clone().multiply(giro(l)));
    poe('Raiz', UM); poe('Quadril', giro(p.qr)); Pw.Quadril.set(P0.Quadril.x + p.q[0], P0.Quadril.y + p.q[1], P0.Quadril.z + p.q[2]); filho('Assento', [0, 0, 0]); Pw.Assento.addScaledVector(this.recolhe.set(0, 0.07, 0.008).applyQuaternion(Rw.Quadril), p.s); filho('Lombo', p.l); filho('Peito', p.t); filho('Pescoco', p.n); poe('Cabeca', giro(p.c)); filho('Maxilar', [p.m, 0, 0]); poe('Sino', Rw.Pescoco); poe('Ponta', Rw.Pescoco);
    for (const [l, i, s] of [['Left', 0, 1], ['Right', 1, -1]]) filho(l + 'Orelha', [-p.o[i] * 0.55, -s * p.o[i] * 0.35, -s * p.o[i] * 0.3]);
    for (const l of ['Left', 'Right']) { filho(l + 'Palpebra', [0, 0, 0]); filho(l + 'Canto', [0, 0, 0]); }
    for (const [l, k, s] of [['Left', 'E', 1], ['Right', 'D', -1]]) { void s;
      { const a = l + 'Braco', b = l + 'Antebraco', c = l + 'Mao', f = p['f' + k]; poe(a, Rw.Peito); const alvo = V(f[0], f[1], f[2]), [B, C] = this.dois(Pw[a], alvo, d0[b].length(), d0[c].length(), V(0, -0.15, -1)); poe(a, alinha(d0[b], B.clone().sub(Pw[a]))); poe(b, alinha(d0[c], C.clone().sub(B))); poe(c, giro([f[3], 0, 0])); }
      { const a = l + 'Coxa', b = l + 'Canela', c = l + 'Pe', e = l + 'Dedos', f = p['h' + k]; poe(a, Rw.Quadril); const g = giro([f[3], 0, 0]), alvo = V(f[0], f[1], f[2]).sub(d0[e].clone().applyQuaternion(g)), [B, C] = this.dois(Pw[a], alvo, d0[b].length(), d0[c].length(), V(0, 0.1, 1)); poe(a, alinha(d0[b], B.clone().sub(Pw[a]))); poe(b, alinha(d0[c], C.clone().sub(B))); poe(c, g); poe(e, giro([Math.min(0, f[1] < 0.04 ? 0 : f[3] * 0.4), 0, 0])); } }
    // cauda: enrolada do lado (0), erguida em gancho atrás (1); varre e atrasa nas curvas
    this.lateral += this.vLat * h; this.vLat += ((-this.vira * 0.16 - this.lateral) * 60 - this.vLat * 7) * h; const r = limita(p.r, 0, 1), ER = [[-0.5, -0.02, -1], [-0.62, 0.32, -0.8], [-0.55, 1, -0.25], [-0.2, 0.95, 0.3], [-0.05, 0.86, 0.45], [0.05, 1, 0.12]], ES = [[0, 0.1, -1], [0, 0.06, -1], [0, 0.08, -1], [0, 0.16, -1], [0, 0.26, -1], [0, 0.4, -1]], EB = [[-0.2, -0.2, -1], [-0.2, -0.75, -0.7], [-0.1, -1, -0.2], [0, -0.9, 0.35], [0, -0.35, 0.9], [0, 0.5, 0.8]], estica = suave(this.vel, 2, 3.4);
    CAUDA.forEach((n, i) => { const d = i < 5 ? d0[CAUDA[i + 1]] : V(0.03, 0.1, 0.05), w = V(...ER[i]).lerp(V(...ES[i]), estica).lerp(V(...EB[i]), limita(p.rb, 0, 1)).normalize(), t = this.t, o = (0.05 + 0.055 * i), x = sen(t * 0.42 - i * 0.11) * o * p.rs * (0.6 + 0.6 * r) + this.lateral * (0.3 + i * 0.22) + sen(t * 0.9 - i * 0.16) * 0.02 * i, y = sen(t * 0.31 + 0.3 - i * 0.13) * o * 0.5 * r; const a = q.setFromUnitVectors(d.clone().normalize(), w).clone(), m = Q().slerpQuaternions(Rw.Quadril, a, r); if (r < 0.5) { const s = i > 3 ? sen(t * 0.5 - i * 0.14) * 0.09 * (i - 2) * (1 - r) : 0; m.premultiply(Q().setFromAxisAngle(V(0, 0, 1), s * (0.6 + p.rs))); } m.premultiply(Q().setFromAxisAngle(V(0, 1, 0), x * r)).premultiply(Q().setFromAxisAngle(LADO, y)); poe(n, m); });
    for (const n of this.ordem) { const f = this.pai[n], o = this.o[n]; if (n === 'Sino' || n === 'Ponta') { continue; } if (f) o.quaternion.copy(Rw[f]).invert().multiply(Rw[n]); else o.quaternion.copy(Rw[n]); if (n === 'Quadril') o.position.copy(Pw[n]).sub(Pw.Raiz); }
    // pálpebra: desce presa à sobrancelha; aberta, dobra-se para dentro da testa. Canto da boca: sobe e recua
    [['Left', 1], ['Right', -1]].forEach(([l, s], i) => { const z = 1 - limita(p.z[i], 0, 1), b = limita(p.b[i], 0, 1), a = l + 'Palpebra', c = l + 'Canto'; this.o[a].position.copy(d0[a]).add(V(0, 0.064 * z, -0.07 * suave(z, 0.7, 1))); this.o[c].position.copy(d0[c]).add(V(s * 0.004 * b, 0.026 * b, -0.008 * b)); });
    this.o.Assento.position.copy(d0.Assento).addScaledVector(this.recolhe.set(0, 0.07, 0.008), p.s);
    this.raiz.updateMatrixWorld(true); const n = this.posa === 'ombro' || this.vaiPara === 'ombro' ? 1 : 0, m = this.posa && this.posa !== 'perna' || this.vaiPara ? 1 : 0; this.ninho += (n - this.ninho) * Math.min(1, h * 7); this.ninho2 += (m - this.ninho2) * Math.min(1, h * 7); for (const e of this.vivos) if (e.peca.mostra) e.f(e.o, this.t, this, h, e);
  }
  /** Joelho e ponta de uma perna de dois ossos que sai de `a` e quer chegar a `c`; `polo`: para onde o joelho aponta. */
  dois(a, c, l1, l2, polo) { const d = c.clone().sub(a), n = limita(d.length(), Math.abs(l1 - l2) + 1e-3, l1 + l2 - 1e-4); d.normalize(); const x = (l1 * l1 - l2 * l2 + n * n) / (2 * n), y = Math.sqrt(Math.max(0, l1 * l1 - x * x)), u = polo.clone().addScaledVector(d, -polo.dot(d)).normalize(); return [a.clone().addScaledVector(d, x).addScaledVector(u, y), a.clone().addScaledVector(d, n)]; }
}
Object.assign(Gato.prototype, { enfeita: Boneco.prototype.enfeita, monta: Boneco.prototype.monta }); // o gato veste as peças dele pelo mesmo caminho dos lutadores

// Boneco: monta o personagem a partir das peças do GLB e anima o esqueleto.
// O arquivo só traz a animação "Guarda"; todo o resto (andar, correr, pular, golpes…) é calculado aqui.
import * as T from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { clone as clonar } from 'three/examples/jsm/utils/SkeletonUtils.js';

const RAD = Math.PI / 180;
const Q = (x = 0, y = 0, z = 0, ordem = 'XYZ') => new T.Quaternion().setFromEuler(new T.Euler(x * RAD, y * RAD, z * RAD, ordem));
const limita = T.MathUtils.clamp;
const EIXO_X = new T.Vector3(1, 0, 0);

export async function carregarModelo(buffer) {
  const g = await new GLTFLoader().parseAsync(buffer, '');
  const catalogo = {};
  g.scene.traverse((o) => { const u = o.userData; if (u.slot) (catalogo[u.slot] ??= []).push(u); });
  return { cena: g.scene, clipe: g.animations[0], catalogo };
}

// ---------- poses ----------
// Ângulos em graus. Braço: [azimute (0 lado, 90 frente), elevação (+ cima), giro, cotovelo].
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
    p[lado + 'ForeArm'] = Q(0, -l * a[3], 0);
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
const GUARDA_E = [45, -45, -40, 75];

/** Cada ação: quadros [tempo, pose], janela de acerto e quando já aceita encadear. */
export const ACOES = {
  golpe1: { dur: 0.52, acerto: [0.17, 0.3], encadeia: 0.32, quadros: [
    [0.0, monta({ tronco: [4, -30, 0], R: [-5, 25, -60, 70], L: GUARDA_E, pE: [18, 25], pD: [-14, 18, 8] })],
    [0.13, monta({ tronco: [0, -48, -6], R: [-25, 42, -70, 85], L: [70, -20, -40, 60], pE: [12, 22], pD: [-12, 20, 8] })],
    [0.26, monta({ tronco: [16, 30, 4], R: [95, -8, -25, 8, 15], L: [-10, -45, 0, 50], pE: [42, 48], pD: [-26, 12, 8] })],
    [0.38, monta({ tronco: [18, 48, 4], R: [125, -32, 0, 25, 10], L: [-20, -45, 0, 50], pE: [44, 50], pD: [-28, 12, 8] })]] },
  golpe2: { dur: 0.5, acerto: [0.14, 0.28], encadeia: 0.31, quadros: [
    [0.0, monta({ tronco: [14, 48, 0], R: [128, -10, 20, 45], L: [-15, -45, 0, 50], pE: [36, 42], pD: [-22, 14, 8] })],
    [0.1, monta({ tronco: [6, 55, 6], R: [138, 14, 30, 60], L: [-10, -40, 0, 60], pE: [26, 34], pD: [-18, 16, 8] })],
    [0.24, monta({ tronco: [10, -22, -4], R: [50, 8, 20, 6, -20], L: [50, -40, -30, 70], pE: [-20, 14, 8], pD: [38, 44] })],
    [0.36, monta({ tronco: [8, -48, -4], R: [5, 16, 10, 12, -15], L: GUARDA_E, pE: [-24, 14, 8], pD: [40, 46] })]] },
  golpe3: { dur: 0.74, acerto: [0.27, 0.42], encadeia: 0.6, quadros: [
    [0.0, monta({ tronco: [0, -20, 0], R: [40, 40, -90, 60], L: [70, 20, -90, 60], pE: [10, 20], pD: [10, 30] })],
    [0.2, monta({ tronco: [-20, -12, 0], R: [80, 105, -90, 70], L: [75, 90, -90, 75], pE: [35, 65], pD: [-8, 20, 8] })],
    [0.35, monta({ tronco: [38, 8, 0], R: [92, -28, -90, 4, 0], L: [100, -30, -90, 25], pE: [62, 72], pD: [-38, 18, 10] })],
    [0.52, monta({ tronco: [42, 10, 0], R: [94, -42, -90, 6, 0], L: [100, -42, -90, 28], pE: [64, 76], pD: [-38, 20, 10] })]] },
  defesa: { dur: Infinity, quadros: [
    [0.0, monta({ tronco: [10, 14, 0], R: [55, -50, -60, 85], L: [68, -38, -75, 92], pE: [28, 42, 8], pD: [-12, 34, 10] })]] },
  poder: { dur: 0.8, acerto: [0.36, 0.4], encadeia: 0.6, quadros: [
    [0.0, monta({ tronco: [6, 30, 0], R: [20, -40, -30, 50], L: [10, -10, -60, 100], pE: [-10, 25, 8], pD: [22, 34] })],
    [0.26, monta({ tronco: [-4, 48, 0], R: [40, -40, -30, 60], L: [-15, 0, -70, 115], pE: [-14, 30, 8], pD: [20, 36] })],
    [0.38, monta({ tronco: [18, -34, 0], R: [-15, -50, 0, 50], L: [82, 6, -90, 0, -50], pE: [46, 52], pD: [-30, 12, 8] })],
    [0.6, monta({ tronco: [15, -30, 0], R: [-10, -50, 0, 50], L: [84, 4, -90, 5, -45], pE: [42, 48], pD: [-28, 12, 8] })]] },
  esquiva: { dur: 0.32, quadros: [
    [0.0, monta({ tronco: [38, 0, 0], R: [-50, -50, -40, 25], L: [-50, -50, -40, 25], pE: [58, 60], pD: [-42, 40] })]] },
  dano: { dur: 0.36, quadros: [
    [0.0, monta({ tronco: [-24, 18, 8], R: [30, -30, 0, 60], L: [50, -10, 0, 70], pE: [16, 26], pD: [-18, 30, 8] })]] },
  queda: { dur: Infinity, quadros: [
    [0.0, monta({ tronco: [-20, 10, 0], R: [30, -10, 0, 40], L: [30, -5, 0, 50], pE: [20, 40], pD: [10, 50] })],
    [0.55, monta({ tronco: [4, 6, 0], R: [10, -25, 0, 20], L: [15, -10, 0, 30], pE: [12, 20, 10], pD: [30, 60, 8] })]] },
  pose: { dur: Infinity, quadros: [ // parado no menu: peito aberto, punhos fechados, pernas afastadas
    [0.0, monta({ tronco: [-3, 0, 0], cabeca: [2, 12, 0], R: [8, -62, 0, 14], L: [8, -62, 0, 14], pE: [5, 6, 11], pD: [-3, 4, 11] })]] },
  vitoria: { dur: Infinity, quadros: [
    [0.0, monta({ tronco: [6, 0, 0], R: [60, -30, -90, 70], L: [40, -60, 0, 60], pE: [6, 12, 8], pD: [6, 12, 8] })],
    [0.45, monta({ tronco: [-8, -8, 0], R: [50, 92, -90, 10, 30], L: [20, -65, 0, 85], pE: [8, 8, 9], pD: [-6, 6, 9] })]] },
};
const AR_SOBE = monta({ tronco: [6, 0, 0], R: [10, -30, -30, 45], L: [20, 0, -30, 50], pE: [70, 85, 8], pD: [-6, 40, 8] });
const AR_DESCE = monta({ tronco: [14, 0, 0], R: [5, 10, -20, 30], L: [5, 12, -20, 30], pE: [32, 38, 10], pD: [6, 34, 10] });
const PERNAS = new Set(['LeftUpLeg', 'RightUpLeg', 'LeftLeg', 'RightLeg', 'LeftFoot', 'RightFoot', 'Hips']);
const suave = (x) => x * x * (3 - 2 * x);
const golpe = (x) => 1 - (1 - x) ** 3;

// ---------- materiais ----------
const degrade = new T.DataTexture(new Uint8Array([95, 170, 225, 255]), 4, 1, T.RedFormat);
degrade.minFilter = degrade.magFilter = T.NearestFilter; degrade.needsUpdate = true;
const contorno = new T.MeshBasicMaterial({ color: 0x1d1520, side: T.BackSide });
contorno.onBeforeCompile = (s) => { s.vertexShader = s.vertexShader.replace('#include <begin_vertex>', 'vec3 transformed = position + suave * 0.011;').replace('#include <common>', '#include <common>\nattribute vec3 suave;'); };

/** Material do corpo em blocos: fosco, com as linhas claras e a sombra de contato do GLB e um contraluz laranja nas bordas. */
function argila(m, zona) {
  const a = m.material, r = new T.MeshStandardMaterial({ color: a.color, map: a.map, vertexColors: !!m.geometry.attributes.color, roughness: zona === 'metal' ? 0.42 : 0.78, metalness: zona === 'metal' ? 0.25 : 0, side: T.DoubleSide, emissive: zona === 'brilho' ? 0xff2200 : 0 });
  if (r.map) r.map.anisotropy = 8;
  r.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', 'outgoingLight = outgoingLight * 1.3 + vec3(1., .5, .2) * pow(1. - abs(dot(normalize(vViewPosition), normal)), 2.6) * .8;\n#include <opaque_fragment>'); };
  return r;
}

/** Normal média por posição: mantém o contorno fechado também nas malhas facetadas. */
function suavizar(g) {
  if (g.attributes.suave) return;
  const P = g.attributes.position, N = g.attributes.normal, soma = new Map(), S = new Float32Array(P.count * 3), n = new T.Vector3();
  const k = (i) => `${Math.round(P.getX(i) * 5e3)},${Math.round(P.getY(i) * 5e3)},${Math.round(P.getZ(i) * 5e3)}`;
  for (let i = 0; i < P.count; i++) soma.set(k(i), (soma.get(k(i)) || new T.Vector3()).add(n.fromBufferAttribute(N, i)));
  for (let i = 0; i < P.count; i++) n.copy(soma.get(k(i))).normalize().toArray(S, i * 3);
  g.setAttribute('suave', new T.BufferAttribute(S, 3));
}

export class Boneco {
  constructor(modelo, visual) {
    this.modelo = modelo;
    this.raiz = new T.Group();       // posição e direção no mundo
    this.corpo = clonar(modelo.cena); // ajustes de altura e queda
    this.raiz.add(this.corpo);
    this.pecas = {}; this.brilho = 0;
    const malhas = [];
    this.corpo.traverse((o) => { if (o.isSkinnedMesh) malhas.push(o); });
    const barro = this.barro = malhas.some((m) => m.material.map); // corpo em blocos: argila com contraluz, sem contorno
    for (const m of malhas) {
      let no = m; while (!no.userData.slot) no = no.parent;
      const { slot, opcao } = no.userData, zona = m.material.name;
      m.material = barro ? argila(m, zona) : new T.MeshToonMaterial({ color: m.material.color, gradientMap: degrade, side: T.DoubleSide, emissive: zona === 'brilho' ? 0xff2200 : 0 });
      suavizar(m.geometry);
      m.castShadow = true; m.frustumCulled = false;
      if (!barro) { const c = new T.SkinnedMesh(m.geometry, contorno); c.frustumCulled = false; c.bind(m.skeleton, m.bindMatrix); m.add(c); }
      const peca = ((this.pecas[slot] ??= {})[opcao] ??= { nos: [], zonas: {}, info: no.userData });
      peca.nos.push(no); peca.zonas[zona] = { mat: m.material, padrao: m.material.color.clone() };
    }
    // ossos: guarda a pose T e as conversões para girar cada osso nos eixos do personagem
    this.ossos = {}; this.corpo.updateMatrixWorld(true);
    this.corpo.traverse((o) => {
      if (!/^(mixamorig|Capa\d|Rabo\d)/.test(o.name)) return;
      const n = o.name.replace(/^mixamorig:?/, ''), pai = o.parent.getWorldQuaternion(new T.Quaternion());
      this.ossos[n] = { o, pre: pai.clone().invert(), pos: pai.multiply(o.quaternion), alvo: new T.Quaternion(), guarda: o.quaternion.clone() };
    });
    this.lista = Object.entries(this.ossos);
    this.trilhas = modelo.clipe.tracks.filter((t) => t.name.endsWith('.quaternion')).map((t) => ({ osso: this.ossos[t.name.split('.')[0].replace(/^mixamorig:?/, '')], f: t.createInterpolant() })).filter((t) => t.osso);
    this.pes = ['LeftFoot', 'LeftToeBase', 'LeftToe_End', 'RightFoot', 'RightToeBase', 'RightToe_End'].map((n) => { const o = this.ossos[n].o; return { o, y: Math.max(0, o.getWorldPosition(new T.Vector3()).y) + (/Foot/.test(n) ? 0.0 : 0.02) }; });
    // pontos da arma, medidos em relação à mão
    this.arma = {};
    for (const [k, p] of Object.entries(this.pecas.arma || {})) this.arma[k] = ['base', 'ponta'].map((x) => this.ossos.RightHand.o.worldToLocal(new T.Vector3(...p.info[x])));
    const lugar = (n) => this.ossos[n].o.getWorldPosition(new T.Vector3()), dobra = this.barro ? [58, 78, 62] : [62, 72, 72];
    const punho = (l, s) => {
      for (const d of ['Index', 'Middle', 'Ring', 'Pinky']) {
        const v = lugar(`${l}Hand${d}3`).sub(lugar(`${l}Hand${d}1`)), abertura = Math.atan2(v.z, Math.abs(v.x)) / RAD; // fecha com os dedos paralelos
        for (const i of [1, 2, 3]) this.dedos.push([this.ossos[`${l}Hand${d}${i}`], Q(0, i === 1 ? -s * abertura : 0, s * dobra[i - 1], 'ZYX'), l]);
      }
      const polegar = this.barro ? [Q(0, s * 6, s * 35), Q(0, -s * 45, 0), Q(0, -s * 45, 0)] : [null, Q(28, 0, s * 24), Q(28, 0, s * 24)];
      polegar.forEach((q, i) => q && this.dedos.push([this.ossos[`${l}HandThumb${i + 1}`], q, l]));
    };
    this.dedos = []; punho('Left', -1); punho('Right', 1);
    this.mao = { Left: 0.8, Right: 1 }; this.pano = { x: 6, vx: 0, z: 0, vz: 0 }; this.giroAntes = 0;
    this.t = Math.random() * 9; this.fase = 0; this.vel = 0; this.angulo = 0; this.pesoAr = 0; this.pesoAcao = 0;
    this.acao = null; this.tAcao = 0; this.ritmo = 1; this.apoio = 0; this.tomba = 0; this.cores = {};
    this.vestir(visual);
  }

  /** visual = { slot: { op: id|null, cor: '#hex'|null }, metal: '#hex', pele: '#hex' } */
  vestir(visual) {
    this.visual = visual;
    for (const [slot, ops] of Object.entries(this.pecas)) for (const [id, p] of Object.entries(ops)) {
      const v = visual[slot] || {};
      let mostra = slot === 'corpo' || v.op === id;
      if (slot === 'cabelo' && visual.elmo?.op) mostra = false; // elmo cobre o cabelo
      p.nos.forEach((n) => { n.visible = mostra; });
      for (const [zona, z] of Object.entries(p.zonas)) {
        const cor = slot === 'corpo' ? visual.pele : zona === 'principal' ? v.cor : zona === 'metal' ? visual.metal : null;
        z.mat.color.copy(cor ? new T.Color(cor) : z.padrao);
      }
    }
  }

  fazer(nome, ritmo = 1) {
    this.antes = this.acao && this.pesoAcao > 0.05 ? this.poseAcao() : null;
    this.acao = ACOES[nome]; this.nomeAcao = nome; this.tAcao = 0; this.ritmo = ritmo; this.saindo = false;
  }
  soltar() { this.saindo = true; }

  poseAcao() {
    const k = this.acao.quadros, t = this.tAcao;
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
    if (andar > 0.002) aplica(s.poseCorrida(corre, andar), suave(andar));

    // 3. ar
    const cai = limita(0.5 - e.vy / 8, 0, 1);
    aplica(AR_SOBE, s.pesoAr * (1 - cai)); aplica(AR_DESCE, s.pesoAr * cai);

    // 4. ação por cima; andando, as pernas continuam com os passos
    if (s.acao) {
      s.tAcao += dt * s.ritmo;
      if (s.tAcao >= s.acao.dur) s.saindo = true;
      s.pesoAcao += ((s.saindo ? 0 : 1) - s.pesoAcao) * Math.min(1, dt * (s.saindo ? 10 : 26));
      if (s.saindo && s.pesoAcao < 0.01) { s.acao = null; s.pesoAcao = 0; }
      else { const livre = s.nomeAcao === 'esquiva' ? 1 : 1 - Math.max(andar, s.pesoAr); aplica(s.poseAcao(), s.pesoAcao, (n) => (PERNAS.has(n) ? livre : 1)); }
    }
    // dedos: a mão fecha na arma, abre para lançar o poder e relaxa na queda
    const abre = s.acao && !s.saindo && (s.nomeAcao === 'poder' ? s.tAcao > 0.2 : s.nomeAcao === 'queda');
    const alvoMao = { Left: abre ? 0 : 0.85, Right: s.visual.arma?.op ? 1 : abre && s.nomeAcao === 'queda' ? 0.1 : 0.85 };
    for (const l in alvoMao) s.mao[l] += (alvoMao[l] - s.mao[l]) * Math.min(1, dt * 16);
    for (const [o, q, l] of s.dedos) o.alvo.slerp(tmp.copy(o.pre).multiply(q).multiply(o.pos), s.mao[l]);
    s.balancar(dt, e);
    for (const [, o] of s.lista) o.o.quaternion.copy(o.alvo);

    // 5. queda e apoio: o pé (ou o corpo) mais baixo sempre encosta no chão
    const deitado = s.nomeAcao === 'queda' && s.acao ? 1 : 0;
    s.tomba += (deitado - s.tomba) * Math.min(1, dt * (deitado ? 5.5 : 9));
    s.corpo.rotation.x = -s.tomba * 86 * RAD; s.corpo.position.set(0, 0, 0);
    s.raiz.updateMatrixWorld(true);
    const chao = s.raiz.position.y; let baixo = Infinity;
    for (const p of s.pes) baixo = Math.min(baixo, v.setFromMatrixPosition(p.o.matrixWorld).y - chao - p.y);
    const salto = corre * andar * Math.abs(Math.sin(s.fase)) * 0.07;
    const alvo = T.MathUtils.lerp(T.MathUtils.lerp(-baixo, 0, s.pesoAr * 0.6) + salto, 0.17, s.tomba);
    s.apoio = alvo; s.corpo.position.y = alvo;
    s.corpo.position.z = s.tomba * 1.1;

    // brilho ao levar dano ou carregar poder
    s.brilho = Math.max(0, s.brilho - dt * 5);
    const c = s.corBrilho || BRANCO;
    for (const ops of Object.values(s.pecas)) for (const p of Object.values(ops)) for (const [z, m] of Object.entries(p.zonas)) if (z !== 'brilho') m.mat.emissive.copy(c).multiplyScalar(s.brilho * 0.7);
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

  descartar() { for (const ops of Object.values(this.pecas)) for (const p of Object.values(ops)) for (const z of Object.values(p.zonas)) z.mat.dispose(); }
  /** Pontos da lâmina no mundo, para o rastro do golpe. */
  lamina(a, b) {
    const p = this.arma[this.visual.arma?.op]; if (!p) { this.ossos.RightHand.o.getWorldPosition(b); this.ossos.RightForeArm.o.getWorldPosition(a); return; }
    const m = this.ossos.RightHand.o.matrixWorld; a.copy(p[0]).applyMatrix4(m); b.copy(p[1]).applyMatrix4(m);
  }
  osso(n, alvo) { return alvo.setFromMatrixPosition(this.ossos[n].o.matrixWorld); }
}
const tmp = new T.Quaternion(), v = new T.Vector3(), BRANCO = new T.Color(1, 0.75, 0.6);

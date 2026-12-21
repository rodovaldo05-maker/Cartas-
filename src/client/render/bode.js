// Bode Gravitacional, Quebra-Céus: quadrúpede roxo de veios magenta, juba branca, chifres espirais com
// anéis de ouro, gema no peito com anel orbitando e pedras flutuando ao redor.
// Malha facetada e animação procedural no padrão do Gorila Vulcânico (kit em render/labkit.js).
import { LabView, lazyLib, mat, sub, add, lerp3, mRot, mulRot, apply } from './labkit.js';

const ROCKS = 6;
function construir(b) {
  const { junta, at, box, cristal, entre, segmento, casca, gema } = b;
  // ---------------------------------------------------------------- paleta
  const roxo = ['54307E', '663C96', '462668', '7A4CAE', '3A1F58'].map((h) => mat(h, 0.08, 0.66));
  const [r0, r1, r2, r3, r4] = roxo;
  const juba = mat('F1EAF6', 0.03, 0.6), juba2 = mat('DCD0E8', 0.03, 0.62), juba3 = mat('C9B8DC', 0.03, 0.64);
  const ouro = mat('F2B630', 0.55, 0.34, 0.5), ouroVivo = mat('FFD24A', 0.4, 0.4, 1.1), casco = mat('E6B84A', 0.4, 0.4, 0.25);
  const veio = mat('FF4FD8', 0, 0.4, 1.6), olho = mat('FF7AF0', 0, 0.3, 2), gemaM = mat('C040FF', 0.2, 0.3, 1.7);
  const chifre = mat('3E2462', 0.1, 0.55), chifre2 = mat('4C2E76', 0.1, 0.55), gengiva = mat('6A1E3A', 0, 0.6), osso = mat('FAF4FF', 0.05, 0.45);
  const pedra = [mat('5E3A8A', 0.1, 0.7, 0.05), mat('4A2C70', 0.1, 0.7, 0.05)];

  // ---------------------------------------------------------------- esqueleto (cm)
  const pelve = junta('B • quadril', [0, 180, 470]);
  const torso = junta('B • peito', [0, -120, 500], pelve);
  const pescoco = junta('B • pescoço', [0, -230, 650], torso);
  const cabeca = junta('B • cabeça', [0, -300, 800], pescoco);
  const mandibula = junta('B • mandíbula', [0, -400, 720], cabeca);
  const anel = junta('B • anel da gema', [0, -390, 600], torso);
  const cauda = junta('B • cauda', [0, 330, 560], pelve);
  const chifre_ = {}, frente = {}, tras = {};
  for (const s of [-1, 1]) {
    chifre_[s] = junta('B • chifre ' + s, [s * 100, -280, 910], cabeca);
    const ombro = junta('B • ombro ' + s, [s * 160, -200, 390], torso);
    const joelho = junta('B • joelho ' + s, [s * 168, -225, 210], ombro);
    const pata = junta('B • casco ' + s, [s * 172, -205, 45], joelho);
    frente[s] = { coxa: ombro, canela: joelho, pe: pata };
    const coxa = junta('B • coxa ' + s, [s * 160, 240, 410], pelve);
    const jarrete = junta('B • jarrete ' + s, [s * 168, 290, 215], coxa);
    const pe = junta('B • casco tras ' + s, [s * 172, 240, 45], jarrete);
    tras[s] = { coxa, canela: jarrete, pe };
  }
  const pedras = Array.from({ length: ROCKS }, (_, i) => { const j = junta('B • pedra ' + i, [0, 0, 0]); j.float = true; return j; });
  const coroa = junta('B • coroa', [0, 0, 0]); coroa.float = true;
  const brilho = junta('B • brilho da posse', [0, -300, 800], cabeca);

  // ---------------------------------------------------------------- corpo
  at(pelve);
  casca([0, 330, 470], [0, -1, 0.05], [[0, 300, 320, 80], [240, 340, 360, 90]], [r0, r1], 30, 2, veio);
  for (const s of [-1, 1]) { box([s * 150, 230, 470], [100, 220, 220], r2, 34, [0, s * 10, 0]); entre([s * 172, 340, 520], [s * 180, 200, 420], 15, veio, 3); entre([s * 180, 200, 420], [s * 175, 80, 520], 15, veio, 3); }
  at(torso);
  casca([0, 100, 480], [0, -1, 0.12], [[0, 340, 360, 90], [200, 380, 400, 100], [330, 350, 380, 92]], [r1, r3, r0], 32, 3, veio);
  for (const s of [-1, 1]) { entre([s * 195, 40, 560], [s * 200, -100, 430], 15, veio, 3); entre([s * 200, -100, 430], [s * 190, -200, 540], 15, veio, 3); }
  gema(0, -392, 600, 50, gemaM, ouro, Math.PI / 2);
  // juba branca em volta do pescoço, ombros e peito (deixa a gema livre)
  for (let i = 0; i < 17; i++) {
    const a = -Math.PI * 0.95 + i * (Math.PI * 1.9 / 16), x = Math.sin(a), y = -Math.cos(a);
    if (Math.abs(x) < 0.32 && y < 0) continue;
    cristal([x * 205, -190 + y * 150, 650], 92, 84, 160, i % 3 ? juba : juba2, [-y * 60, x * 60, 0]);
    cristal([x * 225, -170 + y * 170, 540], 86, 80, 150, i % 2 ? juba2 : juba3, [-y * 90 - 20, x * 85, 0]);
    if (i % 2) cristal([x * 190, -200 + y * 140, 750], 80, 72, 130, juba, [-y * 40, x * 40, 0]);
  }
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) cristal([s * (120 + i * 30), -330, 470 - i * 40], 70, 62, 130 - i * 16, i % 2 ? juba2 : juba, [160, s * 20, 0]);
  for (let i = 0; i < 3; i++) cristal([(i - 1) * 60, -330, 470], 70, 60, 150, juba3, [165, 0, 0]);
  at(anel);
  for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8; box([Math.cos(a) * 125, -392, 600 + Math.sin(a) * 125], [44, 20, 18], i % 4 ? ouro : ouroVivo, 4, [0, -a / (Math.PI / 180), 0]); }
  // ---------------------------------------------------------------- pescoço e cabeça
  at(pescoco);
  segmento([0, -200, 600], sub(cabeca.pos, [0, -200, 600]), [[0, 210, 200, 52], [210, 180, 170, 46]], r1, 26);
  for (let i = 0; i < 4; i++) { const p = lerp3([0, -170, 690], [0, -250, 860], i / 3); for (const s of [-1, 1]) cristal(add(p, [s * 100, 30, 0]), 110, 100, 200, i % 2 ? juba2 : juba, [-50, s * 70, 0]); cristal(add(p, [0, 60, 30]), 100, 90, 180, juba, [-80, 0, 0]); }
  at(cabeca);
  const dirC = [0, -0.9, -0.42];
  segmento([0, -250, 840], dirC, [[-30, 232, 212, 56], [90, 214, 196, 52], [220, 150, 126, 38], [300, 118, 96, 28]], r3, 30);
  box([0, -330, 900], [180, 90, 60], r4, 18, [-20, 0, 0]); // testa
  box([0, -500, 686], [96, 110, 22], gengiva, 6, [-25, 0, 0]);
  for (const s of [-1, 1]) {
    box([s * 80, -360, 870], [80, 120, 50], r4, 16, [-20, s * 12, s * 10]); // sobrancelha
    box([s * 98, -372, 836], [20, 60, 30], olho, 4, [-30, 0, s * 24]);
    box([s * 94, -370, 836], [18, 76, 44], r4, 5, [-30, 0, s * 24]);
    cristal([s * 120, -270, 860], 50, 40, 130, r2, [0, s * 80, 0]); // orelha
    for (let i = 0; i < 3; i++) cristal([s * (110 - i * 10), -330 - i * 30, 790 - i * 40], 70, 60, 140, i % 2 ? juba2 : juba, [10, s * (70 + i * 6), 0]); // costeletas
    cristal([s * 40, -500, 680], 20, 22, 46, osso, [150, 0, 0]);
  }
  // chifres espirais de carneiro com anéis de ouro
  for (const s of [-1, 1]) {
    at(chifre_[s]);
    const C = [s * 130, -120, 930], st = [s * 100, -280, 910], r0_ = Math.hypot(st[1] - C[1], st[2] - C[2]), th0 = Math.atan2(st[2] - C[2], st[1] - C[1]);
    const N = 14, pts = [];
    for (let i = 0; i <= N; i++) { const u = i / N, th = th0 - u * 5.9, r = r0_ * (1 - 0.48 * u); pts.push([s * (100 + 200 * u), C[1] + Math.cos(th) * r, C[2] + Math.sin(th) * r]); }
    for (let i = 0; i < N; i++) {
      const w = 150 * (1 - 0.72 * i / N), w2 = 150 * (1 - 0.72 * (i + 1) / N), d = sub(pts[i + 1], pts[i]), L = Math.hypot(...d);
      segmento(pts[i], d, [[-6, w, w, w * 0.24], [L + 6, w2, w2, w2 * 0.24]], i % 2 ? chifre : chifre2, Math.min(18, w * 0.15));
      if (i % 3 === 1) segmento(pts[i], d, [[L * 0.3, w * 1.12, w * 1.12, w * 0.26], [L * 0.62, w * 1.1, w * 1.1, w * 0.26]], ouro, 6);
    }
    cristal(pts[N], 40, 40, 70, ouroVivo, [0, s * 90, 0]);
    entre(pts[1], pts[3], 12, veio, 3); entre(pts[5], pts[7], 10, veio, 3);
  }
  at(mandibula);
  segmento([0, -380, 710], [0, -0.8, -0.6], [[0, 130, 60, 18], [150, 100, 50, 14]], r1, 12);
  for (let i = 0; i < 5; i++) cristal([(i - 2) * 24, -440 - Math.abs(i - 2) * 6, 640], 40, 40, 150 - Math.abs(i - 2) * 20, i % 2 ? juba2 : juba, [-170, 0, 0]); // barbicha
  // ---------------------------------------------------------------- cauda curta
  at(cauda); for (let i = 0; i < 3; i++) cristal([(i - 1) * 30, 340, 560], 70, 60, 150, juba, [-110, (i - 1) * 20, 0]);
  // ---------------------------------------------------------------- patas com cascos de ouro
  const pataMk = (L, front) => {
    const { coxa, canela, pe } = L, s = Math.sign(coxa.pos[0]);
    at(coxa);
    box(add(coxa.pos, [0, 0, 20]), [170, 210, 200], r2, 40);
    casca(coxa.pos, sub(canela.pos, coxa.pos), [[-30, 160, 170, 40], [110, 140, 150, 34], [190, 116, 120, 28]], [r1, r0], 22, 2, veio);
    if (front) for (let i = 0; i < 2; i++) cristal(add(coxa.pos, [s * 40, -60, 60 - i * 70]), 80, 70, 150, i ? juba2 : juba, [150, s * 50, 0]);
    at(canela);
    const dir = sub(pe.pos, canela.pos);
    segmento(canela.pos, dir, [[-20, 112, 112, 28], [170, 96, 96, 24]], r3, 18);
    for (let i = 0; i < 3; i++) cristal(add(canela.pos, [s * 50 + (i - 1) * 20, front ? -40 : 40, -110]), 60, 50, 90, i % 2 ? juba2 : juba, [front ? 150 : -150, s * 40, 0]); // tufo do casco
    at(pe);
    box(add(pe.pos, [0, -20, -10]), [140, 160, 80], casco, 18);
    box(add(pe.pos, [0, -96, -16]), [24, 30, 70], r4, 4);
    entre(add(pe.pos, [-60, -20, 34]), add(pe.pos, [60, -20, 34]), 22, ouro, 4, 168);
  };
  for (const s of [-1, 1]) { pataMk(frente[s], true); pataMk(tras[s], false); }
  // ---------------------------------------------------------------- pedras flutuantes
  pedras.forEach((j, i) => { at(j); const z = 0; cristal([0, 0, -60], 110 + (i % 3) * 20, 100, 140, pedra[i % 2], [0, 0, i * 40]); cristal([0, 0, -50], 100, 90, 110, pedra[(i + 1) % 2], [180, 0, i * 40 + 20]); if (i % 2 === 0) entre([-30, -50, z - 40], [30, -50, z + 20], 10, veio, 2); });
  // ---------------------------------------------------------------- coroa e posse
  at(coroa); b.coroa(ouro, ouroVivo);
  at(brilho); for (const s of [-1, 1]) box([s * 102, -374, 836], [8, 46, 22], mat('FFF2A0', 0, 0.3, 2), 2, [-30, 0, s * 24]);
  return { pelve, torso, pescoco, cabeca, mandibula, anel, cauda, chifre: chifre_, frente, tras, pedras, coroa, brilho };
}

const lib = lazyLib(construir, [0, 5, 0], 12);
export function preloadBode() { lib(); }

const SPEC = {
  lib, modelH: 10,
  actLen: { ram: 0.65, roar: 1.2, cast: 1.2 },
  legs: (J) => [
    { ...J.frente[-1], off: 0, knee: -1, limp: true }, { ...J.frente[1], off: 0.5, knee: -1, limp: false },
    { ...J.tras[-1], off: 0.5, knee: 1, limp: false }, { ...J.tras[1], off: 0, knee: 1, limp: true }],
  crown: (J) => ({ joint: J.coroa, head: J.cabeca, up: [0, 40, 380], min: 330 }),
  points: (J) => ({ head: J.cabeca, jaw: J.mandibula, core: J.anel, root: J.pelve, chest: J.torso }),
  blob: [1.3, 1.9],
  pose(h) {
    const { J, rot, root, s, now, t, act, windup, k, sp, view } = h;
    const br = Math.sin(now * 1.5);
    rot(J.torso, -0.02 * br); rot(J.pescoco, 0.02 * br); rot(J.cabeca, 0.04 * Math.sin(now * 0.8), 0, 0.08 * Math.sin(now * 0.4)); rot(J.cauda, 0.1 * Math.sin(now * 3));
    rot(J.mandibula, 0.08 + 0.04 * Math.max(0, br));
    rot(J.anel, 0.4 + 0.15 * Math.sin(now * 0.7), now * 1.4, 0.3);
    let orbit = 1, lift = 0;
    h.limp = h.broken('pernas');
    if (sp > 0.6 && !s.dn) {
      const T = Math.max(0.75, Math.min(1.7, 1.9 - sp * 0.1)) * (h.limp ? 1.2 : 1);
      const ph = h.gait(T, Math.min(420, sp * 100 * 0.52 * T), 90), w = Math.sin(ph * Math.PI * 2);
      root.z -= 18 * Math.abs(Math.sin(ph * Math.PI * 4)); rot(J.torso, 0, 0, w * 0.05); rot(J.pelve, 0, 0, -w * 0.05); rot(J.cabeca, 0.03 * Math.sin(ph * Math.PI * 4));
    }
    const pre = k(0, windup);
    if (act === 'ram') { // abaixa os chifres e investe
      const hit = k(windup - 0.08, windup + 0.06), rec = k(windup + 0.2, windup + 0.6), u = pre * (1 - hit), v = hit * (1 - rec), hold = s.ch ? 1 : 0;
      const low = Math.max(u, hold);
      rot(J.pescoco, 0.55 * low + 0.3 * v); rot(J.cabeca, 0.4 * low + 0.2 * v); root.y += 60 * u - 150 * v; rot(J.torso, 0.08 * low); root.z -= 30 * low;
    }
    if (act === 'roar' || act === 'cast') { // empina nas patas de trás; a gema e as pedras respondem
      const big = act === 'roar' ? 1 : 0.6;
      const blast = k(windup - 0.1, windup + 0.05), rec = k(windup + 0.6, windup + 1.15), up = pre * (1 - rec) * big, sh = blast * (1 - rec);
      root.rx -= 0.38 * up; root.z += 70 * up;
      for (const a of [-1, 1]) { h.free.push(J.frente[a].coxa); rot(J.frente[a].coxa, -0.9 * up + 0.2 * Math.sin(now * 8 + a) * sh); rot(J.frente[a].canela, 1.3 * up); }
      rot(J.pescoco, -0.3 * up); rot(J.cabeca, -0.3 * up, 0.04 * Math.sin(now * 38) * sh); rot(J.mandibula, 0.45 * pre * (1 - rec));
      orbit = 1 + 3 * pre * (1 - rec); lift = act === 'roar' ? 260 * sh : -80 * sh;
      h.cast = pre * (1 - rec);
    }
    if (s.ca && s.ca[0] === 'shake') { root.ry += Math.sin(now * 36) * 0.08; rot(J.pelve, Math.sin(now * 31) * 0.05); }
    if (h.hurt) { rot(J.pescoco, -0.12 * h.hurt); rot(J.cabeca, -0.1 * h.hurt, 0.08 * h.hurt); }
    if (s.st && !s.dn) { rot(J.pescoco, 0.4, 0, 0.12 * Math.sin(now * 2.8)); rot(J.cabeca, 0.3, 0.2 * Math.sin(now * 2.2)); root.z -= 50; orbit = 0.3; }
    if (s.dn) { const d = h.down; root.ry += d * 1.35; root.z -= d * 150; rot(J.pescoco, d * 0.3, 0, d * 0.3); rot(J.mandibula, d * 0.4); }
    // pedras: órbita lenta em volta do corpo (rápida no feitiço; caem quando a criatura desaba)
    view.rockA = (view.rockA || 0) + h.dt * 0.35 * orbit; view.rockLift = lift; view.rockDown = s.dn ? h.down : 0;
  },
  floaters(view, W, Wp, rootP, rootR) {
    const J = view.T.ids, a0 = view.rockA || 0, now = view.spin;
    J.pedras.forEach((j, i) => {
      const a = a0 + i * (Math.PI * 2 / ROCKS), R = 470 + (i % 3) * 60, zz = 560 + (i % 3) * 170 + 40 * Math.sin(now * 2.2 + i) + (view.rockLift || 0) * (0.5 + (i % 2) * 0.5);
      const fall = view.rockDown || 0;
      const p = [Math.cos(a) * R, Math.sin(a) * R, zz * (1 - fall) + 50 * fall];
      W[j.id] = mulRot(rootR, mRot(now * (0.8 + i * 0.13), now * 0.5, i)); Wp[j.id] = add(rootP, apply(rootR, p));
    });
  },
  finish(h, v) {
    const { J, s, now } = h;
    for (const [id, a] of [['chifreE', 1], ['chifreD', -1]]) if (h.broken(id)) v.hide(J.chifre[a]);
    if (h.broken('gema')) { v.hide(J.anel); v.dim([J.torso], 0.2); } else v.m[J.torso.id * 16 + 15] = 1 + 1.3 * (h.cast || 0);
    if (h.broken('pernas')) v.dim([...[-1, 1].flatMap((a) => [J.frente[a].coxa, J.frente[a].canela, J.tras[a].coxa, J.tras[a].canela])]);
    if (s.c == null) v.hide(J.brilho);
    if (s.st) v.m[J.cabeca.id * 16 + 15] *= 0.5 + 0.5 * Math.sin(now * 9);
  },
};
export class BodeView extends LabView {
  constructor(scene, type = 'bode', opts = {}) { super(scene, type, opts, SPEC); }
}

// Lobo Lunar, Alfa do Eclipse: lobo azul-violeta de veios ciano, juba branca enorme, lua crescente na
// testa, gema no peito, ombreiras e braceletes de ouro e cauda branca.
// Malha facetada e animação procedural no padrão do Gorila Vulcânico (kit em render/labkit.js).
import { LabView, lazyLib, mat, sub, add, lerp3, env } from './labkit.js';

function construir(b) {
  const { junta, at, box, cristal, entre, segmento, casca, gema } = b;
  // ---------------------------------------------------------------- paleta
  const azul = ['3C4A9A', '4A5AB4', '33407F', '5B6CC8', '2B3570'].map((h) => mat(h, 0.1, 0.6));
  const [a0, a1, a2, a3, a4] = azul;
  const juba = mat('EEF0FA', 0.04, 0.55), juba2 = mat('D2D6EE', 0.04, 0.58), juba3 = mat('B9BEE2', 0.04, 0.6);
  const ouro = mat('F2B630', 0.55, 0.34, 0.5), ouroVivo = mat('FFD24A', 0.4, 0.4, 1.1), garra = mat('E8ECF6', 0.1, 0.4);
  const ciano = mat('46F2FF', 0, 0.3, 1.95), veio = mat('34D8FF', 0, 0.4, 1.5), lua = mat('CFFBFF', 0, 0.3, 1.8);
  const breu = mat('10132A', 0, 0.85), gengiva = mat('6A1E36', 0, 0.6), lingua = mat('D04A5A', 0, 0.5), presa = mat('FBFBFF', 0.05, 0.42);

  // ---------------------------------------------------------------- esqueleto (cm)
  const pelve = junta('L • quadril', [0, 220, 430]);
  const torso = junta('L • peito', [0, -150, 470], pelve);
  const pescoco = junta('L • pescoço', [0, -300, 570], torso);
  const cabeca = junta('L • cabeça', [0, -430, 670], pescoco);
  const mandibula = junta('L • mandíbula', [0, -520, 600], cabeca);
  const crista = junta('L • crista lunar', [0, -420, 800], cabeca);
  const caudaPos = [[0, 380, 480], [0, 510, 540], [0, 620, 630], [0, 690, 740]];
  const cauda = []; caudaPos.forEach((p, i) => cauda.push(junta('L • cauda ' + i, p, i ? cauda[i - 1] : pelve)));
  const frente = {}, tras = {};
  for (const s of [-1, 1]) {
    const ombro = junta('L • ombro ' + s, [s * 160, -220, 390], torso);
    const joelho = junta('L • joelho ' + s, [s * 168, -245, 210], ombro);
    const pata = junta('L • pata ' + s, [s * 172, -225, 45], joelho);
    frente[s] = { coxa: ombro, canela: joelho, pe: pata };
    const coxa = junta('L • coxa ' + s, [s * 150, 270, 410], pelve);
    const jarrete = junta('L • jarrete ' + s, [s * 160, 330, 220], coxa);
    const pe = junta('L • pé ' + s, [s * 165, 260, 45], jarrete);
    tras[s] = { coxa, canela: jarrete, pe };
  }
  const coroa = junta('L • coroa', [0, 0, 0]); coroa.float = true;
  const toco = junta('L • toco da cauda', caudaPos[1], cauda[1]);
  const brilho = junta('L • brilho da posse', [0, -430, 670], cabeca);

  // ---------------------------------------------------------------- corpo
  at(pelve);
  casca([0, 380, 440], [0, -1, 0.04], [[0, 250, 270, 66], [230, 300, 320, 78]], [a0, a1], 28, 2, veio);
  for (const s of [-1, 1]) { box([s * 140, 270, 450], [100, 220, 220], a2, 34, [0, s * 10, 0]); entre([s * 162, 380, 500], [s * 170, 240, 400], 14, veio, 3); entre([s * 170, 240, 400], [s * 160, 110, 500], 14, veio, 3); }
  at(torso);
  casca([0, 150, 450], [0, -1, 0.1], [[0, 300, 320, 78], [190, 330, 350, 86], [320, 300, 330, 80]], [a1, a3, a0], 30, 3, veio);
  for (const s of [-1, 1]) { entre([s * 172, 80, 540], [s * 180, -60, 420], 14, veio, 3); entre([s * 180, -60, 420], [s * 168, -170, 520], 14, veio, 3); }
  gema(0, -350, 430, 50, ciano, ouro, Math.PI / 2);
  // juba: anéis de cristais brancos em volta do pescoço e do peito (a gema fica livre)
  for (let r = 0; r < 3; r++) for (let i = 0; i < 15; i++) {
    const a = -Math.PI * 0.97 + i * (Math.PI * 1.94 / 14), x = Math.sin(a), y = -Math.cos(a);
    if (r === 2 && Math.abs(x) < 0.4 && y < 0) continue;
    const R = 200 + r * 25, z = 700 - r * 110;
    cristal([x * R, -230 + y * (150 + r * 20) + r * 30, z], 96 - r * 6, 86, 170 - r * 10, (i + r) % 3 ? juba : (r ? juba3 : juba2), [-y * (50 + r * 20) - r * 10, x * (60 + r * 10), 0]);
  }
  for (const s of [-1, 1]) for (let i = 0; i < 2; i++) cristal([s * (120 + i * 40), -330, 360 - i * 30], 70, 64, 130, i ? juba2 : juba, [165, s * 25, 0]);
  // ---------------------------------------------------------------- pescoço e cabeça
  at(pescoco);
  segmento([0, -270, 540], sub(cabeca.pos, [0, -270, 540]), [[0, 230, 220, 56], [190, 200, 190, 50]], a1, 26);
  for (let i = 0; i < 3; i++) { const p = lerp3([0, -240, 640], [0, -330, 780], i / 2); for (const s of [-1, 1]) cristal(add(p, [s * 110, 40, 0]), 110, 96, 190, i % 2 ? juba2 : juba, [-40, s * 75, 0]); cristal(add(p, [0, 70, 30]), 110, 96, 190, juba, [-75, 0, 0]); }
  at(cabeca);
  segmento([0, -380, 700], [0, -1, -0.14], [[-40, 230, 214, 58], [80, 236, 214, 60], [200, 160, 136, 42], [300, 122, 104, 30]], a3, 30);
  segmento([0, -470, 640], [0, -1, -0.12], [[0, 170, 56, 18], [200, 120, 44, 14]], a0, 10);
  box([0, -560, 620], [130, 190, 24], gengiva, 6);
  box([0, -690, 676], [64, 40, 44], breu, 10); // focinho
  for (const s of [-1, 1]) {
    box([s * 80, -520, 762], [90, 120, 40], a4, 14, [12, s * 12, s * 12]); // sobrancelha
    box([s * 92, -540, 728], [24, 70, 30], ciano, 4, [0, 0, s * 26]);
    box([s * 88, -538, 728], [20, 86, 46], breu, 5, [0, 0, s * 26]);
    for (let i = 0; i < 4; i++) cristal([s * (60 - i * 6), -560 - i * 34, 628], 22, 24, 52 - i * 6, presa, [180, s * 6, 0]);
    cristal([s * 52, -640, 640], 30, 30, 110, presa, [185, s * 4, 0]); // presas grandes
    for (let i = 0; i < 3; i++) cristal([s * (120 + i * 12), -440 + i * 30, 690 - i * 50], 90, 80, 160, i % 2 ? juba2 : juba, [10, s * (70 + i * 8), 0]); // bochechas
  }
  // crista: orelhas e lua crescente
  at(crista);
  for (const s of [-1, 1]) { cristal([s * 100, -390, 780], 90, 70, 220, a1, [-10, s * 18, 0]); cristal([s * 100, -410, 800], 50, 30, 150, juba2, [-10, s * 18, 0]); }
  for (let i = 0; i < 9; i++) { const a = -2.3 + i * (4.6 / 8), r = 46; box([Math.sin(a) * r, -510, 810 + Math.cos(a) * r], [26, 22, 26], lua, 4, [0, a / (Math.PI / 180), 0]); }
  for (let i = 0; i < 6; i++) { const a = -1.7 + i * (3.4 / 5), r = 30; box([Math.sin(a) * r + 14, -514, 812 + Math.cos(a) * r], [22, 24, 22], breu, 3); }
  at(mandibula);
  segmento([0, -500, 590], [0, -1, -0.04], [[0, 170, 70, 22], [200, 120, 56, 16]], a0, 14);
  box([0, -600, 612], [100, 160, 12], lingua, 5);
  for (const s of [-1, 1]) { for (let i = 0; i < 3; i++) cristal([s * (54 - i * 6), -570 - i * 36, 610], 20, 22, 44, presa, [0, s * 6, 0]); cristal([s * 46, -660, 600], 26, 26, 80, presa, [0, 0, 0]); }
  for (let i = 0; i < 3; i++) cristal([(i - 1) * 50, -520, 560], 80, 70, 140, i % 2 ? juba2 : juba, [-160, 0, 0]);
  // ---------------------------------------------------------------- cauda branca e volumosa
  const larg = [150, 150, 140, 110];
  cauda.forEach((j, i) => {
    at(j); const a = caudaPos[i], c = caudaPos[i + 1] || [0, 730, 850], w = larg[i], w2 = larg[i + 1] || 80;
    segmento(a, sub(c, a), [[-10, w, w, w * 0.25], [Math.hypot(...sub(c, a)) + 10, w2, w2, w2 * 0.25]], juba3, 16);
    for (let k = 0; k < 6; k++) { const ang = k * Math.PI / 3, m = lerp3(a, c, 0.5); cristal(add(m, [Math.cos(ang) * w * 0.4, 0, Math.sin(ang) * w * 0.4]), w * 0.8, w * 0.7, w * 1.3, k % 2 ? juba : juba2, [-60 + Math.sin(ang) * 20, Math.cos(ang) * 60, 0]); }
  });
  at(cauda[3]); for (let k = 0; k < 5; k++) cristal([(k - 2) * 30, 720, 820], 70, 60, 200 - Math.abs(k - 2) * 30, k % 2 ? juba2 : juba, [-30, (k - 2) * 18, 0]);
  at(toco); box([0, caudaPos[2][1] - 30, caudaPos[2][2] - 30], [110, 40, 110], veio, 12);
  // ---------------------------------------------------------------- patas com ombreiras e braceletes de ouro
  const pataMk = (L, front) => {
    const { coxa, canela, pe } = L, s = Math.sign(coxa.pos[0]);
    at(coxa);
    box(add(coxa.pos, [0, 0, 20]), [160, 200, 200], a2, 40);
    if (front) { box(add(coxa.pos, [s * 40, -10, 70]), [120, 220, 110], ouro, 24, [0, s * 20, 0]); cristal(add(coxa.pos, [s * 80, -10, 110]), 50, 50, 90, ouroVivo, [0, s * 50, 0]); }
    casca(coxa.pos, sub(canela.pos, coxa.pos), [[-30, 150, 160, 38], [110, 130, 140, 32], [190, 110, 116, 26]], [a1, a0], 20, 2, veio);
    at(canela);
    const dir = sub(pe.pos, canela.pos), Ld = Math.hypot(...dir);
    segmento(canela.pos, dir, [[-20, 108, 108, 26], [Ld, 92, 92, 22]], a3, 16);
    segmento(canela.pos, dir, [[Ld * 0.55, 120, 120, 26], [Ld * 0.78, 120, 120, 26]], ouro, 6);
    entre(add(canela.pos, [s * 54, 0, 0]), add(pe.pos, [s * 50, 0, 50]), 11, veio, 3);
    at(pe);
    box(add(pe.pos, [0, -30, -8]), [140, 170, 76], juba2, 22);
    for (const k of [-1, 0, 1]) cristal(add(pe.pos, [k * 40, -120, -20]), 26, 30, 56, garra, [100, k * 10, 0]);
  };
  for (const s of [-1, 1]) { pataMk(frente[s], true); pataMk(tras[s], false); }
  // ---------------------------------------------------------------- coroa e posse
  at(coroa); b.coroa(ouro, ouroVivo);
  at(brilho); for (const s of [-1, 1]) box([s * 96, -542, 728], [8, 56, 22], mat('FFF2A0', 0, 0.3, 2), 2, [0, 0, s * 26]);
  return { pelve, torso, pescoco, cabeca, mandibula, crista, cauda, frente, tras, coroa, toco, brilho };
}

const lib = lazyLib(construir, [0, 4, 0], 11);
export function preloadLobo() { lib(); }

const SPEC = {
  lib, modelH: 8.5,
  actLen: { bite: 0.5, claw: 0.5, tail: 0.8, roar: 1.1, howl: 1.5, leap: 0.6 },
  legs: (J) => [
    { ...J.frente[-1], off: 0, knee: -1, limp: true }, { ...J.frente[1], off: 0.5, knee: -1, limp: false },
    { ...J.tras[-1], off: 0.5, knee: 1, limp: false }, { ...J.tras[1], off: 0, knee: 1, limp: true }],
  crown: (J) => ({ joint: J.coroa, head: J.cabeca, up: [0, 40, 360], min: 320 }),
  points: (J) => ({ head: J.cabeca, jaw: J.mandibula, core: J.torso, root: J.pelve, chest: J.torso, crest: J.crista }),
  blob: [1.2, 2],
  pose(h) {
    const { J, rot, root, s, now, t, act, windup, k, sp } = h;
    const br = Math.sin(now * 1.8);
    rot(J.torso, -0.02 * br); rot(J.pescoco, 0.02 * br); rot(J.cabeca, 0.04 * Math.sin(now * 0.9), 0, 0.09 * Math.sin(now * 0.45));
    rot(J.mandibula, 0.12 + 0.05 * Math.max(0, br));
    J.cauda.forEach((c, i) => rot(c, 0.03 * Math.sin(now * 1.4 + i), 0, 0.14 * Math.sin(now * 2.2 - i * 0.6)));
    h.limp = h.broken('pernas');
    if (sp > 0.6 && !s.dn && !s.lp) {
      const run = sp > 8, T = Math.max(0.5, Math.min(1.4, 1.6 - sp * 0.09)) * (h.limp ? 1.2 : 1);
      const ph = h.gait(T, Math.min(run ? 560 : 420, sp * 100 * 0.5 * T), run ? 120 : 85), w = Math.sin(ph * Math.PI * 2);
      root.z -= (run ? 30 : 16) * Math.abs(Math.sin(ph * Math.PI * 4)); rot(J.torso, run ? 0.05 * Math.sin(ph * Math.PI * 4) : 0, 0, w * 0.05); rot(J.pelve, 0, 0, -w * 0.05);
      rot(J.pescoco, run ? 0.12 : 0.04); rot(J.cabeca, run ? -0.1 : -0.03);
      J.cauda.forEach((c, i) => rot(c, run ? -0.08 : 0, 0, 0.1 * Math.sin(ph * Math.PI * 2 - i * 0.6)));
    }
    const pre = k(0, windup);
    if (act === 'bite') {
      const hit = k(windup - 0.07, windup + 0.05), rec = k(windup + 0.15, windup + 0.5), u = pre * (1 - hit), v = hit * (1 - rec);
      rot(J.pescoco, -0.2 * u + 0.35 * v); rot(J.cabeca, -0.15 * u + 0.15 * v); rot(J.mandibula, 0.7 * u + 0.1 * v); root.y += 40 * u - 110 * v; rot(J.torso, 0.06 * v);
    }
    if (act === 'claw') { // garra lunar com a pata direita
      const L = J.frente[-1]; h.free.push(L.coxa);
      const hit = k(windup - 0.07, windup + 0.05), rec = k(windup + 0.15, windup + 0.5), u = pre * (1 - hit), v = hit * (1 - rec);
      rot(L.coxa, -1.5 * u - 0.4 * v, 0, -0.3 * u + 0.4 * v); rot(L.canela, -0.6 * u); rot(L.pe, 0.4 * u);
      rot(J.torso, -0.1 * u + 0.1 * v, 0, -0.18 * u + 0.25 * v); root.y -= 50 * v; root.ry += 0.06 * u;
    }
    if (act === 'tail') {
      const hit = k(windup - 0.08, windup + 0.1), rec = k(windup + 0.3, windup + 0.75), u = pre * (1 - hit), v = hit * (1 - rec);
      J.cauda.forEach((c, i) => rot(c, 0, 0, (0.3 * u - 0.5 * v) * (0.7 + i * 0.25))); root.rz += -0.35 * u + 0.55 * v; rot(J.pescoco, 0, 0, 0.2 * u - 0.2 * v);
    }
    let glow = 0;
    if (act === 'roar' || act === 'howl') { // uivo: senta nas patas de trás e uiva para a lua
      const howl = act === 'howl', blast = k(windup - 0.1, windup + 0.05), rec = k(windup + (howl ? 1 : 0.6), windup + (howl ? 1.5 : 1.1)), up = pre * (1 - rec), sh = blast * (1 - rec);
      if (howl) { root.rx -= 0.3 * up; root.z -= 40 * up; root.y += 40 * up; for (const a of [-1, 1]) { h.free.push(J.frente[a].coxa); rot(J.frente[a].coxa, 0.3 * up); } }
      rot(J.pescoco, -(howl ? 0.7 : 0.3) * up); rot(J.cabeca, -(howl ? 0.45 : 0.2) * up, 0.03 * Math.sin(now * 40) * sh); rot(J.mandibula, 0.3 * pre + 0.45 * sh);
      J.cauda.forEach((c) => rot(c, -0.08 * up)); glow = howl ? up : 0;
    }
    h.glow = glow;
    if (act === 'leap' || s.lp) { // bote: agacha, salta com as patas da frente esticadas
      const air = s.lp ? 1 : 0, crouch = pre * (1 - k(windup - 0.05, windup + 0.05));
      root.z -= 70 * crouch; rot(J.torso, 0.1 * crouch); rot(J.pescoco, 0.15 * crouch);
      if (air) { h.noIK = true; root.rx -= 0.15; for (const a of [-1, 1]) { rot(J.frente[a].coxa, -1.1); rot(J.frente[a].canela, 0.3); rot(J.tras[a].coxa, 0.9); rot(J.tras[a].canela, 0.5); } rot(J.mandibula, 0.6); J.cauda.forEach((c) => rot(c, -0.1)); }
    }
    if (s.ca && s.ca[0] === 'shake') { root.ry += Math.sin(now * 38) * 0.09; J.cauda.forEach((c, i) => rot(c, 0, 0, Math.sin(now * 34 + i) * 0.14)); }
    if (h.hurt) { rot(J.pescoco, -0.14 * h.hurt); rot(J.cabeca, -0.1 * h.hurt, 0.08 * h.hurt); }
    if (s.st && !s.dn) { rot(J.pescoco, 0.45, 0, 0.12 * Math.sin(now * 2.8)); rot(J.cabeca, 0.3, 0.2 * Math.sin(now * 2.2)); root.z -= 50; }
    if (s.dn) { const d = h.down; root.ry += d * 1.4; root.z -= d * 140; rot(J.pescoco, d * 0.3, 0, d * 0.3); rot(J.mandibula, d * 0.4); }
    if (h.broken('cabeca')) rot(J.mandibula, 0.35 + 0.05 * Math.sin(now * 3), 0.1);
  },
  finish(h, v) {
    const { J, s, now } = h;
    if (h.broken('crista')) v.hide(J.crista); else v.m[J.crista.id * 16 + 15] = 1 + 1.6 * (h.glow || 0) + 0.15 * Math.sin(now * 2);
    if (h.broken('cauda')) { v.hide(J.cauda[2]); v.hide(J.cauda[3]); } else v.hide(J.toco);
    if (h.broken('cabeca')) v.dim([J.cabeca, J.mandibula]);
    if (h.broken('pernas')) v.dim([...[-1, 1].flatMap((a) => [J.frente[a].coxa, J.frente[a].canela, J.tras[a].coxa, J.tras[a].canela])]);
    if (s.c == null) v.hide(J.brilho);
    if (s.st) v.m[J.cabeca.id * 16 + 15] *= 0.5 + 0.5 * Math.sin(now * 9);
  },
};
export class LoboView extends LabView {
  constructor(scene, type = 'lobo', opts = {}) { super(scene, type, opts, SPEC); }
}

// Tirano Ancestral: malha paramétrica facetada e animação procedural no estilo do Gorila Vulcânico do
// "Laboratório de movimento V10" (kit em render/labkit.js).
import { LabView, lazyLib, mat, sub, add, mul, env } from './labkit.js';

function construir(b) {
  const { juntas, junta, at, box, cristal, panel, entre, segmento, casca } = b;
  // ---------------------------------------------------------------- paleta (referência: Tirano verde de pedra)
  const verde = ['3F7C36', '4F9442', '64AA4E', '316430', '7ABF5C', '2A522A'].map((h, i) => mat(h, 0.08, 0.72));
  const [musgo, folha, broto, sombraV, claro, abismo] = verde;
  const creme = mat('E6D3A2', 0.04, 0.6), creme2 = mat('D3BC86', 0.04, 0.62), osso = mat('FFF0CF', 0.05, 0.45);
  const ouro = mat('FFBC19', 0.53, 0.36, 0.55), ouroVivo = mat('FFD24A', 0.4, 0.4, 1.1), espinho = mat('FFC21A', 0.45, 0.38, 0.75);
  const veio = mat('FFB01A', 0.04, 0.5, 1.6), brasa = mat('FF8A10', 0.04, 0.5, 1.35);
  const olho = mat('FFC21E', 0, 0.4, 1.9), breu = mat('150F18', 0, 0.8), gengiva = mat('5A1922', 0, 0.6), lingua = mat('C8402E', 0, 0.5);
  const gema = mat('FFA800', 0.2, 0.3, 1.5);

  // ---------------------------------------------------------------- esqueleto em repouso (cm)
  const pelve = junta('T • pelve', [0, 0, 520]);
  const torso = junta('T • tórax', [0, -230, 610], pelve);
  const pescoco = junta('T • pescoço', [0, -390, 740], torso);
  const cabeca = junta('T • cabeça', [0, -470, 880], pescoco);
  const mandibula = junta('T • mandíbula', [0, -500, 820], cabeca);
  const cauda = [];
  const caudaPos = [[0, 150, 545], [0, 330, 540], [0, 500, 528], [0, 660, 522], [0, 800, 530], [0, 920, 560]];
  caudaPos.forEach((p, i) => cauda.push(junta('T • cauda ' + i, p, i ? cauda[i - 1] : pelve)));
  for (let i = juntas.length; i < 14; i++) junta('T • vazia ' + i, [0, 0, 0]); // pula 11–13 (cachecol)
  const perna = {}, braco = {};
  for (const s of [-1, 1]) {
    const coxa = junta('T • coxa ' + s, [s * 175, 30, 470], pelve);
    const canela = junta('T • canela ' + s, [s * 195, -95, 285], coxa);
    const pe = junta('T • pé ' + s, [s * 200, 55, 100], canela);
    perna[s] = { coxa, canela, pe };
    const ombro = junta('T • braço ' + s, [s * 120, -345, 610], torso);
    const mao = junta('T • antebraço ' + s, [s * 140, -415, 525], ombro);
    braco[s] = { ombro, mao };
  }
  const coroa = junta('T • coroa', [0, 0, 0]); coroa.float = true;
  const toco = junta('T • toco da cauda', caudaPos[2], cauda[2]);
  const brilho = junta('T • brilho da posse', [0, -470, 880], cabeca);

  // ---------------------------------------------------------------- pelve e ventre
  at(pelve);
  casca([0, 175, 545], [0, -1, 0.06], [[0, 250, 255, 70, 0, 0], [120, 312, 318, 80, 0, -8], [250, 318, 330, 82, 0, -14], [350, 284, 312, 74, 0, -6]], [musgo, folha, musgo, sombraV], 32, 4, brasa);
  for (const s of [-1, 1]) {
    for (let i = 0; i < 3; i++) box([s * (128 - i * 6), 90 - i * 95, 610 - i * 6], [120, 150, 120], verde[(i + 1) % 4], 30, [8, s * 18, s * 6]);
    box([s * 150, 10, 470], [140, 190, 210], folha, 44, [0, s * 14, 0]);
    entre([s * 120, 120, 640], [s * 150, -150, 600], 28, veio);
    entre([s * 150, -150, 600], [s * 120, -260, 520], 24, brasa);
  }
  segmento([0, 130, 410], [0, -1, 0.12], [[0, 230, 110, 32, 0, 0], [220, 286, 124, 36, 0, -6], [360, 250, 100, 30, 0, -4]], creme, 20);
  for (let i = 0; i < 4; i++) cristal([0, 140 - i * 80, 672 - i * 4], 104 - i * 6, 92, 200 - i * 12, espinho, [-10, 0, 0]);
  // ---------------------------------------------------------------- tórax, gema e bracinhos
  at(torso);
  casca([0, -120, 560], [0, -0.82, 0.57], [[0, 300, 320, 78, 0, 0], [150, 288, 300, 74, 0, 6], [260, 236, 250, 60, 0, 10], [330, 190, 210, 50, 0, 6]], [folha, musgo, broto], 32, 3, brasa);
  segmento([0, -190, 450], [0, -0.7, 0.71], [[0, 262, 120, 36, 0, 0], [180, 250, 120, 34, 0, 0], [320, 176, 92, 26, 0, 0]], creme2, 20);
  for (let i = 0; i < 5; i++) box([0, -232 - i * 44, 470 + i * 52], [236 - i * 16, 46, 58], i % 2 ? creme : creme2, 12, [-44, 0, 0]);
  for (const s of [-1, 1]) {
    for (let i = 0; i < 3; i++) box([s * (118 - i * 12), -180 - i * 70, 640 + i * 54], [110, 150, 140], verde[(i + 2) % 5], 32, [-28, s * 16, -s * 8]);
    entre([s * 95, -110, 680], [s * 120, -300, 720], 24, veio);
    entre([s * 120, -300, 720], [s * 70, -380, 800], 20, brasa);
  }
  // gema de âmbar hexagonal no peito, com moldura de ouro
  { const hex = Array.from({ length: 6 }, (_, i) => [Math.cos(i * Math.PI / 3) * 58, Math.sin(i * Math.PI / 3) * 70 + 640]);
    panel(hex, -395, 34, gema, 8);
    for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; entre([Math.cos(a) * 80, -388, Math.sin(a) * 80 + 640], [Math.cos(a + Math.PI / 3) * 80, -388, Math.sin(a + Math.PI / 3) * 80 + 640], 22, ouro, 4, 26); }
    for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + Math.PI / 4; cristal([Math.cos(a) * 98, -384, Math.sin(a) * 98 + 640], 30, 26, 48, ouro, [0, Math.sin(a) * 60, -Math.cos(a) * 60]); }
  }
  for (let i = 0; i < 3; i++) cristal([0, -60 - i * 95, 700 + i * 58], 108 - i * 8, 96, 220 - i * 14, espinho, [-24 - i * 6, 0, 0]);
  for (const s of [-1, 1]) {
    at(braco[s].ombro);
    segmento([s * 120, -345, 610], [0, -0.45, -0.89], [[-20, 112, 118, 30], [60, 100, 104, 26], [104, 84, 88, 22]], broto, 20);
    box([s * 128, -352, 612], [120, 120, 96], sombraV, 26, [0, s * 12, 0]);
    at(braco[s].mao);
    segmento([s * 140, -415, 525], [0, -0.92, -0.38], [[-10, 92, 92, 24], [70, 84, 80, 22], [104, 74, 70, 18]], folha, 16);
    for (const k of [-1, 0, 1]) cristal([s * 140 + k * 26, -508, 482], 30, 34, 62, osso, [150, -k * 14, 0]);
  }
  // ---------------------------------------------------------------- pescoço
  at(pescoco);
  casca([0, -360, 700], [0, -0.55, 0.83], [[0, 210, 220, 56], [110, 196, 206, 52], [200, 184, 196, 48]], [musgo, folha], 26, 2, brasa);
  segmento([0, -400, 660], [0, -0.55, 0.83], [[0, 140, 60, 20], [190, 130, 56, 18]], creme, 14);
  for (let i = 0; i < 3; i++) cristal([0, -330 - i * 40, 800 + i * 60], 96, 84, 180 - i * 10, espinho, [-36, 0, 0]);
  for (const s of [-1, 1]) { box([s * 92, -400, 770], [60, 150, 130], verde[s > 0 ? 2 : 4], 22, [-30, s * 14, 0]); entre([s * 80, -360, 730], [s * 70, -450, 860], 19, veio); }
  // ---------------------------------------------------------------- cabeça (crânio, olhos, dentes de cima)
  at(cabeca);
  segmento([0, -420, 905], [0, -1, -0.06], [[-20, 236, 250, 62, 0, 0], [90, 280, 282, 72, 0, 8], [210, 256, 236, 64, 0, -2], [320, 210, 190, 52, 0, -14], [386, 172, 150, 42, 0, -22]], folha, 36);
  // focinho e mandíbula superior creme
  segmento([0, -500, 826], [0, -1, -0.1], [[0, 246, 84, 26], [210, 214, 78, 24], [316, 160, 62, 20]], creme, 16);
  for (const s of [-1, 1]) {
    // placas da face e sobrancelha pesada
    box([s * 100, -560, 950], [70, 140, 70], musgo, 20, [12, s * 16, s * 8]);
    box([s * 112, -470, 925], [60, 130, 120], sombraV, 22, [0, s * 20, 0]);
    box([s * 96, -660, 900], [60, 120, 70], broto, 18, [16, s * 10, 0]);
    cristal([s * 108, -500, 990], 56, 60, 90, ouro, [-30, s * 34, 0]);
    // olho aceso com órbita escura
    panel([[s * 62, 968], [s * 136, 984], [s * 144, 936], [s * 78, 924]], -560, 26, breu, 6);
    panel([[s * 74, 962], [s * 130, 974], [s * 134, 942], [s * 86, 932]], -574, 14, olho, 3);
    entre([s * 112, -470, 880], [s * 104, -560, 900], 17, veio);
    entre([s * 118, -620, 870], [s * 90, -700, 860], 15, brasa);
    // dentes de cima
    for (let i = 0; i < 6; i++) cristal([s * (96 - i * 7), -540 - i * 46, 800], 30, 32, 74 - i * 5, osso, [180, s * 6, 0]);
  }
  for (const s of [-1, 1]) { entre([s * 60, -440, 1046], [s * 90, -560, 1030], 16, veio); entre([s * 90, -560, 1030], [s * 50, -660, 1000], 14, brasa); entre([s * 140, -440, 930], [s * 138, -540, 960], 14, veio); }
  box([0, -790, 838], [110, 40, 60], creme2, 14);
  box([0, -560, 812], [200, 260, 26], gengiva, 8);
  for (const s of [-1, 1]) box([s * 26, -790, 870], [20, 18, 14], breu, 4); // narinas
  // ---------------------------------------------------------------- mandíbula
  at(mandibula);
  segmento([0, -460, 796], [0, -1, -0.12], [[0, 236, 120, 32], [180, 214, 112, 30], [306, 160, 86, 24]], creme2, 18);
  segmento([0, -470, 752], [0, -1, -0.1], [[0, 214, 64, 20], [260, 150, 56, 16]], musgo, 14);
  box([0, -590, 846], [176, 250, 22], gengiva, 6);
  box([0, -590, 856], [104, 190, 16], lingua, 6);
  for (const s of [-1, 1]) for (let i = 0; i < 5; i++) cristal([s * (84 - i * 7), -540 - i * 48, 840], 28, 30, 64 - i * 5, osso, [0, s * 6, 0]);
  for (const s of [-1, 1]) entre([s * 80, -500, 760], [s * 60, -680, 740], 15, veio);
  // ---------------------------------------------------------------- cauda (seis segmentos que afinam e sobem na ponta)
  const largura = [240, 200, 160, 124, 92, 64];
  cauda.forEach((j, i) => {
    at(j); const a = caudaPos[i], b = caudaPos[i + 1] || [0, 1010, 610]; const w = largura[i], w2 = largura[i + 1] || 40;
    const dir = sub(b, a), L = Math.hypot(...dir);
    casca(a, dir, [[-10, w, w * 1.02, w * 0.26], [L * 0.5, (w + w2) * 0.53, (w + w2) * 0.52, w * 0.24], [L + 14, w2 * 1.05, w2 * 1.03, w2 * 0.26]], [verde[i % 2 ? 1 : 0], verde[i % 2 ? 0 : 3]], Math.min(26, w * 0.16), 2, i % 2 ? brasa : veio, Math.max(4, w * 0.05));
    segmento(add(a, [0, 0, -w * 0.32]), dir, [[0, w * 0.6, w * 0.24, w * 0.08], [L, w2 * 0.6, w2 * 0.22, w2 * 0.07]], creme, 8);
    for (const s of [-1, 1]) { box(add(mul(add(a, b), 0.5), [s * w * 0.38, 0, w * 0.12]), [w * 0.32, L * 0.5, w * 0.42], verde[(i + (s > 0 ? 2 : 3)) % 6], w * 0.08, [0, s * 14, 0]); entre(add(a, [s * w * 0.42, 0, w * 0.1]), add(b, [s * w2 * 0.42, 0, w2 * 0.1]), Math.max(12, w * 0.11), i % 2 ? brasa : veio); }
    cristal(add(mul(add(a, b), 0.5), [0, 0, w * 0.44]), w * 0.52, w * 0.44, w * 0.95, espinho, [24, 0, 0]);
  });
  // toco que aparece quando a cauda é cortada (lava exposta)
  at(toco); box([0, caudaPos[3][1] - 18, caudaPos[3][2]], [150, 30, 150], brasa, 16); box([0, caudaPos[3][1] - 8, caudaPos[3][2]], [96, 30, 96], veio, 10);
  // ---------------------------------------------------------------- pernas (coxa grossa, canela, pé com três garras)
  for (const s of [-1, 1]) {
    const { coxa, canela, pe } = perna[s];
    at(coxa);
    casca(coxa.pos, sub(canela.pos, coxa.pos), [[-60, 210, 250, 60], [70, 236, 268, 64], [180, 170, 196, 48], [214, 130, 150, 36]], [folha, musgo, broto], 28, 3, brasa);
    for (let i = 0; i < 3; i++) box(add(coxa.pos, [s * 70, -40 - i * 30, -40 - i * 55]), [100, 140, 120], verde[(i + 3) % 6], 28, [10, s * 20, 0]);
    entre(add(coxa.pos, [s * 100, -60, 20]), add(canela.pos, [s * 70, -40, 30]), 22, veio);
    at(canela);
    casca(canela.pos, sub(pe.pos, canela.pos), [[-30, 140, 150, 40], [100, 120, 120, 32], [200, 96, 100, 26]], [musgo, folha], 20, 2, brasa);
    box(add(canela.pos, [0, -20, -10]), [130, 120, 110], sombraV, 28);
    entre(add(canela.pos, [s * 56, -30, -20]), add(pe.pos, [s * 40, -20, 30]), 19, brasa);
    at(pe);
    const dedos = [0, -1, 1];
    segmento(pe.pos, [0, -0.6, -0.8], [[-20, 104, 100, 28], [80, 96, 86, 24], [110, 110, 70, 22]], folha, 20);
    for (const k of dedos) {
      const base = add(pe.pos, [k * 44, -70, -72]), ponta = add(base, [k * 26, -96, -12]);
      segmento(base, sub(ponta, base), [[0, 46, 46, 12], [70, 40, 38, 10]], broto, 10);
      cristal(ponta, 30, 34, 52, osso, [100, 0, k * 10]);
    }
    cristal(add(pe.pos, [0, 50, -60]), 26, 28, 44, osso, [-110, 0, 0]);
  }
  // ---------------------------------------------------------------- coroa flutuante (auréola como na referência)
  at(coroa);
  b.coroa(ouro, ouroVivo);
  // brilho extra nos olhos quando um jogador controla a criatura
  at(brilho);
  for (const s of [-1, 1]) panel([[s * 76, 950], [s * 124, 960], [s * 126, 926], [s * 84, 920]], -580, 8, mat('6AF4FF', 0, 0.3, 1.9), 2);
  return { pelve, torso, pescoco, cabeca, mandibula, cauda, perna, braco, coroa, toco, brilho };
}

const lib = lazyLib(construir, [0, 5, 0], 12);
export function preloadTirano() { lib(); }

const SPEC = {
  lib, modelH: 10.0,
  actLen: { bite: 0.5, spin: 0.75, roar: 1.15, shake: 0.5, punchR: 0.5 },
  legs: (J) => [-1, 1].map((s) => ({ ...J.perna[s], off: s > 0 ? 0.5 : 0, knee: -1, limp: s > 0 })),
  crown: (J) => ({ joint: J.coroa, head: J.cabeca, up: [0, -60, 190] }),
  points: (J) => ({ head: J.cabeca, jaw: J.mandibula, tail: J.cauda[4], root: J.pelve, core: J.torso, chest: J.torso }),
  blob: [1, 1.6],
  pose(h) {
    const { J, rot, root, s, now, t, act, windup, k, sp } = h;
    const br = Math.sin(now * 1.7);
    // respiração, cauda viva e cabeça atenta
    rot(J.torso, -0.03 * br); rot(J.pescoco, 0.02 * br); rot(J.cabeca, 0.03 * Math.sin(now * 0.9), 0, 0.08 * Math.sin(now * 0.43));
    J.cauda.forEach((c, i) => rot(c, 0.015 * Math.sin(now * 1.3 + i * 0.6), 0, 0.07 * Math.sin(now * 1.1 - i * 0.55) * (0.5 + i * 0.2)));
    rot(J.mandibula, 0.13 + 0.05 * Math.max(0, br));
    for (const s2 of [-1, 1]) { rot(J.braco[s2].ombro, 0.12 + 0.06 * Math.sin(now * 2.1 + s2)); rot(J.braco[s2].mao, -0.2 + 0.08 * Math.sin(now * 2.6 + s2)); }
    // ---- passada (pés plantados por cinemática inversa)
    const limp = h.broken('pernas'); h.limp = limp;
    if (sp > 0.6 && !s.dn) {
      const run = sp > 9;
      const T = Math.max(0.9, Math.min(2.1, 2.3 - sp * 0.12)) * (limp ? 1.25 : 1);
      const ph = h.gait(T, Math.min(run ? 820 : 640, sp * 100 * 0.62 * T), run ? 150 : 105);
      const bob = Math.abs(Math.sin(ph * Math.PI * 2));
      root.z -= (run ? 34 : 22) * (1 - bob); root.ry += Math.sin(ph * Math.PI * 2) * 0.035;
      rot(J.pelve, run ? 0.1 : 0.04);
      rot(J.pescoco, run ? 0.08 : 0.03); rot(J.cabeca, -(run ? 0.12 : 0.05) + 0.04 * Math.sin(ph * Math.PI * 4));
      J.cauda.forEach((c, i) => rot(c, run ? -0.035 : -0.01, 0, -0.09 * Math.sin(ph * Math.PI * 2 - i * 0.5)));
      if (limp) { root.ry += 0.08 * Math.max(0, Math.sin(ph * Math.PI * 2)); root.z -= 26 * Math.max(0, Math.sin(ph * Math.PI * 2)); }
    }
    // ---- golpes (antecipação → impacto no fim da preparação → recuperação)
    if (act === 'bite') {
      const devour = h.kind === 'devour';
      const pre = k(0, windup), hit = k(windup - 0.08, windup + 0.05), rec = k(windup + 0.15, windup + (devour ? 0.85 : 0.5));
      const big = devour ? 1.5 : 1;
      const lean = (pre * (1 - hit) * -0.25 + hit * (1 - rec) * 0.42) * big;
      rot(J.pelve, lean * 0.35); rot(J.torso, lean * 0.4); rot(J.pescoco, lean * 0.6, 0, 0); rot(J.cabeca, -pre * (1 - hit) * 0.25 * big + hit * (1 - rec) * 0.2);
      rot(J.mandibula, (pre * (1 - hit) * 0.75 + (devour ? env(t, windup + 0.15, windup + 0.3, windup + 0.45, windup + 0.6) * 0.5 : 0)) * big);
      root.y -= hit * (1 - rec) * 120 * big;
      if (devour) { const gulp = env(t, windup + 0.3, windup + 0.5, windup + 0.7, windup + 0.95); rot(J.pescoco, -gulp * 0.5); rot(J.cabeca, -gulp * 0.4); }
      J.cauda.forEach((c, i) => rot(c, -lean * 0.12, 0, 0));
    }
    if (act === 'spin') { // varrida de cauda: torce para o lado, depois gira inteiro
      const pre = k(0, windup), spin = k(windup - 0.05, windup + 0.5), rec = k(windup + 0.5, windup + 0.8);
      root.rz += -pre * (1 - spin) * 0.6 + spin * Math.PI * 2;
      J.cauda.forEach((c, i) => rot(c, -0.06 * spin * (1 - rec), 0, (pre * (1 - spin) * 0.18 - env(t, windup - 0.05, windup + 0.1, windup + 0.4, windup + 0.6) * 0.22) * (1 + i * 0.25)));
      rot(J.pelve, pre * (1 - rec) * 0.12); root.z -= pre * (1 - rec) * 50;
      rot(J.cabeca, 0, 0, pre * (1 - spin) * 0.4);
    }
    if (act === 'roar') { // empina, abre a bocarra e treme
      const pre = k(0, windup * 0.8), blast = k(windup - 0.1, windup + 0.05), rec = k(windup + 0.6, windup + 1.1);
      const up = pre * (1 - blast) * 1 + blast * (1 - rec) * 0.55, shake = blast * (1 - rec);
      rot(J.pelve, -0.16 * up); rot(J.torso, -0.22 * up); rot(J.pescoco, -0.3 * pre * (1 - blast) + 0.25 * shake, 0, 0.04 * Math.sin(now * 46) * shake);
      rot(J.cabeca, -0.2 * pre * (1 - blast) + 0.12 * shake, 0.05 * Math.sin(now * 39) * shake);
      rot(J.mandibula, 0.45 * pre * (1 - blast) + 0.85 * shake);
      for (const s2 of [-1, 1]) { rot(J.braco[s2].ombro, -0.7 * up, 0, s2 * 0.35 * up); rot(J.braco[s2].mao, -0.4 * up); }
      J.cauda.forEach((c, i) => rot(c, -0.06 * up, 0, 0.03 * Math.sin(now * 30 + i) * shake));
      root.z += 30 * pre * (1 - rec);
    }
    if (s.ca && s.ca[0] === 'shake') { root.ry += Math.sin(now * 38) * 0.09; rot(J.pelve, Math.sin(now * 31) * 0.05); J.cauda.forEach((c, i) => rot(c, 0, 0, Math.sin(now * 34 + i) * 0.12)); }
    // ---- reações
    if (h.hurt) { const q = h.hurt; rot(J.pescoco, -0.12 * q); rot(J.cabeca, -0.1 * q, 0.08 * q); rot(J.torso, -0.05 * q); }
    if (s.st && !s.dn) { rot(J.pescoco, 0.35, 0, 0.12 * Math.sin(now * 3)); rot(J.cabeca, 0.3, 0.2 * Math.sin(now * 2.2)); rot(J.mandibula, 0.3); root.ry += 0.06 * Math.sin(now * 2.6); root.z -= 40; J.cauda.forEach((c) => rot(c, 0.05)); }
    if (s.dn) { // desaba de lado
      const d = h.down;
      root.ry += d * 1.3; root.z -= d * 330; root.x += d * 120;
      rot(J.pescoco, d * 0.3, 0, d * 0.4); rot(J.cabeca, d * 0.2); rot(J.mandibula, d * 0.5);
      J.cauda.forEach((c) => rot(c, d * 0.05, 0, d * 0.12));
    }
    // ---- partes quebradas
    if (h.broken('mandibula')) rot(J.mandibula, 0.38 + 0.06 * Math.sin(now * 3.1), 0.12);
    if (h.broken('bracinhos')) for (const s2 of [-1, 1]) { rot(J.braco[s2].ombro, 0.7); rot(J.braco[s2].mao, 0.5); }
  },
  finish(h, v) {
    const { J, s, now } = h;
    if (h.broken('cauda')) { for (let i = 3; i < 6; i++) v.hide(J.cauda[i]); } else v.hide(J.toco);
    if (s.c == null) v.hide(J.brilho);
    if (h.broken('mandibula')) v.dim([J.cabeca, J.mandibula]);
    if (h.broken('bracinhos')) v.dim([J.braco[-1].ombro, J.braco[-1].mao, J.braco[1].ombro, J.braco[1].mao]);
    if (h.broken('pernas')) v.dim([J.perna[-1].coxa, J.perna[-1].canela, J.perna[1].coxa, J.perna[1].canela]);
    if (s.st) { const f = 0.5 + 0.5 * Math.sin(now * 9); v.m[J.cabeca.id * 16 + 15] *= f; }
  },
};
export class TiranoView extends LabView {
  constructor(scene, type = 'tirano', opts = {}) { super(scene, type, opts, SPEC); }
}

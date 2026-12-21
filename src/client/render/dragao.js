// Dragão Celestial, Senhor das Tempestades: serpente de escamas azuis com veios ciano, asas de penas
// brancas com ossos de ouro, chifres dourados, crina branca e gema no peito.
// Malha facetada e animação procedural no padrão do Gorila Vulcânico (kit em render/labkit.js).
import { LabView, lazyLib, mat, sub, add, mul, lerp3, env } from './labkit.js';

function construir(b) {
  const { junta, at, box, cristal, entre, segmento, casca, gema, pena } = b;
  // ---------------------------------------------------------------- paleta
  const azul = ['2F6FD8', '3B86EA', '2459B8', '4C9BF2', '1E4A9C'].map((h) => mat(h, 0.12, 0.6));
  const [a0, a1, a2, a3, a4] = azul;
  const ventre = mat('DDEBFA', 0.05, 0.55), ventre2 = mat('C4D8F0', 0.05, 0.58), branco = mat('F4F6FF', 0.04, 0.5), branco2 = mat('DCE2F4', 0.04, 0.55);
  const ouro = mat('F2B630', 0.55, 0.34, 0.5), ouroVivo = mat('FFD24A', 0.4, 0.4, 1.1);
  const ciano = mat('46F2FF', 0, 0.3, 1.9), veio = mat('2CD6FF', 0, 0.4, 1.45), penaAzul = mat('3E8FF0', 0.1, 0.45, 0.25);
  const breu = mat('0F1426', 0, 0.85), gengiva = mat('6A1E2C', 0, 0.6), lingua = mat('D04A4A', 0, 0.5);

  // ---------------------------------------------------------------- esqueleto (cm)
  const pelve = junta('D • quadril', [0, 200, 430]);
  const torso = junta('D • peito', [0, -180, 470], pelve);
  const pescoco = junta('D • pescoço', [0, -330, 540], torso);
  const cabeca = junta('D • cabeça', [0, -520, 760], pescoco);
  const mandibula = junta('D • mandíbula', [0, -560, 730], cabeca);
  const boca = junta('D • boca', [0, -790, 735], cabeca);
  const chifres = junta('D • chifres', [0, -500, 860], cabeca);
  const caudaPos = [[0, 330, 420], [0, 470, 395], [0, 610, 375], [0, 745, 380], [0, 865, 420], [0, 960, 490], [0, 1030, 585]];
  const cauda = []; caudaPos.forEach((p, i) => cauda.push(junta('D • cauda ' + i, p, i ? cauda[i - 1] : pelve)));
  const frente = {}, tras = {}, asa = {};
  for (const s of [-1, 1]) {
    const ombro = junta('D • ombro ' + s, [s * 150, -220, 390], torso);
    const cotovelo = junta('D • cotovelo ' + s, [s * 172, -190, 215], ombro);
    const pata = junta('D • pata ' + s, [s * 180, -250, 45], cotovelo);
    frente[s] = { coxa: ombro, canela: cotovelo, pe: pata };
    const coxa = junta('D • coxa ' + s, [s * 150, 230, 400], pelve);
    const joelho = junta('D • joelho ' + s, [s * 172, 170, 225], coxa);
    const pe = junta('D • pé ' + s, [s * 178, 250, 45], joelho);
    tras[s] = { coxa, canela: joelho, pe };
    const raiz = junta('D • asa ' + s, [s * 120, -110, 600], torso);
    const meio = junta('D • asa meio ' + s, [s * 440, -70, 790], raiz);
    const mao = junta('D • asa ponta ' + s, [s * 730, -20, 900], meio);
    asa[s] = { raiz, meio, mao };
  }
  const coroa = junta('D • coroa', [0, 0, 0]); coroa.float = true;
  const toco = junta('D • toco da cauda', caudaPos[3], cauda[3]);
  const brilho = junta('D • brilho da posse', [0, -520, 760], cabeca);

  // ---------------------------------------------------------------- corpo de serpente
  at(pelve);
  casca([0, 320, 425], [0, -1, 0.04], [[0, 230, 220, 58], [190, 268, 252, 66], [300, 278, 262, 70]], [a0, a1], 26, 2, veio);
  segmento([0, 320, 330], [0, -1, 0.06], [[0, 150, 70, 22], [300, 190, 80, 24]], ventre, 14);
  for (const s of [-1, 1]) { box([s * 140, 230, 420], [90, 200, 170], a2, 28, [0, s * 10, 0]); entre([s * 132, 330, 450], [s * 140, 40, 470], 20, ouro, 4, 26); }
  for (let i = 0; i < 3; i++) cristal([0, 300 - i * 110, 555], 70, 62, 110, ouro, [-28, 0, 0]);
  at(torso);
  casca([0, 30, 438], [0, -1, 0.1], [[0, 278, 262, 70], [170, 292, 282, 74], [310, 250, 250, 64]], [a1, a3, a0], 28, 3, veio);
  segmento([0, 30, 335], [0, -1, 0.14], [[0, 190, 80, 24], [300, 170, 74, 22]], ventre2, 14);
  for (let i = 0; i < 4; i++) box([0, -40 - i * 70, 322 + i * 12], [150 - i * 10, 50, 40], i % 2 ? ventre : ventre2, 10, [-10, 0, 0]);
  for (const s of [-1, 1]) { box([s * 140, -140, 470], [90, 220, 180], a4, 28, [0, s * 10, 0]); entre([s * 140, 40, 470], [s * 120, -270, 520], 20, ouro, 4, 26); }
  for (let i = 0; i < 3; i++) cristal([0, -10 - i * 100, 580 + i * 10], 70, 62, 110, ouro, [-28, 0, 0]);
  gema(0, -330, 440, 54, ciano, ouro, Math.PI / 2);
  // ---------------------------------------------------------------- pescoço com crina
  at(pescoco);
  const dirP = sub(cabeca.pos, pescoco.pos);
  casca([0, -300, 520], dirP, [[0, 200, 190, 50], [150, 180, 172, 46], [270, 160, 156, 42]], [a3, a1], 24, 2, veio);
  segmento([0, -330, 470], dirP, [[0, 120, 60, 18], [250, 110, 54, 16]], ventre, 12);
  for (let i = 0; i < 4; i++) { const u = i / 3, p = lerp3([0, -300, 600], [0, -470, 820], u); for (const s of [-1, 1]) cristal(add(p, [s * 70, 20, 0]), 74, 60, 150 - i * 12, i % 2 ? branco2 : branco, [-62, s * 40, 0]); cristal(add(p, [0, 30, 20]), 70, 60, 140, branco, [-70, 0, 0]); }
  // ---------------------------------------------------------------- cabeça
  at(cabeca);
  segmento([0, -470, 800], [0, -1, -0.12], [[-40, 176, 166, 46], [70, 196, 176, 50], [190, 156, 126, 38], [290, 122, 92, 28]], a1, 30);
  segmento([0, -560, 760], [0, -1, -0.05], [[0, 150, 56, 18], [220, 116, 46, 14]], ventre2, 12); // céu da boca
  box([0, -640, 745], [120, 200, 20], gengiva, 6);
  for (const s of [-1, 1]) {
    box([s * 70, -590, 868], [70, 150, 40], a3, 14, [10, s * 10, s * 8]); // sobrancelha
    box([s * 84, -602, 834], [22, 74, 34], ciano, 4, [0, 0, s * 24]); // olho
    box([s * 80, -600, 834], [18, 92, 48], breu, 5, [0, 0, s * 24]);
    box([s * 92, -510, 800], [40, 120, 120], a2, 16, [0, s * 12, 0]);
    for (let i = 0; i < 5; i++) cristal([s * (62 - i * 5), -600 - i * 38, 742], 22, 24, 54 - i * 4, branco, [180, s * 6, 0]); // dentes de cima
    // bigodes dourados
    entre([s * 55, -760, 770], [s * 150, -700, 712], 12, ouro, 3); entre([s * 150, -700, 712], [s * 250, -600, 690], 10, ouro, 3); cristal([s * 250, -600, 690], 16, 16, 40, ouroVivo, [-60, s * 60, 0]);
    // crina branca atrás da cabeça
    for (let i = 0; i < 4; i++) cristal([s * (70 + i * 14), -470 + i * 30, 880 - i * 50], 70, 60, 160 - i * 14, i % 2 ? branco2 : branco, [-70 + i * 6, s * (40 + i * 10), 0]);
  }
  for (const s of [-1, 1]) box([s * 26, -778, 790], [18, 16, 14], breu, 4); // narinas
  cristal([0, -470, 890], 80, 70, 150, branco, [-70, 0, 0]);
  at(chifres);
  for (const s of [-1, 1]) {
    const p1 = [s * 60, -500, 870], p2 = [s * 100, -420, 950], p3 = [s * 120, -330, 1035];
    entre(p1, p2, 30, ouro, 5); entre(p2, p3, 24, ouro, 5); cristal(p3, 30, 30, 80, ouroVivo, [-40, s * 10, 0]);
    entre(p2, [s * 170, -450, 1020], 18, ouro, 4); cristal([s * 170, -450, 1020], 22, 22, 60, ouroVivo, [-20, s * 30, 0]);
    entre([s * 112, -370, 995], [s * 190, -340, 1060], 14, ouro, 4);
  }
  // ---------------------------------------------------------------- mandíbula e barba
  at(mandibula);
  segmento([0, -540, 718], [0, -1, -0.06], [[0, 150, 66, 20], [230, 110, 50, 16]], a0, 14);
  box([0, -640, 738], [100, 190, 14], lingua, 5);
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) cristal([s * (54 - i * 5), -600 - i * 40, 740], 20, 22, 46 - i * 4, branco, [0, s * 6, 0]);
  for (let i = 0; i < 4; i++) cristal([(i - 1.5) * 34, -560 - i * 16, 690], 40, 40, 120 - i * 10, i % 2 ? branco2 : branco, [-150, 0, 0]);
  // ---------------------------------------------------------------- cauda com tufo branco
  const larg = [250, 214, 180, 150, 124, 100, 80];
  cauda.forEach((j, i) => {
    at(j); const a = caudaPos[i], c = caudaPos[i + 1] || [0, 1060, 690], w = larg[i], w2 = larg[i + 1] || 60;
    const dir = sub(c, a), L = Math.hypot(...dir);
    casca(a, dir, [[-10, w, w * 0.96, w * 0.26], [L * 0.5, (w + w2) * 0.52, (w + w2) * 0.5, w * 0.24], [L + 12, w2 * 1.04, w2, w2 * 0.26]], [i % 2 ? a1 : a0, i % 2 ? a3 : a2], Math.min(24, w * 0.16), 2, veio, Math.max(4, w * 0.05));
    segmento(add(a, [0, 0, -w * 0.36]), dir, [[0, w * 0.58, w * 0.22, w * 0.07], [L, w2 * 0.58, w2 * 0.2, w2 * 0.06]], ventre, 8);
    for (const s of [-1, 1]) entre(add(a, [s * w * 0.46, 0, w * 0.05]), add(c, [s * w2 * 0.46, 0, w2 * 0.05]), Math.max(10, w * 0.08), ouro, 3);
    cristal(add(mul(add(a, c), 0.5), [0, 0, w * 0.42]), w * 0.36, w * 0.3, w * 0.55, ouro, [-24, 0, 0]);
  });
  at(cauda[6]);
  for (let i = 0; i < 9; i++) { const a = (i - 4) * 0.36; cristal([Math.sin(a) * 40, 1060, 690 + Math.cos(a) * 20], 60, 50, 220 - Math.abs(i - 4) * 24, i % 2 ? branco2 : branco, [-70 + Math.cos(a) * 40, Math.sin(a) * 60, 0]); }
  at(toco); box([0, caudaPos[4][1] - 20, caudaPos[4][2]], [120, 26, 120], veio, 12);
  // ---------------------------------------------------------------- patas com garras de ouro
  const pataMk = (L, sz) => {
    const { coxa, canela, pe } = L, s = Math.sign(coxa.pos[0]);
    at(coxa);
    box(coxa.pos, [150 * sz, 180 * sz, 160 * sz], a2, 34);
    casca(coxa.pos, sub(canela.pos, coxa.pos), [[-20, 130 * sz, 140 * sz, 34], [120, 120 * sz, 126 * sz, 30], [190, 100 * sz, 106 * sz, 26]], [a1, a3], 20, 2, veio);
    at(canela);
    const dir = sub(pe.pos, canela.pos);
    segmento(canela.pos, dir, [[-20, 104 * sz, 104 * sz, 26], [150, 86 * sz, 86 * sz, 22], [180, 90 * sz, 90 * sz, 22]], a0, 16);
    segmento(canela.pos, dir, [[110, 112 * sz, 112 * sz, 26], [140, 112 * sz, 112 * sz, 26]], ouro, 6);
    at(pe);
    box(add(pe.pos, [0, -30, 0]), [130, 160, 80], a3, 26);
    for (const k of [-1, 0, 1]) cristal(add(pe.pos, [k * 40, -110, -10]), 30, 34, 70, ouro, [100, k * 10, 0]);
    cristal(add(pe.pos, [s * 60, 40, 0]), 24, 26, 50, ouro, [-110, 0, 0]);
  };
  for (const s of [-1, 1]) { pataMk(frente[s], 1); pataMk(tras[s], 1.1); }
  // ---------------------------------------------------------------- asas de penas brancas
  for (const s of [-1, 1]) {
    const { raiz, meio, mao } = asa[s];
    const X = (x) => s * x; // posições do lado
    at(raiz);
    box(raiz.pos, [120, 120, 120], a3, 30);
    entre(raiz.pos, meio.pos, 44, ouro, 8);
    for (let i = 0; i < 4; i++) { const u = 0.15 + i * 0.25, p = lerp3(raiz.pos, meio.pos, u); pena([p[0], p[2]], [p[0] + X(40 + i * 30), p[2] - 230 - i * 20], 90, p[1] + 14, i % 2 ? branco2 : branco, veio); }
    at(meio);
    entre(meio.pos, mao.pos, 36, ouro, 7); box(meio.pos, [70, 70, 70], ouroVivo, 12, [45, 45, 0]);
    for (let i = 0; i < 5; i++) { const u = i / 4, p = lerp3(meio.pos, mao.pos, u); pena([p[0], p[2]], [p[0] + X(60 + i * 40), p[2] - 330 - i * 10], 100, p[1] + 10, penaAzul, veio); pena([p[0] + X(10), p[2] + 10], [p[0] + X(30 + i * 30), p[2] - 200], 80, p[1] - 8, branco2); }
    at(mao);
    entre(mao.pos, add(mao.pos, [X(160), 10, 40]), 26, ouro, 6); cristal(add(mao.pos, [X(160), 10, 40]), 30, 30, 80, ouroVivo, [0, s * 70, 0]);
    for (let i = 0; i < 6; i++) { const a = (i / 5) * 1.25, tip = [mao.pos[0] + X(Math.sin(a + 0.25) * 420), mao.pos[2] + Math.cos(a + 0.25) * 300 - 260]; pena([mao.pos[0] + X(i * 22), mao.pos[2] + 10 - i * 6], tip, 110, mao.pos[1] + 12 - i * 2, i % 2 ? branco2 : branco, veio); }
  }
  // ---------------------------------------------------------------- coroa e posse
  at(coroa); b.coroa(ouro, ouroVivo);
  at(brilho);
  for (const s of [-1, 1]) box([s * 88, -604, 834], [8, 60, 24], mat('FFF2A0', 0, 0.3, 2), 2, [0, 0, s * 24]);
  return { pelve, torso, pescoco, cabeca, mandibula, boca, chifres, cauda, frente, tras, asa, coroa, toco, brilho };
}

const lib = lazyLib(construir, [0, 5, 0], 12);
export function preloadDragao() { lib(); }

const SPEC = {
  lib, modelH: 9,
  actLen: { claw: 0.6, tail: 0.85, breath: 0.6, fly: 0.8, roar: 1.2 },
  legs: (J) => [
    { ...J.frente[-1], off: 0, knee: 1, limp: false }, { ...J.frente[1], off: 0.5, knee: 1, limp: false },
    { ...J.tras[-1], off: 0.5, knee: -1, limp: true }, { ...J.tras[1], off: 0, knee: -1, limp: true }],
  crown: (J) => ({ joint: J.coroa, head: J.cabeca, up: [0, 0, 330], min: 260 }),
  points: (J) => ({ head: J.cabeca, jaw: J.boca, core: J.torso, root: J.pelve, chest: J.torso, tail: J.cauda[5] }),
  blob: [1.2, 2.2],
  pose(h) {
    const { J, rot, root, s, now, t, act, windup, k, sp } = h;
    const br = Math.sin(now * 1.5);
    rot(J.torso, -0.02 * br); rot(J.pescoco, 0.03 * br, 0, 0.05 * Math.sin(now * 0.5)); rot(J.cabeca, 0.03 * Math.sin(now * 0.9), 0, 0.08 * Math.sin(now * 0.41));
    rot(J.mandibula, 0.08 + 0.04 * Math.max(0, br));
    J.cauda.forEach((c, i) => rot(c, 0.03 * Math.sin(now * 1.2 + i * 0.7), 0, 0.12 * Math.sin(now * 1.0 - i * 0.6) * (0.4 + i * 0.15)));
    const fly = !!s.fl && !s.dn;
    // asas: dobradas para trás no chão, batendo no ar
    const wingB = (id) => h.broken(id === 1 ? 'asaE' : 'asaD');
    for (const a of [-1, 1]) {
      const W = J.asa[a];
      if (fly) { const f = Math.sin(now * 6.2 + 0.4), g = Math.sin(now * 6.2 - 0.6); rot(W.raiz, 0.1, a * (-0.15 + 0.6 * f), a * 0.15); rot(W.meio, 0, a * (0.25 * g + 0.1), 0); rot(W.mao, 0, a * 0.2 * g, 0); }
      else { rot(W.raiz, 0.15, a * (0.55 + 0.03 * br), a * 0.85); rot(W.meio, 0, a * 0.35, a * 0.4); rot(W.mao, 0, a * 0.25, 0); }
      if (wingB(a)) { rot(W.raiz, 0.3, a * 0.6, 0); rot(W.meio, 0, a * 0.5, 0); }
    }
    if (fly) { // voo: patas recolhidas, corpo ondulando
      h.noIK = true; const f = Math.sin(now * 6.2);
      for (const a of [-1, 1]) { rot(J.frente[a].coxa, 0.9); rot(J.frente[a].canela, -1.2); rot(J.tras[a].coxa, 1.1); rot(J.tras[a].canela, 0.8); }
      J.cauda.forEach((c, i) => rot(c, 0.08 * Math.sin(now * 3 - i * 0.7), 0, 0.1 * Math.sin(now * 2 - i * 0.6)));
      root.z += 40 * f; rot(J.torso, -0.04 * f); rot(J.pescoco, 0.1); rot(J.cabeca, -0.05);
    }
    // ---- passada de quatro patas
    h.limp = h.broken('pernas');
    if (!fly && sp > 0.6 && !s.dn) {
      const T = Math.max(0.7, Math.min(1.6, 1.8 - sp * 0.1)) * (h.limp ? 1.2 : 1);
      const ph = h.gait(T, Math.min(380, sp * 100 * 0.5 * T), 80), w = Math.sin(ph * Math.PI * 2);
      root.z -= 16 * Math.abs(Math.sin(ph * Math.PI * 4)); rot(J.torso, 0, 0, w * 0.06); rot(J.pelve, 0, 0, -w * 0.06);
      J.cauda.forEach((c, i) => rot(c, 0, 0, -0.12 * Math.sin(ph * Math.PI * 2 - i * 0.6)));
    }
    const pre = k(0, windup);
    if (act === 'claw') { // patada com a garra direita
      const L = J.frente[-1]; h.free.push(L.coxa);
      const hit = k(windup - 0.08, windup + 0.05), rec = k(windup + 0.2, windup + 0.6), u = pre * (1 - hit), v = hit * (1 - rec);
      rot(L.coxa, -1.7 * u - 0.5 * v, 0, -0.3 * u + 0.4 * v); rot(L.canela, 0.9 * u - 0.2 * v); rot(L.pe, -0.6 * u);
      rot(J.torso, -0.12 * u + 0.12 * v, 0, -0.2 * u + 0.3 * v); rot(J.pescoco, 0.15 * v); root.y -= 60 * v;
    }
    if (act === 'tail') { // chicote de cauda para trás
      const hit = k(windup - 0.08, windup + 0.1), rec = k(windup + 0.3, windup + 0.8), u = pre * (1 - hit), v = hit * (1 - rec);
      J.cauda.forEach((c, i) => rot(c, -0.05 * v, 0, (0.22 * u - 0.32 * v) * (0.6 + i * 0.2)));
      root.rz += -0.3 * u + 0.45 * v; rot(J.pescoco, 0, 0, 0.2 * u - 0.2 * v);
    }
    let breath = 0;
    if (act === 'breath') breath = s.br ? 1 : t < windup + 0.1 ? pre : 0;
    if (breath) { // sopro estelar: estica o pescoço e escancara a boca
      rot(J.pescoco, (fly ? 0.45 : 0.3) * breath, 0, s.br ? 0.03 * Math.sin(now * 12) : 0); rot(J.cabeca, 0.15 * breath); rot(J.mandibula, 0.6 * breath);
      if (fly) rot(J.torso, 0.15 * breath);
    }
    if (act === 'fly') { const u = env(t, 0, 0.15, 0.3, 0.7); for (const a of [-1, 1]) rot(J.asa[a].raiz, 0, a * -0.6 * u, 0); }
    if (act === 'roar') { // empina e chama a tempestade
      const blast = k(windup - 0.1, windup + 0.05), rec = k(windup + 0.6, windup + 1.15), up = pre * (1 - rec), sh = blast * (1 - rec);
      if (!fly) { root.rx -= 0.32 * up; root.z += 60 * up; for (const a of [-1, 1]) { h.free.push(J.frente[a].coxa); rot(J.frente[a].coxa, -0.5 * up, 0, 0); rot(J.frente[a].canela, 0.8 * up); } }
      rot(J.pescoco, -0.35 * up); rot(J.cabeca, -0.25 * up, 0.04 * Math.sin(now * 40) * sh); rot(J.mandibula, 0.3 * pre + 0.5 * sh);
      for (const a of [-1, 1]) rot(J.asa[a].raiz, 0, -a * 0.6 * up, -a * 0.5 * up);
    }
    if (s.ca && s.ca[0] === 'shake') { root.ry += Math.sin(now * 36) * 0.08; J.cauda.forEach((c, i) => rot(c, 0, 0, Math.sin(now * 30 + i) * 0.1)); }
    if (h.hurt) { rot(J.pescoco, -0.15 * h.hurt); rot(J.cabeca, -0.1 * h.hurt, 0.08 * h.hurt); }
    if (s.st && !s.dn) { rot(J.pescoco, 0.4, 0, 0.12 * Math.sin(now * 2.8)); rot(J.cabeca, 0.3, 0.2 * Math.sin(now * 2.2)); rot(J.mandibula, 0.25); root.z -= 40; }
    if (s.dn) { const d = h.down; root.ry += d * 1.35; root.z -= d * 160; rot(J.pescoco, d * 0.3, 0, d * 0.3); rot(J.mandibula, d * 0.4); for (const a of [-1, 1]) rot(J.asa[a].raiz, 0, a * d * 0.4, 0); }
    if (h.broken('chifres')) rot(J.cabeca, 0.05, 0.05);
  },
  finish(h, v) {
    const { J, s, now } = h;
    if (h.broken('chifres')) v.hide(J.chifres);
    if (h.broken('cauda')) { for (let i = 4; i < 7; i++) v.hide(J.cauda[i]); } else v.hide(J.toco);
    if (s.c == null) v.hide(J.brilho);
    for (const [id, a] of [['asaE', 1], ['asaD', -1]]) if (h.broken(id)) v.dim([J.asa[a].raiz, J.asa[a].meio, J.asa[a].mao]);
    if (h.broken('pernas')) v.dim([...[-1, 1].flatMap((a) => [J.frente[a].coxa, J.frente[a].canela, J.tras[a].coxa, J.tras[a].canela])]);
    if (s.st) v.m[J.cabeca.id * 16 + 15] *= 0.5 + 0.5 * Math.sin(now * 9);
  },
};
export class DragaoView extends LabView {
  constructor(scene, type = 'dragao', opts = {}) { super(scene, type, opts, SPEC); }
}

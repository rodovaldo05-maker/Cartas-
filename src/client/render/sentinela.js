// Sentinela, Guardião das Ruínas: golem de pedra escura com frisos de ouro, olhos e núcleo ciano.
// Malha facetada e animação procedural no padrão do Gorila Vulcânico (kit em render/labkit.js).
import { LabView, lazyLib, mat, sub, add } from './labkit.js';

function construir(b) {
  const { junta, at, box, cristal, panel, entre, segmento, casca, gema } = b;
  // ---------------------------------------------------------------- paleta
  const pedra = ['3B4257', '465069', '323849', '535C76'].map((h) => mat(h, 0.1, 0.78));
  const [p0, p1, p2, p3] = pedra;
  const ouro = mat('F2B230', 0.55, 0.34, 0.5), ouroVivo = mat('FFD24A', 0.4, 0.4, 1.1);
  const ciano = mat('3CF4FF', 0, 0.3, 1.9), veio = mat('22C8F0', 0, 0.4, 1.35), breu = mat('11131B', 0, 0.85);

  // ---------------------------------------------------------------- esqueleto (cm; Z para cima, frente em -Y)
  const pelve = junta('S • pelve', [0, 0, 340]);
  const torso = junta('S • tronco', [0, 0, 470], pelve);
  const cabeca = junta('S • cabeça', [0, -40, 960], torso);
  const chifres = junta('S • chifres', [0, -40, 1090], cabeca);
  const nucleo = junta('S • núcleo', [0, -228, 700], torso);
  const braco = {}, perna = {};
  for (const s of [-1, 1]) {
    const ombro = junta('S • ombro ' + s, [s * 320, 10, 870], torso);
    const cotovelo = junta('S • cotovelo ' + s, [s * 410, -20, 610], ombro);
    const punho = junta('S • punho ' + s, [s * 420, -60, 410], cotovelo);
    braco[s] = { ombro, cotovelo, punho };
    const coxa = junta('S • coxa ' + s, [s * 170, 10, 330], pelve);
    const canela = junta('S • canela ' + s, [s * 195, -40, 185], coxa);
    const pe = junta('S • pé ' + s, [s * 200, 0, 50], canela);
    perna[s] = { coxa, canela, pe };
  }
  const coroa = junta('S • coroa', [0, 0, 0]); coroa.float = true;
  const brilho = junta('S • brilho da posse', [0, -40, 960], cabeca);

  // ---------------------------------------------------------------- quadril
  at(pelve);
  casca([0, 0, 250], [0, 0, 1], [[0, 380, 300, 70], [120, 440, 320, 80], [210, 420, 300, 70]], [p0, p1], 26, 2, veio);
  box([0, -160, 420], [420, 34, 62], ouro, 10);
  for (const s of [-1, 1]) { box([s * 235, 0, 320], [130, 270, 190], p2, 32, [0, -s * 10, 0]); entre([s * 300, -130, 400], [s * 290, -130, 250], 18, ouro, 4, 24); }
  // ---------------------------------------------------------------- tronco
  at(torso);
  casca([0, 0, 450], [0, 0, 1], [[0, 440, 300, 80], [150, 560, 370, 100], [380, 620, 390, 110], [540, 540, 330, 90]], [p1, p0, p3], 34, 3, veio);
  for (const s of [-1, 1]) {
    box([s * 150, -195, 835], [250, 62, 165], p3, 24, [0, 0, -s * 6]); // peitorais
    entre([s * 40, -232, 905], [s * 285, -212, 870], 20, ouro, 4, 30);
    entre([s * 285, -212, 870], [s * 300, -205, 770], 18, ouro, 4, 26);
    box([s * 125, -222, 690], [54, 34, 54], ouro, 8, [0, 45, 0]); // parafusos dourados ao lado do núcleo
    box([s * 125, -238, 690], [22, 10, 22], ciano, 3, [0, 45, 0]);
    box([s * 238, -205, 770], [76, 16, 20], ciano, 3); // frestas laterais
    box([s * 200, 150, 820], [200, 90, 300], p2, 34, [0, s * 8, 0]); // costas
  }
  for (let i = 0; i < 2; i++) box([0, -178, 560 + i * 72], [300 - i * 30, 50, 58], i ? p2 : p0, 12);
  box([0, -10, 995], [310, 250, 64], p0, 22); // gola
  entre([-150, -140, 1020], [150, -140, 1020], 20, ouro, 4, 26);
  // núcleo octogonal ciano com moldura de ouro
  at(nucleo);
  gema(0, -228, 700, 62, ciano, ouro, Math.PI / 6);
  // ---------------------------------------------------------------- cabeça (elmo com viseira)
  at(cabeca);
  box([0, -70, 1040], [256, 236, 204], p1, 42);
  box([0, -190, 1020], [204, 30, 132], p3, 14);
  box([0, -60, 1150], [66, 190, 34], p2, 10);
  for (const s of [-1, 1]) {
    entre([s * 118, -205, 1084], [s * 14, -212, 1048], 22, ouro, 4, 30); // sobrancelha em V
    panel([[s * 20, 1048], [s * 104, 1068], [s * 108, 1028], [s * 30, 1016]], -204, 18, breu, 4);
    panel([[s * 30, 1044], [s * 96, 1060], [s * 98, 1034], [s * 38, 1026]], -216, 10, ciano, 2);
    entre([s * 126, -170, 1110], [s * 126, -206, 975], 18, ouro, 4, 24);
    box([s * 132, -40, 1020], [30, 160, 120], p0, 10);
  }
  box([0, -207, 972], [118, 22, 54], breu, 6); // grade da boca
  for (let i = -2; i <= 2; i++) box([i * 21, -218, 972], [9, 8, 42], p3, 1);
  box([0, -196, 1112], [62, 14, 62], ouro, 4, [0, 45, 0]);
  box([0, -206, 1112], [36, 14, 36], ciano, 3, [0, 45, 0]);
  // chifres de ouro (parte "Coroa e chifres")
  at(chifres);
  for (const s of [-1, 1]) {
    box([s * 118, -60, 1125], [92, 92, 56], p3, 14);
    cristal([s * 125, -60, 1140], 76, 64, 150, ouro, [0, s * 30, 0]);
    cristal([s * 188, -60, 1262], 52, 46, 140, ouro, [0, s * 8, 0]);
  }
  // ---------------------------------------------------------------- braços e punhos enormes
  for (const s of [-1, 1]) {
    const { ombro, cotovelo, punho } = braco[s];
    at(ombro);
    box([s * 355, 10, 935], [280, 310, 230], p1, 52, [0, s * 12, 0]); // ombreira
    box([s * 385, 10, 820], [240, 280, 130], p0, 32, [0, s * 20, 0]);
    entre([s * 225, -150, 1020], [s * 480, -150, 965], 22, ouro, 4, 32);
    entre([s * 480, -150, 965], [s * 500, -140, 860], 20, ouro, 4, 28);
    casca(ombro.pos, sub(cotovelo.pos, ombro.pos), [[-20, 170, 170, 40], [150, 190, 190, 46], [275, 160, 160, 40]], [p2, p0], 22, 2, veio);
    at(cotovelo);
    box(cotovelo.pos, [196, 196, 166], p3, 40);
    const dir = sub(punho.pos, cotovelo.pos);
    casca(cotovelo.pos, dir, [[0, 200, 200, 50], [140, 240, 240, 56], [215, 250, 250, 58]], [p1, p0], 26, 2, veio);
    segmento(cotovelo.pos, dir, [[120, 262, 262, 54], [156, 262, 262, 54]], ouro, 8);
    at(punho);
    const c = add(punho.pos, [s * 10, -30, -135]);
    box(c, [256, 256, 256], p1, 52);
    for (const a of [-1, 1]) for (const z of [-1, 1]) box(add(c, [a * 62, -128, z * 58 + 8]), [112, 64, 104], z > 0 ? p0 : p2, 22);
    box(add(c, [0, -55, 140]), [236, 176, 44], p3, 14);
    box(add(c, [-s * 128, -64, -28]), [62, 124, 112], p2, 16); // polegar
    box(add(punho.pos, [0, 0, -12]), [276, 276, 52], ouro, 12); // punho dourado
  }
  // ---------------------------------------------------------------- pernas curtas e pesadas
  for (const s of [-1, 1]) {
    const { coxa, canela, pe } = perna[s];
    at(coxa);
    casca(coxa.pos, sub(canela.pos, coxa.pos), [[-40, 230, 240, 56], [100, 252, 252, 60], [170, 222, 222, 50]], [p0, p2], 26, 2, veio);
    entre(add(coxa.pos, [s * 128, -90, -10]), add(canela.pos, [s * 122, -110, 40]), 20, ouro, 4, 26);
    at(canela);
    box(add(canela.pos, [0, -40, 0]), [226, 186, 166], p1, 40);
    box(add(canela.pos, [0, -134, 12]), [164, 22, 62], ouro, 6);
    const dir = sub(pe.pos, canela.pos);
    casca(canela.pos, dir, [[0, 232, 232, 56], [125, 262, 262, 60]], [p3, p1], 28, 2, veio);
    segmento(canela.pos, dir, [[92, 276, 276, 56], [118, 276, 276, 56]], ouro, 6);
    at(pe);
    box(add(pe.pos, [0, -40, 5]), [276, 336, 110], p0, 36);
    for (const k of [-1, 0, 1]) box(add(pe.pos, [k * 82, -218, -10]), [82, 84, 82], p2, 20);
  }
  // ---------------------------------------------------------------- coroa flutuante e brilho da posse
  at(coroa); b.coroa(ouro, ouroVivo);
  at(brilho);
  for (const s of [-1, 1]) panel([[s * 34, 1042], [s * 94, 1056], [s * 96, 1036], [s * 40, 1028]], -224, 6, mat('FFF2A0', 0, 0.3, 2), 2);
  return { pelve, torso, cabeca, chifres, nucleo, braco, perna, coroa, brilho };
}

const lib = lazyLib(construir, [0, 6, 0], 12);
export function preloadSentinela() { lib(); }

// lado -1 do modelo é o direito da criatura
const ARM = { bracoD: -1, bracoE: 1 }, LEG = { pernaD: -1, pernaE: 1 };
const SPEC = {
  lib, modelH: 12,
  actLen: { punchR: 0.6, punchL: 0.6, slam: 1.2, throw: 1.0, beam: 1.9, roar: 1.1 },
  legs: (J) => [-1, 1].map((s) => ({ ...J.perna[s], off: s > 0 ? 0.5 : 0, knee: -1, limp: true })),
  crown: (J) => ({ joint: J.coroa, head: J.cabeca, up: [0, -20, 360], min: 300 }),
  points: (J) => ({ head: J.cabeca, jaw: J.nucleo, core: J.nucleo, root: J.pelve, chest: J.torso, handR: J.braco[-1].punho, handL: J.braco[1].punho }),
  blob: [1.3, 1.1],
  pose(h) {
    const { J, rot, root, s, now, t, act, windup, k, sp } = h;
    const br = Math.sin(now * 1.4);
    rot(J.torso, -0.02 * br); rot(J.cabeca, 0.02 * Math.sin(now * 0.8), 0, 0.07 * Math.sin(now * 0.37));
    for (const a of [-1, 1]) { const A = J.braco[a]; rot(A.ombro, 0.04 * Math.sin(now * 1.2 + a), -a * 0.06); rot(A.cotovelo, -0.18 - 0.04 * br); rot(A.punho, 0.08); }
    // ---- passada pesada
    h.limp = h.broken('pernaD') || h.broken('pernaE');
    if (sp > 0.5 && !s.dn) {
      const T = Math.max(1.1, Math.min(2.4, 2.6 - sp * 0.15)) * (h.limp ? 1.2 : 1);
      const ph = h.gait(T, Math.min(560, sp * 100 * 0.62 * T), 80), w = Math.sin(ph * Math.PI * 2);
      root.z -= 26 * (1 - Math.abs(w)); root.ry += w * 0.045; rot(J.torso, 0.05, 0, -w * 0.06); rot(J.pelve, 0, 0, w * 0.05);
      for (const a of [-1, 1]) rot(J.braco[a].ombro, 0.3 * w * a);
    }
    // ---- golpes
    const pre = k(0, windup);
    if (act === 'punchR' || act === 'punchL') { // soco reto (direito) e revés (esquerdo)
      const a = act === 'punchR' ? -1 : 1, A = J.braco[a];
      const hit = k(windup - 0.08, windup + 0.04), rec = k(windup + 0.2, windup + 0.62), u = pre * (1 - hit), v = hit * (1 - rec);
      rot(A.ombro, 0.55 * u - 1.55 * v, a * (0.2 * u - 0.15 * v)); rot(A.cotovelo, -0.9 * u + 0.12 * v);
      rot(J.torso, 0.12 * v, 0, -a * (-0.38 * u + 0.42 * v)); rot(J.pelve, 0, 0, -a * (-0.1 * u + 0.14 * v));
      rot(J.braco[-a].ombro, -0.3 * u + 0.35 * v); root.y -= 70 * v;
    }
    if (act === 'slam') { // ergue os dois punhos e esmaga o chão
      const hit = k(windup - 0.1, windup + 0.03), rec = k(windup + 0.3, windup + 0.85), u = pre * (1 - hit), v = hit * (1 - rec);
      for (const a of [-1, 1]) { rot(J.braco[a].ombro, -2.7 * u - 1.05 * v, a * 0.15 * u); rot(J.braco[a].cotovelo, -0.45 * u + 0.1 * v); }
      rot(J.torso, -0.2 * u + 0.48 * v); rot(J.pelve, 0.16 * v); rot(J.cabeca, 0.1 * u - 0.2 * v); root.z += 40 * u - 80 * v; root.y -= 60 * v;
    }
    if (act === 'throw') { // arranca a rocha e arremessa com o braço direito
      const A = J.braco[-1], hit = k(windup - 0.1, windup + 0.05), rec = k(windup + 0.25, windup + 0.7), u = pre * (1 - hit), v = hit * (1 - rec);
      rot(A.ombro, -2.65 * u - 1.2 * v, -0.2 * u); rot(A.cotovelo, -0.7 * u + 0.1 * v);
      rot(J.torso, -0.12 * u + 0.28 * v, 0, -0.5 * u + 0.5 * v); rot(J.pelve, 0, 0, -0.15 * u + 0.15 * v);
      rot(J.braco[1].ombro, -0.6 * u + 0.4 * v, -0.2 * u); root.y += 40 * u - 60 * v;
    }
    let beam = 0;
    if (act === 'beam') beam = s.bm ? 1 : t < windup + 0.1 ? pre : 0;
    if (beam) { // abre os braços, arqueia e dispara o raio do núcleo
      rot(J.torso, -0.2 * beam, 0, s.bm ? 0.015 * Math.sin(now * 40) : 0); rot(J.cabeca, -0.12 * beam);
      for (const a of [-1, 1]) { rot(J.braco[a].ombro, -0.35 * beam, -a * 0.75 * beam); rot(J.braco[a].cotovelo, -0.4 * beam); }
      root.y += 30 * beam;
    }
    h.beam = beam;
    if (act === 'roar') { const u = pre * (1 - k(windup + 0.5, windup + 1)); for (const a of [-1, 1]) rot(J.braco[a].ombro, -1.2 * u, -a * 0.6 * u); rot(J.torso, -0.15 * u); rot(J.cabeca, -0.2 * u); }
    if (s.ca && s.ca[0] === 'shake') { root.ry += Math.sin(now * 36) * 0.07; rot(J.torso, Math.sin(now * 29) * 0.05); }
    // ---- reações
    if (h.hurt) { rot(J.torso, -0.08 * h.hurt); rot(J.cabeca, -0.1 * h.hurt, 0.06 * h.hurt); }
    if (s.st && !s.dn) { rot(J.torso, 0.22, 0, 0.08 * Math.sin(now * 2.6)); rot(J.cabeca, 0.3, 0.15 * Math.sin(now * 2.2)); for (const a of [-1, 1]) rot(J.braco[a].ombro, 0.2); root.z -= 50; }
    if (s.dn) { const d = h.down; root.rx -= d * 1.38; root.z += d * 60; root.y += d * 120; for (const a of [-1, 1]) rot(J.braco[a].ombro, -d * 0.6, -a * d * 0.9); rot(J.cabeca, -d * 0.3); }
    // ---- partes quebradas
    for (const id in ARM) if (h.broken(id)) { const A = J.braco[ARM[id]]; rot(A.ombro, 0.25 + 0.04 * Math.sin(now * 2), -ARM[id] * 0.1); rot(A.cotovelo, 0.18); }
  },
  finish(h, v) {
    const { J, s, now } = h;
    if (h.broken('coroa')) v.hide(J.chifres);
    if (s.c == null) v.hide(J.brilho);
    if (h.broken('nucleo')) v.dim([J.nucleo], 0.08); else v.m[J.nucleo.id * 16 + 15] = 1 + 1.4 * (h.beam || 0) + 0.15 * Math.sin(now * 3);
    for (const id in ARM) if (h.broken(id)) { const A = J.braco[ARM[id]]; v.dim([A.ombro, A.cotovelo, A.punho]); }
    for (const id in LEG) if (h.broken(id)) { const L = J.perna[LEG[id]]; v.dim([L.coxa, L.canela, L.pe]); }
    if (s.st) v.m[J.cabeca.id * 16 + 15] *= 0.5 + 0.5 * Math.sin(now * 9);
  },
};
export class SentinelaView extends LabView {
  constructor(scene, type = 'sentinela', opts = {}) { super(scene, type, opts, SPEC); }
}

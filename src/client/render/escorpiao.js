// Escorpião Imperial, Imperador das Areias: carapaça vermelha com veios de lava, pinças e ferrão de ouro,
// olhos acesos e oito patas. Patas animadas por cinemática direta (abrem para os lados).
// Malha facetada e animação procedural no padrão do Gorila Vulcânico (kit em render/labkit.js).
import { LabView, lazyLib, mat, sub, add, mul, lerp3, env } from './labkit.js';

function construir(b) {
  const { junta, at, box, cristal, entre, segmento, casca, gema } = b;
  // ---------------------------------------------------------------- paleta
  const verm = ['8E2424', 'A32E2A', '7A1E1E', 'B23A30', '651818'].map((h) => mat(h, 0.1, 0.6));
  const [v0, v1, v2, v3, v4] = verm;
  const ouro = mat('F2B630', 0.55, 0.34, 0.55), ouroVivo = mat('FFD24A', 0.4, 0.4, 1.1), presa = mat('F4E6C8', 0.05, 0.45);
  const lava = mat('FF7A1A', 0, 0.45, 1.6), lava2 = mat('FFB02A', 0, 0.45, 1.8), olho = mat('FFD23A', 0, 0.3, 2.1), breu = mat('1A0C0C', 0, 0.85);

  // ---------------------------------------------------------------- esqueleto (cm)
  const corpo = junta('E • corpo', [0, 0, 280]);
  const cabeca = junta('E • cabeça', [0, -260, 300], corpo);
  const boca = junta('E • boca', [0, -440, 260], cabeca);
  const caudaPos = [[0, 330, 320], [0, 500, 420], [0, 600, 580], [0, 580, 750], [0, 470, 870], [0, 320, 915]];
  const cauda = []; caudaPos.forEach((p, i) => cauda.push(junta('E • cauda ' + i, p, i ? cauda[i - 1] : corpo)));
  const ferrao = junta('E • ferrão', [0, 190, 890], cauda[5]);
  const braco = {}, pernas = {};
  for (const s of [-1, 1]) {
    const ombro = junta('E • braço ' + s, [s * 170, -300, 285], cabeca);
    const ante = junta('E • antebraço ' + s, [s * 300, -420, 320], ombro);
    const pinca = junta('E • pinça ' + s, [s * 360, -540, 310], ante);
    const dedo = junta('E • dedo ' + s, [s * 320, -660, 310], pinca);
    braco[s] = { ombro, ante, pinca, dedo };
    pernas[s] = [];
    for (let i = 0; i < 4; i++) {
      const coxa = junta(`E • pata ${s} ${i}`, [s * 175, -130 + i * 95, 250], corpo);
      const joelho = junta(`E • joelho ${s} ${i}`, [s * 380, -190 + i * 130, 430], coxa);
      const pe = junta(`E • garra ${s} ${i}`, [s * 560, -270 + i * 175, 30], joelho);
      pernas[s].push({ coxa, joelho, pe, i });
    }
  }
  const coroa = junta('E • coroa', [0, 0, 0]); coroa.float = true;
  const toco = junta('E • toco do ferrão', caudaPos[5], cauda[5]);
  const brilho = junta('E • brilho da posse', [0, -260, 300], cabeca);

  // ---------------------------------------------------------------- abdômen em placas
  at(corpo);
  casca([0, -90, 280], [0, 1, 0.08], [[0, 360, 230, 70], [180, 390, 240, 74], [330, 320, 210, 62], [420, 250, 180, 52]], [v1, v0, v3, v2], 26, 4, lava);
  segmento([0, -90, 170], [0, 1, 0.1], [[0, 280, 60, 20], [400, 200, 50, 16]], v4, 10);
  for (let i = 0; i < 4; i++) { cristal([0, -40 + i * 110, 400 + i * 10], 80, 70, 90, ouro, [-20, 0, 0]); for (const s of [-1, 1]) cristal([s * 150, -40 + i * 110, 370], 60, 56, 70, v3, [0, s * 50, 0]); }
  for (const s of [-1, 1]) { entre([s * 160, -60, 330], [s * 190, 100, 300], 14, lava2, 3); entre([s * 190, 100, 300], [s * 150, 260, 340], 14, lava2, 3); }
  // ---------------------------------------------------------------- cabeça (carapaça frontal)
  at(cabeca);
  segmento([0, -80, 300], [0, -1, -0.02], [[0, 380, 230, 70], [180, 362, 222, 66], [300, 290, 176, 50], [350, 230, 140, 40]], v1, 30);
  box([0, -260, 420], [300, 220, 40], v3, 14, [-6, 0, 0]);
  for (const s of [-1, 1]) {
    box([s * 70, -420, 360], [70, 30, 40], breu, 6, [0, 0, -s * 10]);
    box([s * 72, -428, 360], [52, 20, 26], olho, 4, [0, 0, -s * 10]); // olhos grandes
    box([s * 140, -390, 330], [30, 20, 22], olho, 3); // olhos pequenos
    cristal([s * 110, -400, 400], 50, 44, 90, ouro, [-50, s * 30, 0]); // chifrinhos de ouro
    cristal([s * 50, -440, 230], 34, 36, 90, presa, [150, s * 10, 0]); // quelíceras
    entre([s * 150, -100, 390], [s * 120, -330, 400], 13, lava2, 3);
  }
  gema(0, -430, 300, 32, mat('FFC21A', 0.2, 0.3, 1.8), ouro, Math.PI / 2);
  // ---------------------------------------------------------------- cauda erguida em gomos
  const larg = [260, 240, 220, 200, 180, 160];
  cauda.forEach((j, i) => {
    at(j); const a = caudaPos[i], c = caudaPos[i + 1] || [0, 170, 940], w = larg[i], w2 = larg[i + 1] || 110;
    const dir = sub(c, a), L = Math.hypot(...dir);
    casca(a, dir, [[-8, w * 0.86, w * 0.86, w * 0.24], [L * 0.45, w * 1.02, w * 1.02, w * 0.28], [L + 8, w2 * 0.86, w2 * 0.86, w2 * 0.24]], [i % 2 ? v0 : v1, v3], Math.min(24, w * 0.14), 2, lava, Math.max(5, w * 0.05));
    const m = mul(add(a, c), 0.5), up = [0, dir[2] / L, -dir[1] / L]; // lado de fora do arco
    cristal(add(m, mul(up, w * 0.42)), w * 0.34, w * 0.3, w * 0.44, ouro, [Math.atan2(-up[1], up[2]) * 57.3, 0, 0]);
  });
  at(toco); box(caudaPos[5], [120, 120, 120], lava2, 20);
  at(ferrao);
  box([0, 200, 885], [170, 210, 170], v3, 44);
  for (const s of [-1, 1]) entre([s * 70, 290, 915], [s * 60, 120, 860], 12, lava2, 3);
  cristal([0, 110, 860], 90, 90, 260, ouro, [125, 0, 0]);
  cristal([0, 130, 850], 56, 56, 150, ouroVivo, [125, 0, 0]);
  // ---------------------------------------------------------------- pinças
  for (const s of [-1, 1]) {
    const { ombro, ante, pinca, dedo } = braco[s];
    at(ombro);
    segmento(ombro.pos, sub(ante.pos, ombro.pos), [[-20, 130, 130, 34], [170, 110, 110, 28]], v2, 20);
    at(ante);
    casca(ante.pos, sub(pinca.pos, ante.pos), [[-20, 150, 150, 38], [140, 170, 170, 42]], [v1, v0], 22, 2, lava);
    at(pinca);
    box(add(pinca.pos, [0, -40, 0]), [230, 270, 200], v3, 50); // palma
    box(add(pinca.pos, [0, -40, 110]), [170, 200, 40], v1, 14);
    entre(add(pinca.pos, [s * 90, 60, 60]), add(pinca.pos, [s * 100, -150, 40]), 13, lava2, 3);
    cristal(add(pinca.pos, [s * 60, -170, 0]), 110, 100, 230, ouro, [90, 0, -s * 8]); // dedo fixo (de fora)
    cristal(add(pinca.pos, [s * 60, -380, 0]), 50, 50, 70, ouroVivo, [100, 0, s * 30]);
    at(dedo);
    cristal(add(dedo.pos, [0, 30, 0]), 90, 84, 200, ouro, [90, 0, s * 12]); // dedo móvel (de dentro)
    for (let i = 0; i < 3; i++) cristal(add(dedo.pos, [s * 40, -40 - i * 50, 0]), 26, 28, 44, presa, [0, -s * 90, 0]);
  }
  // ---------------------------------------------------------------- oito patas
  for (const s of [-1, 1]) for (const L of pernas[s]) {
    const { coxa, joelho, pe, i } = L;
    at(coxa);
    box(coxa.pos, [110, 110, 110], v2, 26);
    const L1 = Math.hypot(...sub(joelho.pos, coxa.pos)), L2 = Math.hypot(...sub(pe.pos, joelho.pos));
    segmento(coxa.pos, sub(joelho.pos, coxa.pos), [[-10, 100, 100, 24], [L1 * 0.5, 110, 110, 26], [L1, 88, 88, 20]], i % 2 ? v1 : v3, 16);
    entre(add(coxa.pos, [0, 0, 50]), add(joelho.pos, [0, 0, 40]), 12, lava, 3);
    at(joelho);
    box(joelho.pos, [100, 100, 100], v0, 26);
    segmento(joelho.pos, sub(pe.pos, joelho.pos), [[0, 88, 88, 22], [L2 * 0.4, 92, 92, 22], [L2 - 40, 58, 58, 14]], i % 2 ? v3 : v1, 14);
    entre(add(joelho.pos, [0, 0, 30]), lerp3(joelho.pos, pe.pos, 0.6), 11, lava, 3);
    at(pe);
    cristal(add(pe.pos, [0, 0, 50]), 50, 50, 90, ouro, [180, 0, 0]);
  }
  // ---------------------------------------------------------------- coroa e posse
  at(coroa); b.coroa(ouro, ouroVivo);
  at(brilho); for (const s of [-1, 1]) box([s * 72, -436, 360], [40, 8, 18], mat('BFFBFF', 0, 0.3, 2), 2, [0, 0, -s * 10]);
  return { corpo, cabeca, boca, cauda, ferrao, braco, pernas, coroa, toco, brilho };
}

const lib = lazyLib(construir, [0, 4, 0], 11);
export function preloadEscorpiao() { lib(); }

const SPEC = {
  lib, modelH: 8,
  actLen: { emerge: 0.8, pinch: 0.6, sting: 0.8, dive: 0.7, roar: 1 },
  crown: (J) => ({ joint: J.coroa, head: J.cabeca, up: [0, 80, 420], min: 380 }),
  points: (J) => ({ head: J.cabeca, jaw: J.boca, core: J.corpo, root: J.corpo, tail: J.ferrao, sting: J.ferrao }),
  blob: [1.7, 1.9],
  pose(h) {
    const { J, rot, root, s, now, t, act, windup, k, sp, view } = h;
    const br = Math.sin(now * 1.6);
    rot(J.corpo, 0.015 * br); rot(J.cabeca, 0.02 * Math.sin(now * 0.9), 0, 0.04 * Math.sin(now * 0.5));
    J.cauda.forEach((c, i) => rot(c, 0.03 * Math.sin(now * 1.3 + i * 0.5), 0, 0.05 * Math.sin(now * 0.9 - i * 0.4)));
    for (const a of [-1, 1]) { const B = J.braco[a]; rot(B.ombro, 0, 0, a * 0.06 * Math.sin(now * 0.8 + a)); rot(B.dedo, 0, 0, a * (0.25 + 0.15 * Math.sin(now * 1.7 + a))); }
    // ---- oito patas em tetrápode alternado
    const moving = sp > 0.6 && !s.dn && !s.bu;
    if (moving) view.legPh = ((view.legPh || 0) + h.dt * (1.2 + sp * 0.25)) % 1; else view.legPh = (view.legPh || 0) * 0.9;
    const limp = h.broken('pernas');
    for (const a of [-1, 1]) J.pernas[a].forEach((L) => {
      const ph = (view.legPh + ((L.i + (a > 0 ? 1 : 0)) % 2) * 0.5) % 1, wv = Math.sin(ph * Math.PI * 2);
      const amp = moving ? 0.28 : 0, liftK = moving && wv > 0 ? Math.sin(ph * Math.PI * 2) : 0;
      rot(L.coxa, 0, -a * (0.4 * liftK * (limp && L.i % 2 ? 0.4 : 1) + 0.02 * Math.sin(now * 2 + L.i)), a * amp * Math.cos(ph * Math.PI * 2));
      rot(L.joelho, 0, a * 0.25 * liftK, 0);
    });
    if (moving) { root.z += 12 * Math.abs(Math.sin(view.legPh * Math.PI * 4)); J.cauda.forEach((c, i) => rot(c, 0, 0, 0.05 * Math.sin(view.legPh * Math.PI * 2 - i * 0.5))); }
    const pre = k(0, windup);
    if (act === 'pinch') { // recolhe as pinças e fecha à frente (e segura na captura)
      const hit = k(windup - 0.08, windup + 0.05), rec = k(windup + 0.2, windup + 0.6), u = pre * (1 - hit), v = hit * (1 - rec), grab = s.gr ? 1 : 0;
      for (const a of [-1, 1]) { const B = J.braco[a]; rot(B.ombro, -0.35 * u - 0.1 * v - 0.3 * grab, 0, a * (0.35 * u - 0.45 * v - 0.3 * grab)); rot(B.ante, 0, 0, a * (0.25 * u - 0.3 * v)); rot(B.dedo, 0, 0, a * (0.5 * u - 0.45 * (v + grab))); }
      root.y -= 60 * v; rot(J.cabeca, 0.05 * v);
    } else if (s.gr) for (const a of [-1, 1]) { const B = J.braco[a]; rot(B.ombro, -0.3, 0, -a * 0.3); rot(B.dedo, 0, 0, -a * 0.45); }
    if (act === 'sting') { // ferroada: puxa a cauda para trás e desce o ferrão à frente
      const hit = k(windup - 0.08, windup + 0.06), rec = k(windup + 0.25, windup + 0.75), u = pre * (1 - hit), v = hit * (1 - rec);
      J.cauda.forEach((c, i) => rot(c, (-0.16 * u + 0.24 * v) * (i > 1 ? 1 : 0.5)));
      rot(J.ferrao, -0.3 * u + 0.5 * v); rot(J.corpo, -0.06 * u + 0.08 * v); root.y -= 40 * v;
    }
    if (act === 'dive') { const u = pre * (1 - k(windup + 0.3, windup + 0.7)); root.z -= 120 * u; rot(J.corpo, 0.15 * u); for (const a of [-1, 1]) J.pernas[a].forEach((L) => rot(L.coxa, 0, -a * 0.3 * u * Math.sin(now * 30 + L.i))); }
    if (s.bu) { J.cauda.forEach((c, i) => rot(c, 0, 0, 0.05 * Math.sin(now * 4 - i))); root.ry += 0.03 * Math.sin(now * 22); }
    if (act === 'emerge') { const u = env(t, 0, 0.12, 0.35, 0.8); root.rx -= 0.3 * u; root.z += 80 * u; for (const a of [-1, 1]) rot(J.braco[a].ombro, -0.6 * u, 0, a * 0.4 * u); J.cauda.forEach((c) => rot(c, 0.06 * u)); }
    if (s.ca && s.ca[0] === 'shake') { root.ry += Math.sin(now * 36) * 0.08; root.rz += Math.sin(now * 29) * 0.05; }
    if (h.hurt) { rot(J.cabeca, -0.1 * h.hurt); root.ry += 0.05 * h.hurt; }
    if (s.st && !s.dn) { rot(J.cabeca, 0.15, 0.1 * Math.sin(now * 2.4)); J.cauda.forEach((c) => rot(c, 0.06)); root.z -= 40; for (const a of [-1, 1]) rot(J.braco[a].ombro, 0.3); }
    if (s.dn) { const d = h.down; root.ry += d * 2.9; root.z += d * 420; for (const a of [-1, 1]) J.pernas[a].forEach((L) => rot(L.coxa, 0, -a * d * (0.4 + 0.2 * Math.sin(now * 9 + L.i)), 0)); }
    for (const [id, a] of [['pincaE', 1], ['pincaD', -1]]) if (h.broken(id)) { rot(J.braco[a].ombro, 0.4, 0, a * 0.3); rot(J.braco[a].dedo, 0, 0, a * 0.6); }
  },
  finish(h, v) {
    const { J, s, now } = h;
    for (const [id, a] of [['pincaE', 1], ['pincaD', -1]]) if (h.broken(id)) v.dim([J.braco[a].ombro, J.braco[a].ante, J.braco[a].pinca, J.braco[a].dedo]);
    if (h.broken('ferrao')) v.hide(J.ferrao); else v.hide(J.toco);
    if (h.broken('pernas')) for (const a of [-1, 1]) v.dim(J.pernas[a].flatMap((L) => [L.coxa, L.joelho]));
    if (s.c == null) v.hide(J.brilho);
    if (s.st) v.m[J.cabeca.id * 16 + 15] *= 0.5 + 0.5 * Math.sin(now * 9);
  },
};
export class EscorpiaoView extends LabView {
  constructor(scene, type = 'escorpiao', opts = {}) { super(scene, type, opts, SPEC); }
}

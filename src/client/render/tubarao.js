// Tubarão Sombrio, Predador Sob o Chão: tubarão facetado roxo com veios violeta, bocarra cheia de dentes,
// olho aceso e gema dourada. Nada rente ao chão e mergulha deixando só a barbatana de fora.
// Malha facetada e animação procedural no padrão do Gorila Vulcânico (kit em render/labkit.js).
import { LabView, lazyLib, mat, sub, add, mul, lerp3, env } from './labkit.js';

function construir(b) {
  const { junta, at, box, cristal, entre, segmento, casca, gema, side, flat } = b;
  // ---------------------------------------------------------------- paleta
  const roxo = ['4B3A8C', '5A47A6', '3E3075', '6C58BE', '33285F'].map((h) => mat(h, 0.1, 0.62));
  const [r0, r1, r2, r3, r4] = roxo;
  const ventre = mat('D9D2F2', 0.04, 0.55), ventre2 = mat('C3B8E6', 0.04, 0.58), osso = mat('FAF6FF', 0.05, 0.42);
  const ouro = mat('F2B630', 0.55, 0.34, 0.5), ouroVivo = mat('FFD24A', 0.4, 0.4, 1.1);
  const veio = mat('B65CFF', 0, 0.4, 1.6), olho = mat('E89BFF', 0, 0.3, 2), gemaM = mat('A040FF', 0.2, 0.3, 1.6);
  const gengiva = mat('6A1E36', 0, 0.6), lingua = mat('C84A5A', 0, 0.5), breu = mat('140E22', 0, 0.85);

  // ---------------------------------------------------------------- esqueleto (cm)
  const corpo = junta('T • corpo', [0, 0, 360]);
  const cabeca = junta('T • cabeça', [0, -280, 370], corpo);
  const mandibula = junta('T • mandíbula', [0, -340, 250], cabeca);
  const boca = junta('T • boca', [0, -620, 300], cabeca);
  const barbatana = junta('T • barbatana', [0, 20, 590], corpo);
  const cauda = [junta('T • cauda 0', [0, 250, 365], corpo)];
  cauda.push(junta('T • cauda 1', [0, 470, 380], cauda[0]));
  cauda.push(junta('T • cauda 2', [0, 670, 395], cauda[1]));
  const nad = {};
  for (const s of [-1, 1]) nad[s] = junta('T • nadadeira ' + s, [s * 170, -130, 230], corpo);
  const coroa = junta('T • coroa', [0, 0, 0]); coroa.float = true;
  const toco = junta('T • toco da barbatana', [0, 20, 590], corpo);
  const brilho = junta('T • brilho da posse', [0, -280, 370], cabeca);

  // ---------------------------------------------------------------- corpo
  at(corpo);
  casca([0, 260, 365], [0, -1, 0], [[0, 300, 330, 80], [260, 380, 420, 100], [540, 360, 400, 96]], [r1, r0, r3], 30, 3, veio);
  segmento([0, 260, 200], [0, -1, 0], [[0, 200, 90, 28], [270, 270, 110, 32], [540, 250, 100, 30]], ventre, 14);
  for (const s of [-1, 1]) {
    for (let i = 0; i < 3; i++) entre([s * 186, -250 + i * 46, 300], [s * 196, -232 + i * 46, 450], 13, veio, 3); // guelras
    entre([s * 190, -80, 470], [s * 205, 40, 330], 14, veio, 3); entre([s * 205, 40, 330], [s * 190, 160, 430], 14, veio, 3); // raios
    box([s * 150, 120, 470], [110, 220, 150], r2, 30, [0, s * 14, 0]);
  }
  gema(0, -300, 140, 46, gemaM, ouro, Math.PI / 2);
  // ---------------------------------------------------------------- cabeça e bocarra
  at(cabeca);
  segmento([0, -270, 430], [0, -1, -0.02], [[0, 360, 300, 80], [150, 334, 280, 74], [290, 260, 210, 58], [390, 170, 130, 40]], r1, 32);
  segmento([0, -300, 560], [0, -1, -0.12], [[0, 200, 60, 20], [300, 120, 44, 14]], r4, 10); // dorso do focinho
  box([0, -470, 262], [270, 320, 36], gengiva, 8);
  for (const s of [-1, 1]) {
    box([s * 130, -470, 470], [70, 150, 40], r4, 14, [12, s * 10, s * 8]); // sobrancelha
    box([s * 142, -500, 432], [18, 72, 40], olho, 4, [0, 0, s * 16]);
    box([s * 138, -500, 432], [16, 90, 56], breu, 5, [0, 0, s * 16]);
    for (let i = 0; i < 7; i++) cristal([s * (150 - i * 14), -330 - i * 44, 285], 34, 36, 70 - i * 3, osso, [180, s * 6, 0]); // dentes de cima
    box([s * 155, -350, 320], [50, 200, 80], ventre2, 14, [0, s * 8, 0]);
  }
  // ---------------------------------------------------------------- mandíbula
  at(mandibula);
  segmento([0, -330, 205], [0, -1, 0.14], [[0, 300, 120, 36], [200, 250, 104, 30], [300, 170, 84, 24]], r0, 16);
  segmento([0, -330, 165], [0, -1, 0.14], [[0, 220, 60, 18], [280, 130, 50, 14]], ventre, 10);
  box([0, -460, 262], [190, 250, 14], lingua, 5);
  for (const s of [-1, 1]) for (let i = 0; i < 6; i++) cristal([s * (130 - i * 14), -350 - i * 44, 250 + i * 6], 30, 32, 62 - i * 4, osso, [0, s * 6, 0]);
  // ---------------------------------------------------------------- barbatana dorsal (fica de fora no mergulho)
  at(barbatana);
  side([[-150, 560], [170, 560], [230, 800], [40, 700]], 0, 64, r4, 10);
  side([[-110, 575], [120, 575], [170, 760], [30, 680]], 0, 76, r2, 8);
  entre([0, -150, 562], [0, 40, 702], 16, veio, 3, 72); entre([0, 40, 702], [0, 230, 800], 14, veio, 3, 70);
  at(toco); box([0, 20, 575], [70, 200, 40], veio, 10);
  // ---------------------------------------------------------------- nadadeiras peitorais
  for (const s of [-1, 1]) {
    at(nad[s]);
    flat([[s * 150, -210], [s * 150, -40], [s * 520, 150], [s * 470, 50]], 230, 40, r3, 8);
    flat([[s * 200, -160], [s * 200, -60], [s * 440, 100], [s * 420, 50]], 248, 20, r2, 4);
    entre([s * 160, -200, 252], [s * 500, 120, 252], 12, veio, 3);
  }
  // ---------------------------------------------------------------- cauda e nadadeira em meia-lua
  const larg = [320, 230, 150];
  cauda.forEach((j, i) => {
    at(j); const a = j.pos, c = cauda[i + 1] ? cauda[i + 1].pos : [0, 760, 400], w = larg[i], w2 = larg[i + 1] || 110;
    const dir = sub(c, a);
    casca(a, dir, [[-10, w, w * 1.08, w * 0.26], [Math.hypot(...dir) + 12, w2, w2 * 1.08, w2 * 0.26]], [i % 2 ? r3 : r0, r1], Math.min(24, w * 0.12), 2, veio);
    segmento(add(a, [0, 0, -w * 0.38]), dir, [[0, w * 0.5, w * 0.2, w * 0.06], [Math.hypot(...dir), w2 * 0.5, w2 * 0.2, w2 * 0.06]], ventre, 8);
  });
  at(cauda[0]); side([[300, 200], [430, 220], [470, 90]], 0, 40, r4, 6); side([[330, 540], [430, 540], [480, 640]], 0, 40, r4, 6);
  for (const s of [-1, 1]) flat([[s * 110, 320], [s * 110, 420], [s * 260, 470]], 230, 30, r2, 6);
  at(cauda[2]);
  side([[650, 360], [770, 380], [940, 730], [860, 700]], 0, 54, r4, 8);
  side([[650, 420], [770, 380], [890, 130], [820, 170]], 0, 54, r4, 8);
  entre([0, 770, 385], [0, 930, 720], 13, veio, 3, 62); entre([0, 770, 385], [0, 880, 140], 13, veio, 3, 62);
  // ---------------------------------------------------------------- coroa e posse
  at(coroa); b.coroa(ouro, ouroVivo);
  at(brilho); for (const s of [-1, 1]) box([s * 146, -502, 432], [8, 56, 26], mat('FFF2A0', 0, 0.3, 2), 2, [0, 0, s * 16]);
  return { corpo, cabeca, mandibula, boca, barbatana, cauda, nad, coroa, toco, brilho };
}

const lib = lazyLib(construir, [0, 4, 0], 10);
export function preloadTubarao() { lib(); }

const SPEC = {
  lib, modelH: 7.5,
  actLen: { emerge: 0.8, bite: 0.55, tail: 0.85, dive: 0.7, lunge: 0.8, roar: 1 },
  crown: (J) => ({ joint: J.coroa, head: J.corpo, up: [0, -40, 520], min: 480 }),
  points: (J) => ({ head: J.cabeca, jaw: J.boca, core: J.corpo, root: J.corpo, fin: J.barbatana, tail: J.cauda[2] }),
  blob: [1.1, 2.4],
  pose(h) {
    const { J, rot, root, s, now, t, act, windup, k, sp } = h;
    // nado no ar, rente ao chão: ondulação contínua, mais forte com velocidade
    const sw = Math.min(1, sp / 6), f = now * (1.6 + sw * 3.2);
    root.z += 26 * Math.sin(now * 1.3); root.rx += 0.03 * Math.sin(now * 1.1);
    rot(J.cabeca, 0.02 * Math.sin(now * 1.3), 0, -0.05 * Math.sin(f) * (0.4 + sw));
    rot(J.corpo, 0, 0.03 * Math.sin(f * 0.5), 0.04 * Math.sin(f + 0.5) * (0.4 + sw));
    J.cauda.forEach((c, i) => rot(c, 0.02 * Math.sin(now * 1.5 + i), 0, 0.16 * Math.sin(f - 0.9 - i * 0.8) * (0.5 + sw) * (1 + i * 0.3)));
    for (const a of [-1, 1]) rot(J.nad[a], 0.05 * Math.sin(f * 0.5 + a), a * (0.45 + 0.12 * Math.sin(f + (a > 0 ? Math.PI : 0)) * (0.4 + sw)), a * 0.1);
    rot(J.mandibula, 0.1 + 0.05 * Math.max(0, Math.sin(now * 1.7)));
    if (sp > 0.6 && !s.dn) { rot(J.corpo, 0.04); root.ry += 0.04 * Math.sin(f); }
    if (s.bu) { root.rx += 0.12; root.ry += 0.03 * Math.sin(now * 20); J.cauda.forEach((c, i) => rot(c, 0, 0, 0.12 * Math.sin(now * 5 - i))); }
    if (h.broken('nadadeiras')) for (const a of [-1, 1]) rot(J.nad[a], 0, a * 0.5);
    // ---- golpes
    const pre = k(0, windup);
    if (act === 'bite' || act === 'lunge') { // bote: recua, avança com a boca escancarada e fecha
      const big = act === 'lunge' ? 1.6 : 1;
      const hit = k(windup - 0.08, windup + 0.06), rec = k(windup + 0.2, windup + 0.6), u = pre * (1 - hit), v = hit * (1 - rec);
      rot(J.mandibula, (0.85 * u + 0.25 * v) * Math.min(1.3, big)); rot(J.cabeca, -0.25 * u + 0.12 * v);
      root.y += 80 * u - 160 * v * big; root.rx -= 0.12 * u * big; root.z += 40 * u * big;
      J.cauda.forEach((c, i) => rot(c, 0, 0, 0.2 * u * Math.sin(now * 14 - i)));
    }
    if (act === 'tail') { // rabanada (e a onda das sombras)
      const hit = k(windup - 0.08, windup + 0.1), rec = k(windup + 0.3, windup + 0.8), u = pre * (1 - hit), v = hit * (1 - rec);
      J.cauda.forEach((c, i) => rot(c, 0, 0, (0.35 * u - 0.55 * v) * (0.7 + i * 0.3)));
      root.rz += -0.35 * u + 0.6 * v; rot(J.cabeca, 0, 0, 0.25 * u - 0.25 * v);
    }
    if (act === 'dive') { const u = pre * (1 - k(windup + 0.3, windup + 0.7)); root.rx += 0.5 * u; root.z -= 80 * u; J.cauda.forEach((c) => rot(c, -0.2 * u)); }
    if (act === 'emerge') { const u = env(t, 0, 0.12, 0.35, 0.8); root.rx -= 0.5 * u; root.z += 120 * u; rot(J.mandibula, 0.8 * u); }
    if (s.ca && s.ca[0] === 'shake') { root.ry += Math.sin(now * 36) * 0.1; J.cauda.forEach((c, i) => rot(c, 0, 0, Math.sin(now * 30 + i) * 0.14)); }
    if (h.hurt) { rot(J.cabeca, -0.12 * h.hurt, 0.08 * h.hurt); root.ry += 0.06 * h.hurt; }
    if (s.st && !s.dn) { root.ry += 0.3 + 0.1 * Math.sin(now * 2.5); rot(J.mandibula, 0.35); root.z -= 60; }
    if (s.dn) { const d = h.down; root.ry += d * 2.8; root.z += d * 560; rot(J.mandibula, d * 0.5); for (const a of [-1, 1]) rot(J.nad[a], 0, -a * d * 0.5); }
    if (h.broken('mandibula')) rot(J.mandibula, 0.42 + 0.05 * Math.sin(now * 3), 0.1);
  },
  finish(h, v) {
    const { J, s, now } = h;
    if (h.broken('barbatana')) v.hide(J.barbatana); else v.hide(J.toco);
    if (h.broken('cauda')) { v.hide(J.cauda[2]); v.dim([J.cauda[1]]); }
    if (h.broken('mandibula')) v.dim([J.mandibula]);
    if (h.broken('nadadeiras')) v.dim([J.nad[-1], J.nad[1]]);
    if (s.c == null) v.hide(J.brilho);
    if (s.st) v.m[J.cabeca.id * 16 + 15] *= 0.5 + 0.5 * Math.sin(now * 9);
  },
};
export class TubaraoView extends LabView {
  constructor(scene, type = 'tubarao', opts = {}) { super(scene, type, opts, SPEC); }
}

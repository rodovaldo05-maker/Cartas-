// Tirano Ancestral: malha paramétrica facetada e animação procedural no mesmo estilo do Gorila Vulcânico do
// "Laboratório de movimento V10" — seções chanfradas, placas de rocha, cristais e veios que brilham, no mesmo
// formato de vértice (20 bytes) e desenhada pelo mesmo shader do guerreiro.
// As primitivas (volume, seção chanfrada, loft, caixa, painel, cristal, veio) seguem as do laboratório.
// Eixos do modelo como no laboratório: Z para cima, frente em -Y, lado -X é o direito da criatura. Unidade: cm.
import * as THREE from 'three';
import { heroMaterial } from './hero.js';
import { BOSSES } from '../../shared/bosses.js';

// ------------------------------------------------------------------ primitivas
const rad = Math.PI / 180, zero = [0, 0, 0];
const sub = (a, b) => a.map((v, i) => v - b[i]), add = (a, b) => a.map((v, i) => v + b[i]), mul = (a, k) => a.map((v) => v * k);
const unit = (a) => mul(a, 1 / (Math.hypot(...a) || 1));
const cross = ([x, y, z], [u, v, w]) => [y * w - z * v, z * u - x * w, x * v - y * u];
function girar([x, y, z], ang) {
  const [a, b, c] = ang.map((v) => v * rad), { cos, sin } = Math;
  [y, z] = [y * cos(a) - z * sin(a), y * sin(a) + z * cos(a)];
  [x, z] = [x * cos(b) + z * sin(b), -x * sin(b) + z * cos(b)];
  return [x * cos(c) - y * sin(c), x * sin(c) + y * cos(c), z];
}
const area = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
function ordem(p) { let s = 0; for (let i = 0; i < p.length; i++) s += area(zero, p[i], p[(i + 1) % p.length]); return s > 0 ? p : p.slice().reverse(); }
function triangular(p) {
  const ids = p.map((_, i) => i), out = [];
  while (ids.length > 3) {
    const ok = ids.findIndex((b, i) => {
      const a = ids[(i + ids.length - 1) % ids.length], c = ids[(i + 1) % ids.length];
      if (area(p[a], p[b], p[c]) <= 1e-7) return false;
      if (ids.some((d) => d !== a && d !== b && d !== c && area(p[a], p[b], p[d]) >= 0 && area(p[b], p[c], p[d]) >= 0 && area(p[c], p[a], p[d]) >= 0)) return false;
      out.push([a, b, c]); return true;
    });
    if (ok < 0) throw Error('Contorno inválido');
    ids.splice(ok, 1);
  }
  out.push(ids); return out;
}
function recuar(p, b) {
  return p.map((v, i) => {
    const a = unit(sub(v, p[(i + p.length - 1) % p.length])), c = unit(sub(p[(i + 1) % p.length], v));
    const k = b / Math.max(0.72, 1 + a[0] * c[0] + a[1] * c[1]);
    return add(v, [-(a[1] + c[1]) * k, (a[0] + c[0]) * k]);
  });
}
function secao(w, d, c, x = 0, y = 0) {
  const a = w / 2, h = d / 2; c = Math.min(c, a * 0.9, h * 0.9);
  return [[-a + c, -h], [a - c, -h], [a, -h + c], [a, h - c], [a - c, h], [-a + c, h], [-a, h - c], [-a, -h + c]].map((p) => add(p, [x, y]));
}

function mat(hex, metal = 0, rug = 0.55, luz = 0) { return { rgb: hex.match(/../g).map((s) => parseInt(s, 16)), metal, rug, luz }; }

function construir() {
  const juntas = [], dados = [], faces = [];
  let P = null;
  const junta = (nome, pos, pai = null) => { const j = { nome, pos, pai, id: juntas.length }; juntas.push(j); return j; };
  // juntas 11 a 13 são do cachecol no shader do guerreiro (que pinta essas juntas): ficam vazias aqui
  function volume(pos, camadas, m, b = 0, ang = zero, eixo = 'z') {
    const n = camadas[0][1].length;
    const [z0, p0] = camadas[0], [z1, p1] = camadas.at(-1);
    b = Math.min(b, Math.abs(z1 - z0) * 0.42);
    if (b > 0) { camadas[0] = [z0 + b, p0]; camadas[camadas.length - 1] = [z1 - b, p1]; camadas.unshift([z0, recuar(p0, b * 0.72)]); camadas.push([z1, recuar(p1, b * 0.72)]); }
    const curva = camadas.map(([z, p]) => p.map(([x, y]) => { const v = eixo === 'y' ? [x, -z, y] : eixo === 'x' ? [z, x, y] : [x, y, z]; return add(sub(pos, P.pos), girar(v, ang)); }));
    const face = (a, bb, c, d) => {
      const normal = unit(cross(sub(bb, a), sub(c, a))); const k = dados.length;
      for (const p of d ? [a, bb, c, d] : [a, bb, c]) dados.push({ p, normal, m, id: P.id });
      faces.push(k, k + 1, k + 2); if (d) faces.push(k, k + 2, k + 3);
    };
    for (const [i, j, k] of triangular(p0)) { face(curva[0][k], curva[0][j], curva[0][i]); face(curva.at(-1)[i], curva.at(-1)[j], curva.at(-1)[k]); }
    for (let l = 1; l < curva.length; l++) for (let i = 0; i < n; i++) { const j = (i + 1) % n; face(curva[l - 1][i], curva[l - 1][j], curva[l][j], curva[l][i]); }
  }
  const loft = (pos, perfis, m, b, ang) => volume(pos, perfis.map(([z, ...md]) => [z, secao(...md)]), m, b, ang);
  const box = (pos, [w, d, h], m, b, ang) => { b = Math.min(b, w * 0.38, d * 0.38, h * 0.38); volume(pos, [[-h / 2, secao(w, d, b)], [h / 2, secao(w, d, b)]], m, b, ang); };
  const cristal = (pos, w, d, h, m, ang) => loft(pos, [[0, w, d, w * 0.16], [h * 0.51, 0.79 * w, 0.77 * d, w * 0.12], [h, 0.28 * w, 0.32 * d, 0.05 * w]], m, 6, ang);
  const panel = (pts, y, d, m, b) => {
    const x = pts.reduce((s, p) => s + p[0], 0) / pts.length, z = pts.reduce((s, p) => s + p[1], 0) / pts.length;
    volume([x, y, z], [[-d / 2, ordem(pts.map((q) => sub(q, [x, z])))], [d / 2, ordem(pts.map((q) => sub(q, [x, z])))]], m, b, zero, 'y');
  };
  // caixa entre dois pontos (veios, garras, dentes) — como o "veio" do gorila
  const entre = (p, q, r, m, b = 3, w = r) => { const v = sub(q, p), D = Math.hypot(...v); box(mul(add(p, q), 0.5), [w, r, D + r * 0.44], m, b, [0, Math.acos(v[2] / D) / rad, Math.atan2(v[1], v[0]) / rad]); };
  // tronco que segue uma direção: perfis [distância, largura, altura, chanfro, desvioX, desvioAltura]
  const segmento = (pos, dir, perfis, m, b) => {
    const d = unit(dir), up = Math.abs(d[2]) > 0.95 ? [0, 1, 0] : [0, 0, 1];
    const X = unit(cross(d, up)), Y = cross(X, d);
    const camadas = perfis.map(([z, w, h, c, ox = 0, oy = 0]) => [z, secao(w, h, c, ox, oy)]);
    const n = camadas[0][1].length; let [z0, p0] = camadas[0], [z1, p1] = camadas.at(-1);
    b = Math.min(b, Math.abs(z1 - z0) * 0.42);
    if (b > 0) { camadas[0] = [z0 + b, p0]; camadas[camadas.length - 1] = [z1 - b, p1]; camadas.unshift([z0, recuar(p0, b * 0.72)]); camadas.push([z1, recuar(p1, b * 0.72)]); }
    const curva = camadas.map(([z, p]) => p.map(([x, y]) => sub(add(add(pos, mul(d, z)), add(mul(X, x), mul(Y, y))), P.pos)));
    const face = (a, bb, c, dd) => { const normal = unit(cross(sub(bb, a), sub(c, a))); const k = dados.length; for (const p of dd ? [a, bb, c, dd] : [a, bb, c]) dados.push({ p, normal, m, id: P.id }); faces.push(k, k + 1, k + 2); if (dd) faces.push(k, k + 2, k + 3); };
    for (const [i, j, k] of triangular(camadas[0][1])) { face(curva[0][i], curva[0][j], curva[0][k]); face(curva.at(-1)[k], curva.at(-1)[j], curva.at(-1)[i]); }
    for (let l = 1; l < curva.length; l++) for (let i = 0; i < n; i++) { const j = (i + 1) % n; face(curva[l - 1][j], curva[l - 1][i], curva[l][i], curva[l][j]); }
  };

  // casca de placas sobre um núcleo de lava: o brilho aparece nas frestas entre as fatias (como o gorila)
  const casca = (pos, dir, perfis, cores, b, fatias, nucleo, folga = 7) => {
    segmento(pos, dir, perfis.map(([z, w, h, c, ox = 0, oy = 0]) => [z, w * 0.9, h * 0.9, c * 0.9, ox, oy]), nucleo, b * 0.6);
    const at = (z) => { let i = 0; while (i < perfis.length - 2 && perfis[i + 1][0] < z) i++; const A = perfis[i], B = perfis[i + 1], u = Math.max(0, Math.min(1, (z - A[0]) / (B[0] - A[0]))); return A.map((v, k) => (k === 0 ? z : (v || 0) + ((B[k] || 0) - (v || 0)) * u)); };
    const z0 = perfis[0][0], z1 = perfis.at(-1)[0];
    for (let k = 0; k < fatias; k++) {
      const a = z0 + (z1 - z0) * k / fatias + (k ? folga : 0), bb = z0 + (z1 - z0) * (k + 1) / fatias - (k < fatias - 1 ? folga : 0);
      const mid = (a + bb) / 2, inner = perfis.filter((q) => q[0] > a + 4 && q[0] < bb - 4);
      segmento(pos, dir, [at(a), ...inner, at(mid), at(bb)].sort((x, y) => x[0] - y[0]).filter((q, i, arr) => !i || q[0] - arr[i - 1][0] > 2), cores[k % cores.length], b);
    }
  };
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
  const coroa = junta('T • coroa', [0, 0, 0]);
  const toco = junta('T • toco da cauda', caudaPos[2], cauda[2]);
  const brilho = junta('T • brilho da posse', [0, -470, 880], cabeca);

  // ---------------------------------------------------------------- pelve e ventre
  P = pelve;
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
  P = torso;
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
    P = braco[s].ombro;
    segmento([s * 120, -345, 610], [0, -0.45, -0.89], [[-20, 112, 118, 30], [60, 100, 104, 26], [104, 84, 88, 22]], broto, 20);
    box([s * 128, -352, 612], [120, 120, 96], sombraV, 26, [0, s * 12, 0]);
    P = braco[s].mao;
    segmento([s * 140, -415, 525], [0, -0.92, -0.38], [[-10, 92, 92, 24], [70, 84, 80, 22], [104, 74, 70, 18]], folha, 16);
    for (const k of [-1, 0, 1]) cristal([s * 140 + k * 26, -508, 482], 30, 34, 62, osso, [150, -k * 14, 0]);
  }
  // ---------------------------------------------------------------- pescoço
  P = pescoco;
  casca([0, -360, 700], [0, -0.55, 0.83], [[0, 210, 220, 56], [110, 196, 206, 52], [200, 184, 196, 48]], [musgo, folha], 26, 2, brasa);
  segmento([0, -400, 660], [0, -0.55, 0.83], [[0, 140, 60, 20], [190, 130, 56, 18]], creme, 14);
  for (let i = 0; i < 3; i++) cristal([0, -330 - i * 40, 800 + i * 60], 96, 84, 180 - i * 10, espinho, [-36, 0, 0]);
  for (const s of [-1, 1]) { box([s * 92, -400, 770], [60, 150, 130], verde[s > 0 ? 2 : 4], 22, [-30, s * 14, 0]); entre([s * 80, -360, 730], [s * 70, -450, 860], 19, veio); }
  // ---------------------------------------------------------------- cabeça (crânio, olhos, dentes de cima)
  P = cabeca;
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
  P = mandibula;
  segmento([0, -460, 796], [0, -1, -0.12], [[0, 236, 120, 32], [180, 214, 112, 30], [306, 160, 86, 24]], creme2, 18);
  segmento([0, -470, 752], [0, -1, -0.1], [[0, 214, 64, 20], [260, 150, 56, 16]], musgo, 14);
  box([0, -590, 846], [176, 250, 22], gengiva, 6);
  box([0, -590, 856], [104, 190, 16], lingua, 6);
  for (const s of [-1, 1]) for (let i = 0; i < 5; i++) cristal([s * (84 - i * 7), -540 - i * 48, 840], 28, 30, 64 - i * 5, osso, [0, s * 6, 0]);
  for (const s of [-1, 1]) entre([s * 80, -500, 760], [s * 60, -680, 740], 15, veio);
  // ---------------------------------------------------------------- cauda (seis segmentos que afinam e sobem na ponta)
  const largura = [240, 200, 160, 124, 92, 64];
  cauda.forEach((j, i) => {
    P = j; const a = caudaPos[i], b = caudaPos[i + 1] || [0, 1010, 610]; const w = largura[i], w2 = largura[i + 1] || 40;
    const dir = sub(b, a), L = Math.hypot(...dir);
    casca(a, dir, [[-10, w, w * 1.02, w * 0.26], [L * 0.5, (w + w2) * 0.53, (w + w2) * 0.52, w * 0.24], [L + 14, w2 * 1.05, w2 * 1.03, w2 * 0.26]], [verde[i % 2 ? 1 : 0], verde[i % 2 ? 0 : 3]], Math.min(26, w * 0.16), 2, i % 2 ? brasa : veio, Math.max(4, w * 0.05));
    segmento(add(a, [0, 0, -w * 0.32]), dir, [[0, w * 0.6, w * 0.24, w * 0.08], [L, w2 * 0.6, w2 * 0.22, w2 * 0.07]], creme, 8);
    for (const s of [-1, 1]) { box(add(mul(add(a, b), 0.5), [s * w * 0.38, 0, w * 0.12]), [w * 0.32, L * 0.5, w * 0.42], verde[(i + (s > 0 ? 2 : 3)) % 6], w * 0.08, [0, s * 14, 0]); entre(add(a, [s * w * 0.42, 0, w * 0.1]), add(b, [s * w2 * 0.42, 0, w2 * 0.1]), Math.max(12, w * 0.11), i % 2 ? brasa : veio); }
    cristal(add(mul(add(a, b), 0.5), [0, 0, w * 0.44]), w * 0.52, w * 0.44, w * 0.95, espinho, [24, 0, 0]);
  });
  // toco que aparece quando a cauda é cortada (lava exposta)
  P = toco; box([0, caudaPos[3][1] - 18, caudaPos[3][2]], [150, 30, 150], brasa, 16); box([0, caudaPos[3][1] - 8, caudaPos[3][2]], [96, 30, 96], veio, 10);
  // ---------------------------------------------------------------- pernas (coxa grossa, canela, pé com três garras)
  for (const s of [-1, 1]) {
    const { coxa, canela, pe } = perna[s];
    P = coxa;
    casca(coxa.pos, sub(canela.pos, coxa.pos), [[-60, 210, 250, 60], [70, 236, 268, 64], [180, 170, 196, 48], [214, 130, 150, 36]], [folha, musgo, broto], 28, 3, brasa);
    for (let i = 0; i < 3; i++) box(add(coxa.pos, [s * 70, -40 - i * 30, -40 - i * 55]), [100, 140, 120], verde[(i + 3) % 6], 28, [10, s * 20, 0]);
    entre(add(coxa.pos, [s * 100, -60, 20]), add(canela.pos, [s * 70, -40, 30]), 22, veio);
    P = canela;
    casca(canela.pos, sub(pe.pos, canela.pos), [[-30, 140, 150, 40], [100, 120, 120, 32], [200, 96, 100, 26]], [musgo, folha], 20, 2, brasa);
    box(add(canela.pos, [0, -20, -10]), [130, 120, 110], sombraV, 28);
    entre(add(canela.pos, [s * 56, -30, -20]), add(pe.pos, [s * 40, -20, 30]), 19, brasa);
    P = pe;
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
  P = coroa;
  for (let k = 0; k < 10; k++) { const a = k * Math.PI / 5, x = Math.sin(a), y = Math.cos(a); box([x * 92, y * 92, 0], [62, 22, 30], ouro, 5, [0, 0, -36 * k]); if (k % 2 === 0) cristal([x * 92, y * 92, 10], 52, 24, 64, ouro, [-y * 14, x * 14, -36 * k]); else box([x * 112, y * 112, 22], [14, 14, 14], ouroVivo, 2, [45, 45, 0]); }
  // brilho extra nos olhos quando um jogador controla a criatura
  P = brilho;
  for (const s of [-1, 1]) panel([[s * 76, 950], [s * 124, 960], [s * 126, 926], [s * 84, 920]], -580, 8, mat('6AF4FF', 0, 0.3, 1.9), 2);

  // ---------------------------------------------------------------- formato intercalado (20 bytes por vértice)
  const bytes = new Uint8Array(20 * dados.length), shorts = new Int16Array(bytes.buffer);
  for (let i = 0; i < dados.length; i++) {
    const { p, normal, m, id } = dados[i];
    for (let k = 0; k < 3; k++) { shorts[i * 10 + k] = Math.round(p[k] * 16); shorts[i * 10 + 3 + k] = Math.round(normal[k] * 32767); }
    const shade = 0.74 + 0.26 * Math.max(0, Math.min(1, normal[2] * 0.5 + 0.5)); // embaixo fica um pouco mais escuro
    bytes.set([...m.rgb, m.metal * 255, Math.min(255, m.luz * 127), 255 * shade, id, m.rug * 255], i * 20 + 12);
  }
  return { juntas, vertices: bytes, indices: new Uint32Array(faces), ids: { pelve, torso, pescoco, cabeca, mandibula, cauda, perna, braco, coroa, toco, brilho } };
}

// ------------------------------------------------------------------ matrizes (coluna maior, como o laboratório)
function mRot(rx, ry, rz) { // Rz · Rx · Ry
  const cx = Math.cos(rx), sx = Math.sin(rx), cy = Math.cos(ry), sy = Math.sin(ry), cz = Math.cos(rz), sz = Math.sin(rz);
  // Rx·Ry
  const a = [cy, sx * sy, -cx * sy, 0, cx, sx, sy, -sx * cy, cx * cy]; // colunas de Rx·Ry
  const r = new Float32Array(9);
  for (let c = 0; c < 3; c++) { const x = a[c * 3], y = a[c * 3 + 1], z = a[c * 3 + 2]; r[c * 3] = cz * x - sz * y; r[c * 3 + 1] = sz * x + cz * y; r[c * 3 + 2] = z; }
  return r;
}
function mulRot(a, b) { const r = new Float32Array(9); for (let c = 0; c < 3; c++) for (let i = 0; i < 3; i++) r[c * 3 + i] = a[i] * b[c * 3] + a[3 + i] * b[c * 3 + 1] + a[6 + i] * b[c * 3 + 2]; return r; }
const apply = (R, v) => [R[0] * v[0] + R[3] * v[1] + R[6] * v[2], R[1] * v[0] + R[4] * v[1] + R[7] * v[2], R[2] * v[0] + R[5] * v[1] + R[8] * v[2]];
const applyT = (R, v) => [R[0] * v[0] + R[1] * v[1] + R[2] * v[2], R[3] * v[0] + R[4] * v[1] + R[5] * v[2], R[6] * v[0] + R[7] * v[1] + R[8] * v[2]];

const S = (x) => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
const env = (t, a, b, c, d) => S((t - a) / (b - a)) * (1 - S((t - c) / (d - c)));

let LIB = null;
function lib() {
  if (LIB) return LIB;
  const T = construir();
  const g = new THREE.BufferGeometry();
  const i16 = new THREE.InterleavedBuffer(new Int16Array(T.vertices.buffer), 10), u8 = new THREE.InterleavedBuffer(T.vertices, 20);
  g.setAttribute('position', new THREE.InterleavedBufferAttribute(i16, 3, 0, false));
  g.setAttribute('normal', new THREE.InterleavedBufferAttribute(i16, 3, 3, true));
  g.setAttribute('rcol', new THREE.InterleavedBufferAttribute(u8, 4, 12, true));
  g.setAttribute('rpa', new THREE.InterleavedBufferAttribute(u8, 2, 16, true));
  g.setAttribute('joint', new THREE.InterleavedBufferAttribute(u8, 1, 18, false));
  g.setIndex(new THREE.Uint32BufferAttribute(T.indices, 1));
  g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 5, 0), 12);
  return (LIB = { T, geometry: g, triangles: T.indices.length / 3 });
}
export function preloadTirano() { lib(); }

const MODEL_H = 10.0; // topo da cabeça em repouso (m); a coroa flutua acima
const ACT_LEN = { bite: 0.5, spin: 0.75, roar: 1.15, shake: 0.5, punchR: 0.5 };

export class TiranoView {
  constructor(scene, type = 'tirano', { shared = {} } = {}) {
    const { T, geometry } = lib();
    this.T = T; this.type = type; this.B = BOSSES[type]; this.scene = scene;
    this.n = T.juntas.length; this.m = new Float32Array(this.n * 16);
    this.tex = new THREE.DataTexture(new Float32Array(4 * this.n * 4), 4, this.n, THREE.RGBAFormat, THREE.FloatType);
    this.tex.minFilter = this.tex.magFilter = THREE.NearestFilter; this.tex.needsUpdate = true;
    this.mat = heroMaterial(shared); this.mat.uniforms.palette.value = this.tex; this.mat.uniforms.scale3d.value = 0.01;
    this.mesh = new THREE.Mesh(geometry, this.mat);
    this.root = new THREE.Group(); this.root.add(this.mesh); scene.add(this.root);
    this.blob = new THREE.Mesh(BLOB_GEO, BLOB_MAT); this.blob.rotation.x = -Math.PI / 2; this.blob.renderOrder = 1; scene.add(this.blob);
    this.aura = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 10), new THREE.MeshBasicMaterial({ color: 0xffd34a, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.BackSide }));
    this.aura.scale.set(this.B.radius * 1.6, this.B.height * 0.7, this.B.radius * 2.4); this.aura.position.y = this.B.height * 0.5; this.root.add(this.aura);
    this.phase = 0; this.flash = 0; this.lastHp = null; this.downT = 0; this.prev = null; this.blendT = 1; this.key = ''; this.hurtT = 9;
    this.world = {}; // posições de mundo (modelo, m) de cada junta, para efeitos
  }
  // ---------------------------------------------------------------- pose procedural
  pose(s, now, dt) {
    const J = this.T.ids, R = {}; // rotações locais [rx, ry, rz]
    const rot = (j, x = 0, y = 0, z = 0) => { const r = R[j.id] || (R[j.id] = [0, 0, 0]); r[0] += x; r[1] += y; r[2] += z; };
    const root = { x: 0, y: 0, z: 0, rz: 0, rx: 0, ry: 0 };
    const broken = (id) => { const i = this.B.parts.findIndex((p) => p.id === id); return i >= 0 && s.pa && s.pa[i] === -1; };
    const sp = Math.hypot(s.vx || 0, s.vz || 0) / (s.sc || 1);
    // guarda a preparação e o tipo do golpe no início (o snapshot perde 'ca' quando o golpe sai)
    if (s.at !== this.castAt || (s.ca && !this.castKind)) { this.castAt = s.at; this.castW = s.ca ? s.ca[3] : (s.act === 'roar' ? 0.6 : 0.36); this.castKind = s.ca ? s.ca[0] : ''; }
    const t = now - s.at, act = s.act, windup = this.castW;
    const br = Math.sin(now * 1.7);
    // respiração, cauda viva e cabeça atenta
    rot(J.torso, -0.03 * br); rot(J.pescoco, 0.02 * br); rot(J.cabeca, 0.03 * Math.sin(now * 0.9), 0, 0.08 * Math.sin(now * 0.43));
    J.cauda.forEach((c, i) => rot(c, 0.015 * Math.sin(now * 1.3 + i * 0.6), 0, 0.07 * Math.sin(now * 1.1 - i * 0.55) * (0.5 + i * 0.2)));
    rot(J.mandibula, 0.13 + 0.05 * Math.max(0, br));
    for (const s2 of [-1, 1]) { rot(J.braco[s2].ombro, 0.12 + 0.06 * Math.sin(now * 2.1 + s2)); rot(J.braco[s2].mao, -0.2 + 0.08 * Math.sin(now * 2.6 + s2)); }
    // ---- passada (pés plantados por cinemática inversa)
    const limp = broken('pernas');
    let stride = 0, lift = 0;
    if (sp > 0.6 && !s.dn) {
      const run = sp > 9;
      const T = Math.max(0.9, Math.min(2.1, 2.3 - sp * 0.12)) * (limp ? 1.25 : 1);
      this.phase = (this.phase + dt / T) % 1;
      stride = Math.min(run ? 820 : 640, sp * 100 * 0.62 * T); lift = run ? 150 : 105;
      const bob = Math.abs(Math.sin(this.phase * Math.PI * 2));
      root.z -= (run ? 34 : 22) * (1 - bob); root.ry += Math.sin(this.phase * Math.PI * 2) * 0.035;
      rot(J.pelve, run ? 0.1 : 0.04);
      rot(J.pescoco, run ? 0.08 : 0.03); rot(J.cabeca, -(run ? 0.12 : 0.05) + 0.04 * Math.sin(this.phase * Math.PI * 4));
      J.cauda.forEach((c, i) => rot(c, run ? -0.035 : -0.01, 0, -0.09 * Math.sin(this.phase * Math.PI * 2 - i * 0.5)));
      if (limp) { root.ry += 0.08 * Math.max(0, Math.sin(this.phase * Math.PI * 2)); root.z -= 26 * Math.max(0, Math.sin(this.phase * Math.PI * 2)); }
    } else this.phase = 0;
    // ---- golpes (antecipação → impacto no fim da preparação → recuperação)
    const k = (a, b) => S((t - a) / (b - a));
    if (!s.dn && act === 'bite') {
      const devour = this.castKind === 'devour';
      const pre = k(0, windup), hit = k(windup - 0.08, windup + 0.05), rec = k(windup + 0.15, windup + (devour ? 0.85 : 0.5));
      const big = devour ? 1.5 : 1;
      const lean = (pre * (1 - hit) * -0.25 + hit * (1 - rec) * 0.42) * big;
      rot(J.pelve, lean * 0.35); rot(J.torso, lean * 0.4); rot(J.pescoco, lean * 0.6, 0, 0); rot(J.cabeca, -pre * (1 - hit) * 0.25 * big + hit * (1 - rec) * 0.2);
      rot(J.mandibula, (pre * (1 - hit) * 0.75 + (devour ? env(t, windup + 0.15, windup + 0.3, windup + 0.45, windup + 0.6) * 0.5 : 0)) * big);
      root.y -= hit * (1 - rec) * 120 * big;
      if (devour) { const gulp = env(t, windup + 0.3, windup + 0.5, windup + 0.7, windup + 0.95); rot(J.pescoco, -gulp * 0.5); rot(J.cabeca, -gulp * 0.4); }
      J.cauda.forEach((c, i) => rot(c, -lean * 0.12, 0, 0));
    }
    if (!s.dn && act === 'spin') { // varrida de cauda: torce para o lado, depois gira inteiro
      const pre = k(0, windup), spin = k(windup - 0.05, windup + 0.5), rec = k(windup + 0.5, windup + 0.8);
      root.rz += -pre * (1 - spin) * 0.6 + spin * Math.PI * 2;
      J.cauda.forEach((c, i) => rot(c, -0.06 * spin * (1 - rec), 0, (pre * (1 - spin) * 0.18 - env(t, windup - 0.05, windup + 0.1, windup + 0.4, windup + 0.6) * 0.22) * (1 + i * 0.25)));
      rot(J.pelve, pre * (1 - rec) * 0.12); root.z -= pre * (1 - rec) * 50;
      rot(J.cabeca, 0, 0, pre * (1 - spin) * 0.4);
    }
    if (!s.dn && act === 'roar') { // empina, abre a bocarra e treme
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
    if (this.hurtT < 0.35) { const h = Math.sin(Math.min(1, this.hurtT / 0.35) * Math.PI); rot(J.pescoco, -0.12 * h); rot(J.cabeca, -0.1 * h, 0.08 * h); rot(J.torso, -0.05 * h); }
    if (s.st && !s.dn) { rot(J.pescoco, 0.35, 0, 0.12 * Math.sin(now * 3)); rot(J.cabeca, 0.3, 0.2 * Math.sin(now * 2.2)); rot(J.mandibula, 0.3); root.ry += 0.06 * Math.sin(now * 2.6); root.z -= 40; J.cauda.forEach((c) => rot(c, 0.05)); }
    if (s.dn) { // desaba de lado
      this.downT += dt; const d = S(this.downT / 0.9);
      root.ry += d * 1.3; root.z -= d * 330; root.x += d * 120;
      rot(J.pescoco, d * 0.3, 0, d * 0.4); rot(J.cabeca, d * 0.2); rot(J.mandibula, d * 0.5);
      J.cauda.forEach((c) => rot(c, d * 0.05, 0, d * 0.12));
    } else this.downT = 0;
    // ---- partes quebradas
    if (broken('mandibula')) rot(J.mandibula, 0.38 + 0.06 * Math.sin(now * 3.1), 0.12);
    if (broken('bracinhos')) for (const s2 of [-1, 1]) { rot(J.braco[s2].ombro, 0.7); rot(J.braco[s2].mao, 0.5); }
    return { R, root, stride, lift, limp };
  }
  /** cinemática direta + pernas por cinemática inversa no plano sagital */
  solve(P, s) {
    const T = this.T, J = T.ids, n = this.n, m = this.m;
    const W = new Array(n), Wp = new Array(n);
    const rootR = mRot(P.root.rx, P.root.ry, P.root.rz), rootP = [P.root.x, P.root.y, P.root.z];
    const local = (j) => { const r = P.R[j.id] || [0, 0, 0]; return mRot(r[0], r[1], r[2]); };
    const order = T.juntas; // pais sempre antes dos filhos
    const footTargets = {};
    for (const side of [-1, 1]) {
      const pe = J.perna[side].pe; const ph = (this.phaseFor(side, P) + 1) % 1;
      let y = pe.pos[1], z = 0, toe = 0;
      if (P.stride > 0) {
        const st = 0.62; // fração apoiada no chão
        if (ph < st) { const u = ph / st; y = pe.pos[1] + P.stride * (u - 0.5); }
        else { const u = (ph - st) / (1 - st); y = pe.pos[1] + P.stride * (0.5 - u); z = Math.sin(u * Math.PI) * P.lift * (P.limp && side > 0 ? 0.5 : 1); toe = Math.sin(u * Math.PI) * 0.5; }
      }
      // os pés acompanham o giro do corpo (e, caído, o corpo inteiro), mas não o balanço
      const q = [pe.pos[0], y, pe.pos[2] + z];
      footTargets[side] = { p: s.dn ? add(rootP, apply(rootR, q)) : add([P.root.x, P.root.y, 0], apply(mRot(0, 0, P.root.rz), q)), toe };
    }
    for (const j of order) {
      let R, pos;
      if (j.pai == null) {
        if (j === J.coroa) continue;
        R = mulRot(rootR, local(j)); pos = add(rootP, apply(rootR, j.pos));
      } else {
        const pR = W[j.pai.id], pp = Wp[j.pai.id];
        R = mulRot(pR, local(j)); pos = add(pp, apply(pR, sub(j.pos, j.pai.pos)));
      }
      // pernas: coxa e canela resolvidas para o pé alcançar o alvo
      const side = j.nome.endsWith(' -1') ? -1 : 1;
      if (j.nome.startsWith('T • coxa')) {
        const { coxa, canela, pe } = J.perna[side];
        const L1 = Math.hypot(...sub(canela.pos, coxa.pos)), L2 = Math.hypot(...sub(pe.pos, canela.pos));
        const pR = W[coxa.pai.id];
        const tgt = applyT(pR, sub(footTargets[side].p, Wp[coxa.pai.id])); // alvo no espaço da pelve
        const hip = sub(coxa.pos, coxa.pai.pos);
        const dy = tgt[1] - hip[1], dz = tgt[2] - hip[2]; let d = Math.hypot(dy, dz); d = Math.max(Math.abs(L1 - L2) + 1, Math.min(L1 + L2 - 1, d));
        const base = Math.atan2(dz, dy), cb = Math.max(-1, Math.min(1, (L1 * L1 + d * d - L2 * L2) / (2 * L1 * d))), beta = Math.acos(cb);
        // joelho para a frente (y menor)
        const a1 = base - beta, a2 = base + beta;
        const kA = [Math.cos(a1) * L1, Math.sin(a1) * L1], kB = [Math.cos(a2) * L1, Math.sin(a2) * L1];
        const knee = kA[0] < kB[0] ? kA : kB;
        const u1 = Math.atan2(knee[1], knee[0]), ft = [dy - knee[0], dz - knee[1]], u2 = Math.atan2(ft[1], ft[0]);
        const r1 = Math.atan2(canela.pos[2] - coxa.pos[2], canela.pos[1] - coxa.pos[1]), r2 = Math.atan2(pe.pos[2] - canela.pos[2], pe.pos[1] - canela.pos[1]);
        const th1 = u1 - r1, th2w = u2 - r2;
        this.ik = this.ik || {}; this.ik[side] = { th1, th2: th2w - th1, foot: -th2w + footTargets[side].toe };
        R = mulRot(pR, mRot(th1, 0, 0));
      }
      if (j.nome.startsWith('T • canela')) { const pR = W[j.pai.id]; R = mulRot(pR, mRot(this.ik[side].th2, 0, 0)); }
      if (j.nome.startsWith('T • pé')) { const pR = W[j.pai.id]; R = mulRot(pR, mRot(this.ik[side].foot, 0, 0)); }
      W[j.id] = R; Wp[j.id] = pos;
    }
    // coroa: flutua acima da cabeça e gira devagar
    { const h = Wp[J.cabeca.id], hr = W[J.cabeca.id]; const top = add(h, apply(hr, [0, -60, 190])); top[2] = Math.max(top[2], h[2] + 150);
      W[J.coroa.id] = mRot(0.12, 0, this.spin); Wp[J.coroa.id] = add(top, [0, 0, 18 * Math.sin(this.spin * 2.3)]); }
    // grava (cm → m) no formato do shader: m[15] multiplica o brilho
    for (let i = 0; i < n; i++) {
      const o = i * 16, R = W[i], p = Wp[i];
      if (!R) { m.fill(0, o, o + 16); continue; }
      m[o] = R[0]; m[o + 1] = R[1]; m[o + 2] = R[2]; m[o + 3] = 0; m[o + 4] = R[3]; m[o + 5] = R[4]; m[o + 6] = R[5]; m[o + 7] = 0;
      m[o + 8] = R[6]; m[o + 9] = R[7]; m[o + 10] = R[8]; m[o + 11] = 0; m[o + 12] = p[0] / 100; m[o + 13] = p[1] / 100; m[o + 14] = p[2] / 100; m[o + 15] = 1;
      this.world[i] = [p[0] / 100, p[1] / 100, p[2] / 100];
    }
  }
  phaseFor(side, P) { return P.stride > 0 ? this.phase + (side > 0 ? 0.5 : 0) : 0; }
  hide(j) { const o = j.id * 16; this.m.fill(0, o, o + 15); }
  update(s, now, dt, view) {
    const J = this.T.ids, r = this.root;
    const k = (this.B.height / MODEL_H) * (s.sc || 1);
    r.position.set(s.x, s.y, s.z); r.rotation.y = s.yw; r.scale.setScalar(k);
    if (this.lastHp !== null && s.hp < this.lastHp - 1) { this.flash = 1; this.hurtT = 0; }
    this.lastHp = s.hp; this.hurtT += dt; this.flash = Math.max(0, this.flash - dt * 6);
    this.spin = (this.spin || 0) + dt * 0.6;
    const P = this.pose(s, now, dt);
    // transição suave entre ações (mistura das rotações locais)
    const key = (s.dn ? 'dn' : '') + (s.st ? 'st' : '') + (ACT_LEN[s.act] && now - s.at < ACT_LEN[s.act] + (this.castW || 0.4) ? s.act : '');
    if (key !== this.key) { this.from = this.prev; this.blendT = 0; this.key = key; }
    if (this.from && this.blendT < 0.18) {
      this.blendT += dt; const w = S(this.blendT / 0.18);
      for (const id in this.from.R) { const a = this.from.R[id], b = P.R[id] || (P.R[id] = [0, 0, 0]); for (let i = 0; i < 3; i++) b[i] = a[i] + (b[i] - a[i]) * w; }
      for (const q of ['x', 'y', 'z', 'rx', 'ry']) P.root[q] = this.from.root[q] + (P.root[q] - this.from.root[q]) * w;
    }
    this.prev = { R: Object.fromEntries(Object.entries(P.R).map(([a, b]) => [a, b.slice()])), root: { ...P.root } };
    this.solve(P, s);
    // partes quebradas: cauda cortada some (fica o toco em brasa); regiões quebradas perdem o brilho
    const broken = (id) => { const i = this.B.parts.findIndex((p) => p.id === id); return i >= 0 && s.pa && s.pa[i] === -1; };
    if (broken('cauda')) { for (let i = 3; i < 6; i++) this.hide(J.cauda[i]); } else this.hide(J.toco);
    if (s.c == null) this.hide(J.brilho);
    const dim = (list) => { for (const j of list) this.m[j.id * 16 + 15] = 0.12; };
    if (broken('mandibula')) dim([J.cabeca, J.mandibula]);
    if (broken('bracinhos')) dim([J.braco[-1].ombro, J.braco[-1].mao, J.braco[1].ombro, J.braco[1].mao]);
    if (broken('pernas')) dim([J.perna[-1].coxa, J.perna[-1].canela, J.perna[1].coxa, J.perna[1].canela]);
    if (s.st) { const f = 0.5 + 0.5 * Math.sin(now * 9); this.m[J.cabeca.id * 16 + 15] *= f; }
    this.tex.image.data.set(this.m); this.tex.needsUpdate = true;
    this.mat.uniforms.flash.value = this.flash * 0.45; this.mat.uniforms.flashCol.value.set(0xfff0c0);
    // sombra no chão e aura
    const fy = view && view.world ? view.world.floorBelow(s.x, s.y + 2, s.z) : s.y;
    this.blob.visible = fy > -50; this.blob.position.set(s.x, fy + 0.05, s.z); this.blob.scale.set(k, k * 1.6, 1); this.blob.rotation.z = -s.yw;
    const aura = s.bf ? 0.22 : s.ev ? 0.14 : 0; this.aura.material.opacity += (aura - this.aura.material.opacity) * 0.1;
  }
  partWorld(name, out = new THREE.Vector3()) {
    const J = this.T.ids;
    const j = { head: J.cabeca, jaw: J.mandibula, tail: J.cauda[4], root: J.pelve, core: J.torso, chest: J.torso }[name] || J.pelve;
    const p = this.world[j.id]; if (!p) return this.root.getWorldPosition(out);
    out.set(p[0], p[2], -p[1]); this.root.updateMatrixWorld(); return out.applyMatrix4(this.root.matrixWorld);
  }
  dispose() { this.scene.remove(this.root); this.scene.remove(this.blob); this.tex.dispose(); this.mat.dispose(); this.aura.geometry.dispose(); this.aura.material.dispose(); }
}
const BLOB_GEO = new THREE.CircleGeometry(2.4, 28);
const BLOB_MAT = new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.36, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });

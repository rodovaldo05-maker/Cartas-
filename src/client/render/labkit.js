// Kit das criaturas no estilo do "Laboratório de movimento V10" (o mesmo do Gorila Vulcânico):
// malha paramétrica facetada (seções chanfradas, placas, cristais e veios que brilham), no formato de
// vértice do laboratório (20 bytes) e desenhada pelo shader do guerreiro; animação procedural por juntas,
// com pernas plantadas no chão por cinemática inversa.
// Eixos do modelo como no laboratório: Z para cima, frente em -Y, lado -X é o direito da criatura. Unidade: cm.
import * as THREE from 'three';
import { heroMaterial } from './hero.js';
import { BOSSES } from '../../shared/bosses.js';

// ------------------------------------------------------------------ vetores e contornos
export const rad = Math.PI / 180;
const zero = [0, 0, 0];
export const sub = (a, b) => a.map((v, i) => v - b[i]), add = (a, b) => a.map((v, i) => v + b[i]), mul = (a, k) => a.map((v) => v * k);
export const unit = (a) => mul(a, 1 / (Math.hypot(...a) || 1));
export const cross = ([x, y, z], [u, v, w]) => [y * w - z * v, z * u - x * w, x * v - y * u];
export const lerp3 = (a, b, u) => a.map((v, i) => v + (b[i] - v) * u);
function girar([x, y, z], ang) {
  const [a, b, c] = ang.map((v) => v * rad), { cos, sin } = Math;
  [y, z] = [y * cos(a) - z * sin(a), y * sin(a) + z * cos(a)];
  [x, z] = [x * cos(b) + z * sin(b), -x * sin(b) + z * cos(b)];
  return [x * cos(c) - y * sin(c), x * sin(c) + y * cos(c), z];
}
const area = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
export function ordem(p) { let s = 0; for (let i = 0; i < p.length; i++) s += area(zero, p[i], p[(i + 1) % p.length]); return s > 0 ? p : p.slice().reverse(); }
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
export function secao(w, d, c, x = 0, y = 0) {
  const a = w / 2, h = d / 2; c = Math.min(c, a * 0.9, h * 0.9);
  return [[-a + c, -h], [a - c, -h], [a, -h + c], [a, h - c], [a - c, h], [-a + c, h], [-a, h - c], [-a, -h + c]].map((p) => add(p, [x, y]));
}
/** material: cor, metal, rugosidade, luz (brilho próprio; > 1 brilha forte) */
export function mat(hex, metal = 0, rug = 0.55, luz = 0) { return { rgb: hex.match(/../g).map((s) => parseInt(s, 16)), metal, rug, luz }; }

// ------------------------------------------------------------------ construtor de malha
export function builder() {
  const juntas = [], dados = [], faces = [];
  let P = null;
  const junta = (nome, pos, pai = null) => { const j = { nome, pos, pai, id: juntas.length }; juntas.push(j); return j; };
  const at = (j) => { P = j; };
  const pushFace = (a, bb, c, d) => {
    const normal = unit(cross(sub(bb, a), sub(c, a))); const k = dados.length;
    for (const p of d ? [a, bb, c, d] : [a, bb, c]) dados.push({ p, normal, m: pushFace.m, id: P.id });
    faces.push(k, k + 1, k + 2); if (d) faces.push(k, k + 2, k + 3);
  };
  const face = (m) => (a, b, c, d) => { pushFace.m = m; pushFace(a, b, c, d); };
  function volume(pos, camadas, m, b = 0, ang = zero, eixo = 'z') {
    const n = camadas[0][1].length;
    const [z0, p0] = camadas[0], [z1, p1] = camadas.at(-1);
    b = Math.min(b, Math.abs(z1 - z0) * 0.42);
    if (b > 0) { camadas[0] = [z0 + b, p0]; camadas[camadas.length - 1] = [z1 - b, p1]; camadas.unshift([z0, recuar(p0, b * 0.72)]); camadas.push([z1, recuar(p1, b * 0.72)]); }
    const curva = camadas.map(([z, p]) => p.map(([x, y]) => { const v = eixo === 'y' ? [x, -z, y] : eixo === 'x' ? [z, x, y] : [x, y, z]; return add(sub(pos, P.pos), girar(v, ang)); }));
    const f = face(m);
    for (const [i, j, k] of triangular(p0)) { f(curva[0][k], curva[0][j], curva[0][i]); f(curva.at(-1)[i], curva.at(-1)[j], curva.at(-1)[k]); }
    for (let l = 1; l < curva.length; l++) for (let i = 0; i < n; i++) { const j = (i + 1) % n; f(curva[l - 1][i], curva[l - 1][j], curva[l][j], curva[l][i]); }
  }
  const loft = (pos, perfis, m, b, ang) => volume(pos, perfis.map(([z, ...md]) => [z, secao(...md)]), m, b, ang);
  const box = (pos, [w, d, h], m, b, ang) => { b = Math.min(b, w * 0.38, d * 0.38, h * 0.38); volume(pos, [[-h / 2, secao(w, d, b)], [h / 2, secao(w, d, b)]], m, b, ang); };
  const cristal = (pos, w, d, h, m, ang) => loft(pos, [[0, w, d, w * 0.16], [h * 0.51, 0.79 * w, 0.77 * d, w * 0.12], [h, 0.28 * w, 0.32 * d, 0.05 * w]], m, 6, ang);
  /** contorno [x, z] extrudado na direção Y (de frente) */
  const panel = (pts, y, d, m, b) => {
    const x = pts.reduce((s, p) => s + p[0], 0) / pts.length, z = pts.reduce((s, p) => s + p[1], 0) / pts.length;
    volume([x, y, z], [[-d / 2, ordem(pts.map((q) => sub(q, [x, z])))], [d / 2, ordem(pts.map((q) => sub(q, [x, z])))]], m, b, zero, 'y');
  };
  /** contorno [x, y] extrudado na vertical (visto de cima: asas, barbatanas, placas deitadas) */
  const flat = (pts, z, d, m, b) => {
    const x = pts.reduce((s, p) => s + p[0], 0) / pts.length, y = pts.reduce((s, p) => s + p[1], 0) / pts.length;
    volume([x, y, z], [[-d / 2, ordem(pts.map((q) => sub(q, [x, y])))], [d / 2, ordem(pts.map((q) => sub(q, [x, y])))]], m, b, zero, 'z');
  };
  /** contorno [y, z] extrudado de lado (perfil: barbatanas, cristas) */
  const side = (pts, x, d, m, b) => {
    const y = pts.reduce((s, p) => s + p[0], 0) / pts.length, z = pts.reduce((s, p) => s + p[1], 0) / pts.length;
    volume([x, y, z], [[-d / 2, ordem(pts.map((q) => sub(q, [y, z])))], [d / 2, ordem(pts.map((q) => sub(q, [y, z])))]], m, b, zero, 'x');
  };
  // caixa entre dois pontos (veios, garras, dentes)
  const entre = (p, q, r, m, b = 3, w = r) => { const v = sub(q, p), D = Math.hypot(...v); box(mul(add(p, q), 0.5), [w, r, D + r * 0.44], m, b, [0, Math.acos(v[2] / D) / rad, Math.atan2(v[1], v[0]) / rad]); };
  // tronco que segue uma direção: perfis [distância, largura, altura, chanfro, desvioX, desvioAltura]
  const segmento = (pos, dir, perfis, m, b) => {
    const d = unit(dir), up = Math.abs(d[2]) > 0.95 ? [0, 1, 0] : [0, 0, 1];
    const X = unit(cross(d, up)), Y = cross(X, d);
    const camadas = perfis.map(([z, w, h, c, ox = 0, oy = 0]) => [z, secao(w, h, c, ox, oy)]);
    const n = camadas[0][1].length; const [z0, p0] = camadas[0], [z1, p1] = camadas.at(-1);
    b = Math.min(b, Math.abs(z1 - z0) * 0.42);
    if (b > 0) { camadas[0] = [z0 + b, p0]; camadas[camadas.length - 1] = [z1 - b, p1]; camadas.unshift([z0, recuar(p0, b * 0.72)]); camadas.push([z1, recuar(p1, b * 0.72)]); }
    const curva = camadas.map(([z, p]) => p.map(([x, y]) => sub(add(add(pos, mul(d, z)), add(mul(X, x), mul(Y, y))), P.pos)));
    const f = face(m);
    for (const [i, j, k] of triangular(camadas[0][1])) { f(curva[0][i], curva[0][j], curva[0][k]); f(curva.at(-1)[k], curva.at(-1)[j], curva.at(-1)[i]); }
    for (let l = 1; l < curva.length; l++) for (let i = 0; i < n; i++) { const j = (i + 1) % n; f(curva[l - 1][j], curva[l - 1][i], curva[l][i], curva[l][j]); }
  };
  // casca de placas sobre um núcleo aceso: o brilho aparece nas frestas entre as fatias (como o gorila)
  const casca = (pos, dir, perfis, cores, b, fatias, nucleo, folga = 7) => {
    segmento(pos, dir, perfis.map(([z, w, h, c, ox = 0, oy = 0]) => [z, w * 0.9, h * 0.9, c * 0.9, ox, oy]), nucleo, b * 0.6);
    const atZ = (z) => { let i = 0; while (i < perfis.length - 2 && perfis[i + 1][0] < z) i++; const A = perfis[i], B = perfis[i + 1], u = Math.max(0, Math.min(1, (z - A[0]) / (B[0] - A[0]))); return A.map((v, k) => (k === 0 ? z : (v || 0) + ((B[k] || 0) - (v || 0)) * u)); };
    const z0 = perfis[0][0], z1 = perfis.at(-1)[0];
    for (let k = 0; k < fatias; k++) {
      const a = z0 + (z1 - z0) * k / fatias + (k ? folga : 0), bb = z0 + (z1 - z0) * (k + 1) / fatias - (k < fatias - 1 ? folga : 0);
      const mid = (a + bb) / 2, inner = perfis.filter((q) => q[0] > a + 4 && q[0] < bb - 4);
      segmento(pos, dir, [atZ(a), ...inner, atZ(mid), atZ(bb)].sort((x, y) => x[0] - y[0]).filter((q, i, arr) => !i || q[0] - arr[i - 1][0] > 2), cores[k % cores.length], b);
    }
  };
  /** coroa flutuante (auréola de ouro como na referência), centrada na junta atual */
  const coroa = (ouro, ouroVivo, r = 92) => {
    for (let k = 0; k < 10; k++) { const a = k * Math.PI / 5, x = Math.sin(a), y = Math.cos(a); box([x * r, y * r, 0], [r * 0.67, 22, 30], ouro, 5, [0, 0, -36 * k]); if (k % 2 === 0) cristal([x * r, y * r, 10], 52, 24, 64, ouro, [-y * 14, x * 14, -36 * k]); else box([x * (r + 20), y * (r + 20), 22], [14, 14, 14], ouroVivo, 2, [45, 45, 0]); }
  };
  /** gema hexagonal com moldura de ouro, voltada para a frente (-Y) */
  const gema = (cx, y, cz, r, gm, ouro, ang = 0) => {
    const hex = Array.from({ length: 6 }, (_, i) => [cx + Math.cos(i * Math.PI / 3 + ang) * r, cz + Math.sin(i * Math.PI / 3 + ang) * r * 1.2]);
    panel(hex, y, r * 0.6, gm, r * 0.14);
    const R = r * 1.38;
    for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 + ang; entre([cx + Math.cos(a) * R, y + 6, cz + Math.sin(a) * R * 1.1], [cx + Math.cos(a + Math.PI / 3) * R, y + 6, cz + Math.sin(a + Math.PI / 3) * R * 1.1], r * 0.38, ouro, 4, r * 0.45); }
    for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + Math.PI / 4; cristal([cx + Math.cos(a) * R * 1.2, y + 10, cz + Math.sin(a) * R * 1.2], r * 0.52, r * 0.45, r * 0.83, ouro, [0, Math.sin(a) * 60, -Math.cos(a) * 60]); }
  };
  /** pena / lâmina chata no plano X-Z (de frente), da base até a ponta; borda acesa opcional atrás */
  const pena = (base, tip, w, y, m, rim = null, d = 16) => {
    const v = [tip[0] - base[0], tip[1] - base[1]], L = Math.hypot(...v) || 1, n = [-v[1] / L, v[0] / L];
    const at = (u, k) => [base[0] + v[0] * u + n[0] * w * k, base[1] + v[1] * u + n[1] * w * k];
    const pts = [at(0, 0.32), at(0.55, 0.5), tip, at(0.55, -0.5), at(0, -0.32)];
    panel(pts, y, d, m, Math.min(4, w * 0.08));
    if (rim) { const c = at(0.45, 0); panel(pts.map((p) => [c[0] + (p[0] - c[0]) * 1.14, c[1] + (p[1] - c[1]) * 1.1]), y + d * 0.5 + 3, 6, rim, 2); }
  };
  function pack() {
    const bytes = new Uint8Array(20 * dados.length), shorts = new Int16Array(bytes.buffer);
    for (let i = 0; i < dados.length; i++) {
      const { p, normal, m, id } = dados[i];
      for (let k = 0; k < 3; k++) { shorts[i * 10 + k] = Math.round(p[k] * 16); shorts[i * 10 + 3 + k] = Math.round(normal[k] * 32767); }
      const shade = 0.74 + 0.26 * Math.max(0, Math.min(1, normal[2] * 0.5 + 0.5)); // embaixo fica um pouco mais escuro
      bytes.set([...m.rgb, m.metal * 255, Math.min(255, m.luz * 127), 255 * shade, id, m.rug * 255], i * 20 + 12);
    }
    return { juntas, vertices: bytes, indices: new Uint32Array(faces) };
  }
  return { juntas, junta, at, volume, loft, box, cristal, panel, flat, side, entre, segmento, casca, coroa, gema, pena, pack, get P() { return P; } };
}

/** geometria Three.js a partir do pacote de 20 bytes por vértice */
export function geometryOf(T, center = [0, 5, 0], radius = 12) {
  const g = new THREE.BufferGeometry();
  const i16 = new THREE.InterleavedBuffer(new Int16Array(T.vertices.buffer), 10), u8 = new THREE.InterleavedBuffer(T.vertices, 20);
  g.setAttribute('position', new THREE.InterleavedBufferAttribute(i16, 3, 0, false));
  g.setAttribute('normal', new THREE.InterleavedBufferAttribute(i16, 3, 3, true));
  g.setAttribute('rcol', new THREE.InterleavedBufferAttribute(u8, 4, 12, true));
  g.setAttribute('rpa', new THREE.InterleavedBufferAttribute(u8, 2, 16, true));
  g.setAttribute('joint', new THREE.InterleavedBufferAttribute(u8, 1, 18, false));
  g.setIndex(new THREE.Uint32BufferAttribute(T.indices, 1));
  g.boundingSphere = new THREE.Sphere(new THREE.Vector3(...center), radius);
  return g;
}

// ------------------------------------------------------------------ matrizes (coluna maior, como o laboratório)
export function mRot(rx, ry, rz) { // Rz · Rx · Ry
  const cx = Math.cos(rx), sx = Math.sin(rx), cy = Math.cos(ry), sy = Math.sin(ry), cz = Math.cos(rz), sz = Math.sin(rz);
  const a = [cy, sx * sy, -cx * sy, 0, cx, sx, sy, -sx * cy, cx * cy]; // colunas de Rx·Ry
  const r = new Float32Array(9);
  for (let c = 0; c < 3; c++) { const x = a[c * 3], y = a[c * 3 + 1], z = a[c * 3 + 2]; r[c * 3] = cz * x - sz * y; r[c * 3 + 1] = sz * x + cz * y; r[c * 3 + 2] = z; }
  return r;
}
export function mulRot(a, b) { const r = new Float32Array(9); for (let c = 0; c < 3; c++) for (let i = 0; i < 3; i++) r[c * 3 + i] = a[i] * b[c * 3] + a[3 + i] * b[c * 3 + 1] + a[6 + i] * b[c * 3 + 2]; return r; }
export const apply = (R, v) => [R[0] * v[0] + R[3] * v[1] + R[6] * v[2], R[1] * v[0] + R[4] * v[1] + R[7] * v[2], R[2] * v[0] + R[5] * v[1] + R[8] * v[2]];
export const applyT = (R, v) => [R[0] * v[0] + R[1] * v[1] + R[2] * v[2], R[3] * v[0] + R[4] * v[1] + R[5] * v[2], R[6] * v[0] + R[7] * v[1] + R[8] * v[2]];
export const S = (x) => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
export const env = (t, a, b, c, d) => S((t - a) / (b - a)) * (1 - S((t - c) / (d - c)));

// ------------------------------------------------------------------ vista genérica
const BLOB_GEO = new THREE.CircleGeometry(2.4, 28);
const BLOB_MAT = new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.36, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });

/**
 * spec: {
 *   lib(): { T, geometry }             malha pronta (T.ids: juntas nomeadas)
 *   modelH                              altura de referência do modelo (m) que vira BOSSES[type].height
 *   actLen: { act: duração }            ações que entram na mistura suave
 *   pose(h)                             preenche rotações locais com h.rot(junta, rx, ry, rz) e h.root
 *   legs(J): [{ coxa, canela, pe, off, knee: -1 joelho à frente | 1 para trás, st }]  pernas plantadas
 *   crown(J): { head, up: [x, y, z] }   a coroa flutua sobre a cabeça
 *   finish(h)                           esconde/escurece partes quebradas
 *   points(J): { head, jaw, root, ... } juntas para efeitos
 *   blob: [largura, comprimento]
 *   strideK, liftK
 * }
 */
export class LabView {
  constructor(scene, type, { shared = {} } = {}, spec) {
    const { T, geometry } = spec.lib();
    this.spec = spec; this.T = T; this.type = type; this.B = BOSSES[type]; this.scene = scene;
    this.n = T.juntas.length; this.m = new Float32Array(this.n * 16);
    this.tex = new THREE.DataTexture(new Float32Array(4 * this.n * 4), 4, this.n, THREE.RGBAFormat, THREE.FloatType);
    this.tex.minFilter = this.tex.magFilter = THREE.NearestFilter; this.tex.needsUpdate = true;
    this.mat = heroMaterial(shared); this.mat.uniforms.palette.value = this.tex; this.mat.uniforms.scale3d.value = 0.01;
    this.mesh = new THREE.Mesh(geometry, this.mat);
    this.root = new THREE.Group(); this.root.add(this.mesh); scene.add(this.root);
    this.blob = new THREE.Mesh(BLOB_GEO, BLOB_MAT); this.blob.rotation.x = -Math.PI / 2; this.blob.renderOrder = 1; scene.add(this.blob);
    this.aura = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 10), new THREE.MeshBasicMaterial({ color: 0xffd34a, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.BackSide }));
    this.aura.scale.set(this.B.radius * 1.6, this.B.height * 0.7, this.B.radius * 2.4); this.aura.position.y = this.B.height * 0.5; this.root.add(this.aura);
    this.phase = 0; this.flash = 0; this.lastHp = null; this.downT = 0; this.prev = null; this.blendT = 1; this.key = ''; this.hurtT = 9; this.spin = 0;
    this.legs = spec.legs ? spec.legs(T.ids) : [];
    this.world = {}; this.ik = {};
  }
  broken(s, id) { const i = this.B.parts.findIndex((p) => p.id === id); return i >= 0 && s.pa && s.pa[i] === -1; }
  pose(s, now, dt) {
    const R = {}, root = { x: 0, y: 0, z: 0, rz: 0, rx: 0, ry: 0 };
    const rot = (j, x = 0, y = 0, z = 0) => { if (!j) return; const r = R[j.id] || (R[j.id] = [0, 0, 0]); r[0] += x; r[1] += y; r[2] += z; };
    // guarda a preparação e o tipo do golpe no início (o snapshot perde 'ca' quando o golpe sai)
    if (s.at !== this.castAt || (s.ca && !this.castKind)) { this.castAt = s.at; this.castW = s.ca ? s.ca[3] : (s.act === 'roar' || s.act === 'howl' ? 0.6 : 0.36); this.castKind = s.ca ? s.ca[0] : ''; }
    const t = now - s.at;
    const h = {
      s, now, dt, J: this.T.ids, R, root, rot, t, act: s.dn ? '' : s.act, windup: this.castW, kind: this.castKind,
      sp: Math.hypot(s.vx || 0, s.vz || 0) / (s.sc || 1), stride: 0, lift: 0, limp: false, noIK: false, free: [], view: this,
      k: (a, b) => S((t - a) / (b - a)), broken: (id) => this.broken(s, id), hurt: this.hurtT < 0.35 ? Math.sin(Math.min(1, this.hurtT / 0.35) * Math.PI) : 0,
      gait: (T, stride, lift) => { this.phase = (this.phase + dt / T) % 1; h.stride = stride; h.lift = lift; return this.phase; },
    };
    if (s.dn) this.downT += dt; else this.downT = 0;
    h.down = S(this.downT / 0.9);
    this.spec.pose(h);
    if (!h.stride) this.phase = 0;
    return h;
  }
  /** cinemática direta + pernas por cinemática inversa no plano da perna (Y-Z do pai) */
  solve(P, s) {
    const T = this.T, n = this.n, m = this.m;
    const W = new Array(n), Wp = new Array(n);
    const rootR = mRot(P.root.rx, P.root.ry, P.root.rz), rootP = [P.root.x, P.root.y, P.root.z];
    const local = (j) => { const r = P.R[j.id] || [0, 0, 0]; return mRot(r[0], r[1], r[2]); };
    const legOf = new Map(); const targets = new Map();
    if (!P.noIK) for (const L of this.legs) {
      if (P.free && P.free.includes(L.coxa)) continue; // perna solta (golpe com a pata)
      legOf.set(L.coxa.id, L); legOf.set(L.canela.id, L); legOf.set(L.pe.id, L);
      const ph = P.stride > 0 ? (this.phase + (L.off || 0)) % 1 : 0;
      const pe = L.pe.pos; let y = pe[1], z = 0, toe = 0;
      if (P.stride > 0) {
        const st = L.st || 0.62; // fração apoiada no chão
        if (ph < st) { const u = ph / st; y = pe[1] + P.stride * (u - 0.5); }
        else { const u = (ph - st) / (1 - st); y = pe[1] + P.stride * (0.5 - u); z = Math.sin(u * Math.PI) * P.lift * (P.limp && L.limp ? 0.5 : 1); toe = Math.sin(u * Math.PI) * 0.5; }
      }
      const q = [pe[0], y, pe[2] + z];
      targets.set(L, { p: s.dn ? add(rootP, apply(rootR, q)) : add([P.root.x, P.root.y, 0], apply(mRot(0, 0, P.root.rz), q)), toe });
    }
    for (const j of T.juntas) {
      let R, pos;
      if (j.float) continue;
      if (j.pai == null) { R = mulRot(rootR, local(j)); pos = add(rootP, apply(rootR, j.pos)); }
      else { const pR = W[j.pai.id], pp = Wp[j.pai.id]; R = mulRot(pR, local(j)); pos = add(pp, apply(pR, sub(j.pos, j.pai.pos))); }
      const L = legOf.get(j.id);
      if (L && j === L.coxa) {
        const { coxa, canela, pe } = L;
        const L1 = Math.hypot(...sub(canela.pos, coxa.pos)), L2 = Math.hypot(...sub(pe.pos, canela.pos));
        const pR = W[coxa.pai.id];
        const tgt = applyT(pR, sub(targets.get(L).p, Wp[coxa.pai.id])); // alvo no espaço do pai
        const hip = sub(coxa.pos, coxa.pai.pos);
        const dy = tgt[1] - hip[1], dz = tgt[2] - hip[2]; let d = Math.hypot(dy, dz); d = Math.max(Math.abs(L1 - L2) + 1, Math.min(L1 + L2 - 1, d));
        const base = Math.atan2(dz, dy), cb = Math.max(-1, Math.min(1, (L1 * L1 + d * d - L2 * L2) / (2 * L1 * d))), beta = Math.acos(cb);
        const a1 = base - beta, a2 = base + beta;
        const kA = [Math.cos(a1) * L1, Math.sin(a1) * L1], kB = [Math.cos(a2) * L1, Math.sin(a2) * L1];
        const knee = (L.knee || -1) < 0 ? (kA[0] < kB[0] ? kA : kB) : (kA[0] > kB[0] ? kA : kB);
        const u1 = Math.atan2(knee[1], knee[0]), ft = [dy - knee[0], dz - knee[1]], u2 = Math.atan2(ft[1], ft[0]);
        const r1 = Math.atan2(canela.pos[2] - coxa.pos[2], canela.pos[1] - coxa.pos[1]), r2 = Math.atan2(pe.pos[2] - canela.pos[2], pe.pos[1] - canela.pos[1]);
        const th1 = u1 - r1, th2w = u2 - r2;
        const lr = P.R[coxa.id] || [0, 0, 0];
        this.ik[coxa.id] = { th1, th2: th2w - th1, foot: -th2w + targets.get(L).toe };
        R = mulRot(pR, mRot(th1, lr[1], lr[2]));
      }
      if (L && j === L.canela) R = mulRot(W[j.pai.id], mRot(this.ik[L.coxa.id].th2, 0, 0));
      if (L && j === L.pe) R = mulRot(W[j.pai.id], mRot(this.ik[L.coxa.id].foot, 0, 0));
      W[j.id] = R; Wp[j.id] = pos;
    }
    // juntas que flutuam (coroa, pedras): posicionadas pela própria criatura
    const cr = this.spec.crown && this.spec.crown(T.ids);
    if (cr) {
      const hp = Wp[cr.head.id], hr = W[cr.head.id]; const top = add(hp, apply(hr, cr.up)); top[2] = Math.max(top[2], hp[2] + (cr.min || 150));
      W[cr.joint.id] = mRot(0.12, 0, this.spin); Wp[cr.joint.id] = add(top, [0, 0, 18 * Math.sin(this.spin * 2.3)]);
    }
    if (this.spec.floaters) this.spec.floaters(this, W, Wp, rootP, rootR);
    for (let i = 0; i < n; i++) {
      const o = i * 16, R = W[i], p = Wp[i];
      if (!R) { m.fill(0, o, o + 16); continue; }
      m[o] = R[0]; m[o + 1] = R[1]; m[o + 2] = R[2]; m[o + 3] = 0; m[o + 4] = R[3]; m[o + 5] = R[4]; m[o + 6] = R[5]; m[o + 7] = 0;
      m[o + 8] = R[6]; m[o + 9] = R[7]; m[o + 10] = R[8]; m[o + 11] = 0; m[o + 12] = p[0] / 100; m[o + 13] = p[1] / 100; m[o + 14] = p[2] / 100; m[o + 15] = 1;
      this.world[i] = [p[0] / 100, p[1] / 100, p[2] / 100];
    }
  }
  hide(j) { if (j) { const o = j.id * 16; this.m.fill(0, o, o + 15); } }
  dim(list, f = 0.12) { for (const j of list) if (j) this.m[j.id * 16 + 15] = f; }
  update(s, now, dt, view) {
    const r = this.root, spec = this.spec;
    const k = (this.B.height / spec.modelH) * (s.sc || 1);
    r.position.set(s.x, s.y, s.z); r.rotation.y = s.yw; r.scale.setScalar(k);
    if (this.lastHp !== null && s.hp < this.lastHp - 1) { this.flash = 1; this.hurtT = 0; }
    this.lastHp = s.hp; this.hurtT += dt; this.flash = Math.max(0, this.flash - dt * 6);
    this.spin += dt * 0.6;
    const P = this.pose(s, now, dt);
    // transição suave entre ações (mistura das rotações locais)
    const len = spec.actLen[s.act];
    const key = (s.dn ? 'dn' : '') + (s.st ? 'st' : '') + (s.fl ? 'fl' : '') + (s.bu ? 'bu' : '') + (len && now - s.at < len + (this.castW || 0.4) ? s.act : '');
    if (key !== this.key) { this.from = this.prev; this.blendT = 0; this.key = key; }
    if (this.from && this.blendT < 0.18) {
      this.blendT += dt; const w = S(this.blendT / 0.18);
      for (const id in this.from.R) { const a = this.from.R[id], b = P.R[id] || (P.R[id] = [0, 0, 0]); for (let i = 0; i < 3; i++) b[i] = a[i] + (b[i] - a[i]) * w; }
      for (const q of ['x', 'y', 'z', 'rx', 'ry']) P.root[q] = this.from.root[q] + (P.root[q] - this.from.root[q]) * w;
    }
    this.prev = { R: Object.fromEntries(Object.entries(P.R).map(([a, b]) => [a, b.slice()])), root: { ...P.root } };
    this.solve(P, s);
    if (spec.finish) spec.finish(P, this);
    this.tex.image.data.set(this.m); this.tex.needsUpdate = true;
    this.mat.uniforms.flash.value = this.flash * 0.45; this.mat.uniforms.flashCol.value.set(0xfff0c0);
    // sombra no chão e aura
    const fy = view && view.world ? view.world.floorBelow(s.x, s.y + 2, s.z) : s.y;
    const [bw, bl] = spec.blob || [1, 1.6];
    this.blob.visible = fy > -50 && !s.bu; this.blob.position.set(s.x, fy + 0.05, s.z); this.blob.scale.set(k * bw, k * bl, 1); this.blob.rotation.z = -s.yw;
    const fh = Math.max(0, s.y - fy); this.blob.material.opacity = 0.36;
    if (fh > 2) this.blob.scale.multiplyScalar(Math.max(0.4, 1 - fh * 0.03));
    const aura = s.bf ? 0.22 : s.ev ? 0.14 : 0; this.aura.material.opacity += (aura - this.aura.material.opacity) * 0.1;
    this.aura.material.color.set(s.ev ? 0x9fe8ff : 0xffc040);
  }
  partWorld(name, out = new THREE.Vector3()) {
    const pts = this.spec.points(this.T.ids);
    const j = pts[name] || pts.root;
    const p = j && this.world[j.id]; if (!p) return this.root.getWorldPosition(out);
    out.set(p[0], p[2], -p[1]); this.root.updateMatrixWorld(); return out.applyMatrix4(this.root.matrixWorld);
  }
  dispose() { this.scene.remove(this.root); this.scene.remove(this.blob); this.tex.dispose(); this.mat.dispose(); this.aura.geometry.dispose(); this.aura.material.dispose(); }
}

/** cria o "lib" preguiçoso de uma criatura */
export function lazyLib(build, center, radius) {
  let L = null;
  return () => {
    if (L) return L;
    const b = builder(); const ids = build(b); const T = b.pack(); T.ids = ids;
    return (L = { T, geometry: geometryOf(T, center, radius), triangles: T.indices.length / 3 });
  };
}

// Montagem dos enfeites: mede o corpo, apoia cada peça na superfície dele e junta tudo em poucas malhas presas ao esqueleto.
import * as T from 'three';
import { V, PI, Y, eixos, mais } from './formas.js';

/** Do que cada zona é feita. As que não estão aqui têm o próprio nome como matéria (metal, folha, corda, osso…). */
const MATERIA = { casca: 'casca', cerne: 'cerne', madeira: 'madeira', segunda: 'corpo', junta: 'corpo', corpo: 'corpo', preto: 'couro' };
/** Cor de cada zona: '@pele' segue o visual do lutador. A zona `principal` é a que troca de cor no guarda-roupa. */
export const CORES = { casca: '@rosto', cerne: '@junta', madeira: '@pele', corpo: '@pele', segunda: '@rosto', junta: '@junta', energia: '@energia', cristal: '@energia', lava: '@pele', metal: '#9aa2ad', folha: '#6f9a45', musgo: '#66883c', limo: '#6b8f3e', corda: '#c2a06a', pano: '#7a5a48', couro: '#5a3f30', osso: '#cfc3a2', papel: '#f1ece0', membrana: '#a9b36a', preto: '#17131f' };
const ZONAS = ['principal', ...Object.keys(CORES)];
/** A cor de fábrica da zona principal acompanha a matéria dela. */
const padraoDe = (de) => ({ casca: '@rosto', cerne: '@junta' })[de] || CORES[de] || '@pele';
export const materiaDe = (def, zona) => (zona === 'principal' ? def.de || 'corpo' : MATERIA[zona] || zona);
export function corDe(def, zona, visual, escolhida) {
  const c = zona === 'principal' ? escolhida || def.cor || padraoDe(def.de) : def.cores?.[zona] || CORES[zona];
  if (c[0] !== '@') return c; const [n, f] = c.slice(1).split(':'), v = visual[n] || visual.pele; // '@pele:.6' = a mesma cor, mais escura
  return f ? '#' + v.slice(1).match(/../g).map((x) => Math.round(Math.min(255, parseInt(x, 16) * f)).toString(16).padStart(2, '0')).join('') : v;
}

/** Medidas do corpo na pose T, tiradas da malha. `sk`: Esqueleto. */
export function medir(malha, esqueleto, sk) {
  const G = malha.geometry, P = G.attributes.position, J = G.attributes.skinIndex, W = G.attributes.skinWeight, nomes = esqueleto.bones.map((b) => b.name.replace(/^mixamorig:?/, '')), cx = sk.cx, r = sk.r, B = {};
  const dono = new Uint8Array(P.count), soma = (n, x, y, z) => { const b = B[n] ??= [9, -9, 9, -9, 9, -9]; b[0] = Math.min(b[0], x); b[1] = Math.max(b[1], x); b[2] = Math.min(b[2], y); b[3] = Math.max(b[3], y); b[4] = Math.min(b[4], z); b[5] = Math.max(b[5], z); };
  for (let i = 0; i < P.count; i++) {
    let k = 0, m = 0; for (let j = 0; j < 4; j++) { const w = W.getComponent(i, j); if (w > m) { m = w; k = J.getComponent(i, j); } } dono[i] = k; const n = nomes[k], x = P.getX(i) - cx, y = P.getY(i), z = P.getZ(i);
    if (n === 'Head' && y > r.Head.y + 0.05) soma('cab', x, y, z); if (n === 'Spine2' && Math.abs(x) < 0.1 && y < r.Neck.y - 0.02) soma('costas', x, y, z); if (n === 'Hips' && Math.abs(x) < 0.12) soma('quadril', x, y, z);
    if (/^Left(Arm|Shoulder)$/.test(n) && Math.abs(x - (r.LeftArm.x - cx)) < 0.07) soma('ombro', x, y, z); if (n === 'LeftForeArm' && x > r.LeftHand.x - cx - 0.2) soma('pulso', x, y, z);
  }
  const c = B.cab, d = B.costas, o = B.ombro || [0, 0, 0, r.LeftArm.y + 0.13, 0, 0], p = B.pulso || [0, 0, r.LeftHand.y - 0.08, r.LeftHand.y + 0.08, r.LeftHand.z - 0.08, r.LeftHand.z + 0.08];
  const I = G.index, T3 = new Float32Array(I.count * 3), D = new Uint8Array(I.count / 3); for (let i = 0; i < I.count; i++) { const k = I.getX(i); T3[i * 3] = P.getX(k); T3[i * 3 + 1] = P.getY(k); T3[i * 3 + 2] = P.getZ(k); if (i % 3 === 0) D[i / 3] = dono[k]; }
  return {
    cx, r, nomes, malha, faces: T3, dono: D,
    cab: { x: cx, y: c[3], y0: r.Head.y, f: c[5], t: c[4], c: (c[4] + c[5]) / 2, w: Math.max(0.1, (c[1] - c[0]) / 2) }, costas: { x: cx, y: (r.Spine2.y + r.Neck.y) / 2, z: d[4] }, quadril: { x: cx, y: r.Hips.y, z: B.quadril?.[4] ?? -0.2 }, pescoco: r.Neck.z,
    ombro: { x: r.LeftArm.x - cx + 0.02, y: Math.min(o[3], r.LeftArm.y + 0.17) - 0.02, z: r.LeftArm.z }, pulso: { x: r.LeftHand.x - cx, y: (p[2] + p[3]) / 2, z: (p[4] + p[5]) / 2, r: Math.max(0.07, Math.min(Math.max(p[3] - p[2], p[5] - p[4]) / 2, 0.26)) },
    escudo: sk.escudoFace ? face(sk.escudoFace) : null, pernas: ['Left', 'Right'].flatMap((l) => [['UpLeg', 'Leg'], ['Leg', 'Foot']].map(([a, b]) => perna(l + a, r[l + a], r[l + b], P, dono, nomes))),
  };
}
const FAIXAS = 7, GOMOS = 12;
/** Grossura de uma parte da perna em volta do osso, na pose T: `R[faixa * GOMOS + gomo]`. É o que faz saias e tangas passarem por fora dela. */
function perna(osso, a, b, P, dono, nomes) {
  const d = b.clone().sub(a), L = d.length(); d.divideScalar(L); const [u, w] = eixos(d, new T.Vector3(0, 0, 1)), R = new Float32Array(FAIXAS * GOMOS), q = V(), i0 = nomes.indexOf(osso);
  for (let i = 0; i < P.count; i++) { if (dono[i] !== i0) continue; q.fromBufferAttribute(P, i).sub(a); const h = q.dot(d) / L, x = q.dot(u), y = q.dot(w), k = Math.min(FAIXAS - 1, Math.max(0, Math.floor((h + 0.1) / 1.2 * FAIXAS))) * GOMOS + (Math.floor((Math.atan2(y, x) / PI / 2 + 1) * GOMOS + 0.5) % GOMOS); R[k] = Math.max(R[k], Math.hypot(x, y)); }
  const S = R.slice(); for (let f = 0; f < FAIXAS; f++) for (let g = 0; g < GOMOS; g++) { let m = R[f * GOMOS + g]; if (!m) m = Math.max(R[f * GOMOS + (g + 1) % GOMOS], R[f * GOMOS + (g + GOMOS - 1) % GOMOS], R[Math.max(0, f - 1) * GOMOS + g], R[Math.min(FAIXAS - 1, f + 1) * GOMOS + g]); S[f * GOMOS + g] = m; }
  return { osso, a, d, u, w, L, R: S };
}
/** Quanto o ponto `p` (no espaço da pose T daquela parte da perna) está para dentro dela; negativo = fora. */
export function naPerna(c, p) {
  const x0 = p.x - c.a.x, y0 = p.y - c.a.y, z0 = p.z - c.a.z, h = (x0 * c.d.x + y0 * c.d.y + z0 * c.d.z) / c.L; if (h < -0.1 || h > 1.1) return -1;
  const x = x0 * c.u.x + y0 * c.u.y + z0 * c.u.z, y = x0 * c.w.x + y0 * c.w.y + z0 * c.w.z, f = Math.min(FAIXAS - 1, Math.floor((h + 0.1) / 1.2 * FAIXAS)), g = (Math.atan2(y, x) / PI / 2 + 1) * GOMOS, i = Math.floor(g) % GOMOS, t = g - Math.floor(g);
  return c.R[f * GOMOS + i] * (1 - t) + c.R[f * GOMOS + (i + 1) % GOMOS] * t - Math.hypot(x, y);
}
/** Eixos da face do escudo: `u` ao longo do braço, `v` de lado, `n` para fora. `p(a, b, c)`: ponto nesses eixos. */
function face({ o, n }) { const u = V(1, 0, 0).addScaledVector(n, -n.x).normalize(), v = u.clone().cross(n), c = o.clone().addScaledVector(n, 0.05); return { o: c, n, u, v, p: (a, b, d) => c.clone().addScaledVector(u, a).addScaledVector(v, b).addScaledVector(n, d) }; }

/** Primeiro ponto do corpo que um raio encontra: `o` origem, `d` sentido, `serve(osso)` limita a certas partes. Devolve { t, p, n } ou null. */
function raio(m, o, d, serve) {
  const F = m.faces, D = m.dono, ok = m.nomes.map((n) => !serve || serve.test(n)); let t = Infinity, q = -1;
  for (let i = 0, k = 0; i < F.length; i += 9, k++) {
    if (!ok[D[k]]) continue; const ax = F[i], ay = F[i + 1], az = F[i + 2], e1x = F[i + 3] - ax, e1y = F[i + 4] - ay, e1z = F[i + 5] - az, e2x = F[i + 6] - ax, e2y = F[i + 7] - ay, e2z = F[i + 8] - az;
    const px = d.y * e2z - d.z * e2y, py = d.z * e2x - d.x * e2z, pz = d.x * e2y - d.y * e2x, det = e1x * px + e1y * py + e1z * pz; if (Math.abs(det) < 1e-12) continue;
    const s = 1 / det, tx = o.x - ax, ty = o.y - ay, tz = o.z - az, u = (tx * px + ty * py + tz * pz) * s; if (u < 0 || u > 1) continue;
    const qx = ty * e1z - tz * e1y, qy = tz * e1x - tx * e1z, qz = tx * e1y - ty * e1x, v = (d.x * qx + d.y * qy + d.z * qz) * s; if (v < 0 || u + v > 1) continue;
    const h = (e2x * qx + e2y * qy + e2z * qz) * s; if (h > 0 && h < t) { t = h; q = i; }
  }
  if (q < 0) return null; const n = V(F[q + 3] - F[q], F[q + 4] - F[q + 1], F[q + 5] - F[q + 2]).cross(V(F[q + 6] - F[q], F[q + 7] - F[q + 1], F[q + 8] - F[q + 2])).normalize(); return { t, p: mais(o, d, t), n: n.dot(d) > 0 ? n.negate() : n };
}

const CELA = 0.06;
/** Triângulos do corpo guardados por cubos de 6 cm, para achar depressa o ponto da pele mais perto de outro. */
function grade(m) {
  if (m.grade) return m.grade; const F = m.faces, G = new Map(), q = (x) => Math.floor(x / CELA);
  for (let i = 0; i < F.length; i += 9) { const x = [0, 1, 2].map((e) => [Math.min(F[i + e], F[i + 3 + e], F[i + 6 + e]), Math.max(F[i + e], F[i + 3 + e], F[i + 6 + e])]); for (let a = q(x[0][0]); a <= q(x[0][1]); a++) for (let b = q(x[1][0]); b <= q(x[1][1]); b++) for (let c = q(x[2][0]); c <= q(x[2][1]); c++) { const k = a + ',' + b + ',' + c; (G.get(k) || G.set(k, []).get(k)).push(i); } }
  return (m.grade = G);
}
const TRI = new T.Triangle(), ALVO = V(), MELHOR = V();
/** Pele mais perto de `p`: { d, i, p }: distância, começo do triângulo e ponto. `serve(osso)` limita a certas partes. */
function pele(m, p, serve, longe = 5) {
  const G = grade(m), F = m.faces, D = m.dono, c = [p.x, p.y, p.z].map((x) => Math.floor(x / CELA)); let d = Infinity, i = -1; const visto = new Set(), borda = Math.min(...[p.x, p.y, p.z].map((x, e) => Math.min(x / CELA - c[e], c[e] + 1 - x / CELA))) * CELA; // até a parede do cubo onde `p` está
  for (let R = 0; R <= longe; R++) {
    if (R && d < (R - 1) * CELA + borda) break;
    for (let a = -R; a <= R; a++) for (let b = -R; b <= R; b++) for (let e = -R; e <= R; e++) {
      if (Math.max(Math.abs(a), Math.abs(b), Math.abs(e)) !== R) continue; const l = G.get((c[0] + a) + ',' + (c[1] + b) + ',' + (c[2] + e)); if (!l) continue;
      for (const j of l) { if (visto.has(j)) continue; visto.add(j); if (serve && !serve.test(m.nomes[D[j / 9]])) continue; TRI.a.fromArray(F, j); TRI.b.fromArray(F, j + 3); TRI.c.fromArray(F, j + 6); TRI.closestPointToPoint(p, ALVO); const q = ALVO.distanceTo(p); if (q < d) { d = q; i = j; MELHOR.copy(ALVO); } }
    }
  }
  return i < 0 ? null : { d, i, p: MELHOR.clone() };
}
/** Prende uma forma à pele que está embaixo dela, com os mesmos pesos do corpo. `mole`: cada ponto segue a sua pele (corda, pano); senão a forma inteira segue um ponto só e não entorta. */
function cola(m, q, mole, serve, ancora, feito = new Map()) {
  const n = q.P.length / 3, at = m.malha.geometry.attributes, I = m.malha.geometry.index; q.J = new Uint8Array(n * 4); q.W = new Float32Array(n * 4);
  const pesos = (p) => { const h = pele(m, p, serve); if (!h) return null; const s = new Map(), B = [0, 1, 2].map((e) => I.getX(h.i / 3 + e)), F = m.faces; TRI.a.fromArray(F, h.i); TRI.b.fromArray(F, h.i + 3); TRI.c.fromArray(F, h.i + 6); TRI.getBarycoord(h.p, ALVO); const k = [ALVO.x, ALVO.y, ALVO.z]; B.forEach((v, e) => { for (let j = 0; j < 4; j++) { const w = at.skinWeight.getComponent(v, j) * Math.max(0, k[e]); if (w > 1e-4) s.set(at.skinIndex.getComponent(v, j), (s.get(at.skinIndex.getComponent(v, j)) || 0) + w); } }); const l = [...s].sort((a, b) => b[1] - a[1]).slice(0, 4), t = l.reduce((x, y) => x + y[1], 0) || 1; return { d: h.d, l: l.map(([a, b]) => [a, b / t]) }; };
  const poe = (i, l) => l.forEach(([a, b], j) => { q.J[i * 4 + j] = a; q.W[i * 4 + j] = b; });
  if (mole) { for (let i = 0; i < n; i++) { const c = chave(q.P, i * 3); let l = feito.get(c); if (!l) feito.set(c, l = pesos(V().fromArray(q.P, i * 3))); if (!l) return false; poe(i, l.l); } return true; }
  let melhor = ancora ? pesos(ancora) : null; const passo = Math.max(1, Math.floor(n / 24)); if (!melhor) for (let i = 0; i < n; i += passo) { const l = pesos(V().fromArray(q.P, i * 3)); if (l && (!melhor || l.d < melhor.d)) melhor = l; } if (!melhor) return false; for (let i = 0; i < n; i++) poe(i, melhor.l); return true;
}
/** Pontos de dentro de uma peça pendurada, nos eixos dela: é com eles que ela sente a coxa. `n`: para onde fica o lado de fora. */
function avesso(g) {
  const n = g.anima.cai, u = V().crossVectors(Y, n).normalize(), l = Object.values(g.partes).flat(), p = V(), c = new Map(); let L = 0, m = 0; const todos = [];
  for (const q of l) { const a = q.attributes.position; for (let i = 0; i < a.count; i++) { p.fromBufferAttribute(a, i); todos.push([-p.y, p.dot(u), p.dot(n)]); L = Math.max(L, -p.y); m = Math.max(m, Math.abs(p.dot(u))); } }
  for (const [y, x, z] of todos) { if (y < L * 0.34) continue; const k = Math.min(4, Math.floor(y / L * 5)) + '|' + Math.round(x / (m || 1)); const o = c.get(k); if (!o || z < o[2]) c.set(k, [y, x, z]); }
  return [...c.values()].map(([y, x, z]) => V(0, -y, 0).addScaledVector(u, x).addScaledVector(n, z));
}

/** Constrói um enfeite. Devolve { zonas: [{ zona, g }], vivas: [{ osso, onde, pai, anima }] }: uma malha por zona, presa pela pele aos ossos do corpo e, depois deles na lista, às partes que se mexem. */
export function construir(def, m) {
  const grupos = [], cascas = {};
  const zonas = (api) => { for (const z of ZONAS) api[z] = (...gs) => { (api.partes[z] ??= []).push(...gs.flat(9)); return api; }; return api; };
  const k = {
    m, r: m.r, cx: m.cx,
    /** Grupo preso a um osso. Com `anima(objeto, t, boneco, dt)` ou `pai`, ele se mexe; `em`: onde fica o centro dele. */
    em(osso, { em: onde = null, pai = null, anima = null, cola = null, serve = null, ancora = null, gira = 0 } = {}) { const g = zonas({ preso: osso, onde, pai, anima, cola, serve, ancora, gira, partes: {} }); grupos.push(g); return g; },
    /** Grupo preso à pele em vez de a um osso só: acompanha juntas que dobram (cintura, pé, pescoço). `mole`: cada ponto segue a pele embaixo dele. `ancora`: o grupo todo segue a pele perto desse ponto, sem se desmontar. `gira`: inclinação de nascença em torno da âncora, para a peça ficar de pé quando o braço desce da pose em T. */
    naPele(serve = null, mole = false, ancora = null, gira = 0) { return this.em('Hips', { cola: mole ? 'mole' : 'dura', serve, ancora, gira }); },
    /** Ponto da pele mais perto de `p`. */
    perto(p, serve) { return pele(m, p, serve)?.p || p.clone(); },
    /** Ponto da superfície do corpo visto de fora: a partir de `p`, olhando contra `d`. `de`: de que distância se olha. */
    sobre(p, d, serve, de = 0.9) { const w = d.clone().normalize(); return raio(m, mais(p, w, de), w.clone().negate(), serve) || { p: p.clone(), n: w }; },
    /** Contorno do corpo em volta de `c`, no plano perpendicular a `d`: `n` pontos, com `folga` para fora (número ou função da direção). `convexo` estica por cima dos vãos. */
    volta(c, d, n, { serve = null, folga = 0.01, giro = 0, convexo = true, R = 0.7 } = {}) {
      const [u, w] = eixos(d), a = Array.from({ length: n }, (_, i) => { const t = (i + giro) / n * PI * 2; return V().addScaledVector(u, Math.cos(t)).addScaledVector(w, Math.sin(t)); });
      let q = a.map((e) => { const h = raio(m, mais(c, e, R), e.clone().negate(), serve); return h ? R - h.t : null; }); const boa = q.filter((x) => x > 0), meio = boa.length ? boa.reduce((s, x) => s + x, 0) / boa.length : R * 0.3; q = q.map((x) => (x > 0 ? x : meio));
      if (convexo) for (let v = 0; v < 6; v++) q = q.map((x, i) => { let y = x; for (let j = 1; j < n / 4; j++) { const p = q[(i + j) % n], o = q[(i - j + n) % n], t = j / n * PI * 2; y = Math.max(y, p * o * Math.sin(2 * t) / ((p + o) * Math.sin(t))); } return y; });
      return a.map((e, i) => mais(c, e, q[i] + (typeof folga === 'function' ? folga(e) : folga)));
    },
    /** Capa colada ao corpo: cópia das faces que `serve(p, n, osso)` aceita, `esp` para fora. Dobra junto com ele. `esp` pode ser função do ponto. */
    casca(zona, serve, esp = 0.02) { (cascas[zona] ??= []).push(copiaPele(m, serve, esp)); },
    /** Quanto uma peça pendurada em `p`, virada para `e`, precisa abrir (tangente) para passar por fora do que há embaixo dela até `L`. */
    rampa(p, e, L, serve = /^(Hips|Spine)/, folga = 0.012) { let r = 0; for (let i = 1; i <= 6; i++) { const y = L * i / 6, h = raio(m, V(p.x + e.x * 0.7, p.y - y, p.z + e.z * 0.7), e.clone().negate(), serve); if (h) r = Math.max(r, (h.p.clone().sub(p).setY(0).dot(e) + folga) / y); } return Math.min(0.7, r); },
    /** Triângulos do corpo (de quem passa em `serve`), para `pinta` desenhar direto na pele. */
    tela(serve) { const q = m.malha.geometry, I = q.index, A = q.attributes.position, l = []; for (let i = 0, j = 0; i < I.count; i += 3, j++) if (serve.test(m.nomes[m.dono[j]])) l.push([0, 1, 2].map((e) => V().fromBufferAttribute(A, I.getX(i + e)))); return l; },
    /** Meio de um osso (0 = junta de cima, 1 = de baixo). */
    entre(a, b, t) { return m.r[a].clone().lerp(m.r[b], t); },
  };
  def.faz(k);
  const zs = {}, vivas = grupos.filter((g) => g.anima || g.pai), prende = (q, i) => { const n = q.P.length / 3; q.J = new Uint8Array(n * 4); q.W = new Float32Array(n * 4); for (let j = 0; j < n; j++) { q.J[j * 4] = i; q.W[j * 4] = 1; } return q; }; // em `vivas`, a ordem garante que o pai vem antes
  for (const [z, l] of Object.entries(cascas)) (zs[z] ??= []).push(...l);
  for (const g of grupos) { const w = vivas.indexOf(g), i = w < 0 ? m.nomes.indexOf(g.preso) : m.nomes.length + w; for (const [z, gs] of Object.entries(g.partes)) (zs[z] ??= []).push(...gs.map((x) => { if (g.gira) { const c = g.ancora; x.translate(-c.x, -c.y, -c.z).rotateZ(g.gira).translate(c.x, c.y, c.z); } const q = solta(x, w < 0 ? g.onde : null); return g.cola && cola(m, q, g.cola === 'mole', g.serve, g.ancora, g.feito ??= new Map()) ? q : prende(q, i); })); }
  return { zonas: Object.entries(zs).map(([zona, l]) => ({ zona, g: junta(l) })), vivas: vivas.map((g) => ({ osso: g.preso, onde: g.onde, pai: g.pai ? vivas.indexOf(g.pai) : -1, anima: g.anima, avesso: g.anima?.cai && !g.pai ? avesso(g) : null })) };
}

const a = V(), b = V(), c = V();
/** Uma forma em faces soltas, viradas para fora, com o desenho da superfície calculado. */
function solta(g, onde) {
  const vs = g.userData.veio, folha = g.userData.folha; if (g.index) g = g.toNonIndexed(); const p = g.attributes.position, q = g.attributes._veio, P = [], C = []; let vol = 0; const m = V(); for (let i = 0; i < p.count; i++) m.add(a.fromBufferAttribute(p, i)); m.divideScalar(p.count);
  for (let i = 0; i < p.count; i += 3) { a.fromBufferAttribute(p, i).sub(m); b.fromBufferAttribute(p, i + 1).sub(m); c.fromBufferAttribute(p, i + 2).sub(m); vol += a.dot(b.cross(c)); }
  const seme = Math.abs(Math.sin(m.x * 91.7 + m.y * 47.3 + m.z * 71.1) * 437.5) % 1, E = q ? null : quadroDe(p, m, vs, seme);
  for (let i = 0; i < p.count; i += 3) {
    const t = vol < 0 && !folha ?  [i, i + 2, i + 1] : [i, i + 1, i + 2]; a.fromBufferAttribute(p, t[0]); b.fromBufferAttribute(p, t[1]).sub(a); c.fromBufferAttribute(p, t[2]).sub(a); if (b.cross(c).lengthSq() < 1e-13) continue;
    for (const j of t) { a.fromBufferAttribute(p, j); if (q) C.push(q.getX(j), q.getY(j), q.getZ(j), seme); else { b.copy(a).sub(E.o); C.push(b.dot(E.d), b.dot(E.u), b.dot(E.w), seme); } if (onde) a.add(onde); P.push(a.x, a.y, a.z); }
  }
  return { P, C };
}
/** Eixos do desenho: os que a forma pediu ou o lado mais comprido dela, com o miolo da tora fora do centro para o veio aparecer em chama. */
function quadroDe(p, m, vs, seme) {
  if (vs) { const u = vs.e ? vs.e.clone() : eixos(vs.d)[0], w = vs.d.clone().cross(u); let o = vs.o; if (!vs.centro && !vs.e) o = mais(mais(o, u, (seme - 0.5) * 0.16), w, 0.05 + seme * 0.06); return { o, d: vs.d, u, w }; }
  const M = [0, 0, 0, 0, 0, 0]; for (let i = 0; i < p.count; i++) { a.fromBufferAttribute(p, i).sub(m); M[0] += a.x * a.x; M[1] += a.y * a.y; M[2] += a.z * a.z; M[3] += a.x * a.y; M[4] += a.x * a.z; M[5] += a.y * a.z; }
  const d = V(M[0] + 1e-6, M[1] + 2e-6, M[2]); for (let i = 0; i < 12; i++) d.set(M[0] * d.x + M[3] * d.y + M[4] * d.z, M[3] * d.x + M[1] * d.y + M[5] * d.z, M[4] * d.x + M[5] * d.y + M[2] * d.z).normalize(); const [u, w] = eixos(d); return { o: mais(m, u, 0.05 + seme * 0.08), d, u, w };
}
const chave = (P, i) => `${Math.round(P[i] * 4e3)},${Math.round(P[i + 1] * 4e3)},${Math.round(P[i + 2] * 4e3)}`;
/** Junta as formas numa malha facetada só e calcula o que o material pede: normal, contorno (`suave`), variação de tom e distância até as quinas (`aresta`). */
function junta(l) {
  const n = l.reduce((s, q) => s + q.P.length / 3, 0), P = new Float32Array(n * 3), C = new Float32Array(n * 4), N = new Float32Array(n * 3), S = new Float32Array(n * 3), A = new Float32Array(n * 3), O = new Float32Array(n), J = l[0].J && new Uint8Array(n * 4), W = J && new Float32Array(n * 4); let k = 0;
  for (const q of l) {
    const m = q.P.length / 3, soma = new Map(), viz = new Map(), nf = [];
    for (let i = 0; i < m; i += 3) { const j = i * 3; a.fromArray(q.P, j); b.fromArray(q.P, j + 3).sub(a); c.fromArray(q.P, j + 6).sub(a); const f = b.clone().cross(c).normalize(); nf.push(f); const ks = [0, 3, 6].map((x) => chave(q.P, j + x)); ks.forEach((x, e) => { const h = soma.get(x) || soma.set(x, []).get(x); if (!h.some((z) => z.dot(f) > 0.995)) h.push(f); const y = ks[(e + 1) % 3], z = x < y ? x + '|' + y : y + '|' + x; (viz.get(z) || viz.set(z, []).get(z)).push(f); }); nf[nf.length - 1].ks = ks; }
    for (let i = 0; i < m; i += 3) {
      const f = nf[i / 3], j = i * 3, ks = f.ks, h = Math.sin(f.x * 91.7 + f.y * 47.3 + f.z * 71.1) * 437.5, p = [0, 3, 6].map((x) => V().fromArray(q.P, j + x)), area = p[1].clone().sub(p[0]).cross(p[2].clone().sub(p[0])).length();
      const dura = [0, 1, 2].map((e) => { const x = ks[e], y = ks[(e + 1) % 3], v = viz.get(x < y ? x + '|' + y : y + '|' + x); return v.length < 2 || v.some((z) => z.dot(f) < 0.93); }), alto = [0, 1, 2].map((e) => area / Math.max(1e-5, p[(e + 1) % 3].distanceTo(p[e])));
      for (let e = 0; e < 3; e++) { const o = k + i + e; p[e].toArray(P, o * 3); f.toArray(N, o * 3); const s = V(); for (const z of soma.get(ks[e])) s.add(z); s.normalize().toArray(S, o * 3); O[o] = h - Math.floor(h); for (let w = 0; w < 3; w++) A[o * 3 + w] = dura[w] ? (e === (w + 2) % 3 ? alto[w] : 0) : 9; }
    }
    C.set(q.C, k * 4); if (J) { J.set(q.J, k * 4); W.set(q.W, k * 4); } k += m;
  }
  const g = new T.BufferGeometry(), at = (nome, v, t) => g.setAttribute(nome, new T.BufferAttribute(v, t)); at('position', P, 3); at('normal', N, 3); at('suave', S, 3); at('aresta', A, 3); at('tom', O, 1); at('_veio', C, 4); if (J) { at('skinIndex', J, 4); at('skinWeight', W, 4); } return g;
}
/** Faces do corpo copiadas para fora, com a borda dobrada para dentro. */
function copiaPele(m, serve, esp) {
  const G = m.malha.geometry, I = G.index, at = G.attributes, P = [], C = [], J = [], W = [], beira = new Map(), f = typeof esp === 'function' ? esp : () => esp;
  const pega = (i, fora) => { const p = V().fromBufferAttribute(at.position, i), s = V().fromBufferAttribute(at.suave, i), q = fora ? mais(p, s, f(p)) : mais(p, s, -0.006); return { i, p, q }; };
  const poe = (v) => { P.push(v.q.x, v.q.y, v.q.z); for (let j = 0; j < 4; j++) { C.push(at._veio ? at._veio.getComponent(v.i, j) : j < 3 ? v.p.getComponent((j + 1) % 3) : 0.3); J.push(at.skinIndex.getComponent(v.i, j)); W.push(at.skinWeight.getComponent(v.i, j)); } };
  for (let i = 0, k = 0; i < I.count; i += 3, k++) {
    const t = [0, 1, 2].map((j) => pega(I.getX(i + j), true)), o = t[0].p.clone().add(t[1].p).add(t[2].p).divideScalar(3), n = t[1].p.clone().sub(t[0].p).cross(t[2].p.clone().sub(t[0].p)).normalize(); if (!serve(o, n, m.nomes[m.dono[k]])) continue;
    t.forEach(poe); const c = t.map((v) => chave(v.p.toArray(), 0)); for (let e = 0; e < 3; e++) { const x = c[e], y = c[(e + 1) % 3]; if (beira.has(y + '|' + x)) beira.delete(y + '|' + x); else beira.set(x + '|' + y, [t[e], t[(e + 1) % 3]]); }
  }
  for (const [u, v] of beira.values()) { const x = pega(u.i, false), y = pega(v.i, false); for (const q of [v, u, x, v, x, y]) poe(q); }
  return { P, C, J, W };
}

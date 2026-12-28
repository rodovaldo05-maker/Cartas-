// Arena: ruínas geométricas de pedra cinza e areia fria, mesas ao fundo e pôr do sol índigo → coral → dourado.
// Tudo é gerado aqui e juntado em poucas malhas, para rodar leve no celular.
import * as T from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { pedrasDoColiseu, vidaDoColiseu } from './coliseu.js';

export const RAIO = 13.7; // até onde dá para andar: área 30% maior que a antiga, de raio 12
const SOL = new T.Vector3(-0.86, 0.62, 0.3).normalize();
let semente = 11; const rnd = () => { semente = (semente * 16807) % 2147483647; return semente / 2147483647; };
const entre = (a, b) => a + rnd() * (b - a), PI = Math.PI;
const mistura = (a, b, k) => a.map((x, i) => x + (b[i] - x) * k), rampa = (a, b, x) => T.MathUtils.smoothstep(x, a, b);

// ---------- céu ----------
/** Ruído de valor que fecha na horizontal, para as faixas de nuvem. */
function ruido(nx, ny) { const g = Float64Array.from({ length: nx * ny }, rnd), s = (x) => x * x * (3 - 2 * x), at = (p, q) => g[(p % nx) + Math.min(q, ny - 1) * nx]; return (u, v) => { const x = u * nx, y = T.MathUtils.clamp(v, 0, 0.999) * (ny - 1), i = Math.floor(x), j = Math.floor(y), a = s(x - i), b = s(y - j); return (at(i, j) * (1 - a) + at(i + 1, j) * a) * (1 - b) + (at(i, j + 1) * (1 - a) + at(i + 1, j + 1) * a) * b; }; }
/** Horas do dia. `faixas`: do horizonte ao alto; `nuvens`: escura e clara, embaixo e no alto. O pôr do sol é o da direção de arte. */
export const HORAS = {
  poente: { nome: 'Pôr do sol', faixas: [[252, 190, 112], [226, 128, 88], [122, 78, 102], [60, 52, 96], [28, 30, 72]], astro: [255, 206, 132], nuvens: [[146, 86, 96], [80, 62, 102], [244, 156, 100], [126, 84, 110]], nevoa: '#8c7a86', luz: ['#ffcf98', 3.1], ceu: ['#a4aee0', '#7c6a56', 1.3], bruma: ['#c9a3a2', '#a08ea6'] },
  noite: { nome: 'Noite de lua', faixas: [[74, 104, 150], [50, 72, 122], [36, 48, 94], [22, 30, 70], [9, 12, 38]], astro: [150, 184, 236], nuvens: [[46, 58, 98], [28, 36, 72], [92, 120, 168], [48, 62, 106]], nevoa: '#3b4668', luz: ['#cddaff', 2.7], ceu: ['#a9b3e6', '#6a6472', 1.45], bruma: ['#7f93bd', '#6d78a8'], estrelas: true },
  aurora: { nome: 'Amanhecer', faixas: [[255, 220, 190], [246, 176, 170], [186, 152, 196], [118, 142, 206], [72, 104, 180]], astro: [255, 232, 190], nuvens: [[206, 150, 170], [140, 140, 196], [255, 206, 176], [196, 176, 214]], nevoa: '#b3a0b2', luz: ['#ffe2c4', 2.9], ceu: ['#c8d4ff', '#94887f', 1.5], bruma: ['#f0d2cc', '#c9bbd6'] },
};
function ceu({ faixas: F, astro, nuvens, estrelas }) {
  const W = 1024, H = 384, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), im = g.createImageData(W, H), D = im.data, C = [0, 0, 0], tinge = (a, b, k) => { a[0] += (b[0] - a[0]) * k; a[1] += (b[1] - a[1]) * k; a[2] += (b[2] - a[2]) * k; }; // conta feita no lugar: são 400 mil pontos na abertura do jogo
  const n1 = ruido(7, 12), n2 = ruido(17, 30), n3 = ruido(41, 70), sol = Math.atan2(SOL.z, -SOL.x) / (2 * PI);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const u = x / W, h = 1 - y / H; let d = Math.abs(((u - sol) % 1 + 1.5) % 1 - 0.5) * 2; d = 1 - Math.min(1, d); // 1 na direção do sol
    const p = 0.72 + 0.28 * d;
    C[0] = F[0][0]; C[1] = F[0][1]; C[2] = F[0][2]; tinge(C, F[1], rampa(0, 0.14 * p, h)); tinge(C, F[2], rampa(0.1 * p, 0.36 * p, h)); tinge(C, F[3], rampa(0.26, 0.52, h)); tinge(C, F[4], rampa(0.45, 0.9, h));
    tinge(C, astro, rampa(0.72, 1, d) * (1 - rampa(0, 0.2, h)) * 0.75);
    // nuvens chapadas em dois tons
    const n = n1(u, h * 1.25) * 0.55 + n2(u, h * 1.15) * 0.3 + n3(u, h) * 0.15, k = rampa(0.5, 0.56, n), k2 = rampa(0.58, 0.63, n), alto = 1 - rampa(0.62, 0.92, h), chao = rampa(0.03, 0.12, h);
    tinge(C, h < 0.3 ? nuvens[0] : nuvens[1], k * 0.5 * alto * chao); tinge(C, h < 0.34 ? nuvens[2] : nuvens[3], k2 * 0.42 * alto * chao * (0.45 + 0.55 * d));
    const o = (y * W + x) * 4; D[o] = C[0]; D[o + 1] = C[1]; D[o + 2] = C[2]; D[o + 3] = 255;
  }
  g.putImageData(im, 0, 0);
  if (estrelas) for (let i = 0; i < 260; i++) { const x = rnd() * W, y = rnd() * H * 0.72, r = rnd() < 0.12 ? 2 : 1; g.fillStyle = `rgba(226,236,255,${(0.25 + rnd() * 0.65) * (1 - y / H)})`; g.fillRect(x, y, r, r); }
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapS = T.RepeatWrapping; return t;
}

// ---------- chão ----------
/** Lajes de 2 m por 2 m, com meia laje de avanço a cada fiada: as juntas servem de régua para medir a distância até o rival. A imagem cobre `VAO` metros. */
const VAO = 8;
function lajes() {
  const N = 1024, L = N / (VAO / 2), c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d');
  for (let f = 0; f < N / L; f++) for (let i = 0; i < N / L; i++) {
    const y = f * L, x = i * L + (f % 2 ? L / 2 : 0), b = entre(-7, 7), m = 3.5, cor = (k) => `rgb(${116 + b + k},${115 + b + k},${114 + b + k})`, racha = rnd() < 0.3, faceta = rnd() < 0.55, z = Array.from({ length: 8 }, rnd);
    for (const o of [0, -N]) { // desenha duas vezes para emendar na horizontal
      const X = x + o; g.fillStyle = '#3b3b40'; g.fillRect(X, y, L + 0.5, L); g.fillStyle = cor(0); g.beginPath(); g.moveTo(X + m + 5, y + m); g.lineTo(X + L - m - 3, y + m); g.lineTo(X + L - m, y + m + 6); g.lineTo(X + L - m, y + L - m - 4); g.lineTo(X + L - m - 7, y + L - m); g.lineTo(X + m, y + L - m); g.lineTo(X + m, y + m + 4); g.closePath(); g.fill();
      g.save(); g.clip(); g.strokeStyle = cor(24); g.lineWidth = 5; g.beginPath(); g.moveTo(X + m, y + L); g.lineTo(X + m, y + m); g.lineTo(X + L, y + m); g.stroke(); g.strokeStyle = cor(-20); g.beginPath(); g.moveTo(X, y + L - m); g.lineTo(X + L - m, y + L - m); g.lineTo(X + L - m, y); g.stroke();
      if (faceta) { g.fillStyle = cor(z[0] < 0.5 ? 7 : -7); g.globalAlpha = 0.6; g.beginPath(); g.moveTo(X + L * 0.12, y + L * (0.2 + 0.6 * z[1])); g.lineTo(X + L * (0.4 + 0.3 * z[2]), y + 12); g.lineTo(X + L * 0.86, y + L * (0.4 + 0.5 * z[3])); g.closePath(); g.fill(); g.globalAlpha = 1; }
      if (racha) { g.strokeStyle = '#4a494c'; g.lineWidth = 2.5; g.beginPath(); let a = X + L * (0.2 + 0.3 * z[4]), q = y + 6; g.moveTo(a, q); for (let k = 0; k < 4; k++) { a += L * (0.02 + 0.13 * z[k + 3]); q += L * 0.16; g.lineTo(a, q); } g.stroke(); }
      g.restore();
    }
  }
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 8; return t;
}
/** Tira cor só do cenário, para os efeitos saltarem: a luz do pôr do sol continua, mais fria e cinza que nos lutadores. */
const neutro = (m, quanto = 0.55) => { m.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', `float cz=dot(outgoingLight,vec3(.3,.59,.11));outgoingLight=mix(outgoingLight,cz*vec3(.985,1.,1.045),${quanto.toFixed(2)});\n#include <opaque_fragment>`); }; m.customProgramCacheKey = () => 'neutro' + quanto; return m; };

// ---------- pedra ----------
let desvio = null; const partes = [], M = new T.Matrix4(), E = new T.Euler(), Qt = new T.Quaternion();
/** Guarda uma pedra: faces chapadas com leve variação de tom, base mais escura e normal média para o contorno. */
function poe(geo, cor, x, y, z, ry = 0, rx = 0, rz = 0, tinta = true) {
  geo.applyMatrix4(M.compose(new T.Vector3(x, y, z), Qt.setFromEuler(E.set(rx, ry, rz, 'YXZ')), new T.Vector3(1, 1, 1)));
  const g = geo.index ? geo.toNonIndexed() : geo; g.deleteAttribute('uv'); g.computeVertexNormals();
  const P = g.attributes.position, N = g.attributes.normal, soma = new Map(), k = (i) => [P.getX(i), P.getY(i), P.getZ(i)].map((v) => Math.round(v * 200)).join(), c = new Float32Array(P.count * 3), s = new Float32Array(P.count * 3), base = new T.Color(cor), v = new T.Vector3();
  for (let i = 0; i < P.count; i++) { const q = k(i); if (!soma.has(q)) soma.set(q, new T.Vector3()); soma.get(q).add(v.fromBufferAttribute(N, i)); }
  for (let i = 0; i < P.count; i += 3) { const b = entre(0.9, 1.08) + N.getY(i) * 0.08; for (let j = 0; j < 3; j++) { const pe = tinta ? 0.68 + 0.32 * rampa(-0.1, 1.4, P.getY(i + j)) : 1; c.set([base.r * b * pe, base.g * b * pe, base.b * b * pe], (i + j) * 3); v.copy(soma.get(k(i + j))).normalize().toArray(s, (i + j) * 3); } }
  g.setAttribute('color', new T.BufferAttribute(c, 3)); g.setAttribute('suave', new T.BufferAttribute(s, 3)); (desvio || (tinta ? partes : longe)).push(g);
}
/** Junta numa geometria só o que `f` montar com `poe`, sem entrar na malha das ruínas. */
const junta = (f) => { desvio = []; f(); const g = mergeGeometries(desvio); desvio = null; return g; };
const longe = [], CINZA = ['#8a8a8a', '#74767c', '#98948c', '#80807f'], pedra = () => CINZA[Math.floor(rnd() * 4)];
/** Prisma facetado por anéis [altura, raio]; `solto` desloca os vértices e `corte` inclina o topo. */
function prisma(n, aneis, solto = 0, corte = 0) {
  const P = [], I = [], a0 = rnd() * 6; aneis.forEach(([y, r], i) => { for (let k = 0; k < n; k++) { const a = a0 + k / n * 2 * PI, q = r * (1 + entre(-solto, solto)), X = Math.cos(a) * q, Z = Math.sin(a) * q; P.push(X, y + (i >= aneis.length - 2 ? X * corte : 0) + entre(-solto, solto) * r * 0.4 * (i ? 1 : 0), Z); } });
  for (let i = 1; i < aneis.length; i++) for (let k = 0; k < n; k++) { const q = (k + 1) % n, a = (i - 1) * n + k, b = (i - 1) * n + q, c = i * n + q, d = i * n + k; I.push(a, c, b, a, d, c); }
  const t = P.length / 3, u = (aneis.length - 1) * n; let cy = 0; for (let k = 0; k < n; k++) cy += P[(u + k) * 3 + 1] / n; P.push(0, cy, 0); for (let k = 0; k < n; k++) I.push(u + k, t, u + (k + 1) % n);
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(I); return g;
}
/** Bloco de cantos irregulares, apoiado em y = 0. */
function bloco(w, h, d, solto = 0.03) { const g = new T.BoxGeometry(w, h, d).translate(0, h / 2, 0), P = g.attributes.position, m = new Map(); for (let i = 0; i < P.count; i++) { const k = [P.getX(i), P.getY(i), P.getZ(i)].map((v) => v.toFixed(2)).join(); if (!m.has(k)) m.set(k, [entre(-solto, solto), entre(-solto, solto), entre(-solto, solto)]); const q = m.get(k); P.setXYZ(i, P.getX(i) + q[0], P.getY(i) + q[1], P.getZ(i) + q[2]); } return g; }
const rocha = (r) => { const g = new T.IcosahedronGeometry(r, 0), P = g.attributes.position, m = new Map(); for (let i = 0; i < P.count; i++) { const k = [P.getX(i), P.getY(i), P.getZ(i)].map((v) => v.toFixed(2)).join(); if (!m.has(k)) m.set(k, entre(0.72, 1.18)); const q = m.get(k); P.setXYZ(i, P.getX(i) * q, P.getY(i) * q * 0.72, P.getZ(i) * q); } return g; };

function coluna(x, z, partesN, capitel) {
  poe(bloco(2.7, 0.4, 2.7, 0.05), pedra(), x, 0, z, entre(-0.06, 0.06)); poe(bloco(2.2, 0.32, 2.2, 0.04), pedra(), x, 0.4, z, entre(-0.06, 0.06));
  poe(prisma(8, [[0, 0.92], [0.12, 1], [0.24, 0.97], [0.32, 0.82]]), pedra(), x, 0.72, z); let y = 1;
  for (let i = 0; i < partesN; i++) { const h = entre(1.05, 1.5), fim = i === partesN - 1 && !capitel, r = 0.76 - i * 0.022; poe(prisma(8, [[0, r * 0.94], [0.07, r], [h - 0.07, r * 0.99], [h, r * 0.93]], fim ? 0.05 : 0.012, fim ? entre(0.35, 0.7) : 0), pedra(), x + entre(-0.03, 0.03), y, z + entre(-0.03, 0.03), entre(0, 6)); y += h; }
  if (capitel) { poe(prisma(8, [[0, 0.68], [0.12, 0.8], [0.34, 1.04], [0.42, 1.04]]), pedra(), x, y, z); poe(bloco(2.25, 0.4, 2.25, 0.06), pedra(), x, y + 0.42, z, entre(-0.1, 0.1)); y += 0.76; }
  return y;
}
/** Muro de tijolos quebrado, com o topo em degraus. */
function muro(x, z, ry, comp, alto) {
  const s = Math.sin(ry), c = Math.cos(ry); let y = 0;
  for (let l = 0; l < alto; l++) { const h = 0.52; let u = -comp / 2 + (l % 2 ? 0.45 : 0); const fim = comp / 2 - l * entre(0.2, 0.75); while (u < fim) { const w = Math.min(entre(0.85, 1.3), comp); poe(bloco(w - 0.03, h - 0.02, 0.78 + entre(-0.05, 0.05), 0.025), pedra(), x + (u + w / 2) * c, y, z - (u + w / 2) * s, ry + entre(-0.02, 0.02)); u += w; } y += h; }
}
function arco(x, z, ry) {
  const s = Math.sin(ry), c = Math.cos(ry), no = (u, y, g, rz = 0) => poe(g, pedra(), x + u * c, y, z - u * s, ry, 0, rz);
  for (const l of [-1, 1]) { for (let i = 0; i < 5; i++) no(l * 2.05, i * 0.66, bloco(1.15 + (i ? 0 : 0.3), 0.64, 1.2 + (i ? 0 : 0.2), 0.03)); no(l * 2.05, 3.3, bloco(1.45, 0.26, 1.45, 0.03)); }
  for (let i = 0; i <= 8; i++) { const a = i / 8 * PI, r = 1.9; no(Math.cos(a) * r, 3.56 + Math.sin(a) * r - 0.32, bloco(0.68, 0.72, 1.1, 0.03), a - PI / 2); }
  for (let i = 0; i < 4; i++) no(-2.1 + i * 1.12, 5.85 + (i === 0 ? -0.2 : 0), bloco(1.08, 0.5, 1.35, 0.05), entre(-0.03, 0.03)); no(-1.6, 6.35, bloco(1.3, 0.42, 1.2, 0.06), 0.05); no(-2.35, 4.4, bloco(0.9, 1.4, 1.1, 0.05)); no(2.4, 4.3, bloco(0.8, 0.8, 1.1, 0.08));
}

// ---------- montagem ----------
export function criarArena(cena) {
  cena.fog = new T.Fog(HORAS.poente.nevoa, 20, 128); cena.background = new T.Color(HORAS.poente.nevoa);
  const abobada = new T.Mesh(new T.SphereGeometry(190, 48, 16, 0, 2 * PI, 0, PI * 0.56), new T.MeshBasicMaterial({ map: ceu(HORAS.poente), side: T.BackSide, fog: false, depthWrite: false })); abobada.renderOrder = -2; cena.add(abobada);

  // chão de lajes; o tom varia aos poucos para não parecer repetido
  const LADO = 150, gc = new T.PlaneGeometry(LADO, LADO, 50, 50).rotateX(-PI / 2), P = gc.attributes.position, U = gc.attributes.uv, cor = new Float32Array(P.count * 3), var1 = ruido(9, 9);
  for (let i = 0; i < P.count; i++) { const x = P.getX(i), z = P.getZ(i), r = Math.hypot(x, z), k = 0.86 + 0.26 * var1(((x / LADO) + 0.5) % 1, (z / LADO) + 0.5) - 0.2 * rampa(RAIO - 0.5, RAIO + 8, r); cor.set([k, k, k], i * 3); U.setXY(i, x / VAO, z / VAO); }
  gc.setAttribute('color', new T.BufferAttribute(cor, 3));
  const chao = new T.Mesh(gc, neutro(new T.MeshLambertMaterial({ map: lajes(), vertexColors: true }))); chao.receiveShadow = true; cena.add(chao);

  // friso no limite da luta
  for (const [a, b, c, y] of [[0.42, 0.62, '#4a4b52', 0.012], [0.47, 0.57, '#a9a8a6', 0.014]]) { const f = new T.Mesh(new T.RingGeometry(RAIO + a, RAIO + b, 72).rotateX(-PI / 2), neutro(new T.MeshLambertMaterial({ color: c }))); f.position.y = y; f.receiveShadow = true; cena.add(f); }

  // ruínas em volta do ringue
  const R = RAIO + 2.6, em = (a, r) => [Math.sin(a) * r, Math.cos(a) * r];
  for (const [a, r, n, cap] of [[0.62, R + 1, 4, 1], [-0.6, R + 1.2, 3, 0], [2.5, R + 1, 3, 0], [-2.52, R + 1, 4, 1]]) coluna(...em(a, r), n, cap);
  arco(...em(-0.5, R + 9), -0.5); arco(...em(2.58, R + 9), 2.6);
  for (const [a, r, c, h] of [[0.56, R + 5, 7, 6], [-0.52, R + 4.4, 7, 5], [2.62, R + 4.6, 7, 5], [-2.6, R + 5, 7, 6]]) { const [x, z] = em(a, r); muro(x, z, a + entre(-0.25, 0.25), c, h); }
  for (let i = 0; i < 46; i++) { const a = rnd() * 7, r = entre(RAIO + 1.6, RAIO + 12), [x, z] = em(a, r), t = entre(0.18, 0.75); if ((Math.abs(x) > Math.abs(z) * 0.92 && r > RAIO + 2.4) || Math.abs(x) < 5) continue; if (rnd() < 0.55) poe(rocha(t), pedra(), x, t * 0.3, z, rnd() * 6); else poe(bloco(t * 1.9, t * 1.1, t * 1.4, 0.08), pedra(), x, -0.05, z, rnd() * 6, entre(-0.25, 0.25), entre(-0.3, 0.3)); }
  // capim ralo
  for (let i = 0; i < 26; i++) { const [x, z] = em(rnd() * 7, entre(RAIO + 1.2, RAIO + 8)); for (let k = 0; k < 6; k++) poe(new T.ConeGeometry(0.035, entre(0.25, 0.55), 3).translate(0, 0.2, 0), rnd() < 0.5 ? '#6f7048' : '#5d6546', x + entre(-0.15, 0.15), 0, z + entre(-0.15, 0.15), rnd() * 6, entre(-0.5, 0.5), entre(-0.5, 0.5)); }
  // mesas ao longe
  for (let i = 0; i < 15; i++) { const a = i / 15 * 2 * PI + entre(-0.12, 0.12), [x, z] = em(a, entre(58, 96)), h = entre(18, 50), r = entre(9, 17); poe(prisma(9, [[-1, r * 1.5], [h * 0.22, r * 1.18], [h * 0.26, r * 1.02], [h * 0.62, r * 0.92], [h * 0.66, r * 0.78], [h, r * 0.64]], 0.13), ['#545664', '#5e5c66', '#4b4e5e'][i % 3], x, 0, z, 0, 0, 0, false); }

  const lugares = pedrasDoColiseu({ poe, bloco, prisma, coluna, pedra, entre, rnd });
  const gr = mergeGeometries(partes), tons = new T.DataTexture(new Uint8Array([88, 128, 200, 255]), 4, 1, T.RedFormat); tons.minFilter = tons.magFilter = T.NearestFilter; tons.needsUpdate = true;
  const mr = neutro(new T.MeshToonMaterial({ vertexColors: true, gradientMap: tons })), ruinas = new T.Mesh(gr, mr); ruinas.receiveShadow = true; cena.add(ruinas, new T.Mesh(mergeGeometries(longe), mr));
  const mt = new T.MeshBasicMaterial({ color: '#1d1820', side: T.BackSide }); mt.onBeforeCompile = (s) => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 suave;').replace('#include <begin_vertex>', 'vec3 transformed=position+suave*clamp(-(viewMatrix*vec4(position,1.)).z*.0016,.008,.05);'); };
  cena.add(new T.Mesh(gr, mt));
  const vivo = vidaDoColiseu({ cena, poe, junta, bloco, prisma, tons, mr, mt, neutro }, lugares); let antes = 0;

  // névoa baixa entre as ruínas
  const cn = document.createElement('canvas'); cn.width = 256; cn.height = 96; { const g = cn.getContext('2d'); for (let i = 0; i < 16; i++) { const x = entre(50, 206), y = entre(40, 62), r = entre(22, 46), d = g.createRadialGradient(x, y, 1, x, y, r); d.addColorStop(0, '#ffffff2e'); d.addColorStop(1, '#ffffff00'); g.fillStyle = d; g.fillRect(0, 0, 256, 96); } }
  const tn = new T.CanvasTexture(cn), nevoas = [];
  for (let i = 0; i < 14; i++) { const s = new T.Sprite(new T.SpriteMaterial({ map: tn, color: i % 2 ? '#c9a3a2' : '#a08ea6', transparent: true, opacity: 0.55, depthWrite: false, fog: false })), a = i / 14 * 2 * PI + entre(-0.1, 0.1), r = entre(R + 3, R + 13); s.position.set(Math.sin(a) * r, entre(1, 1.8), Math.cos(a) * r); s.scale.set(entre(16, 24), entre(5, 7), 1); s.userData = { a, r, v: entre(-0.006, 0.006) }; cena.add(s); nevoas.push(s); }

  // luz lateral quente do sol baixo, preenchimento lilás do céu
  const hemi = new T.HemisphereLight('#a4aee0', '#7c6a56', 1.3); cena.add(hemi);
  const luz = new T.DirectionalLight('#ffcf98', 3.1); luz.castShadow = true; luz.shadow.mapSize.set(1024, 1024);
  Object.assign(luz.shadow.camera, { left: -6.5, right: 6.5, top: 6.5, bottom: -6.5, near: 1, far: 40 }); luz.shadow.bias = -0.0006; luz.shadow.normalBias = 0.03;
  cena.add(luz, luz.target);
  const ceus = { poente: abobada.material.map }; let atual = 'poente';
  let raioSombra = 6.5; const anda = (t, foco, raio = 0) => { const R = Math.max(6.5, raio); if (Math.abs(R - raioSombra) > 0.6) { raioSombra = R; Object.assign(luz.shadow.camera, { left: -R, right: R, top: R, bottom: -R }); luz.shadow.camera.updateProjectionMatrix(); } tempo(); vivo.passo(Math.min(0.1, Math.max(0, t - antes)), t, foco); antes = t;
    for (const s of nevoas) { const a = s.userData.a + t * s.userData.v; s.position.x = Math.sin(a) * s.userData.r; s.position.z = Math.cos(a) * s.userData.r; }
    luz.target.position.copy(foco); luz.position.copy(foco).addScaledVector(SOL, 18);
  };
  /** Troca a hora do dia. Cada céu é pintado na primeira vez em que aparece. */
  anda.hora = (nome) => {
    const h = HORAS[nome]; if (!h || nome === atual) return; atual = nome; if (!ceus[nome]) { semente = 11; ceus[nome] = ceu(h); }
    abobada.material.map = ceus[nome]; cena.fog.color.set(h.nevoa); cena.background.set(h.nevoa); luz.color.set(h.luz[0]); luz.intensity = h.luz[1]; hemi.color.set(h.ceu[0]); hemi.groundColor.set(h.ceu[1]); hemi.intensity = h.ceu[2]; nevoas.forEach((s, i) => s.material.color.set(h.bruma[i % 2 ? 0 : 1]));
  };
  /** Tempo de uma provocação por cima da hora do dia: `c` = { ceu (tinge o céu), nevoa, luz, sol (força), hemi, claro (força), estrelas }, com peso `k` de 0 a 1. Vale por um quadro: quem parou de pedir devolve o céu ao que era. Dois pedidos no mesmo quadro se misturam. */
  let pesa = 0, pede = null, sujo = false, astros = null; const branco = new T.Color('#fff'), cx = new T.Color();
  const tinta = (a, b, x) => '#' + new T.Color(a).lerp(cx.set(b), x).getHexString();
  anda.clima = (c, k) => {
    if (!pesa) { pesa = k; pede = c; return; } const h = HORAS[atual], x = k / (pesa + k), a = pede, cor = (n, padrao) => tinta(a[n] ?? padrao, c[n] ?? padrao, x), num = (n) => (a[n] ?? 1) + ((c[n] ?? 1) - (a[n] ?? 1)) * x;
    pede = { ceu: cor('ceu', '#fff'), nevoa: cor('nevoa', h.nevoa), luz: cor('luz', h.luz[0]), hemi: cor('hemi', h.ceu[0]), sol: num('sol'), claro: num('claro'), estrelas: a.estrelas || c.estrelas }; pesa = Math.max(pesa, k);
  };
  const tempo = () => {
    if (!pesa && !sujo) return; const h = HORAS[atual], c = pede, k = pesa; sujo = k > 0; pesa = 0; if (!k) { abobada.material.color.set('#fff'); atual = ''; anda.hora(Object.keys(HORAS).find((n) => HORAS[n] === h)); if (astros) astros.visible = false; return; }
    const mix = (de, ate) => cx.set(de).lerp(new T.Color(ate ?? de), k); abobada.material.color.copy(branco).lerp(new T.Color(c.ceu), k); cena.fog.color.copy(mix(h.nevoa, c.nevoa)); luz.color.copy(mix(h.luz[0], c.luz)); luz.intensity = h.luz[1] * (1 + ((c.sol ?? 1) - 1) * k); hemi.color.copy(mix(h.ceu[0], c.hemi)); hemi.intensity = h.ceu[2] * (1 + ((c.claro ?? 1) - 1) * k); nevoas.forEach((s, i) => s.material.color.copy(mix(h.bruma[i % 2 ? 0 : 1], c.nevoa)));
    if (c.estrelas && !astros) { const P = [], C = [], sorte = (n) => { const x = Math.sin(n * 91.7 + 4.1) * 43758.5; return x - Math.floor(x); }; for (let i = 0; i < 520; i++) { const a = sorte(i) * 6.283, y = 0.05 + 0.93 * sorte(i + 700), r = Math.sqrt(1 - y * y), b = 0.25 + 0.75 * sorte(i + 1400) ** 2; P.push(Math.cos(a) * r * 150, y * 150, Math.sin(a) * r * 150); C.push(b, b, b); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); astros = new T.Points(g, new T.PointsMaterial({ color: '#dfe8ff', vertexColors: true, blending: T.AdditiveBlending, size: 2.2, sizeAttenuation: false, transparent: true, depthWrite: false, fog: false })); astros.renderOrder = -1; astros.frustumCulled = false; cena.add(astros); }
    if (astros) { astros.visible = !!c.estrelas; astros.material.opacity = 0.9 * k; }
  };
  /** Sombra mais simples, para celulares fracos. */
  anda.portas = vivo.portas; anda.plateia = vivo.plateia; anda.vibra = vivo.vibra;
  anda.leve = (sim) => { vivo.leve(sim); const n = sim ? 512 : 1024; if (luz.shadow.mapSize.x === n) return; luz.shadow.mapSize.set(n, n); luz.shadow.map?.dispose(); luz.shadow.map = null; };
  return anda;
}

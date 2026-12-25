// A sombra do Guerreiro das Sombras: névoa negra em gomos facetados com a beirada roxa, cristais, chicote, gavinhas, lança, punhos e rachaduras. Tudo nasce do manto e volta para ele.
// `criarSombras` devolve os efeitos que ./efeitos.js junta ao `fx`; o escudo vivo está em ./defesas.js (`veu`).
import * as T from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), CIMA = V(0, 1, 0), TAU = Math.PI * 2, limita = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), suave = (x) => { x = limita(x); return x * x * (3 - 2 * x); }, acaso = (a, b) => a + Math.random() * (b - a);
const LUZ = V(0.34, 0.72, 0.6).normalize();
/** Um tom por face, do quase preto ao roxo fundo: o volume aparece mesmo no escuro. */
const facetas = (g, base = [0.024, 0.017, 0.048], ganho = 1) => {
  if (g.index) g = g.toNonIndexed(); const P = g.attributes.position, C = new Float32Array(P.count * 3), a = V(), b = V(), d = V();
  for (let i = 0; i < P.count; i += 3) { a.fromBufferAttribute(P, i); b.fromBufferAttribute(P, i + 1).sub(a); d.fromBufferAttribute(P, i + 2).sub(a); const l = b.cross(d).normalize().dot(LUZ), t = (l > 0.6 ? 2.3 : l > 0.15 ? 1.5 : l > -0.4 ? 1 : 0.7) * ganho * (0.92 + (i % 9) * 0.02); for (let k = 0; k < 3; k++) C.set(base.map((x) => x * t), (i + k) * 3); }
  g.setAttribute('color', new T.BufferAttribute(C, 3)); for (const n of ['uv', 'normal']) g.deleteAttribute(n); return g;
};
/** A mesma peça inchada, para a beirada acesa em volta dela. */
const inchada = (g, k) => { const o = g.clone(); o.computeBoundingBox(); const c = o.boundingBox.getCenter(V()), s = o.boundingBox.getSize(V()); o.translate(-c.x, -c.y, -c.z); o.scale(1 + k / Math.max(0.05, s.x / 2), 1 + k / Math.max(0.05, s.y / 2), 1 + k / Math.max(0.05, s.z / 2)); o.translate(c.x, c.y, c.z); return o; };
/** Punho fechado, com os quatro nós dos dedos, olhando para +z. */
const PUNHO = (() => { const c = (w, h, l, x, y, z) => { const g = new T.BoxGeometry(w, h, l); g.translate(x, y, z); return g; }, d = [-0.09, -0.03, 0.03, 0.09].map((x, i) => c(0.056, 0.13, 0.1, x, 0.02 - Math.abs(i - 1.4) * 0.008, 0.1)), cauda = new T.ConeGeometry(0.12, 0.62, 5, 1); cauda.rotateX(-Math.PI / 2); cauda.translate(0, 0, -0.36); const p = c(0.05, 0.05, 0.13, 0.1, -0.055, 0.1); return facetas(mergeGeometries([c(0.24, 0.17, 0.17, 0, 0, 0), ...d, p].map((g) => g.toNonIndexed()).concat(cauda.toNonIndexed()))); })();
const BOLHA = facetas(new T.IcosahedronGeometry(1, 1));
/** Lança: ponta em losango comprido, duas farpas e a haste que se desfia. */
const LANCA = (() => { const pt = new T.OctahedronGeometry(1, 0); pt.scale(0.1, 0.1, 0.42); pt.translate(0, 0, 0.36); const h = new T.ConeGeometry(0.055, 1.5, 5, 1); h.rotateX(-Math.PI / 2); h.translate(0, 0, -0.62); const f = [1, -1].map((s) => { const g = new T.ConeGeometry(0.045, 0.36, 4, 1); g.rotateX(-Math.PI / 2 - 0.0); g.rotateY(-s * 0.5); g.translate(s * 0.13, 0, 0.02); return g; }); return facetas(mergeGeometries([pt, h, ...f].map((g) => (g.index ? g.toNonIndexed() : g)))); })();
/** Espinho em pé, de um metro, um pouco torto. */
const ESPINHO = (() => { const g = new T.ConeGeometry(0.17, 1, 4, 2); g.translate(0, 0.5, 0); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i); p.setX(i, p.getX(i) + 0.13 * y * y); } return facetas(g); })();
/** Dedo da garra que sobe do chão: três gomos que se curvam para dentro (−x). */
const GARRA = (() => { const pts = [[0, 0], [0.16, 0.5], [0.1, 1], [-0.2, 1.42], [-0.42, 1.5]], r = [0.15, 0.13, 0.1, 0.06, 0.003], P = [], at = (i, j) => { const a = j / 5 * TAU; return [pts[i][0] + Math.cos(a) * r[i], pts[i][1], Math.sin(a) * r[i]]; }; for (let i = 0; i < 4; i++) for (let j = 0; j < 5; j++) { const a = at(i, j), b = at(i, (j + 1) % 5), c = at(i + 1, j), d = at(i + 1, (j + 1) % 5); P.push(...a, ...c, ...b, ...b, ...c, ...d); } return facetas(new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(P, 3))); })();

/** Poça de sombra: um disco torto deitado no chão. */
const POCA = (() => { const g = new T.CircleGeometry(1, 11), p = g.attributes.position; for (let i = 1; i < p.count; i++) { const r = 1 + 0.16 * Math.sin(((i - 1) % 11) * 2.3); p.setXY(i, p.getX(i) * r, p.getY(i) * r); } return g.rotateX(-Math.PI / 2); })();

export function criarSombras({ cena, camera, nasce, veu, luz, estilhaca, octas, pedras, clarao, anel, escurece }) {
  const m4 = new T.Matrix4(), q = new T.Quaternion(), giro = new T.Quaternion(), esc = V(), a = V(), b_ = V(), c0 = new T.Color(), ZERO = new T.Matrix4().makeScale(0, 0, 0), osso = (b, n, o = V()) => { b.osso(n, o); return o; };
  /** [fundo, energia, clara] a partir da cor de energia de quem luta. */
  const tons = (b) => { const e = b.cor.energia.value, s = '#' + e.getHexString(); return ['#' + e.clone().multiplyScalar(0.3).getHexString(), s, '#' + e.clone().lerp(c0.set('#ffffff'), 0.62).getHexString()]; };
  const escuro = (op) => veu({ vertexColors: true, depthWrite: true, ...op }), aceso = (cor, op = 0.9) => veu({ color: cor, side: T.BackSide, opacity: op });
  /** Peça escura com a beirada acesa. */
  const peca = (g, cor, larg = 0.03) => { const o = new T.Group(), m = new T.Mesh(g, escuro()), e = new T.Mesh((g.userData.casca ??= inchada(g, larg)), aceso(cor)); m.renderOrder = 5; e.renderOrder = 4; m.frustumCulled = e.frustumCulled = false; o.add(e, m); o.userData.op = (k) => { m.material.opacity = k; e.material.opacity = 0.9 * k; }; return o; };

  // ---------- névoa ----------
  const N = 170, GOMO = (() => { const g = new T.IcosahedronGeometry(1, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), r = 1 + 0.2 * Math.sin(x * 5.3 + y * 4.1) * Math.cos(z * 4.7 - x * 3.1) + 0.1 * Math.sin(y * 9 + z * 5); p.setXYZ(i, x * r, y * r * 0.82, z * r); } return facetas(g, [0.012, 0.009, 0.022], 1); })(), corpo = new T.InstancedMesh(GOMO, new T.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.6, depthWrite: false, fog: false }), N), beira = new T.InstancedMesh(GOMO.clone().deleteAttribute('color'), new T.MeshBasicMaterial({ side: T.BackSide, transparent: true, opacity: 0.3, depthWrite: false, fog: false }), N), nuvens = Array.from({ length: N }, () => ({ p: V(), v: V(), eixo: V(), vida: 0, d: 1, r: 1, a: 0, w: 0, sobe: 0, atrito: 2 })); let prox = 0;
  for (const m of [corpo, beira]) { m.frustumCulled = false; m.userData.proprio = true; for (let i = 0; i < N; i++) { m.setMatrixAt(i, ZERO); m.setColorAt(i, c0.set('#ffffff')); } cena.add(m); } corpo.renderOrder = 3; beira.renderOrder = 2;
  /** Solta `n` gomos de sombra em `p`. `cor`: a da beirada. */
  function nevoa(p, n, { f = 1, r = 0.2, d = 0.7, raio = 0.12, dir = null, abre = 0.7, sobe = 0.5, atrito = 2.2, cor = '#8a3cf0' } = {}) {
    for (let k = 0; k < n; k++) {
      const i = prox = (prox + 1) % N, e = nuvens[i]; e.v.randomDirection().multiplyScalar(dir ? abre * 0.5 : abre); if (dir) e.v.add(dir); e.v.multiplyScalar(f * acaso(0.5, 1.2)); e.p.randomDirection().multiplyScalar(raio * Math.random()).add(p); e.eixo.randomDirection(); e.a = Math.random() * 6; e.w = acaso(-2, 2); e.vida = e.d = d * acaso(0.65, 1.25); e.r = r * acaso(0.55, 1.35); e.sobe = sobe; e.atrito = atrito;
      corpo.setColorAt(i, c0.setScalar(acaso(0.45, 1.15))); beira.setColorAt(i, c0.set(cor)); corpo.instanceColor.needsUpdate = beira.instanceColor.needsUpdate = true;
    }
  }
  function passoNevoa(dt) {
    let mexeu = false;
    nuvens.forEach((e, i) => {
      if (e.vida <= 0) return; mexeu = true; e.vida -= dt; e.v.multiplyScalar(Math.exp(-e.atrito * dt)); e.v.y += e.sobe * dt; e.p.addScaledVector(e.v, dt); if (e.p.y < e.r * 0.4) e.p.y = e.r * 0.4; e.a += e.w * dt;
      const k = 1 - Math.max(0, e.vida / e.d), s = e.vida <= 0 ? 0 : e.r * Math.min(1, 0.4 + k * 4) * (k < 0.4 ? 1 + k * 0.5 : 1.2 * Math.sqrt(Math.max(0, 1 - (k - 0.4) / 0.6))); const vv = e.v.length(), x = 1.25 + Math.min(0.9, vv * 0.4), f = 0.86 - 0.25 * k; q.setFromUnitVectors(b_.set(1, 0, 0), vv > 0.05 ? a.copy(e.v).divideScalar(vv) : a.copy(e.eixo)).multiply(giro.setFromAxisAngle(b_, e.a));
      corpo.setMatrixAt(i, m4.compose(e.p, q, esc.set(s * x, s * f, s * f))); beira.setMatrixAt(i, m4.compose(e.p, q, esc.set(s ? s * x + 0.02 : 0, s ? s * f + 0.012 : 0, s ? s * f + 0.012 : 0)));
    });
    if (mexeu) corpo.instanceMatrix.needsUpdate = beira.instanceMatrix.needsUpdate = true;
  }
  const limpaNevoa = () => { for (const e of nuvens) e.vida = Math.min(e.vida, 0.001); passoNevoa(0.01); };
  /** Cristais escuros de ponta acesa. */
  const cristais = (p, n, cores, op) => { octas(p, n, ['#241a3d', '#3a2466', cores[1]], { f: 4.5, t: 0.075, d: 0.55, g: 5, ...op }); estilhaca(p, Math.ceil(n * 0.7), [cores[1], cores[2], '#ffffff'], { f: 6, t: 0.12, d: 0.36, g: 2, alonga: 2, ...op }); };

  // ---------- tentáculo: tubo facetado que se refaz a cada quadro ----------
  /** `n` gomos de `L` lados. `poe(pontos, grossura(t))` move; a beirada acesa acompanha. */
  function tentaculo(cor, n = 13, L = 5) {
    const faz = (tinta) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(n * L * 18), 3)); if (tinta) { const C = new Float32Array(n * L * 18); for (let i = 0; i < n; i++) for (let j = 0; j < L; j++) { const t = [2.6, 1.7, 0.9, 0.7, 1.3][(j + (i % 2)) % 5] * (0.85 + 0.3 * ((i * 7 + j * 3) % 5) / 5); for (let k = 0; k < 6; k++) C.set([0.024 * t, 0.017 * t, 0.05 * t], (i * L + j) * 18 + k * 3); } g.setAttribute('color', new T.BufferAttribute(C, 3)); } return g; };
    const g1 = faz(true), g2 = faz(false), o = new T.Group(), m = new T.Mesh(g1, escuro()), e = new T.Mesh(g2, aceso(cor, 0.85)); m.renderOrder = 5; e.renderOrder = 4; m.frustumCulled = e.frustumCulled = false; m.userData.proprio = e.userData.proprio = true; o.add(e, m); const aneis = [0, 1].map(() => Array.from({ length: n + 1 }, () => Array.from({ length: L }, () => V()))), u = V(), w = V(), d = V();
    return { o, op(k) { m.material.opacity = k; e.material.opacity = 0.85 * k; }, poe(pts, grossura, fio = 0.022) {
      u.set(0, 0, 0); for (let i = 0; i <= n; i++) { d.copy(pts[Math.min(n, i + 1)]).sub(pts[Math.max(0, i - 1)]).normalize(); if (!i) u.crossVectors(d, Math.abs(d.y) > 0.9 ? esc.set(1, 0, 0) : CIMA).normalize(); else u.addScaledVector(d, -u.dot(d)).normalize(); w.crossVectors(d, u); const r = grossura(i / n); for (let j = 0; j < L; j++) { const x = (j + (i % 2) * 0.5) / L * TAU, cx = Math.cos(x), sx = Math.sin(x); for (const [k, R] of [[0, r], [1, r ? r + fio : 0]]) aneis[k][i][j].copy(pts[i]).addScaledVector(u, cx * R).addScaledVector(w, sx * R); } }
      [g1, g2].forEach((g, k) => { const P = g.attributes.position; let h = 0; const poe = (v) => P.setXYZ(h++, v.x, v.y, v.z), A = aneis[k]; for (let i = 0; i < n; i++) for (let j = 0; j < L; j++) { const p1 = A[i][j], p2 = A[i][(j + 1) % L], p3 = A[i + 1][j], p4 = A[i + 1][(j + 1) % L]; poe(p1); poe(p2); poe(p3); poe(p2); poe(p4); poe(p3); } P.needsUpdate = true; });
    } };
  }
  const lista = (n) => Array.from({ length: n + 1 }, () => V());

  // ---------- chão ----------
  /** Rachaduras de sombra: valas negras que se ramificam, com a beirada acesa, e ficam no piso por um tempo. */
  function fissuras(p, raio, cores, dura = 2.4) {
    const P = [], P2 = [], ramo = (x, z, a, L, l0, nivel) => { const n = nivel ? 4 : 7; let r = 0; for (let j = 0; j < n; j++) { const x1 = x + Math.cos(a) * L / n, z1 = z + Math.sin(a) * L / n, l1 = l0 * (1 - (j + 1) / n) + 0.002, k0 = l0 * (1 - j / n), nx = -Math.sin(a), nz = Math.cos(a); for (const [Q, e] of [[P, 0], [P2, 0.035]]) Q.push(x + nx * (k0 + e), 0, z + nz * (k0 + e), x - nx * (k0 + e), 0, z - nz * (k0 + e), x1 + nx * (l1 + e * 0.6), 0, z1 + nz * (l1 + e * 0.6), x1 + nx * (l1 + e * 0.6), 0, z1 + nz * (l1 + e * 0.6), x - nx * (k0 + e), 0, z - nz * (k0 + e), x1 - nx * (l1 + e * 0.6), 0, z1 - nz * (l1 + e * 0.6)); x = x1; z = z1; r++; a += acaso(-0.5, 0.5); if (!nivel && r > 1 && Math.random() < 0.55) ramo(x, z, a + (Math.random() < 0.5 ? 0.8 : -0.8), L * acaso(0.25, 0.42), l1 * 0.8, 1); } };
    const n = Math.round(5 + raio * 1.6), g0 = Math.random() * 6; for (let i = 0; i < n; i++) ramo(0, 0, g0 + (i + acaso(-0.25, 0.25)) / n * TAU, raio * acaso(0.65, 1.1), 0.055 + raio * 0.022, 0);
    const geo = (l) => new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(l, 3)), o = new T.Group(), vala = new T.Mesh(geo(P), veu({ color: '#07060d' })), fogo = new T.Mesh(geo(P2), luz({ color: cores[1] })); fogo.position.y = 0.002; vala.position.y = 0.008; vala.renderOrder = 2; fogo.renderOrder = 1; vala.userData.proprio = fogo.userData.proprio = true; o.add(fogo, vala); o.position.set(p.x, 0.032, p.z);
    nasce(o, dura, (k) => { const s = Math.min(1, k * dura / 0.12), some = 1 - suave((k - 0.62) / 0.38); o.scale.set(s, 1, s); vala.material.opacity = 0.95 * some; fogo.material.opacity = (k < 0.06 ? 1 : 0.55 + 0.25 * Math.sin(k * dura * 11)) * some; });
  }
  /** Fileira de espinhos que rompem o chão. `onde(i)` → { p, h, quando (s), tomba (rad), gira } */
  function espinhos(n, cor, dura, onde) {
    const m = new T.InstancedMesh(ESPINHO, escuro(), n), e = new T.InstancedMesh((ESPINHO.userData.casca ??= inchada(ESPINHO, 0.05)), aceso(cor), n), L = Array.from({ length: n }, (_, i) => onde(i)), eu = new T.Euler(), g = new T.Group(); m.frustumCulled = e.frustumCulled = false; m.renderOrder = 5; e.renderOrder = 4; g.add(e, m);
    nasce(g, dura, (k) => { const t = k * dura; L.forEach((x, i) => { const u = (t - x.quando) / 0.09, vai = u <= 0 ? 0 : Math.min(1, u) * (1 + 0.25 * Math.sin(limita(u / 2) * Math.PI)) * (1 - suave((t - x.quando - (x.fica ?? 0.22)) / 0.2)), s = Math.max(1e-4, vai); m4.compose(x.p, q.setFromEuler(eu.set(0, x.gira, -(x.tomba || 0), 'YXZ')), esc.set(x.h * (0.6 + 0.4 * vai) * (vai ? 1 : 0) + 1e-4, x.h * s, x.h * (0.6 + 0.4 * vai) * (vai ? 1 : 0) + 1e-4)); m.setMatrixAt(i, m4); e.setMatrixAt(i, m4); }); m.instanceMatrix.needsUpdate = e.instanceMatrix.needsUpdate = true; });
  }

  // ---------- o que cada golpe solta ----------
  const frente = (dir) => V(Math.sin(dir), 0, Math.cos(dir)), eixo = (o, f) => o.quaternion.setFromUnitVectors(esc.set(0, 0, 1), f);
  const VEUS = {
    /** Soco de Sombra: o punho segue sozinho por mais um palmo e se desfaz. */
    punho(lut, f, m, cores) { const o = peca(PUNHO, cores[1]), v = f.clone().addScaledVector(CIMA, 0.02), de = m.clone().addScaledVector(f, 0.08); eixo(o, f); nasce(o, 0.24, (k) => { const u = 1 - (1 - k) ** 2.4; o.position.copy(de).addScaledVector(v, 0.95 * u); o.scale.setScalar(1.05 + 0.75 * u); o.userData.op(1 - suave((k - 0.55) / 0.45)); }); nevoa(m, 3, { f: 1.4, r: 0.12, d: 0.4, dir: f, cor: cores[1] }); estilhaca(m, 4, [cores[1], cores[2]], { f: 5, t: 0.1, d: 0.26, g: 0, dir: f, alonga: 2.2 }); },
    /** Chicote de Sombra: estica da mão, varre de um lado ao outro e estala na ponta. */
    chicote(lut, f, m, cores, g) {
      const R = g.membro === 'Right' ? -1 : 1, L = 2.35, x = tentaculo(cores[1], 15, 5), pts = lista(15), punho = V(); let estalou = false;
      nasce(x.o, 0.34, (k, dt) => { const s = lut.b.raiz.rotation.y; lut.b.osso(g.membro + 'Hand', punho); const abre = suave(k / 0.3), some = 1 - suave((k - 0.68) / 0.32); for (let i = 0; i <= 15; i++) { const t = i / 15, atraso = t * 0.34, u = suave((k - atraso * 0.5) / 0.55), ang = s + R * (1.25 - 2.3 * u + t * 0.35 * (1 - u)), r = L * t * abre; pts[i].set(punho.x + Math.sin(ang) * r, punho.y - 0.12 * t + 0.16 * Math.sin(t * 7 - k * 16) * t * (1 - 0.5 * k), punho.z + Math.cos(ang) * r); } x.poe(pts, (t) => 0.062 * (1 - t) ** 0.7 * some + (t > 0.9 && t < 1 ? 0.02 : 0)); x.op(Math.min(1, some * 1.4)); if (!estalou && k > 0.42 && dt) { estalou = true; clarao(pts[15], cores[1], 0.7); cristais(pts[15], 6, cores, { f: 5 }); } });
    },
    /** Estouro à queima-roupa: um leque de lascas negras sai das palmas. */
    estouro(lut, f, m, cores) {
      const c = m.clone().addScaledVector(f, 0.15), n = 15, o = new T.Group(), lado = V().crossVectors(CIMA, f), I = []; for (let i = 0; i < n; i++) { const an = i / n * TAU + (i % 2) * 0.3, ab = i % 3 === 0 ? 0.35 : 0.85 + (i % 2) * 0.3, d = f.clone().addScaledVector(lado, Math.cos(an) * ab).addScaledVector(CIMA, Math.sin(an) * ab).normalize(), e = peca(ESPINHO, cores[1], 0.05); e.quaternion.setFromUnitVectors(CIMA, d); e.position.copy(c).addScaledVector(d, 0.1); e.userData.h = acaso(0.8, 1.35) * (i % 3 === 0 ? 1.25 : 1); o.add(e); I.push(e); }
      nasce(o, 0.3, (k) => { const u = 1 - (1 - Math.min(1, k / 0.35)) ** 3; for (const e of I) { e.scale.set(0.75 * (1 - k * 0.7), Math.max(1e-3, e.userData.h * u), 0.75 * (1 - k * 0.7)); e.userData.op(1 - suave((k - 0.45) / 0.55)); } });
      clarao(c, cores[1], 1.5); clarao(c, '#ffffff', 0.6); anel(c, cores[1], 0.2, 1.7, 0.34); anel(c, cores[2], 0.1, 1.2, 0.26, { fino: true, lados: 8 }); cristais(c, 12, cores, { dir: f, f: 7 }); nevoa(c, 10, { f: 3.4, r: 0.26, d: 0.6, dir: f, abre: 1.1, atrito: 3.4, cor: cores[1] });
    },
    /** Rasteira: os espinhos acompanham o pé, rente ao chão. */
    'maré'(lut, f, m, cores) { const s = lut.b.raiz.rotation.y, p = lut.p; espinhos(13, cores[1], 0.55, (i) => { const u = i / 12, g = s + 1.15 - 2 * u, r = 1.75 + (i % 2) * 0.25; return { p: V(p.x + Math.sin(g) * r, 0, p.z + Math.cos(g) * r), h: 0.34 + 0.24 * Math.sin(u * Math.PI) + (i % 3) * 0.06, quando: u * 0.09, tomba: 0.5, gira: g - Math.PI / 2, fica: 0.12 }; }); nevoa(m.clone().setY(0.15), 6, { f: 2, r: 0.2, d: 0.5, raio: 0.5, cor: cores[1] }); },
    'pé'(lut, f, m, cores) { nevoa(m, 5, { f: 2, r: 0.16, d: 0.45, dir: f, cor: cores[1] }); cristais(m, 5, cores, { dir: f }); anel(m, cores[1], 0.1, 0.8, 0.26, { fino: true }); },
    /** Garra que Sobe: quatro dedos de sombra rompem o chão sob o rival e se fecham. */
    garra(lut, f, m, cores) {
      const r = lut.rival, L = lut.distancia(), c = (r && !r.fora && L < 3.4 ? r.p.clone() : lut.p.clone().addScaledVector(f, 1.6)).setY(0), o = new T.Group(), D = [0, 1, 2, 3, 4].map((i) => { const e = peca(GARRA, cores[1], 0.05), g = i / 5 * TAU + 0.4; e.rotation.y = -g; e.userData.g = g; o.add(e); return e; }); o.position.copy(c);
      nasce(o, 0.56, (k) => { const s = 1 - (1 - Math.min(1, k / 0.3)) ** 3, some = suave((k - 0.62) / 0.38), fecha = suave((k - 0.18) / 0.3); for (const e of D) { const R = 0.95 - 0.35 * fecha; e.position.set(Math.cos(e.userData.g) * R, -1.6 * (1 - s) - 0.9 * some, Math.sin(e.userData.g) * R); e.rotation.z = -0.25 + 0.4 * fecha; e.scale.set(1.15, 1.3, 1.15); e.userData.op(1 - some); } });
      fissuras(c, 1.25, cores, 1.3); nevoa(c.clone().setY(0.2), 9, { f: 2.2, r: 0.26, d: 0.6, dir: CIMA, raio: 0.6, cor: cores[1] }); cristais(c.clone().setY(0.3), 9, cores, { dir: CIMA, f: 6 });
    },
    'lança'() {},
    /** Estalo do Véu: a sombra fecha em volta da palma e estoura para dentro. */
    implode(lut, f, m, cores) { const c = m.clone().addScaledVector(f, 0.22), o = peca(BOLHA, cores[1], 0.06); o.position.copy(c); nasce(o, 0.3, (k) => { o.scale.setScalar(Math.max(1e-3, k < 0.45 ? 0.62 * (1 - 0.75 * suave(k / 0.45)) : 0.16 + 0.5 * suave((k - 0.45) / 0.2))); o.rotation.set(k * 5, k * 8, 0); o.userData.op(k < 0.55 ? 0.92 : 0.92 * (1 - (k - 0.55) / 0.45)); }); anel(c, cores[1], 1.3, 0.2, 0.2); anel(c, cores[2], 0.2, 1.3, 0.34, { fino: true }); clarao(c, cores[1], 1.1); nevoa(c, 8, { f: 2.6, r: 0.18, d: 0.5, atrito: 3.4, cor: cores[1] }); cristais(c, 8, cores, {}); },
    /** Pancada de escudo: uma chapa de sombra segue adiante da face dele. */
    escudo(lut, f, m, cores) { const c = m.clone().addScaledVector(f, 0.35).setY(Math.max(1, m.y)); for (const [r0, r1, d, cor] of [[0.35, 1.2, 0.3, cores[1]], [0.2, 0.85, 0.24, cores[2]]]) { const o = new T.Mesh(new T.RingGeometry(0.78, 1, 4, 1), luz({ color: cor })); o.scale.set(0.8, 1.2, 1); o.rotation.y = Math.atan2(f.x, f.z); o.position.copy(c); o.renderOrder = 6; nasce(o, d, (k) => { const s = r0 + (r1 - r0) * (1 - (1 - k) ** 2); o.scale.set(s * 0.78, s * 1.15, 1); o.position.copy(c).addScaledVector(f, 0.35 * k); o.material.opacity = (1 - k) ** 1.2; }); } clarao(c, cores[1], 1); cristais(c, 10, cores, { dir: f, f: 6.5, raio: 0.3 }); nevoa(c, 5, { f: 2.6, r: 0.2, d: 0.45, dir: f, raio: 0.3, cor: cores[1] }); },
    /** O cristal da espada acende e a ponta deixa uma agulha de luz. */
    cristal(lut, f, m, cores) { const x = V(), y = V(); if (!lut.b.lanca) return; lut.b.gume('Right', x, y); const d = y.clone().sub(x).normalize(), fim = y.clone().addScaledVector(d, 0.65), o = new T.Mesh(new T.OctahedronGeometry(1, 0), luz({ color: cores[1] })), n = new T.Mesh(o.geometry, luz({ color: '#ffffff' })); n.scale.set(0.4, 0.96, 0.4); o.add(n); o.quaternion.setFromUnitVectors(CIMA, d); o.renderOrder = 6; const c = x.clone().lerp(fim, 0.55), L = x.distanceTo(fim) * 0.55; nasce(o, 0.22, (k) => { o.position.copy(c).addScaledVector(d, 0.3 * k); o.scale.set(0.09 * (1 - k), L * (0.8 + 0.3 * k), 0.09 * (1 - k)); o.material.opacity = n.material.opacity = 1 - k * k; }); cristais(y, 8, cores, { dir: d, f: 6 }); clarao(y, cores[1], 0.9); },
    /** Onda de Sombra do machado: o leque de espinhos corre para longe da lâmina. */
    onda(lut, f, m, cores) { const s = lut.b.raiz.rotation.y, p = lut.p.clone(), F = 4, C = 11; espinhos(F * C, cores[1], 0.85, (i) => { const fila = Math.floor(i / C), u = (i % C) / (C - 1) * 2 - 1, g = s + u * (1.05 - fila * 0.06) + (fila % 2) * 0.08, r = 1.9 + fila * 0.72; return { p: V(p.x + Math.sin(g) * r, 0, p.z + Math.cos(g) * r), h: (1.05 - fila * 0.13) * (1 - 0.45 * Math.abs(u)) * acaso(0.8, 1.15), quando: fila * 0.045 + Math.abs(u) * 0.03, tomba: 0.62, gira: g - Math.PI / 2, fica: 0.16 }; }); const o = p.clone().addScaledVector(f, 1.6); anel(o, cores[1], 0.6, 3.6, 0.45, { chao: true }); for (let i = 0; i < 9; i++) { const g = s + (i / 8 * 2 - 1); nevoa(V(p.x + Math.sin(g) * 2, 0.3, p.z + Math.cos(g) * 2), 1, { f: 3.6, r: 0.3, d: 0.6, dir: V(Math.sin(g), 0.1, Math.cos(g)), atrito: 3, cor: cores[1] }); } },
    /** A lâmina racha o chão. */
    racha(lut, f, m, cores) { const p = lut.p.clone().addScaledVector(f, 2.15 + lut.folga * 0.3).setY(0); fissuras(p, 2.1, cores); espinhos(9, cores[1], 0.7, (i) => { const g = i / 9 * TAU, r = 0.75 + (i % 2) * 0.4; return { p: V(p.x + Math.cos(g) * r, 0, p.z + Math.sin(g) * r), h: acaso(0.55, 1), quando: 0.02 + (i % 2) * 0.04, tomba: 0.5, gira: -g, fica: 0.2 }; }); nevoa(p.clone().setY(0.25), 10, { f: 3, r: 0.32, d: 0.7, raio: 0.6, atrito: 2.8, cor: cores[1] }); pedras(p.clone().setY(0.2), 9, ['#3a3644', '#23202c', '#565062'], { f: 7, cima: 2.4, t: 0.15, d: 0.8, g: 15, raio: 0.4 }); cristais(p.clone().setY(0.3), 9, cores, { dir: CIMA, f: 7 }); },
    queda(lut, f, m, cores) { const p = lut.p.clone().addScaledVector(f, 0.75).setY(0); fissuras(p, 1.6, cores, 1.8); espinhos(11, cores[1], 0.62, (i) => { const g = i / 11 * TAU, r = 1 + (i % 2) * 0.3; return { p: V(p.x + Math.cos(g) * r, 0, p.z + Math.sin(g) * r), h: acaso(0.6, 0.95), quando: 0.01 + (i % 3) * 0.025, tomba: 0.75, gira: -g, fica: 0.16 }; }); nevoa(p.clone().setY(0.25), 10, { f: 2.8, r: 0.28, d: 0.6, raio: 0.5, atrito: 2.8, cor: cores[1] }); },
  };
  /** O que sai do golpe `g`, no instante em que ele chega. */
  function solta(lut, tipo, g) { const m = V(), f = frente(lut.dir), M = g.membro; if (M === 'Ambos') { osso(lut.b, 'LeftHand', a); osso(lut.b, 'RightHand', b_); m.copy(a).add(b_).multiplyScalar(0.5); } else if (M === 'Pe') osso(lut.b, (g.lado || 'Left') + 'ToeBase', m); else if (M === 'Haste' || M === 'Cabo') osso(lut.b, 'RightHand', m); else osso(lut.b, M + 'Hand', m); VEUS[tipo]?.(lut, f, m, tons(lut.b), g); }

  /** Sombra líquida: escorre do ombro até a mão, por cima do braço. */
  function escorre(b, l, cores, dur = 0.36, volta = false) {
    const x = tentaculo(cores[1], 10, 5), pts = lista(10), N3 = [l + 'Shoulder', l + 'Arm', l + 'ForeArm', l + 'Hand'], J = N3.map(() => V()), curva = new T.CatmullRomCurve3(J);
    nasce(x.o, dur, (k, dt) => { N3.forEach((n, i) => b.osso(n, J[i])); J[0].addScaledVector(CIMA, 0.12); J[1].addScaledVector(CIMA, 0.1); const u = volta ? 1 - k : k, h = suave(u * 1.7), t0 = suave((u - 0.42) / 0.58); for (let i = 0; i <= 10; i++) { const t = Math.min(0.999, t0 + (h - t0) * i / 10); curva.getPoint(t, pts[i]); pts[i].x += Math.sin(t * 12 + k * 14) * 0.035; pts[i].y += Math.cos(t * 10 + k * 12) * 0.035; } x.poe(pts, (t) => (h - t0 < 0.02 ? 0 : 0.115 * Math.sin(Math.PI * limita(t * 0.94 + 0.05)) ** 0.7)); x.op(1 - suave((k - 0.8) / 0.2)); if (dt && Math.random() < 0.6) nevoa(pts[8], 1, { f: 0.7, r: 0.1, d: 0.35, cor: cores[1] }); });
  }
  /** Ponto ao acaso ao longo da arma que está na mão. */
  const naArma = (b, t = Math.random()) => { const x = V(), y = V(); if (!b.lanca) return osso(b, Math.random() < 0.5 ? 'LeftHand' : 'RightHand'); b.haste(x, y); return x.lerp(y, t); };

  return {
    nevoa, passoNevoa, limpaNevoa, cristais, fissuras, espinhosDeSombra: espinhos, tentaculo, tonsDe: tons, veu: solta,
    /** Enquanto arma o golpe, a sombra já corre do ombro para a mão que vai bater. */
    veuComeca(lut, g) { const c = tons(lut.b); if (g.veu === 'lança') { escorre(lut.b, 'Left', c, 0.3); return; } const M = g.membro; if (M === 'Left' || M === 'Right' || M === 'Ambos') for (const l of M === 'Ambos' ? ['Left', 'Right'] : [M]) nevoa(osso(lut.b, l + 'Hand'), 2, { f: 0.5, r: 0.1, d: 0.35, cor: c[1] }); },
    /** Troca de arma: pulso no peitoral, a sombra escorre dos dois ombros e a arma se cristaliza de ponta a ponta. */
    troca(b, i, _, quieto = false) {
      const c = tons(b), p = osso(b, 'Spine2'), f = frente(b.raiz.rotation.y); p.addScaledVector(f, 0.28); if (!quieto) { clarao(p, c[1], 0.85); anel(p, c[1], 0.12, 0.95, 0.34); anel(p, c[2], 0.08, 0.62, 0.26, { fino: true, lados: 8 }); anel(b.raiz.position, c[1], 0.3, 1.5, 0.36, { chao: true, fino: true }); }
      for (const l of ['Left', 'Right']) escorre(b, l, c, quieto ? 0.26 : 0.36, i === 0);
      let feito = 0; const o = new T.Group(); nasce(o, 0.2, (k, dt) => { if (!dt) return; while (feito < 9 * k) { feito++; const q2 = naArma(b, feito / 9); nevoa(q2, i ? 2 : 1, { f: 0.9, r: 0.15, d: 0.42, cor: c[1] }); if (i) cristais(q2, 2, c, { f: 2.6, t: 0.06 }); } if (i === 1 && Math.random() < 0.7) { const e = osso(b, 'LeftForeArm').addScaledVector(f, 0.15); nevoa(e.add(V(acaso(-0.4, 0.4), acaso(-0.5, 0.5), 0)), 1, { f: 0.8, r: 0.17, d: 0.4, cor: c[1] }); } });
    },
    /** A arma some da mão em fumaça (também quando ele guarda tudo para provocar ou comemorar). */
    desarma(b) { const c = tons(b); if (b.lanca) for (let i = 0; i < 9; i++) { const p = naArma(b, i / 8); nevoa(p, 1, { f: 0.8, r: 0.2, d: 0.55, cor: c[1] }); if (i % 2) cristais(p, 1, c, { f: 2, t: 0.055 }); } if (b.armado === 1) nevoa(osso(b, 'LeftForeArm'), 6, { f: 0.9, r: 0.24, d: 0.55, raio: 0.4, cor: c[1] }); },
    /** O manto solta fumaça sem parar: pouca parado, muita quando ele usa a sombra. */
    manto(b, dt, _, k) { b.tManto = (b.tManto ?? 0) - dt * (1 + 7 * k); if (b.tManto > 0) return; b.tManto = 0.16; const f = frente(b.raiz.rotation.y), alto = Math.random() < 0.35, p = osso(b, alto ? (Math.random() < 0.5 ? 'LeftArm' : 'RightArm') : 'Hips'); if (alto) p.add(V(0, 0.12, 0)); else p.add(V(acaso(-0.45, 0.45), -acaso(0.45, 0.75), acaso(-0.45, 0.45))).addScaledVector(f, -0.25); nevoa(p, 1, { f: 0.35, r: 0.075 + 0.06 * k, d: 0.75, dir: f.negate(), cor: tons(b)[1], sobe: 0.7 }); },
    /** Lança do Véu: voa reta. `bate(p)` → true quando pega alguém. */
    lancaDeSombra(de, f, alcance, veloc, tam, _, bate) {
      const cores = ['#3b2466', '#a94cff', '#efe2ff'], o = peca(LANCA, cores[1], 0.035), dur = alcance / veloc, p = V(); eixo(o, f); let feito = false, marca = 0; clarao(de, cores[1], 0.9 * tam); anel(de, cores[2], 0.15, 0.9 * tam, 0.24, { fino: true });
      const reg = nasce(o, dur + 0.12, (k, dt) => { const t = k * (dur + 0.12), d = Math.min(alcance, t * veloc); if (feito) { o.visible = false; return; } p.copy(de).addScaledVector(f, d); o.position.copy(p); o.scale.setScalar(tam * (0.7 + 0.5 * limita(k * 6))); o.rotateZ(dt * 16); o.userData.op(1 - suave((t - dur) / 0.12)); if (!dt) return; if (d - marca > 0.28) { marca = d; nevoa(p.clone().addScaledVector(f, -0.7 * tam), 1, { f: 0.5, r: 0.13 * tam, d: 0.4, cor: cores[1] }); estilhaca(p, 1, [cores[1], cores[2]], { f: 1.4, g: 0, t: 0.08, d: 0.3 }); }
        for (let j = 0; j < 3; j++) { a.copy(p).addScaledVector(f, -veloc * dt * j / 3 + 0.35 * tam); if (d < alcance && bate(a)) { feito = true; clarao(a, cores[1], 1.4 * tam); cristais(a, 14, cores, { dir: f, f: 7 }); nevoa(a, 9, { f: 2.6, r: 0.24 * tam, d: 0.6, dir: f, abre: 1.4, atrito: 3, cor: cores[1] }); anel(a, cores[1], 0.2, 1.4 * tam, 0.32); return; } } if (d >= alcance && !feito) { feito = true; nevoa(p, 5, { f: 1, r: 0.16, d: 0.45, cor: cores[1] }); } }); return reg;
    },
    /** Sentença do Véu: quatro gavinhas saem das costas, contornam os braços dele e dão a volta no corpo do rival. */
    gavinhas(b, r, dur) {
      const c = tons(b), G = [[1, 0.24, 0.35, 0], [-1, 0.24, 0.35, 1.6], [1, -0.25, 0.95, 3.1], [-1, -0.25, 0.95, 4.7]].map(([l, y, h, fase]) => ({ l, y, h, fase, x: tentaculo(c[1], 18, 5), pts: lista(18) })), o = new T.Group(), P0 = V(), alvo = V(), f = V(), lado = V(); for (const g of G) o.add(g.x.o);
      nasce(o, dur + 0.16, (k, dt) => { const t = k * (dur + 0.16), chega = suave(t / 0.15), solta = suave((t - dur) / 0.16); osso(b, 'Spine2', P0); f.copy(frente(b.raiz.rotation.y)); lado.crossVectors(CIMA, f); osso(r, 'Spine1', alvo); const gl = r.raio || 0.66;
        for (const g of G) { for (let i = 0; i <= 18; i++) { const s = i / 18 * chega, v = g.pts[i]; if (s < 0.55) { const u = s / 0.55, m = u * u * (3 - 2 * u); v.copy(P0).addScaledVector(f, -0.24 - 0.5 * Math.sin(u * Math.PI) * (1 - u)).addScaledVector(lado, g.l * (0.16 + 0.95 * Math.sin(u * Math.PI) ** 0.8)).addScaledVector(CIMA, g.y + 0.35 * Math.sin(u * Math.PI) * Math.sign(g.y)); a.copy(alvo).addScaledVector(lado, g.l * gl * 0.7).addScaledVector(CIMA, 0.55 - g.h); v.lerp(a, m * m); } else { const u = (s - 0.55) / 0.45, an = g.l * (Math.PI / 2 - u * 5.2), R = gl * (0.7 - 0.06 * u); v.copy(alvo).addScaledVector(lado, Math.sin(an) * R).addScaledVector(f, -Math.cos(an) * R).addScaledVector(CIMA, 0.55 - g.h - u * 0.32); } v.x += Math.sin(t * 13 + i * 0.7 + g.fase) * 0.03; v.y += Math.cos(t * 11 + i * 0.6 + g.fase) * 0.035; if (solta) v.addScaledVector(P0.clone().sub(v), solta * 0.8); } g.x.poe(g.pts, (u) => (0.095 - 0.07 * u) * (1 - solta)); g.x.op(1 - solta); }
        if (dt && Math.random() < 0.8) nevoa(alvo.clone().add(V(acaso(-0.4, 0.4), acaso(-0.5, 0.6), acaso(-0.4, 0.4))), 1, { f: 0.7, r: 0.14, d: 0.45, cor: c[1] }); });
    },
    /** Preparação da habilidade: a sombra do chão corre para ele e sobe em espiral. */
    /** Mancha que abre no chão e se fecha: o caminho de quem anda por baixo dele. */
    mancha(b, p, raio, dur) { const c = tons(b), o = new T.Group(), m = new T.Mesh(POCA, veu({ color: '#0b0814' })), e = new T.Mesh(POCA, veu({ color: c[1] })); e.scale.setScalar(1.09); m.position.y = 0.012; m.renderOrder = 3; e.renderOrder = 2; o.add(e, m); o.position.set(p.x, 0.03, p.z); o.rotation.y = Math.random() * TAU; nasce(o, dur, (k) => o.scale.setScalar(Math.max(0.001, raio * Math.sin(Math.min(1, k * 1.15 + 0.12) * Math.PI) ** 0.6))); nevoa(p.clone().setY(0.15), 2, { f: 0.7, r: 0.2, d: 0.6, raio: raio * 0.6, cor: c[1] }); },
    juntaSombra(b, dur) { const c = tons(b), p = b.raiz.position, o = new T.Group(); let n = 0; anel(p, c[1], 2.6, 0.4, dur, { chao: true }); for (const l of ['Left', 'Right']) escorre(b, l, c, dur + 0.08); nasce(o, dur, (k, dt) => { if (!dt) return; while (n < 26 * k) { n++; const g = n * 0.9, R = 1.5 * (1 - k) + 0.45; nevoa(V(p.x + Math.cos(g) * R, 0.1 + k * 1.4, p.z + Math.sin(g) * R), 1, { f: 1.8, r: 0.2, d: 0.42, dir: V(-Math.sin(g), 0.7, Math.cos(g)), abre: 0.2, cor: c[1] }); if (n % 3 === 0) cristais(V(p.x + Math.cos(g) * R, 0.2, p.z + Math.sin(g) * R), 1, c, { f: 2, dir: CIMA, g: -2 }); } }); },
    /** Passo do Véu: o corpo se desmancha em fumaça e volta a se juntar. */
    desfaz(b) { const c = tons(b); for (const [n, k] of [['Head', 3], ['Spine2', 5], ['Hips', 4], ['LeftArm', 2], ['RightArm', 2], ['LeftLeg', 3], ['RightLeg', 3]]) nevoa(osso(b, n), k, { f: 1.2, r: 0.27, d: 0.55, raio: 0.22, cor: c[1] }); anel(b.raiz.position, c[1], 0.3, 1.5, 0.34, { chao: true }); cristais(osso(b, 'Spine2'), 7, c, { f: 4 }); },
    refazSombra(b) { const c = tons(b), p = osso(b, 'Spine2'); for (const n of ['Head', 'Spine2', 'Hips', 'LeftLeg', 'RightLeg']) nevoa(osso(b, n), 2, { f: 1.6, r: 0.22, d: 0.4, raio: 0.2, cor: c[1] }); anel(p, c[1], 1.2, 0.3, 0.24, { fino: true }); },
    /** O fim do Arsenal do Abismo: o machado gigante abre o chão, o breu sobe pelas rachaduras e a tela escurece um instante. */
    abismo(p, f, raio) {
      const c = ['#3b2466', '#a94cff', '#efe2ff'], s = Math.atan2(f.x, f.z); escurece(0.5, 0.26); fissuras(p, raio * 1.1, c, 3.4); fissuras(p, raio * 0.7, c, 3); clarao(p.clone().setY(0.5), c[1], 3.2); clarao(p.clone().setY(0.5), '#ffffff', 1.4); for (const [r, d, x] of [[raio, 0.42, false], [raio * 1.4, 0.6, true], [raio * 0.6, 0.3, false]]) anel(p, c[1], 0.4, r, d, { chao: true, fino: x });
      espinhos(34, c[1], 1.25, (i) => { const fora = i < 14 ? 0 : 1, n = fora ? 20 : 14, g = s + (i - (fora ? 14 : 0)) / n * TAU, r = raio * (fora ? 0.82 : 0.4) * acaso(0.9, 1.1); return { p: V(p.x + Math.sin(g) * r, 0, p.z + Math.cos(g) * r), h: (fora ? 1.15 : 1.9) * acaso(0.8, 1.2), quando: fora * 0.07 + Math.random() * 0.03, tomba: fora ? 0.55 : 0.28, gira: g - Math.PI / 2, fica: 0.42 }; });
      for (let i = 0; i < 20; i++) { const g = Math.random() * TAU, r = Math.random() * raio * 0.8; nevoa(V(p.x + Math.cos(g) * r, 0.2, p.z + Math.sin(g) * r), 1, { f: 3.6, r: 0.42, d: 1, dir: V(Math.cos(g) * 0.5, 1, Math.sin(g) * 0.5), atrito: 2, cor: c[1] }); } cristais(p.clone().setY(0.4), 30, c, { f: 9, dir: CIMA, firme: 0.4, d: 0.8 }); pedras(p.clone().setY(0.2), 20, ['#3a3644', '#23202c', '#565062'], { f: 9, cima: 2.6, t: 0.2, d: 1, g: 15, raio: 0.7 });
    },
  };
}

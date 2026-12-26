// Auras: um punhado de formas simples em volta do lutador, que também saltam de cada golpe dele. Só enfeite; não muda nenhuma regra.
import * as T from 'three';
import { linguas } from './fogo.js';
import { paleta } from './brasa.js';

export const AURAS = [['brasas', 'Brasas'], ['cinza', 'Cinzas'], ['fatuo', 'Fogos-fátuos'], ['brilho', 'Cintilar'], ['runas', 'Runas'], ['estilhacos', 'Estilhaços'], ['folhas', 'Folhas'], ['raios', 'Faíscas'], ['vapor', 'Névoa']];
const TAU = Math.PI * 2, acaso = (i, k) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); }, sobra = (x) => x - Math.floor(x);
const tri = () => new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute([0, 1.3, 0, 0.75, -0.6, 0, -0.7, -0.75, 0], 3));
/** Folha dobrada na nervura. */
const folha = () => new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute([0, 1.3, 0, 0.6, 0, 0.25, 0, -1.2, 0, 0, 1.3, 0, 0, -1.2, 0, -0.6, 0, 0.25], 3));
const runa = () => { const a = new T.RingGeometry(0.76, 1, 6, 1), b = new T.RingGeometry(0.2, 0.46, 4, 1), P = []; for (const g of [a, b]) P.push(...g.toNonIndexed().attributes.position.array); return new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(P, 3)); };
/** Floco de cinza: papel queimado, torto e meio dobrado. */
const floco = () => { const B = [[0, 1, 0], [0.8, 0.35, 0.34], [0.55, -0.7, 0], [-0.35, -0.9, 0.3], [-0.85, 0.1, -0.12]], P = []; B.forEach((p, i) => P.push(0, 0, -0.2, ...p, ...B[(i + 1) % 5])); return new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(P, 3)); };
/** Centelha: três agulhas cruzadas, para parecer estrela de qualquer lado. */
const estrela = () => { const P = []; for (const [x, y, z] of [[0.15, 1, 0.15], [0.62, 0.13, 0.13], [0.13, 0.13, 0.62]]) P.push(...new T.OctahedronGeometry(1, 0).scale(x, y, z).attributes.position.array); return new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(P, 3)); };
/** Tufo de névoa: achatado, claro em cima e escuro embaixo, uma cor por face. */
const tufo = () => { const g = new T.IcosahedronGeometry(1, 0), P = g.attributes.position, C = []; for (let i = 0; i < P.count; i += 3) { const k = 0.62 + 0.38 * Math.min(1, Math.max(0, (P.getY(i) + P.getY(i + 1) + P.getY(i + 2)) / 3 * 0.6 + 0.5)); for (let j = 0; j < 9; j++) C.push(k); } return g.scale(1.5, 0.72, 1.5).setAttribute('color', new T.Float32BufferAttribute(C, 3)); };

/** Cada tipo: quantas formas, a forma, e onde a de número `i` está no instante `t`. `o` recebe posição, giro e tamanho; `R` é a largura do corpo.
 *  `voo`: como voam as que saltam do golpe. t: tamanho (m); d: duração (s); g: para onde pesam (positivo sobe); a: atrito; w: giro. `cor` e `brasa`: a cor de quem não escolheu nenhuma, e de quantas em quantas uma fica acesa na cor da energia. */
const TIPOS = {
  brasas: { voo: { t: 0.075, d: 0.6, g: 1.4, a: 3, w: 8 }, n: 30, geo: tri, poe(o, i, t, R) { const u = sobra(t * (0.3 + acaso(i, 1) * 0.25) + acaso(i, 2)), a = acaso(i, 3) * TAU + Math.sin(t * 1.3 + i) * 0.5, r = R * (0.8 + acaso(i, 4) * 0.5); o.position.set(Math.sin(a) * r, 0.05 + u * 2.7, Math.cos(a) * r); o.rotation.set(t * 2 + i, t * 1.6 + i * 2, 0); o.scale.setScalar(0.1 * (0.6 + acaso(i, 5) * 0.7) * Math.min(1, u * 9) * (1 - u * u)); } },
  runas: { voo: { t: 0.12, d: 0.55, g: 0.4, a: 4, w: 1.4 }, n: 6, geo: runa, poe(o, i, t, R) { const a = i / 6 * TAU + t * 0.6, r = R + 0.42; o.position.set(Math.sin(a) * r, 1.3 + Math.sin(t * 1.5 + i * 2.1) * 0.16, Math.cos(a) * r); o.rotation.set(0, a, 0, 'YXZ'); o.rotateZ(Math.sin(t + i) * 0.4); o.scale.setScalar(0.13); } },
  estilhacos: { voo: { t: 0.085, d: 0.6, g: -9, a: 0.8, w: 9 }, n: 13, geo: () => new T.OctahedronGeometry(1, 0).scale(0.42, 1.25, 0.3), poe(o, i, t, R) { const a = i / 13 * TAU * 2 + t * (0.35 + acaso(i, 1) * 0.3), r = R + 0.25 + acaso(i, 2) * 0.35; o.position.set(Math.sin(a) * r, 0.35 + acaso(i, 3) * 2 + Math.sin(t * 1.2 + i) * 0.1, Math.cos(a) * r); o.rotation.set(0.25 * Math.sin(t + i), a + t * 0.4, 0.4 * (acaso(i, 4) - 0.5)); o.scale.setScalar(0.07 + acaso(i, 5) * 0.06); } },
  folhas: { voo: { t: 0.085, d: 1, g: -1.6, a: 2.6, w: 4 }, n: 16, geo: folha, poe(o, i, t, R) { const u = sobra(t * (0.16 + acaso(i, 1) * 0.1) + acaso(i, 2)), a = acaso(i, 3) * TAU + u * 4 + t * 0.3, r = R * 0.8 + 0.3 + 0.18 * Math.sin(t * 2 + i); o.position.set(Math.sin(a) * r, 2.7 * (1 - u) + 0.04, Math.cos(a) * r); o.rotation.set(t * 1.7 + i, a, Math.sin(t * 2.2 + i) * 1.1); o.scale.setScalar(0.085 * Math.min(1, u * 8, (1 - u) * 8)); } },
  raios: { voo: { t: 0.16, d: 0.22, g: 0, a: 2, w: 0 }, n: 20, geo: () => new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute([0.12, 1, 0, 0.26, 0.02, 0, -0.16, 0.12, 0, -0.12, -1, 0, -0.26, -0.02, 0, 0.16, -0.12, 0, 0.26, 0.02, 0, 0.16, -0.12, 0, -0.16, 0.12, 0, -0.26, -0.02, 0, -0.16, 0.12, 0, 0.16, -0.12, 0], 3)), poe(o, i, t, R) { const k = Math.floor(t / 0.11 + acaso(i, 1) * 7), a = acaso(i + k, 2) * TAU, r = R * (0.75 + acaso(i + k, 3) * 0.45); o.position.set(Math.sin(a) * r, 0.25 + acaso(i + k, 4) * 2.1, Math.cos(a) * r); o.rotation.set(0, a, (acaso(i + k, 5) - 0.5) * 2.4, 'YXZ'); o.scale.setScalar(acaso(i + k, 6) < 0.45 ? 0.17 + acaso(i, 7) * 0.13 : 0); } },
  vapor: { voo: { t: 0.13, d: 0.6, g: 0.8, a: 3.4, w: 1 }, n: 15, opaca: 0.5, geo: tufo, poe(o, i, t, R) { const u = sobra(t * (0.17 + acaso(i, 1) * 0.1) + acaso(i, 2)), a = acaso(i, 3) * TAU + u * 1.4, r = R * (1.05 + u * 0.4); o.position.set(Math.sin(a) * r, 0.06 + u * 0.95, Math.cos(a) * r); o.rotation.set(0, t * 0.5 + i, 0); o.scale.setScalar((0.07 + acaso(i, 4) * 0.08) * Math.sin(Math.PI * u) * 1.5); } },
  cinza: { voo: { t: 0.062, d: 1.1, g: -0.7, a: 3.2, w: 5 }, cor: '#a89f97', brasa: 5, n: 30, geo: floco, poe(o, i, t, R) { const u = sobra(t * (0.13 + acaso(i, 1) * 0.12) + acaso(i, 2)), a = acaso(i, 3) * TAU + u * 2.6 + Math.sin(t * 0.9 + i) * 0.35, r = R * (0.75 + acaso(i, 4) * 0.55 + 0.25 * u); o.position.set(Math.sin(a) * r, 0.05 + u * 2.9, Math.cos(a) * r); o.rotation.set(t * 1.5 + i, t * 1.1 + i * 2, Math.sin(t + i)); o.scale.setScalar(0.062 * (0.5 + acaso(i, 5) * 0.8) * Math.min(1, u * 8, (1 - u) * 4)); } },
  fatuo: { voo: { t: 0.17, d: 0.75, g: 2.2, a: 3, w: 0 }, n: 21, chama: true, poe(o, i, t, R) { // sete chamas soltas, cada uma com três línguas: a do meio e duas menores abertas para os lados
    const w = Math.floor(i / 3), k = i % 3 - 1, a = w / 7 * TAU + t * (0.4 + acaso(w, 1) * 0.2) * (w % 2 ? 1 : -1), r = R + 0.24 + acaso(w, 2) * 0.28, s = (0.12 + acaso(w, 4) * 0.05) * (1 + 0.1 * Math.sin(t * 11 + w * 3)), d = k * s * 0.42; o.position.set(Math.sin(a) * r + Math.cos(a) * d, 0.5 + acaso(w, 3) * 1.6 + Math.sin(t * 1.3 + w * 2.1) * 0.2 - Math.abs(k) * s * 0.12, Math.cos(a) * r - Math.sin(a) * d);
    o.rotation.set(0, a, -0.5 * k + 0.2 * Math.sin(t * 2.1 + w * 1.7), 'YXZ'); o.scale.set(s * (k ? 0.62 : 0.95), s * (k ? 0.9 : 1.5) * (1 + 0.22 * Math.sin(t * (8.3 + k * 2.1) + i)), s * (k ? 0.62 : 0.95)); } },
  brilho: { voo: { t: 0.12, d: 0.5, g: 0, a: 3.4, w: 3 }, n: 13, geo: estrela, poe(o, i, t, R) { const q = t / (0.9 + acaso(i, 1) * 0.7) + acaso(i, 2), n = Math.floor(q), u = q - n, a = acaso(i + n, 3) * TAU, r = R * (0.85 + acaso(i + n, 4) * 0.55); o.position.set(Math.sin(a) * r, 0.3 + acaso(i + n, 5) * 2.1 + u * 0.12, Math.cos(a) * r); o.rotation.set(0, u * 1.6 + i, 0); o.scale.setScalar(0.17 * (0.5 + acaso(i + n, 6) * 0.7) * Math.sin(Math.PI * u) ** 2); } },
};

const N = 40, base = new T.Color(), acesa = new T.Color(), claro = new T.Color('#ffffff'), c = new T.Color(), c2 = new T.Color();
/** Aura de um lutador. Lê `visual.aura` = { op, cor } a cada quadro, então trocar de roupa já troca a aura. */
export class Aura {
  constructor(cena) { this.cena = cena; this.t = Math.random() * 9; this.o = new T.Object3D(); this.feitas = {}; this.voam = {}; this.k = 0; }
  passo(dt, lut) {
    const v = lut.b.visual, op = TIPOS[v.aura?.op] ? v.aura.op : null; this.t += dt; this.voa(dt);
    for (const n in this.feitas) this.feitas[n].visible = n === op && lut.b.raiz.visible;
    if (!op) return; const tipo = TIPOS[op], m = this.feitas[op] ??= this.faz(tipo, tipo.n); this.tinge(m, tipo, v);
    this.k += ((lut.morto ? 0 : 1) - this.k) * Math.min(1, dt * 4); m.position.copy(lut.p); m.scale.setScalar(Math.max(0.001, this.k));
    for (let i = 0; i < tipo.n; i++) { tipo.poe(this.o, i, this.t, lut.nat.raio * 0.62 + 0.24); this.o.updateMatrix(); m.setMatrixAt(i, this.o.matrix); } m.instanceMatrix.needsUpdate = true;
  }
  /** `n` pedaços da aura saltam de `p` na direção `dir`: o golpe de quem anda com runas solta runas. Sem aura, nada. */
  solta(lut, p, dir, n, f = 4.5) {
    const v = lut.b.visual, tipo = TIPOS[v.aura?.op]; if (!tipo) return; const S = this.voam[v.aura.op] ??= { m: this.faz(tipo, N), tipo, vez: 0, L: Array.from({ length: N }, () => ({ p: new T.Vector3(), v: new T.Vector3(), g: new T.Vector3(), w: new T.Vector3(), vida: 0, d: 1, t: 1 })) }; this.tinge(S.m, tipo, v);
    for (let i = 0; i < n; i++) { const e = S.L[S.vez = (S.vez + 1) % N], r = Math.random; e.v.randomDirection().multiplyScalar(0.75).addScaledVector(dir, 0.8); e.v.y += 0.35; e.v.multiplyScalar(f * (0.45 + r() * 0.8)); e.p.copy(p); e.vida = e.d = tipo.voo.d * (0.7 + 0.6 * r()); e.t = tipo.voo.t * (0.65 + 0.7 * r()); e.g.set(tipo.voo.w ? r() * 6 : 0, r() * 6, tipo.voo.w ? r() * 6 : 0); e.w.randomDirection().multiplyScalar(tipo.voo.w); }
  }
  voa(dt) {
    for (const S of Object.values(this.voam)) { let on = false; const { g, a } = S.tipo.voo; S.L.forEach((e, i) => { if (e.vida > 0) { on = true; e.vida -= dt; e.v.multiplyScalar(Math.exp(-a * dt)); e.v.y += g * dt; e.p.addScaledVector(e.v, dt); if (e.p.y < 0.04) { e.p.y = 0.04; e.v.y = Math.abs(e.v.y) * 0.3; } e.g.addScaledVector(e.w, dt); } const k = 1 - Math.max(0, e.vida) / e.d; this.o.position.copy(e.p); this.o.rotation.set(e.g.x, e.g.y, e.g.z); this.o.scale.setScalar(e.vida > 0 ? e.t * Math.min(1, 0.5 + k * 5) * (1 - k ** 3) : 0); this.o.updateMatrix(); S.m.setMatrixAt(i, this.o.matrix); }); if (on || S.m.visible) S.m.instanceMatrix.needsUpdate = true; S.m.visible = on; }
  }
  tinge(m, tipo, v) {
    const energia = v.energia || '#6fe6ff', cor = v.aura.cor || tipo.cor || energia, id = cor + energia; if (m.userData.cor === id) return; m.userData.cor = id; base.set(cor); acesa.set(energia); const L = Math.min(1, 0.25 + 1.6 * (base.r + base.g + base.b) / 3); // cor escura quase não clareia: obsidiana continua preta
    for (let i = 0; i < m.count; i++) { c.copy(base).lerp(claro, [0, 0.35, 0.12, 0.6][i % 4] * L).multiplyScalar(i % 3 ? 1 : 0.86); if (m.pinta) { const P = paleta(cor); m.pinta(i, c.set(i % 3 === 1 ? P.claro : P.sol), c2.set(i % 3 === 1 ? P.sol : P.fogo)); } else m.setColorAt(i, tipo.brasa && i % tipo.brasa === 0 ? acesa : c); } m.instanceColor.needsUpdate = true;
  }
  faz(tipo, n) { const g = tipo.geo?.(), m = tipo.chama ? linguas(n) : new T.InstancedMesh(g, new T.MeshBasicMaterial({ side: T.DoubleSide, forceSinglePass: true, vertexColors: !!g.attributes.color, transparent: true, opacity: tipo.opaca || 0.92, fog: false, depthWrite: false }), n); m.frustumCulled = false; m.renderOrder = 3; this.cena.add(m); return m; }
}

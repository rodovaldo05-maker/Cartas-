// Auras: um punhado de formas simples em volta do lutador. Só enfeite; não muda nenhuma regra.
import * as T from 'three';

export const AURAS = [['brasas', 'Brasas'], ['runas', 'Runas'], ['estilhacos', 'Estilhaços'], ['folhas', 'Folhas'], ['raios', 'Faíscas'], ['vapor', 'Névoa']];
const TAU = Math.PI * 2, acaso = (i, k) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); }, sobra = (x) => x - Math.floor(x);
const tri = () => new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute([0, 1.3, 0, 0.75, -0.6, 0, -0.7, -0.75, 0], 3));
/** Folha dobrada na nervura. */
const folha = () => new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute([0, 1.3, 0, 0.6, 0, 0.25, 0, -1.2, 0, 0, 1.3, 0, 0, -1.2, 0, -0.6, 0, 0.25], 3));
const runa = () => { const a = new T.RingGeometry(0.76, 1, 6, 1), b = new T.RingGeometry(0.2, 0.46, 4, 1), P = []; for (const g of [a, b]) P.push(...g.toNonIndexed().attributes.position.array); return new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(P, 3)); };

/** Cada tipo: quantas formas, a forma, e onde a de número `i` está no instante `t`. `o` recebe posição, giro e tamanho; `R` é a largura do corpo. */
const TIPOS = {
  brasas: { n: 30, geo: tri, poe(o, i, t, R) { const u = sobra(t * (0.3 + acaso(i, 1) * 0.25) + acaso(i, 2)), a = acaso(i, 3) * TAU + Math.sin(t * 1.3 + i) * 0.5, r = R * (0.8 + acaso(i, 4) * 0.5); o.position.set(Math.sin(a) * r, 0.05 + u * 2.7, Math.cos(a) * r); o.rotation.set(t * 2 + i, t * 1.6 + i * 2, 0); o.scale.setScalar(0.1 * (0.6 + acaso(i, 5) * 0.7) * Math.min(1, u * 9) * (1 - u * u)); } },
  runas: { n: 6, geo: runa, poe(o, i, t, R) { const a = i / 6 * TAU + t * 0.6, r = R + 0.42; o.position.set(Math.sin(a) * r, 1.3 + Math.sin(t * 1.5 + i * 2.1) * 0.16, Math.cos(a) * r); o.rotation.set(0, a, 0, 'YXZ'); o.rotateZ(Math.sin(t + i) * 0.4); o.scale.setScalar(0.13); } },
  estilhacos: { n: 13, geo: () => new T.OctahedronGeometry(1, 0).scale(0.42, 1.25, 0.3), poe(o, i, t, R) { const a = i / 13 * TAU * 2 + t * (0.35 + acaso(i, 1) * 0.3), r = R + 0.25 + acaso(i, 2) * 0.35; o.position.set(Math.sin(a) * r, 0.35 + acaso(i, 3) * 2 + Math.sin(t * 1.2 + i) * 0.1, Math.cos(a) * r); o.rotation.set(0.25 * Math.sin(t + i), a + t * 0.4, 0.4 * (acaso(i, 4) - 0.5)); o.scale.setScalar(0.07 + acaso(i, 5) * 0.06); } },
  folhas: { n: 16, geo: folha, poe(o, i, t, R) { const u = sobra(t * (0.16 + acaso(i, 1) * 0.1) + acaso(i, 2)), a = acaso(i, 3) * TAU + u * 4 + t * 0.3, r = R * 0.8 + 0.3 + 0.18 * Math.sin(t * 2 + i); o.position.set(Math.sin(a) * r, 2.7 * (1 - u) + 0.04, Math.cos(a) * r); o.rotation.set(t * 1.7 + i, a, Math.sin(t * 2.2 + i) * 1.1); o.scale.setScalar(0.085 * Math.min(1, u * 8, (1 - u) * 8)); } },
  raios: { n: 20, geo: () => new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute([0.12, 1, 0, 0.26, 0.02, 0, -0.16, 0.12, 0, -0.12, -1, 0, -0.26, -0.02, 0, 0.16, -0.12, 0, 0.26, 0.02, 0, 0.16, -0.12, 0, -0.16, 0.12, 0, -0.26, -0.02, 0, -0.16, 0.12, 0, 0.16, -0.12, 0], 3)), poe(o, i, t, R) { const k = Math.floor(t / 0.11 + acaso(i, 1) * 7), a = acaso(i + k, 2) * TAU, r = R * (0.75 + acaso(i + k, 3) * 0.45); o.position.set(Math.sin(a) * r, 0.25 + acaso(i + k, 4) * 2.1, Math.cos(a) * r); o.rotation.set(0, a, (acaso(i + k, 5) - 0.5) * 2.4, 'YXZ'); o.scale.setScalar(acaso(i + k, 6) < 0.45 ? 0.17 + acaso(i, 7) * 0.13 : 0); } },
  vapor: { n: 16, opaca: 0.42, geo: () => new T.IcosahedronGeometry(1, 0), poe(o, i, t, R) { const u = sobra(t * (0.2 + acaso(i, 1) * 0.12) + acaso(i, 2)), a = acaso(i, 3) * TAU + u * 1.4, r = R * (1 + u * 0.35); o.position.set(Math.sin(a) * r, 0.06 + u * 1.5, Math.cos(a) * r); o.rotation.set(t + i, i, 0); o.scale.setScalar((0.08 + acaso(i, 4) * 0.1) * Math.sin(Math.PI * u) * 1.5); } },
};

/** Aura de um lutador. Lê `visual.aura` = { op, cor } a cada quadro, então trocar de roupa já troca a aura. */
export class Aura {
  constructor(cena) { this.cena = cena; this.t = Math.random() * 9; this.o = new T.Object3D(); this.feitas = {}; this.k = 0; }
  passo(dt, lut) {
    const v = lut.b.visual, op = TIPOS[v.aura?.op] ? v.aura.op : null; this.t += dt;
    for (const n in this.feitas) this.feitas[n].visible = n === op && lut.b.raiz.visible;
    if (!op) return; const tipo = TIPOS[op], m = this.feitas[op] ??= this.faz(tipo), cor = v.aura.cor || v.energia || '#6fe6ff';
    if (m.userData.cor !== cor) { m.userData.cor = cor; const base = new T.Color(cor), claro = new T.Color('#ffffff'), c = new T.Color(); for (let i = 0; i < tipo.n; i++) m.setColorAt(i, c.copy(base).lerp(claro, [0, 0.35, 0.12, 0.6][i % 4]).multiplyScalar(i % 3 ? 1 : 0.86)); m.instanceColor.needsUpdate = true; }
    this.k += ((lut.morto ? 0 : 1) - this.k) * Math.min(1, dt * 4); m.position.copy(lut.p); m.scale.setScalar(Math.max(0.001, this.k));
    for (let i = 0; i < tipo.n; i++) { tipo.poe(this.o, i, this.t, lut.nat.raio * 0.62 + 0.24); this.o.updateMatrix(); m.setMatrixAt(i, this.o.matrix); } m.instanceMatrix.needsUpdate = true;
  }
  faz(tipo) { const m = new T.InstancedMesh(tipo.geo(), new T.MeshBasicMaterial({ side: T.DoubleSide, forceSinglePass: true, transparent: true, opacity: tipo.opaca || 0.92, fog: false, depthWrite: false }), tipo.n); m.frustumCulled = false; m.renderOrder = 3; this.cena.add(m); return m; }
}

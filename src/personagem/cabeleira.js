// Onde o cabelo comprido assenta: o contorno do tronco vestido (medido no modelo, scripts/corpo-vael.mjs), os braços e o lado do rosto.
// Cada altura do tronco guarda a distância do eixo até a roupa, em volta toda. Um ponto do cabelo é levado para a pose em que o corpo foi montado, pelo osso daquela altura; se caiu para dentro da roupa, sai pelo lado mais perto e perde a velocidade com que entrava.
import * as T from 'three';

const V = () => new T.Vector3(), q = V(), n = V(), p0 = V(), u = V(), w = V(), m1 = new T.Matrix4(), CIMA = new T.Vector3(0, 1, 0), prende = T.MathUtils.clamp;
/** De baixo para cima: o osso, as alturas (em linhas da tabela) e o lado em que é ele que manda. A cauda do casaco abana sozinha, em três tiras, por isso tem os seus. */
const FAIXAS = [['MeioCapa1', 31, 45, (x, z) => z < 0 && Math.abs(x) < 0.11], ['LeftCapa1', 31, 45, (x, z) => z < 0.02 && x > 0.05], ['RightCapa1', 31, 45, (x, z) => z < 0.02 && x < -0.05], ['Hips', 27, 45], ['Spine', 20, 33], ['Spine1', 11, 24], ['Spine2', 2.4, 15], ['Neck', 0, 5]];

export class Casca {
  /** `b`: o boneco, ainda na pose T. `dado`: { x, z, y, dy, R } do modelo. */
  constructor(b, dado) {
    const B = b.esqueleto, acha = (nome) => { const i = B.bones.findIndex((o) => o.name.replace(/^mixamorig:?/, '') === nome); return i < 0 ? null : { o: B.bones[i], inv: B.boneInverses[i], ida: new T.Matrix4(), volta: new T.Matrix4() }; };
    Object.assign(this, { d: dado, giro: new T.Quaternion(), faixas: FAIXAS.map(([nome, a, c, onde]) => ({ ...acha(nome), a, c, onde })), peito: acha('Spine2'), cabeca: acha('Head'), bracos: ['Left', 'Right'].map((l) => ({ de: acha(l + 'Arm').o, ate: acha(l + 'ForeArm').o, A: V(), B: V() })) });
    this.quadro();
  }
  /** Uma vez por quadro, com o corpo já no lugar. */
  quadro() {
    for (const f of [...this.faixas, this.cabeca]) { f.volta.multiplyMatrices(f.o.matrixWorld, f.inv); f.ida.copy(f.volta).invert(); }
    this.escala = this.cabeca.volta.getMaxScaleOnAxis(); for (const k of this.bracos) { k.A.setFromMatrixPosition(k.de.matrixWorld); k.B.setFromMatrixPosition(k.ate.matrixWorld); }
    q.set(0, 0, 1).transformDirection(m1.multiplyMatrices(this.peito.o.matrixWorld, this.peito.inv)); if (Math.hypot(q.x, q.z) > 0.35) this.giro.setFromAxisAngle(CIMA, Math.atan2(q.x, q.z)); // para onde o peito está virado; deitado, fica o último
  }
  raio(linha, ang) { const { R } = this.d, k = R[0].length, i = prende(Math.floor(linha), 0, R.length - 2), s = prende(linha - i, 0, 1), g = ((ang / (2 * Math.PI)) % 1 + 1) % 1 * k, j = Math.floor(g) % k, t = g - Math.floor(g), l = (a) => R[a][j] * (1 - t) + R[a][(j + 1) % k] * t; return l(i) * (1 - s) + l(i + 1) * s; }
  /** Quanto o ponto está fora da roupa, em metros do modelo (negativo: dentro). Longe do tronco, 9. */
  fora(p) { let m = 9; const D = this.d; for (const f of this.faixas) { q.copy(p).applyMatrix4(f.ida); const l = (D.y - q.y) / D.dy; if (l < f.a || l > f.c) continue; const x = q.x - D.x, z = q.z - D.z; if (f.onde && !f.onde(x, z)) continue; m = Math.min(m, Math.hypot(x, z) - this.raio(l, Math.atan2(x, z))); } return m; }
  /** Tira o ponto de dentro da roupa e dos braços, deixando `folga`. `v`: a velocidade dele. Devolve se mexeu. */
  empurra(p, folga, v, braco = 0, atras = 0) {
    let mexeu = false; p0.copy(p); const D = this.d;
    // `atras`: o que é das costas fica nas costas. É o ângulo máximo a partir do meio delas; além dele, a juba esticaria por dentro da cintura
    if (atras) for (const f of this.faixas) { if (f.onde) continue; q.copy(p).applyMatrix4(f.ida); const l = (D.y - q.y) / D.dy; if (l < f.a || l > f.c) continue; const x = q.x - D.x, z = q.z - D.z, g = Math.atan2(x, -z); if (Math.abs(g) <= atras) continue; const r = Math.hypot(x, z), h = Math.sign(g) * atras; q.x = D.x + Math.sin(h) * r; q.z = D.z - Math.cos(h) * r; p.copy(q).applyMatrix4(f.volta); mexeu = true; }
    for (const f of this.faixas) { q.copy(p).applyMatrix4(f.ida); const l = (D.y - q.y) / D.dy; if (l < f.a || l > f.c) continue; const x = q.x - D.x, z = q.z - D.z, r = Math.hypot(x, z) || 1e-4, falta = this.raio(l, Math.atan2(x, z)) + folga - r; if (falta <= 1e-4 || f.onde && !f.onde(x, z)) continue; const k = falta * Math.min(1, (l - f.a) / 1.6, (f.c - l) / 1.6); q.x += x / r * k; q.z += z / r * k; /* na passagem de um osso a outro o empurrão entra aos poucos, sem salto */ p.copy(q).applyMatrix4(f.volta); mexeu = true; }
    if (braco) for (const { A, B } of this.bracos) { u.subVectors(B, A); const t = prende(w.subVectors(p, A).dot(u) / u.lengthSq(), 0, 1), R = braco * this.escala * (1 - 0.18 * t); w.copy(A).addScaledVector(u, t); n.subVectors(p, w); const d = n.length(); if (d < R && d > 1e-4) { p.addScaledVector(n, (R - d) / d); mexeu = true; } }
    if (mexeu && v) { n.subVectors(p, p0); if (n.lengthSq() > 1e-10) { n.normalize(); const x = v.dot(n); if (x < 0) v.addScaledVector(n, -x); v.multiplyScalar(0.94); } } // a roupa segura um pouco
    return mexeu;
  }
  /** O que pende perto da roupa deita nela: puxa o ponto para dentro, até ficar só a `folga`. `k`: quanto (0 a 1). */
  encosta(p, folga, k) {
    let m = 0.24, g = null, l = 0; const D = this.d; for (const f of this.faixas) { q.copy(p).applyMatrix4(f.ida); const i = (D.y - q.y) / D.dy; if (i < f.a || i > f.c) continue; const x = q.x - D.x, z = q.z - D.z, d = Math.hypot(x, z) - this.raio(i, Math.atan2(x, z)) - folga; if (d < m && !(f.onde && !f.onde(x, z))) { m = d; g = f; l = Math.hypot(x, z); } }
    if (!g || m <= 0) return; q.copy(p).applyMatrix4(g.ida); const s = 1 - m * k * Math.min(1, (0.24 - m) * 12) / l; q.x = D.x + (q.x - D.x) * s; q.z = D.z + (q.z - D.z) * s; p.copy(q).applyMatrix4(g.volta);
  }
  /** A mecha que cai ao lado do rosto não passa para a frente dele: `x` é o lado, a partir do meio da cabeça. */
  rosto(p, x) { q.copy(p).applyMatrix4(this.cabeca.ida); const s = Math.sign(x), k = (q.x - this.d.x) * s; if (k >= Math.abs(x)) return false; q.x = this.d.x + x; p.copy(q).applyMatrix4(this.cabeca.volta); return true; }
  /** O lado em que um ponto está agora, visto da cabeça. */
  lado(p) { return q.copy(p).applyMatrix4(this.cabeca.ida).x - this.d.x; }
}

// O que se mexe sozinho no Don Cronos: o charuto (na mão quando ele fuma, no canto do rosto quando luta), a aba do chapéu, a gravata e os braços de pistão.
// O corpo está em scripts/corpo-cronos.mjs; a fumaça e os fragmentos do tempo, em ./tempo.js.
import * as T from 'three';

const RAD = Math.PI / 180, limita = T.MathUtils.clamp, suave = (x) => { x = limita(x, 0, 1); return x * x * (3 - 2 * x); };
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), m1 = new T.Matrix4(), m2 = new T.Matrix4(), q1 = new T.Quaternion(), q2 = new T.Quaternion(), e1 = new T.Euler(), v1 = V(), v2 = V(), v3 = V(), s1 = V();
/** Onde o charuto fica preso no rosto, na pose T: posição da boquilha e rumo da brasa. */
const BOCA = { p: [-0.03, 2.462, 0.118], d: [-0.42, -0.1, 0.9], tam: 0.86 };

export class Terno {
  /** `b`: o boneco, ainda na pose T. `pontas`: brasa e boquilha a partir do osso do charuto. */
  constructor(b, pontas) {
    const no = (n) => b.corpo.getObjectByName(n), W = (o) => o.matrixWorld;
    this.b = b; this.t = Math.random() * 9; this.cha = no('Chapeu'); this.grav = no('Gravata'); this.chaA = this.cha.quaternion.clone(); this.gravA = this.grav.quaternion.clone(); this.g = { x: 0, vx: 0, z: 0, vz: 0 }; this.h = { x: 0, vx: 0, z: 0 }; this.aba = 0; this.tapa = 0;
    // charuto: o mesmo osso, com dois lugares (a mão e o rosto), cada um guardado no espaço de quem o segura
    this.char = no('Charuto'); this.mao = { p: this.char.position.clone(), q: this.char.quaternion.clone() }; this.cabeca = no('mixamorigHead') || no('mixamorig:Head'); this.brasa = V(...pontas.brasa); this.boquilha = V(...pontas.boca);
    const g = q1.setFromUnitVectors(V(0, 1, 0), V(...BOCA.d).normalize()), m = m1.compose(V(...BOCA.p).sub(v1.copy(this.boquilha).multiplyScalar(BOCA.tam).applyQuaternion(g)), g, V(1, 1, 1)).premultiply(m2.copy(W(this.cabeca)).invert()); this.rosto = { p: V(), q: new T.Quaternion() }; m.decompose(this.rosto.p, this.rosto.q, s1);
    this.escala = this.char.getWorldScale(V()).x; this.naMao = 0;
    // braços: o antebraço corre sobre as hastes, que se alongam junto
    this.bracos = Object.fromEntries(['Left', 'Right'].map((l) => { const o = no('mixamorig' + l + 'ForeArm') || no('mixamorig:' + l + 'ForeArm'), meia = no('Meia' + l + 'ForeArm'), h = no(l + 'Pistao'), a = b.sk.braco[l].a; return [l, { o, p: o.position.clone(), meia, pm: meia?.position.clone(), h, a, x: 0 }]; }));
  }
  /** Antes de resolver as juntas: quanto cada braço está estendido. O golpe diz com `pistao` (metros) e o braço chega mais longe de verdade. */
  estende(dt, ativa, t) {
    for (const l of ['Left', 'Right']) {
      const B = this.bracos[l]; let quer = 0; if (ativa?.pistao && ativa.acerto) { const [t0, t1] = ativa.acerto, lado = ativa.membro === 'Ambos' || ativa.membro === l; if (lado) quer = t < t0 - 0.05 ? -0.05 * suave(t / Math.max(0.05, t0 - 0.05)) : t < t1 ? ativa.pistao : ativa.pistao * (1 - suave((t - t1) / 0.2)); }
      B.x += (quer - B.x) * Math.min(1, dt * (quer > B.x ? 48 : 20)); if (Math.abs(B.x) < 0.001) B.x = 0; const k = 1 + B.x / B.a; this.b.sk.braco[l].mais = B.x; B.o.position.copy(B.p).multiplyScalar(k); if (B.meia) B.meia.position.copy(B.pm).multiplyScalar(k); if (B.h) B.h.scale.set(1 + B.x / 0.2, 1, 1);
    }
  }
  /** Depois de tudo no lugar. `fuma`: a mão direita está na forma de segurar o charuto. */
  vive(dt, fuma) {
    const b = this.b, h = Math.min(dt, 0.04); this.t += h; const some = b.pecas.charuto?.brasa?.mostra;
    // gravata: pende na vertical quando ele se inclina, e balança com o passo
    const inclina = b.sk.W.Spine2, f = v1.set(0, 1, 0).applyQuaternion(inclina), px = limita(-Math.atan2(f.z, f.y), -1.1, 0.02) * -1, pz = Math.atan2(f.x, f.y), G = this.g, passo = Math.sin(this.t * 1.9) * 0.02 + Math.min(0.12, b.vel * 0.02) * Math.sin(this.t * 7.5);
    G.vx += ((-px * 0.9 + passo - G.x) * 90 - G.vx * 9) * h; G.x += G.vx * h; G.vz += ((pz * 0.8 + passo * 0.6 - G.z) * 90 - G.vz * 9) * h; G.z += G.vz * h; G.x = limita(G.x, -1.1, 0.04); this.grav.quaternion.copy(this.gravA).multiply(q1.setFromEuler(e1.set(G.x, 0, limita(G.z, -0.5, 0.5))));
    // chapéu: assenta um instante depois da cabeça; `aba` baixa a frente dele
    const c = v2.set(0, 1, 0).applyQuaternion(b.sk.W.Head), H = this.h, ax = Math.atan2(c.z, c.y), az = Math.atan2(c.x, c.y), dx = limita((this.ax ?? ax) - ax, -0.2, 0.2), dz = limita((this.az ?? az) - az, -0.2, 0.2); this.ax = ax; this.az = az;
    H.x += (limita(dx * 1.4, -0.09, 0.09) - H.x) * Math.min(1, h * 16); H.z += (limita(-dz * 1.4, -0.09, 0.09) - H.z) * Math.min(1, h * 16); this.cha.quaternion.copy(this.chaA).multiply(q1.setFromEuler(e1.set(H.x + this.aba * 0.2, this.aba * 0.06, H.z)));
    if (some) this.fuma(h, fuma);
  }
  /** Leva o charuto da mão para o rosto e de volta. */
  fuma(h, fuma) {
    const o = this.char, pai = o.parent; m1.compose(this.rosto.p, this.rosto.q, s1.set(1, 1, 1)).premultiply(this.cabeca.matrixWorld).premultiply(m2.copy(pai.matrixWorld).invert()).decompose(v1, q2, v3);
    const quer = fuma && (this.naMao > 0 || v1.distanceTo(this.mao.p) * this.escala < 0.6) ? 1 : 0; this.naMao += limita(quer - this.naMao, -h * 7, h * 7); const w = suave(this.naMao); // a mão só leva o charuto depois de chegar perto da boca
    o.position.lerpVectors(v1, this.mao.p, w); o.quaternion.copy(q2).slerp(this.mao.q, w); o.scale.setScalar(BOCA.tam + (1 - BOCA.tam) * w); o.updateMatrixWorld(true);
  }
  /** Ponta acesa do charuto, no mundo; `d` recebe o rumo dela. */
  ponta(p, d) { const m = this.char.matrixWorld; p.copy(this.brasa).applyMatrix4(m); d?.set(0, 1, 0).transformDirection(m); return p; }
}

// O que se mexe sozinho nas três variantes. Behemoth: ombreiras e espinhos do lombo. Doutor da Peste: cartola, gola de penas, a cruz, os frascos do cinto. Arauto: cachecol, faixa e o gerador das costas.
// As molas são as mesmas do Espantalho (`Fio`, em estopa.js); a capa do Doutor é a de boneco.js.
import * as T from 'three';
import { Fio } from './estopa.js';

const RAD = Math.PI / 180, limita = T.MathUtils.clamp, q1 = new T.Quaternion(), q2 = new T.Quaternion(), a = new T.Vector3(), e1 = new T.Euler();

export class Vivos3 {
  /** `b`: o boneco, ainda na pose T. `tipo`: 'fossil', 'peste' ou 'tempestade'. */
  constructor(b, tipo) {
    const no = (n) => b.corpo.getObjectByName(n), tem = (...l) => l.map(no).filter(Boolean), solto = (n) => { const o = no(n); return o && { o, aberto: o.quaternion.clone(), eixo: new T.Vector3(1, 0, 0).applyQuaternion(o.getWorldQuaternion(new T.Quaternion()).invert()), escala: o.scale.clone() }; };
    Object.assign(this, { b, tipo, t: Math.random() * 9, frente: new T.Vector3(), fios: [], espinhos: [], ombros: ['Left', 'Right'].map((l) => ({ ...solto(l + 'Ombreira'), braco: b.ossos[l + 'Arm'] })).filter((o) => o.o) });
    const fio = (nomes, op) => { const l = tem(...nomes); if (l.length) this.fios.push(new Fio(l, op)); };
    if (tipo === 'fossil') { this.espinhos = Array.from({ length: 9 }, (_, i) => solto('Espinho' + (i + 1))).filter(Boolean); }
    if (tipo === 'peste') {
      this.chapeu = { ...solto('Cartola'), x: 0, z: 0 };
      for (const [n, r] of [['LeftPena', [1, 0.35, 0]], ['RightPena', [-1, 0.35, 0]], ['PenaT', [0, 0.35, -1]]]) fio([n], { f: [4.4, 4.4], z: 0.24, lim: 13, ponta: 0.22, rumo: r, vento: 0.7 });
      fio(['Cruz'], { f: [2.9, 2.9], z: 0.16, prumo: 0.92, lim: 46, ponta: 0.16, rumo: [0, -1, 0], vento: 0.3 }); for (const l of ['Left', 'Right']) fio([l + 'Frasco'], { f: [2.7, 2.7], z: 0.17, prumo: 0.92, lim: 52, ponta: 0.16, rumo: [0, -1, 0], cintura: 0.6, vento: 0.2 });
    }
    if (tipo === 'tempestade') {
      this.gerador = solto('Gerador'); const evita = this.gerador && { o: this.gerador.o, r: 0.24 };
      for (const [l, f] of [['Left', 2.1], ['Right', 1.85]]) fio([1, 2, 3, 4].map((i) => l + 'Cachecol' + i), { f: [f + 0.7, f], z: 0.24, prumo: 0.42, lim: 74, ponta: 0.22, vento: 2.1, evita });
      for (const [l, f] of [['FaixaA', 2.5], ['FaixaB', 2.2]]) fio([1, 2, 3].map((i) => l + i), { f: [f + 0.5, f], z: 0.2, prumo: 0.72, lim: 80, ponta: 0.18, vento: 1.2, cintura: 1 });
    }
  }
  zera() { for (const f of this.fios) for (const l of f.l) l.livre = true; }
  vive(dt) {
    const b = this.b, h = Math.min(dt, 0.04); this.t += h; b.raiz.updateMatrixWorld(true); const calor = b.cor.pressao.value;
    for (const o of this.ombros) { q1.copy(o.braco.alvo).multiply(q2.copy(o.braco.aberto).invert()); q2.identity().slerp(q1, this.tipo === 'fossil' ? 0.42 : 0.5); o.o.quaternion.copy(q2).multiply(o.aberto); } // a ombreira acompanha parte do braço
    const arrepia = b.ourica || 0; b.ourica = Math.max(0, arrepia - h * 2.4);
    this.espinhos.forEach((o, i) => { const g = -3.4 * Math.sin(this.t * 1.9 - i * 0.55) * (0.35 + 0.65 * calor) - 11 * Math.min(1, arrepia) - 7 * (b.quatro || 0) * Math.max(0, Math.sin(b.fase - i * 0.35)); o.o.quaternion.copy(o.aberto).multiply(q1.setFromAxisAngle(o.eixo, g * RAD)); o.o.scale.copy(o.escala).multiplyScalar(1 + 0.05 * calor + 0.1 * Math.min(1, arrepia)); });
    if (this.chapeu) { // assenta um instante depois da cabeça
      const C = this.chapeu, c = a.set(0, 1, 0).applyQuaternion(b.sk.W.Head), ax = Math.atan2(c.z, c.y), az = Math.atan2(c.x, c.y), dx = limita((C.ax ?? ax) - ax, -0.2, 0.2), dz = limita((C.az ?? az) - az, -0.2, 0.2), k = Math.min(1, h * 15); C.ax = ax; C.az = az; C.x += (limita(dx * 1.1, -0.06, 0.06) - C.x) * k; C.z += (limita(-dz * 1.1, -0.06, 0.06) - C.z) * k; C.o.quaternion.copy(C.aberto).multiply(q1.setFromEuler(e1.set(C.x, 0, C.z)));
    }
    if (this.gerador) { const G = this.gerador, p = calor > 0.9 ? 0.05 * Math.max(0, Math.sin(this.t * 11)) ** 2 : 0; G.o.scale.copy(G.escala).multiplyScalar(1 + p + 0.012 * Math.sin(this.t * 2.6)); } // com a reserva cheia o núcleo pulsa
    this.frente.set(0, 0, 1).applyQuaternion(b.raiz.quaternion); const ar = Math.min(1, (b.corre || 0) + (b.pesoAr || 0) * 0.6 + arrepia), ergue = Math.max(0, b.pano.f || 0); for (const f of this.fios) f.passo(h, this.t, ar, ergue, this.frente);
  }
}

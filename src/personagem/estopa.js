// O que se mexe sozinho no Espantalho das Cinzas: a aba da cartola, o cabelo de palha, as pontas de corda, o laço, a argola, a barra do saiote e as garras da capa.
// Cada osso persegue, com mola própria, o lugar que teria se fosse rígido (ou se pendesse para o chão). O corpo está em scripts/corpo-espantalho.mjs.
// O revólver mora no coldre e vai para a mão direita quando ela o alcança com a forma `revolver`: é um osso com dois lugares, como o charuto do Don Cronos.
import * as T from 'three';

const RAD = Math.PI / 180, limita = T.MathUtils.clamp, V = () => new T.Vector3(), q1 = new T.Quaternion(), q2 = new T.Quaternion(), q3 = new T.Quaternion(), qg = new T.Quaternion(), a = V(), lado = V(), d = V(), e = V(), v = V(), eixo = V(), CIMA = new T.Vector3(0, 1, 0), m1 = new T.Matrix4(), m2 = new T.Matrix4(), s1 = V(), s2 = V(), d2 = V();
/** Eixos da arma no coldre, na pose T: para onde o cano aponta, o alto da mira e o lado esquerdo dela. O coldre inclina 22 graus (scripts/revolver.mjs). */
const CO = Math.cos(22 * RAD), SE = Math.sin(22 * RAD), COLDRE = { cano: [0, -CO, -SE], mira: [0, -SE, CO], lado: [1, 0, 0] };
/** Na mão direita aberta em T: a palma, a partir do osso da mão, e os mesmos três eixos. */
const EMPUNHA = { palma: [-0.104, -0.052, 0.012], cano: [-1, 0, 0], mira: [0, 0, 1], lado: [0, -1, 0] };
const base3 = (e) => new T.Matrix4().makeBasis(...[e.cano, e.mira, e.lado].map((l) => new T.Vector3(...l)));

/** Fileira de ossos com mola na ponta de cada um. `f`: molas da raiz e da ponta, em Hz · `z`: amortecimento · `prumo`: quanto pende para o chão · `lim`: abertura máxima, em graus · `vento`: quanto o ar mexe · `cintura`: a coxa que sobe empurra para a frente.
 *  `casca`: onde o cabelo assenta (cabeleira.js). Com ela, parado cada osso cai como foi esculpido, virado para onde o peito olha, e nada entra na roupa. `final`: para onde vai o último osso · `braco`: distância que ele guarda do braço · `deita`: quanto ele se encosta na roupa (0 a 1) · `atras`: não sai das costas (ângulo máximo) · `minimo`: a menor folga · `face`: cai ao lado do rosto. */
export class Fio {
  constructor(ossos, op) {
    Object.assign(this, { z: 0.32, prumo: 0, lim: 40, vento: 1, ponta: 0.12, cintura: 0, rumo: null }, op); const P = ossos.map((o) => o.getWorldPosition(V()));
    this.l = ossos.map((o, i) => { const w = o.getWorldQuaternion(new T.Quaternion()).invert(), r = this.rumo ? new T.Vector3(...this.rumo).normalize() : i + 1 < ossos.length ? P[i + 1].clone().sub(P[i]) : this.final ? new T.Vector3(...this.final) : i ? P[i].clone().sub(P[i - 1]) : new T.Vector3(0, -1, 0), L = this.rumo || i + 1 === ossos.length ? this.ponta : r.length(); return { o, L, aberto: o.quaternion.clone(), cai: r.normalize().clone(), dir: r.applyQuaternion(w), X: V(), v: V(), f: T.MathUtils.lerp(op.f[0], op.f[1], ossos.length > 1 ? i / (ossos.length - 1) : 0), livre: true }; }); this.fase = Math.random() * 9;
    if (this.casca) this.l.forEach((l, i) => { const m = v.copy(P[i]).addScaledVector(l.cai, l.L * 0.5), p = d.copy(P[i]).addScaledVector(l.cai, l.L); l.folga = Math.max(this.minimo ?? -0.01, Math.min(this.folga ?? 0.09, this.casca.fora(p))); l.meio = Math.max(this.minimo ?? -0.02, Math.min(this.folga ?? 0.09, this.casca.fora(m))); l.x = this.casca.lado(p) * 0.94; });
  }
  passo(h, t, ar, ergue, frente) {
    this.l.forEach((l, i) => {
      l.o.parent.getWorldQuaternion(qg); q1.copy(qg).multiply(l.aberto); l.o.getWorldPosition(a); d.copy(l.dir).applyQuaternion(q1); e.copy(d); if (this.casca) e.multiplyScalar(1 - this.prumo).addScaledVector(v.copy(l.cai).applyQuaternion(this.casca.giro), this.prumo); else if (this.prumo) { e.multiplyScalar(1 - this.prumo).addScaledVector(CIMA, -this.prumo); if (this.cintura && ergue > 1) { const g = Math.min(80, ergue) * RAD * this.cintura; e.multiplyScalar(Math.cos(g)).addScaledVector(frente, Math.sin(g)); } }
      const w0 = t * 2.1 + this.fase - i * 0.8, k = this.vento * (0.035 + 0.05 * ar); eixo.set(Math.sin(w0), 0.4 * Math.sin(w0 * 1.7), Math.cos(w0 * 0.8)); e.addScaledVector(eixo, k).normalize().multiplyScalar(l.L).add(a); if (this.deita) this.casca?.encosta(e, l.folga, this.deita);
      const solta = l.livre || l.X.distanceToSquared(e) > 0.5; if (solta) { l.X.copy(e); l.v.set(0, 0, 0); l.livre = false; } else if (h > 0) { const w = 2 * Math.PI * l.f, m = Math.ceil(h / 0.008), s = h / m; for (let j = 0; j < m; j++) { l.v.addScaledVector(v.copy(e).sub(l.X), w * w * s).multiplyScalar(Math.exp(-2 * this.z * w * s)); l.X.addScaledVector(l.v, s); } }
      if (this.evita) { this.evita.o.getWorldPosition(v); d2.copy(l.X).sub(v); const R = this.evita.r; if (d2.lengthSq() < R * R) { if (d2.lengthSq() < 1e-6) d2.set(0, 1, 0); d2.setLength(R); l.X.copy(v).add(d2); l.v.addScaledVector(d2, -Math.min(0, l.v.dot(d2)) / (R * R)); } } // `evita`: uma esfera em que a ponta não entra
      if (this.casca) { this.casca.empurra(l.X, l.folga, l.v, this.braco, this.atras); if (this.face) this.casca.rosto(l.X, l.x); }
      if (l.X.y < 0.03) { l.X.y = 0.03; l.v.y = Math.max(0, l.v.y); }
      e.copy(l.X).sub(a).normalize(); if (this.cintura) { const x = e.dot(frente), q = d.dot(frente) - 0.06; if (x < q) e.addScaledVector(frente, q - x).normalize(); } // o que pende na cintura não entra no quadril
      if (this.perna) { const [A, B] = this.perna, p = i ? 1 : 0; [A, B, this.perna[2]][p].getWorldPosition(v); [A, B, this.perna[2]][p + 1].getWorldPosition(d2); d2.sub(v).normalize(); lado.set(frente.z, 0, -frente.x).multiplyScalar(this.para); let x = d2.dot(frente) + 0.02 - e.dot(frente); if (x > 0) e.addScaledVector(frente, x); x = d2.dot(lado) + 0.1 - e.dot(lado); if (x > 0) e.addScaledVector(lado, x); e.normalize(); } // `perna`: o pano passa por fora da coxa e da canela do lado dele (`para`: 1 esquerda, -1 direita)
      if (this.tras) { lado.set(frente.z, 0, -frente.x).multiplyScalar(this.para || 0); for (const [A, B] of this.tras) { A.getWorldPosition(v); B.getWorldPosition(d2); d2.sub(v).normalize(); const y = d2.dot(frente); let x = e.dot(frente) - y + 0.06 + 0.55 * Math.max(0, -0.04 - y); if (x > 0) e.addScaledVector(frente, -x); if (this.para) { x = d2.dot(lado) + 0.02 - e.dot(lado); if (x > 0) e.addScaledVector(lado, x); } } e.normalize(); } // `tras`: o pano das costas fica atrás de cada coxa da lista, e com `para` também por fora dela
      const g = d.angleTo(e), teto = this.lim * RAD; q2.setFromUnitVectors(d, e); if (g > teto) { q2.slerp(q3.identity(), 1 - teto / g); l.X.copy(d).applyQuaternion(q2).multiplyScalar(l.L).add(a); }
      if (this.casca) { // o osso inteiro fica do lado de fora, não só a ponta: o que entra no meio sai em dobro na ponta
        d2.copy(d).applyQuaternion(q2).multiplyScalar(l.L).add(a); v.lerpVectors(a, d2, 0.5); eixo.copy(v); let x = this.casca.empurra(v, l.meio, null, this.braco, this.atras); if (x) d2.addScaledVector(v.sub(eixo), 1.7); x = this.casca.empurra(d2, l.folga, null, this.braco, this.atras) || x; if (this.face) x = this.casca.rosto(d2, l.x) || x; if (d2.y < 0.05) { d2.y = 0.05; x = true; } if (x) { q2.setFromUnitVectors(d, e.subVectors(d2, a).normalize()); l.X.copy(a).addScaledVector(e, l.L); } }
      q3.copy(qg.invert()).multiply(q2).multiply(q1); if (this.casca && !solta) l.o.quaternion.slerp(q3, 1 - Math.exp(-h * 34)); else l.o.quaternion.copy(q3); l.o.updateMatrixWorld(true); // quem escorrega do ombro não salta
    });
  }
}

export class Estopa {
  /** `b`: o boneco, ainda na pose T. */
  constructor(b) {
    const no = (n) => b.corpo.getObjectByName(n); this.b = b; this.t = Math.random() * 9; this.antes = V(); this.vel = V(); this.frente = V();
    this.ombros = ['Left', 'Right'].map((l) => ({ o: no(l + 'Ombreira'), aberto: no(l + 'Ombreira').quaternion.clone(), braco: b.ossos[l + 'Arm'] }));
    const palha = (n, rumo) => new Fio([no(n)], { f: [4.6, 4.6], z: 0.3, lim: 24, ponta: 0.2, rumo, vento: 0.8 }), aba = (n, rumo) => new Fio([no(n)], { f: [6.4, 6.4], z: 0.22, lim: 9, ponta: 0.22, rumo, vento: 0.25 });
    this.cha = { o: no('Cartola'), aberto: no('Cartola').quaternion.clone(), x: 0, z: 0, baixa: 0 };
    this.fios = [aba('LeftBorda', [1, 0.1, 0]), aba('RightBorda', [-1, 0.1, 0]), aba('BordaF', [0, -0.1, 1]), aba('BordaT', [0, -0.05, -1]), palha('LeftPalha', [0.6, -1, 0]), palha('RightPalha', [-0.6, -1, 0]), palha('PalhaT', [0, -1, -0.7]),
      new Fio([no('LeftNo')], { f: [3.4, 3.4], z: 0.2, prumo: 0.7, lim: 46, ponta: 0.14, cintura: 0.02 }), new Fio([no('RightNo')], { f: [3.7, 3.7], z: 0.2, prumo: 0.7, lim: 46, ponta: 0.14, cintura: 0.02 }),
      new Fio([no('Laco1'), no('Laco2')], { f: [2.6, 2.3], z: 0.16, prumo: 0.9, lim: 82, ponta: 0.09, cintura: 1 }), new Fio([no('Fio1'), no('Fio2'), no('Fio3')], { f: [2.8, 2.2], z: 0.16, prumo: 0.95, lim: 84, ponta: 0.1, cintura: 1 }), new Fio([no('Argola')], { f: [2.7, 2.7], z: 0.13, prumo: 0.95, lim: 84, ponta: 0.14, cintura: 1 }),
      new Fio([no('BarraT')], { f: [2.4, 2.4], z: 0.3, prumo: 0.45, lim: 34, ponta: 0.14, rumo: [0, -1, -0.12] }), new Fio([no('RightGarra1')], { f: [2.2, 2.2], z: 0.26, lim: 26, ponta: 0.26, rumo: [-1, -0.2, 0], vento: 1.4 }), new Fio([no('RightGarra2')], { f: [2, 2], z: 0.26, lim: 26, ponta: 0.26, rumo: [-1, -0.1, 0], vento: 1.4 }), new Fio([no('Berloque1'), no('Berloque2')], { f: [3.6, 3.2], z: 0.14, prumo: 0.95, lim: 100, ponta: 0.05, vento: 0.3 })];
    // o revólver: o lugar dele no coldre e o lugar dele na palma, guardado no espaço da mão
    const R = no('Revolver'), mao = b.ossos.RightHand.o; this.maoEmT = { o: mao, inv: mao.matrixWorld.clone().invert(), p: mao.getWorldPosition(V()) }; const W = new T.Quaternion(), P = V(), S = V(); R.matrixWorld.decompose(P, W, S); const gira = new T.Quaternion().setFromRotationMatrix(base3(EMPUNHA).multiply(base3(COLDRE).transpose())), alvo = mao.getWorldPosition(V()).add(new T.Vector3(...EMPUNHA.palma)), local = (d) => new T.Vector3(...d).applyQuaternion(W.clone().invert()), K = no('Tambor').getWorldPosition(V()).distanceTo(P) / Math.hypot(218, 158); // K: um ponto da folha da arma, em metros (scripts/revolver.mjs)
    this.arma = { o: R, p0: R.position.clone(), q0: R.quaternion.clone(), s0: R.scale.clone(), mao, na: m1.compose(alvo, gira.multiply(W), S).premultiply(m2.copy(mao.matrixWorld).invert()).clone(), k: 0, coice: 0, vCoice: 0, giro: 0, gira: 0, cao: 0, cano: local(COLDRE.cano), lado: local(COLDRE.lado), boca: local(COLDRE.cano).multiplyScalar(634 * K / S.x).addScaledVector(local(COLDRE.mira), 196 * K / S.x),
      pecas: Object.fromEntries(['Tambor', 'Cao', 'Gatilho'].map((n) => { const o = no(n), q = o.getWorldQuaternion(new T.Quaternion()).invert(); return [n, { o, q0: o.quaternion.clone(), cano: new T.Vector3(...COLDRE.cano).applyQuaternion(q), lado: new T.Vector3(...COLDRE.lado).applyQuaternion(q) }]; })) };
  }
  /** Boca do cano no mundo; `rumo` recebe para onde ele aponta. */
  boca(p, rumo) { const m = this.arma.o.matrixWorld; p.copy(this.arma.boca).applyMatrix4(m); rumo?.copy(this.arma.cano).transformDirection(m); return p; }
  /** Um tiro: o cão bate, o tambor gira uma câmara e a arma dá o coice. */
  atira(forca = 1) { const A = this.arma; A.cao = 1.3; A.gira += Math.PI / 3; A.vCoice += 13 * forca; A.gatilho = 1; }
  /** Leva a arma do coldre à mão e de volta. `quer`: a mão está na forma de empunhar. */
  empunha(h, quer) {
    const A = this.arma, o = A.o, pai = o.parent; m1.copy(A.na).premultiply(A.mao.matrixWorld).premultiply(m2.copy(pai.matrixWorld).invert()).decompose(v, q2, s2);
    const perto = v.distanceTo(A.p0) * pai.getWorldScale(s1).x < 0.36, on = quer && (A.k > 0 || perto); if (on && !A.on) this.aoSacar?.(true); if (!on && A.on) this.aoSacar?.(false); A.on = on; A.k = limita(A.k + (on ? h * 11 : -h * 8), 0, 1); const w = A.k * A.k * (3 - 2 * A.k);
    A.vCoice += (-A.coice * 420 - A.vCoice * 24) * h; A.coice += A.vCoice * h; if (w > 0) q2.multiply(q3.setFromAxisAngle(A.lado, A.coice * w)); q3.identity();
    o.position.lerpVectors(A.p0, v, w); o.quaternion.copy(A.q0).slerp(q2, w); o.scale.lerpVectors(A.s0, s2, w);
    const falta = A.gira - A.giro; A.giro += falta * Math.min(1, h * 26); A.cao += ((A.k > 0.9 ? 1 : 0) - A.cao) * Math.min(1, h * (A.cao > 1 ? 60 : 9)); A.gatilho = Math.max(0, (A.gatilho || 0) - h * 7); if (A.cao > 1) A.cao = 0; // o cão cai de uma vez e volta a armar
    const { Tambor: t, Cao: c, Gatilho: g } = A.pecas; t.o.quaternion.copy(t.q0).multiply(q1.setFromAxisAngle(t.cano, A.giro)); c.o.quaternion.copy(c.q0).multiply(q1.setFromAxisAngle(c.lado, A.cao * 0.62)); g.o.quaternion.copy(g.q0).multiply(q1.setFromAxisAngle(g.lado, -A.gatilho * 0.35)); o.updateMatrixWorld(true);
  }
  /** `arma`: a mão direita está na forma de segurar o revólver. */
  vive(dt, arma) {
    const b = this.b, h = Math.min(dt, 0.04); this.t += h; b.raiz.updateMatrixWorld(true); this.empunha(h, arma); for (const o of this.ombros) { q1.copy(o.braco.alvo).multiply(q2.copy(o.braco.aberto).invert()); q2.identity().slerp(q1, 0.5); o.o.quaternion.copy(q2).multiply(o.aberto); } // a ombreira acompanha metade do braço
    // cartola: assenta um instante depois da cabeça; `baixa` desce a aba sobre os olhos
    const C = this.cha, c = a.set(0, 1, 0).applyQuaternion(b.sk.W.Head), ax = Math.atan2(c.z, c.y), az = Math.atan2(c.x, c.y), dx = limita((C.ax ?? ax) - ax, -0.2, 0.2), dz = limita((C.az ?? az) - az, -0.2, 0.2); C.ax = ax; C.az = az; const k = Math.min(1, h * 16);
    C.x += (limita(dx * 1.3, -0.08, 0.08) - C.x) * k; C.z += (limita(-dz * 1.3, -0.08, 0.08) - C.z) * k; C.o.quaternion.copy(C.aberto).multiply(q1.setFromEuler(new T.Euler(C.x + C.baixa * 0.2, 0, C.z)));
    this.frente.set(0, 0, 1).applyQuaternion(b.raiz.quaternion); const ar = Math.min(1, (b.corre || 0) + (b.pesoAr || 0) * 0.6 + (b.ourica || 0)), ergue = Math.max(0, b.pano.f || 0); b.ourica = Math.max(0, (b.ourica || 0) - h * 2.4); for (const f of this.fios) f.passo(h, this.t, ar, ergue, this.frente);
    // o gato no ombro levanta a aba com a cabeça (`querAba`, em radianos: ../companheiro.js)
    this.abaD = (this.abaD || 0) + ((this.querAba || 0) - (this.abaD || 0)) * Math.min(1, h * 10); if (this.abaD > 0.01) { a.set(0, 0, 1).applyQuaternion(b.sk.W.Head).applyQuaternion(b.raiz.quaternion); for (const [i, k] of [[1, 1], [2, 0.3]]) { const o = this.fios[i].l[0].o; o.parent.getWorldQuaternion(q1); o.quaternion.premultiply(q2.copy(q1).invert().multiply(q3.setFromAxisAngle(a, -this.abaD * k)).multiply(q1)); o.updateMatrixWorld(true); } }
  }
}

// O que se mexe sozinho nas três variantes. Behemoth: ombreiras e espinhos do lombo. Doutor da Peste: cartola, gola de penas, a cruz, os frascos do cinto. Arauto: cachecol, faixa e o gerador das costas. Arauto do Eclipse: a coroa de fogo, o halo, o sol do peito, o queixo do dragão, a faixa, as tassetas e as correntes dos pulsos. Arauto das Sombras: capuz, tiras, cordões, panos e tassetas de cada alma.
// As molas são as mesmas do Espantalho (`Fio`, em estopa.js); a capa do Doutor é a de boneco.js.
import * as T from 'three';
import { Casca } from './cabeleira.js';
import { Fio } from './estopa.js';
import { Fogueira } from './labaredas.js';

const CIMA = new T.Vector3(0, 1, 0), suave = (x) => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
const RAD = Math.PI / 180, limita = T.MathUtils.clamp, q1 = new T.Quaternion(), q2 = new T.Quaternion(), a = new T.Vector3(), e1 = new T.Euler(), m1 = new T.Matrix4(), v = new T.Vector3(), v2 = new T.Vector3();

export class Vivos3 {
  /** `b`: o boneco, ainda na pose T. `tipo`: 'fossil', 'peste', 'tempestade', 'eclipse' ou 'almas'. */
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
    if (tipo === 'eclipse') this.criaEclipse(b, no, fio);
    if (tipo === 'almas') this.criaAlmas(fio);
    if (tipo === 'vael') this.criaVael(fio);
    if (tipo === 'kaelen') this.criaKaelen(fio);
    if (tipo === 'colosso') this.criaColosso(fio);
    if (tipo === 'espectro') this.criaEspectro(fio);
  }
  /** Vael: a juba em três cordas, as mechas da frente, os brincos, o cordão, a gravata e as abas do casaco. O cabelo assenta na roupa (cabeleira.js). A corrente do cinto e a cauda do casaco são da capa (boneco.js). */
  criaVael(fio) {
    const casca = this.casca = this.b.modelo.casca && new Casca(this.b, this.b.modelo.casca), lados = [['Left', 1, 2.5], ['Right', -1, 2.65]];
    for (const [l, f] of [['M', 2.1], ['L', 2.3], ['R', 2.25]]) fio([1, 2, 3, 4].map((i) => 'Cabelo' + l + i), { f: [f + 1.3, f], z: 0.34, prumo: 0.6, lim: 38, ponta: 0.22, vento: 0.7, minimo: 0.045, atras: 0.95, deita: 0.8, casca, braco: l === 'M' ? 0 : 0.13 });
    for (const [l, s, f] of lados) { // a da têmpora, a que assenta no peito e a que assenta no ombro
      fio([l + 'Franja1', l + 'Franja2'], { f: [f + 1.5, f + 0.7], z: 0.28, prumo: 0.55, lim: 30, ponta: 0.16, final: [-0.09 * s, -1, 0], vento: 0.5, casca, face: true });
      fio([1, 2, 3].map((i) => l + 'Mecha' + i), { f: [f + 1.4, f], z: 0.3, prumo: 0.7, lim: 44, ponta: 0.16, final: [0.04 * s, -1, 0.17], vento: 0.45, deita: 0.4, minimo: 0.024, casca, braco: 0.13 });
      fio([1, 2, 3].map((i) => l + 'Cacho' + i), { f: [f + 1.2, f - 0.2], z: 0.28, prumo: 0.7, lim: 48, ponta: 0.09, final: [0.06 * s, -1, 0.12], vento: 0.55, deita: 0.4, minimo: 0.024, casca, braco: 0.13 });
    }
    for (const [l] of lados) { fio([l + 'Brinco'], { f: [3.4, 3.4], z: 0.12, prumo: 1, lim: 50, ponta: 0.12, vento: 0.2 }); fio([l + 'AbaF1', l + 'AbaF2'], { f: [2.8, 2.2], z: 0.26, prumo: 0.45, lim: 100, ponta: 0.22, vento: 0.6, cintura: 0.12, perna: ['UpLeg', 'Leg', 'Foot'].map((n) => this.b.ossos[l + n].o), para: l === 'Left' ? 1 : -1 }); }
    fio(['Colar'], { f: [3.6, 3.6], z: 0.18, prumo: 0.7, lim: 16, ponta: 0.16, vento: 0.1 }); fio(['Gravata'], { f: [3.4, 3.4], z: 0.24, prumo: 0.4, lim: 14, ponta: 0.2, vento: 0.15 });
  }
  /** Kaelen: o cabelo e a jaqueta amarrada na cintura. */
  criaKaelen(fio) {
    const n = (nome) => [1, 2, 3].map((i) => nome + i), coxa = (l) => ['UpLeg', 'Leg'].map((q) => this.b.ossos[l + q].o), E = coxa('Left'), D = coxa('Right');
    for (const [l, f] of [['E', 2.5], ['D', 2.25]]) fio(n('Manga' + l), { f: [f + 0.7, f], z: 0.3, prumo: 0.03, lim: 84, ponta: 0.16, vento: 0.5, cintura: 0.7 }); // as mangas caem abertas, uma de cada lado do nó; a coxa que sobe as leva junto
    fio(n('JaqM'), { f: [2.7, 2.1], z: 0.28, prumo: 0.4, lim: 80, ponta: 0.12, vento: 0.9, tras: [E, D] }); for (const [l, P, para] of [['L', E, 1], ['R', D, -1]]) fio(n('Jaq' + l), { para, f: [2.9, 2.3], z: 0.28, prumo: 0.35, lim: 76, ponta: 0.12, vento: 0.8, tras: [P] });
    for (const [l, r, f] of [['A', [-0.4, 1, 0.5], 5], ['B', [0.2, 1, 0], 5.4], ['C', [-1, 0.3, 0.2], 4.8], ['D', [1, -0.2, 0], 5], ['E', [-0.2, -0.2, 1], 5.2], ['F', [0, 0.1, -1], 4.6]]) fio([`Cabelo${l}1`], { f: [f, f], z: 0.3, lim: 9, ponta: 0.16, rumo: r, vento: 0.35 }); // cabelo curto: só um tremor nas pontas
  }
  /** Colosso: as duas abas do colete aberto e a alça solta do cinto. */
  criaColosso(fio) {
    for (const [l, f] of [['Left', 2.9], ['Right', 2.7]]) fio([l + 'Veste1', l + 'Veste2'], { f: [f + 0.5, f], z: 0.3, prumo: 0.6, lim: 26, ponta: 0.16, vento: 0.5, cintura: 0.4 });
    fio(['Alca1', 'Alca2'], { f: [3.2, 2.8], z: 0.24, prumo: 0.2, lim: 60, ponta: 0.12, vento: 0.2, cintura: 0.3 });
  }
  /** Espectro: o saiote rasgado em quatro cordas, o pano da frente, as pontas do xale, o bico do capuz, a tira do ombro e o losango do quadril. Ele não pisa: o pano fica sempre no ar. */
  criaEspectro(fio) {
    const coxa = (l) => ['UpLeg', 'Leg'].map((q) => this.b.ossos[l + q].o), E = coxa('Left'), D = coxa('Right');
    for (const [n, f, para, tras] of [['E', 2.2, 1, [E]], ['F', 1.85, 1, [E]], ['G', 1.95, -1, [D]], ['D', 2.3, -1, [D]]]) fio([1, 2, 3].map((i) => 'Saia' + n + i), { para, tras, f: [f + 0.6, f], z: 0.24, lim: 64, ponta: 0.3, vento: 2.2 });
    fio(['Tab1', 'Tab2'], { f: [2.7, 2.2], z: 0.24, prumo: 0.4, lim: 70, ponta: 0.34, vento: 0.9, cintura: 0.8 });
    fio(['XaleF'], { f: [3.6, 3.6], z: 0.3, lim: 10, ponta: 0.18, vento: 0.3 }); fio(['XaleT'], { f: [3.2, 3.2], z: 0.28, lim: 16, ponta: 0.24, vento: 0.8 }); fio(['Capuz'], { f: [4, 4], z: 0.3, lim: 8, ponta: 0.12, rumo: [0, 0.2, -1], vento: 0.4 });
    fio(['AbaD'], { f: [3.3, 3.3], z: 0.26, lim: 26, ponta: 0.2, vento: 0.8 }); fio(['Losango'], { f: [3, 3], z: 0.18, prumo: 0.6, lim: 36, ponta: 0.18, vento: 0.2, cintura: 0.6 });
  }
  /** Arauto das Sombras: cada alma tem o seu capuz, as suas tiras e o seu cordão (F, I e U no nome do osso). Só as molas da alma à mostra trabalham. */
  criaAlmas(fio) {
    this.porAlma = []; for (const [i, P] of ['F', 'I', 'U'].entries()) {
      this.fios = []; const n = (nome, q) => Array.from({ length: q }, (_, k) => P + nome + (k + 1));
      fio(n('Ponta', 2), { f: [3.6, 3], z: 0.26, lim: 26, ponta: 0.12, vento: 0.5 });
      for (const [l, f] of [['A', 2.5], ['B', 2.25]]) fio(n('Cordao' + l, 2), { f: [f + 0.4, f], z: 0.17, prumo: 0.9, lim: 70, ponta: 0.16, vento: 0.7, cintura: 1 });
      for (const [l, f] of [['Alta', 1.9], ['Meia', 2.05], ['Baixa', 2.2], ['Lado', 2.4], ['Funda', 2.3]]) fio(n(l, 3), { f: [f + 0.6, f], z: 0.24, prumo: 0.1, lim: 60, ponta: 0.22, vento: 2, cintura: l === 'Alta' ? 0 : 0.35 });
      if (i === 2) fio(['URabicho1'], { f: [2.3, 2.3], z: 0.2, prumo: 0.5, lim: 60, ponta: 0.2, vento: 1.8 });
      if (i < 2) for (const [l, r] of [['AbaF', 1], ['AbaT', 0.8]]) fio([l + 1, l + 2], { f: [2.9, 2.4], z: 0.24, prumo: 0.5, lim: 50, ponta: 0.16, vento: 0.7, cintura: l === 'AbaF' ? 1 : 0.02 });
      if (i > 0) for (const l of ['Left', 'Right']) fio([l + 'Tasset'], { f: [4.2, 4.2], z: 0.3, prumo: 0.12, lim: 54, ponta: 0.2, rumo: [l === 'Left' ? 0.35 : -0.35, -1, 0.3], cintura: 0.8, vento: 0.15 });
      if (i === 1) fio(['Borla'], { f: [3, 3], z: 0.16, prumo: 0.4, lim: 60, ponta: 0.12, rumo: [-0.65, 0.75, 0], vento: 0.5 });
      this.porAlma.push(this.fios);
    }
    this.fios = this.porAlma[0];
  }
  /** A coroa de fogo arde sempre, como o cabelo do Guerreiro das Chamas: a malha ondula no material (FOGO, em materiais.js), cada fileira tem o seu osso, e das pontas se soltam lascas. */
  criaEclipse(b, no, fio) {
    const solto = (n, x) => { const o = no(n), w = o.getWorldQuaternion(new T.Quaternion()).invert(); return { o, aberto: o.quaternion.clone(), x: new T.Vector3(1, 0, 0).applyQuaternion(w), z: new T.Vector3(0, 0, 1).applyQuaternion(w), escala: o.scale.clone(), a: 0, va: 0, b: 0, vb: 0, ...x }; };
    for (const [n, f] of [['FaixaA', 2.3], ['LeftFita', 1.9], ['RightFita', 2.05]]) fio([1, 2, 3].map((i) => n + i), { f: [f + 0.6, f], z: 0.22, prumo: n === 'FaixaA' ? 0.7 : 0.34, lim: 78, ponta: 0.18, vento: 1.5, cintura: n === 'FaixaA' ? 1 : 0.25 });
    fio(['Tanga1', 'Tanga2'], { f: [2.9, 2.4], z: 0.24, prumo: 0.5, lim: 46, ponta: 0.14, vento: 0.7 }); for (const l of ['Left', 'Right']) { fio([l + 'Tasset'], { f: [4.2, 4.2], z: 0.3, prumo: 0.12, lim: 54, ponta: 0.2, rumo: [l === 'Left' ? 0.2 : -0.35, -1, 0.35], cintura: 0.8, vento: 0.15 }); fio([l + 'Corrente'], { f: [5.2, 5.2], z: 0.16, prumo: 0.2, lim: 13, ponta: 0.09, rumo: [0, -1, 0], vento: 0.1 }); }
    const B = b.esqueleto, i = B.bones.findIndex((o) => /Head$/.test(o.name)), inv = B.boneInverses[i], cor = b.cor, pontos = b.modelo.fogo.pontos, pontas = {}; for (const q of pontos) { const k = q.osso + Math.round(q.p.x * 12); if (!pontas[k] || q.p.y > pontas[k].p.y) pontas[k] = q; }
    const L = Object.values(pontas), R = L.flatMap((q, j) => [0, 1].slice(0, j % 3 ? 1 : 2).map((k) => ({ p: q.p.clone().addScaledVector(CIMA, -0.05), rumo: new T.Vector3(q.p.x * 0.8, 1, -0.3).normalize().multiplyScalar(2.2), c: q.c, t: 0.036 + 0.018 * ((j * 0.618) % 1), d: 0.6 + 0.35 * ((j * 0.38) % 1), fase: j * 0.618 + k * 0.5 }))), Z = pontos.filter((q) => q.h > 0.15 && q.h < 0.6);
    for (let j = 0; j < 7; j++) { const q = Z[Math.floor(j * 0.618 * Z.length) % Z.length]; R.push({ p: q.p.clone(), rumo: new T.Vector3(q.p.x, 1, -0.3).normalize(), c: q.c, t: 0.0065 + 0.003 * (j % 3) / 2, d: 1.2 + 0.2 * (j % 4), brasa: true }); }
    this.sol = { halo: solto('Halo'), eclipse: solto('Eclipse'), queixo: solto('Queixo'), raiz: solto('Fogo'), linguas: ['A', 'B', 'C', 'D', 'E', 'F', 'G'].map((n, j) => solto('Fogo' + n, { w: 5.2 + (j * 1.7) % 3.1, fase: j * 1.9 })), cabeca: B.bones[i], inv, fogo: new Fogueira(B.bones[i], inv, cor, R, CIMA), antes: new T.Vector3(1e3, 0, 0), vel: new T.Vector3(), giro: 0 };
  }
  viveEclipse(b, h, dt, calor) {
    const S = this.sol, C = b.cor.chama.value, tf = C.x += dt * (1 + 0.4 * calor + 0.35 * Math.min(1, b.ourica || 0)), menu = b.pesoFolha || 0, gira = (o, a, c) => o.o.quaternion.copy(o.aberto).multiply(q1.setFromAxisAngle(o.x, a * RAD)).multiply(q2.setFromAxisAngle(o.z, c * RAD)); C.y = Math.min(1.4, 0.8 * calor + 0.5 * (b.ourica || 0));
    // o alto do mundo, visto da cabeça, puxado para trás pelo movimento
    v.setFromMatrixPosition(S.cabeca.matrixWorld); v2.copy(v).sub(S.antes); S.antes.copy(v); if (h > 1e-4 && v2.length() < 0.7) S.vel.lerp(v2.divideScalar(h), Math.min(1, h * 16)); else if (h > 1e-4) S.vel.set(0, 0, 0);
    v2.copy(S.vel).multiplyScalar(-0.12); if (v2.length() > 1.1) v2.setLength(1.1); v2.y = Math.max(-0.6, v2.y) + 1; v2.normalize().applyQuaternion(q1.setFromRotationMatrix(m1.extractRotation(m1.multiplyMatrices(S.cabeca.matrixWorld, S.inv))).invert()); S.fogo.cima.copy(v2); S.fogo.malha.visible = !!b.pecas.coroa?.chamas?.mostra;
    const R = S.raiz, lx = limita(Math.atan2(v2.z, Math.max(0.05, v2.y)) / RAD, -42, 42), lz = limita(-Math.atan2(v2.x, Math.max(0.05, Math.hypot(v2.y, v2.z))) / RAD, -36, 36); R.va += ((lx - R.a) * 120 - R.va * 13) * h; R.a += R.va * h; R.vb += ((lz - R.b) * 120 - R.vb * 13) * h; R.b += R.vb * h;
    for (const l of S.linguas) { const f = tf * l.w + l.fase, y = 1 + 0.26 * calor + 0.2 * Math.min(1, b.ourica || 0) + 0.15 * Math.sin(f * 1.27) + 0.08 * Math.sin(f * 2.3 + 1); gira(l, R.a * 0.62 + Math.sin(f) * 6 + Math.sin(f * 1.7) * 3, R.b * 0.62 + Math.cos(f * 0.8) * 6.5 + Math.sin(f * 2.1) * 2.6); l.o.scale.set(1 + 0.08 * calor, y, 1 + 0.08 * calor); }
    // o halo respira devagar; cada zona de brasa no chão o faz pulsar mais forte e girar um pouco
    S.giro += h * ((b.halo || 0) * 5.5); if (!b.halo) S.giro += (Math.round(S.giro / (Math.PI / 4)) * (Math.PI / 4) - S.giro) * Math.min(1, h * 5); const p = 1 + 0.008 * Math.sin(this.t * 1.7) + calor * 0.055 * (0.5 + 0.5 * Math.sin(this.t * (3 + 5 * calor))) + 0.1 * (b.halo || 0); S.halo.o.scale.copy(S.halo.escala).multiplyScalar(p); S.halo.o.quaternion.copy(S.halo.aberto).multiply(q1.setFromAxisAngle(S.halo.x, -R.a * 0.12 * RAD)).multiply(q2.setFromAxisAngle(S.halo.z, S.giro));
    S.eclipse.o.scale.copy(S.eclipse.escala).multiplyScalar(1 + 0.02 * Math.sin(this.t * 2.2) + calor * 0.05 * Math.sin(this.t * 7) + 0.3 * Math.min(1, b.carga || 0));
    // o dragão rosna: entreabre na respiração, escancara na preparação do golpe forte e fecha no impacto
    const g = b.acao, bate = g?.cronometrado; if (bate && g.forte) { const [t0, t1] = g.acerto; b.abreBoca = Math.max(b.abreBoca, 22 * (b.tAcao < t0 ? suave(b.tAcao / t0 * 1.2) : 1 - suave((b.tAcao - t0) / Math.max(0.03, (t1 - t0) * 0.8)))); }
    const boca = Math.max(b.abreBoca, (2 + 4 * calor) * (0.5 + 0.5 * Math.sin(this.t * 3.1)) * (1 - menu)), Q = S.queixo; Q.a += (boca - Q.a) * Math.min(1, h * 30); b.abreBoca *= Math.exp(-9 * h); Q.o.quaternion.copy(Q.aberto).multiply(q1.setFromAxisAngle(v.copy(Q.x).multiplyScalar(0.65).addScaledVector(Q.z, -0.76).normalize(), -Q.a * RAD));
  }
  zera() { if (this.porAlma) this.fios = this.porAlma[this.b.alma]; for (const f of this.fios) for (const l of f.l) l.livre = true; }
  vive(dt) {
    const b = this.b, h = Math.min(dt, 0.04); this.t += h; b.raiz.updateMatrixWorld(true); const calor = b.cor.pressao.value;
    for (const o of this.ombros) { q1.copy(o.braco.alvo).multiply(q2.copy(o.braco.aberto).invert()); q2.identity().slerp(q1, this.tipo === 'fossil' ? 0.42 : 0.5); o.o.quaternion.copy(q2).multiply(o.aberto); } // a ombreira acompanha parte do braço
    const arrepia = b.ourica || 0; b.ourica = Math.max(0, arrepia - h * 2.4);
    this.espinhos.forEach((o, i) => { const g = -3.4 * Math.sin(this.t * 1.9 - i * 0.55) * (0.35 + 0.65 * calor) - 11 * Math.min(1, arrepia) - 7 * (b.quatro || 0) * Math.max(0, Math.sin(b.fase - i * 0.35)); o.o.quaternion.copy(o.aberto).multiply(q1.setFromAxisAngle(o.eixo, g * RAD)); o.o.scale.copy(o.escala).multiplyScalar(1 + 0.05 * calor + 0.1 * Math.min(1, arrepia)); });
    if (this.chapeu) { // assenta um instante depois da cabeça
      const C = this.chapeu, c = a.set(0, 1, 0).applyQuaternion(b.sk.W.Head), ax = Math.atan2(c.z, c.y), az = Math.atan2(c.x, c.y), dx = limita((C.ax ?? ax) - ax, -0.2, 0.2), dz = limita((C.az ?? az) - az, -0.2, 0.2), k = Math.min(1, h * 15); C.ax = ax; C.az = az; C.x += (limita(dx * 1.1, -0.06, 0.06) - C.x) * k; C.z += (limita(-dz * 1.1, -0.06, 0.06) - C.z) * k; C.o.quaternion.copy(C.aberto).multiply(q1.setFromEuler(e1.set(C.x, 0, C.z)));
    }
    if (this.gerador) { const G = this.gerador, p = calor > 0.9 ? 0.05 * Math.max(0, Math.sin(this.t * 11)) ** 2 : 0; G.o.scale.copy(G.escala).multiplyScalar(1 + p + 0.012 * Math.sin(this.t * 2.6)); } // com a reserva cheia o núcleo pulsa
    if (this.sol) this.viveEclipse(b, h, dt, calor);
    this.frente.set(0, 0, 1).applyQuaternion(b.raiz.quaternion); const ar = Math.min(1, (b.corre || 0) + (b.pesoAr || 0) * 0.6 + arrepia), ergue = Math.max(0, b.pano.f || 0); this.casca?.quadro(); for (const f of this.fios) f.passo(h, this.t, ar, ergue, this.frente);
  }
}

// A provocação do Laminar Lord: ele crava a katana, o chão racha em volta, e uma flor gigante abre atrás dele, virada para o rival.
// Tudo é maciço e facetado, com um tom por face e a borda a tinta na própria pétala: nada aqui some por transparência, a flor murcha e solta as pétalas.
import * as T from 'three';
import { tubo } from './enfeites/formas.js';

import { V, TAU, RAD, limita, suave, mola, TINTA, LUZ, proprio, pinta, hex, casca } from './palco.js';

/** Cores da flor a partir da energia do conjunto. O laranja do conjunto padrão puxa para o carmesim da folha de referência. */
function paleta(energia) {
  const h = {}; new T.Color(energia).getHSL(h, T.SRGBColorSpace); const t = h.h < 0.07 ? h.h - 0.038 : h.h, s = Math.min(0.95, h.s), cor = (dh, ks, l) => new T.Color().setHSL((t + dh + 1) % 1, s * ks, l, T.SRGBColorSpace);
  return { fundo: cor(-0.01, 0.8, 0.07), meio: cor(0, 0.92, 0.42), ponta: cor(0.03, 1, 0.62), claro: cor(0.08, 1, 0.8), sombra: cor(-0.02, 0.85, 0.13), caule: cor(-0.02, 0.45, 0.15) };
}

/** Pétala de um metro, em pé no eixo Y e com a face de dentro para +Z: barriga para fora, ponta em garra voltada para a frente, uma nervura acesa no meio. */
function petala(k) {
  const n = 7, S = [-1, -0.5, 0, 0.5, 1], larg = (t) => 0.33 * Math.sin(Math.PI * Math.min(1, t * 0.86 + 0.09)) ** 0.75 * (t >= 1 ? 0 : 1), P = [], C = [], a = V(), b = V(), n1 = V(), cor = new T.Color(), tinta = new T.Color(TINTA);
  const at = (t, s, fora = 0) => V(s * larg(t) + Math.sign(s) * fora, t + (t >= 1 ? fora * 1.8 : 0), -0.2 * Math.sin(Math.PI * t) + 0.2 * t ** 3 + (0.13 * s * s - (s ? 0 : 0.045)) * Math.sin(Math.PI * Math.min(1, t + 0.05)) - (fora ? 0.012 : 0));
  const face = (p, q, r, pinta2) => { a.copy(q).sub(p); b.copy(r).sub(p); n1.crossVectors(a, b); if (n1.lengthSq() < 1e-10) return; n1.normalize(); if (n1.z < 0) n1.negate(); const l = n1.dot(LUZ), tom = l > 0.84 ? 1.18 : l > 0.6 ? 0.9 : 0.6; for (const v of [p, q, r]) { P.push(v.x, v.y, v.z); pinta2(v, cor, tom); C.push(cor.r, cor.g, cor.b); } };
  const corpo = (v, c, tom) => { const t = v.y; c.copy(k.fundo).lerp(k.meio, limita(t * 1.7)).lerp(k.ponta, limita((t - 0.62) / 0.4) ** 1.4 * 0.85).multiplyScalar(tom); }, preto = (v, c) => c.copy(tinta), brilho = (v, c) => c.copy(k.ponta).lerp(k.claro, limita(v.y * 1.2));
  for (let i = 0; i < n; i++) {
    const t = i / n, u = (i + 1) / n;
    for (let j = 0; j < 4; j++) { const p = at(t, S[j]), q = at(t, S[j + 1]), r = at(u, S[j + 1]), s = at(u, S[j]); if (j < 2) { face(p, q, r, corpo); face(p, r, s, corpo); } else { face(p, q, s, corpo); face(q, r, s, corpo); } }
    for (const s of [-1, 1]) { const p = at(t, s), q = at(t, s, 0.024), r = at(u, s, 0.024), w = at(u, s); face(p, q, r, preto); face(p, r, w, preto); }
    if (i > 0 && i < n - 1) for (const s of [-1, 1]) { const e = (x) => 0.02 * (1 - x) + 0.004, m = (x, y) => { const v = at(x, 0); v.x = y * e(x); v.z += 0.012; return v; }; face(m(t, 0), m(t, s), m(u, s), brilho); face(m(t, 0), m(u, s), m(u, 0), brilho); }
  }
  return pinta(P, C);
}
/** Estame de lírio-aranha: um fio que sai do miolo, passa da ponta das pétalas e termina num losango aceso. */
function estame(k) {
  const g = tubo([V(0, 0.05, 0), V(0, 0.3, 0.34), V(0, 0.72, 0.5), V(0, 1.06, 0.36), V(0, 1.2, 0.12)], [0.012, 0.01, 0.008, 0.007], { n: 3, liso: 3 }), o = new T.OctahedronGeometry(1, 0); o.scale(0.026, 0.055, 0.026); o.translate(0, 1.22, 0.1);
  const P = [], C = [], fio = k.meio.clone().lerp(k.ponta, 0.4); for (const [q, cor] of [[g, fio], [o, k.claro]]) { const p = q.attributes.position; for (let i = 0; i < p.count; i++) { P.push(p.getX(i), p.getY(i), p.getZ(i)); const t = q === o ? [1, 0.8, 1.05][Math.floor(i / 3) % 3] : 0.55 + 0.45 * limita(p.getY(i)); C.push(cor.r * t, cor.g * t, cor.b * t); } q.dispose(); }
  return pinta(P, C);
}
/** Cipó com espinhos, da raiz para a ponta: `marcos[i]` é quantos vértices aparecem quando ele cresceu até o anel `i`. */
function cipo(pts, r0, r1, k) {
  const M = 5, liso = 5, n = (pts.length - 1) * liso, c = new T.CatmullRomCurve3(pts), tu = tubo(pts, (t) => r0 + (r1 - r0) * t, { n: M, liso }).attributes.position, P = [], C = [], marcos = [0], x = V(), y = V(), z = V(), cor = new T.Color();
  const face = (p, i, base) => { x.fromBufferAttribute(p, i); y.fromBufferAttribute(p, i + 1); z.fromBufferAttribute(p, i + 2); const d = y.clone().sub(x).cross(z.clone().sub(x)).normalize().dot(LUZ); cor.copy(base).multiplyScalar(d > 0.35 ? 1.8 : d > -0.2 ? 1.05 : 0.6); for (const v of [x, y, z]) { P.push(v.x, v.y, v.z); C.push(cor.r, cor.g, cor.b); } };
  for (let i = 0; i < n; i++) {
    for (let q = 0; q < M * 6; q += 3) face(tu, i * M * 6 + q, k.caule);
    if (i % 2 && i < n - 1) { const t = (i + 0.5) / n, r = r0 + (r1 - r0) * t, a = c.getPoint(t), d = c.getTangent(t), f = V(Math.cos(i * 2.4), 0.3, Math.sin(i * 2.4)); f.addScaledVector(d, -f.dot(d)).normalize(); const e = new T.ConeGeometry(r * 0.6, r * 3, 4, 1, true).toNonIndexed(); e.applyQuaternion(new T.Quaternion().setFromUnitVectors(V(0, 1, 0), f)); e.translate(a.x + f.x * r * 2, a.y + f.y * r * 2, a.z + f.z * r * 2); for (let q = 0; q < e.attributes.position.count; q += 3) face(e.attributes.position, q, k.meio); e.dispose(); }
    marcos.push(P.length / 3);
  }
  const g = pinta(P, C); g.computeVertexNormals(); g.userData.marcos = marcos; return g;
}

/** Recebe as peças de efeito que já existem (./efeitos.js) e devolve a função que faz a flor nascer atrás de um lutador.
 *  Ela acompanha a ação dele (`golpe.aura`): se a provocação for cortada, a flor murcha onde estiver. */
export function criarFlorada({ palco: { ritual, atras, palco }, petalas, anel, clarao, estilhaca, racha }) {
  const VOLTAS = [[11, 1, 82, 0.11, 0.74, 0], [10, 0.85, 64, 0.09, 0.9, 0.05], [8, 0.64, 45, 0.07, 1, 0.1], [6, 0.42, 26, 0.05, 1.14, 0.15]]; // [pétalas, tamanho, abertura em graus, distância do miolo, brilho, atraso ao abrir]
  const N = VOLTAS.reduce((s, v) => s + v[0], 0), NE = 14;

  return function florada(lut, A) {
    const { cresce, abre } = A;
    const b = lut.b, k = paleta(b.cor.energia.value), raiz = atras(lut), flor = new T.Group(), p0 = lut.p.clone().setY(0), R = 2.3, ALTO = 2.36, mat = () => new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide, fog: false }), CORES = [hex(k.meio), hex(k.ponta), hex(k.claro), '#f7e9e4'];
    flor.position.set(0, ALTO, 0); raiz.add(flor);
    const gp = petala(k), P = proprio(new T.InstancedMesh(gp, mat(), N)), ge = estame(k), E = proprio(new T.InstancedMesh(ge, mat(), NE)); P.frustumCulled = E.frustumCulled = false; P.castShadow = true; flor.add(P, E);
    const miolo = proprio(new T.Mesh((() => { const g = new T.IcosahedronGeometry(1, 0), C = []; for (let i = 0; i < g.attributes.position.count / 3; i++) { const c = k.ponta.clone().multiplyScalar([1.3, 0.95, 0.7][i % 3]); for (let j = 0; j < 3; j++) C.push(c.r, c.g, c.b); } g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); return g; })(), mat())); flor.add(miolo);
    const cenario = palco(raiz, flor, k, { R });
    // o caule sobe torto por trás; cinco cipós saem do chão em volta dela
    const planta = [[[V(0.12, -0.1, -0.5), V(-0.24, 0.6, -0.9), V(0.2, 1.45, -0.86), V(0, ALTO, -0.1)], 0.15, 0.1, 0], ...[[-1.25, 0.5, 1.5, 0.3], [1.35, 0.42, 1.75, -0.4], [-2.05, 0.1, 1.05, 0.5], [2.1, 0.2, 0.95, -0.5], [0.75, -0.5, 1.2, 0.7]].map(([x, z, h, v], i) => [[V(x * 0.75, -0.1, z - 0.2), V(x, h * 0.4, z), V(x + v * 0.5, h * 0.8, z + 0.12), V(x + v, h, z + 0.32), V(x + v * 0.7, h * 0.84, z + 0.5)], 0.085, 0.014, 0.05 + i * 0.05])].map(([pts, r0, r1, atraso]) => {
      const g = cipo(pts, r0, r1, k), m = proprio(new T.Mesh(g, mat())); m.castShadow = true; m.add(casca(g)); raiz.add(m); return { m, g, atraso };
    });

    const eixo = new T.Object3D(), pet = new T.Object3D(), o = V(), c = new T.Color(), info = []; eixo.add(pet); VOLTAS.forEach(([n, tam, ang, r0, tom, atraso], v) => { for (let i = 0; i < n; i++) { info.push({ a: (i + (v % 2) * 0.5) / n * TAU, tam: tam * (0.95 + 0.1 * Math.abs(Math.sin(i * 2.7 + v))), ang, r0, atraso, cai: Math.random() * 0.45, g: Math.random() * 6 }); P.setColorAt(info.length - 1, c.setScalar(tom)); } });
    let pulso = 0, gota = 0;
    return ritual(lut, A, raiz, { estala() {
      b.osso('Head', o); clarao(o, hex(k.claro), 1.1); const m = o.set(0, ALTO, 0.2).applyMatrix4(raiz.matrixWorld).clone(); clarao(m, hex(k.ponta), 4.2); for (const [r, q, f] of [[3.4, 0.5, false], [6.5, 0.75, true], [9.2, 1, false]]) anel(p0, hex(k.meio), 0.5, r, q, { chao: true, fino: f }); racha(p0, 2.4, hex(k.meio)); petalas(m, 60, { cores: CORES, f: 7, cima: 0.7, raio: 1, d: 2.2, t: 0.12 }); estilhaca(V(p0.x, 0.2, p0.z), 26, [hex(k.meio), hex(k.ponta), hex(k.fundo)], { f: 9, cima: 1.6, t: 0.2, d: 0.6, g: 8, raio: 0.8, alonga: 0.8 });
    }, anda(e) {
      const { t, dt, relogio, vivo, nasce, aberto, x, murcha, treme } = e, fim = murcha > 0;
      // botão: cresce fechado, treme, encolhe um instante e estala
      const aperta = t > abre - 0.12 && !aberto ? 0.9 : 1; flor.rotation.set(-0.1 + 0.02 * Math.sin(relogio * 1.7), -0.34 + treme * 0.05 * Math.sin(relogio * 61), relogio * 0.13 + treme * 0.05 * Math.sin(relogio * 53)); flor.position.y = ALTO * (aberto ? 1 : 0.35 + 0.65 * nasce); flor.position.z = -0.1 * (1 - nasce);
      info.forEach((q, i) => {
        const ab = aberto ? mola(x - q.atraso) * limita((x - q.atraso) * 6) : 0, resp = aberto ? 2.4 * Math.sin(relogio * 2.3 + q.g) : 0, u = limita((murcha - q.cai) / 0.55), s = R * q.tam * (aberto ? 0.5 + 0.5 * limita(ab) : 0.52 * nasce * aperta) * (1 - u) * (aberto || !fim ? 1 : 1 - murcha), ang = (7 + (q.ang - 7) * ab + resp + u * 40) * RAD, baixo = Math.max(0, -Math.cos(q.a + flor.rotation.z));
        eixo.rotation.z = q.a; eixo.position.set(0, 0, 0); pet.position.set(0, q.r0 * R * (0.4 + 0.6 * limita(ab)) + u * 0.9, 0); pet.rotation.set(Math.PI / 2 - ang, 0, u * 1.2 * Math.sin(q.g)); pet.scale.setScalar(Math.max(1e-4, s * (1 - 0.06 * baixo))); eixo.updateMatrixWorld(true); P.setMatrixAt(i, pet.matrixWorld); if (u > 0 && !q.foi) { q.foi = true; pet.getWorldPosition(o); petalas(o.applyMatrix4(flor.matrixWorld), 2, { cores: CORES, f: 2.4, raio: 0.4, d: 1.3, t: 0.085 }); }
      }); P.instanceMatrix.needsUpdate = true;
      const fios = aberto ? mola((x - 0.35) / 0.9) * limita((x - 0.35) * 8) * (1 - limita(murcha * 2.2)) : 0; for (let i = 0; i < NE; i++) { eixo.rotation.z = (i + 0.25) / NE * TAU; pet.position.set(0, 0, 0); pet.rotation.set(0.1 * Math.sin(relogio * 1.9 + i * 1.3), 0, 0.06 * Math.sin(relogio * 2.3 + i)); pet.scale.setScalar(Math.max(1e-4, R * (0.94 + 0.1 * (i % 2)) * fios)); eixo.updateMatrixWorld(true); E.setMatrixAt(i, pet.matrixWorld); } E.instanceMatrix.needsUpdate = true;
      miolo.scale.set(1, 1, 0.8).multiplyScalar(Math.max(1e-4, 0.17 * (aberto ? limita(x * 2) * (1 + 0.12 * Math.sin(relogio * 9)) : 0) * (1 - murcha))); miolo.position.z = 0.16; miolo.rotation.z = relogio;
      for (const { m, g, atraso } of planta) { const f = suave((t - cresce - atraso) / 0.55) * (1 - suave(murcha * 1.1)), M = g.userData.marcos, n = Math.round(f * (M.length - 1)); g.setDrawRange(0, M[n]); m.visible = n > 0; }
      cenario(e);
      // energia sobe do chão; a cada meio segundo um anel corre para dentro dele
      if (vivo && t > cresce * 0.8) { gota -= dt; while (gota < 0) { gota += 0.022; const a = Math.random() * TAU, r = 0.7 + Math.random() * 2; petalas(V(p0.x + Math.cos(a) * r, 0.08, p0.z + Math.sin(a) * r), 1, { cores: CORES, f: 0.8, g: -3.2, cima: 2, d: 1, t: 0.07, raio: 0.05 }); } if (t - pulso > 0.5) { pulso = t; anel(p0, hex(k.meio), aberto ? 0.6 : 3.4, aberto ? 4.6 : 0.4, 0.55, { chao: true, fino: !aberto }); } }
    } });
  };
}

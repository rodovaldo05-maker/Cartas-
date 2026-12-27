// Raio negro do Trovão: miolo preto-azulado com a borda azul elétrica, em zigue-zague de facetas. Tudo que ele solta — faísca, descarga, pilar — é feito daqui.
import * as T from 'three';

const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), CIMA = V(0, 1, 0), limita = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), acaso = (a, b) => a + Math.random() * (b - a);
const NEGRO = new T.Color('#050816'), TELA = new T.PlaneGeometry(2, 2);

/** Coluna em pé, torta e facetada, de um metro de altura: os anéis se desencontram como num raio. */
const COLUNA = (() => {
  const L = 9, N = 6, P = [], at = (i, j) => { const a = (j + (i % 2) * 0.5) / N * Math.PI * 2, r = (1.25 - 0.55 * Math.sin(i / L * Math.PI)) * (0.82 + 0.36 * Math.abs(Math.sin(i * 5.3 + j * 2.7))), x = 0.34 * Math.sin(i * 2.4) * (i ? 1 : 0), z = 0.3 * Math.cos(i * 3.1) * (i ? 1 : 0); return [x + Math.cos(a) * r, i / L, z + Math.sin(a) * r]; };
  for (let i = 0; i < L; i++) for (let j = 0; j < N; j++) { const a = at(i, j), b = at(i, (j + 1) % N), c = at(i + 1, j), d = at(i + 1, (j + 1) % N); P.push(...a, ...c, ...b, ...b, ...c, ...d); }
  const C = []; for (let i = 0; i < P.length / 9; i++) { const t = [0.1, 1, 0.35, 0.7, 0, 0.5, 0.2][i % 7]; for (let j = 0; j < 3; j++) C.push(0.004 + 0.012 * t, 0.006 + 0.022 * t, 0.02 + 0.075 * t); } // facetas em azul-noite: não é um buraco chapado
  return new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(P, 3)).setAttribute('color', new T.Float32BufferAttribute(C, 3));
})();

export function criarRaios({ cena, camera, nasce, veu, luz, estilhaca, pedras, clarao, anel, racha, placa }) {
  const p = V(), q = V(), u = V(), w = V(), d = V(), o = V(), lado = V(), c0 = new T.Color(), c1 = new T.Color(), c2 = new T.Color();

  /** Um raio de `a` até `b`. `larg`: grossura; `torto`: quanto desvia; `ramos`: galhos; `chao`: deitado no piso; `segue(a, b)`: atualiza as pontas a cada tremida. */
  function raio(a, b, { cores = ['#2f6bff', '#a9d4ff'], larg = 0.07, dur = 0.16, torto = 0.22, ramos = 0, chao = false, segue = null, miolo = null } = {}) {
    a = a.clone(); b = b.clone(); const n = Math.round(limita(a.distanceTo(b) / 0.32, 3, 13)), G = 4, S = n + ramos * G, P = new Float32Array(S * 36), C = new Float32Array(S * 48), g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('color', new T.BufferAttribute(C, 4));
    const m = new T.Mesh(g, veu({ vertexColors: true, depthWrite: false })); m.frustumCulled = false; m.renderOrder = 7; m.userData.proprio = true; c0.set(cores[0]); c1.set(cores[1] || cores[0]); const cerne = miolo ? c2.set(miolo) : NEGRO; // `miolo`: um raio claro por dentro, em vez do negro do Trovão
    const pinta = (i, cor, op) => { C[i * 4] = cor.r; C[i * 4 + 1] = cor.g; C[i * 4 + 2] = cor.b; C[i * 4 + 3] = op; }; for (let s = 0; s < S; s++) for (let k = 0; k < 6; k++) { pinta(s * 6 + k, s % 3 === 1 ? c1 : c0, s < n ? 1 : 0.9); pinta((S + s) * 6 + k, cerne, 1); }
    const fita = (pts, s0, l0, l1) => { // duas camadas: a borda azul primeiro, o miolo preto por cima
      const M = pts.length - 1, E = []; for (let i = 0; i <= M; i++) { d.copy(pts[Math.min(M, i + 1)]).sub(pts[Math.max(0, i - 1)]); if (chao) lado.crossVectors(d, CIMA); else lado.crossVectors(d, o.copy(camera.position).sub(pts[i])); if (lado.lengthSq() < 1e-9) lado.set(1, 0, 0); E.push(lado.normalize().clone().multiplyScalar(l0 + (l1 - l0) * i / M)); }
      for (const [cam, k] of [[0, 1], [S, 0.5]]) for (let i = 0; i < M; i++) { let j = (cam + s0 + i) * 18; const A = pts[i], B = pts[i + 1], ea = E[i], eb = E[i + 1], poe = (v, e, z) => { P[j++] = v.x + e.x * z; P[j++] = v.y + e.y * z; P[j++] = v.z + e.z * z; }; poe(A, ea, k); poe(A, ea, -k); poe(B, eb, k); poe(B, eb, k); poe(A, ea, -k); poe(B, eb, -k); }
    };
    const quebra = (x, y, N, t, fim) => { const L = x.distanceTo(y); d.copy(y).sub(x).normalize(); if (chao) u.crossVectors(d, CIMA).normalize(); else u.crossVectors(d, Math.abs(d.y) > 0.9 ? V(1, 0, 0) : CIMA).normalize(); w.crossVectors(d, u); const a2 = u.clone(), b2 = w.clone(), z = t * Math.sqrt(L); return Array.from({ length: N + 1 }, (_, i) => { const v = x.clone().lerp(y, i / N); if (i && (i < N || !fim)) { v.addScaledVector(a2, (i % 2 ? 1 : -1) * acaso(0.35, 1) * z); if (!chao) v.addScaledVector(b2, acaso(-0.7, 0.7) * z); } return v; }); };
    const gera = () => {
      segue?.(a, b); const T0 = quebra(a, b, n, torto, true), L = a.distanceTo(b); fita(T0, 0, larg, larg * 0.28);
      for (let r = 0; r < ramos; r++) { const i = 1 + Math.floor(Math.random() * Math.max(1, n - 2)), de = T0[i], para = V().copy(b).sub(a).normalize(); p.randomDirection(); if (chao) p.y = 0; para.addScaledVector(p, 0.95).normalize(); fita(quebra(de, V().copy(de).addScaledVector(para, L * acaso(0.16, 0.36)), G, torto * 0.9, false), n + r * G, larg * 0.6, 0.004); }
      g.attributes.position.needsUpdate = true;
    };
    let rel = 0; gera(); return nasce(m, dur, (k, dt) => { rel += dt; if (rel > 0.045) { rel = 0; gera(); } m.material.opacity = k < 0.6 ? 1 : (1 - k) / 0.4; });
  }
  /** O corpo do pilar: miolo negro, duas bordas e o clarão por fora. */
  const camadas = (cores) => [[new T.MeshBasicMaterial({ vertexColors: true, fog: false }), 1, 2], [new T.MeshBasicMaterial({ color: cores[0], side: T.BackSide, fog: false }), 1.24, 1], [new T.MeshBasicMaterial({ color: cores[1], side: T.BackSide, fog: false }), 1.36, 0], [luz({ color: cores[0], side: T.BackSide, opacity: 0.4 }), 1.9, 4]].map(([mat, k, ordem]) => { const m = new T.Mesh(COLUNA, mat); m.userData.k = k; m.renderOrder = ordem; m.frustumCulled = false; return m; });
  const noite = () => new T.Mesh(TELA, new T.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, uniforms: { uK: { value: 0 } }, vertexShader: 'void main(){gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: 'uniform float uK;void main(){gl_FragColor=vec4(.016,.024,.102,uK);}' }));
  /** Contraste: a tela escurece por um instante e só o raio continua claro. Cobre a vista inteira de qualquer câmera, sem depender de onde ela está: na tela dividida, as duas metades. */
  function escurece(forca = 0.5, dur = 0.2) {
    const m = noite(); m.renderOrder = 3; m.frustumCulled = false;
    nasce(m, dur, (k) => { m.material.uniforms.uK.value = forca * (k < 0.25 ? 1 : ((1 - k) / 0.75) ** 1.5); });
  }
  const perto = (v, r) => V().copy(v).add(V().randomDirection().multiplyScalar(r)), osso = (b, n) => { const v = V(); b.osso(n, v); return v; };
  /** Do cotovelo ao punho, um pouco para fora: por cima das folhas da manopla. */
  const manopla = (b, l) => { const a = osso(b, l + 'ForeArm'), m = osso(b, l + 'Hand'), f = p.copy(m).sub(a).normalize().clone(); return [a.lerp(m, 0.25), m.addScaledVector(f, 0.12)]; };
  const PARTES = ['Head', 'Spine2', 'Spine', 'Hips', 'LeftArm', 'RightArm', 'LeftForeArm', 'RightForeArm', 'LeftLeg', 'RightLeg'];
  /** Raios curtos que correm pelo corpo de alguém. */
  const percorre = (b, cores, n, op) => { for (let i = 0; i < n; i++) { const k = PARTES[Math.floor(Math.random() * PARTES.length)], a = osso(b, k); raio(perto(a, 0.22), perto(osso(b, 'Spine2'), 0.42), { cores, larg: 0.045, dur: 0.22, torto: 0.26, ...op }); } };
  const chispa = (v, n, cores, op) => estilhaca(v, n, cores, { f: 5, g: 3, t: 0.1, d: 0.34, alonga: 2, ...op });

  return {
    raio, escurece, /** Uma peça de cada tipo que só este arquivo usa, para `prepara` (efeitos.js). */ amostraRaio: () => [noite(), ...camadas(['#fff', '#fff'])],
    /** Faísca solta: antebraços sempre que houver carga; crista e caveira quando estiver cheio. */
    faisca(b, cores, k) {
      const s = Math.random(), l = Math.random() < 0.5 ? 'Left' : 'Right'; if (k > 0.9 && s < 0.28) { const a = osso(b, 'Head').add(V(0, 0.2, 0)); raio(a, perto(a, 0.3).add(V(0, 0.16, 0)), { cores, larg: 0.032, dur: 0.13 }); return; }
      if (k > 0.9 && s < 0.5) { const a = osso(b, 'LeftArm'); raio(perto(a, 0.16), perto(a, 0.4).add(V(0, 0.12, 0)), { cores, larg: 0.036, dur: 0.14 }); return; }
      const [a, m] = manopla(b, l); raio(perto(a, 0.1), perto(m, 0.12), { cores, larg: 0.028 + 0.014 * k, dur: 0.13, torto: 0.24 }); if (Math.random() < 0.4) chispa(m, 1, cores, { f: 1.6, t: 0.06 });
    },
    /** Entrou uma carga: um raio por manopla para cada uma que ele já tem; na terceira, a crista e a ombreira também pegam. */
    eletriza(b, n, cores) {
      for (const l of ['Left', 'Right']) { const [a, m] = manopla(b, l); for (let i = 0; i < n; i++) raio(perto(a, 0.12), perto(m, 0.14), { cores, larg: 0.05, dur: 0.2 + i * 0.05 }); clarao(m, cores[0], 0.35 + n * 0.12); chispa(m, 3 + n * 2, cores); }
      if (n < 3) return; const h = osso(b, 'Head'), s = osso(b, 'LeftArm'), pe = b.raiz.position; for (let i = 0; i < 3; i++) raio(perto(h, 0.1).add(V(0, 0.2, 0)), perto(h, 0.4).add(V(0, 0.5, 0)), { cores, larg: 0.045, dur: 0.3 }); for (let i = 0; i < 3; i++) raio(perto(s, 0.15), perto(s, 0.55).add(V(0, 0.2, 0)), { cores, larg: 0.05, dur: 0.3 });
      anel(pe, cores[0], 0.4, 1.8, 0.4, { chao: true }); anel(osso(b, 'Spine2'), cores[1], 0.4, 1.3, 0.34, { fino: true });
    },
    /** A descarga da passiva: desce do céu, atravessa o ponto do golpe e corre pelo corpo. */
    trovao(b, ponto, dir, cores) { raio(V(ponto.x + acaso(-0.6, 0.6), ponto.y + 5.5, ponto.z + acaso(-0.6, 0.6)), ponto, { cores, larg: 0.17, dur: 0.26, torto: 0.2, ramos: 3 }); escurece(0.3, 0.14); percorre(b, cores, 5); clarao(ponto, cores[0], 1.5); anel(ponto, cores[1], 0.2, 1.5, 0.34); chispa(ponto, 20, [...cores, '#ffffff'], { f: 9, dir, t: 0.15, d: 0.45 }); racha(V(ponto.x, 0.02, ponto.z), 1.1, cores[0]); },
    /** Rastro da corrida e da esquiva: faíscas que ficam para trás, rente ao chão. */
    risca(b, cores, n) { for (let i = 0; i < n; i++) { const a = osso(b, ['Spine2', 'LeftFoot', 'RightFoot', 'Hips'][Math.floor(Math.random() * 4)]); chispa(a, 2, [cores[0], '#14205c', cores[1]], { f: 1.4, g: 0, d: 0.4, t: 0.12, raio: 0.25 }); if (Math.random() < 0.45) raio(perto(a, 0.2), perto(a, 0.7), { cores, larg: 0.04, dur: 0.2 }); } },
    /** Preparação da habilidade: o chão e o ar mandam raios para as manoplas; no fim eles saltam de uma para a outra. */
    carregaTrovao(lut, dur, cores) {
      const b = lut.b, o2 = new T.Group(); let solta = 0; anel(lut.p, cores[0], 2.6, 0.4, dur, { chao: true, fino: true }); anel(lut.p, cores[1], 1.7, 0.3, dur * 0.8, { chao: true, fino: true });
      nasce(o2, dur, (k, dt) => { if (!dt || !/^habilidade/.test(b.nomeAcao || '')) return; b.carga = 1.2; solta -= dt; if (solta > 0) return; solta = 0.05 - 0.02 * k; for (const l of ['Left', 'Right']) { const m = manopla(b, l)[1], a = Math.random() * 6.283, r = acaso(0.8, 1.7); raio(V(lut.p.x + Math.cos(a) * r, Math.random() < 0.6 ? 0.04 : acaso(1.8, 2.8), lut.p.z + Math.sin(a) * r), m, { cores, larg: 0.045 + 0.03 * k, dur: 0.15, ramos: 1 }); chispa(m, 2, cores, { f: 2.2 }); } if (k > 0.5) raio(manopla(b, 'Left')[1], manopla(b, 'Right')[1], { cores, larg: 0.07, dur: 0.12, torto: 0.3 }); });
    },
    /** O pilar: raio negro que sobe do punho, com galhos pelo piso em todas as direções. */
    pilar(p0, R, cores, cheio) {
      const o2 = new T.Group(), alto = 11, r0 = cheio ? 0.5 : 0.4, hulls = camadas(cores); o2.add(...hulls);
      o2.position.set(p0.x, 0, p0.z); let troca = 0; const dur = cheio ? 0.85 : 0.72; nasce(o2, dur, (k, dt) => { troca -= dt; if (troca <= 0) { troca = 0.05; o2.rotation.y = Math.random() * 6.283; o2.userData.r = acaso(0.86, 1.14); } const sobe = limita(k / 0.12), some = k < 0.55 ? 1 : ((1 - k) / 0.45) ** 1.6; for (const m of hulls) { const r = r0 * m.userData.k * o2.userData.r * (0.25 + 0.75 * some) * (m.userData.k > 1.5 ? some : 1); m.scale.set(r, alto * sobe, r); } hulls[3].material.opacity = 0.4 * some; o2.visible = k < 0.97; });
      escurece(cheio ? 0.62 : 0.52, 0.26); clarao(V(p0.x, 0.9, p0.z), cores[0], 2.6); clarao(V(p0.x, 0.5, p0.z), '#ffffff', 1.3);
      for (let i = 0; i < (cheio ? 6 : 4); i++) { const a = Math.random() * 6.283, r = acaso(0.5, 1); raio(V(p0.x + Math.cos(a) * r, alto * 0.8, p0.z + Math.sin(a) * r), V(p0.x + Math.cos(a) * r * 0.5, 0.05, p0.z + Math.sin(a) * r * 0.5), { cores, larg: 0.12, dur: acaso(0.3, 0.6), torto: 0.26, ramos: 2 }); }
      const N = cheio ? 13 : 10; for (let i = 0; i < N; i++) { const a = (i + Math.random() * 0.6) / N * 6.283, r = R * acaso(0.8, 1.15); raio(V(p0.x + Math.cos(a) * 0.3, 0.06, p0.z + Math.sin(a) * 0.3), V(p0.x + Math.cos(a) * r, 0.06, p0.z + Math.sin(a) * r), { cores, larg: 0.13, dur: acaso(0.4, 0.75), torto: 0.24, ramos: 2, chao: true }); }
      anel(p0, cores[1], 0.4, R * 1.12, 0.4, { chao: true }); anel(p0, cores[0], 0.3, R * 0.9, 0.55, { chao: true }); anel(p0, cores[0], 0.3, R * 1.4, 0.7, { chao: true, fino: true }); racha(p0, R * 0.8, cores[0]);
      pedras(V(p0.x, 0.2, p0.z), 20, ['#5d6470', '#3d424e', '#7b828e'], { f: 8, cima: 2.6, t: 0.17, d: 0.9, g: 15, raio: 0.5 }); chispa(V(p0.x, 0.5, p0.z), 34, [...cores, '#ffffff'], { f: 11, cima: 2, t: 0.18, d: 0.6, g: 6, raio: 0.5 });
    },
    /** No agarrão: a corrente passa do punho para o peito e se espalha pelo corpo dele. */
    canaliza(b, alvo, cores) { if (Math.random() < 0.55) raio(osso(b, Math.random() < 0.6 ? 'RightHand' : 'LeftHand'), perto(osso(alvo, 'Spine2'), 0.16), { cores, larg: 0.06, dur: 0.14, torto: 0.3 }); if (Math.random() < 0.6) percorre(alvo, cores, 1, { larg: 0.05, dur: 0.18 }); if (Math.random() < 0.4) chispa(osso(alvo, 'Spine2'), 2, cores); },
    /** Descarga à queima-roupa: clarão azul-preto, ondas de estática para a frente e galhos de raio. */
    queimaRoupa(v, dir, cores) { escurece(0.58, 0.26); clarao(v, cores[0], 2.2); clarao(v, '#ffffff', 1); for (let i = 0; i < 4; i++) placa(v.clone().addScaledVector(dir, 0.25 + i * 0.5), dir, cores[i % 2], 0.2, 1.5 - i * 0.22, 0.3 + i * 0.06); for (let i = 0; i < 7; i++) { p.randomDirection().multiplyScalar(0.55); const f = dir.clone().add(p).normalize(); raio(v, v.clone().addScaledVector(f, acaso(1.8, 3.2)), { cores, larg: 0.1, dur: acaso(0.2, 0.36), ramos: 2 }); } chispa(v, 26, [...cores, '#ffffff'], { f: 11, dir, t: 0.15, d: 0.4 }); },
    /** Aparo: a estática salta da manopla para quem bateu. */
    estatica(v, dir, alvo, cores) { for (let i = 0; i < 4; i++) raio(v, perto(osso(alvo, PARTES[i * 2 % PARTES.length]), 0.12), { cores, larg: 0.06, dur: 0.24, ramos: 1 }); anel(v, cores[0], 0.2, 1.8, 0.34); placa(v, dir, cores[1], 0.2, 1, 0.26); percorre(alvo, cores, 3); chispa(v, 14, [...cores, '#ffffff'], { f: 8, dir }); },
    /** O céu responde ao punho erguido. */
    raioDoCeu(v, cores) { escurece(0.4, 0.24); for (let i = 0; i < 2; i++) raio(V(v.x + acaso(-1.4, 1.4), v.y + 8, v.z + acaso(-1.4, 1.4)), v, { cores, larg: i ? 0.1 : 0.2, dur: 0.34, torto: 0.24, ramos: 4 }); clarao(v, cores[0], 1.8); clarao(v, '#ffffff', 0.8); anel(v, cores[1], 0.2, 1.7, 0.4); chispa(v, 26, [...cores, '#ffffff'], { f: 8, g: 8, t: 0.14, d: 0.7 }); anel(V(v.x, 0.05, v.z), cores[0], 0.4, 2.6, 0.5, { chao: true }); },
    /** Raio de um ponto a outro, com galhos. */
    relampago(a, b, cores) { raio(a, b, { cores, larg: 0.13, dur: 0.3, torto: 0.26, ramos: 2 }); },
    percorre,
  };
}

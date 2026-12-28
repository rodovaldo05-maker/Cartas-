// O gelo do ZERO: a lança e a trilha que ela deixa, a casca que prende o rival, o escudo de lâminas, a onda da transformação e a névoa que escorre do braço dele.
// Tudo é cristal facetado, com os quatro tons e o contorno a tinta das outras cenas (provocacoes/base.js). A cor é a do gelo, seja qual for a energia escolhida; só a volta à base usa a cor do código.
import * as T from 'three';
import { V, TAU, limita, suave, mola, sorte, peca, junta, casco, estado, cel, contorno } from './provocacoes/base.js';

const Y = V(0, 1, 0), LUME = '#8fe0ff';
export const FRIO = ['#eafaff', '#aee4f7', '#6fbfe4', '#3b7fb0']; // do claro ao fundo
const GELO = (m, n) => (n.y > 0.55 ? '#a8dcff' : n.y > 0 ? ['#79c2f8', '#62b2f2', '#92d2fd'][Math.floor(sorte(m.x * 7 + m.y * 5 + m.z * 3) * 3)] : ['#4a93de', '#3a7dcc'][Math.floor(sorte(m.y * 9 + m.x) * 2)]);
const guarda = {}, uma = (n, f) => (guarda[n] ??= f());
/** Um cristal de seis lados em pé na origem: pé estreito, corpo reto, ponta torta. */
const cristal = (r, h, s = 1) => { const P = []; for (let i = 0; i < 6; i++) { const a = (i + 0.3 * sorte(s + i)) / 6 * TAU, k = r * (0.82 + 0.3 * sorte(s * 3 + i)); P.push([Math.cos(a) * k * 0.72, -0.04, Math.sin(a) * k * 0.72], [Math.cos(a) * k, h * (0.42 + 0.2 * sorte(s * 5 + i)), Math.sin(a) * k]); } P.push([r * (sorte(s * 7) - 0.5) * 0.9, h, r * (sorte(s * 11) - 0.5) * 0.9]); return casco(P); };
/** O mesmo cristal deitado para +z, com cauda: a lança e as lâminas. */
const agulha = (r, tras, frente, s = 1, n = 6) => { const P = [[0, 0, -tras], [0, 0, frente]]; for (let i = 0; i < n; i++) { const a = (i + 0.35 * sorte(s + i)) / n * TAU, k = r * (0.8 + 0.4 * sorte(s * 3 + i)); P.push([Math.cos(a) * k, Math.sin(a) * k, (sorte(s * 5 + i) - 0.5) * r * 2.2]); } return casco(P); };

/** A lança: um fuso comprido e quatro lascas que nascem dele para trás. Aponta para +z. */
const LANCA = () => uma('lanca', () => { const L = [peca(agulha(0.15, 0.85, 1.05, 2, 7), GELO)]; for (let i = 0; i < 5; i++) { const a = i / 5 * TAU + 0.4; L.push(peca(agulha(0.055, 0.42, 0.2, i + 4, 5), GELO, { gira: [Math.sin(a) * 24, -Math.cos(a) * 24, 0], em: [Math.cos(a) * 0.15, Math.sin(a) * 0.15, -0.28] })); } return junta(L); });
/** Oito metros de chão congelado para +z: placas de beira quebrada e lascas nas duas margens. `idade`: 0 no pé, 1 no fim. */
const TRILHA = () => uma('trilha', () => {
  const L = [], N = 17, borda = (i, s) => [s * (0.36 + 0.46 * sorte(i * 3 + (s > 0 ? 1 : 2))) * (i ? i < N ? 1 : 0.3 : 0.5), (i + (i && i < N ? 0.7 * (sorte(i * 11 + s) - 0.5) : 0)) / N * 8]; let k = 0;
  for (let i = 0; i < N; i++) { const [a, b, c, d] = [borda(i, -1), borda(i, 1), borda(i + 1, 1), borda(i + 1, -1)], x = (sorte(i * 5) - 0.5) * 0.55, z = (i + 0.3 + 0.4 * sorte(i * 13)) / N * 8, idade = i / N * 0.84, placa = (l) => peca(casco(l.flatMap(([px, pz]) => [[px, 0, pz], [px * 0.96, 0.03 + 0.025 * sorte(k++), pz]])), (m, n) => (n.y > 0.5 ? ['#8accfb', '#77bff6', '#64b1ef', '#9ad6ff'][k % 4] : '#4a93de'), { idade, eixo: [x, 0, z] }), m = [x, z]; L.push(placa([a, b, m]), placa([b, c, m]), placa([c, d, m]), placa([d, a, m])); }
  for (let i = 0; i < 22; i++) { const s = i % 2 ? 1 : -1, z = 0.3 + i / 22 * 7.6, p = [s * (0.6 + 0.14 * sorte(i * 7)), 0, z]; L.push(peca(cristal(0.05 + 0.03 * sorte(i), 0.15 + 0.2 * sorte(i * 3), i), GELO, { gira: [22 * (sorte(i) - 0.2), 0, -s * (14 + 26 * sorte(i * 9))], em: p, idade: z / 8 * 0.84, eixo: p })); }
  return junta(L);
});
/** A casca que prende um corpo: cristais encostados uns nos outros, do chão ao peito, abertos em cima. Raio 1. */
const CASCA = () => uma('casca', () => { const L = []; for (let i = 0; i < 15; i++) { const v = i < 9 ? 0 : 1, a = (v ? (i - 9 + 0.5) / 6 : i / 9) * TAU + 0.3 * sorte(i), r = v ? 0.66 : 0.82, h = v ? 1.05 + 0.4 * sorte(i * 3) : 0.55 + 0.45 * sorte(i * 5), p = [Math.sin(a) * r, 0, Math.cos(a) * r]; L.push(peca(cristal(v ? 0.24 : 0.2, h, i + 2), GELO, { gira: [Math.cos(a) * (v ? 5 : 16), 0, -Math.sin(a) * (v ? 5 : 16)], em: p, idade: v * 0.3 + 0.3 * sorte(i), eixo: p })); } return junta(L); });
/** A coroa de cristais que a transformação abre no chão: raio 1, as pontas para fora. */
const COROA = () => uma('coroa', () => { const L = []; for (let i = 0; i < 26; i++) { const v = i % 2, a = i / 26 * TAU + 0.12 * sorte(i), r = v ? 0.62 : 0.94, p = [Math.sin(a) * r, 0, Math.cos(a) * r]; L.push(peca(cristal(0.055 + 0.03 * sorte(i), (v ? 0.2 : 0.3) + 0.16 * sorte(i * 3), i), GELO, { gira: [Math.cos(a) * 38, 0, -Math.sin(a) * 38], em: p, idade: v ? 0.1 : 0.5, eixo: p })); } return junta(L); });
/** O escudo: sete lâminas em leque à frente do antebraço, as do meio mais altas. Virado para +z, o meio na origem. */
const ESCUDO = () => uma('escudo', () => { const L = [[0, 0, 0.62, 0.17], [-0.24, -0.04, 0.5, 0.15], [0.24, -0.02, 0.52, 0.15], [-0.42, -0.16, 0.36, 0.12], [0.42, -0.14, 0.34, 0.12]].map(([x, y, h, r], i) => peca(cristal(r, h * 2, i + 3), GELO, { escala: [1, 1, 0.42], gira: [-4, x * 40, -x * 34], em: [x, y - h * 0.95, 0.05 - 0.34 * x * x], idade: 0.1 + 0.9 * Math.abs(x), eixo: [x * 0.4, y - h * 0.8, 0] })); return junta(L); });
const LASCA = (i) => uma('lasca' + i, () => junta(peca(cristal(0.07, 0.2 + 0.05 * i, i + 5), GELO), peca(cristal(0.05, 0.15, i + 9), GELO, { gira: [12, 0, 34], em: [0.04, 0, 0.02] }), peca(cristal(0.045, 0.13, i + 13), GELO, { gira: [-16, 0, -36], em: [-0.04, 0, 0] })));

export function criarGelo({ cena, nasce, estilhaca, pedras, clarao, racha, fx }) {
  const malha = (g, u, larg, cresce = false) => { const m = new T.Mesh(g, cel(u, { cresce })), t = new T.Mesh(g, contorno(u, larg, { cresce, cor: '#12283c' })); m.castShadow = true; m.frustumCulled = t.frustumCulled = false; m.add(t); return m; };
  const cacos = (p, n, op) => pedras(p, n, ['#c6eeff', '#93d6f4', '#7ccbf0', '#3f8cc0'], { f: 5, cima: 1.8, g: 13, t: 0.09, d: 0.7, raio: 0.25, ...op }), po = (p, n, op) => estilhaca(p, n, [FRIO[0], FRIO[1], '#ffffff'], { f: 2.4, g: 2.4, t: 0.055, d: 0.6, raio: 0.2, ...op });

  // ---------- névoa fria: véus macios, sempre de frente para a câmera. Escorre em vez de subir ----------
  const N = 130, folha = new T.PlaneGeometry(2, 2), forca = new T.InstancedBufferAttribute(new Float32Array(N), 1), giro = new T.InstancedBufferAttribute(new Float32Array(N), 1); folha.setAttribute('forca', forca); folha.setAttribute('giro', giro);
  const corpo = new T.InstancedMesh(folha, new T.ShaderMaterial({ transparent: true, depthWrite: false, vertexShader: 'attribute float forca,giro;varying vec2 vP;varying float vF,vG;void main(){vP=position.xy;vF=forca;vG=giro;float s=length(instanceMatrix[0].xyz);vec4 c=modelViewMatrix*vec4(instanceMatrix[3].xyz,1.);c.xy+=position.xy*vec2(1.35,.8)*s;gl_Position=projectionMatrix*c;}',
    fragmentShader: 'varying vec2 vP;varying float vF,vG;void main(){float a=atan(vP.y,vP.x),r=length(vP)*(1.+.13*sin(a*3.+vG)+.09*sin(a*5.-vG*1.7));float k=max(0.,1.-r);k=k*k*(3.-2.*k);gl_FragColor=vec4(mix(vec3(.55,.8,.95),vec3(.92,.98,1.),k),k*vF);if(gl_FragColor.a<.004)discard;\n#include <colorspace_fragment>\n}' }), N);
  corpo.frustumCulled = false; corpo.renderOrder = 3; corpo.userData.proprio = true; cena.add(corpo);
  const nuvens = Array.from({ length: N }, () => ({ p: V(), v: V(), vida: 0, d: 1, r: 1, a: 0, w: 0, sobe: 0, atrito: 2 })), m4 = new T.Matrix4(); let prox = 0; m4.makeScale(0, 0, 0); for (let i = 0; i < N; i++) corpo.setMatrixAt(i, m4);
  const nevoa = (p, dir, n, { f = 0.35, r = 0.1, d = 0.8, abre = 0.5, sobe = -0.25, atrito = 1.4, raio = 0.05 } = {}) => { for (let k = 0; k < n; k++) { const e = nuvens[prox = (prox + 1) % N]; e.v.randomDirection().multiplyScalar(abre).add(dir).multiplyScalar(f * (0.55 + Math.random() * 0.7)); e.p.randomDirection().multiplyScalar(raio * Math.random()).add(p); e.a = Math.random() * 6; e.w = (Math.random() - 0.5) * 2.4; e.vida = e.d = d * (0.7 + Math.random() * 0.6); e.r = r * (1.3 + Math.random() * 1.2); e.sobe = sobe; e.atrito = atrito; } };
  function passoGelo(dt) {
    let mexeu = false; nuvens.forEach((e, i) => { if (e.vida <= 0) return; mexeu = true; e.vida -= dt; e.v.multiplyScalar(Math.exp(-e.atrito * dt)); e.v.y += e.sobe * dt; e.p.addScaledVector(e.v, dt); e.p.y = Math.max(e.p.y, e.r * 0.3); e.a += e.w * dt; const k = 1 - Math.max(0, e.vida / e.d), s = e.vida <= 0 ? 0 : e.r * (0.55 + 0.75 * k); corpo.setMatrixAt(i, m4.makeScale(s, s, s).setPosition(e.p)); forca.setX(i, 0.62 * Math.min(1, k * 6) * (1 - k)); giro.setX(i, e.a); });
    if (mexeu) corpo.instanceMatrix.needsUpdate = forca.needsUpdate = giro.needsUpdate = true;
  }
  const V2 = V();
  return {
    cacosDeGelo: cacos, poDeGelo: po, nevoaFria: nevoa, passoGelo, limpaGelo() { for (const e of nuvens) e.vida = Math.min(e.vida, 0.001); passoGelo(0.01); },
    impactoDoGelo(p, dir, forte) { cacos(p, forte ? 11 : 5, { f: forte ? 7.5 : 5, dir, t: forte ? 0.11 : 0.08 }); po(p, forte ? 12 : 6, { f: forte ? 6 : 4, dir, alonga: 1.6 }); nevoa(p, dir, forte ? 3 : 1, { f: 1.6, r: forte ? 0.17 : 0.11, d: 0.5 }); },
    /** O golpe que desce no chão: placas racham e uma coroa baixa de cristais sobe em volta. */
    pancadaDeGelo(p, raio) { fx.coroaDeGelo(p, raio * 0.8, 0.5, 0.7); cacos(V(p.x, 0.12, p.z), 12, { f: 6, cima: 2.8, raio: raio * 0.3 }); },
    /** Cristais que saltam do chão em volta de `p`, de dentro para fora, e se desfazem. */
    coroaDeGelo(p, raio, fica = 0.35, alto = 1) { const u = estado(LUME, { topo: 0.9 }), m = malha(COROA(), u, 0.016, true), dur = fica + 0.45; m.position.set(p.x, 0, p.z); m.rotation.y = Math.random() * TAU; nasce(m, dur, (k) => { const t = k * dur, s = 0.5 + 0.5 * suave(t / 0.16); m.scale.set(raio * s, raio * alto, raio * s); u.uCresce.value = 1.3 * limita(t / 0.16); u.uSome.value = limita((t - fica) / 0.45); }); return m; },

    // ---------- lança e trilha ----------
    /** Rente ao chão, de `de` para `f`. `bate(p)` a cada passo: true quebra a lança ali. Devolve o registro, com `d`: quanto ela já andou. */
    lancaDeGelo(de, f, alcance, veloc, bate) {
      const u = estado(LUME, { topo: 3 }), m = malha(LANCA(), u, 0.026), dur = alcance / veloc, p = V(), S = { d: 0, feito: false }; m.quaternion.setFromUnitVectors(V(0, 0, 1), f); u.uBanho.value = 0.7; let marca = 0;
      const quebra = (forte) => { S.feito = true; m.visible = false; clarao(p, FRIO[1], forte ? 1.5 : 0.7); cacos(p, forte ? 24 : 12, { f: forte ? 8 : 4.5, dir: f, t: 0.13, cima: 2 }); po(p, 14, { f: 6, dir: f }); nevoa(p, f, forte ? 7 : 3, { f: 1.8, r: 0.24, d: 0.7 }); };
      nasce(m, dur + 0.05, (k, dt) => { if (S.feito) return; const t = k * (dur + 0.05), antes = S.d; S.d = Math.min(alcance, t * veloc); m.scale.setScalar(0.5 + 0.75 * suave(t / 0.09)); m.rotateZ(dt * 9);
        if (!dt) { p.copy(de); m.position.copy(p); return; } while (marca < S.d) { V2.copy(de).addScaledVector(f, marca).setY(0.08); cacos(V2, 2, { f: 3, cima: 2.4, t: 0.07, d: 0.5, raio: 0.35 }); if (marca % 0.9 < 0.45) nevoa(V2, Y, 1, { f: 0.5, r: 0.2, d: 0.8 }); marca += 0.45; }
        for (let d = antes; ; d = Math.min(S.d, d + 0.35)) { p.copy(de).addScaledVector(f, d); if (bate(p)) { quebra(true); return; } if (d >= S.d) break; } m.position.copy(p); if (S.d >= alcance) quebra(false); });
      return S;
    },
    /** A faixa congelada: cresce junto com a lança `S` e dura `dura` segundos. */
    trilhaDeGelo(de, f, alcance, S, dura) {
      const u = estado(LUME, { topo: 0.5 }), m = malha(TRILHA(), u, 0.014, true), total = dura + 0.7, r = { de: de.clone().setY(0), f: f.clone(), L: 0, vale: true }; m.position.set(de.x, 0.004, de.z); m.rotation.y = Math.atan2(f.x, f.z); m.scale.set(1, 1, alcance / 8); u.uBanho.value = 0.35; u.uCresce.value = 0; let bafo = 0;
      nasce(m, total, (k, dt) => { const t = k * total; r.L = Math.max(r.L, Math.min(alcance, S.d)); u.uCresce.value += (r.L / alcance * 1.02 - u.uCresce.value) * Math.min(1, dt * 24); u.uSome.value = limita((t - dura) / 0.7); r.vale = t < dura; if (dt && r.vale && (bafo -= dt) <= 0) { bafo = 0.3; nevoa(V2.copy(r.de).addScaledVector(r.f, Math.random() * r.L).setY(0.1), Y, 1, { f: 0.2, r: 0.16, d: 1 }); } }, () => { r.vale = false; });
      return r;
    },

    // ---------- quem congela ----------
    /** Fecha a casca em volta de `l` enquanto `vale()`; depois ela estoura. `deitado`: baixa, sobre o corpo no chão. */
    cascaDeGelo(l, vale, deitado = false) {
      const u = estado(LUME, { topo: 1.8 }), m = malha(CASCA(), u, 0.02, true), R = l.nat.raio * (deitado ? 1.55 : 1.02), H = deitado ? 0.46 : 1.22 * (l.b.sk.P.Head.y / 1.66), centro = (v) => { if (!deitado) return v.copy(l.p); l.b.osso('Hips', v); l.b.osso('Spine2', V2); return v.lerp(V2, 0.4).setY(0); }, onde = centro(V()); m.position.copy(onde); m.rotation.y = Math.random() * TAU; m.scale.set(R, H, R); u.uBanho.value = 0.6; let t0 = 0, foi = false; const o = nasce(m, 6, (_, dt) => {
        t0 += dt; u.uCresce.value = 1.3 * limita(t0 / 0.13); if (foi) { m.visible = false; return; } m.position.copy(centro(onde)); if (dt && Math.random() < dt * 5) nevoa(V2.copy(onde).setY(onde.y + Math.random() * H), Y, 1, { f: 0.2, r: 0.14, raio: 0.5 });
        if (!vale()) { foi = true; m.visible = false; const p = onde.clone().setY(onde.y + 0.8 * H); cacos(p, 30, { f: 6.5, raio: R * 0.9, t: 0.14, d: 0.9 }); po(p, 18, { f: 4, raio: R }); nevoa(p, Y, 5, { f: 1.2, r: 0.26, raio: R }); clarao(p, FRIO[1], 1.2); }
      }); cacos(onde.clone().setY(0.1), 10, { f: 4, cima: 3, raio: R }); racha(onde.clone().setY(0.02), R * 1.5, FRIO[2]); return o;
    },
    /** O gelo da Chave subindo pelo braço de `o`, do pulso ao ombro. `k()`: 0 a 1; negativo solta tudo. */
    geloNoBraco(o, k) {
      const b = o.b, P = [['LeftHand', null, 0], ['LeftForeArm', 'LeftHand', 0.72], ['LeftForeArm', 'LeftHand', 0.36], ['LeftForeArm', null, 0], ['LeftArm', 'LeftForeArm', 0.6], ['LeftArm', 'LeftForeArm', 0.24], ['LeftArm', null, 0], ['Spine2', 'LeftArm', 0.55]], g = new T.Group(), u = estado(LUME, { topo: 4 }), M = P.map((_, i) => { const m = malha(LASCA(i % 3), u, 0.009); m.castShadow = false; g.add(m); return m; }), a = V(), c = V(); let foi = false; const eu = nasce(g, 3, (_, dt) => {
        if (foi) { g.visible = false; return; } const q = k(); if (q < 0) { foi = true; for (const m of M) if (m.visible) cacos(m.position, 3, { f: 4, t: 0.08 }); g.visible = false; return; }
        P.forEach(([de, ate, x], i) => { const m = M[i], s = mola(limita(q * (M.length + 1.4) - i, 0, 1)); m.visible = s > 0.02; b.osso(de, a); if (ate) a.lerp(b.osso(ate, c), x); if (m.visible && !m.userData.on && dt) { m.userData.on = true; po(a, 3, { f: 1.6 }); } const w = i * 2.4 + 0.6; c.set(Math.cos(w), 0.9, Math.sin(w)).normalize(); m.position.copy(a).addScaledVector(c, 0.02); m.quaternion.setFromUnitVectors(Y, c); m.scale.setScalar(Math.max(0.001, s * (i > 5 ? 1.5 : 1.15))); });
      }); return eu;
    },

    // ---------- o corpo dele ----------
    /** A névoa que escorre dos ombros e do antebraço de gelo. Nada nos pés. */
    respiraFrio(b, dt, k = 1) {
      if (Math.random() < dt * 5 * k) { b.osso('RightForeArm', V2); V2.lerp(b.osso('RightHand', V()), Math.random()); nevoa(V2, Y, 1, { f: 0.18, r: 0.085, d: 0.9, sobe: -0.4 }); }
      if (Math.random() < dt * 2.6 * k) { b.osso(Math.random() < 0.65 ? 'RightArm' : 'LeftArm', V2); V2.y += 0.1; nevoa(V2, Y, 1, { f: 0.2, r: 0.1, d: 1, sobe: -0.3 }); }
      if (Math.random() < dt * 3 * k) { b.osso('RightHand', V2); po(V2, 1, { f: 0.5, g: 1.6, t: 0.04, d: 0.8, raio: 0.1 }); }
    },
    /** O risco que o pé dele abre no chão quando patina. */
    riscoNoGelo(p, dir, L = 0.7) { const u = estado(LUME, { topo: 0.3 }), g = uma('risco', () => junta(peca(casco([[0, 0, -0.5], [0, 0, 0.5], [0.05, 0, 0.1], [-0.05, 0, -0.1], [0, 0.03, 0]]), '#8ed3f7'))), m = malha(g, u, 0.008); m.castShadow = false; m.position.set(p.x, 0.006, p.z); m.rotation.y = Math.atan2(dir.x, dir.z); nasce(m, 0.9, (k) => { m.scale.set(1.1, 1, L * suave(k * 8)); u.uSome.value = limita((k - 0.45) / 0.55); }); },
    /** O corpo que virou Zero: a pele de cristal estoura para fora em lascas grandes, a coroa sobe no chão e o frio corre. */
    surgeOZero(b, raio) {
      const p = b.raiz.position, c = V(p.x, p.y + 1.1, p.z); clarao(c, FRIO[1], 2.1); fx.coroaDeGelo(p, raio * 0.72, 0.4); racha(V(p.x, 0.02, p.z), raio * 0.6, FRIO[2]);
      for (const [n, q] of [['Head', 3], ['LeftArm', 4], ['RightArm', 5], ['Spine1', 5], ['RightForeArm', 5], ['LeftUpLeg', 3], ['RightUpLeg', 3]]) { b.osso(n, V2); cacos(V2, q, { f: 6, t: 0.13, dir: V(V2.x - p.x, 0.3, V2.z - p.z).normalize(), d: 0.7, raio: 0.12 }); } po(c, 26, { f: 6.5, raio: 0.5, t: 0.07 }); for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; nevoa(V(p.x + Math.sin(a) * 0.5, 0.25, p.z + Math.cos(a) * 0.5), V(Math.sin(a), 0.1, Math.cos(a)), 1, { f: 4, r: 0.3, d: 0.7, atrito: 3, sobe: 0 }); }
    },
    /** De volta à base: o gelo cai em pedaços e o código corre pelo corpo. `cores`: as da energia dele. */
    desfazOZero(b, cores) { const p = b.raiz.position, c = V(p.x, p.y + 1.1, p.z); clarao(c, cores[1], 1.1); cacos(c, 22, { f: 3, raio: 0.5, cima: 0.6, t: 0.12 }); nevoa(c, Y, 4, { f: 0.8, r: 0.2, raio: 0.4 }); b.osso('LeftHand', V2); fx.centelhas(V2, 14, cores, { f: 5, t: 0.1, d: 0.35, g: 6, raio: 0.1 }); fx.centelhas(c, 16, cores, { f: 6, t: 0.09, d: 0.4, g: 5, raio: 0.45 }); },
    /** A malha do escudo, para defesas.js: mora na cena o tempo todo; `k`: 0 fechado, 1 aberto. */
    escudoDeGelo() { const u = estado(LUME, { topo: 9 }), m = malha(ESCUDO(), u, 0.016, true); m.visible = false; m.castShadow = false; cena.add(m); return { m, u, k: 0 }; },
    amostraGelo: () => { const u = estado(LUME); return [malha(LANCA(), u, 0.026), malha(ESCUDO(), u, 0.016, true), malha(TRILHA(), u, 0.014, true), malha(COROA(), u, 0.016, true), malha(CASCA(), u, 0.02, true), malha(LASCA(0), u, 0.009)]; },
  };
}

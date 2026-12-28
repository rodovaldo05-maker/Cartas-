// A fumaça e a brasa do ESPECTRO: os fiapos cinzentos que escorrem dos ombros, do pulso, do saiote e dos pés; a chama no antebraço de ferro; o corpo que se desmancha e se junta; a fenda da Travessia, que fica aberta no ar e estoura; e os fios que o Dreno Fantasma puxa.
// O cinza é o da folha dele; a brasa é da cor da energia que ele veste.
import * as T from 'three';
import { V, TAU, limita, suave, sorte } from './provocacoes/base.js';

const CIMA = V(0, 1, 0), CINZA = ['#8f8b98', '#737080', '#a5a1ac', '#5b5864'], acaso = (a, b) => a + Math.random() * (b - a);
/** De onde a fumaça sai o tempo todo: [osso, altura a mais, largura]. */
const FONTES = [['LeftArm', 0.2, 0.13], ['LeftArm', 0.08, 0.08], ['RightArm', 0.12, 0.12], ['RightForeArm', 0, 0.09], ['RightHand', 0, 0.08], ['Hips', -0.55, 0.13], ['LeftFoot', -0.02, 0.13], ['RightFoot', -0.02, 0.13]], PONTOS = 15;
/** Por onde ele se desmancha: [osso, até, raio, fiapos]. */
const CORPO = [['Head', null, 0.16, 3], ['Spine2', 'Spine', 0.24, 5], ['Hips', 'Spine', 0.22, 3], ['LeftArm', 'LeftForeArm', 0.12, 2], ['RightArm', 'RightForeArm', 0.12, 2], ['LeftForeArm', 'LeftHand', 0.1, 2], ['RightForeArm', 'RightHand', 0.1, 2], ['LeftUpLeg', 'LeftLeg', 0.14, 3], ['RightUpLeg', 'RightLeg', 0.14, 3], ['LeftLeg', 'LeftFoot', 0.1, 2], ['RightLeg', 'RightFoot', 0.1, 2]];
/** Um fiapo: fita de fumaça enrolada, gorda no meio e em ponta nos dois lados, com um tom por face. Um metro ao longo de x. */
const FIAPO = (() => {
  const A = [[-0.7, 0], [-0.5, 0.1], [-0.2, 0.2], [0.1, 0.27], [0.36, 0.22], [0.52, 0]], n = 6, P = [], C = [], a = V(), b = V(), d = V(), at = (i, j) => { const r = A[i][1] * (1 + 0.2 * Math.sin(j * 2.6 + i * 1.7)), g = j / n * TAU + i * 0.5, w = A[i][0] * 4.2; return [A[i][0], Math.cos(g) * r + 0.17 * Math.sin(w), Math.sin(g) * r * 0.8 + 0.1 * Math.cos(w * 0.8)]; };
  for (let i = 0; i < A.length - 1; i++) for (let j = 0; j < n; j++) { const q = [at(i, j), at(i + 1, j), at(i, j + 1), at(i, j + 1), at(i + 1, j), at(i + 1, j + 1)]; for (let t = 0; t < 6; t += 3) { a.set(...q[t]); b.set(...q[t + 1]).sub(a); d.set(...q[t + 2]).sub(a); const l = b.cross(d).lengthSq() > 1e-9 ? b.normalize().y : 0, x = l > 0.35 ? 1.12 : l > -0.35 ? 0.92 : 0.74; for (let k = 0; k < 3; k++) { P.push(...q[t + k]); C.push(x, x, x); } } }
  return new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(P, 3)).setAttribute('color', new T.Float32BufferAttribute(C, 3));
})();
/** A fenda: um rasgo serrilhado de um metro em z, em três folhas cruzadas, para aparecer de qualquer lado. */
const RASGO = (() => {
  const N = 22, P = [], I = [], bx = Array.from({ length: N + 1 }, (_, i) => { const u = i / N, w = Math.sin(Math.PI * Math.min(1, u * 1.02)) ** 0.55; return [u, 0.1 * (sorte(i * 7) - 0.5), w * (0.34 + 0.66 * sorte(i * 3 + 1)) * (i % 2 ? 0.62 : 1)]; });
  for (const giro of [0, TAU / 6, TAU / 3]) { const c = Math.cos(giro), s = Math.sin(giro), o = P.length / 3; bx.forEach(([u, m, w], i) => { for (const k of [1, -1]) { const y = m + k * w; P.push(y * s, y * c, u); } if (i < N) { const n = o + i * 2; I.push(n, n + 2, n + 1, n + 1, n + 2, n + 3); } }); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(I); return g;
})();

export function criarFase({ cena, camera, nasce, luz, veu, estilhaca, clarao, racha, lua, fx }) {
  const quente = () => ['#fff0d0', '#ffc65a', '#ff7a1a'].map(fx.tinta), O = V(), O2 = V(), m4 = new T.Matrix4(), q = new T.Quaternion(), giro = new T.Quaternion(), esc = V(), X = V(1), cor = new T.Color(), ZERO = new T.Matrix4().makeScale(0, 0, 0);

  // ---------- fiapos ----------
  const N = 170, corpo = new T.InstancedMesh(FIAPO, new T.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.55, depthWrite: false, fog: false }), N), beira = new T.InstancedMesh(FIAPO, new T.MeshBasicMaterial({ color: '#1d1b24', side: T.BackSide, transparent: true, opacity: 0.22, depthWrite: false, fog: false }), N), L = Array.from({ length: N }, () => ({ p: V(), v: V(), vida: 0, d: 1, r: 1, a: 0, w: 0, sobe: 0, atrito: 2, curva: 0 })); let prox = 0;
  for (const m of [corpo, beira]) { m.frustumCulled = false; for (let i = 0; i < N; i++) m.setMatrixAt(i, ZERO); cena.add(m); } for (let i = 0; i < N; i++) corpo.setColorAt(i, cor.set('#ffffff')); corpo.renderOrder = 3; beira.renderOrder = 2;
  /** Solta `n` fiapos em `p`. `dir`: para onde; `curva`: quanto o caminho se enrola. */
  function fiapos(p, n, { f = 0.8, r = 0.2, d = 0.8, raio = 0.08, dir = CIMA, abre = 0.35, sobe = 0.5, atrito = 1.8, curva = 2.4, cores = CINZA } = {}) {
    for (let k = 0; k < n; k++) { const i = prox = (prox + 1) % N, e = L[i]; e.v.randomDirection().multiplyScalar(abre).add(dir).multiplyScalar(f * acaso(0.55, 1.25)); e.p.randomDirection().multiplyScalar(raio * Math.random()).add(p); e.vida = e.d = d * acaso(0.65, 1.3); e.r = r * acaso(0.6, 1.35); e.a = Math.random() * TAU; e.w = acaso(-1.6, 1.6); e.sobe = sobe; e.atrito = atrito; e.curva = curva * acaso(-1, 1); corpo.setColorAt(i, cor.set(cores[Math.random() * cores.length | 0])); corpo.instanceColor.needsUpdate = true; }
  }
  function passoFiapos(dt) {
    let mexeu = false; L.forEach((e, i) => {
      if (e.vida <= 0) return; mexeu = true; e.vida -= dt; e.v.multiplyScalar(Math.exp(-e.atrito * dt)); e.v.y += e.sobe * dt; e.v.applyAxisAngle(CIMA, e.curva * dt); e.p.addScaledVector(e.v, dt); if (e.p.y < 0.05) e.p.y = 0.05; e.a += e.w * dt;
      const k = 1 - Math.max(0, e.vida / e.d), s = e.vida <= 0 ? 0 : e.r * Math.min(1, 0.35 + k * 4) * (1 + 0.5 * k), fino = Math.max(0, 1 - k) ** 0.7, v = e.v.length(); q.setFromUnitVectors(X, v > 0.02 ? O.copy(e.v).divideScalar(v) : CIMA).multiply(giro.setFromAxisAngle(X, e.a));
      const c = s * (1.05 + Math.min(0.75, v * 0.22)); corpo.setMatrixAt(i, m4.compose(e.p, q, esc.set(c, s * fino, s * fino))); beira.setMatrixAt(i, m4.compose(e.p, q, esc.set(s ? c + 0.03 : 0, s ? s * fino + 0.035 : 0, s ? s * fino + 0.035 : 0)));
    }); if (mexeu) corpo.instanceMatrix.needsUpdate = beira.instanceMatrix.needsUpdate = true;
  }
  // ---------- fitas ----------
  /** As fitas de fumaça de um corpo: cada uma é um rastro de pontos que nascem no osso, sobem e se enrolam, sempre de frente para a câmera. Duas camadas: a sombra e, por cima e mais estreita, o cinza claro. */
  const FITAS = new Map(), T1 = V(), T2 = V(), LADO = V();
  function fitasDe(b) {
    let F = FITAS.get(b); if (F) return F;
    const n = FONTES.length, I = []; for (let f = 0; f < n; f++) for (let i = 0; i < PONTOS - 1; i++) { const o = (f * PONTOS + i) * 2; I.push(o, o + 1, o + 2, o + 1, o + 3, o + 2); }
    const camada = (cor, op, ordem) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(n * PONTOS * 6), 3)); g.setIndex(I); const m = new T.Mesh(g, new T.MeshBasicMaterial({ color: cor, transparent: true, opacity: op, depthWrite: false, side: T.DoubleSide, fog: false })); m.frustumCulled = false; m.renderOrder = ordem; m.visible = false; cena.add(m); return m; };
    F = { b, vivo: 0, forca: 0, t: 0, solta: 0, camadas: [[camada('#3f3d48', 0.5, 2), 1, 0], [camada('#918e9b', 0.6, 3), 0.55, 0.16]], fitas: FONTES.map((_, f) => ({ s: f * 2.37, p: Array.from({ length: PONTOS }, () => ({ p: V(), a: 9 })) })) }; FITAS.set(b, F); return F;
  }
  function passoFitas(dt) {
    for (const F of FITAS.values()) {
      if (F.vivo <= 0 && F.forca <= 0) continue; F.vivo -= dt; if (F.vivo <= 0) F.forca = Math.max(0, F.forca - dt * 3); F.t += dt; F.solta += dt; const nova = F.solta > 0.065; if (nova) F.solta = 0;
      F.fitas.forEach((q, f) => {
        const [osso, y, larg] = FONTES[f], L = q.p; if (nova) L.unshift(L.pop());
        if (F.vivo > 0) { F.b.osso(osso, L[0].p); L[0].p.y = Math.max(0.06, L[0].p.y + y); L[0].a = 0; if (L[1].a > 8) for (const e of L) { e.p.copy(L[0].p); e.a = 0; } }
        for (let i = 1; i < PONTOS; i++) { const e = L[i], w = F.t * 2.6 + q.s - i * 0.62, forte = 0.25 + 1.5 * Math.min(1, e.a); e.a += dt; e.p.y += (0.62 + 0.25 * Math.sin(q.s)) * dt * (0.5 + e.a); e.p.x += Math.sin(w) * 0.42 * forte * dt; e.p.z += Math.cos(w * 0.83 + q.s) * 0.42 * forte * dt; T1.copy(e.p).sub(L[i - 1].p); const d = T1.length(); if (d > 0.11) e.p.copy(L[i - 1].p).addScaledVector(T1, 0.11 / d); } // a fita não estica: quando ele corre, ela vai atrás
        for (const [m, estreita, corta] of F.camadas) { const P = m.geometry.attributes.position; for (let i = 0; i < PONTOS; i++) { const o = (f * PONTOS + i) * 2, u = i / (PONTOS - 1), e = L[i].p; T1.copy(L[Math.min(PONTOS - 1, i + 1)].p).sub(L[Math.max(0, i - 1)].p); LADO.crossVectors(T1, T2.copy(camera.position).sub(e)); const l = LADO.length(), v = Math.max(0, (u - corta) / (1 - corta)), w = l > 1e-6 && L[i].a < 8 ? larg * estreita * F.forca * Math.sin(Math.PI * Math.min(1, v * 0.92 + 0.08)) ** 0.8 * (1 - 0.45 * u) * (0.78 + 0.32 * Math.sin(i * 1.9 + q.s + F.t * 1.3)) * (v > 0 || !corta ? 1 : 0) : 0; LADO.multiplyScalar(l > 1e-6 ? w / l : 0); P.setXYZ(o, e.x + LADO.x, e.y + LADO.y, e.z + LADO.z); P.setXYZ(o + 1, e.x - LADO.x, e.y - LADO.y, e.z - LADO.z); } P.needsUpdate = true; m.visible = F.forca > 0.01; }
      });
    }
  }
  const limpaFitas = () => { for (const F of FITAS.values()) { F.vivo = F.forca = 0; for (const q of F.fitas) for (const e of q.p) e.a = 9; for (const [m] of F.camadas) m.visible = false; } };
  const limpaFiapos = () => { for (const e of L) e.vida = Math.min(e.vida, 0.001); passoFiapos(0.01); limpaFitas(); };
  /** Passa por cada parte do corpo: `f(ponto, raio, fiapos)`. */
  const partes = (b, f) => { for (const [de, ate, r, n] of CORPO) { b.osso(de, O); if (ate) b.osso(ate, O2); else O2.copy(O).add(V(0, 0.2, 0)); f(O.clone().lerp(O2, 0.5), r, n); } };
  const NEVOA = () => ['#77747f', quente()[2]];
  const LUAS = {};

  return {
    fiapos, passoFiapos(dt) { passoFiapos(dt); passoFitas(dt); }, limpaFiapos,
    /** O arco dos golpes dele: um rasgo de fumaça com a beirada em brasa. */
    luasDaFase() { const t = fx.tinta; return (LUAS[t('#ff7a1e')] ??= [lua(2.55, 0.3, '#2c2a33', '#96929f', { dentes: 0.62, fora: t('#ffb04a') }), lua(2.2, 0.05, t('#ff5a14'), t('#fff0d0'), { dentes: 0.5 })]); },
    impactoDaFase(p, dir, forte) { const c = quente(); fiapos(p, forte ? 9 : 5, { f: forte ? 4.6 : 3.4, r: forte ? 0.24 : 0.17, d: 0.5, dir, abre: 0.6, atrito: 3.4, sobe: 0.4 }); fx.centelhas(p, forte ? 14 : 7, [...c, '#ffffff'], { f: forte ? 9 : 7, t: 0.1, dir, d: 0.34, g: 8, alonga: 1.8 }); if (forte) fx.brasas(p, 5, { f: 2.4, d: 0.8, t: 0.05 }); },
    /** O golpe que chega ao chão: a fumaça corre rente ao piso, para todos os lados. */
    sopraNoChao(p, raio) { for (let i = 0; i < 14; i++) { const a = i * 0.449 + acaso(-0.15, 0.15); fiapos(V(p.x + Math.sin(a) * 0.3, 0.12, p.z + Math.cos(a) * 0.3), 1, { f: raio * 2.6, r: 0.27, d: 0.55, raio: 0.05, dir: V(Math.sin(a), 0.06, Math.cos(a)), abre: 0.12, sobe: 0.3, atrito: 3.4 }); } fx.brasas(V(p.x, 0.15, p.z), 6, { f: 2, d: 0.7, t: 0.045 }); },
    /** O tempo todo: fitas de fumaça que sobem dos ombros, do pulso, do saiote e dos pés e se enrolam; chama e brasa no antebraço de ferro. */
    respiraFumaca(b, dt, k, fogo = 1) {
      const F = fitasDe(b); F.vivo = 0.12; F.forca += (k - F.forca) * Math.min(1, dt * 6);
      const c = quente(); if (Math.random() < dt * 15 * fogo) { b.osso('LeftForeArm', O); b.osso('LeftHand', O2); const p = O.clone().lerp(O2, acaso(0.05, 0.95)); fx.chama(p, 1, { f: 0.9, dir: CIMA, abre: 0.25, t: 0.085, d: 0.3, raio: 0.05 }); } if (Math.random() < dt * 5 * fogo) { b.osso('LeftHand', O); fx.brasas(O.clone(), 1, { f: 0.8, d: 1, t: 0.035 }); } if (Math.random() < dt * 2.2 * k) { b.osso('LeftArm', O); estilhaca(O.clone(), 1, c, { f: 0.7, g: -1.2, t: 0.04, d: 0.9, raio: 0.3 }); }
    },
    /** O corpo se desfaz em fiapos no lugar onde estava. */
    someNaFase(b) { fx.fantasma(b, NEVOA(), 0.3, 0.5); partes(b, (p, r, n) => fiapos(p, n, { f: 1.1, r: 0.22, d: 0.55, raio: r, abre: 0.9, sobe: 0.8, atrito: 2.6, curva: 5 })); b.osso('LeftForeArm', O); fx.centelhas(O.clone(), 7, quente(), { f: 3, t: 0.07, d: 0.4, g: 2, raio: 0.15 }); },
    /** E se junta outra vez: a fumaça corre para dentro dele e a brasa do braço acende. */
    voltaDaFase(b) { partes(b, (p, r, n) => { for (let i = 0; i < n; i++) { const d = V().randomDirection(); fiapos(p.clone().addScaledVector(d, 0.5), 1, { f: 2.6, r: 0.18, d: 0.26, raio: 0.02, dir: d.negate(), abre: 0.1, sobe: 0, atrito: 3.5, curva: 6 }); } }); fx.fantasma(b, NEVOA(), 0.2, 0.42); b.osso('LeftForeArm', O); const p = O.clone(), c = quente(); clarao(p, c[1], 0.7); fx.centelhas(p, 12, c, { f: 5, t: 0.08, d: 0.35, g: 6, raio: 0.12 }); b.acender(b.visual.energia, 1.1); },
    /** O golpe do outro passou por dentro dele: a silhueta fica no lugar e o braço do rival sai arrastando fumaça. */
    vazou(b, r) { fx.fantasma(b, NEVOA(), 0.36, 0.55); for (const n of ['LeftHand', 'RightHand']) { r.osso(n, O); fiapos(O.clone(), 4, { f: 0.7, r: 0.16, d: 0.6, raio: 0.1, abre: 0.6 }); } },
    /** Passa por dentro do corpo do rival: a fumaça entra pelo peito e sai toda pelas costas. */
    atravessa(b, f) { b.osso('Spine2', O); const p = O.clone(), c = quente(); fx.fantasma(b, [c[2], '#5b5864'], 0.34, 0.5); fiapos(p, 16, { f: 5.2, r: 0.26, d: 0.5, raio: 0.2, dir: f, abre: 0.4, sobe: 0.3, atrito: 3.4, curva: 3 }); fx.centelhas(p.clone().addScaledVector(f, 0.2), 14, c, { f: 7, t: 0.1, dir: f, d: 0.35, g: 5, alonga: 1.8 }); clarao(p, c[1], 0.6); },
    /** Os fios que saem das costas do rival e sobem pelo braço de ferro. `vivo()`: enquanto a mão estiver cravada. */
    drenoFantasma(o, b, vivo) {
      const n = 60, c = quente(), g = new T.InstancedMesh(new T.OctahedronGeometry(1, 0), luz({ color: '#ffffff' }), n), a = V(), z = V(), m = V(), y = V(); g.frustumCulled = false; g.renderOrder = 6; for (let i = 0; i < n; i++) g.setColorAt(i, cor.set(c[i % 4 ? 2 : 1])); let forca = 0;
      nasce(g, 1.1, (k, dt) => { forca += ((vivo() ? 1 : 0) - forca) * Math.min(1, dt * 14); o.osso('Spine1', a); b.osso('LeftHand', m); b.osso('LeftForeArm', z); z.lerp(b.osso('LeftArm', y), 0.35); const t = k * 1.1;
        for (let i = 0; i < n; i++) { const u = (t * 1.7 + i / n) % 1, fio = i % 3, w = u < 0.45 ? u / 0.45 : (u - 0.45) / 0.55; y.copy(u < 0.45 ? a : m).lerp(u < 0.45 ? m : z, suave(w)); const r = (u < 0.45 ? 0.26 * Math.sin(Math.PI * w) : 0.09) , x = u * 9 + fio * TAU / 3; y.x += Math.cos(x) * r; y.y += Math.sin(x) * r; y.z += Math.sin(x + 1) * r * 0.7; const s = 0.042 * forca * (0.5 + Math.sin(Math.PI * u)); g.setMatrixAt(i, m4.compose(y, q.identity(), esc.set(s, s * 1.8, s))); } g.instanceMatrix.needsUpdate = true;
        if (dt && forca > 0.5 && Math.random() < dt * 22) fiapos(a.clone(), 1, { f: 1.4, r: 0.15, d: 0.45, raio: 0.15, dir: m.clone().sub(a).normalize(), abre: 0.5 }); });
      o.osso('Spine2', O); clarao(O.clone(), c[1], 0.7); fx.centelhas(O.clone(), 10, c, { f: 5, t: 0.08, d: 0.35, g: 8 });
    },
    /** Travessia: o rasgo se abre de `de` a `ate` em `tempo` segundos, fica tremendo por `espera`, se fecha num fio e estoura de uma ponta à outra. */
    fendaNoAr(de, ate, tempo, espera) {
      const f = ate.clone().sub(de), C = f.length() || 1, c = quente(), o = new T.Group(), fora = new T.Mesh(RASGO, luz({ color: c[2], side: T.DoubleSide })), meio = new T.Mesh(RASGO, veu({ color: '#ffffff', side: T.DoubleSide })), dentro = new T.Mesh(RASGO, veu({ color: '#120f16', side: T.DoubleSide })), fim = tempo + espera; meio.material.color.set(c[1]); f.divideScalar(C); o.position.set(de.x, 1.22, de.z); o.rotation.y = Math.atan2(f.x, f.z); fora.renderOrder = 4; meio.renderOrder = 5; dentro.renderOrder = 6; o.add(fora, meio, dentro); let foi = false, solta = 0; const em = (u, y = 0) => V(de.x + f.x * C * u, 1.22 + y, de.z + f.z * C * u);
      nasce(o, fim + 0.24, (k, dt) => {
        const t = k * (fim + 0.24), abre = limita(t / tempo), fecha = suave((t - fim + 0.13) / 0.13), treme = 1 + 0.1 * Math.sin(t * 61) + 0.07 * Math.sin(t * 97 + 1), a = (0.12 + 0.3 * suave((t - tempo) / 0.16)) * treme * (1 - 0.86 * fecha); o.visible = t < fim; fora.scale.set(a * 1.75, a * 1.75, C * abre); meio.scale.set(a * 1.18, a * 1.18, C * abre); dentro.scale.set(a * 0.86, a * 0.86, C * abre * 0.985); dentro.position.z = C * abre * 0.0075; fora.material.opacity = 0.34 + 0.4 * fecha; meio.material.opacity = 0.95; dentro.material.opacity = 1 - fecha;
        if (dt && t < fim) for (solta += dt * (t < tempo ? 130 : 26); solta > 1; solta--) { const p = em(Math.random() * abre, acaso(-0.3, 0.3)); fiapos(p, 1, { f: t < tempo ? 1.6 : 0.6, r: 0.22, d: 0.6, raio: 0.15, dir: t < tempo ? f : CIMA, abre: 0.6 }); if (Math.random() < 0.6) fx.brasas(p, 1, { f: 0.9, d: 0.7, t: 0.045 }); }
        if (dt && t >= fim && !foi) {
          foi = true; const n = Math.max(4, Math.round(C / 0.75)); for (let i = 0; i < n; i++) { const p = em((i + 0.5) / n), lado = V(f.z, 0, -f.x); for (const s of [1, -1]) { const d = lado.clone().multiplyScalar(s).add(V(0, 0.5, 0)).normalize(); fx.chama(p, 3, { f: 5.4, dir: d, abre: 0.45, t: 0.3, d: 0.42, raio: 0.1 }); fiapos(p, 2, { f: 4.4, r: 0.36, d: 0.75, dir: d, abre: 0.6, atrito: 3, sobe: 0.9, cores: ['#3c3942', '#55525e', '#2b2930'] }); } fx.centelhas(p, 7, [...c, '#ffffff'], { f: 10, t: 0.13, d: 0.45, g: 10, alonga: 1.6, raio: 0.2 }); if (i % 2 === 0) clarao(p, c[1], 1.5); fx.brasas(p, 2, { f: 2.6, d: 1, t: 0.055 }); }
          for (let i = 0; i < n; i += 2) racha(em((i + 0.5) / n).setY(0.02), 0.95, c[2]); fx.poeira(em(0.5).setY(0), 14, 4);
        } });
    },
    /** O corpo que virou Espectro: a fumaça sobe do chão em volta dele, enrolada, e a brasa vai junto. */
    surgeOEspectro(b, raio) { const p = b.raiz.position, c = quente(); for (let i = 0; i < 34; i++) { const a = i * 2.4, r = raio * (0.2 + 0.32 * sorte(i)), y = 0.1 + 1.9 * sorte(i * 3); fiapos(V(p.x + Math.sin(a) * r, p.y + y, p.z + Math.cos(a) * r), 1, { f: 2.4, r: 0.32, d: 0.75, raio: 0.05, dir: V(Math.cos(a), 0.7, -Math.sin(a)), abre: 0.25, atrito: 1.9, sobe: 1.1, curva: 1 }); } for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; fiapos(V(p.x + Math.sin(a) * 0.4, 0.12, p.z + Math.cos(a) * 0.4), 1, { f: 4.4, r: 0.34, d: 0.55, dir: V(Math.sin(a), 0.05, Math.cos(a)), abre: 0.1, sobe: 0.2, atrito: 3.6, curva: 1 }); } clarao(V(p.x, p.y + 1.4, p.z), c[1], 1.5); fx.brasas(V(p.x, p.y + 1, p.z), 14, { f: 2.4, d: 1.1, t: 0.055 }); fx.fantasma(b, NEVOA(), 0.34, 0.5); for (const n of ['LeftArm', 'LeftForeArm', 'LeftHand']) { b.osso(n, O); fx.centelhas(O.clone(), 7, [...c, '#ffffff'], { f: 6, t: 0.1, d: 0.4, g: 6, alonga: 1.4, raio: 0.12 }); } },
    /** A fumaça perde a forma e sobe; a brasa do braço cai. */
    desfazOEspectro(b, c) { partes(b, (p, r, n) => fiapos(p, n + 1, { f: 1.3, r: 0.28, d: 0.75, raio: r, abre: 0.7, sobe: 1.4, atrito: 1.8, curva: 4 })); b.osso('LeftForeArm', O); fx.centelhas(O.clone(), 20, c, { f: 4.5, t: 0.09, d: 0.5, g: 9, raio: 0.3 }); clarao(O.clone(), c[1], 1); },
    amostraFase: () => [new T.InstancedMesh(new T.OctahedronGeometry(1, 0), luz({ color: '#ffffff' }), 1)],
  };
}

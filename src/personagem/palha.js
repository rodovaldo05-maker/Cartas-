// O que o Espantalho das Cinzas espalha: palha, penas, cordas, a foice de brasa que ele tira do nada, as balas de pesadelo e os corvos que rondam a cabeça de quem tem Pavor.
// O fogo em si (labaredas, brasas, cinza) é o de fogo.js, na cor da energia dele; aqui fica o que é sólido. A foice e os corvos são peças de verdade, com contorno a tinta.
import * as T from 'three';
import { cel, contorno, estado } from './balanca.js';
import { peca, junta, casco, chapa, ramo } from './provocacoes/base.js';

const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), TAU = Math.PI * 2, CIMA = V(0, 1, 0), limita = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), suave = (x) => { x = limita(x); return x * x * (3 - 2 * x); };
export const PALHA = ['#d9b45c', '#b98d3e', '#8f6a2c', '#f0d58c', '#6e5228'], PENA = ['#15131a', '#0d0c11', '#24212b', '#2f2a35'], LASCA = ['#4a3220', '#2b1f17', '#6b4a2c', '#ff8a2a'], CORDA = ['#b7965f', '#8f7142', '#d8bb84'];
const EIXOS = [['x', 0], ['y', 1], ['z', 2]], O = new T.Object3D(), c = new T.Color(), va = V(), vb = V(), vc = V(), vd = V(), ve = V(), M = new T.Matrix4(), N4 = new T.Matrix4(), ZERO = new T.Matrix4().makeScale(0, 0, 0), qa = new T.Quaternion();
const OSSOS = ['Head', 'Spine2', 'Spine', 'Hips', 'LeftArm', 'RightArm', 'LeftForeArm', 'RightForeArm', 'LeftHand', 'RightHand', 'LeftUpLeg', 'RightUpLeg', 'LeftLeg', 'RightLeg', 'LeftFoot', 'RightFoot'], osso = (b, n) => b.osso(n, V());

/** Fio de palha: fino, comprido e um pouco dobrado. */
const FIO = (() => { const P = [], q = [[-0.1, -1, 0], [0.1, -1, 0], [0.13, 0.1, 0.12], [-0.06, 0.1, 0.12], [0.02, 1.1, -0.05]]; for (const f of [[0, 1, 2], [0, 2, 3], [3, 2, 4]]) for (const k of f) P.push(...q[k]); return new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(P, 3)); })();
/** Pena: um losango comprido com a ponta torta. */
const PLUMA = (() => { const P = [], q = [[0, -1, 0], [0.32, -0.1, 0.1], [0.1, 1, -0.08], [-0.3, 0.05, 0.1], [0, 0, -0.04]]; for (const f of [[0, 1, 4], [1, 2, 4], [2, 3, 4], [3, 0, 4]]) for (const k of f) P.push(...q[k]); return new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(P, 3)); })();

/** A foice: cabo de madeira queimada em +y, com a mão na origem, e a lâmina curva saindo para +x, com o fio em brasa virado para a mão. `q`: troca a cor da brasa. */
const foices = new Map();
function foiceDe(q) {
  const id = q('#ff7a1e'); if (foices.has(id)) return foices.get(id); const pau = (m, n) => (n.y > 0.4 ? '#5a4231' : m.y > 0.72 ? '#33241b' : '#46331f');
  const cabo = ramo([[0.02, -0.42, 0], [0, -0.1, 0.012], [-0.02, 0.3, -0.012], [0.012, 0.72, 0.014], [0, 1.12, 0]], (t) => 0.03 + 0.008 * Math.sin(t * 9), { N: 9, lados: 5, gomo: 0.1 }), volta = (y, r = 0.043, h = 0.05, cor = '#a98955') => peca(new T.CylinderGeometry(r, r * 1.06, h, 7), cor, { em: [0, y, 0], gira: [4, 0, 6] });
  // a lâmina em três faixas, do dorso ao fio: ferro queimado, brasa e a beira quase branca
  const dorso = (t) => { const a = 1.62 - t * 1.42, r = 0.98 - 0.1 * t; return [Math.cos(a) * r + 0.06, Math.sin(a) * r * 0.62 + 0.46]; }, larg = (t) => 0.2 * Math.sin(Math.PI * (0.16 + 0.84 * (1 - t))) ** 0.75 + 0.012 * (1 - t), p = (t, k) => { const [x, y] = dorso(t), [x1, y1] = dorso(Math.min(1, t + 0.02)), [x0, y0] = dorso(Math.max(0, t - 0.02)), dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1, w = larg(t) * k * (t >= 1 ? 0 : 1); return [x + dy / L * w * -1 * -1, y - dx / L * w]; };
  const tira = (a, b, n = 11) => { const de = [], ate = []; for (let i = 0; i <= n; i++) { de.push(p(i / n, a)); ate.push(p(i / n, b)); } return [...de, ...ate.reverse()]; };
  const lam = [peca(chapa(tira(0, 0.62), 0.045, 0.01), (m, n) => (Math.abs(n.z) > 0.6 ? '#3b322e' : '#57483e')), peca(chapa(tira(0.6, 0.86), 0.03, 0), q('#ff6a14'), { aceso: 1, tom: 0.1 }), peca(chapa(tira(0.84, 1.02), 0.016, 0), q('#ffe08a'), { aceso: 1, tom: 0.06 })];
  const garras = [0.24, 0.44, 0.63].map((t, i) => { const [x, y] = dorso(t); return peca(casco([[x - 0.05, y - 0.03, 0.018], [x + 0.05, y - 0.045, 0.018], [x, y - 0.03, -0.018], [x + 0.035 - 0.02 * i, y + 0.12 - 0.015 * i, 0]]), '#2d2421'); });
  const g = junta(peca(cabo, pau), volta(-0.2), volta(-0.12, 0.042), volta(0.94, 0.05, 0.07), volta(1.03, 0.052, 0.07, '#c7a86f'), peca(casco([[-0.04, 1.02, 0.03], [0.05, 1.03, 0.03], [0.05, 1.1, 0.026], [-0.03, 1.11, 0.03], [-0.04, 1.02, -0.03], [0.05, 1.03, -0.03], [0.05, 1.1, -0.026], [-0.03, 1.11, -0.03], [-0.1, 1.07, 0], [0.0, 1.15, 0]]), '#362b26'), lam, garras);
  g.userData = { ponta: V(...p(1, 0), 0), pe: V(...p(0, 0.8), 0) }; foices.set(id, g); return g;
}
/** Como a foice cai na mão direita em T: o cabo sai pelo polegar, inclinado para fora, e o fio olha para onde a palma olha. */
const NA_MAO = (() => { const y = V(-0.84, 0.02, 0.55).normalize(), x = V(0, -1, 0).addScaledVector(y, y.y).normalize(), z = x.clone().cross(y); return new T.Matrix4().makeBasis(x, y, z).setPosition(-0.1, -0.05, 0.012); })();

/** Corvo de asa aberta: o corpo olha para +z; a asa esquerda sai em +x e gira na raiz. */
const corvo = (() => { let f; return (q) => (f ??= new Map()).get(q('#ff7a1e')) || (() => {
  const preto = (m, n) => (n.y > 0.3 ? '#2a2631' : '#121016'), corpo = junta(peca(casco([[0, 0.06, 0.16], [0.07, 0.02, 0.02], [-0.07, 0.02, 0.02], [0, 0.085, -0.02], [0, -0.06, 0.03], [0, 0.03, -0.24], [0.04, 0.0, -0.16], [-0.04, 0, -0.16]]), preto), peca(casco([[0.05, 0.07, 0.2], [-0.05, 0.07, 0.2], [0, 0.13, 0.2], [0, 0.02, 0.19], [0, 0.08, 0.27], [0, 0.08, 0.13]]), preto), peca(casco([[0.022, 0.07, 0.25], [-0.022, 0.07, 0.25], [0, 0.095, 0.25], [0, 0.045, 0.37]]), '#3a2c22'),
    peca(casco([[0.09, 0.03, -0.38], [-0.09, 0.03, -0.38], [0, 0.045, -0.2], [0, 0.015, -0.2], [0, 0.04, -0.42]]), preto), ...[1, -1].map((s) => peca(new T.OctahedronGeometry(0.02, 0), q('#ffb52e'), { em: [s * 0.044, 0.088, 0.228], aceso: 1 })));
  const asa = junta(peca(chapa([[0, -0.1], [0.02, 0.1], [0.26, 0.15], [0.56, 0.04], [0.72, -0.16], [0.56, -0.12], [0.52, -0.24], [0.4, -0.15], [0.33, -0.27], [0.23, -0.16], [0.14, -0.22]], 0.016, 0), preto, { gira: [90, 0, 0] }), peca(chapa([[0.5, 0.045], [0.56, 0.04], [0.72, -0.16], [0.66, -0.13]], 0.02, 0), q('#ff7a1e'), { gira: [90, 0, 0], aceso: 1 }));
  const r = { corpo, asa }; f.set(q('#ff7a1e'), r); return r;
})(); })();

export function criarPalha({ cena, camera, nasce, veu, luz, reserva, chapado, estilhaca, pedras, clarao, anel, racha, fogo }) {
  const solido = () => chapado({ opacity: 1, depthWrite: true }), rPalha = reserva(FIO, 300, solido()), rPena = reserva(PLUMA, 160, solido()), donos = new Map(), tinta = (h) => fogo.tinta(h);
  /** `n` fios de palha em `p`; `n` penas. */
  const palhinha = (p, n, op = {}) => rPalha.solta(p, n, op.cores || PALHA, { f: 2.6, g: 3.4, d: 0.9, t: 0.075, cima: 0.9, raio: 0.2, ...op }), penas = (p, n, op = {}) => rPena.solta(p, n, op.cores || PENA, { f: 2, g: 1.2, d: 1.2, t: 0.085, cima: 0.9, raio: 0.25, ...op });
  const desenha = (geo, u, larg) => { const m = new T.Mesh(geo, cel(u, { dupla: false })), t = new T.Mesh(geo, contorno(u, larg)); m.add(t); m.frustumCulled = t.frustumCulled = false; return m; };

  /** Bando de `n` corvos numa malha só por parte. `poe(i, p, rumo, tam, bate, tomba)`: `bate` é a fase da asa em voltas. */
  function bando(n, u = estado(tinta('#ff7a1e'), { topo: 9 })) {
    const { corpo, asa } = corvo(tinta), g = new T.Group(), faz = (geo, traco) => { const m = new T.InstancedMesh(geo, cel(u, { dupla: true }), n), t = new T.InstancedMesh(geo, contorno(u, 0.012), n); t.instanceMatrix = m.instanceMatrix; m.frustumCulled = t.frustumCulled = false; g.add(m, t); for (let i = 0; i < n; i++) m.setMatrixAt(i, ZERO); void traco; return m; }, C = faz(corpo), E = faz(asa), D = faz(asa);
    return { g, u, n, some(i) { for (const m of [C, E, D]) m.setMatrixAt(i, ZERO); }, pronto() { for (const m of [C, E, D]) m.instanceMatrix.needsUpdate = true; },
      poe(i, p, rumo, tam = 1, bate = 0, tomba = 0, mergulha = 0) {
        const b = Math.sin(bate * TAU); O.position.copy(p); O.position.y -= b * 0.05 * tam; O.rotation.set(mergulha, rumo, tomba, 'YXZ'); O.scale.setScalar(Math.max(1e-4, tam)); O.updateMatrix(); C.setMatrixAt(i, O.matrix); M.copy(O.matrix);
        for (const s of [1, -1]) { O.position.set(s * 0.045, 0.045, 0); O.rotation.set(0, 0, s * (0.12 + 0.78 * b)); O.scale.set(s, 1, 1); O.updateMatrix(); (s > 0 ? E : D).setMatrixAt(i, N4.multiplyMatrices(M, O.matrix)); }
      } };
  }

  /** Corda de `de()` a `ate()`: três fios trançados, com brasa correndo por dentro. `estica(t)`: de 0 (na mão) a 1 (chegou); `t` em segundos. Some quando `vivo()` deixa de valer. */
  function corda(de, ate, dur, estica, vivo, { larg = 0.034, onda = 0.3, brasa = true } = {}) {
    const N = 24, L = 5, g = new T.BufferGeometry(), P = new Float32Array((N + 1) * L * 3), PT = new Float32Array(P.length), C = [], I = [], tons = CORDA.map((h) => new T.Color(h)), quente = new T.Color(tinta('#ff7a1e'));
    for (let i = 0; i <= N; i++) for (let l = 0; l < L; l++) { const f = (i + l) % 4; c.copy(brasa && f === 3 && i % 3 ? quente : tons[f % 3]).multiplyScalar(l < 2 ? 1.05 : l === 2 ? 0.8 : 0.62); C.push(c.r, c.g, c.b); if (i) { const a = (i - 1) * L + l, b = (i - 1) * L + (l + 1) % L; I.push(a, b, a + L, b, b + L, a + L); } }
    const poe = (at) => { const x = new T.BufferGeometry(); x.setAttribute('position', new T.BufferAttribute(at, 3)); x.setIndex(I); return x; }, gt = poe(PT); g.copy(poe(P)); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); const m = new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide, fog: false })), t = new T.Mesh(gt, new T.MeshBasicMaterial({ color: '#0b0912', side: T.BackSide, fog: false })); m.add(t); m.frustumCulled = t.frustumCulled = false; let some = 0, tempo = 0; const eixo = V(), w1 = V(), w2 = V(), lado = V(), y = V();
    return nasce(m, dur, (k, dt) => {
      tempo += dt || 0; if (dt && !vivo()) some += dt * 5; const a = de(va), b = ate(vb), v = limita(estica(tempo)), w = Math.max(0, 1 - some), D = a.distanceTo(b) || 0.01, frouxa = onda * (1 - 0.85 * suave((tempo - 0.12) / 0.2)) * Math.min(1, D * 0.5); eixo.subVectors(b, a).divideScalar(D); w1.crossVectors(eixo, Math.abs(eixo.y) > 0.9 ? lado.set(1, 0, 0) : CIMA).normalize(); w2.crossVectors(eixo, w1); lado.copy(w1);
      for (let i = 0; i <= N; i++) { const s = i / N * v, h = Math.sin(s * Math.PI); y.copy(a).lerp(b, s).addScaledVector(lado, h * frouxa * Math.sin(s * 9 - tempo * 24)); y.y += h * frouxa * 0.6 * Math.cos(s * 7 - tempo * 19); for (let l = 0; l < L; l++) { const q = l / L * TAU + i * 0.35, r = larg * w * (1 + 0.16 * Math.sin(i * 2.1)), ca = Math.cos(q), sa = Math.sin(q), o = (i * L + l) * 3; for (const [x, n] of EIXOS) { const d = w1[x] * ca + w2[x] * sa; P[o + n] = y[x] + d * r; PT[o + n] = y[x] + d * (r + 0.013 * w); } } }
      g.attributes.position.needsUpdate = gt.attributes.position.needsUpdate = true; m.visible = w > 0.02;
    });
  }

  function doEspantalho(b) {
    let d = donos.get(b); if (d) return d; const u = estado(tinta('#ff7a1e'), { topo: 3 }), m = desenha(foiceDe(tinta), u, 0.014); m.matrixAutoUpdate = false; m.visible = false; cena.add(m); const r = bando(5); r.g.visible = false; cena.add(r.g);
    donos.set(b, d = { m, u, k: 0, cor: tinta('#ff7a1e'), roda: r, tam: [0, 0, 0, 0, 0], t: Math.random() * 9, tCinza: 0, tFuligem: 0, visto: 9 }); return d;
  }

  return {
    palhinha, penas, corda, bandoDeCorvos: bando,
    /** A cada quadro da luta: a foice na mão, a cinza da capa, os corvos sobre quem tem Pavor e a fuligem que se junta na borda da arena. */
    espanta(l, dt, g, t, vitrine) {
      const b = l.b, d = doEspantalho(b), r = l.rival, on = b.raiz.visible && g?.foice && g.acerto && t < g.acerto[1] + 0.13; d.visto = 0; d.t += dt; if (d.cor !== tinta('#ff7a1e')) { d.cor = tinta('#ff7a1e'); const f = foiceDe(tinta); d.m.geometry = d.m.children[0].geometry = f; d.u.uLume.value.set(d.cor); }
      const antes = d.k; d.k = limita(d.k + dt * (on ? 9 : -7)); d.m.visible = d.k > 0.02; const mao = b.estopa.maoEmT, P = d.m.geometry.userData;
      if (d.m.visible) {
        M.copy(mao.o.matrixWorld).multiply(mao.inv).multiply(N4.makeTranslation(mao.p.x, mao.p.y, mao.p.z)).multiply(NA_MAO); if (g?.foice) d.vira = (g.vira || 0) * Math.PI / 180; if (d.vira) M.multiply(N4.makeRotationY(d.vira)); const s = suave(d.k); d.m.matrix.copy(M).multiply(N4.makeScale(0.6 + 0.4 * s, s, 0.6 + 0.4 * s)); d.m.updateMatrixWorld(true); d.u.uBanho.value = 0.7; d.u.uSome.value = on ? 0 : 1 - d.k; const ponta = va.copy(P.ponta).applyMatrix4(d.m.matrix), pe = vb.copy(P.pe).applyMatrix4(d.m.matrix);
        if (dt) { const corta = on && t > g.acerto[0] - 0.12; if (!antes) { palhinha(pe, 6, { f: 1.4 }); fogo.chama(pe, 3, { f: 1, t: 0.12 }); } for (let i = 0; i < (corta ? 3 : 1); i++) { const x = V().lerpVectors(pe, ponta, Math.random()); if (corta && i < 2) fogo.chama(x, 1, { f: 0.9, t: 0.075, d: 0.24, raio: 0.05 }); fogo.brasas(x, corta ? 2 : 1, { f: corta ? 2 : 0.6, raio: 0.06, d: 0.7, t: 0.045 }); } if (!on) fogo.cinzas(V().lerpVectors(pe, ponta, Math.random()), 2, { f: 0.7, raio: 0.12 }); if (g?.varre && corta && t < g.acerto[1] + 0.04 && ponta.y < 0.9) { const x = ponta.clone().setY(0.06); palhinha(x, 3, { f: 2.6 }); fogo.cinzas(x, 3, { f: 1.4 }); } }
      }
      if (dt && g?.varre && !g.foice && g.acerto && t > g.acerto[0] - 0.08 && t < g.acerto[1] + 0.05) { const x = osso(b, 'RightFoot').setY(0.07); fogo.cinzas(x, 4, { f: 1.5, raio: 0.12 }); palhinha(x, 2, { f: 1.8 }); fogo.brasas(x, 2, { f: 1.4, raio: 0.1, d: 0.6 }); }
      if (dt && b.raiz.visible && !l.morto) { d.tCinza -= dt; if (d.tCinza <= 0) { d.tCinza = 0.26 + Math.random() * 0.3; b.osso('Hips', va); const f = b.raiz.rotation.y, x = (Math.random() - 0.5) * 0.7; va.x += -Math.sin(f) * 0.26 + Math.cos(f) * x; va.z += -Math.cos(f) * 0.26 - Math.sin(f) * x; va.y -= 0.2 + Math.random() * 0.5; if (Math.random() < 0.6) fogo.brasas(va, 1, { f: 0.5, raio: 0.06, d: 1.2, t: 0.038 }); else fogo.cinzas(va, 1, { f: 0.5, t: 0.05 }); if (Math.random() < 0.16) palhinha(osso(b, Math.random() < 0.5 ? 'LeftForeArm' : 'RightForeArm'), 1, { f: 0.4, d: 1.3 }); } }
      // os corvos: um por carga, em roda sobre a cabeça de quem está com medo
      const n = r && !r.fora && !r.morto && r.b.raiz.visible && !vitrine && !l.chegada ? r.pavor || 0 : 0; let algum = false; if (r) r.b.osso('Head', va);
      for (let i = 0; i < 5; i++) { d.tam[i] = limita(d.tam[i] + dt * (i < n ? 4 : -5)); if (d.tam[i] <= 0.01) { d.roda.some(i); continue; } algum = true; const a = d.t * 1.5 + i / 5 * TAU, R = 0.62 + 0.07 * Math.sin(d.t * 2 + i * 2), y = va.y + 0.62 + 0.09 * Math.sin(d.t * 2.6 + i * 1.7); d.roda.poe(i, vc.set(va.x + Math.sin(a) * R, y, va.z + Math.cos(a) * R), a + Math.PI / 2, 0.42 * suave(d.tam[i]), d.t * 2.6 + i * 0.37, -0.35); } d.roda.g.visible = algum; if (algum || d.roda.havia) d.roda.pronto(); d.roda.havia = algum;
      if (dt && n) { if (Math.random() < 0.1 * n * dt * 60 * 0.5) { const a = Math.random() * TAU; fogo.brasas(V(r.p.x + Math.sin(a) * 0.55, r.p.y + 0.2 + Math.random() * 1.5, r.p.z + Math.cos(a) * 0.55), 1, { f: 0.4, raio: 0.05, d: 0.9, t: 0.045 }); } d.tFuligem -= dt; if (n > 1 && d.tFuligem <= 0) { d.tFuligem = 0.9 / n; const a = Math.random() * TAU, R = 13.4; fogo.fumaca(V(Math.sin(a) * R, 0.3, Math.cos(a) * R), 3, { r: 0.7, d: 2.6, sobe: 0.5, f: 0.8, raio: 0.6 }); } }
    },
    passoPalha(dt) { rPalha.passo(dt); rPena.passo(dt); for (const d of donos.values()) { d.visto += dt; if (d.visto > 0.1) { d.m.visible = d.roda.g.visible = false; d.k = 0; } } },
    limpaPalha() { for (const r of [rPalha, rPena]) for (const e of r.lista) e.vida = Math.min(e.vida, 0.001); for (const d of donos.values()) { d.m.visible = d.roda.g.visible = false; d.k = 0; d.tam.fill(0); } },
    amostraPalha() { const b = bando(1); const m = desenha(foiceDe(tinta), estado('#ff7a1e'), 0.014); b.u.uBanho.value = 0.4; return [b.g, m]; },
    /** Impacto dele: palha para todo lado, lascas de madeira e a brasa que estava dentro. */
    impactoDePalha(p, dir, forte) { palhinha(p, forte ? 16 : 8, { f: forte ? 5.4 : 4, dir, firme: 0.4, d: 0.8 }); estilhaca(p, forte ? 9 : 5, LASCA, { f: forte ? 7 : 5, dir, t: 0.1, d: 0.5, g: 9 }); fogo.chama(p, forte ? 7 : 3, { f: 3.2, dir: dir.clone().multiplyScalar(0.7), t: forte ? 0.17 : 0.12, d: 0.34, atrito: 4 }); fogo.brasas(p, forte ? 9 : 5, { f: 3.6, dir, d: 0.6 }); if (forte) fogo.cinzas(p, 6, { f: 2.4 }); },
    /** Mais uma carga de Pavor: penas pretas e um estalo de brasa. */
    assombra(b, n, cheio) { const o = osso(b, 'Head').add(V(0, 0.45, 0)); penas(o, 3 + n, { f: 1.8, raio: 0.35 }); anel(o, tinta('#ff7a1e'), 0.75, 0.2, 0.28, { fino: true }); if (cheio) { clarao(o, tinta('#ffb52e'), 1); penas(o, 12, { f: 3 }); anel(V(b.raiz.position.x, 0, b.raiz.position.z), tinta('#ff7a1e'), 0.4, 1.8, 0.5, { chao: true }); } },

    // ---------- o revólver ----------
    /** Clarão do cano: uma estrela de fogo comprida para a frente, fumaça escura e o tranco no ar. */
    disparo(p, d, cheia, forte) { const T_ = (forte ? 1 : 0.72) * (1 + 0.4 * cheia), o = p.clone().addScaledVector(d, 0.12); clarao(o, tinta('#ffb52e'), 0.62 * T_); clarao(o, '#ffffff', 0.26 * T_); fogo.chama(o, forte ? 9 : 5, { f: 7 * T_, dir: d.clone().multiplyScalar(1.4), abre: 0.22, t: 0.13 * T_, d: 0.2, atrito: 7, sobe: 0.4 }); for (const s of [1, -1]) { const l = V(d.z, 0.4, -d.x).normalize().multiplyScalar(s); fogo.chama(o, 2, { f: 3.4, dir: l, abre: 0.2, t: 0.09 * T_, d: 0.14, atrito: 7, sobe: 0 }); } fogo.fumaca(o, forte ? 3 : 2, { r: 0.07, d: 0.7, f: 1.4, sobe: 0.9 }); if (cheia > 0.35) penas(o, Math.round(5 * cheia), { f: 3.4, dir: d }); },
    /** A bala: miolo quase branco, casca de fogo e um rastro preto com beira em brasa que demora a sumir. `bate(p, antes)` diz se pegou no trecho que ela acabou de andar. */
    bala(p, d, alcance, veloc, cheia, bate) {
      const g = new T.Group(), q = qa.setFromUnitVectors(CIMA, d).clone(), T_ = 1 + 0.7 * cheia, miolo = new T.Mesh(new T.OctahedronGeometry(1, 0), new T.MeshBasicMaterial({ color: tinta('#fff0b8'), fog: false })), casca = new T.Mesh(new T.OctahedronGeometry(1, 0), luz({ color: tinta('#ff7a1e'), opacity: 0.8 })), faixa = (l) => { const f = new T.PlaneGeometry(1, 1); f.translate(0, -0.5, 0); const a = new T.Mesh(f, l), b = new T.Mesh(f, l); b.rotation.y = Math.PI / 2; const o = new T.Group(); o.add(a, b); return o; }, fora = faixa(luz({ color: tinta('#ff6a14') })), dentro = faixa(veu({ color: '#14101a' })); dentro.renderOrder = 6; dentro.children.forEach((x) => (x.renderOrder = 6)); g.add(miolo, casca, fora, dentro); g.quaternion.copy(q);
      let x = 0, parou = 0; const onde = p.clone(), voo = alcance / veloc;
      return nasce(g, voo + 0.24, (k, dt) => {
        if (!parou && dt) { const a = onde.clone(); x = Math.min(alcance, x + veloc * dt); onde.copy(p).addScaledVector(d, x); if (cheia > 0.3) penas(onde, 1, { f: 0.8, raio: 0.1, d: 0.8, t: 0.06 }); fogo.brasas(onde, 1, { f: 0.7, raio: 0.06, d: 0.6, t: 0.04 }); const z = bate(onde, a); if (z) { onde.copy(z); x = Math.max(0.05, va.subVectors(z, p).dot(d)); } if (z || x >= alcance) parou = 1e-4; } else if (dt) parou += dt;
        const v = 1 - limita(parou / 0.22), L = Math.min(x, 4.2 + 2 * cheia) * (parou ? v : 1) + 0.01; g.position.copy(onde); miolo.visible = casca.visible = !parou; miolo.scale.set(0.03 * T_, 0.13 * T_, 0.03 * T_); casca.scale.set(0.07 * T_, 0.22 * T_, 0.07 * T_); fora.scale.set(0.115 * T_ * v, L, 0.115 * T_ * v); dentro.scale.set(0.05 * T_ * v, L * 0.94, 0.05 * T_ * v); fora.children[0].material.opacity = 0.85 * v; dentro.children[0].material.opacity = 0.9 * v;
      });
    },
    balaBate(p, d, cheia) { const f = d.clone().negate(); clarao(p, tinta('#ff7a1e'), 0.5 + 0.4 * cheia); penas(p, Math.round(5 + 9 * cheia), { f: 3.6, dir: f, firme: 0.3 }); estilhaca(p, 6, LASCA, { f: 6, dir: f, t: 0.09, d: 0.4 }); if (cheia > 0.5) fogo.explode(p, 0.35 + 0.45 * cheia, f, { cinza: 0 }); },

    // ---------- golpes, esquiva e agarrão ----------
    /** Detonação de Faísca: a brasa que ele escondia na palma estoura. */
    estouraFaisca(p, dir, cima, k = 1) { const f = cima ? CIMA : dir; fogo.explode(p, 0.72 * k, f, { cinza: 2 }); if (k === 1) { palhinha(p, 14, { f: 5.4, dir: f, firme: 0.45 }); anel(p, tinta('#ffb52e'), 0.15, 1.15, 0.26); } },
    ventania(p, dir) { const o = V(p.x, 0.12, p.z), tras = dir.clone().negate(); palhinha(o, 3, { f: 2.4, dir: tras, firme: 0.35, raio: 0.3 }); palhinha(V(p.x, 0.8, p.z), 1, { f: 1.4, raio: 0.35 }); fogo.cinzas(o, 2, { f: 1.2, raio: 0.3 }); if (Math.random() < 0.5) fogo.brasas(o, 1, { f: 1, raio: 0.3, d: 0.7 }); },
    /** Alguém corta os fios: o corpo inteiro vira palha no mesmo lugar e cai. */
    desfazPalha(b) { for (const n of OSSOS) { const o = osso(b, n); palhinha(o, n === 'Spine2' || n === 'Hips' ? 7 : 3, { f: 1.2, g: 7, raio: 0.12, d: 0.7 }); if (Math.random() < 0.6) fogo.cinzas(o, 2, { f: 0.9, raio: 0.12 }); } penas(osso(b, 'Spine2'), 5, { f: 1.6 }); fogo.brasas(osso(b, 'Spine2'), 8, { f: 1.4 }); },
    refazPalha(b) { const c0 = osso(b, 'Hips'), p = b.raiz.position; anel(V(p.x, 0, p.z), tinta('#ff7a1e'), 1.3, 0.3, 0.24, { chao: true }); for (const n of OSSOS) palhinha(osso(b, n), 2, { f: 2, raio: 0.1, d: 0.45 }); fogo.chama(V(p.x, 0.15, p.z), 6, { f: 1.4, dir: CIMA, abre: 0.7, t: 0.15, raio: 0.3 }); fogo.cinzas(c0, 6, { f: 1.8, raio: 0.35 }); },
    /** Laço do Corvo: um fio de cada par de dedos até os pulsos e os joelhos do rival, que passa a se mexer como quem o puxa manda. */
    fios(b, r, dur, vivo) {
      const de = (l, k) => (v) => { b.osso(l + 'Hand', v); vd.set(Math.sin(b.raiz.rotation.y), 0, Math.cos(b.raiz.rotation.y)); return v.addScaledVector(vd, 0.1 + k * 0.03).add(ve.set(0, 0.03 * k, 0)); }, no = (n) => (v) => r.osso(n, v), abre = (t) => t / 0.1;
      for (const [l, n, k] of [['Left', 'RightHand', 0], ['Right', 'LeftHand', 0], ['Left', 'RightLeg', 1], ['Right', 'LeftLeg', 1], ['Left', 'Neck', 2]]) corda(de(l, k), no(n), dur + 0.5, abre, vivo, { larg: k === 2 ? 0.04 : 0.028, onda: 0.34 }); for (const n of ['RightHand', 'LeftHand']) palhinha(osso(b, n), 4, { f: 3 });
    },

    // ---------- Colheita de Cinzas ----------
    /** A mão em brasa no alto: a cinza do chão sobe em espiral até ela. */
    ergueBrasa(l, antes) {
      const b = l.b, g = new T.Group(); let pronta = false; nasce(g, antes + 0.62, (k, dt) => {
        if (!dt || !/^habilidade/.test(l.acao || '')) return; const t = k * (antes + 0.62), m = osso(b, 'LeftHand').add(V(0, 0.1, 0)), w = limita(t / antes), p = l.p; for (let i = 0; i < 2; i++) { const a = t * 13 + i * Math.PI, y = Math.random() * m.y, R = (0.9 - 0.6 * y / m.y) * (1.1 - 0.4 * w); fogo.brasas(V(p.x + Math.sin(a) * R, y, p.z + Math.cos(a) * R), 1, { f: 0.5, g: -4, raio: 0.05, d: 0.5, t: 0.05 }); }
        fogo.chama(m, 1 + Math.round(2 * w), { f: 0.9 + 1.2 * w, dir: CIMA, abre: 0.4, t: 0.09 + 0.1 * w, d: 0.36, raio: 0.05 }); if (!pronta && w >= 1) { pronta = true; clarao(m, tinta('#ffb52e'), 1.1); anel(m, tinta('#ff7a1e'), 0.15, 0.9, 0.3); penas(m, 8, { f: 2.6 }); }
      });
    },
    /** Por onde o gato passa na Colheita: parede baixa de fogo e lascas. `k`: quanto do arco já foi. */
    ceifaFogo(p, k) { const o = V(p.x, 0.1, p.z); fogo.chama(o, 4, { f: 1.5, dir: CIMA, abre: 0.5, t: 0.24, d: 0.55, raio: 0.16 }); estilhaca(o, 2, LASCA, { f: 5, cima: 2, t: 0.11, d: 0.6, g: 11 }); fogo.brasas(o, 2, { f: 1.6, raio: 0.2 }); if (Math.floor(k * 9) !== Math.floor((k - 0.04) * 9)) { racha(V(p.x, 0, p.z), 0.6, tinta('#ff6a14')); palhinha(o, 4, { f: 3 }); } },
    /** Tudo o que ficou no chão estoura, em leque, do meio para as pontas. `k`: quanto Pavor havia. */
    colheita(o, dir, raio, R, k) {
      const em = (a) => V(o.x + Math.sin(dir + a) * raio, 0, o.z + Math.cos(dir + a) * raio), p0 = em(0); anel(p0, tinta('#ffb52e'), 0.4, R, 0.42, { chao: true }); anel(p0, tinta('#ff6a14'), 0.3, R * 0.72, 0.36, { chao: true }); fogo.explode(p0.clone().setY(0.7), 1.25 + 0.5 * k, CIMA, { cinza: 4 }); palhinha(p0.clone().setY(0.4), 26, { f: 8, cima: 2.4, raio: 0.6, d: 1.1 }); pedras(p0.clone().setY(0.2), 12, ['#3a2a1e', '#5a4028', '#241a15'], { f: 7, cima: 2.6, t: 0.13, g: 13, raio: 0.6 });
      const g = new T.Group(); let n = 0; nasce(g, 0.3, (x, dt) => { if (!dt) return; while (n < 2 && x * 0.3 > 0.04 + n * 0.06) { n++; for (const s of [1, -1]) { const p = em(s * n * 0.46).setY(0.4); if (n === 1) fogo.explode(p, 0.75 + 0.3 * k, CIMA, { cinza: 1 }); else fogo.chama(p.setY(0.1), 12, { f: 3.6, dir: CIMA, abre: 0.6, t: 0.3, d: 0.5 }); estilhaca(p, 5, LASCA, { f: 7, cima: 2.2, t: 0.12, d: 0.6, g: 11 }); } } });
      if (k > 0.15) { const m = Math.round(3 + 6 * k), B = bando(m), a0 = Array.from({ length: m }, (_, i) => i / m * TAU + Math.random()); nasce(B.g, 1.15, (x) => { const v = 1 - (1 - x) ** 2; for (let i = 0; i < m; i++) { const a = a0[i] + v * 1.7, q = 0.3 + v * (1.8 + (i % 3) * 0.7); B.poe(i, va.set(p0.x + Math.sin(a) * q, 0.5 + v * (3.6 + (i % 4) * 0.7), p0.z + Math.cos(a) * q), a + 0.9, 0.95 * suave(x / 0.12) * (1 - suave((x - 0.7) / 0.3)), x * 5 + i * 0.3, -0.3, -0.5); } B.pronto(); }); penas(p0.clone().setY(1), 16, { f: 5, cima: 2 }); } // quem estava com medo solta os corvos
    },

    // ---------- o gato ----------
    /** Três riscos de unha em brasa. */
    patada(p, d) { const l = V(d.z, 0, -d.x); for (const i of [-1, 0, 1]) { const o = p.clone().addScaledVector(l, i * 0.13); this.risco?.(o.clone().add(V(0, 0.3, 0)).addScaledVector(l, 0.16), o.clone().add(V(0, -0.3, 0)).addScaledVector(l, -0.16), tinta(i ? '#ff7a1e' : '#ffd05a'), 0.24); } fogo.chama(p, 5, { f: 3, dir: d, t: 0.13, d: 0.3 }); fogo.brasas(p, 6, { f: 3.2, dir: d, d: 0.5 }); },
    faguilha(p, n) { fogo.brasas(p, n, { f: 0.6, raio: 0.05, d: 0.8, t: 0.034 }); },
  };
}

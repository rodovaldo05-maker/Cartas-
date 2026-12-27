// Efeitos de combate em linguagem geométrica: arcos translúcidos, estilhaços triangulares, anéis poligonais.
// Laranja e dourado para golpes; ciano para energia, defesa e esquiva; amarelo-ácido fosco para o ácido do Séptico; âmbar para o vapor do Autômato; prata e carmesim para as lâminas do Laminar; pétalas carmesins e brancas para o Laminar Lord; raízes de verdade para o Cerne; magenta e violeta com ponta ciano para o Lobisomem; raio preto de borda azul-cobalto para o Trovão; névoa negra de beirada roxa para o Guerreiro das Sombras; labaredas facetadas, lava e cinzas para o Guerreiro das Chamas; areia dourada e luz turquesa para o Anúbis.
import * as T from 'three';
import { tubo } from './enfeites/formas.js';
import { criarDefesas } from './defesas.js';
import { criarRaios } from './raios.js';
import { criarCena } from './provocacoes/index.js';
import { criarSombras } from './sombras.js';
import { criarFogo } from './fogo.js';
import { criarTempo, AMBAR as HORA } from './tempo.js';
import { criarAreia } from './areia.js';
import { criarPalha } from './palha.js';
import { criarEclipse } from './eclipse.js';
import { criarTrio, TRIO } from './trio.js';

const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), amort = (k, dt) => 1 - Math.exp(-k * dt);
export const COR = { golpe: '#ff9a2e', forte: '#ffc53d', claro: '#fff1b8', energia: '#46e4ff', gelo: '#c9f6ff', poeira: '#a8957f', argila: '#e0733a', rocha: '#5d5753', acido: '#b9cc34', bile: '#e6f27c', lodo: '#66771d', vapor: '#f3e2c2', ambar: '#ffb648', brasa: '#ff8a2a', prata: '#e9edf4', carmesim: '#e0303c', sangue: '#8f1822', aco: '#7fb2ea', eter: '#a94cff', magenta: '#ff52e0', abismo: '#3b2466', nucleo: '#48e6ec', cobalto: '#2f6bff', raio: '#a9d4ff', negro: '#070b1c' };
const luz = (op) => new T.MeshBasicMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, forceSinglePass: true, blending: T.AdditiveBlending, fog: false, ...op });

const veu = (op) => luz({ blending: T.NormalBlending, ...op }); // translúcido chapado: mantém o laranja também sobre fundo claro

export function criarEfeitos(cena, camera, render) {
  const vivos = [], q = new T.Quaternion(), m4 = new T.Matrix4(), esc = V(), c = new T.Color(), Y = V(0, 1, 0);

  // ---------- estilhaços: triângulos, lascas tetraédricas de pedra e centelhas retangulares de metal ----------
  /** Reserva de `N` cacos de uma forma. `solta` joga `n` deles em `p`: `dir` puxa o leque para um lado; `alonga` estica no sentido do voo. */
  function reserva(g, N, material) {
    const malha = new T.InstancedMesh(g, material, N), lista = Array.from({ length: N }, () => ({ p: V(), v: V(), eixo: V(), vida: 0, d: 1, g: 0, t: 0, a: 0, w: 0, alonga: 1 })); malha.frustumCulled = false; malha.renderOrder = 5; m4.makeScale(0, 0, 0);
    for (let i = 0; i < N; i++) { malha.setMatrixAt(i, m4); malha.setColorAt(i, c); } cena.add(malha); let prox = 0;
    return {
      lista, get ultimo() { return lista[prox]; },
      solta(p, n, cores, { f = 4, g: gr = 7, d = 0.5, t = 0.12, dir = null, cima = 0.5, alonga = 0, raio = 0.12, firme = 0.55 } = {}) {
        for (let k = 0; k < n; k++) {
          const i = prox = (prox + 1) % N, e = lista[i]; e.v.set(Math.random() - 0.5, Math.random() - 0.5 + cima * 0.5, Math.random() - 0.5).normalize(); if (dir) e.v.lerp(dir, firme).normalize(); e.v.multiplyScalar(f * (0.35 + Math.random()));
          e.p.copy(p).add(V(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).multiplyScalar(raio * 2)); e.eixo.randomDirection(); e.a = Math.random() * 6; e.w = (Math.random() - 0.5) * 22; e.vida = e.d = d * (0.55 + Math.random() * 0.9); e.g = gr; e.t = t * (0.45 + Math.random() * 1.1); e.alonga = alonga;
          malha.setColorAt(i, c.set(cores[Math.floor(Math.random() * cores.length)])); malha.instanceColor.needsUpdate = true;
        }
      },
      passo(dt) {
        let mexeu = false;
        lista.forEach((e, i) => {
          if (e.vida <= 0) return; mexeu = true; e.vida -= dt; e.v.y -= e.g * dt; e.v.multiplyScalar(1 - 1.6 * dt); e.p.addScaledVector(e.v, dt); if (e.p.y < 0.03) { e.p.y = 0.03; e.v.multiplyScalar(0.6); e.v.y = Math.abs(e.v.y) * 0.4; e.w *= 0.7; } e.a += e.w * dt;
          const k = Math.max(0, e.vida / e.d), s = e.t * Math.min(1, k * 2.2);
          if (e.alonga) { q.setFromUnitVectors(Y, esc.copy(e.v).normalize()); esc.set(s * 0.5, s * (1 + e.alonga), 1); } else { q.setFromAxisAngle(e.eixo, e.a); esc.set(s, s * 1.5, s); }
          malha.setMatrixAt(i, m4.compose(e.p, q, esc));
        });
        if (mexeu) malha.instanceMatrix.needsUpdate = true;
      },
    };
  }
  const caco = new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute([0, 1, 0, 0.3, -0.25, 0, -0.22, -0.55, 0], 3)), chapado = (op = {}) => new T.MeshBasicMaterial({ side: T.DoubleSide, forceSinglePass: true, transparent: true, opacity: 0.95, depthWrite: false, fog: false, ...op });
  /** Sólido facetado com um tom por face, para ler o volume sem luz. */
  const facetas = (g, tons = [1.12, 0.8, 0.58]) => { if (g.index) g = g.toNonIndexed(); const P = g.attributes.position, C = new Float32Array(P.count * 3), a = V(), b = V(), d = V(); for (let i = 0; i < P.count; i += 3) { a.fromBufferAttribute(P, i); b.fromBufferAttribute(P, i + 1).sub(a); d.fromBufferAttribute(P, i + 2).sub(a); const y = b.cross(d).normalize().y, t = tons[y > 0.3 ? 0 : y > -0.4 ? 1 : 2] * (0.93 + (i % 9) * 0.018); C.fill(t, i * 3, i * 3 + 9); } g.setAttribute('color', new T.BufferAttribute(C, 3)); return g; };
  const cacos = reserva(caco, 320, chapado()), pedras = reserva(facetas(new T.TetrahedronGeometry(0.8, 0)), 110, chapado({ vertexColors: true, opacity: 1, depthWrite: true })), centelhas = reserva(new T.PlaneGeometry(0.34, 1), 90, chapado()), octas = reserva(facetas(new T.OctahedronGeometry(1, 0), [1.5, 0.95, 0.6]), 90, chapado({ vertexColors: true, opacity: 1, depthWrite: true })), estilhaca = cacos.solta;
  // pétala: concha de quatro facetas, dobrada no meio. Cai devagar e rodopia
  const PETALA = (() => { const g = new T.BufferGeometry(), q4 = [[0, -0.9, 0], [0.5, 0, 0.16], [0, 0.1, -0.08], [-0.5, 0, 0.16], [0.16, 0.95, 0.1], [-0.16, 0.95, 0.1]], F = [[0, 1, 2], [0, 2, 3], [2, 1, 4], [2, 4, 5], [2, 5, 3]], P = [], C = []; F.forEach((f, i) => { for (const k of f) { P.push(...q4[k]); const t = [1, 0.82, 1.12, 1, 0.8][i] * (k === 0 ? 0.6 : 1); C.push(t, t, t); } }); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); return g; })(), FLORAL = ['#e0303c', '#c41f2e', '#ff5a4a', '#f7e9e4', '#ffd3cb'];
  const folhas = reserva(PETALA, 240, chapado({ vertexColors: true, opacity: 1, depthWrite: true })), petalas = (p, n, op = {}) => folhas.solta(p, n, op.cores || FLORAL, { f: 2.2, g: 1.3, d: 1.2, t: 0.075, cima: 0.6, raio: 0.15, ...op });

  // ---------- vapor: flocos facetados, claros em cima e âmbar por baixo, com contorno a tinta ----------
  const NV = 150, floco = new T.IcosahedronGeometry(1, 0); { const P = floco.attributes.position, C = new Float32Array(P.count * 3), a = V(), b = V(), d = V(), claro = new T.Color('#fff6e2'), meio = new T.Color('#e9c894'), base = new T.Color('#f0a24a'); for (let i = 0; i < P.count; i++) P.setY(i, P.getY(i) * 0.84); for (let i = 0; i < P.count; i += 3) { a.fromBufferAttribute(P, i); b.fromBufferAttribute(P, i + 1).sub(a); d.fromBufferAttribute(P, i + 2).sub(a); const y = b.cross(d).normalize().y; c.copy(y > 0.25 ? claro : y > -0.35 ? meio : base); for (let k = 0; k < 3; k++) c.toArray(C, (i + k) * 3); } floco.setAttribute('color', new T.BufferAttribute(C, 3)); }
  const flocos = new T.InstancedMesh(floco, new T.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.86, fog: false }), NV), bordas = new T.InstancedMesh(floco, new T.MeshBasicMaterial({ color: '#4a3524', side: T.BackSide, transparent: true, opacity: 0.7, fog: false }), NV); flocos.frustumCulled = bordas.frustumCulled = false; flocos.renderOrder = 3; bordas.renderOrder = 2;
  const nuvens = Array.from({ length: NV }, () => ({ p: V(), v: V(), eixo: V(), vida: 0, d: 1, r: 1, a: 0, w: 0, sobe: 0, atrito: 2 })); m4.makeScale(0, 0, 0); for (let i = 0; i < NV; i++) { flocos.setMatrixAt(i, m4); bordas.setMatrixAt(i, m4); flocos.setColorAt(i, c.set('#fff')); } cena.add(flocos, bordas); let pv = 0;
  /** Solta `n` flocos em `p`, no sentido `dir`. `quente` (0 a 1) puxa a cor para o âmbar. */
  function vapor(p, dir, n, { f = 1.2, r = 0.12, d = 0.9, abre = 0.35, sobe = 0.9, atrito = 1.8, quente = 0, raio = 0.02, cor = null } = {}) {
    for (let k = 0; k < n; k++) {
      const i = pv = (pv + 1) % NV, e = nuvens[i]; e.v.randomDirection().multiplyScalar(abre).add(dir).multiplyScalar(f * (0.55 + Math.random() * 0.7)); e.p.randomDirection().multiplyScalar(raio * Math.random()).add(p); e.eixo.randomDirection(); e.a = Math.random() * 6; e.w = (Math.random() - 0.5) * 3; e.vida = e.d = d * (0.7 + Math.random() * 0.6); e.r = r * (0.6 + Math.random() * 0.8); e.sobe = sobe; e.atrito = atrito;
      if (cor) c.set(cor[Math.floor(Math.random() * cor.length)]); else c.set('#ffffff').lerp(AMBAR, quente * (0.5 + Math.random() * 0.5)); flocos.setColorAt(i, c); flocos.instanceColor.needsUpdate = true;
    }
  }
  const AMBAR = new T.Color('#ffa63c');
  function passoVapor(dt) {
    let mexeu = false;
    nuvens.forEach((e, i) => {
      if (e.vida <= 0) return; mexeu = true; e.vida -= dt; e.v.multiplyScalar(Math.exp(-e.atrito * dt)); e.v.y += e.sobe * dt; e.p.addScaledVector(e.v, dt); if (e.p.y < e.r * 0.5) { e.p.y = e.r * 0.5; e.v.y = Math.abs(e.v.y) * 0.3; } e.a += e.w * dt;
      const k = 1 - Math.max(0, e.vida / e.d), s = e.vida <= 0 ? 0 : e.r * Math.min(1, 0.35 + k * 3.2) * (k < 0.55 ? 1 + k * 0.7 : 1.385 * Math.sqrt(Math.max(0, 1 - (k - 0.55) / 0.45))); // incha, sobe e some encolhendo
      q.setFromAxisAngle(e.eixo, e.a); flocos.setMatrixAt(i, m4.compose(e.p, q, esc.setScalar(s))); bordas.setMatrixAt(i, m4.compose(e.p, q, esc.setScalar(s ? s + 0.012 : 0)));
    });
    if (mexeu) flocos.instanceMatrix.needsUpdate = bordas.instanceMatrix.needsUpdate = true;
  }

  // ---------- peças que nascem, animam e somem ----------
  /** `anda(k, dt)` recebe k de 0 a 1. */
  // O último material de cada tipo fica guardado: sem nenhum, o programa dele some da placa de vídeo e o próximo golpe trava o jogo para montar outro igual.
  const unico = (m) => [...render.properties.get(m).programs?.values() ?? []].some((p) => p.usedTimes < 2);
  const descarta = (r) => { cena.remove(r); r.traverse((o) => { if (o.material && !unico(o.material)) o.material.dispose(); if (o.isInstancedMesh) o.dispose(); if (o.userData.proprio) o.geometry.dispose(); }); };
  const nasce = (o, dur, anda, fim) => { cena.add(o); vivos.push({ o, t: 0, dur, anda, fim }); anda(0, 0); return o; };
  const HEX = new T.RingGeometry(0.86, 1, 6, 1), HEXF = new T.RingGeometry(0.95, 1, 6, 1), HEXC = new T.CircleGeometry(1, 6), OITO = new T.RingGeometry(0.8, 1, 8, 1);
  /** Põe `o` em `p` com o tamanho `t`, uns `m` metros mais perto da câmera e menor na mesma medida: na tela nada muda, mas o braço de quem bate não tapa a faísca. */
  const puxa = (o, p, t, m) => { const k = m ? 1 - m / Math.max(m * 2, p.distanceTo(camera.position)) : 1; o.position.lerpVectors(camera.position, p, k); o.scale.setScalar(t * k); };
  /** Anel de impacto poligonal, de frente para a câmera ou deitado no chão. */
  function anel(p, cor, r0, r1, dur = 0.3, { chao = false, lados = 6, fino = false, perto = 0 } = {}) {
    const m = new T.Mesh(fino ? HEXF : lados === 8 ? OITO : HEX, luz({ color: cor })); m.position.copy(p); m.renderOrder = 4; const gira = Math.random(), em = p.clone(); if (chao) { m.rotation.x = -Math.PI / 2; m.position.y = 0.05; }
    return nasce(m, dur, (k) => { const s = 1 - (1 - k) ** 3; if (perto) puxa(m, em, r0 + (r1 - r0) * s, perto); else m.scale.setScalar(r0 + (r1 - r0) * s); m.material.opacity = (1 - k) ** 1.4; if (!chao) { m.quaternion.copy(camera.quaternion); m.rotateZ(gira + k * 0.6); } else m.rotation.z = gira + k * 0.5; });
  }
  const ponta = (n, dentro) => { const s = new T.Shape(); for (let i = 0; i < n * 2; i++) { const r = i % 2 ? dentro * (0.8 + Math.random() * 0.4) : 0.62 + Math.random() * 0.38, a = i * Math.PI / n; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } return new T.ShapeGeometry(s); };
  const ESTRELAS = [ponta(7, 0.26), ponta(9, 0.3), ponta(8, 0.22)];
  /** Triângulo que abre (ou fecha) de frente para a câmera. */
  function triangulo(p, cor, r0, r1, dur, fino = false) { const m = new T.Mesh(fino ? TRIF : TRI, luz({ color: cor })), g = Math.random() * 0.6 - 0.3; m.position.copy(p); m.renderOrder = 5; nasce(m, dur, (k) => { m.quaternion.copy(camera.quaternion); m.rotateZ(g + k * 0.8); m.scale.setScalar(r0 + (r1 - r0) * (1 - (1 - k) ** 3)); m.material.opacity = (1 - k) ** 1.3; }); }
  /** Clarão em estrela no ponto do impacto. */
  function clarao(p, cor, tam, perto = 0) {
    const o = new T.Group(), gm = ESTRELAS[Math.floor(Math.random() * 3)], a = new T.Mesh(gm, luz({ color: cor })), b = new T.Mesh(gm, luz({ color: COR.claro })); b.scale.setScalar(0.6); b.rotation.z = 0.3; b.position.z = 0.02; o.add(a, b); o.position.copy(p); a.renderOrder = b.renderOrder = 6; const gira = Math.random() * 6, em = p.clone();
    nasce(o, 0.17, (k) => { o.quaternion.copy(camera.quaternion); o.rotateZ(gira); puxa(o, em, tam * (0.55 + 0.65 * Math.sqrt(k)), perto); a.material.opacity = 1 - k * k; b.material.opacity = 1 - k; });
  }

  // lua crescente para os arcos de corte: cauda transparente → frente clara. `dentes`: borda serrilhada; `fora`: cor do fio de fora
  const lua = (ang, larg, corA = '#ff7420', corB = '#ffe48c', { dentes = 0, fora = null } = {}) => { const n = 26, P = [], C = [], I = [], cauda = new T.Color(corA), frente = new T.Color(corB), fio = fora && new T.Color(fora); for (let i = 0; i <= n; i++) { const t = i / n, a = t * ang, w = larg * Math.sin(Math.PI * Math.min(1, t * 0.93 + 0.04)) ** 0.8 * (dentes && i % 2 ? 1 - dentes : 1); c.copy(cauda).lerp(frente, t ** 1.8); for (const [r, al] of [[dentes && i % 2 ? 1 + larg * dentes * 0.32 : 1, 0.95], [1 - w * 0.35, fio ? 0.95 : 0.55], [1 - w, 0.03]]) { const o = fio && al === 0.95 && r >= 1 ? fio : c; P.push(Math.cos(a) * r, 0, -Math.sin(a) * r); C.push(o.r, o.g, o.b, Math.min(1, al * 1.15) * t ** 0.75); } if (i) for (const j of [0, 1]) { const o = i * 3 + j; I.push(o - 3, o, o - 2, o, o + 1, o - 2); } } const l = new T.BufferGeometry(); l.setAttribute('position', new T.Float32BufferAttribute(P, 3)); l.setAttribute('color', new T.Float32BufferAttribute(C, 4)); l.setIndex(I); return l; };
  /** Arco de cada natureza: [lua principal, fio externo]. */
  const LUAS = {
    fogo: [lua(2.6, 0.36), lua(2.2, 0.09)], pedra: [lua(2.4, 0.52, '#5a5048', '#ff9a5c'), lua(2.1, 0.16, '#6b625c', '#d8b79c')], acido: [lua(2.8, 0.44, '#55661a', COR.bile, { dentes: 0.5 }), lua(2.4, 0.14, '#55661a', COR.bile, { dentes: 0.6 })],
    aco: [lua(2.5, 0.3, '#c8702a', '#fff0cf'), lua(2.2, 0.07, '#4f78a8', '#dcecff')], lamina: [lua(2.9, 0.17, '#a9adba', '#ffffff', { fora: COR.carmesim }), lua(2.5, 0.035, COR.sangue, COR.carmesim)], flor: [lua(2.9, 0.15, '#8f1822', '#fff1ec', { fora: '#ff4a3a' }), lua(2.5, 0.035, COR.sangue, '#ff8a76')], eter: [lua(2.75, 0.2, '#6a1fd0', '#eafdff', { dentes: 0.55, fora: COR.magenta }), lua(2.4, 0.06, '#8a2ce0', COR.nucleo, { dentes: 0.5 })], trovao: [lua(2.5, 0.36, '#0a1030', '#3f7dff', { dentes: 0.62, fora: '#cfe6ff' }), lua(2.2, 0.1, '#1a2c86', '#a9d4ff', { dentes: 0.5 })], sombra: [lua(2.7, 0.4, '#0a0714', '#3d1f78', { dentes: 0.42, fora: '#c78bff' }), lua(2.35, 0.09, '#4a1f96', '#e4d2ff', { dentes: 0.4 })], vapor: [lua(2.6, 0.34, '#d9863a', '#fff2d6'), lua(2.2, 0.09, '#b9ada0', '#fff6e2')], tempo: [lua(2.5, 0.4, '#5d5562', '#ffd98a', { fora: '#ffb23a' }), lua(2.2, 0.1, '#8f8a9c', '#ece8f0')],
    areia: [lua(2.6, 0.36, '#9a6a2e', '#ffe6a6', { dentes: 0.45, fora: '#fff3cf' }), lua(2.35, 0.07, '#178f86', '#9ffcf0')],
    palha: null, // na cor da brasa dele: `luasDePalha`; a do Arauto do Eclipse, em eclipse.js
  };
  /** O arco de fogo, um par por cor: a do lutador que está agindo. */
  const FOGOS = {}, luasDeFogo = () => { const q = fx.tinta; return (FOGOS[q('#ff7a1e')] ??= [lua(2.65, 0.46, q('#a81c06'), q('#ffc53a'), { dentes: 0.55, fora: q('#fff0b0') }), lua(2.3, 0.13, q('#ff5a14'), q('#fff0b0'), { dentes: 0.55 })]); };
  /** O arco do Espantalho: rasgado como a manga dele, escuro na cauda e em brasa na frente. */
  const BRASEIROS = {}, luasDePalha = () => { const q = fx.tinta; return (BRASEIROS[q('#ff7a1e')] ??= [lua(2.6, 0.34, q('#4a1a0c'), q('#ff9a3a'), { dentes: 0.62, fora: q('#ffe08a') }), lua(2.2, 0.08, '#1a1216', q('#ff6a14'), { dentes: 0.7 })]); };
  /** Arco que acompanha o golpe num plano inclinado em volta do lutador. Ângulos em radianos: 0 = à frente, positivo = esquerda (ou para cima, quando o plano está em pé). `dobro`: outro arco espelhado, em X. */
  function arco(lut, { incl, de, ate, raio, alto, dobro }, forte, estilo = 'fogo') {
    for (const lado of dobro ? [1, -1] : [1]) {
      const [L1, L2] = estilo === 'chamas' ? luasDeFogo() : estilo === 'palha' ? luasDePalha() : estilo === 'eclipse' ? fx.luasDoEclipse() : TRIO.has(estilo) ? fx.luasDoTrio(estilo) : LUAS[estilo], o = new T.Group(), eixo = new T.Group(), a = new T.Mesh(L1, veu({ vertexColors: true })), b = new T.Mesh(L2, veu({ vertexColors: true })), s = Math.sign(ate - de) * lado, d0 = de * lado, d1 = ate * lado; a.scale.set(1, 1, s); b.scale.set(1.16, 1, 1.16 * s); a.renderOrder = b.renderOrder = 4; eixo.add(a, b); eixo.rotation.x = incl * lado; o.add(eixo);
      const flor = estilo === 'flor', pf = V(); nasce(o, (forte ? 0.42 : 0.32) * (estilo === 'lamina' || flor ? 0.8 : 1), (k, dt) => {
        const v = 1 - (1 - Math.min(1, k * 1.7)) ** 3, x = d0 + (d1 - d0) * v; // x: onde está a frente do arco
        o.position.set(lut.p.x, lut.p.y + alto, lut.p.z); o.rotation.y = lut.dir - Math.PI / 2; a.rotation.y = x - 2.6 * s; b.rotation.y = x - 2.45 * s;
        o.scale.setScalar(raio * (forte ? 1.12 : 1) * (0.92 + 0.12 * v)); a.material.opacity = b.material.opacity = 1 - Math.max(0, (k - 0.35) / 0.65) ** 1.3;
        if (flor && dt && k < 0.55) { o.updateMatrixWorld(true); const g = x; pf.set(Math.cos(g) * 0.95, 0, -Math.sin(g) * 0.95); eixo.localToWorld(pf); petalas(pf, 2, { f: 1.5, raio: 0.12, d: 0.9 }); } // a lâmina deixa pétalas por onde passa
      });
    }
  }

  /** Flor de lótus de três voltas: abre em `abre` segundos, incha e se apaga. `deBruco`: deitada no chão, voltada para cima; senão, de frente para a câmera. */
  const PETALONA = (() => { const n = 5, P = [], C = [], borda2 = new T.Color('#ff8468'), meio = new T.Color('#d3142a'), fundo = new T.Color('#2e0510'), at = (i, s) => { const t = i / n; return [s * 0.3 * Math.sin(Math.PI * Math.min(1, t * 0.86 + 0.1)) ** 0.8 * (i === n ? 0 : 1), t, 0.34 * t * t - (s ? 0 : 0.07 * Math.sin(Math.PI * t))]; }, cor = (i, s) => new T.Color().copy(fundo).lerp(meio, Math.min(1, i / n * 1.35)).lerp(borda2, s ? 0.7 * (i / n) ** 2 : i === n ? 0.85 : 0).multiplyScalar(s ? 1 : 0.6); for (let i = 0; i < n; i++) for (const s of [-1, 1]) for (const [a, b] of [[[i, s], [i, 0]], [[i + 1, 0], [i + 1, s]]]) { const t = a[0] === i ? [[i, 0], [i, s], [i + 1, s]] : [[i, 0], [i + 1, s], [i + 1, 0]]; void b; for (const [x, y] of t) { P.push(...at(x, y)); const k = cor(x, y); C.push(k.r, k.g, k.b); } } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); return g; })();
  function corola(p, raio, abre, { deBruco }) {
    const V3 = [[10, 1, 1.2, '#cfb4b8'], [8, 0.84, 0.86, '#ffffff'], [6, 0.6, 0.42, '#fff0dc']], N = 24, m = new T.InstancedMesh(PETALONA, veu({ vertexColors: true, depthWrite: true }), N), t2 = new T.InstancedMesh(PETALONA, veu({ color: '#3a0710' }), N), dur = abre + 0.42, o = V(), eixo = new T.Object3D(), pet = new T.Object3D(); eixo.add(pet); let k0 = 0; for (const [n, , , cor] of V3) for (let i = 0; i < n; i++) m.setColorAt(k0++, c.set(cor)); m.frustumCulled = t2.frustumCulled = false; m.renderOrder = 4; t2.renderOrder = 3; const g = new T.Group(); g.add(t2, m); g.position.copy(p);
    nasce(g, dur, (k) => {
      const t = k * dur, a = 1 - (1 - limitaK(t / abre)) ** 2.2, fim = limitaK((t - abre) / 0.42), R = raio * (0.3 + 0.7 * a) * (1 + 0.45 * fim); let j = 0; if (deBruco) g.rotation.set(0, t * 0.5, 0); else { g.quaternion.copy(camera.quaternion); g.rotateX(Math.PI / 2); g.rotateY(t * 0.8); }
      V3.forEach(([n, tam, queda], v) => { for (let i = 0; i < n; i++, j++) { eixo.rotation.set(0, (i + (v % 2) * 0.5) / n * Math.PI * 2, 0); pet.rotation.set(0.12 + (queda + 0.12 * fim) * a, 0, 0); pet.scale.set(R * tam, R * tam, R * tam); pet.position.set(0, 0, R * 0.05); eixo.updateMatrixWorld(true); m.setMatrixAt(j, pet.matrixWorld); pet.scale.set(R * tam * 1.12, R * tam * 1.04, R * tam); pet.position.z -= 0.012 * R; eixo.updateMatrixWorld(true); t2.setMatrixAt(j, pet.matrixWorld); } });
      m.instanceMatrix.needsUpdate = t2.instanceMatrix.needsUpdate = true; m.material.opacity = 0.96 * (1 - fim ** 1.4); t2.material.opacity = 0.9 * (1 - fim) ** 2; void o;
    });
  }

  // ---------- rastro do punho e do pé ----------
  class Rastro {
    constructor(cor, claro, n = 16) {
      this.n = n; this.h = []; const g = this.g = new T.BufferGeometry(), I = []; g.setAttribute('position', new T.BufferAttribute(new Float32Array(n * 6), 3));
      for (let i = 1; i < n; i++) I.push(i * 2 - 2, i * 2 - 1, i * 2, i * 2, i * 2 - 1, i * 2 + 1);
      g.setAttribute('color', new T.BufferAttribute(new Float32Array(n * 8), 4)); g.setIndex(I); this.tinge(cor, claro); this.m = new T.Mesh(g, veu({ vertexColors: true })); this.m.frustumCulled = false; this.m.visible = false; this.m.renderOrder = 4; cena.add(this.m);
    }
    /** Da cauda (`cor`) à frente (`claro`). */
    tinge(cor, claro) { const n = this.n, C = this.g.attributes.color, a = new T.Color(cor), b = new T.Color(claro); for (let i = 0; i < n; i++) { const t = 1 - i / (n - 1); c.copy(a).lerp(b, t ** 3); C.array.set([c.r, c.g, c.b, t ** 1.4 * 0.12, c.r, c.g, c.b, t ** 1.2 * 0.8], i * 8); } C.needsUpdate = true; }
    /** Recebe o trecho [a, b] do membro ou null para apagar. */
    passo(par) {
      const h = this.h; if (par) { if (h.length) h.unshift([h[0][0].clone().lerp(par[0], 0.5), h[0][1].clone().lerp(par[1], 0.5)]); h.unshift(par); } else h.splice(-2); h.length = Math.min(h.length, this.n); this.m.visible = h.length > 2; if (!this.m.visible) return;
      const P = this.g.attributes.position; for (let i = 0; i < this.n; i++) { const [a, b] = h[Math.min(i, h.length - 1)], k = Math.max(0, 1 - i / (h.length - 1)) ** 0.6; P.setXYZ(i * 2, b.x + (a.x - b.x) * k, b.y + (a.y - b.y) * k, b.z + (a.z - b.z) * k); P.setXYZ(i * 2 + 1, b.x, b.y, b.z); } P.needsUpdate = true;
    }
  }

  // ---------- Raízes Vivas: uma fileira de raízes que rompem o chão, arqueiam para a frente e voltam para a terra ----------
  const RAIZ = (() => {
    const partes = [ // [caminho, grossuras, tom]
      [[V(0, -0.5, -0.3), V(0, 0.2, -0.2), V(0.05, 0.85, 0.02), V(-0.02, 1.28, 0.42), V(0.03, 1.2, 0.86)], [0.21, 0.19, 0.14, 0.085, 0.008], '#5d4637'],
      [[V(0.1, -0.4, 0), V(0.3, 0.18, 0.06), V(0.42, 0.52, 0.28), V(0.36, 0.62, 0.62)], [0.13, 0.11, 0.07, 0.006], '#4c392e'],
      [[V(-0.1, -0.4, -0.05), V(-0.3, 0.24, -0.1), V(-0.44, 0.66, 0.06), V(-0.5, 0.86, 0.38)], [0.12, 0.1, 0.065, 0.006], '#513c30'],
      [[V(0.03, 0.8, 0.02), V(0.17, 1.02, 0), V(0.22, 1.3, 0.1)], [0.06, 0.045, 0.005], '#6a5140'],
    ], P = [], N = [], C = [], F = []; let a = V(), b = V(), d = V();
    for (const [pts, r, cor] of partes) { const g = tubo(pts, r, { liso: 2 }), p = g.attributes.position; for (let i = 0; i < p.count; i += 3) { a.fromBufferAttribute(p, i); b.fromBufferAttribute(p, i + 1).sub(a); d.fromBufferAttribute(p, i + 2).sub(a); b.cross(d).normalize(); c.set(cor).multiplyScalar((b.y > 0.3 ? 1.35 : b.y > -0.4 ? 1 : 0.7) * (0.9 + (i * 7 % 5) * 0.05)); for (let k = 0; k < 3; k++) { P.push(p.getX(i + k), p.getY(i + k), p.getZ(i + k)); N.push(b.x, b.y, b.z); C.push(c.r, c.g, c.b); } } }
    for (const [x, y, z, l] of [[0.22, 1.3, 0.1, 1], [0.2, 1.2, 0.06, -1], [-0.02, 1.28, 0.42, 1]]) for (const [k, cor] of [[0, '#8fbf4f'], [1, '#6f9a45']]) { P.push(x, y, z, x + l * 0.09, y + 0.12, z + (k ? 0.07 : -0.05), x + l * 0.2, y + 0.16, z + 0.03); N.push(0, 1, 0, 0, 1, 0, 0, 1, 0); c.set(cor); for (let i = 0; i < 3; i++) C.push(c.r, c.g, c.b); } // folhinhas
    const pele = new T.BufferGeometry(); for (const [n, v] of [['position', P], ['normal', N], ['color', C]]) pele.setAttribute(n, new T.Float32BufferAttribute(v, 3));
    for (const [pts, r] of partes.slice(0, 3)) { const lado = (k) => pts.map((p, i) => p.clone().add(V(k * r[i] * 0.62, r[i] * (i > 1 ? 0.62 : 0.1), i > 1 ? -r[i] * 0.3 : r[i] * 0.85))), p = tubo(lado(0.4), r.map((x) => x * 0.24), { liso: 2, n: 4 }).attributes.position; for (let i = 0; i < p.count; i++) F.push(p.getX(i), p.getY(i), p.getZ(i)); } // a seiva acesa numa fenda da casca
    const seiva = new T.BufferGeometry(); seiva.setAttribute('position', new T.Float32BufferAttribute(F, 3)); return { pele, seiva };
  })();
  let borda = 16; // até onde vai o chão da arena
  const TINTA = new T.MeshBasicMaterial({ color: '#0c0e18', side: T.BackSide, fog: false });
  /** `cor`: a da seiva. `aoPassar(origem, sentido, frente)` recebe a distância já percorrida e devolve true quando não há mais nada a atingir. */
  function raizes(de, dir, cor, aoPassar) {
    const VEL = 19, PASSO = 0.7, o = new T.Group(), base = Math.atan2(dir.x, dir.z), l = [], trilha = [], ind = []; o.position.copy(de).setY(0); o.rotation.y = base;
    for (let i = 1; i < 16; i++) { const z = i * PASSO, x = (i % 2 ? 1 : -1) * (0.08 + Math.random() * 0.24), wx = de.x + Math.sin(base) * z, wz = de.z + Math.cos(base) * z; if (i > 1 && Math.hypot(wx, wz) > borda) break; l.push({ x, z, s: 0.62 + Math.min(1, i / 5) * 0.42 + Math.random() * 0.2, g: (Math.random() - 0.5) * 1.3 + (i % 2 ? 0.35 : -0.35), t: z / VEL, i: 0.34 + Math.random() * 0.12, e: i % 2 ? 1 : -1 }); const w = 0.12 + Math.random() * 0.16, n = trilha.length / 3; trilha.push(x - w, 0, z, x + w, 0, z); if (n) ind.push(n - 2, n, n - 1, n - 1, n, n + 1); }
    const fim = l.at(-1), alcance = fim.z + 0.4, dur = fim.t + 0.95, junta = (g, m) => { const k = new T.InstancedMesh(g, m, l.length); k.frustumCulled = false; return k; };
    const pele = junta(RAIZ.pele, new T.MeshToonMaterial({ vertexColors: true, emissive: '#2a1608', emissiveIntensity: 0.5, side: T.DoubleSide })), traco = junta(RAIZ.pele, TINTA.clone()), seiva = junta(RAIZ.seiva, new T.MeshBasicMaterial({ color: cor, fog: false, transparent: true })); pele.castShadow = true;
    const gt = new T.BufferGeometry(); gt.setAttribute('position', new T.Float32BufferAttribute(trilha, 3)); gt.setIndex(ind); const sulco = new T.Mesh(gt, veu({ color: '#2a1c16' })), veia = new T.Mesh(gt, luz({ color: cor })); sulco.position.y = 0.03; veia.position.y = 0.045; veia.scale.x = 0.5; sulco.renderOrder = 2; veia.renderOrder = 3; o.add(pele, traco, seiva, sulco, veia);
    let feito = false, solta = 0; nasce(o, dur, (k) => {
      const t = k * dur, frente = t * VEL;
      l.forEach((r, i) => {
        const x = t - r.t, sobe = x <= 0 ? 0 : Math.min(1, x / 0.1), mola = x > 0.1 && x < 0.34 ? Math.sin((x - 0.1) / 0.24 * Math.PI) * 0.1 : 0, desce = limitaK((x - r.i) / 0.36) ** 2, h = r.s * (sobe + mola) * (1 - desce), v = x <= 0 || desce >= 1 ? 0 : r.s;
        q.setFromAxisAngle(Y, r.g + (1 - sobe) * r.e * 1.2 + desce * r.e * 0.8); const p = V(r.x, -0.55 * r.s * desce, r.z); pele.setMatrixAt(i, m4.compose(p, q, esc.set(v, h, v))); seiva.setMatrixAt(i, m4); traco.setMatrixAt(i, m4.compose(p.setY(p.y - 0.02), q, esc.set(v * 1.07, h * 1.03, v * 1.07)));
        if (x > 0 && !r.saiu) { r.saiu = true; const w = V(de.x + Math.sin(base) * r.z, 0.2, de.z + Math.cos(base) * r.z); estilhaca(w, 4, [COR.golpe, COR.forte, COR.claro], { f: 4.5, cima: 2, t: 0.13, d: 0.45 }); pedras.solta(w, 1, ['#6a5140', '#8a6a4c'], { f: 3.4, cima: 2.6, t: 0.09, d: 0.7 }); if (i % 3 === 0) estilhaca(w.setY(0.9), 2, ['#8fbf4f', '#6f9a45'], { f: 2, cima: 1.6, t: 0.1, d: 1.1, g: 2.2 }); }
      }); pele.instanceMatrix.needsUpdate = traco.instanceMatrix.needsUpdate = seiva.instanceMatrix.needsUpdate = true;
      const n = Math.max(0, Math.min(l.length - 1, Math.floor(Math.min(frente, alcance) / PASSO) - 1)) * 6; sulco.geometry.setDrawRange(0, n); const some = 1 - limitaK((t - fim.t - 0.35) / 0.6); sulco.material.opacity = 0.75 * some; veia.material.opacity = 0.75 * some; seiva.material.opacity = 0.5 + 0.5 * some;
      if (!feito && k > 0) feito = aoPassar(de, dir, frente);
    });
  }

  // ---------- Impacto Terrestre: onda de choque em cone, com rachaduras em brasa e espinhos de pedra que se erguem do chão ----------
  const LAJE = new T.CylinderGeometry(0.1, 0.6, 1, 5, 1).toNonIndexed(); LAJE.computeVertexNormals();
  const RADIAL = V(), LADO = V(), q2 = new T.Quaternion();
  /** `cone` = { alcance, abertura } (meia abertura em radianos). `aoPassar(frente)` recebe a distância já percorrida e devolve true quando não há mais nada a atingir. */
  function terremoto(de, dir, cone, aoPassar) {
    const { alcance, abertura } = cone, base = Math.atan2(dir.x, dir.z), o = new T.Group(), VEL = 13, dur = 1.25; o.position.copy(de).setY(0); o.rotation.y = base;
    const lajes = []; for (let d = 1, i = 0; d < alcance; d += 0.78, i++) { const n = 2 + Math.round(d * abertura * 2 / 1.05); for (let k = 0; k < n; k++) { const a = ((k + 0.5) / n * 2 - 1) * abertura + (Math.random() - 0.5) * 0.12, r = d + (Math.random() - 0.5) * 0.4, s = 0.3 + Math.random() * 0.2 + r / alcance * 0.2; lajes.push({ a, r, s, h: s * (1.5 + Math.random() * 1.1), g: Math.random() * 6, t: r / VEL, i: 0.35 + Math.random() * 0.4 }); } }
    const pedra = new T.InstancedMesh(LAJE, new T.MeshToonMaterial({ color: '#7d7c84', emissive: '#4a2210', emissiveIntensity: 0.12 }), lajes.length), traco = new T.InstancedMesh(LAJE, TINTA.clone(), lajes.length); pedra.frustumCulled = traco.frustumCulled = false; pedra.castShadow = true;
    // rachaduras: raios em zigue-zague que abrem do ponto do soco
    const P = [], I = []; for (let k = 0; k < 9; k++) { const a0 = (k / 8 * 2 - 1) * abertura * 0.95; let a = a0, r = 0.1; for (let j = 0; j < 9 && r < alcance; j++) { const l = 0.17 * (1 - r / alcance) + 0.03, n = P.length / 3; P.push(Math.sin(a) * r - Math.cos(a) * l, 0, Math.cos(a) * r + Math.sin(a) * l, Math.sin(a) * r + Math.cos(a) * l, 0, Math.cos(a) * r - Math.sin(a) * l); if (j) I.push(n - 2, n - 1, n, n, n - 1, n + 1); r += alcance / 8.5; a = a0 + (Math.random() - 0.5) * 0.17; } }
    const gr = new T.BufferGeometry(); gr.setAttribute('position', new T.Float32BufferAttribute(P, 3)); gr.setIndex(I); const racha = new T.Mesh(gr, veu({ color: COR.golpe })), brasa = new T.Mesh(gr, luz({ color: '#ff7a2a' })); racha.position.y = 0.035; brasa.position.y = 0.045; brasa.scale.setScalar(0.97); racha.renderOrder = 2; brasa.renderOrder = 3;
    // frentes da onda: arcos poligonais no chão
    const setor = (dentro) => new T.RingGeometry(dentro, 1, 7, 1, Math.PI / 2 - abertura, abertura * 2).rotateX(-Math.PI / 2).scale(1, 1, -1), arcos = [[0.86, COR.golpe, 0], [0.95, COR.claro, 0.02], [0.93, COR.forte, 0.13]].map(([d, cor, atraso]) => { const m = new T.Mesh(setor(d), luz({ color: cor })); m.position.y = 0.07; m.renderOrder = 4; m.userData.atraso = atraso; return m; });
    o.add(pedra, traco, racha, brasa, ...arcos); let feito = false, solta = 0;
    nasce(o, dur, (k) => {
      const t = k * dur, frente = Math.min(alcance, t * VEL), abre = Math.max(0.02, frente / alcance);
      lajes.forEach((l, i) => {
        const x = t - l.t, sobe = x <= 0 ? 0 : Math.min(1, x / 0.09), desce = limitaK((x - l.i) / 0.38), y = l.h * (sobe * 0.62 - desce * 0.9) - l.h * 0.5; RADIAL.set(Math.sin(l.a), 0, Math.cos(l.a)); LADO.set(RADIAL.z, 0, -RADIAL.x);
        q.setFromAxisAngle(LADO, 0.42 * sobe).multiply(q2.setFromAxisAngle(Y, l.g)); const p = RADIAL.multiplyScalar(l.r); p.y = y; const s = x <= 0 || desce >= 1 ? 0 : 1;
        pedra.setMatrixAt(i, m4.compose(p, q, esc.set(l.s * s, l.h * s, l.s * s))); traco.setMatrixAt(i, m4.compose(p, q, esc.set((l.s + 0.035) * s, (l.h + 0.05) * s, (l.s + 0.035) * s)));
      }); pedra.instanceMatrix.needsUpdate = traco.instanceMatrix.needsUpdate = true;
      racha.scale.set(abre, 1, abre); brasa.scale.set(abre * 0.98, 1, abre * 0.98); racha.material.opacity = 0.9 * (1 - limitaK((k - 0.5) / 0.5)); brasa.material.opacity = 0.55 * (1 - limitaK((k - 0.15) / 0.5));
      for (const m of arcos) { const tt = t - m.userData.atraso, f = limitaK(tt * VEL / alcance); m.scale.setScalar(Math.max(0.01, f * alcance * 1.04)); m.material.opacity = tt < 0 ? 0 : f < 1 ? 0.95 : Math.max(0, 0.95 - (tt - alcance / VEL) * 5); }
      while (solta < frente && frente < alcance) { solta += 0.55; const a = base + (Math.random() * 2 - 1) * abertura; estilhaca(V(de.x + Math.sin(a) * solta, 0.25, de.z + Math.cos(a) * solta), 5, [COR.golpe, COR.forte, COR.rocha, COR.argila], { f: 5.5, cima: 2.4, t: 0.17, d: 0.6, dir: V(Math.sin(a), 0.5, Math.cos(a)) }); }
      if (!feito && k > 0) feito = aoPassar(frente);
    });
  }
  // ---------- Disparo de Lodo: poça facetada, com bolhas, que fica no chão ----------
  const BOLHA = new T.SphereGeometry(1, 6, 3, 0, Math.PI * 2, 0, Math.PI / 2).toNonIndexed(), pocas = [], marcas = []; BOLHA.computeVertexNormals();
  /** `spec` = { raio, dura, … }. Devolve o registro { p, raio, dono, spec, fim }, também listado em `pocas`: `raio` é o tamanho neste instante e `fim = true` seca a poça antes da hora. Quem fere e atrasa é o lutador que pisa nela (main.js). */
  function poca(p, spec, dono) {
    const { raio, dura, cor: K = {} } = spec, o = new T.Group(), n = 13, reg = { p: p.clone().setY(0), raio: 0, dono, spec, fim: false }; o.position.copy(reg.p);
    // contorno irregular em lóbulos; por dentro, dois anéis de facetas: lodo escuro na borda, ácido no miolo
    const R = Array.from({ length: n }, (_, i) => 0.84 + (i % 2) * 0.13 + Math.random() * 0.1), A = R.map((_, i) => (i + Math.random() * 0.5) / n * Math.PI * 2), em = (i, k, d = 0) => [Math.cos(A[i % n] + d) * R[i % n] * k, 0, Math.sin(A[i % n] + d) * R[i % n] * k];
    const P = [], C = [], face = (a, b, c2, cor) => { P.push(...a, ...b, ...c2); c.set(cor); for (let i = 0; i < 3; i++) C.push(c.r, c.g, c.b); }, sorteia = (l) => l[Math.floor(Math.random() * l.length)], FORA = K.fora || ['#2c3417', '#353f1a', '#3f4a1d'], MEIO = K.meio || ['#525f20', '#5e6c24', '#6b7a28'], DENTRO = K.dentro || ['#7d8c2b', '#8c9b30', '#a0ae3a'], GOTAS = K.gotas || [COR.acido, COR.bile, COR.lodo]; // `spec.cor`: a poça de outro lutador
    for (let i = 0; i < n; i++) { const a = em(i, 1), b = em(i + 1, 1), e = em(i, 0.74, 0.12), f = em(i + 1, 0.74, 0.12), g2 = em(i, 0.42), h = em(i + 1, 0.42); face(a, e, b, sorteia(FORA)); face(b, e, f, sorteia(FORA)); face(e, g2, f, sorteia(MEIO)); face(f, g2, h, sorteia(MEIO)); face(g2, [0, 0, 0], h, sorteia(DENTRO)); }
    const gm = new T.BufferGeometry(); gm.setAttribute('position', new T.Float32BufferAttribute(P, 3)); gm.setAttribute('color', new T.Float32BufferAttribute(C, 3));
    const lodo = new T.Mesh(gm, veu({ vertexColors: true })), borda = new T.Mesh(gm, veu({ color: K.borda || '#11150a' })), brilho = new T.Mesh(gm, luz({ color: K.brilho || COR.acido })); lodo.position.y = 0.04; borda.position.y = 0.03; borda.scale.setScalar(1.035); brilho.position.y = 0.045; brilho.scale.setScalar(0.6); borda.renderOrder = 1; lodo.renderOrder = 2; brilho.renderOrder = 3; lodo.userData.proprio = true;
    // aro claro em toda a volta: dá para ler de longe até onde a poça vai
    const AR = []; for (let i = 0; i < n; i++) { const a = em(i, 0.965), b = em(i + 1, 0.965), e = em(i, 1.045), f = em(i + 1, 1.045); AR.push(...a, ...e, ...b, ...b, ...e, ...f); } const ga = new T.BufferGeometry(); ga.setAttribute('position', new T.Float32BufferAttribute(AR, 3)); const aro = new T.Mesh(ga, veu({ color: K.aro || '#e9ff7a' })); aro.position.y = 0.05; aro.renderOrder = 4; aro.userData.proprio = true;
    const N2 = 11, bolha = new T.InstancedMesh(BOLHA, new T.MeshToonMaterial({ color: K.bolha || '#96a436', emissive: K.acesa || '#4d5a12', emissiveIntensity: 0.45 }), N2), traco = new T.InstancedMesh(BOLHA, TINTA.clone(), N2); bolha.frustumCulled = traco.frustumCulled = false;
    const bs = Array.from({ length: N2 }, (_, i) => ({ a: Math.random() * 6.28, r: Math.sqrt(Math.random()) * 0.72, s: 0.07 + Math.random() * 0.12, v: 0.7 + Math.random() * 0.8, f: i / N2 }));
    o.add(borda, lodo, brilho, aro, bolha, traco); pocas.push(reg); let vapor = 0, seca = 0;
    nasce(o, dura, (k, dt) => {
      const t = k * dura; if (reg.fim) seca += dt; const abre = 1 - (1 - Math.min(1, t / 0.32)) ** 3, some = Math.min(limitaK((dura - t) / 0.7), limitaK(1 - seca / 0.5)), s = Math.max(0.01, raio * abre * (0.55 + 0.45 * some)), onda = 1 + Math.sin(t * 2.4) * 0.012;
      reg.raio = some > 0.4 ? raio * abre : 0; aro.material.opacity = (0.82 + 0.16 * Math.sin(t * 4.2)) * some; for (const [m, e] of [[lodo, 1], [borda, 1.035], [aro, 1], [brilho, 0.6]]) m.scale.set(s * e * onda, 1, s * e * (2 - onda)); lodo.material.opacity = 0.93 * some; borda.material.opacity = 0.9 * some; brilho.material.opacity = (0.05 + 0.04 * Math.sin(t * 3.1)) * some;
      bs.forEach((b, i) => { const f = (t * b.v + b.f) % 1, e = b.s * (f < 0.85 ? Math.sqrt(f / 0.85) : 0) * abre * some; q.identity(); esc.set(e, e * 0.9, e); const v = V(Math.cos(b.a) * b.r * s, 0.04, Math.sin(b.a) * b.r * s); bolha.setMatrixAt(i, m4.compose(v, q, esc)); traco.setMatrixAt(i, m4.compose(v, q, esc.set(e ? e + 0.012 : 0, e ? e * 0.9 + 0.012 : 0, e ? e + 0.012 : 0))); }); bolha.instanceMatrix.needsUpdate = traco.instanceMatrix.needsUpdate = true;
      vapor -= dt; if (dt && vapor <= 0 && some > 0.5) { vapor = 0.16; const a = Math.random() * 6.28, r = Math.random() * raio * 0.8; estilhaca(V(p.x + Math.cos(a) * r, 0.12, p.z + Math.sin(a) * r), 1, GOTAS, { f: 0.9, g: -1.4, t: 0.1, d: 0.8, cima: 2 }); }
      o.visible = some > 0; if (!o.visible) reg.fora = true;
    }, () => { reg.fora = true; });
    return reg;
  }

  /** Meia proa da investida: lâmina em ponta de lança, com o bico na altura do escudo, que abre para trás e fica transparente na cauda. */
  const proa = (claro, forte, lanca) => {
    const P = [], C = [], n = 7, k = new T.Color(claro), e = new T.Color(forte), q = (t, h) => { if (lanca) { const a = 0.62 * t ** 0.8; return [0.02 + t * 0.62, 1.3 + (h ? a : -a), 2.75 - t * 2.7]; } const a = 0.85 * t ** 0.7; return [0.02 + Math.sin(t * 1.35) * 1.05, 1.15 + (h ? a : -a), 1.75 - t * t * 1.9 - t * 0.15]; }, cor = (t) => { c.copy(k).lerp(e, Math.min(1, t * 1.6)); return [c.r, c.g, c.b, 0.6 * (1 - t) ** 1.2]; };
    for (let i = 0; i < n; i++) { const a = i / n, b = (i + 1) / n; for (const [t, h] of [[a, 0], [b, 0], [b, 1], [a, 0], [b, 1], [a, 1]]) { P.push(...q(t, h)); C.push(...cor(t)); } }
    const l = new T.BufferGeometry(); l.setAttribute('position', new T.Float32BufferAttribute(P, 3)); l.setAttribute('color', new T.Float32BufferAttribute(C, 4)); return l;
  }, PROA = proa(COR.gelo, COR.energia), PROA_LANCA = proa(COR.claro, COR.golpe, true);
  const LASCA = new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute([0, 1.2, 0, -0.7, -0.6, 0, 0.7, -0.6, 0], 3));

  const limitaK = (x) => Math.min(1, Math.max(0, x));

  // ---------- formas dos efeitos próprios de cada natureza ----------
  const BOLA = new T.IcosahedronGeometry(1, 1), OCTA = new T.OctahedronGeometry(1, 0), ROCHA = facetas(new T.DodecahedronGeometry(1, 0)), PLACA = facetas(new T.CylinderGeometry(0.95, 1.15, 0.36, 6, 1).rotateX(Math.PI / 2).rotateZ(0.2)), AGULHA = facetas(new T.ConeGeometry(0.09, 0.62, 4, 1)), COLUNA = new T.CylinderGeometry(0.55, 1, 1, 6, 1, true).translate(0, 0.5, 0), BRILHO = new T.OctahedronGeometry(1, 0), SULCO = new T.PlaneGeometry(0.26, 0.5).rotateX(-Math.PI / 2);
  const VERDES = ['#c4d650', '#93a836', '#6f8428'], CORPO = [['Hips', 'Spine2', 0.3], ['Spine2', 'Head', 0.24], ['Head', null, 0.18], ...['Left', 'Right'].flatMap((l) => [[l + 'Arm', l + 'ForeArm', 0.13], [l + 'ForeArm', l + 'Hand', 0.12], [l + 'UpLeg', l + 'Leg', 0.18], [l + 'Leg', l + 'Foot', 0.14], [l + 'Foot', l + 'ToeBase', 0.1]])];
  /** Símbolo tóxico: três lâminas em volta de um miolo hexagonal. */
  const TOXICO = (() => { const fs = []; for (let i = 0; i < 3; i++) { const a = i * 2.094 + 1.571, s = new T.Shape(), em = (r, d) => [Math.cos(a + d) * r, Math.sin(a + d) * r]; s.moveTo(...em(0.34, -0.42)); s.lineTo(...em(1, -0.52)); s.lineTo(...em(1.12, 0)); s.lineTo(...em(1, 0.52)); s.lineTo(...em(0.34, 0.42)); fs.push(s); } const m = new T.Shape(); for (let i = 0; i < 6; i++) m[i ? 'lineTo' : 'moveTo'](Math.cos(i * 1.047) * 0.21, Math.sin(i * 1.047) * 0.21); fs.push(m); return new T.ShapeGeometry(fs); })();
  /** Rachaduras curtas no chão, em zigue-zague, que abrem do ponto da pancada. */
  function racha(p, raio, cor) { const P = [], I = [], n = 7; for (let k = 0; k < n; k++) { let a = (k + Math.random() * 0.6) / n * 6.283, r = 0.08; for (let j = 0; j < 5; j++) { const l = 0.1 * (1 - j / 4.4), b = P.length / 3; P.push(Math.sin(a) * r - Math.cos(a) * l, 0, Math.cos(a) * r + Math.sin(a) * l, Math.sin(a) * r + Math.cos(a) * l, 0, Math.cos(a) * r - Math.sin(a) * l); if (j) I.push(b - 2, b - 1, b, b, b - 1, b + 1); r += raio / 4.6 * (0.8 + Math.random() * 0.4); a += (Math.random() - 0.5) * 0.5; } } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(I); const m = new T.Mesh(g, veu({ color: '#1d1714' })), b = new T.Mesh(g, luz({ color: cor })); b.position.y = 0.006; m.add(b); m.position.set(p.x, 0.034, p.z); m.renderOrder = 1; b.renderOrder = 2; m.userData.proprio = true; nasce(m, 1.1, (k) => { const s = Math.min(1, k * 12); m.scale.set(s, 1, s); m.material.opacity = 0.75 * (1 - limitaK((k - 0.5) / 0.5)); b.material.opacity = 0.9 * (1 - limitaK(k / 0.45)); }); }
  /** Corte limpo no ponto atingido: um losango fino, prata com sombra carmesim. */
  function talho(p, dir, tam, cor = COR.carmesim) { const o = new T.Group(), a = new T.Mesh(BRILHO, luz({ color: '#ffffff' })), b = new T.Mesh(BRILHO, veu({ color: cor })), g = Math.random() * 3.14; a.renderOrder = 7; b.renderOrder = 6; o.add(a, b); o.position.copy(p); nasce(o, 0.16, (k) => { o.quaternion.copy(camera.quaternion); o.rotateZ(g); const s = tam * (0.5 + 0.7 * Math.sqrt(k)); a.scale.set(0.035 * (1 - k), s, 0.01); b.scale.set(0.09 * (1 - k), s * 0.92, 0.01); a.material.opacity = b.material.opacity = 1 - k * k; }); }

  /** Um risco de garra: losango fino e inclinado, violeta com miolo claro. Três deles, lado a lado, fazem a unhada. */
  function unhada(p, dir, tam, lado) { const o = new T.Group(), a = new T.Mesh(BRILHO, luz({ color: '#eafdff' })), b = new T.Mesh(BRILHO, veu({ color: COR.magenta })); a.renderOrder = 7; b.renderOrder = 6; o.add(a, b); o.position.copy(p); nasce(o, 0.2, (k) => { o.quaternion.copy(camera.quaternion); o.rotateZ(-0.75); o.position.copy(p); o.translateX(lado); const s = tam * (0.45 + 0.6 * Math.sqrt(k)) * (lado ? 0.8 : 1); a.scale.set(0.03 * (1 - k), s * 0.8, 0.01); b.scale.set(0.08 * (1 - k), s, 0.01); a.material.opacity = b.material.opacity = 1 - k * k; }); }
  const TRI = new T.RingGeometry(0.8, 1, 3, 1).rotateZ(Math.PI / 2), TRIF = new T.RingGeometry(0.93, 1, 3, 1).rotateZ(Math.PI / 2), ESCURO = ['#33204f', '#452a72', '#5a3596', '#241838'];

  // ---------- preso ao lutador ----------
  /** Sombra de contato: uma mancha sob o corpo e uma mais forte sob cada pé. */
  const cs = document.createElement('canvas'); cs.width = cs.height = 64; { const x = cs.getContext('2d'), r = x.createRadialGradient(32, 32, 2, 32, 32, 31); r.addColorStop(0, '#000f'); r.addColorStop(0.45, '#000b'); r.addColorStop(1, '#0000'); x.fillStyle = r; x.fillRect(0, 0, 64, 64); }
  const ts = new T.CanvasTexture(cs), GS = new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), GPE = GS.clone();
  function sombra(b) {
    const faz = (gm, op) => { const m = new T.Mesh(gm, new T.MeshBasicMaterial({ map: ts, color: '#0b0814', transparent: true, depthWrite: false, opacity: op, fog: false })); m.renderOrder = 1; cena.add(m); return m; }, corpo = faz(GS, 0.5), pes = ['Left', 'Right'].map((l) => [l, faz(GPE, 0.85)]), a = V(), d = V();
    return (vis) => {
      corpo.visible = vis; b.osso('Hips', a); corpo.position.set(a.x, 0.022, a.z); corpo.scale.set(1.75, 1, 1.75); corpo.material.opacity = 0.5 * Math.max(0.25, 1 - Math.max(0, b.raiz.position.y) * 0.45);
      for (const [l, m] of pes) { m.visible = vis; b.osso(l + 'Foot', a); b.osso(l + 'ToeBase', d); const alt = Math.max(0, Math.min(a.y - 0.1, d.y)); m.position.set((a.x + d.x) / 2, 0.028, (a.z + d.z) / 2); m.rotation.y = Math.atan2(d.x - a.x, d.z - a.z); m.scale.set(0.42, 1, 0.78); m.material.opacity = 0.9 * Math.max(0, 1 - alt * 3.2); }
    };
  }

  const fx = {
    estilhaca, pedras: pedras.solta, centelhas: centelhas.solta, vapor, anel, clarao, arco, Rastro, raizes, terremoto, poca, pocas, sombra, triangulo, octas: octas.solta,
    /** Coluna de luz que desce do céu sobre `p`, em três prismas que giram e afinam. */
    facho(p, [forte, claro], raio, dur) {
      const o = new T.Group(), ms = [[1, forte, 0.3], [0.7, claro, 0.26], [0.42, '#ffffff', 0.24]].map(([r, cor, op], i) => { const m = new T.Mesh(COLUNA, luz({ color: cor, side: T.BackSide })); m.userData = { r, op, g: i % 2 ? 1 : -1 }; // só a parede do fundo: a luz fica atrás de quem está dentro
        m.renderOrder = 4 + i; o.add(m); return m; });
      o.position.set(p.x, 0, p.z); nasce(o, dur, (k) => { const vem = 1 - (1 - Math.min(1, k * 7)) ** 3, some = 1 - Math.max(0, (k - 0.55) / 0.45) ** 1.5; for (const m of ms) { const u = m.userData, r = raio * u.r * (0.35 + 0.65 * some); m.scale.set(r, 12, r); m.position.y = 12 * (1 - vem); m.rotation.y = k * 3.2 * u.g; m.material.opacity = u.op * some; } });
    },
    /** Um brilho que corre de `a` a `b` e afina: o fio da lâmina, a haste da lança. */
    risco(a, b, cor, dur = 0.2) { const m = new T.Mesh(BRILHO, luz({ color: cor })), n = new T.Mesh(BRILHO, luz({ color: '#ffffff' })), d = b.clone().sub(a), L = d.length() || 0.1; n.scale.set(0.45, 1, 0.45); m.add(n); m.renderOrder = 6; m.quaternion.setFromUnitVectors(Y, d.clone().divideScalar(L)); nasce(m, dur, (k) => { m.position.copy(a).addScaledVector(d, 0.5); const s = 0.045 * (1 - k); m.scale.set(s, L * (0.35 + 0.2 * Math.min(1, k * 3)), s); m.material.opacity = 1 - k * k; }); },
    /** Hexágono de luz colado numa face que olha para `dir`: a pancada se espalha pela chapa do escudo. */
    placa(p, dir, cor, r0, r1, dur) { for (const [g, e] of [[HEX, 1], [HEXF, 0.62]]) { const m = new T.Mesh(g, luz({ color: cor })); m.position.copy(p); m.rotation.y = Math.atan2(dir.x, dir.z); m.rotateZ(Math.PI / 6); m.renderOrder = 5; nasce(m, dur, (k) => { m.scale.setScalar((r0 + (r1 - r0) * (1 - (1 - k) ** 2)) * e); m.material.opacity = (1 - k) ** 1.2; }); } },
    /** Impacto completo de golpe: laranja e dourado, mais o material de quem bateu. */
    impacto(p, dir, forte, estilo = 'fogo') {
      const azul = estilo === 'trovao', quente = TRIO.has(estilo) ? fx.quentesDoTrio() : azul ? [COR.cobalto, COR.raio, '#ffffff', '#1a2c86'] : estilo === 'sombra' ? [COR.eter, '#d3a6ff', '#ffffff', '#4a1f96'] : estilo === 'chamas' ? ['#ff6a14', '#ffc53a', '#fff3c0', '#e8380c'].map(fx.tinta) : estilo === 'palha' ? ['#ff7a1e', '#ffc53a', '#fff0b8', '#8a3a12'].map(fx.tinta) : estilo === 'eclipse' ? ['#ff7a1e', '#ffc53a', '#fff0b8', '#a8200a'].map(fx.tinta) : estilo === 'areia' ? ['#e8b85a', '#f7d98c', '#fff6dc', '#c9853a'] : [COR.golpe, COR.forte, COR.claro, '#ff6a3c']; // o raio negro e a sombra são a exceção ao laranja dos golpes
      const perto = 0.9; clarao(p, quente[forte ? 1 : 0], forte ? 0.68 : 0.52, perto); anel(p, quente[forte ? 1 : 0], 0.15, forte ? 1.2 : 0.8, forte ? 0.4 : 0.28, { perto }); if (forte) anel(p, quente[2], 0.1, 1.15, 0.3, { lados: 8, fino: true, perto });
      estilhaca(p, (forte ? 26 : 13) - (estilo === 'fogo' ? 0 : 5), quente, { f: forte ? 8 : 6, t: forte ? 0.2 : 0.14, dir, alonga: 1.6, d: 0.45, g: 5 }); const n = forte ? 1.7 : 1;
      if (estilo === 'pedra') pedras.solta(p, 7 * n, ['#8a837e', COR.rocha, '#a59a90', COR.argila], { f: 5.5, t: 0.13, dir, d: 0.7, g: 14 });
      else if (estilo === 'acido') estilhaca(p, 8 * n, [COR.acido, COR.bile, COR.lodo], { f: 4.5, t: 0.13, dir, d: 0.6, g: 10, alonga: 0.8 });
      else if (estilo === 'aco') centelhas.solta(p, 11 * n, ['#fff3d2', COR.aco, '#d9e6f5', COR.forte], { f: 8.5, t: 0.13, dir, d: 0.35, g: 9, alonga: 1.2 });
      else if (estilo === 'trovao') { for (let i = 0; i < 2 + n * 1.5; i++) { const f = dir.clone().multiplyScalar(0.6).add(V().randomDirection()).normalize(); fx.raio(p, p.clone().addScaledVector(f, (0.55 + Math.random() * 0.6) * (forte ? 1.4 : 1)), { cores: [COR.cobalto, COR.raio], larg: forte ? 0.075 : 0.05, dur: forte ? 0.24 : 0.17 }); } centelhas.solta(p, 9 * n, ['#ffffff', COR.raio, COR.cobalto], { f: 9, t: 0.12, dir, d: 0.34, g: 7, alonga: 1.8 }); }
      else if (estilo === 'chamas') fx.impactoDeFogo(p, dir, forte);
      else if (estilo === 'sombra') { fx.nevoa(p, forte ? 7 : 4, { f: 2.6, r: forte ? 0.24 : 0.17, d: 0.5, dir, abre: 1, atrito: 3.2 }); octas.solta(p, 5 * n, ['#241a3d', '#3a2466', COR.eter], { f: 5.5, t: 0.07, dir, d: 0.55, g: 6 }); }
      else if (TRIO.has(estilo)) fx.impactoDoTrio(p, dir, forte, estilo); else if (estilo === 'tempo') fx.impactoDoTempo(p, dir, forte);
      else if (estilo === 'areia') fx.impactoDeAreia(p, dir, forte); else if (estilo === 'palha') fx.impactoDePalha(p, dir, forte); else if (estilo === 'eclipse') fx.impactoDoEclipse(p, dir, forte);
      else if (estilo === 'vapor') vapor(p, dir, 3 * n, { f: 3.4, r: 0.13, d: 0.6, abre: 0.6, atrito: 3.4, quente: 0.35 });
      else if (estilo === 'flor') { talho(p, dir, forte ? 1.5 : 1.05); petalas(p, 5 * n, { f: 4.6, dir, raio: 0.15, d: 0.9 }); estilhaca(p, 4 * n, [COR.prata, COR.carmesim], { f: 7.5, t: 0.12, dir, d: 0.36, g: 3, alonga: 2.4 }); }
      else if (estilo === 'lamina') { talho(p, dir, forte ? 1.5 : 1.05); estilhaca(p, 8 * n, [COR.prata, COR.carmesim, '#b9bec9'], { f: 7.5, t: 0.13, dir, d: 0.38, g: 3, alonga: 2.4 }); }
      else if (estilo === 'eter') { for (const s of [-0.24, 0, 0.24]) unhada(p, dir, forte ? 1.35 : 0.95, s); estilhaca(p, 7 * n, [COR.eter, COR.magenta, '#7a2fd8'], { f: 6.5, t: 0.14, dir, d: 0.42, g: 3, alonga: 1.6 }); octas.solta(p, 3 * n, [COR.nucleo, COR.eter], { f: 4, t: 0.06, dir, d: 0.6, g: 2 }); }
    },
    talho,
    /** Golpe que atinge o chão: anel poligonal, rachaduras curtas e pedras. */
    pancada(p, raio, estilo = 'fogo') {
      const pedra = estilo === 'pedra' || estilo === 'fossil', cor = TRIO.has(estilo) ? fx.tonsAgora().e : pedra ? COR.argila : estilo === 'trovao' ? COR.cobalto : estilo === 'sombra' ? COR.eter : estilo === 'chamas' ? fx.tinta('#ff6a14') : estilo === 'tempo' ? HORA[0] : estilo === 'areia' ? '#e8b85a' : estilo === 'palha' || estilo === 'eclipse' ? fx.tinta('#ff7a1e') : COR.golpe; if (estilo === 'eclipse') fx.pancadaDoEclipse(p, raio); if (estilo === 'tempo') fx.fissuras_(p, raio); if (estilo === 'areia') { fx.ondaDeAreia(p, raio); fx.seloNoChao(p, raio * 0.62, 0.55, { gira: 1.4 }); } if (TRIO.has(estilo)) fx.pancadaDoTrio(p, raio, estilo); anel(p, cor, 0.3, raio, 0.42, { chao: true }); anel(p, COR.claro, 0.2, raio * 0.72, 0.3, { chao: true, lados: 8 }); racha(p, raio * 0.92, cor); if (estilo === 'chamas') for (let i = 0; i < 9; i++) { const a = i * 0.698 + Math.random() * 0.4; fx.chama(V(p.x + Math.cos(a) * raio * 0.45, 0.1, p.z + Math.sin(a) * raio * 0.45), 2, { f: 3.4, dir: V(Math.cos(a), 0.7, Math.sin(a)), abre: 0.35, t: 0.24, d: 0.46 }); } if (estilo === 'trovao') for (let i = 0; i < 6; i++) { const a = (i + Math.random() * 0.7) * 1.047, k = raio * (0.8 + Math.random() * 0.4); fx.raio(V(p.x, 0.06, p.z), V(p.x + Math.cos(a) * k, 0.06, p.z + Math.sin(a) * k), { cores: [COR.cobalto, COR.raio], larg: 0.09, dur: 0.3, ramos: 1, chao: true }); } pedras.solta(V(p.x, 0.15, p.z), pedra ? 16 : 8, ['#8a837e', COR.rocha, '#a59a90'], { f: 6.5, cima: 2.6, t: 0.16, d: 0.75, g: 15, raio: 0.3 });
      estilhaca(V(p.x, 0.12, p.z), 14, [COR.poeira, '#8a7a6a', '#c2ad93'], { f: 4.6, g: 2.5, t: 0.16, d: 0.6, cima: 0.8, raio: 0.4 });
    },
    /** Golpe que bate na armadura do Bruto e não o interrompe: lascas de pedra e um hexágono de argila. */
    couraca(p, dir) { anel(p, COR.argila, 0.25, 1.05, 0.3); anel(p, COR.claro, 0.15, 0.7, 0.22, { fino: true }); estilhaca(p, 12, ['#7b746f', COR.rocha, '#8f8780', COR.argila], { f: 5.5, t: 0.15, dir, d: 0.55, g: 9 }); },
    /** Marca de ácido: respingos que escorrem e um hexágono fino. */
    marca(p, dir) { anel(p, COR.acido, 0.12, 0.8, 0.34, { fino: true }); estilhaca(p, 12, [COR.acido, COR.bile, COR.lodo], { f: 4, t: 0.13, dir, d: 0.7, g: 10, alonga: 0.8 }); },
    /** O ácido corroendo o corpo: gotas que caem e um fio de vapor. */
    corrosao(p, n = 1) { const o = V(p.x, p.y + 1 + Math.random() * 0.8, p.z); estilhaca(o, 2 + n * 2, [COR.acido, COR.lodo, COR.bile], { f: 1.5, t: 0.1, d: 0.55, g: 8, raio: 0.32, cima: 0.2 }); estilhaca(o, n, [COR.bile, COR.acido], { f: 0.8, t: 0.09, d: 0.6, g: -2.5, raio: 0.3 }); },
    /** Leque de lodo que sai da garra na varredura. */
    lodacal(de, dir) { const base = Math.atan2(dir.x, dir.z); for (let i = 0; i < 9; i++) { const a = base + (i / 8 * 2 - 1) * 1.15, d = V(Math.sin(a), 0.25, Math.cos(a)); estilhaca(V(de.x + d.x * 1.3, 0.75, de.z + d.z * 1.3), 5, [COR.acido, COR.lodo, COR.bile], { f: 6.5, cima: 1, dir: d.normalize(), t: 0.17, d: 0.5, g: 13, alonga: 1.3 }); } },
    /** Baluarte: o escudo engole a pancada. O hexágono fecha e os cacos correm para dentro dele. */
    absorve(p, dir, d, [forte, claro, meio] = [COR.energia, COR.gelo, '#8fd8ff']) {
      const n = 10 + Math.round(d); anel(p, forte, 1.5, 0.3, 0.34); anel(p, claro, 1.1, 0.2, 0.42, { fino: true });
      for (let i = 0; i < n; i++) { const a = i / n * 6.283 + Math.random() * 0.4, r = 0.75 + Math.random() * 0.55, o = V(dir.z * Math.cos(a), Math.sin(a), -dir.x * Math.cos(a)); estilhaca(p.clone().addScaledVector(o, r).addScaledVector(dir, -0.25), 1, [forte, claro, meio], { f: 0.1, g: 0, t: 0.13, d: 0.3, raio: 0.02, alonga: 1.6 }); cacos.ultimo.v.copy(o).multiplyScalar(-r * 4.2).addScaledVector(dir, 0.8); }
    },
    /** Proa da investida: cunha de luz à frente do escudo, riscos que ficam para trás e poeira dos pés. Some quando a corrida acaba. */
    proa(lut, cores = [COR.energia, COR.gelo]) {
      const o = new T.Group(), abas = [1, -1].map((l) => { const m = new T.Mesh(lut.b.lanca ? PROA_LANCA : PROA, luz({ vertexColors: true })); m.scale.x = l; m.renderOrder = 4; o.add(m); return m; }), i = lut.investe; let solta = 0, some = 1;
      nasce(o, 1.2, (k, dt) => {
        if (lut.investe !== i || i.alvo) some = Math.max(0, some - dt * 7); o.visible = some > 0; const t = k * 1.2, abre = Math.min(1, t / 0.1); o.position.set(lut.p.x, lut.p.y, lut.p.z); o.rotation.y = Math.atan2(i.dir.x, i.dir.z); o.scale.set(abre, abre, 0.7 + 0.3 * abre);
        for (const m of abas) m.material.opacity = some * (0.75 + 0.25 * Math.sin(t * 60)); solta -= dt;
        if (dt && some === 1 && solta <= 0) { solta = 0.02; const l = V(-i.dir.z, 0, i.dir.x).multiplyScalar((Math.random() - 0.5) * 1.5), tras = i.dir.clone().negate(); estilhaca(lut.p.clone().add(l).setY(0.5 + Math.random() * 1.5), 2, cores, { f: 3, g: 0, t: 0.13, dir: tras, alonga: 3.5, d: 0.3, raio: 0.12, cima: 0 }); estilhaca(lut.p.clone().addScaledVector(l, 0.5).setY(0.1), 2, [COR.poeira, '#c2ad93'], { f: 2.6, g: 2, t: 0.15, d: 0.5, cima: 1.2, dir: tras }); }
      });
    },
    /** O escudo batendo: leque dourado na direção da corrida. */
    trombada(lut, dir, cheio, ponta) {
      const p = ponta || lut.p.clone().addScaledVector(dir, 1.05).setY(1.35); clarao(p, COR.forte, cheio ? 1.7 : 1.1); anel(p, COR.golpe, 0.3, cheio ? 1.7 : 1.2, 0.4); anel(p, COR.claro, 0.2, cheio ? 1.35 : 0.9, 0.3, { fino: true }); anel(lut.p.clone().addScaledVector(dir, 1), COR.forte, 0.4, 2.4, 0.45, { chao: true });
      for (const l of [-0.8, 0, 0.8]) estilhaca(p, cheio ? 12 : 6, [COR.golpe, COR.forte, COR.claro], { f: 9, t: 0.2, dir: V(dir.x - dir.z * l, 0.25, dir.z + dir.x * l).normalize(), alonga: 2.2, d: 0.45, g: 5 });
    },
    /** Atordoado: hexágonos e lascas douradas girando em volta da cabeça enquanto durar. */
    atordoa(lut) {
      const o = new T.Group(), topo = V(), total = lut.tonto, itens = Array.from({ length: 6 }, (_, i) => { const m = new T.Mesh(i % 2 ? LASCA : HEX, veu({ color: i % 2 ? COR.claro : COR.forte })); m.renderOrder = 5; m.scale.setScalar(i % 2 ? 0.1 : 0.12); o.add(m); return m; }), aro = new T.Mesh(HEXF, veu({ color: COR.golpe })); aro.rotation.x = -Math.PI / 2; aro.scale.setScalar(0.46); o.add(aro);
      nasce(o, total, (k) => {
        const t = k * total, op = lut.tonto > 0 ? Math.min(1, t / 0.12, (total - t) / 0.2) : 0; lut.b.osso('Head', topo); o.position.copy(topo).setY(topo.y + 0.28); o.rotation.z = Math.sin(t * 5) * 0.12; aro.material.opacity = op * 0.55; aro.rotation.z = -t * 3;
        itens.forEach((m, i) => { const a = i / 6 * 6.283 + t * 5.5; m.position.set(Math.cos(a) * 0.46, Math.sin(a * 2 + t * 4) * 0.05, Math.sin(a) * 0.46); m.quaternion.copy(o.quaternion).invert().multiply(camera.quaternion); m.rotateZ(t * 4 + i); m.material.opacity = op; }); o.visible = op > 0;
      });
    },
    /** Escapamentos do Autômato soltando vapor aos poucos; com pressão, sai mais, mais quente e com fagulhas. */
    escapa(b, forca, quente) { const p = V(), d = V(); for (const [i, k] of b.bocas.entries()) if (Math.random() < forca * (i ? 0.7 : 1)) { b.boca(k, p, d); vapor(p, d, 1, { f: 0.9 + quente * 0.8, r: i ? 0.07 : 0.1, d: 1.1, abre: 0.25, quente: 0.15 + quente * 0.85 }); if (quente && Math.random() < quente) estilhaca(p, 1, [COR.ambar, COR.brasa], { f: 1.6, g: -1, t: 0.06, d: 0.5, dir: d }); } },
    /** Pressão Constante: a esquiva deixa uma nuvem no lugar em que ele estava e um anel do vapor para cada carga acumulada. */
    pressao(lut, onde, n) {
      vapor(V(onde.x, 0.9, onde.z), V(0, 0.15, 0), 16, { f: 2.4, r: 0.24, d: 1.1, abre: 1, sobe: 0.7, atrito: 2.6, quente: 0.45, raio: 0.5 }); for (let i = 0; i < n; i++) anel(V(lut.p.x, 0, lut.p.z), i % 2 ? COR.vapor : COR.ambar, 0.3, 1.1 + i * 0.4, 0.4 + i * 0.09, { chao: true, fino: i > 0 });
      const p = V(), d = V(); for (const k of lut.b.bocas) { lut.b.boca(k, p, d); vapor(p, d, 3, { f: 3, r: 0.11, quente: 0.8 }); estilhaca(p, 4, [COR.ambar, COR.vapor, COR.brasa], { f: 4, g: 2, t: 0.09, dir: d, d: 0.45, alonga: 1.6 }); }
    },
    /** Caldeira acumulando antes do jato: vapor escapa rente ao chão. */
    caldeira(b) { const p = V(), d = V(); for (const k of b.bocas) { b.boca(k, p, d); vapor(p, d, 1, { f: 2.2, r: 0.09, d: 0.5, quente: 0.7 }); estilhaca(p, 1, [COR.ambar, COR.brasa], { f: 2.4, g: 0, t: 0.07, d: 0.3, dir: d }); } },
    /** Jato Propulsor, a partida: explosão de vapor pelos bocais das costas. */
    jato(lut, dir) {
      const p = V(), d = V(), tras = dir.clone().negate(); for (const k of lut.b.bocas) { lut.b.boca(k, p, d); clarao(p, COR.ambar, 0.8); d.lerp(tras, 0.35).normalize(); vapor(p, d, 12, { f: 7, r: 0.2, d: 0.9, abre: 0.4, atrito: 4, sobe: 1.4, quente: 0.6 }); estilhaca(p, 9, [COR.ambar, COR.brasa, COR.vapor], { f: 9, g: 1, t: 0.15, dir: d, d: 0.4, alonga: 2.6 }); }
      anel(lut.p, COR.ambar, 0.4, 2.5, 0.42, { chao: true }); anel(lut.p, COR.vapor, 0.3, 1.8, 0.5, { chao: true, fino: true }); for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283; vapor(V(lut.p.x + Math.cos(a) * 0.5, 0.15, lut.p.z + Math.sin(a) * 0.5), V(Math.cos(a), 0.1, Math.sin(a)), 1, { f: 4.5, r: 0.2, d: 0.8, abre: 0.15, atrito: 3.4, sobe: 0.5, quente: 0.25 }); }
    },
    /** Rastro do jato durante o voo. */
    voo(lut) { const p = V(), d = V(); for (const k of lut.b.bocas) { lut.b.boca(k, p, d); vapor(p, d, 1, { f: 3.4, r: 0.15, d: 0.7, abre: 0.3, atrito: 3, quente: 0.55 }); estilhaca(p, 1, [COR.ambar, COR.brasa], { f: 5, g: 0, t: 0.12, d: 0.25, dir: d, alonga: 3 }); } },
    /** O pisão: chão estilhaçado em laranja e uma coroa de vapor que sobe com o inimigo. */
    pisao(p, raio) {
      const o = V(p.x, 0.2, p.z); clarao(V(p.x, 0.4, p.z), COR.forte, 1.8); anel(p, COR.golpe, 0.4, raio * 1.15, 0.45, { chao: true }); anel(p, COR.claro, 0.3, raio * 0.85, 0.35, { chao: true, lados: 8 }); anel(p, COR.ambar, 0.2, raio * 1.35, 0.6, { chao: true, fino: true }); estilhaca(o, 34, [COR.golpe, COR.forte, COR.claro, COR.rocha], { f: 8.5, cima: 3, t: 0.2, d: 0.65, g: 13, raio: 0.35, alonga: 1.2 });
      for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283, d = V(Math.cos(a), 0.3, Math.sin(a)); vapor(V(p.x + d.x * 0.7, 0.2, p.z + d.z * 0.7), d, 1, { f: 5, r: 0.24, d: 0.95, abre: 0.12, atrito: 3.2, sobe: 1.8, quente: 0.5 }); } estilhaca(V(p.x, 0.1, p.z), 18, [COR.poeira, '#8a7a6a', '#c2ad93'], { f: 5, g: 2.5, t: 0.16, d: 0.6, cima: 0.8, raio: 0.4 });
    },
    // ---- Bruto
    /** Micro-onda de poeira da Massa Inercial, no ponto em que ele foi atingido. */
    microonda(p) { const m = new T.Mesh(BOLA, veu({ color: '#9a8f86' })), n = new T.Mesh(BOLA, luz({ color: COR.argila, wireframe: true })); m.add(n); m.position.copy(p); nasce(m, 0.2, (k) => { m.scale.setScalar(0.25 + 1.05 * (1 - (1 - k) ** 2)); m.material.opacity = 0.32 * (1 - k); n.material.opacity = 0.7 * (1 - k); }); },
    /** Pedras que levitam em volta dele enquanto a habilidade carrega. */
    levita(lut, dur) { const n = 11, m = new T.InstancedMesh(ROCHA, chapado({ vertexColors: true, opacity: 1, depthWrite: true }), n), b = Array.from({ length: n }, (_, i) => ({ a: i / n * 6.283 + Math.random() * 0.4, r: 0.95 + Math.random() * 0.75, s: 0.09 + Math.random() * 0.13, h: 0.7 + Math.random() * 1.5, w: 2 + Math.random() * 4 })); m.frustumCulled = false; b.forEach((_, i) => m.setColorAt(i, c.set(['#8a837e', COR.rocha, '#a59a90', COR.argila][i % 4]))); nasce(m, dur, (k) => { const sobe = k ** 0.7, cai = Math.max(0, (k - 0.86) / 0.14); b.forEach((e, i) => { q.setFromEuler(new T.Euler(k * e.w, e.a, k * e.w * 0.7)); const s = e.s * Math.min(1, k * 7); m.setMatrixAt(i, m4.compose(V(lut.p.x + Math.sin(e.a + k * 0.6) * e.r, (e.h * sobe) * (1 - cai) + 0.06, lut.p.z + Math.cos(e.a + k * 0.6) * e.r), q, esc.setScalar(s))); }); m.instanceMatrix.needsUpdate = true; }); },
    /** Erupção de Falha: a laje arrancada do chão voa para a frente e estoura em estilhaços. `aoPassar(frente)` como em `terremoto`. */
    laje(de, dir, alcance, aoPassar) {
      const o = new T.Group(), g = new T.Group(), base = Math.atan2(dir.x, dir.z), pedra = new T.Mesh(PLACA, chapado({ vertexColors: true, color: '#8d8883', opacity: 1, depthWrite: true })), traco = new T.Mesh(PLACA, TINTA.clone()), fio = new T.Mesh(PLACA, luz({ color: COR.golpe })); traco.scale.setScalar(1.05); fio.scale.set(1.02, 1.02, 0.4); g.add(pedra, traco, fio); o.add(g); o.rotation.y = base; let passou = false, quebrou = false; racha(de, 1.1, COR.argila); pedras.solta(V(de.x, 0.2, de.z), 14, ['#8a837e', COR.rocha, COR.argila], { f: 6, cima: 2.6, t: 0.15, d: 0.7, g: 14, dir });
      nasce(o, 0.62, (k) => { const t = k * 0.62, x = Math.min(alcance, t * 14); o.position.set(de.x + dir.x * x, 0, de.z + dir.z * x); g.position.y = 0.95 + Math.sin(Math.min(1, t * 6) * 1.57) * 0.25; g.rotation.set(0.25 + t * 5, 0, 0.12); fio.material.opacity = 0.5; if (!passou && k > 0) passou = aoPassar(x); if (!quebrou && (x >= alcance * 0.98 || passou === 'bateu')) { quebrou = true; o.visible = false; const p = V(o.position.x, 1.1, o.position.z); clarao(p, COR.forte, 1.5); anel(p, COR.golpe, 0.3, 1.9, 0.36); pedras.solta(p, 24, ['#8a837e', COR.rocha, '#a59a90', COR.argila], { f: 9, t: 0.2, d: 0.7, g: 12, dir, raio: 0.4 }); estilhaca(p, 26, [COR.golpe, COR.forte, COR.claro, COR.argila], { f: 10, t: 0.22, dir, alonga: 1.8, d: 0.5, g: 5, raio: 0.35 }); } });
    },
    /** Sulcos que os pés dele abrem no chão ao se arrastar. */
    sulco(b) { for (const l of ['Left', 'Right']) { const p = V(); b.osso(l + 'ToeBase', p); const m = new T.Mesh(SULCO, veu({ color: '#2a2420' })); m.position.set(p.x, 0.03, p.z); m.rotation.y = b.raiz.rotation.y + (Math.random() - 0.5) * 0.3; m.renderOrder = 1; nasce(m, 1.6, (k) => { m.material.opacity = 0.7 * (1 - limitaK((k - 0.5) / 0.5)); }); estilhaca(V(p.x, 0.08, p.z), 1, [COR.poeira, '#c2ad93'], { f: 2, g: 3, t: 0.13, d: 0.45, cima: 1.4 }); } },
    /** Bateu na borda da arena e voltou. */
/** Borda da arena: por dez quadros, um favo translúcido aparece no ponto da batida, virado para dentro. */
    parede(p, dir) {
      const o = V(p.x, 1.4, p.z), g = new T.Group(), R = 0.62, a = Math.atan2(dir.x, dir.z); g.position.copy(o).addScaledVector(dir, -0.35); g.rotation.y = a;
      const celas = [[0, 0], ...Array.from({ length: 6 }, (_, i) => [Math.sin(i * 1.0472) * R * 1.76, Math.cos(i * 1.0472) * R * 1.76]), ...Array.from({ length: 6 }, (_, i) => [Math.sin(i * 1.0472 + 0.5236) * R * 3.05, Math.cos(i * 1.0472 + 0.5236) * R * 3.05])].map(([x, y], i) => { const op = i ? (i < 7 ? 0.5 : 0.22) : 0.85, cheio = new T.Mesh(HEXC, veu({ color: i ? COR.energia : COR.gelo, side: T.DoubleSide })), fio = new T.Mesh(HEXF, luz({ color: i ? COR.energia : '#ffffff', side: T.DoubleSide })); for (const m of [cheio, fio]) { m.position.set(x, y, 0); m.scale.setScalar(R * 0.97); m.renderOrder = 6; g.add(m); } return [cheio, fio, op, Math.hypot(x, y)]; });
      nasce(g, 10 / 60, (k) => { for (const [c, f, op, d] of celas) { const v = op * (1 - k) * (k * 9 > d ? 1 : 0.25); c.material.opacity = v * 0.45; f.material.opacity = v; } });
      racha(p, 1.5, COR.golpe); pedras.solta(o, 18, ['#a59a90', COR.poeira, COR.rocha], { f: 7, t: 0.16, dir, d: 0.7, g: 13, raio: 0.4 });
    },
    /** Rachadura poligonal que fica no piso por seis segundos: placas afundadas e fendas escuras, com brasa só no começo. */
    cratera(p, raio, cor = COR.golpe) {
      while (marcas.length > 5) marcas.shift().fim = true; const reg = { fim: false }, o = new T.Group(), n = 8, A = Array.from({ length: n }, (_, i) => (i + Math.random() * 0.6) / n * 6.283), em = (i, r) => [Math.sin(A[i % n]) * r, 0, Math.cos(A[i % n]) * r], D = A.map(() => raio * (0.3 + Math.random() * 0.16)), F = A.map(() => raio * (0.72 + Math.random() * 0.36)), P = [], C = [], c = new T.Color(), poe = (a, b, d, tom) => { P.push(...a, ...b, ...d); c.set(tom); for (let i = 0; i < 3; i++) C.push(c.r, c.g, c.b); };
      for (let i = 0; i < n; i++) { const j = (i + 1) % n, s = ['#4c4a4d', '#575559', '#3f3d41'][i % 3]; poe([0, 0, 0], em(i, D[i] * 0.94), em(j, D[j] * 0.94), s); const a = em(i, D[i]), b = em(j, D[j]), x = em(i, F[i] * 0.86), z = em(j, F[j] * 0.8), m = (u, v, k) => u.map((q, w) => q + (v[w] - q) * k); if (i % 3) { poe(m(a, b, 0.08), m(x, z, 0.06), m(a, b, 0.92), i % 2 ? '#5d5b5e' : '#535155'); poe(m(a, b, 0.92), m(x, z, 0.06), m(x, z, 0.94), i % 2 ? '#646165' : '#5a585b'); } }
      const gm = new T.BufferGeometry(); gm.setAttribute('position', new T.Float32BufferAttribute(P, 3)); gm.setAttribute('color', new T.Float32BufferAttribute(C, 3)); const placas = new T.Mesh(gm, veu({ vertexColors: true, side: T.DoubleSide })); placas.position.y = 0.021;
      const Q = [], I = []; for (let i = 0; i < n; i++) { let a = A[i], r = raio * 0.06; for (let j = 0; j < 6; j++) { const l = raio * 0.045 * (1 - j / 5.4), b = Q.length / 3; Q.push(Math.sin(a) * r - Math.cos(a) * l, 0, Math.cos(a) * r + Math.sin(a) * l, Math.sin(a) * r + Math.cos(a) * l, 0, Math.cos(a) * r - Math.sin(a) * l); if (j) I.push(b - 2, b - 1, b, b, b - 1, b + 1); r += F[i] / 4.4; a += (Math.random() - 0.5) * 0.34; } }
      const gr = new T.BufferGeometry(); gr.setAttribute('position', new T.Float32BufferAttribute(Q, 3)); gr.setIndex(I); const fenda = new T.Mesh(gr, veu({ color: '#17141a', side: T.DoubleSide })), brasa = new T.Mesh(gr, luz({ color: cor, side: T.DoubleSide })); fenda.position.y = 0.025; brasa.position.y = 0.029; placas.renderOrder = 1; fenda.renderOrder = 2; brasa.renderOrder = 3;
      o.position.set(p.x, 0, p.z); o.add(placas, fenda, brasa); for (const m of [placas, fenda]) m.userData.proprio = true; marcas.push(reg); let some = 1;
      nasce(o, 6, (k, dt) => { if (reg.fim) some = Math.max(0, some - dt * 3); const s = Math.min(1, k * 60 + 0.15), v = some * (1 - limitaK((k - 0.78) / 0.22)); o.scale.set(s, 1, s); placas.material.opacity = 0.62 * v; fenda.material.opacity = 0.85 * v; brasa.material.opacity = 0.9 * v * (1 - limitaK(k / 0.12)); if (k >= 1) { const i = marcas.indexOf(reg); if (i >= 0) marcas.splice(i, 1); } });
    },
    // ---- Séptico
    /** Agulha dorsal: sobe das costas e mergulha no alvo. `alvo()` devolve a posição dele; `aoChegar(p)` acontece no fim do voo. */
    agulha(de, alvo, dur, i, aoChegar) { const o = new T.Group(), a = new T.Mesh(AGULHA, chapado({ vertexColors: true, color: COR.acido, opacity: 1, depthWrite: true })), b = new T.Mesh(AGULHA, TINTA.clone()); b.scale.set(1.35, 1.04, 1.35); o.add(a, b); const topo = de.clone().add(V((i - 1) * 0.55, 1.25 + (i === 1 ? 0.3 : 0), 0)), fim = V(), ant = de.clone(), p = V(); let travou = false; nasce(o, dur, (k, dt) => { if (k < 0.6 || !travou) { fim.copy(alvo()); travou = k >= 0.6; } const u = 1 - k; p.copy(de).multiplyScalar(u * u).addScaledVector(topo, 2 * u * k).addScaledVector(fim, k * k); o.position.copy(p); if (p.distanceToSquared(ant) > 1e-6) o.quaternion.setFromUnitVectors(Y, esc.copy(p).sub(ant).normalize()); ant.copy(p); if (dt) estilhaca(p, 1, [COR.acido, COR.bile], { f: 0.7, g: 0, t: 0.1, d: 0.25, raio: 0.04 }); }, () => aoChegar(p)); },
    /** A agulha detona dentro da poça. */
    detona(p) { clarao(p, COR.bile, 1.1); anel(p, COR.acido, 0.2, 1.5, 0.36); vapor(p, V(0, 0.4, 0), 7, { f: 3, r: 0.2, d: 0.7, abre: 1, atrito: 3, cor: VERDES }); estilhaca(p, 14, [COR.acido, COR.bile, COR.lodo], { f: 6.5, t: 0.17, d: 0.6, g: 11, cima: 1.4, alonga: 1 }); },
    /** Ruptura Séptica: coluna de veneno que irrompe do chão. */
    coluna(p, atraso, aoSubir) { const o = new T.Group(), n = 5, ms = Array.from({ length: n }, (_, i) => { const m = new T.Mesh(COLUNA, veu({ color: [COR.lodo, COR.acido, COR.bile, COR.acido, COR.lodo][i] })); m.rotation.y = i * 0.7; o.add(m); return m; }); o.position.set(p.x, 0, p.z); anel(p, COR.acido, 1.3, 0.5, atraso, { chao: true }); anel(p, COR.bile, 1, 0.3, atraso, { chao: true, fino: true }); let foi = false; nasce(o, atraso + 0.6, (k) => { const t = k * (atraso + 0.6) - atraso, x = limitaK(t / 0.6); o.visible = t > 0; if (t > 0 && !foi) { foi = true; clarao(V(p.x, 0.6, p.z), COR.bile, 1.6); anel(p, COR.acido, 0.4, 2.2, 0.45, { chao: true }); racha(p, 1.4, COR.lodo); for (let y = 0.2; y < 3.2; y += 0.5) estilhaca(V(p.x, y, p.z), 6, [COR.acido, COR.bile, COR.lodo], { f: 5, cima: 3, t: 0.18, d: 0.8, g: 12, raio: 0.4, alonga: 1 }); vapor(V(p.x, 0.8, p.z), V(0, 1, 0), 12, { f: 4, r: 0.26, d: 0.9, abre: 0.6, atrito: 2.6, cor: VERDES }); aoSubir(); } const s = 1 - (1 - Math.min(1, t / 0.12)) ** 2; ms.forEach((m, i) => { const r = (0.95 - i * 0.15) * (1 - x * 0.75); m.scale.set(r, (3.4 - i * 0.35) * s * (1 - x * 0.25), r); m.rotation.y += 0.09 * (i % 2 ? 1 : -1); m.material.opacity = 0.75 * (1 - x) ** 1.2; }); }); },
    /** Terceira marca: o símbolo tóxico estoura no alvo em nuvem prismática. */
    ruptura(lut) { const o = new T.Group(), a = new T.Mesh(TOXICO, veu({ color: COR.bile })), b = new T.Mesh(TOXICO, veu({ color: '#2c3417' })), d = V(); b.scale.setScalar(1.16); b.position.z = -0.02; o.add(b, a); a.renderOrder = b.renderOrder = 6; nasce(o, 0.5, (k) => { lut.b.osso('Spine2', d); o.position.copy(d); o.quaternion.copy(camera.quaternion); o.position.addScaledVector(V(0, 0, 1).applyQuaternion(camera.quaternion), 0.9); const s = k < 0.2 ? 0.4 + k * 4 : 1.2 + (k - 0.2) * 0.35; o.scale.setScalar(s * 0.62); o.rotateZ(k * 0.7); a.material.opacity = b.material.opacity = 1 - limitaK((k - 0.4) / 0.6); }); lut.b.osso('Spine2', d); vapor(d, V(0, 0.3, 0), 12, { f: 3.2, r: 0.2, d: 0.85, abre: 1, atrito: 3, cor: VERDES, raio: 0.3 }); estilhaca(d, 18, [COR.acido, COR.bile, COR.lodo], { f: 5, t: 0.15, d: 0.8, g: 11, raio: 0.35, alonga: 0.9 }); anel(d, COR.acido, 0.3, 1.5, 0.4); },
    /** Preparação ácida: gotas escorrem da garra. */
    goteja(p, n = 2) { estilhaca(p, n, [COR.acido, COR.bile, COR.lodo], { f: 1.2, g: 9, t: 0.11, d: 0.5, raio: 0.16, cima: 0.1 }); },
    // ---- Vanguarda
    /** Escudo carregado: o anel hexagonal salta para a frente da face do escudo. */
    carrega(p, dir, [c0, c1, c2] = [COR.energia, COR.gelo, COR.aco]) { for (const [r, d, cor] of [[0.75, 0, c2], [0.55, 0.05, c1], [0.95, 0.1, c0]]) { const m = new T.Mesh(HEXF, luz({ color: cor })); m.renderOrder = 5; nasce(m, 0.34 + d, (k) => { m.position.copy(p).addScaledVector(dir, 0.12 + k * 0.5); m.rotation.y = Math.atan2(dir.x, dir.z); m.scale.setScalar(r * (0.7 + 0.5 * k)); m.material.opacity = (1 - k) ** 1.2; }); } centelhas.solta(p, 14, [c2, c1, '#fff3d2'], { f: 6, t: 0.12, dir, d: 0.4, g: 4, alonga: 1.2 }); },
    /** Fenda Rúnica: um losango de luz cravado no corpo do rival, que fica enquanto a marca durar. */
    crava(b, p, n) { const o = V(); b.osso('Spine2', o); clarao(p, COR.forte, 0.8); for (const [r, c] of [[0.34, COR.forte], [0.22, COR.claro]]) { const m = new T.Mesh(OCTA, luz({ color: c })); m.renderOrder = 6; const a = n * 2.09; nasce(m, 0.6, (k) => { b.osso('Spine2', o); m.position.set(o.x + Math.cos(a) * 0.42, o.y + 0.1 + Math.sin(a) * 0.4, o.z + Math.sin(a) * 0.2); const s = r * (k < 0.2 ? 1.6 - k * 3 : 1); m.scale.set(s * 0.32, s, s * 0.32); m.material.opacity = 1 - k ** 3; }); } estilhaca(p, 8, [COR.forte, COR.claro, COR.golpe], { f: 4, t: 0.1, d: 0.4, g: 3, alonga: 1.6 }); },
    /** As três fendas explodem: cacos dourados e carmesim, do peito para fora. */
    explodeRunas(b, p) { const o = V(); b.osso('Spine2', o); clarao(o, COR.claro, 1.8); anel(o, COR.forte, 0.3, 2.1, 0.42); anel(o, COR.carmesim, 0.2, 1.6, 0.5, { fino: true }); for (let i = 0; i < 3; i++) triangulo(o, i % 2 ? COR.carmesim : COR.forte, 0.3 + i * 0.1, 1 + i * 0.35, 0.4 + i * 0.06, i % 2 === 1); octas.solta(o, 12, [COR.forte, COR.claro, COR.golpe], { f: 7, t: 0.11, d: 0.7, g: 6 }); estilhaca(o, 26, [COR.forte, COR.carmesim, COR.claro], { f: 9, t: 0.18, d: 0.5, g: 5, alonga: 1.9 }); },
    /** Brilhos que correm para a lâmina enquanto ele se prepara. */
    reuneOuro(b, dura) { const a = V(), c = V(), g = Array.from({ length: 16 }, () => ({ v: V().randomDirection().multiplyScalar(0.7 + Math.random() * 0.8), t: Math.random() * 0.5, u: Math.random() })), m = new T.InstancedMesh(OCTA, luz({ color: COR.forte }), 16); m.frustumCulled = false; m.renderOrder = 5; nasce(m, dura, (k) => { b.gume('Left', a, c); g.forEach((q, i) => { const w = limitaK((k - q.t) / (1 - q.t)), s = 0.07 * Math.sin(w * Math.PI); esc.copy(a).lerp(c, q.u).addScaledVector(q.v, 1 - w * w); m.setMatrixAt(i, m4.compose(esc, m.quaternion, V(s * 0.5, s * 1.6, s * 0.5))); }); m.instanceMatrix.needsUpdate = true; }); },
    brasasDaLanca(b) { const a = V(), c = V(); b.gume('Left', a, c); a.lerp(c, Math.random()); estilhaca(a, 1, [COR.forte, COR.golpe, COR.carmesim], { f: 1.2, g: 3, t: 0.1, d: 0.45, raio: 0.16 }); },
    rastroDeLuz(b) { const a = V(), c = V(); b.haste(a, c); estilhaca(c, 2, [COR.forte, COR.carmesim, COR.claro], { f: 0.8, g: 0, t: 0.12, d: 0.35, raio: 0.1, alonga: 1.4 }); },
    /** A lança cravada no chão: onda circular carmesim e dourada, rachaduras e pedras. */
    cravada(p, raio, b) { [[COR.carmesim, 1.06, 0.5, false], [COR.forte, 0.92, 0.42, false], [COR.golpe, 0.74, 0.46, true], [COR.claro, 0.52, 0.36, true]].forEach(([c, k, t, fino]) => anel(p, c, 0.3, raio * k, t, { chao: true, fino })); racha(p, raio * 0.62, COR.golpe); clarao(V(p.x, 0.5, p.z), COR.forte, 2); pedras.solta(V(p.x, 0.15, p.z), 18, ['#8a837e', COR.rocha, '#a59a90'], { f: 7, cima: 3, t: 0.16, d: 0.8, g: 15, raio: 0.4 }); for (let i = 0; i < 18; i++) { const a = i / 18 * 6.283; estilhaca(V(p.x + Math.cos(a) * 0.7, 0.2, p.z + Math.sin(a) * 0.7), 2, i % 3 ? [COR.forte, COR.golpe] : [COR.carmesim, '#ff6a5c'], { f: 9, g: 6, t: 0.18, dir: V(Math.cos(a), 0.3, Math.sin(a)), d: 0.5, alonga: 2.2, raio: 0.12 }); } if (b) fx.fio(b, [COR.claro, COR.forte], ['Left'], 0.5); },
    /** Vanguarda Imperial: o cabo da lança bate no chão. Três ondas hexagonais rentes ao piso, rachaduras e a luz que sobe pela haste. */
    finca(p, alcance, b) { for (let i = 0; i < 3; i++) anel(p, [COR.golpe, COR.forte, COR.claro][i], 0.3, alcance * (1.05 - i * 0.2), 0.42 + i * 0.07, { chao: true, fino: i > 0 }); racha(p, 1.7, COR.golpe); clarao(V(p.x, 0.3, p.z), COR.forte, 1.4); pedras.solta(V(p.x, 0.15, p.z), 12, ['#8a837e', COR.rocha, '#a59a90'], { f: 6, cima: 2.4, t: 0.14, d: 0.7, g: 15, raio: 0.25 }); for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283; estilhaca(V(p.x + Math.cos(a) * 0.5, 0.2, p.z + Math.sin(a) * 0.5), 2, [COR.golpe, COR.forte, COR.claro], { f: 8, g: 6, t: 0.16, dir: V(Math.cos(a), 0.22, Math.sin(a)), d: 0.42, alonga: 2, raio: 0.1 }); } fx.fio(b, [COR.forte, COR.golpe], ['Left'], 0.45); },
    /** Contra-Pulso: ondas hexagonais que saem da face do escudo. */
    /** Muralha de escudos de luz: sete placas hexagonais lado a lado que avançam juntas. */
    muralha(p, dir, alcance) {
      const g = new T.Group(), R = 0.6, placas = [[0, 0], [1, 0.5], [-1, 0.5], [1, -0.5], [-1, -0.5], [2, 0], [-2, 0]].map(([x, y], i) => { const a = new T.Mesh(HEXC, veu({ color: i ? COR.energia : COR.gelo })), b = new T.Mesh(HEX, luz({ color: i ? COR.energia : COR.aco })); for (const m of [a, b]) { m.position.set(x * R * 1.55, y * R * 1.8, -Math.abs(x) * 0.22); m.rotation.set(0, x * 0.2, 0); m.scale.setScalar(R); m.renderOrder = 5; g.add(m); } return [a, b, Math.abs(x)]; });
      g.rotation.y = Math.atan2(dir.x, dir.z); nasce(g, 0.46, (k) => { const v = 1 - (1 - k) ** 2; g.position.copy(p).addScaledVector(dir, v * alcance * 0.9); g.scale.setScalar(0.7 + 0.5 * v); for (const [a, b, x] of placas) { const q = limitaK(k * 9 - x) * (1 - k) ** 1.1; a.material.opacity = q * 0.34; b.material.opacity = q; } });
      clarao(p, COR.gelo, 1.9); anel(p, COR.energia, 0.5, alcance, 0.45, { chao: true }); centelhas.solta(p, 34, [COR.aco, COR.gelo, COR.energia], { f: 11, t: 0.15, dir, d: 0.5, firme: 0.7 });
    },
    pulso(p, dir, alcance) { for (let i = 0; i < 4; i++) { const m = new T.Mesh(i % 2 ? HEXF : HEX, luz({ color: [COR.energia, COR.gelo, COR.aco, COR.energia][i] })), at = i * 0.035; m.renderOrder = 5; nasce(m, 0.4 + at, (k) => { const t = Math.max(0, k * (0.4 + at) - at) / 0.4; m.visible = t > 0; m.position.copy(p).addScaledVector(dir, t * alcance * 0.85); m.rotation.y = Math.atan2(dir.x, dir.z); m.scale.setScalar(0.5 + t * 1.55); m.material.opacity = (1 - t) ** 1.1; }); } clarao(p, COR.gelo, 1.3); anel(p, COR.energia, 0.5, alcance, 0.45, { chao: true }); centelhas.solta(p, 22, [COR.aco, COR.gelo, COR.energia], { f: 11, t: 0.15, dir, d: 0.42, g: 1, alonga: 1.8 }); },
    /** Aparo: a estrela no ponto do contato e o hexágono que abre. */
    apara(p, dir, cor = COR.energia) { clarao(p, cor, 1.35); anel(p, cor, 0.2, 1.7, 0.4); anel(p, COR.claro, 0.15, 1.15, 0.3, { fino: true }); centelhas.solta(p, 16, [cor, '#ffffff', COR.gelo], { f: 9, t: 0.13, dir, d: 0.4, g: 5, alonga: 1.8 }); },
    // ---- Laminar
    /** Pós-imagem geométrica: o corpo em octaedros, parado onde estava. */
    fantasma(b, cores = [COR.carmesim, '#6d707c'], dur = 0.34, op = 0.55) { const n = CORPO.length, m = new T.InstancedMesh(OCTA, veu({ color: '#ffffff' }), n), x = V(), y = V(), v = V(); CORPO.forEach(([de, ate, r], i) => { b.osso(de, x); if (ate) b.osso(ate, y); else y.copy(x).add(V(0, 0.34, 0)); v.copy(y).sub(x); const L = v.length() || 0.1; q.setFromUnitVectors(Y, v.divideScalar(L)); m.setMatrixAt(i, m4.compose(x.lerp(y, 0.5), q, esc.set(r, L * 0.62, r))); m.setColorAt(i, c.set(cores[i % cores.length])); }); m.frustumCulled = false; m.renderOrder = 2; nasce(m, dur, (k) => { m.material.opacity = op * (1 - k) ** 1.3; }); },
    /** Clarão carmesim que corre pelo fio das lâminas, do punho à ponta. */
    fio(b, [claro, forte] = ['#ff5a62', COR.carmesim], lados = ['Left', 'Right'], dura = 0.3) { const o = new T.Group(), a = V(), d = V(), par = lados.map((l) => { const f = new T.Mesh(BRILHO, luz({ color: claro })), r = new T.Mesh(BRILHO, luz({ color: forte })); o.add(f, r); return [l, f, r]; }); nasce(o, dura, (k) => { const v = Math.min(1, k / 0.35); for (const [l, f, r] of par) { b.gume(l, a, d); const L = a.distanceTo(d), dir = d.clone().sub(a).normalize(); q.setFromUnitVectors(Y, dir); f.position.copy(a).lerp(d, v); f.quaternion.copy(q); f.scale.set(0.13, 0.26, 0.13); f.material.opacity = 1 - limitaK((k - 0.3) / 0.4); r.position.copy(a).lerp(d, v * 0.5); r.quaternion.copy(q); r.scale.set(0.05, L * v * 0.52 + 0.01, 0.05); r.material.opacity = 0.9 * (1 - k); } }); },
    /** Passos com o Fio de Navalha: triângulos que ficam no chão. */
    pegada(p, dir) { for (let i = 0; i < 2; i++) { const m = new T.Mesh(LASCA, veu({ color: i ? '#7b7e8a' : COR.carmesim })); m.rotation.set(-Math.PI / 2, 0, Math.atan2(-dir.x, -dir.z) + (Math.random() - 0.5) * 0.7); m.position.set(p.x + (Math.random() - 0.5) * 0.25, 0.035 + i * 0.004, p.z + (Math.random() - 0.5) * 0.25); const s = 0.1 + Math.random() * 0.09; m.renderOrder = 2; nasce(m, 0.5, (k) => { m.scale.setScalar(s * (1 + k * 0.4)); m.material.opacity = 0.85 * (1 - k); }); } },
    /** Sangramento metálico: lascas de prata e carmesim que caem. */
    sangra(p) { const o = V(p.x, p.y + 1.1 + Math.random() * 0.6, p.z); estilhaca(o, 4, [COR.carmesim, COR.sangue, COR.prata], { f: 1.8, g: 9, t: 0.1, d: 0.5, raio: 0.28, cima: 0.3, alonga: 1 }); },
    /** Marca da Execução Carmesim: um X aberto no chão, que espera alguns quadros. */
    marcaX(p, dir, raio, espera) { const b = Math.atan2(dir.x, dir.z); for (const s of [1, -1]) { const m = new T.Mesh(BRILHO, luz({ color: COR.carmesim })), n = new T.Mesh(BRILHO, luz({ color: '#ffffff' })); n.scale.set(0.4, 1, 0.4); m.add(n); m.position.set(p.x, 0.06, p.z); m.rotation.set(Math.PI / 2, 0, -(b + s * 0.75)); m.renderOrder = 4; nasce(m, espera + 0.25, (k) => { const t = k * (espera + 0.25), v = Math.min(1, t / 0.05); m.scale.set(0.12, raio * v, 0.12); m.material.opacity = n.material.opacity = t < espera ? 1 : 1 - (t - espera) / 0.25; }); } estilhaca(V(p.x, 0.15, p.z), 14, [COR.prata, '#b9bec9', COR.carmesim], { f: 6, cima: 1.6, t: 0.14, d: 0.4, g: 9, alonga: 2 }); },
    /** O dano da Execução: triângulos vermelhos que explodem do corte. */
    execucao(p, raio) { const o = new T.Group(), n = 18, ts = Array.from({ length: n }, (_, i) => { const m = new T.Mesh(LASCA, luz({ color: i % 3 ? COR.carmesim : '#ff7a7f' })), a = i / n * 6.283, r = 0.5 + Math.random() * 0.5; m.userData = { a, r, h: 0.4 + Math.random() * 1.7, s: 0.16 + Math.random() * 0.2, g: Math.random() * 6 }; o.add(m); return m; }); o.position.set(p.x, 0, p.z); nasce(o, 0.5, (k) => { const v = 1 - (1 - k) ** 3; for (const m of ts) { const u = m.userData; m.position.set(Math.sin(u.a) * u.r * raio * v, u.h * v + 0.15, Math.cos(u.a) * u.r * raio * v); m.quaternion.copy(camera.quaternion); m.rotateZ(u.g + k * 3); m.scale.setScalar(u.s * (1 - k * 0.6)); m.material.opacity = 1 - k * k; } }); clarao(V(p.x, 0.9, p.z), COR.carmesim, 2.1); anel(p, COR.carmesim, 0.4, raio * 1.1, 0.42, { chao: true }); anel(p, COR.prata, 0.3, raio * 0.8, 0.32, { chao: true, fino: true }); estilhaca(V(p.x, 0.5, p.z), 34, [COR.carmesim, '#ff7a7f', COR.sangue, COR.prata], { f: 11, cima: 1.8, t: 0.24, d: 0.55, g: 7, alonga: 0.8, raio: 0.3 }); },
    // ---- Lobisomem
    /** Fumaça geométrica: octaedros violeta-escuros que ficam para trás no salto e na esquiva. */
    fumaca(p, dir, n = 2) { octas.solta(p, n, ESCURO, { f: 1.6, g: -1.2, t: 0.1, d: 0.5, dir, raio: 0.36, cima: 0.6 }); if (Math.random() < 0.4) octas.solta(p, 1, [COR.eter], { f: 1.4, g: -1, t: 0.05, d: 0.5, dir, raio: 0.4 }); },
    /** Pós-imagem: o corpo em octaedros roxo-escuros, cada um com contorno magenta. */
    espectro(b) { const n = CORPO.length, o = new T.Group(), m = new T.InstancedMesh(OCTA, veu({ color: '#ffffff' }), n), t = new T.InstancedMesh(OCTA, luz({ color: COR.magenta, side: T.BackSide }), n), x = V(), y = V(), d = V(); CORPO.forEach(([de, ate, r], i) => { b.osso(de, x); if (ate) b.osso(ate, y); else y.copy(x).add(V(0, 0.34, 0)); d.copy(y).sub(x); const L = d.length() || 0.1; q.setFromUnitVectors(Y, d.divideScalar(L)); x.lerp(y, 0.5); m.setMatrixAt(i, m4.compose(x, q, esc.set(r, L * 0.62, r))); m.setColorAt(i, c.set(ESCURO[i % 4])); t.setMatrixAt(i, m4.compose(x, q, esc.set(r + 0.035, L * 0.62 + 0.05, r + 0.035))); }); m.frustumCulled = t.frustumCulled = false; t.renderOrder = 2; m.renderOrder = 3; o.add(t, m); nasce(o, 0.42, (k) => { m.material.opacity = 0.8 * (1 - k) ** 1.1; t.material.opacity = 0.85 * (1 - k) ** 1.6; }); },
    /** Partículas da máscara e das marcas: triângulos e losangos que sobem devagar. Com o Frenesi cheio, mais e mais claras. */
    eter(b, cheio) { const p = V(), l = Math.random() < 0.5 ? 'Left' : 'Right'; b.osso(['Head', l + 'Arm', l + 'ForeArm', 'Spine2', l + 'Hand'][Math.floor(Math.random() * 5)], p); if (Math.random() < 0.5) estilhaca(p, 1, [COR.eter, COR.magenta, COR.nucleo], { f: 0.6, g: -1.6, t: 0.058, d: 0.8, raio: 0.22 }); else octas.solta(p, 1, cheio ? [COR.nucleo, COR.magenta] : [COR.eter, COR.nucleo], { f: 0.5, g: -1.4, t: 0.029, d: 0.85, raio: 0.22 }); },
    /** Uma carga de Frenesi: um triângulo fino abre na altura do peito. */
    atica(b, n) { const p = V(); b.osso('Spine2', p); triangulo(p, COR.eter, 0.3, 0.75 + n * 0.2, 0.3, true); estilhaca(p, 5, [COR.eter, COR.magenta], { f: 3, g: 0, t: 0.1, d: 0.4, raio: 0.3 }); },
    /** Uivo: as marcas acendem, a máscara pulsa e a corrente solta faíscas violeta e ciano. */
    uivo(b) { const p = V(), e = V(); b.osso('Head', p); clarao(p.clone().setY(p.y + 0.12), COR.nucleo, 0.8); for (const [i, cor] of [COR.magenta, COR.nucleo, COR.eter].entries()) triangulo(p, cor, 0.25, 0.8 + i * 0.35, 0.36 + i * 0.12, i > 0); b.osso('Spine2', e); centelhas.solta(e.clone().addScaledVector(V(Math.sin(b.raiz.rotation.y), 0, Math.cos(b.raiz.rotation.y)), 0.35), 18, [COR.eter, COR.nucleo, COR.magenta, '#ffffff'], { f: 4.5, t: 0.09, d: 0.45, g: 6, alonga: 1.2, raio: 0.2 }); anel(b.raiz.position, COR.eter, 0.4, 2, 0.5, { chao: true, lados: 6, fino: true }); },
    /** Flash ciano nos braceletes de jade, ao aparar. */
    braceletes(b) { const p = V(); for (const l of ['Left', 'Right']) { b.osso(l + 'Hand', p); clarao(p, COR.nucleo, 0.7); octas.solta(p, 4, [COR.nucleo, '#c9f6ff'], { f: 3.5, g: 2, t: 0.06, d: 0.45 }); } },
    /** Vida roubada: losangos que correm do ponto ferido até `ate()`. */
    suga(de, ate, n = 12) { const o = new T.InstancedMesh(OCTA, veu({ color: '#ffffff' }), n), g = Array.from({ length: n }, () => ({ a: V().randomDirection().multiplyScalar(0.35 + Math.random() * 0.75), t: Math.random() * 0.35, s: 0.035 + Math.random() * 0.045 })), a = de.clone(), z = V(), p = V(); g.forEach((_, i) => o.setColorAt(i, c.set([COR.nucleo, COR.magenta, COR.eter, '#d8fbff'][i % 4]))); o.frustumCulled = false; o.renderOrder = 6; nasce(o, 0.62, (k) => { z.copy(ate()); g.forEach((e, i) => { const u = limitaK((k - e.t) / 0.62), w = u * u * (3 - 2 * u); p.copy(a).lerp(z, w).addScaledVector(e.a, Math.sin(Math.min(1, u * 1.1) * Math.PI)); q.setFromAxisAngle(Y, k * 14 + i); o.setMatrixAt(i, m4.compose(p, q, esc.set(e.s, e.s * 1.9, e.s).multiplyScalar(u >= 1 ? 0 : Math.min(1, k * 9)))); }); o.instanceMatrix.needsUpdate = true; o.material.opacity = 0.95; }, () => anel(ate(), COR.nucleo, 0.15, 0.6, 0.22, { fino: true })); },
    /** O núcleo da máscara dispara um fio de energia até o rosto do rival. */
    mascara(b, ate) { const a = V(), m = new T.Mesh(BRILHO, luz({ color: COR.nucleo })); b.osso('Head', a); a.y += 0.14; m.position.copy(a).lerp(ate, 0.5); m.quaternion.setFromUnitVectors(Y, V().copy(ate).sub(a).normalize()); const L = a.distanceTo(ate); nasce(m, 0.3, (k) => { m.scale.set(0.11 * (1 - k), L * 0.55, 0.11 * (1 - k)); m.material.opacity = 1 - k; }); clarao(a, COR.nucleo, 0.9); triangulo(ate, COR.nucleo, 0.9, 0.2, 0.3, true); },
    /** Preparação: triângulos e losangos correm para dentro do corpo enquanto ele se encolhe. */
    reune(b, dur) { const o = V(); let solta = 0; nasce(new T.Group(), dur, (k, dt) => { solta -= dt; if (!dt || solta > 0) return; solta = 0.012; b.osso('Spine1', o); const d = V().randomDirection(), p = o.clone().addScaledVector(d, 1.1); estilhaca(p, 1, [COR.eter, COR.magenta, COR.nucleo], { f: 0.1, g: 0, t: 0.12, d: 0.24, raio: 0.02, alonga: 1.6 }); cacos.ultimo.v.copy(d).multiplyScalar(-4.6); }); },
    /** Chute duplo: um rastro ciano sai das tornozeleiras e um losango abre no ponto do golpe. */
    fenda(b, dir) { const p = V(), m = V(); for (const l of ['Left', 'Right']) { b.osso(l + 'Foot', p); m.add(p); clarao(p, COR.nucleo, 0.75); estilhaca(p, 9, [COR.nucleo, '#d8fbff', COR.eter], { f: 7, g: 0, t: 0.14, d: 0.32, dir, alonga: 2.6 }); } m.multiplyScalar(0.5).addScaledVector(dir, 0.35); const r = Math.atan2(dir.x, dir.z); for (const [i, cor] of [COR.nucleo, COR.magenta].entries()) { const t = new T.Mesh(new T.RingGeometry(0.8 - i * 0.1, 0.96, 4, 1), luz({ color: cor })); t.userData.proprio = true; t.position.copy(m); t.rotation.set(0, r, 0, 'YXZ'); t.renderOrder = 5; nasce(t, 0.32 + i * 0.08, (k) => { const s = 0.3 + (1.1 + i * 0.5) * (1 - (1 - k) ** 3); t.scale.set(s * 0.62, s, 1); t.material.opacity = (1 - k) ** 1.2; }); } },
    /** Dreno da Máscara: pulso triangular rente ao chão, garras cravadas em volta e lascas que voltam para ele. */
    dreno(p, dir, raio) {
      for (const [i, cor] of [COR.eter, COR.nucleo, COR.magenta].entries()) { const m = new T.Mesh(i ? TRIF : TRI, luz({ color: cor })); m.rotation.set(-Math.PI / 2, 0, dir + i * Math.PI / 3); m.position.set(p.x, 0.05 + i * 0.012, p.z); m.renderOrder = 4; nasce(m, 0.5 + i * 0.09, (k) => { m.scale.setScalar(0.3 + raio * 1.5 * (1 - i * 0.14) * (1 - (1 - k) ** 3)); m.material.opacity = (1 - k) ** 1.3; }); }
      racha(p, raio * 0.8, COR.eter); clarao(V(p.x, 0.5, p.z), COR.magenta, 1.6); const n = 12;
      for (let i = 0; i < n; i++) { const a = dir + i / n * 6.283, d = V(Math.sin(a), 0, Math.cos(a)), r = raio * (0.55 + (i % 2) * 0.22), m = new T.Mesh(BRILHO, veu({ color: i % 3 ? COR.eter : COR.nucleo })); m.position.set(p.x + d.x * r, 0, p.z + d.z * r); m.rotation.set(0.35, a, 0, 'YXZ'); m.renderOrder = 5; nasce(m, 0.44, (k) => { const s = Math.min(1, k * 6) * (1 - limitaK((k - 0.45) / 0.55)); m.scale.set(0.13, 1.05 * s + 0.001, 0.13); m.material.opacity = 0.9; }); }
      estilhaca(V(p.x, 0.4, p.z), 28, [COR.eter, COR.magenta, COR.nucleo], { f: 8, cima: 1.8, t: 0.19, d: 0.55, g: 6, alonga: 1, raio: 0.4 }); octas.solta(V(p.x, 0.3, p.z), 16, [...ESCURO, COR.eter], { f: 5, cima: 1.6, t: 0.13, d: 0.7, g: 5, raio: 0.4 });
    },
    // ---- Autômato
    /** Sopro curto por uma junta: cotovelo ou calcanhar. */
    sopro(p, dir, n = 5) { vapor(p, dir, n, { f: 4.5, r: 0.11, d: 0.45, abre: 0.3, atrito: 4, quente: 0.45 }); estilhaca(p, 3, [COR.ambar, COR.brasa, COR.vapor], { f: 5, g: 0, t: 0.09, d: 0.25, dir, alonga: 2 }); },
    /** Alívio Térmico: a caldeira solta vapor escaldante em todas as direções. */
    alivio(p, raio) { clarao(V(p.x, 1.5, p.z), COR.ambar, 1.7); for (const [r, cor, f] of [[raio * 1.1, COR.ambar, false], [raio * 0.85, COR.vapor, true], [raio * 1.3, COR.brasa, true]]) anel(p, cor, 0.4, r, 0.5, { chao: true, fino: f }); for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283, d = V(Math.cos(a), 0.12 + (i % 3) * 0.28, Math.sin(a)); vapor(V(p.x + d.x * 0.5, 0.5 + (i % 3) * 0.55, p.z + d.z * 0.5), d, 1, { f: 8.5, r: 0.27, d: 0.85, abre: 0.12, atrito: 3.6, sobe: 0.9, quente: 0.5 }); } estilhaca(V(p.x, 1.2, p.z), 22, [COR.ambar, COR.brasa, COR.vapor], { f: 9, t: 0.14, d: 0.45, g: 2, alonga: 2 }); },
    /** Vapor do peito à queima-roupa, no agarrão. */
    descarga(p, dir) { clarao(p, COR.ambar, 1.4); anel(p, COR.golpe, 0.3, 1.6, 0.36); vapor(p, dir, 18, { f: 9, r: 0.22, d: 0.8, abre: 0.4, atrito: 4, quente: 0.5 }); estilhaca(p, 18, [COR.ambar, COR.brasa, COR.vapor], { f: 10, t: 0.15, dir, d: 0.4, g: 2, alonga: 2.4 }); },
    petalas, racha,
    // ---------- Laminar Lord: pétalas, dissolver e o jardim ----------
    /** Uma Pétala Maldita gruda no peito do alvo. */
    semeia(b, p, n) { const o = V(), a = n * 1.257 + 0.4, m = new T.Mesh(PETALA, veu({ color: n >= 4 ? '#ff5a4a' : COR.carmesim })); m.renderOrder = 6; petalas(p, 4, { f: 2.6 }); nasce(m, 0.75, (k) => { b.osso('Spine2', o); m.position.set(o.x + Math.cos(a) * 0.4, o.y + 0.12 + Math.sin(a) * 0.4, o.z + Math.sin(a) * 0.15); m.quaternion.copy(camera.quaternion); m.rotateZ(a - Math.PI / 2); m.scale.setScalar((k < 0.15 ? 2 - k * 6.6 : 1) * 0.15); m.material.opacity = 1 - k ** 4; }); },
    /** As pétalas marcadas explodem juntas: cinco cortes que saem do mesmo ponto. */
    desabrocha(b) { const o = V(); b.osso('Spine2', o); clarao(o, '#ff6a5a', 1.7); anel(o, COR.carmesim, 0.3, 1.9, 0.4); anel(o, '#ffd3cb', 0.2, 1.4, 0.34, { fino: true }); q.copy(camera.quaternion); for (let i = 0; i < 5; i++) { const a = i * 1.2566 + 0.3, d = V(Math.cos(a), Math.sin(a), 0).applyQuaternion(q); fx.risco(o.clone().addScaledVector(d, 0.15), o.clone().addScaledVector(d, 1.35), i % 2 ? '#ffd3cb' : COR.carmesim, 0.3); } petalas(o, 34, { f: 6, raio: 0.3, d: 1.3, t: 0.09 }); estilhaca(o, 14, [COR.carmesim, COR.sangue, COR.prata], { f: 9, t: 0.15, d: 0.45, g: 5, alonga: 1.9 }); },
    /** O corpo se desfaz em pétalas brancas e vermelhas. */
    dissolve(b) { const x = V(), y = V(); fx.fantasma(b, [COR.carmesim, '#f7e9e4'], 0.36, 0.6); for (const [de, ate, r] of CORPO) { b.osso(de, x); if (ate) b.osso(ate, y); else y.copy(x); petalas(x.lerp(y, 0.5), 6, { f: 1.8, raio: r, d: 1.1, cima: 1, t: 0.085 }); } anel(b.raiz.position, COR.carmesim, 0.3, 1.5, 0.4, { chao: true }); },
    refaz(b) { const x = V(); fx.fantasma(b, ['#f7e9e4', COR.carmesim], 0.3, 0.55); b.osso('Spine2', x); petalas(x, 16, { f: 3, raio: 0.45, d: 0.8 }); anel(x, '#ffd3cb', 1.2, 0.3, 0.26, { fino: true }); },
    /** Fio de pétalas de um ponto ao outro. */
    correPetalas(a, b) { const d = b.clone().sub(a), n = 14; for (let i = 0; i < n; i++) petalas(V().copy(a).addScaledVector(d, i / n).add(V(0, Math.sin(i / n * Math.PI) * 0.5, 0)), 1, { f: 0.8, raio: 0.2, dir: d.clone().normalize() }); },
    /** Corte em X que floresce no alvo. */
    xisFloral(p, dir) { const lado = V(dir.z, 0, -dir.x); for (const s of [1, -1]) { const d = lado.clone().multiplyScalar(s).add(V(0, 1, 0)).normalize(); fx.risco(p.clone().addScaledVector(d, -1.35), p.clone().addScaledVector(d, 1.35), '#ffffff', 0.34); fx.risco(p.clone().addScaledVector(d, -1.6), p.clone().addScaledVector(d, 1.6), COR.carmesim, 0.5); } corola(p, 1.15, 0.55, { deBruco: false }); clarao(p, '#ff6a5a', 1.8); petalas(p, 40, { f: 6.5, raio: 0.3, d: 1.4, t: 0.09 }); anel(p, COR.carmesim, 0.3, 2, 0.42); },
    /** Pétalas correm em círculo, do chão até acima da cabeça, enquanto dura a habilidade. */
    tempestade(lut, J, antes) {
      const n = 130, m = new T.InstancedMesh(PETALA, veu({ vertexColors: true }), n), dur = antes + J.abre / 60 + 0.25, L = Array.from({ length: n }, (_, i) => ({ a: Math.random() * 6.283, r: 0.55 + 0.45 * Math.sqrt(Math.random()), h: Math.random(), w: 3.4 + Math.random() * 3, s: 0.07 + Math.random() * 0.07, g: Math.random() * 6 })), o = V(), e = V(1, 0.4, 0.2).normalize(), centro = lut.p.clone(); m.frustumCulled = false; m.renderOrder = 4; L.forEach((_, i) => m.setColorAt(i, c.set(FLORAL[i % FLORAL.length])));
      nasce(m, dur, (k) => { const t = k * dur; if (!lut.jardim && t > antes + 0.12) m.userData.fim ??= t; const some = m.userData.fim ? Math.max(0, 1 - (t - m.userData.fim) / 0.25) : 1, cresce = limitaK(t / antes), R = J.raio * (0.35 + 0.65 * cresce * cresce); L.forEach((p, i) => { const a = p.a + t * p.w, r = R * p.r * (1 + 0.05 * Math.sin(t * 5 + p.g)); o.set(centro.x + Math.cos(a) * r, 0.15 + ((p.h + t * 0.5) % 1) * 2.6 * (0.4 + 0.6 * cresce), centro.z + Math.sin(a) * r); q.setFromAxisAngle(e, p.g + t * 6 + a); m.setMatrixAt(i, m4.compose(o, q, esc.setScalar(p.s * (0.4 + 0.6 * cresce) * some))); }); m.instanceMatrix.needsUpdate = true; m.material.opacity = Math.min(1, cresce * 1.4) * some; });
    },
    /** A katana cravada: rachadura, anéis no limite do círculo e um sopro de pétalas. */
    brotaJardim(p, raio) { anel(p, COR.carmesim, 0.4, raio * 1.12, 0.5, { chao: true }); anel(p, '#ff8a76', 0.3, raio * 0.8, 0.42, { chao: true, fino: true }); anel(p, COR.sangue, raio * 1.15, raio * 1.05, 0.95, { chao: true, fino: true }); racha(p, 1.5, COR.carmesim); clarao(V(p.x, 0.4, p.z), '#ff6a5a', 1.6); for (let i = 0; i < 24; i++) { const a = i / 24 * 6.283, d = V(Math.cos(a), 0.35, Math.sin(a)); petalas(V(p.x + d.x * 0.6, 0.2, p.z + d.z * 0.6), 1, { f: 9, dir: d, firme: 0.9, d: 1.1, t: 0.09 }); } },
    /** Só se vê o rasgo que fica no ar, fino, atravessando o alvo. */
    corteInvisivel(p, n) { const a = [0.5, -0.7, 2.5, -0.15, 1.2][n - 1], d = V(Math.cos(a), Math.sin(a), 0).applyQuaternion(camera.quaternion); fx.risco(p.clone().addScaledVector(d, -2), p.clone().addScaledVector(d, 2), '#ffffff', 0.26); fx.risco(p.clone().addScaledVector(d, -2.3), p.clone().addScaledVector(d, 2.3), COR.carmesim, 0.42); petalas(p, 7, { f: 4.5, dir: d, raio: 0.25 }); },
    /** A flor abre no chão em `espera` segundos e estoura. */
    florGigante(p, raio, espera) { corola(p.clone().setY(0.04), raio, espera, { deBruco: true }); anel(p, COR.carmesim, raio * 1.1, raio * 0.5, espera + 0.1, { chao: true, fino: true }); vivos.push({ o: new T.Group(), t: 0, dur: espera, anda() {}, fim() { clarao(V(p.x, 1, p.z), '#ff6a5a', 2.6); anel(p, COR.carmesim, 0.5, raio * 1.35, 0.5, { chao: true }); anel(V(p.x, 1.1, p.z), '#ffd3cb', 0.4, 2.4, 0.4, { fino: true }); petalas(V(p.x, 0.7, p.z), 70, { f: 9, cima: 2, raio: 0.7, d: 1.6, t: 0.11 }); estilhaca(V(p.x, 0.5, p.z), 24, [COR.carmesim, '#ff7a6a', COR.sangue], { f: 11, cima: 2.2, t: 0.22, d: 0.55, g: 7, alonga: 0.8, raio: 0.4 }); } }); },
    /** Queda do Pisão de Caldeira: riscos verticais acima dele. */
    mergulho(p) { estilhaca(V(p.x, p.y + 2, p.z), 2, [COR.ambar, COR.claro, COR.vapor], { f: 0.6, g: -14, t: 0.12, d: 0.22, raio: 0.45, alonga: 5, cima: 3 }); },
    esquiva(p, dir, [forte, claro] = [COR.energia, COR.gelo]) { anel(p, forte, 0.3, 1.25, 0.4, { chao: true }); estilhaca(p.clone().setY(1), 16, [forte, claro], { f: 7, g: 0, t: 0.16, dir: dir.clone().negate(), alonga: 3, d: 0.3, raio: 0.6, cima: 0 }); },
    poeira(p, n, f = 2.2) { estilhaca(V(p.x, 0.1, p.z), n, [COR.poeira, '#8a7a6a', '#c2ad93'], { f, g: 2.5, t: 0.13, d: 0.5, cima: 0.8, raio: 0.25 }); },
    limpa() { pocas.length = marcas.length = 0; for (const r of [cacos, pedras, centelhas, octas, folhas]) for (const e of r.lista) e.vida = Math.min(e.vida, 0.001); for (const v of vivos.splice(0)) { v.solta?.(); descarta(v.o); } for (const e of nuvens) e.vida = Math.min(e.vida, 0.001); passoVapor(0.01); fx.limpaNevoa(); fx.apagaFogo(); fx.limpaTempo(); fx.limpaAreia(); fx.limpaPalha(); },
    passo(dt, limite) {
      borda = limite;      for (const r of [cacos, pedras, centelhas, octas, folhas]) r.passo(dt); passoVapor(dt); fx.passoNevoa(dt); fx.passoFogo(dt); fx.passoTempo(dt); fx.passoAreia(dt); fx.passoPalha(dt); for (let i = pocas.length - 1; i >= 0; i--) if (pocas[i].fora) pocas.splice(i, 1);
      for (let i = vivos.length - 1; i >= 0; i--) { const v = vivos[i]; v.t += dt; if (v.t >= v.dur) { v.fim?.(); descarta(v.o); vivos.splice(i, 1); } else v.anda(v.t / v.dur, dt); }
    },
  };
  Object.assign(fx, criarRaios({ cena, camera, nasce, veu, luz, estilhaca, pedras: pedras.solta, clarao, anel, racha, placa: fx.placa })); // o raio negro do Trovão
  Object.assign(fx, criarSombras({ cena, camera, nasce, veu, luz, estilhaca, octas: octas.solta, pedras: pedras.solta, clarao, anel, escurece: fx.escurece })); // o manto do Guerreiro das Sombras
  Object.assign(fx, criarFogo({ cena, camera, nasce, veu, luz, estilhaca, pedras: pedras.solta, vapor, clarao, anel, racha, cratera: fx.cratera, fantasma: fx.fantasma, escurece: fx.escurece })); // o fogo do Guerreiro das Chamas
  Object.assign(fx, criarTempo({ cena, camera, nasce, veu, luz, reserva, chapado, estilhaca, pedras: pedras.solta, clarao, anel, racha, fantasma: fx.fantasma })); // a fumaça e os fragmentos do Don Cronos
  Object.assign(fx, criarAreia({ cena, camera, nasce, veu, luz, reserva, chapado, estilhaca, pedras: pedras.solta, vapor, clarao, anel, racha, fantasma: fx.fantasma, facho: fx.facho })); // a areia do Anúbis
  Object.assign(fx, criarPalha({ cena, camera, nasce: fx.nasceNaCor, veu, luz, reserva, chapado, estilhaca, pedras: pedras.solta, clarao, anel, racha, fogo: fx })); // a palha, a foice e as balas do Espantalho
  Object.assign(fx, criarTrio({ camera, nasce, veu, luz, reserva, chapado, estilhaca, pedras: pedras.solta, vapor, clarao, anel, racha, talho, lua, fx })); // as três variantes: basalto e âmbar, reagente e fumaça, arcos das bobinas
  Object.assign(fx, criarEclipse({ camera, veu, luz, estilhaca, pedras: pedras.solta, clarao, anel, racha, lua, fx })); // as zonas de brasa, o sol negro e as correntes do Arauto do Eclipse
  { const { tinge, retinge } = fx; fx.tinge = (l) => [tinge(l), fx.tingeTrio(l)]; fx.retinge = ([a, b]) => { retinge(a); fx.retingeTrio(b); }; }
  /** Manda a placa de vídeo montar já, enquanto os lutadores entram, os programas que só apareceriam no primeiro golpe de cada tipo: no meio da luta isso trava o jogo por um instante. Vale para a sessão inteira. */
  let pronto = false; fx.prepara = () => {
    if (pronto) return; pronto = true; const g = new T.Group(), pinta = (o, n) => o.clone().setAttribute('color', new T.Float32BufferAttribute(new Float32Array(o.attributes.position.count * n), n));
    const cheio = new T.OctahedronGeometry(1, 0), tinta = pinta(caco, 3), avesso = () => new T.MeshBasicMaterial({ side: T.BackSide, fog: false }), vivo = { vertexColors: true };
    for (const [o, m] of [[caco, luz()], [tinta, luz()], [HEX, luz()], [tinta, luz(vivo)], [pinta(caco, 4), luz(vivo)]]) g.add(new T.Mesh(o, m));
    for (const [o, m] of [[caco, luz()], [caco, luz({ side: T.FrontSide })], [tinta, luz()], [HEX, luz()], [tinta, luz(vivo)], [tinta, luz({ side: T.BackSide })], [cheio, avesso()], [cheio, new T.MeshToonMaterial()], [pinta(cheio, 3), avesso()], [pinta(cheio, 3), new T.MeshToonMaterial({ ...vivo, side: T.DoubleSide })]]) g.add(new T.InstancedMesh(o, m, 1));
    g.add(...fx.amostraRaio(), ...fx.amostraFogo(), ...fx.amostraTempo(), ...fx.amostraAreia(), ...fx.amostraPalha(), ...fx.amostraEclipse()); render.compile(g, camera, cena);
  };
  fx.defesa = criarDefesas(fx, COR); // a defesa própria de cada lutador: escudo de magia, corpo ou arma
  fx.provoca = criarCena({ cena, vivos, fx: Object.assign(Object.create(fx), { camera, veu, luz, anel, clarao, estilhaca, racha, petalas, vapor, centelhas: centelhas.solta, octas: octas.solta, pedras: pedras.solta }), ceu: (c, k) => fx.clima?.(c, k) }); // as provocações: uma cena por lutador
  return fx;
}

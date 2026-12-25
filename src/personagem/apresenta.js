// A apresentação de cada lutador, logo depois de ele sair pelo portão (entradas.js): uma sequência com os golpes de verdade e o número dele, com a câmera trocando de plano.
// `golpes`: comandos dados em ordem (S soco, C chute, F forte, E esquiva, P pulo; T0 a T2 trocam a arma da Sombra); um número é uma pausa em segundos.
// `planos` e `show.planos`: [segundo, plano da câmera]; os planos estão em abertura.js. As poses do número são a ação `show` de animacoes/shows.js.
// `show.onde(t)` = [frente, alto, lado, giro em radianos], a partir de onde ele estava; `marcos` = [segundo, o que a arena sente]; `sempre` roda a cada quadro.
import * as T from 'three';
import { COR } from './efeitos.js';
import { peca, rocha, sorte, vai } from './provocacoes/base.js';

const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), limita = T.MathUtils.clamp, dirDe = (a) => V(Math.sin(a), 0, Math.cos(a)), TAU = Math.PI * 2;
const parte = (t, de, ate) => limita((t - de) / (ate - de), 0, 1), macio = (t, de, ate) => { const x = parte(t, de, ate); return x * x * (3 - 2 * x); }, arco = (t, de, ate, h) => { const k = parte(t, de, ate); return 4 * h * k * (1 - k); };
const TERRA = ['#4a3527', '#5a4230', '#6b4a32'], PEDRA = ['#7d7c84', '#5d5c66', '#94929a'], FOLHA = ['#6f9a3c', '#a6c04a', '#486d2b', '#e0c04a'];

/** A rocha que o Bruto arranca do chão: sobe com as mãos dele e some quando se parte (o resto são os cacos). */
export const PEDREGULHO = (P) => {
  const m = P.malha(peca(rocha(0.62, 5, [1.25, 0.95, 1], 18), (c, n) => (n.y > 0.5 ? '#97959e' : PEDRA[Math.floor(sorte(c.x * 7 + c.y * 5 + c.z * 3) * 3)])), { u: P.estado(P.lume, { topo: 4 }), larg: 0.03, onde: P.raiz }), a = V(), b = V(); m.visible = false;
  return { marcos: [], resto: 0.05, anda({ t, fim }) { m.visible = t > 1.7 && !fim; P.osso('LeftHand', a); P.osso('RightHand', b); a.add(b).multiplyScalar(0.5); const k = vai(t, 1.7, 2.12), alto = vai(t, 2.1, 2.46); m.position.copy(a).addScaledVector(P.dir, 0.3 * (1 - alto)); m.position.y = a.y - 0.5 * (1 - k) + 0.3 * alto; m.rotation.set(0.5 * k, 0.6, 0.3 * alto); } };
};

export function criarApresenta({ fx, som, treme }) {
  const p = V(), q = V(), osso = (l, n, v = p) => { l.b.osso(n, v); return v; }, tom = (l) => '#' + l.b.cor.energia.value.getHexString(), chao = (l, frente = 0, lado = 0) => { const f = dirDe(l.dir); return l.p.clone().setY(0).addScaledVector(f, frente).add(V(f.z, 0, -f.x).multiplyScalar(lado)); };
  const aro = (l, cor, r = 2, op = {}) => fx.anel(l.p.clone().setY(0), cor, 0.3, r, 0.5, { chao: true, ...op }), pula = (l) => { som('pulo'); fx.poeira(l.p, 10, 3); }, varre = (l, o, forte = false, estilo = l.nat.estilo) => fx.arco(l, { raio: 1.9, alto: 1.3, ...o }, forte, estilo);
  const mao = (l, n, cor, tam = 0.9) => fx.clarao(osso(l, n), cor, tam), risca = (l, incl, larg, cor, alto = 1.2, dur = 0.34) => { const f = dirDe(l.dir), d = V(f.z, 0, -f.x).multiplyScalar(Math.cos(incl)).setY(Math.sin(incl)), c = l.p.clone().setY(alto).addScaledVector(f, 1.1); fx.risco(c.clone().addScaledVector(d, -larg), c.clone().addScaledVector(d, larg), cor, dur); };
  return {
    original: { golpes: 'S S F .2 C C .2 S C C .2 P F', planos: [[0, 'lado'], [1.5, 'baixo'], [3, 'frente']], show: {
      planos: [[0, 'lado'], [1.12, 'baixo'], [1.9, 'orbita'], [2.95, 'alto'], [3.75, 'frente'], [5, 'rosto'], [5.6, 'pose']],
      onde: (t) => [2 * parte(t, 0.5, 1.14), arco(t, 0.5, 1.14, 1.5), 0],
      marcos: [[0.5, pula], [1.14, (l) => { fx.racha(chao(l, 0.4), 1.5, tom(l)); fx.pedras(chao(l, 0.4).setY(0.1), 14, TERRA, { f: 4.5, cima: 2, t: 0.12, d: 0.8, g: 12, raio: 0.4 }); aro(l, tom(l), 2.4); som('pisao'); som('madeira'); treme(0.16); }], [1.95, () => { som('esquiva'); som('petalas'); }],
        [3.14, (l) => { for (let i = 0; i < 6; i++) { const a = i * 1.047, c = chao(l, Math.cos(a) * 1.7, Math.sin(a) * 1.7); fx.racha(c, 0.9, tom(l)); fx.pedras(c.setY(0.1), 5, TERRA, { f: 4, cima: 2.4, t: 0.12, d: 0.8, g: 12, raio: 0.3 }); } fx.pancada(chao(l, 0.5), 2.2, 'fogo'); aro(l, tom(l), 4); aro(l, '#ffffff', 3, { fino: true }); som('terremoto'); som('raiz'); treme(0.24); }],
        [3.9, () => som('florada')], [5.02, (l) => { osso(l, 'LeftHand', q); osso(l, 'RightHand').lerp(q, 0.5); fx.clarao(p, tom(l), 1.7); fx.estilhaca(p, 18, ['#c98f4e', '#a87444', tom(l)], { f: 6, t: 0.12, d: 0.5, g: 8 }); aro(l, tom(l), 2.8); l.b.acender(tom(l), 1.3, true); som('def_raizes'); som('forte'); treme(0.12); }], [5.66, () => som('soco')]],
      sempre: (l, t) => { if (t > 1.95 && t < 2.8) for (const n of ['LeftHand', 'RightHand']) fx.petalas(osso(l, n), 2, { cores: FOLHA, f: 1.6, g: 0.6, d: 1.2, t: 0.1 }); if (t > 3.8 && t < 5) fx.petalas(chao(l, (Math.random() - 0.5) * 3, (Math.random() - 0.5) * 3).setY(0.1), 1, { cores: FOLHA, f: 0.5, g: -2.6, cima: 1, d: 1.4, t: 0.11 }); } } },

    bruto: { golpes: 'S S S .2 C S C .3 P F', planos: [[0, 'frente'], [1.7, 'lado'], [3, 'baixo']], show: {
      planos: [[0, 'baixo'], [1.3, 'lado'], [2.3, 'costas'], [3.25, 'rosto'], [3.9, 'frente'], [5.2, 'chao']],
      onde: () => [0, 0, 0], prop: true,
      marcos: [...[[0.54, 0.4], [1.08, -0.4]].map(([s, x]) => [s, (l) => { const c = chao(l, 0.3, x); fx.cratera(c, 1.4); fx.pancada(c, 1.8, 'pedra'); fx.poeira(c, 16, 5); fx.pedras(c.clone().setY(0.1), 10, PEDRA, { f: 5, cima: 2.4, t: 0.14, d: 0.8, g: 12, raio: 0.6 }); aro(l, COR.argila, 3.2); som('pisao'); som('terremoto'); treme(0.26); }]),
        [1.72, (l) => { fx.cratera(chao(l, 1), 1.2); fx.pedras(chao(l, 1), 14, PEDRA, { f: 4, cima: 2.2, t: 0.13, d: 0.7, g: 12, raio: 0.6 }); som('quebra'); som('pedra'); treme(0.12); }], [2.4, () => som('subgrave')],
        [3.46, (l) => { osso(l, 'Head'); p.y += 0.25; fx.pedras(p, 34, PEDRA, { f: 7, cima: 1.4, t: 0.2, d: 1, g: 13, raio: 0.5 }); fx.poeira(l.p, 20, 4); fx.clarao(p, COR.argila, 2.2); fx.anel(p, COR.argila, 0.3, 2.2, 0.35); som('quebra'); som('esmaga'); treme(0.24); }],
        ...[4.2, 4.36, 4.52, 4.68, 4.84].map((s) => [s, (l) => { osso(l, 'Spine2'); fx.anel(p, COR.argila, 0.2, 1, 0.24, { fino: true }); fx.estilhaca(p, 5, [COR.argila, COR.rocha], { f: 3.6, t: 0.1, d: 0.4, g: 8 }); som('def_pedra'); treme(0.04); }]),
        [5.38, (l) => { for (const r of [2.4, 3.6, 5]) aro(l, COR.argila, r, { fino: r > 3 }); fx.poeira(l.p, 26, 6); l.b.acender(COR.argila, 1.4, true); som('leao'); som('terremoto'); treme(0.26); }]] } },

    septico: { golpes: 'S S S S .2 C S S .2 C S F', planos: [[0, 'lado'], [1.6, 'frente']], show: {
      planos: [[0, 'rosto'], [1.3, 'alto'], [2.5, 'frente'], [4.3, 'rosto'], [5.4, 'chao']],
      onde: (t) => [0.8 * macio(t, 2.74, 3.8), 0, 0],
      marcos: [...[0.36, 0.7, 1.02].map((s) => [s, (l) => { osso(l, 'Spine2'); fx.estilhaca(p, 14, [COR.acido, COR.lodo, COR.bile], { f: 4, cima: 1.6, t: 0.13, d: 0.7, g: 11, raio: 0.4 }); l.b.acender(COR.bile, 0.9, true); som('lodo'); }]), [1.6, () => { som('garra'); som('ruptura'); }],
        [2.44, (l) => { aro(l, COR.acido, 3); fx.pancada(chao(l), 2, 'acido'); som('coluna'); treme(0.14); }], [2.88, (l) => { varre(l, { incl: 0.75, de: 2, ate: -1, raio: 2.3, alto: 1.5 }, true); som('garra'); }], [3.7, (l) => { varre(l, { incl: -0.7, de: -2, ate: 1.2, raio: 2.3, alto: 1.4 }, true); fx.goteja(osso(l, 'RightHand'), 8); som('garra'); som('execucao'); treme(0.08); }],
        [4.6, () => som('lodo')], [5.5, (l) => { osso(l, 'RightHand'); fx.pancada(chao(l, 0.7), 1.6, 'acido'); aro(l, COR.bile, 3.2); fx.vapor(osso(l, 'Head'), V(0, 0.4, 0), 14, { f: 3, r: 0.24, d: 0.9, abre: 1, atrito: 3, cor: ['#c4d650', '#93a836', '#6f8428'] }); l.b.acender(COR.bile, 1.4, true); som('coluna'); som('acido'); treme(0.16); }]],
      sempre: (l, t) => { if (t > 1.6 && t < 2.44) { osso(l, 'RightHandMiddle2').setY(0.08); fx.goteja(p, 5); fx.estilhaca(p, 2, [COR.acido, COR.bile], { f: 2.6, cima: 1.6, g: 8, t: 0.12, d: 0.5 }); } else if (t > 4.5 && t < 5.3) fx.goteja(osso(l, 'RightHand'), 2); else if (Math.random() < 0.3) fx.goteja(osso(l, 'RightHand'), 1); } } },

    vanguarda: { golpes: 'S S C .2 C S C .2 F F', planos: [[0, 'lado'], [1.5, 'baixo']], show: {
      planos: [[0, 'lado'], [1.5, 'largo'], [2.36, 'baixo'], [3.25, 'frente'], [4.3, 'chao'], [5.3, 'pose']],
      onde: (t) => [2.4 * parte(t, 1.68, 2.38), arco(t, 1.68, 2.38, 1.7), 0],
      marcos: [[0.32, (l) => { varre(l, { incl: 0.1, de: 2.4, ate: -2.4, raio: 2 }, false, 'aco'); som('haste'); }], [0.64, (l) => { varre(l, { incl: -0.1, de: 2.4, ate: -2.4, raio: 2.2 }, true, 'aco'); som('investida'); }], [1.02, (l) => { const f = dirDe(l.dir); fx.muralha(chao(l, 0.9).setY(1.1), f, 1.9); aro(l, COR.energia, 2.6); som('trombada'); som('def_escudo'); treme(0.14); }], [1.68, pula],
        [2.38, (l) => { fx.pancada(chao(l, 0.6), 2, 'aco'); fx.racha(chao(l, 0.6), 1.6, COR.energia); fx.poeira(l.p, 18, 5); aro(l, COR.energia, 3.8); aro(l, '#ffffff', 2.8, { fino: true }); som('pisao'); som('def_escudo'); treme(0.24); }],
        ...[3.44, 3.74, 4.02].map((s) => [s, (l) => { osso(l, 'RightHand'); fx.anel(p, COR.energia, 0.15, 0.85, 0.26); fx.centelhas(p, 10, [COR.aco, COR.gelo], { f: 5, t: 0.1, d: 0.3 }); som('def_escudo'); treme(0.035); }]),
        [4.42, (l) => { mao(l, 'RightHand', COR.energia, 1.6); fx.facho(l.p.clone().setY(0), [COR.energia, '#ffffff'], 0.9, 0.9); som('brado'); som('torcida'); l.b.acender(COR.energia, 1.3, true); }], [5.4, (l) => { aro(l, COR.energia, 3); fx.poeira(l.p, 10, 3); som('escudo'); som('pisao'); }]] } },

    imperial: { golpes: 'S S F .2 C S C .2 F', planos: [[0, 'lado'], [1.9, 'frente']], show: {
      planos: [[0, 'chao'], [1.2, 'orbita'], [1.95, 'lado'], [3.15, 'baixo'], [4.1, 'frente'], [5.5, 'pose']],
      onde: (t) => [2.3 * parte(t, 2.52, 3.2), arco(t, 2.52, 3.2, 1.9), 0],
      marcos: [...[0.32, 0.52, 0.72, 0.92, 1.1].map((s) => [s, (l) => { som('haste'); fx.anel(l.p.clone().setY(2.3), COR.forte, 0.7, 1.7, 0.26, { chao: true, fino: true }); }]), [1.3, (l) => { varre(l, { incl: 0.05, de: 2.6, ate: -2.6, raio: 2.6 }, true); som('investida'); }],
        [1.98, (l) => { const f = dirDe(l.dir); fx.risco(l.p.clone().setY(1.3).addScaledVector(f, 0.6), l.p.clone().setY(1.3).addScaledVector(f, 3.6), COR.forte, 0.3); aro(l, COR.forte, 2); som('haste'); som('shing'); treme(0.06); }], [2.52, pula], [3.2, (l) => { fx.cravada(chao(l, 0.7), 2.4, l.b); fx.racha(chao(l, 0.7), 1.6, COR.forte); fx.poeira(l.p, 16, 5); aro(l, COR.forte, 4); som('leao'); som('def_haste'); som('pisao'); treme(0.24); }],
        [4.5, (l) => { fx.anel(osso(l, 'RightHand'), COR.claro, 0.15, 0.9, 0.3); l.b.acender(COR.forte, 1.1, true); som('def_haste'); }], [4.95, (l) => { fx.facho(l.p.clone().setY(0), [COR.forte, COR.claro], 1, 1); som('coro'); som('torcida'); }], [5.6, (l) => { aro(l, COR.forte, 2.4); som('haste'); som('escudo'); }]],
      sempre: (l, t) => { if (t < 2.2 || (t > 2.5 && t < 3.2)) fx.rastroDeLuz(l.b); } } },

    automato: { golpes: 'S C S .2 F .1 S S F .1 P F', planos: [[0, 'lado'], [1.4, 'baixo'], [2.7, 'frente']], show: {
      planos: [[0, 'frente'], [1.3, 'largo'], [2.6, 'baixo'], [3.5, 'frente'], [5.3, 'pose']],
      onde: (t) => [0.8 * macio(t, 2.4, 2.66), t < 2.42 ? 2.2 * macio(t, 1.5, 2.05) + 0.06 * Math.sin(t * 18) * parte(t, 1.6, 2) : 2.2 * (1 - parte(t, 2.42, 2.66) ** 2), 0],
      marcos: [...[0.2, 0.42, 0.64, 0.86, 1.08].map((s, i) => [s, (l) => { som('manoplas'); osso(l, i === 0 ? 'LeftForeArm' : i === 1 ? 'RightForeArm' : 'Spine2'); fx.vapor(p, V(0, 1, 0), 5, { f: 2.2, r: 0.12, d: 0.6, abre: 0.6, atrito: 2.4 }); }]), [1.5, () => { som('jato'); som('vapor'); }],
        [2.66, (l) => { fx.pisao(l.p, 2); fx.cratera(chao(l, 0.4), 1.4); aro(l, COR.ambar, 3.4); som('pisao'); som('def_latao'); treme(0.3); }], [3.56, (l) => { fx.caldeira(l.b); for (const n of ['LeftHand', 'RightHand', 'Head']) { osso(l, n); fx.vapor(p, V(0, 1, 0), 9, { f: 3, r: 0.16, d: 0.9, abre: 0.6, atrito: 2.4, quente: 0.4 }); } l.b.acender(COR.ambar, 1.4, true); som('vapor'); som('apito'); }],
        [4.42, () => som('trava')], [4.8, () => som('zumbe')], [5.44, (l) => { fx.clarao(osso(l, 'LeftHand'), COR.ambar, 1); aro(l, COR.ambar, 2.6); som('def_latao'); som('manoplas'); }]],
      sempre: (l, t) => { if (t > 1.5 && t < 2.5) { fx.voo(l); fx.voo(l); fx.vapor(osso(l, Math.random() < 0.5 ? 'LeftHand' : 'RightHand'), V(0, 0.2, 0), 1, { f: 1, r: 0.12, d: 0.5, abre: 1 }); if (Math.random() < 0.5) fx.poeira(l.p, 3, 5); } else if (t > 3.56 && t < 4) fx.caldeira(l.b); } } },

    laminar: { golpes: 'S S S S .1 C S C .1 P F .1 S C', planos: [[0, 'lado'], [1.4, 'frente'], [2.8, 'baixo']], show: {
      planos: [[0, 'alto'], [1.15, 'largo'], [2.1, 'costas'], [2.8, 'lado'], [3.95, 'frente'], [5, 'pose']],
      onde: (t) => [1 * macio(t, 0.2, 0.96) - 1.6 * parte(t, 1.42, 2.12) + 1.8 * macio(t, 2.8, 3.6), arco(t, 1.42, 2.12, 2.1), 0],
      marcos: [...[0.3, 0.56, 0.8].map((s, i) => [s, (l) => { varre(l, { incl: 0.06, de: 2.8, ate: -2.8, raio: 2, alto: 0.7 }, i === 2, 'lamina'); som('lamina'); fx.fantasma(l.b, undefined, 0.26, 0.4); }]), [1.42, pula], [1.7, (l) => { fx.fio(l.b); som('lamina'); }], [2.12, (l) => { fx.poeira(l.p, 14, 4.4); aro(l, COR.carmesim, 2.4); som('pisao'); som('shing'); treme(0.08); }],
        ...[[2.84, 0.5, 2, -1.3], [3.02, -0.5, -2, 1.3], [3.2, 1.3, 2, -1], [3.38, 0, -2.2, 2]].map(([s, incl, de, ate]) => [s, (l) => { varre(l, { incl, de, ate, raio: 2, alto: 1.35 }, false, 'lamina'); fx.fantasma(l.b, undefined, 0.3, 0.45); som('lamina'); }]), [3.56, (l) => { varre(l, { incl: 0.1, de: 2.6, ate: -2.6, raio: 2.4, alto: 1.3 }, true, 'lamina'); som('execucao'); }],
        [4.5, () => som('fio')], ...[0, 1, 2, 3, 4, 5].map((i) => [4.92 + i * 0.035, (l) => { risca(l, [0.5, -0.6, 1.3, 0.1, -1.1, 0.8][i], 1.9, i % 2 ? '#ffffff' : COR.carmesim, 1.1 + 0.12 * i, 0.4); if (!(i % 2)) som('shing'); }]), [5.08, (l) => { aro(l, COR.carmesim, 3.4); fx.clarao(osso(l, 'Spine2'), COR.carmesim, 1.8); l.b.acender(COR.carmesim, 1.3, true); som('execucao'); treme(0.14); }]],
      sempre: (l, t) => { if (t > 1.42 && t < 2.12 && Math.random() < 0.6) fx.fio(l.b, undefined, undefined, 0.16); } } },

    lord: { golpes: 'S S S S .15 C S C .1 S F', planos: [[0, 'lado'], [1.5, 'frente'], [2.7, 'baixo']], show: {
      planos: [[0, 'frente'], [0.75, 'rosto'], [1.1, 'lado'], [2.2, 'chao'], [2.9, 'baixo'], [3.8, 'frente'], [5.1, 'mao'], [6, 'pose']],
      onde: (t) => [1.3 * macio(t, 1, 1.24) + 0.7 * parte(t, 2.3, 2.94), t < 2.7 ? 2.1 * macio(t, 2.28, 2.62) : 2.1 * (1 - parte(t, 2.7, 2.94) ** 2), 0],
      marcos: [[0.7, () => som('carga')], [1.1, (l) => { risca(l, 0.06, 3, '#fff0ec', 1.15, 0.5); risca(l, 0.06, 2.4, COR.carmesim, 1.1, 0.6); varre(l, { incl: 0.05, de: 2.2, ate: -1.6, raio: 2.5 }, true, 'flor'); fx.petalas(chao(l, 1).setY(1.1), 26, { f: 6, raio: 0.6, d: 1.5 }); som('katana'); som('shing'); treme(0.08); }], [1.62, (l) => { varre(l, { incl: 0, de: 2.8, ate: -2.8, raio: 2.3 }, false, 'flor'); som('katana'); }],
        [2.28, (l) => { pula(l); fx.petalas(l.p.clone().setY(0.4), 26, { f: 4, cima: 2, d: 1.6 }); som('petalas'); }], [2.92, (l) => { varre(l, { incl: 1.5, de: 2.2, ate: -0.8, raio: 2.7, alto: 1.4 }, true, 'flor'); fx.racha(chao(l, 1.6), 1.8, COR.carmesim); fx.pancada(chao(l, 1.3), 1.8, 'petala'); fx.petalas(chao(l, 1.2).setY(0.4), 46, { f: 7, raio: 0.8, cima: 1.4, d: 1.9 }); aro(l, COR.carmesim, 4); som('katana'); som('pisao'); som('florada'); treme(0.24); }],
        [4.0, (l) => { risca(l, -0.7, 1.4, '#fff0ec', 0.9, 0.24); som('katana'); }], [4.85, () => som('fio')], [5.86, (l) => { osso(l, 'LeftHand'); fx.clarao(p, '#ff8a76', 1.4); fx.petalas(l.p.clone().setY(1), 70, { f: 7, raio: 1, d: 2.2, t: 0.12 }); aro(l, COR.carmesim, 4.4); aro(l, '#ffffff', 3.2, { fino: true }); l.b.acender('#ff3626', 1.4, true); som('trava'); som('florada'); treme(0.1); }]],
      sempre: (l, t) => { if (t < 1 || t > 3.4) { if (Math.random() < 0.5) fx.petalas(chao(l, (Math.random() - 0.5) * 3, (Math.random() - 0.5) * 3).setY(2.8), 1, { f: 0.5, d: 2, cima: 0 }); } else if (t > 2.3 && t < 2.94) fx.petalas(osso(l, 'Spine2'), 2, { f: 1.4, raio: 0.5, d: 1 }); } } },

    lobisomem: { golpes: 'S S S S .1 C S C .1 S S F', planos: [[0, 'lado'], [1.5, 'frente'], [2.8, 'baixo']], show: {
      planos: [[0, 'largo'], [1.5, 'lado'], [2.14, 'chao'], [3.3, 'rosto'], [4, 'frente'], [5.15, 'pose']],
      onde: (t) => { const a = TAU * parte(t, 0.08, 1.36), R = 1.7, k = parte(t, 0.08, 1.36); return [R * Math.sin(a) + 2 * parte(t, 1.52, 2.16), arco(t, 1.52, 2.16, 1.8) + (k > 0 && k < 1 ? 0.16 * Math.abs(Math.sin(k * TAU * 1.75)) : 0), R * (1 - Math.cos(a)), a % TAU]; },
      marcos: [[0.08, () => som('rosnado')], ...[0.3, 0.66, 1.02].map((s) => [s, (l) => { fx.poeira(l.p, 6, 3); som('bote'); }]), [1.52, pula], [2.16, (l) => { for (const n of ['LeftHand', 'RightHand']) { osso(l, n).setY(0); fx.anel(p.clone(), COR.eter, 0.2, 1, 0.3, { chao: true }); fx.estilhaca(p, 9, [COR.nucleo, COR.eter, COR.magenta], { f: 5, t: 0.12, d: 0.45, g: 7 }); } fx.racha(l.p, 1.7, COR.eter); fx.poeira(l.p, 16, 4.6); aro(l, COR.magenta, 2.8); som('garra'); som('pisao'); treme(0.2); }],
        ...[[2.46, 0.6, 2, -1.2], [2.68, -0.6, -2, 1.2], [2.88, 0.8, 2, -1.2], [3.06, -0.8, -2, 1.2]].map(([s, incl, de, ate]) => [s, (l) => { varre(l, { incl, de, ate, raio: 2.1, alto: 0.9 }, true); fx.estilhaca(chao(l, 1).setY(0.1), 9, [COR.nucleo, COR.eter, '#5d5c66'], { f: 5, cima: 1.6, t: 0.12, d: 0.5, g: 9 }); som('garra'); treme(0.04); }]),
        ...[4.1, 4.4, 4.7].map((s, i) => [s, (l) => { fx.uivo(l.b); if (!i) { som('uivo_longo'); l.b.acender(COR.magenta, 1.4, true); treme(0.12); } aro(l, i % 2 ? COR.eter : COR.magenta, 2.4 + i); }]), [5.2, (l) => { fx.fumaca(osso(l, 'Spine2'), V(0, 1, 0), 8); aro(l, COR.eter, 2.6); som('rosnado'); }]],
      sempre: (l, t) => { if (t < 2.1) fx.fumaca(osso(l, 'Spine2'), dirDe(l.b.raiz.rotation.y).negate(), 2); } } },

    trovao: { golpes: 'S S C .1 S S S .3 C S F', planos: [[0, 'lado'], [1.5, 'frente'], [2.9, 'baixo']], show: {
      planos: [[0, 'rosto'], [0.65, 'lado'], [1.5, 'orbita'], [2.42, 'largo'], [3.4, 'frente'], [4.4, 'chao'], [5.5, 'pose']],
      onde: (t) => [0.5 * macio(t, 1, 1.2), 0, 0],
      marcos: [...[0.16, 0.3, 0.44, 0.58, 0.72, 0.86].map((s, i) => [s, (l) => { osso(l, i % 2 ? 'RightHand' : 'LeftHand'); fx.clarao(p, l.nat.brilho[0], 0.8); fx.estilhaca(p, 5, l.nat.brilho, { f: 6, g: 0, t: 0.1, d: 0.24, dir: dirDe(l.dir), alonga: 2.4 }); som(i % 2 ? 'estala' : 'soco'); }]),
        [1.16, (l) => { const C = l.nat.brilho; osso(l, 'RightHand'); fx.relampago(chao(l, 0.6), p.clone(), C); fx.clarao(p, C[1], 1.7); varre(l, { incl: 1.5, de: -1, ate: 1.7, raio: 2 }, true); som('forte'); som('estala'); treme(0.08); }], [1.6, () => { som('investida'); }],
        [2.5, (l) => { const C = l.nat.brilho; for (const [f, x] of [[2, 1.8], [2, -1.8], [-1.6, 1.8], [-1.6, -1.8]]) { const c = chao(l, f, x); fx.raioDoCeu(c.clone().setY(0.1), C); fx.racha(c, 1, C[0]); } fx.cratera(chao(l, 0.7), 1.8); fx.racha(chao(l, 0.7), 2.4, C[0]); aro(l, C[1], 4.6); fx.pedras(chao(l, 0.7).setY(0.2), 20, ['#5d6470', '#3d424e', '#7b828e'], { f: 7, cima: 2.4, t: 0.16, d: 0.9, g: 14, raio: 0.7 }); som('trovao'); som('terremoto'); treme(0.3); }],
        ...[3.7, 4].map((s, i) => [s, (l) => { const C = l.nat.brilho; osso(l, 'LeftHand', q); osso(l, 'RightHand').lerp(q, 0.5); fx.clarao(p, C[1], 1.4 + i * 0.6); fx.anel(p, C[0], 0.2, 1.4 + i * 0.6, 0.3); fx.eletriza(l.b, 3, C); som('manoplas'); if (i) som('trovoa'); treme(0.08); }]),
        [4.5, (l) => { const C = l.nat.brilho; for (const n of ['LeftHand', 'RightHand']) fx.raioDoCeu(osso(l, n).clone(), C); l.b.acender(C[0], 1.5, true); aro(l, C[0], 3.4); som('trovao'); som('torcida'); treme(0.2); }], [5, (l) => { fx.eletriza(l.b, 3, l.nat.brilho); som('estala'); }], [5.6, () => som('manoplas')]],
      sempre: (l) => { if (Math.random() < 0.4) fx.faisca(l.b, l.nat.brilho, 1); } } },

    sombra: { golpes: 'S S S T1 S C F T2 S F T0 S C', planos: [[0, 'lado'], [1.4, 'frente'], [2.7, 'baixo'], [4.1, 'lado']], show: {
      planos: [[0, 'frente'], [0.66, 'frente'], [2.7, 'baixo'], [3.9, 'costas'], [4.45, 'frente'], [5.6, 'pose']],
      onde: (t) => { const lado = t < 0.68 ? 0 : t < 1.86 ? 1.7 : t < 3 ? -1.7 : 0, frente = t < 1.86 ? 0 : t < 3 ? 0.8 : 0.2; const some = (a, b, c, d) => (t < a ? 0 : t < b ? -2.6 * parte(t, a, b) ** 1.5 : t < c ? -2.6 : -2.6 * (1 - parte(t, c, d)) ** 2.4); return [frente, some(0.3, 0.6, 0.68, 0.94) + some(1.5, 1.8, 1.88, 2.12) + some(2.6, 2.9, 3.02, 3.4) + 0.95 * macio(t, 3.2, 3.9) * (1 - parte(t, 5, 5.28) ** 2), lado]; },
      marcos: [...[0.32, 1.52, 2.62].map((s) => [s, (l) => { fx.mancha(l.b, l.p.clone().setY(0), 1.2, 0.7); fx.juntaSombra(l.b, 0.4); som('nevoa'); }]), ...[0.72, 1.92].map((s) => [s, (l) => { fx.mancha(l.b, l.p.clone().setY(0), 1.2, 0.7); som('nevoa'); }]), ...[[0.94, 'RightHand'], [2.12, 'LeftHand']].map(([s, n]) => [s, (l) => { const C = l.nat.brilho; fx.refazSombra(l.b); mao(l, n, C[1], 1.3); fx.octas(osso(l, n), 12, [C[0], C[1]], { f: 5, g: 0, t: 0.12, d: 0.5, dir: dirDe(l.dir) }); fx.anel(p, C[1], 0.2, 1.2, 0.3); som('punhoVeu'); som('estouro'); treme(0.06); }]),
        [3.1, () => { som('subgrave'); som('trevas'); }], [3.96, (l) => { const C = l.nat.brilho; for (const n of ['LeftHand', 'RightHand']) { mao(l, n, C[1], 1.5); fx.octas(osso(l, n), 14, [C[0], C[1], COR.abismo], { f: 5, g: -1, t: 0.13, d: 0.8 }); } for (const r of [3, 4.4]) aro(l, C[1], r, { fino: r > 4 }); fx.fissuras?.(l.p.clone().setY(0), 2.4, C); l.b.acender(C[1], 1.5, true); som('def_veu'); som('estouro'); treme(0.16); }], [5.28, (l) => { aro(l, l.nat.brilho[1], 2.4); fx.poeira(l.p, 10, 3); som('pisao'); }], [5.8, (l) => { fx.refazSombra(l.b); som('punhoVeu'); }]],
      sempre: (l, t) => { if (t > 2.9 && t < 5.2 && Math.random() < 0.8) { const g = Math.random() * TAU, r = 0.4 + Math.random() * 1.1; fx.octas(V(l.p.x + Math.cos(g) * r, 0.08, l.p.z + Math.sin(g) * r), 1, [COR.abismo, COR.eter], { f: 1, g: -3.4, t: 0.12, d: 0.9, cima: 1 }); } } } },
  };
}

// Como cada lutador sai pelo portão antes da luta. A pose é a ação `entrada` de animacoes/<id>.js; aqui ficam o caminho até o lugar dele e o que a arena sente em cada marca.
// `onde(t)` = [frente, alto, lado] em metros, contados do lugar dele: a porta fica 7 m atrás e o vão tem 4,9 m de altura. `some` = segundos até aparecer; `marcos` = [segundo, o que acontece]; `sempre` roda a cada quadro.
// `vem` = o que acontece antes disso, da porta para fora: { dura, de, ate (metros), anda (vem a pé; sem isso, só o rastro aparece), sempre(l, k) }.
import * as T from 'three';
import { COR } from './efeitos.js';

const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), limita = T.MathUtils.clamp, dirDe = (a) => V(Math.sin(a), 0, Math.cos(a));
/** Vai de `a` a `b` entre os segundos `de` e `ate`: `cai` acelera, `freia` chega devagar. */
const parte = (t, de, ate) => limita((t - de) / (ate - de), 0, 1), cai = (t, de, ate, a) => a * (1 - parte(t, de, ate) ** 2), freia = (t, de, ate, a) => a * (1 - parte(t, de, ate)) ** 2.4;
const TERRA = ['#4a3527', '#5a4230', '#6b4a32'], ZIGUE = [[-9, 0.5], [-5, -1.7], [-1.8, 2], [0, 0]]; // os pontos do ziguezague do Laminar: [frente, lado]

export function criarEntradas({ fx, som, treme }) {
  const p = V(), q = V(), osso = (l, n, v = p) => { l.b.osso(n, v); return v; }, tons = (l) => ['#' + l.b.cor.energia.value.getHexString(), '#ffffff'];
  const aro = (l, cor, r = 1.8, op = {}) => fx.anel(l.casa, cor, 0.3, r, 0.5, { chao: true, ...op });
  return {
    original: {
      // vem a pé; onde ele pisa, o chão racha e solta terra e lascas
      vem: { dura: 1.5, de: -7.8, anda: true, sempre: (l, k) => { const n = Math.floor(k * 5); if (n === l.chegada.rastro) return; l.chegada.rastro = n; osso(l, n % 2 ? 'LeftFoot' : 'RightFoot').setY(0); fx.racha(p, 0.7, tons(l)[0]); fx.pedras(p.clone().setY(0.1), 6, TERRA, { f: 2.6, cima: 1.8, t: 0.1, d: 0.6, g: 12, raio: 0.3 }); som('raiz'); } },
      onde: () => [0, 0, 0],
      marcos: [[1.02, (l) => { osso(l, 'Spine2'); l.b.acender(tons(l)[0], 1.3, true); fx.clarao(p, tons(l)[0], 1.7); fx.estilhaca(p, 26, ['#8a5a34', '#a87444', '#6b4423', tons(l)[0]], { f: 8, t: 0.15, d: 0.7, g: 9, raio: 0.35, alonga: 1.4 }); aro(l, tons(l)[0], 2.6); aro(l, '#ffffff', 2, { fino: true }); som('def_raizes'); som('forte'); treme(0.14); }],
        [1.6, (l) => { osso(l, 'RightHand'); fx.anel(p, tons(l)[0], 0.15, 0.8, 0.3); fx.clarao(p, tons(l)[0], 0.7); som('acerto'); }]],
    },
    bruto: {
      // corre para fora do portão e salta: cai de punho no chão
      vem: { dura: 0.95, de: -9.4, ate: -4.6, anda: true, sempre: (l, k) => { const n = Math.floor(k * 4); if (n === l.chegada.rastro) return; l.chegada.rastro = n; fx.poeira(l.p, 8, 2.8); som('pedra'); treme(0.035); } },
      onde: (t) => { const k = parte(t, 0, 0.45); return [-4.6 * (1 - k), 8.4 * k * (1 - k), 0]; },
      marcos: [[0.45, (l) => { fx.cratera(l.casa, 2.1); fx.pancada(l.casa, 2.3, 'pedra'); fx.poeira(l.casa, 30, 6); aro(l, COR.argila, 3.4); som('pisao'); som('pedra'); treme(0.3); }],
        ...[1.42, 1.56, 1.7].map((s) => [s, (l) => { osso(l, 'Spine2'); fx.anel(p, COR.argila, 0.2, 0.95, 0.24, { fino: true }); fx.estilhaca(p, 5, [COR.argila, COR.rocha], { f: 3.6, t: 0.1, d: 0.4, g: 8 }); som('def_pedra'); treme(0.035); }]),
        [1.96, (l) => { fx.poeira(l.casa, 12, 3.4); som('pedra'); }]],
    },
    septico: {
      // um fio de lodo escorre por baixo da porta e empoça; ele sai de dentro
      vem: { dura: 0.8, de: -8.4, sempre: (l, k) => { fx.goteja(V(l.p.x + (Math.random() - 0.5) * 0.7, 0.25, l.p.z), 3); const n = Math.floor(k * 6); if (n === l.chegada.rastro) return; l.chegada.rastro = n; fx.pancada(l.p, 0.8, 'acido'); if (n % 2) som('lodo'); } },
      onde: (t) => [0, t < 0.16 ? -2.75 : t < 0.5 ? -2.75 + 1.25 * parte(t, 0.16, 0.34) : freia(t, 0.5, 0.8, -1.5), 0],
      marcos: [[0, (l) => { l.lama = fx.poca(l.casa, { ...l.nat.poca, raio: 1.7, dura: 2.2 }, l); aro(l, COR.acido, 1.9); som('lodo'); }],
        [0.2, (l) => { fx.estilhaca(l.casa.clone().setY(0.4), 14, [COR.acido, COR.lodo, COR.bile], { f: 5, cima: 2.4, t: 0.14, d: 0.7, g: 11, alonga: 0.8 }); som('ruptura'); }],
        [0.77, (l) => { osso(l, 'RightHand'); fx.pancada(p.clone().setY(0), 1.2, 'acido'); fx.corrosao(l.casa, 3); som('garra'); som('acerto'); treme(0.14); }],
        [1.46, (l) => { osso(l, 'Head'); fx.clarao(p, COR.bile, 1.3); aro(l, COR.acido, 2.8); fx.vapor(p, V(0, 0.4, 0), 10, { f: 3, r: 0.2, d: 0.8, abre: 1, atrito: 3, cor: ['#c4d650', '#93a836', '#6f8428'] }); l.b.acender(COR.bile, 1.2, true); som('coluna'); treme(0.12); }]],
      sempre: (l, t, dt) => { if (dt && t < 1.7 && Math.random() < 0.6) fx.goteja(osso(l, Math.random() < 0.5 ? 'RightHand' : 'LeftHand'), 1); },
    },
    vanguarda: {
      onde: (t) => [freia(t, 0, 0.72, -9), 0, 0],
      marcos: [[0, () => som('investida')],
        [0.7, (l) => { fx.poeira(l.p, 14, 4); som('escudo'); }],
        [1.03, (l) => { const f = dirDe(l.dir); fx.muralha(l.casa.clone().addScaledVector(f, 0.7).setY(1.1), f, 1.6); fx.pancada(l.casa.clone().addScaledVector(f, 0.6), 1.4, 'aco'); aro(l, COR.energia, 2.8); som('trombada'); som('def_escudo'); treme(0.16); }],
        ...[1.7, 1.96].map((s) => [s, (l) => { osso(l, 'RightHand'); fx.anel(p, COR.energia, 0.15, 0.75, 0.26); fx.centelhas(p, 8, [COR.aco, COR.gelo], { f: 5, t: 0.1, d: 0.3 }); som('def_escudo'); }])],
      sempre: (l, t, dt) => { if (!dt || t > 0.66) return; for (const n of ['LeftToeBase', 'RightToeBase']) { osso(l, n); p.y = 0.06; fx.centelhas(p, 2, [COR.forte, COR.claro, COR.golpe], { f: 4.5, cima: 1.2, t: 0.09, d: 0.35, dir: dirDe(l.dir).negate() }); } if (Math.random() < 0.5) fx.poeira(l.p, 2, 2); },
    },
    imperial: {
      onde: (t) => [freia(t, 0, 0.84, -9), freia(t, 0.1, 0.84, 1.5), 0], // vem planando
      marcos: [[0, (l) => { fx.facho(l.casa, [COR.forte, COR.claro], 1.15, 1.5); aro(l, COR.forte, 2.2); som('carrega'); }],
        [0.8, (l) => { aro(l, COR.claro, 1.9, { fino: true }); fx.poeira(l.casa, 8, 2.4); som('haste'); }], [1.2, () => som('haste')], [1.44, () => som('shing')],
        [1.75, (l) => { osso(l, 'LeftHand'); fx.cravada(V(p.x, 0, p.z), 1.7, l.b); aro(l, COR.forte, 3); l.b.acender(COR.forte, 1, true); som('leao'); som('def_haste'); treme(0.16); }]],
      sempre: (l, t, dt) => { if (dt && t > 0.95 && t < 1.6) fx.rastroDeLuz(l.b); if (dt && t < 1.1 && Math.random() < 0.6) fx.estilhaca(V(l.casa.x + (Math.random() - 0.5) * 1.6, 3.4 * Math.random(), l.casa.z + (Math.random() - 0.5) * 1.6), 1, [COR.forte, COR.claro], { f: 0.5, g: 3, t: 0.08, d: 0.6, alonga: 2 }); },
    },
    automato: {
      onde: (t) => [freia(t, 0, 0.56, -9), t < 0.56 ? 0.75 + 0.7 * Math.sin(parte(t, 0, 0.56) * Math.PI) : cai(t, 0.56, 0.7, 0.75), 0],
      marcos: [[0, () => som('jato')],
        [0.7, (l) => { fx.pisao(l.casa, 1.5); som('pisao'); som('def_latao'); treme(0.22); }],
        ...[1.12, 1.26, 1.48].map((s) => [s, () => som('manoplas')]),
        [1.86, (l) => { fx.caldeira(l.b); for (const n of ['LeftHand', 'RightHand']) { osso(l, n); fx.vapor(p, V(0, 1, 0), 5, { f: 2.4, r: 0.13, d: 0.7, abre: 0.4, atrito: 2.4, quente: 0.5 }); } aro(l, COR.ambar, 2.4); l.b.acender(COR.ambar, 1.2, true); som('vapor'); treme(0.035); }]],
      sempre: (l, t, dt) => { if (dt && t < 0.56) { fx.voo(l); fx.voo(l); if (Math.random() < 0.5) fx.poeira(l.casa, 2, 4); } else if (dt && t > 1.86 && t < 2.1) fx.caldeira(l.b); },
    },
    laminar: {
      onde: (t) => { const u = Math.min(2.999, t / 0.16), i = Math.floor(u), k = 1 - (1 - (u - i)) ** 3, [a, b] = [ZIGUE[i], ZIGUE[i + 1]]; return t >= 0.48 ? [0, 0, 0] : [a[0] + (b[0] - a[0]) * k, 0, a[1] + (b[1] - a[1]) * k]; },
      marcos: [...[0.02, 0.16, 0.32].map((s) => [s, (l) => { fx.fantasma(l.b, undefined, 0.42, 0.6); som('esquiva'); som('lamina'); }]),
        [0.5, (l) => { fx.poeira(l.casa, 14, 4.4); fx.fantasma(l.b, undefined, 0.4, 0.5); aro(l, COR.carmesim, 2.1); som('shing'); treme(0.035); }],
        [1.18, (l) => { osso(l, 'LeftHand', q); osso(l, 'RightHand').lerp(q, 0.5); fx.centelhas(p, 16, [COR.claro, COR.prata, COR.carmesim], { f: 6, t: 0.09, d: 0.35 }); fx.clarao(p, COR.carmesim, 0.9); som('def_laminas'); }],
        [1.64, (l) => { const f = dirDe(l.dir), lado = V(f.z, 0, -f.x); osso(l, 'Spine2').addScaledVector(f, 0.6); for (const s of [1, -1]) { q.copy(lado).multiplyScalar(s * 1.7).setY(0.75); fx.risco(p.clone().sub(q), p.clone().add(q), s > 0 ? COR.carmesim : COR.prata, 0.3); } fx.fio(l.b); aro(l, COR.carmesim, 2.7); fx.clarao(p, COR.carmesim, 1.4); l.b.acender(COR.carmesim, 1.2, true); som('execucao'); som('shing'); treme(0.12); }]],
    },
    lord: {
      // um vento de pétalas sai pela porta, dá a volta no lugar e se junta nele
      vem: { dura: 0.6, de: -8.8, ate: -0.6, sempre: (l, k) => { for (let i = 0; i < 4; i++) fx.petalas(V(l.p.x + Math.sin(k * 9 + i * 1.57) * 0.75, 1.1 + Math.cos(k * 9 + i * 1.57) * 0.75, l.p.z), 2, { f: 1.4, raio: 0.2, d: 0.9, dir: dirDe(l.dir), firme: 0.6 }); if (!l.chegada.rastro) { l.chegada.rastro = 1; som('petalas'); } } },
      some: 0.62, onde: () => [0, 0, 0],
      marcos: [[0, (l) => { aro(l, COR.carmesim, 1.6); som('petalas'); }],
        [0.63, (l) => { fx.refaz(l.b); osso(l, 'Spine2'); fx.clarao(p, '#ff6a5a', 1.6); fx.petalas(p, 34, { f: 5, raio: 0.5, d: 1.7 }); aro(l, '#ff8a76', 2.4); som('florada'); }],
        [1.24, (l) => { const f = dirDe(l.dir), lado = V(f.z, 0, -f.x); osso(l, 'Spine2').addScaledVector(f, 0.7); q.copy(lado).multiplyScalar(2.2).setY(0.95); fx.risco(p.clone().sub(q), p.clone().add(q), '#fff0ec', 0.4); fx.petalas(p, 26, { f: 6, raio: 0.6, d: 1.5 }); fx.anel(p, COR.carmesim, 0.3, 2, 0.4); l.b.acender('#ff3626', 1.1, true); som('katana'); treme(0.12); }],
        [1.5, () => som('petalas')]],
      sempre: (l, t, dt) => { if (!dt) return; if (t < 0.66) for (let i = 0; i < 3; i++) { const g = t * 13 + i * 2.09, r = 1.5 * (1 - t / 0.8) + 0.3, h = 0.15 + 2 * ((t * 1.9 + i * 0.33) % 1); fx.petalas(V(l.casa.x + Math.cos(g) * r, h, l.casa.z + Math.sin(g) * r), 2, { f: 0.7, raio: 0.12, d: 0.75, dir: V(-Math.sin(g), 0.2, Math.cos(g)), firme: 0.6 }); } else if (Math.random() < 0.35) fx.petalas(V(l.casa.x + (Math.random() - 0.5) * 3, 2.6, l.casa.z + (Math.random() - 0.5) * 3), 1, { f: 0.5, d: 2, cima: 0 }); },
    },
    lobisomem: {
      onde: (t) => { const k = parte(t, 0, 0.5); return [-9 * (1 - k), 6.8 * (0.16 + 0.84 * k) * (1 - k), 0]; },
      marcos: [[0, () => som('bote')],
        [0.5, (l) => { for (const n of ['LeftHand', 'RightHand']) { osso(l, n); fx.anel(p.clone().setY(0), COR.eter, 0.2, 1, 0.3, { chao: true }); fx.estilhaca(p, 9, [COR.nucleo, COR.eter, COR.magenta], { f: 5, t: 0.12, d: 0.45, g: 7 }); } fx.racha(l.casa, 1.7, COR.eter); fx.poeira(l.casa, 18, 4.6); aro(l, COR.magenta, 2.4); som('garra'); som('forte'); treme(0.2); }],
        ...[1.08, 1.36, 1.62].map((s, i) => [s, (l) => { fx.uivo(l.b); if (!i) { som('uivo'); l.b.acender(COR.magenta, 1.2, true); treme(0.12); } }]),
        [1.97, (l) => { fx.fumaca(osso(l, 'Spine2'), V(0, 1, 0), 6); aro(l, COR.eter, 2); som('garra'); }]],
      sempre: (l, t, dt) => { if (dt && t < 0.5) fx.fumaca(osso(l, 'Spine2'), dirDe(l.dir).negate(), 2); },
    },
    trovao: {
      // a descarga corre pelo chão desde o túnel; onde ela para, o raio cai
      vem: { dura: 0.55, de: -8, sempre: (l, k) => { const n = Math.floor(k * 5); if (n === l.chegada.rastro) return; l.chegada.rastro = n; const C = l.nat.brilho, f = dirDe(l.dir), a = l.p.clone().addScaledVector(f, -2.2); fx.relampago(a.setY(0.5), l.p.clone().setY(0.12), C); fx.relampago(a.clone().setY(1.6), l.p.clone().setY(0.3), C); fx.clarao(l.p.clone().setY(0.4), C[0], 0.9); som('estala'); } },
      some: 0.14, onde: () => [0, 0, 0],
      marcos: [[0, (l) => { aro(l, COR.raio, 2, { fino: true }); som('zumbe'); }],
        [0.14, (l) => { const C = l.nat.brilho; fx.raioDoCeu(l.casa.clone().setY(0.1), C); fx.raioDoCeu(l.casa.clone().setY(1.4), C); fx.racha(l.casa, 2.2, C[0]); fx.cratera(l.casa, 1.5); aro(l, C[1], 3.4); fx.pedras(l.casa.clone().setY(0.2), 16, ['#5d6470', '#3d424e', '#7b828e'], { f: 7, cima: 2.4, t: 0.15, d: 0.9, g: 15, raio: 0.5 }); som('trovao'); treme(0.3); }],
        ...[0.4, 0.62, 0.9].map((s, i) => [s, (l) => { fx.eletriza(l.b, 3 - i, l.nat.brilho); som('estala'); }]),
        [1.43, (l) => { const C = l.nat.brilho; osso(l, 'LeftHand', q); osso(l, 'RightHand').lerp(q, 0.5); fx.clarao(p, C[1], 1.7); fx.anel(p, C[0], 0.2, 1.5, 0.34); fx.eletriza(l.b, 3, C); aro(l, C[0], 2.6); l.b.acender(C[0], 1.3, true); som('manoplas'); som('trovao'); treme(0.16); }]],
      sempre: (l, t, dt) => { if (dt && t > 0.14 && Math.random() < 0.3) fx.faisca(l.b, l.nat.brilho, 1); },
    },
    sombra: {
      // uma mancha de sombra desliza para fora do túnel; ele sobe de dentro dela
      vem: { dura: 0.75, de: -8.4, sempre: (l, k) => { for (let i = 0; i < 2; i++) fx.octas(V(l.p.x + (Math.random() - 0.5) * 1.5, 0.08, l.p.z + (Math.random() - 0.5)), 1, [COR.abismo, COR.eter], { f: 0.9, g: -2, t: 0.13, d: 0.7, cima: 1 }); const n = Math.floor(k * 7); if (n === l.chegada.rastro) return; if (!n) som('nevoa'); l.chegada.rastro = n; fx.mancha(l.b, l.p, 0.95, 0.8); } },
      onde: (t) => [0, freia(t, 0.1, 1.12, -2.5), 0],
      marcos: [[0, (l) => { fx.juntaSombra(l.b, 1); aro(l, COR.eter, 1.7); som('nevoa'); som('subgrave'); }],
        [1.14, (l) => { const C = l.nat.brilho; fx.refazSombra(l.b); for (const n of ['LeftHand', 'RightHand']) { osso(l, n); fx.clarao(p, C[1], 0.9); fx.octas(p, 7, [C[0], C[1]], { f: 3, g: -1.5, t: 0.09, d: 0.6 }); } aro(l, C[1], 2.7); l.b.acender(C[1], 1.2, true); som('def_veu'); treme(0.12); }],
        [1.98, (l) => { fx.refazSombra(l.b); som('punhoVeu'); }]],
      sempre: (l, t, dt) => { if (dt && t < 1.1 && Math.random() < 0.7) { const g = Math.random() * 6.283, r = 0.3 + Math.random() * 0.8; fx.octas(V(l.casa.x + Math.cos(g) * r, 0.08, l.casa.z + Math.sin(g) * r), 1, [COR.abismo, COR.eter], { f: 1.2, g: -2.4, t: 0.1, d: 0.6, cima: 1 }); } },
    },
  };
}

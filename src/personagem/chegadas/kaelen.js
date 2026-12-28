// KAELEN · A arena está às escuras e, no túnel, só dois olhos acesos. A cada passo a luz dos braseiros corre pelas fendas do chão até o pé dele, e mais um pedaço do braço de ferro acende.
// Parado, o braço falha: pesa, trava, solta faísca. Ele aperta o núcleo do ombro como quem já conhece o defeito, fecha os dedos um a um, e a arena inteira se apaga junto com o punho. Quando a mão abre, o fogo volta, porque ele deixou.
import * as T from 'three';
import { V, TAU, suave, passa, vai, sorte, limita, peca, junta, bloco, casco, poe } from '../provocacoes/base.js';
import { trama, rota, teia, acendeCorpo, halos, luzMacia, ponto, LARANJA, OURO, CLARO, QUENTES } from '../provocacoes/codigo.js';
import { plano, local } from './base.js';

const PEDRA = (m, n) => (n.y > 0.5 ? '#8a8187' : n.z > 0.5 ? '#5f5a66' : '#3f3b47'), FERRO = (m, n) => (n.y > 0.5 ? '#6d7280' : '#33353f');
/** Um braseiro de pedra e ferro, de 1,2 m. */
const braseiro = () => junta(peca(bloco(0.62, 0.2, 0.62, 0.05, 3), PEDRA, { em: [0, 0.1, 0] }), peca(bloco(0.34, 0.66, 0.34, 0.05, 7, 0.01), PEDRA, { em: [0, 0.52, 0] }), peca(new T.CylinderGeometry(0.46, 0.2, 0.3, 8), FERRO, { em: [0, 0.98, 0] }), peca(new T.CylinderGeometry(0.4, 0.4, 0.03, 8), '#ff8a1c', { em: [0, 1.13, 0], aceso: 1 }), [0, 1, 2, 3].map((i) => peca(bloco(0.06, 0.24, 0.1, 0.015, i), FERRO, { gira: [0, i * 90 + 45, 0], em: [Math.sin((i + 0.5) / 4 * TAU) * 0.44, 1.12, Math.cos((i + 0.5) / 4 * TAU) * 0.44] })), peca(bloco(0.06, 0.5, 0.02, 0.005, 1), LARANJA, { em: [0, 0.5, 0.175], aceso: 1 }));
/** Uma língua de fogo facetada, de base em y = 0 e altura 1. */
const lingua = (cor, s) => junta(peca(casco([...Array.from({ length: 6 }, (_, i) => { const a = i / 6 * TAU + s; return [Math.sin(a) * 0.36, 0.2 + 0.08 * sorte(i + s), Math.cos(a) * 0.36]; }), [0.1, 0, 0], [-0.08, 0, 0.09], [0, 0, -0.1], [0.07 * s, 1, 0], [-0.17, 0.62, 0.05]]), cor, { aceso: 1, tom: 0.05 }));

const CIMA = V(0, 1, 0);

export const kaelen = {
  dur: 14.8, anda: [2.9, 9, 8.2], auge: 13.05,
  planos: [plano(0, 'vulto', { de: [0.5, 2.3, 1.2], ate: [0.3, 0.75, -3.6], olha: [0, 1.5, -9], para: [0, 1.62, -7.6], dura: 3.4, f: [36, 34] }), plano(4.3, 'pes', { de: [1.5, 0.5, 2.7], ate: [1.2, 0.42, 2.2], olha: [0, 0.42, 0], dura: 1.8, f: 40 }), plano(6.5, 'frente', { de: [0.75, 0.5, 4.4], ate: [0.35, 0.5, 3.5], olha: [0, 1.2, 0], para: [0, 1.32, 0], dura: 2.6, f: 42 }),
    plano(9.4, 'heroi', { de: [0.55, 1.2, 2.9], ate: [-0.2, 1.35, 2.3], olha: [0, 1.38, 0], para: [0.1, 1.5, 0], dura: 2, f: 40 }), plano(11.45, 'heroi', { de: [-0.2, 1.35, 2.3], ate: [0.12, 1.5, 2], olha: [0.1, 1.5, 0], para: [0.08, 1.6, 0.1], dura: 0.9, f: 40 }), plano(12.95, 'heroi', { de: [0.12, 1.0, 2.6], ate: [0.5, 2.3, 6], olha: [0, 1.45, 0], para: [0, 1.15, -0.6], dura: 1.7, f: [44, 48] })],
  cena(P, c) {
    const { fx, p0, b } = P, u = P.estado(LARANJA, { topo: 4 }), uf = P.estado(OURO, { topo: 4 }), m1 = V(), m2 = V(), A = acendeCorpo(P), H = halos(P, ['olhoE', 'olhoD', 'ombro', 'pulso', 'peito']), NOITE = { ceu: '#2c2a3c', nevoa: '#1b1a26', luz: '#b9bde0', sol: 0.4, hemi: '#5b5a78', claro: 0.62 }, BREU = { ceu: '#0d0c14', nevoa: '#08070c', luz: '#7f7da0', sol: 0.12, hemi: '#34324a', claro: 0.3 }, OBEDECE = { ceu: '#8a5a4a', nevoa: '#4a2f2c', luz: '#ffc890', sol: 0.85, hemi: '#a07a72', claro: 0.9 }, clima = { ...NOITE }, c1 = new T.Color(), c2 = new T.Color();
    u.uBanho.value = 0.25; uf.uBanho.value = 0; c.porta?.luz(0); A.luz.cabeca = 0;
    // quatro pares de braseiros à beira do caminho
    const B = [-5.4, -3.2, -1, 1.2].flatMap((z, i) => [-1, 1].map((s) => ({ x: s * (2.75 + 0.25 * i), z: z + 0.25 * s, chupa: 0, f: sorte(i * 2 + s) * TAU }))), base = P.malha(braseiro(), { n: B.length, u, larg: 0.018 }), fogo = [['#ff6a14', 1], [OURO, 0.68], [CLARO, 0.38]].map(([cor, k], i) => ({ k, i, m: P.malha(lingua(cor, i + 1), { n: B.length * 3, u: uf, larg: 0, sombra: false }) })), poca = P.veus(luzMacia().rotateX(-Math.PI / 2), '#ff7a1a', B.length, { op: 0.75, ordem: 1 }); poca.material.vertexColors = true;
    // as faíscas de cada passo: uma trama curta que nasce nos braseiros e termina no pé dele
    const vivas = [], puxa = (x, z, fontes, dura, ao, op) => { const R = fontes.map((f, i) => rota(f, [x, z], i * 3 + vivas.length)), tam = R.map((r) => r.reduce((s, q, i) => s + (i ? Math.hypot(q[0] - r[i - 1][0], q[1] - r[i - 1][1]) : 0), 0)), L = Math.max(...tam), t = trama(P, R.map((pts, i) => ({ pts, de: L - tam[i] })), op); t.u.uCauda.value = 1.5; vivas.push({ t, L, k: 0, dura, ao }); };
    let brasa = 1, quer = 1, falha = 0, sol = 0, liga = 0, pisca = 0, manda = null; const ORDEM = ['mao', 'pulso', 'braco', 'ombro'];
    const acende = (n) => { A.luz[n] = 2.4; const q = n === 'ombro' ? 'ombro' : n === 'pulso' ? 'pulso' : null; if (q) H.h[q] = 0.5; const p = b.osso({ mao: 'LeftHand', pulso: 'LeftForeArm', braco: 'LeftArm', ombro: 'LeftArm' }[n], m1); fx.estilhaca(p, 8, QUENTES, { f: 1.8, g: 3, t: 0.05, d: 0.5, raio: 0.12 }); P.som('nucleo_carga'); };
    const estala = (n = 5) => { const p = b.osso(['LeftForeArm', 'LeftHand', 'LeftArm'][Math.floor(Math.random() * 3)], m1); fx.estilhaca(p, n, [CLARO, OURO, LARANJA], { f: 3.2, g: 9, t: 0.045, d: 0.45, alonga: 2.2, raio: 0.05 }); fx.clarao(p, OURO, 0.3); P.som('faisca'); };
    return { clima, quando: [0, 0.7], resto: 0.8,
      pisa(p, pe, n) {
        const [x, z] = local(P, p), perto = B.map((q, i) => ({ i, d: Math.hypot(q.x - x, q.z - z - 1) })).sort((a, q) => a.d - q.d).slice(0, 2), fontes = perto.map(({ i }) => [B[i].x - Math.sign(B[i].x) * 0.35, B[i].z]); for (let i = 0; i < 3; i++) { const a = (i + sorte(n * 5 + i)) / 3 * TAU, r = 1.3 + 0.7 * sorte(n + i * 3); fontes.push([x + Math.sin(a) * r, z + Math.cos(a) * r]); }
        for (const { i } of perto) B[i].chupa = 1; const vez = n >= 2 && n % 2 === 0 ? ORDEM[n / 2 - 1] : null; puxa(x, z, fontes, 0.42, () => { fx.clarao(P.mundo(x, 0.06, z, m2), LARANJA, 0.35); if (vez) acende(vez); }); P.som('servo'); P.treme(0.03);
      },
      marcos: [[0.55, () => { liga = 1; P.som('nucleo_liga'); }], [0.75, () => P.som('subgrave')], [2.3, () => P.som('servo')],
        // o defeito
        [9.75, () => { falha = 1; estala(9); P.som('servo'); P.treme(0.04); }], [10.0, () => estala(5)], [10.22, () => estala(7)], [10.45, () => estala(4)], [10.6, () => P.som('servo')],
        [11.02, () => { falha = 0; for (const n of ORDEM) A.luz[n] = 2.6; H.h.ombro = 0.7; H.h.pulso = 0.45; ponto(b, 'ombro', m1); fx.clarao(m1, OURO, 0.7); fx.estilhaca(m1, 14, QUENTES, { f: 3.4, g: 4, t: 0.06, d: 0.5, alonga: 1.6, raio: 0.08 }); P.som('nucleo_liga'); P.treme(0.08); }],
        // os dedos, um a um
        ...[11.72, 11.9, 12.08, 12.26].map((s) => [s, () => { P.som('servo'); A.luz.mao = 1.7; b.osso('LeftHand', m1); fx.estilhaca(m1, 3, [CLARO, OURO], { f: 1.3, g: 4, t: 0.035, d: 0.35, raio: 0.06 }); }]),
        [12.02, () => { P.som('suga'); puxa(0, 0, [...B.map((q) => [q.x - Math.sign(q.x) * 0.35, q.z]), ...Array.from({ length: 10 }, (_, i) => [Math.sin(i / 10 * TAU + 0.3) * (4 + 2 * sorte(i)), Math.cos(i / 10 * TAU + 0.3) * (4 + 2 * sorte(i))])], 0.42, null, { larg: 0.16 }); for (const q of B) q.chupa = 1; }],
        [12.44, () => { quer = 0; brasa = 0.05; sol = -1; A.luz.peito = 2.6; H.h.peito = 0.7; for (const n of ORDEM) A.luz[n] = 2; P.som('nucleo_carga'); P.som('subgrave'); P.treme(0.12); ponto(b, 'peito', m1); fx.clarao(m1, OURO, 0.9); }],
        [13.05, () => { quer = 1.15; brasa = 2.3; sol = 1; manda = trama(P, teia([0, 0], 14, 7.5, 9, { de: 0.22, ate: TAU + 0.22 }), { larg: 0.17 }); for (const n of [...ORDEM, 'peito']) A.luz[n] = 2.8; H.h.peito = 0.6; H.h.ombro = 0.55; c.porta?.luz(1); for (const n of ['nucleo_descarga', 'explosao', 'fornalha']) P.som(n); P.treme(0.22); fx.poeira(p0, 14, 3.4); fx.pedras(p0, 12, ['#8b8178', '#6b635e'], { f: 3.6, cima: 1.8, t: 0.09, d: 0.8, g: 12, raio: 0.5 }); for (const q of B) fx.estilhaca(P.mundo(q.x, 1.4, q.z, m1), 12, QUENTES, { f: 2.6, g: -2.4, cima: 2.4, t: 0.08, d: 1.2, raio: 0.3 }); }]],
      anda({ t, dt, relogio, fim }) {
        const some = suave(fim); u.uSome.value = uf.uSome.value = some; brasa += (quer - brasa) * (1 - Math.exp(-(quer ? 1.6 : 14) * dt));
        // o céu: noite, breu enquanto o punho está fechado, e o fogo de volta
        const D = sol < 0 ? BREU : sol > 0 ? OBEDECE : NOITE, k = 1 - Math.exp(-(sol < 0 ? 16 : 5) * dt); for (const n of ['ceu', 'nevoa', 'luz', 'hemi']) clima[n] = '#' + c1.set(clima[n]).lerp(c2.set(D[n]), k).getHexString(); clima.sol = passa(clima.sol, D.sol, k); clima.claro = passa(clima.claro, D.claro, k);
        // braseiros: o fogo encolhe quando a luz dele corre para o pé
        B.forEach((q, i) => { q.chupa = Math.max(0, q.chupa - dt * 1.5); const longe = P.mundo(q.x, 1, q.z, m1).distanceTo(P.cam.position), ve = passa(0, 1, vai(longe, 2.5, 3.3)), s = brasa * (1 - 0.62 * q.chupa) * vai(t, 0.2 + 0.1 * i, 1.1 + 0.1 * i) * (1 - some); poe(base, i, [q.x, 0, q.z], [0, -Math.sign(q.x) * Math.PI / 2, 0], ve); poe(poca, i, [q.x, 0.022, q.z], null, ve * (0.6 + 2 * Math.min(1.3, s)));
          m2.set(P.cam.position.x - m1.x, 0, P.cam.position.z - m1.z).normalize().applyAxisAngle(CIMA, -P.base.rotation.y); // as camadas claras ficam do lado de quem vê
          for (const { m, k: kk, i: ii } of fogo) for (const j of [0, 1, 2]) { const f = relogio * (8 + 2.3 * j) + q.f + ii * 0.7 + j * 2.4, g = 0.45 + 0.5 * Math.min(1.5, s), a = (0.12 + 0.72 * s) * kk * [1.15, 0.72, 0.56][j] * (0.84 + 0.18 * Math.sin(f) + 0.1 * Math.sin(f * 1.7)), w = [0.72, 0.5, 0.42][j] * kk * g, l = [0, 0.2, -0.21][j] * g; poe(m, i * 3 + j, [q.x + l * m2.z + m2.x * 0.15 * ii, 1.13, q.z - l * m2.x + m2.z * 0.15 * ii], [0.14 * Math.sin(f * 0.6), j * 2 + q.f + 0.5 * Math.sin(f * 0.3), 0.14 * Math.cos(f * 0.5) - l * 0.7], ve && s > 0.03 ? [w, a, w] : 0); } });
        for (let i = vivas.length - 1; i >= 0; i--) { const v = vivas[i]; v.k += dt / v.dura; v.t.u.uT.value = relogio; v.t.u.uFrente.value = v.L * suave(limita(v.k)) * 0.999 + (v.k > 1 ? (v.k - 1) * 3 : 0); if (v.k >= 1 && !v.foi) { v.foi = true; v.ao?.(); } v.t.u.uForca.value = 1 - vai(v.k, 1, 1.7); v.t.u.uSulco.value = 0.75 * (1 - vai(v.k, 1.4, 2.4)); if (v.k > 2.4) { for (const m of [v.t.luz, v.t.sulco]) { m.removeFromParent(); m.material.dispose(); } v.t.luz.geometry.dispose(); vivas.splice(i, 1); } }
        if (manda) { manda.u.uT.value = relogio; manda.u.uFrente.value = 9 * suave((t - 13.05) / 0.7) + 0.001; manda.u.uForca.value = (1.15 - 0.45 * vai(t, 13.5, 14.4)) * (1 - some); manda.u.uSulco.value = 0.75 * (1 - some); }
        // o corpo: cada parte acende com um pico e assenta; com o defeito, treme
        const L = A.luz; for (const n of [...ORDEM, 'peito']) if (L[n] > 0) L[n] += (1 - L[n]) * (1 - Math.exp(-3.4 * dt)); if (falha && dt) { if ((pisca -= dt) < 0) { pisca = 0.04 + 0.1 * Math.random(); falha = 0.1 + 0.9 * Math.random() ** 2; } for (const n of ORDEM) L[n] = falha * (0.5 + 0.7 * Math.random()); }
        const olho = liga ? (t < 0.95 ? (Math.sin(t * 61) > 0.1 ? 0.9 : 0.15) : 1) : 0; L.cabeca = olho; const escuro = b.cor.breu.value; H.h.olhoE = H.h.olhoD = olho * (0.06 + 0.07 * escuro + 0.006 * Math.sin(relogio * 13)) * (1 - some); H.h.ombro += ((L.ombro > 0.05 ? 0.24 * L.ombro : 0) - H.h.ombro) * (1 - Math.exp(-4 * dt)); H.h.pulso += ((L.pulso > 0.05 ? 0.16 * L.pulso : 0) - H.h.pulso) * (1 - Math.exp(-4 * dt)); H.h.peito += ((L.peito > 0.05 ? 0.26 * L.peito : 0) - H.h.peito) * (1 - Math.exp(-3 * dt)); if (fim) for (const n in H.h) H.h[n] *= 1 - some;
        A.passo(0.08 * (sol < 0 ? 2 : 1) * (1 - some)); H.passo(); if (fim) { if (fim > 0.6) A.volta(); return; }
        if (dt && liga && Math.random() < 0.3) { ponto(b, Math.random() < 0.5 ? 'olhoE' : 'olhoD', m1); fx.estilhaca(m1, 1, [OURO, LARANJA], { f: 0.35, g: -0.7, t: 0.018, d: 0.6, raio: 0.05 }); }
        if (dt && brasa > 0.3 && Math.random() < 0.35) { const q = B[Math.floor(Math.random() * B.length)]; fx.estilhaca(P.mundo(q.x, 1.4, q.z, m1), 1, QUENTES, { f: 0.5, g: -1.4, cima: 1, t: 0.05, d: 1.1, raio: 0.2 }); }
      } };
  },
};

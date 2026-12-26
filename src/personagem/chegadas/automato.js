// AUTÔMATO DE VAPOR · Dois faróis acendem no escuro e o apito sai do túnel. Ele marcha entre canos que soltam vapor a cada passo; quando para, a máquina inteira de que ele faz parte sobe do chão e começa a girar.
import * as T from 'three';
import { V, TAU, vai, mola, sorte, passa, peca, junta, bloco, chapa, poe } from '../provocacoes/base.js';
import { plano } from './base.js';

const LATAO = (m, n) => (n.y > 0.4 || n.z > 0.9 ? '#e3ab58' : n.y > -0.3 ? '#b87f38' : '#7c5226'), FERRO = (m, n) => (n.z > 0.9 || n.y > 0.4 ? '#6d6a72' : '#45434c'), disco = (r, h, n = 18) => new T.CylinderGeometry(r, r, h, n).rotateX(Math.PI / 2);
/** Roda dentada de raio `r` com `n` dentes, de frente para +z. */
const roda = (r, n) => {
  const pts = []; for (let i = 0; i < n; i++) for (const [a, q] of [[0, r - 0.2], [0.22, r - 0.2], [0.34, r + 0.1], [0.66, r + 0.1], [0.78, r - 0.2]]) { const g = (i + a) / n * TAU; pts.push([Math.sin(g) * q, Math.cos(g) * q]); }
  return junta(peca(chapa(pts, 0.34, 0.04), LATAO), peca(disco(r * 0.74, 0.1), FERRO, { em: [0, 0, 0.15] }), Array.from({ length: 5 }, (_, i) => peca(bloco(r * 0.17, r * 0.74, 0.14, 0.03, i + 2), LATAO, { matriz: new T.Matrix4().makeRotationZ(-i / 5 * TAU).multiply(new T.Matrix4().makeTranslation(0, r * 0.37, 0.24)) })), Array.from({ length: 10 }, (_, i) => peca(disco(0.06, 0.08, 6), '#ffd79a', { em: [Math.sin(i / 10 * TAU) * r * 0.82, Math.cos(i / 10 * TAU) * r * 0.82, 0.2] })), peca(disco(r * 0.24, 0.3), LATAO, { em: [0, 0, 0.22] }), peca(disco(r * 0.11, 0.1), '#ffcf7a', { em: [0, 0, 0.38], aceso: 0.9 }));
};
export const automato = {
  dur: 14.6, anda: [3.2, 9.2, 8.6], nome: 11.5,
  planos: [plano(0, 'vulto', { de: [1.7, 0.7, 0.4], ate: [0.8, 0.5, -2.4], olha: [0, 1.7, -8.6], para: [0, 1.7, -6.4], dura: 4.4, f: [40, 38] }), plano(4.5, 'pes', { de: [1.32, 0.32, 2.15], ate: [1.2, 0.3, 1.75], dura: 1.7 }), plano(6.2, 'costas', { dura: 1.8, ate: [1.1, 0.7, -2.8] }), plano(8, 'frente', { dura: 1.4, de: [1.3, 0.4, 4.2] }), plano(9.4, 'rosto', { dura: 1.3 }), plano(10.7, 'gigante')],
  cena(P, c) {
    const { fx, lut, p0, b } = P, cor = '#ffb347', u = P.estado(cor, { topo: 3 }), um = P.estado(cor, { topo: 7 }), h = V(), r = Math.random; u.uBanho.value = 0.12; um.uBanho.value = 0.16; let sopra = 0; c.porta?.luz(0.15);
    // os faróis
    const cone = new T.CylinderGeometry(1.5, 0.09, 7, 14, 6, true).rotateX(Math.PI / 2).translate(0, 0, 3.5); { const Q = cone.attributes.position, k = new Float32Array(Q.count * 3); for (let i = 0; i < Q.count; i++) k.fill(Math.max(0, 1 - Q.getZ(i) / 7) ** 1.7, i * 3, i * 3 + 3); cone.setAttribute('color', new T.BufferAttribute(k, 3)); }
    const F = [1, -1].map((s) => ({ s, t: s > 0 ? 0.9 : 1.35, feixe: P.veu(cone, '#ffcf7a', { op: 0, vertexColors: true }), olho: P.veu(new T.CircleGeometry(0.11, 12), '#fff3cf', { op: 0, ordem: 6 }), aro: P.veu(new T.CircleGeometry(0.3, 16), '#ff9a2e', { op: 0, ordem: 5 }) }));
    // os canos da passagem
    const cano = junta(peca(new T.CylinderGeometry(0.17, 0.17, 1.5, 9), LATAO, { em: [0, 0.75, 0] }), ...[0.12, 0.8, 1.42].map((y) => peca(new T.CylinderGeometry(0.23, 0.23, 0.13, 9), FERRO, { em: [0, y, 0] })), peca(new T.CylinderGeometry(0.21, 0.15, 0.18, 9), LATAO, { em: [0, 1.58, 0] }), peca(disco(0.1, 0.07, 8), '#ffe3b0', { em: [0, 0.8, 0.24], aceso: 0.5 })), C = []; for (let i = 0; i < 4; i++) for (const s of [1, -1]) C.push({ s, x: s * 1.95, z: -5.5 + i * 1.75, t: 2.2 + i * 0.22, foi: false }); const canos = P.malha(cano, { n: C.length, u, larg: 0.018 });
    // a máquina
    const G = [[2.15, 20, 0, 3.35, -3.9, 1, 10.75], [1.35, 12, -3.15, 1.75, -3.6, -20 / 12, 10.95], [1.35, 12, 3.15, 1.75, -3.6, -20 / 12, 11.1], [0.95, 9, -2.45, 4.75, -4.15, -20 / 9, 11.25], [0.95, 9, 2.45, 4.75, -4.15, -20 / 9, 11.35]].map(([a, n, x, y, z, w, t]) => ({ m: P.malha(roda(a, n), { u: um, larg: 0.034 }), x, y, z, w, t })), chamine = P.malha(junta(peca(new T.CylinderGeometry(0.3, 0.38, 4.4, 10), FERRO, { em: [0, 2.2, 0] }), ...[0.5, 2, 3.5].map((y) => peca(new T.CylinderGeometry(0.4, 0.42, 0.18, 10), LATAO, { em: [0, y, 0] })), peca(new T.CylinderGeometry(0.5, 0.32, 0.4, 10), LATAO, { em: [0, 4.5, 0] })), { n: 4, u: um, larg: 0.03 }), CH = [[-4.4, 0.9, 10.9], [4.4, 0.9, 11], [-1.7, 1.15, 11.1], [1.7, 1.15, 11.2]];
    const jorra = (p, n, q = {}) => fx.vapor(p, V(0, 1, 0), n, { f: 4.4, r: 0.2, d: 1.1, abre: 0.4, atrito: 1.9, quente: 0.02, ...q });
    return { clima: { ceu: '#8c7568', nevoa: '#665850', luz: '#ffdcaa', sol: 0.6, hemi: '#958c90', claro: 0.8 }, quando: [0.1, 1.4], resto: 0.9,
      pisa(p, pe) { P.som('manoplas'); P.som(pe ? 'def_latao' : 'pisao'); P.treme(0.12); fx.poeira(p, 6, 2.2); fx.anel(p, cor, 0.1, 0.8, 0.3, { chao: true, fino: true }); fx.caldeira(b); },
      marcos: [[0.9, () => P.som('manoplas')], [1.35, () => P.som('manoplas')], [1.9, () => { P.som('apito'); for (const s of [1, -1]) jorra(P.mundo(s * 2, 0.2, -8.2), 9, { f: 2.6, r: 0.2, abre: 0.5 }); }], [2.3, () => P.som('vapor')], [9.4, () => P.som('manoplas')], [9.8, () => P.som('manoplas')],
        [10.7, () => { P.som('terremoto'); P.som('def_latao'); P.treme(0.3); fx.poeira(P.mundo(0, 0, -3), 28, 6); }], [11.5, () => { P.som('apito'); P.som('vapor'); P.treme(0.14); b.acender(cor, 1.3, true); fx.anel(p0, cor, 0.5, 6.5, 0.8, { chao: true, fino: true }); for (const [x] of CH) jorra(P.mundo(x, 4.8, -4.4), 12, { f: 6, r: 0.34, d: 1.5, abre: 0.7 }); }], [12.6, () => { P.som('vapor'); for (const [x] of CH) jorra(P.mundo(x, 4.8, -4.4), 8, { f: 5, r: 0.32, d: 1.5, abre: 0.7 }); }]],
      anda({ t, dt, relogio, fim }) {
        const some = vai(fim, 0, 1), sai = 1 - vai(c.z, -5.6, -3.4); u.uSome.value = um.uSome.value = some; P.osso('Head', h).sub(p0); const z = h.dot(P.dir), x = h.dot(P.lado);
        for (const f of F) { const k = vai(t, f.t, f.t + 0.09) * (t > f.t + 0.14 && t < f.t + 0.22 ? 0.3 : 1) * sai; for (const m of [f.feixe, f.olho, f.aro]) m.position.set(x + f.s * 0.13, h.y + 0.1, z + 0.3); f.feixe.rotation.set(0.12, f.s * 0.05, 0); f.feixe.material.opacity = 0.5 * k * (0.94 + 0.06 * Math.sin(relogio * 40)); f.olho.material.opacity = k; f.aro.material.opacity = 0.35 * k; f.feixe.visible = f.olho.visible = f.aro.visible = k > 0.01; }
        C.forEach((q, i) => { poe(canos, i, [q.x, passa(-1.9, 0, mola((t - q.t) / 0.45, 0.8)), q.z], [0, 0, q.s * -0.06], 1); if (!q.foi && t > 3.3 && c.z > q.z - 0.4) { q.foi = true; jorra(P.mundo(q.x, 1.7, q.z), 16); if (q.s > 0) P.som('vapor'); } });
        const gira = Math.max(0, t - 11.2) * 0.7 * vai(t, 11.2, 12.2); for (const q of G) { const k = vai(t, q.t, q.t + 0.62); q.m.visible = k > 0; q.m.position.set(q.x, passa(q.y - 6.2, q.y, k), q.z); q.m.rotation.z = gira * q.w; } CH.forEach(([x, s, t0], i) => poe(chamine, i, [x, passa(-6, 0, vai(t, t0, t0 + 0.6)), i < 2 ? -4.2 : -4.9], null, [1, s, 1]));
        sopra -= dt; if (t > 11.6 && sopra < 0 && !fim) { sopra = 0.12; const [x, s] = CH[Math.floor(r() * 4)]; jorra(P.mundo(x, 4.7 * s, -4.4), 2, { f: 3, r: 0.3, d: 1.4, abre: 0.6 }); }
      } };
  },
};

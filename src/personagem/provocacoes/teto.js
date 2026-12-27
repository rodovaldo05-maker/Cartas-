// VAEL · Teto Baixo. Ele ergue um dedo, e no céu da arena aparece um teto de salão, escuro, com caixotões de prata e o olho vermelho no centro, preso ao chão por oito correntes.
// A palma dele manda descer: as correntes esticam, o teto despenca e para de estalo a dois palmos da cabeça de todo mundo. Quem está embaixo aprende até onde pode subir.
import { V, TAU, limita, suave, passa, vai, mola, peca, junta, bloco, poe } from './base.js';
import { ELO } from '../vazio.js';
import { clarao } from './relogio.js';

const BREU = (m, n) => (n.y < -0.5 ? '#262433' : n.y > 0.3 ? '#15141d' : '#1c1b27'), PRATA = (m, n) => (n.y < -0.4 ? '#aab4c6' : Math.abs(n.y) < 0.4 ? '#6a7488' : '#454c5c'), OURO = (m, n) => (n.y < -0.4 ? '#ffd98a' : '#b87d2a');
/** O teto, visto de baixo: a face de baixo fica em y = 0. `T`: a biblioteca 3D. */
export function tetoDeSalao(T, R = 6.6) {
  const anel = (r, t) => new T.TorusGeometry(r, t, 5, 36).rotateX(Math.PI / 2), P = [peca(new T.CylinderGeometry(R + 0.25, R, 0.5, 36), BREU, { em: [0, 0.36, 0], tom: 0.05 }), peca(anel(R, 0.2), PRATA), peca(anel(4.75, 0.1), PRATA), peca(anel(3, 0.1), PRATA), peca(anel(1.35, 0.15), PRATA), peca(anel(1.12, 0.05), OURO, { aceso: 0.4 })];
  for (let i = 0; i < 12; i++) { const a = (i + 0.5) / 12 * TAU, g = (i + 0.5) * 30; P.push(peca(bloco(0.16, 0.2, R - 1.35, 0.03, i + 1), PRATA, { gira: [0, g, 0], em: [Math.sin(a) * (R + 1.35) / 2, 0.02, Math.cos(a) * (R + 1.35) / 2] }));
    for (const [r, s] of [[3, 0.13], [4.75, 0.15], [R, 0.2]]) P.push(peca(new T.OctahedronGeometry(s), OURO, { em: [Math.sin(a) * r, -0.12, Math.cos(a) * r], aceso: 0.3 }));
    // o fundo de cada caixotão é um losango rebaixado
    const b = i / 12 * TAU; for (const [r, w] of [[2.2, 0.32], [3.88, 0.55], [5.65, 0.72]]) P.push(peca(bloco(w, 0.1, w, 0.03, i + 20), (m, n) => (n.y < -0.5 ? '#34324a' : '#5a6276'), { gira: [0, i * 30 + 45, 0], em: [Math.sin(b) * r, 0.1, Math.cos(b) * r] })); }
  for (let i = 0; i < 8; i++) { const l = i % 2 ? 0.62 : 0.98; P.push(peca(new T.ConeGeometry(0.13, l, 4).rotateX(Math.PI / 2), PRATA, { gira: [0, i * 45, 0], em: [Math.sin(i / 8 * TAU) * l / 2, -0.06, Math.cos(i / 8 * TAU) * l / 2] })); }
  return junta(P);
}
export function teto(P) {
  const { T, fx, b, p0 } = P, cor = P.lume, u = P.estado('#c6cfdb', { topo: 13 }), Z = 1.5, NC = 8, NE = 26, S = 0.52, m1 = V(); u.uBanho.value = 0.1;
  const G = new T.Group(); P.base.add(G); P.malha(tetoDeSalao(T), { u, larg: 0.035, onde: G, sombra: false }); const elos = P.malha(ELO(), { n: NC * NE, u, larg: 0.05, sombra: false }), argola = P.malha(junta(peca(new T.TorusGeometry(0.34, 0.09, 6, 14), PRATA, { em: [0, 0.3, 0] }), peca(bloco(0.7, 0.16, 0.7, 0.05, 4), BREU, { em: [0, 0.06, 0] })), { n: NC, u, larg: 0.03 });
  const olho = P.veu(clarao(T, 28).rotateX(Math.PI / 2), cor, { op: 0, onde: G, vertexColors: true }), nucleo = P.veu(new T.CircleGeometry(0.26, 20).rotateX(Math.PI / 2), '#fff0ea', { op: 0, onde: G, ordem: 5 }), sombra = P.veu(new T.CircleGeometry(6.8, 40).rotateX(-Math.PI / 2), '#08070f', { soma: false, op: 0, ordem: 1 }); olho.position.y = -0.2; nucleo.position.y = -0.21; sombra.position.set(0, 0.025, Z);
  const L = Array.from({ length: NC }, (_, i) => { const a = (i + 0.5) / NC * TAU; return { x: Math.sin(a) * 6.05, z: Z + Math.cos(a) * 6.05, a }; }); let tranco = 0, vt = 0, luz = 0, po = 0;
  return { clima: { ceu: '#3c3d52', nevoa: '#2a2a3a', luz: '#c9d3e8', sol: 0.6, hemi: '#7d8298', claro: 0.86 }, quando: [0.7, 1.6], resto: 0.7,
    marcos: [[0.3, () => P.som('tecido_1')], [1.05, () => { P.som('trevas'); P.som('correnteDesce'); }], [1.35, () => { P.som('olho'); fx.olhoDoVazio(b, 1.3, 0.5); }],
      [2.02, () => { P.som('correnteDesce'); P.som('negacao'); }],
      [2.3, () => { vt = -9; luz = 1; P.som('cadeado'); P.som('terremoto'); P.som('terror'); P.treme(0.3); fx.anel(p0, '#c6cfdb', 0.6, 7, 0.5, { chao: true, lados: 40, fino: true }); for (const q of L) { P.mundo(q.x, 0.1, q.z, m1); fx.poeira(m1, 5, 2.4); fx.estilhaca(m1, 6, ['#ffc65a', '#c6cfdb'], { f: 4, g: 9, t: 0.09, d: 0.6, cima: 1.4 }); } }], [3.1, () => { P.som('subgrave'); P.treme(0.08); }]],
    anda({ t, dt, relogio, fim }) {
      const some = suave(fim), nasce = vai(t, 0.95, 1.75), cai = limita((t - 2.04) / 0.26), alto = passa(9.6, 4.6, cai * cai) - 0.75 * vai(t, 2.7, 3.8); vt += (-150 * tranco - 9 * vt) * Math.min(dt, 0.03); tranco += vt * Math.min(dt, 0.03); luz = Math.max(0, luz - dt * 1.5);
      const y = alto + tranco * 0.35 + 2.4 * (1 - mola(nasce, 0.4)); G.position.set(0, y, Z); G.rotation.set(0.012 * Math.sin(relogio * 1.3), 0, 0.012 * Math.cos(relogio * 1.1)); u.uSome.value = Math.max(1 - nasce, some); u.uBanho.value = 0.1 + 0.4 * luz;
      const pulsa = 0.75 + 0.25 * Math.sin(relogio * 9), aceso = vai(t, 1.3, 1.6) * (1 - some); olho.material.opacity = 0.75 * aceso * pulsa; olho.scale.setScalar(1.5 + 1.8 * luz + 0.2 * pulsa); nucleo.material.opacity = 0.9 * aceso; sombra.material.opacity = (0.16 + 0.3 * cai) * nasce * (1 - some);
      const solto = 1 - vai(t, 2.02, 2.2); L.forEach((q, i) => { const longe = P.mundo(q.x, 1, q.z, m1).distanceTo(P.cam.position) > 5.6; /* a que ficaria na cara da câmera não aparece */ poe(argola, i, [q.x, 0, q.z], [0, q.a, 0], longe ? nasce : 0); for (let j = 0; j < NE; j++) { const h = 0.62 + j * S * 0.76, on = longe && h < y - 0.1, o = solto * 0.16 * Math.sin(relogio * 2.4 + j * 0.45 + i) * Math.sin(limita(h / y) * Math.PI) + (1 - solto) * 0.02 * Math.sin(relogio * 60 + j) * luz; poe(elos, i * NE + j, [q.x + o, h, q.z + o * 0.6], [0, q.a + (j % 2 ? Math.PI / 2 : 0), 0], on ? S * vai(t, 1 + j * 0.02, 1.3 + j * 0.02) : 0); } });
      if (dt && t > 2.3 && !fim && (po -= dt) < 0) { po = 0.09; const a = Math.random() * TAU, r = 6 * Math.sqrt(Math.random()); fx.estilhaca(P.mundo(Math.sin(a) * r, y - 0.2, Z + Math.cos(a) * r, m1), 1, ['#5a6276', '#8a94a6'], { f: 0.3, g: 7, t: 0.05, d: 1, cima: 0 }); }
    } };
}

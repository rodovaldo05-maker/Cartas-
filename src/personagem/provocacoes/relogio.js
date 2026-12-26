// DON CRONOS · Ele traga e solta a fumaça por cima do ombro. A nuvem fecha nas costas dele e, de dentro, sai o relógio de bolso, do tamanho de uma casa, preso numa corrente que some no céu.
// No estalo dos dedos os ponteiros correm para trás, e tudo em volta sobe em quadradinhos de âmbar; quando ele baixa a aba do chapéu, o relógio para com um clique.
import { V, TAU, limita, suave, passa, vai, mola, sorte, peca, junta, bloco, chapa, poe } from './base.js';

const COBRE = (m, n) => (n.y > 0.35 || n.z > 0.9 ? '#d08a46' : n.y > -0.35 ? '#9a5a2d' : '#5f3519'), OURO = (m, n) => (n.z > 0.6 || n.y > 0.4 ? '#ffd98a' : '#c98a34'), BASALTO = (m, n) => (n.z > 0.6 || n.y > 0.4 ? '#4c494d' : '#2b2a30');
/** Relógio de bolso de raio 1, de frente para +z, sem os ponteiros. `T`: a biblioteca 3D. */
export function relogioDeBolso(T) {
  const disco = (r, h, n = 26) => new T.CylinderGeometry(r, r, h, n).rotateX(Math.PI / 2), anel = (r, t, k = 6, n = 26) => new T.TorusGeometry(r, t, k, n), P = [
    peca(disco(0.97, 0.16), COBRE, { em: [0, 0, -0.04] }), peca(anel(0.97, 0.085, 6, 30), COBRE), peca(anel(0.85, 0.028, 5, 30), OURO, { em: [0, 0, 0.05] }), peca(disco(0.85, 0.02, 30), (m) => (Math.hypot(m.x, m.y) > 0.45 ? '#efe3c6' : '#e2d2ab'), { em: [0, 0, 0.05], aceso: 0.35, tom: 0.05 }),
    // a coroa e a argola
    peca(new T.CylinderGeometry(0.075, 0.09, 0.13, 8), COBRE, { em: [0, 1.09, 0] }), peca(new T.CylinderGeometry(0.12, 0.12, 0.1, 10), OURO, { em: [0, 1.19, 0] }), peca(anel(0.17, 0.032, 5, 14), COBRE, { em: [0, 1.38, 0] }),
    // o mostrador pequeno, com a engrenagem à vista
    peca(disco(0.21, 0.02, 16), BASALTO, { em: [0, -0.4, 0.066] }), peca(anel(0.21, 0.018, 4, 18), OURO, { em: [0, -0.4, 0.07] })];
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, g = i % 3 === 0; if (i === 6) continue; P.push(peca(bloco(g ? 0.055 : 0.032, g ? 0.17 : 0.1, 0.03, 0.006, i + 1), g ? '#7a3f1c' : '#33303a', { gira: [0, 0, -i * 30], em: [Math.sin(a) * 0.71, Math.cos(a) * 0.71, 0.072] })); }
  return junta(P);
}
/** Ponteiro de raio `l`, com a lança vazada. */
export const ponteiro = (T, l, w, cor) => junta(peca(chapa([[-w * 0.4, -0.16 * l], [w * 0.4, -0.16 * l], [w * 0.5, l * 0.5], [w * 1.5, l * 0.66], [0, l], [-w * 1.5, l * 0.66], [-w * 0.5, l * 0.5]], 0.03, 0.006), cor), peca(new T.CylinderGeometry(w * 1.3, w * 1.3, 0.04, 10).rotateX(Math.PI / 2), COBRE));
const dentada = (T, r, n) => { const p = []; for (let i = 0; i < n; i++) for (const [a, q] of [[0, 0.78], [0.25, 0.78], [0.35, 1], [0.65, 1], [0.75, 0.78]]) { const g = (i + a) / n * TAU; p.push([Math.sin(g) * q * r, Math.cos(g) * q * r]); } return junta(peca(chapa(p, 0.025, 0.004), OURO), peca(new T.CylinderGeometry(r * 0.3, r * 0.3, 0.05, 8).rotateX(Math.PI / 2), BASALTO)); };

/** Disco de luz que se apaga até a borda, de raio 1. */
export const clarao = (T, n = 36) => { const g = new T.CircleGeometry(1, n), c = new Float32Array(g.attributes.position.count * 3); c.fill(1, 0, 3); return g.setAttribute('color', new T.BufferAttribute(c, 3)); };

export function relogio(P) {
  const { T, fx, lut, b, dir, p0 } = P, X = P.mata, u = P.estado('#ffc44d', { topo: 7.4 }), uc = P.estado('#ffb23a', { topo: 7 }), R = 2.35, Z = -2.7, Y0 = 3.55; u.uBanho.value = 0.14; uc.uBanho.value = 0.3; u.uGrao.value = 3.4;
  const G = new T.Group(); P.base.add(G); const corpo = P.malha(relogioDeBolso(T), { u, larg: 0.016, onde: G }), longo = P.malha(ponteiro(T, 0.7, 0.045, '#23202a'), { u, larg: 0.01, onde: G }), curto = P.malha(ponteiro(T, 0.46, 0.055, '#23202a'), { u, larg: 0.01, onde: G }), roda = P.malha(dentada(T, 0.17, 10), { u, larg: 0.006, onde: G }); longo.position.z = 0.13; curto.position.z = 0.1; roda.position.set(0, -0.4, 0.085); G.scale.setScalar(R);
  // a corrente sobe até o céu
  const elo = junta(peca(new T.TorusGeometry(0.3, 0.075, 5, 10), COBRE, { escala: [0.72, 1.15, 1] })), NE = 13, corrente = P.malha(elo, { n: NE, u, larg: 0.022 });
  // fragmentos: quadrados que giram em volta do relógio, no sentido em que o tempo anda
  const N = 64, placa = junta(peca(bloco(1, 1, 0.34, 0.12, 2), (m, n) => (n.z > 0.5 ? '#ffc44d' : n.y > 0.3 ? '#ffe6a0' : '#a85a1a'), { aceso: 0.7 })), cacos = P.malha(placa, { n: N, u: uc, larg: 0.12, sombra: false }), L = Array.from({ length: N }, (_, i) => ({ a: sorte(i) * TAU, r: 2.7 + 1.9 * sorte(i + 3) ** 1.5, y: 0.4 + 6.2 * sorte(i + 7), w: 0.5 + 0.9 * sorte(i + 11), s: 0.07 + 0.13 * sorte(i + 17) ** 2, g: sorte(i + 23) * TAU }));
  const halo = P.veu(clarao(T), '#ff9226', { op: 0, ordem: 1, vertexColors: true }); halo.position.set(0, Y0, Z - 0.6);
  const boca = V(), alto = V(), m1 = V(); let nuvem = 0, tempo = 0, giro = 0, sobe = 0, tique = 0, bate = 0, luz = 0;
  const para = () => { luz = 1.4; P.som('bolso'); P.som('subgrave'); P.treme(0.2); fx.mostrador(p0, 5.6, 1.1, { voltas: 0, fica: 0.4 }); fx.anel(p0, '#ffc44d', 0.6, 7, 0.6, { chao: true }); fx.quadros(P.mundo(0, 1.4, -0.6, m1), 34, { f: 9, g: 5, t: 0.12, d: 0.9, raio: 0.8 }); fx.clarao(P.mundo(0, Y0, Z + 0.6, m1), '#ffc44d', 3.4); fx.lentes(b, 0.2, '#ffe6a0'); };
  return { clima: { ceu: '#6d5c55', nevoa: '#4a3f42', luz: '#ffd49a', sol: 0.55, hemi: '#9a8794', claro: 0.78 }, quando: [0.8, 1.6], resto: 0.8,
    marcos: [
      [0.2, () => P.som('queima')], [1, () => { P.som('nevoa'); P.som('vapor'); }],
      [1.3, () => { P.som('trevas'); fx.poeira(P.mundo(0, 0, Z, m1), 16, 4); }],
      [1.96, () => { P.som('tique'); P.som('rebobina'); P.som('terror'); P.treme(0.16); luz = 1.2; b.osso('LeftHand', m1); fx.clarao(m1, '#ffc44d', 1.1); fx.quadros(m1, 12, { f: 4, g: 1, t: 0.07, d: 0.6 }); fx.mostrador(p0, 4.4, 1.9, { voltas: -5, fica: 0.8 }); fx.anel(p0, '#ffb23a', 0.4, 5, 0.6, { chao: true, fino: true }); }],
      [2.75, () => P.som('rebobina')], ...(X ? [] : [[3.86, para]])],
    anda({ t, dt, vivo, fim }) {
      const some = suave(fim), nasce = vai(t, 1.15, 1.85), volta = vai(t, 1.96, 2.2), segura = X ? 1 - vai(t, 5.55, 5.75) : 1 - vai(t, 3.78, 3.88); luz = Math.max(0, luz - dt * 1.6); tempo += dt;
      const v = t < 1.96 ? 0.9 * nasce : -(5 + 9 * vai(t, 2, 3)) * volta * segura; giro += v * dt; u.uSome.value = Math.max(1 - nasce, some, X?.some || 0); uc.uSome.value = Math.max(some, X?.some || 0); u.uBanho.value = 0.12 + 0.55 * luz;
      // o relógio pende da corrente: balança devagar e dá um tranco quando para
      const pende = 0.05 * Math.sin(tempo * 1.7) * segura + 0.05 * Math.max(0, luz - 0.4) * Math.sin(tempo * 40), y = Y0 + 0.5 * (1 - mola(nasce, 1.1)) + 0.05 * Math.sin(tempo * 1.2); G.position.set(Math.sin(pende) * -4.6, y, Z); G.rotation.set(0.06, 0, pende); G.scale.setScalar(R * (0.86 + 0.14 * mola(nasce, 1.4)));
      longo.rotation.z = -giro * 1.35; curto.rotation.z = -giro * 0.24 + 0.9; roda.rotation.z = giro * 2;
      for (let i = 0; i < NE; i++) { const h = y + R * 1.5 + i * 0.52, q = Math.sin(pende) * -4.6 * (1 - i / NE); poe(corrente, i, [q + Math.sin(pende) * -R * 1.4 * (1 - i / NE), h, Z], [0, i % 2 ? Math.PI / 2 : 0.2, 0], nasce); }
      halo.material.opacity = (0.42 + 0.4 * luz) * nasce * (1 - some) * (1 - (X?.some || 0)); halo.scale.setScalar(R * (1.75 + 0.1 * Math.sin(tempo * 3) + 0.5 * luz));
      sobe += dt * volta * segura * 2.4; L.forEach((q, i) => { const a = q.a + giro * 0.13 * q.w, h = (q.y + sobe * q.w) % 7.2, k = mola(limita(volta * 1.5 - i / N * 0.5), 1) * (1 - some) * Math.min(1, h * 1.6, (7.2 - h) * 1.2); poe(cacos, i, [Math.sin(a) * q.r, h, Math.cos(a) * q.r * 0.55 + Z * 0.8], [q.g + giro * 0.4 * q.w, a, giro * 0.3], q.s * Math.max(0, k)); });
      if (!vivo || !dt) return;
      // a fumaça dele: sai da boca, dá a volta por cima do ombro e fecha onde o relógio vai nascer
      nuvem -= dt; if (t > 1 && t < 1.95 && nuvem < 0) { nuvem = 0.03; const a = Math.random() * TAU, r = R * Math.sqrt(Math.random()); fx.fitas(P.mundo(Math.sin(a) * r, Y0 + Math.cos(a) * r - 0.6, Z + 0.4, m1), V(Math.cos(a), 0.5, 0), 1, { f: 1.5, d: 1.6, cauda: 1, larg: 0.17, sobe: 0.6, curva: 0.5 }); }
      if (t > 1 && t < 1.7) { b.osso('Head', boca); alto.copy(dir).multiplyScalar(-1).setY(1.1).normalize(); if (Math.random() < dt * 26) fx.fitas(boca.addScaledVector(dir, 0.15), alto, 1, { f: 3.2, d: 1.3, cauda: 0.7, larg: 0.13, sobe: 0.7, curva: 0.35 }); }
      tique -= dt * Math.min(4, Math.abs(v)); if (tique < 0 && segura > 0.5 && (t < 1.9 || t > 2.6)) { tique = t < 1.96 ? 0.5 : 0.62; P.som('tique'); }
      bate -= dt; if (t > 2.1 && segura > 0.5 && bate < 0) { bate = 0.09; fx.quadros(p0.clone().add(V(Math.random() - 0.5, 0, Math.random() - 0.5).multiplyScalar(5)).setY(0.1), 1, { f: 0.6, g: -3.4, cima: 1, t: 0.09, d: 1.4 }); }
    } };
}

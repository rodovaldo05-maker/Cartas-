// ANÚBIS · Ele bate o bastão no chão e o deserto responde: a areia se levanta em parede e, de dentro dela, sobe a Balança de Ma'at, do tamanho de um templo.
// Ele abre a mão, como quem pesa alguma coisa que só ele vê. O coração aparece num prato, a pena no outro; a balança hesita e pende. Ele bate de novo: está lido.
import { V, TAU, suave, passa, vai, mola, sorte, peca, junta, poe } from './base.js';
import { montaBalanca, OURO_CLARO, TURQUESA, AREIA } from '../balanca.js';
import { clarao } from './relogio.js';

export function balanca(P) {
  const { T, fx, b, p0 } = P, X = P.mata, u = P.estado(TURQUESA, { topo: 6 }), S = 5.7, Z = -3.5; u.uBanho.value = 0.16; u.uGrao.value = 3.2;
  const o = montaBalanca(P.malha, { u, larg: 0.0048 }); P.base.add(o.g); o.g.position.set(0, -S * 1.2, Z); o.g.scale.setScalar(S);
  // atrás dela, o disco do sol poente cercado de areia; em volta, lascas de ouro que giram devagar
  const disco = P.veu(clarao(T), '#ff9d3a', { op: 0, ordem: 1, vertexColors: true }), aro = P.veu(new T.RingGeometry(0.965, 1, 60), '#ffd98a', { op: 0, ordem: 1 }), miolo = P.veu(new T.RingGeometry(0.8, 0.812, 60), TURQUESA, { op: 0, ordem: 1 }); for (const q of [disco, aro, miolo]) q.position.set(0, 3.7, Z - 1.1);
  const N = 60, lasca = P.malha(junta(peca(new T.OctahedronGeometry(1), (m, n) => (n.y > 0.2 ? '#ffe9b0' : OURO_CLARO), { escala: [0.5, 1.3, 0.35], aceso: 0.35 })), { n: N, larg: 0.1, sombra: false, u }), L = Array.from({ length: N }, (_, i) => ({ a: sorte(i) * TAU, r: 3.1 + 2.1 * sorte(i + 4), y: 0.3 + 6.4 * sorte(i + 8), w: 0.25 + 0.5 * sorte(i + 12), s: 0.035 + 0.07 * sorte(i + 16) ** 2 }));
  // a parede de areia que a traz
  const NP = 46, grao = P.malha(junta(peca(new T.TetrahedronGeometry(1), (m, n) => (n.y > 0.3 ? '#f0d08a' : n.y > -0.3 ? '#cda256' : '#94692f'))), { n: NP * 6, larg: 0, sombra: false, u: P.estado('#ffd98a') }), m1 = V(), m2 = V(); let gira = 0, luz = 0, k = -0.5, bate = 0;
  const pousa = (forte) => { const q = P.osso('LeftHand', m1).setY(0); P.som('peso'); P.som(forte ? 'esmaga' : 'pedra'); P.treme(forte ? 0.26 : 0.16); fx.anel(q, TURQUESA, 0.4, forte ? 7 : 5, 0.7, { chao: true }); fx.seloNoChao(p0, forte ? 3.4 : 2.4, 1.5, { gira: 0.5 }); fx.ondaDeAreia(p0, forte ? 4.4 : 3, 0.7); fx.clarao(q.clone().setY(0.25), TURQUESA, forte ? 1.8 : 1.1); luz = forte ? 1.3 : 0.7; };
  return { clima: { ceu: '#7a4a3a', nevoa: '#8a5f3c', luz: '#ffd39a', sol: 0.72, hemi: '#a58a86', claro: 0.86 }, quando: [0.7, 1.7], resto: 0.85,
    marcos: [[0.86, () => { pousa(0); P.som('terremoto'); P.som('nevoa'); }], [1.1, () => { P.som('trevas'); fx.poeira(P.mundo(0, 0, Z, m1), 18, 5); }], [1.8, () => { P.som('terror'); P.som('correntes'); P.treme(0.18); }],
      ...(X ? [] : [[2.05, () => { P.som('carrega'); luz = 0.6; }], [2.92, () => { P.som('correntes'); P.som('subgrave'); P.treme(0.14); luz = 0.8; }], [3.34, () => pousa(1)], [3.5, () => P.som('coro')]])],
    anda({ t, dt, vivo, fim }) {
      const some = Math.max(suave(fim), X?.some || 0), nasce = vai(t, 0.95, 1.95), y = passa(-S * 1.12, 0, nasce) + 0.05 * (1 - vai(t, 1.95, 2.3)) * Math.sin(t * 60) * nasce; gira += dt; luz = Math.max(0, luz - dt * 1.1); u.uSome.value = some; u.uBanho.value = 0.16 + 0.7 * luz + (X?.luz || 0);
      const quer = X ? X.pesa ?? -0.45 : t < 2.7 ? -0.45 + 0.35 * vai(t, 2, 2.6) : mola(vai(t, 2.7, 3.1), 1.2) * 1.02 - 0.1 * (1 - vai(t, 2.7, 3)); k += (quer - k) * (1 - Math.exp(-14 * dt)); o.g.position.y = y; o.g.rotation.y = 0.05 * Math.sin(gira * 0.5); o.pende(k, gira, 0.022 + 0.03 * luz);
      const cor = X ? X.coracao || 0 : mola(vai(t, 1.95, 2.3), 1.6), pulsa = 1 + 0.07 * Math.max(0, Math.sin(gira * 6.2)) ** 3; o.coracao.scale.setScalar(Math.max(1e-3, cor * pulsa * 1.12)); o.pena.scale.setScalar(Math.max(1e-3, mola(vai(t, 1.75, 2.1), 1.6) * 1.08)); o.pena.position.y = 0.012 * Math.sin(gira * 1.9);
      const sol = vai(t, 1.2, 2.2) * (1 - some); disco.material.opacity = (0.36 + 0.3 * luz) * sol; aro.material.opacity = 0.7 * sol; miolo.material.opacity = (0.45 + 0.5 * Math.min(1, luz)) * sol; disco.scale.setScalar(4.3 * (0.8 + 0.2 * sol) + 0.3 * luz); aro.scale.setScalar(3.5 * (0.7 + 0.3 * sol)); miolo.scale.setScalar(3.5 * (0.6 + 0.4 * sol)); miolo.rotation.z = gira * 0.1;
      L.forEach((q, i) => { const a = q.a + gira * q.w, v = vai(t, 1.3 + i * 0.012, 2 + i * 0.012) * (1 - some); poe(lasca, i, [Math.sin(a) * q.r, q.y + 0.12 * Math.sin(gira * 1.3 + i), Math.cos(a) * q.r * 0.42 + Z * 0.95], [gira + i, a, 0.4], q.s * v); });
      // seis cordões de areia sobem girando em volta da balança e afrouxam depois que ela para
      const sobe = vai(t, 0.86, 1.3) * (1 - 0.72 * vai(t, 1.9, 2.7)) * (1 - some); for (let j = 0; j < 6; j++) for (let i = 0; i < NP; i++) { const f = (i / NP + gira * 0.16 * (1 + 0.2 * (j % 3))) % 1, a = j / 6 * TAU + f * 5.2 + gira * 1.9, r = (1.7 + 1.9 * f + 0.4 * Math.sin(f * 9 + j)) * (0.9 + 0.2 * sorte(i + j * 50)); poe(grao, j * NP + i, [Math.sin(a) * r, f * 6.4 * Math.min(1, sobe * 1.6) + 0.1, Math.cos(a) * r * 0.62 + Z], [gira * 4 + i, i, j], sobe * (0.05 + 0.085 * sorte(i * 3 + j)) * Math.min(1, f * 8, (1 - f) * 4)); }
      if (!vivo || !dt) return; bate -= dt;
      if (t > 0.95 && t < 2 && bate < 0) { bate = 0.03; const a = Math.random() * TAU; fx.graos(P.mundo(Math.sin(a) * 2.2, 0.1, Z + Math.cos(a) * 1.2, m1), 4, { f: 3, cima: 1.9, d: 0.9, t: 0.1 }); }
      // o que ele pesa na mão: um punhado de grãos turquesa em cima da palma
      if (!X && t > 1.5 && t < 2.9 && Math.random() < dt * 30) { b.osso('RightHand', m1); m1.y += 0.16; fx.graos(m1, 1, { f: 0.3, g: -0.9, d: 0.7, t: 0.04, raio: 0.08, cores: [TURQUESA, '#eafffb', '#f4d58a'] }); }
      if (t > 1.95 && Math.random() < dt * 24) { (Math.random() < 0.5 ? o.pE : o.pD).getWorldPosition(m2); m2.y -= S * 0.42; fx.graos(m2, 1, { f: 0.3, g: 5, cima: 0, d: 1, t: 0.07, raio: 0.7, cores: AREIA }); }
    } };
}

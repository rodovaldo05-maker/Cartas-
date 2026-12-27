// ESPANTALHO DAS CINZAS · Ele abre os braços como na cruz, a cabeça cai, e a noite vem buscar o milharal que queimou com ele: os pés de milho em cinza brotam em volta, e atrás dele,
// pregado numa cruz do tamanho de uma torre, está ele mesmo. A cabeça dos dois vira no mesmo estalo, e os corvos levantam. Depois é silêncio: ele esqueceu de todo mundo e foi fazer carinho no gato.
import { V, TAU, suave, passa, vai, mola, sorte, limita, peca, junta, casco, ramo, bloco, poe, amplia } from './base.js';

const CINZA = (m, n) => (n.y > 0.45 ? '#8d8272' : n.y > -0.2 ? ['#5c5348', '#4a423a', '#6d6047'][Math.floor(sorte(m.y * 7 + m.x * 5) * 3)] : '#2a2523'), PAU = (m, n) => (n.y > 0.5 || n.z > 0.85 ? '#5d4530' : ['#3d2c20', '#33251b', '#483526'][Math.floor(sorte(m.y * 4 + m.x * 9) * 3)]);
/** Pé de milho queimado: talo torto, folhas caídas de ponta partida e a espiga seca. Mede uns 2,5 m. */
export function talo(s = 1) {
  const j = (k) => sorte(s * 19 + k) - 0.5, T0 = [[0, -0.1, 0], [0.1 * j(1), 0.8, 0.08 * j(2)], [0.2 * j(3), 1.7, 0.16 * j(4)], [0.36 * j(5), 2.45, 0.3 * j(6)]], em = (y) => { const k = y / 2.45 * 3, i = Math.min(2, Math.floor(k)), f = k - i; return T0[i].map((v, q) => passa(v, T0[i + 1][q], f)); }, l = [peca(ramo(T0, (t) => 0.036 - 0.02 * t, { N: 6, lados: 4, gomo: 0.16 }), CINZA)];
  for (let i = 0; i < 6; i++) { const y = 0.45 + i * 0.33, a = i * 2.5 + s, L = 0.72 - 0.05 * i + 0.16 * j(i + 9), p = em(y), X = Math.sin(a), Z = Math.cos(a); l.push(peca(ramo([p, [p[0] + X * L * 0.42, y + 0.3, p[2] + Z * L * 0.42], [p[0] + X * L * 0.86, y + 0.16, p[2] + Z * L * 0.86], [p[0] + X * L, y - 0.24 - 0.2 * sorte(i + s), p[2] + Z * L]], (t) => 0.058 * Math.sin(Math.PI * (0.12 + 0.86 * t)) + 0.005, { N: 4, lados: 3, gomo: 0.1, achata: 0.4 }), CINZA)); }
  const e = em(1.22); l.push(peca(casco([[0, -0.17, 0], [0.055, -0.04, 0], [-0.055, -0.04, 0], [0, -0.04, 0.055], [0, -0.04, -0.055], [0.03, 0.15, 0], [-0.03, 0.15, 0], [0, 0.2, 0.02]]), (m, n) => (n.y > 0.2 ? '#7d673f' : '#4a3a28'), { em: [e[0] + 0.09, e[1], e[2]], gira: [0, 0, -24] })); return junta(l);
}
/** A brasa da espiga, para acender por cima da casca. */
export const espiga = () => junta(peca(casco([[0, -0.2, 0], [0.062, -0.03, 0], [-0.062, -0.03, 0], [0, -0.03, 0.062], [0, -0.03, -0.062], [0, 0.23, 0]]), (m, n) => (n.y > 0 ? '#ffd36a' : '#ff8a1c'), { em: [0.09, 1.22, 0], gira: [0, 0, -24], aceso: 1 }));
/** A cruz do espantalho: mourão rachado, travessa e as amarras de corda. `h`: altura; `w`: comprimento da travessa; `y`: altura dela. */
export function cruz(h, w, y, r = 0.16) {
  const volta = (x, yy, a) => peca(bloco(r * 3, r * 0.5, r * 3, r * 0.12, 3), (m, n) => (n.y > 0.3 ? '#d8bb84' : '#8f7142'), { em: [x, yy, 0], gira: [0, 0, a] }), ponta = (q) => peca(casco([[-r, 0, r], [r, 0, r], [-r, 0, -r], [r, 0, -r], [r * 0.5, r * 2.4, 0], [-r * 0.6, r * 1.3, r * 0.4]]), PAU, q);
  return junta(peca(ramo([[0, -0.6, 0], [r * 0.3, h * 0.35, 0], [-r * 0.25, h * 0.7, 0], [0, h, 0]], (t) => r * (1.3 - 0.35 * t), { N: 9, lados: 6, gomo: 0.07 }), PAU), ponta({ em: [0, h - 0.02, 0] }), peca(ramo([[-w / 2, y + r * 0.7, 0], [-w * 0.2, y, r * 0.3], [w * 0.2, y + r * 0.2, r * 0.2], [w / 2, y - r * 0.8, 0]], (t) => r * (0.86 + 0.14 * Math.sin(t * 9)), { N: 9, lados: 6, gomo: 0.08 }), PAU), [1, -1].map((s) => volta(0, y, 42 * s)), [-0.36, -0.3, 0.3, 0.36].map((x) => peca(bloco(r * 0.5, r * 2.5, r * 2.5, r * 0.1, 4), '#a98955', { em: [w * x, y, 0], gira: [0, 0, 9 * Math.sign(x)] })));
}
/** Fileira de pés de milho que obedecem: `L` = [{x, z, s}]. `cresce(q, i)`, `acende(q, i)`, `verga(q, i)`: 0 a 1; perto da câmera eles se encolhem para não tapar a cena. */
export function lavoura(P, L, u) {
  const n = L.length, a = L.filter((_, i) => i % 2 === 0), b = L.filter((_, i) => i % 2), G = [[a, P.malha(talo(1), { n: a.length, u, larg: 0.011 })], [b, P.malha(talo(2), { n: b.length, u, larg: 0.011 })]], uE = P.estado('#ffb14a', { topo: 4 }), E = P.malha(espiga(), { n, u: uE, larg: 0, sombra: false }), p = V(), at = new P.T.Vector3(); L.forEach((q, i) => { q.i = i; q.g = sorte(i * 3 + 1) * TAU; q.k = 0.8 + 0.42 * sorte(i * 7 + 2); q.f = sorte(i + 40) * TAU; });
  return { L, anda(tempo, cresce, acende, verga, some = 0) {
    u.uSome.value = uE.uSome.value = some; for (const [l, m] of G) l.forEach((q, i) => {
      const longe = limita((P.mundo(q.x, 1.2, q.z, p).distanceTo(P.cam.position) - 0.9) / 0.9), k = Math.max(0, cresce(q, q.i)) * q.k * longe, v = verga(q, q.i), h = Math.hypot(q.x, 1) || 1, w = 0.05 * Math.sin(tempo * 1.7 + q.f) + 0.03 * Math.sin(tempo * 3.1 + q.f * 2);
      // verga para o meio, na direção dele: inclina em volta do eixo z da cena
      const tz = v * (q.x / h) * 0.55 + w, tx = 0.04 * Math.sin(tempo * 1.3 + q.f); at.set(q.x, 0, q.z); O.rotation.set(tx, 0, tz); O2.setFromAxisAngle(CIMA, q.g); O.quaternion.multiply(O2); poe(m, i, at, null, [k * (0.6 + 0.4 * Math.min(1, k)), k, k * (0.6 + 0.4 * Math.min(1, k))], O.quaternion); const c = acende(q, q.i); poe(E, q.i, at, null, c > 0.02 && k > 0.5 ? k : 0, O.quaternion); void c;
    });
  } };
}
let O, O2; const CIMA = V(0, 1, 0); const prepara = (T) => { O ??= new T.Object3D(); O2 ??= new T.Quaternion(); };
export { prepara };

/** O espantalhinho que sobra: saco no lugar da cabeça, palha saindo das mangas e dois olhos de brasa. */
export function espantalhinho() {
  const SACO = (m, n) => (n.y > 0.3 ? '#d6b57a' : n.y > -0.3 ? '#a98852' : '#6b5334'), PANO = (m, n) => (n.y > 0.3 ? '#6a4a3c' : n.y > -0.3 ? '#4a332c' : '#2c2022'), tufo = (x, y, a, s) => Array.from({ length: 5 }, (_, i) => peca(casco([[-0.014, 0, 0.01], [0.014, 0, 0.01], [0, 0, -0.014], [0.03 * (i - 2), 0.2, 0.02 * (i % 2)]]), i % 2 ? '#d9b45c' : '#a87f38', { gira: [0, 0, a + (i - 2) * 9], em: [x, y, 0], escala: s }));
  return junta(peca(cruzPequena(), PAU), peca(casco([[-0.17, 0.86, 0.09], [0.17, 0.86, 0.09], [-0.17, 0.86, -0.09], [0.17, 0.86, -0.09], [-0.13, 0.5, 0.1], [0.13, 0.5, 0.1], [-0.15, 0.46, -0.1], [0.15, 0.46, -0.1]]), PANO), [1, -1].map((s) => peca(casco([[s * 0.14, 0.86, 0.06], [s * 0.14, 0.72, 0.06], [s * 0.14, 0.86, -0.06], [s * 0.14, 0.72, -0.06], [s * 0.45, 0.85, 0.05], [s * 0.46, 0.73, 0.05], [s * 0.45, 0.85, -0.05], [s * 0.46, 0.73, -0.05]]), PANO)), tufo(0.45, 0.79, -90, 1), tufo(-0.45, 0.79, 90, 1), tufo(0, 0.5, 180, 1.2),
    peca(casco([[-0.11, 0.92, 0.09], [0.11, 0.92, 0.09], [-0.1, 0.92, -0.1], [0.1, 0.92, -0.1], [-0.13, 1.08, 0.1], [0.13, 1.08, 0.1], [-0.12, 1.1, -0.11], [0.12, 1.1, -0.11], [0, 1.2, 0]]), SACO), peca(casco([[-0.26, 1.14, 0.2], [0.26, 1.12, 0.2], [-0.24, 1.13, -0.22], [0.26, 1.15, -0.2], [0, 1.17, 0.28], [0, 1.16, -0.28], [0, 1.19, 0]]), PANO), peca(casco([[-0.11, 1.17, 0.1], [0.11, 1.17, 0.1], [-0.11, 1.17, -0.1], [0.11, 1.17, -0.1], [-0.08, 1.42, 0.03], [0.1, 1.38, 0.05], [0.02, 1.4, -0.08]]), PANO),
    [1, -1].map((s) => peca(casco([[s * 0.03, 1.035, 0.13], [s * 0.085, 1.07, 0.13], [s * 0.06, 1.0, 0.13], [s * 0.06, 1.035, 0.1]]), '#ffb52e', { aceso: 1 })), peca(casco([[-0.07, 0.965, 0.125], [0.07, 0.975, 0.125], [0, 0.935, 0.13], [0, 0.96, 0.09]]), '#ff8a1c', { aceso: 1 }));
}
const cruzPequena = () => cruz(1.02, 1.02, 0.79, 0.028);

export function milharal(P) {
  const { T, fx, b, p0, rx, rz } = P, X = P.mata, cor = P.lume, u = P.estado(cor, { topo: 4 }), uc = P.estado(cor, { topo: 9 }), ug = P.estado(cor, { topo: 9 }), m1 = V(), m2 = V(), Z = -4.4, S = 3.05, ALTO = 0.75, BRACO = ALTO + 1.74 * S; prepara(T); u.uBanho.value = 0.07; uc.uBanho.value = 0.12; ug.uBanho.value = 0.3; ug.uEscuro.value = 0.3;
  // o milharal: fileiras tortas em volta, com uma clareira no meio e a frente livre até o rival
  const L = []; for (let i = 0; i < 9; i++) for (let j = 0; j < 9; j++) { const x = (i - 4) * 1.55 + 0.6 * (sorte(i * 9 + j) - 0.5), z = -7.4 + j * 1.12 + 0.5 * (sorte(i * 5 + j * 3) - 0.5), r = Math.hypot(x, z); if (r < 2.5 || r > 8.4 || (z > -0.4 && Math.abs(x) < 3.4) || (Math.abs(x) < 1.3 && z > -5.4) || Math.hypot(x - rx, z - rz) < 2) continue; L.push({ x, z, r }); } const M = lavoura(P, L, u);
  // a cruz e, pregado nela, ele mesmo três vezes maior: segue cada gesto até a hora do gato; aí fica como estava, olhando
  const poste = P.malha(cruz(9.6, 8, BRACO, 0.21), { u: uc, larg: 0.03 }); poste.position.set(0, -10.4, Z - 0.35); let ele = P.replica({ u: ug, sombra: false }), preso = false; const alto = new T.Matrix4(); ele.raiz.visible = false;
  const lua = P.veu(new T.CircleGeometry(1, 40), '#ff9a3c', { op: 0, ordem: -1, soma: false }), halo = P.veu(new T.RingGeometry(1, 1.5, 40), '#ff7a1e', { op: 0, ordem: -1 }); for (const q of [lua, halo]) q.position.set(0, 6, Z - 3.4);
  const N = 16, C = fx.bandoDeCorvos(N); P.raiz.add(C.g); C.u.uBanho.value = 0.07; const ninho = Array.from({ length: N }, (_, i) => V((i < 8 ? -1 : 1) * (0.95 + (i % 8) * 0.38), BRACO + 0.26, Z - 0.35)); let luz = 0, solto = 0, corre = 0;
  return { clima: { ceu: '#3a2a30', nevoa: '#3a2723', luz: '#ffb277', sol: 0.6, hemi: '#93787c', claro: 0.8 }, quando: [0.5, 1.5], resto: 0.85,
    marcos: [[0.35, () => { P.som('range'); P.som('nevoa'); }], [0.86, () => { P.som('palha'); P.som('terremoto'); P.treme(0.16); fx.anel(p0, cor, 0.5, 7.5, 0.9, { chao: true }); fx.poeira(p0, 14, 5); }], [1.15, () => { P.som('madeira'); P.som('subgrave'); P.treme(0.14); fx.poeira(P.mundo(0, 0, Z, m1), 22, 6); fx.palhinha(P.mundo(0, 0.4, Z, m1), 40, { f: 6, cima: 2.4, raio: 1.4, d: 1.4, t: 0.12 }); }], [1.75, () => { P.som('corda'); P.som('range'); }],
      [2.14, () => { luz = 1; solto = 1e-3; P.som('estouro'); P.som('terror'); P.som('corvos'); P.som('pavor'); P.treme(0.3); fx.anel(p0, cor, 0.6, 9, 0.8, { chao: true }); fx.penas(P.mundo(0, 5, Z, m1), 50, { f: 7, raio: 2.4, d: 1.9, t: 0.13 }); for (let i = 0; i < 10; i++) fx.estilhaca(P.mundo((i - 4.5) * 0.7, BRACO, Z + 0.3, m2), 4, ['#ffd36a', cor, '#ff5a14'], { f: 5, g: 3, t: 0.12, d: 0.9, alonga: 1.8 }); }],
      ...(X ? [] : [[3, () => { P.som('gatoMia'); }], [3.55, () => P.som('gatoRonrona')]])],
    anda({ t, dt, relogio, vivo, fim }) {
      const some = Math.max(suave(fim), X?.some || 0), sobe = vai(t, 1.05, 1.95); luz = Math.max(0, luz - dt * 0.55); corre += dt; const brasa = t > 2.14 ? 1 : 0;
      M.anda(relogio, (q) => mola(vai(t, 0.86 + q.r * 0.075, 1.4 + q.r * 0.075), 0.7), (q, i) => (brasa ? 1 : t > 1.2 + 0.7 * sorte(i) ? (Math.sin(relogio * 7 + i * 3) > -0.2 ? 1 : 0) : 0), (q) => 0.35 + 0.65 * vai(t, 1.9, 2.2) * (1 - 0.6 * vai(t, 2.9, 3.6)), some); u.uBanho.value = 0.07 + 0.4 * luz;
      // a cruz sobe com ele já pregado
      const y = passa(-10.4, 0, mola(sobe, 0.6)); uc.uSome.value = some; uc.uBanho.value = 0.12 + 0.45 * luz; poste.position.y = y; poste.rotation.z = 0.012 * Math.sin(relogio * 0.9) + 0.03 * (1 - vai(t, 1.95, 2.3)) * Math.sin(t * 34) * sobe; ug.uSome.value = some; ug.uEscuro.value = t < 2.14 ? 0.24 : 0.5 + 0.65 * luz + 0.05 * Math.sin(relogio * 9); ug.uBanho.value = 0.28 + 0.5 * luz;
      if (!preso && t > 2.72 && dt) { const novo = P.replica({ u: ug, parado: true, sombra: false }); ele.raiz.visible = false; ele = novo; preso = true; } ele.raiz.visible = t > 1.0; m1.copy(p0); P.mundo(0, y + ALTO, Z, m2); ele.poe(amplia(m1, m2, S, 0, alto));
      const sol = vai(t, 1, 2) * (1 - some); lua.material.opacity = 0.5 * sol; halo.material.opacity = (0.1 + 0.16 * luz) * sol; lua.scale.setScalar(3.5 * (0.85 + 0.15 * sol)); halo.scale.setScalar(3.5 * (0.9 + 0.12 * luz)); lua.position.y = halo.position.y = passa(1.5, 5.4, vai(t, 0.9, 2.2));
      // corvos: pousados na travessa, até a cabeça dele virar; na finalização, quem cuida deles é ela
      if (solto) solto += dt; const chega = vai(t, 1.1, 1.7); for (let i = 0; i < N; i++) { if (X && t > 3.45) { C.some(i); continue; } const n = ninho[i], k = suave(solto / 0.8), a = i / N * TAU + solto * (0.9 + 0.2 * (i % 3)), r = 3.4 + 2.2 * sorte(i + 3), T1 = (1 - some) * (0.9 + 0.35 * sorte(i)) * 1.25 * chega; if (!solto) { P.mundo(n.x, n.y + y, n.z, m1); C.poe(i, m1, P.lut.dir + 0.5 * (sorte(i) - 0.5), T1, 0.62 + (Math.sin(relogio * 2 + i * 5) > 0.93 ? 0.3 : 0), 0, 0.1); } else { P.mundo(passa(n.x, Math.sin(a) * r, k), passa(n.y, 3.7 + 1.9 * sorte(i + 7) + 0.3 * Math.sin(relogio * 1.6 + i), k) + 0.9 * Math.sin(k * Math.PI), passa(n.z, Z * 0.35 + Math.cos(a) * r * 0.8, k), m1); C.poe(i, m1, P.lut.dir + a + Math.PI / 2, T1, corre * (2.4 + 0.8 * sorte(i)) + i * 0.37, -0.3 * k, -0.12); } } C.pronto(); C.u.uSome.value = some;
      if (!vivo || !dt) return; if (Math.random() < dt * 26) { const a = Math.random() * TAU, r = 2.6 + 4 * Math.random(); fx.estilhaca(P.mundo(Math.sin(a) * r, 0.3 + Math.random() * 2, -1.6 + Math.cos(a) * r * 0.7, m1), 1, ['#ffb14a', cor, '#ff5a14'], { f: 0.5, g: -1.4, t: 0.07, d: 1.5 }); } if (t > 1.2 && Math.random() < dt * 14) fx.palhinha(P.mundo((Math.random() - 0.5) * 9, 3 + Math.random() * 3, Z + Math.random() * 4, m1), 1, { f: 0.8, g: 1.1, d: 2, t: 0.09 });
    } };
}

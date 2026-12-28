// O braço esquerdo do Espectro: ombreira de espinhos com dois parafusos acesos, bíceps de rocha rachada, braçadeira de lâminas e manopla com garras. As fendas acesas vêm da folha; os cristais dos nós dos dedos são geometria com luz própria. Chamado por corpo-espectro.mjs.
import * as T from 'three';
import { V } from './kit-blocos.mjs';
import { lerp } from './kit-folha.mjs';

export function armaduraEspectro({ k, CX, J, M, ESC, escala, luz, aro, dedos }) {
  const { tris, px, loft, casco, dq, tinta, nova, so, pw, porAltura, tubo } = k, OMB = pw('LeftOmbreira'), BR = porAltura([0, 'LeftArm'], [448, 'LeftForeArm', 14]), AN = pw('LeftForeArm'), MA = pw('LeftHand'), LOS = [[1, 0], [0, 1], [-1, 0], [0, -1]];
  const rocha = (nome, f) => nova(nome, () => { tinta(M.ferro, 0.5); f(); }), ferro = (f, base = 0.34, k_ = 0.4, calor = 0) => escala('ferro', f, (n) => base + k_ * luz(n), M.ferro, calor);
  /** Lâmina curva: [d, y, p, meia largura, meia grossura]…, da raiz à ponta. */
  const lamina = (peca, l, w, cima, perfil = LOS) => tubo(peca, 'espinho', l.map((q) => [...q, w]), V(...cima), { ...so, cinta: true }, perfil);
  /** Placa de seis lados virada para `n`: raios e alturas de cada degrau. */
  const hexa = (peca, tag, c, n, degraus, w, lados = 6, giro = 0) => { const N = V(...n).normalize(), U = V(0, 1, 0).addScaledVector(N, -N.y).normalize(), S = U.clone().cross(N), O = dq(c); loft(peca, tag, degraus.map(([r, h]) => [Array.from({ length: lados }, (_, i) => { const g = (i + giro) / lados * 2 * Math.PI; return O.clone().addScaledVector(U, Math.cos(g) * r / ESC).addScaledVector(S, Math.sin(g) * r / ESC).addScaledVector(N, h / ESC); }), w]), { ...so, cinta: true }); };

  // ---------- ombreira ----------
  rocha('eombro', () => {
    const anel = ([y, d, p, a, b, cai = 0, sai = 0]) => aro(d, y, p, a, b, OMB, { n: 14, e: 0.78, dy: (u, v) => cai * Math.max(0, u) ** 2 + sai * Math.abs(v) ** 3 });
    loft('ombro', 'cupula', [[280, 104, 1264, 14, 18], [286, 105, 1264, 31, 34], [298, 108, 1265, 41, 43], [314, 110, 1266, 46, 49], [332, 109, 1267, 45, 50], [345, 110, 1267, 46, 49, 4], [356, 113, 1267, 51, 53, 9], [361, 112, 1267, 45, 47, 8]].map(anel), so);
    loft('ombro', 'lamela', [[350, 109, 1268, 38, 42, 4], [364, 112, 1269, 42, 45, 9], [374, 115, 1270, 44, 46, 12], [378, 113, 1270, 37, 39, 11]].map(anel), so);
    // os espinhos: dois altos em cima, um para fora, e os bicos da barra
    lamina('ombro', [[82, 312, 1240, 20, 17], [68, 292, 1243, 18, 15], [70, 270, 1250, 13, 11], [79, 257, 1257, 6.5, 6], [90, 244, 1264, 0.5, 0.5]], OMB, [0, 0, 1]);
    lamina('ombro', [[112, 306, 1274, 22, 18], [117, 285, 1279, 16, 14], [119, 266, 1282, 9, 8], [122, 246, 1285, 0.5, 0.5]], OMB, [0, 0, 1]);
    lamina('ombro', [[122, 330, 1276, 20, 22], [142, 316, 1286, 14, 15], [155, 306, 1294, 8, 9], [168, 286, 1303, 0.5, 0.5]], OMB, [0, 1, 0]);
    lamina('ombro', [[136, 342, 1282, 14, 16], [148, 355, 1289, 9, 10], [160, 371, 1297, 0.5, 0.5]], OMB, [0, 1, 0]); lamina('ombro', [[106, 314, 1300, 18, 15], [108, 310, 1314, 10, 9], [112, 320, 1329, 0.5, 0.5]], OMB, [0, 1, 0]);
    lamina('ombro', [[132, 368, 1282, 12, 13], [151, 389, 1297, 0.5, 0.5]], OMB, [0, 1, 0]);
    // as placas do parafuso, na frente e atrás, e a chapinha clara por cima de cada uma
    for (const [z, n] of [[1196, [0.42, 0, 0.9]], [1316, [0.42, 0, -0.9]]]) { const n0 = tris.length; hexa('ombro', 'placa', [z < 1264 ? 75 : 70, 332, z], n, [[19, -6], [21, 0], [19, 4], [13, 5.5], [12.5, 3.5], [5.5, 3.5], [5, 1.5]], OMB); const q = z < 1264 ? 1 : -1; for (let i = n0; i < tris.length; i++) tris[i].vista = q > 0 ? 'F' : 'T';
      casco('ombro', 'chapa', [[51, 311, z + 6 * q], [59, 304, z + 1 * q], [66, 302, z - 3 * q], [87, 300, z + 1 * q], [86, 322, z - 4 * q], [60, 324, z - 4 * q], [62, 312, z - 6 * q], [82, 302, z + 14 * q], [84, 324, z + 14 * q], [58, 322, z + 10 * q]].map(([d, y, p]) => [d + (q > 0 ? 7 : 2), y, p]), OMB);
      if (q > 0) for (let i = n0; i < tris.length; i++) tris[i].forEach((v, j) => { const [d, y, p] = px(v.s.clone()); tris[i][j] = { ...v, pinta: { F: dq([d - 6, y, p]).add(V(CX, 0, 0)) } }; }); } // na folha ela está um pouco mais para dentro
  });

  // ---------- bíceps e cotovelo ----------
  rocha('ebiceps', () => loft('bracoE', 'biceps', [[340, 92, 1264, 22, 24], [362, 98, 1268, 26, 27], [382, 103, 1274, 27, 27.5], [394, 107, 1277, 26.5, 27], [403, 110, 1278, 23, 26], [414, 113, 1279, 20, 23], [421, 115, 1280, 17.5, 19.5], [423, 116, 1280, 13, 14]].map(([y, d, p, a, b]) => aro(d, y, p, a, b, BR, { n: 12, e: 0.84, dy: (u, v) => (y > 400 ? 4 * v : 0) })), so));
  ferro(() => { loft('bracoE', 'cabos', [[416, 115, 1280, 13, 14], [436, 121, 1284, 13, 13], [456, 129, 1288, 15, 15], [470, 136, 1289, 17, 17]].map(([y, d, p, a, b]) => aro(d, y, p, a, b, BR, { n: 8 })), so); for (const [d, p] of [[104, 1274], [112, 1268], [126, 1296]]) tubo('bracoE', 'cabos', [[d, 414, p, 4, 4, BR], [d + 5, 436, p + 3, 5.4, 5.4, BR], [d + 13, 462, p + 5, 4, 4, BR]], V(0, 0, 1), so); }, 0.18, 0.3);

  // ---------- braçadeira ----------
  rocha('eante', () => {
    loft('antebracoE', 'bracal', [[452, 140, 1290, 24, 25], [450, 142, 1290, 32, 32], [464, 142.5, 1289.5, 34, 34], [480, 142, 1288, 32.5, 32], [498, 144.5, 1284, 25.5, 27], [518, 146.5, 1277, 20, 24.5], [536, 147, 1271.5, 19.5, 22], [548, 148, 1267, 23, 25], [553, 148, 1266, 22, 24], [553, 148, 1266, 17, 18]].map(([y, d, p, a, b], i) => aro(d, y, p, a, b, AN, { n: 14, e: 0.8, dy: (u, v) => (i > 6 ? 19 * Math.max(0, u) ** 1.5 - 3 : 0) + (i < 2 ? -8 * Math.max(0, u) : 0) })), so);
    lamina('antebracoE', [[150, 492, 1303, 7, 14], [161, 466, 1314, 8, 17], [168, 436, 1325, 6.5, 14], [170, 412, 1332, 4, 8], [171, 386, 1339, 0.5, 0.5]], AN, [1, 0, 0.35]);
    lamina('antebracoE', [[143, 482, 1290, 14, 12], [147, 454, 1297, 14, 13], [150, 434, 1304, 9, 8], [154, 407, 1313, 0.5, 0.5]], AN, [1, 0, 0]);
    lamina('antebracoE', [[118, 480, 1284, 9, 12], [110, 468, 1282, 6, 8], [102, 455, 1280, 0.5, 0.5]], AN, [0, 0, 1]);
  });

  // ---------- manopla ----------
  rocha('emao', () => loft('maoE', 'palma', [[550, 148, 1263, 15, 16], [564, 148.5, 1260, 17, 18.5], [582, 150.5, 1257, 18, 21.5], [596, 152, 1257, 17, 24], [604, 152, 1257, 13, 22]].map(([y, d, p, a, b]) => aro(d, y, p, a, b, MA, { n: 10, e: 0.8, dy: (u, v) => -2 * v })), so));
  ferro(() => { loft('maoE', 'base', [[[142, 560, 1246], 9], [[134, 564, 1240], 9.5], [[127, 572, 1234], 7.5]].map(([q, r]) => aro(...q, r, r, MA, { n: 6 })), so); dedos(1, 'maoE', { Index: 7.4, Middle: 7.6, Ring: 7.2, Pinky: 6.4, Thumb: 7.6 }, true, 0.92); }, 0.3, 0.52);
  // os cristais acesos dos nós dos dedos
  ferro(() => { for (const [d, y, p, n] of [[161, 602, 1238, 'Index'], [165, 606, 1252, 'Middle'], [166, 605, 1265, 'Ring'], [164, 602, 1277, 'Pinky']]) hexa('maoE', 'pino', [d - 5, y, p], [1, 0.12, 0], [[6, 0], [5.4, 4], [1.5, 6.5]], pw(`LeftHand:.5 LeftHand${n}1:.5`), 4); }, 0.62, 0.3, 0.74);
}

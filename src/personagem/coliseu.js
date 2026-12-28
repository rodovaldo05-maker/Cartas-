// O coliseu em ruínas em volta do ringue: dois lances de arquibancada com torcida e, nas pontas, os portões de onde saem os lutadores.
// As pedras entram nas malhas da arena (nada a mais para desenhar); só as folhas das portas, a luz do túnel e a torcida (plateia.js) são vivas.
import * as T from 'three';
import { criarFila, criarPlateia } from './plateia.js';

export const PORTAO = 16.9; // do centro até o vão de cada portão
const DEGRAUS = 5, R0 = 17.3, FUNDO = 1.25, PASSO = 0.62, BASE = 1.45, GOMOS = 9, GOMO = 0.19, W = 4.4, H = 4.9, PI = Math.PI;
const topo = (i) => BASE + PASSO * i, em = (a, r) => [Math.sin(a) * r, Math.cos(a) * r];
/** Quantos degraus sobraram em cada gomo: nas pontas a arquibancada desmoronou. */
const inteiros = (j) => Math.min(DEGRAUS, [2, 4, 5, 5, 5, 5, 5, 4, 3][j]);

/** Pedras paradas. `kit`: as ferramentas de arena.js. */
export function pedrasDoColiseu({ poe, bloco, prisma, coluna, pedra, entre, rnd }) {
  const lugares = [], senta = criarFila(rnd);
  for (const s of [-1, 1]) for (let j = 0; j < GOMOS; j++) {
    const a = s * PI / 2 + (j - (GOMOS - 1) / 2) * GOMO, n = inteiros(s > 0 ? j : GOMOS - 1 - j), cx = Math.cos(a), sx = -Math.sin(a), no = (u, y, r, g, cor = pedra(), ry = 0, rz = 0) => { const [x, z] = em(a, r); poe(g, cor, x + cx * u, y, z + sx * u, a + ry, 0, rz); };
    for (let i = 0; i < n; i++) {
      const r = R0 + i * FUNDO + FUNDO / 2, w = 2 * (r + FUNDO / 2) * Math.tan(GOMO / 2), h = topo(i), quebra = i === n - 1 && n < DEGRAUS ? entre(0.2, 0.5) : 0;
      no(-w / 4, 0, r, bloco(w / 2 - 0.04, h - (rnd() < 0.5 ? quebra : 0), FUNDO + 0.04, 0.035)); no(w / 4, 0, r, bloco(w / 2 - 0.04, h - (rnd() < 0.5 ? quebra : 0), FUNDO + 0.04, 0.035));
      if (!quebra) for (const [u, quem] of senta(w - 0.1)) if (rnd() < 0.93) { const poeEm = (v, d, q) => { const [x, z] = em(a, r + d); lugares.push([x + cx * v, h, z + sx * v, a + PI + entre(-0.2, 0.2), q, rnd()]); }, d = entre(-0.08, 0.16); poeEm(u, d, quem); if (quem === 'espantalho') poeEm(u - 0.62, d - 0.3, 'gato'); }
    }
    const w0 = 2 * R0 * Math.tan(GOMO / 2); no(0, BASE - 0.02, R0 + 0.12, bloco(w0 + 0.1, 0.24, 0.6, 0.03), '#a09c94'); no(0, 0, R0 - 0.02, bloco(w0 + 0.1, 0.34, 0.3, 0.03), '#6d6f76'); // cornija e rodapé
    if (n === DEGRAUS) { const r = R0 + DEGRAUS * FUNDO + 0.45, w = 2 * (r + 0.4) * Math.tan(GOMO / 2); for (const l of [-1, 1]) if (rnd() < 0.86) no(l * w / 4, 0, r, bloco(w / 2 - 0.05, topo(DEGRAUS) + entre(0.35, 1.5), 0.9, 0.06)); } // muro de trás, com falhas
  }
  // colunas de pé e quebradas por cima do muro de trás
  for (const [a, n, cap] of [[1.05, 2, 1], [1.38, 2, 1], [1.72, 1, 0], [2.06, 2, 1], [-1.02, 1, 0], [-1.36, 2, 1], [-1.8, 2, 1], [-2.1, 1, 0]]) { const [x, z] = em(a, R0 + DEGRAUS * FUNDO + 2.2); coluna(x, z, n + 3, cap); }
  // os dois portões: pilares, verga em aduelas, ático gasto e o corpo do túnel por trás
  for (const s of [-1, 1]) {
    const no = (u, y, d, g, cor = pedra(), rz = 0, ry = 0) => poe(g, cor, u * s, y, s * (PORTAO + d), (s > 0 ? 0 : PI) + ry, 0, rz);
    for (const l of [-1, 1]) {
      no(l * 3.2, 0, 0, bloco(2.4, 0.5, 2.5, 0.04), '#6d6f76'); for (let i = 0; i < 6; i++) no(l * 3.2, 0.5 + i * 0.74, 0, bloco(i % 2 ? 1.86 : 2.08, 0.73, i % 2 ? 1.9 : 2.1, 0.035)); no(l * 3.2, 4.92, -0.05, bloco(2.4, 0.34, 2.4, 0.04), '#a09c94');
      no(l * 3.25, 0, 3.6, bloco(1.7, 5.2, 5.2, 0.06)); for (const [u, h, d] of [[5.1, 3.3, 0.5], [6.5, 2.4, 0.7], [7.9, 1.5, 0.6]]) no(l * u, 0, d + 0.2, bloco(1.5, h + entre(-0.25, 0.25), 1.2, 0.06), pedra(), 0, l * s * -0.05); // muro que encosta no portão
    }
    for (let i = 0; i < 5; i++) { const u = (i - 2) * 1.02, meio = i === 2; no(u, H - (meio ? 0.16 : 0), meio ? -0.22 : -0.02, bloco(meio ? 1.06 : 1, meio ? 1.3 : 1.02, 2 + (meio ? 0.2 : 0), 0.03), meio ? '#a8a297' : pedra()); }
    for (let i = 0; i < 6; i++) no(-3.25 + i * 1.3, 5.92, 0.05, bloco(1.28, 0.6 + entre(0, 0.12), 1.9, 0.05)); for (const [u, h] of [[-3.1, 0.7], [-1.9, 0.95], [1.4, 0.9], [2.6, 0.55]]) no(u, 6.55, 0.1, bloco(1.2, h, 1.6, 0.07));
    no(0, 5.2, 3.6, bloco(8.2, 0.75, 5.4, 0.06)); no(0, 7.3, -0.95, prisma(6, [[0, 0.98], [0.16, 0.98], [0.3, 0.72]]).rotateX(-PI / 2), '#b08a45'); no(0, 7.3, -1.16, prisma(6, [[0, 0.46], [0.14, 0.4]]).rotateX(-PI / 2), '#3a3d4c'); no(0, 6.5, 0.2, bloco(2, 1.75, 1.4, 0.05)); // brasão hexagonal
  }
  return lugares;
}

/** Partes vivas. `junta(f)` devolve numa geometria só o que `f` montar com `poe`. */
export function vidaDoColiseu({ cena, poe, junta, bloco, prisma, tons, mr, mt, neutro }, lugares) {
  // ---------- portas ----------
  const folha = junta(() => {
    for (let i = 0; i < 4; i++) poe(bloco(0.53, H - 0.08 - (i % 2) * 0.03, 0.2, 0.012), i % 2 ? '#5a4234' : '#66493a', 0.28 + i * 0.545, 0.03, 0);
    for (const y of [0.55, 2.3, 4.05]) { poe(bloco(2.16, 0.3, 0.28, 0.012), '#3d404d', 1.1, y, 0); for (let i = 0; i < 5; i++) poe(new T.OctahedronGeometry(0.085, 0), '#8d8470', 0.26 + i * 0.42, y + 0.15, -0.16); }
    poe(bloco(0.2, H - 0.1, 0.27, 0.012), '#3d404d', 0.1, 0.03, 0); poe(new T.TorusGeometry(0.2, 0.045, 4, 7), '#b08a45', 1.86, 1.95, -0.2);
  }), escuro = new T.MeshBasicMaterial({ color: '#0d0c17', side: T.BackSide, fog: false }), tunel = new T.BoxGeometry(W - 0.1, H + 0.1, 5.6).translate(0, H / 2, 3.1); tunel.setIndex([...tunel.index.array].slice(0, 30)); // sem a face da frente: a câmera às vezes olha de dentro para fora
  // luz que vaza do túnel: um painel no fundo e um leque no chão, com a cor de quem vai sair
  const painel = (() => { const g = new T.RingGeometry(0.001, 1, 40, 14), P = g.attributes.position, c = new Float32Array(P.count * 3); for (let i = 0; i < P.count; i++) { const v = Math.max(0, 1 - Math.hypot(P.getX(i), P.getY(i))); c.fill(1.15 * v ** 1.5, i * 3, i * 3 + 3); P.setXY(i, Math.max(0.1 - W / 2, Math.min(W / 2 - 0.1, P.getX(i) * 2.45)), P.getY(i) * 3.1); } g.setAttribute('color', new T.BufferAttribute(c, 3)); return g.translate(0, H / 2 - 0.75, 0); })();
  const leque = (() => { const g = new T.BufferGeometry(), P = [], C = [], N = 6; for (let i = 0; i < N; i++) { const q = (k, z) => [(k / N - 0.5) * (W - 0.3 + (3.4 + W) * z / 7.4 * 0.62), 0.03, -z], v = (k, z) => (1 - z / 7.4) ** 1.4 * (1 - Math.abs(k / N - 0.5) * 1.5); for (const [z0, z1] of [[0, 1.2], [1.2, 2.6], [2.6, 4.2], [4.2, 5.8], [5.8, 7.4]]) { const A = [q(i, z0), q(i + 1, z0), q(i + 1, z1), q(i, z1)], B = [v(i, z0), v(i + 1, z0), v(i + 1, z1), v(i, z1)]; for (const k of [0, 1, 2, 0, 2, 3]) { P.push(...A[k]); C.push(B[k], B[k], B[k]); } } } g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); return g; })();
  const portas = [-1, 1].map((s) => {
    const o = new T.Group(); o.position.z = s * PORTAO; o.rotation.y = s > 0 ? 0 : PI; cena.add(o); // para dentro do portão é +z; o ringue fica em -z
    const luz = (g, z, op) => { const m = new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide, forceSinglePass: true, fog: false })); m.position.z = z; m.userData.op = op; m.visible = false; o.add(m); return m; }, luzes = [luz(painel, 5.6, 0.95), luz(leque, -0.4, 0.5)];
    const dentro = new T.Mesh(tunel, escuro); dentro.visible = false; o.add(dentro);
    const folhas = [-1, 1].map((l) => { const f = new T.Group(); f.position.set(l * W / 2, 0, -0.72); for (const m of [mr, mt]) { const q = new T.Mesh(folha, m); if (l > 0) q.rotation.y = PI; f.add(q); } o.add(f); return f; });
    let k = 0, alvo = 0, brilho = 0, claro = 0; const p = {
      s, get aberta() { return k; }, get quer() { return alvo; },
      abre(cor) { alvo = 1; claro = 1; for (const m of luzes) m.material.color.set(cor); }, fecha() { alvo = 0; claro = 0; }, luz(v) { claro = v; }, fechada() { alvo = k = claro = brilho = 0; p.passo(0, 0); },
      passo(dt, t) {
        k += Math.sign(alvo - k) * Math.min(Math.abs(alvo - k), dt / (alvo ? 0.95 : 1.3)); brilho += (claro - brilho) * (1 - Math.exp(-4 * dt)); const e = alvo ? 1 - (1 - k) ** 2.6 : k * k * (3 - 2 * k), bate = alvo && k > 0.86 && k < 1 ? Math.sin((k - 0.86) * 45) * 0.02 : 0;
        dentro.visible = k > 0 || brilho > 0.01; folhas.forEach((f, i) => { f.rotation.y = (i ? 1 : -1) * -(1.92 * e + bate); }); for (const m of luzes) { m.material.opacity = m.userData.op * brilho * Math.min(1, k * 1.6) * (0.93 + 0.07 * Math.sin(t * 9 + s)); m.visible = m.material.opacity > 0.004; }
      } }; return p;
  });

  const plateia = criarPlateia(cena, lugares, { tons, neutro });
  return {
    portas, plateia, vibra: plateia.vibra, leve: plateia.leve,
    passo(dt, t, foco) { plateia.passo(dt, t, foco); for (const p of portas) p.passo(dt, t); },
  };
}

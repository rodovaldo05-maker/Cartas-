// O coliseu em ruínas em volta do ringue: dois lances de arquibancada com torcida e, nas pontas, os portões de onde saem os lutadores.
// As pedras entram nas malhas da arena (nada a mais para desenhar); só as folhas das portas, a luz do túnel e a torcida são vivas.
import * as T from 'three';

export const PORTAO = 16.9; // do centro até o vão de cada portão
const DEGRAUS = 5, R0 = 17.3, FUNDO = 1.25, PASSO = 0.62, BASE = 1.45, GOMOS = 9, GOMO = 0.19, W = 4.4, H = 4.9, PI = Math.PI, limita = T.MathUtils.clamp;
const topo = (i) => BASE + PASSO * i, em = (a, r) => [Math.sin(a) * r, Math.cos(a) * r];
/** Quantos degraus sobraram em cada gomo: nas pontas a arquibancada desmoronou. */
const inteiros = (j) => Math.min(DEGRAUS, [2, 4, 5, 5, 5, 5, 5, 4, 3][j]);

/** Pedras paradas. `kit`: as ferramentas de arena.js. */
export function pedrasDoColiseu({ poe, bloco, prisma, coluna, pedra, entre, rnd }) {
  const lugares = [];
  for (const s of [-1, 1]) for (let j = 0; j < GOMOS; j++) {
    const a = s * PI / 2 + (j - (GOMOS - 1) / 2) * GOMO, n = inteiros(s > 0 ? j : GOMOS - 1 - j), cx = Math.cos(a), sx = -Math.sin(a), no = (u, y, r, g, cor = pedra(), ry = 0, rz = 0) => { const [x, z] = em(a, r); poe(g, cor, x + cx * u, y, z + sx * u, a + ry, 0, rz); };
    for (let i = 0; i < n; i++) {
      const r = R0 + i * FUNDO + FUNDO / 2, w = 2 * (r + FUNDO / 2) * Math.tan(GOMO / 2), h = topo(i), quebra = i === n - 1 && n < DEGRAUS ? entre(0.2, 0.5) : 0;
      no(-w / 4, 0, r, bloco(w / 2 - 0.04, h - (rnd() < 0.5 ? quebra : 0), FUNDO + 0.04, 0.035)); no(w / 4, 0, r, bloco(w / 2 - 0.04, h - (rnd() < 0.5 ? quebra : 0), FUNDO + 0.04, 0.035));
      if (!quebra) for (let u = -w / 2 + 0.75; u < w / 2 - 0.5; u += 0.84) if (rnd() < 0.7) { const v = u + entre(-0.14, 0.14), [x, z] = em(a, r + entre(-0.12, 0.2)); lugares.push([x + cx * v, h, z + sx * v, a + PI + entre(-0.25, 0.25), entre(0.92, 1.12), rnd()]); }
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

  // ---------- torcida ----------
  const mao = () => prisma(4, [[0, 0.075], [0.42, 0.055], [0.56, 0.075]]), BRACO = junta(() => poe(mao(), '#fff', 0, 0, 0)).attributes.position.count, pessoa = junta(() => {
    poe(prisma(6, [[0, 0.27], [0.5, 0.2], [0.84, 0.24], [0.94, 0.12]]), '#ffffff', 0, 0, 0); poe(prisma(6, [[0, 0.1], [0.1, 0.17], [0.27, 0.16], [0.38, 0.05]]), '#d9b594', 0, 0.94, 0);
    for (const l of [-1, 1]) poe(mao(), '#f0e6dc', l * 0.24, 0.8, 0, 0, 0, l * -0.22);
  }); { const P = pessoa.attributes.position, b = new Float32Array(P.count); for (let i = 0; i < P.count; i++) b[i] = i >= P.count - 2 * BRACO ? Math.sign(P.getX(i)) : 0; pessoa.setAttribute('braco', new T.BufferAttribute(b, 1)); }
  const u = { uT: { value: 0 }, uAnimo: { value: 0.15 } }, MEXE = `float fz=fract(sin(dot(instanceMatrix[3].xz,vec2(12.98,78.23)))*43758.5),gz=clamp(uAnimo*1.5-fz*.5,0.,1.);
float ub=.5+.5*sin(uT*(5.5+fz*2.5)+fz*40.),gi=braco*(1.-gz*smoothstep(.1,.6,ub+gz*.4))*2.6;vec2 om=vec2(braco*.24,.8);if(braco!=0.){transformed.xy=om+mat2(cos(gi),-sin(gi),sin(gi),cos(gi))*(transformed.xy-om);}transformed.y+=gz*max(0.,sin(uT*(5.5+fz*2.5)+fz*40.))*.2;transformed.x+=(.02+.05*gz)*sin(uT*(1.3+fz)+fz*30.)*transformed.y;`;
  const veste = (m, antes) => { const era = m.onBeforeCompile, chave = m.customProgramCacheKey?.(); m.onBeforeCompile = (sh, r) => { era?.call(m, sh, r); Object.assign(sh.uniforms, u); sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float braco;uniform float uT,uAnimo;' + (antes ? 'attribute vec3 suave;' : '')).replace('#include <begin_vertex>', `#include <begin_vertex>\n${MEXE}${antes || ''}`); }; m.customProgramCacheKey = () => 'torcida' + (antes ? 1 : 0) + chave; return m; };
  const corpo = veste(neutro(new T.MeshToonMaterial({ vertexColors: true, gradientMap: tons }), 0.3)), traco = veste(new T.MeshBasicMaterial({ color: '#1d1820', side: T.BackSide }), 'transformed+=suave*.022;');
  // três blocos por lance: os que ficam fora da vista não são desenhados. Ordem embaralhada, para a metade que sobra no modo leve ficar espalhada
  const M = new T.Matrix4(), q = new T.Quaternion(), Y = new T.Vector3(0, 1, 0), PANO = ['#8a6f5c', '#6f5a66', '#5c6680', '#9a8462', '#77604f', '#66707a', '#8f5f52', '#a8987c'].map((x) => new T.Color(x));
  const blocos = [-1, 1].flatMap((s) => [-1, 0, 1].map((k) => {
    const L = lugares.filter(([x, , z]) => x * s > 0 && Math.round(limita(z / 9, -1, 1)) === k).sort((a, b) => a[5] - b[5]), gente = new T.InstancedMesh(pessoa, corpo, L.length), contorno = new T.InstancedMesh(pessoa, traco, L.length); contorno.instanceMatrix = gente.instanceMatrix;
    L.forEach(([x, y, z, a, e, c], i) => { gente.setMatrixAt(i, M.compose(new T.Vector3(x, y, z), q.setFromAxisAngle(Y, a), new T.Vector3(e, e, e))); gente.setColorAt(i, PANO[Math.floor(c * 97) % PANO.length]); }); gente.computeBoundingSphere(); contorno.computeBoundingSphere(); cena.add(gente, contorno); return { n: L.length, gente, contorno };
  }));
  const calma = 0.12; let pico = 0;
  return {
    portas,
    /** Levanta a torcida: `v` de 0 a 1, e ela sossega sozinha. */
    vibra(v) { pico = Math.max(pico, v); }, leve(sim) { for (const { n, gente, contorno } of blocos) gente.count = contorno.count = sim ? n >> 1 : n; },
    passo(dt, t) { pico *= Math.exp(-0.55 * dt); u.uAnimo.value += (Math.max(calma, pico) - u.uAnimo.value) * (1 - Math.exp(-5 * dt)); u.uT.value = t; for (const p of portas) p.passo(dt, t); },
  };
}

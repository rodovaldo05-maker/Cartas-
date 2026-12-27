// A gente da arquibancada: uma malha só para todos, com cabeça esculpida e rosto pintado. O que muda de um para o outro (pele, cabelo, barba, capuz, feições)
// vai por instância; quem não usa um penteado encolhe aquelas faces num ponto. Eles piscam, seguem a luta com a cabeça e gritam quando a arena vibra.
import * as T from 'three';
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

const PI = Math.PI, NUCA = 0.99, LADO = 0.34, ALTO = 0.4; // onde começa o queixo e o tamanho do rosto pintado, em metros
const PANO = 0, PELE = 1, CABELO = 2, FIXA = 3, BARBA = 9;
const PELES = ['#f0c6a0', '#dca47a', '#bd8058', '#925c3e', '#66402c', '#e8b48e'], FIOS = ['#2b201f', '#4b3024', '#7b4b2c', '#b98c50', '#712f20', '#8f8b8a', '#ddd8d0'];
const PANOS = ['#8a6f5c', '#6f5a66', '#5c6680', '#9a8462', '#77604f', '#66707a', '#8f5f52', '#a8987c'];

// ---------- rostos pintados ----------
/** Oito pessoas: olho [largura, altura, inclinação], sobrancelha [grossura, inclinação], boca [largura, curva], cor da íris e marcas. As quatro primeiras são homens. */
const GENTE = [
  { olho: [21, 9, 0], sob: [6.5, 3], boca: [27, -1], iris: '#4a3020' },
  { olho: [19, 8, 2], sob: [8, 6], boca: [30, -3], iris: '#2f4a50', cicatriz: 1 },
  { olho: [22, 10, 1], sob: [5.5, 1.5], boca: [28, 4], iris: '#3a2618', rala: 1 },
  { olho: [18, 7.5, -1], sob: [7, 2.5], boca: [25, -1], iris: '#3c4a3a', velho: 1 },
  { olho: [23, 12, 2], sob: [4, 2.5], boca: [20, 3], iris: '#3f5a3c', moca: 1 },
  { olho: [22, 11, 3], sob: [4.5, 4], boca: [19, -1], iris: '#3a2618', moca: 1, pintura: 1 },
  { olho: [24, 12, 1.5], sob: [3.8, 1], boca: [21, 4], iris: '#32505e', moca: 1, sardas: 1 },
  { olho: [20, 8.5, 0], sob: [4, 1.5], boca: [21, 2], iris: '#4a3a2a', moca: 1, velho: 1 },
];
/** Folha com uma pessoa por coluna e três caras por linha: calma, piscando e gritando. A última linha fica vazia: é a de quem não é rosto. */
function folhaDeRostos() {
  const N = 128, c = document.createElement('canvas'); c.width = N * 8; c.height = N * 4; const g = c.getContext('2d'), TINTA = '#20161a';
  const forma = (p, cor) => { g.fillStyle = cor; g.beginPath(); p.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fill(); }, risco = (p, w, cor = TINTA) => { g.strokeStyle = cor; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.beginPath(); p.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); };
  GENTE.forEach((q, i) => [0, 1, 2].forEach((cara) => {
    g.save(); g.translate(i * N, cara * N); g.beginPath(); g.rect(2, 2, N - 4, N - 4); g.clip(); const Y = 66, grita = cara === 2, [lw, lh, inc] = q.olho, pelo = q.velho ? '#8b8583' : '#2a1c1a';
    for (const s of [-1, 1]) {
      g.save(); g.translate(64 + s * 22, Y); g.scale(s, 1); const h = grita ? lh * 1.12 : lh, a = lw / 2; // daqui em diante, +x é para fora do rosto
      forma([[-a - 5, -9], [a + 5, -11], [a + 7, 1], [a - 2, 8], [-a - 1, 6]], '#5a2b2350'); forma([[2, 16], [a + 11, 9], [a + 9, 24], [6, 33]], q.moca ? '#c2503f3c' : '#7a382a30');
      if (cara === 1) risco([[-a, 0], [-a * 0.3, h * 0.42], [a * 0.5, h * 0.36], [a + 2, -inc]], 3.4);
      else {
        const olho = [[-a, 2], [-a * 0.4, -h * 0.5], [a * 0.45, -h * 0.55 - inc * 0.4], [a, -inc], [a * 0.4, h * 0.45], [-a * 0.45, h * 0.48]]; forma(olho, '#f2eadd'); g.save(); g.beginPath(); olho.forEach(([x, y], k) => (k ? g.lineTo(x, y) : g.moveTo(x, y))); g.clip();
        g.fillStyle = q.iris; g.beginPath(); g.arc(0.5, -0.5, h * 0.52, 0, 7); g.fill(); g.fillStyle = '#120c0e'; g.beginPath(); g.arc(0.5, -0.5, h * 0.27, 0, 7); g.fill(); g.fillStyle = '#fff'; g.fillRect(s * -1.6 - 0.6, -h * 0.36, 2.4, 2.4); g.restore();
        risco([[-a, 2], [-a * 0.4, -h * 0.5], [a * 0.45, -h * 0.55 - inc * 0.4], [a + (q.moca ? 3.5 : 1), -inc - (q.moca ? 2 : 0)]], q.moca ? 4 : 3.4); risco([[a * 0.7, h * 0.3], [-a * 0.4, h * 0.52]], 1.4, '#3a2020b0');
      }
      const [gs, is] = q.sob, by = -h * 0.5 - (grita ? 12 : 9); forma([[-a - 2, by + is * 0.6 + gs * 0.5], [-a - 1, by + is * 0.6 - gs * 0.5], [a * 0.4, by - is * 0.6 - gs * 0.6], [a + 5, by - is * 0.2 + 1], [a * 0.4, by - is * 0.5 + gs * 0.35]], pelo);
      if (q.velho) { risco([[-a + 2, h + 4], [a * 0.6, h + 3]], 1.6, '#5a2b2390'); risco([[a + 5, -2], [a + 11, -5]], 1.6, '#5a2b2390'); risco([[a + 5, 3], [a + 11, 5]], 1.6, '#5a2b2390'); }
      if (q.pintura) for (const k of [0, 1]) forma([[4 + k * 9, 13], [8 + k * 9, 12], [7 + k * 9, 26 - k * 3]], '#a8332cd0'); if (q.sardas) for (const [x, y] of [[-2, 13], [4, 11], [9, 14], [3, 17]]) { g.fillStyle = '#7a3a2490'; g.fillRect(x, y, 2.2, 2.2); }
      risco([[-15.5, 26], [-13, 29.5]], 2, '#3a2020c0'); g.restore(); // asa do nariz
    }
    if (q.velho) { risco([[42, 34], [64, 32], [86, 34]], 1.6, '#5a2b2380'); risco([[46, 27], [64, 25.5], [82, 27]], 1.4, '#5a2b2360'); } if (q.rala) forma([[26, 86], [40, 92], [50, 97], [78, 97], [88, 92], [102, 86], [94, 114], [74, 127], [54, 127], [34, 114]], '#2a1c1a4a');
    const [bw, bc] = q.boca, b = bw / 2, y = 104, labio = q.moca ? '#9c3a36' : '#8a4438';
    if (grita) { forma([[64 - b * 0.9, y - 5], [64, y - 8], [64 + b * 0.9, y - 5], [64 + b * 0.62, y + 9], [64, y + 13], [64 - b * 0.62, y + 9]], TINTA); forma([[64 - b * 0.7, y - 4], [64, y - 6], [64 + b * 0.7, y - 4], [64 + b * 0.6, y], [64 - b * 0.6, y]], '#efe6d6'); forma([[64 - b * 0.4, y + 7], [64, y + 4], [64 + b * 0.4, y + 7], [64, y + 11]], '#b2473f'); }
    else { forma([[64 - b * 0.7, y], [64 - 4, y - 3.4], [64, y - 2.4], [68, y - 3.4], [64 + b * 0.7, y], [64 + b * 0.4, y + 5.5], [64 - b * 0.4, y + 5.5]], labio + (q.moca ? 'e0' : '80')); risco([[64 - b, y - bc], [64 - b * 0.4, y + 0.6], [64 + b * 0.4, y + 0.6], [64 + b, y - bc]], 2.6); risco([[64 - 5, y + 9.5], [64 + 5, y + 9.5]], 1.6, '#5a2b2370'); }
    if (q.cicatriz) { risco([[92, 44], [84, 62], [87, 84]], 3, '#e9b7a0c0'); risco([[90, 45], [82.5, 62], [85, 83]], 1.2, '#7a2f28'); } g.restore();
  }));
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t;
}

// ---------- corpo ----------
/** Contorno da cabeça por altura: [altura, meia largura, para a frente, para trás]. */
const CRANIO = [[-0.2, 0.15, 0.1, 0.17], [-0.03, 0.13, 0.1, 0.14], [0, 0.062, 0.128, 0.04], [0.055, 0.112, 0.146, 0.1], [0.15, 0.15, 0.152, 0.155], [0.25, 0.163, 0.15, 0.176], [0.335, 0.14, 0.124, 0.152], [0.4, 0.062, 0.05, 0.07]];
const ANG = [-27, 27, 62, 97, 137, 180, -137, -97, -62], VOLTA = [27, 62, 97, 137, 180];
const noCranio = (graus, y, inf = 0) => { let i = 1; while (i < CRANIO.length - 1 && CRANIO[i][0] < y) i++; const a = CRANIO[i - 1], b = CRANIO[i], k = T.MathUtils.clamp((y - a[0]) / (b[0] - a[0]), 0, 1), v = (j) => a[j] + (b[j] - a[j]) * k + inf, t = graus * PI / 180, c = Math.cos(t); return [Math.sin(t) * v(1), NUCA + y, c * v(c > 0 ? 2 : 3)]; };
function pessoa() {
  const P = [], C = [], U = [], J = [], S = [], cor = new T.Color(); let inicio = 0;
  /** Um triângulo: `z` é de que cor é (pano, pele, cabelo ou fixa), `tipo` o penteado a que pertence, `cab` gira com a cabeça, `br` o lado do braço. */
  const tri = (a, b, c, { z = PANO, tipo = 0, cab = 0, br = 0, tom = '#fff', k = 1, rosto = false }) => { cor.set(tom).multiplyScalar(k); for (const p of [a, b, c]) { P.push(...p); C.push(cor.r, cor.g, cor.b); J.push(br, z, tipo, cab); if (rosto) U.push(p[0] / LADO + 0.5, (p[1] - NUCA) / ALTO); else U.push(-1, -1); } };
  const quad = (a, b, c, d, o) => { tri(a, b, c, o); tri(a, c, d, o); };
  /** Fecha uma peça: a normal média de cada ponto, só dentro dela, para o contorno engordar por igual (`fino` afina o traço das peças miúdas). */
  const fecha = (fino = 1) => { const n = P.length / 3, m = new Map(), v = (i) => new T.Vector3(P[i * 3], P[i * 3 + 1], P[i * 3 + 2]), chave = (p) => p.toArray().map((x) => Math.round(x * 500)).join(); for (let i = inicio; i < n; i += 3) { const a = v(i), N = v(i + 1).sub(a).cross(v(i + 2).sub(a)); for (let j = 0; j < 3; j++) { const q = chave(v(i + j)); m.set(q, (m.get(q) || new T.Vector3()).add(N)); } } for (let i = inicio; i < n; i++) S.push(...m.get(chave(v(i))).clone().normalize().multiplyScalar(fino).toArray()); inicio = n; };
  /** Tubo por anéis de pontos, com tampas. */
  const tubo = (aneis, o, tampa = 3) => { const n = aneis[0].length; for (let r = 0; r + 1 < aneis.length; r++) for (let i = 0; i < n; i++) { const j = (i + 1) % n; quad(aneis[r][i], aneis[r][j], aneis[r + 1][j], aneis[r + 1][i], typeof o === 'function' ? o(r, i) : o); } const f = (A, vira, q) => { for (let i = 1; i + 1 < n; i++) vira ? tri(A[0], A[i + 1], A[i], q) : tri(A[0], A[i], A[i + 1], q); }; if (tampa & 1) f(aneis[0], true, typeof o === 'function' ? o(0, 0) : o); if (tampa & 2) f(aneis.at(-1), false, typeof o === 'function' ? o(aneis.length - 2, 0) : o); };
  const roda = (n, y, r, f = 1, gira = 0) => Array.from({ length: n }, (_, i) => { const a = (i + gira) / n * 2 * PI; return [Math.sin(a) * r, y, Math.cos(a) * r * f]; });

  // túnica com faixa na cintura e gola; o pescoço sai de dentro dela
  tubo([roda(8, 0, 0.27), roda(8, 0.47, 0.2, 0.9), roda(8, 0.53, 0.2, 0.9), roda(8, 0.8, 0.255, 0.74), roda(8, 0.9, 0.19, 0.72), roda(8, 0.955, 0.115, 0.9)], (r) => ({ k: [0.8, 0.52, 1, 1, 0.72][r] }), 2); fecha();
  tubo([roda(6, 0.9, 0.082), roda(6, NUCA + 0.07, 0.07)], { z: PELE, k: 0.78 }, 0); fecha();
  // braços: manga e mão, que o programa de vídeo ergue em volta do ombro
  for (const l of [-1, 1]) { const t = l * -0.22, c = Math.cos(t), s = Math.sin(t), em = (A) => A.map(([x, y, z]) => [x * c - y * s + l * 0.24, x * s + y * c + 0.8, z]), a = (y, r) => em(roda(5, y, r)); tubo([a(0, 0.078), a(0.38, 0.062)], { br: l, k: 0.94 }); tubo([a(0.37, 0.042), a(0.44, 0.048), a(0.52, 0.062), a(0.6, 0.034)], { br: l, z: PELE }); fecha(); }
  // cabeça, nariz e orelhas
  const cab = { z: PELE, cab: 1 }, anel = (y, inf = 0) => ANG.map((a) => noCranio(a, y, inf)); tubo([0, 0.055, 0.15, 0.25, 0.335, 0.4].map((y) => anel(y)), (r, i) => ({ ...cab, rosto: i < 3 || i > 6 })); fecha();
  { const p = (x, y, z) => [x, NUCA + y, z], a = p(0, 0.212, 0.142), t = p(0, 0.122, 0.19), l = p(-0.03, 0.112, 0.136), r = p(0.03, 0.112, 0.136); tri(a, l, t, { ...cab, k: 0.94 }); tri(a, t, r, cab); tri(l, r, t, { ...cab, k: 0.72 }); fecha(0.4); }
  for (const l of [-1, 1]) { const p = (x, y, z) => [l * x, NUCA + y, z], a = p(0.146, 0.215, 0.014), b = p(0.182, 0.222, -0.03), c = p(0.176, 0.15, -0.022), d = p(0.144, 0.125, 0.01), e = p(0.14, 0.17, -0.05), f = (x, y, z, o = cab) => (l > 0 ? tri(x, y, z, o) : tri(x, z, y, o)); f(a, d, c, { ...cab, k: 0.86 }); f(a, c, b, { ...cab, k: 0.86 }); f(b, c, e); f(a, b, e); f(c, d, e); fecha(); }

  // ---------- cabelos ----------
  /** Casca por cima do crânio, de `baixo` a `alto` (por ângulo: 27°, 62°, 97°, 137°, 180°), com a beirada virada para dentro. `d` desalinha mecha a mecha. */
  const casca = (tipo, baixo, alto, inf, { z = CABELO, d = 0, niveis = 4, fecho = 0.03 } = {}) => {
    const de = (L, a) => L[VOLTA.indexOf(Math.abs(a))], fora = (a, i, k) => { const b = de(baixo, a), t = de(alto, a); return noCranio(a, b + (t - b) * k, inf * (k > 0.99 && t > 0.39 ? 0.6 : 1) + (i % 2 ? d : -d) * (1 - k * 0.6)); }, A = []; for (let k = 0; k < niveis; k++) A.push(ANG.map((a, i) => fora(a, i, k / (niveis - 1))));
    const topo = alto[4] > 0.39, dentro = (L) => ANG.map((a) => noCranio(a, de(L, a), -0.01)); if (topo) A.push(ANG.map((a) => { const [x, , w] = noCranio(a, 0.4, 0); return [x * 0.5, NUCA + 0.4 + fecho + inf * 0.4, w * 0.5]; }));
    tubo([dentro(baixo), ...A, ...(topo ? [] : [dentro(alto)])], (r, i) => ({ z, tipo, cab: 1, k: r ? (i % 2 ? 1 : 0.84) : 0.6 }), topo ? 2 : 0); fecha();
  }, T0 = [0.4, 0.4, 0.4, 0.4, 0.4], mecha = (tipo, pts) => { // uma ponta de quatro cantos, com todas as faces para fora
    const p = pts.map(([x, y, w]) => new T.Vector3(x, NUCA + y, w)), meio = p.reduce((m, v) => m.add(v), new T.Vector3()).multiplyScalar(0.25); [[0, 1, 3, 1], [1, 2, 3, 0.84], [2, 0, 3, 0.76], [0, 1, 2, 0.94]].forEach(([i, j, l, k]) => { const [a, b, c] = [p[i], p[j], p[l]], fora = b.clone().sub(a).cross(c.clone().sub(a)).dot(a.clone().sub(meio)) > 0; tri(a.toArray(), (fora ? b : c).toArray(), (fora ? c : b).toArray(), { z: CABELO, tipo, cab: 1, k }); });
  };
  const bola = (tipo, x, y, w, r, z = CABELO) => { const g = new T.IcosahedronGeometry(r, 0).attributes.position, q = (i) => [g.getX(i) + x, g.getY(i) + NUCA + y, g.getZ(i) + w]; for (let i = 0; i < g.count; i += 3) tri(q(i), q(i + 1), q(i + 2), { z, tipo, cab: 1, k: 0.8 + (i % 4) * 0.07 }); fecha(); };
  casca(1, [0.315, 0.255, 0.19, 0.08, 0.06], T0, 0.024, { d: 0.006 }); for (const [x, l, y] of [[-0.082, -0.035, 0.262], [-0.02, 0.03, 0.285], [0.055, 0.045, 0.27]]) mecha(1, [[x - 0.052, 0.335, 0.142], [x + 0.052, 0.335, 0.146], [x, 0.4, 0.09], [x + l, y, 0.176]]); fecha(0.3); // curto, com topete na testa
  casca(2, [0.325, 0.2, -0.09, -0.16, -0.19], T0, 0.03, { d: 0.008, niveis: 5 }); // comprido
  casca(3, [0.325, 0.27, 0.19, 0.07, 0.03], T0, 0.016); bola(3, 0, 0.4, -0.13, 0.085); // preso num coque
  casca(4, [0.33, 0.13, -0.05, -0.13, -0.16], T0, 0.042, { z: PANO, niveis: 5, fecho: 0.05 }); // capuz
  casca(5, [0.32, 0.25, 0.13, 0.05, 0.03], T0, 0.062, { d: 0.014, fecho: 0.075 }); // cacheado e cheio
  casca(BARBA, [-0.05, -0.01, 0.06, 0.1, 0.1], [0.045, 0.1, 0.21, 0.1, 0.1], 0.02, { niveis: 3 }); for (const s of [-1, 1]) { const m = [[0, 0.098, 0.17], [0, 0.126, 0.162], [s * 0.034, 0.112, 0.162], [s * 0.078, 0.064, 0.15]]; mecha(BARBA, m); } fecha(0.3);
  const g = new T.BufferGeometry(); for (const [n, L, k] of [['position', P, 3], ['color', C, 3], ['uv', U, 2], ['traje', J, 4], ['suave', S, 3]]) g.setAttribute(n, new T.Float32BufferAttribute(L, k)); return mergeVertices(g, 1e-4);
}

// ---------- movimento ----------
const CABECALHO = 'attribute vec4 traje,jeito;attribute vec3 suave;uniform float uT,uAnimo;uniform vec2 uOlha;', MEXE = (inicio = '') => `#include <begin_vertex>
float fz=fract(sin(dot(instanceMatrix[3].xz,vec2(12.98,78.23)))*43758.5),gz=clamp(uAnimo*1.5-fz*.5,0.,1.);
${inicio}
float usa=traje.z<.5?1.:traje.z>8.5?step(9.5,jeito.w):step(abs(traje.z-jeito.x),.5);transformed=mix(vec3(0.,1.15,0.),transformed,usa);
if(traje.w>.5){vec2 ds=uOlha-instanceMatrix[3].xz;float vo=clamp(atan(dot(instanceMatrix[0].xz,ds),dot(instanceMatrix[2].xz,ds)),-1.,1.)*(.75+fz*.25)+.07*sin(uT*(.5+fz*.6)+fz*50.),ab=.1+.05*sin(uT*(.8+fz)+fz*20.)-gz*.16;transformed.y-=${NUCA + 0.04};
transformed.yz=mat2(cos(ab),sin(ab),-sin(ab),cos(ab))*transformed.yz*vec2(1.,1.);transformed.xz=mat2(cos(vo),-sin(vo),sin(vo),cos(vo))*transformed.xz;transformed.y+=${NUCA + 0.04};}
float br=traje.x,ub=.5+.5*sin(uT*(5.5+fz*2.5)+fz*40.),gi=br*(1.-gz*smoothstep(.1,.6,ub+gz*.4))*2.6;vec2 om=vec2(br*.24,.8);if(br!=0.){transformed.xy=om+mat2(cos(gi),-sin(gi),sin(gi),cos(gi))*(transformed.xy-om);float ax=transformed.x-om.x;transformed.x-=ax*.45*gz;transformed.z+=abs(ax)*.8*gz;}transformed.y+=gz*max(0.,sin(uT*(5.5+fz*2.5)+fz*40.))*.2;transformed.x+=(.02+.05*gz)*sin(uT*(1.3+fz)+fz*30.)*transformed.y;`;

/** `lugares`: [x, y, z, giro, altura, sorte] de cada um. Devolve { vibra, leve, passo }. */
export function criarPlateia(cena, lugares, { tons, neutro }) {
  const u = { uT: { value: 0 }, uAnimo: { value: 0.15 }, uOlha: { value: new T.Vector2() }, uRosto: { value: folhaDeRostos() }, uPele: { value: PELES.map((c) => new T.Color(c)) }, uFio: { value: FIOS.map((c) => new T.Color(c)) } }, corpoGeo = pessoa();
  const veste = (m, nome, muda) => { const era = m.onBeforeCompile; m.onBeforeCompile = (s, r) => { era?.call(m, s, r); Object.assign(s.uniforms, u); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + CABECALHO); muda(s); }; m.customProgramCacheKey = () => nome; return m; };
  const corpo = neutro(new T.MeshToonMaterial({ vertexColors: true, gradientMap: tons }), 0.24); corpo.flatShading = true;
  veste(corpo, 'plateia', (s) => {
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nuniform vec3 uPele[${PELES.length}],uFio[${FIOS.length}];varying vec2 vRosto;`).replace('#include <begin_vertex>', MEXE() + `
vColor.rgb=color.rgb*(traje.y<.5?instanceColor.rgb:traje.y<1.5?uPele[int(jeito.z+.5)]:traje.y<2.5?uFio[int(mod(jeito.w,10.)+.5)]:vec3(1.));
float cara=gz>.3?2.:step(fract(uT*(.19+fz*.12)+fz*9.),.035);vRosto=uv.x<-.5?vec2(.5,.02):vec2((jeito.y+clamp(uv.x,.01,.99))/8.,1.-(cara+1.-clamp(uv.y,.01,.99))/4.);`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D uRosto;varying vec2 vRosto;').replace('#include <map_fragment>', 'vec4 ro=texture2D(uRosto,vRosto);').replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb=mix(diffuseColor.rgb,ro.rgb,ro.a);');
  });
  const traco = veste(new T.MeshBasicMaterial({ color: '#1d1820', side: T.BackSide }), 'plateia-traco', (s) => { s.vertexShader = s.vertexShader.replace('#include <begin_vertex>', MEXE('transformed+=suave*(traje.w>.5?.013:.018);')); });
  // três blocos por lance: os que ficam fora da vista não são desenhados. Ordem embaralhada, para a metade que sobra no modo leve ficar espalhada
  const M = new T.Matrix4(), q = new T.Quaternion(), Y = new T.Vector3(0, 1, 0), cor = new T.Color(), sorte = (c, n) => { const x = Math.sin(c * 917.3 + n * 53.7) * 43758.5; return x - Math.floor(x); }, um = (L, x) => L[Math.floor(x * L.length)];
  const blocos = [-1, 1].flatMap((s) => [-1, 0, 1].map((k) => {
    const L = lugares.filter(([x, , z]) => x * s > 0 && Math.round(T.MathUtils.clamp(z / 9, -1, 1)) === k).sort((a, b) => a[5] - b[5]), geo = new T.BufferGeometry(); geo.setIndex(corpoGeo.index); for (const n in corpoGeo.attributes) geo.setAttribute(n, corpoGeo.attributes[n]);
    const jeito = new Float32Array(L.length * 4), gente = new T.InstancedMesh(geo, corpo, L.length), contorno = new T.InstancedMesh(geo, traco, L.length); contorno.instanceMatrix = gente.instanceMatrix;
    L.forEach(([x, y, z, a, e, c], i) => {
      gente.setMatrixAt(i, M.compose(new T.Vector3(x, y, z), q.setFromAxisAngle(Y, a), new T.Vector3(e, e, e))); gente.setColorAt(i, cor.set(PANOS[Math.floor(c * 97) % PANOS.length]));
      const f = Math.floor(sorte(c, 1) * 8), { moca, velho } = GENTE[f], pele = Math.floor(sorte(c, 2) * PELES.length), fio = velho ? 5 + Math.floor(sorte(c, 3) * 2) : pele > 2 ? Math.floor(sorte(c, 3) * 2) : Math.floor(sorte(c, 3) * 5);
      const penteado = moca ? um(velho ? [3, 4, 3, 2] : [2, 2, 3, 5, 4, 2], sorte(c, 4)) : um(velho ? [0, 0, 1, 4] : [1, 1, 1, 5, 0, 4], sorte(c, 4)), barba = !moca && sorte(c, 5) < (velho ? 0.75 : 0.42); jeito.set([penteado, f, pele, fio + (barba ? 10 : 0)], i * 4);
    }); geo.setAttribute('jeito', new T.InstancedBufferAttribute(jeito, 4)); gente.computeBoundingSphere(); contorno.computeBoundingSphere(); cena.add(gente, contorno); return { n: L.length, gente, contorno };
  }));
  const calma = 0.12; let pico = 0;
  return {
    /** Levanta a torcida: `v` de 0 a 1, e ela sossega sozinha. */
    vibra(v) { pico = Math.max(pico, v); }, leve(sim) { for (const { n, gente, contorno } of blocos) gente.count = contorno.count = sim ? n >> 1 : n; },
    /** `foco`: para onde a luta foi; as cabeças vão atrás, com um pouco de atraso. */
    passo(dt, t, foco) { pico *= Math.exp(-0.55 * dt); u.uAnimo.value += (Math.max(calma, pico) - u.uAnimo.value) * (1 - Math.exp(-5 * dt)); u.uT.value = t; if (foco) { const k = 1 - Math.exp(-3 * dt), o = u.uOlha.value; o.x += (foco.x - o.x) * k; o.y += (foco.z - o.y) * k; } },
  };
}

// Corpo "em blocos": cada músculo é um volume facetado fechado, preso ao esqueleto Mixamo.
// Medidas em metros na pose T; x é contado a partir do eixo do corpo. Só o lado esquerdo é descrito.
import * as T from 'three';
const V = (x, y, z) => new T.Vector3(x, y, z);
const X = V(1, 0, 0), Y = V(0, 1, 0), Z = V(0, 0, 1);

/** Altura no corpo original → altura neste corpo (pernas mais longas, tronco e cabeça mais curtos). */
const ALTURAS = [[-9, -9], [0, 0], [0.13, 0.15], [0.17, 0.225], [0.265, 0.325], [0.725, 0.855], [1.333, 1.483], [1.565, 1.715], [1.937, 2.068], [2.13, 2.256], [2.2, 2.325], [2.6, 2.665], [9, 9.065]];
export function altura(y) { let i = 1; while (y > ALTURAS[i][0]) i++; const [a, b] = ALTURAS[i - 1], [c, d] = ALTURAS[i]; return b + (y - a) / (c - a) * (d - b); }

/** Ajusta os comprimentos dos ossos para as proporções deste corpo. As rotações da animação não mudam. */
export function ajustarOssos(root) {
  const alonga = (n, d) => { const t = n.getTranslation(); n.setTranslation(t.map((x) => x * (1 + d / Math.hypot(...t)))); };
  for (const n of root.listNodes()) {
    const nome = n.getName().replace('mixamorig:', ''), t = n.getTranslation();
    if (nome === 'Hips') n.setTranslation([t[0], t[1] + 0.15, t[2]]);
    else if (/^Spine[12]$|^Neck$/.test(nome)) n.setTranslation(t.map((x) => x * 0.95));
    else if (/^(Left|Right)Leg$/.test(nome)) alonga(n, 0.02);
    else if (/^(Left|Right)Foot$/.test(nome)) alonga(n, 0.13);
    else if (/^(Left|Right)Shoulder$/.test(nome)) n.setTranslation([t[0], t[1] - 0.055, t[2]]);
    else if (/^(Left|Right)Arm$/.test(nome)) alonga(n, 0.05);
    else if (/Hand(Index|Middle|Ring|Pinky)1$/.test(nome)) n.setTranslation([t[0] * 1.22, t[1] * 0.74, t[2]]);
    else if (/HandThumb1$/.test(nome)) n.setTranslation([t[0] * 1.35, t[1] * 0.8, t[2]]);
    else if (/Hand(Index|Middle|Ring|Pinky|Thumb)[234]$/.test(nome)) n.setTranslation(t.map((x) => x * 1.12));
  }
  for (const a of root.listAnimations()) for (const c of a.listChannels()) if (c.getTargetPath() === 'translation' && /Hips/.test(c.getTargetNode().getName())) {
    const o = c.getSampler().getOutput(), v = o.getArray().slice(); for (let i = 1; i < v.length; i += 3) v[i] += 0.15; o.setArray(v);
  }
}

export function corpoBlocos({ J, CX, onde, troca }) {
  const tris = []; let volumes = 0;
  const principal = (w) => [...w].sort((a, b) => b[1] - a[1])[0][0];
  const pesos = (t) => new Map(t.split(' ').map((q) => { const [n, x = 1] = q.split(':'); return [J['Left' + n] ?? J[n], +x]; }));
  const espelho = (v) => ({ ...v, p: V(2 * CX - v.p.x, v.p.y, v.p.z), w: new Map([...v.w].map(([j, x]) => [troca[j], x])) });
  const OITO = (c) => [[1, -c], [1, c], [c, 1], [-c, 1], [-1, c], [-1, -c], [-c, -1], [c, -1]];
  const DEZ = (c) => [[1, -c], [1, c], [c, 1], [0, 1.03], [-c, 1], [-1, c], [-1, -c], [-c, -1], [0, -1.03], [c, -1]]; // com vinco no meio
  const QUATRO = () => [[1, -1], [1, 1], [-1, 1], [-1, -1]];

  /** Volume entre anéis [centro, meia largura em U, meia altura em W, pesos]. `uv` marca as arestas para a textura de linhas. */
  function volume(peca, tag, aneis, U, W, { perfil = OITO(0.5), par = true, bruto = false } = {}) {
    const g = aneis.map(([c, a, b, w]) => { const o = V(c.x + CX, bruto ? c.y : altura(c.y), c.z), p = pesos(w); return { o, v: perfil.map(([x, y]) => ({ p: o.clone().addScaledVector(U, x * a).addScaledVector(W, y * b), w: p })) }; });
    const novos = [], n = perfil.length;
    const poe = (vs, uvs, dentro) => { let t = vs.map((v, i) => ({ ...v, uv: uvs[i] })); const f = t[1].p.clone().sub(t[0].p).cross(t[2].p.clone().sub(t[0].p)); if (f.lengthSq() < 1e-14) return; if (f.dot(t[0].p.clone().add(t[1].p).add(t[2].p).divideScalar(3).sub(dentro)) < 0) t = t.reverse(); novos.push(t); };
    for (let i = 1; i < g.length; i++) for (let k = 0; k < n; k++) {
      const q = (k + 1) % n, a = g[i - 1].v[k], b = g[i - 1].v[q], c = g[i].v[q], d = g[i].v[k], m = g[i - 1].o.clone().lerp(g[i].o, 0.5);
      poe([a, b, c], [[0, 0], [1, 0], [1, 1]], m); poe([a, c, d], [[0, 0], [1, 1], [0, 1]], m);
    }
    for (const [e, viz] of [[g[0], g[1]], [g.at(-1), g.at(-2)]]) for (let k = 0; k < n; k++) poe([{ p: e.o, w: e.v[0].w }, e.v[k], e.v[(k + 1) % n]], [[0.5, 0.5], [0, 0], [1, 0]], viz.o);
    volumes++;
    for (const t of novos) { t.vol = volumes; t.osso = principal(t[0].w); t.peca = peca + (par ? 'E' : ''); t.tag = tag; tris.push(t); }
    if (par) for (const t of novos) { const e = [...t].reverse().map(espelho); e.peca = (peca === 'tronco' || peca === 'quadril' || peca === 'cabeca' ? peca : peca + 'D'); if (e.peca === peca) t.peca = peca; e.tag = tag; e.vol = -volumes; e.osso = principal(e[0].w); tris.push(e); }
  }
  /** Anéis ao longo de um eixo do mundo: vertical (y), braço (x) ou pé (z). */
  const vert = (peca, tag, l, o) => volume(peca, tag, l.map(([y, x, z, a, b, w]) => [V(x, y, z), a, b, w]), X, Z, o);
  const lado = (peca, tag, l, o) => volume(peca, tag, l.map(([x, y, z, a, b, w]) => [V(x, y, z), a, b, w]), Z, Y, o);
  const frente = (peca, tag, l, o) => volume(peca, tag, l.map(([z, x, y, a, b, w]) => [V(x, y, z), a, b, w]), X, Y, o);
  /** Bloco chanfrado de um ponto a outro. */
  const bloco = (peca, tag, a, b, U, W, [u0, w0], [u1, w1], w, o) => { const at = (t) => a.clone().lerp(b, t); volume(peca, tag, [[a, u0 * 0.78, w0 * 0.78, w], [at(0.14), u0, w0, w], [at(0.86), u1, w1, w], [b, u1 * 0.78, w1 * 0.78, w]], U, W, o); };
  const unico = { par: false };

  // ---------- cabeça: caixa de face plana, queixo largo e topo chanfrado ----------
  vert('cabeca', 'cabeca', [[2.196, 0, 0.046, 0.096, 0.112, 'Head'], [2.216, 0, 0.042, 0.112, 0.136, 'Head'], [2.31, 0, 0.032, 0.132, 0.152, 'Head'], [2.42, 0, 0.028, 0.139, 0.157, 'Head'], [2.53, 0, 0.024, 0.137, 0.153, 'Head'], [2.584, 0, 0.012, 0.112, 0.122, 'Head'], [2.602, 0, 0.008, 0.078, 0.084, 'Head']], { perfil: DEZ(0.76), par: false });
  bloco('cabeca', 'orelha', V(0.115, 2.375, 0.0), V(0.182, 2.375, -0.004), Z, Y, [0.052, 0.068], [0.048, 0.062], 'Head', { perfil: OITO(0.74) });

  // ---------- pescoço (com os dois tendões em V) e trapézio ----------
  vert('tronco', 'pescoco', [[2.03, 0, -0.035, 0.115, 0.085, 'Spine2'], [2.11, 0, -0.028, 0.08, 0.075, 'Spine2:.6 Neck:.4'], [2.17, 0, -0.016, 0.07, 0.072, 'Neck:.7 Head:.3'], [2.25, 0, 0, 0.07, 0.078, 'Head']], unico);
  volume('tronco', 'pescoco', [[V(0.074, 2.24, 0.004), 0.02, 0.024, 'Head'], [V(0.062, 2.18, 0.03), 0.021, 0.025, 'Neck:.7 Head:.3'], [V(0.032, 2.09, 0.058), 0.018, 0.022, 'Spine2:.7 Neck:.3'], [V(0.018, 2.045, 0.066), 0.014, 0.018, 'Spine2']], X, Z, { perfil: OITO(0.45) });
  volume('tronco', 'tronco', [[V(0.035, 2.165, -0.05), 0.045, 0.03, 'Neck:.5 Spine2:.5'], [V(0.1, 2.12, -0.042), 0.07, 0.044, 'Spine2'], [V(0.2, 2.058, -0.03), 0.075, 0.046, 'Spine2:.7 Shoulder:.3'], [V(0.29, 2.02, -0.02), 0.05, 0.035, 'Shoulder:.7 Spine2:.3']], Z, V(0.4, 1, 0).normalize());

  // ---------- tronco: caixa torácica em V sobre cintura fina ----------
  vert('tronco', 'tronco', [[1.4, 0, 0.01, 0.135, 0.1, 'Hips'], [1.47, 0, 0.008, 0.156, 0.112, 'Hips:.5 Spine:.5'], [1.58, 0, 0.004, 0.158, 0.11, 'Spine:.8 Spine1:.2'], [1.7, 0, -0.006, 0.19, 0.112, 'Spine1'], [1.82, 0, -0.022, 0.245, 0.118, 'Spine1:.3 Spine2:.7'], [1.95, 0, -0.012, 0.275, 0.138, 'Spine2'], [2.035, 0, -0.02, 0.255, 0.112, 'Spine2'], [2.095, 0, -0.025, 0.17, 0.075, 'Spine2']], { perfil: OITO(0.48), par: false });
  // peitoral: placa larga de cantos cortados, a ponta de fora entra sob o ombro
  lado('tronco', 'tronco', [[0.006, 1.922, 0.1, 0.07, 0.078, 'Spine2'], [0.03, 1.92, 0.115, 0.098, 0.108, 'Spine2'], [0.16, 1.918, 0.108, 0.114, 0.124, 'Spine2'], [0.262, 1.94, 0.068, 0.096, 0.1, 'Spine2:.9 Shoulder:.1'], [0.31, 1.965, 0.034, 0.055, 0.06, 'Spine2:.7 Shoulder:.3']], { perfil: OITO(0.46) });
  // abdômen: arco (bloco central + abas que descem para fora) e três gomos
  bloco('tronco', 'tronco', V(0, 1.735, 0.118), V(0, 1.84, 0.122), X, Z, [0.108, 0.056], [0.128, 0.056], 'Spine1:.7 Spine2:.3', { perfil: OITO(0.76), par: false });
  { const a = V(0.092, 1.797, 0.122), b = V(0.188, 1.725, 0.078), d = b.clone().sub(a).normalize(), U = V(0.4, 0, 0.92).normalize(), W = d.clone().cross(U).normalize(), Un = W.clone().cross(d).normalize();
    bloco('tronco', 'tronco', a, b, Un, W, [0.045, 0.042], [0.042, 0.046], 'Spine1:.7 Spine2:.3', { perfil: OITO(0.62) }); }
  bloco('tronco', 'tronco', V(0.165, 1.822, 0.075), V(0.232, 1.76, 0.012), V(0.62, 0, 0.78), V(0.5, 0.86, -0.1).normalize(), [0.036, 0.034], [0.034, 0.036], 'Spine1:.5 Spine2:.5');
  bloco('tronco', 'tronco', V(0, 1.655, 0.104), V(0, 1.731, 0.11), X, Z, [0.083, 0.048], [0.09, 0.05], 'Spine1', { perfil: OITO(0.78), par: false });
  bloco('tronco', 'tronco', V(0, 1.585, 0.096), V(0, 1.651, 0.1), X, Z, [0.078, 0.046], [0.083, 0.048], 'Spine:.5 Spine1:.5', { perfil: OITO(0.78), par: false });
  bloco('tronco', 'tronco', V(0, 1.4, 0.088), V(0, 1.581, 0.096), X, Z, [0.056, 0.04], [0.077, 0.045], 'Spine:.8 Hips:.2', { perfil: OITO(0.78), par: false });
  // costas: escápulas, dorsais e lombares
  lado('tronco', 'tronco', [[0.008, 2.0, -0.11, 0.042, 0.075, 'Spine2'], [0.035, 2.0, -0.122, 0.056, 0.096, 'Spine2'], [0.17, 1.995, -0.112, 0.058, 0.1, 'Spine2'], [0.255, 2.0, -0.075, 0.045, 0.07, 'Spine2:.8 Shoulder:.2']]);
  vert('tronco', 'tronco', [[1.6, 0.098, -0.075, 0.04, 0.035, 'Spine1:.5 Spine:.5'], [1.68, 0.115, -0.085, 0.072, 0.05, 'Spine1'], [1.82, 0.148, -0.09, 0.1, 0.06, 'Spine2:.6 Spine1:.4'], [1.905, 0.15, -0.085, 0.082, 0.045, 'Spine2']]);
  bloco('tronco', 'tronco', V(0.042, 1.45, -0.084), V(0.045, 1.69, -0.09), X, Z, [0.037, 0.036], [0.037, 0.037], 'Spine:.7 Spine1:.3');
  bloco('tronco', 'tronco', V(0.044, 1.695, -0.1), V(0.05, 1.93, -0.112), X, Z, [0.038, 0.038], [0.044, 0.04], 'Spine1:.5 Spine2:.5');

  // ---------- quadril: faixa lateral que desce até a placa da frente ----------
  vert('quadril', 'quadril', [[1.17, 0, 0, 0.06, 0.08, 'Hips'], [1.23, 0, 0, 0.12, 0.112, 'Hips'], [1.33, 0, 0, 0.175, 0.122, 'Hips'], [1.41, 0, 0.002, 0.172, 0.12, 'Hips'], [1.46, 0, 0.005, 0.14, 0.1, 'Hips']], unico);
  volume('quadril', 'faixa', [[V(0.004, 1.43, -0.112), 0.03, 0.045, 'Hips'], [V(0.03, 1.43, -0.116), 0.036, 0.057, 'Hips'], [V(0.15, 1.432, -0.088), 0.036, 0.06, 'Hips']], V(0.2, 0, -0.98).normalize(), Y, { perfil: OITO(0.74) });
  volume('quadril', 'faixa', [[V(0.13, 1.432, -0.1), 0.03, 0.05, 'Hips'], [V(0.172, 1.434, -0.07), 0.038, 0.062, 'Hips'], [V(0.2, 1.43, 0.005), 0.038, 0.064, 'Hips']], V(0.86, 0, -0.5).normalize(), Y, { perfil: OITO(0.74) });
  { const a = V(0.203, 1.434, -0.03), b = V(0.062, 1.34, 0.118), d = b.clone().sub(a).normalize(), U0 = V(0.72, 0, 0.7), W = d.clone().cross(U0).normalize(), U = W.clone().cross(d).normalize();
    volume('quadril', 'faixa', [[a, 0.034, 0.062, 'Hips'], [a.clone().lerp(b, 0.12), 0.042, 0.066, 'Hips'], [a.clone().lerp(b, 0.85), 0.04, 0.052, 'Hips'], [b, 0.03, 0.04, 'Hips']], U, W, { perfil: OITO(0.74) }); }
  vert('quadril', 'faixa', [[1.145, 0, 0.07, 0.042, 0.042, 'Hips'], [1.168, 0, 0.082, 0.055, 0.054, 'Hips'], [1.275, 0, 0.115, 0.085, 0.058, 'Hips'], [1.392, 0, 0.124, 0.09, 0.052, 'Hips'], [1.408, 0, 0.12, 0.078, 0.04, 'Hips']], { perfil: OITO(0.76), par: false });
  vert('quadril', 'quadril', [[1.15, 0.098, -0.065, 0.055, 0.05, 'Hips:.5 UpLeg:.5'], [1.2, 0.1, -0.078, 0.086, 0.08, 'Hips:.6 UpLeg:.4'], [1.31, 0.098, -0.078, 0.092, 0.084, 'Hips:.8 UpLeg:.2'], [1.385, 0.09, -0.06, 0.06, 0.055, 'Hips']]); // glúteos

  // ---------- pernas ----------
  vert('coxa', 'coxa', [[1.38, 0.148, 0, 0.055, 0.072, 'Hips:.5 UpLeg:.5'], [1.29, 0.166, 0.004, 0.106, 0.114, 'UpLeg:.8 Hips:.2'], [1.17, 0.184, 0.01, 0.146, 0.15, 'UpLeg'], [1.03, 0.195, 0.012, 0.154, 0.156, 'UpLeg'], [0.92, 0.201, 0.006, 0.13, 0.136, 'UpLeg'], [0.8, 0.206, 0, 0.084, 0.092, 'UpLeg'], [0.7, 0.209, -0.004, 0.07, 0.078, 'UpLeg:.5 Leg:.5']], { perfil: OITO(0.44) });
  vert('canela', 'joelho', [[0.852, 0.205, 0.07, 0.05, 0.036, 'UpLeg:.6 Leg:.4'], [0.8, 0.207, 0.082, 0.08, 0.06, 'UpLeg:.5 Leg:.5'], [0.705, 0.21, 0.09, 0.086, 0.066, 'UpLeg:.4 Leg:.6'], [0.618, 0.213, 0.078, 0.054, 0.05, 'UpLeg:.3 Leg:.7']], { perfil: OITO(0.55) });
  lado('canela', 'joelho', [[0.105, 0.72, -0.004, 0.036, 0.034, 'UpLeg:.4 Leg:.6'], [0.122, 0.72, -0.004, 0.05, 0.046, 'UpLeg:.4 Leg:.6'], [0.29, 0.72, -0.004, 0.05, 0.046, 'UpLeg:.4 Leg:.6'], [0.307, 0.72, -0.004, 0.036, 0.034, 'UpLeg:.4 Leg:.6']], { perfil: OITO(0.6) });
  vert('canela', 'canela', [[0.725, 0.209, -0.01, 0.07, 0.074, 'UpLeg:.4 Leg:.6'], [0.645, 0.212, -0.014, 0.122, 0.118, 'Leg'], [0.555, 0.217, -0.02, 0.144, 0.142, 'Leg'], [0.475, 0.222, -0.02, 0.136, 0.138, 'Leg'], [0.4, 0.228, -0.012, 0.092, 0.098, 'Leg'], [0.27, 0.237, -0.004, 0.076, 0.082, 'Leg'], [0.14, 0.247, 0, 0.066, 0.072, 'Leg:.6 Foot:.4']], { perfil: OITO(0.46) });
  // botas: tornozeleira, cano, língua, biqueira e sola grossa em duas partes
  const B = { perfil: OITO(0.62), bruto: true }, SO = { perfil: OITO(0.76), bruto: true };
  bloco('pe', 'pe', V(0.244, 0.228, -0.002), V(0.239, 0.328, -0.004), X, Z, [0.102, 0.106], [0.096, 0.1], 'Leg:.85 Foot:.15', B);
  frente('pe', 'pe', [[-0.122, 0.25, 0.12, 0.06, 0.06, 'Foot'], [-0.092, 0.25, 0.13, 0.082, 0.09, 'Foot'], [0.01, 0.251, 0.14, 0.09, 0.105, 'Foot'], [0.07, 0.253, 0.125, 0.09, 0.09, 'Foot'], [0.17, 0.256, 0.09, 0.084, 0.055, 'Foot:.6 ToeBase:.4']], B);
  frente('pe', 'pe', [[0.03, 0.252, 0.14, 0.078, 0.07, 'Foot'], [0.05, 0.253, 0.14, 0.098, 0.088, 'Foot'], [0.125, 0.255, 0.118, 0.102, 0.075, 'Foot'], [0.14, 0.256, 0.11, 0.085, 0.06, 'Foot']], B);
  frente('pe', 'pe', [[0.1, 0.255, 0.1, 0.09, 0.06, 'Foot'], [0.122, 0.256, 0.1, 0.108, 0.075, 'Foot'], [0.19, 0.258, 0.092, 0.114, 0.066, 'Foot:.4 ToeBase:.6'], [0.275, 0.261, 0.08, 0.102, 0.052, 'ToeBase'], [0.302, 0.261, 0.066, 0.078, 0.034, 'ToeBase']], B);
  frente('pe', 'pe', [[0.055, 0.254, 0.034, 0.108, 0.026, 'Foot'], [0.07, 0.255, 0.035, 0.126, 0.036, 'Foot'], [0.18, 0.259, 0.035, 0.134, 0.036, 'Foot:.4 ToeBase:.6'], [0.285, 0.262, 0.035, 0.12, 0.036, 'ToeBase'], [0.332, 0.262, 0.033, 0.082, 0.028, 'ToeBase']], SO);
  frente('pe', 'pe', [[-0.155, 0.25, 0.033, 0.075, 0.027, 'Foot'], [-0.13, 0.25, 0.035, 0.104, 0.036, 'Foot'], [0.03, 0.252, 0.035, 0.11, 0.036, 'Foot'], [0.048, 0.253, 0.034, 0.092, 0.027, 'Foot']], SO);

  // ---------- braços ----------
  const o = onde('Arm').x - CX, c = onde('ForeArm').x - CX, h = onde('Hand').x - CX, dy = onde('Arm').y - 2.07;
  const braco = (peca, tag, l, op) => lado(peca, tag, l.map(([x, y, ...q]) => [x, y + dy, ...q]), { ...op, bruto: true });
  braco('braco', 'ombro', [[o - 0.085, 2.072, -0.018, 0.075, 0.07, 'Shoulder:.5 Arm:.5'], [o - 0.045, 2.09, -0.017, 0.128, 0.122, 'Arm:.7 Shoulder:.3'], [o + 0.035, 2.095, -0.017, 0.155, 0.158, 'Arm:.8 Shoulder:.2'], [o + 0.12, 2.088, -0.018, 0.138, 0.138, 'Arm'], [o + 0.17, 2.066, -0.02, 0.085, 0.085, 'Arm']], { perfil: OITO(0.44) });
  braco('braco', 'braco', [[o + 0.03, 2.062, -0.017, 0.07, 0.07, 'Arm'], [o + 0.13, 2.05, -0.02, 0.1, 0.102, 'Arm'], [o + 0.24, 2.042, -0.02, 0.112, 0.112, 'Arm'], [o + 0.33, 2.03, -0.026, 0.084, 0.088, 'Arm'], [c + 0.02, 2.023, -0.03, 0.064, 0.068, 'Arm:.5 ForeArm:.5']], { perfil: OITO(0.46) });
  braco('antebraco', 'antebraco', [[c - 0.08, 2.04, -0.03, 0.04, 0.05, 'Arm:.4 ForeArm:.6'], [c - 0.005, 2.03, -0.028, 0.092, 0.092, 'ForeArm'], [c + 0.1, 2.026, -0.024, 0.122, 0.116, 'ForeArm'], [c + 0.2, 2.022, -0.02, 0.108, 0.1, 'ForeArm'], [c + 0.31, 2.018, -0.012, 0.078, 0.074, 'ForeArm'], [h - 0.03, 2.014, -0.008, 0.07, 0.064, 'ForeArm:.8 Hand:.2'], [h + 0.02, 2.012, -0.006, 0.06, 0.052, 'ForeArm:.4 Hand:.6']], { perfil: OITO(0.46) });
  bloco('antebraco', 'punho', V(h - 0.105, 2.015 + dy, -0.01), V(h - 0.018, 2.013 + dy, -0.007), Z, Y, [0.092, 0.086], [0.098, 0.09], 'ForeArm:.85 Hand:.15', B);
  // mão: palma e cinco dedos, com um anel em cada junta
  const k1 = onde('HandMiddle1').x - CX;
  braco('mao', 'mao', [[h - 0.03, 2.012, -0.004, 0.078, 0.06, 'Hand:.6 ForeArm:.4'], [h + 0.02, 2.014, 0, 0.094, 0.066, 'Hand'], [k1 - 0.012, 2.012, 0.004, 0.113, 0.06, 'Hand'], [k1 + 0.012, 2.008, 0.004, 0.107, 0.048, 'Hand']], { perfil: OITO(0.72) });
  for (const [n, a, b] of [['Index', 0.0275, 0.042], ['Middle', 0.0275, 0.044], ['Ring', 0.0275, 0.042], ['Pinky', 0.026, 0.038], ['Thumb', 0.037, 0.038]]) {
    const q = [1, 2, 3, 4].map((i) => { const p = onde(`Hand${n}${i}`); return p.setX(p.x - CX); }), dedao = n === 'Thumb'; q[0].lerp(q[1], dedao ? -0.3 : -0.45);
    const d = q[3].clone().sub(q[0]).normalize(), U = d.clone().cross(Y).normalize(), W = U.clone().cross(d).normalize();
    volume('mao', 'dedo', q.map((p, i) => [p, a * [1, 1, 0.97, 0.82][i], b * [1, 1, 0.94, 0.76][i], [dedao ? `Hand:.85 Hand${n}1:.15` : `Hand:.5 Hand${n}1:.5`, `Hand${n}1:.5 Hand${n}2:.5`, `Hand${n}2:.5 Hand${n}3:.5`, `Hand${n}3`][i]]), U, W, { perfil: QUATRO(), bruto: true });
  }
  esconder(tris);
  sombrear(tris);
  return tris;
}

/** Tira as faces totalmente dentro de outro bloco do mesmo osso: nunca aparecem. */
function esconder(tris) {
  const g = new Map(); for (const t of tris) { if (!g.has(t.vol)) g.set(t.vol, { t: [], b: new T.Box3() }); const q = g.get(t.vol); q.t.push(t); t.forEach((v) => q.b.expandByPoint(v.p)); }
  const raio = new T.Ray(), hit = V(), D = V(0.577, 0.601, 0.553).normalize();
  const dentro = (p, q) => { if (!q.b.containsPoint(p)) return false; raio.set(p, D); let n = 0; for (const t of q.t) if (raio.intersectTriangle(t[0].p, t[1].p, t[2].p, false, hit)) n++; return n % 2 === 1; };
  const some = tris.filter((t) => { const ps = [...t.map((v) => v.p), t[0].p.clone().add(t[1].p).add(t[2].p).divideScalar(3)]; for (const [k, q] of g) if (k !== t.vol && q.t[0].osso === t.osso && t.every((v) => (v.w.get(t.osso) || 0) > 0.6) && ps.every((p) => dentro(p, q))) return true; return false; });
  const fora = new Set(some); tris.splice(0, tris.length, ...tris.filter((t) => !fora.has(t)));
}

/** Sombra de contato: escurece os vértices perto (ou dentro) de outros blocos. Vai para a cor de vértice do GLB. */
function sombrear(tris) {
  const vol = new Map(); // um volume por (peça, tag, ordem): aqui basta uma caixa por grupo de 24 faces vizinhas
  const caixas = []; for (let i = 0; i < tris.length; i += 12) { const g = tris.slice(i, i + 12), b = new T.Box3(); g.forEach((t) => t.forEach((v) => b.expandByPoint(v.p))); caixas.push({ g, b }); }
  const dirs = []; for (let i = 0; i < 40; i++) { const y = 1 - (i + 0.5) / 20, r = Math.sqrt(1 - y * y), a = i * 2.39996; dirs.push(V(Math.cos(a) * r, y, Math.sin(a) * r)); }
  const ALC = 0.2, raio = new T.Ray(), hit = V(), cache = vol;
  for (const t of tris) {
    const n = t[1].p.clone().sub(t[0].p).cross(t[2].p.clone().sub(t[0].p)).normalize(), m = t[0].p.clone().add(t[1].p).add(t[2].p).divideScalar(3);
    for (let i = 0; i < 3; i++) {
      const v = t[i], k = [Math.abs(v.p.x - 0.01), v.p.y, v.p.z, Math.abs(n.x), n.y, n.z].map((q) => Math.round(q * 400)).join();
      if (!cache.has(k)) {
        const o = v.p.clone().lerp(m, 0.12).addScaledVector(n, 0.003), perto = new T.Box3(o.clone().subScalar(ALC), o.clone().addScalar(ALC)), alvo = caixas.filter((c) => c.b.intersectsBox(perto)).flatMap((c) => c.g);
        let s = 0, w = 0;
        for (const d of dirs) { const c = d.dot(n); if (c <= 0.05) continue; w += c; raio.set(o, d); let menor = ALC; for (const q of alvo) { if (raio.intersectTriangle(q[0].p, q[1].p, q[2].p, false, hit)) menor = Math.min(menor, hit.distanceTo(o)); } s += c * (1 - menor / ALC); }
        cache.set(k, 1 - 0.68 * Math.min(1, s / w * 1.25));
      }
      t[i] = { ...v, ao: cache.get(k) };
    }
  }
}

/** PNG 64×64 em tons de cinza: miolo um pouco mais escuro, borda clara (as linhas das arestas). */
export async function texturaArestas() {
  const { deflateSync, crc32 } = await import('node:zlib'), N = 64, raw = Buffer.alloc(N * (N + 1));
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const d = Math.min(x, y, N - 1 - x, N - 1 - y); raw[y * (N + 1) + x + 1] = d < 1 ? 255 : d < 2 ? 248 : 234; }
  const parte = (t, d) => { const c = Buffer.concat([Buffer.from(t), d]), l = Buffer.alloc(4), f = Buffer.alloc(4); l.writeUInt32BE(d.length); f.writeUInt32BE(crc32(c)); return Buffer.concat([l, c, f]); };
  const ih = Buffer.alloc(13); ih.writeUInt32BE(N, 0); ih.writeUInt32BE(N, 4); ih[8] = 8;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), parte('IHDR', ih), parte('IDAT', deflateSync(raw)), parte('IEND', Buffer.alloc(0))]);
}

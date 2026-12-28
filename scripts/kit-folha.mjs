// Ferramentas para esculpir um corpo em cima de uma folha de três vistas (frente, lado esquerdo e costas) e projetar a pintura da folha na malha.
// Coordenadas em pixels da folha (2000 px de largura): [d, y, p]. d = distância até o eixo do corpo na frente (negativo = lado direito dele), y = altura, p = coluna na vista de lado (menor = mais à frente).
// Usado por corpo-espantalho.mjs e corpo-gato.mjs.
import * as T from 'three';
import { V, porDedos, criarKit, criarPose } from './kit-blocos.mjs';

export const GRAU = Math.PI / 180, lerp = T.MathUtils.lerp, sm = (x, a, b) => { const t = T.MathUtils.clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
export const sorteio = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647;

/** Juntas na pose da folha e na pose T, giro de cada osso entre as duas e os ossos a mais. `extras`: nome → [ponto, osso pai, osso de que herda o giro]. `SOLA`: quantos graus o bico do pé aponta para baixo na folha. */
export function criarEsqueleto({ ESC, PERFIL, CHAO, CX = 0.01, EIXO, PAR, PE = 20, SOLA = 0, DEDO, FECHA, extras, mao, meio = [], giroMao = 4, giroAnte = 4 }) {
  const fy = (y) => (CHAO - y) / ESC, pz = (p) => (PERFIL - p) / ESC, dq = ([d, y, p]) => V(d / ESC, fy(y), pz(p));
  const S = Object.fromEntries([...Object.entries(EIXO), ...Object.entries(PAR).flatMap(([n, [d, y, p]]) => [['Left' + n, [d, y, p]], ['Right' + n, [-d, y, p]]])].map(([n, p]) => [n, dq(p)])), entre = (a, b) => S[b].clone().sub(S[a]);
  /** Giro que leva o braço da pose T para a direção `d`, com as costas da mão viradas para fora e `giro` graus para a frente. `l` = 1 esquerdo, −1 direito. */
  const giroBraco = (d, giro, l) => { const x = d.clone().normalize().multiplyScalar(l), y = V(l * Math.cos(giro * GRAU), 0, Math.sin(giro * GRAU)); y.addScaledVector(x, -y.dot(x)).normalize(); return new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(x, y, x.clone().cross(y))); };
  /** Giro que leva a perna (−y na pose T) para `d`, com a ponta do pé `giro` graus para fora. */
  const giroPerna = (d, giro, l) => { const y = d.clone().normalize().negate(), z = V(l * Math.sin(giro * GRAU), 0, Math.cos(giro * GRAU)); z.addScaledVector(y, -z.dot(y)).normalize(); return new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(y.clone().cross(z), y, z)); };
  const GIRO = Object.fromEntries([['Left', 1], ['Right', -1]].flatMap(([s, l]) => Object.entries({
    Arm: giroBraco(entre(s + 'Arm', s + 'ForeArm'), 0, l), ForeArm: giroBraco(entre(s + 'ForeArm', s + 'Hand'), giroAnte, l), Hand: giroBraco(V(l * mao[0], mao[1], mao[2]), giroMao, l),
    UpLeg: giroPerna(entre(s + 'UpLeg', s + 'Leg'), 6, l), Leg: giroPerna(entre(s + 'Leg', s + 'Foot'), 12, l), Foot: giroPerna(V(0, -Math.cos(SOLA * GRAU), -Math.sin(SOLA * GRAU)), PE, l),
  }).map(([n, g]) => [s + n, g])));
  for (const s of ['Left', 'Right']) for (const n of meio) GIRO[s + n] = new T.Quaternion().slerp(GIRO[s + 'Arm'], 0.5); // peças do ombro: giram metade do que o braço gira (no jogo também: boneco.js)
  const DE = (s) => DEDO.Left ? DEDO[s] : DEDO, FE = (s) => FECHA.Left ? FECHA[s] : FECHA; // mãos diferentes: { Left, Right }, as duas com d positivo
  const coxa = entre('LeftUpLeg', 'LeftLeg').length(), canela = entre('LeftLeg', 'LeftFoot').length(), ERGUE = coxa + canela - (S.LeftUpLeg.y - S.LeftFoot.y);
  const TP = Object.fromEntries(Object.entries(S).map(([n, p]) => [n, p.clone().add(V(0, ERGUE, 0))]));
  for (const [s, l] of [['Left', 1], ['Right', -1]]) {
    TP[s + 'ForeArm'] = TP[s + 'Arm'].clone().add(V(l * entre(s + 'Arm', s + 'ForeArm').length(), 0, 0)); TP[s + 'Hand'] = TP[s + 'ForeArm'].clone().add(V(l * entre(s + 'ForeArm', s + 'Hand').length(), 0, 0));
    TP[s + 'Leg'] = TP[s + 'UpLeg'].clone().add(V(0, -coxa, 0)); TP[s + 'Foot'] = TP[s + 'Leg'].clone().add(V(0, -canela, 0));
    TP[s + 'ToeBase'] = TP[s + 'Foot'].clone().add(V(0, 0.02 - TP[s + 'Foot'].y, 0.24)); TP[s + 'Toe_End'] = TP[s + 'ToeBase'].clone().add(V(0, 0, 0.18));
  }
  const deMao = (s, p) => p.clone().sub(S[s + 'Hand']).applyQuaternion(GIRO[s + 'Hand'].clone().invert()).add(TP[s + 'Hand']);
  /** Pose da folha para o jogo: rotação de cada osso em relação ao pai, nos eixos do personagem. */
  const POSE = Object.fromEntries([...Object.keys(EIXO).filter((n) => n !== 'HeadTop_End'), 'LeftShoulder', 'RightShoulder', 'LeftToeBase', 'RightToeBase', ...['Left', 'Right'].flatMap((s) => Object.keys(DE(s)).flatMap((n) => [1, 2, 3].map((i) => s + 'Hand' + n + i)))].map((n) => [n, [0, 0, 0, 1]]));
  for (const s of ['Left', 'Right']) for (const [n, pai] of [['Arm'], ['ForeArm', 'Arm'], ['Hand', 'ForeArm'], ['UpLeg'], ['Leg', 'UpLeg'], ['Foot', 'Leg']]) POSE[s + n] = (pai ? GIRO[s + pai].clone().invert() : new T.Quaternion()).multiply(GIRO[s + n]).toArray();
  /** De que osso cada osso herda o giro da pose da folha. */
  const base = (n) => { if (extras[n]) return extras[n][2] || null; if (GIRO[n]) return n; const l = /^(Left|Right)/.exec(n)?.[0]; return l && /Hand/.test(n) ? l + 'Hand' : l && /Toe/.test(n) ? l + 'Foot' : null; };
  const pivo = (k) => { for (const n of meio) if (k.endsWith(n)) return k.replace(n, 'Arm'); return k; };
  const paraT = (n, p) => { const k = base(n); return k ? p.clone().sub(S[pivo(k)]).applyQuaternion(GIRO[k].clone().invert()).add(TP[pivo(k)]) : p.clone().add(V(0, ERGUE, 0)); };
  /** Põe as juntas do esqueleto Mixamo nas proporções dele e cria os ossos a mais. As rotações da animação não mudam. */
  function ajustarOssos(root, doc, skin) {
    const no = (n) => root.listNodes().find((k) => k.getName() === 'mixamorig:' + n || k.getName() === n), hips = no('Hips').getTranslation();
    const poe = (n) => { const k = no(n); if (k) k.setTranslation(TP[n].clone().add(V(CX, 0, 0)).applyMatrix4(new T.Matrix4().fromArray(k.getParentNode().getWorldMatrix()).invert()).toArray()); };
    Object.keys(EIXO).forEach(poe); for (const s of ['Left', 'Right']) for (const n of ['Shoulder', 'Arm', 'ForeArm', 'Hand', 'UpLeg', 'Leg', 'Foot', 'ToeBase', 'Toe_End']) poe(s + n);
    const novo = no('Hips').getTranslation();
    for (const a of root.listAnimations()) for (const c of a.listChannels()) if (c.getTargetPath() === 'translation' && /Hips/.test(c.getTargetNode().getName())) {
      const o = c.getSampler().getOutput(), v = o.getArray().slice(); for (let i = 0; i < v.length; i++) v[i] += novo[i % 3] - hips[i % 3]; o.setArray(v);
    }
    porDedos(root, Object.fromEntries([['Left', 1], ['Right', -1]].flatMap(([s, l]) => Object.entries(DE(s)).map(([n, pts]) => {
      const pontos = pts.map(([d, y, p]) => deMao(s, dq([l * d, y, p])).add(V(CX, 0, 0))), a = pontos[1].clone().sub(pontos[0]), b = pontos[2].clone().sub(pontos[1]), eixo = a.cross(b).normalize(); // cada dedo dobra em volta do eixo em que já está dobrado
      return [`${s}Hand${n}`, { pontos, fecha: FE(s)[n], eixo }];
    }))));
    const cria = (n, pai, p) => { const P = no(pai), m = new T.Matrix4().fromArray(P.getWorldMatrix()).invert().multiply(new T.Matrix4().makeTranslation(p.x + CX, p.y, p.z)), t = V(), g = new T.Quaternion(); m.decompose(t, g, V()); const o = doc.createNode(n).setTranslation(t.toArray()).setRotation(g.toArray()); P.addChild(o); skin.addJoint(o); };
    for (const [n, [c, pai]] of Object.entries(extras)) cria(n, pai, paraT(n, dq(c)));
  }
  /** Pose da folha para desenhar: leva pontos entre a pose T e a da folha. */
  const poseFolha = (J) => criarPose(new Map(Object.entries(J).map(([n, i]) => { const k = base(n), m = (p) => p.clone().add(V(CX, 0, 0)); return [i, k ? new T.Matrix4().makeTranslation(...m(S[pivo(k)]).toArray()).multiply(new T.Matrix4().makeRotationFromQuaternion(GIRO[k])).multiply(new T.Matrix4().makeTranslation(...m(TP[pivo(k)]).negate().toArray())) : new T.Matrix4().makeTranslation(0, -ERGUE, 0)]; })));
  return { fy, pz, dq, S, TP, GIRO, POSE, ERGUE, base, pivo, paraT, ajustarOssos, poseFolha };
}

/** Pincéis em pixels da folha. `pose`: a pose da folha (criarPose) ou null para desenhar direto. `COLUNA`: [[y, osso], …] de baixo para cima. */
export function criarPinceis({ J, CX, troca, ESC, PERFIL, CHAO, pose, COLUNA }) {
  const fy = (y) => (CHAO - y) / ESC, dq = ([d, y, p]) => V(d / ESC, fy(y), (PERFIL - p) / ESC), kit = criarKit({ J, CX, troca, COLUNA: [...COLUNA.map(([y, n]) => [fy(y), n]), [9, COLUNA.at(-1)[1]]] }), { tris, estado, OITO, loft, rocha, malha } = kit;
  if (pose) estado.folha = pose.abre;
  const px = (p) => [(p.x - CX) * ESC, CHAO - p.y * ESC, PERFIL - p.z * ESC];
  /** Cor do que não é pintado pela folha: [calor, matéria (0 estopa, 0,5 madeira, 1 palha), tom, quanto esquenta]. */
  const tinta = (materia = 0, tom = 0.5, calor = 0, brasa = 0) => { estado.mix = () => [calor, materia, tom, brasa]; }; tinta();
  /** Tudo o que `f` desenha pertence à parte `nome` da pintura. `lados`: a parte existe dos dois lados, com E ou D no fim do nome. */
  const nova = (nome, f, { lados = false } = {}) => { const n = tris.length; f(); for (let i = n; i < tris.length; i++) { const t = tris[i]; if (t.parte !== undefined) continue; t.parte = nome && lados ? nome + (t[0].p.x + t[1].p.x + t[2].p.x > 3 * CX ? 'E' : 'D') : nome; } };
  const pesos = (o) => new Map(Object.entries(o).filter(([, x]) => x > 0.004).map(([n, x]) => { if (J[n] === undefined) throw new Error('osso ' + n); return [J[n], x]; }));
  const lado = (x) => (x > 0 ? 'Left' : 'Right'), so = { par: false }, par = { par: true }, D = (l) => l.map((k) => (k.w ? Object.assign(dq(k), { w: k.w }) : dq(k))), esp = ([d, y, p]) => [-d, y, p], esps = (l) => l.flatMap((k) => (k[0] ? [k, esp(k)] : [k]));
  /** Pesos fixos: 'Osso:.6 *Outro:.4', com * no lugar de Left ou Right. */
  const pw = (t) => { const l = t.split(' ').map((q) => { const [n, x = 1] = q.split(':'); return [n, +x]; }); return (p) => { const s = lado(px(p)[0]); return pesos(Object.fromEntries(l.map(([n, x]) => [n.replace('*', s), x]))); }; };
  /** Pesos que mudam com a altura: [[y, osso, passagem], …] de cima para baixo. */
  const porAltura = (...l) => (p) => { const [x, y] = px(p), s = lado(x), o = {}; let resto = 1; for (let i = 0; i < l.length; i++) { const k = i + 1 < l.length ? sm(y, l[i + 1][0] - (l[i + 1][2] || 16), l[i + 1][0] + (l[i + 1][2] || 16)) : 0, n = l[i][1].replace('*', s); o[n] = (o[n] || 0) + resto * (1 - k); resto *= k; } return pesos(o); };
  /** Peso do tronco pela altura. */
  const coluna = (p) => { const y = px(p)[1], l = COLUNA; for (let i = 0; i + 1 < l.length; i++) if (y > l[i + 1][0]) { const k = T.MathUtils.clamp((l[i][0] - y) / (l[i][0] - l[i + 1][0]), 0, 1); return pesos({ [l[i][1]]: 1 - k, [l[i + 1][1]]: k }); } return pesos({ [l.at(-1)[1]]: 1 }); };
  const casco = (peca, tag, l, w, o = so) => rocha(peca, tag, D(l), w, o), bloco = (peca, tag, P, faces, w, o) => malha(peca, tag, Object.fromEntries(Object.entries(P).map(([n, k]) => [n, dq(k)])), faces, w, { ...so, ...o });
  /** Bloco face a face com a outra metade espelhada na mesma peça: os nomes com d = 0 são do eixo. */
  const dupla = (peca, tag, P, faces, w, o = {}) => {
    if (Object.values(P).every(([d]) => d)) return malha(peca, tag, Object.fromEntries(Object.entries(P).map(([n, k]) => [n, dq(k)])), faces, w, { par: true, ...o }); // nada no eixo: duas peças
    const Q = {}; for (const [n, k] of Object.entries(P)) { Q[n] = dq(k); if (k[0]) Q[n + '~'] = dq(esp(k)); }
    malha(peca, tag, Q, [...faces, ...faces.map((f) => f.split(' ').map((n) => (/^[+@-]/.test(n) || !P[n][0] ? n : n + '~')).join(' ')).filter((f, i) => f !== faces[i])], w, { par: false, ...o });
  };
  /** Anel fechado a partir da metade esquerda, [d, p] da frente para as costas; `dy` inclina o anel. */
  const anel = (y, l, w, dy = () => 0) => { const m = [...l, ...l.slice().reverse().filter(([d]) => d).map(([d, p]) => [-d, p])]; return [m.map(([d, p]) => dq([d, y + dy(d, p), p])), w]; };
  /** Anel de oito lados: centro (d, y, p), meia largura `a` e meia profundidade `b`. */
  const oito = (d, y, p, a, b, w, { c = 0.5, dy = () => 0 } = {}) => [OITO(c).map(([u, v]) => dq([d + u * a, y + dy(u, v), p - v * b])), w];
  const roda = (n, g = 0) => Array.from({ length: n }, (_, i) => { const a = (i + g) / n * 2 * Math.PI; return [Math.sin(a), Math.cos(a)]; });
  /** Tubo por uma lista [d, y, p, raio de lado, raio de cima, pesos], com `cima` apontando para as costas dele. */
  const SEIS = [[1, -0.42], [0.96, 0.42], [0, 1], [-0.96, 0.42], [-1, -0.42], [0, -0.95]];
  const tubo = (peca, tag, l, cima, o = so, perfil = SEIS) => { const c = l.map((k) => dq(k)); loft(peca, tag, l.map(([, , , ra, rb, w], i) => { const t = c[Math.min(i + 1, c.length - 1)].clone().sub(c[Math.max(i - 1, 0)]).normalize(), U = cima.clone().cross(t).normalize(), W = t.clone().cross(U); return [perfil.map(([a, b]) => c[i].clone().addScaledVector(U, a * ra / ESC).addScaledVector(W, b * rb / ESC)), w || o.w]; }), o); };
  /** Une dois anéis fechados com números diferentes de pontos: faixas de triângulos na ordem do ângulo. Devolve as faces por nome. */
  const coroa = (A, B) => { const L = [], n = A.length, m = B.length; let i = 0, k = 0; while (i < n || k < m) { const a = A[i % n], b = B[k % m]; if (k >= m || (i < n && (i + 1) / n <= (k + 1) / m)) { L.push(`${a} ${A[(i + 1) % n]} ${b}`); i++; } else { L.push(`${a} ${B[(k + 1) % m]} ${b}`); k++; } } return L; };

  /** Corda torcida por um caminho de pontos [d, y, p]. A torção vem do pedaço `corda` da pintura, repetido ao longo dela. */
  function corda(peca, caminho, w, { r = 5.4, fecha = false, dupla: d2 = false, tag = 'corda', passo = 21, lados = 6 } = {}) {
    const c = new T.CatmullRomCurve3(caminho.map((k) => dq(k)), fecha, 'centripetal'), n = Math.max(2, Math.round(c.getLength() * ESC / passo)), P = c.getSpacedPoints(n), Q = []; let U = null;
    for (let i = 0; i <= n; i++) {
      const o = fecha && i === n ? P[0] : P[i], a = fecha ? P[(i + n - 1) % n] : P[Math.max(0, i - 1)], b = fecha ? P[(i + 1) % n] : P[Math.min(n, i + 1)], t = b.clone().sub(a).normalize();
      U = U ? U.addScaledVector(t, -U.dot(t)).normalize() : (Math.abs(t.y) > 0.9 ? V(1, 0, 0) : V(0, 1, 0)).addScaledVector(t, -(Math.abs(t.y) > 0.9 ? t.x : t.y)).normalize(); const W = t.clone().cross(U), g = !fecha && (i === 0 || i === n) ? 0.8 : 1;
      Q.push(Array.from({ length: lados }, (_, k) => { const e = k / lados * 2 * Math.PI; return o.clone().addScaledVector(U, Math.sin(e) * r * g / ESC).addScaledVector(W, Math.cos(e) * r * g / ESC); }));
    }
    const n0 = tris.length; loft(peca, tag, Q.map((l) => [l, w]), { par: d2, cinta: false });
    // cada trecho cobre um quinto do ladrilho; as pontas ficam com a cor do meio dele. As faces saem do loft em ordem: 2 por lado, trecho a trecho, e depois as duas tampas
    const de = 2 * lados, volta = de * n + de; for (let i = n0; i < tris.length; i++) { const t = tris[i], s = Math.floor(((i - n0) % volta) / de); t.parte = 'corda'; t.forEach((v, k) => { t[k] = { ...v, ladrilho: s < n ? ['corda', (s % 5 + v.uv[1]) / 5, 0.5 + 0.44 * Math.sin(v.u / lados * 2 * Math.PI)] : ['corda', 0.5, 0.5] }; }); }
  }
  /** Lâmina em ponta (palha, lasca, espinho): pirâmide de três lados da raiz `a` à ponta `b`, com `l` de meia largura e `g` de grossura. `n`: o lado de fora dela. */
  function mecha(peca, tag, a, b, l, g, n, w, o = so, barriga = 0.3) {
    const A = dq(a), B = dq(b), t = B.clone().sub(A).normalize(), N = n.clone().addScaledVector(t, -n.dot(t)).normalize(), S = t.clone().cross(N), M = A.clone().lerp(B, barriga);
    const P = { a: A.clone().addScaledVector(S, l * 0.6 / ESC), b: A.clone().addScaledVector(S, -l * 0.6 / ESC), c: M.clone().addScaledVector(S, l / ESC), d: M.clone().addScaledVector(S, -l / ESC), e: M.clone().addScaledVector(N, g / ESC), f: A.clone().addScaledVector(N, g * 0.5 / ESC), t: B };
    malha(peca, tag, P, ['a c e f +.05', 'f e d b -.05', 'c t e +.05', 'e t d -.05', 'a b d c', 'c d t', 'a f b'], w, o);
  }
  /** Tufo de palha: uma lâmina por item [raiz, ponta], com largura, tom e torção sorteados. */
  function tufo(peca, l, w, { fora, semente = 5, larg = [2.6, 4.2], tom = [0.42, 0.66], materia = [0.86, 1], tag = 'palha', o = so }) { const R = sorteio(semente), era = estado.mix; for (const [a, b] of l) { const x = lerp(...larg, R()), k = lerp(...tom, R()), m = lerp(...materia, R()); estado.mix = () => [0, m, k, 0]; mecha(peca, tag, a, b, x, x * 0.8, fora(a, b), w, o); } estado.mix = era; }
  /** Pano recortado: contorno [u, y] cortado em faixas de altura e colunas, para dobrar; `em(u, y)` dá o ponto [d, y, p]. `furos`: rasgos, cada um dentro de uma célula. */
  function pano(peca, tag, contorno, faixas, em, w, { furos = [], cols = [], esp: g = 3, o = so, fora = null } = {}) {
    const corta = (l, y0, acima) => { const s = []; l.forEach((a, i) => { const b = l[(i + 1) % l.length], da = acima ? y0 - a[1] : a[1] - y0, db = acima ? y0 - b[1] : b[1] - y0; if (da >= 0) s.push(a); if (da * db < 0) { const t = da / (da - db); s.push([a[0] + (b[0] - a[0]) * t, y0]); } }); return s; };
    const nome = ([u, y]) => u.toFixed(3) + '_' + y.toFixed(3), pts = new Map(), arestas = new Map(), tri = [], colunas = [-1e3, ...cols, 1e3], vira = (l) => l.map(([a, b]) => [b, a]);
    for (let i = 0; i + 1 < faixas.length; i++) for (let c = 0; c + 1 < colunas.length; c++) {
      let l = corta(corta(contorno, faixas[i + 1], true), faixas[i], false); l = vira(corta(corta(vira(l), colunas[c + 1], true), colunas[c], false)); if (l.length < 3) continue;
      const limpa = l.filter((a, k) => nome(a) !== nome(l[(k + 1) % l.length])), buracos = furos.filter((f) => f.every(([u, y]) => y > faixas[i] && y < faixas[i + 1] && u > colunas[c] && u < colunas[c + 1])), v = (q) => q.map(([u, y]) => new T.Vector2(u, y)), todos = [...limpa, ...buracos.flat()]; if (limpa.length < 3) continue;
      for (const f of T.ShapeUtils.triangulateShape(v(limpa), buracos.map(v))) { const q = f.map((k) => todos[k]); const ar = (q[1][0] - q[0][0]) * (q[2][1] - q[0][1]) - (q[2][0] - q[0][0]) * (q[1][1] - q[0][1]); if (Math.abs(ar) < 1e-3) continue; tri.push(ar > 0 ? q : [q[0], q[2], q[1]]); }
    }
    for (const t of tri) for (const q of t) pts.set(nome(q), q);
    // vértices que caem no meio de uma aresta da célula vizinha: a aresta é partida ali, para não abrir fresta
    const lista = [...pts.values()], parte = (t) => { for (let k = 0; k < 3; k++) { const a = t[k], b = t[(k + 1) % 3], c = t[(k + 2) % 3], e = Math.abs(a[1] - b[1]) < 1e-6 ? 0 : Math.abs(a[0] - b[0]) < 1e-6 ? 1 : -1; if (e < 0) continue; const m = lista.find((q) => Math.abs(q[1 - e] - a[1 - e]) < 1e-6 && (q[e] - a[e]) * (q[e] - b[e]) < -1e-6); if (m) return [...parte([a, m, c]), ...parte([m, b, c])]; } return [t]; };
    const T2 = tri.flatMap(parte), N = new Map(), P3 = (q) => dq(em(q[0], q[1])); for (const t of T2) { const [a, b, c] = t.map(P3), n = b.clone().sub(a).cross(c.clone().sub(a)); for (const q of t) N.set(nome(q), (N.get(nome(q)) || V()).add(n)); }
    let s = 1; { const m = V(); for (const n of N.values()) m.add(n); const f = fora ? V(...fora) : P3(lista[0]).setY(0); if (m.dot(f) < 0) s = -1; }
    const Q = {}, L = []; for (const [n, q] of pts) { const a = P3(q), k = N.get(n).clone().normalize().multiplyScalar(s * g / 2 / ESC); Q['a' + n] = a.clone().add(k); Q['b' + n] = a.clone().sub(k); }
    for (const t of T2) { const k = t.map(nome); L.push(k.map((n) => 'a' + n).join(' '), k.map((n) => 'b' + n).join(' ')); k.forEach((n, i) => { const m = k[(i + 1) % 3], c = n < m ? n + ' ' + m : m + ' ' + n; arestas.set(c, (arestas.get(c) || 0) + 1); }); }
    for (const [c, n] of arestas) if (n === 1) { const [a, b] = c.split(' '); L.push(`a${a} a${b} b${b} b${a}`); }
    malha(peca, tag, Q, L, w, o);
  }
  return { ...kit, px, dq, D, tinta, nova, pesos, lado, so, par, esp, esps, pw, porAltura, coluna, casco, bloco, dupla, anel, oito, roda, SEIS, tubo, coroa, corda, mecha, tufo, pano };
}

/** Dá a cada vértice o ponto da pintura visto de frente (ou de costas) e o visto de lado, com o peso de cada um pela direção da pele.
 *  `folha`: { tamanho, pecas: { parte: { vista: [x0, y0, escala, u, v, largura, altura] } } }. `vistas(vista, parte)`: [x, y, p] → coluna e linha naquela vista. `so_`: partes que usam uma vista só, por face. */
export function vestir(tris, { pose, folha, vistas, ESC, PERFIL, CHAO, CX = 0.01, escolhe = null, limiar = null, sombra = null, lados = null, semRisco = null }) {
  if (pose) pose.marca(tris); else for (const t of tris) t.forEach((v, i) => { t[i] = { ...v, f: v.p }; });
  const [W, H] = folha.tamanho, soma = new Map(), k = (t, v) => `${t.vol}|${Math.round(v.f.x * 4e3)},${Math.round(v.f.y * 4e3)},${Math.round(v.f.z * 4e3)}`;
  for (const t of tris) { t.nF = t[1].f.clone().sub(t[0].f).cross(t[2].f.clone().sub(t[0].f)); for (const v of t) { const c = k(t, v); if (!soma.has(c)) soma.set(c, []); soma.get(c).push(t.nF); } }
  const pele = (t, v) => soma.get(k(t, v)).reduce((s, n) => (n.dot(t.nF) > -0.1 * n.length() * t.nF.length() ? s.add(n) : s), V()).normalize(); // só as faces do mesmo lado: numa lâmina fina, a de trás não puxa a da frente
  const vai = (pecas, n, [X, Y]) => { const [x0, y0, e, u0, v0, w, h] = pecas[n]; return [(u0 + T.MathUtils.clamp((X - x0) * e, 1, w - 1)) / W, (v0 + T.MathUtils.clamp((Y - y0) * e, 1, h - 1)) / H]; };
  const nada = { folha: [0, 0, 0, 0], folhaK: [0, 0] };
  // numa face pintada, o tom do vértice só escurece ou clareia a pintura (0,5 = como na folha)
  for (const t of tris) {
    if (t.parte && (t[0].ladrilho || folha.pecas[t.parte])) t.forEach((v, i) => { const m = v.mix || [0, 0, 0.5, 0], e = sombra?.(t.parte, [(v.f.x - CX) * ESC, CHAO - v.f.y * ESC, PERFIL - v.f.z * ESC], t.nF) || [0, 0.5]; t[i] = { ...v, mix: [e[0], m[1], e[1], m[3]] }; });
    if (t[0].ladrilho) { t.forEach((v, i) => { const [n, a, b] = v.ladrilho, L = folha.pecas[n].F, f = [(L[3] + 1 + a * (L[5] - 2)) / W, (L[4] + b * L[6]) / H]; t[i] = { ...v, folha: [...f, ...f], folhaK: [0, 1] }; }); continue; }
    const P = t.parte, proprio = P && folha.pecas[P]; if (!proprio) { t.forEach((v, i) => { t[i] = { ...v, ...nada }; }); continue; }
    const L2 = limiar?.(P) || [0.47, 0.6], irmao = folha.pecas[P.replace(/D$/, 'E')] || proprio, m = t.reduce((s, v) => s.add(pele(t, v)), V()), unica = escolhe?.(P, t.nF.clone().normalize(), t), frente = proprio.T && (m.z < 0 || !proprio.F) ? 'T' : 'F';
    if (unica === null) { t.forEach((v, i) => { t[i] = { ...v, ...nada }; }); continue; }
    t.forEach((v, i) => {
      const q3 = [(v.f.x - CX) * ESC, CHAO - v.f.y * ESC, PERFIL - v.f.z * ESC]; if (unica) { const c = v.pinta?.[unica[1]], f = vai(folha.pecas[unica[0]], unica[1], unica[2] ? unica[2](q3) : vistas(unica[1], unica[0])(c ? [(c.x - CX) * ESC, CHAO - c.y * ESC, PERFIL - c.z * ESC] : q3)); t[i] = { ...v, folha: [...f, ...f], folhaK: [0, 1] }; return; }
      const px_ = (c) => (c ? [(c.x - CX) * ESC, CHAO - c.y * ESC, PERFIL - c.z * ESC] : q3), n = pele(t, v), a = Math.abs(n.x), b = Math.abs(n.z), tem = proprio[frente], f = vai(tem ? proprio : irmao, tem ? frente : 'E', vistas(tem ? frente : 'E', P)(px_(v.pinta?.[tem ? frente : 'E']))); let l = f, q = 0;
      if (irmao.E) { l = vai(irmao, 'E', vistas('E', P)(px_(v.pinta?.E))); q = 1; }
      t[i] = { ...v, folha: [...f, ...l], folhaK: [q * (frente === 'F' && lados?.(P, q3) !== undefined ? lados(P, q3) : sm(a / (a + b + 1e-6), ...L2)), /^(rosto|queixo)$/.test(P) || semRisco?.(P, q3) ? 0.98 : 1] };
    });
  }
}

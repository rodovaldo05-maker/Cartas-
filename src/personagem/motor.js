// Motor de animação. Uma pose não guarda ângulos de juntas: guarda onde ficam a bacia, os pés, as mãos e os cotovelos,
// em medidas do próprio corpo (comprimento da perna e do braço). Cada corpo resolve as juntas com o esqueleto dele, então
// cotovelo e joelho só dobram para o lado certo, o pé plantado não escorrega e o punho chega aonde a pose manda.
//
// Eixos do personagem: +x é a esquerda dele, +y é para cima, +z é a frente. Ângulos em graus.
import * as T from 'three';

const RAD = Math.PI / 180, limita = T.MathUtils.clamp, mistura = T.MathUtils.lerp, suave = (x) => { x = limita(x, 0, 1); return x * x * (3 - 2 * x); };
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), X = V(1), Y = V(0, 1), Z = V(0, 0, 1);

// ---------- canais ----------
// Corpo: bacia (posição e giro), tronco em relação à bacia, cabeça (`olho` = quanto ela encara o alvo; hi, hg e ht somam por cima).
// Mão: direção a partir do ombro (az: 0 frente, + para fora; el: + para cima), r = quanto do braço está esticado, c = cotovelo (0 embaixo, 90 para fora),
//      g = giro do antebraço (0 punho em pé, 90 palma para baixo), p = mão tombada de lado, d = dobra do punho (+ para a palma: gancho; − para o dorso: a palma encara o rival), f = 1 acompanha o tronco, m = 1 mão fechada, s = ombro erguido; w, cx, cz = palma no chão.
// Pé:  x (0 = embaixo do quadril, + para fora), z e y no chão; a = ponta para fora, p = calcanhar erguido, j = joelho para fora;
//      w = 1 perna no ar, com az, el, r a partir do quadril e pt = ponta do pé esticada; t = dedos do pé erguidos (bate com a bola do pé, não com os dedos).
// Haste (só para quem luta com arma comprida: a lança vai na mão esquerda, a katana na direita; `outra` é a mão que sobra): la, le = para onde a ponta aponta (azimute: 0 frente, + para a esquerda dele; elevação: + para cima), lg = giro da lâmina,
//      lp = quanto a haste escorrega para a frente na mão, lw = 1 a pose manda no rumo (0: a haste segue o punho), lR = 1 a outra mão também segura, a `ld` metros da principal (+ para o lado do cabo). Na katana, lg = 0 deixa o corte para baixo e 90 para a esquerda dele; em movimento, o corte vira sozinho para onde a lâmina vai.
// Bainha (só na katana): ls = 1 a katana fica guardada e a mão da arma está livre; lb = 1 a mão segura o cabo com a lâmina na bainha, puxada `lx` metros; lt = 1 a lâmina corre pela boca da bainha (saque e guarda);
//      lo = 1 a outra mão segura a boca da bainha; lv = quanto a ponta da bainha sobe, em graus.
const MAO = ['az', 'el', 'r', 'c', 'g', 'p', 'd', 'f', 'm', 's', 'w', 'cx', 'cz'], PE = ['x', 'z', 'y', 'a', 'p', 'j', 'w', 'az', 'el', 'r', 'pt', 't'], HASTE = ['la', 'le', 'lg', 'lp', 'lw', 'lR', 'ld', 'lb', 'lx', 'ls', 'lt', 'lo', 'lv'];
export const CANAIS = ['qx', 'qy', 'qz', 'qi', 'qg', 'qt', 'ti', 'tg', 'tt', 'hi', 'hg', 'ht', 'olho', ...['L', 'R'].flatMap((l) => MAO.map((k) => l + k)), ...HASTE, ...['E', 'D'].flatMap((l) => PE.map((k) => l + k))];
export const I = Object.fromEntries(CANAIS.map((n, i) => [n, i])), N = CANAIS.length;
const GRUPO = CANAIS.map((n) => (n[0] === 'q' ? 'quadril' : /^t/.test(n) ? 'tronco' : /^h|olho/.test(n) ? 'cabeca' : /^[Ll]/.test(n) ? 'Left' : n[0] === 'R' ? 'Right' : 'pes')), VOLTA = I.la; // a haste anda junto com a mão esquerda; o azimute dela dá a volta
const BAIXO = CANAIS.map((n) => /^(q|E|D)/.test(n)); // canais das pernas e da bacia

/** Pose escrita à mão → canais. Só entra o que foi dito; o resto vem da pose de base.
 *  q: [x, altura, z] · qr, t, c: [inclina à frente, gira p/ esquerda, tomba] · olho: 0 a 1
 *  L, R: [az, el, r, cotovelo, giro, tomba a mão, dobra do punho] ou { chao: [x, z], c } · pE, pD: [x, z, ponta p/ fora, calcanhar, joelho p/ fora, altura] ou { ar: [az, el, r], ponta, j, dedos }
 *  lan: [azimute, elevação, giro da lâmina, deslize] da ponta da lança, ou null (segue o punho) · R (ou L, na katana): { haste: distância, c }: a outra mão segura a haste também; { boca: 1, c }: segura a boca da bainha. A mão da katana: { cabo: quanto puxou, c }. `bainha: 1`: guardada, mão livre; `enfia: 1`: a lâmina corre pela boca; `saya`: inclina a bainha. `principal`: a mão da arma
 *  mL, mR: mão fechada (0 a 1) · dL, dR: forma dos dedos, uma das de ./maos.js (manda mais que mL, mR; null volta a eles) · fL, fR: a mão acompanha o tronco (0 a 1) · sL, sR: ombro erguido */
export function pose(o, principal = 'L') {
  const c = {}, poe = (nomes, v, pre = '') => v && nomes.forEach((n, i) => { if (v[i] !== undefined) c[pre + n] = v[i]; });
  poe(['qx', 'qy', 'qz'], o.q); poe(['qi', 'qg', 'qt'], o.qr); poe(['ti', 'tg', 'tt'], o.t); poe(['hi', 'hg', 'ht'], o.c); if (o.olho !== undefined) c.olho = o.olho;
  for (const l of ['L', 'R']) {
    const a = o[l]; if (Array.isArray(a)) { poe(['az', 'el', 'r', 'c', 'g', 'p', 'd'], a, l); c[l + 'w'] = 0; if (l !== principal) c.lR = c.lo = 0; else c.lb = c.ls = 0; } else if (a?.haste !== undefined) { c.lR = 1; c.lo = 0; c.ld = a.haste; if (a.c !== undefined) c[l + 'c'] = a.c; } else if (a?.boca) { c.lR = 0; c.lo = a.boca; if (a.c !== undefined) c[l + 'c'] = a.c; } else if (a?.cabo !== undefined) { c.lb = 1; c.ls = 0; c.lx = a.cabo; if (a.c !== undefined) c[l + 'c'] = a.c; } else if (a) { if (l !== principal) c.lR = 0; c[l + 'w'] = 1; c[l + 'cx'] = a.chao[0]; c[l + 'cz'] = a.chao[1]; if (a.c !== undefined) c[l + 'c'] = a.c; }
    if (o['m' + l] !== undefined) c[l + 'm'] = o['m' + l]; if (o['f' + l] !== undefined) c[l + 'f'] = o['f' + l]; if (o['s' + l] !== undefined) c[l + 's'] = o['s' + l];
    if (o['d' + l] !== undefined) c['dedos' + l] = o['d' + l]; else if (o['m' + l] !== undefined) c['dedos' + l] = null;
  }
  if (o.lan) { poe(['la', 'le', 'lg', 'lp'], o.lan); c.lw = 1; } else if (o.lan === null) c.lw = 0; if (o.lan || o.enfia !== undefined) c.lt = o.enfia || 0; if (o.bainha) { c.ls = 1; c.lb = 0; } if (o.saya !== undefined) c.lv = o.saya;
  for (const [k, l] of [['pE', 'E'], ['pD', 'D']]) {
    const a = o[k]; if (Array.isArray(a)) { poe(['x', 'z', 'a', 'p', 'j', 'y'], a, l); c[l + 'w'] = 0; if (a[5] === undefined) c[l + 'y'] = 0; if (a[3] === undefined) c[l + 'p'] = 0; }
    else if (a) { c[l + 'w'] = 1; poe(['az', 'el', 'r'], a.ar, l); c[l + 'pt'] = a.ponta ?? 20; c[l + 't'] = a.dedos || 0; if (a.j !== undefined) c[l + 'j'] = a.j; }
  }
  return c;
}
const NEUTRO = pose({ q: [0, 0.97, 0], qr: [0, 0, 0], t: [0, 0, 0], c: [0, 0, 0], olho: 1, L: [12, -78, 0.93, 20, 20, 0], R: [12, -78, 0.93, 20, 20, 0], mL: 1, mR: 1, fL: 0, fR: 0, sL: 0, sR: 0, pE: [0.02, 0, 8, 0, 4], pD: [0.02, 0, 8, 0, 4] });
for (const l of ['E', 'D']) Object.assign(NEUTRO, { [l + 'az']: 0, [l + 'el']: -60, [l + 'r']: 0.8, [l + 'pt']: 20 }); for (const l of ['L', 'R']) Object.assign(NEUTRO, { [l + 'cx']: 0.3, [l + 'cz']: 0.3 }); Object.assign(NEUTRO, { la: 0, le: 80, lg: 0, lp: 0, lw: 0, lR: 0, ld: 0.6, lb: 0, lx: 0, ls: 0, lt: 0, lo: 0, lv: 0 });
/** Canais em vetor, a partir de uma pose e da base que completa o que falta. */
export function vetor(p, base = NEUTRO) { const v = new Float32Array(N); for (let i = 0; i < N; i++) v[i] = p[CANAIS[i]] ?? base[CANAIS[i]] ?? NEUTRO[CANAIS[i]] ?? 0; return v; }

// ---------- linha do tempo ----------
/** Prepara uma ação: uma curva por canal, passando por todos os quadros-chave sem passar do ponto (cúbica monótona).
 *  Um quadro-chave marcado `seco` chega acelerando e para de uma vez: é o instante do impacto. */
export function curvas(quadros, base, guarda) {
  const ts = quadros.map((q) => q[0]), n = ts.length, brutos = quadros.map((q) => q[1]), seco = quadros.map((q) => !!q[2]), val = Array.from({ length: n }, () => new Float32Array(N));
  for (let i = 0; i < N; i++) {
    const nome = CANAIS[i], k = nome.slice(1), l = nome[0], pe = l === 'E' || l === 'D', mao = l === 'L' || l === 'R', so = pe && /^(az|el|r|pt)$/.test(k) ? 1 : pe && /^(x|z|y|a|p)$/.test(k) ? 0 : mao && /^(cx|cz)$/.test(k) ? 1 : mao && /^(az|el|r)$/.test(k) ? 0 : null;
    for (let j = 0; j < n; j++) {
      let v = brutos[j][nome];
      if (v === undefined && so !== null && (brutos[j][l + 'w'] ?? 0) !== so) { // no chão, a direção da perna no ar vem do quadro vizinho em que ela está no ar (e vice-versa)
        for (let d = 1; d < n && v === undefined; d++) for (const q of [j + d, j - d]) if (v === undefined && brutos[q] && (brutos[q][l + 'w'] ?? 0) === so) v = brutos[q][nome] ?? base[nome];
      }
      if (v === undefined && l === 'R' && /^(az|el|r|g|p|c)$/.test(k) && brutos[j].lR === 1) for (let d = 1; d < n && v === undefined; d++) for (const q of [j + d, j - d]) if (v === undefined && brutos[q]?.lR === 0) v = brutos[q][nome]; // com a mão na haste, a direção do braço vem do quadro em que ela solta
      val[j][i] = v ?? base[nome] ?? NEUTRO[nome] ?? 0;
    }
  }
  const ent = val.map(() => new Float32Array(N)), sai = val.map(() => new Float32Array(N));
  for (let i = 0; i < N; i++) for (let j = 0; j < n; j++) {
    const d0 = j ? (val[j][i] - val[j - 1][i]) / Math.max(1e-4, ts[j] - ts[j - 1]) : 0, d1 = j < n - 1 ? (val[j + 1][i] - val[j][i]) / Math.max(1e-4, ts[j + 1] - ts[j]) : 0, m = d0 * d1 > 0 ? 2 * d0 * d1 / (d0 + d1) : 0;
    ent[j][i] = seco[j] ? d0 * 1.25 : m; sai[j][i] = seco[j] ? m * 0.4 : m;
  }
  const dedos = brutos.map((q) => ['L', 'R'].map((l) => (q['dedos' + l] === undefined ? base['dedos' + l] ?? null : q['dedos' + l])));
  return { ts, val, ent, sai, n, guarda, dedos };
}
/** Forma dos dedos [esquerda, direita] em `t`: a do quadro-chave que está chegando. A mão se arma antes do golpe, como a de verdade. */
export const formaEm = (c, t) => { let j = 0; while (j < c.n - 1 && t > c.ts[j]) j++; return c.dedos[j]; };
/** Lê a curva em `t` para os canais de `grupos` (um atraso por grupo, em segundos). */
export function le(c, t, atraso, out) {
  let j = 0, ta = NaN, h = 1, x = 0, a, b, c0, c1, d0, d1, grupo = null;
  for (let i = 0; i < N; i++) {
    if (GRUPO[i] !== grupo) { grupo = GRUPO[i]; const q = limita(t - (atraso?.[grupo] || 0), c.ts[0], c.ts[c.n - 1]); if (q !== ta) { ta = q; j = 0; while (j < c.n - 2 && q >= c.ts[j + 1]) j++; const k = Math.min(j + 1, c.n - 1); h = Math.max(1e-4, c.ts[k] - c.ts[j]); x = k === j ? 0 : (q - c.ts[j]) / h; const x2 = x * x, x3 = x2 * x; c0 = 2 * x3 - 3 * x2 + 1; c1 = -2 * x3 + 3 * x2; d0 = x3 - 2 * x2 + x; d1 = x3 - x2; a = j; b = k; } }
    out[i] = c.val[a][i] * c0 + c.val[b][i] * c1 + (c.sai[a][i] * d0 + c.ent[b][i] * d1) * h;
  }
  return out;
}

// ---------- esqueleto ----------
const PAI = { Spine: 'Hips', Spine1: 'Spine', Spine2: 'Spine1', Neck: 'Spine2', Head: 'Neck' };
for (const l of ['Left', 'Right']) Object.assign(PAI, { [l + 'Shoulder']: 'Spine2', [l + 'Arm']: l + 'Shoulder', [l + 'ForeArm']: l + 'Arm', [l + 'Hand']: l + 'ForeArm', [l + 'UpLeg']: 'Hips', [l + 'Leg']: l + 'UpLeg', [l + 'Foot']: l + 'Leg', [l + 'ToeBase']: l + 'Foot' });
const eul = new T.Euler(), gira = (q, i, g, t) => q.setFromEuler(eul.set(i * RAD, g * RAD, t * RAD, 'YXZ'));
const mb = new T.Matrix4(), va = V(), vb = V(), base = (q, u, n) => { va.copy(n).addScaledVector(u, -n.dot(u)).normalize(); vb.crossVectors(u, va); return q.setFromRotationMatrix(mb.makeBasis(u, va, vb)); };
const ID = new T.Quaternion();

/** Medidas de um corpo na pose T e o cálculo das juntas. `ossos`: { nome: Vector3 no mundo }. `volume`: { peito: [rx, ry, rz, cx, cy, cz], ventre: … } para as mãos não entrarem no corpo. */
export class Esqueleto {
  constructor(ossos, volume = {}) {
    const p = (n) => ossos[n].clone(); this.r = Object.fromEntries(Object.keys(ossos).map((n) => [n, p(n)])); const r = this.r, d = (a, b) => r[a].distanceTo(r[b]);
    this.cx = r.Hips.x; this.volume = volume; this.W = {}; this.P = {}; for (const n of ['Hips', ...Object.keys(PAI)]) { this.W[n] = new T.Quaternion(); this.P[n] = V(); }
    this.perna = {}; this.braco = {};
    for (const [l, s] of [['Left', 1], ['Right', -1]]) {
      const u = r[l + 'ForeArm'].clone().sub(r[l + 'Arm']).normalize(), f = r[l + 'Hand'].clone().sub(r[l + 'ForeArm']).normalize(), n = V(0, -s, 0), a = d(l + 'Arm', l + 'ForeArm'), b = d(l + 'ForeArm', l + 'Hand');
      this.braco[l] = { a, b, L: a + b, eixo: f.clone(), iu: base(new T.Quaternion(), u, n).clone().invert(), if: base(new T.Quaternion(), f, n).clone().invert() };
      const c = r[l + 'Leg'].clone().sub(r[l + 'UpLeg']).normalize(), t = r[l + 'Foot'].clone().sub(r[l + 'Leg']).normalize(), a2 = d(l + 'UpLeg', l + 'Leg'), b2 = d(l + 'Leg', l + 'Foot');
      this.perna[l] = { a: a2, b: b2, L: a2 + b2, ic: base(new T.Quaternion(), c, X).clone().invert(), it: base(new T.Quaternion(), t, X).clone().invert(), bola: r[l + 'ToeBase'].clone().sub(r[l + 'Foot']), x0: (r[l + 'UpLeg'].x - this.cx) * s };
    }
    this.L = this.perna.Left.L; this.tornozelo = r.LeftFoot.y; this.bacia = r.Hips.y - r.LeftUpLeg.y; this.pata = this.tornozelo > 0.35; this.zq = r.LeftUpLeg.z - (this.pata ? 0.14 : 0); /* pata de lobo: o calcanhar fica no alto e atrás; quem pisa é a bola do pé */ this.pes = { Left: V(), Right: V() }; this.maos = { Left: V(), Right: V() }; this.cot = { Left: V(), Right: V() }; this.alcanca = 0;
    this.quadril = V();
  }
  /** Tornozelo plantado (pé inteiro no chão), nos eixos do personagem. */
  pisa(c, l, out) { const k = l === 'Left' ? 'E' : 'D', s = l === 'Left' ? 1 : -1, L = this.L; return out.set(this.cx + s * (this.perna[l].x0 + c[I[k + 'x']] * L), this.tornozelo + c[I[k + 'y']] * L, this.zq + c[I[k + 'z']] * L); }
  /** Resolve todas as juntas. `olhar`: direção do alvo, no espaço do personagem. `plantado`: { Left, Right }: posição (Vector3) e giro que mandam no pé apoiado. `chao`: altura do piso no espaço do personagem. */
  resolve(c, { olhar, plantado = {}, chao = 0 } = {}) {
    const { r, W, P, L } = this, q = qa, C = (n) => c[I[n]];
    // bacia
    gira(W.Hips, C('qi'), C('qg'), C('qt')); P.Hips.set(this.cx + C('qx') * L, this.tornozelo * (this.pata ? 0.2 + 0.8 * suave(C('qy') / 0.42) : 1) /* deitado, a altura da pata não conta */ + C('qy') * L + this.bacia, r.Hips.z + C('qz') * L);
    // pés: onde cada um quer estar
    for (const [l, k, s] of [['Left', 'E', 1], ['Right', 'D', -1]]) {
      const alvo = this.pes[l], w = C(k + 'w'), pl = plantado[l]; this.pisa(c, l, alvo); let ga = s * C(k + 'a'); if (pl) { alvo.x = pl.x; alvo.z = pl.z; alvo.y += pl.y || 0; ga = pl.a; }
      const e = this.perna[l], pi = C(k + 'p') - (this.pata ? limita((0.86 - C('qy')) * 110, 0, 34) : 0) /* na pata, agachar abaixa o calcanhar */, pv = pi >= 0 || this.pata ? vc.copy(e.bola) : vc.set(0, -this.tornozelo, -0.085); gira(qb, 0, ga, 0); gira(qf[l], pi, ga, 0); if (pi) { vd.copy(pv).applyQuaternion(qb); alvo.add(vd).sub(vd.copy(pv).applyQuaternion(qf[l])); } // calcanhar que sobe gira em volta da bola do pé
      e.w = w; e.giro = ga; e.pi = pi;
    }
    // a bacia desce até a perna plantada alcançar o chão
    for (let v = 0; v < 2; v++) { let falta = 0; for (const l of ['Left', 'Right']) { const e = this.perna[l], h = vc.copy(r[l + 'UpLeg']).sub(r.Hips).applyQuaternion(W.Hips).add(P.Hips), max = e.L * 0.995, dx = this.pes[l].x - h.x, dz = this.pes[l].z - h.z, y = Math.sqrt(Math.max(0.02, max * max - dx * dx - dz * dz)); falta = Math.max(falta, (h.y - this.pes[l].y - y) * (1 - e.w)); } if (falta <= 0) break; P.Hips.y -= falta; }
    // tronco
    const incl = C('ti'), gi = C('tg'), to = C('tt'); for (const [n, k] of [['Spine', 0.3], ['Spine1', 0.65], ['Spine2', 1]]) { W[n].copy(W.Hips).multiply(gira(q, incl * k, gi * k, to * k)); this.junta(n); }
    // deitado ou caindo: as costas param no chão, em vez de entrar nele
    { let fundo = 0; for (const f of this.formas()) if (f.osso !== 'Head') { va.set(0, 1, 0).applyQuaternion(qc.copy(f.q).invert()); fundo = Math.max(fundo, chao - (f.c.y - Math.hypot(va.x * f.r[0], va.y * f.r[1], va.z * f.r[2]))); } if (fundo > 0) { P.Hips.y += fundo; for (const n of ['Spine', 'Spine1', 'Spine2']) this.junta(n); } }
    // cabeça: encara o alvo até onde o pescoço deixa
    const o = olhar || Z; gira(qb, -Math.asin(limita(o.y / (o.length() || 1), -1, 1)) / RAD, Math.atan2(o.x, o.z) / RAD, 0); q.copy(W.Spine2).invert().multiply(qb); let ang = 2 * Math.acos(limita(Math.abs(q.w), 0, 1)) / RAD; if (q.w < 0) q.set(-q.x, -q.y, -q.z, -q.w); q.slerp(ID, 1 - C('olho') * Math.min(1, 62 / Math.max(1, ang)) * suave((158 - ang) / 60)); // às costas dele, desiste de olhar
    q.multiply(gira(qb, C('hi'), C('hg'), C('ht'))); if (q.w < 0) q.set(-q.x, -q.y, -q.z, -q.w); ang = 2 * Math.acos(limita(q.w, 0, 1)) / RAD; if (ang > 72) q.slerp(ID, 1 - 72 / ang); this.junta('Neck'); W.Neck.copy(W.Spine2).multiply(qb.copy(ID).slerp(q, 0.4)); this.junta('Head'); W.Head.copy(W.Spine2).multiply(q);
    if (this.lanca) this.empunha(c, chao); else { this.mao(c, 'Left', 'L', 1, chao); this.mao(c, 'Right', 'R', -1, chao); } this.pe(c, 'Left', 'E', 1, chao); this.pe(c, 'Right', 'D', -1, chao);
  }
  junta(n) { const p = PAI[n]; return this.P[n].copy(this.r[n]).sub(this.r[p]).applyQuaternion(this.W[p]).add(this.P[p]); }
  mao(c, l, k, s, chao) {
    const { W, P } = this, b = this.braco[l], C = (n) => c[I[k + n]], az = C('az'), el = C('el'), rr = limita(C('r'), 0.3, 0.985);
    // o ombro acompanha: sobe com o braço erguido, avança quando ele estica para a frente e recua quando ele vai para trás
    const frente = Math.cos(limita(az, -90, 180) * RAD) * Math.cos(el * RAD), avanca = 15 * suave((rr - 0.72) / 0.26) * Math.max(0, frente) - 13 * Math.max(0, -frente), sobe = C('s') + Math.max(0, el - 12) * 0.3 - Math.max(0, -el - 62) * 0.12;
    this.junta(l + 'Shoulder'); W[l + 'Shoulder'].copy(W.Spine2).multiply(gira(qa, 0, -s * avanca, s * sobe)); const O = this.junta(l + 'Arm');
    // direção da mão e do cotovelo, nos eixos do personagem ou do tronco
    const a = s * az * RAD, e = el * RAD, ce = Math.cos(e), se = Math.sin(e), d = vd.set(Math.sin(a) * ce, se, Math.cos(a) * ce), baixo = ve.set(Math.sin(a) * se, -ce, Math.cos(a) * se), fora = vf.set(s * Math.cos(a), 0, -s * Math.sin(a)), f = C('f');
    const cc = C('c') * RAD, polo = vg.copy(baixo).multiplyScalar(Math.cos(cc)).addScaledVector(fora, Math.sin(cc));
    if (f > 0.001) { qa.copy(ID).slerp(W.Spine2, f); d.applyQuaternion(qa); polo.applyQuaternion(qa); }
    const mais = b.mais || 0, ba = b.a + mais, bL = b.L + mais, M = this.maos[l].copy(d).multiplyScalar(rr * bL).add(O), w = C('w'); // `mais`: quanto o braço de pistão está estendido
    if (w > 0.001) { vh.set(this.cx + s * C('cx') * this.L, chao + 0.13, C('cz') * this.L); M.lerp(vh, w); }
    if (b.mira) { M.lerp(b.mira, b.km); } // o punho vai até o corpo do rival
    if (b.haste) M.lerp(b.haste, b.kh); // a mão vai até a haste
    this.desvia(M, 0.1); if (b.bolso && b.kb > 0.001) M.lerp(vh.copy(b.bolso).applyQuaternion(W.Hips).add(P.Hips), b.kb); // no bolso: presa à bacia, seja qual for o golpe
    if (M.y < chao + 0.1) M.y = chao + 0.1;
    let dist = M.distanceTo(O); const min = Math.max(Math.abs(ba - b.b) + 0.02, bL * 0.27), max = bL * 0.985; d.copy(M).sub(O).divideScalar(dist || 1); if (dist > max || dist < min) { dist = limita(dist, min, max); M.copy(O).addScaledVector(d, dist); }
    polo.addScaledVector(d, -polo.dot(d)); if (polo.lengthSq() < 1e-6) polo.copy(fora).addScaledVector(d, -fora.dot(d)); polo.normalize();
    const co = limita((ba * ba + dist * dist - b.b * b.b) / (2 * ba * dist), -1, 1), si = Math.sqrt(1 - co * co), E = this.cot[l];
    for (let v = 0; v < 4; v++) { E.copy(O).addScaledVector(d, co * ba).addScaledVector(polo, si * ba); if (!this.dentro(E, 0.03)) break; polo.applyAxisAngle(d, s * (d.dot(Z) >= 0 ? 1 : -1) * 0.22); } // o cotovelo não entra nas costelas
    const u = vh.copy(E).sub(O).normalize(), g = vi.copy(M).sub(E).normalize(), n = vj.crossVectors(polo, d).normalize();
    base(W[l + 'Arm'], u, n).multiply(b.iu); P[l + 'ForeArm'].copy(E); base(W[l + 'ForeArm'], g, n).multiply(b.if); P[l + 'Hand'].copy(M); b.reto?.copy(W[l + 'ForeArm']);
    let giro = s * C('g') * RAD; if (this.escudo === l) { // braço do escudo: `g` é para onde a face dele aponta (0 = frente, + para fora)
      const dorso = ve.copy(n).multiplyScalar(-s), quer = vf.set(s * Math.sin(C('g') * RAD), 0.02, Math.cos(C('g') * RAD)); if (f > 0.001) quer.applyQuaternion(qa.copy(ID).slerp(W.Spine2, f)); quer.addScaledVector(g, -quer.dot(g)); dorso.addScaledVector(g, -dorso.dot(g)); if (quer.lengthSq() > 0.01) giro = Math.atan2(vg.crossVectors(dorso, quer).dot(g), dorso.dot(quer)); }
    else if (this.palma) giro = s * this.rola(g, n, s, C('g')) * RAD;
    if (w > 0.001 && this.escudo !== l) { const palma = ve.copy(n).multiplyScalar(s), quer = vf.set(0, -0.6, -0.8); quer.addScaledVector(g, -quer.dot(g)); if (quer.lengthSq() > 0.01) giro += w * ((v) => Math.atan2(Math.sin(v), Math.cos(v)))(Math.atan2(vg.crossVectors(palma, quer).dot(g), palma.dot(quer)) - giro); } // apoiado: a palma vira para o piso
    const nd = vj.copy(n).applyAxisAngle(g, giro), dv = C('d'); W[l + 'Hand'].copy(W[l + 'ForeArm']).premultiply(qa.setFromAxisAngle(g, giro)); if (dv) W[l + 'Hand'].premultiply(qa.setFromAxisAngle(vg.crossVectors(g, nd), s * dv * RAD)); W[l + 'Hand'].premultiply(qa.setFromAxisAngle(nd, C('p') * RAD)); W[l + 'ForeArm'].premultiply(qa.setFromAxisAngle(g, giro * (this.fixo?.[l] ?? 0.55)));
    if (this.lanca?.mao !== l) this.deita(l, chao, C('m'));
  }
  /** Mãos na arma comprida. A principal (`H.mao`) sempre segura; a outra segura quando `lR` manda, e aí a haste passa pelas duas de verdade: se um braço não alcança, quem muda é o rumo da lança, nunca a mão que solta. A haste escorrega na mão antes de furar o piso. */
  empunha(c, chao) {
    const { W, P } = this, H = this.lanca, m = H.mao, o = m === 'Left' ? 'Right' : 'Left', sm = m === 'Left' ? 1 : -1, so = -sm, mo = m + 'Hand', oo = o + 'Hand', C = (n) => c[I[n]], b = this.braco[o], u = H.u, k = limita(C('lR'), 0, 1), w = limita(C('lw'), 0, 1), a = C('la') * RAD, e = (C('le') + (H.foge || 0)) * RAD, B = H.bainha, kb = B ? limita(C('lb'), 0, 1) : 0, ko = B ? limita(C('lo'), 0, 1) : 0, pegaDe = (l, s, o) => o.set(s * H.pega[0], H.pega[1], H.pega[2]).applyQuaternion(W[l + 'Hand']); let enf = 0;
    if (B) this.saya(C('lv')); const bm = this.braco[m]; if (kb > 0.001) { bm.kh = kb; (bm.haste ??= V()).copy(B.P).addScaledVector(B.U, -B.s - C('lx')); } else if (B) bm.haste = null; this.mao(c, m, m[0], sm, chao);
    if (kb > 0.001) for (let v = 0; v < 2; v++) { this.agarra(m, sm, B.U); bm.haste.copy(B.P).addScaledVector(B.U, -B.s - C('lx')).sub(pegaDe(m, sm, hc)); this.mao(c, m, m[0], sm, chao); }
    if (B) { H.solta = limita(C('ls'), 0, 1); if (H.presa) H.solta = Math.max(H.solta, 1 - kb ** 8); /* a mão ainda não chegou ao cabo: a katana espera na bainha */ H.dentro = Math.max(H.solta, kb) > 0.6; if (H.solta > 0) B.livre.copy(W[mo]); }
    u.set(Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)); if (w < 0.999) { ha.copy(Z).applyQuaternion(W[mo]); if (ha.dot(u) < -0.9) ha.addScaledVector(X, 0.3); u.multiplyScalar(w).addScaledVector(ha, 1 - w).normalize(); }
    if (H.km && H.alvo) { if (H.so) { const y = limita(H.alvo.y, -0.75, 0.75), r = Math.hypot(u.x, u.z) || 1, q = Math.sqrt(1 - y * y) / r; ha.set(u.x * q, y, u.z * q); } else ha.copy(H.alvo); if (ha.dot(u) > 0.2) u.lerp(ha, H.km).normalize(); } // a ponta procura o corpo do rival
    const alto = Math.max(0.02, P[mo].y - chao - 0.05); let p = Math.min(C('lp') + (H.folga || 0), H.teto ?? 9);
    const cabe = () => { if (u.y > 0.02) p = Math.max(p, Math.min(H.sobe, H.fim - alto / u.y)); else if (u.y < -0.02) p = Math.max(-H.desce, Math.min(p, alto / -u.y - H.ponta)); const lim = u.y > 0 ? alto / Math.max(0.05, H.fim - p) : alto / Math.max(0.05, H.ponta - (H.fura || 0) + p); // `fura`: quanto da lâmina pode entrar no chão
      if (Math.abs(u.y) > lim) { const r = Math.hypot(u.x, u.z), q = Math.sqrt(Math.max(0, 1 - lim * lim)); if (r < 1e-3) { u.x = 0; u.z = q; } else { u.x *= q / r; u.z *= q / r; } u.y = Math.sign(u.y) * lim; } };
    if (B) { // a lâmina corre pela boca da bainha enquanto a ponta não sai: o rumo dela é da mão até onde a bainha está presa, e a bainha se alinha com ela
      const dt = H.dt || 1 / 60, x = hc, mede = (r) => { this.agarra(m, sm, r); pegaDe(m, sm, H.G).add(P[mo]); return x.copy(B.P).sub(H.G).length() - B.s + B.boca1; }; let d = mede(kb > 0.5 || H.enf > 0.5 ? B.fio : u);
      if (H.solta > 0.5 || kb > 0.6) H.sai = 1; else H.sai = Math.max(0, (H.sai || 0) - dt * (d > H.ponta * 0.8 ? 16 : 6)); enf = Math.max(H.sai, limita(C('lt'), 0, 1), kb); H.enf = enf;
      if (enf > 0.001) { for (let v = 0; v < 3; v++) { if (x.lengthSq() < 0.01) x.copy(B.U); B.fio.copy(x).normalize(); d = mede(B.fio); } B.fio.copy(x).normalize(); const dentro = enf * (1 - H.solta * (1 - kb)) * suave((H.ponta + 0.12 - d) / 0.12); u.lerp(B.fio, enf).normalize(); this.alinha(u, dentro, dentro * limita((d - H.ponta * 0.55) * 0.5, 0, 0.15)); } // a pega muda com o giro da mão: três voltas acertam a linha
    }
    if (enf < 0.5) cabe(); this.agarra(m, sm, u); const G = H.G, pega = (l, s, o) => o.set(s * H.pega[0], H.pega[1], H.pega[2]).applyQuaternion(W[l + 'Hand']).add(P[l + 'Hand']); pega(m, sm, G);
    if (k > 0.001) {
      const d = C('ld'); b.haste ??= V(); b.kh = k; hb.copy(G).addScaledVector(u, -d); b.haste.copy(hb); this.mao(c, o, o[0], so, chao); qh.copy(W[oo]); this.agarra(o, so, u);
      for (let v = 0; v < 2; v++) { b.haste.set(so * H.pega[0], H.pega[1], H.pega[2]).applyQuaternion(W[oo]).negate().add(hb); this.mao(c, o, o[0], so, chao); qh.copy(W[oo]); this.agarra(o, so, u); }
      pega(o, so, hc); ha.copy(G).sub(hc).multiplyScalar(Math.sign(d)); if (ha.lengthSq() > 0.01) { u.lerp(ha.normalize(), k).normalize(); cabe(); this.agarra(m, sm, u); this.agarra(o, so, u); pega(m, sm, G); }
      if (k < 0.999) { qh.slerp(W[oo], k); W[oo].copy(qh); }
    } else { b.haste = null; this.mao(c, o, o[0], so, chao); }
    if (ko > 0.001) { // a outra mão na boca da bainha, com o polegar para a guarda da espada
      const de = he2.copy(P[oo]); qk.copy(W[oo]); b.haste ??= V(); b.kh = 1; const x = hb2.copy(B.boca).addScaledVector(B.Us, 0.06), v = hc2.copy(B.Us).negate(); b.haste.copy(x); this.mao(c, o, o[0], so, chao);
      for (let i = 0; i < 2; i++) { this.agarra(o, so, v); b.haste.copy(x).sub(pegaDe(o, so, hc)); this.mao(c, o, o[0], so, chao); } this.agarra(o, so, v);
      if (ko < 0.999) { ql.copy(W[oo]); b.haste.copy(de).lerp(P[oo], ko); this.mao(c, o, o[0], so, chao); this.agarra(o, so, v); W[oo].copy(qk).slerp(ql, ko); } if (k < 0.001) b.haste = null;
    }
    if (B && H.solta > 0) W[mo].slerp(B.livre, H.solta);
    if (H.corte) { this.viraCorte(u, a, C('lg'), w, enf, B); H.p = p; return; }
    // lâmina: a face larga fica visível de frente e de cima, e `lg` gira o fio
    ha.copy(Y).addScaledVector(Z, -Math.sign(u.y || 1) * u.y * u.y).cross(u).normalize().applyAxisAngle(u, C('lg') * RAD); W.Lanca.setFromRotationMatrix(mb.makeBasis(ha, hb.crossVectors(u, ha), u)); H.p = p;
  }
  /** Katana: o corte (o lado -x do osso) fica para baixo, gira com `lg` e, quando a lâmina corre, vira para onde ela vai: nenhum golpe bate de prancha. */
  viraCorte(u, a, lg, w, enf = 0, B = null) {
    const H = this.lanca, W = this.W, ce = Math.sqrt(Math.max(0, 1 - u.y * u.y)), corte = hb.set(Math.sin(a) * u.y, -ce, Math.cos(a) * u.y); if (w < 0.999) corte.multiplyScalar(w).addScaledVector(hc.set(H.mao === 'Left' ? 1 : -1, 0, 0).applyQuaternion(W[H.mao + 'Hand']), 1 - w);
    corte.addScaledVector(u, -corte.dot(u)).normalize().applyAxisAngle(u, lg * RAD); if (enf > 0) { corte.lerp(B.C, enf); corte.addScaledVector(u, -corte.dot(u)); if (corte.lengthSq() < 1e-4) corte.copy(B.C); corte.normalize(); } const dt = H.dt || 1 / 60;
    if (H.antes) { const v = hc.copy(u).sub(H.antes).divideScalar(dt); v.addScaledVector(u, -v.dot(u)); const r = v.length(); H.rumo.lerp(r > 1e-4 ? v.divideScalar(r) : corte, Math.min(1, dt * 40)); H.pressa += (suave((r - 5) / 7) * (1 - enf) - H.pressa) * Math.min(1, dt * 30); if (H.pressa > 0.01 && H.rumo.lengthSq() > 0.05) corte.lerp(ha.copy(H.rumo).normalize(), H.pressa); corte.addScaledVector(u, -corte.dot(u)); if (corte.lengthSq() < 1e-4) corte.copy(H.rumo).addScaledVector(u, -H.rumo.dot(u)); corte.normalize(); }
    (H.antes ??= V()).copy(u); ha.copy(corte).multiplyScalar(H.mao === 'Left' ? 1 : -1); W.Lanca.setFromRotationMatrix(mb.makeBasis(ha, hc.crossVectors(u, ha), u));
  }
  /** Bainha: onde ela está agora, presa no quadril. `sobe`: graus que a ponta dela sobe. */
  saya(sobe) {
    const B = this.lanca.bainha, { W, P } = this; B.g.copy(W.Hips).multiply(gira(qb, sobe, 0, 0)); B.P.copy(B.pivo).sub(this.r.Hips).applyQuaternion(W.Hips).add(P.Hips); B.U.copy(B.u).applyQuaternion(B.g); B.C.copy(B.corte).applyQuaternion(B.g); this.alinha(B.U, 0, 0);
  }
  /** Vira a bainha para o rumo `u` da lâmina (até 75°) e a puxa `recua` metros para trás, como a mão esquerda faz no saque. */
  alinha(u, k, recua) {
    const B = this.lanca.bainha, a = Math.acos(limita(B.U.dot(u), -1, 1)) / RAD; B.Us.copy(B.U); if (k > 0.001) B.Us.lerp(u, k * Math.min(1, 75 / Math.max(1, a))).normalize(); ha.copy(B.C).addScaledVector(B.Us, -B.C.dot(B.Us)).normalize().negate(); B.recua = recua; B.boca.copy(B.P).addScaledVector(B.Us, B.boca1 - B.s + recua);
    this.W.Bainha.setFromRotationMatrix(mb.makeBasis(ha, hd.crossVectors(B.Us, ha), B.Us)).multiply(B.base);
  }
  /** Vira a mão para a haste passar por dentro do punho, com o polegar para o lado da ponta. Primeiro o cabo atravessa a palma na diagonal, até 35°, como numa mão de verdade; só depois o punho dobra, até 30°. O antebraço acompanha metade do giro. */
  agarra(l, s, u) {
    const { W, P } = this, b = this.braco[l], f = ha.copy(P[l + 'Hand']).sub(P[l + 'ForeArm']).normalize(), p = hd.copy(f).addScaledVector(he.set(-s * 0.5, 0.5, 0.2), 0.22); p.addScaledVector(u, -p.dot(u)); if (p.lengthSq() < 1e-4) p.set(-s, 0, 0).addScaledVector(u, s * u.x); p.normalize();
    const t = Math.atan2(f.dot(u), Math.max(1e-3, f.dot(p))), palma = limita(t, -0.61, 0.61), punho = limita(t - palma, -0.52, 0.52), fi = limita(t - punho, -1.05, 1.05), x = he.copy(p).multiplyScalar(Math.cos(fi)).addScaledVector(u, Math.sin(fi)).multiplyScalar(s), z = hf.copy(p).multiplyScalar(-Math.sin(fi)).addScaledVector(u, Math.cos(fi)), Q = W[l + 'Hand'].setFromRotationMatrix(mb.makeBasis(x, hg.crossVectors(z, x), z));
    qa.copy(b.reto).invert().multiply(Q); let g = 2 * Math.atan2(qa.x * b.eixo.x + qa.y * b.eixo.y + qa.z * b.eixo.z, qa.w); g = Math.atan2(Math.sin(g), Math.cos(g)); b.torce = g / RAD; W[l + 'ForeArm'].copy(b.reto).multiply(qa.setFromAxisAngle(b.eixo, g * 0.6));
  }
  /** Prepara o esqueleto para lutar com arma comprida. `m`: medidas gravadas no modelo, em metros a partir da mão. A lança escorrega na mão; a katana (na direita) não. */
  arma(m) { const mao = m.mao || 'Left', corre = mao === 'Left'; this.lanca = { mao, corte: !corre, rumo: V(), pressa: 0, foge: 0, ponta: m.ponta, guarda: m.guarda, fim: -m.fim, pega: [Math.abs(m.pega[0]), m.pega[1], m.pega[2]], u: V(0, 1), G: V(), p: 0, km: 0, sobe: corre ? 0.6 : 0, desce: corre ? 1 : 0 }; this.W.Lanca = new T.Quaternion(); if (m.bainha) { const { pivo, u, corte, s, boca } = m.bainha, x = V(...corte).negate(), z = V(...u); this.lanca.bainha = { pivo: V(...pivo), u: z, corte: V(...corte), s, boca1: boca, boca: V(), fio: V(...u), P: V(), U: V(), Us: V(), C: V(), g: new T.Quaternion(), livre: new T.Quaternion(), recua: 0, base: new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(x, z.clone().cross(x), z)).invert() }; this.W.Bainha = new T.Quaternion(); } for (const l of ['Left', 'Right']) this.braco[l].reto = new T.Quaternion(); }
  /** Giro do antebraço (graus, a partir do plano do cotovelo) que deixa a palma a `alvo` graus do punho em pé, contados do chão: 90 = palma para baixo, por mais que o cotovelo suba. Fica no que um punho de verdade alcança. */
  rola(g, n, s, alvo) {
    const k = g.y * Math.abs(g.y), polegar = ve.set(0, 1 - Math.abs(k), 0).addScaledVector(Z, -k); polegar.addScaledVector(g, -polegar.dot(g)).normalize();
    const quer = vf.crossVectors(g, polegar).multiplyScalar(s).applyAxisAngle(g, s * alvo * RAD), palma = ve.copy(n).multiplyScalar(s), a = s * Math.atan2(vg.crossVectors(palma, quer).dot(g), palma.dot(quer)) / RAD;
    return limita(a < -135 ? a + 360 : a, -72, 86);
  }
  /** Dedos, garra ou lâmina que passariam do piso: o punho dobra para trás e a mão deita no chão. */
  deita(l, chao, fecha) {
    const b = this.braco[l], M = this.P[l + 'Hand'], h = va.copy(b.eixo).applyQuaternion(this.W[l + 'Hand']), len = (b.ponta || 0.3) * (1 - 0.45 * fecha), y = limita((chao + 0.05 - M.y) / len + (len > 0.5 ? 0.3 : 0.1), -1, 0.8) /* folga para os dedos curvos */; if (h.y >= y) return;
    const v = vb.set(h.x, 0, h.z + 0.3); if (v.lengthSq() < 1e-3) v.set(0, 0, 1); v.normalize().multiplyScalar(Math.sqrt(1 - y * y)); v.y = y; this.W[l + 'Hand'].premultiply(qa.setFromUnitVectors(h, v));
  }
  pe(c, l, k, s, chao) {
    const { W, P } = this, e = this.perna[l], C = (n) => c[I[k + n]], Q = this.junta(l + 'UpLeg'), M = this.pes[l], w = e.w;
    const az = s * C('az') * RAD, el = C('el') * RAD, d = vd; if (w > 0.001) { d.set(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)).multiplyScalar(limita(C('r'), 0.3, 0.995) * e.L).add(Q); if (e.mira) d.lerp(e.mira, e.km); const alto = chao + this.tornozelo * (1 - (this.pata ? 0.45 + 0.33 * suave((C('el') + 50) / 30) : 0.45) * w); M.lerp(d, w); if (M.y < alto) M.y = alto; }
    let dist = M.distanceTo(Q); const min = Math.max(Math.abs(e.a - e.b) + 0.02, e.L * 0.3), max = e.L * 0.997; d.copy(M).sub(Q).divideScalar(dist || 1); if (dist > max || dist < min) { dist = limita(dist, min, max); M.copy(Q).addScaledVector(d, dist); }
    // o joelho aponta entre a frente da bacia e a ponta do pé, aberto por `j`
    // (a frente da coxa gira junto com ela: perna para cima, joelho para trás da cabeça; perna para trás, joelho para baixo)
    const frente = ve.copy(Z).applyQuaternion(W.Hips).applyQuaternion(qa.setFromUnitVectors(vh.copy(Y).negate().applyQuaternion(W.Hips), d)), jo = C('j'), ponta = vf.set(Math.sin(e.giro * RAD), 0, Math.cos(e.giro * RAD)), polo = vg.copy(frente).multiplyScalar(0.55 + 0.45 * w).addScaledVector(ponta, 0.65 * (1 - w)); polo.addScaledVector(vh.copy(X).applyQuaternion(W.Hips), s * Math.tan(limita(jo, -70, 70) * RAD));
    polo.addScaledVector(d, -polo.dot(d)); if (polo.lengthSq() < 1e-4) { polo.copy(Y).applyQuaternion(W.Hips); polo.addScaledVector(d, -polo.dot(d)); } polo.normalize();
    const co = limita((e.a * e.a + dist * dist - e.b * e.b) / (2 * e.a * dist), -1, 1), si = Math.sqrt(1 - co * co), J = P[l + 'Leg'].copy(Q).addScaledVector(d, co * e.a).addScaledVector(polo, si * e.a), u = vh.copy(J).sub(Q).normalize(), g = vi.copy(M).sub(J).normalize(), n = vj.crossVectors(polo, d).normalize();
    base(W[l + 'UpLeg'], u, n).multiply(e.ic); base(W[l + 'Leg'], g, n).multiply(e.it); P[l + 'Foot'].copy(M);
    const F = W[l + 'Foot'].copy(qf[l]), D = W[l + 'ToeBase']; gira(D, e.pi > 0 ? e.pi * 0.2 : this.pata ? 0 : e.pi, e.giro, 0); if (w > 0.001) { qa.copy(W[l + 'Leg']).multiply(gira(qb, C('pt') - (this.pata ? 22 : 0), 0, 0)); F.slerp(qa, w); D.slerp(qa.multiply(gira(qb, (this.pata ? 24 : 6) - C('t'), 0, 0)), w); }
  }
  /** Dentro do peito, da barriga ou da cabeça? */
  dentro(p, folga) { for (const v of this.formas()) { va.copy(p).sub(v.c).applyQuaternion(qc.copy(v.q).invert()); if ((va.x / (v.r[0] + folga)) ** 2 + (va.y / (v.r[1] + folga)) ** 2 + (va.z / (v.r[2] + folga)) ** 2 < 1) return true; } return false; }
  /** Empurra um ponto para fora do próprio corpo. */
  desvia(p, folga) { for (const v of this.formas()) { va.copy(p).sub(v.c).applyQuaternion(qc.copy(v.q).invert()); const k = Math.sqrt((va.x / (v.r[0] + folga)) ** 2 + (va.y / (v.r[1] + folga)) ** 2 + (va.z / (v.r[2] + folga)) ** 2); if (k < 1 && k > 0.02) p.copy(va.divideScalar(k).applyQuaternion(v.q)).add(v.c); } }
  formas() {
    const F = this.f ??= Object.entries(this.volume).map(([n, [osso, r, c]]) => ({ n, osso, r, c0: V(...c).sub(this.r[osso]), c: V(), q: this.W[osso] })); for (const f of F) f.c.copy(f.c0).applyQuaternion(f.q).add(this.P[f.osso]); return F;
  }
  /** Giro local de cada osso, no mesmo formato das poses por ângulo (nos eixos do personagem). */
  local(n, out) { const p = n === 'Lanca' ? this.lanca.mao + 'Hand' : n === 'Bainha' ? 'Hips' : PAI[n]; return p ? out.copy(this.W[p]).invert().multiply(this.W[n]) : out.copy(this.W[n]); }
}
export const RESOLVIDOS = ['Hips', ...Object.keys(PAI)];
const qa = new T.Quaternion(), qb = new T.Quaternion(), qc = new T.Quaternion(), qf = { Left: new T.Quaternion(), Right: new T.Quaternion() }, vc = V(), vd = V(), ve = V(), vf = V(), vg = V(), vh = V(), vi = V(), vj = V(), qh = new T.Quaternion(), qk = new T.Quaternion(), ql = new T.Quaternion(), hb2 = V(), hc2 = V(), he2 = V(), ha = V(), hb = V(), hc = V(), hd = V(), he = V(), hf = V(), hg = V();

// ---------- passada ----------
/** Passa pelos pontos [x, valor] em ordem, sem quina. */
const trilha = (x, ...p) => { let i = 0; while (i < p.length - 2 && x > p[i + 1][0]) i++; return mistura(p[i][1], p[i + 1][1], suave((x - p[i][0]) / (p[i + 1][0] - p[i][0]))); };
/** Escreve em `c` a corrida ou a caminhada na direção `ang` (em relação à frente). O pé apoiado anda para trás exatamente na velocidade do corpo: não escorrega.
 *  Andando, o calcanhar chega primeiro com a perna quase esticada, o corpo passa por cima dela e sobe, e o dedão é o último a sair. Correndo, a perna de trás empurra, os dois pés saem do chão, o joelho sobe à frente e o corpo afunda no apoio.
 *  De lado, um pé abre e o outro fecha, sem cruzar; de costas, quem toca primeiro é a ponta.
 *  e = { curta, longa (passada, em pernas), apoio (parte do ciclo no chão, correndo), alto (altura do pé no ar), joelho (aberto, em graus), base (largura), agacha, tronco (inclinação), quica (quanto o corpo afunda), voo (quanto os pés saem do chão), rebola, quadril, gira, calcanhar }
 *  e.anda e e.ronda = { base, agacha, joelho, inclina, passo… }: o que muda andando à vontade e andando em guarda. `luta`: 0 à vontade, 1 em guarda.
 *  Em guarda ninguém passeia: a base do estilo continua aberta, um pé desliza e o outro acompanha, sem se cruzarem, e o tronco fica armado (`firme`: quanto disso vale; `rente`: altura do passo). */
export function passada(c, sk, e, { passo, ang, fase, corre, guarda, luta = 1, quatro = 0, curta = e.curta ?? 1.4 }) {
  const pata = sk.pata, le = (n, dAnda, dRonda) => mistura(e.anda?.[n] ?? dAnda, e.ronda?.[n] ?? dRonda, luta), noPasso = (n, v, dAnda, dRonda) => mistura(le(n, dAnda, dRonda), v, corre);
  const fr = Math.cos(ang), la = Math.sin(ang), lado = Math.abs(la), frente = Math.max(0, fr), costas = Math.max(0, -fr), TAU = Math.PI * 2, ph = fase / TAU;
  const firme = luta * (1 - corre) * (e.firme ?? 1), G = (n) => guarda[I[n]], base = (n, v, g = G(n)) => { c[I[n]] = mistura(v, g, firme); };
  const giroB = limita(Math.atan2(la, Math.abs(fr) + 0.55) / RAD * 0.62 * (2 * suave((fr + 0.6) / 0.7) - 1), -46, 46) * (0.35 + 0.65 * corre);
  const larga = noPasso('base', e.base ?? 0.02, 0.02, 0.05) + 0.07 * lado * lado, dobra = noPasso('joelho', e.joelho ?? 4, 5, 8), calc = noPasso('calcanhar', (e.calcanhar ?? 14) * 0.5, e.calcanhar ?? 20, (e.calcanhar ?? 16) * 0.6);
  const anda = mistura(curta * 0.61, (e.longa ?? 3) * (e.apoio ?? 0.32), corre) * passo / mistura(curta, e.longa ?? 3, corre) * (1 - 0.3 * lado * lado * corre), apoio = Math.min(0.64, anda / passo); // quanto o pé apoiado percorre, e que parte do ciclo isso dura
  const us = {}; for (const [k, s, d] of [['E', 1, 0], ['D', -1, 0.5 - 0.36 * quatro]]) us[k] = (ph + d + (s * la < 0 ? 0.13 * lado * lado * mistura(0.5, 1, corre) : 0) + 1) % 1; // o pé de trás do passo lateral fecha logo depois do outro
  // no ar: os dois pés entre a saída de um e a chegada do outro
  let voo = 0; if (us.E > apoio && us.D > apoio) { const saiu = Math.min(us.E, us.D) - apoio, chega = 1 - Math.max(us.E, us.D), v = saiu / Math.max(1e-4, saiu + chega); voo = 4 * v * (1 - v) * (e.voo ?? 0.05) * corre; }
  const recuo = -0.1 * corre * frente, solta = pata ? 0.66 : 1, alto = mistura(le('alto', 0.05, 0.06), e.alto ?? 0.34, corre) * (1 - 0.35 * costas) * (1 - 0.3 * lado);
  for (const [k, s] of [['E', 1], ['D', -1]]) {
    const u = us[k]; let p, y = 0, i;
    if (u < apoio) {
      const x = u / apoio, sai = mistura(0.52, 0.36, corre); p = 0.5 - x;
      i = frente * (x < 0.16 ? -calc * (1 - x / 0.16) : x > sai ? mistura(48, 62, corre) * solta * ((x - sai) / (1 - sai)) ** 1.6 : 0) + costas * (x < 0.3 ? 26 * solta * (1 - x / 0.3) : 0) + lado * lado * (x > 0.6 ? 26 * solta * ((x - 0.6) / 0.4) : 0);
    } else {
      const x = (u - apoio) / (1 - apoio), m = -Math.min(1.1, (1 - apoio) / apoio) * mistura(0.8, 0.7, corre), x2 = x * x, x3 = x2 * x; // sai e chega já na velocidade do chão
      p = -0.5 * (2 * x3 - 3 * x2 + 1) + m * (x3 - 2 * x2 + x) + 0.5 * (-2 * x3 + 3 * x2) + m * (x3 - x2);
      y = alto * Math.sin(Math.PI * x ** mistura(0.95, 0.86, corre)) ** mistura(1, 1.15, corre) + voo;
      i = frente * (corre < 1 ? mistura(trilha(x, [0, 48 * solta], [0.14, 54 * solta], [0.62, 2], [0.9, -calc], [1, -calc]), trilha(x, [0, 62 * solta], [0.24, 84 * solta], [0.68, 16 * solta], [0.94, -calc], [1, -calc]), corre) : trilha(x, [0, 62 * solta], [0.24, 84 * solta], [0.68, 16 * solta], [0.94, -calc], [1, -calc])) + costas * trilha(x, [0, 0], [0.5, 20 * solta], [1, 26 * solta]) + lado * lado * trilha(x, [0, 26 * solta], [0.5, 22 * solta], [1, 0]);
    }
    p += recuo; const x = u / apoio, empurra = u < apoio ? 16 * Math.max(0, x - 0.55) / 0.45 : 12 * (1 - (u - apoio) / (1 - apoio));
    c[I[k + 'w']] = 0; base(k + 'x', larga); c[I[k + 'x']] += s * p * anda * la; base(k + 'z', -0.02); c[I[k + 'z']] += p * anda * fr; c[I[k + 'y']] = y * mistura(1, e.rente ?? 0.62, firme); base(k + 'p', i, G(k + 'p') * 0.8 + empurra); base(k + 'a', s * giroB + 7 * (1 - corre)); base(k + 'j', dobra);
  }
  // bacia. Andando, passa alta por cima do pé apoiado e desce quando os dois tocam o chão; correndo, é o contrário. Pende para o pé que pisa e gira com a perna que avança
  const onda = Math.cos((ph * 2 - apoio) * TAU), sw = Math.cos(ph * TAU - apoio * Math.PI), quica = e.quica ?? 0.06;
  base('qy', noPasso('agacha', e.agacha ?? 0.9, 0.955, 0.87), G('qy') - 0.008); c[I.qy] += onda * mistura(le('sobe', 0.02, 0.008), -quica * 0.5, corre) + voo; base('qx', 0); c[I.qx] += sw * noPasso('rebola', e.rebola ?? 0.014, 0.028, 0.022); base('qz', 0.03 * corre * fr);
  const g = Math.cos(ph * TAU) * noPasso('gira', e.gira ?? 13, 7, 4) * (frente - costas * 0.4), quad = noPasso('quadril', e.quadril ?? 3, 4, 2.4), tronco = e.tronco ?? 16;
  c[I.qi] = mistura(le('inclina', 2 * fr, 3 * fr + (guarda[I.qi] - 3 * fr) * 0.6), tronco * 0.35 * frente + (guarda[I.qi] * 0.8 - 2 * costas) * (1 - frente), corre); base('qg', giroB - g); base('qi', c[I.qi], G('qi') + 2.5 * fr); base('qt', -la * 5 * corre + sw * quad, G('qt') + sw * quad * 0.6);
  const ti = tronco * 0.65 * frente + guarda[I.ti] * (1 - frente); c[I.ti] = mistura(guarda[I.ti] + 1.5 * fr, ti, corre) - Math.cos((ph * 2 - apoio - 0.12) * TAU) * mistura(0.7, 2.6, corre); base('ti', c[I.ti], G('ti') + 1.5 * fr); base('tg', -giroB * (1 - corre * 0.35 * frente) + g * 2, G('tg') + g * 0.5); base('tt', -la * 5 * corre - sw * quad * 0.9, G('tt') - sw * quad * 0.5); if (c[I.olho] < 0.9) c[I.hg] -= g * 0.8;
  return { g, sw, ph, onda, voo, luta };
}

/** Quem flutua não dá passos. O corpo se deita para onde vai e as pernas ficam para trás, juntas e soltas, uma um pouco mais alta que a outra, balançando devagar. Escreve em `c`, como `passada`.
 *  e = { deita (inclinação à frente, em graus), pende (para o lado), atras (quanto os pés ficam para trás, em pernas), solta (altura a mais do pé de trás), ritmo (balanço por segundo) } */
export function planeio(c, e, { ang, corre, guarda, agacha = 0.92, t }) {
  const TAU = Math.PI * 2, fr = Math.cos(ang), la = Math.sin(ang), k = mistura(0.42, 1, corre), o = Math.sin(t * e.ritmo * TAU), o2 = Math.sin(t * e.ritmo * TAU - 1.1), G = (n) => guarda[I[n]], vai = Math.max(0, fr), volta = Math.max(0, -fr), poe = (n, v) => { c[I[n]] = v; };
  poe('qy', mistura(G('qy'), agacha, k) + 0.012 * o); poe('qi', G('qi') + e.deita * k * (vai - 0.45 * volta)); poe('ti', G('ti') + e.deita * 0.3 * k * (vai - 0.3 * volta) + 1.2 * o); poe('hi', G('hi') - e.deita * 0.9 * k * (vai - 0.4 * volta)); poe('qt', G('qt') - la * e.pende * k); poe('tt', G('tt') - la * e.pende * 0.5 * k); poe('ht', G('ht') + la * e.pende * 0.9 * k); poe('qg', G('qg') * (1 - 0.75 * corre * vai)); poe('tg', G('tg') * (1 - 0.6 * corre * vai));
  for (const [l, s, f, y] of [['E', 1, 0.35, 0], ['D', -1, 1, 1]]) {
    const z = -e.atras * k * fr * (0.7 + 0.5 * f), x = -e.atras * 0.8 * k * la; poe(l + 'w', 0); poe(l + 'z', G(l + 'z') * (1 - 0.75 * k) + z + 0.03 * (y ? o2 : o)); poe(l + 'x', G(l + 'x') + s * x); poe(l + 'y', G(l + 'y') + (e.solta * (0.4 + y) + 0.12 * vai * corre * (0.4 + y)) * k + 0.014 * (y ? o : o2)); poe(l + 'p', mistura(G(l + 'p'), (vai ? 22 + 30 * corre : 8) + 14 * y, k)); poe(l + 'a', G(l + 'a') * (1 - 0.6 * k)); poe(l + 'j', G(l + 'j'));
  }
  return { g: 0, sw: 0, ph: t * e.ritmo, onda: 0, voo: 0, luta: 0 };
}

// ---------- molas ----------
/** Molas somadas aos canais: tranco de quem apanha, peso da aterrissagem, sobra do golpe pesado. */
export class Molas {
  constructor() { this.x = new Float32Array(N); this.v = new Float32Array(N); this.ativa = 0; }
  chuta(n, v) { this.v[I[n]] += v; this.ativa = 1; }
  passo(dt, c, f = 3.4, z = 0.36) {
    if (!this.ativa) return; const w = 2 * Math.PI * f, n = Math.max(1, Math.ceil(dt / 0.008)), h = dt / n; let e = 0;
    for (let i = 0; i < N; i++) { let x = this.x[i], v = this.v[i]; if (!x && !v) continue; for (let k = 0; k < n; k++) { v += (-w * w * x - 2 * z * w * v) * h; x += v * h; } if (Math.abs(x) + Math.abs(v) * 0.02 < 1e-3) x = v = 0; this.x[i] = x; this.v[i] = v; c[i] += x; e += Math.abs(x) + Math.abs(v); }
    if (!e) this.ativa = 0;
  }
  zera() { this.x.fill(0); this.v.fill(0); this.ativa = 0; }
}
const perto = (x) => x - 360 * Math.round(x / 360);
/** Emenda sem corte: quando a animação muda, a diferença para a pose anterior (e a velocidade dela) se desfaz numa mola curta. O corpo nunca pula de uma pose para outra. */
export class Emenda {
  constructor() { this.x = new Float32Array(N); this.v = new Float32Array(N); this.w = 20; this.saida = new Float32Array(N); this.vel = new Float32Array(N); this.pronto = false; }
  /** `alvo`: canais da animação nova neste instante. */
  troca(alvo, w) { if (!this.pronto) return; for (let i = 0; i < N; i++) { this.x[i] = this.saida[i] - alvo[i]; this.v[i] = this.vel[i] * 0.6; } this.x[VOLTA] = perto(this.x[VOLTA]); this.w = w; }
  passo(dt, c) {
    const w = this.w, z = 0.86, ex = Math.exp(-z * w * dt), wd = w * Math.sqrt(1 - z * z), co = Math.cos(wd * dt), si = Math.sin(wd * dt);
    for (let i = 0; i < N; i++) { const x = this.x[i], v = this.v[i]; if (x || v) { const b = (v + z * w * x) / wd, nx = ex * (x * co + b * si), nv = ex * (v * co - (w * w * x + z * w * v) / wd * si); this.x[i] = Math.abs(nx) + Math.abs(nv) * 0.01 < 1e-4 ? 0 : nx; this.v[i] = this.x[i] ? nv : 0; c[i] += this.x[i]; } this.vel[i] = this.pronto && dt > 1e-5 ? limita((i === VOLTA ? perto(c[i] - this.saida[i]) : c[i] - this.saida[i]) / dt, -1200, 1200) : 0; this.saida[i] = c[i]; }
    this.pronto = true;
  }
  zera() { this.x.fill(0); this.v.fill(0); this.vel.fill(0); this.pronto = false; }
}

// ---------- pés ----------
/** Mantém cada pé onde pisou. Se o corpo sai de cima dele, dá um passo curto até o lugar certo, um pé de cada vez. */
export class Pes {
  constructor() { this.p = { Left: this.novo(), Right: this.novo() }; this.pisou = null; }
  novo() { return { x: 0, z: 0, a: 0, y: 0, t: 1, T: 0.16, de: [0, 0, 0], livre: 1, on: false }; }
  zera() { for (const l of ['Left', 'Right']) Object.assign(this.p[l], this.novo()); }
  /** `quer`: { Left: { x, z, a, livre }, … } no mundo. `limite`: distância que dispara o passo. `T`: duração do passo. */
  passo(dt, quer, { limite, T, alto = 0.1 }) {
    this.pisou = null;
    for (const l of ['Left', 'Right']) {
      const f = this.p[l], q = quer[l], o = this.p[l === 'Left' ? 'Right' : 'Left'];
      if (q.livre) { f.on = false; f.t = 1; f.y = 0; f.livre = Math.min(1, f.livre + dt * 14); f.x = q.x; f.z = q.z; f.a = q.a; continue; }
      if (!f.on) { f.on = true; f.x = q.x; f.z = q.z; f.a = q.a; f.livre = 0; f.t = 1; this.pisou = l; }
      f.livre = Math.max(0, f.livre - dt * 10); const da = Math.atan2(Math.sin((q.a - f.a) * RAD), Math.cos((q.a - f.a) * RAD)) / RAD, err = Math.hypot(q.x - f.x, q.z - f.z);
      if (f.t >= 1 && (err > limite || Math.abs(da) > 32) && (o.t >= 1 || o.t > 0.7 || err > limite * 3)) { f.t = 0; f.T = T * limita(0.7 + err * 0.5, 0.75, 1.3); f.de = [f.x, f.z, f.a]; f.alto = alto * limita(0.4 + err, 0.5, 1.4); }
      if (f.t < 1) { f.t = Math.min(1, f.t + dt / f.T); const k = suave(f.t), dd = Math.atan2(Math.sin((q.a - f.de[2]) * RAD), Math.cos((q.a - f.de[2]) * RAD)) / RAD; f.x = mistura(f.de[0], q.x, k); f.z = mistura(f.de[1], q.z, k); f.a = f.de[2] + dd * k; f.y = f.alto * Math.sin(Math.PI * f.t); if (f.t >= 1) { f.y = 0; this.pisou = l; } } else f.y = 0;
    }
  }
}
export const ehBaixo = (i) => BAIXO[i];

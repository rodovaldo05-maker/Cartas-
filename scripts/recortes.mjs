// Recortes: manchas de borda dura e riscos a tinta desenhados na própria superfície de um bloco, nas formas da folha de referência.
// A superfície do bloco é desenrolada: `u` anda pelas colunas do anel e `y` é a altura na folha. Assim uma mancha dá a volta no membro sem emenda.
import * as T from 'three';

const chave = (p) => `${Math.round(p.x * 1e5)},${Math.round(p.y * 1e5)},${Math.round(p.z * 1e5)}`;
const mistura = (vs, ks) => { const w = new Map(), p = new T.Vector3(); let u = 0; vs.forEach((v, i) => { p.addScaledVector(v.p, ks[i]); u += (v.u ?? NaN) * ks[i]; for (const [j, x] of v.w) if (ks[i] > 0) w.set(j, (w.get(j) || 0) + x * ks[i]); }); return { p, w, u, uv: vs[0].uv, mix: vs[0].mix.map((_, k) => vs.reduce((s, v, i) => s + v.mix[k] * ks[i], 0)) }; };
const entre = (a, b, t) => mistura([a, b], [1 - t, t]);
const cruz = (a, b, c) => b.p.clone().sub(a.p).cross(c.p.clone().sub(a.p));

/** Lê os anéis de um bloco (px da folha: [x, y, p] por coluna) e converte pontos vistos em cada vista da folha para a superfície desenrolada.
 *  Vistas: F frente e T costas (pelo x), O fora e I dentro (pelo p); U já é a coluna. */
export function desenrolar(aneis, foraMenor = true) {
  const N = aneis[0].length, linha = (k, y) => { let i = 1; while (i < aneis.length - 1 && aneis[i][k][1] < y) i++; const a = aneis[i - 1][k], b = aneis[i][k], t = T.MathUtils.clamp((y - a[1]) / (b[1] - a[1] || 1), 0, 1); return [a[0] + (b[0] - a[0]) * t, a[2] + (b[2] - a[2]) * t]; };
  const meio = aneis[aneis.length >> 1]; let L = 0; meio.forEach((a, k) => { const b = meio[(k + 1) % N]; L += Math.hypot(a[0] - b[0], a[2] - b[2]) / N; }); // px por coluna
  const coluna = ([vista, c, y]) => {
    if (vista === 'U') return c; const i = /[FT]/.test(vista) ? 0 : 1, sinal = vista === 'F' ? -1 : vista === 'T' ? 1 : (vista === 'O') === foraMenor ? -1 : 1, P = Array.from({ length: N }, (_, k) => linha(k, y)); let melhor = null, perto = null;
    for (let k = 0; k < N; k++) { const a = P[k], b = P[(k + 1) % N], d = Math.abs(a[i] - c); if (!perto || d < perto[0]) perto = [d, k]; if ((a[i] - c) * (b[i] - c) > 0 || a[i] === b[i]) continue; const t = (c - a[i]) / (b[i] - a[i]), f = sinal * (a[1 - i] + (b[1 - i] - a[1 - i]) * t); if (!melhor || f > melhor[0]) melhor = [f, k + t]; }
    return melhor ? melhor[1] : perto[1];
  };
  const caminho = (l) => { let ant = null; return l.map((q) => { let u = coluna(q); if (ant !== null) { while (u - ant > N / 2) u -= N; while (ant - u > N / 2) u += N; } ant = u; return [u * L, q[2]]; }); };
  /** Distância com sinal até um polígono, positiva dentro. */
  const poli = (l) => {
    const P = caminho(l), em = (u, y) => { let m = Infinity, dentro = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [a, b] = P[j], [c, e] = P[i], dx = c - a, dy = e - b, t = T.MathUtils.clamp(((u - a) * dx + (y - b) * dy) / (dx * dx + dy * dy || 1), 0, 1); m = Math.min(m, Math.hypot(u - a - dx * t, y - b - dy * t)); if (b > y !== e > y && u < (c - a) * (y - b) / (e - b) + a) dentro = !dentro; } return dentro ? m : -m; };
    return (u, y) => (Number.isFinite(u) ? Math.max(em(u * L, y), em((u - N) * L, y), em((u + N) * L, y)) : -50);
  };
  return { N, L, caminho, poli, coluna };
}

/** Corta as faces na linha g = 0 e troca a mistura de cores do lado de dentro. As arestas perto da linha são divididas antes, para o contorno sair fiel. */
function cortar(tris, { g, mix }, id, px, ESC) {
  const memo = new Map(), val = (v) => { const k = chave(v.p) + '|' + (v.u ?? NaN).toFixed(3); if (!memo.has(k)) { const x = g(v.u, px(v)[1]); memo.set(k, Math.abs(x) < 0.25 ? 0 : x); } return memo.get(k); };
  const divide = (a, b) => { const L = a.p.distanceTo(b.p) * ESC; if (L < 5) return null; const m = entre(a, b, 0.5), x = val(a), y = val(b), z = val(m); return Math.abs(z - (x + y) / 2) > 0.7 && Math.min(Math.abs(x), Math.abs(y), Math.abs(z)) < L * 0.6 ? m : null; };
  const filho = (t, l) => Object.assign(l, { org: t.org, id: t.id });
  for (let i = 0; i < 5; i++) tris = tris.flatMap((t) => {
    const m = [0, 1, 2].map((k) => divide(t[k], t[(k + 1) % 3])), n = m.filter(Boolean).length; if (!n) return [t]; const [a, b, c] = t, f = (...l) => filho(t, l);
    if (n === 3) return [f(a, m[0], m[2]), f(m[0], b, m[1]), f(m[2], m[1], c), f(m[0], m[1], m[2])];
    const k = n === 1 ? m.findIndex(Boolean) : m.findIndex((x) => !x), p = t[k], q = t[(k + 1) % 3], o = t[(k + 2) % 3]; if (n === 1) return [f(p, m[k], o), f(m[k], q, o)];
    const u = m[(k + 1) % 3], v = m[(k + 2) % 3]; return [f(p, q, u), f(p, u, v), f(v, u, o)];
  });
  const sai = [], pinta = (v) => ({ ...v, mix: mix(...px(v)).map((k) => T.MathUtils.clamp(k, 0, 1)) });
  for (const t of tris) {
    const s = t.map(val); if (s.every((x) => x <= 0)) { sai.push(t); continue; } if (s.every((x) => x >= 0)) { sai.push(Object.assign(t.map(pinta), { org: t.org, id })); continue; }
    const mais = [], menos = []; for (let i = 0; i < 3; i++) { const k = (i + 1) % 3; if (s[i] >= 0) mais.push(t[i]); if (s[i] <= 0) menos.push(t[i]); if (s[i] * s[k] < 0) { const m = s[i] > 0 ? entre(t[i], t[k], s[i] / (s[i] - s[k])) : entre(t[k], t[i], s[k] / (s[k] - s[i])); mais.push(m); menos.push(m); } }
    for (const [l, d] of [[mais.map(pinta), id], [menos, t.id]]) for (let i = 2; i < l.length; i++) { const n = [l[0], l[i - 1], l[i]]; if (cruz(...n).lengthSq() > 1e-15) sai.push(Object.assign(n, { org: t.org, id: d })); }
  }
  return sai;
}

/** Tira os vértices que sobraram dos cortes: os do meio de uma faceta e os que não mudam o contorno. `fixos`: vértices do bloco original. */
function enxugar(tris, fixos, ESC) {
  const inc = new Map(), reg = (t) => t.org + '|' + t.id, poe = (t) => t.forEach((v) => { if (!inc.has(v.k)) inc.set(v.k, new Set()); inc.get(v.k).add(t); }), tira = (t) => t.forEach((v) => inc.get(v.k).delete(t));
  const altura = (t) => cruz(...t).length() / Math.max(...[0, 1, 2].map((i) => t[i].p.distanceTo(t[(i + 1) % 3].p))) * ESC;
  tris.forEach((t) => { t.forEach((v, i) => { t[i] = { ...v, k: chave(v.p) }; }); poe(t); });
  for (let passo = 0, mudou = true; passo < 12 && mudou; passo++) { mudou = false; for (const [k, lote] of inc) {
    if (fixos.has(k) || !lote.size) continue; const ts = [...lote], regs = new Set(ts.map(reg)); if (regs.size > 2) continue;
    const viz = new Map(); for (const t of ts) for (const v of t) if (v.k !== k) { if (!viz.has(v.k)) viz.set(v.k, { v, l: [] }); viz.get(v.k).l.push(t); } if ([...viz.values()].some((q) => q.l.length !== 2)) continue;
    let cand = [...viz.values()]; const eu = ts[0].find((v) => v.k === k);
    if (regs.size === 2) { cand = cand.filter((q) => reg(q.l[0]) !== reg(q.l[1])); if (cand.length !== 2) continue; const [a, b] = cand.map((q) => q.v.p), d = b.clone().sub(a), t = eu.p.clone().sub(a).dot(d) / d.lengthSq(); if (t < 0.02 || t > 0.98 || a.clone().addScaledVector(d, t).distanceTo(eu.p) * ESC > (new Set(ts.map((q) => q.org)).size === 1 ? 0.7 : 0.06)) continue; }
    const antes = Math.min(...ts.map(altura)); let melhor = null;
    for (const { v: u } of cand) {
      let comum = 0; const vu = new Set(); for (const t of inc.get(u.k)) for (const v of t) vu.add(v.k); for (const q of viz.keys()) if (q !== u.k && vu.has(q)) comum++; if (comum !== 2) continue;
      const novos = ts.filter((t) => !t.some((v) => v.k === u.k)).map((t) => { const r = reg(t), canto = ts.find((q) => reg(q) === r && q.some((v) => v.k === u.k))?.find((v) => v.k === u.k); return canto && Object.assign(t.map((v) => (v.k === k ? canto : v)), { org: t.org, id: t.id, n0: cruz(...t) }); });
      if (novos.some((t) => !t || cruz(...t).dot(t.n0) <= 0)) continue; const h = Math.min(99, ...novos.map(altura)); if (h < Math.min(0.5, antes)) continue; if (!melhor || h > melhor.h) melhor = { h, novos };
    }
    if (!melhor) continue; ts.forEach(tira); melhor.novos.forEach(poe); mudou = true;
  } }
  return [...new Set([...inc.values()].flatMap((s) => [...s]))];
}

/** Aplica as manchas e os riscos às faces de um bloco. Manchas: `{ g, mix, fio }` (`fio`: largura do traço no contorno). Linhas: `{ pts, larg, cheia }` na superfície desenrolada (as que não são cheias afinam nas pontas).
 *  Devolve as faces e os trechos de traço: cada ponta com posição, pesos e as duas direções em que o traço cresce. */
export function recortar(tris, { manchas = [], linhas = [], mapa, px, ESC }) {
  const fixos = new Set(tris.flatMap((t) => t.map((v) => chave(v.p)))); tris.forEach((t, i) => { t.org = i; t.id = 0; });
  manchas.forEach((m, i) => { tris = cortar(tris, m, i + 1, px, ESC); }); tris = enxugar(tris, fixos, ESC);
  const segs = [], pontas = new Map(), ponta = (v, c, a, b, l) => { const k = c + '|' + v.k; if (!pontas.has(k)) pontas.set(k, { p: v.p, w: v.w, a: new T.Vector3(), b: new T.Vector3(), l }); const q = pontas.get(k); q.a.add(a); q.b.add(b); return q; };
  const arestas = new Map(); for (const t of tris) for (let i = 0; i < 3; i++) { const a = t[i].k, b = t[(i + 1) % 3].k, k = a < b ? a + '/' + b : b + '/' + a; if (!arestas.has(k)) arestas.set(k, []); arestas.get(k).push([t, i]); }
  for (const l of arestas.values()) {
    if (l.length !== 2 || l[0][0].id === l[1][0].id) continue; l.sort((a, b) => b[0].id - a[0].id); const id = l[0][0].id, fio = manchas[id - 1].fio; if (!fio) continue; const [[t, i], [s]] = l, a = t[i], b = t[(i + 1) % 3], u = b.p.clone().sub(a.p).normalize();
    const da = cruz(...t).normalize().cross(u), db = u.clone().cross(cruz(...s).normalize()); segs.push([ponta(a, 'c' + id, da, db, fio), ponta(b, 'c' + id, da, db, fio)]);
  }
  linhas.forEach(({ pts, larg = 0.7, cheia = false }, n) => {
    const P = mapa.caminho(pts), tam = P.slice(1).map((q, i) => Math.hypot(q[0] - P[i][0], q[1] - P[i][1])), total = tam.reduce((a, b) => a + b, 0);
    for (const t of tris) { if (t.some((v) => !Number.isFinite(v.u))) continue; for (const volta of [-1, 0, 1]) {
      const Q = t.map((v) => [(v.u + volta * mapa.N) * mapa.L, px(v)[1]]), D = (Q[1][0] - Q[0][0]) * (Q[2][1] - Q[0][1]) - (Q[2][0] - Q[0][0]) * (Q[1][1] - Q[0][1]); if (Math.abs(D) < 0.01) continue;
      const bari = ([x, y]) => { const b = ((x - Q[0][0]) * (Q[2][1] - Q[0][1]) - (Q[2][0] - Q[0][0]) * (y - Q[0][1])) / D, c = ((Q[1][0] - Q[0][0]) * (y - Q[0][1]) - (x - Q[0][0]) * (Q[1][1] - Q[0][1])) / D; return [1 - b - c, b, c]; }; let andou = 0;
      for (let i = 0; i < tam.length; i++) {
        const A = bari(P[i]), B = bari(P[i + 1]); let t0 = 0, t1 = 1; for (let k = 0; k < 3; k++) { const d = B[k] - A[k]; if (Math.abs(d) < 1e-9) { if (A[k] < 0) t1 = -1; } else if (d > 0) t0 = Math.max(t0, -A[k] / d); else t1 = Math.min(t1, -A[k] / d); }
        const em = (s) => { const v = mistura(t, A.map((x, k) => Math.max(0, x + (B[k] - x) * s))), f = andou + tam[i] * s; return [{ ...v, k: chave(v.p) }, cheia ? larg : larg * Math.min(1, 0.12 + Math.min(f, total - f) / 9)]; };
        if (t1 - t0 > 1e-4) { const [a, la] = em(t0), [b, lb] = em(t1), u = b.p.clone().sub(a.p); if (u.lengthSq() > 1e-10) { const d = cruz(...t).cross(u).normalize(), e = d.clone().negate(); segs.push([ponta(a, 'l' + n, d, e, la), ponta(b, 'l' + n, d, e, lb)]); } }
        andou += tam[i];
      }
    } }
  });
  for (const q of pontas.values()) { q.a.normalize(); q.b.normalize(); }
  return { tris, riscos: segs };
}

/** Transforma os trechos em faces de traço na pose T; `par` traz também a cópia espelhada do outro lado do corpo. */
export function fitas(riscos, { abre, abreDir, par, CX, troca }) {
  const sai = [], vert = (q, d) => ({ p: abre(q.p, q.w), w: q.w, nt: abreDir(d, q.w).multiplyScalar(q.l), uv: [0.5, 0.5], ao: 1 });
  const outro = (v) => ({ ...v, p: new T.Vector3(2 * CX - v.p.x, v.p.y, v.p.z), nt: new T.Vector3(-v.nt.x, v.nt.y, v.nt.z), w: new Map([...v.w].map(([j, x]) => [troca[j], x])) });
  for (const [a, b] of riscos) { const q = [vert(a, a.a), vert(b, b.a), vert(b, b.b), vert(a, a.b)]; for (const l of par ? [q, q.map(outro)] : [q]) for (const f of [[l[0], l[1], l[2]], [l[0], l[2], l[3]]]) sai.push(Object.assign(f, { zona: 'tinta', peca: 'tracos' })); }
  return sai;
}

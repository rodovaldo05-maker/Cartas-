// Ferramentas de armadura: chapas com moldura, frisos, cravos, mechas e fitas que acompanham o corpo. Usado por corpo-imperial.mjs e corpo-lord.mjs.
// Os pontos são os da folha de cada um, [d, y, p]; `medida` diz como levá-los para metros.
import * as T from 'three';
import { V } from './kit-blocos.mjs';
const X = V(1, 0, 0), Y = V(0, 1, 0), Z = V(0, 0, 1);

// ---------- matérias: a mistura de cada ponto é [força, relevo, tom (0,5 = neutro), matéria] ----------
// matéria: 0 placa (cor da peça), 0,07 ouro de verdade (não muda com as cores), 0,1 ouro na cor da peça, 0,2 ouro do corpo, 0,4 couro do corpo, 0,5 couro na cor da peça, 0,6 pano na cor da peça, 0,7 pano da capa, 0,8 prata, 1 aceso. força: no pano e na prata, o quanto escurece; no aceso, o quanto brilha. relevo: 1 = detalhe miúdo, com contorno fino.
export const PLACA = (t = 0.5) => [0, 0, t, 0], OURO = (t = 0.5) => [0, 0, t, 0.2], OUROP = (t = 0.5) => [0, 0, t, 0.1], COURO = (t = 0.5) => [0, 0, t, 0.4], COUROP = (t = 0.5) => [0, 0, t, 0.5], PANO = (t = 0.5, k = 0) => [k, 0, t, 0.6], PANOC = (t = 0.5, k = 0) => [k, 0, t, 0.7], PRATA = (t = 0.5) => [0, 0, t, 0.8], OUROF = (t = 0.5) => [0, 0, t, 0.07], ACESO = (k = 0.5) => [k, 0, 0.5, 1], fino = (m) => [m[0], 1, m[2], m[3]];

/** `kit`: o que criarKit devolve. `medida`: { ESC, PERFIL, dx, fy, pz } da folha. */
export function criarArmadura({ estado, OITO, unico, loft, volume, placa, moldura, malha, pousa }, { ESC, PERFIL, dx, fy, pz }) {
  /** Tom pela direção da face, como nas facetas pintadas da folha: claro para cima e para a frente, escuro para baixo. */
  const facetas = (k, luz = V(-0.2, 0.85, 0.45).normalize()) => (l) => l.map((t) => { const n = t[1].p.clone().sub(t[0].p).cross(t[2].p.clone().sub(t[0].p)).normalize(), x = k * n.dot(luz); return t.map((v) => ({ ...v, mix: v.mix.map((m, i) => (i === 2 && v.mix[3] < 0.95 ? T.MathUtils.clamp(m + x, 0.08, 0.86) : m)) })); });
  const cor = (m, zona = 'principal') => { estado.zona = zona; estado.mix = typeof m === 'function' ? m : () => m; }, breu = () => cor(PLACA(0.2));
  const FIO = PLACA(0.68), comP = (l, w) => l.map((k) => Object.assign(dx(k), { w: k[3] || w })), D = (rows) => rows.map((l) => l.map((k) => dx(k).toArray())), px = (v) => v / ESC;
  const oct = (d, y, p, a, b, w, { c = 0.5, incl = 0 } = {}) => [OITO(c).map(([u, v]) => dx([d + u * a, y + v * incl, p - v * b])), w]; // `incl`: a frente do anel desce
  const chapa = (peca, rows, op = {}) => placa(peca, op.tag || 'placa', D(rows), { esp: 0.05, bisel: 0.008, borda: FIO, ...op });
  const pts = (o) => Object.fromEntries(Object.entries(o).map(([n, k]) => [n, Object.assign(k.isVector3 ? k.clone() : dx(k), k[3] ? { w: k[3] } : {})]));
  /** Peça simétrica numa malha só: descreve uma metade (primeira coordenada ≥ 0) e completa a outra. `em` leva [u, v, h] para o espaço da folha. */
  const central = (peca, tag, o, faces, w, em, op = {}) => { const P = {}, eixo = new Set(); for (const [n, k] of Object.entries(o)) { P[n] = em(k); if (k[0]) P[n + "'"] = em([-k[0], ...k.slice(1)]); else eixo.add(n); } const outro = (f) => f.split(' ').map((n) => (/^[+@-]/.test(n) || eixo.has(n) ? n : n + "'")).join(' '); malha(peca, tag, P, faces.flatMap((f) => (f.includes("'") ? [f] : [f, outro(f)])), w, { ...op, raiz: true }); };
  /** Fita chata que acompanha o corpo: `larg` ao longo da superfície, `gros` para fora. `c`: [d, p] do miolo do membro; ou `n`: o lado de fora, fixo. */
  const fita = (peca, tag, l, larg, gros, w, { c = [0, PERFIL], n = null, fecha = false, par = true, vinco = 0, cai = 0, mixes = null } = {}) => {
    const P = l.map((k) => (k.isVector3 ? k : dx(k))), N = P.length, m = dx([c[0], 0, c[1]]).setY(0), F = P.map((q) => (n ? n.clone() : q.clone().setY(0).sub(m)).normalize());
    const anel = P.map((q, i) => { const a = P[fecha ? (i + N - 1) % N : Math.max(0, i - 1)], b = P[fecha ? (i + 1) % N : Math.min(N - 1, i + 1)], t = b.clone().sub(a).normalize(), f = F[i].clone().addScaledVector(t, -F[i].dot(t)).normalize(), u = t.clone().cross(f).normalize(), L1 = px(Array.isArray(larg) ? larg[i] : larg), G = px(gros); if (cai) f.addScaledVector(Y, -cai).normalize(); return [[-1, -0.4], [-1, 0.5], [-0.5, 1], [vinco ? 0 : 0.5, 1 + vinco], [1, 0.5], [1, -0.4]].map(([x, y]) => q.clone().addScaledVector(u, x * L1).addScaledVector(f, y * G)); });
    if (fecha) moldura(peca, tag, anel, w, { par }); else loft(peca, tag, anel.map((s, i) => [s, Array.isArray(w) ? w[i] : l[i][3] || w]), { par });
  };
  /** Friso fino pousado sobre o que já foi desenhado: pontos [d, y] vistos de frente (ou [p, y] de lado, com `lado`). */
  const risca = (peca, l, larg, w, { lado = 0, par = true, alto = 2.4, serve = () => true, tag = 'friso' } = {}) => { const n = lado ? V(lado, 0, 0) : Z, P = l.map(([a, y]) => { const q = lado ? V(0, fy(y), pz(a)) : V(px(a), fy(y), 0); return pousa(q, n, (t) => serve(t) && !/friso|cravo/.test(t.tag)); }); if (P.every(Boolean)) fita(peca, tag, P, larg, alto, w, { n, par }); };
  const cravo = (peca, k, n, r, w, { par = true, alto = 0.7, lados = 6 } = {}) => { const o = k.isVector3 ? k : dx(k), N = n.clone().normalize(), U = (Math.abs(N.y) > 0.9 ? X : Y).clone().cross(N).normalize(), W = N.clone().cross(U), perfil = Array.from({ length: lados }, (_, i) => [Math.cos(i / lados * 6.2832), Math.sin(i / lados * 6.2832)]); volume(peca, 'cravo', [[-0.6, 1], [0.12, 1], [alto, 0.45]].map(([h, q]) => [o.clone().addScaledVector(N, px(h * r)), px(r * q), px(r * q), w]), U, W, { perfil, par }); };
  /** Mecha: lâmina com quina no meio que nasce larga e termina em ponta. `l`: pontos (Vector3 ou [d, y, p]); `r`: meia largura em cada um; `cima`: o lado de fora. */
  const mecha = (peca, tag, l, r, cima, w, { par = true, grosso = 0.42, ponta = 0.04 } = {}) => { const P = l.map((k) => (k.isVector3 ? k : dx(k))), n = P.length; loft(peca, tag, P.map((q, i) => { const t = P[Math.min(n - 1, i + 1)].clone().sub(P[Math.max(0, i - 1)]).normalize(), N = (typeof cima === 'function' ? cima(i) : cima).clone(); N.addScaledVector(t, -N.dot(t)).normalize(); const U = N.clone().cross(t), k = px(Math.max(ponta, r[i])); return [[[1, 0], [0.15, grosso], [-1, 0], [0, -grosso * 0.8]].map(([x, y]) => q.clone().addScaledVector(U, x * k).addScaledVector(N, y * k)), Array.isArray(w) ? w[i] : w]; }), { par }); };
  const recuar = (P, N, k) => P.map((p, i) => { const n = P.length, a = p.clone().sub(P[(i + n - 1) % n]).normalize(), b = P[(i + 1) % n].clone().sub(p).normalize(), na = N[i].clone().cross(a).normalize(), nb = N[i].clone().cross(b).normalize(), m = na.clone().add(nb).normalize(); return p.clone().addScaledVector(m, k / Math.max(0.5, m.dot(na))); });
  /** Placa preta com moldura de ouro. `fora`: contorno em volta; `crista`: um ponto do miolo para cada canto (sem ela, o miolo sobe `dobra` px). `miolo`: por onde passa o membro, para saber o lado de fora. */
  const quadro = (peca, fora, w, { crista = null, dobra = 6, larg = 8, esp = 12, alto = 3, fundo = 3, tom = 0.5, tomO = 0.5, miolo = [0, 0, PERFIL], ouro = OURO, campo = PLACA, par = true } = {}) => {
    const P = fora.map(dx), n = P.length, c = P.reduce((s, p) => s.add(p), V()).divideScalar(n), area = V(); P.forEach((p, i) => area.add(p.clone().sub(c).cross(P[(i + 1) % n].clone().sub(c)))); area.normalize();
    const N = P.map((p, i) => p.clone().sub(P[(i + n - 1) % n]).cross(P[(i + 1) % n].clone().sub(p)).normalize()).map((v) => (v.dot(area) < 0 ? v.negate() : v).multiplyScalar(0.35).add(area).normalize()), s = area.dot(c.clone().sub(dx(miolo)).setY(0)) < 0 ? -1 : 1, F = N.map((v) => v.clone().multiplyScalar(s));
    const Q = recuar(P, N, px(larg)), at = (l, h) => l.map((p, i) => p.clone().addScaledVector(F[i], px(h))), C = crista ? crista.map(dx) : P.map((p) => p.clone().lerp(c, 0.55).addScaledVector(area, s * px(dobra))), quinas = [at(P, -esp), at(P, 0), at(P, alto).map((p, i) => p.lerp(at(Q, alto)[i], 0.32)), at(Q, alto * 0.6), at(Q, -esp * 0.8)];
    if (campo) { const pt = {}, B = at(Q, -fundo), z = [0]; P.forEach((p, i) => { pt['p' + i] = at(P, -fundo)[i].lerp(B[i], 0.6); pt['c' + i] = C[i]; }); for (let a = 1, b = n - 1; a <= b; a++, b--) { z.push(a); if (a !== b) z.push(b); } // o miolo é fechado em tiras, de um lado ao outro, e não em leque
      cor(campo(tom)); malha(peca, 'campo', pt, [...P.map((_, i) => `p${i} p${(i + 1) % n} c${(i + 1) % n} c${i}`), ...z.slice(2).map((q, i) => `c${z[i]} c${z[i + 1]} c${q}`)], w, { par, frente: area.clone().multiplyScalar(s).toArray(), funda: px(esp) }); }
    cor(ouro(tomO)); moldura(peca, 'moldura', P.map((_, i) => quinas.map((q) => q[i])), w, { par });
  };
  return { facetas, cor, breu, FIO, comP, D, px, oct, chapa, pts, central, fita, risca, cravo, mecha, recuar, quadro };
}

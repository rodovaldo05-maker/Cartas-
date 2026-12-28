// KAELEN — o núcleo do braço mecânico: a passiva Sincronia do Núcleo, a especial Ativação do Código e o agarrão Trava de Pulso. Os números estão em ./natureza-kaelen.js e ./golpes-kaelen.js; as animações, em ./animacoes/kaelen.js.
import * as T from 'three';

const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), dirDe = (a) => V(Math.sin(a), 0, Math.cos(a)), limita = (x) => Math.min(1, Math.max(0, x)), suave = (x) => { x = limita(x); return x * x * (3 - 2 * x); };
const TINTA = '#170d0a', PADRAO = '#ff9a2a';
/** Sorteio fixo: a rajada tem sempre o mesmo desenho torto. */
const sorte = (i, k = 0) => { const x = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return x - Math.floor(x); };

/** Os tons da energia dele: os da folha, ou a mesma escada na cor que o jogador escolheu. */
const tonsDe = (b) => { const e = b.visual.energia; if (e.toLowerCase() === PADRAO) return { fundo: '#d9430c', forte: '#ff7a1a', claro: '#ffc65a', luz: '#fff0d0' }; const c = new T.Color(e), h = {}; c.getHSL(h); const f = (l, s = h.s) => '#' + new T.Color().setHSL(h.h, s, l).getHexString(); return { fundo: f(h.l * 0.62), forte: f(h.l * 0.92), claro: f(0.5 + h.l * 0.5 * 0.55), luz: f(0.93) }; };

/** Junta triângulos soltos, um tom por face. `F`: [a, b, c, tom]. */
const malhaDe = (F) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(F.flatMap(([a, b, c]) => [...a, ...b, ...c]), 3)); g.setAttribute('tom', new T.Float32BufferAttribute(F.flatMap(([, , , t]) => [t, t, t]), 1)); return g; };
/** Uma lâmina de luz: comprida, de seção torta, afinada nas duas pontas. Nasce em `r0` do eixo, abre até `r1`, e acaba em `z1`. */
const lamina = (a, r0, r1, z0, z1, larg, tom) => { const u = [Math.cos(a), Math.sin(a)], v = [-u[1], u[0]], p = (r, l, z) => [u[0] * r + v[0] * l, u[1] * r + v[1] * l, z], zm = z0 + (z1 - z0) * 0.24, ponta = p(r1, 0, z1), cauda = p(r0 * 0.3, 0, z0), B = [p(r0 - larg * 0.5, 0, zm), p(r0, larg, zm + 0.06), p(r0 + larg * 0.7, 0, zm + 0.1), p(r0, -larg, zm + 0.03)], F = []; for (let i = 0; i < 4; i++) { const t = tom + [0, 1, 1, 0][i]; F.push([B[i], B[(i + 1) % 4], ponta, t], [B[(i + 1) % 4], B[i], cauda, t]); } return F; };
/** O traço de tinta: cada parte engorda em volta do próprio eixo, na mesma grossura do começo ao fim. */
const contorno = (partes, k, z) => malhaDe(partes.flatMap((F) => {
  const P = F.flatMap(([a, b, c]) => [a, b, c]), media = (l) => [0, 1, 2].map((i) => l.reduce((n, q) => n + q[i], 0) / l.length), m = media(P), zs = P.map((q) => q[2]), a = Math.min(...zs), b = Math.max(...zs), A = media(P.filter((q) => q[2] - a < 0.03)), B = media(P.filter((q) => b - q[2] < 0.03));
  const incha = (q) => { const t = (q[2] - a) / (b - a || 1), d = [0, 1].map((i) => q[i] - A[i] - (B[i] - A[i]) * t), L = Math.hypot(...d) || 1; return [q[0] + d[0] / L * k, q[1] + d[1] / L * k, q[2] + Math.sign(q[2] - m[2]) * z]; };
  return F.map(([x, y, w, t]) => { const n = V(...y).sub(V(...x)).cross(V(...w).sub(V(...x))), fora = V(...media([x, y, w])).sub(V(...m)); return n.dot(fora) < 0 ? [incha(x), incha(w), incha(y), t] : [incha(x), incha(y), incha(w), t]; }); // todas as faces para fora: só o avesso é pintado
}));
/** A rajada, com 1 m de comprimento em +z: as lâminas de fora, a lança clara do meio e a crista que corre na frente. Feita uma vez só. */
const RAJADA = (() => { let feita; return () => feita ??= (() => {
  const fora = [], n = 11; for (let i = 0; i < n; i++) { const a = i / n * 6.283 + (sorte(i) - 0.5) * 0.4, k = 0.62 + 0.38 * sorte(i, 1); fora.push(lamina(a, 0.1, 0.16 + 0.24 * sorte(i, 2), 0, k, 0.085 + 0.04 * sorte(i, 3), i % 3 ? 1 : 0)); }
  const meio = []; for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283, b = (i + 1) / 6 * 6.283, r = (x) => 0.1 + 0.03 * sorte(x % 6, 7), p = (x, i2) => [Math.cos(x) * r(i2), Math.sin(x) * r(i2), 0.2]; meio.push([p(a, i), p(b, i + 1), [0, 0, 1.04], 2 + (i % 2)], [p(b, i + 1), p(a, i), [0, 0, -0.06], 2]); }
  const crista = []; for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283 + (sorte(i, 4) - 0.5) * 0.3, l = 0.2 + 0.1 * sorte(i, 5), p = (x, r, z) => [Math.cos(x) * r, Math.sin(x) * r, z], r1 = 0.78 + 0.3 * sorte(i, 6), A = p(a - l, 0.5, 0), B = p(a + l, 0.52, 0.02), C = p(a, r1, -0.34), D = p(a, 0.4, 0.2); crista.push([[A, B, C, 1], [A, D, B, 2], [A, C, D, 1], [B, D, C, 2]]); }
  return { fora: malhaDe(fora.flat()), foraT: contorno(fora, 0.022, 0.012), meio: malhaDe(meio), crista: malhaDe(crista.flat()), cristaT: contorno(crista, 0.03, 0.02) };
})(); })();
/** Pinta os tons de uma peça com as cores de quem a soltou. */
const pinta = (g, cores) => { const c = new T.Color(), t = g.attributes.tom, C = new Float32Array(t.count * 3), n = g.clone(); for (let i = 0; i < t.count; i++) c.set(cores[Math.min(cores.length - 1, t.getX(i))]).toArray(C, i * 3); n.setAttribute('color', new T.BufferAttribute(C, 3)); return n; };

export function criarNucleo({ fx, som, jogo, treme, para }) {
  /** O material dos golpes dele: faísca de metal e, nos fortes, um arco curto de energia. */
  fx.impactoDoCodigo = (p, dir, forte, cores) => { fx.centelhas(p, forte ? 16 : 8, [cores[2], cores[1], '#d5d9e0'], { f: forte ? 10 : 8, t: 0.12, dir, d: 0.36, g: 9, alonga: 1.7 }); if (forte) for (let i = 0; i < 3; i++) { const l = dir.clone().multiplyScalar(0.7).add(V().randomDirection()).normalize(); fx.raio(p, p.clone().addScaledVector(l, 0.6 + 0.4 * Math.random()), { cores: [cores[0], cores[1]], miolo: cores[2], larg: 0.06, dur: 0.16 }); } };
  const osso = (b, n) => b.osso(n, V()), noBraco = (b, k) => osso(b, 'LeftForeArm').lerp(osso(b, 'LeftHand'), k), ombro = (b) => osso(b, 'LeftArm').addScaledVector(V(Math.cos(b.raiz.rotation.y), 0, -Math.sin(b.raiz.rotation.y)), 0.13);
  const punho = (b) => osso(b, 'LeftHand').add(noBraco(b, 1).sub(noBraco(b, 0.7)));
  const cores = new WeakMap(), pecas = (b) => { const e = b.visual.energia; let P = cores.get(b); if (P?.e !== e) { const t = tonsDe(b), l = [t.fundo, t.forte, t.claro, t.luz], R = RAJADA(); P = { e, t, l, fora: pinta(R.fora, l), meio: pinta(R.meio, [t.claro, t.claro, t.luz, '#ffffff']), crista: pinta(R.crista, l) }; cores.set(b, P); } return P; };
  const chapado = (op = {}) => new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide, fog: false, ...op }), traco = () => new T.MeshBasicMaterial({ color: TINTA, side: T.BackSide, fog: false });

  /** A rajada do punho: estoura inteira em três quadros, corre para a frente e afina até sumir. Nada nela fica transparente: some como risco de tinta. */
  function rajada(b, de, f, alcance, cheio) {
    const P = pecas(b), o = new T.Group(), g = cheio ? 1.3 : 1, dur = cheio ? 0.5 : 0.42; o.position.copy(de); o.quaternion.setFromUnitVectors(V(0, 0, 1), f);
    const duas = (geo, linha) => { const q = new T.Group(); for (const m of [new T.Mesh(geo, chapado()), linha && new T.Mesh(linha, traco())]) if (m) { m.frustumCulled = false; q.add(m); } o.add(q); return { q }; }, R = RAJADA(), fora = duas(P.fora, R.foraT), meio = duas(P.meio), crista = duas(P.crista, R.cristaT);
    fx.nasceNaCor(o, dur, (k) => {
      const t = k * dur, abre = 1 - (1 - limita(t / 0.06)) ** 3, some = suave((t - 0.1) / (dur - 0.14)), corre = 1 - (1 - limita(t / (dur * 0.8))) ** 2, L = alcance * (0.35 + 0.65 * abre);
      const r = g * abre * (1 - some) * (1 + 0.12 * Math.sin(t * 90)); fora.q.scale.set(Math.max(1e-3, r * 1.15), Math.max(1e-3, r * 1.15), L * (1 - 0.35 * some)); fora.q.position.z = L * 0.35 * some; fora.q.rotation.z = t * 1.6; fora.q.visible = r > 0.02;
      const m = g * abre * (1 - suave((t - 0.05) / (dur * 0.62))); meio.q.scale.set(Math.max(1e-3, m * 1.1), Math.max(1e-3, m * 1.1), L * 0.98); meio.q.rotation.z = -t * 3; meio.q.visible = m > 0.02;
      const c = g * (0.34 + 0.62 * corre), fim = 1 - suave((t - dur * 0.42) / (dur * 0.58)); crista.q.position.z = alcance * (0.16 + 0.84 * corre); crista.q.scale.set(c, c, Math.max(1e-3, (0.9 + 0.7 * corre) * fim)); crista.q.rotation.z = 0.5 + t * 2.2; crista.q.visible = fim > 0.03; // achata até virar linha
    });
  }
  /** As linhas do braço soltando faísca: `k` de 0 a 1. */
  const chispa = (b, k) => { const t = pecas(b).t, p = noBraco(b, Math.random()); fx.centelhas(p, 1 + Math.round(2 * k), [t.luz, t.claro, t.forte], { f: 2.2 + 3 * k, t: 0.06, d: 0.26, g: 7, alonga: 1.4, raio: 0.06 }); };

  /** Um ponto a mais no núcleo. */
  function acertou(eu, g) {
    if (/^habilidade/.test(eu.acao || '')) return; const S = eu.nat.sincronia, b = eu.b, P = pecas(b), antes = eu.sinc; eu.sinc = Math.min(S.max, antes + 1); eu.tSinc = S.dura; eu.tEsperaH = Math.max(0, eu.tEsperaH - S.corta);
    b.acender(P.t.forte, 0.45 + 0.2 * eu.sinc, eu.sinc >= S.max && antes < S.max); b.carga = Math.max(b.carga, 0.35 + 0.2 * eu.sinc);
    if (g?.ferro) { const p = punho(b); fx.centelhas(p, g.forte ? 12 : 7, [P.t.luz, P.t.claro, '#c9ccd2'], { f: g.forte ? 9 : 7, t: 0.1, dir: dirDe(eu.dir).setY(0.3), d: 0.3, g: 10, alonga: 1.6, raio: 0.06 }); } // o ferro risca fogo no que acerta
    if (eu.sinc > antes) { som('nucleo_liga', eu, { tom: 0.92 + 0.07 * eu.sinc, forca: eu.sinc >= S.max ? 0.9 : 0.5 }); fx.centelhas(ombro(b), 4, [P.t.luz, P.t.claro], { f: 3, t: 0.06, d: 0.3, g: 6, raio: 0.06 }); }
    if (eu.sinc >= S.max && antes < S.max) { const p = ombro(b); fx.clarao(p, P.t.forte, 0.55); for (let i = 0; i < 4; i++) chispa(b, 1); } // os três: o núcleo encaixa
  }

  return {
    acertou,
    inicios: {
      /** Começo da ação `habilidade`: o que se vê é o aviso. Ombro, antebraço, e só então o soco. */
      ativacao(eu) {
        const b = eu.b, P = pecas(b), vivo = () => eu.acao === 'habilidade' && !eu.travado; eu.cheioH = eu.sinc >= eu.nat.sincronia.max; som('nucleo_carga', eu);
        eu.depois(4, () => { if (!vivo()) return; const p = ombro(b); som('nucleo_liga', eu); b.acender(P.t.forte, 1.1, true); b.carga = 0.7; fx.clarao(p, P.t.forte, 0.5); fx.centelhas(p, 8, [P.t.luz, P.t.claro, P.t.forte], { f: 4, t: 0.08, d: 0.35, g: 6, raio: 0.08 }); });
        eu.depois(15, () => { if (!vivo()) return; const f = dirDe(eu.dir), L = eu.distancia() - eu.folga; b.acender(P.t.claro, 1.3); fx.poeira(eu.p, 8, 3); eu.encara(8); if (L > 1.5) eu.emp.addScaledVector(f, Math.min(6, (L - 1.4) * 5)); }); // um passo para dentro, junto com o soco
      },
      /** Passo de rua: a sola raspa, e o braço de ferro deixa um risco aceso. */
      codigo(eu) { const P = pecas(eu.b), tras = eu.dirDash.clone().negate(); fx.poeira(eu.p, 7, 3); fx.centelhas(noBraco(eu.b, 0.6), 8, [P.t.luz, P.t.claro, P.t.forte], { f: 5, t: 0.09, d: 0.3, g: 4, dir: tras, alonga: 2, raio: 0.1 }); eu.b.acender(P.t.forte, 0.7); },
    },
    passos: {
      codigo(eu, k) { const P = pecas(eu.b); if (eu.noChao && k < 0.75) { fx.poeira(eu.p, 1, 1.2); if (Math.random() < 0.7) fx.estilhaca(noBraco(eu.b, 0.8), 1, [P.t.claro, P.t.forte], { f: 1.2, g: 0, t: 0.09, d: 0.22, dir: eu.dirDash.clone().negate(), alonga: 3, raio: 0.05 }); } if (k > 0.12 && eu.marcos < 1) { eu.marcos = 1; fx.fantasma(eu.b, ['#241c1a', P.t.forte], 0.2, 0.42); } }, // uma pós-imagem só, curta
    },
    ativas: {
      /** O soco. Com os três pontos do núcleo cheios, a rajada sai maior, vai mais longe e parte dela passa pela guarda. */
      ativacao(eu, g) {
        const A = eu.nat.ativacao, b = eu.b, r = eu.rival, f = dirDe(eu.dir), P = pecas(b), cheio = eu.cheioH, R = A.alcance * (cheio ? A.cheio.alcance : 1), de = punho(b), c = eu.p.clone().addScaledVector(f, 0.6).setY(0); eu.cheioH = false; if (cheio) eu.sinc = eu.tSinc = 0;
        som('nucleo_descarga', eu, cheio ? { forca: 1.15, tom: 0.92 } : undefined); treme(cheio ? 0.3 : 0.24); b.carga = 1.2; b.acender(P.t.claro, 1.5); const alvo = r ? r.p.y + Math.min(1.75, Math.max(1.15, de.y - 0.1 - r.p.y)) : de.y, rumo = f.clone(); if (r && !r.fora) rumo.setY(Math.max(-0.3, Math.min(0.3, (alvo - de.y) / Math.max(1.2, r.p.distanceTo(eu.p))))).normalize(); const solta = (ate) => rajada(b, de, rumo, ate, cheio);
        fx.clarao(de.clone().addScaledVector(f, 0.15), P.t.forte, cheio ? 1.25 : 0.95); const cauda = [P.t.luz, P.t.claro, P.t.forte, P.t.fundo];
        fx.estilhaca(de, cheio ? 34 : 24, cauda, { f: 13, g: 2, t: 0.17, d: 0.42, dir: f, firme: 0.82, alonga: 2.4, raio: 0.12 }); fx.centelhas(de, cheio ? 22 : 15, [P.t.luz, P.t.claro, P.t.forte], { f: 11, g: 9, t: 0.11, d: 0.45, dir: f.clone().setY(0.16), firme: 0.7, alonga: 1.6 });
        for (let i = 1; i <= 3; i++) { const p = c.clone().addScaledVector(f, i * R * 0.24); fx.poeira(p, 4, 3.2); fx.pedras(p.setY(0.08), 2, ['#6b625c', '#8a7f76'], { f: 3.6, t: 0.07, d: 0.55, g: 13, dir: f.clone().setY(0.8) }); } // o vento da rajada levanta o chão no caminho
        eu.emp.addScaledVector(f, -2.4); if (!r || r.fora || r.morto) return solta(R - 0.7);
        const d = r.p.clone().sub(eu.p), alto = d.y; d.y = 0; const ao = d.dot(f), lado = Math.abs(d.x * f.z - d.z * f.x), corpo = r.nat.raio * 0.7; if (ao < -0.2 || ao > R + corpo || lado > 0.42 + ao * 0.1 + corpo || Math.abs(alto) > 1.7) return solta(R - 0.7);
        const ponto = r.p.clone().setY(alvo).addScaledVector(f, -corpo), z = r.ferir(g.dano * (cheio ? A.cheio.dano : 1), f, true, ponto, true, { ...g, ...(cheio && { fura: A.cheio.fura, empurra: g.empurra * 1.2 }) }); solta(z === 'acertou' ? R - 0.7 : Math.max(0.7, de.distanceTo(ponto))); if (!z || z === 'aparou') return; // na guarda, a rajada se abre na frente do escudo dele
        fx.clarao(ponto, P.t.claro, 1.05); fx.estilhaca(ponto, 14, cauda, { f: 9, g: 4, t: 0.16, d: 0.5, dir: f, alonga: 1.8 }); if (z !== 'acertou') return;
        eu.conectou(g); r.b.corBrilho = new T.Color(P.t.claro); r.b.brilho = 1.2; r.b.acender(P.t.forte, 1.1); // a luz da rajada cola no corpo dele
        for (const q of [5, 10, 15]) r.depois(q, () => { if (!r.fora) fx.centelhas(r.p.clone().setY(r.p.y + 0.9), 3, [P.t.claro, P.t.forte], { f: 1.6, g: 3, t: 0.07, d: 0.4, raio: 0.3 }); });
      },
    },
    /** TRAVA DE PULSO. A cada quadro (`t`: o tempo da ação `arremessar`): a mão de carne prende o pulso, a de ferro puxa pelo ombro, o joelho sobe, e um empurrão curto deixa o rival de guarda aberta. Ele não cai. */
    agarrao(eu, o, t, dt, { vez, solta, A, f, perto }) {
      const b = eu.b, P = pecas(b), s = b.acoes.arremessar.solta, [bate] = b.acoes.arremessar.acerto, puxa = suave((t - 0.03) / 0.12), junta = suave((t - 0.28) / (bate - 0.28)), sai = suave((t - s + 0.07) / 0.12);
      o.p.copy(eu.p).addScaledVector(f, perto - 0.1 * puxa - 0.14 * junta + 0.1 * suave((t - bate) / 0.1)); o.p.y = 0; o.dir = Math.atan2(-f.x, -f.z); o.b.raiz.rotation.y = o.dir;
      b.segura = { em: { Left: ['RightArm', 0.96 * suave(t / 0.05) * (1 - sai), 0.02, 0.05, 0.05], Right: ['LeftForeArm', 0.95 * suave(t / 0.06) * (1 - suave((t - bate - 0.03) / 0.08)), 0, 0, 0.02] } };
      if (vez(0.05, 1)) { som('servo', eu); som('agarrar', eu); b.acender(P.t.forte, 0.9); fx.centelhas(osso(b, 'LeftHand'), 6, [P.t.luz, P.t.claro], { f: 3, t: 0.07, d: 0.3, g: 8, raio: 0.06 }); }
      if (vez(bate, 2)) { const p = osso(b, 'LeftLeg').addScaledVector(f, 0.08); som('forte', o); fx.impacto(p, f, true, eu.nat.estilo); fx.poeira(o.p, 6, 2.2); o.perde(A * 0.45); o.b.fazer('presoBate'); o.b.brilho = 1; para(6); treme(0.12); jogo.abalado = o; }
      if (vez(s, 3)) { solta(); b.carga = 0.8; o.ferir(A * 0.55, f, false, o.p.clone().add(V(0, 1.35, 0)).addScaledVector(f, -0.4), false, { hs: 4, empurra: 2.4, resto: 22, mais: 14, alvo: 'peito', arco: 1, membro: 'Left' }); acertou(eu, null); } // 36 quadros aberto; ele se refaz em 17: sobram uns 300 ms para emendar
    },
    /** A cada quadro da luta. */
    passo(eu, dt) {
      const b = eu.b, g = eu.golpe, S = eu.nat.sincronia; if (eu.sinc && (eu.tSinc -= dt) <= 0) { eu.sinc = 0; fx.centelhas(ombro(b), 3, ['#6b625c', pecas(b).t.fundo], { f: 1.2, t: 0.05, d: 0.35, g: 5 }); }
      if (eu.acao === 'habilidade' && g?.treme) { const t = b.tAcao, k = limita((t - 0.06) / (g.acerto[0] - 0.06)); if (t > 0.06 && t < g.acerto[0]) { b.carga = Math.max(b.carga, 0.4 + 1.1 * k); if (Math.random() < (0.3 + 0.6 * k) * dt * 60) chispa(b, k); eu.tAviso = (eu.tAviso || 0) - dt; if (eu.tAviso <= 0 && t > 0.1) { eu.tAviso = 0.045; const P = pecas(b), a = osso(b, 'LeftForeArm'), c = punho(b), fora = () => V(Math.random() - 0.5, Math.random() - 0.3, Math.random() - 0.5).multiplyScalar(0.24); fx.raio(a.add(fora()), c.add(fora()), { cores: [P.t.forte, P.t.claro], miolo: P.t.luz, larg: 0.035 + 0.03 * k, dur: 0.07, torto: 0.3, ramos: 1 }); } } }
      else if (eu.sinc >= S.max && b.raiz.visible && Math.random() < 5 * dt) chispa(b, 0.2); // cheio, o braço não se aguenta quieto
    },
  };
}

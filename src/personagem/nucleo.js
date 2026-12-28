// KAELEN — o núcleo do braço mecânico: a passiva Sincronia do Núcleo, o braço que carrega antes da transformação (./codigo.js) e o agarrão Trava de Pulso. Os números estão em ./natureza-kaelen.js e ./golpes-kaelen.js; as animações, em ./animacoes/kaelen.js.
import * as T from 'three';

const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), dirDe = (a) => V(Math.sin(a), 0, Math.cos(a)), limita = (x) => Math.min(1, Math.max(0, x)), suave = (x) => { x = limita(x); return x * x * (3 - 2 * x); };
const PADRAO = '#ff9a2a';

/** Os tons da energia dele: os da folha, ou a mesma escada na cor que o jogador escolheu. */
const tonsDe = (b) => { const e = b.visual.energia; if (e.toLowerCase() === PADRAO) return { fundo: '#d9430c', forte: '#ff7a1a', claro: '#ffc65a', luz: '#fff0d0' }; const c = new T.Color(e), h = {}; c.getHSL(h); const f = (l, s = h.s) => '#' + new T.Color().setHSL(h.h, s, l).getHexString(); return { fundo: f(h.l * 0.62), forte: f(h.l * 0.92), claro: f(0.5 + h.l * 0.5 * 0.55), luz: f(0.93) }; };

export function criarNucleo({ fx, som, jogo, treme, para }) {
  /** O material dos golpes dele: faísca de metal e, nos fortes, um arco curto de energia. */
  fx.impactoDoCodigo = (p, dir, forte, cores) => { fx.centelhas(p, forte ? 16 : 8, [cores[2], cores[1], '#d5d9e0'], { f: forte ? 10 : 8, t: 0.12, dir, d: 0.36, g: 9, alonga: 1.7 }); if (forte) for (let i = 0; i < 3; i++) { const l = dir.clone().multiplyScalar(0.7).add(V().randomDirection()).normalize(); fx.raio(p, p.clone().addScaledVector(l, 0.6 + 0.4 * Math.random()), { cores: [cores[0], cores[1]], miolo: cores[2], larg: 0.06, dur: 0.16 }); } };
  const osso = (b, n) => b.osso(n, V()), noBraco = (b, k) => osso(b, 'LeftForeArm').lerp(osso(b, 'LeftHand'), k), ombro = (b) => osso(b, 'LeftArm').addScaledVector(V(Math.cos(b.raiz.rotation.y), 0, -Math.sin(b.raiz.rotation.y)), 0.13);
  const punho = (b) => osso(b, 'LeftHand').add(noBraco(b, 1).sub(noBraco(b, 0.7)));
  const cores = new WeakMap(), pecas = (b) => { const e = b.visual.energia; let P = cores.get(b); if (P?.e !== e) cores.set(b, P = { e, t: tonsDe(b) }); return P; };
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
      /** Começo da transformação: o núcleo do ombro encaixa e o antebraço começa a carregar. */
      transforma(eu) {
        const b = eu.b, P = pecas(b); som('nucleo_carga', eu);
        eu.depois(4, () => { if (eu.acao !== 'habilidade' || eu.travado) return; const p = ombro(b); som('nucleo_liga', eu); b.acender(P.t.forte, 1.1, true); b.carga = 0.7; fx.clarao(p, P.t.forte, 0.5); fx.centelhas(p, 8, [P.t.luz, P.t.claro, P.t.forte], { f: 4, t: 0.08, d: 0.35, g: 6, raio: 0.08 }); });
      },
      /** Passo de rua: a sola raspa, e o braço de ferro deixa um risco aceso. */
      codigo(eu) { const P = pecas(eu.b), tras = eu.dirDash.clone().negate(); fx.poeira(eu.p, 7, 3); fx.centelhas(noBraco(eu.b, 0.6), 8, [P.t.luz, P.t.claro, P.t.forte], { f: 5, t: 0.09, d: 0.3, g: 4, dir: tras, alonga: 2, raio: 0.1 }); eu.b.acender(P.t.forte, 0.7); },
    },
    passos: {
      codigo(eu, k) { const P = pecas(eu.b); if (eu.noChao && k < 0.75) { fx.poeira(eu.p, 1, 1.2); if (Math.random() < 0.7) fx.estilhaca(noBraco(eu.b, 0.8), 1, [P.t.claro, P.t.forte], { f: 1.2, g: 0, t: 0.09, d: 0.22, dir: eu.dirDash.clone().negate(), alonga: 3, raio: 0.05 }); } if (k > 0.12 && eu.marcos < 1) { eu.marcos = 1; fx.fantasma(eu.b, ['#241c1a', P.t.forte], 0.2, 0.42); } }, // uma pós-imagem só, curta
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

// A cinemática que abre cada luta: as duas portas se abrem, vistas do alto da arquibancada; cada lutador sai do escuro do túnel, anda devagar até o lugar dele e fica em presença, enquanto a arena responde (chegadas/),
// e os dois se encontram no meio; na contagem de três segundos a câmera desce para trás do herói. Aqui ficam o roteiro e a câmera; main.js mostra os números e os botões. A câmera é uma tomada só do começo ao fim (trilho.js).
import * as T from 'three';
import { criarTrilho, mistura, calma, suave } from './trilho.js';

const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), limita = T.MathUtils.clamp, macio = (x) => { x = limita(x, 0, 1); return x * x * (3 - 2 * x); };
const CASA = 10, PERTO = 3, PASSADA = 0.85; // onde cada um termina a chegada, onde param frente a frente e com que pressa andam até lá
const CONTA = 3, IDA = 0.9; // a contagem; e quanto a câmera viaja pela arena antes de o segundo começar a entrar

/** `dupla`: [herói, rival]; `portas`: as do coliseu, na mesma ordem; `retrato`: tela em pé. Avisos: `conta(n)`, `fim()`. */
export function criarAbertura({ luzes, fx, som, treme, dupla, retrato, avisos }) {
  const LENTE = () => (retrato() ? 58 : 50), trilho = criarTrilho(); let fase = '', t = 0, marco = 0, tCena = 0, tMeio = 0, lente = 50, seco = false, plano = 0; const cab = V(), cabeca = V();
  const vez = (quando, n) => t >= quando && marco < n && (marco = n, true), cor = (l) => l.b.visual.energia, muda = (f) => { fase = f; t = 0; marco = 0; };
  const meio = (k, y) => (retrato() ? [V(-5.6 * k, 5.8 * k, -13.2 * k), V(0, y - 0.3, 0)] : [V(-11.6 * k, 4.7 * k, -0.6), V(0, y, 0)]), porte = (l) => (0.72 + 0.4 * l.nat.raio / 0.64) * (l.nat.haste ? 1.06 : 1), com = ([p, o]) => ({ p, o, f: LENTE() });
  // a arena inteira de lado, por cima das cabeças da arquibancada; no celular em pé a câmera corre de uma porta à outra
  let tPortas = 0; const portas = () => { const k = suave(tPortas / 3), c = macio((tPortas - 0.55) / 0.8); return com(retrato() ? [V(-15.5, 7.6, -5 + 10 * c), V(2, 2, -13.5 + 27 * c)] : [V(-21 + 1.6 * k, 8 - 1.3 * k, 0), V(1, 2.5, 0)]); };
  /** De um lutador para o outro: a câmera sobe, passa pela arena inteira e desce na outra porta. */
  const arena = () => com(retrato() ? [V(-8, 6.4, 1.5), V(3, 1.2, -1)] : [V(-11, 4.6, 0.5), V(3, 1.6, -0.5)]);
  // os dois andando para o meio: a câmera acompanha de lado e vai chegando
  const encontro = () => com(meio(0.75 + 0.4 * (1 - suave(tMeio / 3.4)), 1.9));
  /** Um plano de quem está entrando: { t, de, olha, ate, para, dura, f (abertura da lente: um valor ou [de, até]), com (a câmera anda com ele), cab (tudo é medido a partir da cabeça dele) }, em metros a partir do lugar dele: x para o lado da arquibancada, z para a frente. Depois de `dura`, a câmera ainda deriva um pouco: nada fica parado. */
  function cena(l, c, s, q) {
    return () => {
      const y = Math.max(0, (c.t - q.t) / q.dura + 0.12), w = y < 1 ? 1 - (1 - y) ** 1.6 : 0, x = y < 1 ? w * 0.92 + 0.08 * y : 1 + 0.1 * (1 - Math.exp(1 - y)), u = porte(l), em = retrato(), k = (q.com || q.cab ? u : 1) * (em ? q.em || 1.28 : 1), a = V(...q.de), b = V(...q.olha); if (q.ate) a.lerp(V(...q.ate), x); if (q.para) b.lerp(V(...q.para), x); b.y *= u; a.y *= q.com ? u : 1;
      a.sub(b).multiplyScalar(k).add(b); if (!q.cab) a.y = Math.max(0.2, a.y); const z = q.com ? c.z : 0, [f0, f1] = Array.isArray(q.f) ? q.f : [q.f, q.f], f = (f0 + (f1 - f0) * Math.min(1, x)) * (em ? 1.2 : 1);
      if (q.cab) return { p: V(cab.x - a.x, Math.max(0.2, cab.y + a.y), cab.z - s * a.z), o: V(cab.x - b.x, cab.y + b.y, cab.z - s * b.z), f };
      return { p: V(-a.x, a.y + (q.com ? c.alto : 0), s * (CASA - z - a.z)), o: V(-b.x, b.y + (q.com ? c.alto : 0), s * (CASA - z - b.z)), f };
    };
  }
  /** Passa de um plano ao outro de quem está entrando: a troca começa um pouco antes da hora marcada e termina um pouco depois, tanto mais longa quanto maior o caminho. */
  const troca = (l, s) => {
    const c = l.chegada, q = c?.C.planos[plano + 1]; if (!q || c.t < q.t - 1.4) return; const novo = cena(l, c, s, q), centro = () => l.p, dura = q.leva || calma(trilho.olha(), novo(), l.p);
    if (c.t >= q.t - dura * 0.55) { plano++; trilho.vai(novo, dura, { centro }); }
  };
  /** Fica no lugar da porta, escondido, até a vez dele. */
  const guarda = (l, s) => { l.nasce(0, s * CASA, s > 0 ? Math.PI : 0); l.b.raiz.visible = false; };
  const lado = (l) => (l === dupla()[1] ? 1 : -1), primeiro = (l) => cena(l, l.chegada, lado(l), l.chegada.C.planos[0]);
  const entra = (l, f) => { muda(f); plano = 0; l.rival.fora = true; l.fora = false; l.nasce(0, l.p.z, l.dir); const p = luzes.portas[f === 'heroi' ? 0 : 1]; if (!p.quer) p.abre(cor(l)); l.chega(p); cab.copy(l.b.osso('Head', cabeca)); };
  const saiu = (l) => { l.rival.fora = l.fora = false; };
  const conta = () => { for (let i = 0; i < CONTA; i++) if (vez(i, i + 1)) { avisos.conta(CONTA - i); som('conta'); if (!i) som('portao'); } };
  const comecaConta = () => { muda('conta'); for (const p of luzes.portas) p.fecha(); for (const l of dupla()) Object.assign(l, { en: 100, medo: 0, vaidade: false, fora: false }); conta(); };
  return {
    get fase() { return fase; }, get t() { return t; }, get plano() { return plano; }, /** Abertura da câmera. */ get lente() { return lente; }, /** Corte seco neste quadro. */ cortou() { const c = seco; seco = false; return c; },
    comeca() { const [h, r] = dupla(); guarda(h, -1); guarda(r, 1); for (const p of luzes.portas) p.fechada(); muda('portas'); tPortas = 0; trilho.zera(portas); },
    /** Pula quem está entrando (com a tela coberta pelo quadro anterior, que se desfaz); depois do herói, vai direto para a contagem, com os dois já frente a frente. */
    pula() {
      const [h, r] = dupla(); seco = true; if (/portas|rival|ida/.test(fase)) { saiu(r); r.nasce(0, PERTO + 1.6, Math.PI); for (const p of luzes.portas) p.abre(cor(p === luzes.portas[0] ? h : r)); entra(h, 'heroi'); trilho.zera(primeiro(h)); return; }
      saiu(h); h.nasce(0, -PERTO, 0); r.nasce(0, PERTO, Math.PI); tMeio = 9; trilho.zera(encontro); comecaConta();
    },
    fecha() { if (!fase) return; fase = ''; for (const l of dupla()) l.fora = false; for (const p of luzes.portas) p.fecha(); },
    /** Para onde o lutador anda nesta parte da cena. */
    mov(l) { const z = Math.abs(l.p.z), anda = !l.chegada && (fase === 'encontro' || (/ida|heroi/.test(fase) && l === dupla()[1])); return anda && (z > PERTO + 0.28 || z < PERTO - 0.5) ? V(0, 0, (z > PERTO ? -1 : 1) * (Math.sign(l.p.z) || (l === dupla()[1] ? 1 : -1)) * PASSADA) : V(); },
    /** O ponto em que a sombra é desenhada com nitidez. */
    foco() { const [h, r] = dupla(); return fase === 'rival' ? r.p : fase === 'heroi' ? h.p : V(); },
    passo(dt) {
      const [h, r] = dupla(); for (const l of [h, r]) { const c = l.chegada; if (c && !c.auge && c.t > c.C.auge) { c.auge = true; luzes.vibra(0.6); } } t += dt; tPortas += dt; if (/encontro|conta/.test(fase)) tMeio += dt; trilho.passo(dt); const l = fase === 'rival' ? r : h; if (l.chegada) cab.lerp(l.b.osso('Head', cabeca), 1 - Math.exp(-12 * dt));
      if (fase === 'portas') {
        if (vez(0.3, 1)) { luzes.portas[0].abre(cor(h)); luzes.portas[1].abre(cor(r)); som('portao'); for (const p of luzes.portas) fx.poeira(V(0, 0, p.s * 14.6), 12, 3); }
        if (vez(1.2, 3)) { treme(0.1); for (const p of luzes.portas) for (const x of [-2.6, 2.6]) fx.poeira(V(x, 0, p.s * 14.8), 7, 2.6); } if (t > 1.6) { entra(r, 'rival'); trilho.vai(primeiro(r), 2.5); }
      } else if (fase === 'rival') { troca(r, 1); if (!r.chegada) { saiu(r); muda('ida'); trilho.vai(arena, 2.2); } }
      else if (fase === 'ida') { if (t > IDA) { entra(h, 'heroi'); trilho.vai(primeiro(h), 2.7); } }
      else if (fase === 'heroi') { troca(h, -1); if (!h.chegada) { saiu(h); muda('encontro'); tMeio = 0; trilho.vai(encontro, 2.1); } }
      else if (fase === 'encontro') { const longe = [h, r].some((l) => l.chegada || Math.abs(l.p.z) > PERTO + 0.3 || Math.abs(l.p.z) < PERTO - 0.52 || !l.solto); if (longe && t < 6) marco = 0; else if (!marco) { marco = 1; tCena = t; } if (marco && t > tCena + 0.35) comecaConta(); }
      else if (fase === 'conta') { conta(); if (t >= CONTA) { fase = ''; avisos.fim(); } }
    },
    /** Câmera da cena: [lugar, para onde olha]. Na contagem, `luta` é a câmera normal, que ganha peso até o fim. */
    camera(luta) {
      let v = trilho.olha(); if (fase === 'conta') { v = mistura(v, { p: luta[0], o: luta[1], f: LENTE() }, suave(t / (CONTA - 0.1))); luta[0].copy(v.p); luta[1].copy(v.o); lente = v.f; return luta; }
      lente = v.f; return [v.p, v.o];
    },
  };
}

// A cinemática que abre cada luta, vista de lado e do alto, da beira da arena junto à arquibancada: as duas portas se abrem, cada lutador sai por uma com a entrada dele,
// os dois se encontram no meio e provocam; na contagem de três segundos a câmera desce para trás do herói. Aqui ficam o roteiro e a câmera; main.js mostra os nomes, os números e os botões.
import * as T from 'three';

const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), limita = T.MathUtils.clamp, macio = (x) => { x = limita(x, 0, 1); return x * x * (3 - 2 * x); };
const CASA = 10, PERTO = 3, PASSADA = 0.85; // onde cada um termina a entrada, onde param frente a frente e com que pressa andam até lá
const CONTA = 3;

/** `dupla`: [herói, rival]; `portas`: as do coliseu, na mesma ordem; `retrato`: tela em pé. Avisos: `nome(l)`, `cala()`, `conta(n)`, `fim()`. */
export function criarAbertura({ luzes, fx, som, treme, dupla, retrato, avisos }) {
  let fase = '', t = 0, marco = 0, tCena = 0; const de = { p: V(), o: V(), t: 9, s: 1 }, agora = { p: V(-20, 9, 0), o: V() }, volta = { p: V(), o: V() }; let lente = 58, lente0 = 58;
  const vez = (quando, n) => t >= quando && marco < n && (marco = n, true), cor = (l) => l.b.visual.energia, resta = (l) => (l.chegada ? l.b.acoes.entrada.dur - l.chegada.t : 0);
  /** Muda de plano: a câmera desliza do ponto em que está até o novo em `s` segundos. */
  const vai = (f, s = 0) => { fase = f; t = 0; marco = 0; de.p.copy(agora.p); de.o.copy(agora.o); de.s = s; de.t = 0; };
  const PLANOS = {
    // a arena inteira de lado, por cima das cabeças da arquibancada; no celular em pé a câmera corre de uma porta à outra
    portas: () => { const k = macio(t / 1.9), c = macio((t - 0.55) / 0.8); return retrato() ? [V(-15.5, 7.6, -5 + 10 * c), V(2, 2, -13.5 + 27 * c)] : [V(-21 + 1.6 * k, 8 - 1.3 * k, 0), V(1, 2.5, 0)]; },
    rival: () => porta(dupla()[1], 1), heroi: () => porta(dupla()[0], -1),
    // os dois andando para o meio: a câmera acompanha de lado e vai chegando
    encontro: () => meio(0.8 + 0.36 * (1 - macio(t / 2)), 2), // na provocação, olha mais para cima: as cenas são altas. Em pé, os dois não cabem de lado: a câmera pega o auge do rival e corre para o do herói
    provoca: () => { if (!retrato()) return meio(0.75 - 0.07 * macio(t / 3.6), 2 + 0.55 * macio(t / 1.4)); const z = 1.9 - 3.8 * macio((t - 2.1) / 0.8); return [V(-8.4, 3.4, z), V(0, 2.6, z)]; },
  };
  const meio = (k, y) => (retrato() ? [V(-5.6 * k, 5.8 * k, -13.2 * k), V(0, y - 0.3, 0)] : [V(-11.6 * k, 4.7 * k, -0.6), V(0, y, 0)]);
  function porta(l, s) { const u = (0.72 + 0.4 * l.nat.raio / 0.64) * (l.nat.haste ? 1.12 : 1), k = u * (retrato() ? 1.42 : 1) * (0.98 - 0.26 * macio(tCena / 2.4)), z = s * CASA; return [V(-6.6 * k, 0.9 + 2.5 * k, z - s * 4.4 * k), V(0, 1.25 * u, z + s * 0.5)]; }
  /** Fica no lugar da porta, escondido, até a vez dele. */
  const guarda = (l, s) => { l.nasce(0, s * CASA, s > 0 ? Math.PI : 0); l.b.raiz.visible = false; };
  const entra = (l, f) => { vai(f, 0.75); tCena = 0; l.chegou = l.dito = false; };
  const passoPorta = (l, dt) => { if (t > (l.vemAntes ? 0.42 : 0.66)) { if (!l.chegou) { l.chegou = true; l.nasce(0, l.p.z, l.dir); l.chega(); luzes.vibra(0.75); som('torcida'); } if (!l.dito && t > 0.7) { l.dito = true; avisos.nome(l); } tCena += dt; } };
  const acabou = (l) => l.chegou && resta(l) < 0.45;
  const conta = () => { for (let i = 0; i < CONTA; i++) if (vez(i, i + 1)) { avisos.conta(CONTA - i); som('conta'); if (!i) som('portao'); } };
  const comecaConta = () => { fase = 'conta'; t = 0; marco = 0; lente0 = lente; volta.p.copy(agora.p); volta.o.copy(agora.o); for (const p of luzes.portas) p.fecha(); for (const l of dupla()) Object.assign(l, { en: 100, medo: 0, vaidade: false }); conta(); };
  return {
    get fase() { return fase; }, get t() { return t; }, /** Abertura da câmera com a tela em pé. */ get lente() { return lente; },
    comeca() { const [h, r] = dupla(); guarda(h, -1); guarda(r, 1); for (const p of luzes.portas) p.fechada(); vai('portas'); de.t = 9; avisos.cala(); },
    /** Direto para a contagem, com os dois já frente a frente. */
    pula() { const [h, r] = dupla(); h.nasce(0, -PERTO, 0); r.nasce(0, PERTO, Math.PI); fase = 'provoca'; t = 4; [agora.p, agora.o] = PLANOS.provoca(); comecaConta(); },
    fecha() { if (!fase) return; fase = ''; for (const p of luzes.portas) p.fecha(); },
    /** Para onde o lutador anda nesta parte da cena. */
    mov(l) { return (fase === 'heroi' || fase === 'encontro') && !l.chegada && l.chegou && Math.abs(l.p.z) > PERTO + 0.28 ? V(0, 0, -Math.sign(l.p.z) * PASSADA) : V(); },
    /** O ponto em que a sombra é desenhada com nitidez. */
    foco() { const [h, r] = dupla(); return fase === 'rival' ? r.p : fase === 'heroi' ? h.p : V(); },
    passo(dt) {
      const [h, r] = dupla(); t += dt; de.t += dt;
      if (fase === 'portas') {
        if (vez(0.3, 1)) { luzes.portas[0].abre(cor(h)); luzes.portas[1].abre(cor(r)); som('portao'); luzes.vibra(0.9); for (const p of luzes.portas) fx.poeira(V(0, 0, p.s * 14.6), 12, 3); }
        if (vez(0.7, 2)) som('torcida'); if (vez(1.2, 3)) { treme(0.1); for (const p of luzes.portas) for (const x of [-2.6, 2.6]) fx.poeira(V(x, 0, p.s * 14.8), 7, 2.6); } if (t > 1.5) entra(r, 'rival');
      } else if (fase === 'rival') { passoPorta(r, dt); if (acabou(r)) { avisos.cala(); entra(h, 'heroi'); } }
      else if (fase === 'heroi') { passoPorta(h, dt); if (acabou(h)) { avisos.cala(); vai('encontro', 1.1); } }
      else if (fase === 'encontro') { const longe = [h, r].some((l) => l.chegada || Math.abs(l.p.z) > PERTO + 0.3 || !l.solto); if (longe && t < 6) marco = 0; else if (!marco) { marco = 1; tCena = t; } if (marco && t > tCena + 0.3) { vai('provoca', 0.8); luzes.vibra(1); som('torcida'); } }
      else if (fase === 'provoca') { if (marco < 1 && (r.provocar('propria') || t > 1)) marco = 1; if (marco === 1 && t > 0.3 && (h.provocar('propria') || t > 1.4)) { marco = 2; tCena = t; } if (marco === 2 && t > tCena + 0.5 && ((!h.acao && !r.acao) || t > 6)) comecaConta(); }
      else if (fase === 'conta') { conta(); if (t >= CONTA) { fase = ''; luzes.vibra(1); avisos.fim(); } }
    },
    /** Câmera da cena: [lugar, para onde olha, desvio na tela]. Na contagem, `luta` é a câmera normal, que ganha peso até o fim. */
    camera(luta) {
      if (fase === 'conta') { const w = macio(t / (CONTA - 0.15)); lente = lente0 + (58 - lente0) * w; luta[0].lerpVectors(volta.p, luta[0], w); luta[1].lerpVectors(volta.o, luta[1], macio(w * 1.15)); return luta; }
      const [p, o] = PLANOS[fase](), w = macio(de.t / Math.max(0.01, de.s)); lente = 58 + (fase === 'provoca' ? 8 * w : 0); agora.p.lerpVectors(de.p, p, w); agora.o.lerpVectors(de.o, o, w);
      return [agora.p.clone(), agora.o.clone(), /rival|heroi/.test(fase) && !retrato() ? (fase === 'rival' ? -0.1 : 0.1) * w : 0, retrato() ? 0.05 : 0];
    },
  };
}

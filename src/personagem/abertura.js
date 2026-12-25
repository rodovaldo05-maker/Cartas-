// A cinemática que abre cada luta: as duas portas se abrem, vistas do alto da arquibancada; cada lutador sai por uma, mostra o que sabe (uma sequência de golpes e o número dele, em apresenta.js)
// e os dois se encontram no meio; na contagem de três segundos a câmera desce para trás do herói. Aqui ficam o roteiro e a câmera; main.js mostra os nomes, os números e os botões.
import * as T from 'three';

const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), limita = T.MathUtils.clamp, macio = (x) => { x = limita(x, 0, 1); return x * x * (3 - 2 * x); };
const CASA = 10, PERTO = 3, PASSADA = 0.85; // onde cada um termina a chegada, onde param frente a frente e com que pressa andam até lá
const CONTA = 3, NOME = 4.4; // quantos segundos o nome fica na tela
/** Planos em volta de quem se apresenta, em metros: x = para o lado da arquibancada (a câmera nunca cruza para o outro), z = para a frente dele. [de onde, olhando, até onde, olhando, em quantos segundos]. */
const PLANO = {
  lado: [[-4.4, 1.1, 0.8], [0, 1.2, 0.55], [-3.9, 1, 1.3], [0, 1.25, 0.55], 2.2], frente: [[-1.8, 0.75, 3.7], [0, 1.25, 0], [-1.1, 0.65, 3.2], [0, 1.3, 0], 1.8], baixo: [[-2.9, 0.4, 3.2], [0, 1.35, 0.1], [-2.3, 0.35, 3.1], [0, 1.5, 0.1], 1.6],
  chao: [[-1.3, 0.28, 3.1], [0, 1.75, 0], [-0.9, 0.25, 2.8], [0, 1.95, 0], 1.6], rosto: [[-0.95, 1.7, 2.35], [0, 1.6, 0], [-0.7, 1.65, 2.05], [0, 1.62, 0], 1.4], costas: [[-1.5, 1.05, -3.3], [0.2, 1.6, 1.6], [-1.9, 0.95, -3.2], [0.2, 1.8, 1.6], 1.5],
  alto: [[-2.6, 5.2, 3.2], [0, 0.6, 0.2], [-2, 4.7, 2.9], [0, 0.7, 0.2], 1.6], largo: [[-5.8, 1.9, 3.8], [0, 1.55, 0.4], [-5.2, 1.6, 3.5], [0, 1.6, 0.4], 1.8], mao: [[-1.35, 1.35, 1.5], [0.05, 1.05, 0.1], [-1.2, 1.25, 1.35], [0.05, 1.05, 0.1], 1.2], pose: [[-2.1, 0.85, 3.9], [0, 1.25, 0], [-1.4, 0.8, 3.2], [0, 1.35, 0], 1.6],
};
const FAZ = { S: 'soco', C: 'chute', F: 'forte', E: 'esquiva', P: 'pulo' };

/** `dupla`: [herói, rival]; `portas`: as do coliseu, na mesma ordem; `retrato`: tela em pé. Avisos: `nome(l)`, `cala()`, `conta(n)`, `fim()`. */
export function criarAbertura({ luzes, fx, som, treme, dupla, retrato, avisos }) {
  let fase = '', t = 0, marco = 0, tCena = 0; const de = { p: V(), o: V(), t: 9, s: 1 }, agora = { p: V(-20, 9, 0), o: V() }, volta = { p: V(), o: V() }; let lente = 58, lente0 = 58, seco = false;
  /** O que quem está em cena já fez: ato (0 chega, 1 golpes, 2 número, 3 acabou), o tempo do ato, a fila de golpes, e o plano em que a câmera está. */
  const ato = { n: 0, t: 0, fila: [], pausa: 0, plano: -1, alvo: V() };
  const vez = (quando, n) => t >= quando && marco < n && (marco = n, true), cor = (l) => l.b.visual.energia;
  /** Muda de plano: a câmera desliza do ponto em que está até o novo em `s` segundos. */
  const vai = (f, s = 0) => { fase = f; t = 0; marco = 0; de.p.copy(agora.p); de.o.copy(agora.o); de.s = s; de.t = 0; };
  const PLANOS = {
    // a arena inteira de lado, por cima das cabeças da arquibancada; no celular em pé a câmera corre de uma porta à outra
    portas: () => { const k = macio(t / 1.9), c = macio((t - 0.55) / 0.8); return retrato() ? [V(-15.5, 7.6, -5 + 10 * c), V(2, 2, -13.5 + 27 * c)] : [V(-21 + 1.6 * k, 8 - 1.3 * k, 0), V(1, 2.5, 0)]; },
    rival: () => cena(dupla()[1], 1), heroi: () => cena(dupla()[0], -1),
    // os dois andando para o meio: a câmera acompanha de lado e vai chegando
    encontro: () => meio(0.75 + 0.4 * (1 - macio(t / 2)), 1.9),
  };
  const meio = (k, y) => (retrato() ? [V(-5.6 * k, 5.8 * k, -13.2 * k), V(0, y - 0.3, 0)] : [V(-11.6 * k, 4.7 * k, -0.6), V(0, y, 0)]), porte = (l) => (0.72 + 0.4 * l.nat.raio / 0.64) * (l.nat.haste ? 1.12 : 1);
  function porta(l, s) { const u = porte(l), k = u * (retrato() ? 1.42 : 1) * (0.92 - 0.28 * macio(tCena / 2.2)), z = s * CASA; return [V(-6.6 * k, 0.9 + 2.5 * k, z - s * 4.4 * k), V(0, 1.25 * u, z + s * 0.5)]; }
  /** Quem se apresenta: primeiro o plano do portão; depois, os planos de cada ato, em cortes secos. */
  function cena(l, s) {
    if (!ato.n) return porta(l, s); const A = l.apresenta, L = ato.n === 1 ? A.planos : A.show.planos; let i = 0; while (i < L.length - 1 && ato.t >= L[i + 1][0]) i++; const n = ato.n * 100 + i; if (n !== ato.plano) { ato.plano = n; seco = true; ato.alvo.copy(l.p); ato.alvo.y = Math.max(0, l.p.y) * 0.5; }
    const [q, nome] = L[i], x = ato.t - q, u = porte(l), k = u * (retrato() ? 1.5 : 1.06), c = ato.alvo; let a, b;
    if (nome === 'orbita') { const g = -1.15 + 0.95 * macio(x / 1.5); a = V(Math.sin(g) * 4.4, 0.8 + 0.3 * macio(x / 1.5), Math.cos(g) * 4.4); b = V(0, 1.35, 0); } else { const [p0, o0, p1, o1, dur] = PLANO[nome], w = 1 - (1 - limita(x / dur, 0, 1)) ** 2; a = V().lerpVectors(V(...p0), V(...p1), w); b = V().lerpVectors(V(...o0), V(...o1), w); }
    const o = V(b.x * -s, b.y * u, b.z * -s), p = V(a.x, a.y * u, a.z * -s).sub(V(b.x, b.y * u, b.z * -s)).multiplyScalar(k).add(V(b.x, b.y * u, b.z * -s)); o.x = b.x; return [V(c.x + p.x, Math.max(0.24, c.y + p.y), c.z + p.z), V(c.x + o.x, c.y + o.y, c.z + o.z)];
  }
  /** Fica no lugar da porta, escondido, até a vez dele. */
  const guarda = (l, s) => { l.nasce(0, s * CASA, s > 0 ? Math.PI : 0); l.b.raiz.visible = false; };
  const entra = (l, f) => { vai(f, 0.75); tCena = 0; l.chegou = l.dito = false; Object.assign(ato, { n: 0, t: 0, fila: l.apresenta.golpes.split(' '), pausa: 0, plano: -1 }); l.rival.fora = true; l.fora = false; };
  const saiu = (l) => { l.rival.fora = l.fora = false; avisos.cala(); };
  /** Um comando da fila: os golpes são os mesmos da luta, dados no vazio e quase sem sair do lugar. */
  function golpeia(l, dt) {
    l.en = 100; if ((ato.pausa -= dt) > 0) return; const q = ato.fila[0]; if (!q) { if ((!l.ocupado || l.brecha === 2) && l.noChao && ato.t > 0.3) numero(l); return; }
    if (+q) { ato.pausa = +q; ato.fila.shift(); return; } if (q[0] === 'T') { if (l.ocupado && l.brecha < 1) return; l.tTroca = 0; l.trocar(+q[1]); ato.fila.shift(); ato.pausa = 0.12; return; }
    const r = l.tenta(FAZ[q], FAZ[q] === 'esquiva' ? V(0, 0, -Math.sign(l.p.z || 1)) : undefined); if (r === false) return; ato.fila.shift(); l.emp.multiplyScalar(0.4); if (q === 'P') ato.pausa = 0.24;
  }
  const numero = (l) => { ato.n = 2; ato.t = 0; if (l.nat.posturas && l.postura) l.assume(0); l.b.soltar?.(); l.v.set(0, 0, 0); l.emp.set(0, 0, 0); l.dir = l.p.z > 0 ? Math.PI : 0; l.p.y = 0; l.noChao = true; l.chega('show'); };
  const passoPorta = (l, dt) => {
    if (t <= (l.vemAntes ? 0.42 : 0.66)) return; if (!l.chegou) { l.chegou = true; l.nasce(0, l.p.z, l.dir); l.fora = false; l.chega(); luzes.vibra(0.75); som('torcida'); } if (!l.dito && t > 0.7) { l.dito = true; avisos.nome(l); } if (l.dito === true && t > NOME) { l.dito = 1; avisos.cala(); }
    tCena += dt; ato.t += dt; ato.alvo.lerp(V(l.p.x, Math.max(0, l.p.y) * 0.5, l.p.z), 1 - Math.exp(-5 * dt));
    if (!ato.n) { if (!l.chegada) { ato.n = 1; ato.t = 0; } } else if (ato.n === 1) { if (ato.t > 9) { ato.fila = []; if (ato.t > 11) numero(l); } golpeia(l, dt); } else if (ato.n === 2 && !l.chegada) { ato.n = 3; luzes.vibra(1); }
  };
  const conta = () => { for (let i = 0; i < CONTA; i++) if (vez(i, i + 1)) { avisos.conta(CONTA - i); som('conta'); if (!i) som('portao'); } };
  const comecaConta = () => { fase = 'conta'; t = 0; marco = 0; lente0 = lente; volta.p.copy(agora.p); volta.o.copy(agora.o); for (const p of luzes.portas) p.fecha(); for (const l of dupla()) Object.assign(l, { en: 100, medo: 0, vaidade: false, fora: false }); conta(); };
  return {
    get fase() { return fase; }, get t() { return t; }, get ato() { return ato.n; }, /** Abertura da câmera com a tela em pé. */ get lente() { return lente; }, /** Corte seco neste quadro. */ cortou() { const c = seco; seco = false; return c; },
    comeca() { const [h, r] = dupla(); guarda(h, -1); guarda(r, 1); for (const p of luzes.portas) p.fechada(); vai('portas'); de.t = 9; avisos.cala(); },
    /** Pula quem está se apresentando; depois do herói, vai direto para a contagem, com os dois já frente a frente. */
    pula() {
      const [h, r] = dupla(); if (fase === 'portas' || fase === 'rival') { saiu(r); r.nasce(0, PERTO + 1.6, Math.PI); for (const p of luzes.portas) p.abre(cor(p === luzes.portas[0] ? h : r)); entra(h, 'heroi'); de.t = 9; seco = true; return; }
      saiu(h); h.nasce(0, -PERTO, 0); r.nasce(0, PERTO, Math.PI); fase = 'encontro'; t = 4; [agora.p, agora.o] = PLANOS.encontro(); comecaConta();
    },
    fecha() { if (!fase) return; fase = ''; for (const l of dupla()) l.fora = false; for (const p of luzes.portas) p.fecha(); },
    /** Para onde o lutador anda nesta parte da cena. */
    mov(l) { const z = Math.abs(l.p.z), anda = !l.chegada && (fase === 'encontro' || (fase === 'heroi' && l === dupla()[1])); return anda && (z > PERTO + 0.28 || z < PERTO - 0.5) ? V(0, 0, (z > PERTO ? -1 : 1) * (Math.sign(l.p.z) || (l === dupla()[1] ? 1 : -1)) * PASSADA) : V(); },
    /** O ponto em que a sombra é desenhada com nitidez. */
    foco() { const [h, r] = dupla(); return fase === 'rival' ? r.p : fase === 'heroi' ? h.p : V(); },
    passo(dt) {
      const [h, r] = dupla(); t += dt; de.t += dt;
      if (fase === 'portas') {
        if (vez(0.3, 1)) { luzes.portas[0].abre(cor(h)); luzes.portas[1].abre(cor(r)); som('portao'); luzes.vibra(0.9); for (const p of luzes.portas) fx.poeira(V(0, 0, p.s * 14.6), 12, 3); }
        if (vez(0.7, 2)) som('torcida'); if (vez(1.2, 3)) { treme(0.1); for (const p of luzes.portas) for (const x of [-2.6, 2.6]) fx.poeira(V(x, 0, p.s * 14.8), 7, 2.6); } if (t > 1.5) entra(r, 'rival');
      } else if (fase === 'rival') { passoPorta(r, dt); if (ato.n === 3) { saiu(r); entra(h, 'heroi'); } }
      else if (fase === 'heroi') { passoPorta(h, dt); if (ato.n === 3) { saiu(h); vai('encontro', 1); som('torcida'); } }
      else if (fase === 'encontro') { const longe = [h, r].some((l) => l.chegada || Math.abs(l.p.z) > PERTO + 0.3 || Math.abs(l.p.z) < PERTO - 0.52 || !l.solto); if (longe && t < 6) marco = 0; else if (!marco) { marco = 1; tCena = t; } if (marco && t > tCena + 0.35) comecaConta(); }
      else if (fase === 'conta') { conta(); if (t >= CONTA) { fase = ''; luzes.vibra(1); avisos.fim(); } }
    },
    /** Câmera da cena: [lugar, para onde olha, desvio na tela]. Na contagem, `luta` é a câmera normal, que ganha peso até o fim. */
    camera(luta) {
      if (fase === 'conta') { const w = macio(t / (CONTA - 0.15)); lente = lente0 + (58 - lente0) * w; luta[0].lerpVectors(volta.p, luta[0], w); luta[1].lerpVectors(volta.o, luta[1], macio(w * 1.15)); return luta; }
      const [p, o] = PLANOS[fase](), dentro = /rival|heroi/.test(fase) && ato.n, w = dentro ? 1 : macio(de.t / Math.max(0.01, de.s)); lente = 58; agora.p.lerpVectors(de.p, p, w); agora.o.lerpVectors(de.o, o, w);
      return [agora.p.clone(), agora.o.clone(), /rival|heroi/.test(fase) && !ato.n && !retrato() ? (fase === 'rival' ? -0.1 : 0.1) * w : 0, retrato() ? 0.05 : 0];
    },
  };
}

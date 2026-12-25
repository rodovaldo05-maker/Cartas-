// A cinemática que abre cada luta: as duas portas se abrem, vistas do alto da arquibancada; cada lutador sai do escuro do túnel, anda devagar até o lugar dele e fica em presença, enquanto a arena responde (chegadas/),
// e os dois se encontram no meio; na contagem de três segundos a câmera desce para trás do herói. Aqui ficam o roteiro e a câmera; main.js mostra os nomes, os números e os botões.
import * as T from 'three';

const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), limita = T.MathUtils.clamp, macio = (x) => { x = limita(x, 0, 1); return x * x * (3 - 2 * x); };
const CASA = 10, PERTO = 3, PASSADA = 0.85; // onde cada um termina a chegada, onde param frente a frente e com que pressa andam até lá
const CONTA = 3;

/** `dupla`: [herói, rival]; `portas`: as do coliseu, na mesma ordem; `retrato`: tela em pé. Avisos: `nome(l)`, `cala()`, `conta(n)`, `fim()`. */
export function criarAbertura({ luzes, fx, som, treme, dupla, retrato, avisos }) {
  const LENTE = () => (retrato() ? 58 : 50); let fase = '', t = 0, marco = 0, tCena = 0; const de = { p: V(), o: V(), t: 9, s: 1, f: 50 }, agora = { p: V(-20, 9, 0), o: V() }, volta = { p: V(), o: V() }; let lente = 50, lente0 = 50, seco = false, plano = 0; const cab = V(), cabeca = V();
  const vez = (quando, n) => t >= quando && marco < n && (marco = n, true), cor = (l) => l.b.visual.energia;
  /** Muda de fase: a câmera desliza do ponto em que está até o novo em `s` segundos. */
  const vai = (f, s = 0) => { fase = f; t = 0; marco = 0; de.p.copy(agora.p); de.o.copy(agora.o); de.f = lente; de.s = s; de.t = 0; };
  const PLANOS = {
    // a arena inteira de lado, por cima das cabeças da arquibancada; no celular em pé a câmera corre de uma porta à outra
    portas: () => { const k = macio(t / 1.9), c = macio((t - 0.55) / 0.8); return retrato() ? [V(-15.5, 7.6, -5 + 10 * c), V(2, 2, -13.5 + 27 * c)] : [V(-21 + 1.6 * k, 8 - 1.3 * k, 0), V(1, 2.5, 0)]; },
    rival: () => cena(dupla()[1], 1), heroi: () => cena(dupla()[0], -1),
    // os dois andando para o meio: a câmera acompanha de lado e vai chegando
    encontro: () => meio(0.75 + 0.4 * (1 - macio(t / 2)), 1.9),
  };
  const meio = (k, y) => (retrato() ? [V(-5.6 * k, 5.8 * k, -13.2 * k), V(0, y - 0.3, 0)] : [V(-11.6 * k, 4.7 * k, -0.6), V(0, y, 0)]), porte = (l) => (0.72 + 0.4 * l.nat.raio / 0.64) * (l.nat.haste ? 1.06 : 1);
  /** Os planos de quem está entrando, em cortes secos: { t, de, olha, ate, para, dura, f (abertura da lente: um valor ou [de, até]), com (a câmera anda com ele), cab (tudo é medido a partir da cabeça dele) }, em metros a partir do lugar dele: x para o lado da arquibancada, z para a frente. */
  function cena(l, s) {
    const c = l.chegada, L = c?.C.planos; if (!L) return [agora.p.clone(), agora.o.clone()]; let i = 0; while (i < L.length - 1 && c.t >= L[i + 1].t) i++; if (i !== plano) { plano = i; seco = true; cab.copy(l.b.osso('Head', cabeca)); }
    const q = L[i], x = limita((c.t - q.t) / q.dura, 0, 1), w = 1 - (1 - x) ** 1.6, u = porte(l), em = retrato(), k = (q.com || q.cab ? u : 1) * (em ? q.em || 1.28 : 1), a = V(...q.de), b = V(...q.olha); if (q.ate) a.lerp(V(...q.ate), w); if (q.para) b.lerp(V(...q.para), w); b.y *= u; a.y *= q.com ? u : 1;
    a.sub(b).multiplyScalar(k).add(b); if (!q.cab) a.y = Math.max(0.2, a.y); const z = q.com ? c.z : 0, [f0, f1] = Array.isArray(q.f) ? q.f : [q.f, q.f], f = (f0 + (f1 - f0) * w) * (em ? 1.2 : 1); lente = de.t < de.s ? de.f + (f - de.f) * macio(de.t / de.s) : f;
    if (q.cab) return [V(cab.x - a.x, Math.max(0.2, cab.y + a.y), cab.z - s * a.z), V(cab.x - b.x, cab.y + b.y, cab.z - s * b.z)];
    return [V(-a.x, a.y + (q.com ? c.alto : 0), s * (CASA - z - a.z)), V(-b.x, b.y + (q.com ? c.alto : 0), s * (CASA - z - b.z))];
  }
  /** Fica no lugar da porta, escondido, até a vez dele. */
  const guarda = (l, s) => { l.nasce(0, s * CASA, s > 0 ? Math.PI : 0); l.b.raiz.visible = false; };
  const entra = (l, f) => { vai(f, 1.1); plano = 0; l.dito = false; l.rival.fora = true; l.fora = false; l.nasce(0, l.p.z, l.dir); const p = luzes.portas[f === 'heroi' ? 0 : 1]; if (!p.quer) p.abre(cor(l)); l.chega(p); };
  const saiu = (l) => { l.rival.fora = l.fora = false; avisos.cala(); };
  /** Acompanha quem está entrando: diz o nome no auge da cena e avisa quando ela acaba. */
  const passaPorta = (l) => { const c = l.chegada; if (!c) return true; if (!l.dito && c.t > c.C.nome) { l.dito = true; avisos.nome(l); luzes.vibra(0.6); } return false; };
  const conta = () => { for (let i = 0; i < CONTA; i++) if (vez(i, i + 1)) { avisos.conta(CONTA - i); som('conta'); if (!i) som('portao'); } };
  const comecaConta = () => { fase = 'conta'; t = 0; marco = 0; lente0 = lente; volta.p.copy(agora.p); volta.o.copy(agora.o); for (const p of luzes.portas) p.fecha(); for (const l of dupla()) Object.assign(l, { en: 100, medo: 0, vaidade: false, fora: false }); conta(); };
  return {
    get fase() { return fase; }, get t() { return t; }, get plano() { return plano; }, /** Abertura da câmera. */ get lente() { return lente; }, /** Corte seco neste quadro. */ cortou() { const c = seco; seco = false; return c; },
    comeca() { const [h, r] = dupla(); guarda(h, -1); guarda(r, 1); for (const p of luzes.portas) p.fechada(); vai('portas'); de.t = 9; lente = LENTE(); avisos.cala(); },
    /** Pula quem está entrando; depois do herói, vai direto para a contagem, com os dois já frente a frente. */
    pula() {
      const [h, r] = dupla(); if (fase === 'portas' || fase === 'rival') { saiu(r); r.nasce(0, PERTO + 1.6, Math.PI); for (const p of luzes.portas) p.abre(cor(p === luzes.portas[0] ? h : r)); entra(h, 'heroi'); de.t = 9; seco = true; return; }
      saiu(h); h.nasce(0, -PERTO, 0); r.nasce(0, PERTO, Math.PI); fase = 'encontro'; t = 4; lente = LENTE(); [agora.p, agora.o] = PLANOS.encontro(); comecaConta();
    },
    fecha() { if (!fase) return; fase = ''; for (const l of dupla()) l.fora = false; for (const p of luzes.portas) p.fecha(); },
    /** Para onde o lutador anda nesta parte da cena. */
    mov(l) { const z = Math.abs(l.p.z), anda = !l.chegada && (fase === 'encontro' || (fase === 'heroi' && l === dupla()[1])); return anda && (z > PERTO + 0.28 || z < PERTO - 0.5) ? V(0, 0, (z > PERTO ? -1 : 1) * (Math.sign(l.p.z) || (l === dupla()[1] ? 1 : -1)) * PASSADA) : V(); },
    /** O ponto em que a sombra é desenhada com nitidez. */
    foco() { const [h, r] = dupla(); return fase === 'rival' ? r.p : fase === 'heroi' ? h.p : V(); },
    passo(dt) {
      const [h, r] = dupla(); t += dt; de.t += dt; const l = fase === 'rival' ? r : h; if (l.chegada) cab.lerp(l.b.osso('Head', cabeca), 1 - Math.exp(-12 * dt));
      if (fase === 'portas') {
        if (vez(0.3, 1)) { luzes.portas[0].abre(cor(h)); luzes.portas[1].abre(cor(r)); som('portao'); for (const p of luzes.portas) fx.poeira(V(0, 0, p.s * 14.6), 12, 3); }
        if (vez(1.2, 3)) { treme(0.1); for (const p of luzes.portas) for (const x of [-2.6, 2.6]) fx.poeira(V(x, 0, p.s * 14.8), 7, 2.6); } if (t > 1.6) entra(r, 'rival');
      } else if (fase === 'rival') { if (passaPorta(r)) { saiu(r); entra(h, 'heroi'); } }
      else if (fase === 'heroi') { if (passaPorta(h)) { saiu(h); vai('encontro', 1); } }
      else if (fase === 'encontro') { const longe = [h, r].some((l) => l.chegada || Math.abs(l.p.z) > PERTO + 0.3 || Math.abs(l.p.z) < PERTO - 0.52 || !l.solto); if (longe && t < 6) marco = 0; else if (!marco) { marco = 1; tCena = t; } if (marco && t > tCena + 0.35) comecaConta(); }
      else if (fase === 'conta') { conta(); if (t >= CONTA) { fase = ''; avisos.fim(); } }
    },
    /** Câmera da cena: [lugar, para onde olha, desvio na tela]. Na contagem, `luta` é a câmera normal, que ganha peso até o fim. */
    camera(luta) {
      if (fase === 'conta') { const w = macio(t / (CONTA - 0.15)); lente = lente0 + (LENTE() - lente0) * w; luta[0].lerpVectors(volta.p, luta[0], w); luta[1].lerpVectors(volta.o, luta[1], macio(w * 1.15)); return luta; }
      const solo = /rival|heroi/.test(fase), [p, o] = PLANOS[fase](), w = solo && plano ? 1 : macio(de.t / Math.max(0.01, de.s)); if (!solo) lente = de.f + (LENTE() - de.f) * w; agora.p.lerpVectors(de.p, p, w); agora.o.lerpVectors(de.o, o, w);
      const nome = solo && !retrato() && dupla()[fase === 'rival' ? 1 : 0].dito === true; return [agora.p.clone(), agora.o.clone(), nome ? (fase === 'rival' ? -0.1 : 0.1) : 0, retrato() ? 0.05 : 0]; // com o nome na tela, ele sai do meio
    },
  };
}

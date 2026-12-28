// KAELEN transformado. HABILIDADE, na base, vira o ZERO; DEFESA, DEFESA, HABILIDADE desfaz; e o tempo da forma também acaba. Aqui moram a troca de corpo, o frio que os golpes do Zero juntam no rival, a Lança de Geada e a Chave de Gelo.
// Os números estão em ./natureza-kaelen.js, os golpes em ./golpes-kaelen.js, as animações em ./animacoes/kaelen-zero.js e os efeitos em ./gelo.js.
import * as T from 'three';
import { paleta } from './brasa.js';

const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), dirDe = (a) => V(Math.sin(a), 0, Math.cos(a)), limita = (x) => Math.min(1, Math.max(0, x)), suave = (x) => { x = limita(x); return x * x * (3 - 2 * x); };
const TOQUE = 0.55, JUNTA = 0.9; // segundos entre os dois toques na defesa; e do segundo até a habilidade

/** Uma por corpo do Kaelen. `kit`: { fx, som, jogo, para, treme }, de lutador.js. */
export class Codigo {
  constructor(lut, b, C, kit) { Object.assign(this, { lut, b, C, ...kit }); this.guardas = [kit.fx.defesa(b, 'ferro'), kit.fx.defesa(b, 'geada')]; this.zera(); }
  zera() { this.relogio = 0; this.toques = 0; this.tToque = -9; this.t = this.dura = 0; this.muda = null; this.trilha = null; this.parado = false; }
  /** Base na hora, sem cena: começo de round, fim de luta. */
  limpa() { this.zera(); this.b.medida(1); if (this.lut.b === this.b && this.lut.postura) { this.lut.assume(0, true); return true; } return false; }
  /** Põe uma forma sem cena, para as listas de golpes e as provas do treino. O tempo do Zero fica parado. */
  poe(i) { this.zera(); this.lut.assume(i, true); this.b.medida(i ? this.b.formas[1].tamanho : 1); if (i) { this.t = this.dura = this.C.dura; this.parado = true; } }
  /** 0 = base; 1 = Zero. */
  get forma() { return this.lut.postura || 0; }
  get cores() { const q = paleta(this.b.roupa.energia).q; return ['#fff0d0', '#ffc65a', '#ff7a1a'].map(q); }

  // ---------- comandos ----------
  /** Um aperto do botão de defesa. */
  toque() { this.toques = this.relogio - this.tToque < TOQUE ? this.toques + 1 : 1; this.tToque = this.relogio; }
  /** O botão de habilidade. `undefined`: segue o caminho normal, a ação `habilidade` da forma em que ele está. */
  habilidade() {
    if (this.muda) return false; if (!this.forma || this.toques < 2 || this.relogio - this.tToque > JUNTA) return undefined;
    if (!this.podeVoltar) return false; this.volte(true); return true;
  }
  get podeVoltar() { const l = this.lut; return this.forma > 0 && !this.muda && l.solto && l.noChao && !l.pego; }

  // ---------- mudança ----------
  /** O fim da ação `habilidade` da base: a carcaça racha e o corpo vira. */
  vire() { const C = this.C, S = this.lut.nat.sincronia, cheio = this.lut.sinc >= S.max; this.muda = { para: 1, t: 0, dur: C.blend, dura: C.dura + (cheio ? C.cheio : 0) }; this.lut.sinc = this.lut.tSinc = 0; this.som('gelo_racha', this.lut); this.lut.aoVirar?.(); }
  /** De volta à base. `pedido`: foi ele que mandou, e a recarga é curta; senão, o tempo acabou. */
  volte(pedido) { const l = this.lut; this.toques = 0; this.muda = { para: 0, t: 0, dur: this.C.volta, pedido }; l.pedido = null; l.defende = false; l.tVia = 0; l.b.fazer('desliga'); this.som('nucleo_liga', l); }
  troca() {
    const l = this.lut, m = this.muda, b = this.b; m.trocou = true; this.parado = false;
    if (m.para) {
      l.assume(1); if (/^habilidade/.test(l.acao || '')) b.fazer('surge'); this.t = this.dura = m.dura; l.tEsperaH = 0.25; l.invuln = Math.max(l.invuln, 0.12); this.fx.surgeOZero(b, this.C.onda.raio); this.som('gelo_surge', l); this.para(6.6); this.treme(0.2); b.brilho = 1; b.corBrilho = new T.Color('#c9effb'); this.jogo.abalado = null; this.onda();
    } else { l.assume(0); this.t = 0; l.tEsperaH = m.pedido ? this.C.recarga.pedido : this.C.recarga.tempo; const c = this.cores; this.fx.desfazOZero(b, c); b.acender(c[2], 1.3, true); b.carga = 0.9; this.som('gelo_quebra', l, { forca: 0.7 }); }
    l.aoTrocar?.(m.para);
  }
  /** O frio que sai dele quando vira: empurra e gela quem está colado, sem ferir. */
  onda() { const l = this.lut, r = l.rival, O = this.C.onda; if (!r || r.fora || r.morto || r.invuln > 0 || l.distancia() > O.raio + l.folga) return; const d = r.p.clone().sub(l.p).setY(0).normalize(); r.emp.addScaledVector(d, O.empurra); this.esfria(r); }

  // ---------- Zero Absoluto ----------
  /** Mais um grau: até três, e cada um deixa o rival mais lento. */
  esfria(r) { const F = this.C.frio; if (r.morto) return; r.frio = Math.min(F.max, r.frio + 1); r.tFrio = F.dura; r.b.acender('#8fd8f5', 0.35 + 0.3 * r.frio); this.fx.nevoaFria(r.p.clone().setY(r.p.y + 1), V(0, 1, 0), 2, { f: 0.5, r: 0.16, raio: 0.4 }); if (r.frio >= F.max) this.som('gelo_estala', r, { forca: 0.7 }); }
  /** Um golpe do Zero pegou. Com o rival nos três graus, o golpe forte seguinte o congela em pé. */
  acertou(g) {
    if (!this.forma) return; const r = this.lut.rival, F = this.C.frio; if (!r || r.morto) return;
    if (r.frio >= F.max && g.forte && r.noChao && !r.voa && !(r.tDegelo > 0)) r.congela(F.congela); else this.esfria(r);
  }

  // ---------- Lança de Geada ----------
  lanca(g) {
    const l = this.lut, L = this.C.lanca, r = l.rival, f = dirDe(l.dir), de = l.p.clone().addScaledVector(f, 0.95).setY(0.36), resta = (g.dur - g.acerto[0]) * 60, inicio = l.b.tAcao; this.som('gelo_lanca', l); this.treme(0.16); l.emp.addScaledVector(f, 3.2);
    const S = this.fx.lancaDeGelo(de, f, L.alcance, L.veloc, (p) => {
      if (!r || r.fora || r.morto) return false; const x = r.p.x - p.x, z = r.p.z - p.z; if (Math.hypot(x, z) > r.nat.raio + 0.2 || r.p.y > 1.1) return false; if (r.invuln > 0) { if (r.tEsquiva > 0) r.escapou(); return false; }
      const q = r.ferir(g.dano, f, true, p.clone().setY(r.p.y + 0.5), false, { ...g, resto: Math.max(8, resta - (l.b.tAcao - inicio) * 60), alvo: 'perna', estilo: 'geada' }); if (q === 'acertou') { l.conectou(g); r.frio = Math.max(r.frio, 2); } this.som('gelo_quebra', r); return true;
    });
    this.trilha = this.fx.trilhaDeGelo(de, f, L.alcance, S, L.dura);
  }
  /** Este ponto está em cima da faixa congelada? */
  naTrilha(p) { const t = this.trilha; if (!t?.vale || p.y > 0.3) return false; const x = p.x - t.de.x, z = p.z - t.de.z, ao = x * t.f.x + z * t.f.z; return ao > -0.3 && ao < t.L + 0.2 && Math.abs(x * t.f.z - z * t.f.x) < this.C.lanca.larga; }

  // ---------- Chave de Gelo ----------
  /** A cada quadro da ação `arremessar` (`t`): a mão de ferro prende o pulso, a de gelo o ombro; o gelo sobe pelo braço do rival; uma perna varre as dele, e ele congela no chão por um instante. */
  agarrao(o, t, dt, { vez, solta, A, G, f, perto }) {
    const l = this.lut, b = this.b, X = b.acoes.arremessar, s = X.solta, k = suave((t - 0.18) / 0.4), cai = suave((t - 0.7) / (s - 0.7)), lado = V(f.z, 0, -f.x);
    o.p.copy(l.p).addScaledVector(f, perto - 0.1 * suave(t / 0.16) + 0.12 * cai).addScaledVector(lado, 0.1 * cai).setY(0.1 * Math.sin(Math.PI * cai)); o.dir = Math.atan2(-f.x, -f.z) + 0.7 * cai; o.b.raiz.rotation.y = o.dir;
    b.segura = { em: { Left: ['RightForeArm', 0.95 * suave(t / 0.05) * (1 - suave((t - s + 0.05) / 0.08)), 0, -0.02, 0], Right: ['LeftArm', 0.95 * suave(t / 0.06) * (1 - suave((t - s) / 0.08)), 0, 0.04, 0.02] } };
    if (vez(0.05, 1)) { this.som('servo', l); this.som('agarrar', l); }
    if (vez(0.16, 2)) { G.gelo = 0; this.fx.geloNoBraco(o, () => (l.pego || G.gelo < 1.2 ? G.gelo : -1)); this.som('gelo_estala', l); }
    if (G.gelo !== undefined) { G.gelo = k; if (t < s) { o.b.medo = Math.max(o.b.medo || 0, 0.7 * k); o.b.acender('#8fd8f5', 0.7 * k); } }
    if (vez(0.5, 3)) { this.esfria(o); o.perde(A * 0.3); o.b.fazer('presoBate'); this.som('gelo_estala', l, { tom: 1.08 }); }
    if (vez(0.72, 4)) { this.som('chute', l); this.fx.poeira(o.p, 8, 3); this.fx.riscoNoGelo(l.p.clone().addScaledVector(f, 0.6), lado, 1.6); }
    if (vez(s, 5)) { G.gelo = 2; solta(); if (o.ferir(A * 0.7, f, true, o.p.clone().setY(0.5), false, { hs: 7, empurra: 1.5, derruba: true, alvo: 'perna', estilo: 'geada', final: true }) === 'acertou') { if (o.acao === 'tombo') o.b.deita(); this.fx.pancada(o.p.clone(), 1.5, 'geada'); this.treme(0.2); if (!o.morto) o.congela(this.C.frio.chao, true); } }
  }

  // ---------- cada quadro ----------
  passo(dt) {
    if (!dt) return; this.relogio += dt; const l = this.lut, b = this.b, m = this.muda, z = b.formas[1].tamanho;
    if (m) { m.t += dt; const k = limita(m.t / m.dur); if (!m.trocou && k >= 0.5) this.troca(); b.medida(m.para ? 1 + (z - 1) * suave(k) : z + (1 - z) * suave(k)); if (k >= 1) this.muda = null; }
    else if (this.forma && !l.guiado) { if (!this.parado) this.t = Math.max(0, this.t - dt); if ((!this.t || l.rival?.morto) && this.podeVoltar && !l.defende) this.volte(false); } // o golpe em andamento termina antes
    if (!this.forma || !b.raiz.visible || l.morto) return; const v = Math.hypot(l.v.x, l.v.z), fim = this.t < 2 ? 0.45 + 0.55 * Math.abs(Math.sin(this.t * 9)) : 1; this.fx.respiraFrio(b, dt, (0.7 + 0.12 * v) * fim);
    if (this.t < 2 && Math.random() < dt * 7) this.fx.centelhas(b.osso('LeftHand', V()), 2, this.cores, { f: 2.4, t: 0.06, d: 0.3, g: 6, raio: 0.08 }); // no fim do tempo o botão do pulso volta a faiscar
  }

  // ---------- placar ----------
  /** Os três hexágonos da passiva no Zero: os graus de frio do rival, e a barra fina, o tempo que falta. */
  cargas() { const n = this.lut.rival?.frio || 0; return [n, this.dura ? this.t / this.dura : 0, n >= this.C.frio.max]; }
}

// KAELEN transformado. HABILIDADE, na base, vira a última forma usada (a primeira é o ZERO); DEFESA + AGARRAR passa para a forma seguinte (Zero, Colosso, Espectro, e outra vez Zero), na base ou já transformado; DEFESA, DEFESA, HABILIDADE desfaz; e o tempo da forma também acaba.
// Aqui moram a troca de corpo; o frio, a Lança de Geada e a Chave de Gelo do ZERO; o Impacto Sísmico e a Prensa Tectônica do COLOSSO; a Fase Vazia, a Travessia e o Dreno Fantasma do ESPECTRO.
// O Zero é o mesmo boneco com outra casca. O Colosso e o Espectro têm corpo e esqueleto próprios: cada um é outro Boneco, que divide com o primeiro o lugar e a direção, e só um dos três aparece.
// Os números estão em ./natureza-kaelen.js, os golpes em ./golpes-kaelen.js, as animações em ./animacoes/kaelen-{zero,colosso,espectro}.js e os efeitos em ./gelo.js, ./sismo.js e ./fase.js.
import * as T from 'three';
import { paleta } from './brasa.js';

const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), dirDe = (a) => V(Math.sin(a), 0, Math.cos(a)), limita = (x) => Math.min(1, Math.max(0, x)), suave = (x) => { x = limita(x); return x * x * (3 - 2 * x); };
const CINZA = ['#8f8a88', '#a9a4a0', '#77726f']; // o vapor dos escapes do ombro de ferro
const TOQUE = 0.55, JUNTA = 0.9, PAR = 0.45; // segundos entre os dois toques na defesa; do segundo até a habilidade; e entre a defesa e o agarrar
export const ZERO = 1, COLOSSO = 2, ESPECTRO = 3;
const FORMAS = 3, SURGE = [, 'gelo_surge', 'colosso_surge', 'fase_surge'], CHAMA = [, 'gelo_racha', 'colosso_cresce', 'fase_some']; // o som do corpo novo que aparece e o do velho que começa a mudar

/** Uma por corpo do Kaelen. `gigante` e `vulto`: os Bonecos do Colosso e do Espectro. `kit`: { fx, som, jogo, para, treme, muro (até onde vai a arena) }, de lutador.js. */
export class Codigo {
  constructor(lut, b, gigante, vulto, C, kit) {
    const { fx } = kit; Object.assign(this, { lut, b, gigante, vulto, C, ...kit }); this.outros = [gigante, vulto]; this.corpos = [b, b, gigante, vulto]; this.guardas = [fx.defesa(b, 'ferro'), fx.defesa(b, 'geada'), fx.defesa(gigante, 'muro'), fx.defesa(vulto, 'vulto')]; const s = fx.sombra(b); this.sombras = [s, s, fx.sombra(gigante), fx.sombra(vulto)];
    for (const o of this.outros) { for (const n of ['position', 'rotation', 'quaternion']) Object.defineProperty(o.raiz, n, { value: b.raiz[n], configurable: true, enumerable: true }); o.raiz.visible = false; } // um lugar só para os três
    this.ultima = ZERO; this.zera();
  }
  zera() { this.relogio = 0; this.toques = 0; this.tToque = -9; this.t = this.dura = this.extra = this.tTroca = this.quer = 0; this.muda = this.trilha = this.passa = null; this.tSome = this.tFase = 0; }
  /** Base na hora, sem cena: começo de round, fim de luta. Devolve a forma em que ele estava. */
  limpa() { const l = this.lut, era = l.codigo === this ? this.forma : 0; this.zera(); for (const b of [this.b, ...this.outros]) b.medida(1); if (era) l.assume(0, true); return era; }
  /** Outro lutador tomou a vez deste corpo: some tudo o que é dele. */
  esconde() { for (const g of this.guardas) g.passo(false, 1); for (const s of this.sombras) s(false); for (const o of this.outros) o.raiz.visible = false; }
  /** Põe no lutador o corpo da forma `i`, no mesmo lugar e na mesma direção. */
  encarna(i, ja) {
    const l = this.lut, b = this.corpos[i], era = l.b; this.guardas.forEach((g, j) => j !== i && g.passo(false, 1)); l.protege = this.guardas[i]; l.sombra = this.sombras[i];
    if (b !== era) { if (b !== this.b && b.visual.energia !== this.b.visual.energia) b.vestir({ ...b.visual, energia: this.b.visual.energia }); b.zera(); b.luta = era.luta; b.pesoLuta = era.pesoLuta; b.raiz.visible = era.raiz.visible; era.raiz.visible = false; for (const s of this.sombras) if (s !== l.sombra) s(false); l.b = b; }
    if (b === this.b) b.empunhar(i, ja);
  }
  /** 0 = base; 1 = Zero; 2 = Colosso; 3 = Espectro. */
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
  /** O botão de agarrar. Junto com a defesa (segura, ou tocada há pouco) passa para a forma seguinte; sozinho, `undefined`: é o agarrão. */
  agarrar() {
    const l = this.lut; if (!(l.defende || this.relogio - this.tToque < PAR)) return undefined; if (this.muda) return false;
    if (!this.forma) { this.quer = this.seguinte(this.ultima); const foi = l.habilidade(); if (foi === true) this.toques = 0; else this.quer = 0; return foi; }
    if (!this.podeVoltar) return false; if (this.tTroca > 0) return null; this.mude(this.seguinte(this.forma)); return true;
  }
  seguinte(i) { return i % FORMAS + 1; }
  /** Direto para a forma `i`, sem os botões: a demonstração dos golpes e o rival do computador. */
  vaPara(i) { const l = this.lut; if (this.muda || this.forma === i) return false; if (this.forma) { if (!this.podeVoltar || this.tTroca > 0) return false; this.mude(i); return true; } this.quer = i; const foi = l.habilidade() === true; if (!foi) this.quer = 0; return foi; }
  /** Manda para a placa de vídeo, antes da luta, os corpos que só aparecem na transformação: senão o jogo trava por um instante na primeira vez. */
  aquece(render, camera, cena) { if (this.quente) return; this.quente = true; for (const { raiz: g } of this.outros) { const v = g.visible; g.visible = true; render.compile(g, camera, cena); g.traverse((o) => { for (const m of [o.material].flat()) if (m) for (const x of Object.values(m)) if (x?.isTexture) render.initTexture(x); }); g.visible = v; } }
  get podeVoltar() { const l = this.lut; return this.forma > 0 && !this.muda && l.solto && l.noChao && !l.pego; }

  // ---------- mudança ----------
  /** O fim da ação `habilidade` da base: a carcaça racha e o corpo vira. */
  vire() { const l = this.lut, C = this.C, para = this.quer || this.ultima; this.quer = 0; this.extra = l.sinc >= l.nat.sincronia.max ? C.cheio : 0; this.muda = { de: 0, para, t: 0, dur: C.blend }; l.sinc = l.tSinc = 0; this.som(CHAMA[para], l); l.aoVirar?.(); }
  /** De uma forma direto para a outra. O tempo que resta continua na mesma proporção. */
  mude(para) { const l = this.lut; this.toques = 0; this.tToque = -9; this.tTroca = this.C.espera; this.muda = { de: this.forma, para, t: 0, dur: this.C.troca, resta: this.t / this.dura }; l.pedido = null; l.defende = false; l.tVia = 0; l.b.fazer('desliga'); this.som(CHAMA[para], l); }
  /** De volta à base. `pedido`: foi ele que mandou, e a recarga é curta; senão, o tempo acabou. */
  volte(pedido) { const l = this.lut; this.toques = 0; this.muda = { de: this.forma, para: 0, t: 0, dur: this.C.volta, pedido }; l.pedido = null; l.defende = false; l.tVia = 0; l.b.fazer('desliga'); this.som('nucleo_liga', l); }
  troca() {
    const l = this.lut, m = this.muda, { fx, C } = this, P = m.para, age = /^(habilidade|desliga)/.test(l.acao || ''); m.trocou = true; if (m.de) this.desfaz(m.de);
    l.assume(P); const b = l.b;
    if (P) {
      const F = C.formas[P], cheia = F.dura + this.extra, gelo = P === ZERO; if (age) b.fazer('surge'); this.ultima = P; this.dura = cheia; this.t = m.de ? Math.max(1.5, cheia * m.resta) : cheia; l.tEsperaH = 0.25; l.invuln = Math.max(l.invuln, 0.12);
      if (gelo) fx.surgeOZero(b, F.raio); else if (P === COLOSSO) fx.surgeOColosso(b, F.raio); else fx.surgeOEspectro(b, F.raio); this.som(SURGE[P], l); this.para(6.6); this.treme(P === COLOSSO ? 0.3 : 0.2); b.brilho = 1; b.corBrilho = new T.Color(gelo ? '#c9effb' : this.cores[0]); this.jogo.abalado = null; this.onda(F);
    } else { this.t = 0; l.tEsperaH = m.pedido ? C.recarga.pedido : C.recarga.tempo; b.acender(this.cores[2], 1.3, true); b.carga = 0.9; }
    l.aoTrocar?.(P);
  }
  /** O corpo da forma `i` se desfazendo. */
  desfaz(i) { const { fx, lut: l } = this; if (i === ZERO) { fx.desfazOZero(this.b, this.cores); this.som('gelo_quebra', l, { forca: 0.7 }); } else if (i === COLOSSO) { fx.desfazOColosso(this.gigante, this.cores); this.som('colosso_apaga', l); } else { fx.desfazOEspectro(this.vulto, this.cores); this.som('fase_apaga', l); } }
  /** O que a chegada dele faz com quem está colado: empurra, sem ferir. A do Zero ainda gela. */
  onda(F) { const l = this.lut, r = l.rival; if (!r || r.fora || r.morto || r.invuln > 0 || l.distancia() > F.raio + l.folga) return; const d = r.p.clone().sub(l.p).setY(0).normalize(); r.emp.addScaledVector(d, F.empurra); if (this.forma === ZERO) this.esfria(r); }

  // ---------- Zero Absoluto ----------
  /** Mais um grau: até três, e cada um deixa o rival mais lento. */
  esfria(r) { const F = this.C.frio; if (r.morto) return; r.frio = Math.min(F.max, r.frio + 1); r.tFrio = F.dura; r.b.acender('#8fd8f5', 0.35 + 0.3 * r.frio); this.fx.nevoaFria(r.p.clone().setY(r.p.y + 1), V(0, 1, 0), 2, { f: 0.5, r: 0.16, raio: 0.4 }); if (r.frio >= F.max) this.som('gelo_estala', r, { forca: 0.7 }); }
  /** Um golpe do Zero pegou. Com o rival nos três graus, o golpe forte seguinte o congela em pé. */
  acertou(g) {
    if (this.forma !== ZERO) return; const r = this.lut.rival, F = this.C.frio; if (!r || r.morto) return;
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

  // ---------- Impacto Sísmico ----------
  /** O punho de ferro cravado no chão: a onda corre em volta e pega quem está pisando nela. Rompe a guarda; quem não se defendeu sobe um pouco. No ar, passa por baixo. */
  sismo(g) {
    const l = this.lut, S = this.C.sismo, r = l.rival, c = l.b.osso('LeftHand', V()).setY(0), resta = (g.dur - g.acerto[0]) * 60; this.som('sismo', l); this.treme(0.3); this.para(4);
    this.fx.impactoSismico(c, S.raio, S.veloc, (frente) => {
      if (!r || r.fora || r.morto) return true; const d = r.p.clone().sub(c).setY(0), L = d.length(); if (L - r.nat.raio > frente) return false; if (r.p.y > 0.5 || L - r.nat.raio > S.raio) return frente >= S.raio;
      if (r.invuln > 0) { if (r.tEsquiva > 0) r.escapou(); return true; } if (L < 0.05) d.copy(dirDe(l.dir)); if (r.ferir(g.dano, d.normalize(), true, r.p.clone().setY(r.p.y + 0.4), false, { ...g, resto: Math.max(8, resta - frente / S.veloc * 60), alvo: 'perna', estilo: 'titan' }) === 'acertou') l.conectou(g); return true;
    });
  }

  // ---------- Prensa Tectônica ----------
  /** A mão de ferro fecha no colarinho e tira o rival do chão; as duas o levam para cima da cabeça; e ele desce de costas no piso. Com a parede logo ali, é nela que ele vai parar. */
  prensa(o, t, dt, { vez, solta, A, G, f, perto }) {
    const l = this.lut, b = l.b, s = b.acoes.arremessar.solta, mao = b.osso('LeftHand', V()), alto = suave((t - 0.5) / 0.16), vai = limita((t - (s - 0.13)) / 0.13); o.dir = Math.atan2(-f.x, -f.z); o.b.raiz.rotation.y = o.dir;
    if (vez(0.02, 1)) { this.som('servo', l); this.som('agarrar', l); G.muro = this.muro() - Math.hypot(l.p.x + f.x, l.p.z + f.z) < 3.4; }
    const preso = o.b.osso('Neck', V()).sub(o.p), a = V().copy(l.p).addScaledVector(f, perto), colar = mao.clone().sub(preso).addScaledVector(f, 0.16).setY(Math.max(0, mao.y - preso.y - 0.04)); a.lerp(colar, suave((t - 0.03) / 0.16));
    if (vez(0.24, 2)) { o.b.medo = 1; this.som('servo', l, { tom: 0.9 }); }
    if (vez(0.46, 3)) { o.b.fazer('carregado'); l.fala('forte'); }
    if (alto > 0) { const q = b.osso('RightHand', V()).add(mao).multiplyScalar(0.5), h = o.b.osso('Hips', V()).sub(o.p); a.lerp(q.sub(h).setY(q.y + 0.22 * o.b.nLargo), alto); }
    const chao = V().copy(l.p).addScaledVector(f, 1.7 + l.folga * 0.4).setY(0); if (vai > 0) { G.de ??= o.p.clone(); if (G.muro) a.copy(G.de).addScaledVector(f, 2 * vai).setY(G.de.y * (1 - 0.58 * vai * vai)); else a.lerpVectors(G.de, chao, vai).setY(G.de.y * (1 - vai * vai)); }
    if (t < s) o.p.copy(a);
    if (vez(s, 4)) {
      const y = o.p.y; solta(); this.som('pisao', l);
      if (G.muro) { o.p.y = Math.max(0.9, y); o.noChao = false; this.fx.poeira(l.p, 14, 4); this.treme(0.2); o.ferir(A * 0.8, f, true, o.p.clone().setY(o.p.y + 0.8), false, { hs: 6, lanca: 3.4, empurra: 23, parede: true, final: true, estilo: 'titan' }); }
      else { o.p.copy(chao); o.prende(); o.ferir(A, f, true, o.p.clone().setY(0.45), false, { hs: 9, derruba: true, final: true, estilo: 'titan' }); if (o.acao === 'tombo') o.b.deita(); o.emp.multiplyScalar(0.5); this.fx.pancada(o.p, 2.2, 'titan'); this.fx.cratera(o.p, 1.7, this.cores[1]); this.treme(0.3); }
    }
  }

  // ---------- Fase Vazia ----------
  /** O corpo não está ali: golpe, projétil e outro corpo passam por ele. */
  get foraDeFase() { return this.forma === ESPECTRO && (this.lut.tDash > 0 || !!this.passa); }
  /** Desmancha-se em fumaça por `s` segundos. */
  some(s) { const l = this.lut; this.tSome = s; l.b.raiz.visible = false; this.fx.someNaFase(l.b); }
  /** Um golpe passou por dentro dele: quem bateu no vazio perde o equilíbrio e demora mais a se refazer. */
  vazou() { const l = this.lut, r = l.rival, P = this.C.fase; if (this.forma !== ESPECTRO || !r || r.fora || r.morto) return; r.tVazio = P.vazio; this.fx.vazou(l.b, r.b); this.som('fase_vazia', l); }

  // ---------- Travessia ----------
  /** Ele vira um risco no ar: atravessa o que houver em linha reta e sai do outro lado, de frente para o que deixou. Por onde passou fica uma fenda aberta, que estoura depois. */
  travessia(g) {
    const l = this.lut, T_ = this.C.travessia, r = l.rival, f = dirDe(l.dir), de = l.p.clone().setY(0), vivo = r && !r.fora && !r.morto, L = vivo ? Math.min(T_.alcance, Math.max(T_.minimo, l.distancia() + T_.passa + l.folga)) : T_.alcance, ate = de.clone().addScaledVector(f, L), R = this.muro() - 0.5, longe = Math.hypot(ate.x, ate.z); if (longe > R) ate.multiplyScalar(R / longe);
    this.passa = { t: 0, de, ate, f, g, resta: (g.dur - g.acerto[0]) * 60, cortou: false }; l.v.set(0, 0, 0); l.emp.set(0, 0, 0); l.invuln = Math.max(l.invuln, T_.tempo + 0.1); this.some(T_.tempo); this.som('travessia', l); this.para(2); this.fx.fendaNoAr(de, ate, T_.tempo, T_.espera);
    l.depois((T_.tempo + T_.espera) * 60, () => this.estoura(this.C.travessia, g, de, ate));
  }
  passoTravessia(dt) {
    const l = this.lut, P = this.passa, T_ = this.C.travessia, r = l.rival; if (l.morto) { this.passa = null; return; } P.t += dt; const k = limita(P.t / T_.tempo), L = P.de.distanceTo(P.ate), x = l.p.clone().lerpVectors(P.de, P.ate, k); l.p.x = x.x; l.p.z = x.z; l.v.set(0, 0, 0); l.emp.set(0, 0, 0);
    if (!P.cortou && r && !r.fora && !r.morto && this.naFenda(r, P.de, P.ate, 0.35) && r.p.clone().sub(P.de).dot(P.f) < L * k + 0.4) { P.cortou = true; if (r.invuln > 0) { if (r.tEsquiva > 0) r.escapou(); } else if (r.ferir(P.g.dano * T_.corte, P.f, false, r.p.clone().setY(r.p.y + 1.35), false, { ...P.g, hs: 5, derruba: false, lanca: 0, quebra: false, empurra: 0.8, resto: T_.trava, mais: 0, estilo: 'fase', alvo: 'peito' }) === 'acertou') { l.conectou(P.g); P.pegou = true; this.som('fase_corte', l); } }
    if (k >= 1) { this.pegou = P.pegou; this.passa = null; this.tFase = 0.25; const d = r && !r.fora ? r.p.clone().sub(l.p) : P.f.clone().negate(); l.dir = Math.atan2(d.x, d.z); l.b.raiz.rotation.y = l.dir; l.b.raiz.updateMatrixWorld(true); this.fx.voltaDaFase(l.b); this.som('fase_volta', l); }
  }
  naFenda(r, de, ate, larga) { const x = ate.clone().sub(de), L = x.length() || 1, p = r.p.clone().sub(de).setY(0), ao = p.dot(x.divideScalar(L)); return ao > -0.3 && ao < L + 0.3 && p.addScaledVector(x, -ao).length() < r.nat.raio + larga && r.p.y < 1.9; }
  /** A fenda se fecha de uma ponta à outra, e o que ela segurava estoura em volta. */
  estoura(T_, g, de, ate) {
    const l = this.lut, r = l.rival; this.som('fenda_estoura', l); this.treme(0.28); if (!r || r.fora || r.morto || !this.naFenda(r, de, ate, T_.larga)) return; if (r.invuln > 0) { if (r.tEsquiva > 0) r.escapou(); return; }
    const f = ate.clone().sub(de).normalize(), lado = r.p.clone().sub(de).setY(0); lado.addScaledVector(f, -lado.dot(f)); if (lado.length() < 0.15) lado.copy(r.p).sub(l.p).setY(0); if (r.ferir(g.dano * (1 - T_.corte), lado.normalize(), true, r.p.clone().setY(r.p.y + 1.1), false, { ...g, junto: this.pegou, resto: 22, estilo: 'fase', alvo: 'peito', final: true }) === 'acertou') { l.conectou(g); this.para(6); } this.pegou = false;
  }

  // ---------- Dreno Fantasma ----------
  /** A mão entra no peito do rival e o corpo vai atrás, por dentro dele, até as costas; ali o ferro se crava e puxa a força para fora. Ele fica de pé, zonzo por meio segundo, com o Espectro atrás. */
  dreno(o, t, dt, { vez, solta, A, G, f, perto }) {
    const l = this.lut, b = l.b, D = this.C.dreno, s = b.acoes.arremessar.solta, k = suave((t - 0.1) / 0.2), fr = dirDe(G.dir); o.dir = G.dir + Math.PI; o.b.raiz.rotation.y = o.dir;
    if (vez(0.02, 1)) { this.som('fase_some', l); G.eu = l.p.clone(); G.ele = o.p.clone(); }
    if (vez(0.1, 2)) { this.some(0.2); this.fx.atravessa(o.b, fr); o.b.brilho = 0.6; o.b.corBrilho = new T.Color(this.cores[1]); }
    if (k > 0 && k < 1) { l.p.copy(G.eu).lerp(G.ele.clone().addScaledVector(fr, perto), k).setY(0); } if (k >= 0.5) { l.dir = G.dir + Math.PI; b.raiz.rotation.y = l.dir; }
    if (vez(0.3, 3)) { this.fx.voltaDaFase(b); this.som('agarrar', l); o.dir = G.dir + Math.PI; } if (t < 0.3) return;
    const g = dirDe(l.dir); o.p.copy(l.p).addScaledVector(g, perto).setY(0.05 * suave((t - 0.34) / 0.12) * (1 - suave((t - s + 0.06) / 0.06)));
    const prende = 0.95 * suave((t - 0.3) / 0.07) * (1 - suave((t - s) / 0.08)); b.segura = prende > 0 ? { em: { Left: ['Spine2', prende, 0, 0.02, -0.16], Right: ['LeftArm', prende, 0, 0.05, -0.04] } } : null; // o ferro nas costas, entre as escápulas; a outra mão no ombro
    if (vez(0.38, 4)) { this.som('fase_crava', l); this.fx.drenoFantasma(o.b, b, () => l.pego && this.forma === ESPECTRO); this.treme(0.13); o.b.fazer('presoBate'); }
    for (let i = 0; i < 4; i++) if (vez(0.44 + i * 0.13, 5 + i)) { const d = A * D.suga / 4; o.perde(d, false); l.cura(d * D.cura); this.som('dreno', l, { tom: 1 + 0.04 * i }); o.b.medo = 1; o.b.acender(this.cores[1], 0.7); b.acender(this.cores[2], 0.9); b.carga = 1; }
    if (vez(s, 9)) { solta(); if (o.ferir(A * (1 - D.suga), g, true, o.p.clone().setY(1.4), false, { hs: 7, derruba: false, tonteia: D.zonzo, empurra: 5, alvo: 'peito', estilo: 'fase', final: true }) === 'acertou') this.fx.pancada(o.p.clone().setY(1.2), 1.3, 'fase'); this.treme(0.16); this.som('fase_corte', l); }
  }

  // ---------- cada quadro ----------
  passo(dt) {
    if (!dt) return; this.relogio += dt; this.tTroca = Math.max(0, this.tTroca - dt); const l = this.lut, m = this.muda, H = this.C.altura;
    if (m) { m.t += dt; const k = limita(m.t / m.dur), alvo = H[m.de] + (H[m.para] - H[m.de]) * suave(k); if (!m.trocou && k >= 0.5) this.troca(); l.b.medida(alvo / (l.b === this.b ? H[0] : H[this.corpos.indexOf(l.b)])); if (k >= 1) this.muda = null; } // cresce ou encolhe sem degrau: os dois corpos têm a mesma altura no instante da troca
    this.tFase = Math.max(0, this.tFase - dt); if (this.passa) this.passoTravessia(dt); if (this.tSome > 0 && (this.tSome -= dt) <= 0) l.b.raiz.visible = true;
    else if (this.forma && !l.guiado) { this.t = Math.max(0, this.t - dt); if ((!this.t || l.rival?.morto) && this.podeVoltar && !l.defende) this.volte(false); } // o golpe em andamento termina antes
    const b = l.b; if (!this.forma || !b.raiz.visible || l.morto) return; const v = Math.hypot(l.v.x, l.v.z), fim = this.t < 2 ? 0.45 + 0.55 * Math.abs(Math.sin(this.t * 9)) : 1;
    if (this.forma === ZERO) this.fx.respiraFrio(b, dt, (0.7 + 0.12 * v) * fim); else if (this.forma === ESPECTRO) this.fx.respiraFumaca(b, dt, (0.8 + 0.16 * v) * fim, l.golpe && l.acao !== 'defesa' ? 1.6 : 1); else if (Math.random() < dt * (0.7 + 0.5 * v)) this.fx.vapor(b.osso('LeftArm', V()).add(V(0, 0.34, 0)), V(0, 1, 0), 2, { f: 1.1, r: 0.05, d: 0.5, raio: 0.1, cor: CINZA }); // os escapes do ombro de ferro
    if (this.t < 2 && Math.random() < dt * 7) this.fx.centelhas(b.osso('LeftHand', V()), 2, this.cores, { f: 2.4, t: 0.06, d: 0.3, g: 6, raio: 0.08 }); // no fim do tempo o botão do pulso volta a faiscar
  }

  // ---------- placar ----------
  /** Os três hexágonos da passiva: no Zero, os graus de frio do rival; no Colosso e no Espectro, acesos, e cheios enquanto a blindagem segura um golpe ou o corpo está fora de fase. A barra fina é o tempo que falta. */
  cargas() { if (this.forma > ZERO) return [3, this.t / this.dura, this.forma === COLOSSO ? !!this.lut.blindado : this.foraDeFase]; const n = this.lut.rival?.frio || 0; return [n, this.dura ? this.t / this.dura : 0, n >= this.C.frio.max]; }
}

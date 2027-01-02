var Vt = Aa.clamp, de = (a46 = 0, e = 0, t = 0) => new s0(a46, e, t), lt = (a46) => de(Math.sin(a46), 0, Math.cos(a46)), Z1 = (a46, e) => Math.atan2(Math.sin(a46 - e), Math.cos(a46 - e)), Ga = (a46, e) => 1 - Math.exp(-a46 * e), nx = { esquiva: 16, habilidade: 45 }, ai = /^(soco|chute|forte)_/, xB = { soco: "S", chute: "C", forte: "F" }, Qt0 = 0.6, Zt0 = 0.35, Jt0 = [1, 1, 0.85, 0.85, 0.7, 0.7, 0.5], ea0 = (a46, e = Jt0) => e[Math.min(a46, e.length) - 1], ta0 = 160, aa0 = 26, Xa = 1 / 60, oa0 = 12 * Xa, MB = 14 * Xa, pm = [0.98, 1.42, 1.86], ex = (a46, e = 0) => {
  let t = a46.b.raiz.rotation;
  !e && !t.x || (t.order = "YXZ", t.set(e, a46.dir, 0));
}, tx = /^(soco_|chute_|forte_|habilidade|agarrar|arremessar)/, pE = /^(soco|chute|forte|habilidade|trombada|agarrar|arremessar|preso|carregado|atordoado|voo|tombo|vitoria|remate|desliga)/, p2 = new s0(0, 1, 0), ax = new W0(A0.acido), RB = new W0(A0.carmesim), SB = new W0(A0.raio), yB = new W0(A0.eter), ox = new W0(Co.fogo), ra0 = {}, rx = (a46) => {
  let e = o9(a46)?.b.visual.energia || Co.fogo;
  return ra0[e] ??= new W0(e);
}, na0 = 2, sa0 = { fogo: [A0.golpe, A0.claro], pedra: ["#8a5a40", "#ffb27a"], acido: [A0.lodo, A0.bile], aco: ["#c8702a", "#fff0cf"], lamina: [A0.carmesim, "#ffffff"], flor: [A0.carmesim, "#ffe9e4"], tigreB: ["#ffc65a", "#ffffff"], tigreN: ["#d62839", "#0b0b10"], eter: [A0.eter, "#e2fcff"], vapor: ["#d9863a", "#fff2d6"], trovao: [A0.cobalto, "#e2f0ff"], sombra: ["#4a1f96", "#e4d2ff"], chamas: ["#ff5a14", "#ffe08a"], tempo: ["#c9761e", "#ffe6a0"], vazio: ["#5a6070", "#ffffff"], codigo: ["#ff7a1a", "#ffe2a6"], geada: ["#6fbfe4", "#ffffff"], areia: ["#b98a45", "#fff0c8"], palha: ["#ff6a1e", "#ffdc92"], titan: ["#ff7a1a", "#ffe2a6"], fase: ["#ff7a1a", "#ffe2a6"], fossil: ["#ffb428", "#ffedc0"], peste: ["#ff2438", "#ffd0cc"], tempestade: ["#3d90ff", "#e6e2ff"], eclipse: ["#ff6a14", "#ffe08a"] }, LB = /Right|Ambos/, _B = new W0("#ff2438"), EB = /^(fossil|peste|tempestade)$/, TB = /^(Left|Right|Ambos)$/, ia0 = Math.PI * 2, Q1 = (a46, e, t) => a46 + (e - a46) * t, la = (a46) => (a46 = Vt(a46, 0, 1), a46 * a46 * (3 - 2 * a46));
function qB({ cena: a46, fx: e, som: t, jogo: o, modelos: r, gato: n }) {
  let s = (g) => {
    let [m, b] = g >= 0.27 ? [4, 8] : g >= 0.12 ? [2, 4] : g === 0.035 ? [1, 2] : [0, 0];
    m && (m >= o.tremor || o.tTremor <= 0) && (o.tremor = m, o.tTremor = b * Xa);
  }, i = (g) => {
    o.parada = Math.max(o.parada, g * Xa);
  }, c = de(), l = de(), A = de(), p = de();
  e.treme = s;
  class u {
    constructor(m, b) {
      this.corpos = {}, this.pts = 0, this.rastro = new e.Rastro(A0.golpe, A0.claro), this.rastro2 = new e.Rastro(A0.golpe, A0.claro), this.fuga = new e.Rastro(A0.energia, A0.gelo, 12), this.aura = new X7(a46), this.vira(m, b);
    }
    vira(m, b) {
      let h = this.corpos[m] ??= ((v) => {
        a46.add(v.raiz), v.lanca?.recuo !== void 0 && v.sk.lanca?.bainha && (v.aoSacar = (T) => {
          v.raiz.visible && v.pesoLuta > 0.02 && t(T ? "saca" : "embainha");
        }), v.estopa && (v.estopa.aoSacar = (T) => {
          v.raiz.visible && t(T ? "sacaArma" : "guardaArma");
        }), v.armas && (v.aoDesarmar = () => e.desarma(v), v.aoArmar = (T) => {
          T && e.troca(v, T, null, true);
        });
        let S = ea[m].codigo, L = S ? new i9(this, v, ...["colosso","espectro","detona","polar"].map((T, q) => new wl(r[T], { ...S.pele, energia: v.visual.energia }, ea[m].acoes.posturas[2 + q])), S, { fx: e, som: t, jogo: o, treme: s, para: i, muro: () => o.raio || Jo }) : null;
        return L && a46.add(...L.outros.map((T) => T.raiz)), { b: v,buf:m==="bufo"?new Bobo(this,a46,e,t,o,s,r[m],b,v):null,tigre:m==="byakuro"?new Tigre(this,a46,e,t,o,s,i,v):null,codigo: L, protege: L ? L.guardas[0] : e.defesa(v, ea[m].guarda.com), sombra: L ? L.sombras[0] : e.sombra(v), gato: ea[m].gato ? this.criaGato(v) : null, coro: ea[m].convoca ? new P7(this, v, r[m], ea[m].acoes, { cena: a46, fx: e, som: t, jogo: o, treme: s }) : null };
      })(new wl(r[m], b, ea[m].acoes));
      for (let v of Object.values(this.corpos)) v.buf?.reset(),v.tigre?.reset(),v.b.raiz.visible = false, v.sombra(false), v.gato && (v.gato.raiz.visible = false), v.coro?.limpa(), v.codigo?.esconde();
      Object.assign(this, h, { id: m, nat: ea[m], kit: Ea[m], p: h.b.raiz.position }), h.b.atleta=this,h.b.raiz.visible = true, h.b.vestir(b), this.nasce(0, 0, 0);
    }
    criaGato(m) {
      let b = new J7(n, m, { fx: e, som: t });
      return a46.add(b.raiz), b;
    }
    assume(m, b = false) {
      let h = ea[this.id].posturas[m];
      this.postura = m, this.nat = h, this.kit = Ea[h.kit], this.codigo ? (this.codigo.encarna(m, b), this.b.raio = h.raio, this.tingeRastros()) : (this.b.empunhar(m, b), this.tigre && this.tingeRastros());
    }
    tingeRastros() {if(this.buf){for(const rr of [this.rastro,this.rastro2,this.fuga])rr.tinge("#060000","#e5000b");return}
      let m = this.nat.calor || this.nat.pavor || this.nat.brasaLatente || this.nat.sincronia || this.nat.blindagem || this.nat.fase, b = EB.test(this.nat.estilo) && t8(this.b.visual.energia, this.nat.estilo), h = m ? Xs(this.b.visual.energia).q : (v) => v;
      for (let v of [this.rastro, this.rastro2]) v.tinge(...b ? [b.e, b.alvo] : sa0[this.nat.estilo].map(h));
      this.fuga.tinge(...b ? [b.e, b.claro] : this.nat.fase ? ["#5b5864", h("#ffb04a")] : m ? [Co.magma, Co.claro].map(h) : this.nat.desliza ? this.nat.brilho : [A0.energia, A0.gelo]);
    }
    nasce(m, b, h) {
      if (this.b.raiz.rotation.x && (this.b.raiz.rotation.x = 0), this.zonas) for (let v of this.zonas) v.fim = true;
      this.buf?.reset(),this.tigre?.reset(),this.felino=null,this.coro?.limpa(), this.codigo?.limpa(), this.nat.posturas ? this.assume(0, true) : this.postura = 0, this.tingeRastros(), Object.assign(this, { focoClone:null, dir: h, chegada: null, guiado: null, hp: this.nat.vida, en: 100, firmeza: 100, vy: 0, noChao: true, mov: de(), v: de(), emp: de(), morto: false, eras: 0, agenda: [], pedido: null, via: "", etapa: 0, tCadeia: 0, acertou: false, ligou: false, arcou: false, bateu: false, nAntes: 0, juntou: false, forca: 0, tForca: 0, segura: false, tSaiu: 0, defende: false, tGuarda: 0, foraGuarda: 9, tBloq: 0, tDano: 0, tonto: 0, tonteou: false, surra: 0, escala: 1, tSurra: 0, invuln: 0, tParede: 0, tDash: 0, duraDash: 1, dirDash: de(0, 0, 1), tEsquiva: 0, risco: false, deEsquiva: de(), marcos: 0, vitima: null, pego: false, voa: false, malabares: 0, investe: null, jato: null, vulto: null, salto: null, bote: null, marcas: 0, tMarca: 0, tCorroi: 0, tPoca: 0, poca: null, sangra: 0, tSangra: 0, pressao: 0, tPressao: 0, tEscape: 0, blocos: 0, carregado: false, fendas: 0, tFenda: 0, petalas: 0, tPetala: 0, tSolta: 0, caca: null, jardim: null, sumiu: 0, fios: 0, navalha: 0, tFio: 0, frenesi: 0, saciou: false, raios: 0, tRaio: 0, descarregou: false, eletrizou: false, trovoada: null, pisou: 0, medo: 0, florada: null, tTroca: 0, embalo: 0, tAparo: 0, arsenal: null, calor: 0, tNova: 0, queima: 0, tQueima: 0, canhao: null, intimidado: 0, tEsperaH: 0, levou: [], relogio: 0, volta: null, peso: 0, preso: 0, areiaPes: 0, julgou: false, pavor: 0, tPavor: 0, tGato: 0, nTiro: 0, tirou: false, impeto: 0, tImpeto: 0, metros: 0, tReta: 0, galopa: false, infeccao: 0, tInfeccao: 0, tFebre: 0, reserva: 0, curto: null, renderam: null, zonas: [], colapso: null, consulta: null, tZona: 0, zonou: false, lerdo: 0, congelado: 0, emGelo: 0, frio: 0, tFrio: 0, tDegelo: 0, tVazio: 0, aneis: 0, tAnel: 0, harmonia: 0, tHarmonia: 0, sinc: 0, tSinc: 0, selado: 0, tNega: 0, tNegaMax: 1, tJanela: 0, tAcaso: 1, tInterna: 0, tNegado: 0, semDash: 0, guardou: false }), this.b.raiz.visible = true, this.b.cor.breu.value = 0, this.p.set(m, 0, b), this.b.zera(), this.b.raio = this.nat.raio, this.b.raiz.rotation.y = h, this.gato?.junto(this), this.gato && (this.gato.cor.breu.value = 0);
    }
    get acao() {
      return this.b.acao && !this.b.saindo && !this.b.acao.leve ? this.b.nomeAcao : null;
    }
    get golpe() {
      return this.b.acoes[this.acao];
    }
    get blindado() {
      let m = this.duraDash - this.tDash, b = this.golpe;
      return b?.armadura && !this.morto && this.b.tAcao * 60 >= b.armadura && this.b.tAcao < b.acerto[1] ? b.hiper ? "hiper" : true : this.nat.blindagem && b?.acerto && !this.morto && (b.forte || /^(agarrar|habilidade)/.test(this.acao)) && this.b.tAcao < b.acerto[0] ? true : this.nat.armadura && !this.morto && (tx.test(this.acao || "") || this.tDash > 0 && m >= 6 * Xa && m <= 18 * Xa);
    }
    alcance(m) {
      let b = this.b.acoes[m];
      return (/^chute/.test(m) || b.membro === "Pe" && /^forte/.test(m) ? 2.42 : 2.1) + this.nat.alcance + (b.alc || 0) + (b.membro === "Right" && this.nat.garra || 0) + (b.lamina && this.nat.lamina || 0) + (b.haste && this.nat.haste || 0) + (b.foice && this.nat.foice || 0) - (b.membro === "Joelho" ? 0.3 : 0) + (this.tNova > 0 ? this.nat.calor.area : 0);
    }
    get folga() {
      return this.rival ? this.nat.raio + this.rival.nat.raio - 1.28 : 0;
    }
    get agarrado() {
      return !!this.rival?.pego && this.rival.vitima === this;
    }
    get levanta() {
      return this.b.acoes.tombo.dur + 0.15;
    }
    get travado() {
      return this.morto || this.congelado > 0 || this.agarrado || this.tDano > 0 || this.tonto > 0 || this.voa || this.tDash > 0 || this.sumiu > 0;
    }
    get ocupado() {
      return this.travado || !!this.volta || pE.test(this.acao || "");
    }
    get pressa() {
      return (1 + this.pressao * (this.nat.vapor?.ritmo || 0)) * (1 + this.navalha * (this.nat.navalha?.ritmo || 0)) * (this.embalo > 0 ? 1 + this.nat.troca.embalo : 1);
    }
    corta(m) {
      return this.nat.cancela?.[this.via] === m && ai.test(this.acao || "") && !this.travado && this.b.tAcao >= this.golpe.acerto[0] + 2 * Xa;
    }
    get brecha() {
      let m = this.golpe, b = this.b.tAcao;
      return m?.cronometrado ? b >= m.livre ? 2 : b >= m.encadeia ? 1 : 0 : 0;
    }
    get solto() {
      return !this.travado && this.tBloq <= 0 && (!pE.test(this.acao || "") || this.brecha === 2);
    }
    get cadeia() {
      return this.travado || !this.nat.efeitos ? 0 : this.jato && !this.jato.mergulho ? 1 : this.tCadeia > 0 && this.kit.H[this.etapa + 1] ? this.etapa + 1 : 0;
    }
    gasta(m) {
      return this.en < m ? (this.semEnergia?.(), false) : (this.en -= m, this.eras = 0.6, true);
    }
    pede(m, b) {
      let h = this.tenta(m, b);
      return this.pedido = h === false && !this.morto ? { q: m, d: b?.clone(), t: oa0 } : null, h;
    }
    tenta(m, b) {
      return this.volta || this.congelado > 0 ? false : xB[m] ? this.bater(m) : m === "habilidade" ? this.habilidade() : m === "agarrar" ? this.agarrar() : m === "esquiva" ? this.esquivar(b) : m === "troca" ? this.trocar(b) : this.pular();
    }
    bater(m) {if(this.buf?.locked)return false;
      if (this.travado) return false;
      let b = xB[m];
      return this.jato ? m === "chute" ? this.avanca(1) : false : ai.test(this.acao || "") && this.kit[this.via + b] ? this.brecha ? this.golpear(this.via + b) : false : m === "chute" && this.corta("chute") ? this.golpear("C") : this.solto ? this.noChao ? this.tVia > 0 && !this.acao && this.kit[this.via + b] ? this.golpear(this.via + b) : this.golpear(b !== "F" ? b : this.tSaiu > 0 ? "EF" : this.correndo ? "DF" : "F") : this.golpear(b === "F" ? "PF" : "PC") : false;
    }
    trocar(m) {
      if(this.buf)return this.buf.swap();let b = this.nat.troca;
      if (!b) return null;
      let h = ai.test(this.acao || ""), v = this.tAparo > 0;
      if (this.tTroca > 0 && !v) return false;
      let S = h && !this.travado && this.b.tAcao >= this.golpe.acerto[1], L = !!this.coro && this.tDash > 0 && this.duraDash - this.tDash >= 14 * Xa;
      if (!(S || L || this.solto && !/^gesto|vitoria/.test(this.acao || ""))) return false;
      let T = this.rival, q = typeof m == "number" ? m : (this.postura + 1) % this.nat.posturas.length;
      if (q === this.postura) return null;
      let D = S && this.ligou || T && !T.fora && T.surra > 0 && T.travado;
      return S && (this.b.soltar(), this.tVia = MB), L && (this.tDash = 0, this.b.lado = 0, this.b.raiz.visible = true, this.b.soltar()), this.coro && (this.coro.descola(this.postura), this.harmonia = 0), this.assume(q), this.acao === "defesa" && this.b.fazer("defesa", 1), this.tTroca = b.espera * Xa, this.embalo = D ? 0.6 : 0, this.pedido = null, this.eras = Math.max(this.eras, 0.2), v && (this.tAparo = 0, T.tDano > 0 && (T.tDano += b.brinde * Xa)), this.coro ? (t("alma" + q, this), this.b.gesto(["tiqueFluxo", "tiqueImpacto", "tiqueSombra"][q]), e.trocaAlma(this.b, q), this.b.brilho = 1, this.b.corBrilho = yB) : (t("troca"), this.b.gesto("troca"), e.troca(this.b, q, this.nat.brilho)), this.b.carga = 1.1, this.aoTrocar?.(q, D), true;
    }
    get correndo() {
      let m = lt(this.dir);
      return this.noChao && this.v.dot(m) > 3.4 * this.nat.velocidade && this.distancia() > 2 + this.folga;
    }
    get cheio() {
      return Math.min(1, this.forca);
    }
    comeca(m, b = 1) {
      this.acertou = this.zonou = this.ligou = this.soou = this.arcou = this.bateu = this.defende = this.juntou = this.eletrizou = this.tirou = false, this.nAntes = this.nTiro = 0, this.forca = this.tForca = this.b.trava = 0, this.pedido = null, this.invuln = 0, this.b.fazer(m, b);
    }
    vozDe(m, b) {
      if (m.foice) return "foice";
      if (m.ferro) return "punhoFerro";
      let h = this.nat.voz;
      return h ? (m.haste ? h.haste : m.membro === "Pe" ? "chute" : h.corpo) || b : m.haste || m.corta ? this.nat.petala ? "katana" : "haste" : m.lamina ? "lamina" : m.garra ? "garra" : b;
    }
    armaDe(m) {
      return m ? m.foice || m.corta || m.haste && (this.nat.petala || this.nat.troca || this.tigre) ? "corte" : m.lamina ? "lamina" : m.garra ? "garra" : m.haste ? "haste" : void 0 : void 0;
    }
    fala(m, b = 1) {
      let h = performance.now() / 1e3;
      Math.random() > b || m !== "cai" && h - (this.falou ?? -9) < 0.32 || (this.falou = h, t("voz_" + m, this), this.b.diz(m));
    }
    golpear(m) {this.buf?.punch(m);this.tigre?.golpe(m);
      let b = K2(m), h = this.b.acoes[b];
      if (this.via = m, this.tCadeia = 0, this.comeca(b, this.pressa), this.encara(6), this.embalo = 0, h.forte || this.fala("golpe", 0.4), h.veu && e.veuComeca?.(this, h), this.coro && m.length === 3 && this.noChao && this.coro.ecoa(b, h), !this.noChao) {
        let L = this.distancia() - this.folga;
        return h.mergulha ? (this.vy = Math.max(this.vy, 4.6), this.v.copy(lt(this.dir)).multiplyScalar(Vt((L - 1.15) * 2.6, 0, 7))) : this.emp.add(lt(this.dir).multiplyScalar(Vt((L - 1.3) * 6, 0, 8))), true;
      }
      if (h.avanca) return true;
      if (h.tiros) {
        let L = this.distancia();
        return L < 2.7 && this.emp.add(lt(this.dir).multiplyScalar((L - 2.7) * 6.5)), true;
      }
      let v = this.distanciaMira() - this.folga - (this.alcance(b) - 2.1) * (h.haste ? 1 : 0.7), S = 1.45 - (h.perto || 0);
      return this.emp.add(lt(this.dir).multiplyScalar(v > S + 0.2 ? Math.min(8, (v - S) * 8) : 0.5)), true;
    }
    get junto() {
      let m = this.golpe;
      if (!m?.perto || !ai.test(this.acao || "")) return 0;
      let b = this.b.tAcao, [, h] = m.acerto;
      return m.perto * (b < h ? 1 : Math.max(0, 1 - (b - h) / Math.max(0.05, m.dur - h)));
    }
    distancia() {
      return this.rival && !this.rival.fora ? Math.hypot(this.rival.p.x - this.p.x, this.rival.p.z - this.p.z) : 99;
    }
    get miraIsca() {
      let a=this.focoClone;
      return a && this.rival?.buf?.isca===a && a.b.raiz.visible && nt==="luta" && !yr ? a : null
    }
    distanciaMira(){
      let p=this.miraIsca?.p;
      return p?Math.hypot(p.x-this.p.x,p.z-this.p.z):this.distancia()
    }
    encara(m) {
      let b = this.miraIsca||this.rival;
      !b || b.morto || b.fora || this.distanciaMira() < m && (this.dir = Math.atan2(b.p.x - this.p.x, b.p.z - this.p.z));
    }
    habilidade() {
      if(this.buf?.time)return this.buf.warp();let m = this.codigo?.habilidade();
      if (m !== void 0) return m;
      if (this.coro?.par) return this.solto || this.brecha && !this.travado ? (this.b.acao && this.b.soltar(), this.coro.troca()) : false;
      let b = this.cadeia, h = this.golpe;
      if (b) return !this.jato && /^habilidade/.test(this.acao || "") && (this.bote?.pego ? this.bote.pego < 4 * Xa : this.b.tAcao < h.acerto[1]) ? false : this.avanca(b);
      let v = h?.cancelaH && this.b.tAcao >= h.acerto[0] + 2 * Xa || this.corta("habilidade");
      return !(this.solto || v && !this.travado) || !this.noChao ? false : this.tEsperaH > 0 ? (this.semEnergia?.(), null) : (this.buf?(this.en>=this.custoH||this.semEnergia?.()&&false):this.gasta(this.custoH)) ? (this.tigre?.prepara(), this.tEsperaH = this.nat.esperaH || 0, this.etapa = 0, this.tCadeia = 0, this.comeca("habilidade"), this.encara(40), this.codigo || t("carga", this), this.fala("forte"), R[this.nat.efeitos[0]]?.(this, this.golpe), true) : null;
    }
    get custoH() {if(this.buf)return this.buf.time?0:this.buf.sale?25:35;
      return this.nat.custoH || nx.habilidade;
    }
    avanca(m) {
      let b = this.kit.H[m];
      return !b || this.jato && (this.jato.mergulho || this.jato.t < 0.06 || this.p.y < 0.5) ? false : this.gasta(b.custo) ? (this.etapa = m, this.tCadeia = 0, this.comeca("habilidade" + (m + 1)), this.encara(40), t("carga"), R[this.nat.efeitos[m]]?.(this, this.golpe), true) : null;
    }
    agarrar() {if(this.buf?.locked)return false;
      let m = this.codigo?.agarrar();
      return m !== void 0 ? m : !(this.solto || this.corta("agarrar")) || !this.noChao ? false : (this.tCadeia = 0, this.comeca("agarrar"), this.encara(6), this.emp.add(lt(this.dir).multiplyScalar(impulsoVertical(this))), t("agarrar", this), this.fala("golpe"), /fornalha|eclipse/.test(this.nat.agarra) && this.laca(), true);
    }
    esquivar(m) {if(this.buf?.locked)return false;
      let b = this.acao || "", h = this.nat.esquiva;
      if (this.travado || this.preso > 0 || this.semDash > 0 || this.tBloq > 0 || this.jato || this.vulto || this.bote || this.caca || this.jardim || this.trovoada || this.arsenal || this.canhao || this.volta || this.curto || this.colapso || this.investe || /preso|carregado|tombo|arremessar/.test(b) || tx.test(b) && !(this.b.tAcao < 3 * Xa || this.corta("esquiva") || (h.cancela ? this.b.tAcao >= this.golpe.acerto[1] : this.brecha >= (this.ligou || h.solta ? 1 : 2)))) return false;
      if (!this.gasta(nx.esquiva)) return null;
      if (this.tCadeia = 0, this.defende = false, this.pedido = null, this.nat.desliza && this.emp.set(0, 0, 0), this.tDash = this.duraDash = (h.quadros - this.harmonia) * Xa, this.invuln = Math.max(this.invuln, h.livre * Xa), this.marcos = 0, this.dirDash = m && m.lengthSq() > 0.05 ? m.clone().normalize() : lt(this.dir).negate(), this.recua = h.encara || this.dirDash.dot(lt(this.dir)) < -0.3, this.recua || (this.dir = Math.atan2(this.dirDash.x, this.dirDash.z)), this.b.lado = h.encara ? -x(this.dirDash, this.dir) * 0.32 : 0, this.b.fazer(this.recua ? "esquivaTras" : "esquiva", this.b.acoes.esquiva.dur / this.duraDash), this.b.carga = 0.7, t("esquiva", this), !this.nat.fase) {
        let v = EB.test(this.nat.estilo) && t8(this.b.visual.energia, this.nat.estilo);
        e.esquiva(this.p, this.dirDash, this.buf?["#080001","#de000b"]:v ? [v.e, v.claro] : this.nat.sincronia || this.nat.blindagem ? this.nat.brilho.slice(0, 2).map(e.tinta) : this.nat.desliza ? this.nat.brilho : (this.nat.calor || this.nat.brasaLatente) && [Co.fogo, Co.claro].map(e.tinta));
      }
      return R[h.efeito]?.(this), this.aura.solta(this, this.p.clone().setY(this.p.y + 1), this.dirDash.clone().negate(), 8, 3), this.tEsquiva = this.duraDash + 0.04, this.deEsquiva.copy(this.p), this.risco = o.treino && this === o.heroi || this.ameacado(), true;
    }
    ameacado() {
      let m = this.rival, b = m?.acao, h = m?.golpe;
      if (!h?.acerto || m.fora || m.morto) return false;
      let v = this.p.clone().sub(m.p).setY(0), S = v.length();
      return v.normalize(), /^habilidade/.test(b) ? m.b.tAcao < h.acerto[1] + 0.3 && S < 4.6 : !m.acertou && m.b.tAcao <= h.acerto[1] + 0.04 && S < (b === "agarrar" ? 1.75 : m.alcance(b)) + this.folga + 0.5 && lt(m.dir).dot(v) > 0.3;
    }
    escapou() {this.buf?.evade();
      this.nat.fase && this.codigo.vazou(), this.tEsquiva = 0, this.risco = false, this.ganha(14), this.nat.vapor && !this.morto && this.sobePressao(this.deEsquiva), this.nat.capacitor && this.capta(this.nat.capacitor.esquiva), this.nat.impeto && this.acelera(this.nat.impeto.esquiva), this.nat.rastro && (this.tEsperaH = Math.max(0, this.tEsperaH - this.nat.rastro.corta), this.b.gesto("tiqueSombra"));
    }
    sobePressao(m = this.p) {
      let b = this.nat.vapor;
      this.pressao = Math.min(b.max, this.pressao + 1), this.tPressao = b.dura, t("vapor"), e.pressao(this, m, this.pressao), this.b.gesto("alivio");
    }
    pular() {if(this.buf?.locked)return false;
      return !this.noChao || !this.solto || this.preso > 0 ? false : (this.vy = this.nat.salto || 9.2, this.noChao = false, t("pulo", this), e.poeira(this.p, this.nat.salto ? 16 : 8), true);
    }
    provocar(m = this.b.visual.provoca) {if(this.buf?.locked)return false;
      if (!this.solto || !this.noChao || this.defende || this.acao) return false;
      let b = "gesto_" + (m || "propria");
      return this.tigre?.negro && this.assume(0), this.rival && !this.rival.morto && this.encara(99), this.b.fazer(this.b.acoes[b] ? b : "gesto_propria"), this.vaidade = true, extra11.taunt(this), t("provoca", this), this.fala("grito"), true;
    }
    rematar(m) {
      this.codigo?.limpa(), this.final = this.cena = this.guiado = null, this.porta = m, this.vaidade = false, this.b.fazer("remate"), t("provoca");if(this.buf)this.final=lenteCorte18();
    }
    passoAura(m, b) {
      let h = this.golpe?.remate, v = h ? { ...this.nat.terror, solta: this.golpe.dur - 0.55 } : this.nat.terror, S = this.cena ??= { fase: 0 }, L = this.b, T = (q, D) => b >= q && S.fase < D && (S.fase = D, true);
      if (m && (T(0, 1) && e.provoca(this, v, h ? eI(v.cena, (q) => {
        this.final = q;
      }) : w_[v.cena]), b > v.crava && b < v.solta && this.vaidade && this.ganha(v.energia / (v.solta - v.crava) * m), L.cor.acende.value.set(v.brilho || v.lume || L.visual.energia), L.cor.acendeK.value = b > v.abre ? 0.5 + 0.18 * Math.sin(b * 14) : 0.45 * Vt((b - v.crava) / (v.abre - v.crava), 0, 1), L.carga = Math.max(L.carga, b > v.abre ? 0.5 : 0), T(v.abre, 2))) {
        s(0.3);
        let q = this.rival;
        h ? (q.b.fazer("gesto_susto"), t("susto")) : q && this.distancia() < v.raio && q.assusta(v, q.p.clone().sub(this.p).setY(0).normalize());
      }
    }
    assusta(m, b) {
      this.morto || !this.b.raiz.visible || o.abertura || (this.medo = m.dura, this.lento = m.lento, this.fraco = m.fraco, !(this.ocupado || !this.noChao) && (this.defende = false, this.b.fazer("gesto_susto"), this.vaidade = false, this.emp.addScaledVector(b, 5), t("susto")));
    }
    ferir(m, b, h, v, S = false, L = {}) {
      if (this.morto || this.invuln > 0) return this.tEsquiva > 0 && this.escapou(), null;
      if(this.buf?.fly){this.defende=false;this.buf.land(0)}if (this.nat.fase && this.codigo.foraDeFase) return this.tEsquiva > 0 && this.escapou(), null;
      if (this.nat.rastro && !S && !h && this.tDash > 0) return this.escapou(), null;
      if (this.harmonia && !S && !h && !L.final && m < 420 && !this.travado && lt(this.dir).dot(b) < 0.2) return this.harmonia--, this.ganha(9), t("bebe", this), e.bebe(this.b, v), this.b.acender(this.b.visual.energia, 1), "defendeu";
      let T = this.emGelo;
      T && (this.degela(), T > 1 && (L = { ...L, derruba: true, lanca: 0, tonteia: 0, renova: false }));
      let q = this.rival, D = this.nat.guarda, w = L.hs ?? (h ? 6 : 3), C = lt(this.dir).dot(b) < -0.2, { tonteia: z = 0, lanca: P = 0, renova: F = false } = L, U = L.derruba ?? (h && !P && !z);
      this.eras = 0.6, this.b.corBrilho = null, this.marcas && (m *= 1 + this.toxina.defesa), q?.medo > 0 && (m *= q.fraco), this.infeccao && (m *= 1 + this.infeccao * (q?.nat.infecta?.defesa || 0)), q?.impeto && !L.jurassica && (m *= 1 + q.impeto * q.nat.impeto.dano), q?.intimidado > 0 && (m *= 1 - (this.nat.presenca?.fraco || 0));
      let I = q?.faminto;
      I && (m *= 1 + q.nat.frenesi.forca);
      let B = !!q?.eletrico && (S && TB.test(L.membro || "") && !L.previa || L.raio);
      B && !L.raio && (m *= 1 + q.nat.condutor.dano);
      let V = q?.nat.peso && !L.sentenca ? q.peso : 0, G = V >= (q?.nat.peso?.max ?? 99) ? 1 - q.nat.peso.fura : 1;
      V && (m *= 1 + V * q.nat.peso.dano), this.aneis && (m *= 1 - this.aneis * this.nat.aneis.casca);
      let H = S && q?.nat.esmaga && (h || /Pe|Joelho/.test(L.membro || "")) ? q.nat.esmaga : null;
      if (H) {
        let X = tx.test(this.acao || "") && this.golpe?.acerto && this.b.tAcao < this.golpe.acerto[0];
        X && (m *= H.contra), e.esmagou(v, b, X), X && t("pedra", q, { forca: 0.6 });
      }
      let N = q?.tNova > 0;
      N && (m *= 1 + q.nat.calor.dano);
      let k = q && (q.acao === "arremessar" || L.final || q.kit.H.length > 1 && q.etapa === q.kit.H.length - 1 && /^habilidade/.test(q.acao || ""));
      L.junto || (this.escala = ea0(this.surra + 1, q?.nat.escala)), m *= Math.max(k ? 0.75 : 0, this.escala) * (1 - this.nat.mitiga * G);
      let K = this.investe && !this.nat.jurassica;
      if ((this.defende || K) && C) {
        let X = this.nat.baluarte, J = this.p.clone().add(de(0, 1.55, 0)).addScaledVector(b, -1), n0 = X ? 0 : m / aa0, g0 = K || this.tGuarda >= (D.sobe - this.harmonia) * Xa;
        if (S && this.defende && this.tGuarda < D.aparo * Xa && !L.varre) return this.apara(b, J, w);
        if (g0) {
          if (this.firmeza > n0 && !((L.quebra || L.quebraAlta) && this.defende)) return this.firmeza -= n0 + (L.desequilibra && !X ? 14 : 0), this.ganha(3 + (X ? m * X.energia : 0)), X && (e.absorve(J, b, m / 40, this.nat.calor ? this.nat.brilho.map(e.tinta) : this.nat.brilho), S && this.defende && this.guardaPancada(b)), this.nat.aneis && this.cresce(1), this.tigre?.guardou(m), q?.tigre?.bloqueado(), t("def_" + D.com, this, { forca: h ? 1.15 : 0.9, tom: h ? 0.9 : 1 }), this.protege.bate(J, b, m, h), this.investe || (this.emp.addScaledVector(b, (L.recuo ?? (h ? 6 : 3)) * (X ? 0.5 : 1)), this.tBloq = Math.max(this.tBloq, Math.max(4, (L.resto ?? 12) + (L.menos ?? -2)) * Xa)), D.reflete && S && !h && q && (q.perde(m * D.reflete), e.goteja(J, 5)), this.b.carga = 1, this.hp = Math.max(1, this.hp - m * (L.fura || 1 - D.reduz) * (H?.chip || 1)), i(w * 0.6), "defendeu";
        }
        g0 && (e.clarao(J, D.cor || A0.gelo, 1.4), this.protege.quebra(J, b), t("quebra"), s(0.3), this.firmeza = 45, this.blocos = 0, h = F = true, z = Math.max(z, 1), U = false, P = 0);
      }
      let W = S && this.blindado && (!h || this.blindado === "hiper"), $ = this.voa;
      return W ? m *= 0.6 : (this.pedido = this.jato = this.vulto = this.salto = this.bote = this.trovoada = this.arsenal = this.canhao = null, this.tDash = 0, this.tCadeia = 0, this.fios = this.navalha = 0, this.curto = this.colapso = this.consulta = null), this.defende = false, W && this.investe && this.nat.jurassica || (this.investe = null), this.sente(b, h, L, W),extra11?.hit(this,m,h,v), t(h ? "forte" : "acerto", this, { alvo: this.nat.voz || this.id, arma: S ? q?.armaDe(q.golpe) : void 0 }), this.fala("dor", h ? 0.9 : 0.3), S && q?.nat.condutor && t("estala"), e.impacto(v,b,h,q?.buf?"golpeRubro":L.estilo||q?.nat.estilo), q?.aura.solta(q, v, b, h ? 10 : 6, h ? 6 : 4.5), this.b.brilho = W ? 0.35 : 1,q?.buf&&(this.b.corBrilho=new W0("#b40006")),s(h ? 0.2 : 0.08), i(w), o.abalado = this, L.desequilibra && !z && this.noChao && !W && this.mov.dot(b) > 0.3 && (z = 0.55, U = false), this.perde(m), I && q.sacia(v), B && q.troveja(this, v, b), N && this.incendeia(q.nat.calor), this.nat.peso && !L.junto && this.hp > 0 && this.pesa(1), this.emp.addScaledVector(b, (L.empurra ?? (h ? 9 : 3.6)) * (W ? 0.15 : this.nat.esmaga ? this.nat.esmaga.empurra : this.nat.blindagem ? this.nat.blindagem.empurra : !h && this.nat.desliza ? this.nat.desliza.empurra : 1)), L.junto || this.surra++, this.tSurra = 0.25, this.toxina && this.hp > 0 && this.envenena(L.marcas || 1, v, b), z && !F && this.tonteou && (z = 0, U = true), z && (this.tonteou = true), L.parede && !W && (this.tParede = 0.8), this.hp <= 0 ? this.cai(b) : P && !W && (!$ || this.malabares-- > 0) ? (this.vy = P * ($ ? 0.85 : 1), this.noChao = false, this.voa = true, $ || (this.malabares = L.malabares ?? 3), this.tonto = this.tDano = 0, this.b.fazer("voo"), this.dir = Math.atan2(-b.x, -b.z)) : $ ? (U ? (this.vy = Math.min(this.vy, -5), this.malabares = 0) : this.malabares-- > 0 && (this.vy = Math.max(this.vy, h ? 5.6 : 4.4)), this.emp.multiplyScalar(0.5)) : W && this.nat.blindagem ? (t("def_ferro", this), e.impactoDoTita(v, b.clone().negate(), false), this.b.acender(this.b.visual.energia, 1.2)) : W ? (t("pedra"), e.couraca(v, b), e.microonda(v), this.b.gesto("couraca"), this.b.cor.aceso.value = 1.25) : z ? (this.tDano = 0, this.tonto = z + (B ? q.nat.condutor.trava * Xa : 0), this.b.fazer("atordoado"), this.dir = Math.atan2(-b.x, -b.z), e.atordoa(this)) : U ? (this.tonto = 0, this.tDano = 0.12, this.b.fazer("tombo"), T > 1 ? this.b.deita() : this.baque("tombo"), this.invuln = this.levanta, this.dir = Math.atan2(-b.x, -b.z)) : this.tonto || (this.tDano = Math.max(0.16, ((L.resto ?? 14) + (L.mais ?? 4) + (B ? q.nat.condutor.trava : 0)) * Xa * Math.max(0.5, 1 - 0.06 * Math.max(0, this.surra - 5))), this.b.fazer(this.reacao(L), Vt(0.36 / this.tDano, 0.5, 1.6))), "acertou";
    }
    reacao({ alvo: m, membro: b, lado: h, arco: v }) {
      return m === "perna" ? "danoPerna" : m === "barriga" || m === "peito" && !v ? "danoBarriga" : m ? (b === "Pe" ? h : b) === "Left" ? "dano" : "dano2" : this.b.nomeAcao === "dano" ? "dano2" : "dano";
    }
    sente(m, b, { alvo: h }, v) {
      let S = lt(this.b.raiz.rotation.y), L = m.x * S.z - m.z * S.x, T = m.dot(S);
      this.b.sente(L, T, (b ? 1 : 0.55) * (v ? 0.35 : 1), h === "perna" ? "perna" : h === "cabeca" || !h ? "cabeca" : "barriga");
    }
    perde(m, b = true) {
      this === o.heroi && (m *= o.dano ?? 0.7), this.nat.volta && this.levou.push({ t: this.relogio, d: Math.min(m, this.hp) }), this.hp = Math.max(b ? 0 : Math.min(1, this.hp), this.hp - m);
    }
    get teto() {
      return this.nat.vida - this.selado;
    }
    cura(m) {
      let b = Math.max(0, this.teto - this.hp);
      this.hp += Math.min(m, b), this.selado && m > b && !(this.tNegado > 0) && (this.tNegado = 0.9, t("negado", this));
    }
    sela() {
      this.selado = Math.max(this.selado, this.nat.vida - this.hp);
    }
    alvoDaNega() {
      let m = this.rival;
      if (!m || m.fora || m.morto || this.morto) return null;
      if (/^habilidade/.test(m.acao || "") && m.golpe?.acerto && m.b.tAcao < m.golpe.acerto[0] && !m.etapa) return ["corta"];
      for (let b of ["queima", "marcas", "sangra", "infeccao", "pavor", "fendas", "petalas", "medo", "intimidado", "preso", "areiaPes", "lerdo", "frio"]) if (this[b] > 0) return ["limpa", b];
      for (let b of ["tNova", "carregado", "frenesi", "raios", "impeto", "reserva", "aneis", "harmonia", "peso", "fios", "pressao", "calor", "embalo"]) if (m[b] > (b === "calor" ? 25 : 0)) return ["tira", b];
      return null;
    }
    negaJa(m = false) {
      let b = this.alvoDaNega();
      if (!b) return false;
      let h = this.nat.nega, v = this.rival, [S, L] = b;
      return this.tJanela = 0, m ? this.tInterna = h.interna : this.tNega = this.tNegaMax = h.espera, t("olho", this), t("negacao", this), e.olhoDoVazio(this.b, 1.25), this.b.acender(this.b.visual.energia, 0.8), o.avisaNega?.(this, S, m), S === "limpa" ? (this[L] = 0, L === "fendas" && (this.tFenda = 0), L === "petalas" && (this.tPetala = 0), e.nega(this.b)) : S === "tira" ? (L === "carregado" ? v.descarrega() : v[L] = 0, L === "fios" && (v.navalha = 0), L === "tNova" && (v.calor = 0), e.nega(v.b), v.b.brilho = 0) : (v.pedido = v.jato = v.vulto = v.salto = v.bote = v.investe = v.trovoada = v.arsenal = v.canhao = v.colapso = v.consulta = v.curto = v.caca = v.jardim = v.volta = null, v.tCadeia = 0, v.tDano = 0.45, v.b.raiz.visible = true, v.b.fazer("dano", 0.8), e.nega(v.b, true), i(6), s(0.12), o.abalado = v), true;
    }
    passoNega(m) {
      let b = this.nat.nega, h = this.defende && !this.guardou;
      this.guardou = this.defende, h && this.tNega <= 0 && (this.tJanela = b.janela), this.tJanela > 0 && (this.tJanela -= m, !this.negaJa() && this.tJanela <= 0 && (this.tNega = this.tNegaMax = b.erra)), (this.tAcaso -= m) <= 0 && (this.tAcaso = b.cada, this.tInterna <= 0 && !o.abertura && !this.travado && Math.random() < b.chance && this.negaJa(true));
    }
    ganha(m) {
      this.en = Math.min(100, this.en + m);
    }
    apara(m, b, h) {
      let v = this.rival, S = this.nat.guarda;
      this.ganha(S.rende ?? 18), this.tAparo = this.nat.troca?.janela || 0, this.firmeza = Math.min(100, this.firmeza + 25), this.tBloq = 0, this.tigre?.aparou(), this.aoAparar?.(), t("apara", this);
      let L = e.tinge(this);
      if (e.apara(b, m.clone().negate(), this.nat.calor || this.nat.brasaLatente ? e.tinta(S.cor) : S.cor || A0.energia), this.protege.apara(b, m), this.aura.solta(this, b, m.clone().negate(), 10, 5.5), this.b.carga = 1, i(S.para ? Math.min(h, S.para) : Math.max(h, 7)), s(0.1), o.abalado = v, this.nat.sincronia ? _.acertou(this, null) : this.nat.desliza && this.codigo.esfria(v), this.nat.presenca && this.intimida(true), this.b.acoes.tapa && (this.tTapa = 0.42, this.b.fazer("tapa")), this.nat.frenesi && this.atica(), this.nat.condutor && this.eletriza(), this.nat.peso && this.pesa(2), this.nat.pavor && this.assombra(2), this.nat.impeto && this.acelera(this.nat.impeto.apara), this.nat.aneis && this.cresce(2), this.coro?.residual(), this.nat.infecta && this.infecta(1), this.nat.capacitor && this.capta(this.nat.capacitor.apara), v.pedido = v.jato = v.vulto = v.salto = v.bote = v.investe = v.trovoada = v.arsenal = v.canhao = v.colapso = v.consulta = null, v.tDano = (S.folga + (S.some ?? this.kit.S.saq[0])) * Xa, v.tCadeia = 0, v.emp.addScaledVector(m, -(S.choca || S.sopra || 4)), v.b.fazer("dano", Vt(0.36 / v.tDano, 0.5, 1.6)), S.recua && this.emp.addScaledVector(m, S.recua), this.nat.capacitor && (v.tDano = Math.max(v.tDano, this.nat.capacitor.trava * Xa), t("estala"), e.intercepta(b, m.clone().negate(), v.b)), S.choca && (t("estala"), e.estatica(b, m.clone().negate(), v.b, this.nat.brilho)), S.cega && (v.tDano = 0, v.tonto = S.cega, v.b.fazer("atordoado"), t("areia", this), e.cega(v.b, m, S.cega)), S.explode) {
        let T = m.clone().negate();
        t("explosao"), e.explode(b.clone().addScaledVector(T, 0.3), 1.25, T), s(0.24), v.perde(S.explode * (1 - v.nat.mitiga)), v.b.brilho = 1, v.b.corBrilho = rx(this), this.aquece(this.nat.calor.golpe), v.hp <= 0 && !v.morto && v.cai(T);
      }
      return this.nat.brasaLatente && this.semeiaNoAparo(v), S.some && this.dissolve(v), S.contra && this.depois(5, () => {
        !this.travado && !v.morto && (this.defende = false, this.pedido = null, this.golpear("S"));
      }), e.retinge(L), "aparou";
    }
    dissolve(m) {
      let b = this.nat.guarda.some;
      this.sumiu = b * Xa, this.invuln = Math.max(this.invuln, (b + 6) * Xa), this.defende = false, this.pedido = null, this.emp.set(0, 0, 0), e.dissolve(this.b), t("petalas"), this.b.raiz.visible = false, this.depois(b, () => {
        if (this.sumiu = 0, this.b.raiz.visible = true, this.morto || m.morto) return;
        let h = lt(m.b.raiz.rotation.y), v = this.p.clone();
        this.p.copy(m.p).addScaledVector(h, -(1.3 + this.folga)).setY(0);
        let S = Math.hypot(this.p.x, this.p.z), L = o.raio || Jo;
        S > L && this.p.multiplyScalar(L / S), this.dir = Math.atan2(m.p.x - this.p.x, m.p.z - this.p.z), this.b.raiz.rotation.y = this.dir, this.v.set(0, 0, 0), this.b.zera(), this.b.raiz.updateMatrixWorld(true), e.correPetalas(v.setY(1.2), this.p.clone().setY(1.2)), e.refaz(this.b), t("katana");
      });
    }
    semeia(m, b, h, v) {
      let S = this.nat.petala;
      !S || m.morto || !(b.haste || b.corta) || (m.petalas++, m.tPetala = S.dura, e.semeia(m.b, h, m.petalas), m.petalas >= S.max ? this.desabrocha(m, v) : m.petalas >= S.avisa && this.b.gesto("navalha"));
    }
    desabrocha(m, b) {
      let h = this.nat.petala;
      m.petalas && (m.petalas = 0, m.perde(m.nat.vida * h.dano), m.b.brilho = 1, m.b.corBrilho = RB, t("petalas"), s(0.14), e.desabrocha(m.b), o.abalado = m, m.hp <= 0 && !m.morto ? m.cai(b) : !m.voa && !m.tonto && !m.agarrado && !/tombo|preso|carregado/.test(m.acao || "") && (m.tDano = Math.max(m.tDano, h.trava * Xa), m.b.fazer("danoBarriga", Vt(0.36 / m.tDano, 0.5, 1.6))));
    }
    cresce(m) {
      let b = this.nat.aneis, h = this.aneis;
      this.aneis = Math.min(b.max, h + m), this.tAnel = b.dura, this.aneis !== h && Math.floor(this.aneis / 2) > Math.floor(h / 2) && (t("raiz", this, { forca: 0.5 + 0.1 * this.aneis, tom: 1.15 }), e.folhasDaMata(this.b.osso("Spine2", de()), 4), this.b.acender(this.b.visual.energia, 0.8));
    }
    floresce() {
      let m = this.nat.aneis, b = this.rival;
      this.aneis = 0, t("madeira", this), t("raiz", this), s(0.14), e.florada(this, b, this.b.visual.energia), this.cura(m.cura), this.b.acender(this.b.visual.energia, 1.2), b.hp > 0 && (b.lerdo = 1.4, b.perde(m.florada * (1 - b.nat.mitiga)), b.hp <= 0 && !b.morto && b.cai(b.p.clone().sub(this.p).setY(0).normalize()));
    }
    guardaPancada(m) {
      if (!this.carregado && (this.blocos++, !(this.blocos < 3))) {
        if (this.carregado = true, t("carrega"), this.b.lanca) {
          this.b.gesto("haste"), e.fio(this.b, this.nat.brilho, ["Left"], 0.5);
          return;
        }
        this.b.gesto("escudo"), this.depois(5, () => e.carrega(this.p.clone().add(de(0, 1.4, 0)).addScaledVector(lt(this.dir), 0.95), lt(this.dir)));
      }
    }
    conectou(m = {}, b = false) {this.buf?.hit(m);
      let h = this.rival, v = this.nat.navalha;
      if (this.ligou = true, this.en = Math.min(100, this.en + 5), this.aoAcertar?.(m), m.vapor && this.nat.vapor && this.sobePressao(h.p), m.garra && this.nat.frenesi && (this.saciou ? this.saciou = false : this.atica()), this.nat.condutor && TB.test(m.membro || "") && (m.forte || this.via.length > 1) && ai.test(this.acao || "") && (this.descarregou ? (this.descarregou = false, this.eletrizou = true) : this.eletrizou || (this.eletrizou = true, this.eletriza())), this.nat.aneis && !b && (this.aneis >= this.nat.aneis.max && (m.forte || m.florada) ? this.floresce() : this.cresce(1)), this.nat.harmonia && !b && m.circ && this.harmonia < this.nat.harmonia.max && (this.harmonia++, e.harmonia(this.b, this.harmonia), t("harmonia", this, { tom: 0.94 + 0.06 * this.harmonia })), this.nat.harmonia && m.circ && (this.tHarmonia = this.nat.harmonia.dura), this.nat.sincronia && !b ? _.acertou(this, m) : this.codigo && !b && this.codigo.acertou(m), this.nat.calor && this.aquece(b || /^habilidade/.test(this.acao || "") ? this.nat.calor.magia : m.forte ? this.nat.calor.forte : this.nat.calor.golpe), this.nat.infecta && !b) {
        let S = m.infecta ?? (LB.test(m.membro) ? 1 : 0);
        S && this.infecta(S, m.membro ? this.b.osso("RightHand", de()) : null);
      }
      if (this.nat.presenca && (m.forte || m.intimida) && this.intimida(true), this.nat.peso && (m.pesa && this.pesa(m.pesa), this.peso >= this.nat.peso.max && h.hp > 0 && (h.areiaPes > 0 || t("areia", this), h.areiaPes = this.nat.peso.areia)), m.freia && (h.pedido = null, h.en = Math.max(0, h.en - 4)), this.nat.pavor && !b && ((m.forte || m.tiro) && (this.assombra(1), h.incendeia(this.nat.pavor.fogo)), ai.test(this.acao || "") && (m.forte || m.tiro || this.via.length > 2) && this.soltaGato()), v) {
        this.fios++, this.tFio = na0;
        let S = Math.min(v.max, Math.floor(this.fios / v.cada));
        S > this.navalha && (this.navalha = S, t("fio"), e.fio(this.b), this.b.gesto("navalha"), this.b.acender(A0.carmesim, 1)), this.navalha && h.hp > 0 && (h.sangra || (h.tSangra = v.ritmoSangra), h.sangra = v.sangra);
      }
    }
    assombra(m) {
      let b = this.nat.pavor, h = this.rival;
      if (!h || h.fora || h.morto || o.abertura) return;
      let v = h.pavor;
      h.pavor = Math.min(b.max, v + m), h.tPavor = b.dura, h.pavor !== v && (t("pavor", this, { tom: 1.12 - 0.05 * h.pavor }), e.assombra(h.b, h.pavor, h.pavor >= b.max), h.pavor >= b.max && this.b.acender(this.nat.terror.brilho, 1));
    }
    acelera(m) {
      let b = this.nat.impeto;
      if (this.morto || o.abertura) return;
      this.tImpeto = b.dura;
      let h = this.impeto;
      if (this.impeto = Math.min(b.max, h + m), this.impeto === h) return;
      let v = this.impeto >= b.max;
      t(v ? "amonita" : "impeto", this, { tom: 0.9 + 0.035 * this.impeto }), e.impeto(this.b, this.impeto, v), v && (this.b.gesto("rosna"), this.b.acender(this.b.visual.energia, 1), s(0.12));
    }
    passoImpeto(m) {
      let b = this.nat.impeto, h = this.nat.quatro, v = Math.hypot(this.v.x, this.v.z), S = this.noChao && !this.morto && !this.defende && !this.travado && !this.ocupado, L = S && v > 3.6 * this.nat.velocidade && this.v.dot(lt(this.b.raiz.rotation.y)) > v * 0.8;
      this.tReta = L ? this.tReta + m : 0, this.galopa = L && (this.galopa ? this.distancia() > h.longe * 0.72 : this.tReta > h.embala && this.distancia() > h.longe), S && v > 2.6 && (this.metros += v * m, this.metros >= b.metros ? (this.metros = 0, this.acelera(1)) : this.impeto && (this.tImpeto = Math.max(this.tImpeto, b.perde))), this.impeto && !this.investe && !/^habilidade|trombada/.test(this.acao || "") && (this.tImpeto -= m, this.tImpeto <= 0 && (this.impeto--, this.tImpeto = b.perde)), this.rival?.morto && (this.impeto = 0);
    }
    infecta(m, b) {
      let h = this.nat.infecta, v = this.rival;
      if (!m || !v || v.fora || v.morto || o.abertura) return;
      let S = v.infeccao;
      v.infeccao = Math.min(h.max, S + m), v.tInfeccao = h.dura, S || (v.tFebre = h.ritmo);
      let L = v.infeccao >= h.max;
      v.infeccao !== S && (t("infecta", this, { tom: 1.08 - 0.05 * v.infeccao }), e.infecta(v.b, b, v.infeccao, L), L && (t("febre", this), this.b.acender(this.b.visual.energia, 1)));
    }
    capta(m) {
      let b = this.nat.capacitor, h = this.rival;
      if (this.morto) return;
      if (h && h.acao) {
        let S = h.b.vez;
        if (this.renderam === S) return;
        this.renderam = S;
      }
      let v = this.reserva;
      this.reserva = Math.min(b.max, v + m), this.reserva !== v && (t(this.reserva >= b.max ? "bobinaCheia" : "bobina", this, { tom: 0.94 + 0.06 * this.reserva }), e.capacita(this.b, this.reserva), this.b.carga = 0.7 + 0.3 * this.reserva, this.reserva >= b.max && this.b.gesto("descarga"));
    }
    soltaGato() {
      let m = this.nat.gato, b = this.rival;
      if (!this.gato || this.tGato > 0 || b.hp <= 0 || !this.gato.livre || Math.random() > m.chance) return;
      this.gato.avanca(b, (v, S) => {
        if (b.fora || b.morto || this.morto) return false;
        let L = b.ferir(m.dano, S.clone(), false, v.clone(), false, { hs: 3, resto: 18, mais: 6, empurra: 1, recuo: 1, junto: true, derruba: false, alvo: "peito", estilo: "palha" });
        return L === "acertou" && (this.assombra(1), this.ganha(3)), L === "acertou";
      }) && (this.tGato = m.espera);
    }
    dispara(m, b) {
      let h = this.nat.bala, v = this.rival, S = lt(this.dir), L = de(), T = v?.pavor || 0, q = b === m.tiros.length - 1, D = v && !v.fora && !v.morto;
      this.b.estopa.boca(L);
      let w = (D && this.distancia() < h.alcance + 1 ? v.p.clone().add(de(0, 1.5, 0)) : this.p.clone().addScaledVector(S, h.alcance).setY(1.3)).sub(L).normalize();
      w.dot(S) < 0.4 && w.copy(S);
      let C = T / this.nat.pavor.max, z = q && (m.derruba || m.tiros.length === 1), P = (m.dur - this.b.tAcao) * 60;
      this.b.estopa.atira(q ? 1.15 : 0.75), t("tiro", this, { forca: q ? 1.1 : 0.85, tom: 1.06 - 0.14 * C }), e.disparo(L, w, C, q), s(q ? 0.14 : 0.035), this.emp.addScaledVector(S, q ? -1.4 : -0.4);
      let F = D && this.p.clone().addScaledVector(S, 0.1).setY(L.y);
      e.bala(L, w, h.alcance, h.veloc, C, (U, I) => {if(v?.buf?.ghost.raiz.visible&&v.buf.ghost.raiz.position.distanceTo(U.clone().setY(0))<.76)v.buf.breakCopy(this);
        if (!v || v.fora || v.morto) return false;
        let B = F;
        F && (I = F, F = null);
        let V = v.p.clone().sub(I).setY(0), G = U.clone().sub(I).setY(0), H = G.length() || 1e-3;
        G.divideScalar(H);
        let N = V.dot(G), k = Math.abs(V.x * G.z - V.z * G.x);
        if (N < -0.2 || N > H + v.nat.raio * 0.5 || k > v.nat.raio * 0.62 || !B && (U.y < v.p.y || U.y > v.p.y + 2.2)) return false;
        if (v.invuln > 0) return v.tEsquiva > 0 && v.escapou(), false;
        let K = v.p.clone().addScaledVector(G, -v.nat.raio * 0.6).setY(Vt(U.y, v.p.y + 0.5, v.p.y + 1.9));
        return v.ferir(m.dano * m.tiros[b][1] * (1 + this.nat.pavor.bala * T), de(w.x, 0, w.z).normalize(), z, K, false, { hs: q ? m.hs : 2, resto: Math.max(8, P), mais: m.mais, menos: m.menos, junto: this.tirou, alvo: q ? "peito" : "barriga", estilo: "palha", derruba: q && !!m.derruba, tonteia: q ? m.tonteia : 0, empurra: q ? m.empurra : 0.7, recuo: q ? 5 : 1.4, parede: q && m.parede }) === "acertou" && (this.tirou = true, this.conectou({ tiro: q, membro: "" })), e.tinge(this), e.balaBate(K, w, C), K;
      });
    }
    pesa(m) {
      let b = this.nat.peso, h = this.peso;
      this.morto || o.abertura || (this.peso = Math.min(b.max, h + m), this.peso !== h && (t("peso", this, { tom: 1.1 - 0.02 * this.peso }), e.pesou(this, this.peso), this.peso >= b.max && (t("gongo", this), e.pesoCheio(this), this.b.acender(this.nat.terror.brilho, 1))));
    }
    condena() {
      let m = this.rival, b = this.nat.julga, h = this.kit.H[0];
      if (!(!m || m.fora || m.morto)) {
        if (m.tEsquiva > 0) return m.escapou();
        m.invuln > 0 || m.agarrado || m.p.y > 2.4 || (m.preso = b.preso, m.defende = false, m.v.set(0, 0, 0), m.emp.set(0, 0, 0), !m.noChao && !m.voa && (m.vy = Math.min(m.vy, -9)), m.investe = m.jato = m.vulto = m.salto = m.bote = null, m.tDash = 0, t("correntes", m), t("areia", this), e.acorrenta(m.b, b.preso), e.poeira(m.p, 10, 2.4), s(0.12), this.depois(b.espera, () => {
          if (m.fora || m.morto || this.morto) return;
          let v = m.p.clone().setY(0), S = this.peso, L = m.p.clone().sub(this.p).setY(0);
          L.length() < 0.2 ? L.copy(lt(this.dir)) : L.normalize(), this.peso = 0, S ? (t("raioSol", this), t("subgrave"), s(0.3), i(5), e.sentenca(v, b.raio, S / this.nat.peso.max, this.nat.brilho)) : (t("areia", this), s(0.14), e.soterra(v, b.raio)), m.ferir(h.dano * (1 + b.porPeso * S), L, true, m.p.clone().add(de(0, 1.2, 0)).addScaledVector(L, -0.35), false, { hs: S ? 9 : 5, resto: 26, mais: 8, menos: -4, empurra: 0.6, derruba: false, final: true, sentenca: true, junto: false, alvo: "cabeca" }) === "acertou" && this.conectou({});
        }));
      }
    }
    intimida(m) {
      let b = this.rival, h = this.nat.presenca;
      if (!b || b.fora || b.morto || o.abertura) return;
      let v = b.intimidado <= 0;
      b.intimidado = h.dura, !(!v && !(m && this.b.t - (this.tCena ?? -9) > 2.5)) && (this.tCena = this.b.t, e.intimida(this.b, v || m ? b : null), t("intimida", this), s(0.06));
    }
    desdenha(m) {
      let b = this.nat.desdem, h = this.b, v = this.rival, S = h.acao;
      if (S?.gato && S.leve && !h.saindo && (this.mov.lengthSq() > 0.02 || !this.noChao || this.defende || this.pedido) && h.soltar(), this.travado || this.morto) {
        this.tTedio = 0, this.tDano > 0 && (this.ofendido = true);
        return;
      }
      if (this.acao || this.defende || !this.noChao || !this.foco || o.abertura || !v || v.fora || this.pedido) {
        this.tTedio = 0;
        return;
      }
      if (S) {
        S.leve && !h.saindo && h.corre > 0.6 && h.soltar();
        return;
      }
      this.tTedio += m;
      let L = this.distancia(), T = v.morto || /^(tombo|voo)$/.test(v.acao || ""), q = (w) => {
        this.mov.lengthSq() > 0.02 && (w = w.filter((z) => !h.acoes[z].gato));
        let C;
        do
          C = w[Math.floor(Math.random() * w.length)];
        while (C === this.gestoAntes && w.length > 1);
        return C;
      };
      T || (this.viuCair = false);
      let D = null;
      T && !this.viuCair ? this.tTedio > 0.1 && (this.viuCair = true, this.ofendido = false, D = q(b.caiu)) : this.ofendido ? this.tTedio > 0.3 && L > b.longe ? (this.ofendido = false, D = q(b.ofendido || ["desdem_ombro"])) : this.tTedio > 2 && (this.ofendido = false) : this.tTedio > b.espera && L > b.longe && !v.acao?.match(tx) && (D = q(b.tedio)), D && (this.tTedio = 0, this.gestoAntes = D, h.fazer(D));
    }
    lembra(m) {
      if (!m) return;
      let b = this.nat.volta;
      for (this.relogio += m; this.levou.length && this.levou[0].t < this.relogio - b.segundos; ) this.levou.shift();
    }
    passoVolta(m) {
      let b = this.volta, h = this.nat.volta, v = this.rival, S = this.b, L = b.t, T = b.t += m, q = (C) => L < C && T >= C;
      this.v.set(0, 0, 0), this.emp.set(0, 0, 0), this.invuln = Math.max(this.invuln, 0.2), this.defende = false, b.P.passo(m), m && S.acender(S.visual.energia, 0.5);
      let D = (C, z, P, F, U = 1) => {
        e.eco(S, 0.2);
        let I = (o.raio || Jo) - 0.5, B = Math.hypot(C, z), V = B > I ? I / B : 1;
        this.p.set(C * V, 0, z * V), this.dir = P, S.raiz.rotation.y = P, S.zera(), S.raiz.updateMatrixWorld(true), t("tique", this), F && S.fazer(F, U);
      };
      if (b.pego) {
        let C = v.p, z = b.ang, P = 0.85 + this.folga, F = (I, B) => [C.x - Math.sin(z + I) * B, C.z - Math.cos(z + I) * B, z + I], U = (I, B) => {
          let V = de(C.x - Math.sin(this.dir) * 0.32, C.y + I, C.z - Math.cos(this.dir) * 0.32);
          t(B ? "forte" : "acerto", this, { alvo: v.id, forca: 0.55, tom: 0.8 }), t("ambar", this), s(B ? 0.12 : 0.06), b.P.marca(V, lt(this.dir), B);
        };
        if (q(0.24)) {
          let [I, B, V] = F(0, Math.max(P + 0.6, b.longe * 0.5));
          D(I, B, V, "habilidade_vem");
        }
        if (q(0.42) && D(...F(0, P), K2("S"), 1.15), q(0.57) && U(1.45, false), q(0.74) && D(...F(1.9, P), K2("SS"), 1.2), q(0.9) && U(1.2, false), q(1.06) && D(...F(-1.7, P), K2("SSS"), 1.25), q(1.24) && U(1.75, true), q(1.44)) {
          let [I, B, V] = F(0, P + 0.75);
          D(I, B, V + Math.PI, "habilidade_vira");
        }
      } else q(0.3) && S.fazer("habilidade_vira");
      let w = b.pego ? h.fim : 0.84;
      q(w) && this.desfazVolta(), T > w + 0.34 && (this.volta = null, this.encara(40));
    }
    desfazVolta() {
      let m = this.volta, b = this.nat.volta, h = this.rival, v = this.levou.reduce((L, T) => L + T.d, 0) * b.cura;
      if (m.parado = false, h.congelado = 0, this.cura(v), this.levou = [], Object.assign(this, { marcas: 0, tMarca: 0, tCorroi: 0, poca: null, tPoca: 0, sangra: 0, tSangra: 0, queima: 0, tQueima: 0, fendas: 0, tFenda: 0, petalas: 0, tPetala: 0, infeccao: 0, medo: 0, surra: 0, tonteou: false, intimidado: 0, pavor: 0 }), this.b.corBrilho = null, this.b.brilho = 0, this.firmeza = 100, t("clique"), t("rebobina", this), e.refazTempo(this), m.P.solta(), this.voltou?.(v), !m.pego || h.morto || h.fora) return;
      let S = h.p.clone().sub(this.p).setY(0).normalize();
      h.dir = Math.atan2(-S.x, -S.z), s(0.42), i(6), t("forte"), t("subgrave"), h.ferir(b.dano * m.k, S, true, h.p.clone().add(de(0, 1.3, 0)).addScaledVector(S, -0.3), false, { hs: 8, resto: 26, mais: 4, menos: -4, final: true, lanca: 6.4, malabares: 1, empurra: 11, parede: true, alvo: "peito", estilo: "tempo" }) === "acertou" && this.conectou({ forte: true });
    }
    crava(m, b, h, v, S) {
      let L = this.nat.fenda;
      if (!(!L || m.morto)) {
        if (m.fendas >= L.max && (b.reta || b.empala)) {
          this.explode(m, v, S);
          return;
        }
        !b.haste || h < L.perto || h > L.longe + this.folga || (m.tFenda = L.dura, this.ganha(L.energia), !(m.fendas >= L.max) && (m.fendas++, t("fio"), e.crava(m.b, v, m.fendas), m.fendas === L.max && (this.b.gesto("haste"), e.fio(this.b, this.nat.brilho, ["Left"], 0.5), t("leao"))));
      }
    }
    explode(m, b, h) {
      let v = this.nat.fenda;
      m.fendas = 0, m.perde(m.nat.vida * v.dano), m.emp.addScaledVector(h, 7), m.b.brilho = 1, t("ruptura"), t("forte"), s(0.2), e.explodeRunas(m.b, b), m.hp <= 0 && !m.morto && m.cai(h);
    }
    get faminto() {
      let m = this.nat.frenesi;
      return !!m && this.frenesi >= m.max;
    }
    atica() {
      let m = this.nat.frenesi;
      if (!(this.frenesi >= m.max || this.morto)) {
        if (this.frenesi++, this.frenesi < m.max) {
          t("fio"), e.atica(this.b, this.frenesi);
          return;
        }
        this.b.gesto("uivo"), t("uivo"), e.uivo(this.b), this.b.cor.acende.value.set(A0.magenta), this.b.carga = 1.4;
      }
    }
    sacia(m) {
      this.frenesi = 0, this.saciou = true, this.suga(this.nat.frenesi.cura, m);
    }
    get eletrico() {
      let m = this.nat.condutor;
      return !!m && this.raios >= m.max;
    }
    eletriza() {
      let m = this.nat.condutor;
      this.morto || (this.tRaio = m.dura, !(this.raios >= m.max) && (this.raios++, t(this.raios < m.max ? "estala" : "trovoa"), e.eletriza(this.b, this.raios, this.nat.brilho), this.b.carga = 0.8 + 0.3 * this.raios, this.raios >= m.max && this.b.gesto("descarga")));
    }
    troveja(m, b, h) {
      this.raios = 0, this.descarregou = true, t("trovao"), e.trovao(m.b, b, h, this.nat.brilho), s(0.2);
    }
    aquece(m) {
      if (this.morto || this.tNova > 0) return;
      let b = this.calor;
      this.calor = Math.min(100, b + m), Math.floor(this.calor / 34) > Math.floor(b / 34) && this.calor < 100 && (t("chama"), this.b.ourica = Math.max(this.b.ourica, 0.8), this.b.carga = Math.max(this.b.carga, 0.8));
    }
    explodeNova() {
      let m = this.nat.calor;
      this.tNova = m.nova, t("supernova"), this.fala("grito"), s(0.24), e.supernova(this.b, this.p), this.b.ourica = 2, this.b.carga = 1.6, this.b.abreBoca = 30;
    }
    incendeia(m) {
      this.morto || (this.queima <= 0 && (this.tQueima = m.ritmo), this.queima = m.dura, this.ardor = m.queima * m.ritmo);
    }
    laca() {
      let m = this.nat.agarra === "eclipse", b = this.b, h = this.rival, v = b.acoes.agarrar.acerto[0], S = 1.75 + this.folga + this.nat.braco, L = () => this.acao === "agarrar" || this.acao === "arremessar" && b.tAcao < (m ? 0.9 : 0.42), T = (q) => (D) => {
        let w = lt(this.dir), C = q === "Left" ? 1 : -1;
        return h && !h.fora && !h.morto && (this.pego || this.distancia() < S + 0.4) ? (h.b.osso(q === "Left" ? "RightArm" : "LeftArm", D), D.y -= 0.12) : D.copy(this.p).addScaledVector(w, S).add(c.set(w.z * C * 0.2, 1.25, -w.x * C * 0.2)), D;
      };
      t(m ? "correnteSolar" : "corrente", this), e.correntes(["Left", "Right"].map((q) => [(D) => b.osso(q + "Hand", D), T(q)]), m ? 1.6 : 1.3, () => {
        let q = b.tAcao;
        return this.acao === "arremessar" ? 1 : q < v - 0.06 ? 0 : q < v + 0.1 ? (q - v + 0.06) / 0.08 : this.pego ? 1 : 1 - (q - v - 0.1) / 0.2;
      }, L);
    }
    suga(m, b) {
      if (this.morto) return;
      let h = m * 100;
      this.cura(this.nat.vida * m), this.b.osso("Head", c), e.suga(b, () => this.b.osso("Head", de()), 6 + h), t("suga"), this.b.carga = 1.2;
    }
    get toxina() {
      return this.rival?.nat.acido;
    }
    envenena(m, b, h) {
      let v = this.marcas, S = this.toxina;
      this.marcas = Math.min(S.max, v + m), this.tMarca = S.dura, v || (this.tCorroi = S.ritmo), e.marca(b, h), this.marcas === S.max && v < S.max && (this.rival.b.gesto("ruptura"), this.rival.b.acender(A0.bile, 1, true), this.depois(5, () => {
        this.morto || (t("ruptura"), e.ruptura(this), this.perde(S.ruptura), this.hp <= 0 && this.cai(h));
      }));
    }
    corroer(m, b = ax) {
      this.perde(m, b !== ax), this.b.corBrilho = b === ox ? rx(this.rival) : b, this.b.brilho = Math.max(this.b.brilho, 0.3), t(b === ox ? "queima" : "acido"), b === ox ? this.pegaFogo(5) : b === ax ? e.corrosao(this.p, this.marcas) : e.sangra(this.p), this.hp <= 0 && this.cai(this.p.clone().sub(this.rival.p).setY(0).normalize());
    }
    febreDe() {
      return _B.set(this.rival?.b.visual.energia || "#ff2438");
    }
    pegaFogo(m) {
      let b = e.tinge(this.rival);
      e.queima(this.b, m), e.retinge(b);
    }
    passoFeridas(m) {
      if (this.fendas && (this.tFenda -= m, (this.tFenda <= 0 || this.morto) && (this.fendas = 0)), this.pavor && (this.tPavor -= m, (this.tPavor <= 0 || this.morto) && (this.pavor = 0)), this.petalas && (this.tPetala -= m, (this.tPetala <= 0 || this.morto) && (this.petalas = 0)), this.infeccao) {
        let b = this.rival?.nat.infecta;
        this.tInfeccao -= m, !b || this.tInfeccao <= 0 || this.morto || this.rival.morto ? this.infeccao = 0 : (e.febre(this.b, this.infeccao, m), this.tFebre -= m, this.tFebre <= 0 && (this.tFebre += b.ritmo, this.perde(this.nat.vida * b.dano * b.ritmo * this.infeccao, false), this.b.corBrilho = this.febreDe(), this.b.brilho = Math.max(this.b.brilho, 0.22), e.espasmo(this.b, this.infeccao)));
      }
      if (this.morto || this.rival?.morto) {
        this.marcas = this.sangra = this.queima = 0, this.poca = null;
        return;
      }
      if (this.poca = this.noChao && this.invuln <= 0 && !this.pego && e.pocas.find((b) => b.dono !== this && Math.hypot(b.p.x - this.p.x, b.p.z - this.p.z) < b.raio + 0.1) || null, this.tPoca = Math.max(0, this.tPoca - m), !(this.poca && this.tPoca <= 0 && (this.tPoca = this.poca.spec.ritmo, this.corroer(this.poca.spec.dano), this.morto))) {
        if (this.sangra > 0 && (this.sangra = Math.max(0, this.sangra - m), this.tSangra -= m, this.tSangra <= 0)) {
          let b = this.rival.nat.navalha;
          if (this.tSangra += b.ritmoSangra, this.corroer(b.danoSangra, RB), this.morto) return;
        }
        if (this.queima > 0 && (this.queima -= m, this.tQueima -= m, m && Math.random() < 0.5 && this.pegaFogo(1), this.tQueima <= 0)) {
          let b = this.rival.nat.pavor;
          if (this.tQueima += this.rival.nat.calor?.ritmo || b?.fogo.ritmo || 0.5, this.corroer(this.nat.vida * this.ardor * (1 + this.pavor * (b?.queima || 0)), ox), this.morto) return;
        }
        if (this.marcas) {
          if (!this.toxina) {
            this.marcas = 0;
            return;
          }
          this.tMarca -= m, this.tCorroi -= m, this.tCorroi <= 0 && (this.tCorroi += this.toxina.ritmo, this.corroer(this.nat.vida * this.toxina.dano * this.toxina.ritmo)), this.tMarca <= 0 && (this.marcas = 0);
        }
      }
    }
    prende() {
      let m = Math.hypot(this.p.x, this.p.z), b = o.raio || Jo;
      if (m <= b || (this.p.x *= b / m, this.p.z *= b / m, this.tParede <= 0 || this.morto)) return;
      let h = de(-this.p.x, 0, -this.p.z).normalize();
      this.tParede = 0, this.invuln = this.tDano = 0, this.emp.copy(h).multiplyScalar(5), this.v.set(0, 0, 0), this.vy = 7, this.noChao = false, this.voa = true, this.malabares = 2, this.b.fazer("voo"), this.dir = Math.atan2(h.x, h.z), e.parede(this.p, h), t("pedra"), s(0.3), i(6), o.abalado = this, this.perde(ta0), this.hp <= 0 && this.cai(h);
    }
    cai(m) {
      {
        let b = this.codigo?.limpa();
        b && this.codigo.desfaz(b);
      }
      this.morto = true, this.infeccao = this.impeto = this.reserva = 0, this.curto = null, this.galopa = false, this.marcas = this.tonto = this.pressao = this.sangra = this.navalha = this.fios = this.frenesi = this.raios = this.tDash = this.calor = this.tNova = this.queima = this.pavor = 0, this.investe = this.jato = this.vulto = this.salto = this.bote = this.trovoada = this.arsenal = this.canhao = this.pedido = null, this.voa = this.carregado = this.defende = false, this.b.fazer("queda"), this.fala("cai"), this.baque("queda"), this.emp.addScaledVector(m, 5), this.dir = Math.atan2(-m.x, -m.z);
    }
    baque(m) {
      this.depois((this.b.acoes[m].bate || 0.42) * 60, () => {
        this.acao === m && t("queda", this);
      });
    }
    congela(m, b = false) {
      this.frio = 0, this.tDegelo = this.rival.codigo.C.frio.degelo, this.invuln = 0, b || (this.tonto = 0, this.tDano = 0.3, this.b.fazer("dano2"));
      let h = this.b.vez;
      this.depois(b ? 9 : 4, () => {
        this.morto || this.voa || this.b.vez !== h || (this.emGelo = b ? 2 : 1, this.congelado = m, this.v.set(0, 0, 0), this.emp.set(0, 0, 0), this.b.banha("#8fd8f5", 0.13), t("gelo_congela", this), e.cascaDeGelo(this, () => this.emGelo > 0, b));
      });
    }
    degela() {
      let m = this.b.acoes.tombo;
      this.emGelo > 1 && (this.invuln = Math.max(0.1, m.dur - this.b.tAcao + 0.15)), this.emGelo = this.congelado = 0, t("gelo_quebra", this);
    }
    depois(m, b) {
      this.agenda.push({ t: m * Xa, f: b });
    }
    passoInvestida(m) {
      if (this.nat.jurassica) return this.passoJurassica(m);
      let b = this.investe, h = this.nat.investida, v = this.rival, S = b.dir;
      if (b.t += m, this.v.copy(S).multiplyScalar(h.veloc * (b.alvo ? 0.55 : 1)), !b.alvo && v && !v.fora && !v.morto && v.p.y < 1.2) {
        let T = v.p.clone().sub(this.p).setY(0), q = T.dot(S), D = Math.abs(T.x * S.z - T.z * S.x);
        if (q > -0.3 && q < h.contato + this.folga + h.veloc * m && D < h.largura + v.nat.raio) {
          let w = v.ferir(this.kit.H[0].dano, S, true, v.p.clone().add(de(0, 1.25, 0)).addScaledVector(S, -v.nat.raio * 0.7), false, { hs: 6, tonteia: h.atordoa, renova: true, empurra: 9, quebra: this.carregado, menos: -8 });
          this.carregado && this.descarrega(), w && (b.alvo = v, b.t = Math.max(b.t, h.dura - h.atropela), v.emp.addScaledVector(S, h.empurra * (w === "acertou" ? 1 : 0.45)), t("trombada"), e.trombada(this, S, w === "acertou", this.ponta()), s(0.24), this.tCadeia = 0.7, w === "acertou" && this.conectou());
        }
      }
      let L = Math.hypot(this.p.x, this.p.z) > (o.raio || Jo) - 0.05 && this.p.dot(S) > 0;
      L && (e.poeira(this.p, 14, 4), s(0.18)), (b.t >= h.dura || L) && (this.investe = null, this.v.multiplyScalar(0.3), this.b.fazer("trombada"));
    }
    passoJurassica(m) {
      let b = this.investe, h = this.nat.jurassica, v = this.rival, S = b.dir;
      if (b.t += m, this.v.copy(S).multiplyScalar(h.veloc * (b.alvo ? 0.3 : 0.62 + 0.38 * la(b.t / 0.16))), m && !b.alvo && (b.passo = (b.passo || 0) - m) <= 0 && (b.passo = 0.13, t("galope", this, { forca: 1.1 }), s(0.035)), !b.alvo && v && !v.fora && !v.morto && v.p.y < 1.4) {
        let T = v.p.clone().sub(this.p).setY(0), q = T.dot(S), D = Math.abs(T.x * S.z - T.z * S.x);
        if (q > -0.3 && q < h.contato + this.folga + h.veloc * m && D < h.largura + v.nat.raio * 0.6) {
          let w = this.impeto / this.nat.impeto.max, C = v.p.clone().add(de(0, 1.2, 0)).addScaledVector(S, -v.nat.raio * 0.6), z = v.ferir(this.kit.H[0].dano * (1 + (h.cheio - 1) * w), S, true, C, false, { hs: 9, derruba: true, empurra: h.empurra * (0.8 + 0.35 * w), quebra: true, parede: true, final: true, jurassica: true, membro: "Ambos", alvo: "peito" });
          z && (b.alvo = v, b.t = Math.max(b.t, h.dura - 0.13), t("trombada"), t("chifre", this), w > 0.6 && t("subgrave"), e.chifre(C, S, w), s(0.3), i(5), z === "acertou" && this.conectou({ forte: true }), this.impeto = 0);
        }
      }
      let L = Math.hypot(this.p.x, this.p.z) > (o.raio || Jo) - 0.05 && this.p.dot(S) > 0;
      L && !b.alvo && (t("pedra"), e.pancada(this.p.clone().addScaledVector(S, 0.8), 1.8, "fossil"), s(0.24)), (b.t >= h.dura || L) && (this.investe = null, this.v.multiplyScalar(0.3), this.b.fazer("trombada"));
    }
    passoCurto(m) {
      let b = this.curto, h = this.nat.curto, v = this.rival, S = b.dir, L = (b.t += m) * 60, T = h.ate - h.gasta, q = v && !v.fora && !v.morto;
      if (b.antes ??= 0, L < T && !b.bateu) {
        let C = this.distancia() - this.folga - 1.2, z = q && v.p.clone().sub(this.p).setY(0).normalize().dot(S) > 0.8;
        this.v.copy(S).multiplyScalar(z && C < h.alcance ? Vt(C * 60 / Math.max(1.2, T - L), 0, 52) : h.alcance * 60 / T), this.invuln = Math.max(this.invuln, 0.03), m && (e.corre(this.b, b.n), L > b.antes && (b.antes += 2.4, e.fantasma(this.b, [this.nat.brilho[0], e.tonsAgora().par], 0.24, 0.5)));
        return;
      }
      if (this.v.set(0, 0, 0), b.bateu) {
        L > T + 5 && (this.curto = null);
        return;
      }
      b.bateu = true, this.b.osso("RightHand", c);
      let D = c.clone().addScaledVector(S, 0.24), w = false;
      if (t(b.n > 1 ? "trovao" : "trovoa", this, { forca: 0.7 + 0.12 * b.n, tom: 1.08 - 0.04 * b.n }), t("forte"), s(b.n > 1 ? 0.3 : 0.16), i(2 + b.n), q && v.p.y < 1.9) {
        let C = v.p.clone().sub(this.p).setY(0), z = C.length();
        C.normalize(), z < 2.25 + this.folga && C.dot(S) > 0.4 && (w = v.ferir(h.danos[b.n], S, true, v.p.clone().add(de(0, 1.35, 0)).addScaledVector(S, -v.nat.raio * 0.6), false, { hs: 6 + b.n, resto: 20, mais: 4, menos: -6, derruba: b.n > 0, tonteia: 0, empurra: 8 + 3 * b.n, parede: b.n > 1, final: true, alvo: "peito", membro: "Right" }) === "acertou", w && this.conectou({ forte: true }));
      }
      e.curto(this.b, D, S, b.n, w);
    }
    ponta() {
      return this.b.lanca ? (this.b.haste(c, l), l.clone()) : null;
    }
    passoCacada(m) {
      let b = this.caca, h = this.nat.cacada, v = this.rival, S = this.kit.H[0];
      b.t += m;
      let L = b.t * 60, T = v && !v.fora && !v.morto;
      this.v.set(0, 0, 0), T && L < 60 && (this.dir += Z1(Math.atan2(v.p.x - this.p.x, v.p.z - this.p.z), this.dir) * Ga(9, m));
      let q = lt(this.dir), D = this.distancia();
      if (b.n < 3 && L >= b.n * 14) {
        if (b.n++, t("haste"), t("empala"), this.b.haste(c, l), e.risco(c.clone(), l.clone(), A0.forte, 0.16), e.poeira(this.p, 6, 2.4), T && D < h.alcance + this.folga + 0.3 && v.p.y < 1.6) {
          let w = v.p.clone().add(de(0, 1.3, 0)).addScaledVector(q, -0.3);
          v.ferir(S.dano * 0.2, q, false, w, false, { hs: 5, resto: 22, mais: 10, menos: -8, empurra: 5, junto: b.n > 1, alvo: "peito", ...b.n === 3 && { tonteia: 1.1, renova: true } }) === "acertou" && (this.conectou({}), v.fendas >= this.nat.fenda.max ? this.explode(v, w, q) : this.crava(v, { haste: true }, Math.max(D, this.nat.fenda.perto), w, q));
        }
      } else L < 44 && L % 14 / 14 > 0.45 && this.v.copy(q).multiplyScalar(Vt(T ? (D - this.folga - 2.35) * 9 : 4, 0, h.passo * 7));
      if (L >= 46 && L < 72) {
        b.de || (b.de = this.p.clone(), b.ate = T && D < 6 ? v.p.clone().addScaledVector(q, -(1.15 + this.folga)).setY(0) : this.p.clone().addScaledVector(q, 1.6), this.noChao = false, t("pulo"), e.poeira(this.p, 14, 4), t("leao"));
        let w = (L - 46) / 26;
        this.v.set(b.ate.x - b.de.x, 0, b.ate.z - b.de.z).multiplyScalar(60 / 26), this.p.y = h.salto * (w < 0.62 ? Math.sin(w / 0.62 * Math.PI / 2) : 1 - ((w - 0.62) / 0.38) ** 2), e.rastroDeLuz(this.b);
      }
      if (L >= 72 && !b.fincou) {
        b.fincou = true, this.p.y = 0, this.noChao = true, this.vy = 0, this.b.haste(c, l);
        let w = this.p.clone().addScaledVector(q, 0.75).setY(0);
        if (t("terremoto"), t("pulso"), s(0.3), i(4), e.cravada(w, h.raio, this.b), T && v.p.y < 1.8) {
          let C = v.p.clone().sub(w).setY(0), z = C.length();
          z < h.raio + v.nat.raio * 0.5 && (z < 0.2 ? C.copy(q) : C.divideScalar(z), v.ferir(S.dano * 0.4, C, true, v.p.clone().add(de(0, 0.9, 0)), false, { hs: 8, junto: b.n > 0, final: true, derruba: true, empurra: 9 }) === "acertou" && this.conectou({}));
        }
      }
    }
    passoJardim(m) {
      let b = this.jardim, h = this.nat.jardim, v = this.rival, S = this.kit.H[0], L = (b.t += m) * 60;
      this.v.set(0, 0, 0);
      let T = v && !v.fora && !v.morto, q = T ? v.p.clone().sub(this.p).setY(0).normalize() : lt(this.dir);
      if (!b.preso && !b.perdeu && L >= h.fecha) if (T && this.distancia() < h.raio + this.folga && v.p.y < 2.2) {
        let D = v.ferir(S.dano * h.corte * 0.5, q, false, v.p.clone().add(de(0, 1.2, 0)), false, { hs: 3, resto: 50, tonteia: 1.05, renova: true, empurra: 0, fura: 0.5, menos: 0 });
        D === "acertou" ? (b.preso = true, this.conectou(), this.desabrocha(v, q)) : b.perdeu = !D || D === "defendeu";
      } else b.perdeu = true;
      if (b.preso && !T && (b.preso = false), b.n < 5 && L >= h.saca + b.n * h.passo) {
        let D = b.preso ? v.p.clone() : this.p.clone().addScaledVector(lt(this.dir), 2.6);
        b.n++, t("katana"), e.corteInvisivel(D.clone().add(de(0, 1.25, 0)), b.n), b.preso && (v.ferir(S.dano * h.corte, q, false, D.add(de(0, 1.3, 0)), false, { hs: 2, resto: 30, empurra: 0, junto: true, estilo: "flor" }), v.morto || v.v.multiplyScalar(0));
      }
      !b.guardou && L >= h.guarda && (b.guardou = true, t("shing"), e.fio(this.b, ["#ffffff", A0.carmesim], ["Right"], 0.3), b.onde = (b.preso ? v.p.clone() : this.p.clone().addScaledVector(lt(this.dir), 2.6)).setY(0), e.florGigante(b.onde, h.flor, (h.abre - h.guarda) * Xa)), !b.abriu && L >= h.abre && (b.abriu = true, t("florada"), t("terremoto"), s(0.3), i(5), T && v.p.y < 2.6 && Math.hypot(v.p.x - b.onde.x, v.p.z - b.onde.z) < h.flor + v.nat.raio * 0.5 && v.ferir(S.dano * h.final, q, true, v.p.clone().add(de(0, 0.9, 0)), false, { hs: 8, junto: b.preso, final: true, derruba: true, empurra: 6, estilo: "flor" }) === "acertou" && !b.preso && this.conectou());
    }
    passoTrovoada(m) {
      let b = this.trovoada, h = this.nat.trovoada, v = this.rival, S = this.kit.H[0], L = (b.t += m) * 60, T = v && !v.fora && !v.morto;
      T && L < h.corre * 0.6 && (this.dir += Z1(Math.atan2(v.p.x - this.p.x, v.p.z - this.p.z), this.dir) * Ga(16, m));
      let q = lt(this.dir), D = (C, z) => {
        let P = v.p.clone().sub(this.p).setY(0);
        P.length() < 0.2 ? P.copy(q) : P.normalize();
        let F = v.ferir(C, P, true, v.p.clone().add(de(0, 1.1, 0)).addScaledVector(P, -0.35), false, { hs: 8, estilo: "trovao", membro: "Right", ...z });
        return F === "acertou" && this.conectou({}), F;
      };
      if (L < h.corre) {
        let C = this.distancia() - this.folga - 1.25;
        this.v.copy(q).multiplyScalar(T && C < h.alcance ? Vt(C * 60 / Math.max(1.5, h.corre - L), 0, 34) : h.alcance * 60 / h.corre * 0.8), m && (e.risca(this.b, this.nat.brilho, 2), L > b.marco && (b.marco += 3, e.fantasma(this.b, [A0.negro, this.nat.brilho[0]], 0.26, 0.5)));
      } else this.v.set(0, 0, 0);
      let w = this.eletrico || b.cheio ? h.cheio : S.dano;
      this.eletrico && (b.cheio = true), !b.bateu && L >= h.soco && (b.bateu = true, b.onde = this.p.clone().addScaledVector(q, 1.05 + this.folga * 0.5).setY(0), t("forte"), t("terremoto"), s(0.2), i(4), e.pancada(b.onde, 1.8, "trovao"), T && v.p.y < 1.7 && v.p.clone().sub(b.onde).setY(0).length() < 1.35 + v.nat.raio && (b.pegou = D(w * h.parte, { raio: b.cheio, tonteia: 0.7, renova: true, empurra: 1, fura: 0.35, resto: 30 })), b.cheio && (this.raios = 0)), !b.subiu && L >= h.pilar && (b.subiu = true, t("trovao"), t("subgrave"), s(0.3), i(5), e.pilar(b.onde, h.raio, this.nat.brilho, b.cheio), T && v.p.y < 3 && v.p.clone().sub(b.onde).setY(0).length() < h.raio + v.nat.raio * 0.5 && D(w * (1 - h.parte), { junto: b.pegou === "acertou", final: true, derruba: true, empurra: 11, parede: true })), L >= h.pilar + 6 && (this.trovoada = null);
    }
    passoCanhao(m) {
      let b = this.canhao, h = this.nat.canhao, v = this.rival, S = this.kit.H[0], L = (b.t += m) * 60, T = v && !v.fora && !v.morto;
      this.v.set(0, 0, 0), T && L < h.fim - 4 && (this.dir += Z1(Math.atan2(v.p.x - this.p.x, v.p.z - this.p.z), this.dir) * Ga(L < h.sai ? 14 : h.mira, m));
      let q = lt(this.b.raiz.rotation.y), D = o.raio || Jo, w = this.p.dot(q), C = Math.max(2, -w + Math.sqrt(Math.max(0, w * w - this.p.x ** 2 - this.p.z ** 2 + (D + 1.2) ** 2)) - 0.9), z = T ? v.p.clone().sub(this.p).setY(0) : null, P = z ? z.dot(q) : 0, F = z ? Math.abs(z.x * q.z - z.z * q.x) : 9, U = T && P > 0 && F < h.larg + v.nat.raio * 0.6 && v.p.y < 2.3, I = (B, V) => {
        let G = v.ferir(S.dano * B, q, !!V.final, v.p.clone().add(de(0, 1.2, 0)).addScaledVector(q, -0.4), false, { estilo: "chamas", junto: b.pegou, menos: -8, ...V });
        return G === "acertou" && (b.pegou = true, this.conectou({})), G;
      };
      if (!b.disparou && L >= h.sai && (b.disparou = true, this.aura.solta(this, this.p.clone().setY(1.3).addScaledVector(q, 0.8), q, 16, 8), t("feixe"), t("subgrave"), s(0.24), i(3), e.explode(this.sol ? this.sol.clone() : this.p.clone().setY(1.3), 1.3, q, { cinza: 0 }), e.pancada(this.p.clone().addScaledVector(q, 0.3), 2, "chamas"), e.feixe(this, (h.fim - h.sai) * Xa, () => this.canhao === b && b.t * 60 < h.fim, () => b.ate), this.b.ourica = 2), b.ate = C, b.disparou && L < h.fim && (this.b.abreBoca = 28, m && s(0.12)), b.n < h.golpes && L >= h.sai + 2 + b.n * h.cada && (b.n++, U && I(h.parte / h.golpes, { hs: 1, resto: 14, mais: 6, empurra: 1.6, recuo: 1.6, alvo: void 0 })), !b.estourou && L >= h.fim) {
        b.estourou = true;
        let B = U || b.pegou ? v.p.clone().setY(0) : this.p.clone().addScaledVector(q, Math.min(C - 0.8, 6)).setY(0);
        t("explosao"), t("terremoto"), t("subgrave"), s(0.3), i(6), e.catastrofe(B, h.raio), T && v.p.y < 3.4 && v.p.clone().sub(B).setY(0).length() < h.raio + v.nat.raio * 0.5 && I(1 - h.parte, { hs: 9, final: true, derruba: true, empurra: 13, parede: true });
      }
      L >= h.fim + 4 && (this.canhao = null);
    }
    passoArsenal(m) {
      let b = this.arsenal, h = this.nat.arsenal, v = this.rival, S = this.kit.H[0], L = (b.t += m) * 60, T = v && !v.fora && !v.morto;
      T && L < h.machado - 6 && (this.dir += Z1(Math.atan2(v.p.x - this.p.x, v.p.z - this.p.z), this.dir) * Ga(16, m));
      let q = lt(this.dir), D = this.distancia() - this.folga, w = ea[this.id].posturas, C = (I, B) => L >= I && b.n === B && (b.n++, true), z = (I, B, V = {}) => {
        if (!T || D > B || v.p.y > (V.alto ?? 1.7)) return null;
        let G = v.p.clone().sub(this.p).setY(0).normalize();
        if (G.dot(q) < 0.2) return null;
        let H = v.ferir(S.dano * h.parte[I], G, !!V.forte, v.p.clone().add(de(0, 1.25, 0)).addScaledVector(G, -v.nat.raio * 0.6), false, { hs: 3, resto: 26, mais: 8, menos: -8, empurra: 1, junto: b.pegou, estilo: "sombra", ...V });
        return H === "acertou" && (b.pegou = true, this.conectou({})), H;
      }, P = L < h.estouro - 4 ? 1.35 : L < h.estouro + 3 ? null : L < h.escudo ? 1.2 : L < h.corte - 1 ? 1.75 : null, F = P === null ? 0 : D - P, U = (L < h.estouro ? h.estouro : L < h.escudo ? h.escudo : h.corte) - L;
      this.v.copy(q).multiplyScalar(F > 0.05 && (!T || D < h.alcance + 2) ? Math.min(F * 60 / Math.max(3, U * 0.7), L < h.estouro ? 11 : 17) : 0), m && L > h.estouro + 5 && L < h.escudo && F > 0.3 && L > b.marco && (b.marco = L + 3, e.fantasma(this.b, [A0.negro, this.nat.brilho[1]], 0.26, 0.45));
      for (let I of [0, 1]) C(h.socos[I], I) && (t("punhoVeu"), e.veu(this, "punho", { membro: I ? "Left" : "Right" }), z(I, 2.9, { alvo: I ? "peito" : "cabeca", membro: I ? "Left" : "Right" }));
      if (C(h.estouro, 2) && (t("estouro"), s(0.14), e.veu(this, "estouro", { membro: "Ambos" }), z(2, 3.1, { hs: 6, forte: true, derruba: false, resto: 34, empurra: 6, alvo: "peito" })), C(h.escudo, 3) && (t("trombada"), s(0.14), e.veu(this, "escudo", { membro: "Left" }), z(3, 2.6, { hs: 5, tonteia: 0.7, renova: true, empurra: 2.5, alvo: "peito", membro: "Left" })), C(h.corte, 4) && (t(w[1].voz.haste), e.arco(this, { incl: 1.32, de: -1.8, ate: 1.4, raio: 2.5, alto: 1.5 }, true, "sombra"), z(4, 3, { hs: 5, lanca: 7.4, malabares: 4, empurra: 0.6, alvo: "cabeca" })), C(h.corte + 12, 5) && (t("nevoa"), this.b.gigante = h.gigante), C(h.machado, 6)) {
        let I = this.p.clone().addScaledVector(q, 2.1 + this.folga * 0.4).setY(0);
        t(w[2].voz.haste), t("terremoto"), t("subgrave"), s(0.3), i(6), e.abismo(I, q, h.raio, this.nat.brilho), T && v.p.y < 3.4 && v.p.clone().sub(I).setY(0).length() < h.raio + v.nat.raio * 0.5 && z(5, 9, { hs: 9, forte: true, final: true, derruba: true, empurra: 7, alto: 3.4 });
      }
      L >= h.machado + 10 && (this.arsenal = null);
    }
    descarrega() {
      this.carregado = false, this.blocos = 0;
    }
    passoJato(m) {
      let b = this.jato, h = this.nat.jato, v = this.p.y;
      if (b.t += m, b.mergulho) {
        let [L, T] = this.golpe?.acerto || [0.13, 0.23], q = Vt(b.t / L, 0, 1), D = Vt((b.t - L) / (T - L), 0, 1);
        this.v.set(b.ate.x - b.de.x, 0, b.ate.z - b.de.z).multiplyScalar(q < 1 ? 1 / L : 0), this.p.y = (b.y0 + 0.45 * Math.sin(q * Math.PI / 2)) * (1 - D * D), this.vy = (this.p.y - v) / Math.max(m, 1e-3), D > 0 ? e.mergulho(this.p) : e.voo(this), D >= 1 && this.pisa(true);
        return;
      }
      let S = Math.min(1, b.t / h.dura);
      this.v.copy(b.dir).multiplyScalar(b.dist / h.dura), this.p.y = h.altura * (S < 0.55 ? Math.sin(S / 0.55 * Math.PI / 2) : 1 - ((S - 0.55) / 0.45) ** 2), this.vy = (this.p.y - v) / Math.max(m, 1e-3), S < 0.7 && e.voo(this), S >= 1 && this.pisa(false);
    }
    pisa(m) {
      let b = this.nat.jato, h = lt(this.dir), v = b.raio * (m ? 1.18 : 1);
      this.jato = null, this.p.y = 0, this.vy = 0, this.noChao = true, this.v.multiplyScalar(0.08);
      let S = this.rival;
      if (t("pisao"), s(m ? 0.42 : 0.3), e.pisao(this.p.clone().addScaledVector(h, 0.35), v), m && e.pancada(this.p.clone().addScaledVector(h, 0.35), v * 0.9), !S || S.fora || S.morto || S.p.y > (m ? 2.2 : 0.9)) return;
      let L = S.p.clone().sub(this.p).setY(0), T = L.length();
      T > v + S.nat.raio * 0.5 || (T < 0.2 ? L.copy(h) : L.divideScalar(T), S.ferir(m ? this.kit.H[1].dano : b.dano, L, true, S.p.clone().add(de(0, 0.8, 0)), false, { hs: m ? 7 : 5, lanca: m ? b.lanca * 1.1 : b.lanca, malabares: 3, empurra: 2.7 }) === "acertou" && (this.etapa = 1, this.tCadeia = 0.6, this.conectou()));
    }
    passoVulto(m) {
      let b = this.vulto, h = this.rival;
      b.t += m;
      let v = Math.min(1, b.t / b.dura);
      if (this.v.copy(b.dir).multiplyScalar(b.dist / b.dura * 2 * (1 - v * v) * 0.75), this.invuln = Math.max(this.invuln, 0.05), b.t > b.marco && (b.marco += 0.05, e.fantasma(this.b)), !b.cortou && h && !h.fora && !h.morto) {
        let S = h.p.clone().sub(this.p), L = Math.abs(S.y);
        S.y = 0;
        let T = S.dot(b.dir), q = Math.abs(S.x * b.dir.z - S.z * b.dir.x);
        if (T < 0.35 && T > -1.2 && q < 1 + h.nat.raio && L < 1.7) {
          b.cortou = true;
          let D = h.p.clone().add(de(0, 1.35, 0));
          e.arco(this, { incl: 0.75, de: 1.4, ate: -1.3, raio: 1.9, alto: 1.35, dobro: true }, true, "lamina"), t("lamina"), h.ferir(this.kit.H[0].dano, b.dir, true, D, false, { hs: 4, tonteia: 0.95, renova: true, empurra: 1.2, menos: -4 }) === "acertou" && this.conectou();
        }
      }
      v >= 1 && (this.vulto = null, this.v.multiplyScalar(0.1));
    }
    passoSalto() {
      let m = this.salto, b = this.golpe, h = b.acerto[0] * 0.35, v = b.acerto[0] + (b.acerto[1] - b.acerto[0]) * 0.7, S = Vt((this.b.tAcao - h) / (v - h), 0, 1);
      if (this.v.set(0, 0, 0), this.p.x = m.de.x + (m.ate.x - m.de.x) * la(S), this.p.z = m.de.z + (m.ate.z - m.de.z) * la(S), this.p.y = b.salta * (S < 0.6 ? Math.sin(S / 0.6 * Math.PI / 2) : 1 - ((S - 0.6) / 0.4) ** 2), this.noChao = S >= 1 || S === 0, this.vy = 0, S < 1) return;
      this.salto = null, this.p.y = 0;
      let L = this.nat.execucao, T = lt(this.dir), q = this.p.clone().addScaledVector(T, 0.8);
      t("lamina"), s(0.18), i(3), e.marcaX(q, T, L.raio * 0.85, L.espera * Xa), this.depois(L.espera, () => {
        t("execucao"), s(0.34), e.execucao(q, L.raio);
        let D = this.rival;
        if (!D || D.fora || D.morto || D.p.y > 2) return;
        let w = D.p.clone().sub(q).setY(0), C = w.length();
        C > L.raio + D.nat.raio * 0.5 || (C < 0.2 ? w.copy(T) : w.divideScalar(C), D.ferir(this.kit.H[2].dano, w, true, D.p.clone().add(de(0, 1.1, 0)), false, { hs: 7, derruba: true, empurra: 8 }) === "acertou" && this.conectou());
      });
    }
    passoBote(m) {
      let b = this.bote, h = this.rival, v = this.nat.bote, S = this.p.y;
      if (b.t += m, b.pego && (b.pego += m), b.fase === 0) {
        let L = Math.min(1, b.t / b.dura);
        if (b.pego ? (this.v.multiplyScalar(Math.exp(-14 * m)), this.p.y = Math.max(0, b.y0 + 0.12 * Math.sin(Math.min(1, b.pego / 0.26) * Math.PI) - Math.max(0, b.pego - 0.26) * 4)) : (this.v.copy(b.dir).multiplyScalar(b.dist / b.dura * (1.35 - 0.7 * L)), this.p.y = v.alto * 4 * L * (1 - L), m && e.fumoDeEter(this.p.clone().setY(this.p.y + 0.7), b.dir.clone().negate(), 1)), !b.pego && h && !h.fora && !h.morto) {
          let T = h.p.clone().sub(this.p), q = Math.abs(T.y);
          T.y = 0;
          let D = T.dot(b.dir), w = Math.abs(T.x * b.dir.z - T.z * b.dir.x);
          if (D > -0.4 && D < 1.55 + this.folga && w < 0.8 + h.nat.raio && q < 1.6) {
            let C = this.kit.H[0], z = h.ferir(C.dano, b.dir, false, h.p.clone().add(de(0, 1.4, 0)).addScaledVector(b.dir, -0.35), false, { hs: C.hs, resto: 34, mais: C.mais, menos: C.menos, empurra: 2.2, alvo: "peito" });
            z && (b.pego = m || Xa, b.y0 = Math.max(0.35, this.p.y), this.tCadeia = 0.62, t("garra"), z === "acertou" && this.conectou(C));
          }
        }
        if (L >= 1 && !b.pego || b.pego && this.p.y <= 0) {
          this.bote = null, this.p.y = 0, this.vy = 0, this.noChao = true, this.v.multiplyScalar(0.25), e.poeira(this.p, 10);
          return;
        }
      } else {
        let L = this.golpe, [T, q] = L?.acerto || [0.13, 0.23], D = this.b.tAcao;
        if (b.fase === 1) {
          let w = this.distancia() - this.folga;
          this.v.copy(lt(this.dir)).multiplyScalar(D < T && w > 1.5 ? 4 : 0.4), this.p.y = D < q ? b.y0 + (v.gira - b.y0) * la(D / T) : v.gira * (1 - ((D - q) / 0.2) ** 2);
        } else this.v.set(0, 0, 0), this.p.y = b.y0 * (1 - Vt(D / (T * 0.92), 0, 1) ** 2.4);
        if (this.p.y <= 0 && D > (b.fase === 1 ? q : 0)) {
          this.bote = null, this.p.y = 0, this.vy = 0, this.noChao = true, b.fase === 1 && e.poeira(this.p, 8);
          return;
        }
      }
      this.noChao = false, this.vy = (this.p.y - S) / Math.max(m, 1e-3);
    }
    poeZona(m, b) {
      let h = this.nat.brasaLatente, v = o.raio || Jo, S = Math.hypot(m.x, m.z);
      if (!h || this.morto || o.abertura) return null;
      S > v - 0.3 && m.multiplyScalar((v - 0.3) / S), m.y = 0;
      let L = this.zonas.find((D) => !D.fim && Math.hypot(D.p.x - m.x, D.p.z - m.z) < 0.55);
      L && (L.fim = true, this.zonas = this.zonas.filter((D) => D !== L), b = Math.max(b, L.raio));
      let T = e.tinge(this), q = e.zonaDeBrasa(m, b, h.dura);
      return e.retinge(T), this.zonas.push(q), this.zonas.length > h.max && (this.zonas.shift().fim = true), t("brasaPoe", this), this.b.carga = Math.max(this.b.carga, 0.6), q;
    }
    passoZonas(m) {
      this.zonas = this.zonas.filter((L) => !L.fim);
      let b = this.nat.brasaLatente, h = this.rival;
      if (!h || h.fora || h.morto || this.morto || this.tZona > 0 || this.colapso || h.agarrado) {
        if (h?.morto || this.morto) for (let L of this.zonas) L.fim = true;
        return;
      }
      let v = de(h.p.x - this.p.x, 0, h.p.z - this.p.z).normalize(), S = h.tDash > 0 || !h.noChao && !h.voa && h.vy > 0 && h.p.y < 1.2 || h.noChao && !h.travado && h.tBloq <= 0 && h.mov.dot(v) > 0.25 && h.v.dot(v) > b.passo * 0.6;
      for (let L of this.zonas) {
        let T = Math.hypot(h.p.x - L.p.x, h.p.z - L.p.z) < L.raio + h.nat.raio * 0.35;
        if (L.aceso += ((T ? 1.3 : 0.4 + 0.15 * this.zonas.length) - L.aceso) * Ga(8, m), T && S && L.t > b.arma) {
          this.detona(L, b.dano);
          break;
        }
      }
    }
    detona(m, b) {
      let h = this.nat.brasaLatente, v = this.rival, S = this.p.clone().sub(v.p).setY(0).normalize(), L = e.tinge(this);
      m.fim = true, this.tZona = h.espera, e.detonaZona(m), t("pilar", this), s(0.16), v.tDash = 0, v.invuln = 0, v.tEsquiva = 0, v.risco = false, v.b.raiz.visible = true, v.b.lado = 0, v.v.set(0, 0, 0), v.noChao || (v.vy = Math.min(v.vy, 1)), v.ferir(b, S, false, v.p.clone().add(de(0, 0.8, 0)), false, { hs: 5, resto: 22, mais: 6, empurra: 3.2, estilo: "eclipse", alvo: "perna" }) === "acertou" && this.conectou({}), v.lerdo = h.lerdo, this.b.gesto("rosna"), this.b.acender(this.b.visual.energia, 0.8), e.retinge(L);
    }
    semeiaNoAparo(m) {
      let b = this.nat.brasaLatente;
      if (e.faixaDeCinza(this.p, m.p), t("pilar", this, { forca: 0.7, tom: 1.05 }), m.perde(b.castigo * (1 - m.nat.mitiga)), m.b.brilho = 1, m.lerdo = b.lerdo, m.hp <= 0 && !m.morto) return m.cai(m.p.clone().sub(this.p).setY(0).normalize());
      let h = this.poeZona(m.p.clone(), b.apara);
      h && (h.t = b.arma);
    }
    passoColapso(m) {
      let b = this.colapso, h = this.nat.colapso, v = this.rival, S = v && !v.fora && !v.morto, L = (b.t += m) * 60, T = Vt(L / h.junta, 0, 1);
      if (this.v.set(0, 0, 0), b.fim) {
        L > h.junta + h.cai + 14 && (this.colapso = null);
        return;
      }
      if (b.zs.forEach((F, U) => {
        F.p.lerpVectors(b.de[U], b.alvo, T ** 1.7), F.t = Math.min(F.t, 1), F.aceso = 1.5, m && e.sugaCinza(F.p, b.sol, 2);
      }), m && L < h.junta) {
        let F = Math.random() * Math.PI * 2, U = 2 + Math.random() * (h.puxao - 3);
        if (e.sugaCinza(b.alvo.clone().add(de(Math.sin(F) * U, 0, Math.cos(F) * U)), b.sol, 2), Math.random() < 0.3 && s(0.03 + 0.05 * T), S && !(v.invuln > 0) && !v.agarrado) {
          let I = b.alvo.clone().sub(v.p).setY(0), B = I.length();
          if (B < h.puxao && B > 0.35) {
            let V = h.puxa * Vt(B / 1.6, 0.25, 1) * (0.45 + 0.55 * T) * (v.defende ? 0.5 : 1);
            I.divideScalar(B), v.emp.lerp(I.multiplyScalar(V), Ga(14, m)), v.lerdo = Math.max(v.lerdo, 0.2), v.noChao && v.pedido?.q === "pulo" && (v.pedido = null), e.puxaBrasa(v.b, b.sol, m);
          }
        }
      }
      if (L >= h.junta && !b.caiu && (b.caiu = true, t("colapsoPuxa", this, { forca: 0.7, tom: 0.8 })), L < h.junta + h.cai) return;
      let q = b.zs.length, D = h.raio + h.maisRaio * q, w = this.kit.H[0];
      b.fim = this.estourou = true;
      for (let F of b.zs) F.fim = true;
      if (this.zonas = this.zonas.filter((F) => !b.zs.includes(F)), t("colapso", this, { forca: 1 + 0.12 * q, tom: 0.94 - 0.03 * q }), t("subgrave"), s(0.4 + 0.05 * q), i(5 + q), e.colapsoSolar(b.alvo, D, q), this.b.gesto("rosna"), !S || v.p.y > 2.6 || v.p.clone().sub(b.alvo).setY(0).length() > D + v.nat.raio * 0.5) return;
      let P = v.p.clone().sub(this.p).setY(0).normalize();
      v.ferir(w.dano * (1 + h.porZona * q), P, true, v.p.clone().add(de(0, 1.1, 0)).addScaledVector(P, -v.nat.raio * 0.6), false, { hs: w.hs, resto: 28, mais: 4, menos: w.menos, final: true, lanca: h.lanca, malabares: 1, empurra: h.empurra + h.mais * q, parede: q > 0, alvo: "peito", estilo: "eclipse" }) === "acertou" && (v.lerdo = this.nat.brasaLatente.lerdo, this.conectou({ forte: true }));
    }
    passoConsulta(m) {
      let b = this.consulta, h = this.nat.destila, v = this.rival, S = this.kit.H[0], L = b.t, T = b.t += m * 60, q = (I) => L < I && T >= I, D = v && !v.fora && !v.morto, w = lt(this.dir);
      this.v.set(0, 0, 0), this.encara(10);
      let C = () => {
        b.largou = true, this.consulta = null, this.b.tAcao = Math.max(this.b.tAcao, this.b.acoes.habilidade.acerto[1]);
      }, z = S.dano + h.porCarga * (b.n - h.seringas) + (b.n - h.seringas >= this.nat.infecta.max ? h.detona : 0), P = () => v.p.clone().add(de(0, 0.95, 0)).addScaledVector(w, -0.35);
      if (!b.pego) {
        if (T < b.chega) return;
        if (!D || !b.segue || this.distancia() > h.alcance + 1.6 || v.agarrado || v.sumiu > 0 || v.p.y > 2.8) return C();
        if (v.invuln > 0) return v.tEsquiva > 0 && v.escapou(), C();
        if (v.ferir(z * h.parte, w, false, P(), false, { hs: 4, resto: 40, mais: 6, menos: 2, empurra: 0, recuo: 3, alvo: "peito" }) !== "acertou") return e.fumo(P(), w, 8, { f: 3 }), C();
        if (this.conectou({}, true), v.morto) return C();
        b.pego = true, b.y0 = v.p.y, t("nevoaBico", this), t("corvos", this), s(0.12), v.tonto = 0, v.voa = true, v.noChao = false, v.malabares = 0, v.b.fazer("voo");
      }
      if (!D) return this.fechaConsulta(b, false, C);
      let F = Vt((T - b.chega) / 16, 0, 1), U = F * F * (3 - 2 * F);
      v.voa = true, v.noChao = false, v.vy = 25 * m, v.v.set(0, 0, 0), v.emp.multiplyScalar(0.6), v.p.y = b.y0 + (h.ergue - b.y0) * U + 0.05 * Math.sin(T * 0.12) * U, v.tDano = v.tonto = 0, v.malabares = 0, v.defende = false, v.dir = this.dir + Math.PI, v.b.corBrilho = v.febreDe(), v.acao !== "voo" && v.b.fazer("voo");
      for (let I = 0; I < b.n; I++) {
        if (!q(b.chega + h.monta + I * h.ritmo)) continue;
        b.cravou = I + 1, b.tCrava[I] = T;
        let B = v.b.osso("Spine2", de());
        if (t("garra", this, { forca: 0.7 }), t("infecta", this, { tom: 0.96 + 0.05 * I }), this.cura(h.cura), v.ferir(z * (1 - h.parte - h.final) / b.n, w, false, B, false, { hs: 3, junto: true, final: true, empurra: 0, alvo: "peito" }), e.espasmo(v.b, 3), v.morto) return this.fechaConsulta(b, false, C);
      }
      q(b.chega + h.monta + (b.n - 1) * h.ritmo + 4) && t("febre", this), T >= b.chega + h.monta + (b.n - 1) * h.ritmo + h.fecha && this.fechaConsulta(b, true, C, z * h.final, P);
    }
    fechaConsulta(m, b, h, v, S) {
      let L = this.rival, T = lt(this.dir), q = Vt((m.n - this.nat.destila.seringas) / this.nat.infecta.max, 0, 1), D = L.p.clone();
      if (m.estourou = true, h(), t("explosao", this, { forca: 0.95 + 0.3 * q, tom: 0.96 - 0.06 * q }), t("ruptura"), t("frasco", this), q >= 1 && t("subgrave"), s(0.24 + 0.16 * q), i(5 + Math.round(3 * q)), e.estouraFebre(D, q), e.destilado(L.b.osso("Spine2", de()), (C) => this.b.osso("RightHand", C), 5 + 2 * m.n), !b) return;
      let w = L.ferir(v, T, true, S(), false, { hs: 7, junto: true, final: true, derruba: true, empurra: 5 + 6 * q, parede: q >= 1, alvo: "barriga" });
      L.infeccao = 0, w === "acertou" && (this.conectou({ forte: true }), this.infecta(1));
    }
    passoAgarrao(m, b = 1 / 60) {
      let h = this.vitima, v = this.b.acoes.arremessar.solta, S = this.nat.agarra, L = lt(this.dir), T = this.kit.danoA, q = this.pegada, D = 1.12 + this.folga * 0.6, w = () => {
        this.pego = false, this.b.segura = null, ex(h), h.p.y = 0, h.prende(), h.invuln = 0, h.defende = false;
      }, C = (B, V) => m >= B && q.fase < V && (q.fase = V, true), z = this.coro?.minhas.length ? 1.2 : 1;
      if(S==="mordida"&&this.buf)return this.buf.grab(h,m,C,w,T,q,L);if (S === "tigre") return this.tigre.agarra(h, m, b, { vez: C, solta: w, A: T, G: q, f: L, perto: D });if (S === "pulso") return _.agarrao(this, h, m, b, { vez: C, solta: w, A: T, G: q, f: L, perto: D });
      if (S === "chaveGelo") return this.codigo.agarrao(h, m, b, { vez: C, solta: w, A: T, G: q, f: L, perto: D });
      if (S === "tectonica") return this.codigo.prensa(h, m, b, { vez: C, solta: w, A: T, G: q, f: L, perto: D });
      if(S==="agarraCodigo")return codigoFx.grab(this.codigo,h,m,v,C,w,T,q,L,D);if (S === "drenoFantasma") return this.codigo.dreno(h, m, b, { vez: C, solta: w, A: T, G: q, f: L, perto: D });
      if (S === "giro") {
        this.dir = q.dir + Math.PI * la((m - 0.16) / 0.26), this.b.raiz.rotation.y = this.dir, L.copy(lt(this.dir)), m > 0.16 && m < 0.42 && e.sulco(this.b), this.b.segura = m < 0.12 ? { y: -0.35, k: 0.8 } : null, m > 0.07 && q.fase < 1 && (q.fase = 1, h.b.fazer("carregado")), h.dir = Math.atan2(-L.x, -L.z), h.b.raiz.rotation.y = h.dir;
        let B = this.b.sk.maos, V = h.b.sk.P.Hips, G = c.copy(B.Left).add(B.Right).multiplyScalar(0.5).applyAxisAngle(p2, this.b.raiz.rotation.y).add(this.p).addScaledVector(L, -0.12), H = l.copy(V).applyAxisAngle(p2, h.dir), N = 1.75 + this.folga * 0.4, k = Vt((m - (v - 0.13)) / 0.13, 0, 1);
        G.y += 0.2 * h.b.nLargo, G.sub(H);
        let K = la((m - 0.05) / 0.17), W = A.copy(this.p).addScaledVector(L, N);
        h.p.lerpVectors(p.copy(this.p).addScaledVector(L, D), G, K), k > 0 && (q.de ??= h.p.clone(), h.p.lerpVectors(q.de, W, k), h.p.y = q.de.y * (1 - k * k)), m >= v && (w(), h.p.copy(W).setY(0), h.prende(), h.ferir(T, L, true, h.p.clone().add(de(0, 0.45, 0)), false, { hs: 8 }), h.acao === "tombo" && h.b.deita(), h.emp.multiplyScalar(0.7), e.pancada(h.p, 2.1, "pedra"), e.cratera(h.p, 1.6), s(0.24));
        return;
      }
      if (S === "varre") {
        let B = la((m - 0.21) / 0.2);
        if (this.b.segura = m < 0.24 ? { y: -0.25 - m, k: 0.8 * la(m / 0.06) } : null, h.dir = q.dir + Math.PI - 1.15 * B, h.b.raiz.rotation.y = h.dir, h.p.copy(this.p).addScaledVector(L, D - 0.08 + 0.14 * B), h.p.y = 0.16 * Math.sin(Math.PI * B), C(0.13, 1) && t("chute", this), C(0.24, 2) && (t("acerto"), e.arco(this, { incl: 0.06, de: -1.1, ate: 1.3, raio: 1.35, alto: 0.2 }, true, this.nat.estilo), e.impacto(h.p.clone().setY(0.35).addScaledVector(L, -0.25), lt(q.dir + 1.5), false, this.nat.estilo), h.b.fazer("presoChao"), h.perde(T * 0.2), h.b.brilho = 1, i(4), o.abalado = h), C(0.4, 3) && (t("queda", h), s(0.12), e.poeira(h.p.clone().setY(0), 12, 3.2), e.anel(h.p.clone().setY(0), A0.golpe, 0.3, 1.6, 0.35, { chao: true }), h.perde(T * 0.15)), C(v, 4)) {
          w(), t("forte"), s(0.2);
          let V = lt(h.dir).negate(), G = h.p.clone().add(de(0, 0.3, 0)).addScaledVector(V, 0.35);
          e.pancada(h.p, 1.5, this.nat.estilo), e.impacto(G, L, true, this.nat.estilo), h.ferir(T * 0.65, V, true, G, false, { hs: 9, derruba: true, empurra: 1.5 }), h.acao === "tombo" && h.b.deita();
        }
        return;
      }
      if (S === "mumia") {
        let B = q.longe ??= Math.max(D, this.distancia()), V = la((m - 0.06) / 0.26), G = la((m - 0.36) / 0.16), H = Vt((m - 0.52) / (v - 0.52), 0, 1), N = 1.7 + this.folga * 0.4;
        h.dir = q.dir + Math.PI - (m < 0.4 ? ia0 * 2 * V : 0), h.b.raiz.rotation.y = h.dir, C(0.05, 1) && (t("agarrar", this), t("chicote", this), e.enfaixa(this.b, h.b, v, () => this.pego && this.vitima === h)), C(0.32, 2) && (t("levanta", this), h.perde(T * 0.2), h.b.fazer("presoBate"), h.b.brilho = 0.6, i(3), o.abalado = h), C(0.52, 3) && (h.b.fazer("carregado"), t("esquiva", this), e.graos(h.p.clone().setY(0.1), 14, { f: 2.6, cima: 1.2 }));
        let k = Q1(B, D + 0.1, G);
        h.p.copy(this.p).addScaledVector(L, H > 0 ? Q1(D + 0.1, N, H) : k), h.p.y = H > 0 ? 1.55 * Math.sin(Math.PI * Math.min(1, H * 1.02) ** 1.5) : 0.1 * Math.sin(Math.PI * G), this.b.segura = null, C(v, 4) && (w(), h.p.copy(this.p).addScaledVector(L, N).setY(0), h.prende(), t("terremoto"), t("areia", this), s(0.24), e.pancada(h.p.clone(), 2, "areia"), e.cratera(h.p.clone(), 1.3), h.ferir(T * 0.8, L, true, h.p.clone().add(de(0, 0.45, 0)), false, { hs: 8, derruba: true, empurra: 1.2 }), h.acao === "tombo" && (h.b.deita(), h.invuln = Math.min(h.invuln, h.levanta - 0.2)));
        return;
      }
      if (S === "eclipse") {
        let B = q.longe ??= Math.max(D, this.distancia()), V = 1.55 + this.folga * 0.5;
        if (!q.alvo) {
          let k = q.zona = this.zonas.filter((W) => !W.fim && Math.hypot(W.p.x - this.p.x, W.p.z - this.p.z) < 5).sort((W, $) => W.p.distanceTo(this.p) - $.p.distanceTo(this.p))[0] || null;
          q.alvo = k ? k.p.clone() : this.p.clone().addScaledVector(L, 2.3 + this.folga * 0.4).setY(0), k && (k.t = Math.min(k.t, k.dura - 2));
          let K = q.alvo.clone().sub(this.p);
          q.gira = K.length() > 0.7 ? Z1(Math.atan2(K.x, K.z), q.dir) : 0;
        }
        this.dir = q.dir + q.gira * la((m - 0.44) / 0.3), this.b.raiz.rotation.y = this.dir, L.copy(lt(this.dir)), this.b.segura = null, h.dir = this.dir + Math.PI, h.b.raiz.rotation.y = h.dir, h.v.set(0, 0, 0), h.emp.set(0, 0, 0);
        let G = la((m - 0.18) / 0.22), H = la((m - 0.52) / 0.24), N = Vt((m - 0.77) / (v - 0.77), 0, 1);
        if (h.p.copy(this.p).addScaledVector(L, Q1(B, V, G)), h.p.y = 1.75 * H + 0.1 * Math.sin(Math.PI * G), N > 0 && (q.de ??= h.p.clone(), h.p.lerpVectors(q.de, q.alvo, N), h.p.y = q.de.y * (1 - N ** 2) + 0.35 * Math.sin(Math.PI * N) * (1 - N)), C(0.04, 1) && t("agarrar", this), C(0.2, 2) && (t("acerto", h), t("correnteSolar", this), h.perde(T * 0.12), h.b.brilho = 1, h.b.corBrilho = rx(this), i(3), o.abalado = h), C(0.5, 3) && (h.b.fazer("carregado"), t("levanta", this), this.fala("forte"), h.perde(T * 0.08)), m > 0.2 && b && (h.b.osso("Spine2", c), e.brasas(c, 1, { raio: 0.35, f: 0.9, d: 0.6 })), C(v, 4)) {
          w(), h.p.copy(q.alvo).setY(0), h.prende();
          let k = q.zona && !q.zona.fim ? q.zona : null;
          k && (k.fim = true), t("terremoto"), t("pilar", this), s(0.26), e.pancada(h.p.clone(), 2, "eclipse"), e.cratera(h.p.clone(), 1.3, e.tinta(Co.fogo)), e.pilarSolar(h.p, k ? 1.35 : 0.85, k ? 4 : 2.6), this.tZona = 0.5, h.ferir(T * 0.8 + (k ? this.nat.brasaLatente.castigo : 0), L, true, h.p.clone().add(de(0, 0.45, 0)), false, { hs: 9, derruba: true, empurra: 1.4, estilo: "eclipse" }), h.acao === "tombo" && (h.b.deita(), h.invuln = Math.min(h.invuln, h.levanta - 0.2)), h.hp > 0 && (h.lerdo = 1.6), k || this.poeZona(h.p.clone(), 0.85), this.conectou({ forte: true });
        }
        return;
      }
      if (S === "marionete") {
        let B = 1.02 + this.folga * 0.7, V = this.b, G = la((m - 0.2) / 0.2), H = Vt((m - 0.7) / 0.14, 0, 1);
        h.dir = q.dir + Math.PI, h.b.raiz.rotation.y = h.dir, h.v.set(0, 0, 0), h.emp.set(0, 0, 0);
        let N = () => h.b.osso("Spine2", de()).add(de(0, 0.16 + 0.1 * h.b.nLargo, 0)), k = Math.max(B, Math.min(this.distancia(), 1.75 + this.folga));
        q.longe ??= k;
        let K = la(m / 0.1) * (1 - la((m - 0.12) / 0.14));
        if (h.p.copy(this.p).addScaledVector(L, Q1(q.longe, B, la((m - 0.12) / 0.16)) + 0.12 * K + 0.16 * H), h.p.y = 0.2 * G * (1 - H * H), V.segura = m > 0.16 && m < 0.86 ? { em: { Left: ["Neck", 0.95 * la((m - 0.16) / 0.08), 0, 0.01, 0.07] } } : null, C(0, 1) && (t("forte"), h.perde(T * 0.14), h.b.fazer("presoBate"), h.b.brilho = 1, e.impacto(h.p.clone().setY(1.05).addScaledVector(L, -h.nat.raio * 0.6), L, true, "palha"), e.palhinha(h.p.clone().setY(1.1), 8), i(5), s(0.1), o.abalado = h), C(0.22, 2) && (t("agarrar", this), h.b.fazer("presoPescoco"), this.fala("golpe", 0.8)), C(0.7, 3) && (h.b.fazer("presoChao"), t("esquiva", this)), C(0.84, 4)) {
          t("terremoto"), t("queda", h), s(0.2);
          let $ = h.p.clone().addScaledVector(L, 0.55).setY(0);
          e.pancada($, 1.8, "palha"), e.cratera($, 1.1), h.perde(T * 0.18), h.b.brilho = 1, i(5), o.abalado = h;
        }
        let W = ($, X) => {
          if (!C($, X)) return;
          let J = de(), n0 = N(), g0 = (h.pavor || 0) / this.nat.pavor.max;
          V.estopa.boca(J);
          let a0 = n0.clone().sub(J).normalize();
          V.estopa.atira(1), t("tiro", this, { forca: 0.9, tom: 1.04 - 0.1 * g0 }), e.disparo(J, a0, g0, true), e.balaBate(n0, a0, g0), s(0.09), h.perde(T * 0.16), h.b.brilho = 1, h.b.molas.chuta("qy", -1.4), h.b.molas.chuta("hi", 120), i(3), o.abalado = h;
        };
        if (C(1.36, 5) && this.gato?.pisoteia(this, N, v - 1.36), W(1.42, 6), W(1.72, 7), C(v, 8)) {
          w(), t("trombada"), s(0.18);
          let $ = N();
          e.impacto($, de(0, -1, 0), true, "palha"), e.poeira($.clone().setY(0), 12, 3), h.ferir(T * 0.36, L, true, $, false, { hs: 8, derruba: true, empurra: 0.4 }), h.acao === "tombo" && (h.b.deita(), h.invuln = Math.min(h.invuln, h.levanta - 0.2)), h.hp > 0 && (this.assombra(1), h.incendeia(this.nat.pavor.fogo));
        }
        return;
      }
      if (S === "extincao") {
        let B = 0.34 * this.folga, V = this.b.osso("RightHand", de()), G = Math.PI / 180, H = pm.findIndex((g0) => m < g0 + 0.09);
        this.b.segura = null, h.v.set(0, 0, 0), h.emp.set(0, 0, 0);
        let N = [0.62, -0.62, 0.34, 0], k = (g0) => la((m - (pm[g0 - 1] ?? 0.55) - 0.09) / 0.22), K = H < 0 ? 3 : H;
        m > 0.56 && (this.dir = q.dir + Q1(K ? N[K - 1] : 0, N[K], k(K)), this.b.raiz.rotation.y = this.dir, L.copy(lt(this.dir))), h.dir = this.dir + Math.PI;
        let W;
        if (m < 0.58) {
          W = 90 - 150 * la((m - 0.03) / 0.5);
          let g0 = Vt(m / 0.58, 0, 1), a0 = Q1(1.15 + B, 0.95 + B, g0), p0 = 3.1 * 4 * g0 * (1 - g0) * 0.62, Q = c.copy(this.p).addScaledVector(L, a0);
          Q.y = 0.95 + p0 + 0.35 * g0, ex(h, (90 - W) * -G);
          let r0 = l.copy(h.b.sk.P.Hips).applyQuaternion(h.b.raiz.quaternion);
          q.ar = Q.sub(r0).clone();
        }
        let $ = Math.asin(Vt((0.24 - V.y) / 1.35, -0.7, 0.5)) / G;
        if (m >= 0.58) if (K < 3) {
          let g0 = K ? pm[K - 1] + 0.09 : 0.58, a0 = pm[K] - 0.13, p0 = K ? q.g0 ?? 0 : -60;
          W = m < a0 ? Q1(p0, 118, la((m - g0) / (a0 - g0))) : Q1(118, $, Vt((m - a0) / 0.13, 0, 1) ** 1.4), m >= pm[K] && (q.g0 = W = $);
        } else W = m < 2.12 ? Q1(q.g0 ?? 0, 112, la((m - 1.95) / 0.17)) : Q1(112, 26, Vt((m - 2.12) / (v - 2.12), 0, 1));
        ex(h, (90 - W) * -G);
        let X = A.copy(h.b.sk.P.RightFoot).applyQuaternion(h.b.raiz.quaternion), J = p.copy(V).sub(X), n0 = la((m - 0.46) / 0.12);
        if (h.p.copy(q.ar || J).lerp(J, n0), m < 0.12 && h.p.lerp(q.centro, 1 - la(m / 0.12)), C(0, 1) && (t("acerto", h), t("forte"), t("pedra", this), h.perde(T * 0.14), h.b.fazer("presoBate"), h.b.brilho = 1, e.impacto(h.p.clone().setY(1.1).addScaledVector(L, -0.3), p2, true, "fossil"), e.lascas(h.p.clone().setY(1.1), 10, { f: 5 }), i(6), s(0.16), o.abalado = h), C(0.06, 2) && (h.b.fazer("presoPe"), t("rugeEra", this)), C(0.56, 3) && (t("agarrar", this), t("manoplas"), i(2)), pm.forEach((g0, a0) => {
          if (C(g0, 4 + a0)) {
            let p0 = this.p.clone().addScaledVector(L, 1.9 + B).setY(0);
            t("terremoto", this, { tom: 1 - 0.05 * a0 }), t("queda", h), a0 === 2 && t("subgrave"), s(0.22 + 0.05 * a0), e.pancada(p0, 1.8 + 0.25 * a0, "pedra"), e.cratera(p0, 1.2 + 0.2 * a0), e.lascas(p0.clone().setY(0.3), 9 + 4 * a0, { f: 5 }), h.perde(T * 0.16), h.b.brilho = 1, i(5 + a0), o.abalado = h;
          }
        }), C(1.95, 7) && t("esquiva", this), C(v, 8)) {
          let g0 = this.impeto, a0 = Math.max(0.3, V.y - 0.2);
          w(), h.p.copy(this.p).addScaledVector(L, 1.35 + B).setY(a0), t("forte"), t("rugeEra", this), s(0.2), h.ferir(T * 0.38, L, true, h.p.clone().add(de(0, 0.5, 0)), false, { hs: 9, empurra: 19, derruba: true, parede: true, lanca: 3.6, estilo: "fossil" }), this.conectou({ forte: true }), g0 && this.acelera(1);
        }
        return;
      }
      if (S === "colapsa") {
        let B = la((m - 0.28) / 0.2);
        if (this.b.segura = null, h.dir = Math.atan2(-L.x, -L.z), h.b.raiz.rotation.y = h.dir, h.v.set(0, 0, 0), h.emp.set(0, 0, 0), h.p.copy(this.p).addScaledVector(L, 1.34 + this.folga * 0.6), m < 0.18 && h.p.lerp(q.centro, 1 - la(m / 0.18)), h.p.y = 0, h.semDash = 0.65, C(0.04, 1) && (t("olho", this), e.olhoDoVazio(this.b, 1.2, 0.3)), C(0.26, 2)) {
          t("negacao", this);
          for (let V of ["Left", "Right"]) e.buraco(h.b.osso(V + "Leg", de()), 0.5, 0.4);
          h.b.fazer("presoJoelho"), h.b.brilho = 0.6, h.perde(T * 0.2), i(5), o.abalado = h;
        }
        if (C(0.46, 3) && (t("queda", h), s(0.13), e.poeira(h.p.clone().setY(0), 12, 2.6), e.anel(h.p.clone().setY(0), "#c6cfdb", 0.9, 0.2, 0.3, { chao: true, lados: 40 }), h.perde(T * 0.12)), B > 0 && B < 1 && b && e.estilhaca(h.b.osso("LeftLeg", de()), 1, ["#c6cfdb", "#0b0a12"], { f: 0.8, g: -1, t: 0.07, d: 0.4, raio: 0.3 }), C(0.96, 4) && t("chute", this), C(v, 5)) {
          w();
          let V = h.b.osso("Spine2", de()).addScaledVector(L, -0.3);
          t("forte"), this.fala("forte"), s(0.18), h.ferir(T * 0.68, L, true, V, false, { hs: 8, empurra: 12, derruba: true, parede: true, estilo: "vazio" }), this.conectou({ forte: true });
        }
        return;
      }
      if (S === "inocula") {
        let B = this.b, V = la((m - 0.12) / 0.3), G = Q1(1.12 + this.folga * 0.6, 0.66 + this.folga * 0.5 + h.nat.raio * 0.24, V), H = la((m - 0.8) / 0.09) * (1 - la((m - 1.26) / 0.1)), N = la((m - 1.4) / 0.2);
        h.dir = q.dir + Math.PI * (1 - V), h.b.raiz.rotation.y = h.dir, h.v.set(0, 0, 0), h.emp.set(0, 0, 0);
        let k = de(L.z, 0, -L.x);
        if (h.p.copy(this.p).addScaledVector(L, G + 0.3 * N).addScaledVector(k, 0.3 * Math.sin(Math.PI * V)), m < 0.1 && h.p.lerp(q.centro, 1 - la(m / 0.1)), h.p.y = 0, B.segura = m < 1.42 ? { em: { Right: [m < 0.3 ? "RightHand" : "RightForeArm", 0.95 * la(m / 0.07), 0, 0, m < 0.3 ? 0 : -0.04], Left: ["Neck", 0.95 * H, 0.25, 0.1, -0.1] } } : null, C(0.04, 1)) {
          t("garra"), t("agarrar", this);
          let K = h.b.osso("RightHand", de());
          e.impacto(K, L, false, "peste"), h.perde(T * 0.1), h.b.brilho = 0.8, i(3), o.abalado = h;
        }
        if (C(0.16, 2) && (h.b.fazer("presoChave"), t("esquiva", this)), C(0.42, 3) && (t("acerto", h), h.perde(T * 0.12), h.b.brilho = 0.8, i(3)), C(0.52, 4) && (t("frascoSaca", this), e.seringa(B, 0.98, () => B.tAcao > 0.78 && B.tAcao < 1.34 && this.vitima === h ? h.b.osso("ContatoPescoco", de()) : null, () => 1 - Vt((B.tAcao - 0.94) / 0.3, 0, 1))), C(0.9, 5) && (t("acerto", h), t("chiado", this), h.perde(T * 0.18), h.b.brilho = 1, i(5), o.abalado = h, e.estilhaca(h.b.osso("ContatoPescoco", de()), 8, [B.visual.energia], { f: 3, g: 6, t: 0.08, d: 0.35, dir: L.clone().negate() })), m > 0.92 && m < 1.42 && (b && e.dose(B, h.b), B.pressao = 3, h.b.corBrilho = _B.set(B.visual.energia), h.b.brilho = Math.max(h.b.brilho, 0.35 + 0.25 * Math.sin(m * 40))), C(1.24, 6) && this.infecta(3, h.b.osso("ContatoPescoco", de())), C(v, 7)) {
          w();
          let K = h.p.clone().add(de(0, 1.15, 0)).addScaledVector(L, -h.nat.raio * 0.5);
          t("chute", this), t("forte"), this.fala("forte"), s(0.14), h.ferir(T * 0.6, L, true, K, false, { hs: 8, empurra: 16, derruba: true, parede: true, estilo: "peste" }), this.emp.addScaledVector(L, -1.5), this.conectou({ forte: true });
        }
        return;
      }
      let P = S === "volta" || S === "lotus";
      h.p.copy(P ? q.centro : this.p).addScaledVector(L, P ? 0 : D), h.p.y = 0, this.b.segura = P ? null : { y: -0.1, k: 0.75 * la(m / 0.08) };
      let F = h.p.clone().add(de(0, 1.35, 0)).addScaledVector(L, -0.3), U = (B, V, G, H, N, k) => {
        if (!C(B, V)) return;
        t("acerto"), k && t(k);
        let K = h.p.clone().add(de(0, H, 0)).addScaledVector(L, -I);
        e.impacto(K, L, V > 1, N), h.perde(T * G), h.b.fazer("presoBate"), h.b.brilho = 1, i(4), s(0.07), o.abalado = h;
      }, I = h.nat.raio * 0.7;
      if (S === "empala") {
        let B = this.b, V = la((m - 0.02) / 0.12), G = 0.74;
        B.haste(c, l);
        let H = A.copy(l).lerp(c, 0.2), N = p.copy(h.b.sk.P.Hips).applyAxisAngle(p2, h.dir);
        if (m > 0.1 && q.fase < 1 && (q.fase = 1, h.b.fazer("carregado"), t("empala"), e.impacto(l.clone(), L, true, "aco"), h.perde(T * 0.35), h.b.brilho = 1, i(5), o.abalado = h), h.dir = Math.atan2(-L.x, -L.z), h.b.raiz.rotation.y = h.dir, h.p.copy(this.p).addScaledVector(L, D + 0.8), m < G) H.sub(N), H.y = Math.max(0, H.y), h.p.lerp(H, V), q.de = h.p.clone();
        else {
          let k = Vt((m - G) / 0.1, 0, 1), K = this.p.clone().addScaledVector(L, -2.3 - this.folga);
          h.p.lerpVectors(q.de, K, k), h.p.y = q.de.y * (1 - k * k);
        }
        if (m > 0.18 && m < G && e.brasasDaLanca(B), m >= 0.84 && q.fase < 2) {
          q.fase = 2;
          let k = L.clone().negate();
          w(), h.p.y = 0, h.prende(), t("terremoto"), t("ruptura"), s(0.24), e.cravada(h.p.clone(), 2.1, B), h.fendas = 0, h.ferir(T * 0.65, k, true, h.p.clone().add(de(0, 0.5, 0)), false, { hs: 7, derruba: true, empurra: 3 }), h.acao === "tombo" && h.b.deita();
        }
        return;
      }
      if (S === "lotus") {
        let B = q.de ??= this.p.clone(), V = la((m - 0.03) / 0.13), G = lt(q.dir);
        this.b.segura = null, this.p.lerpVectors(B, q.centro.clone().addScaledVector(G, 1.9 + this.folga), V).setY(0), this.v.set(0, 0, 0), m < 0.18 && m > 0.02 && (e.fantasma(this.b, [A0.carmesim, "#f3e4e0"], 0.24, 0.32), e.petalas(this.p.clone().setY(1), 3, { f: 2.4, raio: 0.5 })), C(0.08, 1) && (t("katana"), e.risco(q.centro.clone().addScaledVector(G, -1.5).setY(1.25), q.centro.clone().addScaledVector(G, 1.6).setY(1.3), "#ffffff", 0.32)), C(0.4, 2) && t("shing"), C(0.41, 3) && (w(), h.tDano = 0.4, t("florada"), t("forte"), s(0.2), e.xisFloral(h.p.clone().setY(1.25), G), h.ferir(T, G.clone().negate(), true, h.p.clone().add(de(0, 1.3, 0)), false, { hs: 8, derruba: true, empurra: 4, estilo: "flor" }), this.conectou());
        return;
      }
      if (S === "injeta") C(0.15, 1) && (t("acerto"), e.goteja(F, 10), h.perde(T * 0.3), h.b.brilho = 1, i(4), o.abalado = h), m > 0.15 && m < 0.42 && (e.goteja(F, 1), this.b.cor.acende.value.set(A0.bile), this.b.cor.acendeK.value = 0.5 + 0.5 * Math.sin(m * 50), h.b.corBrilho = ax, h.b.brilho = 0.6), C(0.42, 2) && (h.envenena(1, F, L), t("lodo")), C(0.56, 3) && (w(), h.ferir(T * 0.7, L, true, F, false, { hs: 6, empurra: 12, derruba: true, estilo: "acido" }), this.emp.addScaledVector(L, -3));
      else if (S === "prensa") {
        let B = this.b.lanca;
        C(0.2, 1) && (t(B ? "def_haste" : "escudo"), B || e.absorve(F, L, 4)), C(0.43, 2) && (w(), this.emp.addScaledVector(L, 5), t("trombada"), e.trombada(this, L, true), B ? (this.b.haste(c, l), e.risco(c.clone(), l.clone(), A0.forte, 0.3)) : e.pulso(F, L, 1.8), h.ferir(T, L, true, F, false, { hs: 7, empurra: 14, derruba: true }));
      } else if (S === "descarga") U(0.24, 1, 0.12, 1.05, "vapor"), U(0.52, 2, 0.13, 1.1, "vapor", "vapor"), m > 0.6 && m < v && (e.caldeira(this.b), this.b.segura = null), C(v, 3) && (w(), t("jato"), e.descarga(this.p.clone().add(de(0, 1.45, 0)).addScaledVector(L, 0.5), L), this.emp.addScaledVector(L, -3), h.ferir(T * 0.75, L, true, F, false, { hs: 6, empurra: 14, derruba: true }), this.sobePressao(h.p));
      else if (S === "cobranca") {
        let B = 0.62 * la((m - 0.08) / 0.26) * (m < v ? 1 : 0), V = 1.2 + this.folga * 0.6;
        if (this.b.segura = null, h.dir = Math.atan2(-L.x, -L.z), h.b.raiz.rotation.y = h.dir, h.p.copy(this.p).addScaledVector(L, V), m < 0.16 && h.p.lerp(q.centro, 1 - la(m / 0.16)), h.p.y = B, C(0.05, 1) && (t("agarrar", this), t("manoplas"), e.poeira(h.p.clone().setY(0), 6, 2.2)), m > 0.5 && m < 0.92 && e.sopra(this.b, b, 1.25), C(0.5, 2) && (t("vapor"), this.intimida(true)), C(v, 3)) {
          w(), this.b.osso("RightHand", c);
          let G = c.clone().addScaledVector(L, 0.25);
          t("jato"), t("subgrave"), s(0.26), e.estouraAmbar(G, L, true), e.vapor(G, L, 8, { f: 5, r: 0.14, d: 0.5, abre: 0.6, atrito: 3.4, cor: ["#d9d5df", "#a29cae"] }), e.mostrador(h.p, 1.7, 0.7, { voltas: 1 }), this.emp.addScaledVector(L, -1.5), h.ferir(T, L, true, G, false, { hs: 10, empurra: 17, derruba: true, parede: true, estilo: "tempo" }), this.conectou({ forte: true });
        }
      } else if (S === "suprema") C(0.06, 1) && (t("agarrar", this), t("zumbe")), m > 0.12 && m < v && (e.prende_(this.b, h.b), h.b.corBrilho = SB, h.b.brilho = Math.max(h.b.brilho, 0.3), this.b.carga = 1.4), C(v, 2) && (w(), t("trovao", this), t("forte"), s(0.24), e.suprema(this.b, h.b, this.b.osso("RightHand", de()).addScaledVector(L, -0.12), L), h.ferir(T, L, true, F, false, { hs: 8, empurra: 11, derruba: false, resto: 26, mais: 2, estilo: "tempestade", alvo: "peito" }), this.emp.addScaledVector(L, -5));
      else if (S === "choque") C(0.1, 1) && (t("agarrar"), t("zumbe")), m > 0.16 && m < 0.78 && (this.b.pressao = 3, e.canaliza(this.b, h.b, this.nat.brilho), h.b.corBrilho = SB), [0.3, 0.46, 0.62].forEach((B, V) => U(B, 2 + V, [0.11, 0.11, 0.13][V], 1.1, "trovao", "estala")), C(v, 5) && (w(), t("trovao"), t("subgrave"), s(0.3), e.queimaRoupa(F, L, this.nat.brilho), this.emp.addScaledVector(L, -2.5), h.ferir(T * 0.65, L, true, F, false, { hs: 9, empurra: 17, derruba: true, parede: true, estilo: "trovao" }));
      else if (S === "fornalha") {
        let B = 1.08 + this.folga * 0.6;
        if (m < 0.2 && (h.p.copy(q.centro).lerp(c.copy(this.p).addScaledVector(L, B), la(m / 0.2)).setY(0), this.b.segura = null), C(0.14, 1) && (t("corrente"), e.poeira(h.p, 6, 2.4)), m > 0.22 && m < v) {
          let V = (m - 0.22) / (v - 0.22), G = Math.floor(V * 6);
          this.b.pressao = 3, this.b.ourica = 1, this.b.abreBoca = 20 + 10 * V, e.fornalha(this.b, h.b, V), h.b.corBrilho = rx(this), G >= this.marcos && (this.marcos = G + 1, h.perde(T * 0.02), h.b.brilho = Math.max(h.b.brilho, 0.7), t("queima"), o.abalado = h);
        }
        C(0.24, 2) && t("fornalha"), U(0.33, 3, 0.12, 1.05, "chamas"), U(0.58, 4, 0.12, 1.1, "chamas"), C(v, 5) && (w(), t("explosao"), t("subgrave"), s(0.3), e.explode(F, 2.1, L), e.anel(this.p, e.tinta(Co.fogo), 0.4, 3, 0.45, { chao: true }), this.emp.addScaledVector(L, -2), h.ferir(T * 0.64, L, true, F, false, { hs: 9, empurra: 15, derruba: true, parede: true, estilo: "chamas" }), this.conectou({ forte: true }));
      } else if (S === "presa") this.dir = q.dir + Math.PI * la((m - 0.34) / 0.2), this.b.raiz.rotation.y = this.dir, h.dir = Math.atan2(-Math.sin(this.dir), -Math.cos(this.dir)), h.b.raiz.rotation.y = h.dir, C(0.08, 1) && (t("garra"), e.impacto(F, L, false, "eter"), h.perde(T * 0.2), h.b.brilho = 1, i(3), o.abalado = h), C(0.2, 2) && (h.perde(T * 0.25), h.b.brilho = 1, h.b.osso("Head", A), this.suga(this.nat.presa.cura, A.clone()), e.mascara(this.b, A)), C(0.53, 3) && (w(), t("forte"), e.arco(this, { incl: 0.1, de: -2.2, ate: 0.6, raio: 1.9, alto: 1.2 }, true, "eter"), h.ferir(T * 0.55, L, true, F, false, { hs: 6, empurra: 14, derruba: true, parede: true }));
      else if (S === "seda") {
        let B = la((m - 0.18) / 0.62);
        this.dir = q.dir + Math.PI * 3 * B, this.b.raiz.rotation.y = this.dir, L.copy(lt(this.dir)), this.b.segura = m < v - 0.06 ? { y: -0.05, k: 0.7 * la(m / 0.08) } : null;
        let V = Math.min(1, 4 * B * (1 - B)), G = D + 0.06 + 0.5 * V;
        if (h.dir = Math.atan2(-L.x, -L.z) + 0.5 * V, h.b.raiz.rotation.y = h.dir, h.p.copy(this.p).addScaledVector(L, G), h.p.y = 0.2 * V, C(0, 1) && t("tecido_", this), b && m > 0.2 && m < 0.8 && Math.floor(m / 0.13) > this.marcos && (this.marcos = Math.floor(m / 0.13), e.arco(this, { incl: 0.16 * (this.marcos % 2 ? 1 : -1), de: -0.6, ate: 2.4, raio: 1.75 + 0.1 * this.marcos, alto: 0.7 + 0.18 * this.marcos }, false, "sombra"), t("esquiva", this, { forca: 0.7, tom: 0.9 + 0.05 * this.marcos }), e.poeira(h.p, 3, 1.6)), C(v, 9)) {
          w(), t("almaEco", this), t("forte"), s(0.16);
          let H = h.p.clone().add(de(0, 1.25, 0)).addScaledVector(L, -0.35);
          e.harmonia(this.b, 3), h.ferir(T * z, L, true, H, false, { hs: 7, empurra: 15, derruba: true, parede: true, estilo: "sombra" }), this.conectou({ forte: true, circ: true });
        }
      } else if (S === "demolicao") {
        this.b.segura = m < v - 0.16 ? { y: 0.28, k: 0.85 } : null, h.dir = Math.atan2(-L.x, -L.z), h.b.raiz.rotation.y = h.dir;
        let B = m < 0.34 ? 0 : Math.max(0, Math.sin(Math.PI * Vt((m - (m < 0.64 ? 0.34 : 0.64)) / 0.2, 0, 1)));
        h.p.copy(this.p).addScaledVector(L, D - 0.14 + 0.1 * B), h.p.y = 0.2 * B, C(0, 1) && (h.b.fazer("presoPescoco"), t("tapa_", this));
        for (let [V, G] of [[0.34, 2], [0.64, 3]]) if (C(V, G)) {
          let H = h.p.clone().add(de(0, 1.02, 0)).addScaledVector(L, -0.3);
          h.b.fazer("presoBate"), t("chute", this), t("forte"), this.fala("forte", 0.7), e.impacto(H, L, true, "sombra"), e.esmagou(H, L, false), h.perde(T * 0.24 * z * (1 - h.nat.mitiga), false), h.b.brilho = 1, i(5), s(0.12), o.abalado = h;
        }
        C(v, 9) && (w(), h.p.copy(this.p).addScaledVector(L, D + 0.12).setY(0), t("terremoto"), t("forte"), this.fala("grito"), s(0.28), e.pancada(h.p.clone(), 2, "sombra"), e.cratera(h.p.clone(), 1.5), e.fissuras(h.p.clone(), 1.9, e.tonsDe(this.b)), e.poeira(h.p, 16, 4), h.ferir(T * 0.52 * z, L, true, h.p.clone().add(de(0, 0.5, 0)), false, { hs: 10, derruba: true, empurra: 1.5, estilo: "sombra" }), h.acao === "tombo" && h.b.deita(), this.conectou({ forte: true }));
      } else if (S === "abraco") {
        let B = lt(q.dir), V = this.coro.pele;
        if (L.copy(B), m < 0.5) {
          let G = this.p.clone();
          h.dir = Math.atan2(-B.x, -B.z), h.b.raiz.rotation.y = h.dir, this.b.segura = { y: 0.1, k: 0.8 * la(m / 0.06) }, h.p.copy(G).addScaledVector(B, D + 0.1 - 0.14 * la((m - 0.08) / 0.16)), q.casa ??= G;
        }
        if (C(0.12, 1) && (t("almaSai", this), q.atras = h.p.clone().addScaledVector(B, 1.12 + this.folga * 0.6).setY(0), this.coro.surge(q.atras, q.dir + Math.PI, 2)), C(0.48, 2)) {
          this.b.segura = null, e.desfaz(this.b), t("esquiva", this), t("nevoa", this);
          let G = this.p.clone();
          this.p.copy(q.atras ?? G), this.dir = q.dir + Math.PI, this.b.raiz.rotation.y = this.dir;
          let { acao: H, nomeAcao: N, tAcao: k, pesoAcao: K, luta: W, pesoLuta: $ } = this.b;
          this.b.zera(), Object.assign(this.b, { acao: H, nomeAcao: N, tAcao: k, pesoAcao: K, luta: W, pesoLuta: $ }), this.b.raiz.updateMatrixWorld(true), V.p.copy(G), V.dir = q.dir, V.b.soltar(), V.b.zera(), e.refazSombra(this.b), h.b.fazer("presoPescoco");
        }
        if (m >= 0.48) {
          let G = la((m - 0.6) / (v - 0.6)), H = lt(this.dir);
          this.b.segura = m < v - 0.05 ? { y: 0.25 - 0.9 * G, k: 0.8 } : null, h.dir = this.dir, h.b.raiz.rotation.y = h.dir, h.p.copy(this.p).addScaledVector(H, 0.86 + this.folga * 0.5), h.p.y = 0.16 * Math.sin(Math.PI * G);
        }
        if (C(v, 9)) {
          let G = lt(this.dir);
          w(), h.p.copy(this.p).addScaledVector(G, 1.05 + this.folga * 0.6).setY(0), t("terremoto", this, { forca: 0.7 }), t("forte"), s(0.22), e.veu(this, "queda", { membro: "Ambos" }), h.ferir(T * z, G.clone().negate(), true, h.p.clone().add(de(0, 0.5, 0)), false, { hs: 9, derruba: true, empurra: 0.5, estilo: "sombra" }), h.acao === "tombo" && h.b.deita(), this.emp.addScaledVector(G, -3), this.conectou({ forte: true });
        }
      } else if (S === "veu") {
        let B = this.postura, [V, G] = [[1.45, 0.42], [1.85, 0.34], [1.95, 0]][B];
        this.b.segura = null, h.dir = Math.atan2(-L.x, -L.z), h.p.copy(this.p).addScaledVector(L, V + this.folga * 0.6), m < 0.22 && h.p.lerp(q.centro, 1 - la(m / 0.22)), h.p.y = G * la((m - 0.06) / 0.24), C(0, 1) && (t("nevoa"), e.gavinhas(this.b, h.b, v)), m > 0.1 && m < v && (h.b.corBrilho = yB, h.b.brilho = Math.max(h.b.brilho, 0.25 + 0.15 * Math.sin(m * 40)));
        let H = (N) => {
          w(), s(0.24), h.ferir(N.dano, L, true, F, false, { hs: 8, derruba: true, estilo: "sombra", ...N }), this.conectou();
        };
        B === 0 && C(v, 2) && (t("estouro"), e.veu(this, "estouro", { membro: "Ambos" }), H({ dano: T, empurra: 16, parede: true })), B === 1 && (C(0.44, 2) && (t("espada"), e.veu(this, "cristal", { membro: "Haste" }), e.impacto(F, L, true, "sombra"), h.perde(T * 0.45), h.b.brilho = 1, i(5), o.abalado = h), C(v, 3) && (t("espada"), e.arco(this, { incl: 0.2, de: -1.4, ate: 1.6, raio: 2.3, alto: 1.4 }, true, "sombra"), H({ dano: T * 0.55, empurra: 11 }))), B === 2 && C(v, 2) && (t("machado"), t("terremoto"), e.pancada(h.p.clone().setY(0), 2, "sombra"), e.fissuras(h.p.clone().setY(0), 2.2, this.nat.brilho), H({ dano: T, empurra: 2 }), h.acao === "tombo" && h.b.deita());
      } else {
        let B = q.ang + Math.PI * 2 * la((m - 0.03) / 0.52), V = D + 0.12;
        this.p.set(q.centro.x + Math.sin(B) * V, this.p.y, q.centro.z + Math.cos(B) * V), m < 0.58 && (this.dir = B + Math.PI, this.b.raiz.rotation.y = this.dir), m < 0.55 && Math.floor(m / 0.07) > this.marcos && (this.marcos = Math.floor(m / 0.07), e.fantasma(this.b, void 0, 0.26, 0.4));
        for (let [G, H] of [[0.17, 1], [0.44, 2]]) C(G, H) && (t("lamina"), e.arco(this, { incl: H === 1 ? 0.25 : -0.35, de: H === 1 ? -1.6 : 1.6, ate: H === 1 ? 1.2 : -1.2, raio: 1.8, alto: 1.45 }, false, "lamina"), e.impacto(h.p.clone().add(de(0, 1.4, 0)), lt(this.dir), false, "lamina"), h.perde(T * 0.3), h.b.brilho = 1, i(3), o.abalado = h, this.conectou());
        if (C(0.58, 3)) {
          w();
          let G = lt(this.dir);
          this.vy = 5, this.noChao = false, this.emp.addScaledVector(G, -9), h.ferir(T * 0.4, G, true, h.p.clone().add(de(0, 1.4, 0)), false, { hs: 3, tonteia: 0.6, empurra: 2 });
        }
      }
    }
    chega(m) {
      let b = gB[this.id], h = this.b, v = this.chegada = { C: b, t: 0, v: 0, z: -b.anda[2], alto: 0, lado: 0, passos: 0, porta: m, visivel: true };
      this.casa = this.p.clone(), h.pesoLuta = h.luta = 0, this.nat.posturas && this.postura && this.assume(0), h.acoes.passeio && (h.fazer("passeio"), h.trocou = 0), this.passoChegada(0), this.gato?.junto(this), e.provoca(this, { sozinho: true, casa: this.casa, hora: () => this.chegada === v ? v.t : null }, (S) => v.cena = b.cena(S, v));
    }
    passoChegada(m) {
      this.nat.peso && (this.b.pressao = 3 * Vt((this.chegada.t - 10) / 0.7, 0, 1));
      let b = this.chegada, { C: h } = b, v = this.b, S = lt(this.dir), [L, T, q] = h.anda, D = T - L, w = 0.55, C = q / (D - w), z = b.t += m, P = Aa.clamp(z - L, 0, D);
      b.v = P <= 0 || P >= D ? 0 : C * Math.min(1, P / w, (D - P) / w), b.z = -q + (P < w ? C * P * P / (2 * w) : P > D - w ? q - C * (D - P) ** 2 / (2 * w) : C * (P - w / 2)), !b.parou && z >= T - 0.1 && (b.parou = true, v.fazer("entrada")), b.cena?.move?.(b, z, m), this.p.set(this.casa.x + S.x * b.z + S.z * b.lado, b.alto, this.casa.z + S.z * b.z - S.x * b.lado), v.cor.breu.value = b.breu ?? Aa.smoothstep(-b.z, 5.6, 7.6), this.gato && (this.gato.cor.breu.value = v.cor.breu.value), v.raiz.visible = b.visivel, v.raiz.rotation.y = this.dir, v.luta = 0, v.atualizar(m, { angulo: 0, noChao: true, vy: 0, vmax: 5.6, alvo: null, vel: h.flutua ? 0 : b.v }), this.sombra(b.visivel);
      let F = v.fase < Math.PI ? 0 : 1;
      if (b.v > 0.3 && !h.flutua && F !== b.pe) {
        let U = v.osso(F ? "RightFoot" : "LeftFoot", de()).setY(0);
        b.pe !== void 0 && (b.passos++, b.cena?.pisa?.(U, F, b.passos), t("passo", this, { forca: 0.8, tom: 0.94 })), b.pe = F;
      }
      this.gato?.passo(m, this), z >= h.dur && (b.z = 0, this.p.set(this.casa.x, 0, this.casa.z), v.cor.breu.value = 0, this.gato && (this.gato.cor.breu.value = 0), this.chegada = null);
    }
    passo(m) {
      if (e.tinge(this), this.chegada) return this.passoChegada(m);
      if (this.congelado > 0) {
        if (this.congelado -= m, !this.morto && (this.rival?.volta || this.emGelo && this.congelado > 0)) {
          this.v.set(0, 0, 0), this.emp.set(0, 0, 0);
          return;
        }
        this.congelado = 0, this.emGelo && this.degela();
      }
      this.tonto > 0 && (this.tonto = Math.max(0, this.tonto - m), this.tonto ? this.acao || (this.b.fazer("atordoado"), this.b.tAcao = 0.22) : this.acao === "atordoado" && this.b.soltar()), !/^habilidade/.test(this.acao || "") && !this.volta && (this.caca && (this.caca = null, this.p.y > 0 && (this.noChao = false)), this.jardim = this.trovoada = this.arsenal = this.canhao = this.curto = this.colapso = this.consulta = null, this.investe = this.jato = this.vulto = this.salto = this.bote = null);
      for (let I of this.agenda.splice(0)) I.t -= m, I.t <= 0 ? I.f() : this.agenda.push(I);
      this.codigo?.passo(m);
      let b = this.nat, h = this.b, v = this.rival;
      for (let I of ["tDano", "invuln", "tBloq", "tCadeia", "tParede", "medo", "tTroca", "embalo", "tAparo", "intimidado", "tEsperaH", "preso", "areiaPes", "tGato", "lerdo", "tZona", "tNega", "tInterna", "tNegado", "semDash", "tDegelo", "tVazio"]) this[I] = Math.max(0, this[I] - m);
      if (this.eras -= m, this.tVia = ai.test(this.acao || "") ? MB : this.acao || this.defende || this.tDano > 0 ? 0 : (this.tVia || 0) - m, this.pedido) {
        let I = this.pedido, B = this.golpe;
        B?.cronometrado && h.tAcao >= B.acerto[0] && !this.brecha || (I.t -= m), this.tenta(I.q, I.d) !== false ? this.pedido === I && (this.pedido = null) : I.t <= 0 && (this.pedido = null);
      }
      this.travado || (this.tSurra -= m, this.tSurra <= 0 && (this.surra = 0, this.tonteou = false)), this.tEsquiva > 0 && (this.tEsquiva -= m, this.risco && this.tDash - m <= 0 ? this.escapou() : this.tEsquiva <= 0 && (this.risco = false)), this.pressao && (this.tPressao -= m, (this.tPressao <= 0 || v?.morto) && (this.pressao = 0)), this.raios && (this.tRaio -= m, this.tRaio <= 0 && (this.raios = 0)), h.pressao = b.fase ? this.codigo.foraDeFase || /^(habilidade|arremessar)/.test(this.acao || "") ? 3 : 1.5 + 1.2 * this.codigo.t / this.codigo.dura : b.nega ? /^habilidade/.test(this.acao || "") || this.cena ? 3 : this.tNega > 0 ? 0.4 : 1.2 : b.brasaLatente ? /^habilidade/.test(this.acao || "") || this.cena ? 3 : this.zonas.length : b.condutor ? /^habilidade/.test(this.acao || "") ? 3 : this.raios : b.calor ? /^habilidade/.test(this.acao || "") || this.tNova > 0 ? 3 : this.calor * 0.03 : b.peso ? /^habilidade/.test(this.acao || "") || this.cena ? 3 : this.peso / b.peso.max * 3 : b.pavor ? /^habilidade/.test(this.acao || "") || this.cena ? 3 : (v?.pavor || 0) / b.pavor.max * 3 : b.impeto ? this.investe || this.cena ? 3 : this.impeto / b.impeto.max * 3 : b.infecta ? /^habilidade/.test(this.acao || "") || this.cena ? 3 : (v?.infeccao || 0) / b.infecta.max * 3 : this.coro ? /^habilidade/.test(this.acao || "") || this.cena ? 3 : b.harmonia ? this.harmonia : this.coro.minhas.length * 1.5 : b.capacitor ? this.cena ? 3 : this.curto ? this.curto.n : this.reserva : b.sincronia ? /^habilidade/.test(this.acao || "") || this.cena ? 3 : this.sinc / b.sincronia.max * 3 : b.desliza || b.blindagem ? 1 + 2 * this.codigo.t / (this.codigo.dura || 1) : this.pressao, b.calor && (this.tNova > 0 ? (this.tNova = Math.max(0, this.tNova - m), this.calor = this.tNova / b.calor.nova * 100) : this.calor >= 100 && !this.travado && !/^habilidade|arremessar/.test(this.acao || "") && this.explodeNova()), this.tSaiu -= m, this.passoCarga(m), this.fios && (this.tFio -= m, this.tFio <= 0 && (this.fios = this.navalha = 0)), this.passoFeridas(m), this.eras < 0 && !this.defende && this.ganha(10.5 * m * (this.intimidado > 0 ? 1 - (v?.nat.presenca?.cansa || 0) : 1)), b.volta && this.lembra(m), b.brasaLatente && m && this.passoZonas(m), b.impeto && m && this.passoImpeto(m), b.aneis && m && (this.aneis && (this.tAnel -= m) <= 0 && (this.aneis = 0, e.folhasDaMata(h.osso("Spine2", de()), 6, { f: 0.8 })), this.aneis && !this.brotos?.vivo && (this.brotos = e.brotos(this))), this.harmonia && (this.tHarmonia -= m) <= 0 && (this.harmonia = 0), b.desdem && m && this.desdenha(m), b.presenca && !this.volta && !this.morto && !(this.tonto > 50) && v && !v.fora && !v.morto && m && (this.distancia() < b.presenca.raio && Math.abs(v.p.y - this.p.y) < 2 && this.intimida(), v.intimidado > 0 && e.pesa(v.b, m)), !this.defende && this.tBloq <= 0 && (this.firmeza = Math.min(100, this.firmeza + 16 * m * (1 - this.pavor * (v?.nat.pavor?.guarda || 0)))), b.nega && m && this.passoNega(m), b.sincronia && m && _.passo(this, m);
      let S = this.frio ? v.codigo.C.frio : null;
      if (S && m) {
        (this.tFrio -= m) <= 0 && (this.frio = 0);
        let I = this.golpe;
        I?.cronometrado && h.tAcao > I.acerto[1] && (h.tAcao -= m * S.retorno * this.frio), Math.random() < m * 4 * this.frio && e.nevoaFria(h.osso(Math.random() < 0.5 ? "Spine2" : "Head", de()), p2, 1, { f: 0.2, r: 0.1, raio: 0.25 });
      }
      this.tVazio > 0 && this.golpe?.cronometrado && h.tAcao > this.golpe.acerto[1] && (h.tAcao -= m * v.nat.codigo.fase.retorno);
      let L = this.acao, T = this.golpe, q = h.tAcao, D = lt(this.dir), w = Math.hypot(this.v.x, this.v.z);
      this.buf?.locked&&(this.defende=false),this.tTapa > 0 && (this.tTapa -= m), this.defende && (!this.ocupado || this.corta("defesa")) && this.noChao ? L !== "defesa" && !(this.tTapa > 0) && h.fazer("defesa", 1) : (L === "defesa" && h.soltar(), this.ocupado && (this.defende = false)), this.defende ? (this.tGuarda += m, this.foraGuarda = 0) : (this.foraGuarda += m, this.tGuarda = this.foraGuarda > 0.33 ? 0 : 1), h.medo = this.agarrado && v.nat.agarra === "choque" ? 1 : this.medo, T?.aura ? this.passoAura(m, q) : this.cena = null, /^gesto/.test(L || "") && (this.mov.lengthSq() > 0.04 && !T.anda || this.defende ? h.soltar() : this.vaidade && !T.aura && q > T.dur * 0.88 && (this.vaidade = false, this.ganha(15), e.anel(this.p, h.cor.energia.value, 0.4, 1.5, 0.5, { chao: true }), e.anel(this.p.clone().setY(1.3), h.cor.energia.value, 0.9, 0.3, 0.4, { fino: true }))), T?.acerto && !this.volta && this.passoGolpe(L, T, q, D, v), L === "arremessar" && this.pego ? conduzAlvo(this,q,m) : this.pego && this.acao !== "arremessar" && (this.pego = false, h.segura = null, ex(this.vitima), this.vitima.p.y = 0);
      let C = !!v?.codigo?.naTrilha(this.p), z = de(), P = (v?.buf?.slow>0?.85:1)*5.6 * b.velocidade * (this.galopa ? b.quatro.veloc : 1) * (this.poca ? this.poca.spec.lento : 1) * (this.medo > 0 ? this.lento : 1) * (this.lerdo > 0 ? v?.nat.brasaLatente?.lento ?? 0.6 : 1) * (this.preso > 0 ? 0 : this.areiaPes > 0 ? v?.nat.peso?.lento ?? 1 : 1) * (S ? 1 - this.frio * S.passo : 1) * (C ? v.codigo.C.lanca.passo : b.desliza && this.codigo.naTrilha(this.p) ? b.codigo.lanca.desliza : 1);
      if (this.preso > 0 && (this.emp.multiplyScalar(0.5), (this.morto || this.agarrado) && (this.preso = 0)), this.areiaPes > 0 && m && !this.morto && e.areiaNosPes(h, m), this.tDash > 0) {
        let I = b.esquiva, B = 1 - this.tDash / this.duraDash;
        this.tDash = Math.max(0, this.tDash - m), this.v.copy(this.dirDash).multiplyScalar(I.dist * (S ? 1 - this.frio * S.esquiva : 1) / this.duraDash * 2 * (1 - B)), M[I.efeito]?.(this, B), this.tDash || (this.v.multiplyScalar(0.35), h.lado = 0, this.tSaiu = 0.3);
      } else this.buf?.fly ? this.v.copy(this.mov).multiplyScalar(8) : this.investe ? this.passoInvestida(m) : this.jato ? this.passoJato(m) : this.vulto ? this.passoVulto(m) : this.salto ? this.passoSalto() : this.bote ? this.passoBote(m) : this.caca ? this.passoCacada(m) : this.jardim ? this.passoJardim(m) : this.trovoada ? this.passoTrovoada(m) : this.arsenal ? this.passoArsenal(m) : this.canhao ? this.passoCanhao(m) : this.volta ? this.passoVolta(m) : this.curto ? this.passoCurto(m) : this.colapso ? this.passoColapso(m) : this.consulta ? this.passoConsulta(m) : this.felino ? this.tigre.passoEclipse(m) : this.sumiu > 0 ? (this.sumiu -= m, this.v.set(0, 0, 0)) : T?.avanca && this.noChao && !(this.preso > 0) && ai.test(L) && q < T.acerto[0] && this.distanciaMira() > this.alcance(L) + this.folga - 0.8 ? (this.encara(9), this.v.lerp(lt(this.dir).multiplyScalar(Vt((this.distanciaMira() - this.alcance(L) - this.folga + 0.9) / Math.max(0.05, T.acerto[0] - q), T.avanca * 0.7, T.avanca * 1.9)), Ga(26, m))) : (!this.morto && this.tDano <= 0 && !this.tonto && !this.voa && z.copy(this.mov).multiplyScalar(P * (pE.test(L || "") && this.brecha < 2 ? 0.06 : this.defende || this.tBloq > 0 ? 0.3 : 1)), this.v.lerp(z, Ga(this.noChao ? C ? 3 : b.desliza ? b.desliza.chao : 13 : 4, m)));
      this.p.addScaledVector(this.v, m).addScaledVector(this.emp, m), this.emp.multiplyScalar(Math.exp(-8 * m)), !this.noChao && !this.jato && !this.salto && !this.bote && !this.caca && !(this.felino && this.felino.fase === "danca") && (this.vy -= 25 * m, b.plana && !this.voa && !this.golpe?.mergulha && (this.vy = Math.max(this.vy, -b.plana)), this.p.y += this.vy * m, this.p.y <= 0 && (this.p.y = 0, this.vy = 0, this.noChao = true, !this.voa && !this.golpe?.mergulha && t("pouso", this), e.poeira(this.p, 10), this.golpe?.mergulha ? (h.trava = 0, h.tAcao = Math.max(h.tAcao, this.golpe.acerto[0] * 0.94)) : ai.test(this.acao || "") && this.via[0] === "P" && h.soltar(), this.voa && (this.voa = false, this.tDano = 0.12, this.invuln = this.levanta, h.fazer("tombo"), h.deita(), t("queda", this), this.rival?.buf?e.soloRubro(this.p,1.34):e.anel(this.p, A0.golpe, 0.3, 1.6, 0.35, { chao: true }))));
      let F = this.guiado, mira20=this.miraIsca||v;
      F ? (this.p.set(F.x, 0, F.z), this.dir = F.dir, F.ja && (F.ja = false, h.raiz.rotation.y = F.dir), this.v.set(0, 0, 0), this.emp.set(0, 0, 0), this.passosDeCena(F)) : this.prende(), this.ocupado || (this.foco && mira20 && !mira20.fora && !mira20.morto ? this.dir = Math.atan2(mira20.p.x - this.p.x, mira20.p.z - this.p.z) : z.lengthSq() > 0.1 && (this.dir = Math.atan2(z.x, z.z))), h.raiz.rotation.y += Z1(this.dir, h.raiz.rotation.y) * Ga(18, m), h.luta = F ? F.luta : this.foco && !this.morto ? 1 : 0, h.armadura = this.blindado ? 1 : 0, h.tombo = this.jato || !this.noChao || this.tDash > 0 ? 1 : 0, h.erica = b.acido && /^habilidade/.test(L || "") && q < T.acerto[0] ? 1 : 0, h.acendeFixo = !!this.cena || this.carregado || this.faminto || b.fenda && v?.fendas >= b.fenda.max || b.petala && (v?.petalas >= b.petala.avisa || !!this.jardim), h.flor = b.petala ? this.jardim ? 1 : (v?.petalas || 0) / b.petala.max : 0, h.acendeFixo && !this.cena && (h.cor.acende.value.set(this.carregado ? A0.aco : b.fenda ? A0.forte : b.petala ? "#ff3626" : A0.magenta), b.fenda && m && Math.random() < 0.3 && (h.osso("RightArm", c), e.estilhaca(c, 1, b.brilho, { f: 0.7, g: -2, t: 0.08, d: 0.5, raio: 0.3 })), h.cor.acendeK.value = 0.6 + 0.25 * Math.sin(h.t * 7)), h.furia = this.nat.frenesi ? this.frenesi / this.nat.frenesi.max : 0;
      let U = Math.hypot(this.v.x, this.v.z);
      h.quer4 = this.galopa || this.investe && b.jurassica ? 1 : 0, h.atualizar(m, { vel: F ? F.v : this.noChao ? U : 0, angulo: U > 0.3 ? Z1(Math.atan2(this.v.x, this.v.z), h.raiz.rotation.y) : 0, noChao: this.noChao, vy: this.vy, vmax: 5.6 * b.velocidade * (this.galopa ? b.quatro.veloc : 1), alvo: F ? F.alvo || null : this.foco && mira20 && !mira20.fora && (!mira20.morto || this.pego) ? mira20.b : null }), this.passoEfeitos(m, L, T, q, w), this.gato?.passo(m, this), this.coro?.passo(m),this.buf?.step(m),this.tigre?.step(m);
    }
    passosDeCena(m) {
      let b = this.b.fase < Math.PI ? 0 : 1;
      m.v > 0.3 && b !== m.pe && (m.pe !== void 0 && t("passo", this, { forca: 0.8, tom: 0.94 }), m.pe = b);
    }
    passoCarga(m) {
      let b = this.golpe, h = this.b;
      if (b?.mergulha && !this.noChao) {
        h.trava = b.acerto[0] * 0.9;
        let L = this.distancia() - this.folga;
        m && L < 5 && (this.encara(5), this.v.copy(lt(this.dir)).multiplyScalar(Vt((L - 1.2) * 7, 0, 7))), h.tAcao > b.acerto[0] * 0.55 && (this.vy = -19, m && e.queda?.(this));
        return;
      }
      if (!b?.carrega || !ai.test(this.acao || "")) {
        h.trava = 0;
        return;
      }
      let v = b.acerto[0] * 0.7;
      if (!this.segura || this.tForca > Zt0 || h.tAcao < v - m * 1.5 || h.tAcao > b.acerto[0] * 0.8) {
        h.trava = 0;
        return;
      }
      h.trava = v;
      let S = this.forca;
      this.forca = Math.min(1, S + m / Qt0), this.encara(8), h.carga = 0.6 + 0.9 * this.forca, h.vibra = 0, S || t("carga"), h.membro(f(b), c, l), e.estilhaca(l, 1, this.nat.calor ? this.nat.carga.map(e.tinta) : this.nat.carga, { f: 1.2, g: -2.5, t: 0.08 + 0.05 * this.forca, d: 0.3, raio: 0.3 }), this.forca >= 1 && (this.tForca += m, S < 1 && (t("carrega"), e.clarao(l, A0.forte, 1.2), e.anel(l.clone(), A0.golpe, 0.9, 0.2, 0.25), e.anel(this.p, A0.golpe, 0.4, 1.7, 0.4, { chao: true })));
    }
    encosta(m, b, h) {
      h === "Haste" ? this.b.haste(c, l) : this.b.membro(h, c, l);
      let v = m.nat.raio * 0.6, S = de().subVectors(c, m.p), L = de().subVectors(l, c), T = L.x * L.x + L.z * L.z, q = S.x * L.x + S.z * L.z, D = S.x * S.x + S.z * S.z - v * v, w = q * q - T * D;
      S.addScaledVector(L, D < 0 ? 0 : T < 1e-6 ? 1 : Vt(w > 0 ? (-q - Math.sqrt(w)) / T : -q / T, 0, 1));
      let C = Math.hypot(S.x, S.z);
      return D < 0 || C < 1e-3 ? (S.x = -b.x * v, S.z = -b.z * v) : (S.x *= v / C, S.z *= v / C), S.y = Vt(S.y, 0.25, 1.95), S.add(m.p).addScaledVector(b, -0.05);
    }
    bateAntes(m, [b, h], v, S, L) {
      if (h.arco && !this.arcouAntes && (this.arcouAntes = true, e.arco(this, h.arco, false, this.nat.estilo)), v < b) return;
      if (this.nAntes++, this.arcouAntes = false, t(this.vozDe(m, "soco"), this), h.chao) {
        let z = this.p.clone().addScaledVector(S, 0.9);
        e.pancada(z, h.chao, this.nat.estilo), t("pedra"), s(0.14);
      }
      if (!L || L.fora || L.morto) return;
      let T = L.p.clone().sub(this.p), q = Math.abs(T.y);
      T.y = 0;
      let D = T.length();
      if (T.normalize(), q > 1.7 || S.dot(T) < 0.3 || D >= this.alcance(this.acao) + this.folga) return;
      let w = this.encosta(L, T, f(h));
      L.ferir(m.dano * h.dano, T, false, w, true, { alvo: h.alvo, membro: h.membro, lado: h.lado, arco: h.arco, hs: 2, resto: (m.acerto[0] - v) * 60 / this.b.ritmo, mais: 9, menos: 2, empurra: 1, junto: this.juntou, derruba: false, previa: true }) === "acertou" && (this.juntou = true, this.conectou(m, true));
    }
    passoGolpe(m, b, h, v, S) {
      let [L, T] = b.acerto, q = m.startsWith("habilidade");
      if (!this.soou && h >= L - 0.1 && ai.test(m) && (this.soou = true, b.tiros || t(this.vozDe(b, m.startsWith("chute") ? "chute" : "soco"), this, b.forte ? { forca: 1.25, tom: 0.85 } : void 0), b.forte && this.fala("forte")), h < L ? this.velou = false : b.veu && !this.velou && (this.velou = true, e.veu(this, b.veu, b), b.dardo && this.dardo(b, v), b.veu === "onda" && this.depois(5, () => this.ondaDoMachado(b))), b.ceifa && !this.arcou && h >= L - 0.05 && e.ceifa(this, b), b.arco && !this.arcou && h >= L - 0.05 && (this.arcou = true, this.buf&&b.lamina ? this.buf.cuts(b) : e.arco(this,b.arco,b.forte,this.buf?"golpeRubro":this.nat.estilo)), b.tiros) {
        for (; this.nTiro < b.tiros.length && h * 60 >= b.tiros[this.nTiro][0] - 0.01; ) this.dispara(b, this.nTiro++);
        this.nTiro >= b.tiros.length && (this.acertou = true);
        return;
      }
      let D = b.antes?.[this.nAntes];
      if (D && h < L && h >= D[0] - 0.05 && this.bateAntes(b, D, h, v, S), h >= L && !this.bateu && m !== "agarrar") {
        if (this.bateu = true, b.chao && (this.buf?e.soloRubro(this.p.clone().addScaledVector(v,1.2),b.chao):e.pancada(this.p.clone().addScaledVector(v, 1.2), b.chao, this.nat.estilo), this.nat.estilo === "pedra" && e.cratera(this.p.clone().addScaledVector(v, 1.2), b.chao * 0.85), this.nat.impeto && b.forte && (e.cratera(this.p.clone().addScaledVector(v, 1.2), b.chao * (0.75 + 0.06 * this.impeto), this.b.visual.energia), this.impeto > 2 && e.lascas(this.p.clone().addScaledVector(v, 1.2).setY(0.2), 3 * this.impeto, { f: 6, cima: 2.4 })), t("pedra"), b.ambar && t("ambar", this), this.nat.peso && t("areia", this), s(0.14)), d(this) && b.zona && (b.chao || b.varre || b.mergulha) && (this.poeZona(this.p.clone().addScaledVector(v, b.varre ? 1.25 : 1.35), b.zona * (1 + 0.25 * this.forca)), this.zonou = true), b.estoura && (this.b.osso("RightHand", c), e.estouraFaisca(c.clone().addScaledVector(v, 0.24), v, !!b.lanca, +b.estoura), t("explosao", this, { forca: 0.6 * b.estoura, tom: 1.25 })), b.espirra && (this.b.osso("RightHand", c), e.reagente(c.clone().addScaledVector(v, 0.25), v), t("chiado", this)), b.jorra && b.jorra !== "rastro" && (this.b.membro(f(b), c, l), e.jorra(this, b.jorra, l.clone(), v, b.forte), t(b.jorra === "estouro" ? "explosao" : b.jorra === "cranio" ? "cospe" : "geiser", this, { forca: b.forte ? 1 : 0.75 }), this.b.ourica = Math.max(this.b.ourica, b.forte ? 1.2 : 0.7), b.forte && s(0.14)), this.tNova > 0 && (this.b.membro(f(b), c, l), e.explode(l.clone().addScaledVector(v, 0.2), 1.25, v, { cinza: 0 }), e.anel(this.p, e.tinta(Co.sol), 0.4, 2.7, 0.32, { chao: true }), t("chama", this)), b.bocal) {
          let V = b.bocal === "RightFoot";
          this.b.osso(V ? "RightFoot" : b.bocal + "ForeArm", c), this.b.osso(V ? "RightToeBase" : b.bocal + "Hand", l), e.sopro(c, c.clone().sub(l).normalize(), 5);
        }
        b.vapor && (this.b.osso("RightHand", c), e.sopro(c, de(0, 1, 0), 9), this.b.gesto("alivio"), t("vapor"));
      }
      if (b.raso && this.arcou && !this.rasou && h >= T + 0.05 ? (this.rasou = true, e.arco(this,b.raso,false,this.buf?"golpeRubro":this.nat.estilo), t("katana")) : h < L && (this.rasou = false), b.recua && !this.recuou && h > T ? (this.recuou = true, this.emp.addScaledVector(v, -b.recua)) : h < T && (this.recuou = false), h < L || this.acertou) return;
      if (q) {
        if(S?.buf&&b.dano>0)S.buf.decoy(this,b,m,v,this.nat.raioH||b.alcance||2.5);this.acertou = true, this.tCadeia = this.nat.abre?.includes(this.etapa) ? b.dur - L - (b.dur - T) * 0.25 : 0, E[this.nat.efeitos[this.etapa]](this, b);
        return;
      }
      if(b.cartas){this.acertou=true;return}if(h>T+.02||!S||S.fora)return;
      if(S.buf?.decoy(this,b,m,v)){this.acertou=true;return}
      if(S.buf?.fly&&(m==="agarrar"||/rasteira|baixo/.test(b.anim)))return;
      let w = S.p.clone().sub(this.p), C = Math.abs(w.y);
      w.y = 0;
      let z = w.length();
      if (w.normalize(), (m!=="agarrar" && C > 1.6 + (b.lanca || S.voa ? 0.7 : 0)) || v.dot(w) < 0.3) return;
      if (m === "agarrar") {
        if (z >= 1.75 + this.folga + (this.nat.braco || 0)) return;
        if (S.tEsquiva > 0) {
          this.acertou=true; S.escapou();
          return;
        }
        if (!pegaAltura(this,S,C)) return;
        this.acertou = true, S.emGelo && S.degela(), this.vitima = S, this.pego = true, this.pegada = { fase: 0, dir: this.dir, centro: S.p.clone(), ang: Math.atan2(-w.x, -w.z) }, acolheAlvo(this,S),this.marcos = 0, Object.assign(S, { defende: false, tonto: 0, tDano: 0, tDash: 0, investe: null, jato: null, vulto: null, salto: null, bote: null, pedido: null }), S.b.fazer("preso"), S.dir = Math.atan2(-w.x, -w.z), S.emp.set(0, 0, 0), this.v.set(0, 0, 0), this.emp.set(0, 0, 0), this.b.fazer("arremessar"), t("acerto"), this.buf?e.rubro(S.p.clone().setY(1.6),.73,false):this.codigo || e.anel(S.p.clone().setY(1.6), A0.golpe, 0.2, 0.9, 0.25), this.aoAcertar?.();
        return;
      }
      if (z >= this.alcance(m) + this.folga) return;
      this.acertou = true;
      let P = this.encosta(S, w, f(b)), F = this.carregado && b.escudo;
      F && (this.descarrega(), e.carrega(P, w, this.nat.brilho));
      let U = b.carrega ? this.cheio : 0, I = 1 - (b.antes || []).reduce((V, [, G]) => V + G.dano, 0), B = S.ferir(b.dano * I * (this.tigre?.peso(b) || 1) * (F ? 1.4 : 1) * (1 + 0.6 * U), w, b.forte || F, P, true, { ...b, junto: this.juntou, resto: (b.dur - h) * 60 / this.b.ritmo, ...b.afasta && { empurra: Math.max(2, (b.afasta - z) * 8) }, ...this.coro?.prende && { derruba: false, mais: 16, empurra: 0.6, parede: false, lanca: 0 }, quebra: b.quebra || F || U >= 1, tonteia: F ? Math.max(0.9, b.tonteia || 0) : b.tonteia, ...U >= 1 && { hs: b.hs + 3, ...!b.lanca && { derruba: true } } });
      B === "acertou" && b.ambar && (e.estouraAmbar(P, w, b.forte), t("ambar", this)), B === "acertou" && (this.conectou(b), d(this) && b.zona && !this.zonou && this.poeZona(S.p.clone(), b.zona * (1 + 0.25 * U)), this.crava(S, b, z, P, w), this.semeia(S, b, P, w));
    }
    dardo(m, b) {
      let h = m.dardo, v = this.cheio, S = this.rival;
      this.acertou = true, this.b.membro(f(m), c, l);
      let L = l.clone().setY(Vt(l.y, 1.1, 1.6)), T = (m.dur - m.acerto[0]) * 60;
      t("lancaVeu"), e.lancaDeSombra(L, b, h.alcance * (1 + 0.4 * v), h.veloc, h.tam * (1 + 0.5 * v), this.nat.brilho, (q) => (S?.buf?.ghost.raiz.visible&&S.buf.ghost.raiz.position.distanceTo(q.clone().setY(0))<.76&&S.buf.breakCopy(this),!S || S.fora || S.morto || S.invuln > 0) ? (S?.tEsquiva > 0 && Math.hypot(S.p.x - q.x, S.p.z - q.z) < 1.4 && S.escapou(), false) : Math.hypot(S.p.x - q.x, S.p.z - q.z) > S.nat.raio + 0.25 * h.tam * (1 + v) || q.y < S.p.y || q.y > S.p.y + 2.1 ? false : (S.ferir(m.dano * (1 + 0.6 * v), b, true, q.clone(), false, { ...m, resto: Math.max(8, T - this.b.tAcao * 60 + m.acerto[0] * 60), quebra: v >= 1, hs: m.hs + (v >= 1 ? 3 : 0) }) === "acertou" && this.conectou(m), true));
    }
    ondaDoMachado(m) {
      let b = this.rival, h = this.distancia();
      if (this.acertou || !b || b.fora || b.morto || this.golpe !== m || b.p.y > 0.9) return;
      let v = b.p.clone().sub(this.p).setY(0).normalize(), S = this.alcance(this.acao) + this.folga;
      h > S + 1.5 || v.dot(lt(this.dir)) < 0.25 || (this.acertou = true, b.ferir(m.dano * 0.45, v, true, b.p.clone().add(de(0, 1, 0)).addScaledVector(v, -0.4), false, { ...m, resto: (m.dur - this.b.tAcao) * 60 }) === "acertou" && this.conectou(m));
    }
    passoEfeitos(m, b, h, v, S) {
      let L = this.b, T = this.nat, q = /^habilidade/.test(b || ""), D = q && h.acerto && v < h.acerto[0];
      if (!m) return;
      if (L.bocas && !L.terno && L.raiz.visible && !this.morto && (this.tEscape -= m, this.tEscape <= 0)) {
        this.tEscape = 32 * Xa / (1 + this.pressao * 1.6);
        for (let U = 0; U < 2 + this.pressao; U++) e.escapa(L, 0.9, this.pressao / 3);
      }
      if (D) {
        if (L.carga = 1.3, T.jato) e.caldeira(L);
        else if (T.acido) L.osso(L.modelo.garra || "RightHand", c), e.goteja(c, 2);
        else if (!(T.condutor || T.troca || T.canhao || T.pavor || T.infecta || T.jurassica || T.curto || T.colapso)) if (L.lanca) L.gume("Left", c, l), c.lerp(l, Math.random()), e.estilhaca(c, 1, T.carga, { f: 1.4, g: -2, t: 0.1, d: 0.3, raio: 0.18 });
        else for (let U of h.membro === "Ambos" ? ["Left", "Right"] : [h.membro === "Pe" ? "Right" : h.membro]) L.osso(U + "Hand", c), e.estilhaca(c, 1, T.carga, { f: 1.6, g: -3, t: 0.09, d: 0.3, raio: 0.3 });
      }
      if (T.petala && L.raiz.visible && !this.morto) {
        let U = L.flor >= T.petala.avisa / T.petala.max;
        this.tSolta -= m, this.tSolta <= 0 && (this.tSolta = U ? 0.07 : 0.34, L.osso("Lotus", c), e.petalas(c, 1, { f: U ? 1.4 : 0.7, raio: 0.12, d: 1.9, t: 0.05 }));
        let I = this.olhos ??= [0, 1, 2, 3].map((V) => new e.Rastro(V < 2 ? "#ff5a1e" : A0.carmesim, V < 2 ? "#ffe2b0" : "#ff8a6a", 22)), B = !!this.jardim || D;
        I.forEach((V, G) => {
          let H = null;
          B && (H = de(), L.elmo(G, H), H = [H, H.clone().add(de(0, G < 2 ? 0.035 : 0.07, 0))]), V.passo(H);
        });
      }
      if (T.impeto && L.raiz.visible && !this.morto && e.fossiliza(L, L.pressao / 3, m), T.infecta && L.raiz.visible && !this.morto && (e.clinica(L, m, L.pressao / 3), LB.test(h?.membro) && h.acerto && v > h.acerto[0] - 0.05 && v < h.acerto[1] + 0.03 && e.garras(L, lt(this.dir))), T.capacitor && L.raiz.visible && !this.morto && (e.bobinas(L, L.pressao, m), h?.faisca && h.acerto && v >= h.acerto[0] && v < h.acerto[0] + 0.05 && (L.membro(f(h), c, l), e.arcoDaBobina(c, l.clone().addScaledVector(lt(this.dir), 0.35), { larg: 0.045, dur: 0.14, torto: 0.16 }))), T.pavor && e.espanta(this, m, h, v, o.vitrine), T.peso && L.raiz.visible && e.juiz(this, m, o.vitrine), T.frenesi && L.raiz.visible && !this.morto && Math.random() < 0.03 + 0.3 * (this.frenesi / T.frenesi.max) ** 2 && e.eter(L, this.faminto), T.condutor && L.raiz.visible && !this.morto) {
        let U = L.pressao / T.condutor.max, I = this.acao === "gesto_propria" ? 0.6 : 0;
        Math.random() < (0.05 + 0.4 * U * U + I) * m * 60 * (U || I ? 1 : 0) && e.faisca(L, T.brilho, U), b === "vitoria" && v > 0.36 && !this.raiou ? (this.raiou = true, L.osso("RightHand", c), t("trovao"), e.raioDoCeu(c.clone(), T.brilho), s(0.2)) : b !== "vitoria" && (this.raiou = false), h?.faisca && h.acerto && v >= h.acerto[0] && v < h.acerto[0] + 0.05 && (L.membro(f(h), c, l), e.raio(c, l.clone().addScaledVector(lt(this.dir), 0.35), { cores: T.brilho, larg: 0.05, dur: 0.14, torto: 0.16 }), e.estilhaca(l, 3, T.brilho, { f: 4, g: 2, t: 0.09, d: 0.3, alonga: 1.8 }));
      }
      if (T.calor && L.raiz.visible && !this.morto && (e.arde(L, q ? 1 : this.calor / 100, m), this.tNova > 0 && e.incendeia(L, m), h?.jorra === "rastro" && v > h.acerto[0] - 0.08 && v < h.acerto[1] + 0.06 && e.roda(L), b === "vitoria" && v > 0.36 && e.ofereceFogo(L, v < 1.3 ? 1 : 0.35)), T.brasaLatente) {
        let U = this.cena || this.colapso || q && v < h.acerto[1] ? 1 : this.defende ? 0.8 : this.agarrado ? 0 : 0.1 * this.zonas.length;
        if (L.halo += (U - L.halo) * Ga(U > L.halo ? 12 : 3, m), L.raiz.visible && !this.morto) {
          if (e.eclipsa(L, this.cena ? 1 : L.pressao / 3, m), h?.corrente && ai.test(b) && !this.enlacou && v > h.acerto[0] - 0.16) {
            this.enlacou = true, t("corrente", this, { forca: 0.6, tom: 0.95 });
            let I = L.vez, B = h.acerto[0], V = h.acerto[1], G = B - 0.12;
            for (let H of h.membro === "Ambos" ? ["Left", "Right"] : [h.membro]) e.correnteViva(L, H, h.corrente, V - G + 0.16, (N) => la(N / 0.1) * (1 - la((N - (V - G) - 0.02) / 0.14)), () => L.vez === I && !this.travado);
          } else (!h?.corrente || v < 0.05) && (this.enlacou = false);
          if (h?.membro && h.acerto && v > h.acerto[0] - 0.1 && v < h.acerto[1] + 0.03 && !q) for (let I of h.membro === "Ambos" ? ["LeftHand", "RightHand"] : [h.membro === "Pe" ? h.lado + "Foot" : h.membro === "Joelho" ? h.lado + "Leg" : /Left|Right/.test(h.membro) ? h.membro + "Hand" : "RightHand"]) e.riscoDeRuna(L, I, h.forte);
        }
      }
      if (L.terno && L.raiz.visible && !this.morto) {
        let U = h?.fuma || L.acao?.fuma, [I, B] = U || [], V = h?.laco && v > h.laco[1] ? h.laco[0] + (v - h.laco[0]) % (h.laco[1] - h.laco[0]) : v, G = I && V > I[0] && V < I[1] ? Math.sin((V - I[0]) / (I[1] - I[0]) * Math.PI) : 0;
        e.fuma(L, m, G), B && V > B[0] && V < B[1] && e.sopra(L, m, 1 - 0.4 * (V - B[0]) / (B[1] - B[0])), e.fragmenta(L, m, q || this.cena ? 1 : h?.ambar ? 0.7 : S > 3 ? 0.35 : 0.08);
        {
          let H = this.rival?.intimidado || 0;
          (H > 0 || q) && e.lentes(L, 0.05 + 0.03 * Math.max(0, H - 3));
        }
        this.tBafo = (this.tBafo ?? 2) - m, this.tBafo <= 0 && (this.tBafo = 2.6 + Math.random() * 2, !b && this.foco && e.baforada(L, 0.55));
      }
      T.troca && L.raiz.visible && !this.morto && e.manto(L, m, T.brilho, this.defende ? 1 : q ? 0.4 : this.tTroca > 0 ? 0.7 : S > 3 ? 0.4 : 0);
      let w = L.fase < Math.PI ? 0 : 1;
      w !== this.pisou && !T.flutua && (this.pisou = w, this.noChao && S > 0.7 && !this.morto && t("passo", this, { forca: 0.3 + 0.5 * Math.min(1, S / 6), tom: S > 3.4 ? 1.05 : 0.95 }), L.corre > 0.5 && this.noChao && S > 2.5 && this.pisada(w));
      let C = null, z = null, P = h?.antes?.find(([U]) => v > U - 0.07 && v < U + 0.05)?.[1] || (h?.membro && h.acerto && v > h.acerto[0] - 0.07 && v < h.acerto[1] + 0.05 ? h : null);
      if (P && !(q && (T.investida || T.jato))) {
        if (T.calor && !this.morto && h.jorra !== "rastro") for (let B of P.membro === "Ambos" ? ["LeftHand", "RightHand"] : [P.membro === "Pe" ? P.lado + "Foot" : P.membro === "Joelho" ? P.lado + "Leg" : /Left|Right/.test(P.membro) ? P.membro + "Hand" : null]) B && e.arrasta(L, B, h.forte || P.membro === "Pe");
        let U = de(), I = de();
        if (h.lamina && L.fio) {
          let B = P.membro === "Left" ? "Left" : "Right";
          if (L.gume(B, U, I), C = [U, I], P.membro === "Ambos") {
            let V = de(), G = de();
            L.gume("Left", V, G), z = [V, G];
          }
        } else if (L.membro(f(P), U, I), C = [U, I], P.membro === "Ambos") {
          let B = de(), V = de();
          L.membro("Left", B, V), z = [B, V];
        }
      }
      this.rastro.passo(C), this.rastro2.passo(z);
      let F = null;
      (this.tDash > 0 && !T.calor && !T.brasaLatente || this.investe || this.jato) && (L.osso("Head", A), L.osso("Hips", p), p.y -= 0.7, F = [A.clone(), p.clone()]), this.fuga.passo(F), this.protege.passo(this.defende && b === "defesa", m), this.sombra(L.raiz.visible);
    }
    pisada(m) {
      let b = this.b, h = this.nat.estilo;
      if (b.osso((m ? "Right" : "Left") + "ToeBase", c), c.y = 0, h === "titan") {
        e.passadaPesada(c, true), s(0.035);
        return;
      }
      if (h === "geada") {
        e.riscoNoGelo(c, this.v.clone().normalize(), 0.95), e.poDeGelo(c.clone().setY(0.06), 3, { f: 1.4, dir: lt(this.dir).negate(), d: 0.4 }), Math.random() < 0.6 && t("gelo_desliza", this, { forca: 0.6 });
        return;
      }
      if (h === "eclipse") {
        e.poeira(c, 3, 1.8), e.poDeCinza(c.clone().setY(0.08), 2, { f: 0.9, t: 0.08, d: 0.5, raio: 0.12 }), this.zonas.length && e.brasas(c.clone().setY(0.06), 1, { f: 0.6, d: 0.7, t: 0.045 });
        return;
      }
      if (h === "fossil") {
        let v = lt(this.dir).negate(), S = b.quatro > 0.5;
        s(S ? 0.035 : 0), t(S ? "galope" : "passo", this, { forca: S ? 1 : 0.5 }), e.pata(c, v, S), S && (b.osso((m ? "Right" : "Left") + "Hand", c), e.pata(c, v));
      } else h === "peste" ? (e.poeira(c, 2, 1.3), Math.random() < 0.4 && e.fumo(c.clone().setY(0.1), p2, 1, { f: 0.3, r: 0.08, d: 0.5 })) : h === "tempestade" ? (e.poeira(c, 3, 1.8), this.reserva && Math.random() < 0.7 && e.arcoDaBobina(c.clone().setY(0.05), c.clone().add(de(Math.random() - 0.5, 0, Math.random() - 0.5)).setY(0.05), { larg: 0.04, dur: 0.14, chao: true })) : h === "palha" ? (e.palhinha(c.clone().setY(0.1), 2, { f: 1 }), e.poeira(c, 2, 1.4)) : h === "pedra" ? (s(0.035), e.poeira(c, 6, 2.6)) : h === "trovao" ? (e.poeira(c, 4, 2), this.raios && e.raio(c.clone().setY(0.05), c.clone().add(de(Math.random() - 0.5, 0, Math.random() - 0.5).multiplyScalar(1.3)).setY(0.05), { cores: this.nat.brilho, larg: 0.05, dur: 0.16, chao: true })) : h === "chamas" ? (e.brasas(c.clone().setY(0.08), 2, { f: 1.2, raio: 0.1, d: 0.6 }), e.poeira(c, 2, 1.4), this.tNova > 0 && e.chama(c.clone().setY(0.1), 3, { f: 0.9, t: 0.2, d: 0.6 })) : h === "vapor" ? e.escapa(b, 1, 0.25 + this.pressao / 3) : h === "areia" ? (e.graos(c.clone().setY(0.06), 5, { f: 1.6, cima: 0.8, d: 0.55 }), e.poeira(c, 2, 1.4)) : h === "tempo" ? (s(0.03), e.poeira(c, 5, 2.2), e.quadros(c.clone().setY(0.08), 2, { f: 1.4, g: 1.5, t: 0.05, d: 0.6 })) : h === "sombra" ? (e.nevoa(c.clone().setY(0.1), 2, { f: 0.8, r: 0.16, d: 0.5 }), this.postura === 2 && e.poeira(c, 3, 1.8)) : h === "flor" ? e.petalas(c.clone().setY(0.12), 1, { f: 1.2, raio: 0.1, d: 1.1, t: 0.05 }) : h === "lamina" && this.navalha ? e.pegada(c, lt(Math.atan2(this.v.x, this.v.z))) : e.poeira(c, 2, 1.4);
    }
  }
  let d = (g) => g.nat.brasaLatente, f = (g) => g.membro === "Pe" ? g.lado + "Pe" : g.membro === "Joelho" ? g.lado + "Joelho" : g.membro === "Ambos" ? "Right" : g.membro, x = (g, m) => {
    let b = lt(m);
    return g.x * b.z - g.z * b.x;
  }, M = { tigre(g, m) {
    let c = g.tigre.cores;
    m > g.marcos * 0.3 + 0.03 && g.marcos < 3 && (g.marcos++, e.fantasma(g.b, [c[0], c[1]], 0.26, 0.42)), m < 0.7 && e.estilhaca(g.p.clone().setY(g.p.y + 0.7), 2, c, { f: 1.4, g: -1, t: 0.08, d: 0.35, raio: 0.5 });
  }, arrasta(g) {
    g.noChao && e.sulco(g.b);
  }, desliza(g) {
    e.goteja(g.p.clone().setY(0.4), 1);
  }, sombras(g, m) {
    m > g.marcos * 0.4 + 0.05 && g.marcos < 2 && (g.marcos++, e.fantasma(g.b));
  }, vapor(g, m) {
    m < 0.7 && e.voo(g);
  }, petalas(g, m) {
    e.petalas(g.p.clone().setY(g.p.y + 0.9), 3, { f: 1.6, raio: 0.45, dir: g.dirDash.clone().negate(), firme: 0.4 }), m > g.marcos * 0.4 + 0.05 && g.marcos < 2 && (g.marcos++, e.fantasma(g.b, [A0.carmesim, "#f3e4e0"], 0.3, 0.4));
  }, raio(g, m) {
    e.risca(g.b, g.nat.brilho, m < 0.7 ? 1 : 0), m > g.marcos * 0.3 + 0.03 && g.marcos < 3 && (g.marcos++, e.fantasma(g.b, [A0.negro, g.nat.brilho[0]], 0.28, 0.5));
  }, veu(g, m) {
    let b = m > 0.1 && m < 0.6;
    g.b.raiz.visible = !b, e.nevoa(g.p.clone().setY(g.p.y + 0.8), 3, { f: 1.1, r: 0.34, d: 0.42, raio: 0.5, dir: g.dirDash.clone().negate() }), !b && g.marcos < 1 && m >= 0.6 && (g.marcos = 1, e.refazSombra(g.b, g.nat.brilho));
  }, espectro(g, m) {
    e.fumoDeEter(g.p.clone().setY(g.p.y + 0.55), g.dirDash.clone().negate(), 2), m > g.marcos * 0.4 + 0.05 && g.marcos < 2 && (g.marcos++, e.espectro(g.b));
  }, fumaca(g, m) {
    m < 0.75 && e.borra(g.b, g.dirDash, 1), m > g.marcos * 0.3 + 0.03 && g.marcos < 3 && (g.marcos++, e.fantasma(g.b, ["#a29cae", "#ffb23a"], 0.34, 0.5));
  }, vazio(g, m) {
    g.noChao && m < 0.7 && Math.random() < 0.5 && e.poeira(g.p, 1, 0.8), m > g.marcos * 0.34 + 0.05 && g.marcos < 2 && (g.marcos++, e.vultoDoVazio(g.b));
  }, areia(g, m) {
    e.desliza(g.b, g.p, g.dirDash, m), m > g.marcos * 0.32 + 0.04 && g.marcos < 2 && (g.marcos++, e.vultoDeAreia(g.b));
  }, cinzas(g, m) {
    let b = m > 0.04 && m < 0.6;
    g.b.raiz.visible = !b, b ? e.fuligem(g.p, g.dirDash) : m >= 0.6 && g.marcos < 1 && (g.marcos = 1, t("chama", g), e.refazFogo(g.b), g.b.ourica = 1.4);
  } };
  M.cinza = (g, m) => {
    g.marcos || (g.marcos = 1, g.poeZona(g.deEsquiva.clone(), g.nat.brasaLatente.esquiva)), m < 0.85 && e.passoDeCinza(g.p, g.dirDash), m > (g.marcos - 1) * 0.3 + 0.06 && g.marcos < 4 && (g.marcos++, e.fantasma(g.b, ["#241c20", "#4a3a3c"], 0.32, 0.6));
  }, M.galope = (g, m) => {
    g.noChao && m < 0.85 && e.disparada(g.b, g.dirDash.clone().negate()), m > g.marcos * 0.3 + 0.05 && g.marcos < 3 && (g.marcos++, g.marcos > 1 && t("galope", g, { forca: 0.7 }));
  }, M.bico = (g, m) => {
    let b = m > 0.1 && m < 0.55;
    g.b.raiz.visible = !b, e.bico(g.p, g.dirDash.clone().negate(), b ? 3 : 1), !b && m >= 0.55 && g.marcos < 1 && (g.marcos = 1, e.refazBico(g.b));
  }, M.arco = (g, m) => {
    e.corre(g.b, 0), m > g.marcos * 0.32 + 0.03 && g.marcos < 3 && (g.marcos++, e.fantasma(g.b, [g.nat.brilho[0], e.tonsAgora().par], 0.26, 0.45));
  }, M.palha = (g, m) => {
    let b = m > 0.05 && m < 0.6;
    g.b.raiz.visible = !b, b ? e.ventania(g.p, g.dirDash) : m >= 0.6 && g.marcos < 1 && (g.marcos = 1, t("palha", g, { tom: 1.15 }), e.refazPalha(g.b), g.b.ourica = 1.2);
  }, M.patina = (g, m) => {
    if (g.noChao && m > g.marcos * 0.2 + 0.02 && g.marcos < 4) {
      let b = g.marcos % 2 ? 0.13 : -0.13;
      g.marcos++, e.riscoNoGelo(g.p.clone().add(de(g.dirDash.z * b, 0, -g.dirDash.x * b)), g.dirDash, 1.3), g.marcos === 2 && e.fantasma(g.b, ["#3b7fb0", "#dff6fd"], 0.24, 0.42);
    }
    m < 0.8 && e.nevoaFria(g.p.clone().setY(g.p.y + 0.25), g.dirDash.clone().negate(), 1, { f: 1.4, r: 0.17, raio: 0.3, d: 0.6 });
  };
  let R = { eclipseFelino(g) {
    g.tigre.comecaEclipse();
  }, galope(g) {
    t("galope", g), e.poeira(g.p, 16, 4), g.b.gesto("rosna");
  }, patina(g) {
    t("gelo_desliza", g), e.poDeGelo(g.p.clone().setY(0.1), 10, { f: 4, dir: g.dirDash.clone().negate(), alonga: 1.4 });
  }, geada(g) {
    t("gelo_racha", g);
    for (let m of [2, 6, 10, 14]) g.depois(m, () => {
      if (g.acao === "habilidade") {
        let b = g.b.osso("RightHand", de());
        e.nevoaFria(b, p2, 2, { f: 0.7, r: 0.14, raio: 0.12 }), e.cacosDeGelo(b, 2, { f: 1.6, g: -2, t: 0.06, d: 0.35, raio: 0.3 });
      }
    });
  }, bico(g) {
    t("nevoaBico", g), e.bico(g.p, g.dirDash.clone().negate(), 8);
  }, arco(g) {
    t("estala"), e.arcoDaBobina(g.p.clone().setY(0.1), g.p.clone().setY(1.6), { larg: 0.06, dur: 0.2, ramos: 1 });
  }, jurassica(g) {
    t("rugeEra", g), e.poeira(g.p, 18, 4), e.impeto(g.b, g.impeto, false), g.b.gesto("rosna");
  }, colapso(g) {
    t("sol", g), e.solDoColapso(g, () => {
      let m = g.b.acoes.habilidade, b = g.b.tAcao;
      return g.acao !== "habilidade" || g.estourou || g.colapso ? -1 : Vt(b / m.acerto[0], 0, 1);
    }), g.estourou = false;
  }, destila(g) {
    t("frascoSaca", g), e.fumo(g.b.osso("LeftFrasco", de()), p2, 4, { f: 0.5, r: 0.1, d: 0.6 });
  }, curto(g) {
    let m = g.nat.curto;
    t("zumbe"), e.escorva(g.b, g.reserva), g.depois(m.gasta, () => {
      if (g.acao !== "habilidade" || g.travado) return;
      g.encara(12);
      let b = g.reserva;
      g.reserva = 0, g.curto = { t: 0, n: b, dir: lt(g.dir), bateu: false }, g.b.raiz.rotation.y = g.dir, t("investida"), t("estala"), e.escorva(g.b, b), e.poeira(g.p, 10, 4), e.anel(g.p, e.tonsAgora().e, 0.4, 1.8 + 0.3 * b, 0.35, { chao: true });
    });
  }, palha(g) {
    t("palha", g), e.desfazPalha(g.b);
  }, colheita(g) {
    t("brasaSobe", g), e.ergueBrasa(g, g.golpe.acerto[0]);
  }, ruptura(g) {
    let m = g.rival, b = g.golpe, h = g.sela_ = { k: 0, fechou: false, errou: false, fim: false };
    t("correnteDesce", g), e.olhoDoVazio(g.b, 1.1, 0.25), !(!m || m.fora || m.morto) && e.correnteDoTeto(() => m.fora ? null : m.b.osso("Head", de()), () => (h.fechou || (h.k = g.acao === "habilidade" ? Vt(g.b.tAcao / b.acerto[0], 0, 1) : h.k, g.acao !== "habilidade" && (h.errou = true)), h));
  }, vazio(g) {
    e.vultoDoVazio(g.b);
  }, volta(g) {
    t("tique", g), g.invuln = Math.max(g.invuln, 0.12), e.baforada(g.b, 1), g.b.gesto("aba"), g.depois(6, () => {
      g.acao === "habilidade" && t("tique", g);
    });
  }, fumaca(g) {
    t("nevoa", g), e.baforada(g.b, 0.9), e.quadros(g.p.clone().setY(1.1), 10, { f: 3.4, g: 1, t: 0.08, d: 0.7, raio: 0.5 });
  }, areia(g) {
    t("areia", g), e.viraAreia(g.b, g.dirDash);
  }, julgamento(g) {
    t("coro", g), e.invoca(g.b, g.golpe.acerto[0]);
  }, canhao(g) {
    t("sol", g), g.b.ourica = 1.4, e.solNasce(g, g.golpe.acerto[0]);
  }, cinzas(g) {
    t("cinzas", g), e.desfazCinzas(g.b);
  }, convoca(g) {
    t("convoca", g), g.b.carga = 1.1;
  }, arsenal(g) {
    t("nevoa"), e.juntaSombra(g.b, g.golpe.acerto[0], g.nat.brilho);
  }, veu(g) {
    t("nevoa"), e.desfaz(g.b, g.nat.brilho);
  }, trovoada(g) {
    t("zumbe"), e.carregaTrovao(g, g.golpe.acerto[0], g.nat.brilho);
  }, raio(g) {
    t("estala"), g.b.osso("Spine2", c), e.estilhaca(c, 12, g.nat.brilho, { f: 6, g: 0, t: 0.13, d: 0.3, dir: g.dirDash.clone().negate(), alonga: 2.6, raio: 0.4 });
  }, jardim(g) {
    t("coro"), e.tempestade(g, g.nat.jardim, g.golpe.acerto[0]);
  }, cacada(g) {
    t("leao"), e.reuneOuro(g.b, g.golpe.acerto[0]);
  }, impacto(g, m) {
    e.levita(g, m.acerto[0]);
  }, laje(g, m) {
    e.levita(g, m.acerto[0] * 0.9);
  }, retorno(g) {
    let m = g.distancia() - g.folga;
    g.encara(99), g.b.raiz.rotation.y = g.dir - 0.9, m < 7 && g.emp.add(lt(g.dir).multiplyScalar(Math.max(0, m - 1.5) * 8));
  }, execucao(g) {
    let m = g.rival, b = g.distancia();
    g.encara(99);
    let h = lt(g.dir), v = m && !m.morto && b < 6 ? m.p.clone().addScaledVector(h, -(0.95 + g.folga)).setY(0) : g.p.clone().addScaledVector(h, 2.6);
    g.salto = { de: g.p.clone(), ate: v }, g.emp.set(0, 0, 0);
  }, bote(g) {
    g.b.gesto("rosna"), e.reune(g.b, g.golpe.acerto[0]);
  }, fenda(g) {
    g.bote = { t: 0, fase: 1, y0: g.p.y }, g.noChao = false, g.encara(99), e.espectro(g.b), t("esquiva");
  }, dreno(g) {
    g.bote = { t: 0, fase: 2, y0: g.p.y }, g.noChao = g.p.y <= 0, g.encara(99), e.reune(g.b, g.golpe.acerto[0]);
  }, mergulho(g) {
    let m = g.jato, b = g.rival, h = lt(g.dir), v = g.p.clone(), S = v.clone().addScaledVector(m.dir, 0.8);
    b && !b.morto && g.distancia() < 3.4 && S.copy(b.p).addScaledVector(h, -0.8 * (g.nat.raio + b.nat.raio) * 0.6), g.jato = { t: 0, mergulho: true, y0: v.y, de: v, ate: S, dir: m.dir }, g.noChao = false, t("vapor");
  }, vapor(g) {
    let m = de(), b = de(), h = g.dirDash.clone().negate();
    for (let v of g.b.bocas) g.b.boca(v, m, b), e.sopro(m, b.lerp(h, 0.7).normalize(), 6);
    t("vapor");
  } };
  M.fase = (g, m) => {
    let b = g.codigo;
    g.marcos < 1 && (g.marcos = 1, b.some(g.duraDash * 0.6), b.tFase = g.duraDash + 0.25), m < 0.62 ? e.fiapos(g.p.clone().setY(g.p.y + 0.4 + 1.1 * Math.random()), 2, { f: 0.9, r: 0.26, d: 0.5, raio: 0.3, dir: g.dirDash.clone().negate(), abre: 0.5, atrito: 2.4 }) : g.marcos < 2 && (g.marcos = 2, e.voltaDaFase(g.b), t("fase_volta", g, { forca: 0.7 }));
  }, M.tranco = (g, m) => {
    g.noChao && m < 0.7 && (e.sulco(g.b), Math.random() < 0.5 && e.passadaPesada(g.p, false));
  }, R.travessia = (g) => {
    t("fase_some", g);
    for (let m of [2, 5, 8, 11, 14]) g.depois(m, () => {
      if (g.acao !== "habilidade" || !g.nat.fase) return;
      let b = g.b.osso("LeftForeArm", de()), h = g.b.osso("LeftHand", de());
      for (let v = 0; v < 3; v++) e.chama(b.clone().lerp(h, v / 2), 1, { f: 1.6, dir: p2, abre: 0.4, t: 0.11 + 8e-3 * m, d: 0.32, raio: 0.06 });
      e.fiapos(g.p.clone().setY(0.8), 3, { f: 2.2, r: 0.2, d: 0.35, raio: 0.7, dir: p2, abre: 0.6, curva: 6 });
    });
  }, R.tranco = (g) => {
    t("pisao", g, { forca: 0.5 }), e.passadaPesada(g.p, true), s(0.13);
  }, R.sismo = (g) => {
    t("servo", g);
    for (let m of [4, 8, 12, 16, 20]) g.depois(m, () => {
      g.acao === "habilidade" && g.nat.blindagem && (e.centelhas(g.b.osso("LeftHand", de()), 4, g.codigo.cores, { f: 2.4, t: 0.08, d: 0.35, g: -1, raio: 0.25 }), g.b.acender(g.b.visual.energia, 0.4 + m * 0.04));
    });
  };
  let _ = hz({ cena: a46, fx: e, som: t, jogo: o, treme: s, para: i });
  Object.assign(R, _.inicios), Object.assign(M, _.passos);
  let E = { eclipseFelino(g) {
    g.tigre.lancaOnda();
  }, transforma(g) {
    g.codigo.vire();
  }, geada(g, m) {
    g.codigo.lanca(m);
  }, sismo(g, m) {
    g.codigo.sismo(m);
  }, pulsoCodigo(g,m){codigoFx.attack(g.codigo,m)}, enxame(g,m){g.buf.launch()},travessia(g, m) {
    g.codigo.travessia(m);
  }, colheita(g, m) {
    let b = g.nat.colhe, h = g.rival, v = lt(g.dir), S = g.p.clone().setY(0), L = Vt(g.distancia(), 1.6, b.raio + 1.7), T = () => h && !h.fora && !h.morto, q = S.clone().addScaledVector(v, L), D = false;
    t("chama", g), s(0.1), g.gato?.colhe(g, L, b.dura, (w, C) => {
      if (e.ceifaFogo(w, C), D || !T() || h.p.y > 1.3 || Math.hypot(w.x - h.p.x, w.z - h.p.z) > h.nat.raio + 0.7) return;
      let z = h.p.clone().sub(S).setY(0).normalize();
      D = h.ferir(m.dano * b.passada, z, false, h.p.clone().add(de(0, 0.7, 0)).addScaledVector(z, -0.35), false, { hs: 4, resto: 40, mais: 6, menos: -4, empurra: 0.4, recuo: 0.6, alvo: "perna", estilo: "palha" }) === "acertou" || !(h.invuln > 0), D && h.tDano > 0 && g.conectou({});
    }), e.sulcoColheita(g,S,q), g.depois(b.espera, () => {
      if (g.morto) return;
      let w = h?.pavor || 0, C = w / g.nat.pavor.max;
      if (t("explosao", g, { forca: 0.9 + 0.2 * C, tom: 0.92 }), t("subgrave"), s(0.24 + 0.06 * C), i(4), e.colheita(S, g.dir, L, b.estouro, C), !T() || h.p.y > 2.6) return;
      let z = h.p.clone().sub(S).setY(0);
      if (Math.min(h.p.clone().sub(q).setY(0).length(), Math.abs(z.length() - L) + (z.normalize().dot(v) < 0.25 ? 9 : 0.4)) > b.estouro * 0.6 + h.nat.raio * 0.5) return;
      h.ferir(m.dano * (1 - b.passada) * (1 + b.porPavor * w), z, true, h.p.clone().add(de(0, 1, 0)).addScaledVector(z, -0.4), false, { hs: 7, resto: 24, mais: 10, menos: -6, final: true, junto: D, derruba: false, estilo: "palha", alvo: "peito", ...w && { tonteia: b.tonto + b.maisTonto * w, renova: true }, empurra: b.empurra + b.maisEmpurra * w }) === "acertou" && (h.pavor = 0, h.incendeia(g.nat.pavor.fogo), g.ligou = true);
    });
  }, colapso(g) {
    let m = g.nat.colapso;
    g.encara(14);
    let b = g.p.clone().addScaledVector(lt(g.dir), m.frente).setY(0), h = (o.raio || Jo) - 0.4, v = Math.hypot(b.x, b.z);
    v > h && b.multiplyScalar(h / v), g.colapso = { t: 0, zs: [...g.zonas], alvo: b, sol: b.clone().setY(m.alto), caiu: false }, g.colapso.de = g.colapso.zs.map((S) => S.p.clone()), t("colapsoPuxa", g), t("subgrave"), s(0.14), e.solQuePuxa(g, () => g.colapso);
    for (let S of g.colapso.zs) S.t = 0.4;
  }, jurassica(g) {
    g.encara(14);
    let m = lt(g.dir);
    g.investe = { t: 0, dir: m, alvo: null }, t("investida"), t("galope", g), t("pedra"), e.pancada(g.p.clone().addScaledVector(m, 0.6), 1.7, "fossil"), e.manada(g), s(0.16);
  }, destila(g) {
    let m = g.nat.destila, b = g.rival, h = b && !b.fora && !b.morto, v = lt(g.dir), S = h ? g.distancia() : m.alcance;
    g.encara(14);
    let L = g.b.osso("RightHand", de()), T = g.p.clone().addScaledVector(v, m.alcance).setY(1.2), q = h && S <= m.alcance + 0.4, D = g.consulta = { t: 0, monta: m.monta, ritmo: m.ritmo, chega: m.voo + m.porMetro * Math.min(S, m.alcance), n: m.seringas + (h ? b.infeccao : 0), cravou: 0, tCrava: [], pego: false, estourou: false, largou: false, segue: q };
    t("frasco", g), t("corvos", g), t("chiado", g), s(0.12), i(2), e.esmagaFrasco(L, v), e.consulta(D, L, () => q && !b.fora ? b.b.osso("Spine2", de()) : T.clone(), v, () => g.consulta === D);
  }, curto() {
  }, raizes(g, m) {
    let b = g.nat.raizes, h = g.rival, v = lt(g.dir), S = g.b.visual.energia, L = () => h && !h.fora && !h.morto, T = L() ? Vt(g.distancia(), 1.2, b.alcance) : 4.5, q = g.p.clone().addScaledVector(v, 0.55).setY(0), D = g.p.clone().addScaledVector(v, T).setY(0), w = 0.07 + T * 0.026, C = g.aneis >= g.nat.aneis.max, z = false;
    t("pedra", g), t("madeira", g), t("raiz", g), s(0.2), e.racha(q, 1.3, S), e.poeira(q, 14, 4), e.lascasDeCarvalho(q.clone().setY(0.15), 8), e.anel(q, S, 0.3, 2.2, 0.4, { chao: true, fino: true }), e.raizesCorrem(q, D, w, b.prende - w + 0.25, S);
    let P = () => g.volta || g.acao === "habilidade" && !g.morto, F = (U, I) => L() && Math.hypot(h.p.x - U.x, h.p.z - U.z) < I;
    g.depois(w * 60, () => {
      if (!P() || !F(D, b.erra) || h.p.y > 0.7) return;
      if (h.invuln > 0) {
        h.tEsquiva > 0 && h.escapou();
        return;
      }
      let U = h.ferir(m.dano * b.primeiro, v, false, h.p.clone().add(de(0, 0.6, 0)).addScaledVector(v, -0.35), false, { hs: 4, resto: (b.prende - w) * 60 + 6, mais: 6, menos: 2, empurra: 0, recuo: 0.4, alvo: "perna", estilo: "fogo" });
      D.copy(h.p).setY(0), U === "acertou" && (z = true, g.conectou({}, true), h.preso = Math.max(h.preso, b.prende - w + 0.05), t("raiz", g), e.raizesPrendem(() => h.p, b.prende - w + 0.04, () => L() && h.p.y < 0.5, S));
    }), g.depois(b.prende * 60, () => {
      P() && (t("madeira", g), t("forte"), t("pedra", g), t("subgrave"), s(0.36), i(z ? 5 : 2), e.punhoDeCarvalho(D, v, S, C ? 1 : 0), !(!F(D, 1.25) || h.p.y > 1.9 || h.invuln > 0) && (h.preso = 0, h.ferir(m.dano * (1 - b.primeiro), v, true, h.p.clone().add(de(0, 0.9, 0)).addScaledVector(v, -0.3), false, { hs: m.hs, resto: 24, mais: 6, menos: m.menos, junto: z, final: true, lanca: b.lanca, malabares: 2, empurra: 3.4, alvo: "cabeca", estilo: "fogo" }) === "acertou" && g.conectou({ forte: true, florada: true })));
    });
  }, impacto(g) {
    let m = lt(g.dir), b = g.nat.cone, h = g.p.clone(), v = h.clone().addScaledVector(m, 1.05);
    e.cratera(v, 1.7), t("terremoto"), s(0.24), i(3), e.clarao(v.clone().setY(0.35), A0.forte, 1.5), e.anel(v, A0.forte, 0.3, 2.2, 0.45, { chao: true }), e.poeira(v, 22, 5), e.terremoto(v, m, b, (S) => {
      let L = g.rival;
      if (!L || L.fora || L.morto) return true;
      let T = L.p.clone().sub(h).setY(0), q = T.length();
      return S + 1.05 < q - L.nat.raio ? S >= b.alcance : (T.normalize(), Math.acos(Vt(T.dot(m), -1, 1)) < b.abertura + Math.atan2(L.nat.raio * 0.6, Math.max(q, 0.5)) && L.p.y < 0.7 && L.ferir(g.kit.H[0].dano, T, true, L.p.clone().add(de(0, 0.9, 0)), false, { hs: 8, lanca: b.lanca, malabares: 4, empurra: b.empurra * (1.25 - 0.5 * Math.min(1, q / b.alcance)) }) === "acertou" && g.conectou(), true);
    });
  }, laje(g, m) {
    let b = lt(g.dir), h = g.p.clone().addScaledVector(b, 0.9).setY(0);
    e.cratera(h, 1.3), t("terremoto"), s(0.24), e.laje(h, b, 6.2, (v) => {
      let S = g.rival;
      if (!S || S.fora || S.morto) return true;
      let L = S.p.clone().sub(h).setY(0), T = L.dot(b), q = Math.abs(L.x * b.z - L.z * b.x);
      if (T > v + 0.7 || T < -0.9) return false;
      if (q > 1.1 + S.nat.raio || S.p.y > 3.2) return true;
      let D = S.ferir(m.dano, b, true, S.p.clone().add(de(0, 1, 0)), false, { hs: 8, lanca: 6.6, malabares: 3, empurra: 11 });
      return D === "acertou" && g.conectou(), D ? "bateu" : true;
    });
  }, lodo(g, m) {
    let { varredura: b, poca: h } = g.nat, v = lt(g.dir), S = g.p.clone().addScaledVector(v, h.dist).setY(0), L = g.rival;
    if (t("lodo"), s(0.16), e.lodacal(g.p, v), e.anel(S, A0.acido, 0.3, h.raio * 1.25, 0.45, { chao: true }), e.poca(S, h, g), !L || L.fora || L.morto || L.p.y > 0.9) return;
    let T = L.p.clone().sub(g.p).setY(0), q = T.length();
    T.normalize(), q < b.alcance + g.folga && Math.acos(Vt(T.dot(v), -1, 1)) < b.abertura && L.ferir(m.dano, T, false, L.p.clone().add(de(0, 0.9, 0)).addScaledVector(T, -0.35), false, { hs: 4, resto: 36, mais: 6 }) === "acertou" && g.conectou();
  }, agulhas(g, m) {
    let b = g.rival, h = lt(g.dir), v = g.p.clone().addScaledVector(h, 6).setY(0.2);
    t("agulha");
    for (let S = 0; S < 3; S++) g.depois(S * 3, () => {
      g.b.osso("Spine2", c);
      let L = c.clone().addScaledVector(h, -0.35).add(de((S - 1) * 0.25 * h.z, 0.35, -(S - 1) * 0.25 * h.x));
      e.goteja(L, 4), t("agulha"), e.agulha(L, () => b && !b.morto && !b.fora && g.distancia() < 9 ? b.p.clone().add(de(0, 1.2, 0)) : v, 0.34, S, (T) => {
        if (!b || b.morto || b.fora || Math.hypot(b.p.x - T.x, b.p.z - T.z) > 1.1 + b.nat.raio * 0.4 || Math.abs(b.p.y + 1.2 - T.y) > 1.6) {
          e.goteja(T, 6);
          return;
        }
        let q = e.pocas.find((w) => w.dono === g && Math.hypot(w.p.x - b.p.x, w.p.z - b.p.z) < w.raio + 0.25), D = b.p.clone().sub(g.p).setY(0).normalize();
        q && (e.detona(T), t("ruptura")), b.ferir(m.dano * (q ? 1.4 : 1), D, false, T.clone(), false, { hs: q ? 5 : 3, resto: 26, mais: 6, empurra: 1.2 }) === "acertou" && (g.conectou(), g.etapa === 1 && !g.travado && (g.tCadeia = 0.9));
      });
    });
  }, coluna(g, m) {
    let b = g.rival, h = (b && !b.morto && g.distancia() < 9 ? b.p.clone() : g.p.clone().addScaledVector(lt(g.dir), 3)).setY(0);
    t("lodo"), e.coluna(h, 6 * Xa, () => {
      t("coluna"), s(0.3), !(!b || b.morto || b.fora || Math.hypot(b.p.x - h.x, b.p.z - h.z) > 1.25 + b.nat.raio * 0.5 || b.p.y > 2.4) && b.ferir(m.dano, b.p.clone().sub(g.p).setY(0).normalize(), true, h.clone().setY(1), false, { hs: 7, lanca: 9.4, malabares: 4, empurra: 1.5 }) === "acertou" && g.conectou();
    });
  }, investida(g) {
    let m = lt(g.dir);
    g.investe = { t: 0, dir: m, alvo: null }, t("investida"), e.anel(g.p, g.nat.brilho?.[0] || A0.energia, 0.4, 2, 0.4, { chao: true }), e.poeira(g.p, 16, 4.5), e.proa(g, g.nat.brilho);
  }, desaba(g, m) {
    let b = lt(g.dir), h = g.p.clone().addScaledVector(b, 0.7).setY(0), v = g.nat.desaba;
    t("terremoto"), t("forte"), s(0.3), i(4), e.cratera(h, 2.2), e.clarao(h.clone().setY(0.4), A0.forte, 1.9), e.anel(h, A0.forte, 0.4, v.alcance, 0.45, { chao: true }), e.poeira(h, 30, 7), e.terremoto(h, b, { alcance: v.alcance, abertura: Math.PI }, (S) => {
      let L = g.rival;
      if (!L || L.fora || L.morto) return true;
      let T = L.p.clone().sub(h).setY(0), q = T.length();
      return q > S + L.nat.raio ? false : (q < 0.2 ? T.copy(b) : T.divideScalar(q), L.p.y < 2.6 && L.ferir(m.dano, T, true, L.p.clone().add(de(0, 0.9, 0)), false, { hs: 9, final: true, derruba: true, empurra: 10, parede: true }) === "acertou" && g.conectou(), true);
    });
  }, veredito(g, m) {
    let b = lt(g.dir), h = g.p.clone().add(de(0, 1.35, 0)).addScaledVector(b, 0.9), v = g.rival, S = g.nat.veredito;
    if (t("pulso"), t("trombada"), s(0.3), i(3), e.muralha(h, b, S.alcance), !v || v.fora || v.morto || v.p.y > 2.4) return;
    let L = v.p.clone().sub(g.p).setY(0), T = L.length();
    L.normalize(), !(T > S.alcance + g.folga || L.dot(b) < 0.2) && (v.ferir(m.dano, L, true, v.p.clone().add(de(0, 1.3, 0)).addScaledVector(L, -0.4), false, { hs: 9, final: true, derruba: true, empurra: 17, parede: true, quebra: g.carregado }) === "acertou" && g.conectou(), g.carregado && g.descarrega());
  }, trovoada(g) {
    g.encara(12), g.trovoada = { t: 0, marco: 0, bateu: false, subiu: false, cheio: false, pegou: null }, t("investida"), e.poeira(g.p, 14, 5), e.anel(g.p, g.nat.brilho[0], 0.4, 2, 0.35, { chao: true });
  }, convoca(g) {
    g.coro.convoca(), t("almaSai", g), s(0.12);
  }, arsenal(g) {
    g.encara(12), g.arsenal = { t: 0, n: 0, marco: 0, pegou: false }, e.poeira(g.p, 8, 3);
  }, cacada(g) {
    g.encara(6), g.caca = { t: 0, n: 0, de: null, fincou: false };
  }, jardim(g) {
    let m = lt(g.dir), b = g.p.clone().addScaledVector(m, 0.7).setY(0);
    g.jardim = { t: 0, n: 0 }, t("pedra"), t("petalas"), s(0.2), e.brotaJardim(b, g.nat.jardim.raio);
  }, finca(g, m) {
    let b = lt(g.dir), h = g.nat.pulso, v = g.rival;
    g.b.haste(c, l);
    let S = c.clone().setY(0);
    if (t("pedra"), t("pulso"), s(0.26), e.finca(S, h.alcance, g.b), !v || v.fora || v.morto || v.p.y > 1.6) return;
    let L = v.p.clone().sub(g.p).setY(0), T = L.length();
    T > h.alcance + g.folga || (T < 0.2 ? L.copy(b) : L.divideScalar(T), v.ferir(m.dano, L, true, v.p.clone().add(de(0, 1, 0)).addScaledVector(L, -0.4), false, { hs: 6, tonteia: (m.saq[2] + h.atordoa) * Xa, renova: true, empurra: 3, quebra: g.carregado }) === "acertou" && g.conectou(), g.carregado && g.descarrega());
  }, pulso(g, m) {
    let b = lt(g.dir), h = g.p.clone().add(de(0, 1.4, 0)).addScaledVector(b, 0.9), v = g.rival, S = g.nat.pulso;
    if (t("pulso"), s(0.24), e.pulso(h, b, S.alcance), !v || v.fora || v.morto || v.p.y > 1.8) return;
    let L = v.p.clone().sub(g.p).setY(0), T = L.length();
    L.normalize(), !(T > S.alcance + g.folga || L.dot(b) < 0.1) && (v.ferir(m.dano, L, true, v.p.clone().add(de(0, 1.3, 0)).addScaledVector(L, -0.4), false, { hs: 6, tonteia: (m.saq[2] + S.atordoa) * Xa, renova: true, empurra: 3, quebra: g.carregado }) === "acertou" && g.conectou(), g.carregado && g.descarrega());
  }, sombra(g, m) {
    let b = g.rival, h = g.distancia(), v = g.nat.vulto;
    g.encara(99), g.vulto = { t: 0, marco: 0, dura: m.acerto[1] - m.acerto[0], dir: lt(g.dir), dist: b && !b.morto && h < v.alcance ? h + 1.35 + g.folga * 0.5 : v.alcance, cortou: false }, t("esquiva"), t("lamina");
  }, retorno(g, m) {
    let b = g.rival, h = lt(g.dir);
    if (!b || b.fora || b.morto || b.p.y > 2) return;
    let v = b.p.clone().sub(g.p).setY(0), S = v.length();
    v.normalize(), !(S > 2.9 + g.folga || v.dot(h) < 0.1) && b.ferir(m.dano, v, true, b.p.clone().add(de(0, 1.4, 0)).addScaledVector(v, -0.3), false, { hs: 4, tonteia: 0.9, renova: true, empurra: 2 }) === "acertou" && g.conectou();
  }, ruptura(g, m) {
    let b = g.rival, h = g.nat.ruptura, v = g.sela_ || {};
    if (g.encara(40), s(0.12), !b || b.fora || b.morto || g.distancia() > h.alcance || b.invuln > 0 || b.sumiu > 0) {
      v.errou = true, b?.tEsquiva > 0 && b.escapou();
      return;
    }
    let S = lt(g.dir), L = b.ferir(m.dano, S, true, b.b.osso("Head", de()).addScaledVector(S, -0.15), false, { hs: 6, resto: 26, mais: 6, menos: -2, derruba: false, empurra: 1.5, recuo: 2, final: true, alvo: "cabeca", estilo: "vazio" });
    if (!L) {
      v.errou = true;
      return;
    }
    if (L === "acertou" && g.conectou({}), b.morto) {
      v.fechou = true, g.depois(20, () => {
        v.fim = true;
      }), t("cadeado", g);
      return;
    }
    v.fechou = true, g.depois(10, () => {
      b.fora || b.morto || (v.girou = true, t("trinco", g), e.clarao(b.b.osso("Head", de()).add(de(0, 0.55, 0)), "#fff0bf", 0.7));
    }), g.depois(44, () => {
      v.fim = true;
    }), t("cadeado", g), t("negacao", g), s(0.24), i(5), o.abalado = b;
    let T = b.b.osso("Head", de());
    e.clarao(T.clone().add(de(0, 0.5, 0)), "#ffc65a", 1.2), e.estilhaca(T.clone().add(de(0, 0.55, 0)), 16, ["#ffc65a", "#ffffff", "#c6cfdb"], { f: 5, g: 8, t: 0.11, d: 0.6, alonga: 1.6, raio: 0.2 }), e.anel(b.p, "#ffc65a", 1.5, 0.4, 0.4, { chao: true, lados: 40, fino: true }), b.sela(), b.b.brilho = 0.8, b.b.sente?.(0, -0.4, 1, "cabeca");
  }, volta(g) {
    let m = g.rival, b = g.nat.volta, h = g.distancia(), v = !!m && !m.fora && !m.morto && !(m.invuln > 0) && !m.volta && h < b.alcance;
    m?.invuln > 0 && m.tEsquiva > 0 && m.escapou(), g.encara(40), g.volta = { t: 0, pego: v, parado: true, longe: h, ang: g.dir, k: m?.defende ? b.guardado : 1, P: e.paraOTempo(g.p, b.alcance) }, t("clique"), t("subgrave"), t("chupa_", g), s(0.12), v && (m.congelado = b.fim + 0.5, m.pedido = null, m.defende = false, m.tDash = 0, m.b.vibra = 0, m.b.corpo.position.x = 0);
  }, canhao(g) {
    g.canhao = { t: 0, n: 0, ate: 4 };
  }, julgamento(g) {
    let m = g.rival, b = g.nat.julga, h = lt(g.dir);
    g.encara(99), g.b.haste(c, l);
    let v = (c.y < l.y ? c : l).clone().setY(0);
    t("pedra"), t("gongo", g), t("terremoto"), s(0.24), i(3), e.pancada(v, 1.9, "areia"), e.balancaDaArena(g, (b.espera + 46) * Xa);
    let S = m && !m.fora && !m.morto ? g.distancia() : 99, L = S > b.alcance, T = L ? g.p.clone().addScaledVector(h, 5) : m.p, q = Math.min(S, 5 + (L ? 0 : 9)) / b.veloz;
    e.correAreia(v, () => T, Math.max(0.1, q)), L || g.depois(Math.max(5, q * 60), () => g.condena());
  }, execucao() {
  }, mergulho() {
  }, bote(g, m) {
    let b = g.nat.bote, h = g.rival, v = g.distancia(), S = h && !h.morto && v < b.alcance + 1.4;
    S && g.encara(99);
    let L = lt(g.dir);
    g.bote = { t: 0, fase: 0, dura: m.acerto[1] - m.acerto[0], dir: L, dist: S ? Vt(v - 0.9 - g.folga * 0.6, 0.4, b.alcance) : b.alcance, pego: 0, y0: 0 }, g.noChao = false, t("bote"), s(0.08), e.anel(g.p, A0.eter, 0.3, 1.8, 0.36, { chao: true }), e.poeira(g.p, 12, 3.6), e.arco(g, { incl: -0.7, de: -1.7, ate: 1.2, raio: 1.9, alto: 1.3 }, true, "eter");
  }, fenda(g, m) {
    let b = g.rival, h = lt(g.dir);
    if (t("chute"), e.fenda(g.b, h), !b || b.fora || b.morto || Math.abs(b.p.y - g.p.y) > 2.2) return;
    let v = b.p.clone().sub(g.p).setY(0), S = v.length();
    v.normalize(), !(S > 2.5 + g.folga || v.dot(h) < 0.1) && b.ferir(m.dano, v, true, b.p.clone().add(de(0, 1.45, 0)).addScaledVector(v, -0.35), false, { hs: m.hs, tonteia: 0.85, renova: true, empurra: 3, menos: m.menos }) === "acertou" && g.conectou(m);
  }, dreno(g, m) {
    let b = g.rival, h = g.nat.dreno;
    if (t("dreno"), s(0.3), i(2), e.dreno(g.p, g.dir, h.raio), !b || b.fora || b.morto || b.p.y > 2.2) return;
    let v = b.p.clone().sub(g.p).setY(0), S = v.length();
    if (S > h.raio + b.nat.raio * 0.5) return;
    S < 0.2 ? v.copy(lt(g.dir)) : v.divideScalar(S);
    let L = b.p.clone().add(de(0, 1.2, 0));
    b.ferir(m.dano, v, true, L, false, { hs: m.hs, derruba: true, empurra: 13, parede: true }) === "acertou" && (g.suga(h.cura, L), g.conectou(m));
  }, jato(g) {
    let m = g.nat.jato, b = g.rival, h = g.distancia(), v = b && !b.morto && h < m.alcance + 1.2 ? Vt(h - 0.75 * (g.nat.raio + b.nat.raio), m.minimo, m.alcance) : m.alcance;
    h < m.alcance + 1.2 && g.encara(99);
    let S = lt(g.dir);
    g.jato = { t: 0, dir: S, dist: h < m.minimo + 0.6 ? Math.max(0.2, h - 1) : v }, g.noChao = false, t("jato"), s(0.16), e.jato(g, S);
  }, alivio(g, m) {
    let b = g.rival, h = g.nat.alivio;
    if (t("jato"), s(0.3), e.alivio(g.p, h.raio), g.sobePressao(), !b || b.fora || b.morto || b.p.y > 3) return;
    let v = b.p.clone().sub(g.p).setY(0), S = v.length();
    S > h.raio + b.nat.raio * 0.5 || (S < 0.2 ? v.copy(lt(g.dir)) : v.divideScalar(S), b.ferir(m.dano, v, true, b.p.clone().add(de(0, 1.1, 0)), false, { hs: 5, empurra: 15, derruba: true, parede: true }) === "acertou" && g.conectou());
  } };
  return u;
}

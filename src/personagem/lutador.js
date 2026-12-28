// Lutador: as regras do combate. Os golpes (quadros, dano, sequências) estão em golpes.js; os números de cada natureza, em naturezas.js.
import { criarNucleo } from './nucleo.js';
import { Codigo } from './codigo.js';
import * as T from 'three';
import { Boneco } from './boneco.js';
import { NATUREZAS } from './naturezas.js';
import { KITS, nomeDe } from './golpes.js';
import { RAIO } from './arena.js';
import { COR } from './efeitos.js';
import { BRASA, donoDoFogo, paleta } from './brasa.js';
import { Aura } from './auras.js';
import { CENAS, remate } from './provocacoes/index.js';
import { CHEGADAS } from './chegadas/index.js';
import { Companheiro } from './companheiro.js';
import { tonsDe } from './trio.js';
import { Coro } from './almas.js';

export const limita = T.MathUtils.clamp, V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
export const dirDe = (a) => V(Math.sin(a), 0, Math.cos(a)), difAng = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b)), amort = (k, dt) => 1 - Math.exp(-k * dt);
export const CUSTO = { esquiva: 16, habilidade: 45 }, GOLPE = /^(soco|chute|forte)_/;
/** A letra de cada botão nos caminhos das sequências. */
export const LETRA = { soco: 'S', chute: 'C', forte: 'F' };
const CARGA = 0.6, SEGURA = 0.35; // golpe forte: segundos até carregar por inteiro; quanto ele ainda espera carregado antes de sair sozinho
/** Dano que cai ao longo da mesma surra: 1º golpe, 2º, 3º… O último valor vale daí em diante. Cada skin pode ter a dela (`escala`, em naturezas.js). */
const ESCALA = [1, 1, 0.85, 0.85, 0.7, 0.7, 0.5];
export const escalaDoCombo = (n, lista = ESCALA) => lista[Math.min(n, lista.length) - 1];
const MURO = 160, FIRMEZA = 26; // dano de bater na borda; dano que gasta um ponto de firmeza da guarda
const Q = 1 / 60, ESPERA = 12 * Q, FOLEGO = 14 * Q; // um quadro; quanto tempo um comando adiantado fica guardado; quanto a sequência espera pelo próximo comando depois que o golpe acaba
/** As três pancadas da Extinção, em segundos do arremesso; e o corpo de quem é rodado pelo pé: tomba `x` radianos em volta dos ombros, e 0 o põe de pé de novo. */
const BATE = [0.98, 1.42, 1.86], endireita = (o, x = 0) => { const r = o.b.raiz.rotation; if (!x && !r.x) return; r.order = 'YXZ'; r.set(x, o.dir, 0); };
const ATAQUE = /^(soco_|chute_|forte_|habilidade|agarrar|arremessar)/, OCUPA = /^(soco|chute|forte|habilidade|trombada|agarrar|arremessar|preso|carregado|atordoado|voo|tombo|vitoria|remate|desliga)/;
const CIMA = new T.Vector3(0, 1, 0), VERDE = new T.Color(COR.acido), RUBRO = new T.Color(COR.carmesim), AZUL = new T.Color(COR.raio), ROXO = new T.Color(COR.eter), LARANJA = new T.Color(BRASA.fogo), CLARAO_FOGO = {}, brasaDe = (l) => { const e = donoDoFogo(l)?.b.visual.energia || BRASA.fogo; return (CLARAO_FOGO[e] ??= new T.Color(e)); }, COMBO = 2;
const TINTAS = { fogo: [COR.golpe, COR.claro], pedra: ['#8a5a40', '#ffb27a'], acido: [COR.lodo, COR.bile], aco: ['#c8702a', '#fff0cf'], lamina: [COR.carmesim, '#ffffff'], flor: [COR.carmesim, '#ffe9e4'], eter: [COR.eter, '#e2fcff'], vapor: ['#d9863a', '#fff2d6'], trovao: [COR.cobalto, '#e2f0ff'], sombra: ['#4a1f96', '#e4d2ff'], chamas: ['#ff5a14', '#ffe08a'], tempo: ['#c9761e', '#ffe6a0'], vazio: ['#5a6070', '#ffffff'], codigo: ['#ff7a1a', '#ffe2a6'], geada: ['#6fbfe4', '#ffffff'], areia: ['#b98a45', '#fff0c8'], palha: ['#ff6a1e', '#ffdc92'], titan: ['#ff7a1a', '#ffe2a6'], fase: ['#ff7a1a', '#ffe2a6'], fossil: ['#ffb428', '#ffedc0'], peste: ['#ff2438', '#ffd0cc'], tempestade: ['#3d90ff', '#e6e2ff'], eclipse: ['#ff6a14', '#ffe08a'] };
/** Golpe dado com as mãos: o que conta para as manoplas do Trovão. */
const GARRA = /Right|Ambos/, FEBRE = new T.Color('#ff2438'), VARIO = /^(fossil|peste|tempestade)$/; // `FEBRE`: o clarão de quem está infectado; `VARIO`: estilos que soltam tudo na cor da energia escolhida
const PUNHO = /^(Left|Right|Ambos)$/;
const TAU_ = Math.PI * 2, passaDe = (a, b, k) => a + (b - a) * k, suave = (x) => { x = limita(x, 0, 1); return x * x * (3 - 2 * x); };

/** `jogo`: { tremor, parada, abalado, treino, heroi }, compartilhado com main.js. */
export function criarLutador({ cena, fx, som, jogo, modelos, gato }) {
  /** Tremor da tela, em pixels: golpe leve não treme; pesado, 2 px por 4 quadros; última habilidade, guarda rompida e borda, 4 px por 8. */
  const treme = (x) => { const [px, q] = x >= 0.27 ? [4, 8] : x >= 0.12 ? [2, 4] : x === 0.035 ? [1, 2] : [0, 0]; if (px && (px >= jogo.tremor || jogo.tTremor <= 0)) { jogo.tremor = px; jogo.tTremor = q * Q; } }, para = (quadros) => { jogo.parada = Math.max(jogo.parada, quadros * Q); }, ta = V(), tb = V(), tc = V(), td = V();
  fx.treme = treme;

  class Lutador {
    constructor(id, visual) { this.corpos = {}; this.pts = 0; this.rastro = new fx.Rastro(COR.golpe, COR.claro); this.rastro2 = new fx.Rastro(COR.golpe, COR.claro); this.fuga = new fx.Rastro(COR.energia, COR.gelo, 12); this.aura = new Aura(cena); this.vira(id, visual); }
    /** Assume uma natureza. Cada corpo é montado na primeira vez e fica guardado. */
    vira(id, visual) {
      const c = this.corpos[id] ??= ((b) => { cena.add(b.raiz); if (b.lanca?.recuo !== undefined && b.sk.lanca?.bainha) b.aoSacar = (sai) => { if (b.raiz.visible && b.pesoLuta > 0.02) som(sai ? 'saca' : 'embainha'); }; if (b.estopa) b.estopa.aoSacar = (sai) => { if (b.raiz.visible) som(sai ? 'sacaArma' : 'guardaArma'); }; if (b.armas) { b.aoDesarmar = () => fx.desarma(b); b.aoArmar = (i) => { if (i) fx.troca(b, i, null, true); }; } const C = NATUREZAS[id].codigo, codigo = C ? new Codigo(this, b, ...['colosso', 'espectro'].map((n, i) => new Boneco(modelos[n], { ...C.pele, energia: b.visual.energia }, NATUREZAS[id].acoes.posturas[2 + i])), C, { fx, som, jogo, treme, para, muro: () => jogo.raio || RAIO }) : null; if (codigo) cena.add(...codigo.outros.map((o) => o.raiz)); return { b, codigo, protege: codigo ? codigo.guardas[0] : fx.defesa(b, NATUREZAS[id].guarda.com), sombra: codigo ? codigo.sombras[0] : fx.sombra(b), gato: NATUREZAS[id].gato ? this.criaGato(b) : null, coro: NATUREZAS[id].convoca ? new Coro(this, b, modelos[id], NATUREZAS[id].acoes, { cena, fx, som, jogo, treme }) : null }; })(new Boneco(modelos[id], visual, NATUREZAS[id].acoes));
      for (const o of Object.values(this.corpos)) { o.b.raiz.visible = false; o.sombra(false); if (o.gato) o.gato.raiz.visible = false; o.coro?.limpa(); o.codigo?.esconde(); }
      Object.assign(this, c, { id, nat: NATUREZAS[id], kit: KITS[id], p: c.b.raiz.position }); c.b.raiz.visible = true; c.b.vestir(visual); this.nasce(0, 0, 0);
    }
    /** O gato do Espantalho: um corpo próprio, que mora ao lado dele. */
    criaGato(b) { const g = new Companheiro(gato, b, { fx, som }); cena.add(g.raiz); return g; }
    /** Arsenal das Sombras: assume a postura `i` (números, golpes e arma). `ja` = sem o efeito de materializar. */
    assume(i, ja = false) { const n = NATUREZAS[this.id].posturas[i]; this.postura = i; this.nat = n; this.kit = KITS[n.kit]; if (this.codigo) { this.codigo.encarna(i, ja); this.b.raio = n.raio; this.tingeRastros(); } else this.b.empunhar(i, ja); }
    /** A cor dos rastros da forma e da arma de agora. */
    tingeRastros() { const fogo = this.nat.calor || this.nat.pavor || this.nat.brasaLatente || this.nat.sincronia || this.nat.blindagem || this.nat.fase, meu = VARIO.test(this.nat.estilo) && tonsDe(this.b.visual.energia, this.nat.estilo), q = fogo ? paleta(this.b.visual.energia).q : (c) => c; for (const r of [this.rastro, this.rastro2]) r.tinge(...(meu ? [meu.e, meu.alvo] : TINTAS[this.nat.estilo].map(q))); this.fuga.tinge(...(meu ? [meu.e, meu.claro] : this.nat.fase ? ['#5b5864', q('#ffb04a')] : fogo ? [BRASA.magma, BRASA.claro].map(q) : this.nat.desliza ? this.nat.brilho : [COR.energia, COR.gelo])); }
    nasce(x, z, dir) {
      if (this.b.raiz.rotation.x) this.b.raiz.rotation.x = 0;
      if (this.zonas) for (const z of this.zonas) z.fim = true; this.coro?.limpa();
      this.codigo?.limpa(); if (this.nat.posturas) this.assume(0, true); else this.postura = 0; this.tingeRastros();
      Object.assign(this, {
        dir, chegada: null, guiado: null, hp: this.nat.vida, en: 100, firmeza: 100, vy: 0, noChao: true, mov: V(), v: V(), emp: V(), morto: false, eras: 0, agenda: [], pedido: null,
        via: '', etapa: 0, tCadeia: 0, acertou: false, ligou: false, arcou: false, bateu: false, nAntes: 0, juntou: false, forca: 0, tForca: 0, segura: false, tSaiu: 0, // golpe em andamento
        defende: false, tGuarda: 0, foraGuarda: 9, tBloq: 0, tDano: 0, tonto: 0, tonteou: false, surra: 0, escala: 1, tSurra: 0, invuln: 0, tParede: 0, // defesa e dano
        tDash: 0, duraDash: 1, dirDash: V(0, 0, 1), tEsquiva: 0, risco: false, deEsquiva: V(), marcos: 0,
        vitima: null, pego: false, voa: false, malabares: 0, investe: null, jato: null, vulto: null, salto: null, bote: null,
        marcas: 0, tMarca: 0, tCorroi: 0, tPoca: 0, poca: null, sangra: 0, tSangra: 0, // feridas
        pressao: 0, tPressao: 0, tEscape: 0, blocos: 0, carregado: false, fendas: 0, tFenda: 0, petalas: 0, tPetala: 0, tSolta: 0, caca: null, jardim: null, sumiu: 0, fios: 0, navalha: 0, tFio: 0, frenesi: 0, saciou: false, raios: 0, tRaio: 0, descarregou: false, eletrizou: false, trovoada: null, pisou: 0, medo: 0, florada: null, tTroca: 0, embalo: 0, tAparo: 0, arsenal: null, calor: 0, tNova: 0, queima: 0, tQueima: 0, canhao: null, intimidado: 0, tEsperaH: 0, levou: [], relogio: 0, volta: null, peso: 0, preso: 0, areiaPes: 0, julgou: false, pavor: 0, tPavor: 0, tGato: 0, nTiro: 0, tirou: false, // passivas
        impeto: 0, tImpeto: 0, metros: 0, tReta: 0, galopa: false, infeccao: 0, tInfeccao: 0, tFebre: 0, reserva: 0, curto: null, renderam: null, zonas: [], colapso: null, consulta: null, tZona: 0, zonou: false, lerdo: 0, congelado: 0, emGelo: 0, frio: 0, tFrio: 0, tDegelo: 0, tVazio: 0, aneis: 0, tAnel: 0, harmonia: 0, tHarmonia: 0, sinc: 0, tSinc: 0, selado: 0, tNega: 0, tNegaMax: 1, tJanela: 0, tAcaso: 1, tInterna: 0, tNegado: 0, semDash: 0, guardou: false, // as três variantes: Ímpeto e galope, Infecção, Capacitor
      });
      this.b.raiz.visible = true; this.b.cor.breu.value = 0; this.p.set(x, 0, z); this.b.zera(); this.b.raio = this.nat.raio; this.b.raiz.rotation.y = dir; this.gato?.junto(this); if (this.gato) this.gato.cor.breu.value = 0;
    }
    get acao() { return this.b.acao && !this.b.saindo && !this.b.acao.leve ? this.b.nomeAcao : null; } // sacar e guardar a katana não ocupam ninguém
    get golpe() { return this.b.acoes[this.acao]; }
    /** Massa Inercial: durante um ataque, e no meio da esquiva, golpes leves ferem mas não interrompem. */
    get blindado() { const d = this.duraDash - this.tDash, g = this.golpe; if (g?.armadura && !this.morto && this.b.tAcao * 60 >= g.armadura && this.b.tAcao < g.acerto[1]) return g.hiper ? 'hiper' : true; if (this.nat.blindagem && g?.acerto && !this.morto && (g.forte || /^(agarrar|habilidade)/.test(this.acao)) && this.b.tAcao < g.acerto[0]) return true; /* Blindagem Sísmica: a preparação do que é pesado */ return this.nat.armadura && !this.morto && (ATAQUE.test(this.acao || '') || (this.tDash > 0 && d >= 6 * Q && d <= 18 * Q)); }
    /** Alcance de um golpe. A garra do Séptico, as lâminas do Laminar e a lança do Imperial chegam mais longe que um punho. */
    alcance(n) { const g = this.b.acoes[n]; return (/^chute/.test(n) || (g.membro === 'Pe' && /^forte/.test(n)) ? 2.42 : 2.1) + this.nat.alcance + (g.alc || 0) + (g.membro === 'Right' ? this.nat.garra || 0 : 0) + (g.lamina ? this.nat.lamina || 0 : 0) + (g.haste ? this.nat.haste || 0 : 0) + (g.foice ? this.nat.foice || 0 : 0) - (g.membro === 'Joelho' ? 0.3 : 0) + (this.tNova > 0 ? this.nat.calor.area : 0); }
    /** Quanto os dois corpos juntos são mais largos que dois lutadores originais. */
    get folga() { return this.rival ? this.nat.raio + this.rival.nat.raio - 1.28 : 0; }
    /** Sem controle do corpo: nocauteado, levando um golpe, atordoado, lançado para o alto ou no meio da esquiva. */
    /** Nas mãos do rival, do agarrão até o arremesso. */
    get agarrado() { return !!this.rival?.pego && this.rival.vitima === this; }
    /** Invulnerável do tombo até uns quadros depois de ficar em pé: ninguém apanha sem ter tido a chance de agir. */
    get levanta() { return this.b.acoes.tombo.dur + 0.15; }
    get travado() { return this.morto || this.congelado > 0 || this.agarrado || this.tDano > 0 || this.tonto > 0 || this.voa || this.tDash > 0 || this.sumiu > 0; }
    get ocupado() { return this.travado || !!this.volta || OCUPA.test(this.acao || ''); }
    /** Velocidade dos golpes: Pressão Constante, Fio de Navalha e o embalo de quem trocou de arma no combo. */
    get pressa() { return (1 + this.pressao * (this.nat.vapor?.ritmo || 0)) * (1 + this.navalha * (this.nat.navalha?.ritmo || 0)) * (this.embalo > 0 ? 1 + this.nat.troca.embalo : 1); }
    /** Ponto do golpe atual: 0 = preso nele; 1 = já emenda o próximo da sequência; 2 = já pode fazer qualquer coisa. */
    /** Cancelamento-chave: no fim deste golpe da sequência já dá para emendar `q` (agarrão, defesa, esquiva ou habilidade). */
    corta(q) { return this.nat.cancela?.[this.via] === q && GOLPE.test(this.acao || '') && !this.travado && this.b.tAcao >= this.golpe.acerto[0] + 2 * Q; }
    get brecha() { const g = this.golpe, t = this.b.tAcao; return !g?.cronometrado ? 0 : t >= g.livre ? 2 : t >= g.encadeia ? 1 : 0; }
    get solto() { return !this.travado && this.tBloq <= 0 && (!OCUPA.test(this.acao || '') || this.brecha === 2); }
    /** Próxima etapa da habilidade em cadeia que já aceita o comando, ou 0. */
    get cadeia() { if (this.travado || !this.nat.efeitos) return 0; if (this.jato && !this.jato.mergulho) return 1; return this.tCadeia > 0 && this.kit.H[this.etapa + 1] ? this.etapa + 1 : 0; }
    gasta(n) { if (this.en < n) { this.semEnergia?.(); return false; } this.en -= n; this.eras = 0.6; return true; }

    // ---------- comandos ----------
    /** Faz agora ou guarda por 12 quadros, para a sequência não falhar quando o comando vem adiantado. */
    pede(q, d) { const r = this.tenta(q, d); this.pedido = r === false && !this.morto ? { q, d: d?.clone(), t: ESPERA } : null; return r; }
    /** true = feito; false = ainda não dá; null = não vai dar (sem energia). */
    tenta(q, d) { if (this.volta || this.congelado > 0) return false; return LETRA[q] ? this.bater(q) : q === 'habilidade' ? this.habilidade() : q === 'agarrar' ? this.agarrar() : q === 'esquiva' ? this.esquivar(d) : q === 'troca' ? this.trocar(d) : this.pular(); }
    bater(tipo) {
      if (this.travado) return false; const L = LETRA[tipo]; if (this.jato) return tipo === 'chute' ? this.avanca(1) : false;
      if (GOLPE.test(this.acao || '') && this.kit[this.via + L]) return this.brecha ? this.golpear(this.via + L) : false;
      if (tipo === 'chute' && this.corta('chute')) return this.golpear('C');
      if (!this.solto) return false; if (!this.noChao) return this.golpear(L === 'F' ? 'PF' : 'PC');
      if (this.tVia > 0 && !this.acao && this.kit[this.via + L]) return this.golpear(this.via + L); // logo depois do golpe, a sequência ainda continua
      return this.golpear(L !== 'F' ? L : this.tSaiu > 0 ? 'EF' : this.correndo ? 'DF' : 'F');
    }
    /** Troca de arma. Vale parado, andando, defendendo e no fim de um golpe (o caminho da sequência fica guardado e o próximo golpe já sai da arma nova). Logo depois de um aparo é de graça e rende vantagem. `qual`: a postura, para a IA; sem ela, a seguinte. */
    trocar(qual) {
      const T_ = this.nat.troca; if (!T_) return null; const G = GOLPE.test(this.acao || ''), brinde = this.tAparo > 0; if (this.tTroca > 0 && !brinde) return false;
      const corte = G && !this.travado && this.b.tAcao >= this.golpe.acerto[1]; const passo = !!this.coro && this.tDash > 0 && this.duraDash - this.tDash >= 14 * Q; if (!(corte || passo || (this.solto && !/^gesto|vitoria/.test(this.acao || '')))) return false;
      const r = this.rival, i = typeof qual === 'number' ? qual : (this.postura + 1) % this.nat.posturas.length; if (i === this.postura) return null; const combo = (corte && this.ligou) || (r && !r.fora && r.surra > 0 && r.travado);
      if (corte) { this.b.soltar(); this.tVia = FOLEGO; } if (passo) { this.tDash = 0; this.b.lado = 0; this.b.raiz.visible = true; this.b.soltar(); } if (this.coro) { this.coro.descola(this.postura); this.harmonia = 0; } this.assume(i); if (this.acao === 'defesa') this.b.fazer('defesa', 1); this.tTroca = T_.espera * Q; this.embalo = combo ? 0.6 : 0; this.pedido = null; this.eras = Math.max(this.eras, 0.2);
      if (brinde) { this.tAparo = 0; if (r.tDano > 0) r.tDano += T_.brinde * Q; } if (this.coro) { som('alma' + i, this); this.b.gesto(['tiqueFluxo', 'tiqueImpacto', 'tiqueSombra'][i]); fx.trocaAlma(this.b, i); this.b.brilho = 1; this.b.corBrilho = ROXO; } else { som('troca'); this.b.gesto('troca'); fx.troca(this.b, i, this.nat.brilho); } this.b.carga = 1.1; this.aoTrocar?.(i, combo); return true;
    }
    /** Correndo para cima do rival, ainda fora do alcance de um soco: o golpe forte vira investida. */
    get correndo() { const f = dirDe(this.dir); return this.noChao && this.v.dot(f) > 3.4 * this.nat.velocidade && this.distancia() > 2 + this.folga; }
    /** Quanto o golpe forte já carregou, de 0 a 1. */
    get cheio() { return Math.min(1, this.forca); }
    comeca(nome, ritmo = 1) { this.acertou = this.zonou = this.ligou = this.soou = this.arcou = this.bateu = this.defende = this.juntou = this.eletrizou = this.tirou = false; this.nAntes = this.nTiro = 0; this.forca = this.tForca = this.b.trava = 0; this.pedido = null; this.invuln = 0; this.b.fazer(nome, ritmo); }
    /** O som de um golpe: o da arma que ele tem na mão ou, sem ela, o do corpo. */
    vozDe(g, corpo) { if (g.foice) return 'foice'; if (g.ferro) return 'punhoFerro'; const v = this.nat.voz; return v ? (g.haste ? v.haste : g.membro === 'Pe' ? 'chute' : v.corpo) || corpo : g.haste || g.corta ? (this.nat.petala ? 'katana' : 'haste') : g.lamina ? 'lamina' : g.garra ? 'garra' : corpo; }
    /** O corte de lâmina ou garra por cima da pancada, quando o golpe é de arma. */
    armaDe(g) { return !g ? undefined : g.foice || g.corta || (g.haste && (this.nat.petala || this.nat.troca)) ? 'corte' : g.lamina ? 'lamina' : g.garra ? 'garra' : g.haste ? 'haste' : undefined; }
    /** A voz: 'golpe', 'forte', 'dor', 'cai' ou 'grito'. `chance` evita um grito a cada soco. */
    fala(qual, chance = 1) { const agora = performance.now() / 1000; if (Math.random() > chance || (qual !== 'cai' && agora - (this.falou ?? -9) < 0.32)) return; this.falou = agora; som('voz_' + qual, this); this.b.diz(qual); }
    /** `via` = caminho da sequência até este golpe: 'S', 'SS', 'SSC'… */
    golpear(via) {
      const n = nomeDe(via), g = this.b.acoes[n]; this.via = via; this.tCadeia = 0; this.comeca(n, this.pressa); this.encara(6); this.embalo = 0; if (!g.forte) this.fala('golpe', 0.4); if (g.veu) fx.veuComeca?.(this, g); if (this.coro && via.length === 3 && this.noChao) this.coro.ecoa(n, g);
      if (!this.noChao) { const L = this.distancia() - this.folga; if (g.mergulha) { this.vy = Math.max(this.vy, 4.6); this.v.copy(dirDe(this.dir)).multiplyScalar(limita((L - 1.15) * 2.6, 0, 7)); } else this.emp.add(dirDe(this.dir).multiplyScalar(limita((L - 1.3) * 6, 0, 8))); return true; }
      if (g.avanca) return true; if (g.tiros) { const L = this.distancia(); if (L < 2.7) this.emp.add(dirDe(this.dir).multiplyScalar((L - 2.7) * 6.5)); return true; } /* dá um passo para trás: ninguém aponta uma arma com o cano atrás do rival */ const L = this.distancia() - this.folga - (this.alcance(n) - 2.1) * (g.haste ? 1 : 0.7); const alvo = 1.45 - (g.perto || 0); this.emp.add(dirDe(this.dir).multiplyScalar(L > alvo + 0.2 ? Math.min(8, (L - alvo) * 8) : 0.5)); return true; // avança só o que falta para alcançar; `perto`: quanto o golpe curto (cotovelo, joelho, gancho) entra a mais, em metros
    }
    /** Num golpe curto os dois corpos podem ficar mais juntos; o espaço volta aos poucos no retorno. */
    get junto() { const g = this.golpe; if (!g?.perto || !GOLPE.test(this.acao || '')) return 0; const t = this.b.tAcao, [, fim] = g.acerto; return g.perto * (t < fim ? 1 : Math.max(0, 1 - (t - fim) / Math.max(0.05, g.dur - fim))); }
    distancia() { return this.rival && !this.rival.fora ? Math.hypot(this.rival.p.x - this.p.x, this.rival.p.z - this.p.z) : 99; }
    encara(alcance) { const o = this.rival; if (!o || o.morto || o.fora) return; if (this.distancia() < alcance) this.dir = Math.atan2(o.p.x - this.p.x, o.p.z - this.p.z); }
    habilidade() {
      const c = this.codigo?.habilidade(); if (c !== undefined) return c; // transformar e voltar (codigo.js)
      if (this.coro?.par) return this.solto || (this.brecha && !this.travado) ? (this.b.acao && this.b.soltar(), this.coro.troca()) : false;
      const n = this.cadeia, g = this.golpe; if (n) return !this.jato && /^habilidade/.test(this.acao || '') && (this.bote?.pego ? this.bote.pego < 4 * Q : this.b.tAcao < g.acerto[1]) ? false : this.avanca(n);
      const emenda = (g?.cancelaH && this.b.tAcao >= g.acerto[0] + 2 * Q) || this.corta('habilidade'); if (!(this.solto || (emenda && !this.travado)) || !this.noChao) return false; if (this.tEsperaH > 0) { this.semEnergia?.(); return null; } if (!this.gasta(this.custoH)) return null; this.tEsperaH = this.nat.esperaH || 0;
      this.etapa = 0; this.tCadeia = 0; this.comeca('habilidade'); this.encara(40); if (!this.codigo) som('carga', this); this.fala('forte'); INICIOS[this.nat.efeitos[0]]?.(this, this.golpe); return true;
    }
    get custoH() { return this.nat.custoH || CUSTO.habilidade; }
    /** Etapa seguinte da habilidade em cadeia. */
    avanca(n) {
      const h = this.kit.H[n]; if (!h || (this.jato && (this.jato.mergulho || this.jato.t < 0.06 || this.p.y < 0.5))) return false; if (!this.gasta(h.custo)) return null;
      this.etapa = n; this.tCadeia = 0; this.comeca('habilidade' + (n + 1)); this.encara(40); som('carga'); INICIOS[this.nat.efeitos[n]]?.(this, this.golpe); return true;
    }
    agarrar() { const c = this.codigo?.agarrar(); if (c !== undefined) return c; if (!(this.solto || this.corta('agarrar')) || !this.noChao) return false; this.tCadeia = 0; this.comeca('agarrar'); this.encara(6); this.emp.add(dirDe(this.dir).multiplyScalar(this.distancia() - this.folga > 1.3 ? 6 : 2)); som('agarrar', this); this.fala('golpe'); if (/fornalha|eclipse/.test(this.nat.agarra)) this.laca(); return true; }
    esquivar(d) {
      const a = this.acao || '', E = this.nat.esquiva; if (this.travado || this.preso > 0 || this.semDash > 0 || this.tBloq > 0 || this.jato || this.vulto || this.bote || this.caca || this.jardim || this.trovoada || this.arsenal || this.canhao || this.volta || this.curto || this.colapso || this.investe || /preso|carregado|tombo|arremessar/.test(a)) return false;
      if (ATAQUE.test(a) && !(this.b.tAcao < 3 * Q || this.corta('esquiva') || (E.cancela ? this.b.tAcao >= this.golpe.acerto[1] : this.brecha >= (this.ligou || E.solta ? 1 : 2)))) return false; // o Laminar corta o retorno de qualquer golpe; os outros esperam a brecha
      if (!this.gasta(CUSTO.esquiva)) return null; this.tCadeia = 0; this.defende = false; this.pedido = null; if (this.nat.desliza) this.emp.set(0, 0, 0); // no Zero, a deslizada larga o empurrão que ele estava levando
      this.tDash = this.duraDash = (E.quadros - this.harmonia) * Q; this.invuln = Math.max(this.invuln, E.livre * Q); this.marcos = 0; this.dirDash = d && d.lengthSq() > 0.05 ? d.clone().normalize() : dirDe(this.dir).negate();
      this.recua = E.encara || this.dirDash.dot(dirDe(this.dir)) < -0.3; if (!this.recua) this.dir = Math.atan2(this.dirDash.x, this.dirDash.z); this.b.lado = E.encara ? -difLado(this.dirDash, this.dir) * 0.32 : 0;
      this.b.fazer(this.recua ? 'esquivaTras' : 'esquiva', this.b.acoes.esquiva.dur / this.duraDash); this.b.carga = 0.7; som('esquiva', this); if (!this.nat.fase) { const M = VARIO.test(this.nat.estilo) && tonsDe(this.b.visual.energia, this.nat.estilo); fx.esquiva(this.p, this.dirDash, M ? [M.e, M.claro] : this.nat.sincronia || this.nat.blindagem ? this.nat.brilho.slice(0, 2).map(fx.tinta) : this.nat.desliza ? this.nat.brilho : (this.nat.calor || this.nat.brasaLatente) && [BRASA.fogo, BRASA.claro].map(fx.tinta)); } INICIOS[E.efeito]?.(this); this.aura.solta(this, this.p.clone().setY(this.p.y + 1), this.dirDash.clone().negate(), 8, 3);
      this.tEsquiva = this.duraDash + 0.04; this.deEsquiva.copy(this.p); this.risco = (jogo.treino && this === jogo.heroi) || this.ameacado(); return true; // no treino ninguém ataca: toda esquiva conta
    }
    /** O rival está no meio de um ataque que alcança este lutador? */
    ameacado() {
      const r = this.rival, a = r?.acao, g = r?.golpe; if (!g?.acerto || r.fora || r.morto) return false; const d = this.p.clone().sub(r.p).setY(0), L = d.length(); d.normalize();
      if (/^habilidade/.test(a)) return r.b.tAcao < g.acerto[1] + 0.3 && L < 4.6; return !r.acertou && r.b.tAcao <= g.acerto[1] + 0.04 && L < (a === 'agarrar' ? 1.75 : r.alcance(a)) + this.folga + 0.5 && dirDe(r.dir).dot(d) > 0.3;
    }
    /** Esta esquiva escapou de um golpe, que passou por ele ou ficou no vazio. Conta uma vez por esquiva. */
    escapou() { if (this.nat.fase) this.codigo.vazou(); this.tEsquiva = 0; this.risco = false; this.ganha(14); if (this.nat.vapor && !this.morto) this.sobePressao(this.deEsquiva); if (this.nat.capacitor) this.capta(this.nat.capacitor.esquiva); if (this.nat.impeto) this.acelera(this.nat.impeto.esquiva); if (this.nat.rastro) { this.tEsperaH = Math.max(0, this.tEsperaH - this.nat.rastro.corta); this.b.gesto('tiqueSombra'); } }
    /** Pressão Constante: mais um nível no manômetro. */
    sobePressao(onde = this.p) { const k = this.nat.vapor; this.pressao = Math.min(k.max, this.pressao + 1); this.tPressao = k.dura; som('vapor'); fx.pressao(this, onde, this.pressao); this.b.gesto('alivio'); }
    pular() { if (!this.noChao || !this.solto || this.preso > 0) return false; this.vy = this.nat.salto || 9.2; this.noChao = false; som('pulo', this); fx.poeira(this.p, this.nat.salto ? 16 : 8); return true; }
    /** Gesto de provocação. Qualquer comando o corta; quem o termina sem apanhar ganha energia. A própria de cada um rende aos poucos e amedronta (`passoAura`). */
    provocar(gesto = this.b.visual.provoca) { if (!this.solto || !this.noChao || this.defende || this.acao) return false; const n = 'gesto_' + (gesto || 'propria'); if (this.rival && !this.rival.morto) this.encara(99); this.b.fazer(this.b.acoes[n] ? n : 'gesto_propria'); this.vaidade = true; som('provoca', this); this.fala('grito'); return true; }

    /** Fim da luta: provoca e emenda o golpe que destrói o rival (../provocacoes/finais.js). */
    rematar(porta) { this.codigo?.limpa(); this.final = this.cena = this.guiado = null; this.porta = porta; this.vaidade = false; this.b.fazer('remate'); som('provoca'); }
    /** Provocação: a energia sobe a cada instante enquanto a cena dele acontece (../provocacoes); em `abre`, quem está por perto se encolhe de medo. */
    passoAura(dt, t) {
      const fim = this.golpe?.remate, A = fim ? { ...this.nat.terror, solta: this.golpe.dur - 0.55 } : this.nat.terror, F = (this.cena ??= { fase: 0 }), b = this.b, vez = (quando, n) => t >= quando && F.fase < n && (F.fase = n, true); if (!dt) return;
      if (vez(0, 1)) fx.provoca(this, A, fim ? remate(A.cena, (f) => { this.final = f; }) : CENAS[A.cena]);
      if (t > A.crava && t < A.solta && this.vaidade) this.ganha(A.energia / (A.solta - A.crava) * dt);
      b.cor.acende.value.set(A.brilho || A.lume || b.visual.energia); b.cor.acendeK.value = t > A.abre ? 0.5 + 0.18 * Math.sin(t * 14) : 0.45 * limita((t - A.crava) / (A.abre - A.crava), 0, 1); b.carga = Math.max(b.carga, t > A.abre ? 0.5 : 0);
      if (vez(A.abre, 2)) { treme(0.3); const r = this.rival; if (fim) { r.b.fazer('gesto_susto'); som('susto'); } else if (r && this.distancia() < A.raio) r.assusta(A, r.p.clone().sub(this.p).setY(0).normalize()); }
    }
    /** Medo: larga o que não for golpe, se encolhe e, por uns segundos, anda mais devagar e bate mais fraco. */
    assusta(A, dir) { if (this.morto || !this.b.raiz.visible || jogo.abertura) return; this.medo = A.dura; this.lento = A.lento; this.fraco = A.fraco; if (this.ocupado || !this.noChao) return; this.defende = false; this.b.fazer('gesto_susto'); this.vaidade = false; this.emp.addScaledVector(dir, 5); som('susto'); }

    // ---------- levar golpe ----------
    /** `fisico`: soco ou chute, o que dá para aparar e o que a armadura do Bruto aguenta.
     *  `op`: hs (parada, em quadros), resto (quadros que faltam ao golpe), mais/menos (folga ao acertar e ao ser defendido), tonteia (s), renova, derruba, lanca (impulso para cima), malabares, empurra, parede, quebra, marcas, estilo. */
    ferir(d, dir, forte, ponto, fisico = false, op = {}) {
      if (this.morto || this.invuln > 0) { if (this.tEsquiva > 0) this.escapou(); return null; }
      if (this.nat.fase && this.codigo.foraDeFase) { if (this.tEsquiva > 0) this.escapou(); return null; } // Fase Vazia: enquanto passa, não há corpo para acertar
      if (this.nat.rastro && !fisico && !forte && this.tDash > 0) { this.escapou(); return null; } // Rastro Espectral: projétil nenhum pega quem está no meio do passo
      if (this.harmonia && !fisico && !forte && !op.final && d < 420 && !this.travado && dirDe(this.dir).dot(dir) < 0.2) { this.harmonia--; this.ganha(9); som('bebe', this); fx.bebe(this.b, ponto); this.b.acender(this.b.visual.energia, 1); return 'defendeu'; } // Cadência Lunar: o Fluxo recebe o projétil fraco e o bebe
      const gelado = this.emGelo; if (gelado) { this.degela(); if (gelado > 1) op = { ...op, derruba: true, lanca: 0, tonteia: 0, renova: false }; } // o golpe quebra a casca; no chão, ele continua no chão
      const quem = this.rival, G = this.nat.guarda, hs = op.hs ?? (forte ? 6 : 3), frente = dirDe(this.dir).dot(dir) < -0.2; let { tonteia = 0, lanca = 0, renova = false } = op, derruba = op.derruba ?? (forte && !lanca && !tonteia);
      this.eras = 0.6; this.b.corBrilho = null; if (this.marcas) d *= 1 + this.toxina.defesa; // o ácido amolece a defesa, com ou sem guarda
      if (quem?.medo > 0) d *= quem.fraco; if (this.infeccao) d *= 1 + this.infeccao * (quem?.nat.infecta?.defesa || 0); if (quem?.impeto && !op.jurassica) d *= 1 + quem.impeto * quem.nat.impeto.dano; /* Infecção amolece a defesa; o Ímpeto pesa em tudo que o Behemoth acerta (na investida ele já vem na conta) */ if (quem?.intimidado > 0) d *= 1 - (this.nat.presenca?.fraco || 0); const fome = quem?.faminto; if (fome) d *= 1 + quem.nat.frenesi.forca; // Frenesi cheio
      const choque = !!quem?.eletrico && ((fisico && PUNHO.test(op.membro || '') && !op.previa) || op.raio); if (choque && !op.raio) d *= 1 + quem.nat.condutor.dano; // Condutor do Abismo: na habilidade, o dano das três cargas já vem na conta
      const pesado = quem?.nat.peso && !op.sentenca ? quem.peso : 0, fura = pesado >= (quem?.nat.peso?.max ?? 99) ? 1 - quem.nat.peso.fura : 1; if (pesado) d *= 1 + pesado * quem.nat.peso.dano; // Peso do Coração: na sentença, o Peso já vem na conta
      if (this.aneis) d *= 1 - this.aneis * this.nat.aneis.casca; // Anéis de Carvalho: a casca engrossa
      const pressao = fisico && quem?.nat.esmaga && (forte || /Pe|Joelho/.test(op.membro || '')) ? quem.nat.esmaga : null; if (pressao) { const contra = ATAQUE.test(this.acao || '') && this.golpe?.acerto && this.b.tAcao < this.golpe.acerto[0]; if (contra) d *= pressao.contra; fx.esmagou(ponto, dir, contra); if (contra) som('pedra', quem, { forca: 0.6 }); } // Peso da Sombra: chutes e golpes fortes esmagam a guarda, e pegam mais fundo quem está armando um golpe
      const nova = quem?.tNova > 0; if (nova) d *= 1 + quem.nat.calor.dano; // Supernova
      const ultima = quem && (quem.acao === 'arremessar' || op.final || (quem.kit.H.length > 1 && quem.etapa === quem.kit.H.length - 1 && /^habilidade/.test(quem.acao || ''))); // agarrão e última etapa da habilidade não caem abaixo de 75%
      if (!op.junto) this.escala = escalaDoCombo(this.surra + 1, quem?.nat.escala); d *= Math.max(ultima ? 0.75 : 0, this.escala) * (1 - this.nat.mitiga * fura); // `junto`: mais um golpe da mesma habilidade, conta como o primeiro dela
      const escudo = this.investe && !this.nat.jurassica; if ((this.defende || escudo) && frente) { // na investida o escudo vai à frente e segura os golpes que chegam por ali
        const k = this.nat.baluarte, p = this.p.clone().add(V(0, 1.55, 0)).addScaledVector(dir, -1), peso = k ? 0 : d / FIRMEZA, pronta = escudo || this.tGuarda >= (G.sobe - this.harmonia) * Q;
        if (fisico && this.defende && this.tGuarda < G.aparo * Q && !op.varre) return this.apara(dir, p, hs);
        if (!pronta) { /* a guarda ainda está subindo */ } else if (this.firmeza > peso && !((op.quebra || op.quebraAlta) && this.defende)) {
          this.firmeza -= peso + (op.desequilibra && !k ? 14 : 0); this.ganha(3 + (k ? d * k.energia : 0)); // defender enche a barra; com o Baluarte, bem mais, e a guarda nunca cede
          if (k) { fx.absorve(p, dir, d / 40, this.nat.calor ? this.nat.brilho.map(fx.tinta) : this.nat.brilho); if (fisico && this.defende) this.guardaPancada(dir); }
          if (this.nat.aneis) this.cresce(1); som('def_' + G.com, this, { forca: forte ? 1.15 : 0.9, tom: forte ? 0.9 : 1 }); this.protege.bate(p, dir, d, forte);
          if (!this.investe) { this.emp.addScaledVector(dir, (op.recuo ?? (forte ? 6 : 3)) * (k ? 0.5 : 1)); this.tBloq = Math.max(this.tBloq, Math.max(4, (op.resto ?? 12) + (op.menos ?? -2)) * Q); }
          if (G.reflete && fisico && !forte && quem) { quem.perde(d * G.reflete); fx.goteja(p, 5); } // espinhos da carapaça
          this.b.carga = 1; this.hp = Math.max(1, this.hp - d * (op.fura || 1 - G.reduz) * (pressao?.chip || 1)); para(hs * 0.6); return 'defendeu';
        }
        if (pronta) { fx.clarao(p, G.cor || COR.gelo, 1.4); this.protege.quebra(p, dir); som('quebra'); treme(0.3); this.firmeza = 45; this.blocos = 0; forte = renova = true; tonteia = Math.max(tonteia, 1); derruba = false; lanca = 0; } // guarda rompida
      }
      const firme = fisico && this.blindado && (!forte || this.blindado === 'hiper'), voava = this.voa; if (firme) d *= 0.6; else { this.pedido = this.jato = this.vulto = this.salto = this.bote = this.trovoada = this.arsenal = this.canhao = null; this.tDash = 0; this.tCadeia = 0; this.fios = this.navalha = 0; this.curto = this.colapso = this.consulta = null; } this.defende = false; if (!(firme && this.investe && this.nat.jurassica)) this.investe = null;
      this.sente(dir, forte, op, firme); som(forte ? 'forte' : 'acerto', this, { alvo: this.nat.voz || this.id, arma: fisico ? quem?.armaDe(quem.golpe) : undefined }); this.fala('dor', forte ? 0.9 : 0.3); if (fisico && quem?.nat.condutor) som('estala'); fx.impacto(ponto, dir, forte, op.estilo || quem?.nat.estilo); quem?.aura.solta(quem, ponto, dir, forte ? 10 : 6, forte ? 6 : 4.5); this.b.brilho = firme ? 0.35 : 1; treme(forte ? 0.2 : 0.08); para(hs); jogo.abalado = this;
      if (op.desequilibra && !tonteia && this.noChao && !firme && this.mov.dot(dir) > 0.3) { tonteia = 0.55; derruba = false; } // pego recuando, perde o pé
      this.perde(d); if (fome) quem.sacia(ponto); if (choque) quem.troveja(this, ponto, dir); if (nova) this.incendeia(quem.nat.calor); if (this.nat.peso && !op.junto && this.hp > 0) this.pesa(1); this.emp.addScaledVector(dir, (op.empurra ?? (forte ? 9 : 3.6)) * (firme ? 0.15 : this.nat.esmaga ? this.nat.esmaga.empurra : this.nat.blindagem ? this.nat.blindagem.empurra : !forte && this.nat.desliza ? this.nat.desliza.empurra : 1)); if (!op.junto) this.surra++; this.tSurra = 0.25;
      if (this.toxina && this.hp > 0) this.envenena(op.marcas || 1, ponto, dir);
      if (tonteia && !renova && this.tonteou) { tonteia = 0; derruba = true; } if (tonteia) this.tonteou = true; // o segundo atordoamento da mesma surra derruba: nenhuma sequência se repete para sempre
      if (op.parede && !firme) this.tParede = 0.8;
      if (this.hp <= 0) this.cai(dir);
      else if (lanca && !firme && (!voava || this.malabares-- > 0)) { this.vy = lanca * (voava ? 0.85 : 1); this.noChao = false; this.voa = true; if (!voava) this.malabares = op.malabares ?? 3; this.tonto = this.tDano = 0; this.b.fazer('voo'); this.dir = Math.atan2(-dir.x, -dir.z); }
      else if (voava) { if (derruba) { this.vy = Math.min(this.vy, -5); this.malabares = 0; } else if (this.malabares-- > 0) this.vy = Math.max(this.vy, forte ? 5.6 : 4.4); this.emp.multiplyScalar(0.5); } // no ar, cada golpe o segura mais um pouco; um golpe que derruba o crava no chão
      else if (firme && this.nat.blindagem) { som('def_ferro', this); fx.impactoDoTita(ponto, dir.clone().negate(), false); this.b.acender(this.b.visual.energia, 1.2); }
      else if (firme) { som('pedra'); fx.couraca(ponto, dir); fx.microonda(ponto); this.b.gesto('couraca'); this.b.cor.aceso.value = 1.25; }
      else if (tonteia) { this.tDano = 0; this.tonto = tonteia + (choque ? quem.nat.condutor.trava * Q : 0); this.b.fazer('atordoado'); this.dir = Math.atan2(-dir.x, -dir.z); fx.atordoa(this); }
      else if (derruba) { this.tonto = 0; this.tDano = 0.12; this.b.fazer('tombo'); if (gelado > 1) this.b.deita(); else this.baque('tombo'); this.invuln = this.levanta; this.dir = Math.atan2(-dir.x, -dir.z); }
      else if (!this.tonto) { this.tDano = Math.max(0.16, ((op.resto ?? 14) + (op.mais ?? 4) + (choque ? quem.nat.condutor.trava : 0)) * Q * Math.max(0.5, 1 - 0.06 * Math.max(0, this.surra - 5))); this.b.fazer(this.reacao(op), limita(0.36 / this.tDano, 0.5, 1.6)); }
      return 'acertou';
    }
    /** A reação combina com o golpe: soco na cabeça vira o rosto para o lado da pancada, golpe no corpo dobra a barriga, chute baixo falha a perna. */
    reacao({ alvo, membro, lado, arco }) {
      if (alvo === 'perna') return 'danoPerna'; if (alvo === 'barriga' || (alvo === 'peito' && !arco)) return 'danoBarriga'; if (!alvo) return this.b.nomeAcao === 'dano' ? 'dano2' : 'dano';
      return (membro === 'Pe' ? lado : membro) === 'Left' ? 'dano' : 'dano2';
    }
    /** O corpo cede no sentido da pancada antes mesmo de a reação começar. */
    sente(dir, forte, { alvo }, firme) { const f = dirDe(this.b.raiz.rotation.y), x = dir.x * f.z - dir.z * f.x, z = dir.dot(f); this.b.sente(x, z, (forte ? 1 : 0.55) * (firme ? 0.35 : 1), alvo === 'perna' ? 'perna' : alvo === 'cabeca' || !alvo ? 'cabeca' : 'barriga'); }
    perde(d, letal = true) { if (this === jogo.heroi) d *= jogo.dano ?? 0.7; if (this.nat.volta) this.levou.push({ t: this.relogio, d: Math.min(d, this.hp) }); this.hp = Math.max(letal ? 0 : Math.min(1, this.hp), this.hp - d); } // o adversário bate mais fraco
    /** Vida máxima de agora: o que ficou acima do cadeado da Ruptura de Teto não conta. */
    get teto() { return this.nat.vida - this.selado; }
    /** Recupera vida até o teto. O que bate no cadeado é jogado fora, e a barra avisa. */
    cura(n) { const cabe = Math.max(0, this.teto - this.hp); this.hp += Math.min(n, cabe); if (this.selado && n > cabe && !(this.tNegado > 0)) { this.tNegado = 0.9; som('negado', this); } }
    /** Ruptura de Teto: a vida que ele tem agora vira a máxima até o fim do round. O cadeado só desce: usar de novo tranca mais embaixo. */
    sela() { this.selado = Math.max(this.selado, this.nat.vida - this.hp); }
    /** Negação Parcial: o que há para negar agora. Primeiro a habilidade que o rival está armando, depois um mal dele mesmo, depois um bônus do rival. */
    alvoDaNega() {
      const r = this.rival; if (!r || r.fora || r.morto || this.morto) return null;
      if (/^habilidade/.test(r.acao || '') && r.golpe?.acerto && r.b.tAcao < r.golpe.acerto[0] && !r.etapa) return ['corta'];
      for (const k of ['queima', 'marcas', 'sangra', 'infeccao', 'pavor', 'fendas', 'petalas', 'medo', 'intimidado', 'preso', 'areiaPes', 'lerdo', 'frio']) if (this[k] > 0) return ['limpa', k];
      for (const k of ['tNova', 'carregado', 'frenesi', 'raios', 'impeto', 'reserva', 'aneis', 'harmonia', 'peso', 'fios', 'pressao', 'calor', 'embalo']) if (r[k] > (k === 'calor' ? 25 : 0)) return ['tira', k];
      return null;
    }
    negaJa(acaso = false) {
      const A = this.alvoDaNega(); if (!A) return false; const N = this.nat.nega, r = this.rival, [que, k] = A; this.tJanela = 0; if (acaso) this.tInterna = N.interna; else this.tNega = this.tNegaMax = N.espera;
      som('olho', this); som('negacao', this); fx.olhoDoVazio(this.b, 1.25); this.b.acender(this.b.visual.energia, 0.8); jogo.avisaNega?.(this, que, acaso);
      if (que === 'limpa') { this[k] = 0; if (k === 'fendas') this.tFenda = 0; if (k === 'petalas') this.tPetala = 0; fx.nega(this.b); }
      else if (que === 'tira') { if (k === 'carregado') r.descarrega(); else r[k] = 0; if (k === 'fios') r.navalha = 0; if (k === 'tNova') r.calor = 0; fx.nega(r.b); r.b.brilho = 0; }
      else { r.pedido = r.jato = r.vulto = r.salto = r.bote = r.investe = r.trovoada = r.arsenal = r.canhao = r.colapso = r.consulta = r.curto = r.caca = r.jardim = r.volta = null; r.tCadeia = 0; r.tDano = 0.45; r.b.raiz.visible = true; r.b.fazer('dano', 0.8); fx.nega(r.b, true); para(6); treme(0.12); jogo.abalado = r; }
      return true;
    }
    /** Aperto da defesa: abre a janela. Achou o que negar, nega; não achou, só espera um pouco para tentar de novo. */
    passoNega(dt) {
      const N = this.nat.nega, aperta = this.defende && !this.guardou; this.guardou = this.defende; if (aperta && this.tNega <= 0) this.tJanela = N.janela;
      if (this.tJanela > 0) { this.tJanela -= dt; if (!this.negaJa() && this.tJanela <= 0) this.tNega = this.tNegaMax = N.erra; }
      if ((this.tAcaso -= dt) <= 0) { this.tAcaso = N.cada; if (this.tInterna <= 0 && !jogo.abertura && !this.travado && Math.random() < N.chance) this.negaJa(true); }
    }
    ganha(n) { this.en = Math.min(100, this.en + n); }
    /** Aparo: guarda erguida no instante do golpe. Não perde nada e o atacante fica aberto o bastante para o primeiro soco entrar. */
    apara(dir, p, hs) {
      const q = this.rival, G = this.nat.guarda; this.ganha(G.rende ?? 18); this.tAparo = this.nat.troca?.janela || 0; this.firmeza = Math.min(100, this.firmeza + 25); this.tBloq = 0; this.aoAparar?.(); som('apara', this); const era = fx.tinge(this); fx.apara(p, dir.clone().negate(), this.nat.calor || this.nat.brasaLatente ? fx.tinta(G.cor) : G.cor || COR.energia); this.protege.apara(p, dir); this.aura.solta(this, p, dir.clone().negate(), 10, 5.5); this.b.carga = 1; para(G.para ? Math.min(hs, G.para) : Math.max(hs, 7)); treme(0.1); jogo.abalado = q; if (this.nat.sincronia) nucleo.acertou(this, null); else if (this.nat.desliza) this.codigo.esfria(q); if (this.nat.presenca) this.intimida(true); if (this.b.acoes.tapa) { this.tTapa = 0.42; this.b.fazer('tapa'); } if (this.nat.frenesi) this.atica(); if (this.nat.condutor) this.eletriza(); if (this.nat.peso) this.pesa(2); if (this.nat.pavor) this.assombra(2); if (this.nat.impeto) this.acelera(this.nat.impeto.apara); if (this.nat.aneis) this.cresce(2); this.coro?.residual(); if (this.nat.infecta) this.infecta(1); if (this.nat.capacitor) this.capta(this.nat.capacitor.apara);
      q.pedido = q.jato = q.vulto = q.salto = q.bote = q.investe = q.trovoada = q.arsenal = q.canhao = q.colapso = q.consulta = null; q.tDano = (G.folga + (G.some ?? this.kit.S.saq[0])) * Q; q.tCadeia = 0; q.emp.addScaledVector(dir, -(G.choca || G.sopra || 4)); q.b.fazer('dano', limita(0.36 / q.tDano, 0.5, 1.6)); if (G.recua) this.emp.addScaledVector(dir, G.recua); if (this.nat.capacitor) { q.tDano = Math.max(q.tDano, this.nat.capacitor.trava * Q); som('estala'); fx.intercepta(p, dir.clone().negate(), q.b); } if (G.choca) { som('estala'); fx.estatica(p, dir.clone().negate(), q.b, this.nat.brilho); }
      if (G.cega) { q.tDano = 0; q.tonto = G.cega; q.b.fazer('atordoado'); som('areia', this); fx.cega(q.b, dir, G.cega); } // areia nos olhos: cambaleia, sem ver nada
      if (G.explode) { const o = dir.clone().negate(); som('explosao'); fx.explode(p.clone().addScaledVector(o, 0.3), 1.25, o); treme(0.24); q.perde(G.explode * (1 - q.nat.mitiga)); q.b.brilho = 1; q.b.corBrilho = brasaDe(this); this.aquece(this.nat.calor.golpe); if (q.hp <= 0 && !q.morto) q.cai(o); } // a barreira engole o golpe e estoura
      if (this.nat.brasaLatente) this.semeiaNoAparo(q);
      if (G.some) this.dissolve(q); if (G.contra) this.depois(5, () => { if (!this.travado && !q.morto) { this.defende = false; this.pedido = null; this.golpear('S'); } }); // a estocada sai na hora
      fx.retinge(era); return 'aparou';
    }
    /** Desvio de Pétalas: desmancha-se no lugar do aparo e se junta de novo às costas de quem atacou. */
    dissolve(q) {
      const T0 = this.nat.guarda.some; this.sumiu = T0 * Q; this.invuln = Math.max(this.invuln, (T0 + 6) * Q); this.defende = false; this.pedido = null; this.emp.set(0, 0, 0); fx.dissolve(this.b); som('petalas'); this.b.raiz.visible = false;
      this.depois(T0, () => {
        this.sumiu = 0; this.b.raiz.visible = true; if (this.morto || q.morto) return; const f = dirDe(q.b.raiz.rotation.y), a = this.p.clone(); this.p.copy(q.p).addScaledVector(f, -(1.3 + this.folga)).setY(0); const L = Math.hypot(this.p.x, this.p.z), R = jogo.raio || RAIO; if (L > R) this.p.multiplyScalar(R / L);
        this.dir = Math.atan2(q.p.x - this.p.x, q.p.z - this.p.z); this.b.raiz.rotation.y = this.dir; this.v.set(0, 0, 0); this.b.zera(); this.b.raiz.updateMatrixWorld(true); fx.correPetalas(a.setY(1.2), this.p.clone().setY(1.2)); fx.refaz(this.b); som('katana');
      });
    }
    /** Desabrochar Carmesim: cada corte da katana deixa uma pétala no alvo; na quinta, todas explodem. */
    semeia(r, g, ponto, d) { const P = this.nat.petala; if (!P || r.morto || !(g.haste || g.corta)) return; r.petalas++; r.tPetala = P.dura; fx.semeia(r.b, ponto, r.petalas); if (r.petalas >= P.max) this.desabrocha(r, d); else if (r.petalas >= P.avisa) this.b.gesto('navalha'); }
    desabrocha(r, d) {
      const P = this.nat.petala; if (!r.petalas) return; r.petalas = 0; r.perde(r.nat.vida * P.dano); r.b.brilho = 1; r.b.corBrilho = RUBRO; som('petalas'); treme(0.14); fx.desabrocha(r.b); jogo.abalado = r;
      if (r.hp <= 0 && !r.morto) r.cai(d); else if (!r.voa && !r.tonto && !r.agarrado && !/tombo|preso|carregado/.test(r.acao || '')) { r.tDano = Math.max(r.tDano, P.trava * Q); r.b.fazer('danoBarriga', limita(0.36 / r.tDano, 0.5, 1.6)); }
    }
    /** Anéis de Carvalho: mais meio Anel na casca, e um broto que se abre no corpo. */
    cresce(n) { const A = this.nat.aneis, antes = this.aneis; this.aneis = Math.min(A.max, antes + n); this.tAnel = A.dura; if (this.aneis === antes) return; if (Math.floor(this.aneis / 2) > Math.floor(antes / 2)) { som('raiz', this, { forca: 0.5 + 0.1 * this.aneis, tom: 1.15 }); fx.folhasDaMata(this.b.osso('Spine2', V()), 4); this.b.acender(this.b.visual.energia, 0.8); } }
    /** Florada: os três Anéis se abrem de uma vez no rival, e a seiva volta para ele. */
    floresce() { const A = this.nat.aneis, r = this.rival; this.aneis = 0; som('madeira', this); som('raiz', this); treme(0.14); fx.florada(this, r, this.b.visual.energia); this.cura(A.cura); this.b.acender(this.b.visual.energia, 1.2); if (r.hp > 0) { r.lerdo = 1.4; r.perde(A.florada * (1 - r.nat.mitiga)); if (r.hp <= 0 && !r.morto) r.cai(r.p.clone().sub(this.p).setY(0).normalize()); } }
    /** Baluarte: a cada três pancadas bloqueadas o escudo (ou a lança) carrega, e o próximo golpe dele rompe a guarda. */
    guardaPancada(dir) { if (this.carregado) return; this.blocos++; if (this.blocos < 3) return; this.carregado = true; som('carrega'); if (this.b.lanca) { this.b.gesto('haste'); fx.fio(this.b, this.nat.brilho, ['Left'], 0.5); return; } this.b.gesto('escudo'); this.depois(5, () => fx.carrega(this.p.clone().add(V(0, 1.4, 0)).addScaledVector(dirDe(this.dir), 0.95), dirDe(this.dir))); }
    /** Quem acertou: energia, combo e as passivas de ataque. */
    conectou(g = {}, previa = false) {
      const r = this.rival, N = this.nat.navalha; this.ligou = true; this.en = Math.min(100, this.en + 5); this.aoAcertar?.(g); if (g.vapor && this.nat.vapor) this.sobePressao(r.p); if (g.garra && this.nat.frenesi) { if (this.saciou) this.saciou = false; else this.atica(); }
      if (this.nat.condutor && PUNHO.test(g.membro || '') && (g.forte || this.via.length > 1) && GOLPE.test(this.acao || '')) { if (this.descarregou) { this.descarregou = false; this.eletrizou = true; } else if (!this.eletrizou) { this.eletrizou = true; this.eletriza(); } }
      if (this.nat.aneis && !previa) { if (this.aneis >= this.nat.aneis.max && (g.forte || g.florada)) this.floresce(); else this.cresce(1); }
      if (this.nat.harmonia && !previa && g.circ && this.harmonia < this.nat.harmonia.max) { this.harmonia++; fx.harmonia(this.b, this.harmonia); som('harmonia', this, { tom: 0.94 + 0.06 * this.harmonia }); } if (this.nat.harmonia && g.circ) this.tHarmonia = this.nat.harmonia.dura;
      if (this.nat.sincronia && !previa) nucleo.acertou(this, g); else if (this.codigo && !previa) this.codigo.acertou(g);
      if (this.nat.calor) this.aquece(previa || /^habilidade/.test(this.acao || '') ? this.nat.calor.magia : g.forte ? this.nat.calor.forte : this.nat.calor.golpe);
      if (this.nat.infecta && !previa) { const n = g.infecta ?? (GARRA.test(g.membro) ? 1 : 0); if (n) this.infecta(n, g.membro ? this.b.osso('RightHand', V()) : null); }
      if (this.nat.presenca && (g.forte || g.intimida)) this.intimida(true); if (this.nat.peso) { if (g.pesa) this.pesa(g.pesa); if (this.peso >= this.nat.peso.max && r.hp > 0) { if (!(r.areiaPes > 0)) som('areia', this); r.areiaPes = this.nat.peso.areia; } } if (g.freia) { r.pedido = null; r.en = Math.max(0, r.en - 4); }
      if (this.nat.pavor && !previa) { if (g.forte || g.tiro) { this.assombra(1); r.incendeia(this.nat.pavor.fogo); } if (GOLPE.test(this.acao || '') && (g.forte || g.tiro || this.via.length > 2)) this.soltaGato(); }
      if (N) { this.fios++; this.tFio = COMBO; const n = Math.min(N.max, Math.floor(this.fios / N.cada)); if (n > this.navalha) { this.navalha = n; som('fio'); fx.fio(this.b); this.b.gesto('navalha'); this.b.acender(COR.carmesim, 1); } if (this.navalha && r.hp > 0) { if (!r.sangra) r.tSangra = N.ritmoSangra; r.sangra = N.sangra; } }
    }
    /** Corvo e Brasa: mais `n` de Pavor no rival. Com ele a guarda demora a se refazer, o fogo queima mais e as balas entram mais fundo. Só a Colheita de Cinzas o gasta. */
    assombra(n) { const P = this.nat.pavor, r = this.rival; if (!r || r.fora || r.morto || jogo.abertura) return; const antes = r.pavor; r.pavor = Math.min(P.max, antes + n); r.tPavor = P.dura; if (r.pavor === antes) return; som('pavor', this, { tom: 1.12 - 0.05 * r.pavor }); fx.assombra(r.b, r.pavor, r.pavor >= P.max); if (r.pavor >= P.max) this.b.acender(this.nat.terror.brilho, 1); }
    /** Instinto Primordial: mais `n` de Ímpeto. Vem da corrida, da esquiva que escapa e do bloqueio perfeito. */
    acelera(n) { const I = this.nat.impeto; if (this.morto || jogo.abertura) return; this.tImpeto = I.dura; const antes = this.impeto; this.impeto = Math.min(I.max, antes + n); if (this.impeto === antes) return; const cheio = this.impeto >= I.max; som(cheio ? 'amonita' : 'impeto', this, { tom: 0.9 + 0.035 * this.impeto }); fx.impeto(this.b, this.impeto, cheio); if (cheio) { this.b.gesto('rosna'); this.b.acender(this.b.visual.energia, 1); treme(0.12); } }
    /** O Ímpeto cresce com o caminho andado e se perde quando ele para. Correndo reto e com espaço, ele cai nos quatro apoios. */
    passoImpeto(dt) {
      const I = this.nat.impeto, F = this.nat.quatro, v = Math.hypot(this.v.x, this.v.z), livre = this.noChao && !this.morto && !this.defende && !this.travado && !this.ocupado, reto = livre && v > 3.6 * this.nat.velocidade && this.v.dot(dirDe(this.b.raiz.rotation.y)) > v * 0.8;
      this.tReta = reto ? this.tReta + dt : 0; this.galopa = reto && (this.galopa ? this.distancia() > F.longe * 0.72 : this.tReta > F.embala && this.distancia() > F.longe);
      if (livre && v > 2.6) { this.metros += v * dt; if (this.metros >= I.metros) { this.metros = 0; this.acelera(1); } else if (this.impeto) this.tImpeto = Math.max(this.tImpeto, I.perde); }
      if (this.impeto && !this.investe && !/^habilidade|trombada/.test(this.acao || '')) { this.tImpeto -= dt; if (this.tImpeto <= 0) { this.impeto--; this.tImpeto = I.perde; } } if (this.rival?.morto) this.impeto = 0;
    }
    /** Triagem Carmim: mais `n` de Infecção no rival. */
    infecta(n, ponto) { const N = this.nat.infecta, r = this.rival; if (!n || !r || r.fora || r.morto || jogo.abertura) return; const antes = r.infeccao; r.infeccao = Math.min(N.max, antes + n); r.tInfeccao = N.dura; if (!antes) r.tFebre = N.ritmo; const cheio = r.infeccao >= N.max; if (r.infeccao === antes) return; som('infecta', this, { tom: 1.08 - 0.05 * r.infeccao }); fx.infecta(r.b, ponto, r.infeccao, cheio); if (cheio) { som('febre', this); this.b.acender(this.b.visual.energia, 1); } }
    /** Capacitor: mais `n` na reserva. Um mesmo ataque do rival só rende uma vez, seja pela esquiva, seja pelo bloqueio perfeito. */
    capta(n) { const C = this.nat.capacitor, r = this.rival; if (this.morto) return; if (r && r.acao) { const golpe = r.b.vez; if (this.renderam === golpe) return; this.renderam = golpe; } const antes = this.reserva; this.reserva = Math.min(C.max, antes + n); if (this.reserva === antes) return; som(this.reserva >= C.max ? 'bobinaCheia' : 'bobina', this, { tom: 0.94 + 0.06 * this.reserva }); fx.capacita(this.b, this.reserva); this.b.carga = 0.7 + 0.3 * this.reserva; if (this.reserva >= C.max) this.b.gesto('descarga'); }
    /** O gato viu a brecha: corre e salta no peito do rival. */
    soltaGato() {
      const G = this.nat.gato, r = this.rival; if (!this.gato || this.tGato > 0 || r.hp <= 0 || !this.gato.livre || Math.random() > G.chance) return; const vai = this.gato.avanca(r, (p, d) => {
        if (r.fora || r.morto || this.morto) return false; const q = r.ferir(G.dano, d.clone(), false, p.clone(), false, { hs: 3, resto: 18, mais: 6, empurra: 1, recuo: 1, junto: true, derruba: false, alvo: 'peito', estilo: 'palha' }); if (q === 'acertou') { this.assombra(1); this.ganha(3); } return q === 'acertou';
      }); if (vai) this.tGato = G.espera;
    }
    /** Bala de pesadelo: sai da boca do cano para o peito do rival e voa até acertar ou se apagar. Quanto mais Pavor, mais forte. Só a última de cada golpe derruba, atordoa e assusta. */
    dispara(g, i) {
      const B = this.nat.bala, r = this.rival, f = dirDe(this.dir), p = V(), n = r?.pavor || 0, fim = i === g.tiros.length - 1, vivo = r && !r.fora && !r.morto; this.b.estopa.boca(p); const d = (vivo && this.distancia() < B.alcance + 1 ? r.p.clone().add(V(0, 1.5, 0)) : this.p.clone().addScaledVector(f, B.alcance).setY(1.3)).sub(p).normalize(); if (d.dot(f) < 0.4) d.copy(f);
      const cheia = n / this.nat.pavor.max, forte = fim && (g.derruba || g.tiros.length === 1), resta = (g.dur - this.b.tAcao) * 60; this.b.estopa.atira(fim ? 1.15 : 0.75); som('tiro', this, { forca: fim ? 1.1 : 0.85, tom: 1.06 - 0.14 * cheia }); fx.disparo(p, d, cheia, fim); treme(fim ? 0.14 : 0.035); this.emp.addScaledVector(f, fim ? -1.4 : -0.4);
      let colado = vivo && this.p.clone().addScaledVector(f, 0.1).setY(p.y); // à queima-roupa o cano já passou do peito dele: o primeiro trecho conta desde o corpo de quem atira
      fx.bala(p, d, B.alcance, B.veloc, cheia, (q, a) => {
        if (!r || r.fora || r.morto) return false; const perto = colado; if (colado) { a = colado; colado = null; } const u = r.p.clone().sub(a).setY(0), v = q.clone().sub(a).setY(0), L = v.length() || 1e-3; v.divideScalar(L); const ao = u.dot(v), lado = Math.abs(u.x * v.z - u.z * v.x); if (ao < -0.2 || ao > L + r.nat.raio * 0.5 || lado > r.nat.raio * 0.62 || (!perto && (q.y < r.p.y || q.y > r.p.y + 2.2))) return false; // o trecho que ela andou neste quadro
        if (r.invuln > 0) { if (r.tEsquiva > 0) r.escapou(); return false; } const ponto = r.p.clone().addScaledVector(v, -r.nat.raio * 0.6).setY(limita(q.y, r.p.y + 0.5, r.p.y + 1.9));
        const z = r.ferir(g.dano * g.tiros[i][1] * (1 + this.nat.pavor.bala * n), V(d.x, 0, d.z).normalize(), forte, ponto, false, { hs: fim ? g.hs : 2, resto: Math.max(8, resta), mais: g.mais, menos: g.menos, junto: this.tirou, alvo: fim ? 'peito' : 'barriga', estilo: 'palha', derruba: fim && !!g.derruba, tonteia: fim ? g.tonteia : 0, empurra: fim ? g.empurra : 0.7, recuo: fim ? 5 : 1.4, parede: fim && g.parede });
        if (z === 'acertou') { this.tirou = true; this.conectou({ tiro: fim, membro: '' }); } fx.tinge(this); fx.balaBate(ponto, d, cheia); return ponto; // a defesa do rival pode ter trocado a cor do fogo: a explosão é de quem atirou
      });
    }
    /** Peso do Coração: mais `n` no prato da balança. */
    pesa(n) { const P = this.nat.peso, antes = this.peso; if (this.morto || jogo.abertura) return; this.peso = Math.min(P.max, antes + n); if (this.peso === antes) return; som('peso', this, { tom: 1.1 - 0.02 * this.peso }); fx.pesou(this, this.peso); if (this.peso >= P.max) { som('gongo', this); fx.pesoCheio(this); this.b.acender(this.nat.terror.brilho, 1); } }
    /** Julgamento: as correntes de areia chegam ao rival, e pouco depois cai a sentença. Uma vez preso, a sentença vem mesmo que Anúbis seja atingido. */
    condena() {
      const r = this.rival, J = this.nat.julga, g = this.kit.H[0]; if (!r || r.fora || r.morto) return; if (r.tEsquiva > 0) return r.escapou(); if (r.invuln > 0 || r.agarrado || r.p.y > 2.4) return;
      r.preso = J.preso; r.defende = false; r.v.set(0, 0, 0); r.emp.set(0, 0, 0); if (!r.noChao && !r.voa) r.vy = Math.min(r.vy, -9); r.investe = r.jato = r.vulto = r.salto = r.bote = null; r.tDash = 0; som('correntes', r); som('areia', this); fx.acorrenta(r.b, J.preso); fx.poeira(r.p, 10, 2.4); treme(0.12);
      this.depois(J.espera, () => {
        if (r.fora || r.morto || this.morto) return; const p = r.p.clone().setY(0), n = this.peso, d = r.p.clone().sub(this.p).setY(0); if (d.length() < 0.2) d.copy(dirDe(this.dir)); else d.normalize(); this.peso = 0;
        if (n) { som('raioSol', this); som('subgrave'); treme(0.3); para(5); fx.sentenca(p, J.raio, n / this.nat.peso.max, this.nat.brilho); } else { som('areia', this); treme(0.14); fx.soterra(p, J.raio); }
        if (r.ferir(g.dano * (1 + J.porPeso * n), d, true, r.p.clone().add(V(0, 1.2, 0)).addScaledVector(d, -0.35), false, { hs: n ? 9 : 5, resto: 26, mais: 8, menos: -4, empurra: 0.6, derruba: false, final: true, sentenca: true, junto: false, alvo: 'cabeca' }) === 'acertou') this.conectou({});
      });
    }
    /** Presença Intimidadora: quem está perto, ou acabou de levar um golpe forte ou um aparo, bate mais fraco e recupera energia mais devagar. A cena só toca quando ele entra nesse estado; depois disso o tempo só se renova. `golpe`: veio de um golpe, e não da distância. */
    intimida(golpe) {
      const r = this.rival, P = this.nat.presenca; if (!r || r.fora || r.morto || jogo.abertura) return; const novo = r.intimidado <= 0; r.intimidado = P.dura; if (!novo && !(golpe && this.b.t - (this.tCena ?? -9) > 2.5)) return;
      this.tCena = this.b.t; fx.intimida(this.b, novo || golpe ? r : null); som('intimida', this); treme(0.06);
    }
    /** Arrogância: derrubou o rival, levou um golpe ou está sem o que fazer, e já está espanando a lapela, vendo as horas ou chamando com dois dedos. São só gestos do tronco: não custam nada e qualquer comando os corta. */
    desdenha(dt) {
      const D = this.nat.desdem, b = this.b, r = this.rival, g = b.acao; if (g?.gato && g.leve && !b.saindo && (this.mov.lengthSq() > 0.02 || !this.noChao || this.defende || this.pedido)) b.soltar(); // com o gato no corpo, andar, pular ou defender já o põe no chão
      if (this.travado || this.morto) { this.tTedio = 0; if (this.tDano > 0) this.ofendido = true; return; }
      if (this.acao || this.defende || !this.noChao || !this.foco || jogo.abertura || !r || r.fora || this.pedido) { this.tTedio = 0; return; }
      if (g) { if (g.leve && !b.saindo && b.corre > 0.6) b.soltar(); return; } this.tTedio += dt; const L = this.distancia(), caiu = r.morto || /^(tombo|voo)$/.test(r.acao || ''), sorteia = (l) => { if (this.mov.lengthSq() > 0.02) l = l.filter((q) => !b.acoes[q].gato); /* andando, só os gestos de mão */ let n; do n = l[Math.floor(Math.random() * l.length)]; while (n === this.gestoAntes && l.length > 1); return n; };
      if (!caiu) this.viuCair = false; let n = null;
      if (caiu && !this.viuCair) { if (this.tTedio > 0.1) { this.viuCair = true; this.ofendido = false; n = sorteia(D.caiu); } } else if (this.ofendido) { if (this.tTedio > 0.3 && L > D.longe) { this.ofendido = false; n = sorteia(D.ofendido || ['desdem_ombro']); } else if (this.tTedio > 2) this.ofendido = false; } else if (this.tTedio > D.espera && L > D.longe && !r.acao?.match(ATAQUE)) n = sorteia(D.tedio);
      if (n) { this.tTedio = 0; this.gestoAntes = n; b.fazer(n); }
    }
    /** Guarda os últimos dez segundos: quanto apanhou. É o que a Volta Temporal desfaz. */
    lembra(dt) { if (!dt) return; const V_ = this.nat.volta; this.relogio += dt; while (this.levou.length && this.levou[0].t < this.relogio - V_.segundos) this.levou.shift(); }
    /** Volta Temporal: o mundo parado. Ele anda aos saltos, bate três vezes num corpo que não reage, vira as costas e estala os dedos; aí tudo acontece de uma vez. */
    passoVolta(dt) {
      const o = this.volta, V_ = this.nat.volta, r = this.rival, b = this.b, ia = o.t, t = o.t += dt, vez = (x) => ia < x && t >= x; this.v.set(0, 0, 0); this.emp.set(0, 0, 0); this.invuln = Math.max(this.invuln, 0.2); this.defende = false; o.P.passo(dt); if (dt) b.acender(b.visual.energia, 0.5);
      const salta = (x, z, dir, gesto, ritmo = 1) => { fx.eco(b, 0.2); const R = (jogo.raio || RAIO) - 0.5, L = Math.hypot(x, z), k = L > R ? R / L : 1; this.p.set(x * k, 0, z * k); this.dir = dir; b.raiz.rotation.y = dir; b.zera(); b.raiz.updateMatrixWorld(true); som('tique', this); if (gesto) b.fazer(gesto, ritmo); };
      if (o.pego) {
        const q = r.p, a = o.ang, D = 0.85 + this.folga, em = (g, d) => [q.x - Math.sin(a + g) * d, q.z - Math.cos(a + g) * d, a + g], bate = (y, forte) => { const p = V(q.x - Math.sin(this.dir) * 0.32, q.y + y, q.z - Math.cos(this.dir) * 0.32); som(forte ? 'forte' : 'acerto', this, { alvo: r.id, forca: 0.55, tom: 0.8 }); som('ambar', this); treme(forte ? 0.12 : 0.06); o.P.marca(p, dirDe(this.dir), forte); };
        if (vez(0.24)) { const [x, z, d] = em(0, Math.max(D + 0.6, o.longe * 0.5)); salta(x, z, d, 'habilidade_vem'); } // a meio caminho, sem pressa nenhuma
        if (vez(0.42)) { salta(...em(0, D), nomeDe('S'), 1.15); } if (vez(0.57)) bate(1.45, false);
        if (vez(0.74)) { salta(...em(1.9, D), nomeDe('SS'), 1.2); } if (vez(0.9)) bate(1.2, false);
        if (vez(1.06)) { salta(...em(-1.7, D), nomeDe('SSS'), 1.25); } if (vez(1.24)) bate(1.75, true);
        if (vez(1.44)) { const [x, z, d] = em(0, D + 0.75); salta(x, z, d + Math.PI, 'habilidade_vira'); } // de costas para o que vem: ele não precisa olhar
      } else if (vez(0.3)) b.fazer('habilidade_vira');
      const fim = o.pego ? V_.fim : 0.84; if (vez(fim)) this.desfazVolta(); if (t > fim + 0.34) { this.volta = null; this.encara(40); }
    }
    /** O segundo estalo: o tempo anda, as marcas estouram uma atrás da outra e o que ele levou nos últimos dez segundos deixa de ter acontecido. */
    desfazVolta() {
      const o = this.volta, V_ = this.nat.volta, r = this.rival, cura = this.levou.reduce((s, x) => s + x.d, 0) * V_.cura; o.parado = false; r.congelado = 0; this.cura(cura); this.levou = [];
      Object.assign(this, { marcas: 0, tMarca: 0, tCorroi: 0, poca: null, tPoca: 0, sangra: 0, tSangra: 0, queima: 0, tQueima: 0, fendas: 0, tFenda: 0, petalas: 0, tPetala: 0, infeccao: 0, medo: 0, surra: 0, tonteou: false, intimidado: 0, pavor: 0 }); this.b.corBrilho = null; this.b.brilho = 0; this.firmeza = 100;
      som('clique'); som('rebobina', this); fx.refazTempo(this); o.P.solta(); this.voltou?.(cura); if (!o.pego || r.morto || r.fora) return;
      const f = r.p.clone().sub(this.p).setY(0).normalize(); r.dir = Math.atan2(-f.x, -f.z); treme(0.42); para(6); som('forte'); som('subgrave');
      if (r.ferir(V_.dano * o.k, f, true, r.p.clone().add(V(0, 1.3, 0)).addScaledVector(f, -0.3), false, { hs: 8, resto: 26, mais: 4, menos: -4, final: true, lanca: 6.4, malabares: 1, empurra: 11, parede: true, alvo: 'peito', estilo: 'tempo' }) === 'acertou') this.conectou({ forte: true });
    }
    /** Imposição Imperial: a ponta da lança crava uma fenda; com todas cravadas, a próxima estocada as explode. */
    crava(r, g, L, ponto, d) {
      const F = this.nat.fenda; if (!F || r.morto) return; if (r.fendas >= F.max && (g.reta || g.empala)) { this.explode(r, ponto, d); return; }
      if (!g.haste || L < F.perto || L > F.longe + this.folga) return; r.tFenda = F.dura; this.ganha(F.energia); if (r.fendas >= F.max) return; r.fendas++; som('fio'); fx.crava(r.b, ponto, r.fendas); if (r.fendas === F.max) { this.b.gesto('haste'); fx.fio(this.b, this.nat.brilho, ['Left'], 0.5); som('leao'); }
    }
    explode(r, ponto, d) { const F = this.nat.fenda; r.fendas = 0; r.perde(r.nat.vida * F.dano); r.emp.addScaledVector(d, 7); r.b.brilho = 1; som('ruptura'); som('forte'); treme(0.2); fx.explodeRunas(r.b, ponto); if (r.hp <= 0 && !r.morto) r.cai(d); }
    /** Fúria Acorrentada: com o Frenesi cheio, o próximo golpe fere mais e devolve vida. */
    get faminto() { const F = this.nat.frenesi; return !!F && this.frenesi >= F.max; }
    /** Mais uma carga de Frenesi. A última acende as marcas, e ele uiva. */
    atica() { const F = this.nat.frenesi; if (this.frenesi >= F.max || this.morto) return; this.frenesi++; if (this.frenesi < F.max) { som('fio'); fx.atica(this.b, this.frenesi); return; } this.b.gesto('uivo'); som('uivo'); fx.uivo(this.b); this.b.cor.acende.value.set(COR.magenta); this.b.carga = 1.4; }
    /** O golpe faminto entrou: esvazia o Frenesi, e a vida do rival volta para ele. */
    sacia(ponto) { this.frenesi = 0; this.saciou = true; this.suga(this.nat.frenesi.cura, ponto); }
    /** Condutor do Abismo: com as três cargas nas manoplas, o próximo soco descarrega. */
    get eletrico() { const C = this.nat.condutor; return !!C && this.raios >= C.max; }
    /** Mais uma Carga do Trovão. A última liga as duas manoplas, a crista e os olhos da caveira. */
    eletriza() { const C = this.nat.condutor; if (this.morto) return; this.tRaio = C.dura; if (this.raios >= C.max) return; this.raios++; som(this.raios < C.max ? 'estala' : 'trovoa'); fx.eletriza(this.b, this.raios, this.nat.brilho); this.b.carga = 0.8 + 0.3 * this.raios; if (this.raios >= C.max) this.b.gesto('descarga'); }
    /** A descarga: o raio negro desce no corpo do rival e as manoplas se apagam. */
    troveja(r, ponto, dir) { this.raios = 0; this.descarregou = true; som('trovao'); fx.trovao(r.b, ponto, dir, this.nat.brilho); treme(0.2); }
    /** Ignição Acanista: cada ataque que entra acumula Calor. */
    aquece(n) { if (this.morto || this.tNova > 0) return; const antes = this.calor; this.calor = Math.min(100, antes + n); if (Math.floor(this.calor / 34) > Math.floor(antes / 34) && this.calor < 100) { som('chama'); this.b.ourica = Math.max(this.b.ourica, 0.8); this.b.carga = Math.max(this.b.carga, 0.8); } }
    /** Supernova: com o Calor cheio, o corpo inteiro pega fogo por uns segundos. */
    explodeNova() { const C = this.nat.calor; this.tNova = C.nova; som('supernova'); this.fala('grito'); treme(0.24); fx.supernova(this.b, this.p); this.b.ourica = 2; this.b.carga = 1.6; this.b.abreBoca = 30; }
    /** O corpo de quem apanhou da Supernova fica queimando. */
    incendeia(C) { if (this.morto) return; if (this.queima <= 0) this.tQueima = C.ritmo; this.queima = C.dura; this.ardor = C.queima * C.ritmo; }
    /** Fornalha Viva: as correntes saem dos punhos e correm até o rival; quem é pego vem junto com elas. */
    laca() {
      const solar = this.nat.agarra === 'eclipse', b = this.b, r = this.rival, t0 = b.acoes.agarrar.acerto[0], alc = 1.75 + this.folga + this.nat.braco, vale = () => this.acao === 'agarrar' || (this.acao === 'arremessar' && b.tAcao < (solar ? 0.9 : 0.42)), mira = (l) => (v) => { const f = dirDe(this.dir), s = l === 'Left' ? 1 : -1; if (r && !r.fora && !r.morto && (this.pego || this.distancia() < alc + 0.4)) { r.b.osso(l === 'Left' ? 'RightArm' : 'LeftArm', v); v.y -= 0.12; } else v.copy(this.p).addScaledVector(f, alc).add(ta.set(f.z * s * 0.2, 1.25, -f.x * s * 0.2)); return v; };
      som(solar ? 'correnteSolar' : 'corrente', this); fx.correntes(['Left', 'Right'].map((l) => [(v) => b.osso(l + 'Hand', v), mira(l)]), solar ? 1.6 : 1.3, () => { const t = b.tAcao; return this.acao === 'arremessar' ? 1 : t < t0 - 0.06 ? 0 : t < t0 + 0.1 ? (t - t0 + 0.06) / 0.08 : this.pego ? 1 : 1 - (t - t0 - 0.1) / 0.2; }, vale);
    }
    /** Recupera vida (`k`: parte da vida máxima); os losangos correm do ponto ferido até a máscara. */
    suga(k, de) { if (this.morto) return; const n = k * 100; this.cura(this.nat.vida * k); this.b.osso('Head', ta); fx.suga(de, () => this.b.osso('Head', V()), 6 + n); som('suga'); this.b.carga = 1.2; }
    /** Toque Corrosivo: o ácido de quem luta contra este. */
    get toxina() { return this.rival?.nat.acido; }
    envenena(n, ponto, dir) {
      const antes = this.marcas, k = this.toxina; this.marcas = Math.min(k.max, antes + n); this.tMarca = k.dura; if (!antes) this.tCorroi = k.ritmo; fx.marca(ponto, dir);
      if (this.marcas === k.max && antes < k.max) { this.rival.b.gesto('ruptura'); this.rival.b.acender(COR.bile, 1, true); this.depois(5, () => { if (this.morto) return; som('ruptura'); fx.ruptura(this); this.perde(k.ruptura); if (this.hp <= 0) this.cai(dir); }); }
    }
    /** Dano ao longo do tempo: não empurra, não interrompe e não olha guarda nem armadura. O ácido sozinho não mata. */
    corroer(d, cor = VERDE) { this.perde(d, cor !== VERDE); this.b.corBrilho = cor === LARANJA ? brasaDe(this.rival) : cor; this.b.brilho = Math.max(this.b.brilho, 0.3); som(cor === LARANJA ? 'queima' : 'acido'); if (cor === LARANJA) this.pegaFogo(5); else if (cor === VERDE) fx.corrosao(this.p, this.marcas); else fx.sangra(this.p); if (this.hp <= 0) this.cai(this.p.clone().sub(this.rival.p).setY(0).normalize()); }
    febreDe() { return FEBRE.set(this.rival?.b.visual.energia || '#ff2438'); }
    /** As labaredas da queima são de quem a acendeu. */
    pegaFogo(n) { const era = fx.tinge(this.rival); fx.queima(this.b, n); fx.retinge(era); }
    /** Marcas de ácido no corpo, poça sob os pés e sangramento. */
    passoFeridas(dt) {
      if (this.fendas) { this.tFenda -= dt; if (this.tFenda <= 0 || this.morto) this.fendas = 0; }
      if (this.pavor) { this.tPavor -= dt; if (this.tPavor <= 0 || this.morto) this.pavor = 0; }
      if (this.petalas) { this.tPetala -= dt; if (this.tPetala <= 0 || this.morto) this.petalas = 0; }
      if (this.infeccao) { // a Infecção come a vida aos poucos, sem derrubar sozinha
        const N = this.rival?.nat.infecta; this.tInfeccao -= dt; if (!N || this.tInfeccao <= 0 || this.morto || this.rival.morto) this.infeccao = 0; else { fx.febre(this.b, this.infeccao, dt); this.tFebre -= dt; if (this.tFebre <= 0) { this.tFebre += N.ritmo; this.perde(this.nat.vida * N.dano * N.ritmo * this.infeccao, false); this.b.corBrilho = this.febreDe(); this.b.brilho = Math.max(this.b.brilho, 0.22); fx.espasmo(this.b, this.infeccao); } }
      }
      if (this.morto || this.rival?.morto) { this.marcas = this.sangra = this.queima = 0; this.poca = null; return; }
      this.poca = (this.noChao && this.invuln <= 0 && !this.pego && fx.pocas.find((q) => q.dono !== this && Math.hypot(q.p.x - this.p.x, q.p.z - this.p.z) < q.raio + 0.1)) || null; this.tPoca = Math.max(0, this.tPoca - dt);
      if (this.poca && this.tPoca <= 0) { this.tPoca = this.poca.spec.ritmo; this.corroer(this.poca.spec.dano); if (this.morto) return; }
      if (this.sangra > 0) { this.sangra = Math.max(0, this.sangra - dt); this.tSangra -= dt; if (this.tSangra <= 0) { const N = this.rival.nat.navalha; this.tSangra += N.ritmoSangra; this.corroer(N.danoSangra, RUBRO); if (this.morto) return; } }
      if (this.queima > 0) { this.queima -= dt; this.tQueima -= dt; if (dt && Math.random() < 0.5) this.pegaFogo(1); if (this.tQueima <= 0) { const P = this.rival.nat.pavor; this.tQueima += this.rival.nat.calor?.ritmo || P?.fogo.ritmo || 0.5; this.corroer(this.nat.vida * this.ardor * (1 + this.pavor * (P?.queima || 0)), LARANJA); if (this.morto) return; } }
      if (!this.marcas) return; if (!this.toxina) { this.marcas = 0; return; } this.tMarca -= dt; this.tCorroi -= dt;
      if (this.tCorroi <= 0) { this.tCorroi += this.toxina.ritmo; this.corroer(this.nat.vida * this.toxina.dano * this.toxina.ritmo); }
      if (this.tMarca <= 0) this.marcas = 0;
    }
    /** Não deixa sair da arena. Quem é jogado contra a borda quica de volta. */
    prende() {
      const d = Math.hypot(this.p.x, this.p.z), R = jogo.raio || RAIO; if (d <= R) return; this.p.x *= R / d; this.p.z *= R / d; if (this.tParede <= 0 || this.morto) return;
      const n = V(-this.p.x, 0, -this.p.z).normalize(); this.tParede = 0; this.invuln = this.tDano = 0; this.emp.copy(n).multiplyScalar(5); this.v.set(0, 0, 0); this.vy = 7; this.noChao = false; this.voa = true; this.malabares = 2; this.b.fazer('voo'); this.dir = Math.atan2(n.x, n.z); fx.parede(this.p, n); som('pedra'); treme(0.3); para(6); jogo.abalado = this; this.perde(MURO); if (this.hp <= 0) this.cai(n);
    }
    cai(dir) { { const era = this.codigo?.limpa(); if (era) this.codigo.desfaz(era); } this.morto = true; this.infeccao = this.impeto = this.reserva = 0; this.curto = null; this.galopa = false; this.marcas = this.tonto = this.pressao = this.sangra = this.navalha = this.fios = this.frenesi = this.raios = this.tDash = this.calor = this.tNova = this.queima = this.pavor = 0; this.investe = this.jato = this.vulto = this.salto = this.bote = this.trovoada = this.arsenal = this.canhao = this.pedido = null; this.voa = this.carregado = this.defende = false; this.b.fazer('queda'); this.fala('cai'); this.baque('queda'); this.emp.addScaledVector(dir, 5); this.dir = Math.atan2(-dir.x, -dir.z); }
    /** Faz algo daqui a `quadros`. O relógio para junto com o lutador. */
    /** O corpo batendo no chão, no instante em que a animação encosta as costas nele. */
    baque(acao) { this.depois((this.b.acoes[acao].bate || 0.42) * 60, () => { if (this.acao === acao) som('queda', this); }); }
    /** Zero Absoluto: o gelo fecha em volta do corpo por `dur` segundos. Quem está nele não se mexe, e o primeiro golpe o quebra. `deitado`: congela caído. */
    congela(dur, deitado = false) {
      this.frio = 0; this.tDegelo = this.rival.codigo.C.frio.degelo; this.invuln = 0; if (!deitado) { this.tonto = 0; this.tDano = 0.3; this.b.fazer('dano2'); } const vez = this.b.vez;
      this.depois(deitado ? 9 : 4, () => { if (this.morto || this.voa || this.b.vez !== vez) return; this.emGelo = deitado ? 2 : 1; this.congelado = dur; this.v.set(0, 0, 0); this.emp.set(0, 0, 0); this.b.banha('#8fd8f5', 0.13); som('gelo_congela', this); fx.cascaDeGelo(this, () => this.emGelo > 0, deitado); }); // uns quadros para a pose da pancada chegar antes do gelo
    }
    degela() { const a = this.b.acoes.tombo; if (this.emGelo > 1) this.invuln = Math.max(0.1, a.dur - this.b.tAcao + 0.15); this.emGelo = this.congelado = 0; som('gelo_quebra', this); }
    depois(quadros, f) { this.agenda.push({ t: quadros * Q, f }); }

    // ---------- deslocamentos das habilidades ----------
    /** Investida de Escudo: corre em linha reta atrás do escudo até o tempo acabar, bater em alguém ou chegar à borda. Só o primeiro atingido conta. */
    passoInvestida(dt) {
      if (this.nat.jurassica) return this.passoJurassica(dt); const i = this.investe, s = this.nat.investida, r = this.rival, f = i.dir; i.t += dt; this.v.copy(f).multiplyScalar(s.veloc * (i.alvo ? 0.55 : 1));
      if (!i.alvo && r && !r.fora && !r.morto && r.p.y < 1.2) {
        const d = r.p.clone().sub(this.p).setY(0), ao = d.dot(f), fora = Math.abs(d.x * f.z - d.z * f.x);
        if (ao > -0.3 && ao < s.contato + this.folga + s.veloc * dt && fora < s.largura + r.nat.raio) {
          const q = r.ferir(this.kit.H[0].dano, f, true, r.p.clone().add(V(0, 1.25, 0)).addScaledVector(f, -r.nat.raio * 0.7), false, { hs: 6, tonteia: s.atordoa, renova: true, empurra: 9, quebra: this.carregado, menos: -8 }); if (this.carregado) this.descarrega();
          if (q) { i.alvo = r; i.t = Math.max(i.t, s.dura - s.atropela); r.emp.addScaledVector(f, s.empurra * (q === 'acertou' ? 1 : 0.45)); som('trombada'); fx.trombada(this, f, q === 'acertou', this.ponta()); treme(0.24); this.tCadeia = 0.7; if (q === 'acertou') this.conectou(); }
        }
      }
      const borda = Math.hypot(this.p.x, this.p.z) > (jogo.raio || RAIO) - 0.05 && this.p.dot(f) > 0; if (borda) { fx.poeira(this.p, 14, 4); treme(0.18); }
      if (i.t >= s.dura || borda) { this.investe = null; this.v.multiplyScalar(0.3); this.b.fazer('trombada'); }
    }
    /** Investida Jurássica: quatro apoios, o chifre baixo e linha reta. Rompe guardas; quanto mais Ímpeto, mais fundo entra. O Ímpeto vai embora na batida. */
    passoJurassica(dt) {
      const i = this.investe, J = this.nat.jurassica, r = this.rival, f = i.dir; i.t += dt; this.v.copy(f).multiplyScalar(J.veloc * (i.alvo ? 0.3 : 0.62 + 0.38 * suave(i.t / 0.16)));
      if (dt && !i.alvo && (i.passo = (i.passo || 0) - dt) <= 0) { i.passo = 0.13; som('galope', this, { forca: 1.1 }); treme(0.035); }
      if (!i.alvo && r && !r.fora && !r.morto && r.p.y < 1.4) {
        const d = r.p.clone().sub(this.p).setY(0), ao = d.dot(f), fora = Math.abs(d.x * f.z - d.z * f.x);
        if (ao > -0.3 && ao < J.contato + this.folga + J.veloc * dt && fora < J.largura + r.nat.raio * 0.6) {
          const k = this.impeto / this.nat.impeto.max, p = r.p.clone().add(V(0, 1.2, 0)).addScaledVector(f, -r.nat.raio * 0.6), q = r.ferir(this.kit.H[0].dano * (1 + (J.cheio - 1) * k), f, true, p, false, { hs: 9, derruba: true, empurra: J.empurra * (0.8 + 0.35 * k), quebra: true, parede: true, final: true, jurassica: true, membro: 'Ambos', alvo: 'peito' });
          if (q) { i.alvo = r; i.t = Math.max(i.t, J.dura - 0.13); som('trombada'); som('chifre', this); if (k > 0.6) som('subgrave'); fx.chifre(p, f, k); treme(0.3); para(5); if (q === 'acertou') this.conectou({ forte: true }); this.impeto = 0; }
        }
      }
      const borda = Math.hypot(this.p.x, this.p.z) > (jogo.raio || RAIO) - 0.05 && this.p.dot(f) > 0; if (borda && !i.alvo) { som('pedra'); fx.pancada(this.p.clone().addScaledVector(f, 0.8), 1.8, 'fossil'); treme(0.24); }
      if (i.t >= J.dura || borda) { this.investe = null; this.v.multiplyScalar(0.3); this.b.fazer('trombada'); }
    }
    /** Curto-Circuito: arranca em linha reta, sem corrigir para os lados, e descarrega num soco. As cargas se gastam na arrancada, acerte ou não. `t` conta a partir dela. */
    passoCurto(dt) {
      const o = this.curto, C = this.nat.curto, r = this.rival, f = o.dir, q = (o.t += dt) * 60, vai = C.ate - C.gasta, vivo = r && !r.fora && !r.morto; o.antes ??= 0;
      if (q < vai && !o.bateu) { const L = this.distancia() - this.folga - 1.2, reto = vivo && r.p.clone().sub(this.p).setY(0).normalize().dot(f) > 0.8; this.v.copy(f).multiplyScalar(reto && L < C.alcance ? limita(L * 60 / Math.max(1.2, vai - q), 0, 52) : C.alcance * 60 / vai); this.invuln = Math.max(this.invuln, 0.03); // na janela do avanço, projéteis passam por ele
        if (dt) { fx.corre(this.b, o.n); if (q > o.antes) { o.antes += 2.4; fx.fantasma(this.b, [this.nat.brilho[0], fx.tonsAgora().par], 0.24, 0.5); } } return; }
      this.v.set(0, 0, 0); if (o.bateu) { if (q > vai + 5) this.curto = null; return; }
      o.bateu = true; this.b.osso('RightHand', ta); const p = ta.clone().addScaledVector(f, 0.24); let pegou = false; som(o.n > 1 ? 'trovao' : 'trovoa', this, { forca: 0.7 + 0.12 * o.n, tom: 1.08 - 0.04 * o.n }); som('forte'); treme(o.n > 1 ? 0.3 : 0.16); para(2 + o.n);
      if (vivo && r.p.y < 1.9) { const d = r.p.clone().sub(this.p).setY(0), L = d.length(); d.normalize(); if (L < 2.25 + this.folga && d.dot(f) > 0.4) { pegou = r.ferir(C.danos[o.n], f, true, r.p.clone().add(V(0, 1.35, 0)).addScaledVector(f, -r.nat.raio * 0.6), false, { hs: 6 + o.n, resto: 20, mais: 4, menos: -6, derruba: o.n > 0, tonteia: 0, empurra: 8 + 3 * o.n, parede: o.n > 1, final: true, alvo: 'peito', membro: 'Right' }) === 'acertou'; if (pegou) this.conectou({ forte: true }); } }
      fx.curto(this.b, p, f, o.n, pegou);
    }
    /** Ponta da lança, para quem tem uma. */
    ponta() { return this.b.lanca ? (this.b.haste(ta, tb), tb.clone()) : null; }
    /** Lança Caçadora de Demônios: três empalamentos em avanço, salto e a lança cravada no chão. `t` conta a partir do primeiro golpe. */
    passoCacada(dt) {
      const c = this.caca, C = this.nat.cacada, r = this.rival, g = this.kit.H[0]; c.t += dt; const q = c.t * 60, vivo = r && !r.fora && !r.morto; this.v.set(0, 0, 0);
      if (vivo && q < 60) { this.dir += difAng(Math.atan2(r.p.x - this.p.x, r.p.z - this.p.z), this.dir) * amort(9, dt); } const f = dirDe(this.dir), L = this.distancia();
      if (c.n < 3 && q >= c.n * 14) { // empala
        c.n++; som('haste'); som('empala'); this.b.haste(ta, tb); fx.risco(ta.clone(), tb.clone(), COR.forte, 0.16); fx.poeira(this.p, 6, 2.4);
        if (vivo && L < C.alcance + this.folga + 0.3 && r.p.y < 1.6) { const p = r.p.clone().add(V(0, 1.3, 0)).addScaledVector(f, -0.3), z = r.ferir(g.dano * 0.2, f, false, p, false, { hs: 5, resto: 22, mais: 10, menos: -8, empurra: 5, junto: c.n > 1, alvo: 'peito', ...(c.n === 3 && { tonteia: 1.1, renova: true }) }); if (z === 'acertou') { this.conectou({}); if (r.fendas >= this.nat.fenda.max) this.explode(r, p, f); else this.crava(r, { haste: true }, Math.max(L, this.nat.fenda.perto), p, f); } }
      } else if (q < 44) { const k = (q % 14) / 14; if (k > 0.45) this.v.copy(f).multiplyScalar(limita(vivo ? (L - this.folga - 2.35) * 9 : 4, 0, C.passo * 7)); } // o passo entre uma estocada e outra
      if (q >= 46 && q < 72) { // salto
        if (!c.de) { c.de = this.p.clone(); c.ate = vivo && L < 6 ? r.p.clone().addScaledVector(f, -(1.15 + this.folga)).setY(0) : this.p.clone().addScaledVector(f, 1.6); this.noChao = false; som('pulo'); fx.poeira(this.p, 14, 4); som('leao'); }
        const k = (q - 46) / 26; this.v.set((c.ate.x - c.de.x), 0, (c.ate.z - c.de.z)).multiplyScalar(60 / 26); this.p.y = C.salto * (k < 0.62 ? Math.sin(k / 0.62 * Math.PI / 2) : 1 - ((k - 0.62) / 0.38) ** 2); fx.rastroDeLuz(this.b);
      }
      if (q >= 72 && !c.fincou) {
        c.fincou = true; this.p.y = 0; this.noChao = true; this.vy = 0; this.b.haste(ta, tb); const p = this.p.clone().addScaledVector(f, 0.75).setY(0); som('terremoto'); som('pulso'); treme(0.3); para(4); fx.cravada(p, C.raio, this.b);
        if (vivo && r.p.y < 1.8) { const d = r.p.clone().sub(p).setY(0), D = d.length(); if (D < C.raio + r.nat.raio * 0.5) { if (D < 0.2) d.copy(f); else d.divideScalar(D); if (r.ferir(g.dano * 0.4, d, true, r.p.clone().add(V(0, 0.9, 0)), false, { hs: 8, junto: c.n > 0, final: true, derruba: true, empurra: 9 }) === 'acertou') this.conectou({}); } }
      }
    }
    /** Jardim do Lord Demônio: a tempestade prende quem estiver no círculo, cinco cortes que não se veem, e a flor abre embaixo do alvo. `t` conta a partir da katana cravada. */
    passoJardim(dt) {
      const j = this.jardim, J = this.nat.jardim, r = this.rival, g = this.kit.H[0], q = (j.t += dt) * 60; this.v.set(0, 0, 0); const vivo = r && !r.fora && !r.morto, d = vivo ? r.p.clone().sub(this.p).setY(0).normalize() : dirDe(this.dir);
      if (!j.preso && !j.perdeu && q >= J.fecha) { // quem ficou no círculo não sai mais
        if (vivo && this.distancia() < J.raio + this.folga && r.p.y < 2.2) { const z = r.ferir(g.dano * J.corte * 0.5, d, false, r.p.clone().add(V(0, 1.2, 0)), false, { hs: 3, resto: 50, tonteia: 1.05, renova: true, empurra: 0, fura: 0.5, menos: 0 }); if (z === 'acertou') { j.preso = true; this.conectou(); this.desabrocha(r, d); } else j.perdeu = !z || z === 'defendeu'; } else j.perdeu = true;
      }
      if (j.preso && !vivo) j.preso = false;
      if (j.n < 5 && q >= J.saca + j.n * J.passo) {
        const o = j.preso ? r.p.clone() : this.p.clone().addScaledVector(dirDe(this.dir), 2.6); j.n++; som('katana'); fx.corteInvisivel(o.clone().add(V(0, 1.25, 0)), j.n); if (j.preso) { r.ferir(g.dano * J.corte, d, false, o.add(V(0, 1.3, 0)), false, { hs: 2, resto: 30, empurra: 0, junto: true, estilo: 'flor' }); if (!r.morto) r.v.multiplyScalar(0); }
      }
      if (!j.guardou && q >= J.guarda) { j.guardou = true; som('shing'); fx.fio(this.b, ['#ffffff', COR.carmesim], ['Right'], 0.3); j.onde = (j.preso ? r.p.clone() : this.p.clone().addScaledVector(dirDe(this.dir), 2.6)).setY(0); fx.florGigante(j.onde, J.flor, (J.abre - J.guarda) * Q); }
      if (!j.abriu && q >= J.abre) { j.abriu = true; som('florada'); som('terremoto'); treme(0.3); para(5); if (vivo && r.p.y < 2.6 && Math.hypot(r.p.x - j.onde.x, r.p.z - j.onde.z) < J.flor + r.nat.raio * 0.5 && r.ferir(g.dano * J.final, d, true, r.p.clone().add(V(0, 0.9, 0)), false, { hs: 8, junto: j.preso, final: true, derruba: true, empurra: 6, estilo: 'flor' }) === 'acertou' && !j.preso) this.conectou(); }
    }
    /** Punho do Trovão Negro: atravessa a arena rente ao chão, crava o punho e o pilar sobe onde ele bateu. `t` conta a partir do fim da preparação. */
    passoTrovoada(dt) {
      const o = this.trovoada, A = this.nat.trovoada, r = this.rival, g = this.kit.H[0], q = (o.t += dt) * 60, vivo = r && !r.fora && !r.morto; if (vivo && q < A.corre * 0.6) this.dir += difAng(Math.atan2(r.p.x - this.p.x, r.p.z - this.p.z), this.dir) * amort(16, dt);
      const f = dirDe(this.dir), bate = (dano, op) => { const d = r.p.clone().sub(this.p).setY(0); if (d.length() < 0.2) d.copy(f); else d.normalize(); const z = r.ferir(dano, d, true, r.p.clone().add(V(0, 1.1, 0)).addScaledVector(d, -0.35), false, { hs: 8, estilo: 'trovao', membro: 'Right', ...op }); if (z === 'acertou') this.conectou({}); return z; };
      if (q < A.corre) { const L = this.distancia() - this.folga - 1.25; this.v.copy(f).multiplyScalar(vivo && L < A.alcance ? limita(L * 60 / Math.max(1.5, A.corre - q), 0, 34) : A.alcance * 60 / A.corre * 0.8); if (dt) { fx.risca(this.b, this.nat.brilho, 2); if (q > o.marco) { o.marco += 3; fx.fantasma(this.b, [COR.negro, this.nat.brilho[0]], 0.26, 0.5); } } } else this.v.set(0, 0, 0);
      const total = this.eletrico || o.cheio ? A.cheio : g.dano; if (this.eletrico) o.cheio = true;
      if (!o.bateu && q >= A.soco) {
        o.bateu = true; o.onde = this.p.clone().addScaledVector(f, 1.05 + this.folga * 0.5).setY(0); som('forte'); som('terremoto'); treme(0.2); para(4); fx.pancada(o.onde, 1.8, 'trovao');
        if (vivo && r.p.y < 1.7 && r.p.clone().sub(o.onde).setY(0).length() < 1.35 + r.nat.raio) o.pegou = bate(total * A.parte, { raio: o.cheio, tonteia: 0.7, renova: true, empurra: 1, fura: 0.35, resto: 30 }); if (o.cheio) this.raios = 0;
      }
      if (!o.subiu && q >= A.pilar) {
        o.subiu = true; som('trovao'); som('subgrave'); treme(0.3); para(5); fx.pilar(o.onde, A.raio, this.nat.brilho, o.cheio);
        if (vivo && r.p.y < 3 && r.p.clone().sub(o.onde).setY(0).length() < A.raio + r.nat.raio * 0.5) bate(total * (1 - A.parte), { junto: o.pegou === 'acertou', final: true, derruba: true, empurra: 11, parede: true });
      }
      if (q >= A.pilar + 6) this.trovoada = null;
    }
    /** Catástrofe Solar: a bola estoura num feixe que atravessa a arena, fere doze vezes e termina com um sol caindo no rival. `t` conta a partir do fim da preparação. */
    passoCanhao(dt) {
      const o = this.canhao, C = this.nat.canhao, r = this.rival, g = this.kit.H[0], q = (o.t += dt) * 60, vivo = r && !r.fora && !r.morto; this.v.set(0, 0, 0); if (vivo && q < C.fim - 4) this.dir += difAng(Math.atan2(r.p.x - this.p.x, r.p.z - this.p.z), this.dir) * amort(q < C.sai ? 14 : C.mira, dt);
      const f = dirDe(this.b.raiz.rotation.y), R = jogo.raio || RAIO, b = this.p.dot(f), ate = Math.max(2, -b + Math.sqrt(Math.max(0, b * b - this.p.x ** 2 - this.p.z ** 2 + (R + 1.2) ** 2)) - 0.9), d = vivo ? r.p.clone().sub(this.p).setY(0) : null, ao = d ? d.dot(f) : 0, fora = d ? Math.abs(d.x * f.z - d.z * f.x) : 9, naMira = vivo && ao > 0 && fora < C.larg + r.nat.raio * 0.6 && r.p.y < 2.3;
      const bate = (k, op) => { const z = r.ferir(g.dano * k, f, !!op.final, r.p.clone().add(V(0, 1.2, 0)).addScaledVector(f, -0.4), false, { estilo: 'chamas', junto: o.pegou, menos: -8, ...op }); if (z === 'acertou') { o.pegou = true; this.conectou({}); } return z; };
      if (!o.disparou && q >= C.sai) { o.disparou = true; this.aura.solta(this, this.p.clone().setY(1.3).addScaledVector(f, 0.8), f, 16, 8); som('feixe'); som('subgrave'); treme(0.24); para(3); fx.explode(this.sol ? this.sol.clone() : this.p.clone().setY(1.3), 1.3, f, { cinza: 0 }); fx.pancada(this.p.clone().addScaledVector(f, 0.3), 2, 'chamas'); fx.feixe(this, (C.fim - C.sai) * Q, () => this.canhao === o && o.t * 60 < C.fim, () => o.ate); this.b.ourica = 2; }
      o.ate = ate; if (o.disparou && q < C.fim) { this.b.abreBoca = 28; if (dt) treme(0.12); }
      if (o.n < C.golpes && q >= C.sai + 2 + o.n * C.cada) { o.n++; if (naMira) bate(C.parte / C.golpes, { hs: 1, resto: 14, mais: 6, empurra: 1.6, recuo: 1.6, alvo: undefined }); }
      if (!o.estourou && q >= C.fim) {
        o.estourou = true; const onde = naMira || o.pegou ? r.p.clone().setY(0) : this.p.clone().addScaledVector(f, Math.min(ate - 0.8, 6)).setY(0); som('explosao'); som('terremoto'); som('subgrave'); treme(0.3); para(6); fx.catastrofe(onde, C.raio);
        if (vivo && r.p.y < 3.4 && r.p.clone().sub(onde).setY(0).length() < C.raio + r.nat.raio * 0.5) bate(1 - C.parte, { hs: 9, final: true, derruba: true, empurra: 13, parede: true });
      }
      if (q >= C.fim + 4) this.canhao = null;
    }
    /** Arsenal do Abismo: as três armas em sequência. Os quadros batem com a animação (animacoes/sombra-comum.js). `t` conta a partir do fim da preparação. */
    passoArsenal(dt) {
      const o = this.arsenal, A = this.nat.arsenal, r = this.rival, g = this.kit.H[0], q = (o.t += dt) * 60, vivo = r && !r.fora && !r.morto; if (vivo && q < A.machado - 6) this.dir += difAng(Math.atan2(r.p.x - this.p.x, r.p.z - this.p.z), this.dir) * amort(16, dt);
      const f = dirDe(this.dir), L = this.distancia() - this.folga, C = NATUREZAS[this.id].posturas, vez = (quando, n) => q >= quando && o.n === n && (o.n++, true);
      const bate = (k, alcance, op = {}) => { if (!vivo || L > alcance || r.p.y > (op.alto ?? 1.7)) return null; const d = r.p.clone().sub(this.p).setY(0).normalize(); if (d.dot(f) < 0.2) return null; const z = r.ferir(g.dano * A.parte[k], d, !!op.forte, r.p.clone().add(V(0, 1.25, 0)).addScaledVector(d, -r.nat.raio * 0.6), false, { hs: 3, resto: 26, mais: 8, menos: -8, empurra: 1, junto: o.pegou, estilo: 'sombra', ...op }); if (z === 'acertou') { o.pegou = true; this.conectou({}); } return z; };
      // persegue o que falta para alcançar: o passo dos socos, a investida atrás do escudo e o passo da espada
      const quer = q < A.estouro - 4 ? 1.35 : q < A.estouro + 3 ? null : q < A.escudo ? 1.2 : q < A.corte - 1 ? 1.75 : null, falta = quer === null ? 0 : L - quer, resta = (q < A.estouro ? A.estouro : q < A.escudo ? A.escudo : A.corte) - q;
      this.v.copy(f).multiplyScalar(falta > 0.05 && (!vivo || L < A.alcance + 2) ? Math.min(falta * 60 / Math.max(3, resta * 0.7), q < A.estouro ? 11 : 17) : 0); if (dt && q > A.estouro + 5 && q < A.escudo && falta > 0.3 && q > o.marco) { o.marco = q + 3; fx.fantasma(this.b, [COR.negro, this.nat.brilho[1]], 0.26, 0.45); }
      for (const i of [0, 1]) if (vez(A.socos[i], i)) { som('punhoVeu'); fx.veu(this, 'punho', { membro: i ? 'Left' : 'Right' }); bate(i, 2.9, { alvo: i ? 'peito' : 'cabeca', membro: i ? 'Left' : 'Right' }); }
      if (vez(A.estouro, 2)) { som('estouro'); treme(0.14); fx.veu(this, 'estouro', { membro: 'Ambos' }); bate(2, 3.1, { hs: 6, forte: true, derruba: false, resto: 34, empurra: 6, alvo: 'peito' }); }
      if (vez(A.escudo, 3)) { som('trombada'); treme(0.14); fx.veu(this, 'escudo', { membro: 'Left' }); bate(3, 2.6, { hs: 5, tonteia: 0.7, renova: true, empurra: 2.5, alvo: 'peito', membro: 'Left' }); }
      if (vez(A.corte, 4)) { som(C[1].voz.haste); fx.arco(this, { incl: 1.32, de: -1.8, ate: 1.4, raio: 2.5, alto: 1.5 }, true, 'sombra'); bate(4, 3, { hs: 5, lanca: 7.4, malabares: 4, empurra: 0.6, alvo: 'cabeca' }); }
      if (vez(A.corte + 12, 5)) { som('nevoa'); this.b.gigante = A.gigante; }
      if (vez(A.machado, 6)) {
        const p = this.p.clone().addScaledVector(f, 2.1 + this.folga * 0.4).setY(0); som(C[2].voz.haste); som('terremoto'); som('subgrave'); treme(0.3); para(6); fx.abismo(p, f, A.raio, this.nat.brilho);
        if (vivo && r.p.y < 3.4 && r.p.clone().sub(p).setY(0).length() < A.raio + r.nat.raio * 0.5) bate(5, 9, { hs: 9, forte: true, final: true, derruba: true, empurra: 7, alto: 3.4 });
      }
      if (q >= A.machado + 10) this.arsenal = null;
    }
    descarrega() { this.carregado = false; this.blocos = 0; }
    /** Jato Propulsor: voo até o ponto marcado na partida e pisão na queda. Com o segundo comando, no ar, vira o Pisão de Caldeira: paira um instante e despenca. */
    passoJato(dt) {
      const j = this.jato, s = this.nat.jato, y = this.p.y; j.t += dt;
      if (j.mergulho) {
        const [t0, t1] = this.golpe?.acerto || [0.13, 0.23], k = limita(j.t / t0, 0, 1), q = limita((j.t - t0) / (t1 - t0), 0, 1); this.v.set(j.ate.x - j.de.x, 0, j.ate.z - j.de.z).multiplyScalar(k < 1 ? 1 / t0 : 0); this.p.y = (j.y0 + 0.45 * Math.sin(k * Math.PI / 2)) * (1 - q * q); this.vy = (this.p.y - y) / Math.max(dt, 0.001); if (q > 0) fx.mergulho(this.p); else fx.voo(this);
        if (q >= 1) this.pisa(true); return;
      }
      const k = Math.min(1, j.t / s.dura); this.v.copy(j.dir).multiplyScalar(j.dist / s.dura); this.p.y = s.altura * (k < 0.55 ? Math.sin(k / 0.55 * Math.PI / 2) : 1 - ((k - 0.55) / 0.45) ** 2); this.vy = (this.p.y - y) / Math.max(dt, 0.001); if (k < 0.7) fx.voo(this);
      if (k >= 1) this.pisa(false);
    }
    pisa(cheio) {
      const s = this.nat.jato, f = dirDe(this.dir), raio = s.raio * (cheio ? 1.18 : 1); this.jato = null; this.p.y = 0; this.vy = 0; this.noChao = true; this.v.multiplyScalar(0.08);
      const r = this.rival; som('pisao'); treme(cheio ? 0.42 : 0.3); fx.pisao(this.p.clone().addScaledVector(f, 0.35), raio); if (cheio) fx.pancada(this.p.clone().addScaledVector(f, 0.35), raio * 0.9); if (!r || r.fora || r.morto || r.p.y > (cheio ? 2.2 : 0.9)) return;
      const d = r.p.clone().sub(this.p).setY(0), L = d.length(); if (L > raio + r.nat.raio * 0.5) return; if (L < 0.2) d.copy(f); else d.divideScalar(L);
      if (r.ferir(cheio ? this.kit.H[1].dano : s.dano, d, true, r.p.clone().add(V(0, 0.8, 0)), false, { hs: cheio ? 7 : 5, lanca: cheio ? s.lanca * 1.1 : s.lanca, malabares: 3, empurra: 2.7 }) === 'acertou') { this.etapa = 1; this.tCadeia = 0.6; this.conectou(); }
    }
    /** Corte de Sombra: atravessa o alvo e para às costas dele. */
    passoVulto(dt) {
      const o = this.vulto, r = this.rival; o.t += dt; const k = Math.min(1, o.t / o.dura); this.v.copy(o.dir).multiplyScalar(o.dist / o.dura * 2 * (1 - k * k) * 0.75); this.invuln = Math.max(this.invuln, 0.05); if (o.t > o.marco) { o.marco += 0.05; fx.fantasma(this.b); }
      if (!o.cortou && r && !r.fora && !r.morto) {
        const d = r.p.clone().sub(this.p), alto = Math.abs(d.y); d.y = 0; const ao = d.dot(o.dir), lado = Math.abs(d.x * o.dir.z - d.z * o.dir.x);
        if (ao < 0.35 && ao > -1.2 && lado < 1 + r.nat.raio && alto < 1.7) { o.cortou = true; const p = r.p.clone().add(V(0, 1.35, 0)); fx.arco(this, { incl: 0.75, de: 1.4, ate: -1.3, raio: 1.9, alto: 1.35, dobro: true }, true, 'lamina'); som('lamina'); if (r.ferir(this.kit.H[0].dano, o.dir, true, p, false, { hs: 4, tonteia: 0.95, renova: true, empurra: 1.2, menos: -4 }) === 'acertou') this.conectou(); }
      }
      if (k >= 1) { this.vulto = null; this.v.multiplyScalar(0.1); }
    }
    /** Execução Carmesim: salta por cima do alvo e cai com as lâminas cruzadas. */
    passoSalto() {
      const o = this.salto, g = this.golpe, a = g.acerto[0] * 0.35, z = g.acerto[0] + (g.acerto[1] - g.acerto[0]) * 0.7, k = limita((this.b.tAcao - a) / (z - a), 0, 1); this.v.set(0, 0, 0); this.p.x = o.de.x + (o.ate.x - o.de.x) * suave(k); this.p.z = o.de.z + (o.ate.z - o.de.z) * suave(k); this.p.y = g.salta * (k < 0.6 ? Math.sin(k / 0.6 * Math.PI / 2) : 1 - ((k - 0.6) / 0.4) ** 2); this.noChao = k >= 1 || k === 0; this.vy = 0;
      if (k < 1) return; this.salto = null; this.p.y = 0; const E = this.nat.execucao, f = dirDe(this.dir), p = this.p.clone().addScaledVector(f, 0.8); som('lamina'); treme(0.18); para(3); fx.marcaX(p, f, E.raio * 0.85, E.espera * Q);
      this.depois(E.espera, () => { som('execucao'); treme(0.34); fx.execucao(p, E.raio); const r = this.rival; if (!r || r.fora || r.morto || r.p.y > 2) return; const d = r.p.clone().sub(p).setY(0), L = d.length(); if (L > E.raio + r.nat.raio * 0.5) return; if (L < 0.2) d.copy(f); else d.divideScalar(L); if (r.ferir(this.kit.H[2].dano, d, true, r.p.clone().add(V(0, 1.1, 0)), false, { hs: 7, derruba: true, empurra: 8 }) === 'acertou') this.conectou(); });
    }

    /** Corrente do Abismo: ele passa as três etapas no ar. Bote em arco baixo até o alvo, giro com os dois pés e a queda com as garras no chão. */
    passoBote(dt) {
      const o = this.bote, r = this.rival, B = this.nat.bote, y = this.p.y; o.t += dt; if (o.pego) o.pego += dt;
      if (o.fase === 0) {
        const k = Math.min(1, o.t / o.dura); if (o.pego) { this.v.multiplyScalar(Math.exp(-14 * dt)); this.p.y = Math.max(0, o.y0 + 0.12 * Math.sin(Math.min(1, o.pego / 0.26) * Math.PI) - Math.max(0, o.pego - 0.26) * 4); } // preso no alvo: paira à espera do segundo comando
        else { this.v.copy(o.dir).multiplyScalar(o.dist / o.dura * (1.35 - 0.7 * k)); this.p.y = B.alto * 4 * k * (1 - k); if (dt) fx.fumoDeEter(this.p.clone().setY(this.p.y + 0.7), o.dir.clone().negate(), 1); }
        if (!o.pego && r && !r.fora && !r.morto) {
          const d = r.p.clone().sub(this.p), alto = Math.abs(d.y); d.y = 0; const ao = d.dot(o.dir), lado = Math.abs(d.x * o.dir.z - d.z * o.dir.x);
          if (ao > -0.4 && ao < 1.55 + this.folga && lado < 0.8 + r.nat.raio && alto < 1.6) { const g = this.kit.H[0], q = r.ferir(g.dano, o.dir, false, r.p.clone().add(V(0, 1.4, 0)).addScaledVector(o.dir, -0.35), false, { hs: g.hs, resto: 34, mais: g.mais, menos: g.menos, empurra: 2.2, alvo: 'peito' }); if (q) { o.pego = dt || Q; o.y0 = Math.max(0.35, this.p.y); this.tCadeia = 0.62; som('garra'); if (q === 'acertou') this.conectou(g); } }
        }
        if ((k >= 1 && !o.pego) || (o.pego && this.p.y <= 0)) { this.bote = null; this.p.y = 0; this.vy = 0; this.noChao = true; this.v.multiplyScalar(0.25); fx.poeira(this.p, 10); return; }
      } else {
        const g = this.golpe, [t0, t1] = g?.acerto || [0.13, 0.23], t = this.b.tAcao;
        if (o.fase === 1) { const L = this.distancia() - this.folga; this.v.copy(dirDe(this.dir)).multiplyScalar(t < t0 && L > 1.5 ? 4 : 0.4); this.p.y = t < t1 ? o.y0 + (B.gira - o.y0) * suave(t / t0) : B.gira * (1 - ((t - t1) / 0.2) ** 2); }
        else { this.v.set(0, 0, 0); this.p.y = o.y0 * (1 - limita(t / (t0 * 0.92), 0, 1) ** 2.4); }
        if (this.p.y <= 0 && t > (o.fase === 1 ? t1 : 0)) { this.bote = null; this.p.y = 0; this.vy = 0; this.noChao = true; if (o.fase === 1) fx.poeira(this.p, 8); return; }
      }
      this.noChao = false; this.vy = (this.p.y - y) / Math.max(dt, 0.001);
    }

    // ---------- Brasa Latente e Colapso Solar ----------
    /** Uma zona nova. Perto demais de outra, só a reacende; passando do limite, a mais velha se apaga. */
    poeZona(p, raio) {
      const B = this.nat.brasaLatente, R = jogo.raio || RAIO, L = Math.hypot(p.x, p.z); if (!B || this.morto || jogo.abertura) return null; if (L > R - 0.3) p.multiplyScalar((R - 0.3) / L); p.y = 0; const perto = this.zonas.find((z) => !z.fim && Math.hypot(z.p.x - p.x, z.p.z - p.z) < 0.55);
      if (perto) { perto.fim = true; this.zonas = this.zonas.filter((z) => z !== perto); raio = Math.max(raio, perto.raio); } const era = fx.tinge(this), z = fx.zonaDeBrasa(p, raio, B.dura); fx.retinge(era); this.zonas.push(z); if (this.zonas.length > B.max) this.zonas.shift().fim = true; som('brasaPoe', this); this.b.carga = Math.max(this.b.carga, 0.6); return z;
    }
    /** Quem está em cima de uma zona e tenta sair do cerco (recua, pula ou esquiva) a detona. Ser empurrado para lá não conta. */
    passoZonas(dt) {
      this.zonas = this.zonas.filter((z) => !z.fim); const B = this.nat.brasaLatente, r = this.rival; if (!r || r.fora || r.morto || this.morto || this.tZona > 0 || this.colapso || r.agarrado) { if (r?.morto || this.morto) for (const z of this.zonas) z.fim = true; return; }
      const fora = V(r.p.x - this.p.x, 0, r.p.z - this.p.z).normalize(), foge = r.tDash > 0 || (!r.noChao && !r.voa && r.vy > 0 && r.p.y < 1.2) || (r.noChao && !r.travado && r.tBloq <= 0 && r.mov.dot(fora) > 0.25 && r.v.dot(fora) > B.passo * 0.6);
      for (const z of this.zonas) { const em = Math.hypot(r.p.x - z.p.x, r.p.z - z.p.z) < z.raio + r.nat.raio * 0.35; z.aceso += ((em ? 1.3 : 0.4 + 0.15 * this.zonas.length) - z.aceso) * amort(8, dt); if (em && foge && z.t > B.arma) { this.detona(z, B.dano); break; } }
    }
    /** O pilar solar: arranca o rival da fuga, na direção de quem o cerca, e o deixa pesado. */
    detona(z, dano) {
      const B = this.nat.brasaLatente, r = this.rival, d = this.p.clone().sub(r.p).setY(0).normalize(), era = fx.tinge(this); z.fim = true; this.tZona = B.espera; fx.detonaZona(z); som('pilar', this); treme(0.16); r.tDash = 0; r.invuln = 0; r.tEsquiva = 0; r.risco = false; r.b.raiz.visible = true; r.b.lado = 0; r.v.set(0, 0, 0);
      if (!r.noChao) { r.vy = Math.min(r.vy, 1); } if (r.ferir(dano, d, false, r.p.clone().add(V(0, 0.8, 0)), false, { hs: 5, resto: 22, mais: 6, empurra: 3.2, estilo: 'eclipse', alvo: 'perna' }) === 'acertou') this.conectou({}); r.lerdo = B.lerdo; this.b.gesto('rosna'); this.b.acender(this.b.visual.energia, 0.8); fx.retinge(era);
    }
    /** Aparo perfeito: a cinza corre até os pés de quem bateu, estoura e deixa ali uma zona já acesa. */
    semeiaNoAparo(q) { const B = this.nat.brasaLatente; fx.faixaDeCinza(this.p, q.p); som('pilar', this, { forca: 0.7, tom: 1.05 }); q.perde(B.castigo * (1 - q.nat.mitiga)); q.b.brilho = 1; q.lerdo = B.lerdo; if (q.hp <= 0 && !q.morto) return q.cai(q.p.clone().sub(this.p).setY(0).normalize()); const z = this.poeZona(q.p.clone(), B.apara); if (z) z.t = B.arma; }
    /** Colapso Solar: o sol negro puxa o rival e as zonas para debaixo dele, cai e estoura em volta. */
    passoColapso(dt) {
      const o = this.colapso, C = this.nat.colapso, r = this.rival, vivo = r && !r.fora && !r.morto, q = (o.t += dt) * 60, k = limita(q / C.junta, 0, 1); this.v.set(0, 0, 0); if (o.fim) { if (q > C.junta + C.cai + 14) this.colapso = null; return; }
      o.zs.forEach((z, i) => { z.p.lerpVectors(o.de[i], o.alvo, k ** 1.7); z.t = Math.min(z.t, 1); z.aceso = 1.5; if (dt) fx.sugaCinza(z.p, o.sol, 2); });
      if (dt && q < C.junta) {
        const a = Math.random() * Math.PI * 2, L = 2 + Math.random() * (C.puxao - 3); fx.sugaCinza(o.alvo.clone().add(V(Math.sin(a) * L, 0, Math.cos(a) * L)), o.sol, 2); if (Math.random() < 0.3) treme(0.03 + 0.05 * k);
        if (vivo && !(r.invuln > 0) && !r.agarrado) { const d = o.alvo.clone().sub(r.p).setY(0), D = d.length(); if (D < C.puxao && D > 0.35) { const f = C.puxa * limita(D / 1.6, 0.25, 1) * (0.45 + 0.55 * k) * (r.defende ? 0.5 : 1); d.divideScalar(D); r.emp.lerp(d.multiplyScalar(f), amort(14, dt)); r.lerdo = Math.max(r.lerdo, 0.2); if (r.noChao && r.pedido?.q === 'pulo') r.pedido = null; fx.puxaBrasa(r.b, o.sol, dt); } } // quem ele puxa ainda pode bater, defender e esquivar
      }
      if (q >= C.junta && !o.caiu) { o.caiu = true; som('colapsoPuxa', this, { forca: 0.7, tom: 0.8 }); } if (q < C.junta + C.cai) return;
      const n = o.zs.length, R = C.raio + C.maisRaio * n, g = this.kit.H[0]; o.fim = this.estourou = true; for (const z of o.zs) z.fim = true; this.zonas = this.zonas.filter((z) => !o.zs.includes(z)); som('colapso', this, { forca: 1 + 0.12 * n, tom: 0.94 - 0.03 * n }); som('subgrave'); treme(0.4 + 0.05 * n); para(5 + n); fx.colapsoSolar(o.alvo, R, n); this.b.gesto('rosna');
      if (!vivo || r.p.y > 2.6) return; const d = r.p.clone().sub(o.alvo).setY(0), L = d.length(); if (L > R + r.nat.raio * 0.5) return; const f = r.p.clone().sub(this.p).setY(0).normalize();
      if (r.ferir(g.dano * (1 + C.porZona * n), f, true, r.p.clone().add(V(0, 1.1, 0)).addScaledVector(f, -r.nat.raio * 0.6), false, { hs: g.hs, resto: 28, mais: 4, menos: g.menos, final: true, lanca: C.lanca, malabares: 1, empurra: C.empurra + C.mais * n, parede: n > 0, alvo: 'peito', estilo: 'eclipse' }) === 'acertou') { r.lerdo = this.nat.brasaLatente.lerdo; this.conectou({ forte: true }); }
    }

    /** Destilação Rubra: o bando chega, ergue o rival e o deita no ar; as seringas entram uma a uma e se enchem; o punho fecha e tudo estoura. Quem defende só leva os corvos; quem esquiva, nada. */
    passoConsulta(dt) {
      const o = this.consulta, D = this.nat.destila, r = this.rival, g = this.kit.H[0], ia = o.t, q = o.t += dt * 60, vez = (x) => ia < x && q >= x, vivo = r && !r.fora && !r.morto, f = dirDe(this.dir); this.v.set(0, 0, 0); this.encara(10);
      const larga = () => { o.largou = true; this.consulta = null; this.b.tAcao = Math.max(this.b.tAcao, this.b.acoes.habilidade.acerto[1]); }, total = g.dano + D.porCarga * (o.n - D.seringas) + (o.n - D.seringas >= this.nat.infecta.max ? D.detona : 0), no = () => r.p.clone().add(V(0, 0.95, 0)).addScaledVector(f, -0.35);
      if (!o.pego) {
        if (q < o.chega) return; if (!vivo || !o.segue || this.distancia() > D.alcance + 1.6 || r.agarrado || r.sumiu > 0 || r.p.y > 2.8) return larga(); if (r.invuln > 0) { if (r.tEsquiva > 0) r.escapou(); return larga(); }
        const z = r.ferir(total * D.parte, f, false, no(), false, { hs: 4, resto: 40, mais: 6, menos: 2, empurra: 0, recuo: 3, alvo: 'peito' }); if (z !== 'acertou') { fx.fumo(no(), f, 8, { f: 3 }); return larga(); }
        this.conectou({}, true); if (r.morto) return larga(); o.pego = true; o.y0 = r.p.y; som('nevoaBico', this); som('corvos', this); treme(0.12); r.tonto = 0; r.voa = true; r.noChao = false; r.malabares = 0; r.b.fazer('voo');
      }
      if (!vivo) return this.fechaConsulta(o, false, larga);
      const k = limita((q - o.chega) / 16, 0, 1), s = k * k * (3 - 2 * k); r.voa = true; r.noChao = false; r.vy = 25 * dt; r.v.set(0, 0, 0); r.emp.multiplyScalar(0.6); r.p.y = o.y0 + (D.ergue - o.y0) * s + 0.05 * Math.sin(q * 0.12) * s; r.tDano = r.tonto = 0; r.malabares = 0; r.defende = false; r.dir = this.dir + Math.PI; r.b.corBrilho = r.febreDe(); if (r.acao !== 'voo') r.b.fazer('voo');
      for (let i = 0; i < o.n; i++) {
        if (!vez(o.chega + D.monta + i * D.ritmo)) continue; o.cravou = i + 1; o.tCrava[i] = q; const p = r.b.osso('Spine2', V()); som('garra', this, { forca: 0.7 }); som('infecta', this, { tom: 0.96 + 0.05 * i }); this.cura(D.cura);
        r.ferir(total * (1 - D.parte - D.final) / o.n, f, false, p, false, { hs: 3, junto: true, final: true, empurra: 0, alvo: 'peito' }); fx.espasmo(r.b, 3); if (r.morto) return this.fechaConsulta(o, false, larga);
      }
      if (vez(o.chega + D.monta + (o.n - 1) * D.ritmo + 4)) som('febre', this); if (q >= o.chega + D.monta + (o.n - 1) * D.ritmo + D.fecha) this.fechaConsulta(o, true, larga, total * D.final, no);
    }
    fechaConsulta(o, bate, larga, dano, no) {
      const r = this.rival, f = dirDe(this.dir), k = limita((o.n - this.nat.destila.seringas) / this.nat.infecta.max, 0, 1), p = r.p.clone(); o.estourou = true; larga(); som('explosao', this, { forca: 0.95 + 0.3 * k, tom: 0.96 - 0.06 * k }); som('ruptura'); som('frasco', this); if (k >= 1) som('subgrave'); treme(0.24 + 0.16 * k); para(5 + Math.round(3 * k)); fx.estouraFebre(p, k); fx.destilado(r.b.osso('Spine2', V()), (x) => this.b.osso('RightHand', x), 5 + 2 * o.n);
      if (!bate) return; const q = r.ferir(dano, f, true, no(), false, { hs: 7, junto: true, final: true, derruba: true, empurra: 5 + 6 * k, parede: k >= 1, alvo: 'barriga' }); r.infeccao = 0; if (q === 'acertou') { this.conectou({ forte: true }); this.infecta(1); }
    }

    // ---------- agarrão ----------
    passoAgarrao(t, dt_ = 1 / 60) {
      const o = this.vitima, s = this.b.acoes.arremessar.solta, modo = this.nat.agarra, f = dirDe(this.dir), A = this.kit.danoA, G = this.pegada, perto = 1.12 + this.folga * 0.6, solta = () => { this.pego = false; this.b.segura = null; endireita(o); o.p.y = 0; o.prende(); o.invuln = 0; o.defende = false; }, vez = (quando, n) => t >= quando && G.fase < n && (G.fase = n, true);
      const coro = this.coro?.minhas.length ? 1.2 : 1; // com uma alma no campo, o agarrão pesa mais
      if (modo === 'pulso') return nucleo.agarrao(this, o, t, dt_, { vez, solta, A, G, f, perto }); if (modo === 'chaveGelo') return this.codigo.agarrao(o, t, dt_, { vez, solta, A, G, f, perto }); if (modo === 'tectonica') return this.codigo.prensa(o, t, dt_, { vez, solta, A, G, f, perto }); if (modo === 'drenoFantasma') return this.codigo.dreno(o, t, dt_, { vez, solta, A, G, f, perto });
      if (modo === 'giro') { // sobe deitado acima da cabeça, dá meia-volta nas mãos do Bruto e é lançado de costas no chão
        { this.dir = G.dir + Math.PI * suave((t - 0.16) / 0.26); this.b.raiz.rotation.y = this.dir; f.copy(dirDe(this.dir)); if (t > 0.16 && t < 0.42) fx.sulco(this.b); }
        // a bacia dele fica em cima das duas mãos; quando os braços descem, ele sai delas e vai de costas ao chão
        this.b.segura = t < 0.12 ? { y: -0.35, k: 0.8 } : null; if (t > 0.07 && G.fase < 1) { G.fase = 1; o.b.fazer('carregado'); } o.dir = Math.atan2(-f.x, -f.z); o.b.raiz.rotation.y = o.dir;
        const q = this.b.sk.maos, h = o.b.sk.P.Hips, m = ta.copy(q.Left).add(q.Right).multiplyScalar(0.5).applyAxisAngle(CIMA, this.b.raiz.rotation.y).add(this.p).addScaledVector(f, -0.12), c = tb.copy(h).applyAxisAngle(CIMA, o.dir), fora = 1.75 + this.folga * 0.4, vai = limita((t - (s - 0.13)) / 0.13, 0, 1);
        m.y += 0.2 * o.b.nLargo; m.sub(c); const k = suave((t - 0.05) / 0.17), chao = tc.copy(this.p).addScaledVector(f, fora); o.p.lerpVectors(td.copy(this.p).addScaledVector(f, perto), m, k); if (vai > 0) { G.de ??= o.p.clone(); o.p.lerpVectors(G.de, chao, vai); o.p.y = G.de.y * (1 - vai * vai); }
        if (t >= s) { solta(); o.p.copy(chao).setY(0); o.prende(); o.ferir(A, f, true, o.p.clone().add(V(0, 0.45, 0)), false, { hs: 8 }); if (o.acao === 'tombo') o.b.deita(); o.emp.multiplyScalar(0.7); fx.pancada(o.p, 2.1, 'pedra'); fx.cratera(o.p, 1.6); treme(0.24); }
        return;
      }
      if (modo === 'varre') { // karatê: puxa pela manga, a perna dele sai do chão, ele cai atravessado e o soco desce em cima
        const k = suave((t - 0.21) / 0.2); this.b.segura = t < 0.24 ? { y: -0.25 - t, k: 0.8 * suave(t / 0.06) } : null; o.dir = G.dir + Math.PI - 1.15 * k; o.b.raiz.rotation.y = o.dir;
        o.p.copy(this.p).addScaledVector(f, perto - 0.08 + 0.14 * k); o.p.y = 0.16 * Math.sin(Math.PI * k); if (vez(0.13, 1)) som('chute', this);
        if (vez(0.24, 2)) { som('acerto'); fx.arco(this, { incl: 0.06, de: -1.1, ate: 1.3, raio: 1.35, alto: 0.2 }, true, this.nat.estilo); fx.impacto(o.p.clone().setY(0.35).addScaledVector(f, -0.25), dirDe(G.dir + 1.5), false, this.nat.estilo); o.b.fazer('presoChao'); o.perde(A * 0.2); o.b.brilho = 1; para(4); jogo.abalado = o; }
        if (vez(0.4, 3)) { som('queda', o); treme(0.12); fx.poeira(o.p.clone().setY(0), 12, 3.2); fx.anel(o.p.clone().setY(0), COR.golpe, 0.3, 1.6, 0.35, { chao: true }); o.perde(A * 0.15); }
        if (vez(s, 4)) { solta(); som('forte'); treme(0.2); const g = dirDe(o.dir).negate(), peito = o.p.clone().add(V(0, 0.3, 0)).addScaledVector(g, 0.35); fx.pancada(o.p, 1.5, this.nat.estilo); fx.impacto(peito, f, true, this.nat.estilo); o.ferir(A * 0.65, g, true, peito, false, { hs: 9, derruba: true, empurra: 1.5 }); if (o.acao === 'tombo') o.b.deita(); }
        return;
      }
      if (modo === 'mumia') { // as faixas saem dos pulsos, dão voltas no rival, puxam e o jogam de costas na areia
        const L0 = (G.longe ??= Math.max(perto, this.distancia())), enrola = suave((t - 0.06) / 0.26), puxa = suave((t - 0.36) / 0.16), sobe = limita((t - 0.52) / (s - 0.52), 0, 1), fora = 1.7 + this.folga * 0.4; o.dir = G.dir + Math.PI - (t < 0.4 ? TAU_ * 2 * enrola : 0); o.b.raiz.rotation.y = o.dir;
        if (vez(0.05, 1)) { som('agarrar', this); som('chicote', this); fx.enfaixa(this.b, o.b, s, () => this.pego && this.vitima === o); } if (vez(0.32, 2)) { som('levanta', this); o.perde(A * 0.2); o.b.fazer('presoBate'); o.b.brilho = 0.6; para(3); jogo.abalado = o; } if (vez(0.52, 3)) { o.b.fazer('carregado'); som('esquiva', this); fx.graos(o.p.clone().setY(0.1), 14, { f: 2.6, cima: 1.2 }); }
        const longe = passaDe(L0, perto + 0.1, puxa); o.p.copy(this.p).addScaledVector(f, sobe > 0 ? passaDe(perto + 0.1, fora, sobe) : longe); o.p.y = sobe > 0 ? 1.55 * Math.sin(Math.PI * Math.min(1, sobe * 1.02) ** 1.5) : 0.1 * Math.sin(Math.PI * puxa); this.b.segura = null;
        if (vez(s, 4)) { solta(); o.p.copy(this.p).addScaledVector(f, fora).setY(0); o.prende(); som('terremoto'); som('areia', this); treme(0.24); fx.pancada(o.p.clone(), 2, 'areia'); fx.cratera(o.p.clone(), 1.3); o.ferir(A * 0.8, f, true, o.p.clone().add(V(0, 0.45, 0)), false, { hs: 8, derruba: true, empurra: 1.2 }); if (o.acao === 'tombo') { o.b.deita(); o.invuln = Math.min(o.invuln, o.levanta - 0.2); } }
        return;
      }
      if (modo === 'eclipse') { // Correntes do Eclipse: enrolam, puxam, erguem o rival no ar e o descem em cima da brasa mais próxima
        const L0 = (G.longe ??= Math.max(perto, this.distancia())), longe = 1.55 + this.folga * 0.5; if (!G.alvo) { const z = (G.zona = this.zonas.filter((z) => !z.fim && Math.hypot(z.p.x - this.p.x, z.p.z - this.p.z) < 5).sort((x, y) => x.p.distanceTo(this.p) - y.p.distanceTo(this.p))[0] || null); G.alvo = z ? z.p.clone() : this.p.clone().addScaledVector(f, 2.3 + this.folga * 0.4).setY(0); if (z) z.t = Math.min(z.t, z.dura - 2); const v = G.alvo.clone().sub(this.p); G.gira = v.length() > 0.7 ? difAng(Math.atan2(v.x, v.z), G.dir) : 0; }
        this.dir = G.dir + G.gira * suave((t - 0.44) / 0.3); this.b.raiz.rotation.y = this.dir; f.copy(dirDe(this.dir)); this.b.segura = null; o.dir = this.dir + Math.PI; o.b.raiz.rotation.y = o.dir; o.v.set(0, 0, 0); o.emp.set(0, 0, 0);
        const puxa = suave((t - 0.18) / 0.22), sobe = suave((t - 0.52) / 0.24), cai = limita((t - 0.77) / (s - 0.77), 0, 1); o.p.copy(this.p).addScaledVector(f, passaDe(L0, longe, puxa)); o.p.y = 1.75 * sobe + 0.1 * Math.sin(Math.PI * puxa); if (cai > 0) { G.de ??= o.p.clone(); o.p.lerpVectors(G.de, G.alvo, cai); o.p.y = G.de.y * (1 - cai ** 2) + 0.35 * Math.sin(Math.PI * cai) * (1 - cai); }
        if (vez(0.04, 1)) { som('agarrar', this); } if (vez(0.2, 2)) { som('acerto', o); som('correnteSolar', this); o.perde(A * 0.12); o.b.brilho = 1; o.b.corBrilho = brasaDe(this); para(3); jogo.abalado = o; } if (vez(0.5, 3)) { o.b.fazer('carregado'); som('levanta', this); this.fala('forte'); o.perde(A * 0.08); } if (t > 0.2 && dt_) { o.b.osso('Spine2', ta); fx.brasas(ta, 1, { raio: 0.35, f: 0.9, d: 0.6 }); }
        if (vez(s, 4)) { solta(); o.p.copy(G.alvo).setY(0); o.prende(); const z = G.zona && !G.zona.fim ? G.zona : null; if (z) { z.fim = true; } som('terremoto'); som('pilar', this); treme(0.26); fx.pancada(o.p.clone(), 2, 'eclipse'); fx.cratera(o.p.clone(), 1.3, fx.tinta(BRASA.fogo)); fx.pilarSolar(o.p, z ? 1.35 : 0.85, z ? 4 : 2.6); this.tZona = 0.5; o.ferir(A * 0.8 + (z ? this.nat.brasaLatente.castigo : 0), f, true, o.p.clone().add(V(0, 0.45, 0)), false, { hs: 9, derruba: true, empurra: 1.4, estilo: 'eclipse' }); if (o.acao === 'tombo') { o.b.deita(); o.invuln = Math.min(o.invuln, o.levanta - 0.2); } if (o.hp > 0) o.lerdo = 1.6; if (!z) this.poeZona(o.p.clone(), 0.85); this.conectou({ forte: true }); }
        return;
      }
      if (modo === 'marionete') { // Laço do Corvo: chute na barriga, a mão no pescoço, chão, dois tiros no peito, e o gato cai em cima dele
        const longe = 1.02 + this.folga * 0.7, b = this.b, ergue = suave((t - 0.2) / 0.2), cai = limita((t - 0.7) / 0.14, 0, 1); o.dir = G.dir + Math.PI; o.b.raiz.rotation.y = o.dir; o.v.set(0, 0, 0); o.emp.set(0, 0, 0);
        const peito = () => o.b.osso('Spine2', V()).add(V(0, 0.16 + 0.1 * o.b.nLargo, 0)), d0 = Math.max(longe, Math.min(this.distancia(), 1.75 + this.folga)); G.longe ??= d0; const recua = suave(t / 0.1) * (1 - suave((t - 0.12) / 0.14)); o.p.copy(this.p).addScaledVector(f, passaDe(G.longe, longe, suave((t - 0.12) / 0.16)) + 0.12 * recua + 0.16 * cai); o.p.y = 0.2 * ergue * (1 - cai * cai);
        b.segura = t > 0.16 && t < 0.86 ? { em: { Left: ['Neck', 0.95 * suave((t - 0.16) / 0.08), 0, 0.01, 0.07] } } : null;
        if (vez(0, 1)) { som('forte'); o.perde(A * 0.14); o.b.fazer('presoBate'); o.b.brilho = 1; fx.impacto(o.p.clone().setY(1.05).addScaledVector(f, -o.nat.raio * 0.6), f, true, 'palha'); fx.palhinha(o.p.clone().setY(1.1), 8); para(5); treme(0.1); jogo.abalado = o; }
        if (vez(0.22, 2)) { som('agarrar', this); o.b.fazer('presoPescoco'); this.fala('golpe', 0.8); } if (vez(0.7, 3)) { o.b.fazer('presoChao'); som('esquiva', this); }
        if (vez(0.84, 4)) { som('terremoto'); som('queda', o); treme(0.2); const p = o.p.clone().addScaledVector(f, 0.55).setY(0); fx.pancada(p, 1.8, 'palha'); fx.cratera(p, 1.1); o.perde(A * 0.18); o.b.brilho = 1; para(5); jogo.abalado = o; }
        const atira = (quando, n) => { if (!vez(quando, n)) return; const p = V(), q = peito(), cheia = (o.pavor || 0) / this.nat.pavor.max; b.estopa.boca(p); const d = q.clone().sub(p).normalize(); b.estopa.atira(1); som('tiro', this, { forca: 0.9, tom: 1.04 - 0.1 * cheia }); fx.disparo(p, d, cheia, true); fx.balaBate(q, d, cheia); treme(0.09); o.perde(A * 0.16); o.b.brilho = 1; o.b.molas.chuta('qy', -1.4); o.b.molas.chuta('hi', 120); para(3); jogo.abalado = o; };
        if (vez(1.36, 5)) this.gato?.pisoteia(this, peito, s - 1.36); atira(1.42, 6); atira(1.72, 7);
        if (vez(s, 8)) { solta(); som('trombada'); treme(0.18); const p = peito(); fx.impacto(p, V(0, -1, 0), true, 'palha'); fx.poeira(p.clone().setY(0), 12, 3); o.ferir(A * 0.36, f, true, p, false, { hs: 8, derruba: true, empurra: 0.4 }); if (o.acao === 'tombo') { o.b.deita(); o.invuln = Math.min(o.invuln, o.levanta - 0.2); } if (o.hp > 0) { this.assombra(1); o.incendeia(this.nat.pavor.fogo); } }
        return;
      }
      if (modo === 'extincao') { // Extinção: a chifrada o joga para o alto, a mão o pega pelo pé na descida, três pancadas no chão, um lado de cada vez, e longe
        const pesado = 0.34 * this.folga, H0 = this.b.osso('RightHand', V()), GR = Math.PI / 180, bate = BATE.findIndex((q) => t < q + 0.09); this.b.segura = null; o.v.set(0, 0, 0); o.emp.set(0, 0, 0);
        // para onde ele bate: um lado, o outro, e à frente
        const lados = [0.62, -0.62, 0.34, 0], vira = (i) => suave((t - (BATE[i - 1] ?? 0.55) - 0.09) / 0.22), i = bate < 0 ? 3 : bate; if (t > 0.56) { this.dir = G.dir + passaDe(i ? lados[i - 1] : 0, lados[i], vira(i)); this.b.raiz.rotation.y = this.dir; f.copy(dirDe(this.dir)); } o.dir = this.dir + Math.PI;
        // `g`: para onde o corpo dele aponta, dos pés à cabeça, em graus: 90 de pé, 0 deitado à frente, -90 de cabeça para baixo
        let g; if (t < 0.58) { g = 90 - 150 * suave((t - 0.03) / 0.5); const k = limita(t / 0.58, 0, 1), x = passaDe(1.15 + pesado, 0.95 + pesado, k), y = 3.1 * 4 * k * (1 - k) * 0.62; const cm = ta.copy(this.p).addScaledVector(f, x); cm.y = 0.95 + y + 0.35 * k; endireita(o, (90 - g) * -GR); const h = tb.copy(o.b.sk.P.Hips).applyQuaternion(o.b.raiz.quaternion); G.ar = cm.sub(h).clone(); }
        const chao = Math.asin(limita((0.24 - H0.y) / 1.35, -0.7, 0.5)) / GR; if (t >= 0.58) { if (i < 3) { const de = i ? BATE[i - 1] + 0.09 : 0.58, topo = BATE[i] - 0.13, a0 = i ? G.g0 ?? 0 : -60; g = t < topo ? passaDe(a0, 118, suave((t - de) / (topo - de))) : passaDe(118, chao, limita((t - topo) / 0.13, 0, 1) ** 1.4); if (t >= BATE[i]) G.g0 = g = chao; } else g = t < 2.12 ? passaDe(G.g0 ?? 0, 112, suave((t - 1.95) / 0.17)) : passaDe(112, 26, limita((t - 2.12) / (s - 2.12), 0, 1)); }
        endireita(o, (90 - g) * -GR); const pe = tc.copy(o.b.sk.P.RightFoot).applyQuaternion(o.b.raiz.quaternion), na = td.copy(H0).sub(pe), w = suave((t - 0.46) / 0.12); o.p.copy(G.ar || na).lerp(na, w); if (t < 0.12) o.p.lerp(G.centro, 1 - suave(t / 0.12));
        if (vez(0, 1)) { som('acerto', o); som('forte'); som('pedra', this); o.perde(A * 0.14); o.b.fazer('presoBate'); o.b.brilho = 1; fx.impacto(o.p.clone().setY(1.1).addScaledVector(f, -0.3), CIMA, true, 'fossil'); fx.lascas(o.p.clone().setY(1.1), 10, { f: 5 }); para(6); treme(0.16); jogo.abalado = o; } if (vez(0.06, 2)) { o.b.fazer('presoPe'); som('rugeEra', this); } if (vez(0.56, 3)) { som('agarrar', this); som('manoplas'); para(2); }
        BATE.forEach((q, n) => { if (vez(q, 4 + n)) { const p = this.p.clone().addScaledVector(f, 1.9 + pesado).setY(0); som('terremoto', this, { tom: 1 - 0.05 * n }); som('queda', o); if (n === 2) som('subgrave'); treme(0.22 + 0.05 * n); fx.pancada(p, 1.8 + 0.25 * n, 'pedra'); fx.cratera(p, 1.2 + 0.2 * n); fx.lascas(p.clone().setY(0.3), 9 + 4 * n, { f: 5 }); o.perde(A * 0.16); o.b.brilho = 1; para(5 + n); jogo.abalado = o; } });
        if (vez(1.95, 7)) som('esquiva', this);
        if (vez(s, 8)) { const n = this.impeto, y = Math.max(0.3, H0.y - 0.2); solta(); o.p.copy(this.p).addScaledVector(f, 1.35 + pesado).setY(y); som('forte'); som('rugeEra', this); treme(0.2); o.ferir(A * 0.38, f, true, o.p.clone().add(V(0, 0.5, 0)), false, { hs: 9, empurra: 19, derruba: true, parede: true, lanca: 3.6, estilo: 'fossil' }); this.conectou({ forte: true }); if (n) this.acelera(1); }
        return;
      }
      if (modo === 'colapsa') { // Colapso de Joelhos: a mão livre desce e as pernas dele deixam de existir. Depois, a sola no peito, sem pressa
        const cai = suave((t - 0.28) / 0.2); this.b.segura = null; o.dir = Math.atan2(-f.x, -f.z); o.b.raiz.rotation.y = o.dir; o.v.set(0, 0, 0); o.emp.set(0, 0, 0); o.p.copy(this.p).addScaledVector(f, 1.34 + this.folga * 0.6); if (t < 0.18) o.p.lerp(G.centro, 1 - suave(t / 0.18)); o.p.y = 0; o.semDash = 0.65;
        if (vez(0.04, 1)) { som('olho', this); fx.olhoDoVazio(this.b, 1.2, 0.3); } if (vez(0.26, 2)) { som('negacao', this); for (const l of ['Left', 'Right']) fx.buraco(o.b.osso(l + 'Leg', V()), 0.5, 0.4); o.b.fazer('presoJoelho'); o.b.brilho = 0.6; o.perde(A * 0.2); para(5); jogo.abalado = o; }
        if (vez(0.46, 3)) { som('queda', o); treme(0.13); fx.poeira(o.p.clone().setY(0), 12, 2.6); fx.anel(o.p.clone().setY(0), '#c6cfdb', 0.9, 0.2, 0.3, { chao: true, lados: 40 }); o.perde(A * 0.12); } if (cai > 0 && cai < 1 && dt_) fx.estilhaca(o.b.osso('LeftLeg', V()), 1, ['#c6cfdb', '#0b0a12'], { f: 0.8, g: -1, t: 0.07, d: 0.4, raio: 0.3 }); if (vez(0.96, 4)) som('chute', this);
        if (vez(s, 5)) { solta(); const p = o.b.osso('Spine2', V()).addScaledVector(f, -0.3); som('forte'); this.fala('forte'); treme(0.18); o.ferir(A * 0.68, f, true, p, false, { hs: 8, empurra: 12, derruba: true, parede: true, estilo: 'vazio' }); this.conectou({ forte: true }); }
        return;
      }
      if (modo === 'inocula') { // Inoculação: o braço dele vai para trás das costas, a agulha entra no pescoço, o êmbolo desce até o fim, e a sola o manda embora com a praga no corpo
        const b = this.b, gira = suave((t - 0.12) / 0.3), longe = passaDe(1.12 + this.folga * 0.6, 0.66 + this.folga * 0.5 + o.nat.raio * 0.24, gira), crava = suave((t - 0.8) / 0.09) * (1 - suave((t - 1.26) / 0.1)), empurra = suave((t - 1.4) / 0.2); o.dir = G.dir + Math.PI * (1 - gira); o.b.raiz.rotation.y = o.dir; o.v.set(0, 0, 0); o.emp.set(0, 0, 0);
        const S = V(f.z, 0, -f.x); o.p.copy(this.p).addScaledVector(f, longe + 0.3 * empurra).addScaledVector(S, 0.3 * Math.sin(Math.PI * gira)); if (t < 0.1) o.p.lerp(G.centro, 1 - suave(t / 0.1)); o.p.y = 0;
        b.segura = t < 1.42 ? { em: { Right: [t < 0.3 ? 'RightHand' : 'RightForeArm', 0.95 * suave(t / 0.07), 0, 0, t < 0.3 ? 0 : -0.04], Left: ['Neck', 0.95 * crava, 0.25, 0.1, -0.1] } } : null;
        if (vez(0.04, 1)) { som('garra'); som('agarrar', this); const p = o.b.osso('RightHand', V()); fx.impacto(p, f, false, 'peste'); o.perde(A * 0.1); o.b.brilho = 0.8; para(3); jogo.abalado = o; } if (vez(0.16, 2)) { o.b.fazer('presoChave'); som('esquiva', this); } if (vez(0.42, 3)) { som('acerto', o); o.perde(A * 0.12); o.b.brilho = 0.8; para(3); }
        if (vez(0.52, 4)) { som('frascoSaca', this); fx.seringa(b, 0.98, () => (b.tAcao > 0.78 && b.tAcao < 1.34 && this.vitima === o ? o.b.osso('Neck', V()) : null), () => 1 - limita((b.tAcao - 0.94) / 0.3, 0, 1)); }
        if (vez(0.9, 5)) { som('acerto', o); som('chiado', this); o.perde(A * 0.18); o.b.brilho = 1; para(5); jogo.abalado = o; fx.estilhaca(o.b.osso('Neck', V()), 8, [b.visual.energia], { f: 3, g: 6, t: 0.08, d: 0.35, dir: f.clone().negate() }); } if (t > 0.92 && t < 1.42) { if (dt_) fx.dose(b, o.b); b.pressao = 3; o.b.corBrilho = FEBRE.set(b.visual.energia); o.b.brilho = Math.max(o.b.brilho, 0.35 + 0.25 * Math.sin(t * 40)); } if (vez(1.24, 6)) this.infecta(3, o.b.osso('Neck', V()));
        if (vez(s, 7)) { solta(); const p = o.p.clone().add(V(0, 1.15, 0)).addScaledVector(f, -o.nat.raio * 0.5); som('chute', this); som('forte'); this.fala('forte'); treme(0.14); o.ferir(A * 0.6, f, true, p, false, { hs: 8, empurra: 16, derruba: true, parede: true, estilo: 'peste' }); this.emp.addScaledVector(f, -1.5); this.conectou({ forte: true }); }
        return;
      }
      const fica = modo === 'volta' || modo === 'lotus'; o.p.copy(fica ? G.centro : this.p).addScaledVector(f, fica ? 0 : perto); o.p.y = 0; this.b.segura = fica ? null : { y: -0.1, k: 0.75 * suave(t / 0.08) }; const meio = o.p.clone().add(V(0, 1.35, 0)).addScaledVector(f, -0.3);
      /** Um golpe com o rival ainda preso: ele dobra em cima dele. */
      const castiga = (quando, n, parte, alto, estilo, voz) => { if (!vez(quando, n)) return; som('acerto'); if (voz) som(voz); const p = o.p.clone().add(V(0, alto, 0)).addScaledVector(f, -r0); fx.impacto(p, f, n > 1, estilo); o.perde(A * parte); o.b.fazer('presoBate'); o.b.brilho = 1; para(4); treme(0.07); jogo.abalado = o; }, r0 = o.nat.raio * 0.7;
      if (modo === 'empala') { // atravessa, ergue na ponta da lança e arremessa por cima da cabeça
        const b = this.b, w = suave((t - 0.02) / 0.12), solto = 0.74; b.haste(ta, tb); const m = tc.copy(tb).lerp(ta, 0.2), h = td.copy(o.b.sk.P.Hips).applyAxisAngle(CIMA, o.dir); if (t > 0.1 && G.fase < 1) { G.fase = 1; o.b.fazer('carregado'); som('empala'); fx.impacto(tb.clone(), f, true, 'aco'); o.perde(A * 0.35); o.b.brilho = 1; para(5); jogo.abalado = o; }
        o.dir = Math.atan2(-f.x, -f.z); o.b.raiz.rotation.y = o.dir; o.p.copy(this.p).addScaledVector(f, perto + 0.8); if (t < solto) { m.sub(h); m.y = Math.max(0, m.y); o.p.lerp(m, w); G.de = o.p.clone(); } else { const k = limita((t - solto) / 0.1, 0, 1), chao = this.p.clone().addScaledVector(f, -2.3 - this.folga); o.p.lerpVectors(G.de, chao, k); o.p.y = G.de.y * (1 - k * k); }
        if (t > 0.18 && t < solto) fx.brasasDaLanca(b); if (t >= 0.84 && G.fase < 2) { G.fase = 2; const g = f.clone().negate(); solta(); o.p.y = 0; o.prende(); som('terremoto'); som('ruptura'); treme(0.24); fx.cravada(o.p.clone(), 2.1, b); o.fendas = 0; o.ferir(A * 0.65, g, true, o.p.clone().add(V(0, 0.5, 0)), false, { hs: 7, derruba: true, empurra: 3 }); if (o.acao === 'tombo') o.b.deita(); }
        return;
      }
      if (modo === 'lotus') { // atravessa o alvo, para de costas, guarda a lâmina, e o corte em X floresce nele
        const de = (G.de ??= this.p.clone()), k = suave((t - 0.03) / 0.13), g = dirDe(G.dir); this.b.segura = null; this.p.lerpVectors(de, G.centro.clone().addScaledVector(g, 1.9 + this.folga), k).setY(0); this.v.set(0, 0, 0); if (t < 0.18 && t > 0.02) { fx.fantasma(this.b, [COR.carmesim, '#f3e4e0'], 0.24, 0.32); fx.petalas(this.p.clone().setY(1), 3, { f: 2.4, raio: 0.5 }); }
        if (vez(0.08, 1)) { som('katana'); fx.risco(G.centro.clone().addScaledVector(g, -1.5).setY(1.25), G.centro.clone().addScaledVector(g, 1.6).setY(1.3), '#ffffff', 0.32); } if (vez(0.4, 2)) som('shing');
        if (vez(0.41, 3)) { solta(); o.tDano = 0.4; som('florada'); som('forte'); treme(0.2); fx.xisFloral(o.p.clone().setY(1.25), g); o.ferir(A, g.clone().negate(), true, o.p.clone().add(V(0, 1.3, 0)), false, { hs: 8, derruba: true, empurra: 4, estilo: 'flor' }); this.conectou(); }
        return;
      }
      if (modo === 'injeta') { // crava a garra, bombeia ácido e chuta
        if (vez(0.15, 1)) { som('acerto'); fx.goteja(meio, 10); o.perde(A * 0.3); o.b.brilho = 1; para(4); jogo.abalado = o; } if (t > 0.15 && t < 0.42) { fx.goteja(meio, 1); this.b.cor.acende.value.set(COR.bile); this.b.cor.acendeK.value = 0.5 + 0.5 * Math.sin(t * 50); o.b.corBrilho = VERDE; o.b.brilho = 0.6; }
        if (vez(0.42, 2)) { o.envenena(1, meio, f); som('lodo'); } if (vez(0.56, 3)) { solta(); o.ferir(A * 0.7, f, true, meio, false, { hs: 6, empurra: 12, derruba: true, estilo: 'acido' }); this.emp.addScaledVector(f, -3); }
      } else if (modo === 'prensa') { // prende contra o escudo, ou contra a haste da lança, e estoura para a frente
        const L = this.b.lanca; if (vez(0.2, 1)) { som(L ? 'def_haste' : 'escudo'); if (!L) fx.absorve(meio, f, 4); } if (vez(0.43, 2)) { solta(); this.emp.addScaledVector(f, 5); som('trombada'); fx.trombada(this, f, true); if (L) { this.b.haste(ta, tb); fx.risco(ta.clone(), tb.clone(), COR.forte, 0.3); } else fx.pulso(meio, f, 1.8); o.ferir(A, f, true, meio, false, { hs: 7, empurra: 14, derruba: true }); }
      } else if (modo === 'descarga') { // clinche: duas joelhadas com a nuca presa, e a caldeira do peito descarrega
        castiga(0.24, 1, 0.12, 1.05, 'vapor'); castiga(0.52, 2, 0.13, 1.1, 'vapor', 'vapor'); if (t > 0.6 && t < s) { fx.caldeira(this.b); this.b.segura = null; } if (vez(s, 3)) { solta(); som('jato'); fx.descarga(this.p.clone().add(V(0, 1.45, 0)).addScaledVector(f, 0.5), f); this.emp.addScaledVector(f, -3); o.ferir(A * 0.75, f, true, meio, false, { hs: 6, empurra: 14, derruba: true }); this.sobePressao(o.p); }
      } else if (modo === 'cobranca') { // ergue pelo colarinho com um braço só, sopra a fumaça na cara dele e dá baixa com o pistão à queima-roupa
        const alto = 0.62 * suave((t - 0.08) / 0.26) * (t < s ? 1 : 0), longe = 1.2 + this.folga * 0.6; this.b.segura = null; o.dir = Math.atan2(-f.x, -f.z); o.b.raiz.rotation.y = o.dir; o.p.copy(this.p).addScaledVector(f, longe); if (t < 0.16) o.p.lerp(G.centro, 1 - suave(t / 0.16)); o.p.y = alto;
        if (vez(0.05, 1)) { som('agarrar', this); som('manoplas'); fx.poeira(o.p.clone().setY(0), 6, 2.2); } if (t > 0.5 && t < 0.92) fx.sopra(this.b, dt_, 1.25); if (vez(0.5, 2)) { som('vapor'); this.intimida(true); }
        if (vez(s, 3)) { solta(); this.b.osso('RightHand', ta); const m = ta.clone().addScaledVector(f, 0.25); som('jato'); som('subgrave'); treme(0.26); fx.estouraAmbar(m, f, true); fx.vapor(m, f, 8, { f: 5, r: 0.14, d: 0.5, abre: 0.6, atrito: 3.4, cor: ['#d9d5df', '#a29cae'] }); fx.mostrador(o.p, 1.7, 0.7, { voltas: 1 }); this.emp.addScaledVector(f, -1.5); o.ferir(A, f, true, m, false, { hs: 10, empurra: 17, derruba: true, parede: true, estilo: 'tempo' }); this.conectou({ forte: true }); }
      } else if (modo === 'suprema') { // trava o braço dele, encosta a palma direita no peito e descarrega uma vez só. As cargas ficam na reserva
        if (vez(0.06, 1)) { som('agarrar', this); som('zumbe'); } if (t > 0.12 && t < s) { fx.prende_(this.b, o.b); o.b.corBrilho = AZUL; o.b.brilho = Math.max(o.b.brilho, 0.3); this.b.carga = 1.4; }
        if (vez(s, 2)) { solta(); som('trovao', this); som('forte'); treme(0.24); fx.suprema(this.b, o.b, this.b.osso('RightHand', V()).addScaledVector(f, -0.12), f); o.ferir(A, f, true, meio, false, { hs: 8, empurra: 11, derruba: false, resto: 26, mais: 2, estilo: 'tempestade', alvo: 'peito' }); this.emp.addScaledVector(f, -5); }
      } else if (modo === 'choque') { // o colarinho numa mão e a outra no fígado: três ganchos com a corrente passando pelo corpo, e a palma estoura à queima-roupa
        if (vez(0.1, 1)) { som('agarrar'); som('zumbe'); } if (t > 0.16 && t < 0.78) { this.b.pressao = 3; fx.canaliza(this.b, o.b, this.nat.brilho); o.b.corBrilho = AZUL; }
        [0.3, 0.46, 0.62].forEach((q, i) => castiga(q, 2 + i, [0.11, 0.11, 0.13][i], 1.1, 'trovao', 'estala')); if (vez(s, 5)) { solta(); som('trovao'); som('subgrave'); treme(0.3); fx.queimaRoupa(meio, f, this.nat.brilho); this.emp.addScaledVector(f, -2.5); o.ferir(A * 0.65, f, true, meio, false, { hs: 9, empurra: 17, derruba: true, parede: true, estilo: 'trovao' }); }
      } else if (modo === 'fornalha') { // as correntes o trazem até o peito, dois joelhos em brasa o seguram ali, e o fogo sai do próprio corpo
        const F = 1.08 + this.folga * 0.6; if (t < 0.2) { o.p.copy(G.centro).lerp(ta.copy(this.p).addScaledVector(f, F), suave(t / 0.2)).setY(0); this.b.segura = null; } if (vez(0.14, 1)) { som('corrente'); fx.poeira(o.p, 6, 2.4); }
        if (t > 0.22 && t < s) { const k = (t - 0.22) / (s - 0.22), n = Math.floor(k * 6); this.b.pressao = 3; this.b.ourica = 1; this.b.abreBoca = 20 + 10 * k; fx.fornalha(this.b, o.b, k); o.b.corBrilho = brasaDe(this); if (n >= this.marcos) { this.marcos = n + 1; o.perde(A * 0.02); o.b.brilho = Math.max(o.b.brilho, 0.7); som('queima'); jogo.abalado = o; } } if (vez(0.24, 2)) som('fornalha'); castiga(0.33, 3, 0.12, 1.05, 'chamas'); castiga(0.58, 4, 0.12, 1.1, 'chamas');
        if (vez(s, 5)) { solta(); som('explosao'); som('subgrave'); treme(0.3); fx.explode(meio, 2.1, f); fx.anel(this.p, fx.tinta(BRASA.fogo), 0.4, 3, 0.45, { chao: true }); this.emp.addScaledVector(f, -2); o.ferir(A * 0.64, f, true, meio, false, { hs: 9, empurra: 15, derruba: true, parede: true, estilo: 'chamas' }); this.conectou({ forte: true }); }
      } else if (modo === 'presa') { // crava as garras nos ombros, bebe a vida dele pela máscara, vira o quadril e o joga para trás
        this.dir = G.dir + Math.PI * suave((t - 0.34) / 0.2); this.b.raiz.rotation.y = this.dir; o.dir = Math.atan2(-Math.sin(this.dir), -Math.cos(this.dir)); o.b.raiz.rotation.y = o.dir;
        if (vez(0.08, 1)) { som('garra'); fx.impacto(meio, f, false, 'eter'); o.perde(A * 0.2); o.b.brilho = 1; para(3); jogo.abalado = o; } if (vez(0.2, 2)) { o.perde(A * 0.25); o.b.brilho = 1; o.b.osso('Head', tc); this.suga(this.nat.presa.cura, tc.clone()); fx.mascara(this.b, tc); }
        if (vez(0.53, 3)) { solta(); som('forte'); fx.arco(this, { incl: 0.1, de: -2.2, ate: 0.6, raio: 1.9, alto: 1.2 }, true, 'eter'); o.ferir(A * 0.55, f, true, meio, false, { hs: 6, empurra: 14, derruba: true, parede: true }); }
      } else if (modo === 'seda') { // Redemoinho de Seda: recebe o ímpeto dele, gira no próprio eixo com o rival na ponta dos braços e abre as palmas do outro lado
        const k = suave((t - 0.18) / 0.62); this.dir = G.dir + Math.PI * 3 * k; this.b.raiz.rotation.y = this.dir; f.copy(dirDe(this.dir)); this.b.segura = t < s - 0.06 ? { y: -0.05, k: 0.7 * suave(t / 0.08) } : null; const gira = Math.min(1, 4 * k * (1 - k)), R = perto + 0.06 + 0.5 * gira;
        o.dir = Math.atan2(-f.x, -f.z) + 0.5 * gira; o.b.raiz.rotation.y = o.dir; o.p.copy(this.p).addScaledVector(f, R); o.p.y = 0.2 * gira; if (vez(0, 1)) som('tecido_', this); if (dt_ && t > 0.2 && t < 0.8 && Math.floor(t / 0.13) > this.marcos) { this.marcos = Math.floor(t / 0.13); fx.arco(this, { incl: 0.16 * (this.marcos % 2 ? 1 : -1), de: -0.6, ate: 2.4, raio: 1.75 + 0.1 * this.marcos, alto: 0.7 + 0.18 * this.marcos }, false, 'sombra'); som('esquiva', this, { forca: 0.7, tom: 0.9 + 0.05 * this.marcos }); fx.poeira(o.p, 3, 1.6); }
        if (vez(s, 9)) { solta(); som('almaEco', this); som('forte'); treme(0.16); const p = o.p.clone().add(V(0, 1.25, 0)).addScaledVector(f, -0.35); fx.harmonia(this.b, 3); o.ferir(A * coro, f, true, p, false, { hs: 7, empurra: 15, derruba: true, parede: true, estilo: 'sombra' }); this.conectou({ forte: true, circ: true }); }
      } else if (modo === 'demolicao') { // Demolição de Pra Jiad: a nuca trancada, um joelho, o outro, e o cotovelo que o enterra no piso
        this.b.segura = t < s - 0.16 ? { y: 0.28, k: 0.85 } : null; o.dir = Math.atan2(-f.x, -f.z); o.b.raiz.rotation.y = o.dir; const h = t < 0.34 ? 0 : Math.max(0, Math.sin(Math.PI * limita((t - (t < 0.64 ? 0.34 : 0.64)) / 0.2, 0, 1))); o.p.copy(this.p).addScaledVector(f, perto - 0.14 + 0.1 * h); o.p.y = 0.2 * h; if (vez(0, 1)) { o.b.fazer('presoPescoco'); som('tapa_', this); }
        for (const [q, n] of [[0.34, 2], [0.64, 3]]) if (vez(q, n)) { const p = o.p.clone().add(V(0, 1.02, 0)).addScaledVector(f, -0.3); o.b.fazer('presoBate'); som('chute', this); som('forte'); this.fala('forte', 0.7); fx.impacto(p, f, true, 'sombra'); fx.esmagou(p, f, false); o.perde(A * 0.24 * coro * (1 - o.nat.mitiga), false); o.b.brilho = 1; para(5); treme(0.12); jogo.abalado = o; }
        if (vez(s, 9)) { solta(); o.p.copy(this.p).addScaledVector(f, perto + 0.12).setY(0); som('terremoto'); som('forte'); this.fala('grito'); treme(0.28); fx.pancada(o.p.clone(), 2, 'sombra'); fx.cratera(o.p.clone(), 1.5); fx.fissuras(o.p.clone(), 1.9, fx.tonsDe(this.b)); fx.poeira(o.p, 16, 4); o.ferir(A * 0.52 * coro, f, true, o.p.clone().add(V(0, 0.5, 0)), false, { hs: 10, derruba: true, empurra: 1.5, estilo: 'sombra' }); if (o.acao === 'tombo') o.b.deita(); this.conectou({ forte: true }); }
      } else if (modo === 'abraco') { // Abraço do Véu: a finta o puxa para a frente, uma alma surge nas costas dele, os dois trocam de lugar e quem o derruba para trás já é ele
        const g = dirDe(G.dir), alma = this.coro.pele; f.copy(g); if (t < 0.5) { const p = this.p.clone(); o.dir = Math.atan2(-g.x, -g.z); o.b.raiz.rotation.y = o.dir; this.b.segura = { y: 0.1, k: 0.8 * suave(t / 0.06) }; o.p.copy(p).addScaledVector(g, perto + 0.1 - 0.14 * suave((t - 0.08) / 0.16)); G.casa ??= p; }
        if (vez(0.12, 1)) { som('almaSai', this); G.atras = o.p.clone().addScaledVector(g, 1.12 + this.folga * 0.6).setY(0); this.coro.surge(G.atras, G.dir + Math.PI, 2); }
        if (vez(0.48, 2)) { this.b.segura = null; fx.desfaz(this.b); som('esquiva', this); som('nevoa', this); const a = this.p.clone(); this.p.copy(G.atras ?? a); this.dir = G.dir + Math.PI; this.b.raiz.rotation.y = this.dir; const { acao, nomeAcao, tAcao, pesoAcao, luta, pesoLuta } = this.b; this.b.zera(); Object.assign(this.b, { acao, nomeAcao, tAcao, pesoAcao, luta, pesoLuta }); this.b.raiz.updateMatrixWorld(true); alma.p.copy(a); alma.dir = G.dir; alma.b.soltar(); alma.b.zera(); fx.refazSombra(this.b); o.b.fazer('presoPescoco'); }
        if (t >= 0.48) { const k = suave((t - 0.6) / (s - 0.6)), F = dirDe(this.dir); this.b.segura = t < s - 0.05 ? { y: 0.25 - 0.9 * k, k: 0.8 } : null; o.dir = this.dir; o.b.raiz.rotation.y = o.dir; o.p.copy(this.p).addScaledVector(F, 0.86 + this.folga * 0.5); o.p.y = 0.16 * Math.sin(Math.PI * k); }
        if (vez(s, 9)) { const F = dirDe(this.dir); solta(); o.p.copy(this.p).addScaledVector(F, 1.05 + this.folga * 0.6).setY(0); som('terremoto', this, { forca: 0.7 }); som('forte'); treme(0.22); fx.veu(this, 'queda', { membro: 'Ambos' }); o.ferir(A * coro, F.clone().negate(), true, o.p.clone().add(V(0, 0.5, 0)), false, { hs: 9, derruba: true, empurra: 0.5, estilo: 'sombra' }); if (o.acao === 'tombo') o.b.deita(); this.emp.addScaledVector(F, -3); this.conectou({ forte: true }); }
      } else if (modo === 'veu') { // Sentença do Véu: as gavinhas do manto o puxam e o erguem, e a arma da vez termina
        const i = this.postura, [longe, alto] = [[1.45, 0.42], [1.85, 0.34], [1.95, 0]][i]; this.b.segura = null; o.dir = Math.atan2(-f.x, -f.z); o.p.copy(this.p).addScaledVector(f, longe + this.folga * 0.6); if (t < 0.22) o.p.lerp(G.centro, 1 - suave(t / 0.22)); o.p.y = alto * suave((t - 0.06) / 0.24);
        if (vez(0, 1)) { som('nevoa'); fx.gavinhas(this.b, o.b, s); } if (t > 0.1 && t < s) { o.b.corBrilho = ROXO; o.b.brilho = Math.max(o.b.brilho, 0.25 + 0.15 * Math.sin(t * 40)); }
        const fim = (op) => { solta(); treme(0.24); o.ferir(op.dano, f, true, meio, false, { hs: 8, derruba: true, estilo: 'sombra', ...op }); this.conectou(); };
        if (i === 0 && vez(s, 2)) { som('estouro'); fx.veu(this, 'estouro', { membro: 'Ambos' }); fim({ dano: A, empurra: 16, parede: true }); }
        if (i === 1) { if (vez(0.44, 2)) { som('espada'); fx.veu(this, 'cristal', { membro: 'Haste' }); fx.impacto(meio, f, true, 'sombra'); o.perde(A * 0.45); o.b.brilho = 1; para(5); jogo.abalado = o; } if (vez(s, 3)) { som('espada'); fx.arco(this, { incl: 0.2, de: -1.4, ate: 1.6, raio: 2.3, alto: 1.4 }, true, 'sombra'); fim({ dano: A * 0.55, empurra: 11 }); } }
        if (i === 2 && vez(s, 2)) { som('machado'); som('terremoto'); fx.pancada(o.p.clone().setY(0), 2, 'sombra'); fx.fissuras(o.p.clone().setY(0), 2.2, this.nat.brilho); fim({ dano: A, empurra: 2 }); if (o.acao === 'tombo') o.b.deita(); }
      } else { // volta: gira em torno do alvo com dois cortes e salta para trás
        const a = G.ang + Math.PI * 2 * suave((t - 0.03) / 0.52), R = perto + 0.12; this.p.set(G.centro.x + Math.sin(a) * R, this.p.y, G.centro.z + Math.cos(a) * R); if (t < 0.58) { this.dir = a + Math.PI; this.b.raiz.rotation.y = this.dir; } if (t < 0.55 && Math.floor(t / 0.07) > this.marcos) { this.marcos = Math.floor(t / 0.07); fx.fantasma(this.b, undefined, 0.26, 0.4); }
        for (const [quando, n] of [[0.17, 1], [0.44, 2]]) if (vez(quando, n)) { som('lamina'); fx.arco(this, { incl: n === 1 ? 0.25 : -0.35, de: n === 1 ? -1.6 : 1.6, ate: n === 1 ? 1.2 : -1.2, raio: 1.8, alto: 1.45 }, false, 'lamina'); fx.impacto(o.p.clone().add(V(0, 1.4, 0)), dirDe(this.dir), false, 'lamina'); o.perde(A * 0.3); o.b.brilho = 1; para(3); jogo.abalado = o; this.conectou(); }
        if (vez(0.58, 3)) { solta(); const g = dirDe(this.dir); this.vy = 5; this.noChao = false; this.emp.addScaledVector(g, -9); o.ferir(A * 0.4, g, true, o.p.clone().add(V(0, 1.4, 0)), false, { hs: 3, tonteia: 0.6, empurra: 2 }); }
      }
    }

    // ---------- um passo ----------
    /** Entra na arena: sai do escuro do túnel, anda devagar até o lugar em que está agora e fica em presença. O roteiro de cada um (tempo, planos, o que a arena faz) está em chegadas/. `porta`: a dele, no coliseu. */
    chega(porta) {
      const C = CHEGADAS[this.id], b = this.b, c = this.chegada = { C, t: 0, v: 0, z: -C.anda[2], alto: 0, lado: 0, passos: 0, porta, visivel: true }; this.casa = this.p.clone(); b.pesoLuta = b.luta = 0; if (this.nat.posturas && this.postura) this.assume(0);
      if (b.acoes.passeio) { b.fazer('passeio'); b.trocou = 0; } this.passoChegada(0); this.gato?.junto(this); fx.provoca(this, { sozinho: true, casa: this.casa, hora: () => (this.chegada === c ? c.t : null) }, (P) => (c.cena = C.cena(P, c)));
    }
    passoChegada(dt) {
      if (this.nat.peso) this.b.pressao = 3 * limita((this.chegada.t - 10) / 0.7, 0, 1); // no plano do rosto, a brasa dos olhos vira turquesa
      const c = this.chegada, { C } = c, b = this.b, f = dirDe(this.dir), [t0, t1, z0] = C.anda, D = t1 - t0, r = 0.55, V0 = z0 / (D - r), t = c.t += dt, x = T.MathUtils.clamp(t - t0, 0, D); // sai do lugar e para aos poucos
      c.v = x <= 0 || x >= D ? 0 : V0 * Math.min(1, x / r, (D - x) / r); c.z = -z0 + (x < r ? V0 * x * x / (2 * r) : x > D - r ? z0 - V0 * (D - x) ** 2 / (2 * r) : V0 * (x - r / 2));
      if (!c.parou && t >= t1 - 0.1) { c.parou = true; b.fazer('entrada'); } c.cena?.move?.(c, t, dt);
      this.p.set(this.casa.x + f.x * c.z + f.z * c.lado, c.alto, this.casa.z + f.z * c.z - f.x * c.lado); b.cor.breu.value = c.breu ?? T.MathUtils.smoothstep(-c.z, 5.6, 7.6); if (this.gato) this.gato.cor.breu.value = b.cor.breu.value; // no túnel é só um vulto contra a luz do fundo
      b.raiz.visible = c.visivel; b.raiz.rotation.y = this.dir; b.luta = 0; b.atualizar(dt, { angulo: 0, noChao: true, vy: 0, vmax: 5.6, alvo: null, vel: C.flutua ? 0 : c.v }); this.sombra(c.visivel);
      const pe = b.fase < Math.PI ? 0 : 1; if (c.v > 0.3 && !C.flutua && pe !== c.pe) { const p = b.osso(pe ? 'RightFoot' : 'LeftFoot', V()).setY(0); if (c.pe !== undefined) { c.passos++; c.cena?.pisa?.(p, pe, c.passos); som('passo', this, { forca: 0.8, tom: 0.94 }); } c.pe = pe; }
      this.gato?.passo(dt, this);
      if (t >= C.dur) { c.z = 0; this.p.set(this.casa.x, 0, this.casa.z); b.cor.breu.value = 0; if (this.gato) this.gato.cor.breu.value = 0; this.chegada = null; }
    }
    passo(dt) {
      fx.tinge(this); if (this.chegada) return this.passoChegada(dt); if (this.congelado > 0) { this.congelado -= dt; if (!this.morto && (this.rival?.volta || (this.emGelo && this.congelado > 0))) { this.v.set(0, 0, 0); this.emp.set(0, 0, 0); return; } this.congelado = 0; if (this.emGelo) this.degela(); } // o tempo parou para ele: nem o corpo nem os relógios andam
      if (this.tonto > 0) { this.tonto = Math.max(0, this.tonto - dt); if (!this.tonto) { if (this.acao === 'atordoado') this.b.soltar(); } else if (!this.acao) { this.b.fazer('atordoado'); this.b.tAcao = 0.22; } } // um golpe fraco não tira o atordoamento
      if (!/^habilidade/.test(this.acao || '') && !this.volta) { if (this.caca) { this.caca = null; if (this.p.y > 0) this.noChao = false; } this.jardim = this.trovoada = this.arsenal = this.canhao = this.curto = this.colapso = this.consulta = null; this.investe = this.jato = this.vulto = this.salto = this.bote = null; }
      for (const x of this.agenda.splice(0)) { x.t -= dt; if (x.t <= 0) x.f(); else this.agenda.push(x); }
      this.codigo?.passo(dt); const n = this.nat, b = this.b, r = this.rival; // a troca de forma troca também o corpo: vem antes de tudo o que usa os dois
      for (const k of ['tDano', 'invuln', 'tBloq', 'tCadeia', 'tParede', 'medo', 'tTroca', 'embalo', 'tAparo', 'intimidado', 'tEsperaH', 'preso', 'areiaPes', 'tGato', 'lerdo', 'tZona', 'tNega', 'tInterna', 'tNegado', 'semDash', 'tDegelo', 'tVazio']) this[k] = Math.max(0, this[k] - dt); this.eras -= dt;
      this.tVia = GOLPE.test(this.acao || '') ? FOLEGO : this.acao || this.defende || this.tDano > 0 ? 0 : (this.tVia || 0) - dt;
      if (this.pedido) { const w = this.pedido, g = this.golpe; if (!(g?.cronometrado && b.tAcao >= g.acerto[0] && !this.brecha)) w.t -= dt; if (this.tenta(w.q, w.d) !== false) { if (this.pedido === w) this.pedido = null; } else if (w.t <= 0) this.pedido = null; } // enquanto o golpe não abre a brecha, o comando guardado não vence
      if (!this.travado) { this.tSurra -= dt; if (this.tSurra <= 0) { this.surra = 0; this.tonteou = false; } }
      if (this.tEsquiva > 0) { this.tEsquiva -= dt; if (this.risco && this.tDash - dt <= 0) this.escapou(); else if (this.tEsquiva <= 0) this.risco = false; }
      if (this.pressao) { this.tPressao -= dt; if (this.tPressao <= 0 || r?.morto) this.pressao = 0; } if (this.raios) { this.tRaio -= dt; if (this.tRaio <= 0) this.raios = 0; } b.pressao = n.fase ? (this.codigo.foraDeFase || /^(habilidade|arremessar)/.test(this.acao || '') ? 3 : 1.5 + 1.2 * this.codigo.t / this.codigo.dura) : n.nega ? (/^habilidade/.test(this.acao || '') || this.cena ? 3 : this.tNega > 0 ? 0.4 : 1.2) : n.brasaLatente ? (/^habilidade/.test(this.acao || '') || this.cena ? 3 : this.zonas.length) : n.condutor ? (/^habilidade/.test(this.acao || '') ? 3 : this.raios) : n.calor ? (/^habilidade/.test(this.acao || '') || this.tNova > 0 ? 3 : this.calor * 0.03) : n.peso ? (/^habilidade/.test(this.acao || '') || this.cena ? 3 : this.peso / n.peso.max * 3) : n.pavor ? (/^habilidade/.test(this.acao || '') || this.cena ? 3 : (r?.pavor || 0) / n.pavor.max * 3) : n.impeto ? (this.investe || this.cena ? 3 : this.impeto / n.impeto.max * 3) : n.infecta ? (/^habilidade/.test(this.acao || '') || this.cena ? 3 : (r?.infeccao || 0) / n.infecta.max * 3) : this.coro ? (/^habilidade/.test(this.acao || '') || this.cena ? 3 : n.harmonia ? this.harmonia : this.coro.minhas.length * 1.5) : n.capacitor ? (this.cena ? 3 : this.curto ? this.curto.n : this.reserva) : n.sincronia ? (/^habilidade/.test(this.acao || '') || this.cena ? 3 : this.sinc / n.sincronia.max * 3) : n.desliza || n.blindagem ? 1 + 2 * this.codigo.t / (this.codigo.dura || 1) : this.pressao;
      if (n.calor) { if (this.tNova > 0) { this.tNova = Math.max(0, this.tNova - dt); this.calor = this.tNova / n.calor.nova * 100; } else if (this.calor >= 100 && !this.travado && !/^habilidade|arremessar/.test(this.acao || '')) this.explodeNova(); }
      this.tSaiu -= dt; this.passoCarga(dt); if (this.fios) { this.tFio -= dt; if (this.tFio <= 0) this.fios = this.navalha = 0; }
      this.passoFeridas(dt); if (this.eras < 0 && !this.defende) this.ganha(10.5 * dt * (this.intimidado > 0 ? 1 - (r?.nat.presenca?.cansa || 0) : 1)); if (n.volta) this.lembra(dt); if (n.brasaLatente && dt) this.passoZonas(dt); if (n.impeto && dt) this.passoImpeto(dt); if (n.aneis && dt) { if (this.aneis && (this.tAnel -= dt) <= 0) { this.aneis = 0; fx.folhasDaMata(b.osso('Spine2', V()), 6, { f: 0.8 }); } if (this.aneis && !this.brotos?.vivo) this.brotos = fx.brotos(this); } if (this.harmonia && (this.tHarmonia -= dt) <= 0) this.harmonia = 0; if (n.desdem && dt) this.desdenha(dt); if (n.presenca && !this.volta && !this.morto && !(this.tonto > 50) && r && !r.fora && !r.morto && dt) { if (this.distancia() < n.presenca.raio && Math.abs(r.p.y - this.p.y) < 2) this.intimida(); if (r.intimidado > 0) fx.pesa(r.b, dt); } if (!this.defende && this.tBloq <= 0) this.firmeza = Math.min(100, this.firmeza + 16 * dt * (1 - this.pavor * (r?.nat.pavor?.guarda || 0)));
      if (n.nega && dt) this.passoNega(dt); if (n.sincronia && dt) nucleo.passo(this, dt);
      const F = this.frio ? r.codigo.C.frio : null; if (F && dt) { if ((this.tFrio -= dt) <= 0) this.frio = 0; const x = this.golpe; if (x?.cronometrado && b.tAcao > x.acerto[1]) b.tAcao -= dt * F.retorno * this.frio; if (Math.random() < dt * 4 * this.frio) fx.nevoaFria(b.osso(Math.random() < 0.5 ? 'Spine2' : 'Head', V()), CIMA, 1, { f: 0.2, r: 0.1, raio: 0.25 }); } // com frio no corpo, ele se refaz mais devagar
      if (this.tVazio > 0 && this.golpe?.cronometrado && b.tAcao > this.golpe.acerto[1]) b.tAcao -= dt * r.nat.codigo.fase.retorno; // bateu em quem não estava ali: demora a se refazer
      const a = this.acao, g = this.golpe, t = b.tAcao, f = dirDe(this.dir), v = Math.hypot(this.v.x, this.v.z);
      // defesa: nos primeiros quadros ela apara; depois segura
      if (this.tTapa > 0) this.tTapa -= dt; if (this.defende && (!this.ocupado || this.corta('defesa')) && this.noChao) { if (a !== 'defesa' && !(this.tTapa > 0)) b.fazer('defesa', 1); } else { if (a === 'defesa') b.soltar(); if (this.ocupado) this.defende = false; }
      if (this.defende) { this.tGuarda += dt; this.foraGuarda = 0; } else { this.foraGuarda += dt; this.tGuarda = this.foraGuarda > 0.33 ? 0 : 1; }
      b.medo = this.agarrado && r.nat.agarra === 'choque' ? 1 : this.medo; if (g?.aura) this.passoAura(dt, t); else this.cena = null;
      if (/^gesto/.test(a || '')) { if ((this.mov.lengthSq() > 0.04 && !g.anda) || this.defende) b.soltar(); else if (this.vaidade && !g.aura && t > g.dur * 0.88) { this.vaidade = false; this.ganha(15); fx.anel(this.p, b.cor.energia.value, 0.4, 1.5, 0.5, { chao: true }); fx.anel(this.p.clone().setY(1.3), b.cor.energia.value, 0.9, 0.3, 0.4, { fino: true }); } }
      if (g?.acerto && !this.volta) this.passoGolpe(a, g, t, f, r);
      if (a === 'arremessar' && this.pego) this.passoAgarrao(t, dt); else if (this.pego && this.acao !== 'arremessar') { this.pego = false; b.segura = null; endireita(this.vitima); this.vitima.p.y = 0; }
      // movimento
      const liso = !!r?.codigo?.naTrilha(this.p), alvo = V(), vMax = 5.6 * n.velocidade * (this.galopa ? n.quatro.veloc : 1) * (this.poca ? this.poca.spec.lento : 1) * (this.medo > 0 ? this.lento : 1) * (this.lerdo > 0 ? r?.nat.brasaLatente?.lento ?? 0.6 : 1) * (this.preso > 0 ? 0 : this.areiaPes > 0 ? r?.nat.peso?.lento ?? 1 : 1) * (F ? 1 - this.frio * F.passo : 1) * (liso ? r.codigo.C.lanca.passo : n.desliza && this.codigo.naTrilha(this.p) ? n.codigo.lanca.desliza : 1);
      if (this.preso > 0) { this.emp.multiplyScalar(0.5); if (this.morto || this.agarrado) this.preso = 0; } if (this.areiaPes > 0 && dt && !this.morto) fx.areiaNosPes(b, dt);
      if (this.tDash > 0) { const E = n.esquiva, k = 1 - this.tDash / this.duraDash; this.tDash = Math.max(0, this.tDash - dt); this.v.copy(this.dirDash).multiplyScalar(E.dist * (F ? 1 - this.frio * F.esquiva : 1) / this.duraDash * 2 * (1 - k)); PASSOS[E.efeito]?.(this, k); if (!this.tDash) { this.v.multiplyScalar(0.35); b.lado = 0; this.tSaiu = 0.3; } }
      else if (this.investe) this.passoInvestida(dt); else if (this.jato) this.passoJato(dt); else if (this.vulto) this.passoVulto(dt); else if (this.salto) this.passoSalto(); else if (this.bote) this.passoBote(dt); else if (this.caca) this.passoCacada(dt); else if (this.jardim) this.passoJardim(dt); else if (this.trovoada) this.passoTrovoada(dt); else if (this.arsenal) this.passoArsenal(dt); else if (this.canhao) this.passoCanhao(dt); else if (this.volta) this.passoVolta(dt); else if (this.curto) this.passoCurto(dt); else if (this.colapso) this.passoColapso(dt); else if (this.consulta) this.passoConsulta(dt); else if (this.sumiu > 0) { this.sumiu -= dt; this.v.set(0, 0, 0); }
      else if (g?.avanca && this.noChao && !(this.preso > 0) && GOLPE.test(a) && t < g.acerto[0] && this.distancia() > this.alcance(a) + this.folga - 0.8) { this.encara(9); this.v.lerp(dirDe(this.dir).multiplyScalar(limita((this.distancia() - this.alcance(a) - this.folga + 0.9) / Math.max(0.05, g.acerto[0] - t), g.avanca * 0.7, g.avanca * 1.9)), amort(26, dt)); } // corre até o alcance do golpe, mais depressa quando está longe
      else {
        if (!this.morto && this.tDano <= 0 && !this.tonto && !this.voa) alvo.copy(this.mov).multiplyScalar(vMax * (OCUPA.test(a || '') && this.brecha < 2 ? 0.06 : this.defende || this.tBloq > 0 ? 0.3 : 1));
        this.v.lerp(alvo, amort(!this.noChao ? 4 : liso ? 3 : n.desliza ? n.desliza.chao : 13, dt)); // no gelo do Zero o pé não freia
      }
      this.p.addScaledVector(this.v, dt).addScaledVector(this.emp, dt); this.emp.multiplyScalar(Math.exp(-8 * dt));
      if (!this.noChao && !this.jato && !this.salto && !this.bote && !this.caca) { this.vy -= 25 * dt; if (n.plana && !this.voa && !this.golpe?.mergulha) this.vy = Math.max(this.vy, -n.plana); /* queda planada */ this.p.y += this.vy * dt; if (this.p.y <= 0) { this.p.y = 0; this.vy = 0; this.noChao = true; if (!this.voa && !this.golpe?.mergulha) som('pouso', this); fx.poeira(this.p, 10); if (this.golpe?.mergulha) { b.trava = 0; b.tAcao = Math.max(b.tAcao, this.golpe.acerto[0] * 0.94); } else if (GOLPE.test(this.acao || '') && this.via[0] === 'P') b.soltar(); if (this.voa) { this.voa = false; this.tDano = 0.12; this.invuln = this.levanta; b.fazer('tombo'); b.deita(); som('queda', this); fx.anel(this.p, COR.golpe, 0.3, 1.6, 0.35, { chao: true }); } } }
      const G = this.guiado; if (G) { this.p.set(G.x, 0, G.z); this.dir = G.dir; if (G.ja) { G.ja = false; b.raiz.rotation.y = G.dir; } this.v.set(0, 0, 0); this.emp.set(0, 0, 0); this.passosDeCena(G); } else this.prende(); // numa cena, o roteiro diz onde ele está
      // direção: sempre encara o rival; sem rival, olha para onde anda
      if (!this.ocupado) { if (this.foco && r && !r.fora && !r.morto) this.dir = Math.atan2(r.p.x - this.p.x, r.p.z - this.p.z); else if (alvo.lengthSq() > 0.1) this.dir = Math.atan2(alvo.x, alvo.z); }
      b.raiz.rotation.y += difAng(this.dir, b.raiz.rotation.y) * amort(18, dt); b.luta = G ? G.luta : this.foco && !this.morto ? 1 : 0; b.armadura = this.blindado ? 1 : 0; b.tombo = this.jato || !this.noChao || this.tDash > 0 ? 1 : 0;
      b.erica = n.acido && /^habilidade/.test(a || '') && t < g.acerto[0] ? 1 : 0; b.acendeFixo = !!this.cena || this.carregado || this.faminto || (n.fenda && r?.fendas >= n.fenda.max) || (n.petala && (r?.petalas >= n.petala.avisa || !!this.jardim)); b.flor = n.petala ? (this.jardim ? 1 : (r?.petalas || 0) / n.petala.max) : 0; if (b.acendeFixo && !this.cena) { b.cor.acende.value.set(this.carregado ? COR.aco : n.fenda ? COR.forte : n.petala ? '#ff3626' : COR.magenta); if (n.fenda && dt && Math.random() < 0.3) { b.osso('RightArm', ta); fx.estilhaca(ta, 1, n.brilho, { f: 0.7, g: -2, t: 0.08, d: 0.5, raio: 0.3 }); } b.cor.acendeK.value = 0.6 + 0.25 * Math.sin(b.t * 7); } b.furia = this.nat.frenesi ? this.frenesi / this.nat.frenesi.max : 0;
      const v2 = Math.hypot(this.v.x, this.v.z); b.quer4 = this.galopa || (this.investe && n.jurassica) ? 1 : 0; b.atualizar(dt, { vel: G ? G.v : this.noChao ? v2 : 0, angulo: v2 > 0.3 ? difAng(Math.atan2(this.v.x, this.v.z), b.raiz.rotation.y) : 0, noChao: this.noChao, vy: this.vy, vmax: 5.6 * n.velocidade * (this.galopa ? n.quatro.veloc : 1), alvo: G ? G.alvo || null : this.foco && r && !r.fora && (!r.morto || this.pego) ? r.b : null });
      this.passoEfeitos(dt, a, g, t, v); this.gato?.passo(dt, this); this.coro?.passo(dt);
    }
    /** O som de cada pisada enquanto uma cena o leva. */
    passosDeCena(G) { const pe = this.b.fase < Math.PI ? 0 : 1; if (G.v > 0.3 && pe !== G.pe) { if (G.pe !== undefined) som('passo', this, { forca: 0.8, tom: 0.94 }); G.pe = pe; } }
    /** Golpe forte com o botão apertado: para no fim da preparação e junta força. Cheio, rompe a guarda; se ninguém solta, sai sozinho. */
    passoCarga(dt) {
      const g = this.golpe, b = this.b; if (g?.mergulha && !this.noChao) { b.trava = g.acerto[0] * 0.9; const L = this.distancia() - this.folga; if (dt && L < 5) { this.encara(5); this.v.copy(dirDe(this.dir)).multiplyScalar(limita((L - 1.2) * 7, 0, 7)); } if (b.tAcao > g.acerto[0] * 0.55) { this.vy = -19; if (dt) fx.queda?.(this); } return; }
      if (!g?.carrega || !GOLPE.test(this.acao || '')) { b.trava = 0; return; } const marca = g.acerto[0] * 0.7;
      if (!this.segura || this.tForca > SEGURA || b.tAcao < marca - dt * 1.5 || b.tAcao > g.acerto[0] * 0.8) { b.trava = 0; return; }
      b.trava = marca; const antes = this.forca; this.forca = Math.min(1, antes + dt / CARGA); this.encara(8); b.carga = 0.6 + 0.9 * this.forca; b.vibra = 0; if (!antes) som('carga');
      b.membro(lado(g), ta, tb); fx.estilhaca(tb, 1, this.nat.calor ? this.nat.carga.map(fx.tinta) : this.nat.carga, { f: 1.2, g: -2.5, t: 0.08 + 0.05 * this.forca, d: 0.3, raio: 0.3 });
      if (this.forca >= 1) { this.tForca += dt; if (antes < 1) { som('carrega'); fx.clarao(tb, COR.forte, 1.2); fx.anel(tb.clone(), COR.golpe, 0.9, 0.2, 0.25); fx.anel(this.p, COR.golpe, 0.4, 1.7, 0.4, { chao: true }); } }
    }
    /** Os primeiros impactos de um golpe de mais de um (`antes`, na animação): cada um leva a parte dele do dano e segura o rival no lugar para o último. */
    /** Onde o golpe encosta: por onde o punho, a canela ou a arma `n` entra no corpo do rival, que está na direção `d`. A ponta que já passou para trás dele não conta. */
    encosta(r, d, n) {
      if (n === 'Haste') this.b.haste(ta, tb); else this.b.membro(n, ta, tb);
      const R = r.nat.raio * 0.6, p = V().subVectors(ta, r.p), u = V().subVectors(tb, ta), A = u.x * u.x + u.z * u.z, B = p.x * u.x + p.z * u.z, C = p.x * p.x + p.z * p.z - R * R, q = B * B - A * C;
      p.addScaledVector(u, C < 0 ? 0 : A < 1e-6 ? 1 : limita(q > 0 ? (-B - Math.sqrt(q)) / A : -B / A, 0, 1)); const D = Math.hypot(p.x, p.z); if (C < 0 || D < 1e-3) { p.x = -d.x * R; p.z = -d.z * R; } else { p.x *= R / D; p.z *= R / D; }
      p.y = limita(p.y, 0.25, 1.95); return p.add(r.p).addScaledVector(d, -0.05);
    }
    bateAntes(g, [quando, o], t, f, r) {
      if (o.arco && !this.arcouAntes) { this.arcouAntes = true; fx.arco(this, o.arco, false, this.nat.estilo); } if (t < quando) return; this.nAntes++; this.arcouAntes = false; som(this.vozDe(g, 'soco'), this);
      if (o.chao) { const p = this.p.clone().addScaledVector(f, 0.9); fx.pancada(p, o.chao, this.nat.estilo); som('pedra'); treme(0.14); }
      if (!r || r.fora || r.morto) return; const d = r.p.clone().sub(this.p), h = Math.abs(d.y); d.y = 0; const L = d.length(); d.normalize(); if (h > 1.7 || f.dot(d) < 0.3 || L >= this.alcance(this.acao) + this.folga) return;
      const p = this.encosta(r, d, lado(o)), z = r.ferir(g.dano * o.dano, d, false, p, true, { alvo: o.alvo, membro: o.membro, lado: o.lado, arco: o.arco, hs: 2, resto: (g.acerto[0] - t) * 60 / this.b.ritmo, mais: 9, menos: 2, empurra: 1, junto: this.juntou, derruba: false, previa: true });
      if (z === 'acertou') { this.juntou = true; this.conectou(g, true); }
    }
    passoGolpe(a, g, t, f, r) {
      const [t0, t1] = g.acerto, hab = a.startsWith('habilidade');
      if (!this.soou && t >= t0 - 0.1 && GOLPE.test(a)) { this.soou = true; if (!g.tiros) som(this.vozDe(g, a.startsWith('chute') ? 'chute' : 'soco'), this, g.forte ? { forca: 1.25, tom: 0.85 } : undefined); if (g.forte) this.fala('forte'); } // o ar corta junto com o braço, e não quando o botão desce
      if (t < t0) this.velou = false; else if (g.veu && !this.velou) { this.velou = true; fx.veu(this, g.veu, g); if (g.dardo) this.dardo(g, f); if (g.veu === 'onda') this.depois(5, () => this.ondaDoMachado(g)); }
      if (g.ceifa && !this.arcou && t >= t0 - 0.05) fx.ceifa(this, g);
      if (g.arco && !this.arcou && t >= t0 - 0.05) { this.arcou = true; fx.arco(this, g.arco, g.forte, this.nat.estilo); }
      if (g.tiros) { while (this.nTiro < g.tiros.length && t * 60 >= g.tiros[this.nTiro][0] - 0.01) this.dispara(g, this.nTiro++); if (this.nTiro >= g.tiros.length) this.acertou = true; return; }
      const x = g.antes?.[this.nAntes]; if (x && t < t0 && t >= x[0] - 0.05) this.bateAntes(g, x, t, f, r);
      if (t >= t0 && !this.bateu && a !== 'agarrar') {
        this.bateu = true; if (g.chao) { fx.pancada(this.p.clone().addScaledVector(f, 1.2), g.chao, this.nat.estilo); if (this.nat.estilo === 'pedra') fx.cratera(this.p.clone().addScaledVector(f, 1.2), g.chao * 0.85); if (this.nat.impeto && g.forte) { fx.cratera(this.p.clone().addScaledVector(f, 1.2), g.chao * (0.75 + 0.06 * this.impeto), this.b.visual.energia); if (this.impeto > 2) fx.lascas(this.p.clone().addScaledVector(f, 1.2).setY(0.2), 3 * this.impeto, { f: 6, cima: 2.4 }); } som('pedra'); if (g.ambar) som('ambar', this); if (this.nat.peso) som('areia', this); treme(0.14); }
        if (n0(this) && g.zona && (g.chao || g.varre || g.mergulha)) { this.poeZona(this.p.clone().addScaledVector(f, g.varre ? 1.25 : 1.35), g.zona * (1 + 0.25 * this.forca)); this.zonou = true; }
        if (g.estoura) { this.b.osso('RightHand', ta); fx.estouraFaisca(ta.clone().addScaledVector(f, 0.24), f, !!g.lanca, +g.estoura); som('explosao', this, { forca: 0.6 * g.estoura, tom: 1.25 }); }
        if (g.espirra) { this.b.osso('RightHand', ta); fx.reagente(ta.clone().addScaledVector(f, 0.25), f); som('chiado', this); }
        if (g.jorra && g.jorra !== 'rastro') { this.b.membro(lado(g), ta, tb); fx.jorra(this, g.jorra, tb.clone(), f, g.forte); som(g.jorra === 'estouro' ? 'explosao' : g.jorra === 'cranio' ? 'cospe' : 'geiser', this, { forca: g.forte ? 1 : 0.75 }); this.b.ourica = Math.max(this.b.ourica, g.forte ? 1.2 : 0.7); if (g.forte) treme(0.14); }
        if (this.tNova > 0) { this.b.membro(lado(g), ta, tb); fx.explode(tb.clone().addScaledVector(f, 0.2), 1.25, f, { cinza: 0 }); fx.anel(this.p, fx.tinta(BRASA.sol), 0.4, 2.7, 0.32, { chao: true }); som('chama', this); } // na Supernova, todo golpe explode em volta
        if (g.bocal) { const pe = g.bocal === 'RightFoot'; this.b.osso(pe ? 'RightFoot' : g.bocal + 'ForeArm', ta); this.b.osso(pe ? 'RightToeBase' : g.bocal + 'Hand', tb); fx.sopro(ta, ta.clone().sub(tb).normalize(), 5); } if (g.vapor) { this.b.osso('RightHand', ta); fx.sopro(ta, V(0, 1, 0), 9); this.b.gesto('alivio'); som('vapor'); }
      }
      if (g.raso && this.arcou && !this.rasou && t >= t1 + 0.05) { this.rasou = true; fx.arco(this, g.raso, false, this.nat.estilo); som('katana'); } else if (t < t0) this.rasou = false; // o corte rente ao chão, depois do chute
      if (g.recua && !this.recuou && t > t1) { this.recuou = true; this.emp.addScaledVector(f, -g.recua); } else if (t < t1) this.recuou = false;
      if (t < t0 || this.acertou) return;
      if (hab) { this.acertou = true; this.tCadeia = this.nat.abre?.includes(this.etapa) ? g.dur - t0 - (g.dur - t1) * 0.25 : 0; ATIVAS[this.nat.efeitos[this.etapa]](this, g); return; }
      if (t > t1 + 0.02 || !r || r.fora) return;
      const d = r.p.clone().sub(this.p), h = Math.abs(d.y); d.y = 0; const L = d.length(); d.normalize(); if (h > 1.6 + (g.lanca || r.voa ? 0.7 : 0) || f.dot(d) < 0.3) return;
      if (a === 'agarrar') {
        if (L >= 1.75 + this.folga + (this.nat.braco || 0)) return; if (r.tEsquiva > 0) { r.escapou(); return; } if (r.morto || r.invuln > 0 || !r.noChao || /preso|carregado|tombo/.test(r.acao || '')) return;
        this.acertou = true; if (r.emGelo) r.degela(); this.vitima = r; this.pego = true; this.pegada = { fase: 0, dir: this.dir, centro: r.p.clone(), ang: Math.atan2(-d.x, -d.z) }; this.marcos = 0; Object.assign(r, { defende: false, tonto: 0, tDano: 0, tDash: 0, investe: null, jato: null, vulto: null, salto: null, bote: null, pedido: null }); r.b.fazer('preso'); r.dir = Math.atan2(-d.x, -d.z); r.emp.set(0, 0, 0); this.v.set(0, 0, 0); this.emp.set(0, 0, 0); this.b.fazer('arremessar'); som('acerto'); if (!this.codigo) fx.anel(r.p.clone().setY(1.6), COR.golpe, 0.2, 0.9, 0.25); this.aoAcertar?.(); return;
      }
      if (L >= this.alcance(a) + this.folga) return; this.acertou = true;
      const ponto = this.encosta(r, d, lado(g)), cheio = this.carregado && g.escudo; if (cheio) { this.descarrega(); fx.carrega(ponto, d, this.nat.brilho); }
      const F = g.carrega ? this.cheio : 0, resta = 1 - (g.antes || []).reduce((n, [, o]) => n + o.dano, 0), q = r.ferir(g.dano * resta * (cheio ? 1.4 : 1) * (1 + 0.6 * F), d, g.forte || cheio, ponto, true, { ...g, junto: this.juntou, resto: (g.dur - t) * 60 / this.b.ritmo, ...(g.afasta && { empurra: Math.max(2, (g.afasta - L) * 8) }), ...(this.coro?.prende && { derruba: false, mais: 16, empurra: 0.6, parede: false, lanca: 0 }), quebra: g.quebra || cheio || F >= 1, tonteia: cheio ? Math.max(0.9, g.tonteia || 0) : g.tonteia, ...(F >= 1 && { hs: g.hs + 3, ...(!g.lanca && { derruba: true }) }) });
      if (q === 'acertou' && g.ambar) { fx.estouraAmbar(ponto, d, g.forte); som('ambar', this); }
      if (q === 'acertou') { this.conectou(g); if (n0(this) && g.zona && !this.zonou) this.poeZona(r.p.clone(), g.zona * (1 + 0.25 * F)); this.crava(r, g, L, ponto, d); this.semeia(r, g, ponto, d); }
    }
    /** Lança do Véu: a sombra que sai da mão e voa até acertar ou se desfazer. */
    dardo(g, f) {
      const D = g.dardo, F = this.cheio, r = this.rival; this.acertou = true; this.b.membro(lado(g), ta, tb); const de = tb.clone().setY(limita(tb.y, 1.1, 1.6)), resta = (g.dur - g.acerto[0]) * 60; som('lancaVeu');
      fx.lancaDeSombra(de, f, D.alcance * (1 + 0.4 * F), D.veloc, D.tam * (1 + 0.5 * F), this.nat.brilho, (p) => {
        if (!r || r.fora || r.morto || r.invuln > 0) { if (r?.tEsquiva > 0 && Math.hypot(r.p.x - p.x, r.p.z - p.z) < 1.4) r.escapou(); return false; } if (Math.hypot(r.p.x - p.x, r.p.z - p.z) > r.nat.raio + 0.25 * D.tam * (1 + F) || p.y < r.p.y || p.y > r.p.y + 2.1) return false;
        if (r.ferir(g.dano * (1 + 0.6 * F), f, true, p.clone(), false, { ...g, resto: Math.max(8, resta - this.b.tAcao * 60 + g.acerto[0] * 60), quebra: F >= 1, hs: g.hs + (F >= 1 ? 3 : 0) }) === 'acertou') this.conectou(g); return true;
      });
    }
    /** O que sobra do giro do machado: a onda de sombra segue adiante e pega quem ficou logo fora da lâmina. */
    ondaDoMachado(g) {
      const r = this.rival, L = this.distancia(); if (this.acertou || !r || r.fora || r.morto || this.golpe !== g || r.p.y > 0.9) return; const d = r.p.clone().sub(this.p).setY(0).normalize(), a = this.alcance(this.acao) + this.folga; if (L > a + 1.5 || d.dot(dirDe(this.dir)) < 0.25) return;
      this.acertou = true; if (r.ferir(g.dano * 0.45, d, true, r.p.clone().add(V(0, 1, 0)).addScaledVector(d, -0.4), false, { ...g, resto: (g.dur - this.b.tAcao) * 60 }) === 'acertou') this.conectou(g);
    }
    /** O que o corpo solta enquanto age: cargas, vapor, passos, rastros. */
    passoEfeitos(dt, a, g, t, v) {
      const b = this.b, n = this.nat, hab = /^habilidade/.test(a || ''), carrega = hab && g.acerto && t < g.acerto[0]; if (!dt) return;
      if (b.bocas && !b.terno && b.raiz.visible && !this.morto) { this.tEscape -= dt; if (this.tEscape <= 0) { this.tEscape = 32 * Q / (1 + this.pressao * 1.6); for (let i = 0; i < 2 + this.pressao; i++) fx.escapa(b, 0.9, this.pressao / 3); } } // um sopro a cada 32 quadros; com pressão, mais
      if (carrega) { b.carga = 1.3; if (n.jato) fx.caldeira(b); else if (n.acido) { b.osso(b.modelo.garra || 'RightHand', ta); fx.goteja(ta, 2); } else if (n.condutor || n.troca || n.canhao || n.pavor || n.infecta || n.jurassica || n.curto || n.colapso) { /* ver carregaTrovao, juntaSombra e solNasce */ } else if (b.lanca) { b.gume('Left', ta, tb); ta.lerp(tb, Math.random()); fx.estilhaca(ta, 1, n.carga, { f: 1.4, g: -2, t: 0.1, d: 0.3, raio: 0.18 }); } else for (const l of g.membro === 'Ambos' ? ['Left', 'Right'] : [g.membro === 'Pe' ? 'Right' : g.membro]) { b.osso(l + 'Hand', ta); fx.estilhaca(ta, 1, n.carga, { f: 1.6, g: -3, t: 0.09, d: 0.3, raio: 0.3 }); } }
      if (n.petala && b.raiz.visible && !this.morto) { // a flor do peito solta pétalas sem parar; com 4 marcas no rival, solta muito mais
        const viva = b.flor >= n.petala.avisa / n.petala.max; this.tSolta -= dt; if (this.tSolta <= 0) { this.tSolta = viva ? 0.07 : 0.34; b.osso('Lotus', ta); fx.petalas(ta, 1, { f: viva ? 1.4 : 0.7, raio: 0.12, d: 1.9, t: 0.05 }); }
        const L = (this.olhos ??= [0, 1, 2, 3].map((i) => new fx.Rastro(i < 2 ? '#ff5a1e' : COR.carmesim, i < 2 ? '#ffe2b0' : '#ff8a6a', 22))), on = !!this.jardim || carrega; L.forEach((x, i) => { let p = null; if (on) { p = V(); b.elmo(i, p); p = [p, p.clone().add(V(0, i < 2 ? 0.035 : 0.07, 0))]; } x.passo(p); }); // rastro de luz nos olhos e nos chifres durante a habilidade
      }
      if (n.impeto && b.raiz.visible && !this.morto) fx.fossiliza(b, b.pressao / 3, dt);
      if (n.infecta && b.raiz.visible && !this.morto) { fx.clinica(b, dt, b.pressao / 3); if (GARRA.test(g?.membro) && g.acerto && t > g.acerto[0] - 0.05 && t < g.acerto[1] + 0.03) fx.garras(b, dirDe(this.dir)); }
      if (n.capacitor && b.raiz.visible && !this.morto) { fx.bobinas(b, b.pressao, dt); if (g?.faisca && g.acerto && t >= g.acerto[0] && t < g.acerto[0] + 0.05) { b.membro(lado(g), ta, tb); fx.arcoDaBobina(ta, tb.clone().addScaledVector(dirDe(this.dir), 0.35), { larg: 0.045, dur: 0.14, torto: 0.16 }); } }
      if (n.pavor) fx.espanta(this, dt, g, t, jogo.vitrine); // a foice, a cinza que cai da capa, as faíscas em volta de quem tem Pavor
      if (n.peso && b.raiz.visible) fx.juiz(this, dt, jogo.vitrine); // a balança sobre a cabeça e a areia que ele arrasta
      if (n.frenesi && b.raiz.visible && !this.morto && Math.random() < 0.03 + 0.3 * (this.frenesi / n.frenesi.max) ** 2) fx.eter(b, this.faminto);
      if (n.condutor && b.raiz.visible && !this.morto) { // raios curtos nas manoplas, na crista e na caveira: mais cargas, mais raios
        const k = b.pressao / n.condutor.max, solto = this.acao === 'gesto_propria' ? 0.6 : 0; if (Math.random() < (0.05 + 0.4 * k * k + solto) * dt * 60 * (k || solto ? 1 : 0)) fx.faisca(b, n.brilho, k);
        if (a === 'vitoria' && t > 0.36 && !this.raiou) { this.raiou = true; b.osso('RightHand', ta); som('trovao'); fx.raioDoCeu(ta.clone(), n.brilho); treme(0.2); } else if (a !== 'vitoria') this.raiou = false;
        if (g?.faisca && g.acerto && t >= g.acerto[0] && t < g.acerto[0] + 0.05) { b.membro(lado(g), ta, tb); fx.raio(ta, tb.clone().addScaledVector(dirDe(this.dir), 0.35), { cores: n.brilho, larg: 0.05, dur: 0.14, torto: 0.16 }); fx.estilhaca(tb, 3, n.brilho, { f: 4, g: 2, t: 0.09, d: 0.3, alonga: 1.8 }); }
      }
      if (n.calor && b.raiz.visible && !this.morto) { // brasas na mão e no antebraço; mais Calor, mais fogo
        fx.arde(b, hab ? 1 : this.calor / 100, dt); if (this.tNova > 0) fx.incendeia(b, dt); if (g?.jorra === 'rastro' && t > g.acerto[0] - 0.08 && t < g.acerto[1] + 0.06) fx.roda(b); if (a === 'vitoria' && t > 0.36) fx.ofereceFogo(b, t < 1.3 ? 1 : 0.35);
      }
      if (n.brasaLatente) { // o halo gira quando ele segura o sol; os punhos deixam brasa, e a corrente se solta do pulso nos golpes largos
        const quer = this.cena || this.colapso || (hab && t < g.acerto[1]) ? 1 : this.defende ? 0.8 : this.agarrado ? 0 : 0.1 * this.zonas.length; b.halo += (quer - b.halo) * amort(quer > b.halo ? 12 : 3, dt); if (b.raiz.visible && !this.morto) { fx.eclipsa(b, this.cena ? 1 : b.pressao / 3, dt);
          if (g?.corrente && GOLPE.test(a) && !this.enlacou && t > g.acerto[0] - 0.16) { this.enlacou = true; som('corrente', this, { forca: 0.6, tom: 0.95 }); const vez = b.vez, t0 = g.acerto[0], t1 = g.acerto[1], sai = t0 - 0.12; for (const l of g.membro === 'Ambos' ? ['Left', 'Right'] : [g.membro]) fx.correnteViva(b, l, g.corrente, t1 - sai + 0.16, (q) => suave(q / 0.1) * (1 - suave((q - (t1 - sai) - 0.02) / 0.14)), () => b.vez === vez && !this.travado); } else if (!g?.corrente || t < 0.05) this.enlacou = false;
          if (g?.membro && g.acerto && t > g.acerto[0] - 0.1 && t < g.acerto[1] + 0.03 && !hab) for (const l of g.membro === 'Ambos' ? ['LeftHand', 'RightHand'] : [g.membro === 'Pe' ? g.lado + 'Foot' : g.membro === 'Joelho' ? g.lado + 'Leg' : /Left|Right/.test(g.membro) ? g.membro + 'Hand' : 'RightHand']) fx.riscoDeRuna(b, l, g.forte); }
      }
      if (b.terno && b.raiz.visible && !this.morto) { // a brasa, o fio de fumaça e os fragmentos que se soltam dele o tempo todo
        const fuma = g?.fuma || b.acao?.fuma, [tr, so] = fuma || [], u = g?.laco && t > g.laco[1] ? g.laco[0] + (t - g.laco[0]) % (g.laco[1] - g.laco[0]) : t, puxa = tr && u > tr[0] && u < tr[1] ? Math.sin((u - tr[0]) / (tr[1] - tr[0]) * Math.PI) : 0; fx.fuma(b, dt, puxa); if (so && u > so[0] && u < so[1]) fx.sopra(b, dt, 1 - 0.4 * (u - so[0]) / (so[1] - so[0]));
        fx.fragmenta(b, dt, hab || this.cena ? 1 : g?.ambar ? 0.7 : v > 3 ? 0.35 : 0.08); { const m = this.rival?.intimidado || 0; if (m > 0 || hab) fx.lentes(b, 0.05 + 0.03 * Math.max(0, m - 3)); }
        this.tBafo = (this.tBafo ?? 2) - dt; if (this.tBafo <= 0) { this.tBafo = 2.6 + Math.random() * 2; if (!a && this.foco) fx.baforada(b, 0.55); } // enquanto espera o outro agir, uma baforada de vez em quando
      }
      if (n.troca && b.raiz.visible && !this.morto) fx.manto(b, dt, n.brilho, this.defende ? 1 : hab ? 0.4 : this.tTroca > 0 ? 0.7 : v > 3 ? 0.4 : 0); // o manto nunca para de soltar fumaça
      const meio = b.fase < Math.PI ? 0 : 1; if (meio !== this.pisou && !n.flutua) { this.pisou = meio; if (this.noChao && v > 0.7 && !this.morto) som('passo', this, { forca: 0.3 + 0.5 * Math.min(1, v / 6), tom: v > 3.4 ? 1.05 : 0.95 }); if (b.corre > 0.5 && this.noChao && v > 2.5) this.pisada(meio); }
      let par = null, par2 = null; const w = g?.antes?.find(([q]) => t > q - 0.07 && t < q + 0.05)?.[1] || (g?.membro && g.acerto && t > g.acerto[0] - 0.07 && t < g.acerto[1] + 0.05 ? g : null); if (w && !(hab && (n.investida || n.jato))) {
        if (n.calor && !this.morto && g.jorra !== 'rastro') for (const l of w.membro === 'Ambos' ? ['LeftHand', 'RightHand'] : [w.membro === 'Pe' ? w.lado + 'Foot' : w.membro === 'Joelho' ? w.lado + 'Leg' : /Left|Right/.test(w.membro) ? w.membro + 'Hand' : null]) if (l) fx.arrasta(b, l, g.forte || w.membro === 'Pe');
        const x = V(), y = V(); if (g.lamina && b.fio) { const l = w.membro === 'Left' ? 'Left' : 'Right'; b.gume(l, x, y); par = [x, y]; if (w.membro === 'Ambos') { const z = V(), w = V(); b.gume('Left', z, w); par2 = [z, w]; } } else { b.membro(lado(w), x, y); par = [x, y]; if (w.membro === 'Ambos') { const z = V(), w = V(); b.membro('Left', z, w); par2 = [z, w]; } }
      } this.rastro.passo(par); this.rastro2.passo(par2);
      let fuga = null; if ((this.tDash > 0 && !n.calor && !n.brasaLatente) || this.investe || this.jato) { b.osso('Head', tc); b.osso('Hips', td); td.y -= 0.7; fuga = [tc.clone(), td.clone()]; } this.fuga.passo(fuga);
      this.protege.passo(this.defende && a === 'defesa', dt); this.sombra(b.raiz.visible);
    }
    pisada(i) {
      const b = this.b, e = this.nat.estilo; b.osso((i ? 'Right' : 'Left') + 'ToeBase', ta); ta.y = 0;
      if (e === 'titan') { fx.passadaPesada(ta, true); treme(0.035); return; }
      if (e === 'geada') { fx.riscoNoGelo(ta, this.v.clone().normalize(), 0.95); fx.poDeGelo(ta.clone().setY(0.06), 3, { f: 1.4, dir: dirDe(this.dir).negate(), d: 0.4 }); if (Math.random() < 0.6) som('gelo_desliza', this, { forca: 0.6 }); return; }
      if (e === 'eclipse') { fx.poeira(ta, 3, 1.8); fx.poDeCinza(ta.clone().setY(0.08), 2, { f: 0.9, t: 0.08, d: 0.5, raio: 0.12 }); if (this.zonas.length) fx.brasas(ta.clone().setY(0.06), 1, { f: 0.6, d: 0.7, t: 0.045 }); return; }
      if (e === 'fossil') { const tras = dirDe(this.dir).negate(), g4 = b.quatro > 0.5; treme(g4 ? 0.035 : 0); som(g4 ? 'galope' : 'passo', this, { forca: g4 ? 1 : 0.5 }); fx.pata(ta, tras, g4); if (g4) { b.osso((i ? 'Right' : 'Left') + 'Hand', ta); fx.pata(ta, tras); } } else if (e === 'peste') { fx.poeira(ta, 2, 1.3); if (Math.random() < 0.4) fx.fumo(ta.clone().setY(0.1), CIMA, 1, { f: 0.3, r: 0.08, d: 0.5 }); } else if (e === 'tempestade') { fx.poeira(ta, 3, 1.8); if (this.reserva && Math.random() < 0.7) fx.arcoDaBobina(ta.clone().setY(0.05), ta.clone().add(V(Math.random() - 0.5, 0, Math.random() - 0.5)).setY(0.05), { larg: 0.04, dur: 0.14, chao: true }); } else if (e === 'palha') { fx.palhinha(ta.clone().setY(0.1), 2, { f: 1 }); fx.poeira(ta, 2, 1.4); } else if (e === 'pedra') { treme(0.035); fx.poeira(ta, 6, 2.6); } else if (e === 'trovao') { fx.poeira(ta, 4, 2); if (this.raios) fx.raio(ta.clone().setY(0.05), ta.clone().add(V(Math.random() - 0.5, 0, Math.random() - 0.5).multiplyScalar(1.3)).setY(0.05), { cores: this.nat.brilho, larg: 0.05, dur: 0.16, chao: true }); } else if (e === 'chamas') { fx.brasas(ta.clone().setY(0.08), 2, { f: 1.2, raio: 0.1, d: 0.6 }); fx.poeira(ta, 2, 1.4); if (this.tNova > 0) fx.chama(ta.clone().setY(0.1), 3, { f: 0.9, t: 0.2, d: 0.6 }); } else if (e === 'vapor') fx.escapa(b, 1, 0.25 + this.pressao / 3); else if (e === 'areia') { fx.graos(ta.clone().setY(0.06), 5, { f: 1.6, cima: 0.8, d: 0.55 }); fx.poeira(ta, 2, 1.4); } else if (e === 'tempo') { treme(0.03); fx.poeira(ta, 5, 2.2); fx.quadros(ta.clone().setY(0.08), 2, { f: 1.4, g: 1.5, t: 0.05, d: 0.6 }); } else if (e === 'sombra') { fx.nevoa(ta.clone().setY(0.1), 2, { f: 0.8, r: 0.16, d: 0.5 }); if (this.postura === 2) fx.poeira(ta, 3, 1.8); } else if (e === 'flor') fx.petalas(ta.clone().setY(0.12), 1, { f: 1.2, raio: 0.1, d: 1.1, t: 0.05 }); else if (e === 'lamina' && this.navalha) fx.pegada(ta, dirDe(Math.atan2(this.v.x, this.v.z))); else fx.poeira(ta, 2, 1.4);
    }
  }
  const n0 = (l) => l.nat.brasaLatente, lado = (g) => (g.membro === 'Pe' ? g.lado + 'Pe' : g.membro === 'Joelho' ? g.lado + 'Joelho' : g.membro === 'Ambos' ? 'Right' : g.membro), difLado = (d, dir) => { const f = dirDe(dir); return d.x * f.z - d.z * f.x; };

  /** Efeitos ao longo da esquiva. `k` vai de 0 a 1. */
  const PASSOS = {
    arrasta(eu) { if (eu.noChao) fx.sulco(eu.b); },
    desliza(eu) { fx.goteja(eu.p.clone().setY(0.4), 1); },
    sombras(eu, k) { if (k > eu.marcos * 0.4 + 0.05 && eu.marcos < 2) { eu.marcos++; fx.fantasma(eu.b); } }, // duas pós-imagens
    vapor(eu, k) { if (k < 0.7) fx.voo(eu); },
    petalas(eu, k) { fx.petalas(eu.p.clone().setY(eu.p.y + 0.9), 3, { f: 1.6, raio: 0.45, dir: eu.dirDash.clone().negate(), firme: 0.4 }); if (k > eu.marcos * 0.4 + 0.05 && eu.marcos < 2) { eu.marcos++; fx.fantasma(eu.b, [COR.carmesim, '#f3e4e0'], 0.3, 0.4); } },
    raio(eu, k) { fx.risca(eu.b, eu.nat.brilho, k < 0.7 ? 1 : 0); if (k > eu.marcos * 0.3 + 0.03 && eu.marcos < 3) { eu.marcos++; fx.fantasma(eu.b, [COR.negro, eu.nat.brilho[0]], 0.28, 0.5); } }, // faíscas azuis-escuras e três pós-imagens negras
    veu(eu, k) { const some = k > 0.1 && k < 0.6; eu.b.raiz.visible = !some; fx.nevoa(eu.p.clone().setY(eu.p.y + 0.8), 3, { f: 1.1, r: 0.34, d: 0.42, raio: 0.5, dir: eu.dirDash.clone().negate() }); if (!some && eu.marcos < 1 && k >= 0.6) { eu.marcos = 1; fx.refazSombra(eu.b, eu.nat.brilho); } }, // some inteiro na fumaça e se junta de novo no fim
    espectro(eu, k) { fx.fumoDeEter(eu.p.clone().setY(eu.p.y + 0.55), eu.dirDash.clone().negate(), 2); if (k > eu.marcos * 0.4 + 0.05 && eu.marcos < 2) { eu.marcos++; fx.espectro(eu.b); } }, // duas pós-imagens roxas de contorno magenta
    fumaca(eu, k) { if (k < 0.75) fx.borra(eu.b, eu.dirDash, 1); if (k > eu.marcos * 0.3 + 0.03 && eu.marcos < 3) { eu.marcos++; fx.fantasma(eu.b, ['#a29cae', '#ffb23a'], 0.34, 0.5); } }, // a silhueta fica para trás em fumaça e âmbar
    vazio(eu, k) { if (eu.noChao && k < 0.7 && Math.random() < 0.5) fx.poeira(eu.p, 1, 0.8); if (k > eu.marcos * 0.34 + 0.05 && eu.marcos < 2) { eu.marcos++; fx.vultoDoVazio(eu.b); } }, // desliza baixo, com a cabeça parada, e larga duas silhuetas pretas
    areia(eu, k) { fx.desliza(eu.b, eu.p, eu.dirDash, k); if (k > eu.marcos * 0.32 + 0.04 && eu.marcos < 2) { eu.marcos++; fx.vultoDeAreia(eu.b); } }, // da cintura para baixo ele é areia: escorrega sem mexer os pés
    cinzas(eu, k) { const some = k > 0.04 && k < 0.6; eu.b.raiz.visible = !some; if (some) fx.fuligem(eu.p, eu.dirDash); else if (k >= 0.6 && eu.marcos < 1) { eu.marcos = 1; som('chama', eu); fx.refazFogo(eu.b); eu.b.ourica = 1.4; } }, // vira cinza e volta de dentro de uma labareda
  };
  PASSOS.cinza = (eu, k) => { if (!eu.marcos) { eu.marcos = 1; eu.poeZona(eu.deEsquiva.clone(), eu.nat.brasaLatente.esquiva); } if (k < 0.85) fx.passoDeCinza(eu.p, eu.dirDash); if (k > (eu.marcos - 1) * 0.3 + 0.06 && eu.marcos < 4) { eu.marcos++; fx.fantasma(eu.b, ['#241c20', '#4a3a3c'], 0.32, 0.6); } }; // desliza em fumaça escura; a brasa fica no lugar de onde ele saiu
  PASSOS.galope = (eu, k) => { if (eu.noChao && k < 0.85) fx.disparada(eu.b, eu.dirDash.clone().negate()); if (k > eu.marcos * 0.3 + 0.05 && eu.marcos < 3) { eu.marcos++; if (eu.marcos > 1) som('galope', eu, { forca: 0.7 }); } }; // avança ou recua de quatro, espirrando poeira
  PASSOS.bico = (eu, k) => { const some = k > 0.1 && k < 0.55; eu.b.raiz.visible = !some; fx.bico(eu.p, eu.dirDash.clone().negate(), some ? 3 : 1); if (!some && k >= 0.55 && eu.marcos < 1) { eu.marcos = 1; fx.refazBico(eu.b); } }; // some na fumaça escura e sai dela mais adiante
  PASSOS.arco = (eu, k) => { fx.corre(eu.b, 0); if (k > eu.marcos * 0.32 + 0.03 && eu.marcos < 3) { eu.marcos++; fx.fantasma(eu.b, [eu.nat.brilho[0], fx.tonsAgora().par], 0.26, 0.45); } };
  PASSOS.palha = (eu, k) => { const some = k > 0.05 && k < 0.6; eu.b.raiz.visible = !some; if (some) fx.ventania(eu.p, eu.dirDash); else if (k >= 0.6 && eu.marcos < 1) { eu.marcos = 1; som('palha', eu, { tom: 1.15 }); fx.refazPalha(eu.b); eu.b.ourica = 1.2; } }; // desaba em palha e cinza e se arma de novo ali perto
  PASSOS.patina = (eu, k) => { if (eu.noChao && k > eu.marcos * 0.2 + 0.02 && eu.marcos < 4) { const s = eu.marcos % 2 ? 0.13 : -0.13; eu.marcos++; fx.riscoNoGelo(eu.p.clone().add(V(eu.dirDash.z * s, 0, -eu.dirDash.x * s)), eu.dirDash, 1.3); if (eu.marcos === 2) fx.fantasma(eu.b, ['#3b7fb0', '#dff6fd'], 0.24, 0.42); } if (k < 0.8) fx.nevoaFria(eu.p.clone().setY(eu.p.y + 0.25), eu.dirDash.clone().negate(), 1, { f: 1.4, r: 0.17, raio: 0.3, d: 0.6 }); }; // um empurrão só, e o gelo leva
  /** O que acontece quando o comando começa. */
  const INICIOS = {
    galope(eu) { som('galope', eu); fx.poeira(eu.p, 16, 4); eu.b.gesto('rosna'); },
    patina(eu) { som('gelo_desliza', eu); fx.poDeGelo(eu.p.clone().setY(0.1), 10, { f: 4, dir: eu.dirDash.clone().negate(), alonga: 1.4 }); },
    geada(eu) { som('gelo_racha', eu); for (const q of [2, 6, 10, 14]) eu.depois(q, () => { if (eu.acao === 'habilidade') { const m = eu.b.osso('RightHand', V()); fx.nevoaFria(m, CIMA, 2, { f: 0.7, r: 0.14, raio: 0.12 }); fx.cacosDeGelo(m, 2, { f: 1.6, g: -2, t: 0.06, d: 0.35, raio: 0.3 }); } }); }, // o frio se junta na mão que raspa o chão
    bico(eu) { som('nevoaBico', eu); fx.bico(eu.p, eu.dirDash.clone().negate(), 8); },
    arco(eu) { som('estala'); fx.arcoDaBobina(eu.p.clone().setY(0.1), eu.p.clone().setY(1.6), { larg: 0.06, dur: 0.2, ramos: 1 }); },
    jurassica(eu) { som('rugeEra', eu); fx.poeira(eu.p, 18, 4); fx.impeto(eu.b, eu.impeto, false); eu.b.gesto('rosna'); },
    colapso(eu) { som('sol', eu); fx.solDoColapso(eu, () => { const g = eu.b.acoes.habilidade, t = eu.b.tAcao; if (eu.acao !== 'habilidade' || eu.estourou || eu.colapso) return -1; return limita(t / g.acerto[0], 0, 1); }); eu.estourou = false; },
    destila(eu) { som('frascoSaca', eu); fx.fumo(eu.b.osso('LeftFrasco', V()), CIMA, 4, { f: 0.5, r: 0.1, d: 0.6 }); },
    curto(eu) { // cinco quadros de preparação: quem o acerta aqui não lhe tira nada. No sexto a reserva se gasta e ele arranca
      const C = eu.nat.curto; som('zumbe'); fx.escorva(eu.b, eu.reserva); eu.depois(C.gasta, () => { if (eu.acao !== 'habilidade' || eu.travado) return; eu.encara(12); const n = eu.reserva; eu.reserva = 0; eu.curto = { t: 0, n, dir: dirDe(eu.dir), bateu: false }; eu.b.raiz.rotation.y = eu.dir; som('investida'); som('estala'); fx.escorva(eu.b, n); fx.poeira(eu.p, 10, 4); fx.anel(eu.p, fx.tonsAgora().e, 0.4, 1.8 + 0.3 * n, 0.35, { chao: true }); });
    },
    palha(eu) { som('palha', eu); fx.desfazPalha(eu.b); },
    colheita(eu) { som('brasaSobe', eu); fx.ergueBrasa(eu, eu.golpe.acerto[0]); },
    ruptura(eu) { // a mão sobe, a corrente desce: o rival vê o que vem, e ainda dá tempo de sair debaixo
      const r = eu.rival, g = eu.golpe, S = eu.sela_ = { k: 0, fechou: false, errou: false, fim: false }; som('correnteDesce', eu); fx.olhoDoVazio(eu.b, 1.1, 0.25); if (!r || r.fora || r.morto) return;
      fx.correnteDoTeto(() => (r.fora ? null : r.b.osso('Head', V())), () => { if (!S.fechou) { S.k = eu.acao === 'habilidade' ? limita(eu.b.tAcao / g.acerto[0], 0, 1) : S.k; if (eu.acao !== 'habilidade') S.errou = true; } return S; });
    },
    vazio(eu) { fx.vultoDoVazio(eu.b); },
    volta(eu) { som('tique', eu); eu.invuln = Math.max(eu.invuln, 0.12); fx.baforada(eu.b, 1); eu.b.gesto('aba'); eu.depois(6, () => { if (eu.acao === 'habilidade') som('tique', eu); }); },
    fumaca(eu) { som('nevoa', eu); fx.baforada(eu.b, 0.9); fx.quadros(eu.p.clone().setY(1.1), 10, { f: 3.4, g: 1, t: 0.08, d: 0.7, raio: 0.5 }); },
    areia(eu) { som('areia', eu); fx.viraAreia(eu.b, eu.dirDash); },
    julgamento(eu) { som('coro', eu); fx.invoca(eu.b, eu.golpe.acerto[0]); },
    canhao(eu) { som('sol', eu); eu.b.ourica = 1.4; fx.solNasce(eu, eu.golpe.acerto[0]); },
    cinzas(eu) { som('cinzas', eu); fx.desfazCinzas(eu.b); },
    convoca(eu) { som('convoca', eu); eu.b.carga = 1.1; },
    arsenal(eu) { som('nevoa'); fx.juntaSombra(eu.b, eu.golpe.acerto[0], eu.nat.brilho); },
    veu(eu) { som('nevoa'); fx.desfaz(eu.b, eu.nat.brilho); },
    trovoada(eu) { som('zumbe'); fx.carregaTrovao(eu, eu.golpe.acerto[0], eu.nat.brilho); },
    raio(eu) { som('estala'); eu.b.osso('Spine2', ta); fx.estilhaca(ta, 12, eu.nat.brilho, { f: 6, g: 0, t: 0.13, d: 0.3, dir: eu.dirDash.clone().negate(), alonga: 2.6, raio: 0.4 }); },
    jardim(eu) { som('coro'); fx.tempestade(eu, eu.nat.jardim, eu.golpe.acerto[0]); },
    cacada(eu) { som('leao'); fx.reuneOuro(eu.b, eu.golpe.acerto[0]); },
    impacto(eu, g) { fx.levita(eu, g.acerto[0]); }, laje(eu, g) { fx.levita(eu, g.acerto[0] * 0.9); },
    retorno(eu) { const L = eu.distancia() - eu.folga; eu.encara(99); eu.b.raiz.rotation.y = eu.dir - 0.9; if (L < 7) eu.emp.add(dirDe(eu.dir).multiplyScalar(Math.max(0, L - 1.5) * 8)); },
    execucao(eu) { const r = eu.rival, L = eu.distancia(); eu.encara(99); const f = dirDe(eu.dir), ate = r && !r.morto && L < 6 ? r.p.clone().addScaledVector(f, -(0.95 + eu.folga)).setY(0) : eu.p.clone().addScaledVector(f, 2.6); eu.salto = { de: eu.p.clone(), ate }; eu.emp.set(0, 0, 0); },
    bote(eu) { eu.b.gesto('rosna'); fx.reune(eu.b, eu.golpe.acerto[0]); },
    fenda(eu) { eu.bote = { t: 0, fase: 1, y0: eu.p.y }; eu.noChao = false; eu.encara(99); fx.espectro(eu.b); som('esquiva'); },
    dreno(eu) { eu.bote = { t: 0, fase: 2, y0: eu.p.y }; eu.noChao = eu.p.y <= 0; eu.encara(99); fx.reune(eu.b, eu.golpe.acerto[0]); },
    mergulho(eu) { const j = eu.jato, r = eu.rival, f = dirDe(eu.dir), de = eu.p.clone(), ate = de.clone().addScaledVector(j.dir, 0.8); if (r && !r.morto && eu.distancia() < 3.4) ate.copy(r.p).addScaledVector(f, -0.8 * (eu.nat.raio + r.nat.raio) * 0.6); eu.jato = { t: 0, mergulho: true, y0: de.y, de, ate, dir: j.dir }; eu.noChao = false; som('vapor'); },
    vapor(eu) { const p = V(), d = V(), tras = eu.dirDash.clone().negate(); for (const k of eu.b.bocas) { eu.b.boca(k, p, d); fx.sopro(p, d.lerp(tras, 0.7).normalize(), 6); } som('vapor'); },
  };
  PASSOS.fase = (eu, k) => { const C = eu.codigo; if (eu.marcos < 1) { eu.marcos = 1; C.some(eu.duraDash * 0.6); C.tFase = eu.duraDash + 0.25; } if (k < 0.62) fx.fiapos(eu.p.clone().setY(eu.p.y + 0.4 + 1.1 * Math.random()), 2, { f: 0.9, r: 0.26, d: 0.5, raio: 0.3, dir: eu.dirDash.clone().negate(), abre: 0.5, atrito: 2.4 }); else if (eu.marcos < 2) { eu.marcos = 2; fx.voltaDaFase(eu.b); som('fase_volta', eu, { forca: 0.7 }); } }; // some em fumaça, passa por dentro do que houver e se junta adiante
  PASSOS.tranco = (eu, k) => { if (eu.noChao && k < 0.7) { fx.sulco(eu.b); if (Math.random() < 0.5) fx.passadaPesada(eu.p, false); } }; // não desliza: atravessa, riscando o piso
  INICIOS.travessia = (eu) => { som('fase_some', eu); for (const q of [2, 5, 8, 11, 14]) eu.depois(q, () => { if (eu.acao !== 'habilidade' || !eu.nat.fase) return; const a = eu.b.osso('LeftForeArm', V()), m = eu.b.osso('LeftHand', V()); for (let i = 0; i < 3; i++) fx.chama(a.clone().lerp(m, i / 2), 1, { f: 1.6, dir: CIMA, abre: 0.4, t: 0.11 + 0.008 * q, d: 0.32, raio: 0.06 }); fx.fiapos(eu.p.clone().setY(0.8), 3, { f: 2.2, r: 0.2, d: 0.35, raio: 0.7, dir: CIMA, abre: 0.6, curva: 6 }); }); }; // a chama cresce no braço recolhido
  INICIOS.tranco = (eu) => { som('pisao', eu, { forca: 0.5 }); fx.passadaPesada(eu.p, true); treme(0.13); };
  INICIOS.sismo = (eu) => { som('servo', eu); for (const q of [4, 8, 12, 16, 20]) eu.depois(q, () => { if (eu.acao === 'habilidade' && eu.nat.blindagem) { fx.centelhas(eu.b.osso('LeftHand', V()), 4, eu.codigo.cores, { f: 2.4, t: 0.08, d: 0.35, g: -1, raio: 0.25 }); eu.b.acender(eu.b.visual.energia, 0.4 + q * 0.04); } }); }; // as linhas do braço acendem enquanto ele sobe
  /** O que cada habilidade faz no instante do impacto. */
  const nucleo = criarNucleo({ cena, fx, som, jogo, treme, para });
  Object.assign(INICIOS, nucleo.inicios); Object.assign(PASSOS, nucleo.passos);
  const ATIVAS = {
    /** Kaelen: o corpo vira a outra forma. Zero, Colosso e Espectro: a habilidade de cada um. */
    transforma(eu) { eu.codigo.vire(); }, geada(eu, g) { eu.codigo.lanca(g); }, sismo(eu, g) { eu.codigo.sismo(g); }, travessia(eu, g) { eu.codigo.travessia(g); },
    /** Colheita de Cinzas: o gato risca um arco de fogo na frente dele e, quando a mão fecha, tudo o que ficou no chão estoura. O Pavor vai embora com a explosão: vira atordoamento e empurrão. */
    colheita(eu, g) {
      const C = eu.nat.colhe, r = eu.rival, f = dirDe(eu.dir), c = eu.p.clone().setY(0), raio = limita(eu.distancia(), 1.6, C.raio + 1.7), vivo = () => r && !r.fora && !r.morto, onde = c.clone().addScaledVector(f, raio); let pegou = false; som('chama', eu); treme(0.1);
      eu.gato?.colhe(eu, raio, C.dura, (p, k) => {
        fx.ceifaFogo(p, k); if (pegou || !vivo() || r.p.y > 1.3 || Math.hypot(p.x - r.p.x, p.z - r.p.z) > r.nat.raio + 0.7) return; const d = r.p.clone().sub(c).setY(0).normalize(); pegou = r.ferir(g.dano * C.passada, d, false, r.p.clone().add(V(0, 0.7, 0)).addScaledVector(d, -0.35), false, { hs: 4, resto: 40, mais: 6, menos: -4, empurra: 0.4, recuo: 0.6, alvo: 'perna', estilo: 'palha' }) === 'acertou' || !(r.invuln > 0); if (pegou && r.tDano > 0) eu.conectou({});
      });
      eu.depois(C.espera, () => {
        if (eu.morto) return; const n = r?.pavor || 0, k = n / eu.nat.pavor.max; som('explosao', eu, { forca: 0.9 + 0.2 * k, tom: 0.92 }); som('subgrave'); treme(0.24 + 0.06 * k); para(4); fx.colheita(c, eu.dir, raio, C.estouro, k); if (!vivo() || r.p.y > 2.6) return; const d = r.p.clone().sub(c).setY(0); if (Math.min(r.p.clone().sub(onde).setY(0).length(), Math.abs(d.length() - raio) + (d.normalize().dot(f) < 0.25 ? 9 : 0.4)) > C.estouro * 0.6 + r.nat.raio * 0.5) return;
        const z = r.ferir(g.dano * (1 - C.passada) * (1 + C.porPavor * n), d, true, r.p.clone().add(V(0, 1, 0)).addScaledVector(d, -0.4), false, { hs: 7, resto: 24, mais: 10, menos: -6, final: true, junto: pegou, derruba: false, estilo: 'palha', alvo: 'peito', ...(n && { tonteia: C.tonto + C.maisTonto * n, renova: true }), empurra: C.empurra + C.maisEmpurra * n }); if (z === 'acertou') { r.pavor = 0; r.incendeia(eu.nat.pavor.fogo); eu.ligou = true; }
      });
    },
    /** Colapso Solar: aqui o braço está no alto e o sol começa a puxar; o resto está em `passoColapso`. */
    colapso(eu) { const C = eu.nat.colapso; eu.encara(14); const alvo = eu.p.clone().addScaledVector(dirDe(eu.dir), C.frente).setY(0), B = (jogo.raio || RAIO) - 0.4, L = Math.hypot(alvo.x, alvo.z); if (L > B) alvo.multiplyScalar(B / L); eu.colapso = { t: 0, zs: [...eu.zonas], alvo, sol: alvo.clone().setY(C.alto), caiu: false }; eu.colapso.de = eu.colapso.zs.map((z) => z.p.clone()); som('colapsoPuxa', eu); som('subgrave'); treme(0.14); fx.solQuePuxa(eu, () => eu.colapso); for (const z of eu.colapso.zs) z.t = 0.4; },
    /** Investida Jurássica: a corrida está em `passoJurassica`. */
    jurassica(eu) { eu.encara(14); const f = dirDe(eu.dir); eu.investe = { t: 0, dir: f, alvo: null }; som('investida'); som('galope', eu); som('pedra'); fx.pancada(eu.p.clone().addScaledVector(f, 0.6), 1.7, 'fossil'); fx.manada(eu); treme(0.16); },
    /** Destilação Rubra: o frasco se quebra na garra e o bando sai. O resto está em `passoConsulta`. */
    destila(eu) {
      const D = eu.nat.destila, r = eu.rival, vivo = r && !r.fora && !r.morto, f = dirDe(eu.dir), L = vivo ? eu.distancia() : D.alcance; eu.encara(14); const garra = eu.b.osso('RightHand', V()), solto = eu.p.clone().addScaledVector(f, D.alcance).setY(1.2), segue = vivo && L <= D.alcance + 0.4;
      const o = eu.consulta = { t: 0, monta: D.monta, ritmo: D.ritmo, chega: D.voo + D.porMetro * Math.min(L, D.alcance), n: D.seringas + (vivo ? r.infeccao : 0), cravou: 0, tCrava: [], pego: false, estourou: false, largou: false, segue };
      som('frasco', eu); som('corvos', eu); som('chiado', eu); treme(0.12); para(2); fx.esmagaFrasco(garra, f); fx.consulta(o, garra, () => (segue && !r.fora ? r.b.osso('Spine2', V()) : solto.clone()), f, () => eu.consulta === o);
    },
    /** Curto-Circuito: a arrancada (`INICIOS`), a corrida e o soco (`passoCurto`) seguem os quadros deles. */
    curto() {},
    /** Raízes Vivas: a palma no chão solta as raízes; quem elas alcançam fica preso até o punho de carvalho subir debaixo dele. */
    raizes(eu, g) {
      const R = eu.nat.raizes, r = eu.rival, f = dirDe(eu.dir), cor = eu.b.visual.energia, vivo = () => r && !r.fora && !r.morto, L = vivo() ? limita(eu.distancia(), 1.2, R.alcance) : 4.5, de = eu.p.clone().addScaledVector(f, 0.55).setY(0), alvo = eu.p.clone().addScaledVector(f, L).setY(0), corre = 0.07 + L * 0.026, cheio = eu.aneis >= eu.nat.aneis.max; let preso = false;
      som('pedra', eu); som('madeira', eu); som('raiz', eu); treme(0.2); fx.racha(de, 1.3, cor); fx.poeira(de, 14, 4); fx.lascasDeCarvalho(de.clone().setY(0.15), 8); fx.anel(de, cor, 0.3, 2.2, 0.4, { chao: true, fino: true }); fx.raizesCorrem(de, alvo, corre, R.prende - corre + 0.25, cor);
      const segue = () => eu.volta || (eu.acao === 'habilidade' && !eu.morto), perto = (p, d) => vivo() && Math.hypot(r.p.x - p.x, r.p.z - p.z) < d;
      eu.depois(corre * 60, () => {
        if (!segue() || !perto(alvo, R.erra) || r.p.y > 0.7) return; if (r.invuln > 0) { if (r.tEsquiva > 0) r.escapou(); return; }
        const z = r.ferir(g.dano * R.primeiro, f, false, r.p.clone().add(V(0, 0.6, 0)).addScaledVector(f, -0.35), false, { hs: 4, resto: (R.prende - corre) * 60 + 6, mais: 6, menos: 2, empurra: 0, recuo: 0.4, alvo: 'perna', estilo: 'fogo' }); alvo.copy(r.p).setY(0);
        if (z === 'acertou') { preso = true; eu.conectou({}, true); r.preso = Math.max(r.preso, R.prende - corre + 0.05); som('raiz', eu); fx.raizesPrendem(() => r.p, R.prende - corre + 0.04, () => vivo() && r.p.y < 0.5, cor); }
      });
      eu.depois(R.prende * 60, () => {
        if (!segue()) return; som('madeira', eu); som('forte'); som('pedra', eu); som('subgrave'); treme(0.36); para(preso ? 5 : 2); fx.punhoDeCarvalho(alvo, f, cor, cheio ? 1 : 0); if (!perto(alvo, 1.25) || r.p.y > 1.9 || r.invuln > 0) return; r.preso = 0;
        if (r.ferir(g.dano * (1 - R.primeiro), f, true, r.p.clone().add(V(0, 0.9, 0)).addScaledVector(f, -0.3), false, { hs: g.hs, resto: 24, mais: 6, menos: g.menos, junto: preso, final: true, lanca: R.lanca, malabares: 2, empurra: 3.4, alvo: 'cabeca', estilo: 'fogo' }) === 'acertou') eu.conectou({ forte: true, florada: true });
      });
    },
    /** Impacto Terrestre: cone de espinhos de pedra. Joga para o alto, para longe do soco, quem estiver no chão à frente. */
    impacto(eu) {
      const f = dirDe(eu.dir), c = eu.nat.cone, de = eu.p.clone(), p = de.clone().addScaledVector(f, 1.05); fx.cratera(p, 1.7); som('terremoto'); treme(0.24); para(3); fx.clarao(p.clone().setY(0.35), COR.forte, 1.5); fx.anel(p, COR.forte, 0.3, 2.2, 0.45, { chao: true }); fx.poeira(p, 22, 5);
      fx.terremoto(p, f, c, (frente) => {
        const r = eu.rival; if (!r || r.fora || r.morto) return true; const d = r.p.clone().sub(de).setY(0), L = d.length(); if (frente + 1.05 < L - r.nat.raio) return frente >= c.alcance; d.normalize();
        const dentro = Math.acos(limita(d.dot(f), -1, 1)) < c.abertura + Math.atan2(r.nat.raio * 0.6, Math.max(L, 0.5));
        if (dentro && r.p.y < 0.7 && r.ferir(eu.kit.H[0].dano, d, true, r.p.clone().add(V(0, 0.9, 0)), false, { hs: 8, lanca: c.lanca, malabares: 4, empurra: c.empurra * (1.25 - 0.5 * Math.min(1, L / c.alcance)) }) === 'acertou') eu.conectou(); return true;
      });
    },
    /** Erupção de Falha: arranca uma laje e a explode para a frente. Alcança quem ainda está no ar. */
    laje(eu, g) {
      const f = dirDe(eu.dir), p = eu.p.clone().addScaledVector(f, 0.9).setY(0); fx.cratera(p, 1.3); som('terremoto'); treme(0.24);
      fx.laje(p, f, 6.2, (frente) => { const r = eu.rival; if (!r || r.fora || r.morto) return true; const d = r.p.clone().sub(p).setY(0), ao = d.dot(f), fora = Math.abs(d.x * f.z - d.z * f.x); if (ao > frente + 0.7 || ao < -0.9) return false; if (fora > 1.1 + r.nat.raio || r.p.y > 3.2) return true; const q = r.ferir(g.dano, f, true, r.p.clone().add(V(0, 1, 0)), false, { hs: 8, lanca: 6.6, malabares: 3, empurra: 11 }); if (q === 'acertou') eu.conectou(); return q ? 'bateu' : true; });
    },
    /** Disparo de Lodo: a garra varre rente ao chão e deixa uma poça à frente. Pular escapa da varredura e da poça. */
    lodo(eu, g) {
      const { varredura: v, poca: s } = eu.nat, f = dirDe(eu.dir), p = eu.p.clone().addScaledVector(f, s.dist).setY(0), r = eu.rival; som('lodo'); treme(0.16); fx.lodacal(eu.p, f); fx.anel(p, COR.acido, 0.3, s.raio * 1.25, 0.45, { chao: true }); fx.poca(p, s, eu);
      if (!r || r.fora || r.morto || r.p.y > 0.9) return; const d = r.p.clone().sub(eu.p).setY(0), L = d.length(); d.normalize();
      if (L < v.alcance + eu.folga && Math.acos(limita(d.dot(f), -1, 1)) < v.abertura && r.ferir(g.dano, d, false, r.p.clone().add(V(0, 0.9, 0)).addScaledVector(d, -0.35), false, { hs: 4, resto: 36, mais: 6 }) === 'acertou') eu.conectou();
    },
    /** Agulha Tóxica: três espinhos dorsais. Dentro da poça, detonam. A primeira que acerta abre a Ruptura. */
    agulhas(eu, g) {
      const r = eu.rival, f = dirDe(eu.dir), longe = eu.p.clone().addScaledVector(f, 6).setY(0.2); som('agulha');
      for (let i = 0; i < 3; i++) eu.depois(i * 3, () => {
        eu.b.osso('Spine2', ta); const de = ta.clone().addScaledVector(f, -0.35).add(V((i - 1) * 0.25 * f.z, 0.35, -(i - 1) * 0.25 * f.x)); fx.goteja(de, 4); som('agulha');
        fx.agulha(de, () => (r && !r.morto && !r.fora && eu.distancia() < 9 ? r.p.clone().add(V(0, 1.2, 0)) : longe), 0.34, i, (p) => {
          if (!r || r.morto || r.fora || Math.hypot(r.p.x - p.x, r.p.z - p.z) > 1.1 + r.nat.raio * 0.4 || Math.abs(r.p.y + 1.2 - p.y) > 1.6) { fx.goteja(p, 6); return; }
          const naPoca = fx.pocas.find((q) => q.dono === eu && Math.hypot(q.p.x - r.p.x, q.p.z - r.p.z) < q.raio + 0.25), d = r.p.clone().sub(eu.p).setY(0).normalize(); if (naPoca) { fx.detona(p); som('ruptura'); }
          if (r.ferir(g.dano * (naPoca ? 1.4 : 1), d, false, p.clone(), false, { hs: naPoca ? 5 : 3, resto: 26, mais: 6, empurra: 1.2 }) === 'acertou') { eu.conectou(); if (eu.etapa === 1 && !eu.travado) eu.tCadeia = 0.9; }
        });
      });
    },
    /** Ruptura Séptica: fecha a garra e o veneno explode sob os pés do alvo. */
    coluna(eu, g) { const r = eu.rival, p = (r && !r.morto && eu.distancia() < 9 ? r.p.clone() : eu.p.clone().addScaledVector(dirDe(eu.dir), 3)).setY(0); som('lodo'); fx.coluna(p, 6 * Q, () => { som('coluna'); treme(0.3); if (!r || r.morto || r.fora || Math.hypot(r.p.x - p.x, r.p.z - p.z) > 1.25 + r.nat.raio * 0.5 || r.p.y > 2.4) return; if (r.ferir(g.dano, r.p.clone().sub(eu.p).setY(0).normalize(), true, p.clone().setY(1), false, { hs: 7, lanca: 9.4, malabares: 4, empurra: 1.5 }) === 'acertou') eu.conectou(); }); },
    /** Investida de Escudo: a corrida em si está em `passoInvestida`. */
    investida(eu) { const f = dirDe(eu.dir); eu.investe = { t: 0, dir: f, alvo: null }; som('investida'); fx.anel(eu.p, eu.nat.brilho?.[0] || COR.energia, 0.4, 2, 0.4, { chao: true }); fx.poeira(eu.p, 16, 4.5); fx.proa(eu, eu.nat.brilho); },
    /** Desabamento: os dois punhos descem e a pedra se levanta em volta dele, de todos os lados. */
    desaba(eu, g) {
      const f = dirDe(eu.dir), p = eu.p.clone().addScaledVector(f, 0.7).setY(0), A = eu.nat.desaba; som('terremoto'); som('forte'); treme(0.3); para(4); fx.cratera(p, 2.2); fx.clarao(p.clone().setY(0.4), COR.forte, 1.9); fx.anel(p, COR.forte, 0.4, A.alcance, 0.45, { chao: true }); fx.poeira(p, 30, 7);
      fx.terremoto(p, f, { alcance: A.alcance, abertura: Math.PI }, (frente) => { const r = eu.rival; if (!r || r.fora || r.morto) return true; const d = r.p.clone().sub(p).setY(0), L = d.length(); if (L > frente + r.nat.raio) return false; if (L < 0.2) d.copy(f); else d.divideScalar(L); if (r.p.y < 2.6 && r.ferir(g.dano, d, true, r.p.clone().add(V(0, 0.9, 0)), false, { hs: 9, final: true, derruba: true, empurra: 10, parede: true }) === 'acertou') eu.conectou(); return true; });
    },
    /** Veredito de Aço: o escudo inteiro vira uma muralha de luz que varre a frente e joga o rival contra a borda. */
    veredito(eu, g) {
      const f = dirDe(eu.dir), p = eu.p.clone().add(V(0, 1.35, 0)).addScaledVector(f, 0.9), r = eu.rival, A = eu.nat.veredito; som('pulso'); som('trombada'); treme(0.3); para(3); fx.muralha(p, f, A.alcance);
      if (!r || r.fora || r.morto || r.p.y > 2.4) return; const d = r.p.clone().sub(eu.p).setY(0), L = d.length(); d.normalize(); if (L > A.alcance + eu.folga || d.dot(f) < 0.2) return;
      if (r.ferir(g.dano, d, true, r.p.clone().add(V(0, 1.3, 0)).addScaledVector(d, -0.4), false, { hs: 9, final: true, derruba: true, empurra: 17, parede: true, quebra: eu.carregado }) === 'acertou') eu.conectou(); if (eu.carregado) eu.descarrega();
    },
    /** Punho do Trovão Negro: a corrida, o punho e o pilar estão em `passoTrovoada`. */
    trovoada(eu) { eu.encara(12); eu.trovoada = { t: 0, marco: 0, bateu: false, subiu: false, cheio: false, pegou: null }; som('investida'); fx.poeira(eu.p, 14, 5); fx.anel(eu.p, eu.nat.brilho[0], 0.4, 2, 0.35, { chao: true }); },
    /** Arsenal do Abismo: os impactos estão em `passoArsenal`. */
    convoca(eu) { eu.coro.convoca(); som('almaSai', eu); treme(0.12); },
    arsenal(eu) { eu.encara(12); eu.arsenal = { t: 0, n: 0, marco: 0, pegou: false }; fx.poeira(eu.p, 8, 3); },
    cacada(eu) { eu.encara(6); eu.caca = { t: 0, n: 0, de: null, fincou: false }; },
    jardim(eu) { const f = dirDe(eu.dir), p = eu.p.clone().addScaledVector(f, 0.7).setY(0); eu.jardim = { t: 0, n: 0 }; som('pedra'); som('petalas'); treme(0.2); fx.brotaJardim(p, eu.nat.jardim.raio); },
    /** Estandarte: finca o cabo da lança no chão, e a onda dourada corre em volta. */
    finca(eu, g) { const f = dirDe(eu.dir), A = eu.nat.pulso, r = eu.rival; eu.b.haste(ta, tb); const p = ta.clone().setY(0); som('pedra'); som('pulso'); treme(0.26); fx.finca(p, A.alcance, eu.b); if (!r || r.fora || r.morto || r.p.y > 1.6) return; const d = r.p.clone().sub(eu.p).setY(0), L = d.length(); if (L > A.alcance + eu.folga) return; if (L < 0.2) d.copy(f); else d.divideScalar(L); if (r.ferir(g.dano, d, true, r.p.clone().add(V(0, 1, 0)).addScaledVector(d, -0.4), false, { hs: 6, tonteia: (g.saq[2] + A.atordoa) * Q, renova: true, empurra: 3, quebra: eu.carregado }) === 'acertou') eu.conectou(); if (eu.carregado) eu.descarrega(); },
    /** Contra-Pulso: onda hexagonal que sai da face do escudo e atordoa. */
    pulso(eu, g) { const f = dirDe(eu.dir), p = eu.p.clone().add(V(0, 1.4, 0)).addScaledVector(f, 0.9), r = eu.rival, A = eu.nat.pulso; som('pulso'); treme(0.24); fx.pulso(p, f, A.alcance); if (!r || r.fora || r.morto || r.p.y > 1.8) return; const d = r.p.clone().sub(eu.p).setY(0), L = d.length(); d.normalize(); if (L > A.alcance + eu.folga || d.dot(f) < 0.1) return; if (r.ferir(g.dano, d, true, r.p.clone().add(V(0, 1.3, 0)).addScaledVector(d, -0.4), false, { hs: 6, tonteia: (g.saq[2] + A.atordoa) * Q, renova: true, empurra: 3, quebra: eu.carregado }) === 'acertou') eu.conectou(); if (eu.carregado) eu.descarrega(); },
    /** Corte de Sombra: o avanço está em `passoVulto`. */
    sombra(eu, g) { const r = eu.rival, L = eu.distancia(), S = eu.nat.vulto; eu.encara(99); eu.vulto = { t: 0, marco: 0, dura: g.acerto[1] - g.acerto[0], dir: dirDe(eu.dir), dist: r && !r.morto && L < S.alcance ? L + 1.35 + eu.folga * 0.5 : S.alcance, cortou: false }; som('esquiva'); som('lamina'); },
    /** Retorno Fatiador: o corte de volta, nas costas do alvo. */
    retorno(eu, g) { const r = eu.rival, f = dirDe(eu.dir); if (!r || r.fora || r.morto || r.p.y > 2) return; const d = r.p.clone().sub(eu.p).setY(0), L = d.length(); d.normalize(); if (L > 2.9 + eu.folga || d.dot(f) < 0.1) return; if (r.ferir(g.dano, d, true, r.p.clone().add(V(0, 1.4, 0)).addScaledVector(d, -0.3), false, { hs: 4, tonteia: 0.9, renova: true, empurra: 2 }) === 'acertou') eu.conectou(); },
    /** Catástrofe Solar: o feixe está em `passoCanhao`. */
    /** Ruptura de Teto: a mão fecha, a corrente bate no rival e o cadeado tranca a vida dele onde ela parou. A volta da chave, dez quadros depois, é o segundo estalo. */
    ruptura(eu, g) {
      const r = eu.rival, R = eu.nat.ruptura, S = eu.sela_ || {}; eu.encara(40); treme(0.12); if (!r || r.fora || r.morto || eu.distancia() > R.alcance || r.invuln > 0 || r.sumiu > 0) { S.errou = true; if (r?.tEsquiva > 0) r.escapou(); return; }
      const f = dirDe(eu.dir), q = r.ferir(g.dano, f, true, r.b.osso('Head', V()).addScaledVector(f, -0.15), false, { hs: 6, resto: 26, mais: 6, menos: -2, derruba: false, empurra: 1.5, recuo: 2, final: true, alvo: 'cabeca', estilo: 'vazio' }); if (!q) { S.errou = true; return; } if (q === 'acertou') eu.conectou({});
      if (r.morto) { S.fechou = true; eu.depois(20, () => { S.fim = true; }); som('cadeado', eu); return; }
      S.fechou = true; eu.depois(10, () => { if (r.fora || r.morto) return; S.girou = true; som('trinco', eu); fx.clarao(r.b.osso('Head', V()).add(V(0, 0.55, 0)), '#fff0bf', 0.7); }); eu.depois(44, () => { S.fim = true; }); som('cadeado', eu); som('negacao', eu); treme(0.24); para(5); jogo.abalado = r; const c = r.b.osso('Head', V()); fx.clarao(c.clone().add(V(0, 0.5, 0)), '#ffc65a', 1.2); fx.estilhaca(c.clone().add(V(0, 0.55, 0)), 16, ['#ffc65a', '#ffffff', '#c6cfdb'], { f: 5, g: 8, t: 0.11, d: 0.6, alonga: 1.6, raio: 0.2 }); fx.anel(r.p, '#ffc65a', 1.5, 0.4, 0.4, { chao: true, lados: 40, fino: true });
      r.sela(); r.b.brilho = 0.8; r.b.sente?.(0, -0.4, 1, 'cabeca');
    },
    volta(eu) {
      const r = eu.rival, V_ = eu.nat.volta, D = eu.distancia(), pego = !!r && !r.fora && !r.morto && !(r.invuln > 0) && !r.volta && D < V_.alcance; if (r?.invuln > 0 && r.tEsquiva > 0) r.escapou();
      eu.encara(40); eu.volta = { t: 0, pego, parado: true, longe: D, ang: eu.dir, k: r?.defende ? V_.guardado : 1, P: fx.paraOTempo(eu.p, V_.alcance) }; som('clique'); som('subgrave'); som('chupa_', eu); treme(0.12); if (pego) { r.congelado = V_.fim + 0.5; r.pedido = null; r.defende = false; r.tDash = 0; r.b.vibra = 0; r.b.corpo.position.x = 0; }
    },
    canhao(eu) { eu.canhao = { t: 0, n: 0, ate: 4 }; },
    /** Julgamento: a ponta entra no chão, a balança se ergue atrás dele e a areia corre até o rival. O resto está em `condena`. */
    julgamento(eu) {
      const r = eu.rival, J = eu.nat.julga, f = dirDe(eu.dir); eu.encara(99); eu.b.haste(ta, tb); const p = (ta.y < tb.y ? ta : tb).clone().setY(0); som('pedra'); som('gongo', eu); som('terremoto'); treme(0.24); para(3); fx.pancada(p, 1.9, 'areia'); fx.balancaDaArena(eu, (J.espera + 46) * Q);
      const L = r && !r.fora && !r.morto ? eu.distancia() : 99, longe = L > J.alcance, ate = longe ? eu.p.clone().addScaledVector(f, 5) : r.p, T = Math.min(L, 5 + (longe ? 0 : 9)) / J.veloz; fx.correAreia(p, () => ate, Math.max(0.1, T)); if (!longe) eu.depois(Math.max(5, T * 60), () => eu.condena());
    },
    execucao() {}, mergulho() {},
    /** Salto Predatório: mira onde o rival está agora. O voo e o rasgo estão em `passoBote`. */
    bote(eu, g) { const B = eu.nat.bote, r = eu.rival, L = eu.distancia(), perto = r && !r.morto && L < B.alcance + 1.4; if (perto) eu.encara(99); const f = dirDe(eu.dir); eu.bote = { t: 0, fase: 0, dura: g.acerto[1] - g.acerto[0], dir: f, dist: perto ? limita(L - 0.9 - eu.folga * 0.6, 0.4, B.alcance) : B.alcance, pego: 0, y0: 0 }; eu.noChao = false; som('bote'); treme(0.08); fx.anel(eu.p, COR.eter, 0.3, 1.8, 0.36, { chao: true }); fx.poeira(eu.p, 12, 3.6); fx.arco(eu, { incl: -0.7, de: -1.7, ate: 1.2, raio: 1.9, alto: 1.3 }, true, 'eter'); },
    /** Fenda Etérea: gira no ar e os dois pés entram juntos. */
    fenda(eu, g) { const r = eu.rival, f = dirDe(eu.dir); som('chute'); fx.fenda(eu.b, f); if (!r || r.fora || r.morto || Math.abs(r.p.y - eu.p.y) > 2.2) return; const d = r.p.clone().sub(eu.p).setY(0), L = d.length(); d.normalize(); if (L > 2.5 + eu.folga || d.dot(f) < 0.1) return; if (r.ferir(g.dano, d, true, r.p.clone().add(V(0, 1.45, 0)).addScaledVector(d, -0.35), false, { hs: g.hs, tonteia: 0.85, renova: true, empurra: 3, menos: g.menos }) === 'acertou') eu.conectou(g); },
    /** Dreno da Máscara: crava as garras no chão e um pulso triangular suga a vida em volta. */
    dreno(eu, g) { const r = eu.rival, D = eu.nat.dreno; som('dreno'); treme(0.3); para(2); fx.dreno(eu.p, eu.dir, D.raio); if (!r || r.fora || r.morto || r.p.y > 2.2) return; const d = r.p.clone().sub(eu.p).setY(0), L = d.length(); if (L > D.raio + r.nat.raio * 0.5) return; if (L < 0.2) d.copy(dirDe(eu.dir)); else d.divideScalar(L); const p = r.p.clone().add(V(0, 1.2, 0)); if (r.ferir(g.dano, d, true, p, false, { hs: g.hs, derruba: true, empurra: 13, parede: true }) === 'acertou') { eu.suga(D.cura, p); eu.conectou(g); } },
    /** Jato Propulsor: mira onde o rival está agora, até o alcance do jato. O voo e o pisão estão em `passoJato`. */
    jato(eu) {
      const s = eu.nat.jato, r = eu.rival, L = eu.distancia(), dist = r && !r.morto && L < s.alcance + 1.2 ? limita(L - 0.75 * (eu.nat.raio + r.nat.raio), s.minimo, s.alcance) : s.alcance;
      if (L < s.alcance + 1.2) eu.encara(99); const f = dirDe(eu.dir); eu.jato = { t: 0, dir: f, dist: L < s.minimo + 0.6 ? Math.max(0.2, L - 1) : dist }; eu.noChao = false; som('jato'); treme(0.16); fx.jato(eu, f);
    },
    /** Alívio Térmico: vapor escaldante em volta, que afasta o alvo e sobe a pressão. */
    alivio(eu, g) { const r = eu.rival, A = eu.nat.alivio; som('jato'); treme(0.3); fx.alivio(eu.p, A.raio); eu.sobePressao(); if (!r || r.fora || r.morto || r.p.y > 3) return; const d = r.p.clone().sub(eu.p).setY(0), L = d.length(); if (L > A.raio + r.nat.raio * 0.5) return; if (L < 0.2) d.copy(dirDe(eu.dir)); else d.divideScalar(L); if (r.ferir(g.dano, d, true, r.p.clone().add(V(0, 1.1, 0)), false, { hs: 5, empurra: 15, derruba: true, parede: true }) === 'acertou') eu.conectou(); },
  };
  return Lutador;
}

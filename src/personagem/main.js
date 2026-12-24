// Arena do Personagem: combate 3D em terceira pessoa, com câmera de costas, treino livre e guarda-roupa.
import * as T from 'three';
import { Boneco, carregarModelo, criarAcoes } from './boneco.js';
import { NATUREZAS } from './naturezas.js';
import { criarArena, RAIO } from './arena.js';
import { criarEfeitos, COR } from './efeitos.js';
import glbOriginal from '../../assets/personagem/personagem-blocos.glb';
import glbBruto from '../../assets/personagem/personagem-bruto.glb';
import glbSeptico from '../../assets/personagem/personagem-septico.glb';
import glbVanguarda from '../../assets/personagem/personagem-vanguarda.glb';

const $ = (s) => document.querySelector(s), corpo = document.body;
const limita = T.MathUtils.clamp, V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
const dirDe = (a) => V(Math.sin(a), 0, Math.cos(a));
const difAng = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));
const amort = (k, dt) => 1 - Math.exp(-k * dt);

// ---------- cena ----------
const render = new T.WebGLRenderer({ canvas: $('#jogo'), antialias: true, powerPreference: 'high-performance' });
render.shadowMap.enabled = true; render.shadowMap.type = T.PCFShadowMap;
const cena = new T.Scene(), camera = new T.PerspectiveCamera(50, 1, 0.1, 400);
const luzes = criarArena(cena), fx = criarEfeitos(cena, camera);
function medir() {
  const w = innerWidth, h = innerHeight; if (!w || !h) return;
  render.setPixelRatio(Math.min(devicePixelRatio, 1.75)); render.setSize(w, h, false);
  camera.aspect = w / h; camera.updateProjectionMatrix();
}
addEventListener('resize', medir); medir();

// ---------- som ----------
let audio;
function som(tipo) {
  if (!audio) return;
  const t = audio.currentTime, g = audio.createGain(); g.connect(audio.destination);
  const env = (v, d) => { g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.001, t + d); };
  const tom = (f1, f2, d, forma = 'sine') => { const o = audio.createOscillator(); o.type = forma; o.frequency.setValueAtTime(f1, t); o.frequency.exponentialRampToValueAtTime(f2, t + d); o.connect(g); o.start(t); o.stop(t + d); };
  const ruido = (f, d, q = 1) => { const b = audio.createBuffer(1, audio.sampleRate * d, audio.sampleRate), a = b.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1; const s = audio.createBufferSource(), k = audio.createBiquadFilter(); k.type = 'bandpass'; k.frequency.setValueAtTime(f, t); k.frequency.exponentialRampToValueAtTime(f / 3, t + d); k.Q.value = q; s.buffer = b; s.connect(k).connect(g); s.start(t); };
  if (tipo === 'soco') { env(0.12, 0.14); ruido(1900, 0.14); }
  else if (tipo === 'chute') { env(0.17, 0.22); ruido(1100, 0.22); }
  else if (tipo === 'acerto') { env(0.42, 0.18); ruido(700, 0.16, 0.7); tom(190, 60, 0.18, 'triangle'); }
  else if (tipo === 'forte') { env(0.6, 0.42); ruido(480, 0.35, 0.6); tom(140, 34, 0.4, 'triangle'); }
  else if (tipo === 'pedra') { env(0.4, 0.2); ruido(320, 0.2, 1.4); tom(120, 70, 0.12, 'square'); }
  else if (tipo === 'terremoto') { env(0.75, 0.95); ruido(210, 0.95, 0.5); tom(96, 24, 0.8, 'triangle'); }
  else if (tipo === 'lodo') { env(0.5, 0.6); ruido(520, 0.6, 2.2); tom(170, 48, 0.42, 'sine'); }
  else if (tipo === 'acido') { env(0.045, 0.2); ruido(5200, 0.2, 0.7); }
  else if (tipo === 'bloqueio') { env(0.2, 0.3); tom(980, 640, 0.3, 'square'); }
  else if (tipo === 'escudo') { env(0.3, 0.55); tom(420, 300, 0.5, 'triangle'); tom(1130, 860, 0.35, 'sine'); }
  else if (tipo === 'investida') { env(0.4, 0.6); ruido(420, 0.6, 0.8); tom(70, 130, 0.5, 'sawtooth'); }
  else if (tipo === 'trombada') { env(0.75, 0.6); ruido(360, 0.4, 0.6); tom(150, 40, 0.45, 'triangle'); tom(610, 380, 0.5, 'square'); }
  else if (tipo === 'pulo') { env(0.12, 0.16); tom(210, 420, 0.15); }
  else if (tipo === 'esquiva') { env(0.2, 0.25); ruido(1500, 0.25, 0.5); tom(520, 900, 0.18); }
  else if (tipo === 'carga') { env(0.2, 0.5); tom(110, 620, 0.46, 'sawtooth'); }
  else if (tipo === 'agarrar') { env(0.16, 0.16); ruido(620, 0.16, 0.6); }
  else if (tipo === 'gongo') { env(0.35, 1.4); tom(220, 214, 1.4); tom(331, 326, 1.4); }
}

// ---------- escolhas do jogador ----------
const copia = (o) => JSON.parse(JSON.stringify(o)), CHAVE = 'arena-personagem-visual-2';
const le = (k) => { try { return JSON.parse(localStorage.getItem(k) || '{}'); } catch { return {}; } };
/** Um visual por natureza. O do Original continua na chave antiga, então quem já tinha um não perde. */
const chaveDe = (id) => (id === 'original' ? CHAVE : CHAVE + '-' + id), visuais = Object.fromEntries(Object.entries(NATUREZAS).map(([id, n]) => [id, { ...copia(Object.values(n.conjuntos)[0]), ...le(chaveDe(id)) }]));
const escolha = { eu: 'original', rival: 'original', ...le('arena-personagem-escolha') }; for (const q in escolha) if (!NATUREZAS[escolha[q]]) escolha[q] = 'original';
const guarda = () => { try { localStorage.setItem(chaveDe(escolha.eu), JSON.stringify(visuais[escolha.eu])); localStorage.setItem('arena-personagem-escolha', JSON.stringify(escolha)); } catch { /* sem armazenamento */ } };

// ---------- lutadores ----------
const VERDE = new T.Color(COR.acido), CUSTO = { esquiva: 16, habilidade: 45 };
const GOLPES = { soco1: { d: 5, alc: 2.05 }, soco2: { d: 7, alc: 2.15 }, soco3: { d: 12, alc: 2 }, chute1: { d: 10, alc: 2.45 }, chute2: { d: 13, alc: 2.45 } };
const SEGUE = { soco: { null: 'soco1', soco1: 'soco2', soco2: 'soco3', chute1: 'soco3' }, chute: { null: 'chute1', soco1: 'chute1', soco2: 'chute1', soco3: 'chute2', chute1: 'chute2' } };
const ATAQUE = /^(soco|chute|habilidade|agarrar|arremessar)/, GOLPE = /^(soco|chute)/, OCUPA = /^(soco|chute|habilidade|trombada|agarrar|arremessar|preso|atordoado|tombo|vitoria)/;
class Lutador {
  constructor(id, visualI) {
    this.corpos = {}; this.pts = 0; this.rastro = new fx.Rastro(COR.golpe, COR.claro); this.fuga = new fx.Rastro(COR.energia, COR.gelo, 12); this.vira(id, visualI);
  }
  /** Assume uma natureza. Cada corpo é montado na primeira vez e fica guardado. */
  vira(id, visualI) {
    const c = this.corpos[id] ??= ((b) => { cena.add(b.raiz); return { b, escudo: fx.escudo(b.raiz), sombra: fx.sombra(b) }; })(new Boneco(modelos[id], visualI, NATUREZAS[id].acoes));
    for (const o of Object.values(this.corpos)) { o.b.raiz.visible = false; o.sombra(false); }
    Object.assign(this, c, { id, nat: NATUREZAS[id], p: c.b.raiz.position }); c.b.raiz.visible = true; c.b.vestir(visualI); this.nasce(0, 0, 0);
  }
  nasce(x, z, dir) {
    Object.assign(this, { dir, hp: 100, en: 100, vy: 0, noChao: true, mov: V(), v: V(), emp: V(), defende: false, tDash: 0, tDano: 0, invuln: 0, acertou: false, prox: null, morto: false, eras: 0, vitima: null, pego: false, marcas: 0, tMarca: 0, tCorroi: 0, tPoca: 0, poca: null, tonto: 0, investe: null });
    this.p.set(x, 0, z); Object.assign(this.b, { acao: null, nomeAcao: null, pesoAcao: 0, tomba: 0, brilho: 0, carga: 0 }); this.b.raiz.rotation.y = dir;
  }
  get acao() { return this.b.acao && !this.b.saindo ? this.b.nomeAcao : null; }
  /** Massa Inercial: durante um ataque, socos e chutes ferem mas não interrompem. */
  get blindado() { return this.nat.armadura && !this.morto && ATAQUE.test(this.acao || ''); }
  /** Alcance de um golpe. A garra do Séptico é mais comprida que um braço. */
  alcance(n) { return GOLPES[n].alc + this.nat.alcance + (this.b.acoes[n].membro === 'Right' ? this.nat.garra || 0 : 0); }
  /** Quanto os dois corpos juntos são mais largos que dois lutadores originais. */
  get folga() { return this.rival ? this.nat.raio + this.rival.nat.raio - 1.28 : 0; }
  /** Sem controle do corpo: nocauteado, levando um golpe, atordoado ou no meio da esquiva. */
  get travado() { return this.morto || this.tDano > 0 || this.tonto > 0 || this.tDash > 0; }
  get ocupado() { return this.travado || OCUPA.test(this.acao || ''); }
  gasta(n) { if (this.en < n) { this.semEnergia?.(); return false; } this.en -= n; this.eras = 0.6; return true; }
  /** tipo = 'soco' | 'chute'. Durante um golpe, guarda o próximo da sequência. */
  bater(tipo) {
    if (this.travado) return; const a = this.acao;
    if (GOLPE.test(a || '')) { if (this.b.tAcao > 0.07) this.prox = SEGUE[tipo][a] || null; return; }
    if (OCUPA.test(a || '')) return; this.golpear(SEGUE[tipo].null);
  }
  golpear(n) {
    this.prox = null; this.acertou = false; this.arcou = false; this.defende = false; this.b.fazer(n); this.encara(6); som(n.startsWith('chute') ? 'chute' : 'soco');
    const L = this.distancia() - this.folga - (this.b.acoes[n].membro === 'Right' ? (this.nat.garra || 0) * 0.75 : 0); this.emp.add(dirDe(this.dir).multiplyScalar(L > 1.65 && !(n === 'habilidade' && this.nat.cone) ? Math.min(8, (L - 1.45) * 8) : 0.5)); // avança só o que falta para alcançar; o cone sai de onde ele está
  }
  distancia() { return this.rival && !this.rival.fora ? Math.hypot(this.rival.p.x - this.p.x, this.rival.p.z - this.p.z) : 99; }
  encara(alcance) { const o = this.rival; if (!o || o.morto || o.fora) return; if (this.distancia() < alcance) this.dir = Math.atan2(o.p.x - this.p.x, o.p.z - this.p.z); }
  habilidade() { if (this.ocupado || !this.noChao || !this.gasta(CUSTO.habilidade)) return; this.defende = false; this.acertou = false; this.arcou = false; this.encara(40); this.b.fazer('habilidade'); som('carga'); }
  agarrar() { if (this.ocupado || !this.noChao) return; this.defende = false; this.acertou = false; this.encara(6); this.b.fazer('agarrar'); this.emp.add(dirDe(this.dir).multiplyScalar(this.distancia() - this.folga > 1.3 ? 6 : 2)); som('agarrar'); }
  esquivar(d) {
    if (this.travado || /preso|tombo|arremessar/.test(this.acao || '') || !this.gasta(CUSTO.esquiva)) return;
    this.tDash = 0.26; this.invuln = 0.3; this.defende = false; this.prox = null; this.dirDash = d && d.lengthSq() > 0.05 ? d.clone().normalize() : dirDe(this.dir).negate(); this.recua = this.dirDash.dot(dirDe(this.dir)) < -0.3; if (!this.recua) this.dir = Math.atan2(this.dirDash.x, this.dirDash.z);
    this.b.fazer('esquiva'); this.b.carga = 0.7; som('esquiva'); fx.esquiva(this.p, this.dirDash);
  }
  pular() { if (!this.noChao || this.ocupado) return; this.vy = 9.2; this.noChao = false; som('pulo'); fx.poeira(this.p, 8); }
  /** `fisico`: soco ou chute, o que a armadura do Bruto aguenta. Agarrão, arremesso e habilidade passam por ela. `tonteia`: segundos de atordoamento. */
  ferir(d, dir, forte, ponto, fisico = false, tonteia = 0) {
    if (this.morto || this.invuln > 0) return null;
    const frente = dirDe(this.dir).dot(dir) < -0.2; this.eras = 0.6; this.b.corBrilho = null; if (this.marcas) d *= 1 + this.toxina.defesa; // o ácido amolece a defesa, com ou sem guarda
    if ((this.defende || this.investe) && frente) { // na investida o escudo vai à frente e segura os golpes que chegam por ali
      const peso = d * 1.5, k = this.nat.baluarte, p = this.p.clone().add(V(0, 1.55, 0)).addScaledVector(dir, -1);
      if (k || this.en >= peso) {
        // Baluarte: o escudo corta mais do dano que passa e a pancada vira energia, em vez de gastar
        if (k) { this.en = Math.min(100, this.en + d * k.energia); som('escudo'); fx.absorve(p, dir, d); } else { this.en -= peso; som('bloqueio'); fx.bloqueio(p, dir.clone().negate()); }
        if (!this.investe) this.emp.addScaledVector(dir, (forte ? 6 : 3) * (k ? 0.5 : 1)); this.escudo.bate(); this.b.carga = 1; this.hp = Math.max(1, this.hp - d * 0.08 * (k ? 1 - k.reduz : 1)); parada = 0.04; return 'defendeu';
      }
      this.en = 0; forte = true; // guarda quebrada
    }
    const firme = fisico && this.blindado; this.defende = false; this.investe = null; if (!firme) this.prox = null; som(forte ? 'forte' : 'acerto'); fx.impacto(ponto, dir, forte); this.b.brilho = firme ? 0.35 : 1; tremor = Math.max(tremor, forte ? 0.2 : 0.08); parada = forte ? 0.1 : 0.055;
    if (this === heroi) d *= 0.7; // o adversário bate mais fraco
    this.hp = Math.max(0, this.hp - d); this.emp.addScaledVector(dir, (forte ? 9 : 3.6) * (firme ? 0.15 : 1));
    if (this.toxina && this.hp > 0) { this.marcas = Math.min(this.toxina.max, this.marcas + 1); this.tMarca = this.toxina.dura; if (this.marcas === 1) this.tCorroi = this.toxina.ritmo; fx.marca(ponto, dir); }
    if (this.hp <= 0) this.cai(dir);
    else if (firme) { som('pedra'); fx.couraca(ponto, dir); }
    else if (tonteia) { this.tonto = tonteia; this.b.fazer('atordoado'); this.dir = Math.atan2(-dir.x, -dir.z); fx.atordoa(this); }
    else if (forte) { this.tonto = 0; this.tDano = 0.12; this.b.fazer('tombo'); this.invuln = 0.95; this.dir = Math.atan2(-dir.x, -dir.z); }
    else { this.tDano = 0.3; this.b.fazer(this.b.nomeAcao === 'dano' ? 'dano2' : 'dano'); }
    return 'acertou';
  }
  /** Toque Corrosivo: o ácido de quem luta contra este. */
  get toxina() { return this.rival?.nat.acido; }
  /** Dano de ácido: não empurra, não interrompe e não olha guarda nem armadura. */
  corroer(d) {
    if (this === heroi) d *= 0.7; this.hp = Math.max(0, this.hp - d); this.b.corBrilho = VERDE; this.b.brilho = Math.max(this.b.brilho, 0.3); som('acido'); fx.corrosao(this.p, this.marcas);
    if (this.hp <= 0) this.cai(this.p.clone().sub(this.rival.p).setY(0).normalize());
  }
  /** Marcas de ácido no corpo e poça sob os pés. */
  passoAcido(dt) {
    if (this.morto || this.rival?.morto) { this.marcas = 0; this.poca = null; return; }
    this.poca = (this.noChao && this.invuln <= 0 && !this.pego && fx.pocas.find((q) => q.dono !== this && Math.hypot(q.p.x - this.p.x, q.p.z - this.p.z) < q.raio + 0.1)) || null; this.tPoca = Math.max(0, this.tPoca - dt);
    if (this.poca && this.tPoca <= 0) { this.tPoca = this.poca.spec.ritmo; this.corroer(this.poca.spec.dano); if (this.morto) return; }
    if (!this.marcas) return; this.tMarca -= dt; this.tCorroi -= dt;
    if (this.tCorroi <= 0) { this.tCorroi += this.toxina.ritmo; this.corroer(this.toxina.dano * this.marcas); }
    if (this.tMarca <= 0) this.marcas = 0;
  }
  /** Não deixa sair da arena. */
  prende() { const d = Math.hypot(this.p.x, this.p.z); if (d > RAIO) { this.p.x *= RAIO / d; this.p.z *= RAIO / d; } }
  cai(dir) { this.morto = true; this.marcas = this.tonto = 0; this.investe = null; this.defende = false; this.b.fazer('queda'); this.emp.addScaledVector(dir, 5); this.dir = Math.atan2(-dir.x, -dir.z); }
  /** Investida de Escudo: corre em linha reta atrás do escudo até o tempo acabar, bater em alguém ou chegar à borda. Só o primeiro atingido conta. */
  passoInvestida(dt) {
    const i = this.investe, s = this.nat.investida, r = this.rival, f = i.dir; i.t += dt; this.v.copy(f).multiplyScalar(s.veloc * (i.alvo ? 0.55 : 1));
    if (!i.alvo && r && !r.fora && !r.morto && r.p.y < 1.2) {
      const d = r.p.clone().sub(this.p).setY(0), ao = d.dot(f), fora = Math.abs(d.x * f.z - d.z * f.x);
      if (ao > -0.3 && ao < s.contato + this.folga + s.veloc * dt && fora < s.largura + r.nat.raio) {
        const q = r.ferir(s.dano, f, true, r.p.clone().add(V(0, 1.25, 0)).addScaledVector(f, -r.nat.raio * 0.7), false, s.atordoa);
        if (q) { i.alvo = r; i.t = Math.max(i.t, s.dura - s.atropela); r.emp.addScaledVector(f, s.empurra * (q === 'acertou' ? 1 : 0.45)); som('trombada'); fx.trombada(this, f, q === 'acertou'); tremor = Math.max(tremor, 0.3); parada = 0.09; if (q === 'acertou') this.aoAcertar?.(); }
      }
    }
    const borda = Math.hypot(this.p.x, this.p.z) > RAIO - 0.05 && this.p.dot(f) > 0; if (borda) { fx.poeira(this.p, 14, 4); tremor = Math.max(tremor, 0.18); }
    if (i.t >= s.dura || borda) { this.investe = null; this.v.multiplyScalar(0.3); this.b.fazer('trombada'); }
  }
  passo(dt) {
    if (this.tonto > 0) { this.tonto = Math.max(0, this.tonto - dt); if (!this.tonto) { if (this.acao === 'atordoado') this.b.soltar(); } else if (!this.acao) { this.b.fazer('atordoado'); this.b.tAcao = 0.22; } } // um golpe fraco não tira o atordoamento
    if (this.investe && this.acao !== 'habilidade') this.investe = null;
    const b = this.b, a = this.acao, g = b.acoes[a], r = this.rival, t = b.tAcao;
    this.tDano = Math.max(0, this.tDano - dt); this.invuln = Math.max(0, this.invuln - dt); this.eras -= dt;
    this.passoAcido(dt); if (this.eras < 0 && !this.defende) this.en = Math.min(100, this.en + 15 * dt);
    // defesa
    if (this.defende && !this.ocupado && this.noChao) { if (a !== 'defesa') b.fazer('defesa'); } else { if (a === 'defesa') b.soltar(); if (this.ocupado) this.defende = false; }
    // golpes
    if (g?.acerto) {
      if (g.arco && !this.arcou && t >= g.acerto[0] - 0.06) { this.arcou = true; fx.arco(this, g.arco, g.forte); }
      if (t >= g.acerto[0] && !this.acertou) {
        if (a === 'habilidade') { this.acertou = true; ATIVAS[this.nat.efeito](this); }
        else if (t <= g.acerto[1] + 0.04 && r && !r.fora) {
          const d = r.p.clone().sub(this.p), h = Math.abs(d.y); d.y = 0; const L = d.length(); d.normalize();
          if (h < 1.6 && dirDe(this.dir).dot(d) > 0.3) {
            if (a === 'agarrar') { if (L < 1.75 + this.folga && !r.morto && r.invuln <= 0 && r.noChao && !/preso|tombo/.test(r.acao || '')) { this.acertou = true; this.vitima = r; this.pego = true; r.defende = false; r.tonto = 0; r.investe = null; r.prox = null; r.b.fazer('preso'); r.dir = Math.atan2(-d.x, -d.z); r.emp.set(0, 0, 0); b.fazer('arremessar'); som('acerto'); fx.anel(r.p.clone().setY(1.6), COR.golpe, 0.2, 0.9, 0.25); this.aoAcertar?.(); } }
            else if (L < this.alcance(a) + this.folga) {
              this.acertou = true; b.membro(g.membro === 'Pe' ? g.lado + 'Pe' : g.membro, ta, tb); const ponto = tb.clone().lerp(r.p.clone().setY(r.p.y + 1.5), 0.35).addScaledVector(d, -0.05);
              if (r.ferir(GOLPES[a].d, d, !!g.forte, ponto, true) === 'acertou') { this.en = Math.min(100, this.en + 5); this.aoAcertar?.(); }
            }
          }
        }
      }
      if (this.prox && t > g.encadeia) this.golpear(this.prox);
    }
    // arremesso: o rival sobe deitado acima da cabeça e é lançado de costas no chão
    if (a === 'arremessar' && this.pego) {
      const o = this.vitima, f = dirDe(this.dir), s = b.acoes.arremessar.solta, e = (x) => { x = limita(x, 0, 1); return x * x * (3 - 2 * x); }, sobe = e(t / 0.22), vai = e((t - 0.36) / (s - 0.36));
      const z = 1.05 - 2.6 * e((t - 0.05) / 0.2) + 3.05 * vai; o.p.copy(this.p).addScaledVector(f, z); o.p.y = 2.62 * sobe * (1 - vai * vai) + Math.sin(vai * Math.PI) * 0.35; o.b.gira = 1.5 * e(t / 0.17) + Math.sin(vai * Math.PI) * 0.25;
      if (t >= s) { this.pego = false; o.p.copy(this.p).addScaledVector(f, z + 1.05).setY(0); o.prende(); o.b.gira = 0; o.invuln = 0; o.defende = false; o.ferir(15, f, true, o.p.clone().add(V(0, 0.45, 0))); o.b.tomba = 1; o.emp.multiplyScalar(0.7); fx.poeira(o.p, 12, 3.4); fx.anel(o.p, COR.golpe, 0.3, 1.9, 0.4, { chao: true }); }
    } else if (this.pego && this.acao !== 'arremessar') { this.pego = false; this.vitima.b.gira = 0; this.vitima.p.y = 0; }
    // movimento
    const alvo = V(); const vMax = 5.6 * this.nat.velocidade * (this.poca ? this.poca.spec.lento : 1);
    if (this.tDash > 0) { this.tDash -= dt; this.v.copy(this.dirDash).multiplyScalar(14); if (this.tDash <= 0) this.v.multiplyScalar(0.35); }
    else if (this.investe) this.passoInvestida(dt);
    else {
      if (!this.morto && this.tDano <= 0 && !this.tonto) alvo.copy(this.mov).multiplyScalar(vMax * (OCUPA.test(a || '') ? 0.06 : this.defende ? 0.3 : 1));
      this.v.lerp(alvo, amort(this.noChao ? 13 : 4, dt));
    }
    this.p.addScaledVector(this.v, dt).addScaledVector(this.emp, dt); this.emp.multiplyScalar(Math.exp(-8 * dt));
    if (!this.noChao) { this.vy -= 25 * dt; this.p.y += this.vy * dt; if (this.p.y <= 0) { this.p.y = 0; this.vy = 0; this.noChao = true; fx.poeira(this.p, 10); } }
    this.prende();
    // direção: sempre encara o rival; sem rival, olha para onde anda
    const v = Math.hypot(this.v.x, this.v.z);
    if (!this.ocupado) { if (this.foco && r && !r.fora && !r.morto) this.dir = Math.atan2(r.p.x - this.p.x, r.p.z - this.p.z); else if (alvo.lengthSq() > 0.1) this.dir = Math.atan2(alvo.x, alvo.z); }
    b.raiz.rotation.y += difAng(this.dir, b.raiz.rotation.y) * amort(18, dt); b.luta = this.foco && !this.morto ? 1 : 0;
    b.armadura = this.blindado ? 1 : 0;
    b.atualizar(dt, { vel: this.noChao ? v : 0, angulo: v > 0.3 ? difAng(Math.atan2(this.v.x, this.v.z), b.raiz.rotation.y) : 0, noChao: this.noChao, vy: this.vy });
    if (a === 'habilidade' && t < g.acerto[0]) { b.carga = 1.3; b.osso(g.membro + 'Hand', ta); fx.estilhaca(ta, 1, this.nat.carga, { f: 1.6, g: -3, t: 0.09, d: 0.3, raio: 0.3 }); }
    // rastros
    let par = null; if (g?.membro && t > g.acerto[0] - 0.07 && t < g.acerto[1] + 0.06) { const x = V(), y = V(); b.membro(g.membro === 'Pe' ? g.lado + 'Pe' : g.membro, x, y); par = [x, y]; } this.rastro.passo(par);
    let fuga = null; if (this.tDash > 0 || this.investe) { const x = V(), y = V(); b.osso('Head', x); b.osso('Hips', y); y.y -= 0.7; fuga = [x, y]; } this.fuga.passo(fuga);
    this.escudo.passo(this.defende && a === 'defesa', dt); this.sombra(b.raiz.visible);
  }
}
/** O que cada habilidade faz no instante em que o punho toca o chão. */
const ATIVAS = {
  /** Onda de Energia: linha reta de espigões. */
  onda(eu) {
    const f = dirDe(eu.dir), p = eu.p.clone().addScaledVector(f, 1); som('forte'); tremor = Math.max(tremor, 0.24); fx.anel(p, COR.forte, 0.3, 2.6, 0.5, { chao: true }); fx.anel(p, COR.claro, 0.2, 1.6, 0.4, { chao: true, lados: 8 }); fx.poeira(p, 14, 4);
    fx.onda(p, f, (o, dir, frente) => { const r = eu.rival; if (!r || r.fora || r.morto) return true; const d = r.p.clone().sub(o).setY(0), ao = d.dot(dir), fora = Math.abs(d.x * dir.z - d.z * dir.x); if (ao > frente || ao < -1.2) return false; if (fora < 1.15 && r.p.y < 0.7 && ao < 10.5 && r.ferir(24, dir, true, r.p.clone().add(V(0, 1.1, 0))) === 'acertou') eu.aoAcertar?.(); return true; });
  },
  /** Impacto Terrestre: onda de choque em cone. Empurra para longe do soco e derruba quem estiver no chão, à frente. */
  impacto(eu) {
    const f = dirDe(eu.dir), c = eu.nat.cone, de = eu.p.clone(), p = de.clone().addScaledVector(f, 1.05); som('terremoto'); tremor = Math.max(tremor, 0.36); parada = Math.max(parada, 0.05); fx.clarao(p.clone().setY(0.35), COR.forte, 1.5); fx.anel(p, COR.forte, 0.3, 2.2, 0.45, { chao: true }); fx.poeira(p, 22, 5);
    fx.terremoto(p, f, c, (frente) => {
      const r = eu.rival; if (!r || r.fora || r.morto) return true; const d = r.p.clone().sub(de).setY(0), L = d.length(); if (frente + 1.05 < L - r.nat.raio) return frente >= c.alcance; d.normalize();
      const dentro = Math.acos(limita(d.dot(f), -1, 1)) < c.abertura + Math.atan2(r.nat.raio * 0.6, Math.max(L, 0.5));
      if (dentro && r.p.y < 0.7) { const q = r.ferir(c.dano, d, true, r.p.clone().add(V(0, 0.9, 0))); if (q) r.emp.addScaledVector(d, c.empurra * (1.25 - 0.5 * Math.min(1, L / c.alcance)) * (q === 'acertou' ? 1 : 0.4)); if (q === 'acertou') eu.aoAcertar?.(); } return true;
    });
  },
  /** Disparo de Lodo: a garra varre rente ao chão e deixa uma poça à frente. Pular escapa da varredura e da poça. */
  lodo(eu) {
    const { varredura: v, poca: s } = eu.nat, f = dirDe(eu.dir), p = eu.p.clone().addScaledVector(f, s.dist).setY(0), r = eu.rival; som('lodo'); tremor = Math.max(tremor, 0.16); fx.lodacal(eu.p, f); fx.anel(p, COR.acido, 0.3, s.raio * 1.25, 0.45, { chao: true }); fx.poca(p, s, eu);
    if (!r || r.fora || r.morto || r.p.y > 0.9) return; const d = r.p.clone().sub(eu.p).setY(0), L = d.length(); d.normalize();
    if (L < v.alcance + eu.folga && Math.acos(limita(d.dot(f), -1, 1)) < v.abertura && r.ferir(v.dano, d, false, r.p.clone().add(V(0, 0.9, 0)).addScaledVector(d, -0.35)) === 'acertou') eu.aoAcertar?.();
  },
  /** Investida de Escudo: a corrida em si está em `passoInvestida`. */
  investida(eu) { const f = dirDe(eu.dir); eu.investe = { t: 0, dir: f, alvo: null }; som('investida'); fx.anel(eu.p, COR.energia, 0.4, 2, 0.4, { chao: true }); fx.poeira(eu.p, 16, 4.5); fx.proa(eu); },
};
const ta = V(), tb = V();

// ---------- entrada ----------
const toque = matchMedia('(pointer: coarse)').matches; corpo.classList.toggle('toque', toque);
const tecla = new Set(), stick = { x: 0, y: 0 }; let defBotao = false, giro = 0;
const jogando = () => estado === 'luta';
const comando = { soco: () => heroi.bater('soco'), chute: () => heroi.bater('chute'), habilidade: () => heroi.habilidade(), agarrar: () => heroi.agarrar(), esquiva: () => heroi.esquivar(direcao()), pulo: () => heroi.pular() };
const MAPA = { KeyJ: 'soco', KeyK: 'chute', KeyL: 'habilidade', KeyU: 'agarrar', ShiftLeft: 'esquiva', ShiftRight: 'esquiva', Space: 'pulo' };
const acende = (a, on) => { const b = $(`#botoes [data-a=${a}]`); if (b) b.classList.toggle('on', on); };
addEventListener('keydown', (e) => {
  if (e.target.matches?.('input')) return;
  if (jogando() && /Arrow|Space/.test(e.code)) e.preventDefault();
  if (e.repeat) return; tecla.add(e.code);
  if (e.code === 'Escape' || e.code === 'KeyP') return estado === 'luta' ? pausar() : estado === 'pausa' && continuar();
  if (e.code === 'KeyQ') acende('defesa', true);
  if (jogando() && MAPA[e.code]) { comando[MAPA[e.code]](); acende(MAPA[e.code], true); }
});
const soltaTeclas = () => { tecla.clear(); defBotao = false; document.querySelectorAll('#botoes .on').forEach((b) => b.classList.remove('on')); };
addEventListener('keyup', (e) => { tecla.delete(e.code); if (MAPA[e.code]) acende(MAPA[e.code], false); if (e.code === 'KeyQ') acende('defesa', false); }); addEventListener('blur', soltaTeclas);
function direcao() {
  const t = (...c) => (c.some((k) => tecla.has(k)) ? 1 : 0);
  let x = stick.x + t('KeyD', 'ArrowRight') - t('KeyA', 'ArrowLeft'), y = stick.y + t('KeyW', 'ArrowUp') - t('KeyS', 'ArrowDown');
  const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; }
  const s = Math.sin(giro), c = Math.cos(giro); return V(s * y - c * x, 0, c * y + s * x);
}
const tela = $('#jogo'); let arrasta = null, rodaMenu = 0;
const area = $('#stick'), pino = $('#stick i'); let dedo = null;
const mexe = (e) => { const r = area.getBoundingClientRect(), R = r.width * 0.36; let x = e.clientX - dedo.x, y = e.clientY - dedo.y; const l = Math.hypot(x, y) || 1, k = Math.min(1, R / l); x *= k; y *= k; pino.style.transform = `translate(${x}px,${y}px)`; const f = Math.hypot(x, y) / R; stick.x = f < 0.12 ? 0 : x / R; stick.y = f < 0.12 ? 0 : -y / R; };
tela.addEventListener('pointerdown', (e) => {
  if (e.pointerType === 'mouse') { if (jogando()) { if (e.button === 0) comando.soco(); if (e.button === 2) defBotao = true; return; } } else if (!toque) corpo.classList.add('toque');
  const r = area.getBoundingClientRect();
  if (jogando() && e.pointerType !== 'mouse' && !dedo && e.clientX < innerWidth * 0.45 && e.clientY > innerHeight * 0.35) { const cx = r.left + r.width / 2, cy = r.top + r.height / 2, perto = Math.hypot(e.clientX - cx, e.clientY - cy) < r.width * 0.75; dedo = { id: e.pointerId, x: perto ? cx : e.clientX, y: perto ? cy : e.clientY }; mexe(e); }
  else arrasta = { id: e.pointerId, x: e.clientX };
  try { tela.setPointerCapture(e.pointerId); } catch { /* ok */ }
});
tela.addEventListener('pointermove', (e) => { if (dedo?.id === e.pointerId) mexe(e); else if (arrasta?.id === e.pointerId) { if (estado === 'visual' || estado === 'menu') rodaMenu += (e.clientX - arrasta.x) * 0.01; arrasta.x = e.clientX; } });
const larga = (e) => { if (e.button === 2) defBotao = false; if (dedo?.id === e.pointerId) { dedo = null; stick.x = stick.y = 0; pino.style.transform = ''; } if (arrasta?.id === e.pointerId) arrasta = null; };
tela.addEventListener('pointerup', larga); tela.addEventListener('pointercancel', larga);
addEventListener('contextmenu', (e) => e.preventDefault());
document.querySelectorAll('#botoes button').forEach((b) => {
  const a = b.dataset.a;
  b.addEventListener('pointerdown', (e) => { e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch { /* ok */ } b.classList.add('on'); if (a === 'defesa') defBotao = true; else if (jogando()) comando[a](); });
  for (const n of ['pointerup', 'pointercancel']) b.addEventListener(n, () => { b.classList.remove('on'); if (a === 'defesa') defBotao = false; });
});

// ---------- adversário ----------
const ia = { t: 0, faz: 'chega', lado: 1, n: 0 };
function pensar(dt) {
  const e = rival, h = heroi; e.foco = true; e.mov.set(0, 0, 0); if (e.morto || h.morto || estado !== 'luta') { e.defende = false; return; }
  const d = h.p.clone().sub(e.p).setY(0), L = d.length(); d.normalize(); ia.t -= dt; const ameaca = GOLPE.test(h.acao || '') && L < 3 + e.folga;
  if (ameaca && !e.ocupado && !ia.viu) { ia.viu = true; const s = Math.random(); if (s < (e.nat.baluarte ? 0.5 : 0.34)) { ia.faz = 'defende'; ia.t = 0.7; } else if (s < (e.nat.baluarte ? 0.55 : 0.44)) e.esquivar(d.clone().negate()); } else if (!h.acao) ia.viu = false;
  if (h.acao === 'habilidade' && h.b.tAcao > (h.nat.investida ? 0.24 : 0.4) && !e.ocupado && !ia.saiu) { ia.saiu = true; if (Math.random() < 0.4) e.esquivar(V(-d.z, 0, d.x).multiplyScalar(ia.lado)); } else if (h.acao !== 'habilidade') ia.saiu = false;
  if (ia.t <= 0) {
    ia.lado = Math.random() < 0.5 ? -1 : 1; const s = Math.random();
    const { cone, poca, investida } = e.nat, reta = investida ? investida.veloc * investida.dura : 99, pode = e.en >= CUSTO.habilidade; ia.atravessa = Math.random() < 0.4;
    if (L > 4.6) { ia.faz = s < 0.28 && pode && !poca && (!cone || L < cone.alcance - 0.4) && L < reta ? 'habilidade' : 'chega'; ia.t = 0.8; } else if (L > 2.3 + e.folga) { ia.faz = (cone || investida || (poca && L < 3.6)) && pode && s < 0.24 ? 'habilidade' : s < 0.62 ? 'chega' : 'rodeia'; ia.t = 0.4 + Math.random() * 0.5; }
    else { ia.faz = poca && pode && Math.random() < 0.2 ? 'habilidade' : h.defende && s < 0.45 ? 'agarra' : s < 0.44 ? 'soco' : s < 0.6 ? 'chute' : s < 0.68 ? 'agarra' : s < 0.8 ? 'recua' : s < 0.92 ? 'rodeia' : 'defende'; ia.t = /soco|chute/.test(ia.faz) ? 0.9 + Math.random() * 0.7 : 0.6; ia.n = 1 + Math.floor(Math.random() * 3); }
    if (ia.faz === 'habilidade') e.habilidade(); if (ia.faz === 'agarra') e.agarrar();
  }
  e.defende = ia.faz === 'defende' && !e.ocupado;
  const lado = V(-d.z, 0, d.x).multiplyScalar(ia.lado);
  if (ia.faz === 'chega' && L > 1.7 + e.folga) e.mov.copy(d).multiplyScalar(L > 5 ? 0.85 : 0.5); else if (ia.faz === 'rodeia') e.mov.copy(lado).multiplyScalar(0.4).addScaledVector(d, L > 3.4 ? 0.2 : 0); else if (ia.faz === 'recua') e.mov.copy(d).multiplyScalar(-0.45);
  // poça de lodo do herói: sai de dentro dela, contorna pela borda ou, quando está com coragem, pula por cima
  for (const q of fx.pocas) {
    if (q.dono === e || !q.raio || !e.noChao) continue; const o = e.p.clone().sub(q.p).setY(0), D = o.length() || 1, vai = e.mov.lengthSq() > 0.01; o.divideScalar(D);
    if (D < q.raio + 0.15) { if (ia.atravessa && vai && !e.ocupado) e.pular(); else e.mov.addScaledVector(o, 1).clampLength(0, 1); } else if (vai && D < q.raio + 0.7 && e.mov.dot(o) < 0) { if (ia.atravessa && !e.ocupado) { e.mov.setLength(0.9); e.pular(); } else { const m = e.mov.length(); e.mov.addScaledVector(o, -e.mov.dot(o)); if (e.mov.lengthSq() < 0.01) e.mov.set(-o.z, 0, o.x).multiplyScalar(ia.lado); e.mov.setLength(m); } }
  }
  if (/soco|chute/.test(ia.faz) && ia.n > 0 && (!e.ocupado || (GOLPE.test(e.acao || '') && !e.prox && e.b.tAcao > 0.15))) { e.bater(ia.n === 1 && Math.random() < 0.35 ? 'chute' : ia.faz); ia.n--; }
}

// ---------- partida ----------
let estado = 'menu', treino = false, round = 1, relogio = 0, tremor = 0, parada = 0, combo = 0, tCombo = 0, lento = false, heroi, rival, fila = [];
const TCOMBO = 2;
const depois = (s, f) => fila.push({ s, f });
const avisa = (t, s = 1.1) => { const a = $('#aviso'); a.textContent = t; a.classList.add('on'); clearTimeout(avisa.t); avisa.t = setTimeout(() => a.classList.remove('on'), s * 1000); };
function modo(e) { estado = e; corpo.className = [corpo.classList.contains('toque') ? 'toque' : '', treino ? 'treino' : '', e === 'pausa' ? 'menu pausado' : e].join(' '); if (e !== 'luta') soltaTeclas(); }
function pontos() { [heroi, rival].forEach((l, i) => { $('#pts' + i).innerHTML = treino ? '' : [0, 1].map((k) => `<i class="${l.pts > k ? 'v' : ''}"></i>`).join(''); }); }
function comecarRound() {
  fila = []; fx.limpa(); heroi.nasce(1, -3, 0); rival.nasce(-0.6, 3, Math.PI); heroi.encara(99); rival.encara(99);
  combo = 0; ia.t = 0.8; ia.faz = 'chega'; giro = heroi.dir; pontos(); modo('intro');
  avisa(treino ? 'Treino livre' : 'Round ' + round, 1.2); depois(treino ? 0.6 : 1.4, () => { modo('luta'); som('gongo'); if (!treino) avisa('Lute!', 0.7); });
}
function fimRound() {
  const g = heroi.morto ? (rival.morto ? null : rival) : heroi; modo('fim'); for (const q of fx.pocas) q.fim = true; if (g) { g.pts++; g.defende = false; } som('gongo'); pontos();
  avisa(!g ? 'Empate' : 'K.O.', 1.4); depois(0.9, () => g && !g.morto && g.b.fazer('vitoria'));
  depois(3.4, () => { if (g?.pts >= 2) { avisa(g === heroi ? 'Vitória' : 'Derrota', 2); depois(2.4, () => { heroi.pts = rival.pts = 0; round = 1; abrirMenu(g === heroi ? 'Você venceu. Quer lutar de novo?' : 'Não foi desta vez. Tente de novo.'); }); } else { round++; comecarRound(); } });
}
function iniciar(t) {
  try { audio ??= new (window.AudioContext || window.webkitAudioContext)(); audio.resume(); } catch { audio = null; }
  if (corpo.classList.contains('toque')) { try { document.documentElement.requestFullscreen?.()?.then(() => screen.orientation?.lock?.('landscape')).catch(() => {}); } catch { /* sem tela cheia */ } }
  treino = t; round = 1; heroi.pts = rival.pts = 0; rival.b.raiz.visible = true; comecarRound();
}
function abrirMenu(txt) { treino = false; modo('menu'); $('#sub').textContent = txt; $('#lutar').textContent = 'Lutar'; rodaMenu = 0; desenhaEscolha(); heroi.nasce(0, 0, -0.8); heroi.foco = false; rival.b.raiz.visible = false; heroi.b.fazer('pose'); rival.nasce(0, -9, 0); }
function pausar() { modo('pausa'); $('#sub').textContent = 'Jogo pausado.'; $('#lutar').textContent = 'Continuar'; }
function continuar() { modo('luta'); }
$('#lutar').onclick = () => (estado === 'pausa' ? continuar() : iniciar(false));
$('#treino').onclick = () => iniciar(true); $('#pausa').onclick = () => jogando() && pausar();
$('#lento').onchange = (e) => { lento = e.target.checked; };
/** Seleção de natureza, para o jogador e para o adversário, com a passiva e a ativa de quem o jogador escolheu. */
function desenhaEscolha() {
  for (const [quem, id] of [['eu', '#eu'], ['rival', '#outro']]) $(id).replaceChildren(...Object.entries(NATUREZAS).map(([n, o]) => { const b = document.createElement('button'); b.textContent = o.nome; b.setAttribute('aria-pressed', escolha[quem] === n); b.onclick = () => { escolha[quem] = n; guarda(); if (quem === 'eu') { heroi.vira(n, visuais[n]); heroi.nasce(0, 0, -0.8); heroi.b.fazer('pose'); aba = 'pele'; } else { rival.vira(n, NATUREZAS[n].rival); rival.nasce(0, -9, 0); rival.b.raiz.visible = false; } icone(); desenhaEscolha(); }; return b; }));
  const n = NATUREZAS[escolha.eu], linha = (t, [nome, txt]) => { const d = document.createElement('div'), a = document.createElement('dt'), b = document.createElement('dd'), c = document.createElement('b'); a.textContent = t; c.textContent = nome; b.append(c, ': ' + txt); d.append(a, b); return d; };
  $('#tipo').textContent = `${n.tipo}. ${n.resumo}`; $('#dons').replaceChildren(...[['Passiva', n.passiva], ['Ativa', n.ativa]].filter(([, x]) => x).map(([t, x]) => linha(t, x)));
}
const icone = () => $('#botoes [data-a=habilidade] use').setAttribute('href', '#i-' + NATUREZAS[escolha.eu].icone);
let volta = 'menu';
$('#visual').onclick = () => { volta = estado; rodaMenu = 0; modo('visual'); desenhaRoupas(); };
$('#pronto').onclick = () => { modo(volta); };

// ---------- guarda-roupa ----------
let aba = 'pele';
function botao(txt, on, f, cor) { const b = document.createElement('button'); b.setAttribute('aria-pressed', on); if (cor) { b.style.background = cor; b.setAttribute('aria-label', 'Cor ' + cor); } else b.textContent = txt; b.onclick = () => { f(); heroi.b.vestir(visuais[escolha.eu]); guarda(); desenhaRoupas(); }; return b; }
function desenhaRoupas() {
  const rola = ['#conjuntos', '#abas'].map((q) => [$(q), $(q).scrollLeft]);
  const id = escolha.eu, nat = NATUREZAS[id], visual = visuais[id], catalogo = modelos[id].catalogo, v = visual[aba], simples = typeof v === 'string', atual = simples ? v : v.cor;
  $('#conjuntos').replaceChildren(...Object.entries(nat.conjuntos).map(([n, c]) => botao(n, JSON.stringify(c) === JSON.stringify(visual), () => { visuais[id] = copia(c); })));
  $('#abas').replaceChildren(...Object.entries(nat.abas).map(([id, n]) => botao(n, id === aba, () => { aba = id; })));
  $('#opcoes').replaceChildren(...(simples ? [] : [...(nat.fixos?.includes(aba) ? [] : [{ opcao: null, rotulo: 'Nada' }]), ...catalogo[aba]].map((o) => botao(o.rotulo, v.op === o.opcao, () => { v.op = o.opcao; }))));
  const muda = (c) => { if (simples) visual[aba] = c; else v.cor = c; };
  const cores = (nat.paletas[aba] || nat.paletas['']).map((c) => botao('', c === atual, () => muda(c), c));
  const l = document.createElement('label'), i = document.createElement('input'); i.type = 'color'; i.id = 'cor-livre'; i.value = atual || '#888888'; i.oninput = () => { muda(i.value); heroi.b.vestir(visual); }; i.onchange = () => { guarda(); desenhaRoupas(); }; l.append(i, 'Outra cor');
  $('#cores').replaceChildren(...(simples || v.op ? [...cores, l] : []));
  rola.forEach(([e, x]) => { e.scrollLeft = x; });
}

// ---------- câmera de costas ----------
let desvia = 0; const posCam = V(0, 2, 8), olho = V(0, 1.4, 0);
function filmar(dt) {
  const retrato = camera.aspect < 1; let p, o, k = 9, desvio = [0, 0];
  if (estado === 'menu' || estado === 'visual') {
    const d = retrato ? 8 : 5.4, a = heroi.dir - rodaMenu + (estado === 'menu' ? 0.5 : 0.2); p = heroi.p.clone().add(V(Math.sin(a) * d, 1.35, Math.cos(a) * d)); o = heroi.p.clone().add(V(0, 1.35, 0)); k = 6;
    desvio = retrato ? [0, estado === 'menu' ? 0.2 : 0.23] : [estado === 'menu' ? -Math.max(0.19, Math.min(0.3, 190 / innerWidth)) : Math.min(0.25, 200 / innerWidth), 0];
  } else {
    const r = rival, vivo = !r.morto, L = Math.hypot(r.p.x - heroi.p.x, r.p.z - heroi.p.z);
    if (vivo && L > 0.8 && !heroi.pego && !r.pego) giro += difAng(Math.atan2(r.p.x - heroi.p.x, r.p.z - heroi.p.z), giro) * amort(L < 2 ? 3 : 5, dt);
    desvia += ((vivo ? (retrato ? 0.16 : 0.36 + 0.26 * (1 - limita((L - 1.4) / 3, 0, 1))) : 0.1) - desvia) * amort(4, dt);
    const f = dirDe(giro + desvia), lado = V(-f.z, 0, f.x), D = (retrato ? 6.6 : 3.85) + limita(L - 3, 0, 5) * 0.16;
    o = heroi.p.clone().add(V(0, 1.42 - heroi.p.y * 0.4, 0)).addScaledVector(lado, retrato ? 0.35 : 0.95); p = o.clone().addScaledVector(f, -D); p.y += 0.62; o.addScaledVector(f, 3);
    const q = Math.hypot(p.x, p.z); if (q > RAIO + 1.6) { p.x *= (RAIO + 1.6) / q; p.z *= (RAIO + 1.6) / q; }
  }
  posCam.lerp(p, amort(k, dt)); olho.lerp(o, amort(k + 3, dt)); camera.position.copy(posCam);
  if (tremor > 0.001) { camera.position.add(V(Math.random() - 0.5, Math.random() - 0.5, 0).multiplyScalar(tremor)); tremor *= Math.exp(-9 * dt); }
  camera.fov = retrato ? 58 : 50; camera.setViewOffset(innerWidth, innerHeight, desvio[0] * innerWidth, desvio[1] * innerHeight, innerWidth, innerHeight); camera.lookAt(olho);
}

// ---------- laço ----------
function passo(dt) {
  if (estado === 'pausa') return;
  for (const f of fila.splice(0)) { f.s -= dt; if (f.s <= 0) f.f(); else fila.push(f); }
  const lutando = /luta|intro|fim/.test(estado);
  heroi.mov.copy(jogando() ? direcao() : V()); heroi.foco = lutando; heroi.defende = jogando() && !heroi.ocupado && heroi.noChao && (defBotao || tecla.has('KeyQ'));
  if (treino) { rival.mov.set(0, 0, 0); rival.foco = true; rival.defende = false; if (rival.eras < -1.5 && !rival.marcas && !rival.poca) rival.hp = Math.min(100, rival.hp + 40 * dt); if (rival.hp < 25) rival.hp = 25; heroi.en = Math.min(100, heroi.en + 14 * dt); } else pensar(dt);
  heroi.passo(dt); rival.passo(dt);
  const d = rival.p.clone().sub(heroi.p); d.y = 0; const L = d.length() || 1, MIN = heroi.nat.raio + rival.nat.raio; if (L < MIN && Math.abs(rival.p.y - heroi.p.y) < 1.8 && !rival.morto && !heroi.morto && !heroi.pego && !rival.pego) { d.multiplyScalar((MIN - L) / L / 2); rival.p.add(d); heroi.p.sub(d); }
  if (estado === 'luta' && !treino && (heroi.morto || rival.morto)) fimRound();
  tCombo -= dt; if (tCombo <= 0 && combo) { combo = 0; $('#combo').classList.remove('on'); }
}
const ESC = (id, x) => { $(id).style.transform = `scaleX(${limita(x, 0, 1)})`; }, atraso = [100, 100], acidos = ['0', '0'], tp = V();
function hud(dt) {
  [heroi, rival].forEach((l, i) => { atraso[i] = l.hp > atraso[i] ? l.hp : atraso[i] + (l.hp - atraso[i]) * amort(3, dt); ESC('#hp' + i, l.hp / 100); ESC('#at' + i, atraso[i] / 100); ESC('#en' + i, l.en / 100); const k = l.marcas + (l.poca ? '+' : ''); if (acidos[i] !== k) { acidos[i] = k; const e = $('#ac' + i); e.className = 'acido n' + l.marcas; $('#hp' + i).classList.toggle('corroi', l.marcas > 0 || !!l.poca); } });
  ESC('#tc', combo ? tCombo / TCOMBO : 0); $('#botoes [data-a=habilidade]').classList.toggle('vazio', heroi.en < CUSTO.habilidade); $('#botoes [data-a=esquiva]').classList.toggle('vazio', heroi.en < CUSTO.esquiva);
  rival.b.osso('Head', tp); tp.y += 0.52; tp.project(camera); const a = $('#alvo'), some = tp.z > 1 || Math.abs(tp.x) > 1.1; a.style.opacity = some || !/luta|intro/.test(estado) ? 0 : 1; a.style.transform = `translate(${((tp.x + 1) / 2 * innerWidth).toFixed(1)}px,${(Math.max(0.03, (1 - tp.y) / 2) * innerHeight).toFixed(1)}px) translate(-50%,-100%)`;
}
let antes = performance.now();
function quadro(agora) {
  requestAnimationFrame(quadro);
  const dt = Math.min(0.05, (agora - antes) / 1000); antes = agora; relogio += dt;
  let ds = lento && !/menu|visual/.test(estado) ? dt * 0.25 : dt; if (parada > 0) { parada -= dt; ds *= 0.08; }
  if (!window.__arena.congela) { passo(ds); fx.passo(estado === 'pausa' ? 0 : ds, RAIO + 1); } filmar(dt); luzes(relogio, heroi.p); hud(dt); render.render(cena, camera);
}
addEventListener('visibilitychange', () => { if (document.hidden && estado === 'luta') pausar(); });

const abre = (glb) => carregarModelo(glb.buffer.slice(glb.byteOffset, glb.byteOffset + glb.byteLength)), modelos = Object.fromEntries(await Promise.all(Object.entries({ original: glbOriginal, bruto: glbBruto, septico: glbSeptico, vanguarda: glbVanguarda }).map(async ([id, g]) => [id, await abre(g)])));
heroi = new Lutador(escolha.eu, visuais[escolha.eu]); rival = new Lutador(escolha.rival, NATUREZAS[escolha.rival].rival); icone();
heroi.rival = rival; rival.rival = heroi;
heroi.aoAcertar = () => { combo++; tCombo = TCOMBO; const c = $('#combo'); $('#cn').textContent = 'x' + combo; c.classList.toggle('on', combo > 1); c.classList.remove('bate'); void c.offsetWidth; c.classList.add('bate'); };
heroi.semEnergia = () => { const e = $('.vida'); e.classList.remove('falta'); void e.offsetWidth; e.classList.add('falta'); };
abrirMenu('Vença dois rounds contra o adversário ou treine os golpes sem revide.');
requestAnimationFrame(quadro);
window.__arena = { heroi, rival, criarAcoes, escolha, NATUREZAS, visuais, ia, passo, fx, filmar, comando, camera, render, cena, get combo() { return combo; }, get estado() { return estado; } }; // usado nos testes

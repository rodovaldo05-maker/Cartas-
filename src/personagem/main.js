// Jogo de teste do personagem: arena plana, combate em rounds, treino livre e guarda-roupa.
import * as T from 'three';
import { Boneco, carregarModelo, ACOES } from './boneco.js';
import { criarArena, RAIO } from './arena.js';
import glb from '../../assets/personagem/personagem-partes.glb';
import glbLow from '../../assets/personagem/personagem-low.glb';
import glbBlocos from '../../assets/personagem/personagem-blocos.glb';

const $ = (s) => document.querySelector(s), corpo = document.body;
const limita = T.MathUtils.clamp, V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
const dirDe = (a) => V(Math.sin(a), 0, Math.cos(a));
const difAng = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));
const amort = (k, dt) => 1 - Math.exp(-k * dt);

// ---------- cena ----------
const render = new T.WebGLRenderer({ canvas: $('#jogo'), antialias: true, powerPreference: 'high-performance' });
render.shadowMap.enabled = true; render.shadowMap.type = T.PCFShadowMap;
const cena = new T.Scene(), camera = new T.PerspectiveCamera(50, 1, 0.1, 400);
const luzes = criarArena(cena);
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
  if (tipo === 'corte') { env(0.16, 0.2); ruido(2600, 0.2); }
  else if (tipo === 'acerto') { env(0.4, 0.22); ruido(900, 0.2, 0.7); tom(170, 50, 0.2, 'triangle'); }
  else if (tipo === 'bloqueio') { env(0.2, 0.3); tom(1250, 840, 0.3, 'square'); }
  else if (tipo === 'pulo') { env(0.12, 0.16); tom(210, 420, 0.15); }
  else if (tipo === 'dash') { env(0.2, 0.25); ruido(1300, 0.25, 0.5); }
  else if (tipo === 'poder') { env(0.22, 0.6); tom(120, 680, 0.5, 'sawtooth'); }
  else if (tipo === 'gongo') { env(0.35, 1.4); tom(220, 214, 1.4); tom(331, 326, 1.4); }
}

// ---------- partículas ----------
const NP = 420, ps = Array.from({ length: NP }, () => ({ v: V(), vida: 0, d: 1, g: 0 }));
const gP = new T.BufferGeometry(), aP = new Float32Array(NP * 3).fill(-99), aC = new Float32Array(NP * 3), aT = new Float32Array(NP);
gP.setAttribute('position', new T.BufferAttribute(aP, 3)); gP.setAttribute('cor', new T.BufferAttribute(aC, 3)); gP.setAttribute('tam', new T.BufferAttribute(aT, 1));
const pontos = new T.Points(gP, new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { h: { value: 1 } },
  vertexShader: 'attribute vec3 cor;attribute float tam;varying vec3 c;uniform float h;void main(){c=cor;vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=tam*h/-p.z;}',
  fragmentShader: 'varying vec3 c;void main(){float d=length(gl_PointCoord-.5)*2.;if(d>1.)discard;gl_FragColor=vec4(c,(1.-d*d)*.85);}' }));
pontos.frustumCulled = false; cena.add(pontos);
let iP = 0; const corTmp = new T.Color();
function solta(p, n, cor, { f = 3, g = 6, d = 0.5, t = 0.25, cima = 1 } = {}) {
  for (let k = 0; k < n; k++) {
    const i = iP = (iP + 1) % NP, q = ps[i]; q.v.set(Math.random() - 0.5, Math.random() * cima, Math.random() - 0.5).multiplyScalar(f * 2 * (0.4 + Math.random())); q.vida = q.d = d * (0.6 + Math.random() * 0.8); q.g = g; q.t = t * (0.6 + Math.random() * 0.8);
    aP.set([p.x + (Math.random() - 0.5) * 0.3, p.y + (Math.random() - 0.5) * 0.2, p.z + (Math.random() - 0.5) * 0.3], i * 3); corTmp.set(cor).multiplyScalar(0.8 + Math.random() * 0.4).toArray(aC, i * 3);
  }
}
function particulas(dt) {
  for (let i = 0; i < NP; i++) { const q = ps[i]; if (q.vida <= 0) { aT[i] = 0; continue; } q.vida -= dt; q.v.y -= q.g * dt; for (let k = 0; k < 3; k++) aP[i * 3 + k] += q.v.getComponent(k) * dt; if (aP[i * 3 + 1] < 0.03) { aP[i * 3 + 1] = 0.03; q.v.multiplyScalar(0.8); } aT[i] = q.t * Math.max(0, q.vida / q.d); }
  gP.attributes.position.needsUpdate = gP.attributes.cor.needsUpdate = gP.attributes.tam.needsUpdate = true;
  pontos.material.uniforms.h.value = render.domElement.height / (2 * Math.tan(camera.fov * Math.PI / 360));
}

/** Rastro da lâmina. */
class Rastro {
  constructor(cor) { this.n = 14; this.h = []; this.g = new T.BufferGeometry(); this.g.setAttribute('position', new T.BufferAttribute(new Float32Array(this.n * 6), 3)); const c = new Float32Array(this.n * 8), k = new T.Color(cor), I = []; for (let i = 0; i < this.n; i++) { const a = (1 - i / (this.n - 1)) * 0.6; c.set([...k.toArray(), a * 0.1, ...k.toArray(), a], i * 8); if (i) I.push(i * 2 - 2, i * 2 - 1, i * 2, i * 2, i * 2 - 1, i * 2 + 1); } this.g.setAttribute('color', new T.BufferAttribute(c, 4)); this.g.setIndex(I); this.m = new T.Mesh(this.g, new T.MeshBasicMaterial({ vertexColors: true, transparent: true, side: T.DoubleSide, depthWrite: false })); this.m.frustumCulled = false; cena.add(this.m); }
  passo(b, liga) {
    if (liga) { const a = V(), p = V(); b.lamina(a, p); this.h.unshift([a, p]); } else this.h.splice(-2);
    this.h.length = Math.min(this.h.length, this.n); this.m.visible = this.h.length > 1; if (!this.m.visible) return;
    const P = this.g.attributes.position; for (let i = 0; i < this.n; i++) { const [a, p] = this.h[Math.min(i, this.h.length - 1)]; P.setXYZ(i * 2, a.x, a.y, a.z); P.setXYZ(i * 2 + 1, p.x, p.y, p.z); } P.needsUpdate = true;
  }
}

// ---------- visuais ----------
const vis = (o) => Object.fromEntries(['cabelo', 'elmo', 'peito', 'ombros', 'capa', 'bracos', 'cintura', 'pernas', 'pes', 'arma'].map((s) => [s, { op: null, cor: null, ...(Array.isArray(o[s]) ? { op: o[s][0], cor: o[s][1] || null } : {}) }]).concat([['pele', o.pele || '#c98f68'], ['metal', o.metal || '#d8a94a']]));
const CONJUNTOS = {
  'Herói do Sol': vis({ cabelo: ['curto', '#3a281c'], peito: ['couraca', '#3f5796'], ombros: ['redondas', '#3f5796'], bracos: ['bracadeiras', '#3f5796'], cintura: ['saiote', '#53618f'], pernas: ['calca', '#4a3a2e'], pes: ['grevas', '#3f5796'], arma: ['espada'] }),
  Aventureiro: vis({ cabelo: ['rabo', '#7a4a24'], peito: ['tunica', '#4f7a4a'], bracos: ['luvas'], cintura: ['cinto'], pernas: ['calca', '#6a573f'], pes: ['botas'], capa: ['longa', '#5a3b2a'], arma: ['machado'], pele: '#e0b08a' }),
  'Cavaleiro sombrio': vis({ elmo: ['chifres'], peito: ['couraca', '#2c2a33'], ombros: ['espinhos'], capa: ['longa', '#7a2028'], bracos: ['bracadeiras', '#2c2a33'], cintura: ['saiote', '#7a2028'], pernas: ['calca', '#26222b'], pes: ['grevas', '#2c2a33'], arma: ['machado'], pele: '#3b3540', metal: '#a63232' }),
  'Só o corpo': vis({ pele: '#c9a78f' }),
};
const copia = (o) => JSON.parse(JSON.stringify(o));
const CHAVE = 'arena-personagem-visual';
let visual = { ...copia(CONJUNTOS['Só o corpo']), arma: { op: 'espada', cor: null } };
try { visual = { ...visual, ...JSON.parse(localStorage.getItem(CHAVE) || '{}') }; } catch { /* sem armazenamento */ }

const modelos = {}; let tipoCorpo = 'blocos';
try { const c = localStorage.getItem(CHAVE + '-corpo'); if (c === 'original' || c === 'low') tipoCorpo = c; } catch { /* sem armazenamento */ }
/** Troca o modelo dos dois lutadores sem mexer na partida. */
function trocarCorpo(tipo) {
  tipoCorpo = tipo; catalogo = modelos[tipo].catalogo; try { localStorage.setItem(CHAVE + '-corpo', tipo); } catch { /* ok */ }
  for (const l of [heroi, rival]) l.trocar(modelos[tipo]);
}

// ---------- lutadores ----------
const CUSTO = { golpe: 9, dash: 20, pulo: 8, poder: 35 };
const DANO = { golpe1: 7, golpe2: 8, golpe3: 14, poder: 20 };
class Lutador {
  constructor(modelo, visualI, corRastro) { this.b = new Boneco(modelo, visualI); cena.add(this.b.raiz); this.p = this.b.raiz.position; this.rastro = new Rastro(corRastro); this.pts = 0; this.nasce(0, 0, 0); }
  trocar(modelo) {
    const a = this.b, b = new Boneco(modelo, a.visual); b.raiz.position.copy(a.raiz.position); b.raiz.rotation.copy(a.raiz.rotation); b.raiz.visible = a.raiz.visible;
    for (const k of ['t', 'fase', 'vel', 'acao', 'nomeAcao', 'tAcao', 'pesoAcao', 'saindo', 'pesoAr', 'tomba']) b[k] = a[k];
    if (this.escudo) b.raiz.add(this.escudo);
    cena.remove(a.raiz); a.descartar(); cena.add(b.raiz); this.b = b; this.p = b.raiz.position;
  }
  nasce(x, z, dir) {
    Object.assign(this, { dir, hp: 100, st: 100, pw: 40, vy: 0, noChao: true, mov: V(), v: V(), emp: V(), defende: false, tDash: 0, tDano: 0, invuln: 0, acertou: false, prox: null, morto: false, eras: 0 });
    this.p.set(x, 0, z); this.b.acao = null; this.b.nomeAcao = null; this.b.pesoAcao = 0; this.b.tomba = 0; this.b.brilho = 0; this.b.raiz.rotation.y = dir;
  }
  get acao() { return this.b.acao && !this.b.saindo ? this.b.nomeAcao : null; }
  get ocupado() { return this.morto || this.tDano > 0 || this.tDash > 0 || /golpe|poder|vitoria/.test(this.acao || ''); }
  gasta(n) { if (this.st < n) return false; this.st -= n; this.eras = 0.5; return true; }
  atacar() {
    if (this.morto || this.tDano > 0 || this.tDash > 0) return;
    const a = this.acao;
    if (/golpe/.test(a || '')) { if (this.b.tAcao > 0.1) this.prox = true; return; }
    if (a === 'poder' || a === 'vitoria') return;
    this.golpear('golpe1');
  }
  golpear(n) { if (!this.gasta(CUSTO.golpe)) return; this.prox = null; this.acertou = false; this.defende = false; this.b.fazer(n); this.encara(6); som('corte'); this.emp.add(dirDe(this.dir).multiplyScalar(n === 'golpe3' ? 6 : 4)); }
  encara(alcance) { const o = this.rival; if (!o || o.morto || o.fora) return; const d = o.p.clone().sub(this.p); if (Math.hypot(d.x, d.z) < alcance) this.dir = Math.atan2(d.x, d.z); }
  poder() { if (this.ocupado || this.pw < CUSTO.poder) return; this.pw -= CUSTO.poder; this.defende = false; this.acertou = false; this.encara(40); this.b.fazer('poder'); som('poder'); }
  esquivar(d) { if (this.morto || this.tDano > 0 || this.tDash > 0 || !this.gasta(CUSTO.dash)) return; this.tDash = 0.26; this.invuln = 0.28; this.defende = false; this.dirDash = d && d.lengthSq() > 0.05 ? d.clone().normalize() : dirDe(this.dir); this.dir = Math.atan2(this.dirDash.x, this.dirDash.z); this.b.fazer('esquiva'); som('dash'); solta(this.p, 14, '#d8c4a0', { f: 1.6, g: 1, t: 0.5 }); }
  pular() { if (!this.noChao || this.morto || this.tDano > 0 || this.acao === 'poder' || !this.gasta(CUSTO.pulo)) return; this.vy = 9.4; this.noChao = false; som('pulo'); solta(this.p, 8, '#d8c4a0', { f: 1.2, g: 1, t: 0.4 }); }
  ferir(d, de, forte) {
    if (this.morto || this.invuln > 0) return false;
    const dir = this.p.clone().sub(de).setY(0).normalize(), frente = dirDe(this.dir).dot(dir) < -0.2, meio = this.p.clone().add(V(0, 1.5, 0)).addScaledVector(dir, -0.45);
    if (this.defende && frente && this.st > 5) { this.st = Math.max(0, this.st - d * 1.4); this.eras = 0.6; d *= 0.12; this.emp.addScaledVector(dir, 4); som('bloqueio'); solta(meio, 12, '#a9ccff', { f: 2.4, t: 0.16 }); }
    else { this.tDano = forte ? 0.42 : 0.28; this.defende = false; this.prox = null; this.b.fazer('dano'); this.b.corBrilho = null; this.b.brilho = 1; this.emp.addScaledVector(dir, forte ? 11 : 5); som('acerto'); solta(meio, forte ? 26 : 14, '#ffd27a', { f: 3, t: 0.2 }); tremor = Math.max(tremor, forte ? 0.22 : 0.1); parada = forte ? 0.09 : 0.05; }
    if (this === heroi) d *= 0.7; // o adversário bate mais fraco
    this.eras = 0.5; this.hp = Math.max(0, this.hp - d); this.pw = Math.min(100, this.pw + d * 0.6);
    if (this.hp <= 0) { this.morto = true; this.defende = false; this.b.fazer('queda'); this.emp.addScaledVector(dir, 6); this.dir = Math.atan2(-dir.x, -dir.z); }
    return true;
  }
  passo(dt) {
    const b = this.b, a = this.acao;
    this.tDano = Math.max(0, this.tDano - dt); this.invuln = Math.max(0, this.invuln - dt); this.eras -= dt;
    if (this.eras < 0 && !this.defende) this.st = Math.min(100, this.st + 26 * dt);
    this.pw = Math.min(100, this.pw + 2.2 * dt);
    // defesa
    if (this.defende && !this.ocupado && this.noChao) { if (a !== 'defesa') b.fazer('defesa'); } else { if (a === 'defesa') b.soltar(); if (this.ocupado) this.defende = false; }
    // golpes
    const g = ACOES[a];
    if (g?.acerto) {
      if (b.tAcao >= g.acerto[0] && !this.acertou) {
        if (a === 'poder') { this.acertou = true; lancar(this); }
        else if (b.tAcao <= g.acerto[1] + 0.05 && this.rival && !this.rival.fora) {
          const d = this.rival.p.clone().sub(this.p), h = Math.abs(d.y); d.y = 0;
          if (d.length() < 2.75 && h < 1.7 && dirDe(this.dir).dot(d.normalize()) > 0.25) { this.acertou = true; if (this.rival.ferir(DANO[a], this.p, a === 'golpe3')) { this.pw = Math.min(100, this.pw + 7); this.aoAcertar?.(); } }
        }
      }
      if (this.prox && b.tAcao > g.encadeia) { const n = { golpe1: 'golpe2', golpe2: 'golpe3' }[a]; if (n) this.golpear(n); else this.prox = null; }
    }
    // movimento
    const alvo = V();
    if (this.tDash > 0) { this.tDash -= dt; this.v.copy(this.dirDash).multiplyScalar(17); solta(this.p.clone().setY(0.2), 1, '#d8c4a0', { f: 0.6, g: 0, t: 0.4 }); if (this.tDash <= 0) this.v.multiplyScalar(0.4); }
    else {
      if (!this.morto && this.tDano <= 0) alvo.copy(this.mov).multiplyScalar(6.8 * (/golpe|poder|vitoria/.test(a || '') ? 0.12 : this.defende ? 0.32 : 1));
      this.v.lerp(alvo, amort(this.noChao ? 13 : 4, dt));
    }
    this.p.addScaledVector(this.v, dt).addScaledVector(this.emp, dt); this.emp.multiplyScalar(Math.exp(-8 * dt));
    if (!this.noChao) { this.vy -= 25 * dt; this.p.y += this.vy * dt; if (this.p.y <= 0) { this.p.y = 0; this.vy = 0; this.noChao = true; solta(this.p, 10, '#d8c4a0', { f: 1.4, g: 1, t: 0.4 }); } }
    const r = Math.hypot(this.p.x, this.p.z); if (r > RAIO) { this.p.x *= RAIO / r; this.p.z *= RAIO / r; }
    // direção: olha para o rival quando travado, senão para onde anda
    const v = Math.hypot(this.v.x, this.v.z);
    if (!this.ocupado) { if (this.foco && this.rival && !this.rival.fora && !this.rival.morto) this.dir = Math.atan2(this.rival.p.x - this.p.x, this.rival.p.z - this.p.z); else if (alvo.lengthSq() > 0.1) this.dir = Math.atan2(alvo.x, alvo.z); }
    b.raiz.rotation.y += difAng(this.dir, b.raiz.rotation.y) * amort(16, dt);
    b.atualizar(dt, { vel: this.noChao ? v : 0, angulo: v > 0.3 ? difAng(Math.atan2(this.v.x, this.v.z), b.raiz.rotation.y) : 0, noChao: this.noChao, vy: this.vy });
    if (a === 'poder' && b.tAcao < 0.36) { b.osso('LeftHand', tv); solta(tv, 2, '#b06cff', { f: 0.8, g: -3, t: 0.3 }); b.corBrilho = ROXO; b.brilho = 0.5; }
    this.rastro.passo(b, /golpe/.test(a || '') && b.tAcao > g.acerto[0] - 0.08 && b.tAcao < g.acerto[1] + 0.08);
    this.escudo ??= criarEscudo(b.raiz); const e = this.escudo, k = this.defende && a === 'defesa' ? 1 : 0; e.material.opacity += (k * 0.5 - e.material.opacity) * amort(18, dt); e.visible = e.material.opacity > 0.01;
  }
}
const tv = V(), ROXO = new T.Color('#8a3cff');
function criarEscudo(pai) {
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); g.translate(128, 128); g.strokeStyle = '#dcecff'; g.fillStyle = '#7fb0ff50'; g.beginPath(); g.arc(0, 0, 118, 0, 7); g.fill();
  for (const [r, w] of [[118, 8], [96, 3], [40, 4]]) { g.lineWidth = w; g.beginPath(); g.arc(0, 0, r, 0, 7); g.stroke(); }
  g.lineWidth = 3; g.beginPath(); for (let i = 0; i < 25; i++) { const r = i % 2 ? 46 : 94, a = i * Math.PI / 12; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.stroke();
  const m = new T.Mesh(new T.CircleGeometry(1.05, 40), new T.MeshBasicMaterial({ map: new T.CanvasTexture(c), transparent: true, opacity: 0, side: T.DoubleSide, depthWrite: false })); m.position.set(0, 1.45, 0.95); pai.add(m); return m;
}

// ---------- poderes ----------
const bolas = []; const gBola = new T.IcosahedronGeometry(0.3, 2), mBola = new T.MeshBasicMaterial({ color: '#c08bff' }), mAura = new T.MeshBasicMaterial({ color: '#7a2ee0', transparent: true, opacity: 0.35, depthWrite: false });
function lancar(de) { const m = new T.Mesh(gBola, mBola), a = new T.Mesh(gBola, mAura); a.scale.setScalar(1.8); m.add(a); de.b.osso('LeftHand', m.position); cena.add(m); bolas.push({ m, de, d: dirDe(de.dir), t: 0 }); }
function poderes(dt) {
  for (let i = bolas.length - 1; i >= 0; i--) {
    const b = bolas[i], r = b.de.rival, q = b.m.position; b.t += dt;
    if (r && !r.fora && !r.morto) b.d.lerp(tv.copy(r.p).setY(r.p.y + 1.4).sub(q).normalize(), dt * 2.2).normalize();
    q.addScaledVector(b.d, 17 * dt); b.m.scale.setScalar(1 + Math.sin(b.t * 30) * 0.12); solta(q, 2, '#a35cf0', { f: 0.7, g: -2, t: 0.4, d: 0.4 });
    const bate = r && !r.fora && q.distanceTo(tv.copy(r.p).setY(r.p.y + 1.4)) < 0.95;
    if (bate && r.ferir(DANO.poder, b.de.p, true)) b.de.aoAcertar?.();
    if (bate || b.t > 2.4 || Math.hypot(q.x, q.z) > RAIO + 1.7) { solta(q, 34, '#b06cff', { f: 3, g: 2, t: 0.4 }); cena.remove(b.m); bolas.splice(i, 1); }
  }
}

// ---------- entrada ----------
const toque = matchMedia('(pointer: coarse)').matches; corpo.classList.toggle('toque', toque);
const tecla = new Set(), stick = { x: 0, y: 0 }; let mira = true, defBotao = false;
let giro = 0, incl = 0.16;
const jogando = () => estado === 'luta';
const comando = { atk: () => heroi.atacar(), pwr: () => heroi.poder(), dash: () => heroi.esquivar(direcao()), jump: () => heroi.pular(), mira: () => { mira = !mira; $('.mira').classList.toggle('ativa', mira); } };
const MAPA = { KeyJ: 'atk', KeyL: 'pwr', KeyE: 'pwr', ShiftLeft: 'dash', ShiftRight: 'dash', Space: 'jump', KeyQ: 'mira' };
addEventListener('keydown', (e) => {
  if (e.target.matches?.('input')) return;
  if (jogando() && /Arrow|Space/.test(e.code)) e.preventDefault();
  if (e.repeat) return; tecla.add(e.code);
  if (e.code === 'Escape' || e.code === 'KeyP') return estado === 'luta' ? pausar() : estado === 'pausa' && continuar();
  if (jogando() && MAPA[e.code]) comando[MAPA[e.code]]();
});
addEventListener('keyup', (e) => tecla.delete(e.code)); addEventListener('blur', () => { tecla.clear(); defBotao = false; });
function direcao() {
  let x = stick.x + (tecla.has('KeyD') ? 1 : 0) - (tecla.has('KeyA') ? 1 : 0), y = stick.y + (tecla.has('KeyW') ? 1 : 0) - (tecla.has('KeyS') ? 1 : 0);
  const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; }
  const s = Math.sin(giro), c = Math.cos(giro); return V(s * y - c * x, 0, c * y + s * x);
}
const tela = $('#jogo'); let arrasta = null, rodaMenu = 0;
const olhar = (dx, dy, k) => { if (estado === 'visual' || estado === 'menu') { rodaMenu += dx * 0.01; return; } if (!mira || heroi.rival.fora) giro -= dx * k; incl = limita(incl + dy * k * 0.7, -0.12, 0.9); };
const area = $('#stick'), pino = $('#stick i'); let dedo = null;
const mexe = (e) => { const r = area.getBoundingClientRect(), R = r.width * 0.36; let x = e.clientX - dedo.x, y = e.clientY - dedo.y; const l = Math.hypot(x, y) || 1, k = Math.min(1, R / l); x *= k; y *= k; pino.style.transform = `translate(${x}px,${y}px)`; const f = Math.hypot(x, y) / R; stick.x = f < 0.12 ? 0 : x / R; stick.y = f < 0.12 ? 0 : -y / R; };
tela.addEventListener('pointerdown', (e) => {
  if (e.pointerType === 'mouse') {
    if (jogando()) { if (document.pointerLockElement === tela) { if (e.button === 0) comando.atk(); if (e.button === 2) defBotao = true; return; } try { tela.requestPointerLock()?.catch?.(() => {}); } catch { /* arrastar continua funcionando */ } }
  } else if (!toque) corpo.classList.add('toque');
  const r = area.getBoundingClientRect();
  if (jogando() && e.pointerType !== 'mouse' && !dedo && e.clientX < innerWidth * 0.45 && e.clientY > innerHeight * 0.4) { const cx = r.left + r.width / 2, cy = r.top + r.height / 2, perto = Math.hypot(e.clientX - cx, e.clientY - cy) < r.width * 0.75; dedo = { id: e.pointerId, x: perto ? cx : e.clientX, y: perto ? cy : e.clientY }; mexe(e); }
  else arrasta = { id: e.pointerId, x: e.clientX, y: e.clientY };
  try { tela.setPointerCapture(e.pointerId); } catch { /* ok */ }
});
tela.addEventListener('pointermove', (e) => {
  if (document.pointerLockElement === tela) return olhar(e.movementX, e.movementY, 0.0026);
  if (dedo?.id === e.pointerId) mexe(e); else if (arrasta?.id === e.pointerId) { olhar(e.clientX - arrasta.x, e.clientY - arrasta.y, 0.006); arrasta.x = e.clientX; arrasta.y = e.clientY; }
});
const larga = (e) => { if (e.button === 2) defBotao = false; if (dedo?.id === e.pointerId) { dedo = null; stick.x = stick.y = 0; pino.style.transform = ''; } if (arrasta?.id === e.pointerId) arrasta = null; };
tela.addEventListener('pointerup', larga); tela.addEventListener('pointercancel', larga);
addEventListener('contextmenu', (e) => e.preventDefault());
document.addEventListener('pointerlockchange', () => { if (!document.pointerLockElement) defBotao = false; });
$('.mira').classList.add('ativa');
document.querySelectorAll('#botoes button').forEach((b) => {
  const a = b.dataset.a;
  b.addEventListener('pointerdown', (e) => { e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch { /* ok */ } b.classList.add('on'); if (a === 'def') defBotao = true; else if (jogando()) comando[a](); });
  for (const n of ['pointerup', 'pointercancel']) b.addEventListener(n, () => { b.classList.remove('on'); if (a === 'def') defBotao = false; });
});

// ---------- adversário ----------
const ia = { t: 0, faz: 'chega', lado: 1 };
function pensar(dt) {
  const e = rival, h = heroi; e.foco = true; e.mov.set(0, 0, 0); if (e.morto || h.morto || estado !== 'luta') { e.defende = false; return; }
  const d = h.p.clone().sub(e.p).setY(0), L = d.length(); d.normalize(); ia.t -= dt;
  if (/golpe/.test(h.acao || '') && L < 3.4 && !e.ocupado && !ia.viu) { ia.viu = true; if (Math.random() < 0.38) { ia.faz = 'defende'; ia.t = 0.6; } } else if (!h.acao) ia.viu = false;
  if (ia.t <= 0) {
    ia.lado = Math.random() < 0.5 ? -1 : 1; const s = Math.random();
    if (L > 7) { ia.faz = s < 0.3 && e.pw >= 35 ? 'poder' : 'chega'; ia.t = 0.9; } else if (L > 2.5) { ia.faz = s < 0.62 ? 'chega' : s < 0.72 && e.pw >= 35 ? 'poder' : 'rodeia'; ia.t = 0.5 + Math.random() * 0.6; }
    else { ia.faz = s < 0.55 ? 'bate' : s < 0.75 ? 'recua' : s < 0.9 ? 'rodeia' : 'defende'; ia.t = ia.faz === 'bate' ? 0.9 + Math.random() * 0.7 : 0.7; ia.n = 1 + Math.floor(Math.random() * 3); }
    if (ia.faz === 'poder') e.poder();
  }
  e.defende = ia.faz === 'defende' && !e.ocupado;
  const lado = V(-d.z, 0, d.x).multiplyScalar(ia.lado);
  if (ia.faz === 'chega' && L > 2.1) e.mov.copy(d).multiplyScalar(L > 5 ? 0.85 : 0.5); else if (ia.faz === 'rodeia') e.mov.copy(lado).multiplyScalar(0.4).addScaledVector(d, L > 4 ? 0.2 : 0); else if (ia.faz === 'recua') e.mov.copy(d).multiplyScalar(-0.45);
  if (ia.faz === 'bate' && ia.n > 0 && (!e.ocupado || (/golpe/.test(e.acao || '') && !e.prox && e.b.tAcao > 0.2))) { e.atacar(); ia.n--; }
}

// ---------- partida ----------
let estado = 'menu', treino = false, round = 1, tempo = 99, relogio = 0, tremor = 0, parada = 0, combo = 0, tCombo = 0, lento = false, heroi, rival, fila = [];
const depois = (s, f) => fila.push({ s, f });
const avisa = (t, s = 1.1) => { const a = $('#aviso'); a.textContent = t; a.classList.add('on'); clearTimeout(avisa.t); avisa.t = setTimeout(() => a.classList.remove('on'), s * 1000); };
function modo(e) { estado = e; corpo.className = [corpo.classList.contains('toque') ? 'toque' : '', e === 'pausa' ? 'menu' : e].join(' '); if (e !== 'luta' && e !== 'intro' && document.pointerLockElement) document.exitPointerLock(); }
function pontos2() { [heroi, rival].forEach((l, i) => { $('#pts' + i).innerHTML = treino ? '' : [0, 1].map((k) => `<i class="${l.pts > k ? 'v' : ''}"></i>`).join(''); }); }
function comecarRound() {
  fila = []; bolas.splice(0).forEach((b) => cena.remove(b.m)); heroi.nasce(1.2, -4.5, 0); rival.nasce(-1.2, 4.5, Math.PI); heroi.encara(99); rival.encara(99);
  tempo = 99; combo = 0; ia.t = 1; ia.faz = 'chega'; giro = heroi.dir; incl = 0.16; $('#faixa').textContent = treino ? 'TREINO' : 'ROUND ' + round; pontos2(); modo('intro');
  avisa(treino ? 'Treino livre' : 'Round ' + round, 1.2); depois(treino ? 0.6 : 1.4, () => { modo('luta'); som('gongo'); if (!treino) avisa('Lute!', 0.7); });
}
function fimRound() {
  const g = heroi.hp === rival.hp ? null : heroi.hp > rival.hp ? heroi : rival; modo('fim'); if (g) { g.pts++; g.defende = false; } som('gongo'); pontos2();
  avisa(!g ? 'Empate' : tempo <= 0 ? 'Tempo!' : 'K.O.!', 1.4); depois(0.8, () => g && !g.morto && g.b.fazer('vitoria'));
  depois(3.4, () => { if (g?.pts >= 2) { avisa(g === heroi ? 'Vitória!' : 'Derrota', 2); depois(2.4, () => { heroi.pts = rival.pts = 0; round = 1; abrirMenu(g === heroi ? 'Você venceu! Quer lutar de novo?' : 'Não foi desta vez. Tente de novo.'); }); } else { round++; comecarRound(); } });
}
function iniciar(t) {
  try { audio ??= new (window.AudioContext || window.webkitAudioContext)(); audio.resume(); } catch { audio = null; }
  if (corpo.classList.contains('toque')) { try { document.documentElement.requestFullscreen?.()?.then(() => screen.orientation?.lock?.('landscape')).catch(() => {}); } catch { /* sem tela cheia */ } }
  treino = t; round = 1; heroi.pts = rival.pts = 0; rival.b.raiz.visible = true; comecarRound();
}
function abrirMenu(txt) { modo('menu'); $('#sub').textContent = txt; $('#lutar').textContent = 'Lutar'; rodaMenu = 0; heroi.nasce(0, 0, 0); heroi.b.fazer('pose'); rival.nasce(-3, 9, 0); }
function pausar() { modo('pausa'); $('#sub').textContent = 'Jogo pausado.'; $('#lutar').textContent = 'Continuar'; }
function continuar() { modo('luta'); }
$('#lutar').onclick = () => (estado === 'pausa' ? continuar() : iniciar(false));
$('#treino').onclick = () => iniciar(true); $('#pausa').onclick = () => jogando() && pausar();
$('#lento').onchange = (e) => { lento = e.target.checked; };
let volta = 'menu';
$('#visual').onclick = () => { volta = estado; rodaMenu = 0; modo('visual'); desenhaRoupas(); };
$('#pronto').onclick = () => { modo(volta); };

// ---------- guarda-roupa ----------
const SLOTS = { cabelo: 'Cabelo', elmo: 'Elmo', peito: 'Peito', ombros: 'Ombros', capa: 'Capa', bracos: 'Braços', cintura: 'Cintura', pernas: 'Pernas', pes: 'Pés', arma: 'Arma', pele: 'Pele', metal: 'Metais' };
const CORPOS = { blocos: 'Blocos', low: 'Low poly', original: 'Original' };
const PALETA = ['#3f5796', '#7a2028', '#4f7a4a', '#d8a94a', '#6b4226', '#2c2a33', '#d9d4c8', '#7b4fa3', '#2f8f8c', '#d8743a'];
const PELES = ['#f0cba8', '#e0b08a', '#c98f68', '#9a6543', '#6b4229', '#3f2a20', '#cccccc', '#7fa37a'];
const METAIS = ['#d8a94a', '#c9d0d8', '#b0703c', '#a63232', '#3a3a44'];
let aba = 'peito', catalogo;
function botao(txt, on, f, cor) { const b = document.createElement('button'); b.setAttribute('aria-pressed', on); if (cor) { b.style.background = cor; b.setAttribute('aria-label', 'Cor ' + cor); } else b.textContent = txt; b.onclick = () => { f(); heroi.b.vestir(visual); try { localStorage.setItem(CHAVE, JSON.stringify(visual)); } catch { /* ok */ } desenhaRoupas(); }; return b; }
function desenhaRoupas() {
  const rola = ['#conjuntos', '#abas'].map((q) => [$(q), $(q).scrollLeft]);
  const simples = aba === 'pele' || aba === 'metal', v = visual[aba], atual = simples ? v : v.cor;
  $('#corpos').replaceChildren(...Object.entries(CORPOS).map(([id, n]) => botao(n, id === tipoCorpo, () => { if (id !== tipoCorpo) trocarCorpo(id); })));
  $('#conjuntos').replaceChildren(...Object.entries(CONJUNTOS).map(([n, c]) => botao(n, JSON.stringify(c) === JSON.stringify(visual), () => { visual = copia(c); })));
  $('#abas').replaceChildren(...Object.entries(SLOTS).map(([id, n]) => botao(n, id === aba, () => { aba = id; })));
  $('#opcoes').replaceChildren(...(simples ? [] : [{ opcao: null, rotulo: 'Nada' }, ...catalogo[aba]].map((o) => botao(o.rotulo, v.op === o.opcao, () => { v.op = o.opcao; }))));
  const muda = (c) => { if (simples) visual[aba] = c; else v.cor = c; };
  const cores = (aba === 'pele' ? PELES : aba === 'metal' ? METAIS : PALETA).map((c) => botao('', c === atual, () => muda(c), c));
  const l = document.createElement('label'), i = document.createElement('input'); i.type = 'color'; i.id = 'cor-livre'; i.value = atual || '#888888'; i.oninput = () => { muda(i.value); heroi.b.vestir(visual); }; i.onchange = () => { try { localStorage.setItem(CHAVE, JSON.stringify(visual)); } catch { /* ok */ } desenhaRoupas(); }; l.append(i, 'Outra cor');
  $('#cores').replaceChildren(...(simples || v.op ? [...cores, l] : []));
  rola.forEach(([e, x]) => { e.scrollLeft = x; });
}

// ---------- câmera ----------
let desvia = 0; const posCam = V(0, 2, 8), olho = V(0, 1.4, 0);
function filmar(dt) {
  const retrato = camera.aspect < 1; let p, o, k = 9, desvio = [0, 0];
  if (corpo.classList.contains('menu') && estado !== 'pausa' || estado === 'visual') {
    const d = retrato ? 7.6 : 5.6, a = heroi.dir - rodaMenu + (estado === 'menu' ? 0.35 : 0.15); p = heroi.p.clone().add(V(Math.sin(a) * d, 1.9, Math.cos(a) * d)); o = heroi.p.clone().add(V(0, 1.3, 0)); k = 6;
    desvio = retrato ? [0, estado === 'menu' ? 0.2 : 0.23] : [estado === 'menu' ? -0.2 : Math.min(0.25, 200 / innerWidth), 0];
  } else {
    const r = rival, trava = mira && !r.fora;
    if (trava && !r.morto) giro += difAng(Math.atan2(r.p.x - heroi.p.x, r.p.z - heroi.p.z), giro) * amort(5, dt);
    else if (tecla.has('ArrowLeft') || tecla.has('ArrowRight')) giro += (tecla.has('ArrowLeft') ? 1 : -1) * dt * 2.4;
    desvia += ((trava && !r.morto ? (retrato ? 0.1 : 0.2) : 0) - desvia) * amort(4, dt);
    const f = dirDe(giro + desvia), dir = V(-f.z, 0, f.x), D = retrato ? 7 : 4.9;
    o = heroi.p.clone().add(V(0, 1.75 - heroi.p.y * 0.4, 0)).addScaledVector(dir, retrato ? 0.45 : 1.45); p = o.clone().addScaledVector(f, -D * Math.cos(incl)); p.y += D * Math.sin(incl) + 0.35; p.y = Math.max(0.3, p.y); o.addScaledVector(f, 3);
    const q = Math.hypot(p.x, p.z); if (q > RAIO + 1.2) { p.x *= (RAIO + 1.2) / q; p.z *= (RAIO + 1.2) / q; }
  }
  posCam.lerp(p, amort(k, dt)); olho.lerp(o, amort(k + 3, dt)); camera.position.copy(posCam);
  if (tremor > 0.001) { camera.position.add(V(Math.random() - 0.5, Math.random() - 0.5, 0).multiplyScalar(tremor)); tremor *= Math.exp(-9 * dt); }
  camera.fov = retrato ? 58 : 50; camera.setViewOffset(innerWidth, innerHeight, desvio[0] * innerWidth, desvio[1] * innerHeight, innerWidth, innerHeight); camera.lookAt(olho);
}

// ---------- laço ----------
const barra = (id, x) => { $(id).style.transform = `scaleX(${limita(x / 100, 0, 1)})`; };
function passo(dt) {
  if (estado !== 'pausa') {
    for (const f of fila.splice(0)) { f.s -= dt; if (f.s <= 0) f.f(); else fila.push(f); }
    heroi.mov.copy(jogando() ? direcao() : V()); heroi.foco = mira && jogando(); heroi.defende = jogando() && !heroi.ocupado && heroi.noChao && (defBotao || tecla.has('KeyK'));
    if (treino) { rival.mov.set(0, 0, 0); rival.foco = true; if (rival.eras < -1.5) rival.hp = Math.min(100, rival.hp + 40 * dt); if (rival.hp < 25) rival.hp = 25; heroi.pw = Math.min(100, heroi.pw + 12 * dt); heroi.st = Math.min(100, heroi.st + 14 * dt); } else pensar(dt);
    heroi.passo(dt); if (rival.b.raiz.visible) rival.passo(dt);
    const d = rival.p.clone().sub(heroi.p); d.y = 0; const L = d.length() || 1; if (L < 1.05 && Math.abs(rival.p.y - heroi.p.y) < 1.8 && !rival.morto && !heroi.morto) { d.multiplyScalar((1.05 - L) / L / 2); rival.p.add(d); heroi.p.sub(d); }
    poderes(dt); particulas(dt);
    if (estado === 'luta' && !treino) { tempo -= dt; if (heroi.morto || rival.morto || tempo <= 0) fimRound(); }
    tCombo -= dt; if (tCombo <= 0) { combo = 0; $('#combo').style.opacity = 0; }
  }
}
let antes = performance.now();
function quadro(agora) {
  requestAnimationFrame(quadro);
  let dt = Math.min(0.05, (agora - antes) / 1000); antes = agora; relogio += dt;
  let ds = lento && !/menu|visual/.test(estado) ? dt * 0.25 : dt; if (parada > 0) { parada -= dt; ds *= 0.08; }
  if (!window.__arena.congela) passo(ds); filmar(dt); luzes(relogio, heroi.p); render.render(cena, camera);
  [heroi, rival].forEach((l, i) => { barra('#hp' + i, l.hp); barra('#st' + i, l.st); barra('#pw' + i, l.pw); });
  const t = treino ? '∞' : String(Math.max(0, Math.ceil(tempo))); if ($('#relogio').textContent !== t) $('#relogio').textContent = t;
}
addEventListener('visibilitychange', () => { if (document.hidden && estado === 'luta') pausar(); });

const abre = (b) => carregarModelo(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength));
[modelos.blocos, modelos.low, modelos.original] = await Promise.all([abre(glbBlocos), abre(glbLow), abre(glb)]);
const modelo = modelos[tipoCorpo]; catalogo = modelo.catalogo;
heroi = new Lutador(modelo, visual, '#dbe9ff'); rival = new Lutador(modelo, copia(CONJUNTOS['Cavaleiro sombrio']), '#ff7a6a');
heroi.rival = rival; rival.rival = heroi;
heroi.aoAcertar = () => { combo++; tCombo = 1.6; if (combo > 1) { $('#combo').textContent = combo + ' acertos'; $('#combo').style.opacity = 1; } };
abrirMenu('Teste o personagem em uma luta melhor de três ou treine contra um alvo que não revida.');
requestAnimationFrame(quadro);
window.__arena = { heroi, rival, passo, get estado() { return estado; } }; // usado nos testes

// O Gato de Brasa na arena: o que ele faz enquanto o Espantalho luta. Anda ao lado do dono, senta quando ele para, se esfrega quando ele tem um instante e avança no rival quando o dono abre a brecha.
// As cenas de carinho são pedidas pela ação do dono: `gato: [[começo, fim, 'ombro' | 'colo' | 'perna'], …]`, em segundos. No ombro e no braço ele vai preso aos ossos do dono; se um golpe corta a cena, salta para o chão.
// O corpo e os gestos dele estão em gato.js; quanto cada avanço fere, em naturezas.js (`gato`).
import * as T from 'three';
import { Gato } from './gato.js';

const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), limita = T.MathUtils.clamp, dirDe = (a) => V(Math.sin(a), 0, Math.cos(a)), a = V(), c = V();
/** Lugar dele a partir do dono: para o lado esquerdo e para trás, em metros. */
const LUGAR = [1.02, -0.5], PERTO = 0.42, AFAGO = [0.62, 0.5, -1.9]; // e o lugar debaixo da mão que faz carinho: para a esquerda, para a frente e quanto ele vira

/** O instante em que a ação está, já contando o laço. */
const instante = (b) => { const l = b.acao?.laco; return l && b.tAcao > l[1] ? l[0] + (b.tAcao - l[0]) % (l[1] - l[0]) : b.tAcao; }, suave = (x) => { x = limita(x, 0, 1); return x * x * (3 - 2 * x); }, difAng = (x) => Math.atan2(Math.sin(x), Math.cos(x));
/** De onde ele salta para cada lugar, a partir do dono: [para a esquerda, para a frente], em metros. E para onde desce. */
const PULO = { colo: [0.2, 1.02], ombro: [-0.78, 0.66] }, DESCE = { colo: [0.75, 0.75], braco: [-0.9, 0.6], ombro: [-1.05, 0.3] };

export class Companheiro extends Gato {
  constructor(modelo, dono, { fx, som }) { super(modelo, dono); Object.assign(this, { fx, som, modo: 'segue', espera: 0, tIdeia: 2, tBrasa: 0, mira: V(), lado: 1 }); }
  /** Volta ao lado do dono, de uma vez. */
  junto(l) { const f = dirDe(l.dir); this.modo = 'segue'; this.gesto = null; this.lado = 1; this.poe(l.p.x + f.z * LUGAR[0] + f.x * LUGAR[1], l.p.z - f.x * LUGAR[0] + f.z * LUGAR[1], l.dir); this.empe = false; this.forca = 0; this.espera = 1.5; this.chamaDe = 1; this.cena = null; this.solta(); }
  /** Avança no rival: corre, salta na altura do peito e volta. `bate(ponto, dir)` diz se pegou. */
  avanca(r, bate) { if (this.modo !== 'segue' || this.cena) return false; this.modo = 'avanca'; this.preso = 0; this.alvoR = r; this.bate = bate; this.som('gatoBufa', { p: this.pos }); return true; }
  /** Colheita: corre num arco à frente do dono, de um lado ao outro. `varre(ponto, k)` a cada passo; `fim` quando termina. */
  colhe(l, raio, dura, varre, fim) { const f = l.dir; this.modo = 'colhe'; this.solta(); this.gesto = null; this.alvo = this.salto = null; this.arco = { c: l.p.clone().setY(0), f, raio, dura, t: 0, varre, fim, de: this.pos.clone() }; this.som('gatoMia', { p: this.pos }); }
  /** Fim do Laço do Corvo: corre até quem está caído e cai com as quatro patas no peito dele, exatamente em `hora` segundos. `alvo()` dá o peito. */
  pisoteia(l, alvo, hora) { this.solta(); this.modo = 'pisa'; this.gesto = this.alvo = this.salto = null; this.pisao = { alvo, hora, t: 0 }; this.empe = false; this.som('gatoMia', { p: this.pos }); }
  passoPisa(h, l) {
    const P = this.pisao, p = P.alvo(), falta = P.hora - P.t; P.t += h; this.olho = null; if (l.tDano > 0 || l.voa || l.morto) { this.modo = 'segue'; this.pisao = null; return; }
    if (P.t >= P.hora) { // em cima dele: patas no peito, dorso arrepiado, e só então salta de volta
      if (!P.bateu) { P.bateu = true; this.salto = null; this.pos.set(p.x, p.y, p.z); this.faz('arrepia', 0.5); this.som('gatoBufa', { p: this.pos }); this.fx.patada?.(p.clone(), a.set(0, -1, 0)); }
      if (P.t < P.hora + 0.3) { this.pos.lerp(p, 0.5); this.corre = 0; return; } const f = dirDe(l.dir), q = this.chao(l, f, LUGAR, V()); this.pisao = null; this.gesto = null; this.modo = 'segue'; this.pula(q.x, q.z, { alto: 0.7, ate: 0, dur: 0.46, agacha: 0.04 }); return;
    }
    if (this.salto) { this.salto.x = p.x; this.salto.z = p.z; this.salto.ate = p.y; return; }
    const d = Math.hypot(p.x - this.pos.x, p.z - this.pos.z); if (falta <= 0.36) { this.alvo = null; this.pula(p.x, p.z, { alto: 0.95, ate: p.y, dur: Math.max(0.1, falta - 0.04), agacha: 0.04 }); return; }
    if (d > 1.15) this.ir(p.x, p.z, limita((d - 1.1) / Math.max(0.1, falta - 0.36) * 1.2, 2, 9), { perto: 1.1 }); else { if (this.alvo) this.para(Math.atan2(p.x - this.pos.x, p.z - this.pos.z)); this.virar = Math.atan2(p.x - this.pos.x, p.z - this.pos.z); }
  }
  get livre() { return this.modo === 'segue' && !this.cena && !this.em; }

  /** `l`: o lutador; `jogo.vitrine`: no menu, sozinho com ele. */
  passo(dt, l) {
    const b = l.b, r = l.rival, h = Math.min(dt, 0.05); this.raiz.visible = !!this.sozinho || b.raiz.visible || (!l.morto && (l.tDash > 0 || l.sumiu > 0)); if (!this.raiz.visible) { if (this.modo !== 'segue') this.modo = 'segue'; return; }
    if (this.sozinho) return this.vitrine(l, dt, h);
    const luta = r && !r.fora && r.b.raiz.visible && l.foco, f = dirDe(l.dir); this.espera = Math.max(0, this.espera - h);
    const quer = luta ? limita((r.pavor || 0) / 5, 0, 1) : 0; this.forca = (this.forca || 0) + ((this.cena?.forca ?? quer) - (this.forca || 0)) * Math.min(1, h * 4);
    if (l.b.estopa) l.b.estopa.querAba = this.em === 'ombro' ? 0.62 : 0;
    if (!this.em && (this.inclina[0] || this.inclina[1])) this.inclina = this.inclina.map((x) => (Math.abs(x) < 0.004 ? 0 : x * Math.exp(-12 * h)));
    if (this.cena) { if (this.em) this.solta(); this.cena.passo?.(this, h); this.vive(dt); this.brasas(h); return; }
    if (this.modo === 'avanca') this.passoAvanca(h, l, f); else if (this.modo === 'colhe') this.passoColhe(h, l); else if (this.modo === 'pisa') this.passoPisa(h, l); else if (l.morto) { if (this.em) this.desce(l, f); else { if (this.posa && !this.salto) this.solta(); this.vela(l); } } else this.segue(h, l, f, luta);
    this.vive(dt); this.brasas(h);
  }
  /** No guarda-roupa, sem o dono: no lugar dele, sentado ou de pé (`sozinho` = 'senta' | 'empe'). */
  vitrine(l, dt, h) {
    if (this.em || this.posa || this.alvo || this.salto || this.modo !== 'segue' || Math.hypot(this.pos.x - l.p.x, this.pos.z - l.p.z) > 0.01) { this.solta(); this.modo = 'segue'; this.gesto = null; this.poe(l.p.x, l.p.z, l.dir); }
    this.dir = l.dir; this.virar = null; this.olho = null; this.forca = 0; this.empe = this.sozinho === 'empe'; this.tIdeia -= h; if (this.tIdeia <= 0 && !this.gesto && !this.empe) { this.tIdeia = 5 + Math.random() * 4; this.faz(['lambe', 'boceja', 'mia'][Math.floor(Math.random() * 3)]); }
    this.vive(dt); this.brasas(h);
  }
  segue(h, l, f, luta) {
    const v = Math.hypot(l.v.x, l.v.z), r = l.rival; if (luta) { const d = r.p.clone().sub(l.p), g = d.x * f.z - d.z * f.x; void g; } // fica sempre atrás do dono, nunca entre os dois
    const C = this.pedida(l); if (C) return this[C[0]](h, l, f, C[1]); if (this.em) return this.desce(l, f); if (this.posa) { this.posa = null; this.corre = 0; this.roca = this.testa = 0; } this.volta = null;
    const L = this.lado; this.mira.set(l.p.x + (f.z * LUGAR[0] * L + f.x * (LUGAR[1] - (luta ? 0.35 : 0))), 0, l.p.z + (-f.x * LUGAR[0] * L + f.z * (LUGAR[1] - (luta ? 0.35 : 0))));
    const A = l.b.acao?.afaga, tA = instante(l.b); if (A && tA > A[0] - 0.7 && tA < A[1]) return this.noColo(l, f, tA - A[0]); this.noAfago = false;
    const R = l.chegada ? 30 : 13.5, m = Math.hypot(this.mira.x, this.mira.z); if (m > R) this.mira.multiplyScalar(R / m); const d = a.copy(this.mira).sub(this.pos).setY(0).length(); this.olho = luta ? this.olhaPara ??= () => l.rival.b.osso('Spine2', V()) : this.olhaDono ??= () => l.b.osso('Head', V()); if (luta) this.olhaDono = null; else this.olhaPara = null;
    if (this.salto) return; if (d > 7) return this.junto(l);
    if (d > (this.alvo ? 0.12 : PERTO + (v > 0.4 ? 0 : 0.28))) { const vel = limita(Math.max(v * 1.08, 0.7) + d * 1.5, 0.9, 7.4); if (this.alvo) Object.assign(this.alvo, { x: this.mira.x, z: this.mira.z, v: vel, dir: l.dir }); else this.ir(this.mira.x, this.mira.z, vel, { dir: l.dir, perto: 0.1 }); this.tIdeia = Math.max(this.tIdeia, 1.6); return; }
    if (this.alvo) this.para(l.dir); else if (this.virar == null && Math.abs(Math.atan2(Math.sin(l.dir - this.dir), Math.cos(l.dir - this.dir))) > 0.5) this.virar = l.dir;
    this.empe = luta && l.acao && !/^(pose|gesto)/.test(l.acao); this.tIdeia -= h;
    if (l.tDano > 0 || l.tonto > 0 || l.voa) { if (!this.assustou) { this.assustou = true; if (Math.random() < 0.5) { this.faz('arrepia', 1.2); this.som('gatoBufa', { p: this.pos }); } } } else this.assustou = false;
    if (this.tIdeia <= 0 && !this.gesto && !this.vel) { this.tIdeia = (luta ? 5 : 3.4) + Math.random() * 4; const l_ = luta ? ['mia', 'coca'] : ['lambe', 'ronrona', 'mia', 'boceja', 'coca']; const n = l_[Math.floor(Math.random() * l_.length)]; this.faz(n); if (n === 'mia') this.som('gatoMia', { p: this.pos }); else if (n === 'ronrona') this.som('gatoRonrona', { p: this.pos }); }
  }
  /** O dono estendeu a mão: ele vem até ela, vira para o dono e esfrega a cabeça na palma. */
  noColo(l, f, t) {
    this.mira.set(l.p.x + f.z * AFAGO[0] + f.x * AFAGO[1], 0, l.p.z - f.x * AFAGO[0] + f.z * AFAGO[1]); const d = a.copy(this.mira).sub(this.pos).setY(0).length(), vira = l.dir + AFAGO[2]; this.olho = this.olhaDono ??= () => l.b.osso('Head', V()); this.empe = false; if (this.salto) return;
    if (!this.noAfago && d > 0.1) { const vel = limita(d * 3.2, 0.9, 5); if (this.alvo) Object.assign(this.alvo, { x: this.mira.x, z: this.mira.z, v: vel, dir: vira }); else this.ir(this.mira.x, this.mira.z, vel, { dir: vira, perto: 0.06 }); return; }
    if (this.alvo) this.para(vira); this.noAfago = true; if (t > 0 && !this.gesto && !this.vel) { this.faz('ronrona'); this.som('gatoRonrona', { p: this.pos }); } this.tIdeia = 2;
  }
  // ---------- no corpo do dono ----------
  /** A cena que a ação do dono pede agora: [nome, segundos desde o começo dela]. */
  pedida(l) { const b = l.b, a = b.acao; if (!a?.gato || b.saindo) return null; const t = instante(b), g = a.gato.find(([de, ate]) => t > de && t < ate); return g ? [g[2], t - g[0]] : null; }
  solta() { this.em = this.posa = this.volta = null; this.inclina = [0, 0]; this.corre = this.roca = this.testa = 0; }
  /** Um lugar no chão em volta do dono: `x` para a esquerda dele, `z` para a frente. */
  chao(l, f, [x, z], o) { return o.set(l.p.x + f.z * x + f.x * z, 0, l.p.z - f.x * x + f.z * z); }
  /** Onde ele se apoia no corpo do dono, para que lado fica virado e quanto se inclina. */
  apoio(l, onde) {
    const b = l.b, f = b.raiz.rotation.y;
    if (onde === 'ombro') { const o = b.osso('RightArm', V()); return { p: o.add(V(Math.sin(f) * 0.03 - Math.cos(f) * 0.02, 0.045, Math.cos(f) * 0.03 + Math.sin(f) * 0.02)), dir: f + 0.16, x: 0.06, z: 0 }; }
    const s = onde === 'colo' ? 'Left' : 'Right', c = b.osso(s + 'ForeArm', V()), m = b.osso(s + 'Hand', V()), d = m.clone().sub(c), n = Math.hypot(d.x, d.z), colo = onde === 'colo';
    const rumo = Math.atan2(d.x, d.z);
    return { p: c.lerp(m, colo ? 0.5 : 0.62).add(V(Math.sin(f) * (colo ? 0.05 : 0), colo ? 0.055 : 0.06, Math.cos(f) * (colo ? 0.05 : 0))), dir: colo ? rumo + difAng(f - 1.15 - rumo) * 0.7 : rumo, x: colo ? 0 : -limita(Math.atan2(d.y, n), -0.4, 0.4), z: 0 };
  }
  /** Salta para um lugar do corpo, que se mexe: a chegada acompanha o osso. */
  sobe(l, onde, dur, agacha) {
    const A = this.apoio(l, onde); this.vaiPara = onde; this.pula(A.p.x, A.p.z, { ate: A.p.y, alto: Math.max(0, A.p.y - this.pos.y) + (onde === 'ombro' ? 0.1 : 0.16), dur, agacha, ao: () => { this.em = onde; this.vaiPara = null; this.tEm = 0; this.deEm = { p: this.pos.clone(), dir: this.dir, x: this.inclina[0], z: this.inclina[1] }; this.virar = null; } }); this.em = null;
  }
  /** No ar, a caminho do corpo do dono; ou já nele, preso ao osso. Devolve o lugar em que está. */
  segura(l, h) {
    if (this.salto) { if (this.vaiPara) { const A = this.apoio(l, this.vaiPara), S = this.salto; S.x = A.p.x; S.z = A.p.z; S.ate = A.p.y; if (S.t > S.dur * 0.45) { this.virar = A.dir; this.posa = this.vaiPara === 'colo' ? 'colo' : 'ombro'; } } return 'ar'; }
    if (!this.em) return null; const A = this.apoio(l, this.em), D = this.deEm; this.tEm += h; const k = suave(this.tEm / 0.34); this.pos.lerpVectors(D.p, A.p, k); this.dir = D.dir + difAng(A.dir - D.dir) * k; this.inclina = [D.x + (A.x - D.x) * k, D.z + (A.z - D.z) * k]; this.virar = null; this.vel = 0; return this.em;
  }
  /** Vai até o ponto de onde salta, sem passar por dentro do dono. Devolve true quando chegou. */
  posta(l, f, onde, t, hora) {
    const alvo = this.chao(l, f, PULO[onde], this.mira), d0 = a.copy(this.pos).sub(l.p), x = d0.x * f.z - d0.z * f.x, z = d0.x * f.x + d0.z * f.z; let u = alvo; if (z < 0.5 && Math.sign(x) !== Math.sign(PULO[onde][0])) u = this.chao(l, f, [Math.sign(x) * 0.85, 0.95], c); else if (z < 0.3 && onde === 'colo') u = this.chao(l, f, [Math.max(0.8, x), 0.7], c);
    const d = Math.hypot(u.x - this.pos.x, u.z - this.pos.z), falta = Math.hypot(alvo.x - this.pos.x, alvo.z - this.pos.z), v = limita(falta / Math.max(0.12, hora - t) * 1.25, 1.2, 6), vira = Math.atan2(l.p.x - alvo.x, l.p.z - alvo.z); if (falta < 0.16) { if (this.alvo) this.para(vira); return t >= hora; }
    if (this.alvo) Object.assign(this.alvo, { x: u.x, z: u.z, v, dir: vira }); else if (d > 0.02) this.ir(u.x, u.z, v, { dir: vira, perto: 0.05 }); return false;
  }
  /** Colo: o dono abre os braços, ele salta, se aninha no braço esquerdo e encara o rival enquanto ganha carinho na bochecha. */
  colo(h, l, f, t) {
    this.empe = true; this.tIdeia = 2.5; const r = l.rival, luta = r && !r.fora && r.b.raiz.visible, onde = this.segura(l, h); this.olho = onde !== 'colo' ? this.olhaDono ??= () => l.b.osso('Head', V()) : luta ? () => r.b.osso('Head', V()) : () => l.b.osso('Head', V()).add(dirDe(l.b.raiz.rotation.y).multiplyScalar(6)).setY(l.p.y + 1.7);
    if (onde === 'ar') return; if (onde === 'colo') { this.posa = 'colo'; this.mimo = suave((this.tEm - 0.4) / 0.5); if (this.tEm > 0.5 && !this.ronca) { this.ronca = true; this.som('gatoRonrona', { p: this.pos }); } return; }
    this.ronca = false; if (this.posta(l, f, 'colo', t, 0.85)) { this.som('gatoMia', { p: this.pos }); this.sobe(l, 'colo', 0.4, 0.14); }
  }
  /** Ombro: sobe pelo antebraço direito e esfrega o rosto na bochecha dele. */
  ombro(h, l, f, t) {
    this.empe = true; this.tIdeia = 2.5; const onde = this.segura(l, h); this.olho = onde === 'ombro' ? null : this.olhaDono ??= () => l.b.osso('Head', V()); if (onde === 'ar') return;
    if (onde === 'ombro') { this.posa = 'ombro'; if (this.tEm > 0.3 && !this.ronca) { this.ronca = true; this.som('gatoRonrona', { p: this.pos }); } return; }
    if (onde === 'braco') { if (this.tEm > 0.16) this.sobe(l, 'ombro', 0.3, 0.1); return; }
    this.ronca = false; if (this.posta(l, f, 'ombro', t, 0.85)) { this.som('gatoMia', { p: this.pos }); this.sobe(l, 'braco', 0.32, 0.12); }
  }
  /** Perna: dá a volta no dono, sempre com ele do lado esquerdo, e encosta o corpo inteiro em cada perna por que passa. */
  perna(h, l, f, t) {
    this.tIdeia = 2.5; this.olho = null; if (this.em || this.salto) { if (this.em) this.desce(l, f); return; }
    const b = l.b, e = b.osso('LeftLeg', V()).lerp(b.osso('LeftFoot', V()), 0.6).sub(l.p), d = b.osso('RightLeg', V()).lerp(b.osso('RightFoot', V()), 0.6).sub(l.p), lx = (v) => v.x * f.z - v.z * f.x, lz = (v) => v.x * f.x + v.z * f.z, cx = (lx(e) + lx(d)) / 2, A = Math.max(0.3, Math.abs(lx(e) - lx(d)) / 2 + 0.235), B = 0.62, cz = (lz(e) + lz(d)) / 2 - 0.16, em = (g) => this.chao(l, f, [cx + A * Math.cos(g), cz + B * Math.sin(g)], c);
    if (!this.volta) { em(1.15); const n = Math.hypot(c.x - this.pos.x, c.z - this.pos.z); if (n < 0.12 || (t > 2 && n < 0.5)) { this.volta = { g: 1.15, v: Math.max(0.4, this.vel) }; this.alvo = null; this.som('gatoRonrona', { p: this.pos }); } else { const v = limita(n * 2.6, 0.8, 4); if (this.alvo) Object.assign(this.alvo, { x: c.x, z: c.z, v, dir: null }); else this.ir(c.x, c.z, v, { perto: 0.05 }); return; } }
    const W = this.volta, q = Math.abs(Math.cos(W.g)), roca = suave((q - 0.45) / 0.4), quer = 1.02 - 0.42 * roca; W.v += (quer - W.v) * Math.min(1, h * 6); W.g -= W.v * h / Math.hypot(A * Math.sin(W.g), B * Math.cos(W.g)); const g = W.g, p = em(g), x = A * Math.sin(g), z = -B * Math.cos(g);
    this.pos.x += (p.x - this.pos.x) * Math.min(1, h * 16); this.pos.z += (p.z - this.pos.z) * Math.min(1, h * 16); this.dir += difAng(Math.atan2(f.z * x + f.x * z, -f.x * x + f.z * z) - this.dir) * Math.min(1, h * 12); this.corre = W.v; this.alvo = null; this.posa = 'perna'; this.ladoPerna = 1; this.roca = roca;
    this.testa += (suave((Math.abs(Math.cos(g + 0.55)) - 0.8) / 0.2) - (this.testa ||= 0)) * Math.min(1, h * 9); // a cabeça chega à perna antes do corpo
  }
  /** Sai do corpo do dono: salta para o chão, ao lado dele. Se foi uma pancada que o tirou dali, cai arrepiado. */
  desce(l, f) {
    if (this.salto && !this.vaiPara) return; const de = this.em || 'colo', susto = l.tDano > 0 || l.tonto > 0 || l.voa || l.morto, q = this.chao(l, f, DESCE[de], V()); this.posa = null; this.em = this.vaiPara = null; this.lado = de === 'colo' ? 1 : -1; if (susto) this.som('gatoBufa', { p: this.pos });
    this.pula(q.x, q.z, { ate: 0, alto: susto ? 0.4 : 0.14, dur: susto ? 0.38 : 0.44, agacha: susto ? 0.01 : 0.1, ao: () => { if (susto) this.faz('arrepia', 1.3); } });
  }
  /** O dono caiu: corre até ele e empurra a cabeça no ombro dele. */
  vela(l) {
    const p = l.b.osso('LeftArm', c).setY(0), d = a.copy(p).sub(this.pos).setY(0).length(); this.olho = this.olhaCaido ??= () => l.b.osso('Head', V()); if (d > 0.85) { if (this.alvo) Object.assign(this.alvo, { x: p.x, z: p.z }); else this.ir(p.x, p.z, 4.4, { perto: 0.72 }); return; }
    if (this.alvo) this.para(Math.atan2(p.x - this.pos.x, p.z - this.pos.z)); if (!this.gesto && !this.vel) { this.faz(Math.random() < 0.7 ? 'ronrona' : 'mia'); this.som('gatoMia', { p: this.pos }); }
  }
  passoAvanca(h, l, f) {
    const r = this.alvoR, d = a.copy(r.p).sub(this.pos).setY(0), L = d.length(); this.preso += h; if (this.volta_) { if (!this.salto) { this.volta_ = false; this.modo = 'segue'; this.tIdeia = 2; } return; }
    if (r.morto || r.fora || this.preso > 1.7 || l.morto) { this.modo = 'segue'; return; } this.olho = this.olhaPara ??= () => r.b.osso('Spine2', V()); if (this.salto) return;
    if (L > 1.75 + r.nat.raio * 0.4) { this.ir(r.p.x, r.p.z, 8.2, { perto: 0.1 }); return; }
    // salta no peito dele, bate e quica de volta para o lado do dono
    d.normalize(); const k = r.nat.raio * 0.62, x = r.p.x - d.x * k, z = r.p.z - d.z * k, y = r.p.y + 0.86; this.som('gatoBufa', { p: this.pos });
    this.pula(x, z, { alto: 1.02, ate: y, dur: 0.26, agacha: 0.07, ao: () => { const p = this.pos.clone().add(V(0, 0.42, 0)); this.fx.patada?.(p, d); const ok = this.bate?.(p, d); const g = dirDe(l.dir), lado = this.lado; const q = l.p.clone().addScaledVector(g, -0.2).add(V(g.z * 1.15 * lado, 0, -g.x * 1.15 * lado)), v = q.sub(this.pos).setY(0), n = Math.min(v.length(), 2.6); v.normalize(); this.volta_ = true; this.pula(this.pos.x + v.x * n, this.pos.z + v.z * n, { alto: 1.15, ate: 0, dur: 0.44, agacha: 0.02, ao: () => { this.volta_ = false; this.modo = 'segue'; } }); void ok; } });
  }
  passoColhe(h, l) {
    const A = this.arco; A.t += h; const pre = 0.16, k = limita((A.t - pre) / A.dura, 0, 1), s = this.lado, ang = A.f + s * (1.25 - 2.5 * (k * k * (3 - 2 * k))), alvo = c.copy(A.c).add(V(Math.sin(ang) * A.raio, 0, Math.cos(ang) * A.raio)), w = limita(A.t / pre, 0, 1); a.lerpVectors(A.de, alvo, w); const dx = a.x - this.pos.x, dz = a.z - this.pos.z, v = Math.hypot(dx, dz) / Math.max(h, 1e-3);
    this.alvo = null; if (Math.hypot(dx, dz) > 1e-4) { const g = Math.atan2(dx, dz); this.dir += Math.atan2(Math.sin(g - this.dir), Math.cos(g - this.dir)) * Math.min(1, h * 26); } this.pos.set(a.x, 0.16 * Math.abs(Math.sin(A.t * 11)) * (k > 0 && k < 1 ? 1 : 0), a.z); this.corre = Math.min(9, v); if (A.t > pre) A.varre?.(this.pos.clone(), k); if (k >= 1 || l.morto) { this.pos.y = 0; this.corre = 0; this.modo = 'segue'; this.lado = -s; this.arco = null; A.fim?.(); }
  }
  /** Faíscas que ele deixa: poucas quando anda, muitas no galope e com o Pavor alto. */
  brasas(h) { this.tBrasa -= h * (1 + 5 * limita(this.vel / 5, 0, 1) + 3 * (this.forca || 0)); if (this.tBrasa > 0) return; this.tBrasa = 0.34; this.fx.faguilha?.(this.onde(Math.random() < 0.5 ? 'Cauda6' : 'Lombo', V()), this.vel > 2.6 || this.modo !== 'segue' ? 2 : 1); }
}

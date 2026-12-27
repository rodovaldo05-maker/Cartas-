// O Gato de Brasa na arena: o que ele faz enquanto o Espantalho luta. Anda ao lado do dono, senta quando ele para, se esfrega quando ele tem um instante e avança no rival quando o dono abre a brecha.
// O corpo e os gestos dele estão em gato.js; quanto cada avanço fere, em naturezas.js (`gato`).
import * as T from 'three';
import { Gato } from './gato.js';

const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), limita = T.MathUtils.clamp, dirDe = (a) => V(Math.sin(a), 0, Math.cos(a)), a = V(), c = V();
/** Lugar dele a partir do dono: para o lado esquerdo e para trás, em metros. */
const LUGAR = [1.02, -0.5], PERTO = 0.42, AFAGO = [0.62, 0.5, -1.9]; // e o lugar debaixo da mão que faz carinho: para a esquerda, para a frente e quanto ele vira

export class Companheiro extends Gato {
  constructor(modelo, dono, { fx, som }) { super(modelo, dono); Object.assign(this, { fx, som, modo: 'segue', espera: 0, tIdeia: 2, tBrasa: 0, mira: V(), lado: 1 }); }
  /** Volta ao lado do dono, de uma vez. */
  junto(l) { const f = dirDe(l.dir); this.modo = 'segue'; this.gesto = null; this.lado = 1; this.poe(l.p.x + f.z * LUGAR[0] + f.x * LUGAR[1], l.p.z - f.x * LUGAR[0] + f.z * LUGAR[1], l.dir); this.empe = false; this.forca = 0; this.espera = 1.5; this.chamaDe = 1; this.cena = null; }
  /** Avança no rival: corre, salta na altura do peito e volta. `bate(ponto, dir)` diz se pegou. */
  avanca(r, bate) { if (this.modo !== 'segue' || this.cena) return false; this.modo = 'avanca'; this.preso = 0; this.alvoR = r; this.bate = bate; this.som('gatoBufa', { p: this.pos }); return true; }
  /** Colheita: corre num arco à frente do dono, de um lado ao outro. `varre(ponto, k)` a cada passo; `fim` quando termina. */
  colhe(l, raio, dura, varre, fim) { const f = l.dir; this.modo = 'colhe'; this.gesto = null; this.alvo = this.salto = null; this.arco = { c: l.p.clone().setY(0), f, raio, dura, t: 0, varre, fim, de: this.pos.clone() }; this.som('gatoMia', { p: this.pos }); }
  get livre() { return this.modo === 'segue' && !this.cena; }

  /** `l`: o lutador; `jogo.vitrine`: no menu, sozinho com ele. */
  passo(dt, l) {
    const b = l.b, r = l.rival, h = Math.min(dt, 0.05); this.raiz.visible = b.raiz.visible || (!l.morto && (l.tDash > 0 || l.sumiu > 0)); if (!this.raiz.visible) { if (this.modo !== 'segue') this.modo = 'segue'; return; }
    const luta = r && !r.fora && r.b.raiz.visible && l.foco, f = dirDe(l.dir); this.espera = Math.max(0, this.espera - h);
    const quer = luta ? limita((r.pavor || 0) / 5, 0, 1) : 0; this.forca = (this.forca || 0) + ((this.cena?.forca ?? quer) - (this.forca || 0)) * Math.min(1, h * 4);
    if (this.cena) { this.cena.passo?.(this, h); this.vive(dt); this.brasas(h); return; }
    if (this.modo === 'avanca') this.passoAvanca(h, l, f); else if (this.modo === 'colhe') this.passoColhe(h, l); else if (l.morto) this.vela(l); else this.segue(h, l, f, luta);
    this.vive(dt); this.brasas(h);
  }
  segue(h, l, f, luta) {
    const v = Math.hypot(l.v.x, l.v.z), r = l.rival; if (luta) { const d = r.p.clone().sub(l.p), g = d.x * f.z - d.z * f.x; void g; } // fica sempre atrás do dono, nunca entre os dois
    const L = this.lado; this.mira.set(l.p.x + (f.z * LUGAR[0] * L + f.x * (LUGAR[1] - (luta ? 0.35 : 0))), 0, l.p.z + (-f.x * LUGAR[0] * L + f.z * (LUGAR[1] - (luta ? 0.35 : 0))));
    const A = l.b.acao?.afaga, tA = l.b.acao?.laco && l.b.tAcao > l.b.acao.laco[1] ? l.b.tAcao - Math.floor((l.b.tAcao - l.b.acao.laco[0]) / (l.b.acao.laco[1] - l.b.acao.laco[0])) * (l.b.acao.laco[1] - l.b.acao.laco[0]) : l.b.tAcao; if (A && tA > A[0] - 0.7 && tA < A[1]) return this.noColo(l, f, tA - A[0]); this.noAfago = false;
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

// As almas do Arauto das Sombras: vultos translúcidos com o corpo, a postura e os golpes da alma que os chamou.
// Cada vulto é um boneco inteiro (esqueleto, molas do pano, golpes) com a malha fundida numa só: três desenhos por alma. `Coro` cuida de todos os de um lutador; os números estão em ./naturezas.js (`convoca`).
import * as T from 'three';
import { Boneco } from './boneco.js';

const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), Q = 1 / 60, CIMA = V(0, 1, 0), limita = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), suave = (x) => { x = limita(x); return x * x * (3 - 2 * x); }, dirDe = (a) => V(Math.sin(a), 0, Math.cos(a)), dif = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));

/** O corpo e as roupas de cada alma numa malha só, no espaço da pose T. O olho em lua não entra: o vulto tem os dois olhos dele. */
function funde(malhas, i) {
  const P = [], N = [], S = [], I = [], W = [], v = V(), m3 = new T.Matrix3();
  for (const m of malhas) {
    let no = m; while (!no.userData.slot) no = no.parent; if (no.userData.slot === 'fendas' || (no.userData.alma ?? i) !== i) continue;
    const g = m.geometry, A = g.attributes, ix = g.index, n = ix ? ix.count : A.position.count; m3.getNormalMatrix(m.bindMatrix);
    for (let k = 0; k < n; k++) {
      const j = ix ? ix.getX(k) : k; v.fromBufferAttribute(A.position, j).applyMatrix4(m.bindMatrix); P.push(v.x, v.y, v.z); v.fromBufferAttribute(A.normal, j).applyMatrix3(m3).normalize(); N.push(v.x, v.y, v.z); v.fromBufferAttribute(A.suave || A.normal, j).applyMatrix3(m3).normalize(); S.push(v.x, v.y, v.z);
      I.push(A.skinIndex.getX(j), A.skinIndex.getY(j), A.skinIndex.getZ(j), A.skinIndex.getW(j)); W.push(A.skinWeight.getX(j), A.skinWeight.getY(j), A.skinWeight.getZ(j), A.skinWeight.getW(j));
    }
  }
  const g = new T.BufferGeometry(), f = (a, k) => new T.BufferAttribute(new Float32Array(a), k); g.setAttribute('position', f(P, 3)); g.setAttribute('normal', f(N, 3)); g.setAttribute('suave', f(S, 3)); g.setAttribute('skinIndex', new T.BufferAttribute(new Uint16Array(I), 4)); g.setAttribute('skinWeight', f(W, 4)); return g;
}
/** O que se desfaz: cacos de meio palmo somem de baixo para cima conforme `uSome` vai de 0 a 1. */
const DESFAZ = 'float cel=fract(sin(dot(floor(vB*13.),vec3(12.99,78.23,37.72)))*43758.55)*.55+clamp(vB.y/2.,0.,1.)*.45;if(cel<uSome*1.04-.02)discard;';
const poe = (s, u, larg) => {
  Object.assign(s.uniforms, u); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 suave;varying vec3 vS,vP,vB;').replace('#include <begin_vertex>', `vec3 transformed=position+suave*${larg};vB=position;`).replace('#include <beginnormal_vertex>', 'vec3 objectNormal=suave;').replace('#include <fog_vertex>', '#include <fog_vertex>\nvec3 oN=suave;\n#ifdef USE_SKINNING\noN=(skinMatrix*vec4(oN,0.)).xyz;\n#endif\nvS=normalize(normalMatrix*oN);vP=mvPosition.xyz;').replace('#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )', '#if 1');
  s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vS,vP,vB;uniform vec3 uEnergia;uniform float uSome,uAlfa,uClaro;').replace('void main() {', 'void main() {' + DESFAZ);
};
function materiais(u) {
  const fundo = new T.MeshBasicMaterial({ colorWrite: false, polygonOffset: true, polygonOffsetFactor: 1.5, polygonOffsetUnits: 4 }); fundo.onBeforeCompile = (s) => poe(s, u, '0.'); fundo.customProgramCacheKey = () => 'almaFundo';
  // o corpo: roxo fundo e translúcido por dentro, com três tons de face, e uma luz que sobe na beirada
  const corpo = new T.MeshBasicMaterial({ transparent: true, depthWrite: false, fog: false }); corpo.customProgramCacheKey = () => 'almaCorpo';
  corpo.onBeforeCompile = (s) => { poe(s, u, '0.'); s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', `vec3 fn=normalize(cross(dFdx(vP),dFdy(vP)));float q=abs(dot(normalize(vS),normalize(-vP))),b=pow(1.-q,1.7),l=clamp(dot(fn,normalize(vec3(.35,.8,.55)))*.5+.5,0.,1.);l=floor(l*4.+.5)/4.;
    vec3 c=mix(uEnergia*.2+vec3(.03,.02,.12),uEnergia*.62+vec3(.1,.09,.24),l);c=mix(c,uEnergia*.8+vec3(.42,.36,.5),smoothstep(.42,.95,b));c+=uClaro*vec3(.8,.75,.9);float perto=1.-smoothstep(uSome,uSome+.09,cel);c=mix(c,vec3(1.25,1.15,1.4),perto*step(.02,uSome));
    gl_FragColor=vec4(c,uAlfa*mix(.52,.95,smoothstep(.2,.85,b)));`); };
  const contorno = new T.MeshBasicMaterial({ transparent: true, depthWrite: false, fog: false, side: T.BackSide }); contorno.customProgramCacheKey = () => 'almaBorda';
  contorno.onBeforeCompile = (s) => { poe(s, u, '.016'); s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', 'gl_FragColor=vec4(uEnergia*.7+vec3(.5,.42,.6),uAlfa);'); };
  return { fundo, corpo, contorno };
}
const OLHO = (() => { const s = new T.Shape(); s.moveTo(-0.034, 0.012); s.quadraticCurveTo(0, 0.012, 0.03, -0.008); s.quadraticCurveTo(-0.004, -0.016, -0.034, 0.012); return new T.ShapeGeometry(s, 5); })();

/** Um vulto: o boneco, a malha fundida e o que ele está fazendo. */
class Vulto {
  constructor(modelo, visual, acoes, cena) {
    const b = this.b = new Boneco(modelo, visual, acoes), malhas = []; b.corpo.traverse((o) => { if (o.isSkinnedMesh && o.userData && b.esqueleto === o.skeleton && !(o.parent?.isSkinnedMesh)) malhas.push(o); });
    modelo.vultos ??= [0, 1, 2].map((i) => funde(malhas, i)); for (const m of malhas) m.removeFromParent(); this.u = { uEnergia: b.cor.energia, uSome: { value: 1 }, uAlfa: { value: 1 }, uClaro: { value: 0 } };
    const M = materiais(this.u), E = new T.Matrix4(); this.corpos = modelo.vultos.map((g) => { const G = new T.Group(); [[M.fundo, 5], [M.contorno, 6], [M.corpo, 7]].forEach(([mat, ordem]) => { const o = new T.SkinnedMesh(g, mat); o.bind(b.esqueleto, E); o.frustumCulled = false; o.renderOrder = ordem; G.add(o); }); G.visible = false; b.corpo.add(G); return G; });
    const i = b.esqueleto.bones.findIndex((o) => /Head$/.test(o.name)), base = new T.Group(); base.matrixAutoUpdate = false; base.matrix.copy(b.esqueleto.boneInverses[i]); b.esqueleto.bones[i].add(base); this.brilhoOlhos = new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, side: T.DoubleSide, fog: false, depthWrite: false });
    const h = V().setFromMatrixPosition(b.esqueleto.boneInverses[i].clone().invert()); for (const l of [1, -1]) { const o = new T.Mesh(OLHO, this.brilhoOlhos); o.scale.set(-l * 1.25, 1.25, 1); o.position.set(h.x + l * 0.047, h.y + 0.118, h.z + 0.128); o.rotation.set(-0.06, l * 0.3, 0); o.renderOrder = 8; base.add(o); }
    cena.add(b.raiz); b.raiz.visible = false; this.p = b.raiz.position; this.dir = 0; this.vivo = false; this.v = V();
  }
  mostra(i) { this.i = i; this.b.empunhar(i, true); this.corpos.forEach((c, k) => { c.visible = k === i; }); }
  /** Copia a pose do dono, osso por osso: o vulto que se descola do corpo na troca de alma. */
  copia(b) { const A = b.esqueleto.bones, B = this.b.esqueleto.bones; for (let k = 0; k < B.length; k++) { B[k].position.copy(A[k].position); B[k].quaternion.copy(A[k].quaternion); B[k].scale.copy(A[k].scale); } this.b.raiz.position.copy(b.raiz.position); this.b.raiz.rotation.copy(b.raiz.rotation); this.b.corpo.position.copy(b.corpo.position); this.b.corpo.quaternion.copy(b.corpo.quaternion); }
}

export class Coro {
  constructor(dono, b, modelo, acoes, { cena, fx, som, jogo, treme }) {
    Object.assign(this, { dono, fx, som, jogo, treme, tTroca: 0, resto: null }); this.todos = [0, 1, 2].map(() => new Vulto(modelo, b.visual, acoes, cena)); this.fila = this.todos.slice(0, 2); this.pele = this.todos[2]; // `pele`: o que se descola na troca
  }
  get vivas() { return this.fila.filter((a) => a.vivo && !a.saindo); }
  /** As que obedecem: só as da alma que está no controle. */
  get minhas() { return this.vivas.filter((a) => a.i === this.dono.postura && !a.residual); }
  /** A alma da Sombra mais próxima, com quem dá para trocar de lugar agora. */
  get par() { const d = this.dono; if (d.postura !== 2 || this.tTroca > 0 || d.agarrado || d.pego) return null; return this.minhas.filter((a) => a.t > 0.2).sort((a, b) => a.p.distanceTo(d.p) - b.p.distanceTo(d.p))[0] || null; }
  limpa() { for (const a of this.todos) { a.vivo = false; a.saindo = 0; a.b.raiz.visible = false; } this.tTroca = 0; this.resto = null; }
  veste(visual) { for (const a of this.todos) if (visual.energia) a.b.cor.energia.value.set(visual.energia); }

  /** Uma alma sai do corpo do dono e desliza até `onde`. */
  solta(a, onde, op = {}) {
    const d = this.dono, C = d.nat.convoca; a.mostra(op.i ?? d.postura); const X = C[['fluxo', 'impacto', 'sombra'][a.i]];
    Object.assign(a, { vivo: true, saindo: 0, t: 0, dura: op.dura ?? X.dura, vidas: op.vidas ?? X.vidas, residual: !!op.residual, golpe: null, espera: op.espera ?? X.espera * (0.35 + 0.3 * (op.n || 0)), levou: null, eco: null, ang: op.ang ?? 0, lado: op.n ? -1 : 1, de: op.de || d.p.clone(), ate: onde.clone(), vai: op.vai ?? 0.26, X, some: 1 });
    a.p.copy(a.de); a.dir = op.dir ?? d.dir; a.b.raiz.rotation.y = a.dir; a.b.zera(); a.b.luta = a.b.pesoLuta = 1; a.b.raiz.visible = true; a.u.uSome.value = 1; a.u.uClaro.value = 1; a.v.set(0, 0, 0); return a;
  }
  /** Convocação: duas almas de uma vez, cada uma para o lugar de onde sabe lutar. */
  convoca() {
    const d = this.dono, r = d.rival, vivo = r && !r.fora && !r.morto, f = dirDe(d.dir), l = V(f.z, 0, -f.x), i = d.postura, R = vivo ? Math.min(d.distancia(), 5) : 2.4; this.fx.coro(d.b);
    this.fila.forEach((a, n) => {
      const s = n ? -1 : 1, p = d.p.clone(); let ang = 0; if (a.vivo) this.fx.almaSome(a.b, a.i);
      if (i === 0) { ang = (vivo ? Math.atan2(d.p.x - r.p.x, d.p.z - r.p.z) : 0) + s * 1.35; if (vivo) p.copy(r.p).addScaledVector(dirDe(ang), 2.1 + d.folga * 0.6); else p.addScaledVector(l, s * 1.5); } else if (i === 1) p.addScaledVector(l, s * 1.25).addScaledVector(f, 0.5); else p.addScaledVector(f, n ? R * 0.5 : R + 1.7).addScaledVector(l, n ? 2 : 0.3);
      this.cerca(p); this.solta(a, p.setY(0), { n, ang, vai: i === 2 ? 0.3 : 0.24 });
    });
  }
  /** O aparo deixa uma alma por um instante nas costas de quem atacou. */
  residual() { const d = this.dono, r = d.rival, a = this.fila.find((x) => !x.vivo); if (!a || !r) return; const p = r.p.clone().addScaledVector(dirDe(r.b.raiz.rotation.y), -(1.35 + d.folga * 0.6)); this.cerca(p); this.solta(a, p.setY(0), { dura: 2.5, vidas: 1, residual: true, espera: 0.34, de: p.clone(), vai: 0.05, dir: Math.atan2(r.p.x - p.x, r.p.z - p.z) }); }
  cerca(p) { const L = Math.hypot(p.x, p.z), R = (this.jogo.raio || 12) - 0.3; if (L > R) { p.x *= R / L; p.z *= R / L; } return p; }
  /** Sombra: troca de lugar com a alma mais próxima. Custa nada; os dois saem do escuro onde o outro estava. */
  troca() {
    const a = this.par, d = this.dono; if (!a) return false; const p = d.p.clone(), q = a.p.clone().setY(0); this.fx.desfaz(d.b); this.fx.almaSome(a.b, a.i, true); this.som('esquiva', d); this.som('nevoa', d);
    d.p.copy(this.cerca(q)); d.v.set(0, 0, 0); d.emp.set(0, 0, 0); d.invuln = Math.max(d.invuln, 8 * Q); d.encara(40); d.b.raiz.rotation.y = d.dir; d.b.zera(); d.b.raiz.updateMatrixWorld(true); a.p.copy(p); a.ate.copy(p); a.vai = 0; a.t = Math.max(a.t, 0.3); a.golpe = null; a.b.soltar?.(); if (d.rival) a.dir = Math.atan2(d.rival.p.x - a.p.x, d.rival.p.z - a.p.z); a.b.raiz.rotation.y = a.dir; a.b.zera(); a.u.uClaro.value = 1; a.u.uSome.value = 0.6; this.fx.refazSombra(d.b); d.fala('golpe'); this.tTroca = d.nat.convoca.sombra.troca; return true;
  }
  /** O dono começou o terceiro golpe da sequência: as almas do Fluxo repetem o mesmo golpe doze quadros depois. */
  ecoa(nome, g) { if (this.dono.postura !== 0) return; const L = this.minhas; L.forEach((a, n) => { a.eco = { t: 12 * Q + n * 5 * Q, nome, g, fim: n === L.length - 1 }; }); this.resto = L.length ? g : null; }
  /** O golpe do dono que vai ser repetido não derruba: quem termina é a última alma. */
  get prende() { return !!this.resto && this.minhas.some((a) => a.eco); }
  /** Ao trocar de alma, a anterior se descola do corpo com a pose em que estava. As convocadas não mudam: ficam paradas, gastando o tempo que têm. */
  descola(i) { const d = this.dono, a = this.pele; a.mostra(i); a.copia(d.b); Object.assign(a, { vivo: true, t: 0, saindo: 0, f: dirDe(d.b.raiz.rotation.y).negate() }); a.b.raiz.visible = true; a.b.raiz.updateMatrixWorld(true); for (const x of this.fila) x.eco = null; this.resto = null; }

  /** No Abraço do Véu, a alma que surge nas costas do rival só para trocar de lugar com o dono. */
  surge(p, dir, i) { const a = this.pele; a.mostra(i); Object.assign(a, { vivo: true, t: 0, saindo: 0, f: null, dir }); a.p.copy(p); a.b.raiz.rotation.y = dir; a.b.zera(); a.b.luta = a.b.pesoLuta = 1; a.b.fazer('agarrar'); a.b.raiz.visible = true; a.u.uSome.value = 1; a.u.uClaro.value = 1; }
  bate(a, nome, dano, op) { a.b.fazer(nome, op.ritmo || 1.05); a.golpe = { nome, dano, op, g: a.b.acoes[nome], feito: false }; a.espera = a.X.espera * (0.85 + Math.random() * 0.3); }
  some(a, quebrou) { a.saindo = 1e-3; a.golpe = a.eco = null; if (quebrou) { this.fx.almaSome(a.b, a.i); this.som('almaQuebra', this.dono); } }

  passo(dt) {
    const d = this.dono, r = d.rival, vivo = r && !r.fora && !r.morto; this.tTroca = Math.max(0, this.tTroca - dt);
    if (this.pele.vivo && !this.pele.f) { const a = this.pele; a.t += dt; a.u.uAlfa.value = 0.92; a.u.uClaro.value = Math.max(0, a.u.uClaro.value - dt * 4); a.u.uSome.value = a.t < 0.75 ? Math.max(0, 1 - a.t / 0.2) : limita((a.t - 0.75) / 0.3); a.b.raiz.rotation.y = a.dir; a.b.atualizar(dt, { vel: 0, angulo: 0, noChao: true, vy: 0, vmax: 6, alvo: r?.b || null }); this.olhos(a); if (a.t > 1.05) { a.vivo = false; a.b.raiz.visible = false; } }
    else if (this.pele.vivo) { const a = this.pele, k = (a.t += dt) / 0.42; a.u.uAlfa.value = 1; a.u.uSome.value = suave(k * 0.95); a.u.uClaro.value = 0.7 * (1 - k); a.p.addScaledVector(a.f, dt * 2.6 * (1 - k * 0.7)); a.b.raiz.updateMatrixWorld(true); this.olhos(a); if (k >= 1) { a.vivo = false; a.b.raiz.visible = false; } }
    for (const a of this.fila) if (a.vivo) this.vive(a, dt, d, r, vivo);
    if (this.resto && !this.fila.some((a) => a.eco)) this.resto = null;
  }
  olhos(a) { this.dono.b.visual.energia && a.b.cor.energia.value.copy(this.dono.b.cor.energia.value); a.brilhoOlhos.opacity = a.u.uAlfa.value * (1 - limita(a.u.uSome.value * 1.6)); }
  vive(a, dt, d, r, vivo) {
    const u = a.u, b = a.b; a.t += dt; const fora = d.morto || !d.b.raiz.visible && !d.sumiu; if (!a.saindo && (a.t >= a.dura || fora || (r && (r.morto || r.volta)))) this.some(a);
    if (a.saindo) { a.saindo += dt / 0.34; u.uSome.value = limita(a.saindo); if (a.saindo >= 1) { a.vivo = false; b.raiz.visible = false; return; } } else u.uSome.value = Math.max(0, u.uSome.value - dt / 0.22);
    const manda = a.residual || a.i === d.postura; u.uClaro.value = Math.max(0, u.uClaro.value - dt * 3.5); u.uAlfa.value += ((manda ? 0.92 : 0.5) - u.uAlfa.value) * Math.min(1, dt * 8);
    const antes = a.p.clone(), alvo = V().copy(a.p), P = vivo ? r.p : d.p.clone().addScaledVector(dirDe(d.dir), 3), L = V(P.x - a.p.x, 0, P.z - a.p.z), D = L.length() || 1; L.divideScalar(D);
    if (a.t < a.vai) a.p.lerpVectors(a.de, a.ate, suave(a.t / a.vai)); else if (manda && !a.saindo && !a.golpe) {
      let vel = 3; if (a.i === 0) { a.ang += dt * 0.85; alvo.copy(P).addScaledVector(dirDe(a.ang), 2.05 + d.folga * 0.6); vel = 5.5; } else if (a.i === 1) { const perto = 1.32 + d.folga * 0.8; if (D > perto) alvo.copy(P).addScaledVector(L, -perto).addScaledVector(V(L.z, 0, -L.x), a.lado * Math.min(0.7, D * 0.3)); vel = 3.9; } else { const f = vivo ? dirDe(r.b.raiz.rotation.y) : dirDe(d.dir), c = a.lado > 0 ? -1 : -0.35, l = V(f.z, 0, -f.x); alvo.copy(P).addScaledVector(f, c * (1.5 + d.folga * 0.7)).addScaledVector(l, a.lado > 0 ? 0.25 : 1.55 + d.folga * 0.6); vel = 6.6; const fora_ = V(a.p.x - P.x, 0, a.p.z - P.z).length(); if (fora_ < 1.35 + d.folga * 0.6) alvo.addScaledVector(L, -0.8); }
      this.cerca(alvo); const m = V(alvo.x - a.p.x, 0, alvo.z - a.p.z), M = m.length(); a.v.lerp(M > 0.05 ? m.multiplyScalar(Math.min(vel, M * 5) / M) : V(), Math.min(1, dt * 9)); a.p.addScaledVector(a.v, dt);
    } else { a.v.multiplyScalar(Math.exp(-9 * dt)); a.p.addScaledVector(a.v, dt); }
    if (vivo && !a.saindo) a.dir += dif(Math.atan2(L.x, L.z), a.dir) * Math.min(1, dt * 14); b.raiz.rotation.y = a.dir;
    // ataques: o eco do Fluxo, a pressão do Impacto, o corte da Sombra e o golpe único da alma que o aparo deixou
    if (vivo && manda && !a.saindo && dt && !this.jogo.abertura) {
      a.espera -= dt; const X = a.X, alcance = 1.95 + d.folga;
      if (a.eco && (a.eco.t -= dt) <= 0) { const e = a.eco, g = b.acoes[e.nome]; a.eco = null; a.v.set(0, 0, 0); if (D > 1.5 + d.folga) { a.de = a.p.clone(); a.ate = P.clone().addScaledVector(L, -(1.4 + d.folga)).setY(0); a.t0 = g.acerto[0] * 0.8; a.k0 = 0; } this.bate(a, e.nome, e.g.dano * X.eco, { hs: 3, resto: 16, mais: e.fim ? 0 : 12, derruba: e.fim, empurra: e.fim ? 11 : 1.2, forte: e.fim, alvo: 'peito', ritmo: 1.25 }); this.som('almaEco', d); }
      else if (!a.golpe && !a.eco && a.t > a.vai + 0.12 && a.espera <= 0 && D < alcance && r.p.y < 1.4 && !r.agarrado && !(r.invuln > 0)) {
        if (a.residual) { a.espera = 99; this.bate(a, 'soco_S', X.dano * 0.8, { hs: 2, resto: 12, mais: 6, empurra: 0.6, alvo: 'cabeca', ritmo: 1.2 }); } else if (a.i === 1) { a.par = !a.par; this.bate(a, a.par ? 'chute_C' : 'soco_SSS', X.dano, { hs: 3, resto: 14, mais: 3, empurra: 1.2, derruba: false, alvo: a.par ? 'barriga' : 'cabeca', ritmo: 1 }); } else if (a.i === 2) this.bate(a, a.lado > 0 ? 'soco_SS' : 'soco_S', X.dano, { hs: 2, resto: 12, mais: 3, empurra: 0.5, derruba: false, alvo: 'cabeca', ritmo: 1.1 });
      }
    }
    const G = a.golpe; if (G) {
      if (a.t0) { a.k0 += dt * 1.25; a.p.lerpVectors(a.de, a.ate, suave(a.k0 / a.t0)); if (a.k0 >= a.t0) a.t0 = 0; }
      if (!G.arco && G.g.arco && b.tAcao >= G.g.acerto[0] - 0.05) { G.arco = true; this.fx.arcoDaAlma(a, G.g); this.som('soco', d, { forca: 0.6, tom: 1.15 }); }
      if (!G.feito && b.tAcao >= G.g.acerto[0]) { G.feito = true; if (vivo && D < 2.25 + d.folga + (G.g.alc || 0) && r.p.y < 1.8) { const q = r.ferir(G.dano, L.clone(), !!G.op.forte, r.p.clone().add(V(0, G.op.alvo === 'cabeca' ? 1.55 : 1.15, 0)).addScaledVector(L, -r.nat.raio * 0.6), false, { menos: -2, recuo: 1.4, junto: true, estilo: 'sombra', membro: G.g.membro, ...G.op }); if (q === 'acertou') { d.ganha(2); d.rebate?.(); } } }
      if (!b.acao || b.saindo || b.tAcao >= G.g.dur) { a.golpe = null; }
    }
    // o rival as dissipa: um golpe dele que passe por elas conta uma vez
    if (vivo && !a.saindo && a.t > a.vai && r.golpe?.acerto && r.acao !== 'agarrar' && !r.agarrado && a.levou !== r.b.vez) {
      const g = r.golpe, t = r.b.tAcao, w = V(a.p.x - r.p.x, 0, a.p.z - r.p.z), W = w.length() || 1; if (t >= g.acerto[0] && t <= g.acerto[1] + 0.05 && W < (/^habilidade/.test(r.acao) ? 3.4 : r.alcance(r.acao) + 0.35) && w.dot(dirDe(r.dir)) / W > 0.15) { a.levou = r.b.vez; const forte = g.forte || /^habilidade/.test(r.acao); if (!(a.i === 1 && Math.random() < a.X.resiste)) a.vidas -= forte ? 3 : 1; u.uClaro.value = 1; this.fx.almaLeva(a.b, w.divideScalar(W)); a.v.addScaledVector(w, 4); if (a.vidas <= 0) this.some(a, true); }
    }
    a.p.y = 0; const v = a.p.distanceTo(antes) / Math.max(dt, 1e-3); b.luta = 1; b.atualizar(dt, { vel: G || a.t < a.vai ? 0 : v, angulo: v > 0.3 ? dif(Math.atan2(a.p.x - antes.x, a.p.z - antes.z), b.raiz.rotation.y) : 0, noChao: true, vy: 0, vmax: 6, alvo: vivo ? r.b : null }); this.olhos(a); if (dt && Math.random() < dt * 9) this.fx.almaRespira(b);
  }
}

/** Os efeitos das almas, juntados ao `fx`. `tonsDe(b)` = [breu, energia, claro] na cor de quem luta. */
export function criarAlmas({ clarao, anel, estilhaca, fx }) {
  const a = V(), OSSOS = ['Head', 'Spine2', 'Hips', 'LeftForeArm', 'RightForeArm', 'LeftLeg', 'RightLeg'], o = (b, n) => b.osso(n, V());
  return {
    /** Convocação: o peito se abre em luz e o chão responde. */
    coro(b) { const c = fx.tonsDe(b), p = o(b, 'Spine2'); clarao(p, c[1], 1.5); clarao(p, '#ffffff', 0.7); anel(b.raiz.position, c[1], 0.4, 2.2, 0.42, { chao: true }); fx.nevoa(p, 9, { f: 2.2, r: 0.2, d: 0.55, raio: 0.35, cor: c[1] }); estilhaca(p, 14, [c[1], c[2], '#ffffff'], { f: 6, t: 0.1, d: 0.45, g: 1, alonga: 2.2 }); },
    /** Uma alma se quebra (ou, com `leve`, só muda de lugar). */
    almaSome(b, i, leve) { const c = fx.tonsDe(b); for (const n of OSSOS) { const p = o(b, n); if (leve) fx.nevoa(p, 1, { f: 1, r: 0.18, d: 0.4, cor: c[1] }); else estilhaca(p, 5, [c[1], c[2], '#e9dcff'], { f: 4, t: 0.12, d: 0.6, g: 3, raio: 0.16 }); } clarao(o(b, 'Spine2'), c[1], leve ? 0.7 : 1.1); },
    almaLeva(b, dir) { const c = fx.tonsDe(b); estilhaca(o(b, 'Spine2'), 8, [c[1], c[2], '#ffffff'], { f: 5, t: 0.1, dir, d: 0.4, g: 3, raio: 0.2 }); },
    almaRespira(b) { const c = fx.tonsDe(b); estilhaca(b.osso(OSSOS[Math.floor(Math.random() * OSSOS.length)], a), 1, [c[1], c[2]], { f: 0.5, t: 0.07, d: 0.7, g: -1.4, raio: 0.2 }); },
    arcoDaAlma(alma, g) { fx.arco(alma, g.arco, false, 'sombra'); },
    /** Troca de alma: clarão violeta e marfim no peito; o corpo anterior se descola (./almas.js, `descola`). */
    trocaAlma(b, i) { const c = fx.tonsDe(b), p = o(b, 'Spine2').addScaledVector(dirDe(b.raiz.rotation.y), 0.25); clarao(p, '#fff3df', 0.95); clarao(p, c[1], 1.5); estilhaca(p, 16, [c[1], '#fff3df', c[2]], { f: 6, t: 0.11, d: 0.42, g: 2, alonga: 2 }); if (i === 1) fx.poeira(b.raiz.position, 9, 2.6); else if (i === 2) fx.nevoa(b.raiz.position.clone().setY(0.25), 8, { f: 1.8, r: 0.26, d: 0.6, raio: 0.45, cor: c[1] }); else anel(b.raiz.position, c[1], 0.5, 1.9, 0.5, { chao: true, fino: true }); },
    /** Harmonia: uma pétala de lua acende em volta das mãos a cada carga. */
    harmonia(b, n) { const c = fx.tonsDe(b); for (const l of ['Left', 'Right']) { const p = o(b, l + 'Hand'); clarao(p, c[1], 0.35 + 0.15 * n); estilhaca(p, 3 + 2 * n, [c[1], c[2]], { f: 2.6, t: 0.08, d: 0.45, g: -1 }); } },
    /** Um projétil fraco se desfaz nas mãos do Fluxo. */
    bebe(b, p) { const c = fx.tonsDe(b), m = o(b, 'LeftHand'); clarao(m, c[1], 0.9); estilhaca(p, 12, [c[1], c[2], '#ffffff'], { f: 4, t: 0.1, d: 0.5, g: -1, dir: m.clone().sub(p).setLength(1) }); },
    /** Pressão: a pancada do Impacto pesa. */
    esmagou(p, dir, contra) { estilhaca(p, contra ? 14 : 7, ['#b44cff', '#e9dcff', '#ffffff'], { f: 6, t: 0.12, dir, d: 0.4, g: 8 }); if (contra) clarao(p, '#ffffff', 1.1); },
  };
}

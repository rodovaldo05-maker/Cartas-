// Efeitos de combate em linguagem geométrica: arcos translúcidos, estilhaços triangulares, anéis poligonais.
// Laranja e dourado para golpes; ciano para energia, defesa e esquiva.
import * as T from 'three';

const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), amort = (k, dt) => 1 - Math.exp(-k * dt);
export const COR = { golpe: '#ff9a2e', forte: '#ffc53d', claro: '#fff1b8', energia: '#46e4ff', gelo: '#c9f6ff', poeira: '#a8957f', argila: '#e0733a', rocha: '#5d5753' };
const luz = (op) => new T.MeshBasicMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, fog: false, ...op });

const veu = (op) => luz({ blending: T.NormalBlending, ...op }); // translúcido chapado: mantém o laranja também sobre fundo claro

export function criarEfeitos(cena, camera) {
  const vivos = [], q = new T.Quaternion(), m4 = new T.Matrix4(), esc = V(), c = new T.Color(), Y = V(0, 1, 0);

  // ---------- estilhaços ----------
  const N = 240, g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([0, 1, 0, 0.3, -0.25, 0, -0.22, -0.55, 0], 3));
  const cacos = new T.InstancedMesh(g, new T.MeshBasicMaterial({ side: T.DoubleSide, transparent: true, opacity: 0.95, depthWrite: false, fog: false }), N); cacos.frustumCulled = false; cacos.renderOrder = 5;
  const lista = Array.from({ length: N }, () => ({ p: V(), v: V(), eixo: V(), vida: 0, d: 1, g: 0, t: 0, a: 0, w: 0, alonga: 1 })); m4.makeScale(0, 0, 0);
  for (let i = 0; i < N; i++) { cacos.setMatrixAt(i, m4); cacos.setColorAt(i, c); } cena.add(cacos); let prox = 0;
  /** Solta `n` cacos em `p`. `dir` puxa o leque para um lado; `alonga` estica no sentido do voo. */
  function estilhaca(p, n, cores, { f = 4, g: gr = 7, d = 0.5, t = 0.12, dir = null, cima = 0.5, alonga = 0, raio = 0.12 } = {}) {
    for (let k = 0; k < n; k++) {
      const i = prox = (prox + 1) % N, e = lista[i]; e.v.set(Math.random() - 0.5, Math.random() - 0.5 + cima * 0.5, Math.random() - 0.5).normalize(); if (dir) e.v.lerp(dir, 0.55).normalize(); e.v.multiplyScalar(f * (0.35 + Math.random()));
      e.p.copy(p).add(V(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).multiplyScalar(raio * 2)); e.eixo.randomDirection(); e.a = Math.random() * 6; e.w = (Math.random() - 0.5) * 22; e.vida = e.d = d * (0.55 + Math.random() * 0.9); e.g = gr; e.t = t * (0.45 + Math.random() * 1.1); e.alonga = alonga;
      cacos.setColorAt(i, c.set(cores[Math.floor(Math.random() * cores.length)])); cacos.instanceColor.needsUpdate = true;
    }
  }
  function passoCacos(dt) {
    let mexeu = false;
    lista.forEach((e, i) => {
      if (e.vida <= 0) return; mexeu = true; e.vida -= dt; e.v.y -= e.g * dt; e.v.multiplyScalar(1 - 1.6 * dt); e.p.addScaledVector(e.v, dt); if (e.p.y < 0.03) { e.p.y = 0.03; e.v.multiplyScalar(0.6); e.v.y = Math.abs(e.v.y) * 0.4; e.w *= 0.7; } e.a += e.w * dt;
      const k = Math.max(0, e.vida / e.d), s = e.t * Math.min(1, k * 2.2);
      if (e.alonga) { q.setFromUnitVectors(Y, esc.copy(e.v).normalize()); esc.set(s * 0.5, s * (1 + e.alonga), 1); } else { q.setFromAxisAngle(e.eixo, e.a); esc.set(s, s * 1.5, s); }
      cacos.setMatrixAt(i, m4.compose(e.p, q, esc));
    });
    if (mexeu) cacos.instanceMatrix.needsUpdate = true;
  }

  // ---------- peças que nascem, animam e somem ----------
  /** `anda(k, dt)` recebe k de 0 a 1. */
  const nasce = (o, dur, anda, fim) => { cena.add(o); vivos.push({ o, t: 0, dur, anda, fim }); anda(0, 0); return o; };
  const HEX = new T.RingGeometry(0.86, 1, 6, 1), HEXF = new T.RingGeometry(0.95, 1, 6, 1), OITO = new T.RingGeometry(0.8, 1, 8, 1);
  /** Anel de impacto poligonal, de frente para a câmera ou deitado no chão. */
  function anel(p, cor, r0, r1, dur = 0.3, { chao = false, lados = 6, fino = false } = {}) {
    const m = new T.Mesh(fino ? HEXF : lados === 8 ? OITO : HEX, luz({ color: cor })); m.position.copy(p); m.renderOrder = 4; const gira = Math.random(); if (chao) { m.rotation.x = -Math.PI / 2; m.position.y = 0.05; }
    return nasce(m, dur, (k) => { const s = 1 - (1 - k) ** 3; m.scale.setScalar(r0 + (r1 - r0) * s); m.material.opacity = (1 - k) ** 1.4; if (!chao) { m.quaternion.copy(camera.quaternion); m.rotateZ(gira + k * 0.6); } else m.rotation.z = gira + k * 0.5; });
  }
  const ponta = (n, dentro) => { const s = new T.Shape(); for (let i = 0; i < n * 2; i++) { const r = i % 2 ? dentro * (0.8 + Math.random() * 0.4) : 0.62 + Math.random() * 0.38, a = i * Math.PI / n; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } return new T.ShapeGeometry(s); };
  const ESTRELAS = [ponta(7, 0.26), ponta(9, 0.3), ponta(8, 0.22)];
  /** Clarão em estrela no ponto do impacto. */
  function clarao(p, cor, tam) {
    const o = new T.Group(), gm = ESTRELAS[Math.floor(Math.random() * 3)], a = new T.Mesh(gm, luz({ color: cor })), b = new T.Mesh(gm, luz({ color: COR.claro })); b.scale.setScalar(0.6); b.rotation.z = 0.3; b.position.z = 0.02; o.add(a, b); o.position.copy(p); a.renderOrder = b.renderOrder = 6; const gira = Math.random() * 6;
    nasce(o, 0.17, (k) => { o.quaternion.copy(camera.quaternion); o.rotateZ(gira); o.scale.setScalar(tam * (0.55 + 0.65 * Math.sqrt(k))); a.material.opacity = 1 - k * k; b.material.opacity = 1 - k; });
  }

  // lua crescente para os arcos de corte: cauda laranja transparente → frente clara
  const lua = (ang, larg) => { const n = 26, P = [], C = [], I = [], cauda = new T.Color('#ff7420'), frente = new T.Color('#ffe48c'); for (let i = 0; i <= n; i++) { const t = i / n, a = t * ang, w = larg * Math.sin(Math.PI * Math.min(1, t * 0.93 + 0.04)) ** 0.8; c.copy(cauda).lerp(frente, t ** 1.8); for (const [r, al] of [[1, 0.95], [1 - w * 0.35, 0.55], [1 - w, 0.03]]) { P.push(Math.cos(a) * r, 0, -Math.sin(a) * r); C.push(c.r, c.g, c.b, Math.min(1, al * 1.15) * t ** 0.75); } if (i) for (const j of [0, 1]) { const o = i * 3 + j; I.push(o - 3, o, o - 2, o, o + 1, o - 2); } } const l = new T.BufferGeometry(); l.setAttribute('position', new T.Float32BufferAttribute(P, 3)); l.setAttribute('color', new T.Float32BufferAttribute(C, 4)); l.setIndex(I); return l; };
  const LUA = lua(2.6, 0.36), LUA2 = lua(2.2, 0.09);
  /** Arco que acompanha o golpe num plano inclinado em volta do lutador. Ângulos em radianos: 0 = à frente, positivo = esquerda (ou para cima, quando o plano está em pé). */
  function arco(lut, { incl, de, ate, raio, alto }, forte) {
    const o = new T.Group(), eixo = new T.Group(), a = new T.Mesh(LUA, veu({ vertexColors: true })), b = new T.Mesh(LUA2, veu({ vertexColors: true })), s = Math.sign(ate - de); a.scale.set(1, 1, s); b.scale.set(1.16, 1, 1.16 * s); a.renderOrder = b.renderOrder = 4; eixo.add(a, b); eixo.rotation.x = incl; o.add(eixo);
    nasce(o, forte ? 0.42 : 0.32, (k) => {
      const v = 1 - (1 - Math.min(1, k * 1.7)) ** 3, x = de + (ate - de) * v; // x: onde está a frente do arco
      o.position.set(lut.p.x, lut.p.y + alto, lut.p.z); o.rotation.y = lut.b.raiz.rotation.y - Math.PI / 2; a.rotation.y = x - 2.6 * s; b.rotation.y = x - 2.45 * s;
      o.scale.setScalar(raio * (forte ? 1.12 : 1) * (0.92 + 0.12 * v)); a.material.opacity = b.material.opacity = 1 - Math.max(0, (k - 0.35) / 0.65) ** 1.3;
    });
  }

  // ---------- rastro do punho e do pé ----------
  class Rastro {
    constructor(cor, claro, n = 16) {
      this.n = n; this.h = []; const g = this.g = new T.BufferGeometry(), C = new Float32Array(n * 8), I = [], a = new T.Color(cor), b = new T.Color(claro); g.setAttribute('position', new T.BufferAttribute(new Float32Array(n * 6), 3));
      for (let i = 0; i < n; i++) { const t = 1 - i / (n - 1); c.copy(a).lerp(b, t ** 3); C.set([c.r, c.g, c.b, t ** 1.4 * 0.12, c.r, c.g, c.b, t ** 1.2 * 0.8], i * 8); if (i) I.push(i * 2 - 2, i * 2 - 1, i * 2, i * 2, i * 2 - 1, i * 2 + 1); }
      g.setAttribute('color', new T.BufferAttribute(C, 4)); g.setIndex(I); this.m = new T.Mesh(g, veu({ vertexColors: true })); this.m.frustumCulled = false; this.m.visible = false; this.m.renderOrder = 4; cena.add(this.m);
    }
    /** Recebe o trecho [a, b] do membro ou null para apagar. */
    passo(par) {
      const h = this.h; if (par) { if (h.length) h.unshift([h[0][0].clone().lerp(par[0], 0.5), h[0][1].clone().lerp(par[1], 0.5)]); h.unshift(par); } else h.splice(-2); h.length = Math.min(h.length, this.n); this.m.visible = h.length > 2; if (!this.m.visible) return;
      const P = this.g.attributes.position; for (let i = 0; i < this.n; i++) { const [a, b] = h[Math.min(i, h.length - 1)], k = Math.max(0, 1 - i / (h.length - 1)) ** 0.6; P.setXYZ(i * 2, b.x + (a.x - b.x) * k, b.y + (a.y - b.y) * k, b.z + (a.z - b.z) * k); P.setXYZ(i * 2 + 1, b.x, b.y, b.z); } P.needsUpdate = true;
    }
  }

  // ---------- onda da habilidade: espigões facetados que correm pelo chão ----------
  const ESPIGAO = new T.ConeGeometry(0.3, 1.5, 4, 1).translate(0, 0.75, 0), ondas = [];
  function onda(de, dir, aoPassar) { ondas.push({ p: de.clone().setY(0), dir: dir.clone(), t: 0, i: 0, lado: 1, aoPassar, feito: false }); }
  function passoOndas(dt, limite) {
    for (let i = ondas.length - 1; i >= 0; i--) {
      const o = ondas[i]; o.t += dt; const frente = o.t * 19; if (!o.feito) o.feito = o.aoPassar(o.p, o.dir, frente);
      while (o.i * 0.62 < frente && o.i < 17) {
        o.i++; o.lado *= -1; const s = 0.65 + Math.min(1, o.i / 6) * 0.5 + Math.random() * 0.2, p = o.p.clone().addScaledVector(o.dir, o.i * 0.62).add(V(-o.dir.z, 0, o.dir.x).multiplyScalar(o.lado * (0.1 + Math.random() * 0.22))); if (Math.hypot(p.x, p.z) > limite) { o.i = 99; break; }
        const e = new T.Mesh(ESPIGAO, luz({ color: o.i % 3 ? COR.golpe : COR.forte })), n = new T.Mesh(ESPIGAO, luz({ color: COR.claro })); n.scale.set(0.45, 0.86, 0.45); e.add(n); e.position.copy(p); e.rotation.set((Math.random() - 0.5) * 0.5 + o.dir.z * 0.35, Math.random() * 3, (Math.random() - 0.5) * 0.5 - o.dir.x * 0.35);
        nasce(e, 0.42, (k) => { const y = k < 0.25 ? k / 0.25 : 1; e.scale.set(s, s * y, s); e.material.opacity = n.material.opacity = k < 0.4 ? 0.9 : 0.9 * (1 - (k - 0.4) / 0.6); });
        estilhaca(p.setY(0.2), 3, [COR.golpe, COR.forte, COR.claro], { f: 4.5, cima: 2, t: 0.13, d: 0.45 });
      }
      if (o.t > 0.75 || o.i > 90) ondas.splice(i, 1);
    }
  }

  // ---------- Impacto Terrestre: onda de choque em cone, com rachaduras em brasa e lajes que se erguem do chão ----------
  const LAJE = new T.CylinderGeometry(0.42, 0.6, 1, 5, 1).toNonIndexed(), TINTA = new T.MeshBasicMaterial({ color: '#0c0e18', side: T.BackSide, fog: false }); LAJE.computeVertexNormals();
  const RADIAL = V(), LADO = V(), q2 = new T.Quaternion();
  /** `cone` = { alcance, abertura } (meia abertura em radianos). `aoPassar(frente)` recebe a distância já percorrida e devolve true quando não há mais nada a atingir. */
  function terremoto(de, dir, cone, aoPassar) {
    const { alcance, abertura } = cone, base = Math.atan2(dir.x, dir.z), o = new T.Group(), VEL = 13, dur = 1.25; o.position.copy(de).setY(0); o.rotation.y = base;
    const lajes = []; for (let d = 1, i = 0; d < alcance; d += 0.78, i++) { const n = 2 + Math.round(d * abertura * 2 / 1.05); for (let k = 0; k < n; k++) { const a = ((k + 0.5) / n * 2 - 1) * abertura + (Math.random() - 0.5) * 0.12, r = d + (Math.random() - 0.5) * 0.4, s = 0.3 + Math.random() * 0.2 + r / alcance * 0.2; lajes.push({ a, r, s, h: s * (1.5 + Math.random() * 1.1), g: Math.random() * 6, t: r / VEL, i: 0.35 + Math.random() * 0.4 }); } }
    const pedra = new T.InstancedMesh(LAJE, new T.MeshToonMaterial({ color: '#7d7c84', emissive: '#4a2210', emissiveIntensity: 0.12 }), lajes.length), traco = new T.InstancedMesh(LAJE, TINTA.clone(), lajes.length); pedra.frustumCulled = traco.frustumCulled = false; pedra.castShadow = true;
    // rachaduras: raios em zigue-zague que abrem do ponto do soco
    const P = [], I = []; for (let k = 0; k < 9; k++) { const a0 = (k / 8 * 2 - 1) * abertura * 0.95; let a = a0, r = 0.1; for (let j = 0; j < 9 && r < alcance; j++) { const l = 0.17 * (1 - r / alcance) + 0.03, n = P.length / 3; P.push(Math.sin(a) * r - Math.cos(a) * l, 0, Math.cos(a) * r + Math.sin(a) * l, Math.sin(a) * r + Math.cos(a) * l, 0, Math.cos(a) * r - Math.sin(a) * l); if (j) I.push(n - 2, n - 1, n, n, n - 1, n + 1); r += alcance / 8.5; a = a0 + (Math.random() - 0.5) * 0.17; } }
    const gr = new T.BufferGeometry(); gr.setAttribute('position', new T.Float32BufferAttribute(P, 3)); gr.setIndex(I); const racha = new T.Mesh(gr, veu({ color: COR.golpe })), brasa = new T.Mesh(gr, luz({ color: '#ff7a2a' })); racha.position.y = 0.035; brasa.position.y = 0.045; brasa.scale.setScalar(0.97); racha.renderOrder = 2; brasa.renderOrder = 3;
    // frentes da onda: arcos poligonais no chão
    const setor = (dentro) => new T.RingGeometry(dentro, 1, 7, 1, Math.PI / 2 - abertura, abertura * 2).rotateX(-Math.PI / 2).scale(1, 1, -1), arcos = [[0.86, COR.golpe, 0], [0.95, COR.claro, 0.02], [0.93, COR.forte, 0.13]].map(([d, cor, atraso]) => { const m = new T.Mesh(setor(d), luz({ color: cor })); m.position.y = 0.07; m.renderOrder = 4; m.userData.atraso = atraso; return m; });
    o.add(pedra, traco, racha, brasa, ...arcos); let feito = false, solta = 0;
    nasce(o, dur, (k) => {
      const t = k * dur, frente = Math.min(alcance, t * VEL), abre = Math.max(0.02, frente / alcance);
      lajes.forEach((l, i) => {
        const x = t - l.t, sobe = x <= 0 ? 0 : Math.min(1, x / 0.09), desce = limitaK((x - l.i) / 0.38), y = l.h * (sobe * 0.62 - desce * 0.9) - l.h * 0.5; RADIAL.set(Math.sin(l.a), 0, Math.cos(l.a)); LADO.set(RADIAL.z, 0, -RADIAL.x);
        q.setFromAxisAngle(LADO, 0.42 * sobe).multiply(q2.setFromAxisAngle(Y, l.g)); const p = RADIAL.multiplyScalar(l.r); p.y = y; const s = x <= 0 || desce >= 1 ? 0 : 1;
        pedra.setMatrixAt(i, m4.compose(p, q, esc.set(l.s * s, l.h * s, l.s * s))); traco.setMatrixAt(i, m4.compose(p, q, esc.set((l.s + 0.035) * s, (l.h + 0.05) * s, (l.s + 0.035) * s)));
      }); pedra.instanceMatrix.needsUpdate = traco.instanceMatrix.needsUpdate = true;
      racha.scale.set(abre, 1, abre); brasa.scale.set(abre * 0.98, 1, abre * 0.98); racha.material.opacity = 0.9 * (1 - limitaK((k - 0.5) / 0.5)); brasa.material.opacity = 0.55 * (1 - limitaK((k - 0.15) / 0.5));
      for (const m of arcos) { const tt = t - m.userData.atraso, f = limitaK(tt * VEL / alcance); m.scale.setScalar(Math.max(0.01, f * alcance * 1.04)); m.material.opacity = tt < 0 ? 0 : f < 1 ? 0.95 : Math.max(0, 0.95 - (tt - alcance / VEL) * 5); }
      while (solta < frente && frente < alcance) { solta += 0.55; const a = base + (Math.random() * 2 - 1) * abertura; estilhaca(V(de.x + Math.sin(a) * solta, 0.25, de.z + Math.cos(a) * solta), 5, [COR.golpe, COR.forte, COR.rocha, COR.argila], { f: 5.5, cima: 2.4, t: 0.17, d: 0.6, dir: V(Math.sin(a), 0.5, Math.cos(a)) }); }
      if (!feito && k > 0) feito = aoPassar(frente);
    });
  }
  const limitaK = (x) => Math.min(1, Math.max(0, x));

  // ---------- presos ao lutador ----------
  /** Escudo hexagonal translúcido. */
  function escudo(pai) {
    const o = new T.Group(), f = new T.Mesh(new T.CircleGeometry(1, 6), luz({ color: COR.energia, opacity: 0 })), b = new T.Mesh(HEXF, luz({ color: COR.gelo, opacity: 0 })), d = new T.Mesh(HEXF, luz({ color: COR.energia, opacity: 0 })); d.scale.setScalar(0.62); o.add(f, b, d);
    for (let i = 0; i < 6; i++) { const l = new T.Mesh(new T.PlaneGeometry(0.36, 0.014).translate(0.79, 0, 0), b.material); l.rotation.z = i * Math.PI / 3; o.add(l); }
    o.rotation.z = Math.PI / 6; o.position.set(0, 1.5, 0.95); o.visible = false; pai.add(o); let k = 0, pulso = 0;
    return { bate() { pulso = 1; }, passo(liga, dt) { k += ((liga ? 1 : 0) - k) * amort(18, dt); pulso *= Math.exp(-7 * dt); o.visible = k > 0.02; f.material.opacity = k * (0.13 + pulso * 0.45); b.material.opacity = k * 0.95; d.material.opacity = k * (0.4 + pulso * 0.5); o.scale.setScalar(1.08 * (0.8 + 0.2 * k) * (1 + pulso * 0.12)); } };
  }
  /** Sombra de contato: uma mancha sob o corpo e uma mais forte sob cada pé. */
  const cs = document.createElement('canvas'); cs.width = cs.height = 64; { const x = cs.getContext('2d'), r = x.createRadialGradient(32, 32, 2, 32, 32, 31); r.addColorStop(0, '#000f'); r.addColorStop(0.45, '#000b'); r.addColorStop(1, '#0000'); x.fillStyle = r; x.fillRect(0, 0, 64, 64); }
  const ts = new T.CanvasTexture(cs), GS = new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), GPE = GS.clone();
  function sombra(b) {
    const faz = (gm, op) => { const m = new T.Mesh(gm, new T.MeshBasicMaterial({ map: ts, color: '#0b0814', transparent: true, depthWrite: false, opacity: op, fog: false })); m.renderOrder = 1; cena.add(m); return m; }, corpo = faz(GS, 0.5), pes = ['Left', 'Right'].map((l) => [l, faz(GPE, 0.85)]), a = V(), d = V();
    return (vis) => {
      corpo.visible = vis; b.osso('Hips', a); corpo.position.set(a.x, 0.022, a.z); corpo.scale.set(1.75, 1, 1.75); corpo.material.opacity = 0.5 * Math.max(0.25, 1 - Math.max(0, b.raiz.position.y) * 0.45);
      for (const [l, m] of pes) { m.visible = vis; b.osso(l + 'Foot', a); b.osso(l + 'ToeBase', d); const alt = Math.max(0, Math.min(a.y - 0.1, d.y)); m.position.set((a.x + d.x) / 2, 0.028, (a.z + d.z) / 2); m.rotation.y = Math.atan2(d.x - a.x, d.z - a.z); m.scale.set(0.42, 1, 0.78); m.material.opacity = 0.9 * Math.max(0, 1 - alt * 3.2); }
    };
  }

  return {
    estilhaca, anel, clarao, arco, Rastro, onda, terremoto, escudo, sombra,
    /** Impacto completo de golpe. */
    impacto(p, dir, forte) {
      clarao(p, forte ? COR.forte : COR.golpe, forte ? 0.95 : 0.7); anel(p, forte ? COR.forte : COR.golpe, 0.15, forte ? 1.35 : 0.85, forte ? 0.4 : 0.28); if (forte) anel(p, COR.claro, 0.1, 1.15, 0.3, { lados: 8, fino: true });
      estilhaca(p, forte ? 26 : 13, [COR.golpe, COR.forte, COR.claro, '#ff6a3c'], { f: forte ? 8 : 6, t: forte ? 0.2 : 0.14, dir, alonga: 1.6, d: 0.45, g: 5 });
    },
    /** Golpe que bate na armadura do Bruto e não o interrompe: lascas de pedra e um hexágono de argila. */
    couraca(p, dir) { anel(p, COR.argila, 0.25, 1.05, 0.3); anel(p, COR.claro, 0.15, 0.7, 0.22, { fino: true }); estilhaca(p, 12, ['#7b746f', COR.rocha, '#8f8780', COR.argila], { f: 5.5, t: 0.15, dir, d: 0.55, g: 9 }); },
    bloqueio(p, dir) { anel(p, COR.energia, 0.2, 1.15, 0.32); anel(p, COR.gelo, 0.1, 0.7, 0.24, { fino: true }); estilhaca(p, 12, [COR.energia, COR.gelo, '#8fd8ff'], { f: 5, t: 0.12, dir, alonga: 1, d: 0.35 }); },
    esquiva(p, dir) { anel(p, COR.energia, 0.3, 1.25, 0.4, { chao: true }); estilhaca(p.clone().setY(1), 16, [COR.energia, COR.gelo], { f: 7, g: 0, t: 0.16, dir: dir.clone().negate(), alonga: 3, d: 0.3, raio: 0.6, cima: 0 }); },
    poeira(p, n, f = 2.2) { estilhaca(V(p.x, 0.1, p.z), n, [COR.poeira, '#8a7a6a', '#c2ad93'], { f, g: 2.5, t: 0.13, d: 0.5, cima: 0.8, raio: 0.25 }); },
    limpa() { ondas.length = 0; for (const v of vivos.splice(0)) cena.remove(v.o); },
    passo(dt, limite) {
      passoCacos(dt); passoOndas(dt, limite);
      for (let i = vivos.length - 1; i >= 0; i--) { const v = vivos[i]; v.t += dt; if (v.t >= v.dur) { cena.remove(v.o); v.o.traverse((o) => o.material?.dispose()); vivos.splice(i, 1); } else v.anda(v.t / v.dur, dt); }
    },
  };
}

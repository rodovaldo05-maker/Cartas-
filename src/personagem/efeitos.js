// Efeitos de combate em linguagem geométrica: arcos translúcidos, estilhaços triangulares, anéis poligonais.
// Laranja e dourado para golpes; ciano para energia, defesa e esquiva; amarelo-ácido fosco para o ácido do Séptico.
import * as T from 'three';

const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), amort = (k, dt) => 1 - Math.exp(-k * dt);
export const COR = { golpe: '#ff9a2e', forte: '#ffc53d', claro: '#fff1b8', energia: '#46e4ff', gelo: '#c9f6ff', poeira: '#a8957f', argila: '#e0733a', rocha: '#5d5753', acido: '#b9cc34', bile: '#e6f27c', lodo: '#66771d' };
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
  const lua = (ang, larg, corA = '#ff7420', corB = '#ffe48c') => { const n = 26, P = [], C = [], I = [], cauda = new T.Color(corA), frente = new T.Color(corB); for (let i = 0; i <= n; i++) { const t = i / n, a = t * ang, w = larg * Math.sin(Math.PI * Math.min(1, t * 0.93 + 0.04)) ** 0.8; c.copy(cauda).lerp(frente, t ** 1.8); for (const [r, al] of [[1, 0.95], [1 - w * 0.35, 0.55], [1 - w, 0.03]]) { P.push(Math.cos(a) * r, 0, -Math.sin(a) * r); C.push(c.r, c.g, c.b, Math.min(1, al * 1.15) * t ** 0.75); } if (i) for (const j of [0, 1]) { const o = i * 3 + j; I.push(o - 3, o, o - 2, o, o + 1, o - 2); } } const l = new T.BufferGeometry(); l.setAttribute('position', new T.Float32BufferAttribute(P, 3)); l.setAttribute('color', new T.Float32BufferAttribute(C, 4)); l.setIndex(I); return l; };
  const LUA = lua(2.6, 0.36), LUA2 = lua(2.2, 0.09), LUA_ACIDO = lua(2.8, 0.42, '#55661a', COR.bile), LUA2_ACIDO = lua(2.4, 0.12, '#55661a', COR.bile);
  /** Arco que acompanha o golpe num plano inclinado em volta do lutador. Ângulos em radianos: 0 = à frente, positivo = esquerda (ou para cima, quando o plano está em pé). `cor: 'acido'` troca o laranja pelo ácido. */
  function arco(lut, { incl, de, ate, raio, alto, cor }, forte) {
    const o = new T.Group(), eixo = new T.Group(), a = new T.Mesh(cor ? LUA_ACIDO : LUA, veu({ vertexColors: true })), b = new T.Mesh(cor ? LUA2_ACIDO : LUA2, veu({ vertexColors: true })), s = Math.sign(ate - de); a.scale.set(1, 1, s); b.scale.set(1.16, 1, 1.16 * s); a.renderOrder = b.renderOrder = 4; eixo.add(a, b); eixo.rotation.x = incl; o.add(eixo);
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
  // ---------- Disparo de Lodo: poça facetada, com bolhas, que fica no chão ----------
  const BOLHA = new T.SphereGeometry(1, 6, 3, 0, Math.PI * 2, 0, Math.PI / 2).toNonIndexed(), pocas = []; BOLHA.computeVertexNormals();
  /** `spec` = { raio, dura, … }. Devolve o registro { p, raio, dono, spec, fim }, também listado em `pocas`: `raio` é o tamanho neste instante e `fim = true` seca a poça antes da hora. Quem fere e atrasa é o lutador que pisa nela (main.js). */
  function poca(p, spec, dono) {
    const { raio, dura } = spec, o = new T.Group(), n = 13, reg = { p: p.clone().setY(0), raio: 0, dono, spec, fim: false }; o.position.copy(reg.p);
    // contorno irregular em lóbulos; por dentro, dois anéis de facetas: lodo escuro na borda, ácido no miolo
    const R = Array.from({ length: n }, (_, i) => 0.84 + (i % 2) * 0.13 + Math.random() * 0.1), A = R.map((_, i) => (i + Math.random() * 0.5) / n * Math.PI * 2), em = (i, k, d = 0) => [Math.cos(A[i % n] + d) * R[i % n] * k, 0, Math.sin(A[i % n] + d) * R[i % n] * k];
    const P = [], C = [], face = (a, b, c2, cor) => { P.push(...a, ...b, ...c2); c.set(cor); for (let i = 0; i < 3; i++) C.push(c.r, c.g, c.b); }, sorteia = (l) => l[Math.floor(Math.random() * l.length)], FORA = ['#2c3417', '#353f1a', '#3f4a1d'], MEIO = ['#525f20', '#5e6c24', '#6b7a28'], DENTRO = ['#7d8c2b', '#8c9b30', '#a0ae3a'];
    for (let i = 0; i < n; i++) { const a = em(i, 1), b = em(i + 1, 1), e = em(i, 0.74, 0.12), f = em(i + 1, 0.74, 0.12), g2 = em(i, 0.42), h = em(i + 1, 0.42); face(a, e, b, sorteia(FORA)); face(b, e, f, sorteia(FORA)); face(e, g2, f, sorteia(MEIO)); face(f, g2, h, sorteia(MEIO)); face(g2, [0, 0, 0], h, sorteia(DENTRO)); }
    const gm = new T.BufferGeometry(); gm.setAttribute('position', new T.Float32BufferAttribute(P, 3)); gm.setAttribute('color', new T.Float32BufferAttribute(C, 3));
    const lodo = new T.Mesh(gm, veu({ vertexColors: true })), borda = new T.Mesh(gm, veu({ color: '#11150a' })), brilho = new T.Mesh(gm, luz({ color: COR.acido })); lodo.position.y = 0.04; borda.position.y = 0.03; borda.scale.setScalar(1.035); brilho.position.y = 0.045; brilho.scale.setScalar(0.6); borda.renderOrder = 1; lodo.renderOrder = 2; brilho.renderOrder = 3; lodo.userData.proprio = true;
    const N2 = 11, bolha = new T.InstancedMesh(BOLHA, new T.MeshToonMaterial({ color: '#96a436', emissive: '#4d5a12', emissiveIntensity: 0.45 }), N2), traco = new T.InstancedMesh(BOLHA, TINTA.clone(), N2); bolha.frustumCulled = traco.frustumCulled = false;
    const bs = Array.from({ length: N2 }, (_, i) => ({ a: Math.random() * 6.28, r: Math.sqrt(Math.random()) * 0.72, s: 0.07 + Math.random() * 0.12, v: 0.7 + Math.random() * 0.8, f: i / N2 }));
    o.add(borda, lodo, brilho, bolha, traco); pocas.push(reg); let vapor = 0, seca = 0;
    nasce(o, dura, (k, dt) => {
      const t = k * dura; if (reg.fim) seca += dt; const abre = 1 - (1 - Math.min(1, t / 0.32)) ** 3, some = Math.min(limitaK((dura - t) / 0.7), limitaK(1 - seca / 0.5)), s = Math.max(0.01, raio * abre * (0.55 + 0.45 * some)), onda = 1 + Math.sin(t * 2.4) * 0.012;
      reg.raio = some > 0.4 ? raio * abre : 0; for (const [m, e] of [[lodo, 1], [borda, 1.035], [brilho, 0.6]]) m.scale.set(s * e * onda, 1, s * e * (2 - onda)); lodo.material.opacity = 0.93 * some; borda.material.opacity = 0.9 * some; brilho.material.opacity = (0.05 + 0.04 * Math.sin(t * 3.1)) * some;
      bs.forEach((b, i) => { const f = (t * b.v + b.f) % 1, e = b.s * (f < 0.85 ? Math.sqrt(f / 0.85) : 0) * abre * some; q.identity(); esc.set(e, e * 0.9, e); const v = V(Math.cos(b.a) * b.r * s, 0.04, Math.sin(b.a) * b.r * s); bolha.setMatrixAt(i, m4.compose(v, q, esc)); traco.setMatrixAt(i, m4.compose(v, q, esc.set(e ? e + 0.012 : 0, e ? e * 0.9 + 0.012 : 0, e ? e + 0.012 : 0))); }); bolha.instanceMatrix.needsUpdate = traco.instanceMatrix.needsUpdate = true;
      vapor -= dt; if (dt && vapor <= 0 && some > 0.5) { vapor = 0.16; const a = Math.random() * 6.28, r = Math.random() * raio * 0.8; estilhaca(V(p.x + Math.cos(a) * r, 0.12, p.z + Math.sin(a) * r), 1, [COR.acido, COR.bile, COR.lodo], { f: 0.9, g: -1.4, t: 0.1, d: 0.8, cima: 2 }); }
      o.visible = some > 0; if (!o.visible) reg.fora = true;
    }, () => { reg.fora = true; });
    return reg;
  }

  /** Meia proa da investida: lâmina em ponta de lança, com o bico na altura do escudo, que abre para trás e fica transparente na cauda. */
  const PROA = (() => {
    const P = [], C = [], n = 7, k = new T.Color(COR.gelo), e = new T.Color(COR.energia), q = (t, h) => { const a = 0.85 * t ** 0.7; return [0.02 + Math.sin(t * 1.35) * 1.05, 1.15 + (h ? a : -a), 1.75 - t * t * 1.9 - t * 0.15]; }, cor = (t) => { c.copy(k).lerp(e, Math.min(1, t * 1.6)); return [c.r, c.g, c.b, 0.6 * (1 - t) ** 1.2]; };
    for (let i = 0; i < n; i++) { const a = i / n, b = (i + 1) / n; for (const [t, h] of [[a, 0], [b, 0], [b, 1], [a, 0], [b, 1], [a, 1]]) { P.push(...q(t, h)); C.push(...cor(t)); } }
    const l = new T.BufferGeometry(); l.setAttribute('position', new T.Float32BufferAttribute(P, 3)); l.setAttribute('color', new T.Float32BufferAttribute(C, 4)); return l;
  })();
  const LASCA = new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute([0, 1.2, 0, -0.7, -0.6, 0, 0.7, -0.6, 0], 3));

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
    estilhaca, anel, clarao, arco, Rastro, onda, terremoto, poca, pocas, escudo, sombra,
    /** Impacto completo de golpe. */
    impacto(p, dir, forte) {
      clarao(p, forte ? COR.forte : COR.golpe, forte ? 0.95 : 0.7); anel(p, forte ? COR.forte : COR.golpe, 0.15, forte ? 1.35 : 0.85, forte ? 0.4 : 0.28); if (forte) anel(p, COR.claro, 0.1, 1.15, 0.3, { lados: 8, fino: true });
      estilhaca(p, forte ? 26 : 13, [COR.golpe, COR.forte, COR.claro, '#ff6a3c'], { f: forte ? 8 : 6, t: forte ? 0.2 : 0.14, dir, alonga: 1.6, d: 0.45, g: 5 });
    },
    /** Golpe que bate na armadura do Bruto e não o interrompe: lascas de pedra e um hexágono de argila. */
    couraca(p, dir) { anel(p, COR.argila, 0.25, 1.05, 0.3); anel(p, COR.claro, 0.15, 0.7, 0.22, { fino: true }); estilhaca(p, 12, ['#7b746f', COR.rocha, '#8f8780', COR.argila], { f: 5.5, t: 0.15, dir, d: 0.55, g: 9 }); },
    /** Marca de ácido: respingos que escorrem e um hexágono fino. */
    marca(p, dir) { anel(p, COR.acido, 0.12, 0.8, 0.34, { fino: true }); estilhaca(p, 12, [COR.acido, COR.bile, COR.lodo], { f: 4, t: 0.13, dir, d: 0.7, g: 10, alonga: 0.8 }); },
    /** O ácido corroendo o corpo: gotas que caem e um fio de vapor. */
    corrosao(p, n = 1) { const o = V(p.x, p.y + 1 + Math.random() * 0.8, p.z); estilhaca(o, 2 + n * 2, [COR.acido, COR.lodo, COR.bile], { f: 1.5, t: 0.1, d: 0.55, g: 8, raio: 0.32, cima: 0.2 }); estilhaca(o, n, [COR.bile, COR.acido], { f: 0.8, t: 0.09, d: 0.6, g: -2.5, raio: 0.3 }); },
    /** Leque de lodo que sai da garra na varredura. */
    lodacal(de, dir) { const base = Math.atan2(dir.x, dir.z); for (let i = 0; i < 9; i++) { const a = base + (i / 8 * 2 - 1) * 1.15, d = V(Math.sin(a), 0.25, Math.cos(a)); estilhaca(V(de.x + d.x * 1.3, 0.75, de.z + d.z * 1.3), 5, [COR.acido, COR.lodo, COR.bile], { f: 6.5, cima: 1, dir: d.normalize(), t: 0.17, d: 0.5, g: 13, alonga: 1.3 }); } },
    /** Baluarte: o escudo engole a pancada. O hexágono fecha e os cacos correm para dentro dele. */
    absorve(p, dir, d) {
      const n = 10 + Math.round(d); anel(p, COR.energia, 1.5, 0.3, 0.34); anel(p, COR.gelo, 1.1, 0.2, 0.42, { fino: true });
      for (let i = 0; i < n; i++) { const a = i / n * 6.283 + Math.random() * 0.4, r = 0.75 + Math.random() * 0.55, o = V(dir.z * Math.cos(a), Math.sin(a), -dir.x * Math.cos(a)); estilhaca(p.clone().addScaledVector(o, r).addScaledVector(dir, -0.25), 1, [COR.energia, COR.gelo, '#8fd8ff'], { f: 0.1, g: 0, t: 0.13, d: 0.3, raio: 0.02, alonga: 1.6 }); lista[prox].v.copy(o).multiplyScalar(-r * 4.2).addScaledVector(dir, 0.8); }
    },
    /** Proa da investida: cunha de luz à frente do escudo, riscos que ficam para trás e poeira dos pés. Some quando a corrida acaba. */
    proa(lut) {
      const o = new T.Group(), abas = [1, -1].map((l) => { const m = new T.Mesh(PROA, luz({ vertexColors: true })); m.scale.x = l; m.renderOrder = 4; o.add(m); return m; }), i = lut.investe; let solta = 0, some = 1;
      nasce(o, 1.2, (k, dt) => {
        if (lut.investe !== i || i.alvo) some = Math.max(0, some - dt * 7); o.visible = some > 0; const t = k * 1.2, abre = Math.min(1, t / 0.1); o.position.set(lut.p.x, lut.p.y, lut.p.z); o.rotation.y = Math.atan2(i.dir.x, i.dir.z); o.scale.set(abre, abre, 0.7 + 0.3 * abre);
        for (const m of abas) m.material.opacity = some * (0.75 + 0.25 * Math.sin(t * 60)); solta -= dt;
        if (dt && some === 1 && solta <= 0) { solta = 0.02; const l = V(-i.dir.z, 0, i.dir.x).multiplyScalar((Math.random() - 0.5) * 1.5), tras = i.dir.clone().negate(); estilhaca(lut.p.clone().add(l).setY(0.5 + Math.random() * 1.5), 2, [COR.energia, COR.gelo], { f: 3, g: 0, t: 0.13, dir: tras, alonga: 3.5, d: 0.3, raio: 0.12, cima: 0 }); estilhaca(lut.p.clone().addScaledVector(l, 0.5).setY(0.1), 2, [COR.poeira, '#c2ad93'], { f: 2.6, g: 2, t: 0.15, d: 0.5, cima: 1.2, dir: tras }); }
      });
    },
    /** O escudo batendo: leque dourado na direção da corrida. */
    trombada(lut, dir, cheio) {
      const p = lut.p.clone().addScaledVector(dir, 1.05).setY(1.35); clarao(p, COR.forte, cheio ? 1.7 : 1.1); anel(p, COR.golpe, 0.3, cheio ? 1.7 : 1.2, 0.4); anel(p, COR.claro, 0.2, cheio ? 1.35 : 0.9, 0.3, { fino: true }); anel(lut.p.clone().addScaledVector(dir, 1), COR.forte, 0.4, 2.4, 0.45, { chao: true });
      for (const l of [-0.8, 0, 0.8]) estilhaca(p, cheio ? 12 : 6, [COR.golpe, COR.forte, COR.claro], { f: 9, t: 0.2, dir: V(dir.x - dir.z * l, 0.25, dir.z + dir.x * l).normalize(), alonga: 2.2, d: 0.45, g: 5 });
    },
    /** Atordoado: hexágonos e lascas douradas girando em volta da cabeça enquanto durar. */
    atordoa(lut) {
      const o = new T.Group(), topo = V(), total = lut.tonto, itens = Array.from({ length: 6 }, (_, i) => { const m = new T.Mesh(i % 2 ? LASCA : HEX, veu({ color: i % 2 ? COR.claro : COR.forte })); m.renderOrder = 5; m.scale.setScalar(i % 2 ? 0.1 : 0.12); o.add(m); return m; }), aro = new T.Mesh(HEXF, veu({ color: COR.golpe })); aro.rotation.x = -Math.PI / 2; aro.scale.setScalar(0.46); o.add(aro);
      nasce(o, total, (k) => {
        const t = k * total, op = lut.tonto > 0 ? Math.min(1, t / 0.12, (total - t) / 0.2) : 0; lut.b.osso('Head', topo); o.position.copy(topo).setY(topo.y + 0.28); o.rotation.z = Math.sin(t * 5) * 0.12; aro.material.opacity = op * 0.55; aro.rotation.z = -t * 3;
        itens.forEach((m, i) => { const a = i / 6 * 6.283 + t * 5.5; m.position.set(Math.cos(a) * 0.46, Math.sin(a * 2 + t * 4) * 0.05, Math.sin(a) * 0.46); m.quaternion.copy(o.quaternion).invert().multiply(camera.quaternion); m.rotateZ(t * 4 + i); m.material.opacity = op; }); o.visible = op > 0;
      });
    },
    bloqueio(p, dir) { anel(p, COR.energia, 0.2, 1.15, 0.32); anel(p, COR.gelo, 0.1, 0.7, 0.24, { fino: true }); estilhaca(p, 12, [COR.energia, COR.gelo, '#8fd8ff'], { f: 5, t: 0.12, dir, alonga: 1, d: 0.35 }); },
    esquiva(p, dir) { anel(p, COR.energia, 0.3, 1.25, 0.4, { chao: true }); estilhaca(p.clone().setY(1), 16, [COR.energia, COR.gelo], { f: 7, g: 0, t: 0.16, dir: dir.clone().negate(), alonga: 3, d: 0.3, raio: 0.6, cima: 0 }); },
    poeira(p, n, f = 2.2) { estilhaca(V(p.x, 0.1, p.z), n, [COR.poeira, '#8a7a6a', '#c2ad93'], { f, g: 2.5, t: 0.13, d: 0.5, cima: 0.8, raio: 0.25 }); },
    limpa() { ondas.length = pocas.length = 0; for (const v of vivos.splice(0)) cena.remove(v.o); },
    passo(dt, limite) {
      passoCacos(dt); passoOndas(dt, limite); for (let i = pocas.length - 1; i >= 0; i--) if (pocas[i].fora) pocas.splice(i, 1);
      for (let i = vivos.length - 1; i >= 0; i--) { const v = vivos[i]; v.t += dt; if (v.t >= v.dur) { v.fim?.(); cena.remove(v.o); v.o.traverse((o) => { o.material?.dispose(); if (o.userData.proprio) o.geometry.dispose(); }); vivos.splice(i, 1); } else v.anda(v.t / v.dur, dt); }
    },
  };
}

// O que o Arauto do Eclipse põe na arena: as zonas de brasa que esperam no chão, o pilar solar que sai delas, o sol negro do Colapso, a corrente viva dos pulsos e o rastro de cinza.
// O fogo é o mesmo de fogo.js, na cor dele; aqui ele quase sempre fica preso: debaixo da cinza, atrás do sol negro, dentro dos elos. Só se solta quando alguém foge.
import * as T from 'three';
import { ELO, linguas } from './fogo.js';
import { jorroDeLava } from './fogareu.js';

const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), CIMA = V(0, 1, 0), limita = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), suave = (x) => { x = limita(x); return x * x * (3 - 2 * x); }, acaso = (a, b) => a + Math.random() * (b - a);
export const BREU = ['#3a3035', '#241e22', '#4d4145', '#171316'], CINZA = ['#5b5052', '#3b3336', '#7a6e6c', '#2a2427'], DOURO = ['#ffe0a0', '#d9a441', '#fff3cf'];

/** Disco de cinza rachada, com a brasa acesa nas fendas. A borda é irregular; `uAceso` clareia as fendas, `uK` é quanto do disco já apareceu. */
const ZONA_F = `uniform float uT,uK,uAceso,uSem;uniform mat3 uTom;varying vec2 vP;
vec2 dado(vec2 p){p+=uSem;p=vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3)));return fract(sin(p)*43758.5453);}
void main(){
  float r=length(vP),a=atan(vP.y,vP.x),borda=.86+.07*sin(a*5.+uSem)+.05*sin(a*11.-uSem*2.)+.03*sin(a*17.+1.3);if(r>borda*uK)discard;
  vec2 q=vP*3.1,n=floor(q),f=fract(q),mg,mr,id;float md=8.;
  for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 g=vec2(i,j),o=dado(n+g);vec2 d=g+o*.86-f;float l=dot(d,d);if(l<md){md=l;mr=d;mg=g;id=n+g;}}
  md=8.;for(int j=-2;j<=2;j++)for(int i=-2;i<=2;i++){vec2 g=mg+vec2(i,j),o=dado(n+g);vec2 d=g+o*.86-f;if(dot(mr-d,mr-d)>.0001)md=min(md,dot(.5*(mr+d),normalize(d-mr)));}
  float s=dado(id).x,puls=.5+.5*sin(uT*(2.2+3.*uAceso)+s*6.28),larg=.05+.055*(1.-r)+.03*uAceso*puls;vec3 pedra=mix(vec3(.018,.012,.015),vec3(.075,.058,.062),floor(s*4.)/3.);
  float calor=limitaC(1.-r*.75)*(.72+.28*puls)+.35*uAceso;vec3 c=pedra;
  if(md<larg)c=calor>.95?vec3(1.,.74,.24):calor>.62?vec3(1.,.28,.03):vec3(.62,.07,.01);else if(md<larg+.05)c=mix(pedra,vec3(.34,.04,.012),.75);
  if(r>borda*uK-.045)c=vec3(.85,.16,.02);
  gl_FragColor=vec4(max(vec3(0.),uTom*c),.96);
#include <colorspace_fragment>
}`.replace('void main', 'float limitaC(float x){return clamp(x,0.,1.);}\nvoid main');
const DISCO = new T.CircleGeometry(1, 40).rotateX(-Math.PI / 2);

/** Sol em estrela, deitado: oito raios compridos e oito curtos, como o halo dele. Raio 1. */
export const ESTRELA_SOLAR = (() => { const P = []; for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2, l = i % 2 ? 0.66 : 1, w = i % 2 ? 0.05 : 0.085, r0 = 0.3, x = Math.cos(a), z = Math.sin(a); P.push(x * r0 - z * w, 0, z * r0 + x * w, x * l, 0, z * l, x * r0 + z * w, 0, z * r0 - x * w); } for (let i = 0; i < 32; i++) { const a = i / 32 * Math.PI * 2, b = (i + 1) / 32 * Math.PI * 2, q = (r, t) => [Math.cos(t) * r, 0, Math.sin(t) * r]; P.push(...q(0.24, a), ...q(0.24, b), ...q(0.29, a), ...q(0.24, b), ...q(0.29, b), ...q(0.29, a)); } return new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(P, 3)); })();

const HALO_LUZ = (() => { const P = [], C = [], N = 40; for (let i = 0; i < N; i++) { const a = i / N * Math.PI * 2, b = (i + 1) / N * Math.PI * 2; for (const [r, t, k] of [[0.95, a, 1], [0.95, b, 1], [1.9, a, 0], [0.95, b, 1], [1.9, b, 0], [1.9, a, 0]]) { P.push(Math.cos(t) * r, Math.sin(t) * r, 0); C.push(1, 1, 1, k * k); } } return new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(P, 3)).setAttribute('color', new T.Float32BufferAttribute(C, 4)); })();
/** O sol eclipsado: uma esfera preta com o fio de ouro em volta e a coroa de chamas saindo de trás. A coroa fica sempre de frente para quem olha.
 *  `poe(R, dt, { coroa, luz })`: raio; quanto as chamas da coroa se esticam; força do clarão em volta. */
export function solNegro(q = (h) => h, { n = 26, dentro = false } = {}) {
  const g = new T.Group(), frente = new T.Group(), bola = new T.Mesh(new T.IcosahedronGeometry(1, 3), new T.MeshBasicMaterial({ color: '#0b080a', fog: false })), fio = new T.Mesh(new T.RingGeometry(0.97, 1.075, 44), new T.MeshBasicMaterial({ color: q('#ffe6a6'), fog: false, side: T.DoubleSide })), clarao = new T.Mesh(HALO_LUZ, new T.MeshBasicMaterial({ color: q('#ff7a1e'), vertexColors: true, transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false, side: T.DoubleSide })), L = linguas(n);
  const cores = [['#fff0b0', '#ff9a2a'], ['#ffc53a', '#e8430f'], ['#ff8a1f', '#a81c06']].map((p) => p.map((h) => new T.Color(q(h)))), M = new T.Matrix4(), Q = new T.Quaternion(), qm = new T.Quaternion(), P = V(), E = V(), Z = V(0, 0, 1); fio.renderOrder = 3; bola.renderOrder = 4; clarao.renderOrder = 2; L.renderOrder = 3;
  for (let i = 0; i < n; i++) L.pinta(i, ...cores[i % 3]); frente.add(clarao, L, fio); g.add(bola, frente); let t = Math.random() * 20; if (dentro) bola.material.side = T.DoubleSide;
  frente.traverse((m) => { if (m.isMesh) m.frustumCulled = false; }); for (const m of [bola, fio, L]) m.userData.proprio = true; L.onBeforeRender = (r, c, camera) => { g.getWorldQuaternion(qm).invert(); frente.quaternion.copy(qm).multiply(camera.quaternion); };
  return { g, bola, frente, poe(R, dt, { coroa = 1, luz = 1 } = {}) {
    t += dt; g.scale.setScalar(Math.max(1e-4, R)); clarao.material.opacity = 0.55 * luz; clarao.scale.setScalar(1 + 0.03 * Math.sin(t * 9) + 0.25 * (coroa - 1)); frente.position.set(0, 0, 0);
    for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + 0.12 * Math.sin(t * 1.3 + i * 2.1), s = (0.34 + 0.16 * Math.sin(t * (7 + i % 5) + i * 1.9) + (i % 4 ? 0 : 0.18)) * coroa; Q.setFromAxisAngle(Z, a - Math.PI / 2 + 0.24 * Math.sin(t * 3 + i)); L.setMatrixAt(i, M.compose(P.set(Math.cos(a) * 0.9, Math.sin(a) * 0.9, -0.04), Q, E.set(0.3 * Math.min(1, coroa), Math.max(0.01, s), 0.18))); } L.instanceMatrix.needsUpdate = true;
  } };
}

export function criarEclipse({ camera, veu, luz, estilhaca, pedras, clarao, anel, racha, lua, fx }) {
  const nasce = (...a) => fx.nasceNaCor(...a), cor = (h) => fx.tinta(h), osso = (b, n) => b.osso(n, V()), a = V(), b2 = V(), d = V(), chao = (p, y = 0) => V(p.x, y, p.z), luas = {};
  const po = (p, n, op) => estilhaca(p, n, CINZA, { f: 1.4, g: 1.2, cima: 0.7, t: 0.1, d: 0.8, raio: 0.3, ...op }), lascas = (p, n, op) => pedras(p, n, BREU, { f: 5, g: 13, d: 0.65, t: 0.11, cima: 1.2, raio: 0.2, ...op });
  /** O disco em volta do sol: três fitas de fogo deitadas, cada uma num passo, com a borda rasgada. Deitado e pouco inclinado: nunca é um anel de pé atrás de alguém. */
  function discoDeFogo() {
    const g = new T.Group(), F = [[1.32, 1.62, '#ffe2a0', 0.95, 1.5], [1.6, 2.15, '#ff9a2a', 0.85, 1.1], [2.05, 2.75, '#c22a08', 0.7, 0.8]].map(([a, b, h, op, v], j) => { const N = 72, P = [], C = [], c = new T.Color(cor(h)), at = (i) => { const w = i / N * 6.283, k = 0.55 + 0.45 * Math.sin(i * 0.7 + j * 2) * Math.sin(i * 0.31 + j), cauda = 0.35 + 0.65 * ((i / N * 3) % 1); return { w, r: a + (b - a) * k, al: cauda }; }; for (let i = 0; i < N; i++) { const p = at(i), q = at((i + 1) % N), w1 = (i + 1) / N * 6.283, cs = (w, r) => [Math.cos(w) * r, 0, Math.sin(w) * r]; P.push(...cs(p.w, a), ...cs(p.w, p.r), ...cs(w1, a), ...cs(p.w, p.r), ...cs(w1, q.r), ...cs(w1, a)); for (const x of [p.al, p.al * 0.5, q.al, p.al * 0.5, q.al * 0.5, q.al]) C.push(c.r, c.g, c.b, x); } const m = new T.Mesh(new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(P, 3)).setAttribute('color', new T.Float32BufferAttribute(C, 4)), new T.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: T.DoubleSide, fog: false, opacity: op })); m.userData.proprio = true; m.frustumCulled = false; m.renderOrder = 5; g.add(m); return { m, v, op }; }); let t = Math.random() * 6; g.rotation.set(0.24, 0, 0.16);
    return { g, poe(R, dt, veloz, op) { t += dt; g.scale.setScalar(Math.max(1e-4, R)); for (const f of F) { f.m.rotation.y -= f.v * veloz * dt; f.m.material.opacity = f.op * op; } } };
  }
  /** O selo do sol no chão: cresce, gira de leve e se apaga. */
  function selo(p, raio, dur = 0.5, tom = '#ffc53a', op = 0.9) { const m = new T.Mesh(ESTRELA_SOLAR, luz({ color: cor(tom) })); m.renderOrder = 3; m.position.set(p.x, 0.05, p.z); const g0 = Math.random() * 0.4; nasce(m, dur, (k) => { m.scale.setScalar(Math.max(0.01, raio * (0.35 + 0.65 * (1 - (1 - k) ** 3)))); m.rotation.y = g0 + k * 0.5; m.material.opacity = op * (1 - k * k); }); }
  /** O pilar solar: a cinza salta, uma coluna estreita de fogo sobe de dentro dela e o selo do sol se abre no piso. */
  function pilar(p, raio = 0.9, alto = 3.2) {
    const c = chao(p), J = jorroDeLava(fx.tomDoFogo()), g = J.g, dur = 0.56; g.position.copy(c); let solta = 0; nasce(g, dur, (k, dt) => { J.poe(raio * 0.62, alto, 1 - (1 - limita(k / 0.2)) ** 3, k < 0.45 ? 1 : 1 - ((k - 0.45) / 0.55) ** 1.5, dt); solta -= dt; if (dt && solta <= 0 && k < 0.7) { solta = 0.03; fx.chama(V(c.x, alto * Math.random() * 0.7, c.z), 1, { f: 2.6, dir: CIMA, abre: 0.4, t: 0.2, d: 0.4, raio: raio * 0.35 }); } });
    selo(c, raio * 2.1, 0.55); clarao(V(c.x, 0.6, c.z), cor('#ffc53a'), 1.1 + raio * 0.6); racha(V(c.x, 0.02, c.z), raio * 1.4, cor('#ff7a1e')); lascas(V(c.x, 0.2, c.z), 12, { f: 6, cima: 2.6, raio: raio * 0.5 }); po(V(c.x, 0.3, c.z), 14, { f: 4.4, cima: 1.6, d: 0.9 }); fx.brasas(V(c.x, 0.8, c.z), 12, { f: 5, cima: 2, d: 0.9 });
  }
  /** Elos que pendem do pulso e chicoteiam: cada nó arrasta o seguinte. `alcance(t)`: metros soltos agora; `vale()`: enquanto o golpe dura. */
  function correnteViva(b, l, metros, dur, quanto, vale) {
    const N = 11, G = 22, m = new T.InstancedMesh(ELO, new T.MeshBasicMaterial({ vertexColors: true, fog: false }), G), p = Array.from({ length: N }, () => V()), o = p.map(() => V()), Q = new T.Quaternion(), Q2 = new T.Quaternion(), M = new T.Matrix4(), E = V(), c = new T.Color(), frio = new T.Color('#3b3236'), quente = new T.Color(cor('#ff8a2a')); m.frustumCulled = false; m.renderOrder = 3; let nasceu = false, tt = 0, some = 0;
    nasce(m, dur + 0.25, (k, dt) => {
      const t = k * (dur + 0.25); tt += dt; if (!vale() || t > dur) some = Math.min(1, some + dt * 9); const L = metros * quanto(t) * (1 - some); m.visible = L > 0.05; b.osso(l + 'ForeArm', a); b.osso(l + 'Hand', b2); d.copy(b2).sub(a).normalize(); if (!nasceu) { nasceu = true; p.forEach((q, i) => { q.copy(b2); o[i].copy(b2); }); }
      if (dt) { p[0].copy(b2); for (let i = 1; i < N; i++) { const q = p[i], w = o[i], x = q.x, y = q.y, z = q.z, at = Math.exp(-2.2 * dt); q.x += (q.x - w.x) * at; q.y += (q.y - w.y) * at - 5 * dt * dt; q.z += (q.z - w.z) * at; q.addScaledVector(d, 9 * dt * dt * i); w.set(x, y, z); if (q.y < 0.05) q.y = 0.05; } const s = L / (N - 1); for (let r = 0; r < 4; r++) for (let i = 1; i < N; i++) { E.copy(p[i]).sub(p[i - 1]); const D = E.length() || 1e-3; p[i].copy(p[i - 1]).addScaledVector(E, s / D); } }
      if (!m.visible) return; const n = Math.min(G, Math.max(3, Math.ceil(L / 0.1)));
      for (let i = 0; i < G; i++) { if (i >= n) { M.makeScale(0, 0, 0); m.setMatrixAt(i, M); continue; } const f = (i + 0.5) / n * (N - 1), j = Math.min(N - 2, Math.floor(f)); E.copy(p[j + 1]).sub(p[j]); const D = E.length() || 1e-3; a.copy(p[j]).addScaledVector(E, f - j); Q.setFromUnitVectors(CIMA, E.divideScalar(D)).multiply(Q2.setFromAxisAngle(CIMA, i % 2 ? 0 : 1.57)); const e = 0.1; m.setMatrixAt(i, M.compose(a, Q, E.set(e, Math.max(e, L / n * 0.95), e))); m.setColorAt(i, c.copy(frio).lerp(quente, limita(0.3 + 0.7 * i / n + 0.25 * Math.sin(tt * 22 - i)))); }
      m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; if (dt && Math.random() < 0.5) fx.brasas(p[N - 1], 1, { f: 1, d: 0.5, t: 0.045 });
    });
  }

  return {
    /** O arco dele: escuro na cauda, fogo no meio e fio de ouro por fora. Liso: é o golpe de quem não tem pressa. */
    luasDoEclipse() { const q = cor('#ff7a1e'); return (luas[q] ??= [lua(2.65, 0.32, cor('#3a0d06'), cor('#ff9a2e'), { fora: cor('#ffe9b0') }), lua(2.3, 0.07, '#1a1013', cor('#ff6a14'))]); },
    seloSolar: selo, pilarSolar: pilar, poDeCinza: po, correnteViva,
    impactoDoEclipse(p, dir, forte) { lascas(p, forte ? 9 : 5, { dir, f: 5.5, cima: 0.7 }); po(p, forte ? 8 : 4, { dir, f: 3, d: 0.5, t: 0.09 }); fx.chama(p, forte ? 7 : 4, { f: 3.6, dir: dir.clone().multiplyScalar(0.8), abre: 0.7, t: forte ? 0.2 : 0.15, d: 0.32, atrito: 4.6 }); fx.brasas(p, forte ? 9 : 5, { f: 4.2, dir, d: 0.55 }); if (forte) anel(p, DOURO[0], 0.15, 1.25, 0.3, { fino: true, perto: 0.9 }); },
    /** Golpe no chão: o selo do sol e a cinza que salta em roda. */
    pancadaDoEclipse(p, raio) { selo(p, raio * 1.25, 0.6, '#ffb02e', 0.8); lascas(V(p.x, 0.15, p.z), 10, { f: 5.5, cima: 2.2, raio: raio * 0.3 }); for (let i = 0; i < 9; i++) { const g = i * 0.698 + Math.random() * 0.4, u = V(Math.cos(g), 0.4, Math.sin(g)); po(V(p.x + u.x * raio * 0.35, 0.12, p.z + u.z * raio * 0.35), 2, { f: 3.6, dir: u, firme: 0.7, d: 0.7 }); if (i % 2) fx.chama(V(p.x + u.x * raio * 0.5, 0.1, p.z + u.z * raio * 0.5), 1, { f: 1.8, dir: CIMA, t: 0.18, d: 0.4 }); } },

    // ---------- Brasa Latente ----------
    /** A zona no chão. Devolve o que a regra usa: `p` (pode andar), `raio`, `fim` (apaga) e `aceso` (quanto as fendas ardem). */
    zonaDeBrasa(p, raio, dura) {
      const Z = { p: chao(p), raio, t: 0, dura, fim: false, aceso: 0.4 }, g = new T.Group(), u = { uT: { value: 0 }, uK: { value: 0 }, uAceso: { value: 0 }, uSem: { value: Math.random() * 40 }, uTom: { value: fx.tomDoFogo() } }, m = new T.Mesh(DISCO, new T.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, vertexShader: 'varying vec2 vP;void main(){vP=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: ZONA_F })), n = 12, L = linguas(n), M = new T.Matrix4(), Q = new T.Quaternion(), E = V(), q = V(); L.userData.proprio = true; m.renderOrder = 1; m.position.y = 0.03; L.renderOrder = 3; g.add(m, L);
      const cores = [['#ffcf45', '#e8430f'], ['#ff8a1f', '#a81c06'], ['#ffa62e', '#c62f0b']].map((c) => c.map((h) => new T.Color(cor(h)))), pts = Array.from({ length: n }, (_, i) => { const w = i * 2.4 + Math.random() * 0.5, r = 0.2 + 0.62 * Math.sqrt((i + 0.5) / n); L.pinta(i, ...cores[i % 3]); return { x: Math.cos(w) * r, z: Math.sin(w) * r, s: 0.11 + 0.1 * Math.random(), f: Math.random() * 6.28, v: 6 + Math.random() * 5 }; }); let solta = 0, some = 0;
      po(V(p.x, 0.1, p.z), 9, { f: 2.4, raio: raio * 0.5 }); anel(chao(p), cor('#ff6a14'), raio * 0.25, raio * 1.1, 0.35, { chao: true, fino: true });
      nasce(g, 14, (k, dt) => {
        Z.t += dt; if (Z.fim || Z.t > Z.dura) { Z.fim = true; some = Math.min(1, some + dt * 3.2); } g.visible = some < 1; if (!g.visible) return; g.position.set(Z.p.x, 0, Z.p.z); const vem = suave(Z.t / 0.3) * (1 - some), fraco = limita((Z.dura - Z.t) / 1.1, 0.25, 1); u.uT.value += dt; u.uK.value = vem; u.uAceso.value = Z.aceso * fraco; m.scale.set(Z.raio, 1, Z.raio);
        pts.forEach((o, i) => { const s = o.s * vem * fraco * (0.75 + 0.35 * Math.sin(u.uT.value * o.v + o.f)) * (0.8 + 0.7 * Z.aceso); Q.setFromAxisAngle(CIMA, o.f); L.setMatrixAt(i, M.compose(q.set(o.x * Z.raio, 0.05 + s * 0.3, o.z * Z.raio), Q, E.set(s, s * 1.5, s))); }); L.instanceMatrix.needsUpdate = true;
        solta -= dt; if (dt && solta <= 0 && !Z.fim) { solta = 0.22; const o = pts[Math.floor(Math.random() * n)]; fx.brasas(V(Z.p.x + o.x * Z.raio, 0.12, Z.p.z + o.z * Z.raio), 1, { f: 0.4, cima: 1.4, g: -1.2, d: 1.2, t: 0.045, raio: 0.05 }); }
      }); return Z;
    },
    detonaZona(Z, forte = 1) { Z.fim = true; pilar(Z.p, Z.raio * (0.85 + 0.15 * forte), 2.9 + 0.8 * forte); },

    // ---------- Colapso Solar ----------
    /** O sol negro entre as mãos, enquanto ele puxa as zonas. `quanto()`: de 0 a 1; negativo: acabou. */
    solDoColapso(lut, quanto) {
      const S = solNegro(cor, { n: 22 }), g = S.g; let some = 0, solta = 0; g.visible = false; nasce(g, 2.4, (x, dt) => { const k = quanto(); if (k < 0) some = Math.min(1, some + dt * 12); g.visible = some < 1 && (k > 0.02 || some > 0); if (!g.visible) return; const R = (0.05 + 0.2 * Math.max(0, k)) * (1 - some) * (1 + 0.04 * Math.sin(x * 150)); const f = V(Math.sin(lut.dir), 0, Math.cos(lut.dir)), peito = osso(lut.b, 'Spine2').addScaledVector(f, 0.45 + R), mao = osso(lut.b, 'RightHand').addScaledVector(f, 0.1); mao.y += 0.16 + R; g.position.copy(peito).lerp(mao, suave((k - 0.35) / 0.5)); S.poe(R, dt, { coroa: 0.8 + 0.7 * Math.max(0, k) });
        solta -= dt; if (dt && solta <= 0 && !some) { solta = 0.02; const v = V().randomDirection(), de = g.position.clone().addScaledVector(v, 0.9 + R * 2); fx.chama(de, 1, { f: 4.2, dir: v.clone().negate(), abre: 0.1, t: 0.1, d: 0.22, sobe: 0, atrito: 0.4, frio: 0.2 }); po(de.addScaledVector(v, 0.3), 1, { f: 4.6, dir: v.negate(), firme: 0.95, g: 0, t: 0.07, d: 0.25, raio: 0.05 }); } });
    },
    /** A cinza e as brasas do chão correm para `ate`. */
    sugaCinza(de, ate, n = 3) { for (let i = 0; i < n; i++) { const o = V(de.x + acaso(-0.7, 0.7), 0.1 + Math.random() * 0.4, de.z + acaso(-0.7, 0.7)), v = ate.clone().sub(o); fx.chama(o, 1, { f: 3 + v.length() * 1.6, dir: v.normalize(), abre: 0.12, t: 0.15, d: 0.3, sobe: 0.4, atrito: 0.8, deita: 0.8 }); po(o, 1, { f: 5, dir: v, firme: 0.9, g: 0, d: 0.35 }); } },
    /** O sol negro no alto: cresce enquanto puxa, com o disco de fogo girando inclinado em volta e o chão rachando embaixo; no fim encolhe de uma vez e cai. `estado()`: o `colapso` do lutador, ou nada quando acabou. */
    solQuePuxa(lut, estado) {
      const C = lut.nat.colapso, S = solNegro(cor, { n: 30 }), e0 = estado(), o = new T.Group(), D = discoDeFogo(), sombra = new T.Mesh(DISCO, new T.ShaderMaterial({ uniforms: { uT: { value: 0 }, uK: { value: 0 }, uAceso: { value: 0.6 }, uSem: { value: Math.random() * 40 }, uTom: { value: fx.tomDoFogo() } }, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, vertexShader: 'varying vec2 vP;void main(){vP=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: ZONA_F })), u = sombra.material.uniforms, mao = osso(lut.b, 'RightHand'), sol = e0.sol.clone(), n = e0.zs.length, chaoR = C.raio + C.maisRaio * n; sombra.renderOrder = 1; sombra.position.set(e0.alvo.x, 0.03, e0.alvo.z); o.add(S.g, D.g, sombra); let some = 0, t = 0, solta = 0;
      nasce(o, 3, (_, dt) => {
        const e = estado(), q = e ? e.t * 60 : 1e3, k = limita(q / C.junta), c = suave((q - C.junta) / C.cai); t += dt; if (!e || e.fim) some = Math.min(1, some + dt * 14); o.visible = some < 1; if (!o.visible) return; const nasceu = suave(q / 9), R = (0.24 + (0.62 + 0.1 * n) * suave(k * 1.15)) * (1 - 0.72 * c) * (1 - some) * (1 + 0.03 * Math.sin(t * 40));
        S.g.position.copy(mao).lerp(sol, nasceu); S.g.position.y -= (C.alto - 0.45) * c * c; S.poe(R, dt, { coroa: 1 + 0.9 * k, luz: 0.8 + 0.6 * k }); D.g.position.copy(S.g.position); D.poe(R, dt, 1.2 + 3 * k + 6 * c, nasceu * (1 - some)); u.uT.value += dt; u.uK.value = suave(k * 1.3) * (1 - some); u.uAceso.value = 0.35 + 1.1 * k + c; sombra.scale.set(chaoR, 1, chaoR);
        solta -= dt; if (dt && solta <= 0 && q < C.junta) { solta = 0.022; const v = V().randomDirection(), de = S.g.position.clone().addScaledVector(v, 1.5 + R * 2.2); fx.chama(de, 1, { f: 6.5, dir: v.clone().negate(), abre: 0.1, t: 0.15, d: 0.26, sobe: 0, atrito: 0.4, frio: 0.2 }); const a = Math.random() * 6.28, p = V(e0.alvo.x + Math.sin(a) * chaoR * Math.random(), 0.1, e0.alvo.z + Math.cos(a) * chaoR * Math.random()); lascas(p, 1, { f: 1, cima: 6 * k, g: -4, d: 0.6, t: 0.07 + 0.05 * k }); }
      });
    },
    /** Quem está sendo puxado: a cinza e as fagulhas se soltam do corpo dele na direção do sol. */
    puxaBrasa(b, sol, dt) { if (Math.random() > dt * 34) return; const p = osso(b, ['Spine2', 'LeftHand', 'RightHand', 'Hips', 'LeftLeg', 'RightLeg'][Math.floor(Math.random() * 6)]), v = sol.clone().sub(p); fx.chama(p, 1, { f: 2 + v.length() * 1.5, dir: v.normalize(), abre: 0.1, t: 0.12, d: 0.3, sobe: 0, atrito: 0.6 }); po(V(p.x, 0.12, p.z), 1, { f: 3.4, dir: v, firme: 0.8, g: 0, d: 0.4 }); },
    /** A queda: o clarão, o pilar de fogo no meio, a parede de chamas que corre até `R` e um pilar por zona que ele engoliu. */
    colapsoSolar(p, R, n) {
      const c = chao(p), J = jorroDeLava(fx.tomDoFogo()), g = J.g, dur = 0.85; g.position.copy(c); let solta = 0; nasce(g, dur, (k, dt) => { J.poe(0.95 + 0.14 * n, 6.4 + 0.6 * n, 1 - (1 - limita(k / 0.16)) ** 3, k < 0.42 ? 1 : 1 - ((k - 0.42) / 0.58) ** 1.5, dt); solta -= dt; if (dt && solta <= 0 && k < 0.6) { solta = 0.02; fx.chama(V(c.x, 5 * Math.random(), c.z), 2, { f: 4, dir: CIMA, abre: 0.7, t: 0.3, d: 0.5, raio: 0.7 }); } });
      const roda = new T.Group(); let foi = 0; nasce(roda, 0.34, (k, dt) => { if (!dt) return; const r = R * (1 - (1 - k) ** 2), m = 9; if (r - foi < 0.55 && k < 0.98) return; foi = r; for (let i = 0; i < m; i++) { const a = (i + Math.random()) / m * 6.283, d = V(Math.sin(a), 0, Math.cos(a)), o = c.clone().addScaledVector(d, r); fx.chama(o.setY(0.15), 2, { f: 4.4, dir: d.clone().setY(1.5).normalize(), abre: 0.35, t: 0.34, d: 0.5, raio: 0.2 }); if (i % 3 === 0) { po(o, 2, { f: 4, dir: d, firme: 0.6, cima: 1 }); lascas(o, 1, { f: 4, dir: d, cima: 2.4 }); } } });
      selo(c, R * 1.12, 0.9); selo(c, R * 0.7, 0.7, '#ff6a14'); clarao(V(c.x, 1, c.z), '#ffffff', 2.4 + 0.3 * n); clarao(V(c.x, 1.1, c.z), cor('#ffb02e'), 4 + 0.4 * n); racha(V(c.x, 0.02, c.z), R, cor('#ff6a14')); fx.cratera(c.clone(), 1.7); lascas(V(c.x, 0.3, c.z), 26 + 5 * n, { f: 9, cima: 4, raio: 0.9, t: 0.17 }); po(V(c.x, 0.4, c.z), 26 + 5 * n, { f: 8, cima: 1.4, d: 1.1, t: 0.15 }); fx.brasas(V(c.x, 1.2, c.z), 26, { f: 7, cima: 3, d: 1.3 }); fx.calor(0.7, 0.9, (m) => { m.position.set(c.x, 0, c.z); m.quaternion.copy(camera.quaternion); m.scale.set(R * 1.5, 5, 1); });
      for (let i = 0; i < n; i++) { const a = i / n * 6.283 + 0.6; fx.geiser(V(c.x + Math.sin(a) * R * 0.62, 0, c.z + Math.cos(a) * R * 0.62), 0.6, 3.2, 0.6, 0.08 + i * 0.06, false); }
    },

    // ---------- corpo ----------
    /** O que se solta dele enquanto anda, ataca e segura as zonas: pouco, e quase tudo pelas costas. */
    eclipsa(b, k, dt) {
      const r = dt * 60; if (Math.random() < (0.035 + 0.12 * k) * r) fx.brasas(osso(b, 'Halo'), 1, { f: 0.5, raio: 0.32, cima: 1.2, g: -1, d: 1.1, t: 0.04 });
      if (Math.random() < 0.05 * r) po(osso(b, Math.random() < 0.5 ? 'LeftHand' : 'RightHand'), 1, { f: 0.4, g: 1, t: 0.045, d: 0.7, raio: 0.08 }); if (k > 0.6 && Math.random() < 0.12 * r) fx.chama(osso(b, 'Queixo'), 1, { f: 0.7, t: 0.08, d: 0.34, raio: 0.05 });
    },
    /** O punho rúnico deixa brasa, e não labareda. */
    riscoDeRuna(b, l, forte) { const p = osso(b, l); fx.brasas(p, forte ? 2 : 1, { f: 0.9, raio: 0.07, d: 0.5, t: 0.05 }); if (forte && Math.random() < 0.5) fx.chama(p, 1, { f: 0.6, t: 0.13, d: 0.24, raio: 0.05, frio: 0.1 }); },
    /** Passo de Cinza: a fumaça escura corre rente ao chão e as brasas ficam. */
    passoDeCinza(o, dir) { po(V(o.x, 0.18, o.z), 4, { f: 1.1, raio: 0.42, t: 0.17, d: 0.75, dir: dir.clone().negate(), g: -0.2, cima: 0.25 }); po(V(o.x, o.y + 0.9, o.z), 2, { f: 1.2, raio: 0.4, t: 0.12, d: 0.55, g: -0.4 }); fx.brasas(V(o.x, 0.12, o.z), 2, { f: 0.7, raio: 0.35, d: 1, t: 0.05 }); if (Math.random() < 0.4) fx.chama(V(o.x, 0.12, o.z), 1, { f: 0.5, t: 0.14, d: 0.4, raio: 0.3, frio: 0.25 }); },
    /** Aparo perfeito: a cinza corre em faixa até os pés de quem bateu e estoura. */
    faixaDeCinza(de, ate) { const L = ate.clone().sub(de).setY(0), n = 5; for (let i = 1; i <= n; i++) { const o = chao(de).addScaledVector(L, i / n); po(chao(o, 0.12), 5, { f: 2.6, cima: 1.6, raio: 0.2 }); fx.chama(chao(o, 0.08), 3, { f: 2.6, dir: CIMA, abre: 0.4, t: 0.2 + 0.03 * i, d: 0.42, raio: 0.15 }); } racha(chao(ate, 0.02), 1.3, cor('#ff7a1e')); fx.geiser(chao(ate), 0.5, 1.5, 0.4); selo(ate, 1.7, 0.5); },
    amostraEclipse() { const S = solNegro(cor, { n: 1 }); S.poe(0.1, 0); const z = new T.Mesh(DISCO, new T.ShaderMaterial({ uniforms: { uT: { value: 0 }, uK: { value: 0 }, uAceso: { value: 0 }, uSem: { value: 0 }, uTom: { value: new T.Matrix3() } }, transparent: true, depthWrite: false, vertexShader: 'varying vec2 vP;void main(){vP=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: ZONA_F })); return [S.g, z]; },
  };
}

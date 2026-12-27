// O tempo do Don Cronos: a fumaça do charuto em fitas curvas de contorno a tinta, os fragmentos quadrados de âmbar que se soltam da pedra e do sobretudo, o mostrador no chão e a fita que rebobina.
// `criarTempo` devolve os efeitos que ./efeitos.js junta ao `fx`; a muralha de antebraços está em ./defesas.js (`chapelaria`) e o charuto, em ./terno.js.
import * as T from 'three';

const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), CIMA = V(0, 1, 0), TAU = Math.PI * 2, limita = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), suave = (x) => { x = limita(x); return x * x * (3 - 2 * x); }, acaso = (a, b) => a + Math.random() * (b - a);
/** Âmbar dourado, cobre, creme e bronze: os fragmentos. */
export const AMBAR = ['#ffc44d', '#ff9226', '#ffe6a0', '#c9761e'];
/** Fumaça: [luz, sombra] de cada fita. */
const FUMO = [['#c2bdca', '#8b8597'], ['#aba5b4', '#777184'], ['#d2cdd9', '#9a94a6']].map((q) => q.map((x) => new T.Color(x)));

// ---------- a fita: uma tira de largura variável que segue o caminho do ar ----------
const GOMOS = 15, FITA = (() => {
  const s = [], c = [], I = []; for (const camada of [0, 1]) { const b = s.length / 2; for (let i = 0; i <= GOMOS; i++) for (const l of [-1, 1]) { s.push(i / GOMOS, l); c.push(camada); } for (let i = 0; i < GOMOS; i++) { const a = b + i * 2; I.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }
  return { fita: new T.Float32BufferAttribute(s, 2), camada: new T.Float32BufferAttribute(c, 1), I };
})();
/** Cada ponto da fita saiu da boca num instante diferente: o caminho dele é o do ar (empurrão que morre, subida, redemoinho), e a fita é a linha que liga todos. Com `sentido` −1 o relógio dela anda ao contrário. */
const VERT = `attribute vec2 fita;attribute float camada;attribute vec3 iO,iD,iA,iB;attribute vec4 iT,iM;uniform float uT;varying float vL,vCam,vS,vK;varying vec3 vA,vB;
vec3 em(float u){vec3 h=iD+vec3(.003,0.,.002),lat=normalize(cross(vec3(0.,1.,0.),h)),fr=cross(lat,vec3(0.,1.,0.));float q=iT.z,a=iM.w*smoothstep(0.,.75,u);return iO+iD*(1.-exp(-u*2.4))/2.4+vec3(0.,iM.z*u,0.)+lat*a*(sin(u*4.6+q)-sin(q))+fr*a*.8*(cos(u*3.9+q*1.7)-cos(q*1.7))+vec3(0.,a*.6*sin(u*5.3+q*2.3),0.);}
void main(){float t=uT-iT.x,vivo=step(0.,t)*step(t,iT.y),k=clamp(t/iT.y,0.,1.);if(iT.w<0.)k=1.-k;float u=max(0.,k*iT.y-fita.x*iM.x);vec3 p=em(u),g=em(u+.05)-em(max(0.,u-.05)),v=cameraPosition-p;vec3 l=cross(g,v);l=l/max(1e-4,length(l));
float forma=pow(max(0.,sin(3.14159*clamp(fita.x*.95+.025,0.,1.))),.65),larg=iM.y*forma*(.62+.38*sin(fita.x*8.+iT.z*3.))*(.3+.9*smoothstep(0.,1.1,u))*(.42+.58*abs(cos(u*2.1+iT.z)))*(1.-smoothstep(.5,1.,k))*smoothstep(0.,.05,k)*vivo;
p+=l*fita.y*(larg+(1.-camada)*.022*smoothstep(.004,.02,larg))+normalize(v)*.012*camada;vL=fita.y;vS=fita.x;vK=k;vCam=camada;vA=iA;vB=iB;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`;
const FRAG = `varying float vL,vCam,vS,vK;varying vec3 vA,vB;void main(){vec3 c=vCam<.5?vec3(.045,.038,.062):mix(vA,vB,step(.12+.3*sin(vS*8.),vL));float some=1.-smoothstep(.55,1.,vS);gl_FragColor=vec4(c,(vCam<.5?.5:.74)*(.25+.75*some)*(1.-.9*smoothstep(.2,.95,vK)));
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`;

/** Placa quadrada fina, clara em cima e escura embaixo. */
const PLACA = (() => { const g = new T.BoxGeometry(1, 1 / 1.5, 0.3).toNonIndexed(), P = g.attributes.normal, C = new Float32Array(P.count * 3); for (let i = 0; i < P.count; i++) C.fill(P.getZ(i) > 0.5 ? 1.12 : P.getY(i) > 0.5 ? 1.3 : P.getZ(i) < -0.5 ? 0.86 : 0.5, i * 3, i * 3 + 3); g.setAttribute('color', new T.BufferAttribute(C, 3)); for (const n of ['uv', 'normal']) g.deleteAttribute(n); return g; })();
/** Mostrador deitado, de raio 1: doze marcas (as das horas cheias maiores) e o aro. */
const chato = (L) => { const P = []; for (const [cx, cz, w, h, a] of L) { const s = Math.sin(a), c = Math.cos(a), q = [[-w, -h], [w, -h], [w, h], [-w, h]].map(([x, z]) => [cx + x * c + z * s, 0, cz - x * s + z * c]); P.push(...q[0], ...q[2], ...q[1], ...q[0], ...q[3], ...q[2]); } return new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(P, 3)); };
const MARCAS = chato(Array.from({ length: 12 }, (_, i) => { const a = i / 12 * TAU, g = i % 3 === 0; return [Math.sin(a) * 0.86, Math.cos(a) * 0.86, g ? 0.03 : 0.016, g ? 0.1 : 0.055, a]; })), ARO = new T.RingGeometry(0.985, 1.02, 48).rotateX(-Math.PI / 2), PONTEIRO = chato([[0, 0.34, 0.026, 0.4, 0]]), CURTO = chato([[0, 0.22, 0.04, 0.28, 0]]);
const DISCO = new T.CircleGeometry(1, 14);
/** A pancada vista de frente: onze pontas desiguais. */
const ESTRELA = (() => { const P = [], n = 11, at = (i) => { const a = i / (n * 2) * TAU, r = i % 2 ? 0.34 : 0.72 + 0.28 * Math.abs(Math.sin(i * 1.7)); return [Math.cos(a) * r, Math.sin(a) * r, 0]; }; for (let i = 0; i < n * 2; i++) P.push(0, 0, 0, ...at(i), ...at((i + 1) % (n * 2))); return new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(P, 3)); })();

export function criarTempo({ cena, camera, nasce, veu, luz, reserva, chapado, estilhaca, pedras, clarao, anel, racha, fantasma }) {
  // ---------- fitas ----------
  const N = 84, geo = new T.InstancedBufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(new Float32Array(FITA.camada.count * 3), 3)); geo.setAttribute('fita', FITA.fita); geo.setAttribute('camada', FITA.camada); geo.setIndex(FITA.I);
  const at = (n, t) => { const a = new T.InstancedBufferAttribute(new Float32Array(N * t), t).setUsage(T.DynamicDrawUsage); geo.setAttribute(n, a); return a; }, iO = at('iO', 3), iD = at('iD', 3), iA = at('iA', 3), iB = at('iB', 3), iT = at('iT', 4), iM = at('iM', 4), u = { uT: { value: 10 } }; geo.instanceCount = N; for (let i = 0; i < N; i++) iT.setXYZW(i, -99, 1, 0, 1);
  const ar = new T.Mesh(geo, new T.ShaderMaterial({ uniforms: u, vertexShader: VERT, fragmentShader: FRAG, transparent: true, depthWrite: false, side: T.DoubleSide, forceSinglePass: true, toneMapped: luz().toneMapped })); ar.frustumCulled = false; ar.renderOrder = 3; ar.visible = false; cena.add(ar); let pf = 0, ate = 0;
  const d0 = V(), p0 = V(), a0 = V(), b0 = V();
  /** Solta `n` fitas em `p`, empurradas para `dir`. `f` empurrão (m/s), `d` duração, `cauda` quanto tempo de ar cabe numa fita, `larg`, `sobe`, `curva` tamanho do redemoinho, `abre` leque, `volta`: corre ao contrário, de fora para `p`. */
  function fitas(p, dir, n = 1, { f = 0.6, d = 1.8, cauda = 0.7, larg = 0.07, sobe = 0.42, curva = 0.12, abre = 0.2, raio = 0.02, volta = false, cor = null, atraso = 0 } = {}) {
    for (let k = 0; k < n; k++) {
      const i = pf = (pf + 1) % N, q = cor ?? Math.floor(Math.random() * 3); d0.copy(dir).add(a0.randomDirection().multiplyScalar(abre)).normalize().multiplyScalar(f * acaso(0.65, 1.2)); p0.copy(p).add(a0.randomDirection().multiplyScalar(raio * Math.random())); const vida = d * acaso(0.8, 1.2), t0 = u.uT.value + atraso + k * 0.012;
      iO.setXYZ(i, p0.x, p0.y, p0.z); iD.setXYZ(i, d0.x, d0.y, d0.z); iT.setXYZW(i, t0, vida, Math.random() * TAU, volta ? -1 : 1); iM.setXYZW(i, Math.min(cauda * 1.55, vida * 0.62) * acaso(0.85, 1.15), larg * acaso(0.4, 0.78), sobe * acaso(0.75, 1.2), curva * acaso(0.7, 1.5)); // comprida e fina: é uma fita, e não uma pluma
      FUMO[q][0].toArray(iA.array, i * 3); FUMO[q][1].toArray(iB.array, i * 3); ate = Math.max(ate, t0 + vida);
    }
    for (const a of [iO, iD, iT, iM, iA, iB]) a.needsUpdate = true;
  }
  // ---------- fragmentos de âmbar ----------
  const placas = reserva(PLACA, 190, chapado({ vertexColors: true, opacity: 1, depthWrite: true })), quadros = (p, n, op = {}) => placas.solta(p, n, op.cores || AMBAR, { f: 2.6, g: 3, d: 0.8, t: 0.075, cima: 0.7, raio: 0.12, ...op });
  // brasas: um ponto de luz por quadro para cada charuto e cada lente
  const NB = 8, brilhos = new T.InstancedMesh(DISCO, luz({ color: '#ffffff' }), NB), m4 = new T.Matrix4(), q4 = new T.Quaternion(), esc = V(), cor = new T.Color(); brilhos.frustumCulled = false; brilhos.renderOrder = 6; m4.makeScale(0, 0, 0); for (let i = 0; i < NB; i++) { brilhos.setMatrixAt(i, m4); brilhos.setColorAt(i, cor.set('#ff8a2a')); } cena.add(brilhos); let nb = 0, sujo = false;
  const brilha = (p, t, c) => { if (nb >= NB) return; brilhos.setMatrixAt(nb, m4.compose(a0.copy(p).lerp(camera.position, 0.02), camera.quaternion, esc.setScalar(t))); brilhos.setColorAt(nb++, cor.set(c)); };
  /** Mostrador de luz deitado em `p`: abre, os ponteiros correm e some. `voltas` negativas andam para trás. */
  function mostrador(p, raio, dur, { voltas = -2, cor: c = AMBAR[0], fica = 0.65, alto = 0.05, gira = 0 } = {}) {
    const o = new T.Group(), ms = [[MARCAS, c], [ARO, AMBAR[1]], [PONTEIRO, '#fff1c4'], [CURTO, AMBAR[0]]].map(([g, x], i) => { const m = new T.Mesh(g, luz({ color: x })); m.renderOrder = 4; m.position.y = 0.002 * i; o.add(m); return m; }); o.position.set(p.x, alto, p.z); o.rotation.y = gira;
    return nasce(o, dur, (k) => { const s = 1 - (1 - Math.min(1, k * 5)) ** 3, v = suave(k * 1.1), op = 1 - limita((k - fica) / (1 - fica)); o.scale.setScalar(Math.max(1e-3, raio * (0.55 + 0.45 * s))); ms[2].rotation.y = -voltas * TAU * v; ms[3].rotation.y = -voltas / 4 * TAU * v + 1; ms.forEach((m, i) => (m.material.opacity = op * s * (i > 1 ? 1 : 0.85))); });
  }
  /** Placas que voltam: nascem espalhadas em volta de `em()` e correm de volta para o corpo, na ordem inversa da explosão. */
  function junta(em, n, raio, dur, { ate: fim = 0.15, sobe = 1 } = {}) {
    const o = new T.InstancedMesh(PLACA, chapado({ vertexColors: true, opacity: 1, depthWrite: true }), n), L = Array.from({ length: n }, () => { const d = V().randomDirection(); d.y = Math.abs(d.y) * 0.8; return { d, r: raio * acaso(0.55, 1.15), t: Math.random() * 0.4, s: acaso(0.035, 0.105), g: Math.random() * TAU, w: acaso(-9, 9), e: V().randomDirection(), h: acaso(-0.7, 0.8) * sobe }; }), z = V(); o.frustumCulled = false; o.renderOrder = 5; L.forEach((_, i) => o.setColorAt(i, cor.set(AMBAR[i % 4])));
    return nasce(o, dur, (k) => { z.copy(em()); L.forEach((x, i) => { const v = limita((k - x.t) / 0.6), w = 1 - v * v, r = x.r * w + fim * (1 - w); a0.copy(x.d).multiplyScalar(r).add(z); a0.y = Math.max(0.05, a0.y + x.h * (0.4 + 0.6 * v)); q4.setFromAxisAngle(x.e, x.g + x.w * w); const s = x.s * Math.min(1, k * 9) * (v >= 1 ? 0 : 1); o.setMatrixAt(i, m4.compose(a0, q4, esc.set(s, s * 1.5, s))); }); o.instanceMatrix.needsUpdate = true; });
  }
  // ---------- a fita de cinema na tela ----------
  let tela = null, parada = false; const presos = new Set(), rebobina = (dur = 0.6) => { if (typeof document === 'undefined') return; tela ??= document.getElementById('fita'); if (!tela) return; tela.style.setProperty('--dur', dur + 's'); tela.classList.remove('corre'); void tela.offsetWidth; tela.classList.add('corre'); };
  const OSSOS = [['Hips', 0.3, -0.75], ['Hips', 0.36, -0.55], ['LeftForeArm', 0.2, 0], ['RightForeArm', 0.2, 0], ['LeftArm', 0.22, 0.1], ['RightArm', 0.22, 0.1]], olho = V(), olho2 = V(), boca = V(), rumo = V();
  /** Boca de quem fuma: um palmo à frente do queixo. */
  const naBoca = (b, p = boca) => { b.osso('Head', p); rumo.set(0, 0.05, 1).applyQuaternion(b.sk.W.Head); return p.addScaledVector(rumo, 0.17); };
  const fx = {
    fitas, quadros, mostrador, rebobina,
    /** Todo quadro: a brasa acesa e o fio de fumaça do charuto. `traga` (0 a 1) aviva a brasa. */
    fuma(b, dt, traga = 0) {
      const c = b.terno; if (!c) return; c.ponta(p0, d0); if (b.pecas.charuto?.brasa?.mostra) { brilha(p0, 0.028 + 0.05 * traga + 0.004 * Math.sin(u.uT.value * 9), traga > 0.4 ? '#ffb45a' : '#ff7a22'); c.tFio = (c.tFio ?? 0) - dt; if (c.tFio <= 0) { c.tFio = acaso(0.34, 0.55); fitas(p0, CIMA, 1, { f: 0.12, d: 2.6, cauda: 1.05, larg: 0.034, sobe: 0.36, curva: 0.085, abre: 0.5 }); } if (traga > 0.5 && Math.random() < dt * 9) quadros(p0, 1, { f: 0.5, g: -0.6, t: 0.02, d: 0.6 }); }
    },
    /** Solta a fumaça devagar pela boca: baforada comprida, para onde a cabeça olha. */
    sopra(b, dt, k = 1) { const c = b.terno; if (!c) return; c.tSopro = (c.tSopro ?? 0) - dt; if (c.tSopro > 0) return; c.tSopro = 0.075; naBoca(b); fitas(boca, rumo, 1, { f: 1.5 * k, d: 2.3, cauda: 0.75, larg: 0.1 * k, sobe: 0.26, curva: 0.2, abre: 0.22 }); },
    /** Uma baforada só, densa, por baixo da aba. */
    baforada(b, forte = 1) { naBoca(b); const n = Math.round(4 * forte); for (let i = 0; i < n; i++) fitas(boca, rumo, 1, { f: 1.25 * forte, d: 1.7, cauda: 0.7, larg: 0.11, sobe: 0.36, curva: 0.3, abre: 0.7, raio: 0.06, atraso: i * 0.07 }); },
    /** Os fragmentos que se soltam aos poucos da barra do sobretudo e da pedra dos braços. */
    fragmenta(b, dt, k = 0) { if (Math.random() > dt * (1.5 + 16 * k)) return; const [n, r, y] = OSSOS[Math.floor(Math.random() * OSSOS.length)]; b.osso(n, p0); const a = Math.random() * TAU; p0.x += Math.cos(a) * r; p0.z += Math.sin(a) * r; p0.y = Math.max(0.1, p0.y + y); quadros(p0, 1, { f: 0.35 + k, g: -0.35, d: 1.7, t: 0.05, cima: 0.9 }); },
    /** As duas lentes acesas. */
    lentes(b, t = 0.06, c = '#ff9a3a') { for (const s of [1, -1]) { b.osso('Head', olho); rumo.set(s * 0.042, 0.155, 0.15).applyQuaternion(b.sk.W.Head); brilha(olho2.copy(olho).add(rumo), t, c); } },
    /** Presença Intimidadora: a baforada densa sob a aba, as lentes acesas e o âmbar que fecha em volta do outro. */
    intimida(b, r) { fx.baforada(b, 1.3); b.acender?.(AMBAR[1], 1.1, true); b.osso('Head', p0); clarao(p0.clone().addScaledVector(rumo.set(0, 0.9, 1).normalize().applyQuaternion(b.sk.W.Head), 0.2), AMBAR[0], 0.5); if (r) { anel(r.p, AMBAR[1], 2.1, 0.5, 0.5, { chao: true }); mostrador(r.p, 1.05, 0.9, { voltas: -0.5, fica: 0.4 }); junta(() => b0.copy(r.p).setY(r.p.y + 1), 16, 1.5, 0.55); } },
    /** Enquanto dura: poucos fragmentos em volta da cabeça do intimidado. */
    pesa(b, dt) { if (Math.random() > dt * 7) return; b.osso('Head', p0); const a = Math.random() * TAU; p0.x += Math.cos(a) * 0.3; p0.z += Math.sin(a) * 0.3; p0.y += 0.32; quadros(p0, 1, { f: 0.15, g: 1.4, d: 0.9, t: 0.045, cima: 0, raio: 0.04 }); },
    /** Impacto dele: placas de âmbar, lascas de basalto e duas fitas que se torcem para longe. */
    impactoDoTempo(p, dir, forte) { quadros(p, forte ? 16 : 7, { f: forte ? 6 : 4.4, g: 7, t: forte ? 0.11 : 0.08, d: 0.65, dir, firme: 0.4 }); pedras(p, forte ? 6 : 2, ['#5a5552', '#3a3836', '#767069'], { f: 5, t: 0.09, dir, d: 0.6, g: 13 }); fitas(p, dir, forte ? 3 : 1, { f: forte ? 1.8 : 1.3, d: 0.9, cauda: 0.4, larg: forte ? 0.12 : 0.09, sobe: 0.5, curva: 0.36, abre: 1.1 }); },
    /** Esmagamento: a explosão de âmbar na ponta do golpe. */
    estouraAmbar(p, dir, forte) { clarao(p, AMBAR[0], forte ? 1.9 : 1.3); anel(p, AMBAR[0], 0.2, forte ? 2 : 1.4, 0.36); quadros(p, forte ? 30 : 18, { f: forte ? 8 : 6, g: 6, t: 0.13, d: 0.8, dir, firme: 0.25, raio: 0.25 }); fitas(p, dir, forte ? 4 : 2, { f: 1.8, d: 1, cauda: 0.45, larg: 0.13, curva: 0.4, abre: 1.4 }); },
    /** Acerto de Contas: o chão racha em ouro, e as doze horas aparecem em volta. */
    fissuras_(p, raio) { racha(p, raio, AMBAR[0]); racha(p, raio * 0.72, '#fff1c4'); mostrador(p, raio * 1.05, 1.15, { voltas: -1 }); clarao(V(p.x, 0.35, p.z), AMBAR[0], 2.2); quadros(V(p.x, 0.15, p.z), 30, { f: 7, cima: 2.4, g: 9, t: 0.14, d: 0.95, raio: 0.45 }); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; fitas(V(p.x + Math.cos(a) * 0.5, 0.1, p.z + Math.sin(a) * 0.5), a0.set(Math.cos(a), 0.12, Math.sin(a)).clone(), 1, { f: 3, d: 1.1, cauda: 0.5, larg: 0.13, sobe: 0.5, curva: 0.36, abre: 0.1 }); } },
    /** Passo de Fumaça: a silhueta borra em fumaça e âmbar. */
    borra(b, dir, n = 1) { b.osso('Spine1', p0); const tras = b0.copy(dir).negate(); if (Math.random() < 0.6) fitas(p0, tras, n, { f: 0.9, d: 1.1, cauda: 0.55, larg: 0.19, sobe: 0.6, curva: 0.42, abre: 1, raio: 0.6 }); quadros(p0, 3 * n, { f: 2.4, g: 0.6, d: 0.7, t: 0.07, dir: tras, raio: 0.5 }); },
    /** O mundo para: o mostrador se abre no chão até `raio`, os ponteiros travam e o âmbar fica pendurado no ar. Anda com o relógio de quem parou o tempo: `passo(dt)`; `marca(p, dir, forte)` deixa um golpe suspenso; `solta()` faz tudo cair de uma vez. */
    paraOTempo(p, raio) {
      const o = new T.Group(), n = 110, ms = [[MARCAS, AMBAR[0]], [ARO, AMBAR[1]], [PONTEIRO, '#fff1c4'], [CURTO, AMBAR[0]]].map(([g, x], i) => { const m = new T.Mesh(g, luz({ color: x })); m.renderOrder = 4; m.position.set(p.x, 0.05 + 0.002 * i, p.z); o.add(m); return m; }), ar_ = new T.InstancedMesh(PLACA, chapado({ vertexColors: true, opacity: 1, depthWrite: true }), n), marcas = [], c = new T.Vector3(p.x, 0, p.z);
      const L = Array.from({ length: n }, (_, i) => { const a = i * 2.4, r = raio * Math.sqrt((i + 0.5) / n); return { x: c.x + Math.cos(a) * r, z: c.z + Math.sin(a) * r, y: 0.25 + 3 * Math.random() ** 1.3, r, s: acaso(0.04, 0.12), g: Math.random() * TAU, e: V().randomDirection() }; }); L.forEach((_, i) => ar_.setColorAt(i, cor.set(AMBAR[i % 4]))); ar_.frustumCulled = false; o.add(ar_); cena.add(o); let t = 0, solto = false;
      const poe = (k, cai) => { const abre = raio * (1 - (1 - Math.min(1, k * 4.5)) ** 3), op = (0.55 + 0.45 * Math.max(0, 1 - k * 2)) * (1 - cai); ms.forEach((m, i) => { m.scale.setScalar(Math.max(1e-3, i < 2 ? abre : abre * 0.9)); m.material.opacity = op * (i > 1 ? 1 : 0.8); }); const trava = 1 - (1 - Math.min(1, k * 2.6)) ** 2; ms[2].rotation.y = -1.6 * TAU * trava + cai * 9; ms[3].rotation.y = -0.6 * TAU * trava + 1 + cai * 3;
        L.forEach((x, i) => { const v = Math.min(1, Math.max(0, (abre - x.r) / 0.8 + 0.2)) * (1 - cai), y = x.y + 0.04 * Math.sin(k * 2 + i) - 2.2 * cai * cai; q4.setFromAxisAngle(x.e, x.g + k * 0.25 + cai * 6); const s = x.s * (abre > x.r - 0.2 ? v : 0); ar_.setMatrixAt(i, m4.compose(a0.set(x.x, Math.max(0.05, y), x.z), q4, esc.set(s, s * 1.5, s))); }); ar_.instanceMatrix.needsUpdate = true;
        for (const m of marcas) { const v = 1 - (1 - Math.min(1, (k - m.t) * 14)) ** 3; m.g.quaternion.copy(camera.quaternion); m.g.rotateZ(m.a + (k - m.t) * 0.15); m.g.scale.setScalar(Math.max(1e-3, m.s * v * (1 + 0.05 * Math.sin(k * 30)))); } };
      clarao(V(p.x, p.y + 1.7, p.z), AMBAR[0], 1.8); poe(0, 0); presos.add(o);
      return {
        passo(dt) { if (solto) return; t += dt; poe(t, 0); },
        /** Um golpe parado no meio: a estrela da pancada e as lascas de âmbar, sem sair do lugar. */
        marca(q, dir, forte) { const g = new T.Group(); for (const [s, h, z] of [[1, AMBAR[1], 0], [0.7, AMBAR[0], 0.01], [0.38, '#fffbe6', 0.02]]) { const m = new T.Mesh(ESTRELA, luz({ color: h })); m.renderOrder = 6; m.scale.setScalar(s); m.position.z = z; g.add(m); } g.position.copy(q).addScaledVector(dir, -0.15); o.add(g); marcas.push({ g, t, s: forte ? 0.95 : 0.62, a: Math.random() * 6, dir: dir.clone(), forte }); },
        solta() { if (solto) return; solto = true; const t0 = t; marcas.forEach((m) => { m.p = m.g.position.clone(); m.g.visible = false; clarao(m.p, AMBAR[0], m.forte ? 1.9 : 1.3); quadros(m.p, m.forte ? 30 : 16, { f: m.forte ? 8 : 6, g: 6, t: 0.13, d: 0.8, dir: m.dir, firme: 0.25, raio: 0.25 }); fitas(m.p, m.dir, 2, { f: 1.8, d: 1, cauda: 0.45, larg: 0.13, curva: 0.4, abre: 1.4 }); }); marcas.length = 0; rebobina(0.5); presos.delete(o); nasce(o, 0.55, (k) => poe(t0, k)); },
      };
    },
    /** A tela enquanto o tempo está parado: tudo em sépia. */
    telaParada(on) { if (on === parada || typeof document === 'undefined') return; parada = on; tela ??= document.getElementById('fita'); tela?.classList.toggle('parou', on); },
    /** O rastro de um instante do passado: a silhueta dele e as placas que caminham para trás. */
    eco(b, k) { fantasma(b, [AMBAR[0], '#8d7a5c'], 0.42, 0.5 - 0.25 * k); b.osso('Spine1', p0); quadros(p0, 4, { f: 1.2, g: -0.5, t: 0.07, d: 0.5, raio: 0.45 }); },
    /** Chegou: tudo o que explodiu volta para o corpo, e a fumaça também. */
    refazTempo(lut) { const em = () => b0.copy(lut.p).setY(lut.p.y + 1.15); junta(em, 54, 2.7, 0.62); mostrador(lut.p, 1.7, 0.75, { voltas: -1.5, fica: 0.4 }); fantasma(lut.b, [AMBAR[2], AMBAR[0]], 0.34, 0.55); em(); for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; fitas(b0, a0.set(Math.cos(a), 0.15, Math.sin(a)).clone(), 1, { f: 3.6, d: 0.62, cauda: 0.3, larg: 0.15, sobe: 0.2, curva: 0.3, abre: 0.3, volta: true }); } },
    juntaTempo: junta,
    amostraTempo: () => [new T.Mesh(PLACA, chapado({ vertexColors: true, opacity: 1, depthWrite: true })), new T.InstancedMesh(DISCO, luz({ color: '#ffffff' }), 1), Object.assign(new T.Mesh(geo, ar.material), { frustumCulled: false })],
    limpaTempo() { for (const o of presos) { cena.remove(o); o.traverse((m) => { if (m.material) m.material.dispose(); if (m.isInstancedMesh) m.dispose(); }); } presos.clear(); fx.telaParada(false); for (let i = 0; i < N; i++) iT.setX(i, -99); iT.needsUpdate = true; ate = 0; for (const e of placas.lista) e.vida = Math.min(e.vida, 0.001); tela?.classList.remove('corre'); },
    passoTempo(dt) { u.uT.value += dt; ar.visible = u.uT.value < ate + 0.05; placas.passo(dt); if (nb || sujo) { m4.makeScale(0, 0, 0); for (let i = nb; i < NB; i++) brilhos.setMatrixAt(i, m4); brilhos.instanceMatrix.needsUpdate = brilhos.instanceColor.needsUpdate = true; sujo = nb > 0; nb = 0; } },
  };
  return fx;
}

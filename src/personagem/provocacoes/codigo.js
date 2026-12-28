// O que as três cenas do Kaelen têm em comum: a trama de linhas que o código abre no chão, o braço que acende por partes e a sucata.
// A trama é um circuito: anda reto, dobra em 45 graus e termina num ponto quadrado. Uma cabeça de luz corre por ela e deixa o sulco aceso atrás.
import * as T from 'three';
import { V, TAU, sorte, limita, passa, peca, junta, bloco, rocha, casco, estado } from './base.js';

export const LARANJA = '#ff7a1a', OURO = '#ffc65a', CLARO = '#fff0d0', QUENTES = [LARANJA, OURO, CLARO], SUCATA = ['#4a4d57', '#2f3139', '#6d6259'];

// ---------- a trama ----------
/** Caminho de circuito de `a` a `b` ([x, z]): dois trechos retos com uma dobra em 45 graus no meio, em lugar sorteado por `s`. */
export function rota(a, b, s = 1) {
  const dx = b[0] - a[0], dz = b[1] - a[1], X = Math.abs(dx), Z = Math.abs(dz), d = Math.min(X, Z), reto = Math.max(X, Z) - d, k = 0.2 + 0.6 * sorte(s), sx = Math.sign(dx), sz = Math.sign(dz), P = [a], anda = (x, z) => P.push([P.at(-1)[0] + x, P.at(-1)[1] + z]), eixo = (n) => (X > Z ? anda(sx * n, 0) : anda(0, sz * n));
  const q = sorte(s + 5) < 0.5 || d < 0.6 ? [d] : [d * 0.4, d * 0.6]; eixo(reto * k * (q[1] ? 0.6 : 1)); anda(sx * q[0], sz * q[0]); if (q[1]) { eixo(reto * k * 0.4); anda(sx * q[1], sz * q[1]); } eixo(reto * (1 - k)); return P.filter((p, i) => !i || Math.hypot(p[0] - P[i - 1][0], p[1] - P[i - 1][1]) > 1e-3);
}
/** Caminhos que saem de `o` e se espalham até o raio `R`, com ramos curtos. */
export function teia(o, n, R, s = 1, { de = 0, ate = TAU } = {}) {
  const L = []; for (let i = 0; i < n; i++) { const a = de + (i + 0.5 + 0.5 * (sorte(i * 3 + s) - 0.5)) / n * (ate - de), r = R * (0.68 + 0.4 * sorte(i * 7 + s)), pts = rota([o[0] + Math.sin(a) * 0.42, o[1] + Math.cos(a) * 0.42], [o[0] + Math.sin(a) * r, o[1] + Math.cos(a) * r], i * 5 + s); L.push({ pts, larg: 1 });
    let anda = 0; for (let j = 1; j < pts.length; j++) { const [p, q] = [pts[j - 1], pts[j]], l = Math.hypot(q[0] - p[0], q[1] - p[1]); if (l > 0.9) { const k = 0.35 + 0.4 * sorte(i + j * 9 + s), u = [(q[0] - p[0]) / l, (q[1] - p[1]) / l], g = sorte(i * 2 + j + s) < 0.5 ? 1 : -1, w = [(u[0] - g * u[1]) * Math.SQRT1_2, (u[1] + g * u[0]) * Math.SQRT1_2], c = 0.35 + 0.6 * sorte(i + j + s * 3), b = [p[0] + u[0] * l * k, p[1] + u[1] * l * k], m = [b[0] + w[0] * c, b[1] + w[1] * c]; L.push({ pts: [b, m, [m[0] + u[0] * c * 0.7, m[1] + u[1] * c * 0.7]], de: anda + l * k, larg: 0.62 }); } anda += l; } }
  return L;
}
const VERT = 'attribute float anda;attribute float lado;varying float vA,vL;void main(){vA=anda;vL=lado;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', FRAG = `uniform vec3 uCor,uClaro;uniform float uFrente,uCauda,uForca,uT;varying float vA,vL;void main(){float x=uFrente-vA,on=step(0.,x),l=abs(vL),cab=on*exp(-x*2.6),fica=uCauda>0.?exp(-x/uCauda):1.;
  float fio=1.-smoothstep(.2,.34,l),halo=pow(1.-l,2.)*.5,pulsa=.8+.2*sin(vA*5.-uT*11.);gl_FragColor=vec4(mix(uCor,uClaro,clamp(fio*.12+cab*.7,0.,1.)),(fio*(.72+.5*cab)+halo*(.55+cab))*fica*on*pulsa*uForca);
  #include <colorspace_fragment>
}`, SULCO = 'uniform float uFrente,uSulco;varying float vA,vL;void main(){gl_FragColor=vec4(.028,.017,.014,step(0.,uFrente-vA)*(1.-smoothstep(.42,.52,abs(vL)))*uSulco);\n#include <colorspace_fragment>\n}';
/** Desenha a trama no chão da cena. `L`: caminhos { pts, de (quanto já se andou quando este começa), larg }. Em `u`: uFrente, até onde a luz chegou, em metros; uCauda, quantos metros ficam acesos atrás dela (0: todos); uForca; uSulco, o risco escuro que fica. */
export function trama(P, L, { larg = 0.13, onde = P.base, cor = LARANJA, y = 0.035 } = {}) {
  const pos = [], an = [], la = [], idx = []; let longe = 0;
  for (const { pts, de = 0, larg: k = 1 } of L) {
    let a = de; const w = larg * k, n0 = pos.length / 3; pts.forEach((p, i) => {
      const f = pts[i - 1], g = pts[i + 1], u = f && [p[0] - f[0], p[1] - f[1]], v = g && [g[0] - p[0], g[1] - p[1]], nu = u && Math.hypot(...u), nv = v && Math.hypot(...v); if (u) a += nu; const t = [(u ? u[0] / nu : 0) + (v ? v[0] / nv : 0), (u ? u[1] / nu : 0) + (v ? v[1] / nv : 0)], m = Math.hypot(...t) || 1, q = Math.min(1.5, u && v ? 2 / m : 1), x = t[1] / m * w * q, z = -t[0] / m * w * q;
      for (const s of [-1, 0, 1]) { pos.push(p[0] + x * s, 0, p[1] + z * s); an.push(a); la.push(s); } if (i) { const b = n0 + i * 3; idx.push(b - 3, b, b - 2, b - 2, b, b + 1, b - 2, b + 1, b - 1, b - 1, b + 1, b + 2); } });
    { const [x, z] = pts.at(-1), r = w * 0.62, b = pos.length / 3; for (const [i, j] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { pos.push(x + i * r, 0.001, z + j * r); an.push(a); la.push(0.12); } idx.push(b, b + 1, b + 2, b, b + 2, b + 3); } longe = Math.max(longe, a); // o ponto quadrado da ponta
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('anda', new T.Float32BufferAttribute(an, 1)); g.setAttribute('lado', new T.Float32BufferAttribute(la, 1)); g.setIndex(idx);
  const u = { uCor: { value: new T.Color(cor) }, uClaro: { value: new T.Color(CLARO) }, uFrente: { value: 0 }, uCauda: { value: 0 }, uForca: { value: 1 }, uT: { value: 0 }, uSulco: { value: 0.7 } }, faz = (fragmentShader, blending, ordem, h) => { const m = new T.Mesh(g, new T.ShaderMaterial({ uniforms: u, vertexShader: VERT, fragmentShader, transparent: true, depthWrite: false, side: T.DoubleSide, forceSinglePass: true, blending })); m.position.y = h; m.renderOrder = ordem; m.frustumCulled = false; m.userData.proprio = true; onde.add(m); return m; };
  return { u, longe, sulco: faz(SULCO, T.NormalBlending, 1, y - 0.006), luz: faz(FRAG, T.AdditiveBlending, 3, y) };
}

// ---------- o braço ----------
/** As partes do corpo dele que acendem sozinhas, na ordem em que a carga sobe da mão ao peito. */
const PARTES = { mao: /^LeftHand/, pulso: /^LeftForeArm/, braco: /^LeftArm$/, ombro: /^(LeftOmbreira|LeftShoulder)$/, peito: /^Spine[12]?$/, cabeca: /^(Neck|Head)/ };
/** Dá a cada parte do corpo a sua própria luz: `luz.mao = 0…1` (acima de 1, um clarão). É o corpo de verdade desenhado outra vez por cima, com `lume`, o que nele está aceso (materiais.js), multiplicado: as linhas que apagam e acendem são as pintadas. Chame `passo()` a cada quadro; `volta()` devolve o corpo como era. */
export function acendeCorpo(P, partes = Object.keys(PARTES), inicio = 0) {
  const luz = {}, R = {}; let dono = true;
  for (const n of partes) {
    const u = estado(P.lume), uLiga = { value: inicio }; u.uBanho.value = 0; R[n] = { u, uLiga, r: P.replica({ u, ossos: PARTES[n], traco: false, sombra: false }) }; luz[n] = inicio;
    for (const { material: m } of R[n].r.malhas) { const antes = m.onBeforeCompile, chave = m.customProgramCacheKey; Object.assign(m, { polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 }); m.onBeforeCompile = (s, re) => { antes.call(m, s, re); s.uniforms.uLiga = uLiga; s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uLiga;').replace('vec3 lume=', 'vec3 lume=(.02+uLiga)*'); }; m.customProgramCacheKey = () => chave.call(m) + '|liga'; }
  }
  return { luz, volta() { dono = false; }, /** `banho`: quanto a luz transborda para as beiradas da peça. */ passo(banho = 0) { for (const n in R) { const k = Math.max(0, luz[n]), { u, uLiga, r } = R[n]; uLiga.value = Math.min(1, k) + 0.3 * Math.max(0, k - 1); u.uBanho.value = n === 'cabeca' ? 0 : n === 'peito' ? 0.3 * banho * k : Math.max(0, k - 1) * 0.16 + banho * k; r.raiz.visible = dono; } } };
}
/** Os pontos de luz do corpo, a partir de um osso, em metros: os olhos, o núcleo do ombro, o do pulso e o do peito. */
export const PONTOS = { olhoE: ['Head', 0.036, 0.112, 0.12], olhoD: ['Head', -0.036, 0.112, 0.12], ombro: ['LeftShoulder', 0.3, -0.05, 0.14], pulso: ['LeftForeArm', 0.2, 0, 0.07], peito: ['Spine2', 0, 0.02, 0.17] };
const q0 = new T.Quaternion(), EIXO = V(0, 1, 0);
/** Onde está um desses pontos agora, no mundo. */
export function ponto(b, n, v = V()) { const [o, x, y, z] = PONTOS[n], w = V(x, y, z); b.osso(o, v); q0.copy(b.sk.W[o]); w.applyQuaternion(q0).applyAxisAngle(EIXO, b.raiz.rotation.y); return v.add(w); }
/** Disco de luz macia de raio 1: forte no meio, some bem antes da borda (sem borda, não vira bola). */
export function luzMacia(n = 24) {
  const R = [0, 0.1, 0.2, 0.32, 0.46, 0.64, 0.82, 1], p = [], c = [], idx = []; R.forEach((r, i) => { for (let j = 0; j < n; j++) { const a = j / n * TAU, f = (1 - r) ** 4; p.push(Math.cos(a) * r, Math.sin(a) * r, 0); c.push(f, f, f); if (i) { const k = (j + 1) % n, o = (i - 1) * n, q = i * n; idx.push(o + j, q + j, q + k, o + j, q + k, o + k); } } });
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('color', new T.Float32BufferAttribute(c, 3)); g.setIndex(idx); return g;
}
/** Halos macios colados nesses pontos: `h.olhoE = 0…` é o tamanho, em metros. */
export function halos(P, nomes, cor = LARANJA) {
  const b = P.lut.b, h = {}, M = {}; for (const n of nomes) { h[n] = 0; M[n] = P.veu(luzMacia(), cor, { op: 0.9, onde: P.raiz, vertexColors: true, ordem: 6 }); }
  return { h, passo() { for (const n in M) { const m = M[n]; m.visible = h[n] > 0.004; if (!m.visible) continue; ponto(b, n, m.position); m.position.lerp(P.cam.position, 0.012); m.quaternion.copy(P.cam.quaternion); m.scale.setScalar(h[n]); } } };
}

// ---------- sucata e pedra ----------
const FERRO = (m, n) => (n.y > 0.45 ? '#8e94a4' : n.y > -0.3 ? '#5e6370' : '#434650'), GASTO = (m, n) => (n.y > 0.45 ? '#b98549' : n.y > -0.3 ? '#8a5833' : '#5f4029'), PEDRA = (m, n) => (n.y > 0.5 ? '#a39a92' : n.y > -0.3 ? '#7c747a' : '#5d565e');
/** Engrenagem, chapa com rebites, viga, mola de cano e biela: o ferro-velho que o código levanta. */
export const FERROS = [
  () => junta(peca(new T.CylinderGeometry(0.2, 0.2, 0.09, 12), FERRO), Array.from({ length: 8 }, (_, i) => peca(bloco(0.1, 0.09, 0.11, 0.015, i), FERRO, { gira: [0, i * 45, 0], em: [Math.sin(i / 8 * TAU) * 0.23, 0, Math.cos(i / 8 * TAU) * 0.23] })), peca(new T.CylinderGeometry(0.07, 0.07, 0.12, 8), LARANJA, { aceso: 1 })),
  () => junta(peca(bloco(0.56, 0.05, 0.4, 0.02, 3, 0.02), GASTO), [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([x, z]) => peca(new T.OctahedronGeometry(0.032), FERRO, { em: [x * 0.22, 0.03, z * 0.14] })), peca(bloco(0.34, 0.02, 0.035, 0.005, 2), LARANJA, { em: [0, 0.028, 0], aceso: 1 })),
  () => junta([-1, 1].map((s) => peca(bloco(0.9, 0.04, 0.2, 0.012, 4), FERRO, { em: [0, s * 0.1, 0] })), peca(bloco(0.9, 0.18, 0.05, 0.012, 5), GASTO)),
  () => junta(peca(new T.CylinderGeometry(0.065, 0.065, 0.62, 8).rotateZ(Math.PI / 2), GASTO), [-1, 1].map((s) => peca(new T.CylinderGeometry(0.095, 0.095, 0.07, 8).rotateZ(Math.PI / 2), FERRO, { em: [s * 0.3, 0, 0] }))),
];
/** Laje do piso, partida, com um pedaço do circuito aceso em cima e a brasa por baixo. */
export const LAJE = (s = 1) => junta(peca(casco(Array.from({ length: 7 }, (_, i) => { const a = (i + 0.6 * sorte(i + s * 9)) / 7 * TAU, r = 0.42 + 0.16 * sorte(i * 3 + s); return [[Math.sin(a) * r, 0.09, Math.cos(a) * r], [Math.sin(a) * r * 0.82, -0.12, Math.cos(a) * r * 0.82]]; }).flat()), PEDRA), peca(rocha(0.2, s + 2, [1.2, 0.8, 1], 10), PEDRA, { em: [0, -0.16, 0] }), [[0.52, -0.02, 0.13, 0], [0.26, 0.17, -0.04, 58], [0.3, -0.1, -0.15, 0], [0.05, 0.25, -0.17, 0]].map(([l, x, z, g], i) => peca(bloco(l, 0.022, i > 2 ? 0.05 : 0.03, 0.004, i), i % 2 ? OURO : LARANJA, { gira: [0, g, 0], em: [x, 0.098, z], aceso: 1 })), peca(rocha(0.13, s + 6, [1.3, 0.8, 1.1], 8), LARANJA, { em: [0.04, -0.27, 0.02], aceso: 1 }));

/** Um corpo que voa, cai, quica e para. */
export function cai(q, dt, g = 15) { if (q.solo || !dt) return false; q.v.y -= g * dt; q.p.addScaledVector(q.v, dt); q.r.addScaledVector(q.w, dt); if (q.p.y < q.chao && q.v.y < 0) { q.p.y = q.chao; const f = -q.v.y; q.v.y *= -0.26; q.v.x *= 0.5; q.v.z *= 0.5; q.w.multiplyScalar(0.4); if (f < 1.3) { q.solo = true; q.v.set(0, 0, 0); } return f > 3 ? f : false; } return false; }
export { limita, passa };

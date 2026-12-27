// Fogo do Guerreiro das Chamas: labaredas facetadas como o cabelo dele (miolo amarelo, corpo laranja, ponta vermelha), lava que jorra do chão, cinzas, correntes em brasa e o Canhão de Supernova.
// As labaredas saem todas de uma fileira só (uma chamada de desenho): dá para soltar centenas sem pesar no celular.
import * as T from 'three';
import { bolaDeFogo, feixeDeFogo, jorroDeLava, solVivo } from './fogareu.js';
import { donoDoFogo, paleta } from './brasa.js';

const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), CIMA = V(0, 1, 0), limita = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), acaso = (a, b) => a + Math.random() * (b - a), suave = (x) => { x = limita(x); return x * x * (3 - 2 * x); };
/** A cor de uma labareda no ponto `k` da vida dela. */
const corDa = (vida, k, o) => { let i = 1; while (i < vida.length - 1 && vida[i][1] < k) i++; const [a, t0] = vida[i - 1], [b, t1] = vida[i]; return o.copy(a).lerp(b, limita((k - t0) / (t1 - t0))); };

/** Língua de fogo: cinco lados, barriga baixa e ponta comprida que torce para trás. Só o claro e o escuro de cada face; a cor vem de `linguas`. */
export const LINGUA = (() => {
  const N = 5, A = [[0, -0.36, 0], [0.27, -0.2, 0], [0.4, 0.06, 0.03], [0.31, 0.42, 0.12], [0.17, 0.82, 0.07], [0, 1.28, -0.12]], P = [], C = [], at = (i, j) => { const [r, y, d] = A[i], a = (j + (i % 2) * 0.5) / N * Math.PI * 2; return [Math.cos(a) * r + d, y, Math.sin(a) * r]; };
  const tri = (a, b, c, t) => { P.push(...a, ...b, ...c); for (let k = 0; k < 9; k++) C.push(t); }, F = A.length - 1;
  for (let i = 0; i < F; i++) for (let j = 0; j < N; j++) { const t = [1, 0.9, 1.06, 0.84, 0.96][(i * 2 + j) % 5]; if (i) tri(at(i, j), at(i + 1, j), at(i, j + 1), t); if (i < F - 1) tri(at(i, j + 1), at(i + 1, j), at(i + 1, j + 1), t * 0.94); }
  return new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(P, 3)).setAttribute('color', new T.Float32BufferAttribute(C, 3));
})();
/** Um punhado de línguas numa malha só. Cada uma tem duas cores (`pinta`): a da barriga, quente, e a da ponta, que já está esfriando. */
export function linguas(n) {
  const ponta = new T.InstancedBufferAttribute(new Float32Array(n * 3).fill(1), 3), mat = new T.MeshBasicMaterial({ vertexColors: true, fog: false }), m = new T.InstancedMesh(LINGUA.clone().setAttribute('ponta', ponta), mat, n), c = new T.Color('#ffffff'); m.frustumCulled = false; for (let i = 0; i < n; i++) m.setColorAt(i, c);
  mat.onBeforeCompile = (s) => { s.vertexShader = s.vertexShader.replace('void main() {', 'attribute vec3 ponta;\nvoid main() {').replace('#include <color_vertex>', '#include <color_vertex>\nvColor.rgb=color*mix(instanceColor.rgb,ponta,smoothstep(0.,1.05,position.y));'); };
  m.pinta = (i, barriga, alto) => { m.setColorAt(i, barriga); alto.toArray(ponta.array, i * 3); m.instanceColor.needsUpdate = ponta.needsUpdate = true; }; return m;
}
/** Elo de corrente: aro oval de oito gomos, deitado ao longo de y. */
export const ELO = (() => { const g = new T.TorusGeometry(0.5, 0.16, 4, 8); g.scale(0.72, 1.15, 1); const q = g.toNonIndexed(), P = q.attributes.position, C = []; for (let i = 0; i < P.count; i += 3) { const t = 0.7 + 0.5 * Math.abs(Math.sin(i * 0.9)); for (let k = 0; k < 3; k++) C.push(t, t, t); } q.setAttribute('color', new T.Float32BufferAttribute(C, 3)); return q; })();

export function criarFogo({ cena, camera, nasce: poeNaCena, veu, luz, estilhaca, pedras, vapor, clarao, anel, racha, cratera, fantasma, escurece }) {
  const p = V(), q = V(), d = V(), u = V(), w = V(), Q = new T.Quaternion(), Q2 = new T.Quaternion(), M = new T.Matrix4(), E = V(), cor = new T.Color(), osso = (b, n) => { const v = V(); b.osso(n, v); return v; };
  /** A paleta de quem está agindo agora (`tinge`). O que nasce guarda a sua e volta a ela a cada quadro: dois guerreiros de cores diferentes não se misturam. */
  let A = paleta(); const nasce = (o, dur, anda, fim) => { const minha = A; return poeNaCena(o, dur, (k, dt) => { const era = A; A = minha; anda(k, dt); A = era; }, fim); };

  // ---------- labaredas ----------
  const N = 420, malha = linguas(N), fria = new T.Color(), L = Array.from({ length: N }, () => ({ p: V(), v: V(), vida: 0, d: 1, t: 1, g: 0, w: 0, fina: 1, atrito: 2, frio: 0, deita: 0, tons: A.vida })); malha.renderOrder = 3; M.makeScale(0, 0, 0); for (let i = 0; i < N; i++) malha.setMatrixAt(i, M); cena.add(malha); let vez = 0;
  /** Solta `n` labaredas em `o`. f: força; dir/abre: para onde e quanto espalha; sobe: empuxo; t: tamanho; d: duração (s); fina: quanto estica; frio: 0 nasce branca de quente, 0,5 nasce laranja; deita: quanto se deita para onde vai, mesmo devagar (sem isso, fogo lento aponta para cima). */
  function chama(o, n, { f = 1.6, dir = null, abre = 0.6, sobe = 3.2, t = 0.16, d: dur = 0.42, raio = 0.08, fina = 1, atrito = 2.4, frio = 0, deita = 0 } = {}) {
    for (let k = 0; k < n; k++) { const e = L[vez = (vez + 1) % N]; e.v.randomDirection().multiplyScalar(abre); if (dir) e.v.add(dir); else e.v.y = Math.abs(e.v.y) + 0.3; e.v.multiplyScalar(f * acaso(0.55, 1.2)); e.p.randomDirection().multiplyScalar(raio * Math.random()).add(o); e.tons = A.vida; e.vida = e.d = dur * acaso(0.65, 1.25); e.t = t * acaso(0.6, 1.3); e.g = sobe; e.w = Math.random() * 6.28; e.fina = fina * acaso(0.85, 1.25); e.atrito = atrito; e.frio = frio; e.deita = deita; }
  }
  function passo(dt) {
    let mexeu = false; L.forEach((e, i) => {
      if (e.vida <= 0) return; mexeu = true; e.vida -= dt; e.v.multiplyScalar(Math.exp(-e.atrito * dt)); e.v.y += e.g * dt; e.p.addScaledVector(e.v, dt); if (e.p.y < 0.04) { e.p.y = 0.04; e.v.y = Math.abs(e.v.y) * 0.4; }
      const k = 1 - Math.max(0, e.vida / e.d), s = e.vida <= 0 ? 0 : e.t * Math.min(1, 0.45 + k * 4) * (k < 0.35 ? 1 : 1 - ((k - 0.35) / 0.65) ** 1.5), a = e.v.length(); // deita para onde vai; parada, aponta para cima
      d.copy(CIMA).lerp(u.copy(e.v).divideScalar(a || 1), Math.max(limita(a * 0.34), e.deita * (1 - 0.6 * k))).normalize(); Q.setFromUnitVectors(CIMA, d).multiply(Q2.setFromAxisAngle(CIMA, e.w)); malha.setMatrixAt(i, M.compose(e.p, Q, E.set(s * (1 - 0.25 * k), s * e.fina * (1 + 0.5 * limita(a * 0.18)), s * (1 - 0.25 * k)))); const h = e.frio + (1 - e.frio) * k; malha.pinta(i, corDa(e.tons, h, cor), corDa(e.tons, Math.min(1, h + 0.3), fria));
    }); if (mexeu) malha.instanceMatrix.needsUpdate = true;
  }
  const brasas = (o, n, op) => estilhaca(o, n, [A.sol, A.fogo, A.magma, A.claro], { f: 2.2, g: -1.8, cima: 1, t: 0.055, d: 0.9, raio: 0.2, ...op });
  const cinzas = (o, n, op) => { estilhaca(o, n, [A.cinza, A.fuligem, '#55494a', '#6d5f5c'], { f: 1.6, g: -0.7, cima: 0.9, t: 0.075, d: 1.1, raio: 0.3, ...op }); };
  const fumaca = (o, n, op) => vapor(o, V(0, 0.6, 0), n, { f: 1.2, r: 0.2, d: 0.9, abre: 0.8, sobe: 1.6, atrito: 2.2, cor: A.fumo, ...op });
  const lava = (o, n, op) => pedras(o, n, [A.sol, A.fogo, A.magma, '#4a3836'], { f: 5, cima: 2.4, t: 0.1, d: 0.8, g: 13, raio: 0.2, ...op });

  // ---------- calor no ar ----------
  /** Onda de calor: a imagem atrás dela treme, como em cima de uma fogueira. Copia a tela pronta para uma textura e a desenha de novo fora do lugar. */
  const tela = new T.FramebufferTexture(4, 4); tela.minFilter = tela.magFilter = T.LinearFilter; let larg = 4, alt = 4; const tam = new T.Vector2(), QUAD = new T.PlaneGeometry(1, 1, 1, 12).translate(0, 0.5, 0);
  const miragem = () => {
    const m = new T.Mesh(QUAD, new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, uniforms: { uTela: { value: tela }, uTam: { value: tam }, uT: { value: 0 }, uF: { value: 0 }, uOk: { value: 0 } }, vertexShader: 'varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: 'uniform sampler2D uTela;uniform vec2 uTam;uniform float uT,uF,uOk;varying vec2 vU;void main(){vec2 s=gl_FragCoord.xy/uTam;float b=smoothstep(0.,.18,vU.x)*smoothstep(1.,.82,vU.x)*smoothstep(0.,.12,vU.y)*smoothstep(1.,.6,vU.y);float a=sin(vU.y*34.-uT*17.)+.6*sin(vU.y*61.+vU.x*13.-uT*29.)+.5*sin(vU.x*27.+uT*11.);vec2 o=vec2(a,.5*a)*.0062*uF*b;gl_FragColor=vec4(texture2D(uTela,s+o).rgb*(1.+.05*b*uF),b*uOk);}' }));
    m.frustumCulled = false; m.renderOrder = 50; m.onBeforeRender = (r) => { r.getDrawingBufferSize(tam); const na = !r.getRenderTarget(); m.material.uniforms.uOk.value = na ? 1 : 0; if (!na) return; if (larg !== tam.x || alt !== tam.y) { larg = tam.x; alt = tam.y; tela.dispose(); tela.image.width = larg; tela.image.height = alt; } r.copyFramebufferToTexture(tela); }; return m;
  };
  function calor(dur, forca, onde) {
    const m = miragem();
    return nasce(m, dur, (k, dt) => { m.material.uniforms.uT.value += dt; m.material.uniforms.uF.value = forca * Math.min(1, k * 8, (1 - k) * 4); onde(m, k); });
  }

  // ---------- jorro do chão ----------
  /** Gêiser de lava: o piso racha, a coluna sobe num estalo, fica em pé um instante e afunda. */
  function geiser(o, raio, alto, dur = 0.55, atraso = 0, luz = true) {
    const J = jorroDeLava(A.tom), g = J.g; g.position.set(o.x, 0, o.z); let abriu = false, solta = 0;
    nasce(g, dur + atraso, (k, dt) => {
      const t = k * (dur + atraso) - atraso; g.visible = t > 0; if (t <= 0) return; const x = t / dur, sobe = 1 - (1 - limita(x / 0.24)) ** 3, some = x < 0.5 ? 1 : 1 - ((x - 0.5) / 0.5) ** 1.6;
      if (!abriu) { abriu = true; racha(V(o.x, 0.02, o.z), raio * 1.5, A.fogo); anel(o, A.sol, raio * 0.4, raio * 2, 0.34, { chao: true }); if (luz) clarao(V(o.x, 0.5, o.z), A.sol, 0.8 + raio); lava(V(o.x, 0.3, o.z), Math.round(9 * raio + 4), { f: 3 + alto * 1.6 }); }
      J.poe(raio, alto, sobe, some, dt);
      solta -= dt; if (dt && solta <= 0 && x < 0.75) { solta = 0.022; chama(V(o.x, alto * Math.random() * sobe * 0.8, o.z), 2, { f: 1.8 + alto * 0.5, dir: CIMA, abre: 0.55, t: 0.12 + raio * 0.16, d: 0.42, raio: raio * 0.5 }); if (Math.random() < 0.4) brasas(V(o.x, alto * 0.6, o.z), 1); }
    });
  }
  /** Explosão de fogo: miolo que incha, labaredas para todos os lados e fuligem. */
  function explode(o, R, dir = null, { cinza = 1 } = {}) {
    const B = bolaDeFogo(R * 0.78, dir, A.tom); B.g.position.copy(o); nasce(B.g, 0.4 + 0.1 * R, B.poe);
    clarao(o, A.sol, R * 1.1); clarao(o, '#ffffff', R * 0.5); anel(o, A.fogo, R * 0.2, R * 1.35, 0.36); chama(o, Math.round(12 + 14 * R), { f: 4.6 * Math.sqrt(R), dir: dir ? dir.clone().multiplyScalar(0.7) : null, abre: 0.9, t: 0.2 + 0.1 * R, d: 0.5, raio: R * 0.25, atrito: 4.4 }); brasas(o, Math.round(10 + 8 * R), { f: 5 + R, g: 1.5, d: 0.9 }); if (cinza) fumaca(o, Math.round(4 + 5 * R), { r: 0.1 + 0.05 * R, f: 2.6, d: 0.7 });
  }
  /** Rastro de fogo do chute: as labaredas ficam por onde o pé passou e sobem. */
  const risco = (a, b, n = 3) => { for (let i = 0; i < n; i++) chama(p.copy(a).lerp(b, i / n).clone(), 1, { f: 0.5, abre: 0.5, t: 0.24, d: 0.46, sobe: 2.4, raio: 0.06, frio: 0.06 }); };

  // ---------- correntes ----------
  /** Correntes em brasa que vão de `de()` a `ate()`. `k(t)`: quanto do caminho já percorreram. Só valem enquanto `vale()`. */
  function correntes(pares, dur, k, vale = () => true) {
    const G = 15, m = new T.InstancedMesh(ELO, new T.MeshBasicMaterial({ vertexColors: true, fog: false }), G * pares.length), a = V(), b = V(); m.frustumCulled = false; m.renderOrder = 3; const frio = new T.Color('#4a4342'), quente = new T.Color(A.q('#ff8a2a'));
    nasce(m, dur, (x, dt) => {
      const t = x * dur; m.visible = vale(); if (!m.visible) return; pares.forEach(([de, ate], j) => { de(a); ate(b); const vai = limita(k(t)), LL = a.distanceTo(b) * vai, n = Math.min(G, Math.max(1, Math.ceil(LL / 0.13))); d.copy(b).sub(a).normalize(); for (let i = 0; i < G; i++) { const f = (i + 0.5) / n, on = i < n && vai > 0.02; q.copy(a).addScaledVector(d, LL * f); q.y -= Math.sin(f * Math.PI) * 0.1 * (1 - vai * 0.6) + 0.02 * Math.sin(t * 40 + i); Q.setFromUnitVectors(CIMA, d).multiply(Q2.setFromAxisAngle(CIMA, i % 2 ? 0 : 1.57)); const s = on ? 0.125 : 0; m.setMatrixAt(j * G + i, M.compose(q, Q, E.set(s, Math.max(s, on ? LL / n * 0.92 : 0), s))); m.setColorAt(j * G + i, cor.copy(frio).lerp(quente, limita(0.35 + 0.65 * Math.sin(f * 3 + t * 14)))); } if (dt && Math.random() < 0.4) brasas(b.clone(), 1, { f: 1.2 }); }); m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true;
    });
  }

  /** Coluna de fogo que fica: quem a pede diz a cada quadro onde está, a grossura e a altura. */
  function colunaDeFogo(onde) {
    const J = jorroDeLava(A.tom), g = J.g; onde.add(g);
    return { g, poe(o, raio, alto, dt) { g.visible = raio > 0.01 && alto > 0.02; if (!g.visible) return; g.position.set(...o); J.poe(raio, alto, 1, 1, dt); } };
  }

  const caminhos = new WeakMap(); // por onde andou cada punho e cada pé, de um quadro para o outro
  const fogo = {
    /** Daqui em diante o fogo é deste lutador. `tinta`: uma cor da folha na paleta dele. */
    tinge(l) { const era = A; A = paleta(donoDoFogo(l)?.b.visual.energia); return era; }, retinge: (era) => { A = era; }, // quem tinge no meio da vez de outro devolve a cor que estava
    tinta: (hex) => A.q(hex), tomDoFogo: () => A.tom, nasceNaCor: nasce, // `nasceNaCor`: o que nasce por aqui fica até o fim com a cor de quem o soltou
    chama, brasas, cinzas, fumaca, lava, geiser, explode, calor, correntes, colunaDeFogo, riscoDeFogo: risco, passoFogo: passo,
    /** Apaga todas as labaredas de uma vez (troca de tela). */
    /** Uma peça de cada tipo que só este arquivo usa, para `prepara` (efeitos.js). */
    amostraFogo() { const elo = new T.InstancedMesh(ELO, new T.MeshBasicMaterial({ vertexColors: true, fog: false }), 1); elo.setColorAt(0, cor); return [bolaDeFogo(1).g, jorroDeLava().g, solVivo().g, feixeDeFogo().g, miragem(), elo]; },
    apagaFogo() { for (const e of L) e.vida = Math.min(e.vida, 0.001); passo(0.01); },
    /** Impacto comum dele: labaredas na direção do golpe e gotas de lava. */
    impactoDeFogo(o, dir, forte) { chama(o, forte ? 14 : 9, { f: forte ? 4.4 : 3.6, dir: dir.clone().multiplyScalar(0.8), abre: 0.85, t: forte ? 0.24 : 0.19, d: 0.38, atrito: 4.5 }); if (!forte) brasas(o, 5, { f: 3.4, dir, d: 0.5 }); lava(o, forte ? 5 : 2, { f: 4, dir, t: 0.07, cima: 1 }); if (forte) fumaca(o, 2, { r: 0.13, dir }); },
    /** O que o corpo dele solta sozinho: a brasa da mão, do antebraço e do cabelo. `k`: Calor, de 0 a 1. */
    arde(b, k, dt) {
      const r = dt * 60; if (Math.random() < (0.1 + 0.34 * k) * r) { const l = Math.random() < 0.55 ? 'Left' : 'Right', a = osso(b, l + 'Hand'), c = osso(b, l + 'ForeArm'); a.lerp(c, l === 'Left' ? Math.random() * 0.25 : 0.2 + Math.random() * 0.6); chama(a, 1, { f: 0.5, abre: 0.5, t: 0.07 + 0.06 * k, d: 0.36, raio: 0.07, frio: 0.08 }); }
      if (Math.random() < (0.05 + 0.2 * k) * r) brasas(osso(b, 'Head').add(V(0, 0.35, 0)), 1, { f: 0.6, raio: 0.16, d: 1.1, t: 0.045 }); if (k > 0.5 && Math.random() < (k - 0.5) * 0.5 * r) cinzas(osso(b, Math.random() < 0.5 ? 'LeftForeArm' : 'RightForeArm'), 1, { f: 0.5, raio: 0.12, t: 0.05 });
    },
    /** Supernova: o corpo pega fogo inteiro. */
    supernova(b, onde) { const o = osso(b, 'Spine2'); explode(o, 1.5); anel(onde, A.sol, 0.5, 4.4, 0.55, { chao: true }); anel(onde, A.fogo, 0.4, 3.2, 0.45, { chao: true }); racha(V(onde.x, 0.02, onde.z), 2, A.fogo); for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283; chama(V(onde.x + Math.cos(a) * 0.7, 0.1, onde.z + Math.sin(a) * 0.7), 3, { f: 2.6, dir: V(Math.cos(a) * 0.5, 1, Math.sin(a) * 0.5), abre: 0.4, t: 0.3, d: 0.6 }); } },
    incendeia(b, dt) { const r = dt * 60; if (Math.random() < 0.75 * r) { const n = ['Hips', 'Spine2', 'LeftLeg', 'RightLeg', 'LeftArm', 'RightArm', 'LeftForeArm', 'RightForeArm', 'Head'][Math.floor(Math.random() * 9)]; chama(osso(b, n), 1, { f: 0.7, abre: 0.6, t: 0.17, d: 0.44, raio: 0.18, frio: 0.12 }); } },
    /** Queima no corpo de quem apanhou. */
    queima(b, n = 2) { for (let i = 0; i < n; i++) chama(osso(b, ['Spine2', 'Hips', 'LeftArm', 'RightArm', 'LeftLeg', 'RightLeg'][Math.floor(Math.random() * 6)]), 1, { f: 0.6, abre: 0.5, t: 0.13, d: 0.42, raio: 0.16, frio: 0.2 }); if (Math.random() < 0.3) fumaca(osso(b, 'Spine2'), 1, { r: 0.09, d: 0.7 }); },
    /** O crânio da ombreira cospe lava. */
    cospe(b, dir) { const o = V(), f = V(); b.cranio(o, f); f.lerp(dir, 0.6).normalize(); clarao(o, A.sol, 0.8); chama(o, 16, { f: 6.5, dir: f, abre: 0.28, t: 0.24, d: 0.4, atrito: 4, sobe: 1 }); lava(o, 12, { f: 7.5, dir: f, t: 0.1, cima: 0.8 }); fumaca(o, 3, { r: 0.12 }); },
    /** O fogo que cada golpe da tabela solta (`jorra`, em golpes.js). */
    jorra(lut, tipo, ponto, dir, forte) {
      const o = lut.p, frente = (z) => V(o.x + dir.x * z, 0, o.z + dir.z * z);
      if (tipo === 'estouro') { explode(ponto.clone().addScaledVector(dir, 0.35), forte ? 1.05 : 0.6, dir); for (let i = 0; i < 3; i++) chama(ponto, 5, { f: 6 + i * 1.6, dir, abre: 0.34, t: 0.22, d: 0.34, atrito: 5, sobe: 0.6 }); }
      else if (tipo === 'canela') { for (let i = 0; i < 3; i++) chama(ponto, 4, { f: 3.4 + i * 1.4, dir, abre: 0.5, t: 0.2, d: 0.34, atrito: 5, sobe: 1.4 }); brasas(ponto, 8, { f: 4 }); geiser(frente(1.5), 0.34, 0.72, 0.34, 0, false); } // a lava espirra no pé do rival, sem erguê-lo; o clarão fica onde a canela bate
      else if (tipo === 'geiser') { geiser(frente(1.55), 0.62, 2.1, 0.5); geiser(frente(2.3), 0.42, 1.4, 0.42, 0.06); }
      else if (tipo === 'coluna') { geiser(frente(0.95), 0.5, 2.7, 0.46); chama(ponto, 12, { f: 5, dir: CIMA, abre: 0.4, t: 0.24, d: 0.5 }); }
      else if (tipo === 'fenda') { const c = frente(1.25); explode(c.clone().setY(0.35), 0.9); cratera(c, 1.5, A.fogo); const lado = V(dir.z, 0, -dir.x); [[1.35, 0, 0], [2.05, 0.5, 0.05], [2.05, -0.5, 0.07], [2.7, 0.05, 0.11]].forEach(([z, x, t], i) => geiser(frente(z).addScaledVector(lado, x), 0.46 - i * 0.05, 1.5 - i * 0.2, 0.42, t)); }
      else if (tipo === 'cranio') fogo.cospe(lut.b, dir);
    },
    /** O punho ou o pé que bate arrasta fogo: as línguas nascem no caminho dele e ficam deitadas para trás. */
    arrasta(b, membro, forte) {
      const m = caminhos.get(b) || {}, a = osso(b, membro), e = (m[membro] ??= { p: V(), t: -1 }); caminhos.set(b, m); const dt = b.t - e.t, L = d.copy(a).sub(e.p).length();
      if (dt > 0 && dt < 0.06 && L / dt > 2.2) { const r = d.multiplyScalar(-0.75 / L).clone(), n = forte ? 3 : 2; r.y += 0.16; for (let i = 0; i < n; i++) chama(q.copy(e.p).lerp(a, (i + Math.random()) / n).clone(), 1, { f: 1.9, dir: r, abre: 0.14, t: forte ? 0.23 : 0.15, d: 0.26, raio: 0.04, fina: 1.5, sobe: 2.4, frio: 0.04, deita: 0.86 }); if (Math.random() < 0.5) brasas(a, 1, { f: 1, d: 0.5 }); }
      e.p.copy(a); e.t = b.t;
    },
    /** Roda de Fogo: a canela inteira deixa uma parede baixa de labaredas atrás do pé. */
    roda(b) { fogo.arrasta(b, 'RightFoot', true); risco(osso(b, 'RightFoot'), osso(b, 'RightLeg'), 2); },

    // ---------- esquiva ----------
    /** O corpo se desfaz em brasas e cinzas. */
    desfazCinzas(b) { for (const n of ['Head', 'Spine2', 'Hips', 'LeftArm', 'RightArm', 'LeftForeArm', 'RightForeArm', 'LeftLeg', 'RightLeg', 'LeftFoot', 'RightFoot']) { const a = osso(b, n); cinzas(a, 4, { f: 1.4, raio: 0.16 }); brasas(a, 3, { f: 1.4, raio: 0.16, d: 0.8 }); } clarao(osso(b, 'Spine2'), A.sol, 1.2); fantasma(b, [A.fuligem, A.magma], 0.3, 0.6); },
    /** E se junta outra vez dentro de uma labareda. */
    refazFogo(b) { const o = b.raiz.position, c = osso(b, 'Spine2'); clarao(c, A.sol, 0.95); anel(V(o.x, 0, o.z), A.fogo, 1.7, 0.4, 0.26, { chao: true }); for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283; chama(V(o.x + Math.cos(a) * 0.45, 0.1 + Math.random() * 0.5, o.z + Math.sin(a) * 0.45), 2, { f: 3, dir: V(-Math.cos(a) * 0.2, 1, -Math.sin(a) * 0.2), abre: 0.2, t: 0.26, d: 0.46 }); } brasas(c, 12, { f: 3, raio: 0.4 }); },
    /** Rastro de fuligem rente ao chão. */
    fuligem(o, dir) { chama(V(o.x, 0.15, o.z), 2, { f: 0.7, abre: 0.6, t: 0.17, d: 0.5, raio: 0.25, frio: 0.15 }); cinzas(V(o.x, o.y + 0.7, o.z), 3, { f: 1, raio: 0.42, dir: dir.clone().negate() }); if (Math.random() < 0.4) fumaca(V(o.x, 0.5, o.z), 1, { r: 0.1, d: 0.55 }); },

    // ---------- agarrão ----------
    /** Dentro da fornalha: o fogo passa do peito dele para o do rival. */
    fornalha(b, alvo, k) { const a = osso(b, 'Spine2'), c = osso(alvo, 'Spine2'); d.copy(c).sub(a).normalize(); chama(a.lerp(c, 0.4), 2, { f: 2.4 + 2 * k, dir: d.clone(), abre: 0.7, t: 0.14 + 0.12 * k, d: 0.34 }); brasas(c, 2, { f: 2 }); if (Math.random() < 0.4) fumaca(c, 1, { r: 0.1 }); },

    // ---------- Catástrofe Solar ----------
    /** A bola que cresce entre as palmas. `lut.canhao` guarda o relógio; some quando a habilidade é cortada. */
    solNasce(lut, antes) {
      const b = lut.b, S = solVivo(A.tom), g = S.g; let solta = 0, some = 0;
      const o = g.position, dur = antes + 2; nasce(g, dur, (x, dt) => {
        const t = x * dur, C = lut.canhao, viva = /^habilidade/.test(b.nomeAcao || '') && b.acao && !(C && C.disparou); if (!viva) some += dt * 9; g.visible = some < 1; if (!g.visible) return; const k = Math.min(1, t / antes) ** 1.5, R = (0.05 + 0.62 * k) * (1 - some) * (1 + 0.05 * Math.sin(t * 60)); if (!some) { osso(b, 'LeftHand').add(osso(b, 'RightHand')).multiplyScalar(0.5); b.osso('LeftHand', p); b.osso('RightHand', q); o.copy(p).add(q).multiplyScalar(0.5).addScaledVector(w.set(Math.sin(lut.dir), 0, Math.cos(lut.dir)), R * 0.85); lut.sol = o; lut.solR = R; }
        g.rotation.set(t * 5, t * 7, 0); S.poe(R, dt); solta -= dt; if (dt && solta <= 0 && !some) { solta = 0.016; const v = V().randomDirection(), de = o.clone().addScaledVector(v, 0.8 + R * 1.4); chama(de, 1, { f: 4.4, dir: v.clone().negate(), abre: 0.12, t: 0.1 + 0.1 * k, d: 0.24, sobe: 0, atrito: 0.6, frio: 0.25 }); chama(o.clone().addScaledVector(v, R), 1, { f: 1.4, abre: 0.6, t: 0.12 + 0.16 * k, d: 0.32, frio: 0.1 }); if (Math.random() < 0.5) brasas(V(lut.p.x + acaso(-1.2, 1.2), 0.05, lut.p.z + acaso(-1.2, 1.2)), 1, { g: -5, f: 1, d: 0.6 }); }
      }); anel(lut.p, A.fogo, 3, 0.4, antes, { chao: true, fino: true }); anel(lut.p, A.sol, 2, 0.3, antes * 0.8, { chao: true, fino: true }); escurece(0.5, antes + 1.3);
    },
    /** O feixe. `vale()`: ainda está saindo; `ate()`: até onde ele chega agora (m), do ponto da boca. */
    feixe(lut, dur, vale, ate) {
      const g = new T.Group(), F = feixeDeFogo(A.tom), ponta = solVivo(A.tom), boca = solVivo(A.tom); g.add(F.g, ponta.g, boca.g);
      const chao = new T.Mesh(new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2).translate(0, 0, 0.5), veu({ color: '#1a100c' })), brasa = new T.Mesh(chao.geometry, luz({ color: A.fogo })), marca = new T.Group(); chao.geometry.userData = {}; chao.userData.proprio = true; chao.renderOrder = 1; brasa.renderOrder = 2; chao.position.y = 0.028; brasa.position.y = 0.036; marca.add(chao, brasa); nasce(marca, dur + 2.4, (k) => { const t = k * (dur + 2.4), s = t < dur ? 1 : 1 - (t - dur) / 2.4; chao.material.opacity = 0.7 * s; brasa.material.opacity = 0.62 * s * s; }); marca.visible = false;
      let fecha = 0, longe = 0, solta = 0, L0 = 1; const f = V(), sopra = V();
      calor(dur + 0.3, 1, (m) => { m.position.set(g.position.x, 0, g.position.z).addScaledVector(f, longe * 0.5); m.quaternion.copy(camera.quaternion); m.position.y = 0.1; m.scale.set(Math.max(3, longe * 1.15), 3.8, 1); m.visible = longe > 1; });
      nasce(g, dur + 0.35, (x, dt) => {
        const t = x * (dur + 0.35); f.set(Math.sin(lut.b.raiz.rotation.y), 0, Math.cos(lut.b.raiz.rotation.y)); if (!vale()) fecha = Math.min(1, fecha + dt * 6); g.visible = fecha < 1 && t > 0; if (!g.visible) return; if (lut.sol && !fecha) g.position.copy(lut.sol); L0 = ate(); longe += (L0 - longe) * (1 - Math.exp(-26 * dt)); g.quaternion.setFromUnitVectors(sopra.set(0, 0, 1), f); const R = 0.62 * (1 - fecha) * (0.6 + 0.4 * limita(t / 0.08)) * (1 + 0.05 * Math.sin(t * 90) + 0.04 * Math.sin(t * 57));
        F.poe(R, Math.max(0.01, longe), dt); ponta.g.position.z = longe; ponta.poe(R * 1.55 * (1 + 0.12 * Math.sin(t * 70)), dt); boca.poe(R * 1.3 * (1 + 0.08 * Math.sin(t * 80)), dt);
        marca.visible = true; marca.position.set(lut.p.x, 0, lut.p.z).addScaledVector(f, 0.7); marca.rotation.y = lut.b.raiz.rotation.y; const m2 = Math.max(marca.scale.z, longe); if (!fecha) { chao.scale.set(1.25, 1, m2); brasa.scale.set(0.5 + 0.12 * Math.sin(t * 22), 1, m2); }
        solta -= dt; if (!dt || solta > 0 || fecha) return; solta = 0.016; const lado = u.set(f.z, 0, -f.x), pt = g.position.clone().addScaledVector(f, longe); for (let i = 0; i < 4; i++) { const z = Math.random() * longe, a = Math.random() * 6.28, o = g.position.clone().addScaledVector(f, z).addScaledVector(lado, Math.cos(a) * R * 1.05); o.y += Math.sin(a) * R * 1.05; chama(o, 1, { f: 5, dir: f.clone().multiplyScalar(0.9).add(V(0, 0.2, 0)), abre: 0.4, t: 0.3, d: 0.34, atrito: 3 }); }
        chama(pt, 3, { f: 5.5, abre: 1, dir: f.clone().multiplyScalar(-0.3), t: 0.36, d: 0.4, atrito: 3.4 }); const z = Math.random() * longe, c = V(g.position.x + f.x * z, 0.05, g.position.z + f.z * z); if (Math.random() < 0.5) lava(c, 1, { f: 3.4, t: 0.09 }); if (Math.random() < 0.35) fumaca(c, 1, { r: 0.24, d: 0.9 }); chama(c, 1, { f: 1.2, t: 0.24, d: 0.5 }); if (Math.random() < 0.3) cinzas(c.setY(1), 2, { raio: 0.6 });
      });
    },
    /** O fim do feixe: o sol cai em cima do rival. */
    catastrofe(o, R) {
      const c = V(o.x, 0.9, o.z); explode(c, R * 0.95); clarao(c, '#ffffff', R * 0.9); for (const [k, h, dur, cc] of [[1.35, 0, 0.5, A.sol], [1.05, 0, 0.42, A.fogo], [1.7, 1, 0.7, A.claro]]) anel(V(o.x, 0, o.z), cc, 0.5, R * k, dur, { chao: true, fino: !!h }); cratera(V(o.x, 0, o.z), R * 0.7, A.fogo); geiser(V(o.x, 0, o.z), 1.1, 4.4, 0.75); for (let i = 0; i < 7; i++) { const a = (i + Math.random() * 0.5) / 7 * 6.283, r = R * acaso(0.45, 0.8); geiser(V(o.x + Math.cos(a) * r, 0, o.z + Math.sin(a) * r), 0.42, acaso(1.2, 2.2), 0.5, 0.05 + i * 0.03); }
      lava(c, 26, { f: 10, t: 0.16, d: 1.1, raio: 0.6 }); brasas(c, 34, { f: 8, g: 0, d: 1.4, raio: 0.8, t: 0.08 }); fumaca(c, 12, { r: 0.4, f: 4, d: 1.3 }); calor(0.9, 1.2, (m) => { m.position.set(o.x, 0, o.z); m.quaternion.copy(camera.quaternion); m.scale.set(R * 2.4, 5, 1); });
    },
    /** Vitória: o fogo sobe das duas mãos. */
    ofereceFogo(b, k) { for (const l of ['Left', 'Right']) { const a = osso(b, l + 'Hand').add(V(0, 0.08, 0)); chama(a, 1 + (Math.random() < k ? 1 : 0), { f: 2.2 + 2 * k, dir: CIMA, abre: 0.25, t: 0.16 + 0.14 * k, d: 0.5, raio: 0.06 }); if (Math.random() < 0.3) brasas(a, 1); } },
  };
  return fogo;
}

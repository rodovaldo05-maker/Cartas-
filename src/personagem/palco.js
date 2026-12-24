// O que toda provocação grandiosa tem em comum: a hora de nascer, abrir e sumir, e o cenário em volta (clarão em pontas, sinais no chão, labaredas e a redoma que escurece o fundo).
// Quem muda de um lutador para outro é a figura: ./florada.js (Laminar Lord) e ./assombro.js (os demais).
import * as T from 'three';

export const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), TAU = Math.PI * 2, RAD = Math.PI / 180, limita = (x) => Math.min(1, Math.max(0, x)), suave = (x) => { x = limita(x); return x * x * (3 - 2 * x); };
/** Passa do ponto e volta: a figura estala ao abrir. */
export const mola = (x) => { x = limita(x); return 1 + 2.4 * (x - 1) ** 3 + 1.4 * (x - 1) ** 2; };
export const TINTA = '#14040a', LUZ = V(0.34, 0.42, 0.84).normalize();
export const proprio = (m) => { m.userData.proprio = true; return m; }, hex = (c) => '#' + c.getHexString();
export const pinta = (P, C) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); return g; };
export const chapado = (op) => new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide, fog: false, ...op });
/** Contorno a tinta: a mesma peça, inchada e vista por dentro. */
export function casca(g, larg = 0.02, cor = TINTA) { const t = new T.Mesh(g, new T.MeshBasicMaterial({ color: cor, side: T.BackSide, fog: false })), l = larg.toFixed(4); t.material.onBeforeCompile = (s) => { s.vertexShader = s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>\ntransformed += normal * ${l};`); }; t.material.customProgramCacheKey = () => 'casca' + l; return t; }

export function criarPalco({ cena, vivos, veu, luz }) {
  const NC = 16, estrela = (() => { const s = new T.Shape(), n = 22; for (let i = 0; i < n * 2; i++) { const r = i % 2 ? 0.6 : 0.8 + 0.2 * Math.abs(Math.sin(i * 1.7)), a = i * Math.PI / n; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } return new T.ShapeGeometry(s); })(), chama = (() => { const g = new T.ConeGeometry(0.17, 1, 4, 1, true); g.translate(0, 0.5, 0); return g; })(), HEXA = new T.RingGeometry(0.965, 1, 6, 1), REDOMA = new T.IcosahedronGeometry(1, 3);

  /** Faz `raiz` viver enquanto o lutador provoca (`golpe.aura`): se ele for interrompido, a figura murcha onde estiver.
   *  `estala()` roda uma vez, na hora de abrir; `anda(e)`, a cada quadro: { t, dt, relogio, vivo, nasce 0–1, aberto, x: tempo desde a abertura em unidades de 0,4 s, murcha 0–1, treme }. */
  function ritual(lut, { cresce, abre, solta }, raiz, { estala, anda }) {
    const b = lut.b; let relogio = 0, fim = 0, pressa = 1, estalou = false, t = 0; const reg = { o: raiz, t: 0, dur: 30, fim: null };
    reg.anda = (_, dt) => {
      relogio += dt; const vivo = !fim && lut.golpe?.aura; if (vivo) t = b.tAcao; else if (!fim) { fim = 1e-6; pressa = 1.9; } if (fim) fim += dt * pressa; if (fim && !estalou && t < abre) t = Math.max(0, t - dt * 4); if (vivo && t > solta && !fim) fim = 1e-6;
      const murcha = fim ? limita(fim / 0.75) : 0, nasce = suave((t - cresce) / (abre - cresce - 0.12)), x = (t - abre) / 0.4, aberto = estalou || t >= abre; if (fim > 0.8) { reg.dur = 0; return; }
      if (!dt) { raiz.visible = false; return; } raiz.visible = true; if (aberto && !estalou) { estalou = true; estala(); }
      anda({ t, dt, relogio, vivo, nasce, aberto, x, murcha, treme: !aberto && t > cresce ? nasce : 0, junta: limita((t - cresce * 0.7) / 0.35) * (1 - murcha) });
    };
    cena.add(raiz); vivos.push(reg); reg.anda(0, 0); return reg;
  }
  /** Raiz da figura: atrás do lutador, virada para onde ele olha. */
  function atras(lut, longe = 1.15) { const raiz = new T.Group(); raiz.position.copy(lut.p).setY(0).addScaledVector(V(Math.sin(lut.dir), 0, Math.cos(lut.dir)), -longe); raiz.rotation.y = lut.dir; return raiz; }
  /** O cenário. `figura`: grupo que carrega o clarão em pontas; `k`: paleta { meio, ponta, sombra }; `R`: tamanho do clarão. Devolve a função que o anima com o `e` do ritual. */
  function palco(raiz, figura, k, { R = 2.3, frente = 1.15, fundo = -0.42, escuro = 0.58 } = {}) {
    const halos = [[k.sombra, 1.42, 0.62], [k.meio, 1.16, 0.5]].map(([c, r, o], i) => { const m = new T.Mesh(estrela, veu({ color: c, opacity: o })); m.position.z = fundo + i * 0.06; m.renderOrder = 1 + i; m.userData = { r, o }; figura.add(m); return m; });
    const sinais = [[1.05, 0.7], [1.75, -0.45], [2.7, 0.25]].map(([r, w]) => { const m = new T.Mesh(HEXA, luz({ color: k.ponta, opacity: 0 })); m.rotation.x = -Math.PI / 2; m.position.set(0, 0.05, frente); m.renderOrder = 3; m.userData = { r, w }; raiz.add(m); return m; }), L = new T.InstancedMesh(chama, veu({ color: '#ffffff', opacity: 0.5 }), NC); L.position.set(0, 0, frente); L.frustumCulled = false; L.renderOrder = 4; raiz.add(L);
    const redoma = new T.Mesh(REDOMA, new T.MeshBasicMaterial({ color: k.sombra.clone().multiplyScalar(0.55), side: T.BackSide, transparent: true, opacity: 0, depthWrite: false, fog: false })); redoma.position.set(0, 0, frente); redoma.scale.setScalar(9.5); redoma.renderOrder = -1; raiz.add(redoma);
    const o = new T.Object3D(), c = new T.Color(); for (let i = 0; i < NC; i++) L.setColorAt(i, c.copy([k.meio, k.ponta, k.sombra, k.meio][i % 4])); const quando = Array.from({ length: NC }, (_, i) => ({ a: i / NC * TAU + Math.random() * 0.3, r: 0.5 + Math.random() * 0.32, f: Math.random(), h: 1.1 + Math.random() * 1.3 }));
    return ({ relogio, aberto, x, murcha, nasce, junta }) => {
      halos.forEach((m, i) => { const s = R * m.userData.r * (aberto ? limita(mola(x * 0.9)) * (1 + 0.03 * Math.sin(relogio * (13 + i * 5))) : 0) * (1 - 0.4 * murcha); m.scale.setScalar(Math.max(1e-4, s)); m.rotation.z = relogio * (i ? 0.5 : -0.35); m.material.opacity = m.userData.o * (1 - murcha); });
      sinais.forEach((m) => { m.scale.setScalar(m.userData.r * (0.7 + 0.3 * junta) * (1 + 0.03 * Math.sin(relogio * 8 + m.userData.r))); m.rotation.z = relogio * m.userData.w; m.material.opacity = 0.75 * junta; });
      quando.forEach((q, i) => { const f = (q.f + relogio * 1.7) % 1, h = q.h * (0.35 + 0.65 * f) * junta * (aberto ? 1.15 : 0.8), l = Math.max(1e-4, (1 - f) ** 0.8 * junta); o.position.set(Math.cos(q.a + relogio * 0.6) * q.r, f * 0.9, Math.sin(q.a + relogio * 0.6) * q.r); o.rotation.set(0, q.a, 0.12 * Math.sin(q.a * 3)); o.scale.set(l, Math.max(1e-4, h), l); o.updateMatrix(); L.setMatrixAt(i, o.matrix); }); L.instanceMatrix.needsUpdate = true;
      redoma.material.opacity = escuro * (aberto ? 1 : 0.55 * nasce) * (1 - murcha);
    };
  }
  return { ritual, atras, palco };
}

/* Byakuro: entrada (mão no cabo, mão na bainha) e finalização (levanta do trono, um corte de cada tigre, embainha). */
var bkChegada = (() => {
  const pes = { pE: [0.07, -0.05, 14, 2, 6], pD: [0.06, 0.07, 6, 0, 6] }, maos = { L: { boca: 1, c: 60 }, mL: 0.5, R: { cabo: 0, c: 54 }, mR: 0.85 };
  const ie2 = (y, qr, t, c, o = {}) => ({ q: [0, y, 0], qr, t, c, olho: 0.6, ...maos, ...pes, ...o });
  return {
    passeio: { dur: 1 / 0, anda: true, ginga: 0.7, quadros: [[0, ie2(0.97, [-1, 0, 0], [0, -3, 0], [5, 2, 0], { olho: 0.5 })]] },
    entrada: { dur: 5.3, quadros: [
      [0, ie2(0.965, [-1, 0, 0], [0, -3, 0], [5, 2, 0], { olho: 0.5 })],
      [0.9, ie2(0.96, [0, -6, 0], [2, -4, 0], [13, -4, 0], { olho: 0, pD: [0.06, 0.12, 4, 0, 6] })],
      [1.5, ie2(0.955, [1, -8, 0], [3, -5, 0], [15, -4, 0], { olho: 0, saya: 3, pD: [0.06, 0.13, 4, 0, 6] })],
      [1.68, ie2(0.95, [1, -9, 0], [3, -6, 0], [14, -4, 0], { olho: 0, saya: 7, R: { cabo: 0.13, c: 58 }, pD: [0.06, 0.13, 4, 0, 6] }), 1],
      [2.3, ie2(0.95, [1, -9, 0], [2, -5, 0], [4, 2, 0], { olho: 0.8, saya: 7, R: { cabo: 0.14, c: 58 }, pD: [0.06, 0.13, 4, 0, 6] })],
      [3.3, ie2(0.955, [0, -7, 0], [0, -4, 0], [-4, 4, 3], { olho: 1, saya: 6, R: { cabo: 0.14, c: 58 }, pD: [0.06, 0.12, 4, 0, 6] })],
      [3.62, ie2(0.955, [0, -7, 0], [1, -4, 0], [-3, 2, 2], { olho: 1, saya: 2, R: { cabo: 0, c: 54 }, pD: [0.06, 0.12, 4, 0, 6] }), 1],
      [5.3, ie2(0.965, [0, -4, 0], [-1, -4, 0], [-4, 2, 0], { olho: 1 })]] }
  };
})();
var bkFim = { dur: 8.6, corte: 3.9, clique: 6.1, racha: 6.14 };
var bkRemate = (() => {
  const { senta, pe } = bkSentado, boca = { boca: 1, c: 66 }, fundo = { pD: [0.05, 0.5, 2, 0, 10], pE: [0.09, -0.36, 30, 24, 8] }, fim = { pD: [0.05, 0.56, 2, 0, 11], pE: [0.07, -0.4, 30, 44, 4] };
  return { de: 2.2, dur: bkFim.dur, toca: [[1.42, 2.75, "Left", "Hips", [0, 0, 0], [0.5, 0.2, 0.22]], [1.56, 2.62, "Right", "Head", [-0.175, -0.125, 0.06]]], quadros: [
    [2.5, senta({ c: [6, 0, -4] })],
    [2.95, { ...senta(), q: [0, 0.9, -0.36], qr: [12, 0, 0], t: [18, 0, 0], c: [-8, 0, 0], R: [26, -46, 0.84, 34, 20], L: [26, -48, 0.86, 30, 20], pE: [0.1, -0.1, 8, 0, 8, 0.1], pD: [0.1, 0.02, 12, 0, 8, 0.1] }],
    [3.25, pe({ q: [0, 0.94, 0], c: [6, 0, 0], R: { cabo: 0, c: 54 }, L: boca })],
    [3.58, { q: [0, 0.76, -0.04], qr: [14, 34, 0], t: [18, 20, 0], c: [-4, -14, 0], olho: 1, R: { cabo: 0.1, c: 54 }, L: boca, saya: 10, mL: 0.7, mR: 1, ...fundo }],
    [3.84, { q: [0, 0.73, -0.06], qr: [16, 40, 0], t: [21, 26, 0], c: [-4, -20, 0], olho: 1, R: { cabo: 0.13, c: 54 }, L: boca, saya: 12, mL: 0.7, mR: 1, ...fundo }],
    [3.93, { q: [0.02, 0.74, 0.28], qr: [12, 2, 0], t: [9, -8, 0], c: [-4, 2, 0], olho: 1, R: [-2, 2, 0.985, 62, 0], lan: [8, 0], L: [88, -30, 0.84, 48, 44], dL: "tigre", sR: 4, ...fim }, 1],
    [4.05, { q: [0.02, 0.76, 0.3], qr: [9, -22, 0], t: [6, -30, 0], c: [2, 22, 0], olho: 0.2, R: [84, 6, 0.96, 62, 0], lan: [-98, -8], L: [104, -24, 0.88, 48, 44], dL: "tigre", sR: 6, ...fim }],
    [4.75, { q: [0.02, 0.77, 0.29], qr: [8, -22, 0], t: [6, -30, 0], c: [6, 20, 0], olho: 0, R: [84, 4, 0.96, 62, 0], lan: [-98, -10], L: [100, -28, 0.87, 46, 40], dL: "tigre", sR: 5, ...fim }],
    [5.1, { q: [0, 0.93, 0.02], qr: [2, -6, 0], t: [2, -8, 0], c: [4, 4, 0], olho: 0.3, R: [30, 4, 0.78, 60, 0], lan: [60, 34], L: boca, mL: 0.7, sR: 2, pD: [0.06, 0.16, 6, 0, 6], pE: [0.08, -0.14, 20, 4, 6] }],
    [5.45, { q: [0, 0.94, 0], qr: [2, 10, 0], t: [5, 8, 0], c: [12, -4, 0], olho: 0, R: [10, 2, 0.95, 74, 0], enfia: 1, L: boca, saya: 8, mL: 0.75, mR: 1, pD: [0.06, 0.15, 6, 0, 6], pE: [0.08, -0.13, 20, 4, 6] }],
    [5.9, { q: [0, 0.945, 0], qr: [2, 10, 0], t: [5, 8, 0], c: [13, -4, 0], olho: 0, R: { cabo: 0.16, c: 54 }, L: boca, saya: 10, mL: 0.75, mR: 1, pD: [0.06, 0.15, 6, 0, 6], pE: [0.08, -0.13, 20, 4, 6] }],
    [bkFim.clique, { q: [0, 0.945, 0], qr: [3, 10, 0], t: [6, 8, 0], c: [15, -4, 0], olho: 0, R: { cabo: 0, c: 54 }, L: boca, saya: 10, mL: 0.75, mR: 1, pD: [0.06, 0.15, 6, 0, 6], pE: [0.08, -0.13, 20, 4, 6] }, 1],
    [7, pe({ c: [8, 0, 0], olho: 0.2 })],
    [7.9, pe({ c: [-4, 8, 2], t: [-1, 4, 0], olho: 0.8 })]] };
})();
Y5.trono = Object.assign((ctx, e, t, o, r) => {
  const { T, fx, lut: s, rz } = ctx, K = bkFim, cores = ["#fff3cf", "#d62839"], u = d0(), v = d0(), q = new T.Quaternion(), eixo = d0(0, 1, 0), dir0 = s.dir, chega = rz + 1.75;
  const claro = ctx.veus(new T.OctahedronGeometry(1).scale(1, 1, 0.35), "#ffffff", 2, { onde: ctx.raiz, ordem: 7 }), halo = cores.map((c) => ctx.veu(new T.OctahedronGeometry(1).scale(1, 1, 0.35), c, { onde: ctx.raiz, ordem: 6, op: 0.85 }));
  const losango = new ue(); losango.setAttribute("position", new et(new Float32Array([-0.5, 0, 0, 0.2, -0.5, 0, 0.5, 0, 0, -0.5, 0, 0, 0.5, 0, 0, 0.2, 0.5, 0]), 3));
  const risco = ["#ffffff", "#ffc65a", "#0b0b10", "#d62839"].map((c, i) => ctx.veu(losango, c, { soma: i !== 2, op: 0, ordem: 5 }));
  let M = [], caiu = false, pz = 0;
  ctx.limpa(() => { s.guiado = null; });
  return { so: true, nome: "Julgamento do Trono", foco: () => pz > 1 ? s.p : ctx.meta, cam: [
    [0, [3.3, 0.8, 3.1], [0, 1.45, -0.7], [1.9, 1, 2.9], [0, 1.6, -1], 2.1],
    [2.15, [1.15, 1.75, 1.5], [0, 1.85, -0.9], [0.95, 1.75, 1.35], [0, 1.9, -0.7], 1, { leva: 1.2 }],
    [3.3, [4.9, 1.05, rz * 0.45], [0, 1.15, rz * 0.45], [4.7, 1, rz * 0.7], [0, 1.15, rz * 0.8], 1.4, { leva: 0.9 }],
    [4.9, [2.9, 1.25, chega + 2.7], [0.1, 1.25, chega - 0.7], [2.75, 1.25, chega + 2.3], [0.05, 1.2, chega - 0.9], 2, { leva: 1.5 }],
    [7, [2.2, 0.9, chega + 3.1], [0, 1.35, chega - 0.7], [1.5, 0.8, chega + 2.9], [0, 1.45, chega - 0.5], 2, { leva: 1.2 }]], marcos: [
    [2.8, () => ctx.som("tecido_1")], [3.5, () => ctx.som("trava")], [3.6, () => r.segura("preso")],
    [K.corte, () => { ctx.som("saca"); ctx.som("shing"); ctx.treme(0.1); fx.clarao(r.peito(u), "#fff3cf", 0.9); }],
    [K.corte + 0.1, () => { ctx.som("corte"); fx.estilhaca(r.peito(u), 22, ["#fff3cf", "#ffc65a", "#d62839", "#0b0b10"], { f: 6, g: 4, t: 0.1, d: 0.5, alonga: 2.6, raio: 0.3 }); }],
    [5.4, () => ctx.som("tecido_2")],
    [K.clique, () => {
      ctx.som("embainha"); ctx.som("gongo"); ctx.treme(0.22); e.congela(); r.peito(v);
      const g = e.u.uPl.value;
      M = [0, 1].map((m) => { const b = d0(g[m].x, g[m].y, g[m].z), h = t.p.clone(); h.y = g[m].w / Math.max(0.2, b.y) - (b.x * t.p.x + b.z * t.p.z) / Math.max(0.2, b.y); const d = d0(0, 1, 0).cross(b).cross(b).normalize(); return { p: h, d, desce: d.y < 0 ? d.clone() : d.clone().negate() }; });
    }],
    [K.racha + 0.42, () => { caiu = true; ctx.som("quebra"); ctx.som("estouro"); ctx.treme(0.24); e.peca.forEach((g, m) => e.solta(g, g.v.set(0, 0.3, 0).addScaledVector(M[Math.max(0, m - 1)].desce, m ? 1.5 : 0.2), d0(f0(m) - 0.5, f0(m + 4) - 0.5, f0(m + 8) - 0.5).multiplyScalar(4))); fx.estilhaca(v, 24, ["#ffffff", "#ffc65a", "#0b0b10", "#d62839"], { f: 4, g: 3, t: 0.11, d: 0.8, alonga: 2, raio: 0.4 }); }]
  ], anda({ t: a, dt }) {
    const k = Ie((a - K.corte + 0.02) / 0.13), z = chega * (k * k * (3 - 2 * k)); pz = z;
    if (a > 3.2) { ctx.mundo(0, 0, z, u); s.guiado = { x: u.x, z: u.z, dir: dir0, v: 0, luta: 0, alvo: t.b }; }
    const rastro = Ie((a - K.corte) / 0.06) * (1 - h0(a, K.corte + 0.18, K.corte + 0.62));
    risco.forEach((m, i) => { m.visible = rastro > 0.01; m.material.opacity = rastro * [0.9, 0.55, 0.8, 0.6][i]; const y = [1.24, 1.3, 1.05, 0.98][i], h = [0.035, 0.11, 0.1, 0.045][i] * (0.4 + 0.6 * rastro); m.position.set(0.01 * i, y, chega / 2); m.rotation.set(0, -Math.PI / 2, [0.02, 0.02, -0.03, -0.03][i]); m.scale.set(chega * 1.05, h, 1); });
    for (let i = 0; i < 2; i++) {
      const c = M[i], j = c ? Ie((a - K.racha - 0.05 * i) / 0.07) : 0, w = j * (1 - h0(a, K.racha + 0.2, K.racha + 0.6));
      c ? q.setFromUnitVectors(eixo, c.d) : q.identity(); u.set(0, -9, 0); c && u.copy(c.p);
      me(claro, i, u, null, w > 0.01 ? [0.014 * w, 1.6 * j, 0.014 * w] : 0, q);
      halo[i].visible = w > 0.01; halo[i].position.copy(u); halo[i].quaternion.copy(q); halo[i].scale.set(0.045 * w + 1e-4, 1.5 * j + 1e-4, 0.045 * w + 1e-4);
    }
    if (M.length && !caiu) { const h = Ie((a - K.racha - 0.04) / 0.38), w = 0.3 * h * h; e.peca.forEach((g, L) => { g.p.copy(g.c); for (let n = 0; n < L; n++) g.p.addScaledVector(M[n].desce, w * (0.6 + 0.4 * n)); }); }
    e.passo(dt); e.u.uLume.value.set(a % 0.12 < 0.06 ? "#ffc65a" : "#d62839"); r.apaga(a, dt, K.racha + 0.75, K.racha + 1.5, ["#ffffff", "#ffc65a", "#0b0b10", "#d62839"], { taxa: 90 });
  } };
}, { planos: [{ n: [0.8, 1, 0.1], d: 0.58 }, { n: [-0.5, 1, -0.06], d: 1.12 }] });


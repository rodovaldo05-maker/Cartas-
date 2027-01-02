/* Byakuro: o trono de sombra e ouro (provocação). */
var bkSentado = (() => {
  const L = [30, -36, 0.86, 30, 24], R = [-8, 36, 0.5, 62, 20];
  const senta = (o = {}) => ({ q: [0, 0.93, -0.79], qr: [-5, 0, 0], t: [3, -5, -6], c: [3, 4, -7], olho: 1, L, R, dL: "frouxa", dR: "frouxa", mL: 0.4, mR: 0.7, sL: 2, sR: 6, bainha: 1,
    pE: [0.1, -0.3, 6, 0, 10, 0.27], pD: { ar: [-34, -6, 0.62], ponta: 22, j: 62 }, ...o });
  const pe = (o = {}) => ({ q: [0, 0.965, 0], qr: [0, 0, 0], t: [0, 0, 0], c: [0, 0, 0], olho: 0.6, L: { boca: 1, c: 60 }, R: { cabo: 0, c: 54 }, mL: 0.6, mR: 1, pD: [0.07, 0.06, 6, 0, 6], pE: [0.08, -0.04, 12, 2, 6], ...o });
  return { senta, pe };
})();
/** quanto o trono já subiu (0 a 1), pelo relógio do gesto */
var bkTronoSobe = (t) => { const k = Ie((t - 0.34) / 0.62); return 1 - Math.pow(1 - k, 3); };
var bkGestoTrono = (() => {
  const { senta, pe } = bkSentado;
  return F0(5.4, { aura: true, toca: [[1.42, 4.56, "Left", "Hips", [0, 0, 0], [0.5, 0.2, 0.22]], [1.56, 4.5, "Right", "Head", [-0.175, -0.125, 0.06]]] },
    [0.22, pe({ t: [3, -6, 0], c: [6, 0, 0] })],
    [0.42, pe({ bainha: 1, R: [4, -62, 0.86, 30, 20], t: [0, 0, 0], c: [-5, 0, 0], olho: 1 })],
    [0.78, pe({ bainha: 1, R: [8, -60, 0.88, 26, 20], L: [14, -62, 0.88, 26, 20], dL: "frouxa", dR: "frouxa", c: [-7, 0, 0], t: [-3, 0, 0], olho: 1 })],
    [1.04, { ...senta(), q: [0, 0.9, -0.42], qr: [10, 0, 0], t: [16, 0, 0], c: [4, 0, 0], R: [26, -50, 0.84, 34, 20], L: [26, -52, 0.86, 30, 20], pE: [0.1, -0.12, 10, 0, 8, 0.1], pD: [0.1, -0.2, 20, 0, 8, 0.24] }],
    [1.32, { ...senta(), q: [0, 0.93, -0.79], qr: [-9, 0, 0], t: [-3, 0, 0], c: [-4, 0, 0], R: [34, -34, 0.84, 34, 20], pD: { ar: [8, 6, 0.8], ponta: 26, j: 24 } }],
    [1.66, senta({ c: [0, 2, 2], t: [-1, -2, 0], R: [14, 6, 0.62, 60, 20] })],
    [1.96, senta()],
    [2.9, senta({ q: [0, 0.935, -0.79], t: [0, -5, -5], c: [1, 12, -6] })],
    [3.9, senta({ c: [5, 0, -8], t: [2, -5, -6] })],
    [4.5, senta()],
    [4.86, { ...senta(), q: [0, 0.9, -0.38], qr: [12, 0, 0], t: [18, 0, 0], c: [-6, 0, 0], R: [26, -46, 0.84, 34, 20], L: [26, -48, 0.86, 30, 20], pE: [0.1, -0.1, 8, 0, 8, 0.1], pD: [0.1, 0.02, 12, 0, 8, 0.12] }],
    [5.14, pe({ bainha: 1, R: [8, -60, 0.88, 26, 20], q: [0, 0.96, -0.02] })],
    [5.4, pe()]);
})();

/** fita de fumaça da aura: sobe ondulando e afina na ponta */
var bkFita = (ctx, cor, { soma = true, op = 0.5, larg = 0.13 } = {}) => {
  const N = 16, g = new ue(), p = new Float32Array((N + 1) * 6), c = new Float32Array((N + 1) * 8), ix = [];
  for (let i = 0; i < N; i++) { const a = i * 2; ix.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  g.setAttribute("position", new et(p, 3)); g.setAttribute("color", new et(c, 4)); g.setIndex(ix);
  const m = ctx.veu(g, cor, { soma, op, vertexColors: true, ordem: 6 });
  m.faz = (x, z, y0, alto, t, fase, k) => {
    for (let i = 0; i <= N; i++) {
      const u = i / N, y = y0 + alto * u, w = larg * Math.sin(Math.PI * Math.min(1, u * 1.15 + 0.08)) * (0.5 + 0.5 * Math.sin(u * 7 - t * 2.1 + fase)) + 0.012 * (1 - u);
      const dx = 0.2 * u * Math.sin(u * 5.2 - t * 1.9 + fase) + 0.07 * Math.sin(u * 11 - t * 3.1 + fase * 2), dz = 0.1 * u * Math.cos(u * 4.1 - t * 1.5 + fase);
      p.set([x + dx - w, y, z + dz, x + dx + w, y + w * 0.5, z + dz], i * 6);
      const a = k * Math.pow(Math.sin(Math.PI * Math.min(1, u * 0.96 + 0.04)), 0.7); c.set([1, 1, 1, a, 1, 1, 1, a], i * 8);
    }
    g.attributes.position.needsUpdate = g.attributes.color.needsUpdate = true;
  };
  return m;
};
/** tira o osso do trono do quadril e prende no chão do lutador; devolve {nos, osso, poe(y, z)} */
var bkTrono = (b) => {
  if (b.bkTrono) return b.bkTrono;
  const o = b.corpo.getObjectByName("Trono"), nos = b.pecas.trono?.trono?.nos || [];
  let sk = null; for (const n of nos) n.traverse((i) => { i.isSkinnedMesh && (sk ??= i); });
  if (!o || !sk) return b.bkTrono = null;
  const i = sk.skeleton.bones.indexOf(o), casa = sk.skeleton.boneInverses[i].clone().invert(), m = new qe(), esc = 1.22;
  const raiz = new Te(), mundo = new qe(); raiz.name = "bkTrono"; b.raiz.add(raiz); raiz.add(o);
  return b.bkTrono = { nos, o, prende(casa2) { b.raiz.updateWorldMatrix(true, false); mundo.copy(b.raiz.matrixWorld).invert().multiply(casa2); mundo.decompose(raiz.position, raiz.quaternion, raiz.scale); }, poe(y, z) { m.makeScale(esc, esc, esc).setPosition(0, y, z).multiply(casa); m.decompose(o.position, o.quaternion, o.scale); }, mostra(q) { for (const n of nos) n.visible = q; } };
};
/** a cena: poça de sombra, o trono sobe, fumaça branca e dourada de um lado, preta e rubra do outro */
w_.trono = (ctx) => {
  const { T: e, fx, b, p0 } = ctx, tr = bkTrono(b), p = d0(), Z0 = -1.04;
  const poca = ctx.veu(new e.CircleGeometry(1, 40).rotateX(-Math.PI / 2), "#07060d", { soma: false, op: 0, ordem: 1 }), brasa = ctx.veu(new e.RingGeometry(0.9, 1, 48).rotateX(-Math.PI / 2), "#ffc65a", { op: 0, ordem: 2 });
  poca.position.set(0, 0.02, Z0); brasa.position.set(0, 0.03, Z0);
  const fitas = Array.from({ length: 12 }, (_, i) => {
    const claro = i % 2 === 0, j = i >> 1;
    return { x: (claro ? -1 : 1) * (0.86 + 0.12 * (j % 3)), z: Z0 - 0.5 + 0.22 * j, fase: i * 1.7, alto: 1.5 + 0.35 * (j % 3), m: bkFita(ctx, claro ? (j % 2 ? "#ffd98a" : "#ffffff") : j % 2 ? "#d62839" : "#0b0b10", { soma: claro || j % 2 === 1, op: claro ? 0.42   : j % 2 ? 0.2 : 0.7, larg: claro ? 0.1 : 0.13 }) };
  });
  ctx.limpa(() => tr?.mostra(false));
  let y = -3.4, cinza = 0;
  return { clima: { ceu: "#241f33", nevoa: "#1b1826", luz: "#ffe3b0", sol: 0.72, hemi: "#8d86a8", claro: 0.92 }, quando: [0.3, 1.2], resto: 0.62, marcos: [
    [0.3, () => { ctx.som("trevas"); ctx.som("subgrave"); }],
    [0.42, () => { ctx.som("terremoto"); ctx.treme(0.12); for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; fx.poeira(ctx.mundo(Math.sin(a) * 0.95, 0.06, Z0 + Math.cos(a) * 0.95, p), 3, 1.6); } }],
    [0.98, () => { ctx.som("pisao"); ctx.treme(0.16); fx.estilhaca(ctx.mundo(0, 0.2, Z0, p), 16, ["#ffc65a", "#16171c", "#fff3cf"], { f: 3.4, g: 9, t: 0.07, d: 0.7, cima: 1.6 }); }],
    [1.3, () => { ctx.som("tecido_1"); }], [1.5, () => ctx.som("tecido_2")]
  ], anda({ t, dt, relogio, vivo, fim }) {
    const k = bkTronoSobe(t) * (1 - fim * fim * fim), a = h0(t, 0.2, 0.55) * (1 - fim);
    y = -3.9 * (1 - k);
    if (tr) { tr.mostra(k > 0.01); tr.prende(ctx.base.matrixWorld); tr.poe(y, Z0); }
    poca.material.opacity = 0.82 * a; poca.scale.setScalar(0.4 + 1.1 * a); brasa.material.opacity = 0.55 * a * (1 - h0(t, 1.1, 2)); brasa.scale.setScalar(0.4 + 1.12 * a);
    const f = h0(t, 0.5, 1.5) * (1 - fim);
    for (const c of fitas) { c.m.visible = f > 0.01; f > 0.01 && c.m.faz(c.x, c.z, 0.05, c.alto, relogio, c.fase, f); }
    cinza += dt * 9 * f;
    for (; cinza > 1; cinza--) { const l = Math.random() < 0.5 ? -1 : 1; fx.estilhaca(ctx.mundo(l * (0.6 + Math.random() * 0.4), 0.3 + Math.random() * 1.6, Z0 + (Math.random() - 0.5) * 0.9, p), 1, [l < 0 ? "#fff3cf" : Math.random() < 0.5 ? "#d62839" : "#0b0b10"], { f: 0.5, g: -1.2, t: 0.03, d: 1.1, cima: 0.8 }); }
  } };
};

/* Byakuro: a entrada pela porta escura. */
/** rasgo de garra no chão: três sulcos afinados */
var bkRasgo = () => {
  const p = []; for (let i = -1; i <= 1; i++) { const x = i * 0.17, n = 8, L = 1.9 - Math.abs(i) * 0.35; for (let j = 0; j < n; j++) { const a = j / n, b = (j + 1) / n, w = (u) => 0.045 * Math.sin(Math.PI * Math.min(1, u * 0.9 + 0.08)), c = (u) => x + 0.16 * u * u; const A = [c(a) - w(a), 0, L * a], B = [c(a) + w(a), 0, L * a], C = [c(b) - w(b), 0, L * b], D = [c(b) + w(b), 0, L * b]; p.push(...A, ...B, ...C, ...B, ...D, ...C); } }
  const g = new ue(); g.setAttribute("position", new et(new Float32Array(p), 3)); return g;
};
gB.byakuro = { dur: 14.4, anda: [2.5, 9.1, 8.4], auge: 11.4, planos: [
  ye(0, "vulto", { de: [1.3, 0.7, 0.4], ate: [0.5, 0.55, -2.8], olha: [0, 1.6, -9], para: [0, 1.75, -6.6], dura: 3.6, f: [40, 36] }),
  ye(3.9, "pes", { dura: 1.7 }), ye(5.7, "lado", { de: [4.2, 1.3, 1], ate: [3.6, 1.25, 1.6], olha: [0, 1.35, 0.2], dura: 2 }),
  ye(7.8, "frente", { dura: 1.9 }), ye(10, "pes", { com: 1, de: [1.25, 1.35, 1.45], olha: [0.16, 1.2, 0.15], ate: [1.1, 1.3, 1.3], dura: 1.1, f: 30 }),
  ye(11.3, "gigante", { olha: [0, 1.35, -0.2], para: [0, 1.5, -0.4], f: [50, 56], dura: 3 })], cena(ctx, e) {
  const { T: t, fx, lut: r, b, p0 } = ctx, p = d0(), A = Math.random;
  e.porta?.luz(0.08);
  const olho = new ue(); olho.setAttribute("position", new et(new Float32Array([-1, -0.25, 0, 0.2, -0.42, 0, 1, 0.62, 0, -1, -0.25, 0, 1, 0.62, 0, -0.1, 0.34, 0]), 3));
  const par = (c, x) => { const g = new t.Group(); for (const d of [1, -1]) for (const [q, D, o] of [[c, 1.7, 0.75], ["#fff8e8", 0.8, 1]]) { const m = ctx.veu(olho, q, { op: o, onde: g, ordem: 6 }); m.position.x = d * 0.16; m.scale.set(d * 0.085 * D, 0.06 * D, 1); } g.position.set(x, 1.15, -9.6); ctx.base.add(g); return g; };
  const olhos = [par("#ffc65a", -1.15), par("#ff2438", 1.15)];
  const fitas = Array.from({ length: 14 }, (_, i) => { const claro = i % 2 === 0, j = i >> 1; return { l: claro ? -1 : 1, j, fase: i * 1.9, m: bkFita(ctx, claro ? (j % 2 ? "#ffd98a" : "#ffffff") : j % 2 ? "#d62839" : "#0b0b10", { soma: claro || j % 2 === 1, op: claro ? 0.4 : j % 2 ? 0.22 : 0.75, larg: 0.13 }) }; });
  const g = bkRasgo(), rasgos = [[-1, "#ffc65a"], [1, "#d62839"]].flatMap(([l, c]) => [[0.55, 0.3, 0.9], [1.35, -0.5, 1.15], [0.95, 1.5, 0.8]].map(([x, z, s], i) => { const fundo = ctx.veu(g, "#0b0b10", { soma: false, op: 0, ordem: 1 }), luz = ctx.veu(g, c, { op: 0, ordem: 2 }); for (const m of [fundo, luz]) { m.position.set(l * x, 0.025, z); m.rotation.y = l * (0.5 + 0.35 * i); } return { fundo, luz, s, i, l }; }));
  const brilho = ctx.veu(new t.PlaneGeometry(1, 1), "#fffbea", { op: 0, ordem: 8 });
  let folhas = 0;
  return { clima: { ceu: "#3b3550", nevoa: "#26222f", luz: "#ffe6b8", sol: 0.62, hemi: "#8f88ac", claro: 0.82, estrelas: 1 }, quando: [0.1, 1.8], resto: 1, pisa(E, F) {
    const c = F ? "#ffc65a" : "#d62839"; fx.poeira(E.clone().setY(0.04), 3, 1.2); fx.anel(E.clone().setY(0.03), c, 0.08, 0.5, 0.4, { chao: true, fino: true }); fx.estilhaca(E.clone().setY(0.08), 4, F ? ["#ffffff", "#ffc65a"] : ["#0b0b10", "#d62839"], { f: 1.1, g: -0.6, t: 0.035, d: 0.9, cima: 0.9 });
  }, marcos: [[0.3, () => ctx.som("nevoa")], [0.9, () => ctx.som("rosnado")], [1.3, () => ctx.som("subgrave")], [3.6, () => ctx.som("tecido_1")], [5.9, () => ctx.som("tecido_2")], [9.1, () => ctx.som("tecido_1")],
    [10.66, () => { ctx.som("trava"); ctx.som("shing"); fx.clarao(ctx.osso("RightHand"), "#fffbea", 0.3); }],
    [11.35, () => { ctx.som("rosnado"); ctx.som("terror"); ctx.som("gongo"); ctx.treme(0.26); b.acender("#ffc65a", 1.1, true); for (const l of [-1, 1]) { fx.pedras(ctx.mundo(l * 0.9, 0.1, 0.5, p), 9, ["#8b8178", "#6b635e", "#a49a90"], { f: 3, cima: 1.4, t: 0.08, d: 0.8, g: 11, raio: 0.6 }); fx.estilhaca(ctx.mundo(l * 0.9, 0.3, 0.3, p), 16, l < 0 ? ["#ffffff", "#ffc65a"] : ["#0b0b10", "#d62839"], { f: 4, g: 2, t: 0.08, d: 1, cima: 1.5, raio: 0.5 }); } }],
    [12.62, () => { ctx.som("embainha"); }]
  ], anda({ t: a, dt, relogio: R, fim: f }) {
    const q = h0(f, 0, 1);
    olhos.forEach((m, i) => { const w = h0(a, 0.8 + 0.35 * i, 1.05 + 0.35 * i) * (1 - h0(a, 3.3, 3.7)) * (Math.sin(R * 1.6 + i * 2) > 0.95 ? 0.1 : 1); m.visible = w > 0.02; m.scale.set(1, w, 1); m.position.z = -9.6 + 0.9 * h0(a, 0.8, 3.4); m.position.y = 1.15 + 0.03 * Math.sin(R * 2 + i); });
    const k = (0.55 * h0(a, 1.4, 3) + 0.45 * h0(a, 11.3, 11.7)) * (1 - q), forca = h0(a, 11.3, 11.8);
    for (const c of fitas) { c.m.visible = k > 0.02; k > 0.02 && c.m.faz(c.l * (0.5 + 0.11 * c.j + 0.25 * forca), e.z - 0.15 - 0.2 * c.j * (1 - 0.4 * forca), 0.04, 0.9 + 0.16 * c.j + 1.3 * forca, R, c.fase, k); }
    for (const m of rasgos) { const w = h0(a, 11.33 + 0.05 * m.i, 11.5 + 0.05 * m.i), o = w * (1 - q); m.fundo.material.opacity = 0.8 * o; m.luz.material.opacity = o * (0.35 + 0.65 * (1 - h0(a, 11.9, 13.6))); for (const n of [m.fundo, m.luz]) { n.visible = o > 0.01; n.scale.set(m.s * (n === m.luz ? 0.6 : 1), 1, m.s * Math.max(0.01, w)); } }
    const L = Ie((a - 10.64) / 0.45), h = ctx.osso("RightHand", p).sub(p0); brilho.visible = L > 0 && L < 1; brilho.position.set(h.dot(ctx.lado), h.y, h.dot(ctx.dir) + 0.12); brilho.scale.set(2.4 * Math.sin(Math.PI * Math.min(1, L + 0.15)), 0.022 * (1 - L), 1); brilho.material.opacity = 1 - L;
    for (folhas += dt * (a > 11.3 ? 26 : 9) * (1 - q); folhas > 1; folhas--) fx.estilhaca(ctx.mundo((A() - 0.5) * 6, 2.2 + A() * 1.6, e.z - 2 + A() * 5, p), 1, [A() < 0.5 ? "#f2efe9" : A() < 0.5 ? "#1a1a20" : "#ffc65a"], { f: 0.7, g: 0.9, t: 0.045, d: 2, alonga: 2.6, cima: 0 });
  } };
} };

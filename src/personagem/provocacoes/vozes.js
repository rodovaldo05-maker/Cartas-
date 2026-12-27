// ARAUTO DAS SOMBRAS · As Três Vozes. Ele aperta a cabeça com as duas mãos e as almas tremem dentro dele, fora de compasso; quando ele abre os braços, as três saltam para fora e crescem às costas,
// três vezes maiores, cada uma na postura dela, debaixo de uma lua que só tem a beirada. Quando ele aponta, são quatro a olhar para o rival.
import { V, limita, suave, passa, vai, mola, sorte, peca, junta, chapa } from './base.js';

/** A lua do olho dele: uma foice de luz, em gomos lascados. Raio 1, a boca virada para a direita. */
export function luaMinguante(fio = '#c79bff', alma = '#f1e6ff') {
  const N = 15, fora = [], dentro = [], D = [], ab = 2.45; for (let i = 0; i <= N; i++) { const a = Math.PI + (i / N * 2 - 1) * ab, k = 1 + 0.02 * (i % 2); fora.push([Math.cos(a) * k, Math.sin(a) * k]); const r = 0.78, x = 0.36 + Math.cos(a) * r, y = Math.sin(a) * r * 1.03; dentro.push(i === 0 || i === N ? fora[i] : [x, y]); }
  for (let i = 0; i <= N; i++) { const [a, b] = fora[i], [c, d] = dentro[i]; D.push([passa(a, c, 0.3), passa(b, d, 0.3), passa(a, c, 0.78), passa(b, d, 0.78)]); }
  const corpo = chapa([...fora, ...dentro.slice(1, -1).reverse()], 0.16, 0.02), miolo = chapa([...D.slice(1, -1).map(([a, b]) => [a, b]), ...D.slice(1, -1).map(([, , c, d]) => [c, d]).reverse()], 0.2, 0);
  return junta(peca(corpo, (m, n, i) => (sorte(i * 3) > 0.5 ? fio : '#a56bff'), { aceso: 0.9, tom: 0.1 }), peca(miolo, alma, { aceso: 1, tom: 0.05 }));
}
/** As três almas do lutador, para a cena mandar nelas. `a.poe(...)` as coloca; `a.vive(dt, op)` faz o corpo respirar, andar ou bater. No fim, voltam para dentro dele. */
export function almasEmCena(P) {
  const C = P.lut.coro, dia = P.lut; C.limpa(); P.limpa(() => { for (const a of C.todos) { a.b.raiz.scale.setScalar(1); a.b.soltar?.(); } C.limpa(); });
  return C.todos.map((a, i) => { a.mostra(i); a.b.zera(); a.b.raiz.visible = false; return { a, i, b: a.b, p: a.p,
    /** `some`: 1 sumida, 0 inteira. */
    poe(x, y, z, dir, s = 1, some = 0, alfa = 0.92, claro = 0) { const n = a.b.raiz, on = some < 0.99; if (on && !n.visible) a.b.zera(); n.visible = on; P.mundo(x, y, z, a.p); n.rotation.y = dir; n.scale.setScalar(s); a.u.uSome.value = some; a.u.uAlfa.value = alfa; a.u.uClaro.value = claro; C.olhos(a); },
    vive(dt, { luta = 1, vel = 0, alvo = null, angulo = 0 } = {}) { if (!a.b.raiz.visible) return; a.b.luta = luta; a.b.atualizar(dt, { vel, angulo, noChao: true, vy: 0, vmax: 6, alvo }); } }; });
}

export function vozes(P) {
  const { fx, lut, b, p0, rx, rz } = P, cor = P.lume, r = lut.rival, A = almasEmCena(P), u = P.estado(cor, { topo: 9 }), h = V(), q = V(); u.uBanho.value = 0;
  const lua = P.malha(luaMinguante(), { u, larg: 0.02, sombra: false }), LUGAR = [[2.75, -1.7, 2.5, 0.16], [0, -3.3, 3.1, 0], [-2.75, -1.7, 2.5, -0.16]], dir = lut.dir; let solta = 0;
  return { clima: { ceu: '#4a3578', nevoa: '#33254f', luz: '#c3a4ff', sol: P.mata ? 0.95 : 0.55, hemi: P.mata ? '#9a86d0' : '#7a62b8', claro: P.mata ? 1.1 : 0.8 }, quando: [0.2, 1.4], resto: 0.9,
    marcos: [[0.3, () => { P.som('alma0'); P.som('aura'); }], [0.6, () => P.som('alma1')], [0.86, () => P.som('alma2')], [1.36, () => { P.som('convoca'); P.som('subgrave'); }], [1.5, () => { P.som('almaSai'); P.som('terror'); P.osso('Spine2', h); fx.clarao(h, cor, 2.4); fx.clarao(h, '#ffffff', 1.1); fx.fissuras(p0, 2.4, ['#1a1028', cor, '#ffffff'], 2.6); for (let i = 0; i < 3; i++) fx.nevoa(P.mundo(LUGAR[i][0], 0.3, LUGAR[i][1]), 10, { f: 2.4, r: 0.4, d: 0.9, raio: 0.7, cor }); }], [3.4, () => { P.som('almaEco'); P.som('estouro'); fx.treme?.(0.12); }]],
    anda({ t, dt, relogio, vivo, fim }) {
      const some = suave(fim), X = P.mata, meu = X && t > 3.42; X && (X.almas = A);
      const sobe = vai(t, 1.3, 2.6); lua.position.set(-2.4, passa(1, 7.2, sobe) + 0.05 * Math.sin(relogio), -6.4); lua.scale.setScalar(2.9 * mola((t - 1.3) / 1.1, 0.6) || 1e-3); lua.rotation.z = -0.8 + 0.3 * (1 - sobe); u.uSome.value = X ? Math.max(some, vai(t, 5.6, 6)) : some;
      if (!meu) A.forEach((s, i) => {
        if (t < 1.5) { // ainda dentro dele: três contornos que não concordam com o corpo
          const k = vai(t, 0.25, 0.6), n = Math.floor(relogio * 13 + i * 5), j = 0.16 * k; s.a.copia(b); P.mundo(j * (sorte(n + i * 9) - 0.5) * 2 + (i - 1) * -0.1 * k, 0, j * (sorte(n * 3 + i) - 0.5) * 2, s.p); s.a.b.raiz.visible = k > 0.05 && sorte(n * 7 + i * 3) > 0.25; s.a.u.uSome.value = 0; s.a.u.uAlfa.value = 0.62 * k; s.a.u.uClaro.value = sorte(n + 4) > 0.8 ? 0.5 : 0; s.a.b.raiz.updateMatrixWorld(true); s.a.brilhoOlhos.opacity = k; return; }
        const [x, z, S, g] = LUGAR[i], k = mola((t - 1.5 - i * 0.05) / 0.55, 0.9), avanca = 0.7 * vai(t, 3.36, 3.5); if (t - dt < 1.5) { s.b.zera(); s.b.luta = s.b.pesoLuta = 1; }
        s.poe(x * k, passa(0, -0.02, k), z * k + avanca, dir - g * k, passa(1, S, k), Math.max(some, 0), 0.86, Math.max(0, 0.8 * (1 - (t - 1.5) * 2.5)) + 0.35 * vai(t, 3.36, 3.44) * (1 - vai(t, 3.6, 4))); s.vive(dt, { alvo: r?.b?.raiz.visible ? r.b : null }); });
      if (!dt || !vivo) return; solta -= dt; if (solta > 0) return; solta = 0.035; if (t < 1.5) { P.osso('Head', h); fx.nevoa(h, 1, { f: 0.7, r: 0.12, d: 0.6, sobe: 0.8, cor }); } else if (!meu) { const i = Math.floor(Math.random() * 3), [x, z, S] = LUGAR[i]; fx.nevoa(P.mundo(x + (Math.random() - 0.5) * S * 0.7, 0.15, z + (Math.random() - 0.5)), 1, { f: 0.5, r: 0.24, d: 1, sobe: 1.1, cor }); fx.estilhaca(P.mundo(x + (Math.random() - 0.5) * S, Math.random() * S * 1.7, z), 1, [cor, '#ffffff', '#3a2466'], { f: 0.4, g: -1.6, cima: 1, d: 1.1, t: 0.08, alonga: 1.4 }); }
    } };
}

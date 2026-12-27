// ARAUTO DAS SOMBRAS · Casca Vazia. As três gigantes encolhem até o tamanho dele e o seguem. Ele anda até o rival e pousa a mão no ombro dele; as almas entram no outro corpo, uma por uma, e a cada uma o dele esfria um pouco.
// Sem ninguém dentro, o corpo antigo cai de joelhos. O do rival escurece, se desfaz e, por baixo, já é a Sombra: ela experimenta a mão nova, dá as costas e sai pela porta por onde entrou.
// Quem anda depois da troca é o próprio lutador, levado para o lugar do rival (`lut.guiado`); a casca é uma réplica dele, com a pose congelada.
import { V, limita, suave, passa, vai, mancha } from './base.js';

/** As horas da cena, nos segundos do remate (../animacoes/remates.js usa as mesmas). */
export const HORAS = { anda: 3.5, chega: 4.95, toca: 5.25, almas: [5.8, 6.25, 6.7], cai: 6.85, troca: 7.6, inteiro: 8.4, sai: 9.9, corte1: 12.1, corte2: 14.3, limiar: 15.1, fecha: 16.7, corte3: 17, dur: 18.7 };
const H = HORAS;

export function possessao(P, D, r, X, F) {
  const { fx, lut, rx, rz, p0, meta } = P, cor = P.lume, b = lut.b, a = V(), h = V(), uC = P.estado('#8d80a6', { topo: 2.2 }), uN = P.estado(cor, { topo: 2.2 }), perto = 0.74 + r.nat.raio * 0.62, ALVO = rz - perto, porta = lut.porta;
  uC.uTom.value.set('#3d3a44'); uC.uBanho.value = uN.uBanho.value = 0; uC.uSome.value = uN.uSome.value = 1; uC.uGrao.value = uN.uGrao.value = 13;
  // os dois corpos que a troca mostra, prontos desde o começo: o antigo sem o olho, e o da Sombra
  const casca = P.replica({ u: uC, slots: /^(?!fendas)/ }), olho = P.replica({ u: uC, slots: /^fendas/ }); lut.assume(2, true); const novo = P.replica({ u: uN }); lut.assume(0, true);
  const corpos = [casca, olho, novo], breu = P.veu(mancha(1.5, 13, 3, 0.3), '#0a0614', { soma: false, op: 0, ordem: 1 }); breu.position.set(rx, 0.02, rz); let aceso = 2, tinge = 0, feito = 0, solta = 0, fria = 0, agora = 0;
  P.limpa(() => { lut.guiado = null; b.segura = null; b.cor.breu.value = 0; b.raiz.visible = true; lut.sombra(true); r.b.medo = 0; lut.assume(0, true); lut.p.copy(P.lut0); lut.dir = Math.PI; b.raiz.rotation.y = Math.PI; b.soltar(); porta?.fecha(); }); P.lut0 = lut.p.clone();
  const entra = (n) => { const alto = r.b.osso('Spine2', h).y; P.som('almaEco'); P.som('alma' + n); P.som(['bebe', 'esmaga', 'trevas'][n]); P.treme(0.13); fx.clarao(h, cor, 2.2 + 0.4 * n); fx.clarao(h, '#ffffff', 0.9); fx.anel(meta, cor, 2.4, 0.4, 0.4, { chao: true }); fx.nevoa(h, 9, { f: 2.2, r: 0.24, d: 0.7, raio: 0.4, cor }); fx.estilhaca(h, 16, [cor, '#ffffff', '#3a2466'], { f: 6, t: 0.12, d: 0.5, g: 2, alonga: 2.4 }); fx.fissuras(meta, 1 + 0.5 * n, ['#1a1028', cor, '#ffffff'], 3);
    r.b.brilho = 1; r.b.fazer(['dano', 'dano2', 'dano'][n]); tinge = [0.4, 0.68, 0.94][n]; fria = [0.12, 0.24, 0.4][n]; return alto; };
  return {
    nome: 'Casca Vazia', sai: H.dur - 0.3, foco: () => (agora > H.corte2 && agora < H.corte3 ? lut.p : meta),
    cam: [[3.42, [-5.6, 0.8, 4.4], [0, 1.7, 0.4], [-4.7, 0.75, 4.2], [0, 1.4, 1.8], 1.6], [5.02, [-2.5, 1.5, 4.7], [0, 1.4, 3.25], [-2.1, 1.45, 4.75], [0, 1.45, 3.35], 0.75], [5.76, [-3.9, 0.7, 5], [0, 1.35, 3], [-3.4, 0.65, 4.8], [0, 1.2, 3.2], 1.7],
      [7.5, [-3, 0.6, 1.9], [0.1, 1.05, 3.75], [-2.4, 0.5, 2.1], [0.1, 1.15, 3.8], 1.35], [8.6, [2.5, 1.35, 1.75], [0.2, 1.3, 3.85], [2.05, 1.25, 1.9], [0.15, 1.36, 3.9], 1.3], [H.sai, [-1.5, 0.5, -0.6], [0.3, 1.2, 3.4], [-1.25, 0.42, -2], [0.1, 1.25, 0.9], 2.2],
      [H.corte1, [-0.8, 0.62, 5.1], [0.15, 1, 0], [-0.95, 0.72, 5.25], [0.1, 1.05, -1], 2.2], [H.corte2, [-2.3, 0.5, -8.4], [0.1, 1.25, -11], [-1.7, 0.45, -10.4], [0, 1.45, -14.4], 2.7], [H.corte3, [-1.9, 1.5, 5.4], [0.2, 0.85, 1.6], [-1.5, 1.2, 5], [0.15, 0.75, 1.9], 1.7]],
    marcos: [[3.42, () => { P.som('almaQuebra'); X.almas.forEach((s) => { for (const n of ['Head', 'Spine2', 'Hips']) fx.nevoa(s.b.osso(n, V()), 6, { f: 2, r: 0.34, d: 0.6, raio: 0.6, cor }); }); }], [H.toca, () => { P.som('tecido_1'); P.som('trevas'); P.osso('RightHand', h); fx.nevoa(h, 4, { f: 0.6, r: 0.08, d: 0.7, cor }); r.b.medo = 0.7; }], [H.almas[0] - 0.34, () => P.som('almaSai')],
      ...H.almas.map((q, n) => [q, () => entra(n)]), [H.cai + 0.1, () => { F.segura(); r.b.medo = 1; P.som('subgrave'); }], [H.cai + 0.42, () => { P.som('queda'); fx.poeira(lut.p, 10, 1.6); }],
      [H.troca - 0.2, () => { P.som('convoca'); P.som('terror'); }],
      [H.troca, () => { feito = 1; r.b.osso('Spine2', h); D.congela(); r.b.medo = 0; casca.congela(); olho.raiz.visible = false; uC.uSome.value = 0; P.treme(0.26); fx.clarao(h, cor, 4.4); fx.clarao(h, '#ffffff', 1.6); fx.anel(meta, cor, 0.5, 6, 0.7, { chao: true }); fx.racha(meta, 2.4, cor); fx.nevoa(h, 18, { f: 3.2, r: 0.32, d: 1, abre: 1, cor });
        P.mundo(rx, 0, rz, a); lut.assume(2, true); lut.guiado = { x: a.x, z: a.z, dir: lut.dir + Math.PI, v: 0, luta: 0, ja: true }; b.pesoLuta = b.luta = 0; b.pes.zera(); b.molas.zera(); }],
      [H.inteiro + 0.02, () => { P.som('alma2'); b.raiz.visible = true; lut.sombra(true); novo.raiz.visible = false; b.acender(cor, 1, true); }], [9.5, () => { P.som('terror'); fx.anel(meta, cor, 0.5, 3.4, 0.6, { chao: true }); }], [H.sai - 0.3, () => { if (porta) { porta.abre(cor); P.som('portao'); } }],
      [H.limiar, () => { P.som('almaEco'); P.som('aura'); }], [H.fecha, () => { porta?.fecha(); P.som('portao'); }], [H.fecha + 1.15, () => { P.som('terremoto'); P.treme(0.12); if (porta) for (const x of [-2, 2]) fx.poeira(V(x, 0, porta.s * 14.8), 8, 2.4); }]],
    anda({ t, dt, relogio }) {
      if (aceso && dt) { if (!--aceso) for (const c of corpos) c.raiz.visible = false; } // um quadro invisível no começo já deixa a tinta pronta
      agora = t; const A = X.almas; r.emp.set(0, 0, 0);
      // o caminho dele: até o rival e, depois da troca, dali para fora, contornando a casca
      if (t >= H.anda && t < H.troca) { const k = limita((t - H.anda) / (H.chega - H.anda)), z = passa(0, ALVO, k < 0.12 ? k * k / 0.24 / 0.88 : k > 0.88 ? 1 - (1 - k) ** 2 / 0.24 / 0.88 : (k - 0.06) / 0.88), v = k <= 0 || k >= 1 ? 0 : ALVO / (H.chega - H.anda); P.mundo(0, 0, z, a); lut.guiado = { x: a.x, z: a.z, dir: Math.atan2(P.dir.x, P.dir.z), v, luta: 0, alvo: r.b }; b.segura = t > H.toca - 0.32 && t < H.cai ? { em: { Right: [r.b.sk.P.LeftArm ? 'LeftArm' : 'Neck', vai(t, H.toca - 0.32, H.toca), -0.02, 0.09, 0.03] } } : null; }
      if (feito) {
        const G = lut.guiado, V0 = 1.5; let z = rz, x = rx, v = 0, giro = 0;
        if (t > H.sai) { v = V0 * Math.min(1, (t - H.sai) / 0.35); z = rz - Math.max(0, (t - H.sai - 0.17) * V0); if (t > H.corte1) z = -0.9 - (t - H.corte1) * 1.6; if (t > H.corte2) { const q = t - H.corte2; z = -10.6 - q * 1.55; } x = 0.9 * vai(rz - z, 0, 0.7) * (1 - vai(rz - z, 1.6, 3.4)); const d = 0.9 * (vai(rz - z + 0.05, 0, 0.7) * (1 - vai(rz - z + 0.05, 1.6, 3.4)) - vai(rz - z, 0, 0.7) * (1 - vai(rz - z, 1.6, 3.4))) / 0.05; giro = Math.atan2(d, 1); }
        P.mundo(x, 0, z, a); G.x = a.x; G.z = a.z; G.v = v; G.dir = Math.atan2(P.dir.x, P.dir.z) + Math.PI - giro; b.cor.breu.value = t > H.corte3 ? 0 : suave((Math.abs(a.z) - 15.6) / 2); // a casca usa a mesma tinta: com ele já fora, ela volta à luz da arena
      }
      // o corpo antigo: esfria a cada alma que sai
      const velho = t > H.almas[0] - 0.4; if (velho && !feito) { casca.raiz.visible = olho.raiz.visible = true; uC.uSome.value = 0; b.raiz.visible = false; } uC.uTinge.value += (fria - uC.uTinge.value) * Math.min(1, dt * 7); uC.uEscuro.value = 1 - 0.7 * uC.uTinge.value; if (feito && dt) { b.raiz.visible = t > H.inteiro && t < H.corte3; if (t < H.inteiro) { novo.raiz.visible = true; uN.uSome.value = 1 - vai(t, H.troca + 0.12, H.inteiro); uN.uBanho.value = 0.9 * (1 - vai(t, H.troca, H.inteiro)); } }
      // as três: encolhem, seguem atrás e mergulham no rival
      if (A && t > 3.42) A.forEach((s, i) => { const q = H.almas[i], L = [[2.75, -1.7, 2.5], [0, -3.3, 3.1], [-2.75, -1.7, 2.5]][i], k = vai(t, 3.42, 3.95), eu = lut.guiado && !feito ? ALVO * limita((t - H.anda) / (H.chega - H.anda)) : t < H.anda ? 0 : ALVO, casaX = [1.05, 0, -1.05][i], casaZ = eu - [0.75, 1.35, 0.75][i], m = limita((t - q + 0.36) / 0.36), e = m * m, x = passa(passa(L[0], casaX, k), rx, e), z = passa(passa(L[1], casaZ, k), rz, e);
        const some = t >= q ? 1 : limita((m - 0.8) * 4.5); s.poe(x, 0.24 * Math.sin(m * Math.PI), z, m > 0 ? lut.dir + Math.atan2(rx - casaX, rz - casaZ) : lut.dir, passa(L[2], 1, k) * (1 - 0.3 * e), some, 0.9, 0.7 * (1 - k) + 0.9 * m); if (dt && t < q) s.vive(dt, { luta: m > 0 ? 1 : 0.4, vel: m > 0 ? 6 : t > H.anda && t < H.chega ? 2 : 0, alvo: r.b });
        if (dt && m > 0 && t < q) fx.nevoa(s.b.osso('Spine2', h), 1, { f: 0.5, r: 0.2, d: 0.5, cor }); });
      // o rival: escurece por dentro e, na troca, se desfaz em blocos
      D.passo(dt); D.u.uTom.value.set('#120a22'); D.u.uTinge.value += (tinge - D.u.uTinge.value) * Math.min(1, dt * 12); D.u.uLume.value.set(cor); D.u.uBanho.value = 1.1 * tinge; if (feito) { const k = F.apaga(t, dt, H.troca, H.inteiro - 0.1, [cor, '#3a2466', '#120a22'], { taxa: 110, sobe: 3 }); for (const q of D.peca) q.s = 1 - 0.25 * k; }
      breu.material.opacity = 0.85 * vai(t, H.almas[0], H.troca) * (1 - vai(t, H.sai + 1, H.sai + 2.4)); breu.scale.setScalar(0.3 + 0.7 * vai(t, H.almas[0], H.troca));
      if (!dt || (solta -= dt) > 0) return; solta = 0.04;
      if (t > H.almas[0] && t < H.inteiro) { const g = relogio * 5 + Math.random(), R = 1.5 - 0.8 * vai(t, H.almas[0], H.troca); P.mundo(rx + Math.sin(g) * R, 0.1 + Math.random() * 0.5, rz + Math.cos(g) * R, a); fx.nevoa(a, 1, { f: 0.5, r: 0.18, d: 0.7, sobe: 1.3, cor }); fx.octas(a, 1, ['#221a3c', cor], { f: 0.8, g: -3, t: 0.1, d: 0.8, cima: 1 }); }
      else if (feito && Math.random() < 0.55) { P.mundo((Math.random() - 0.5) * 0.7, 0.3 + Math.random() * 0.9, ALVO + (Math.random() - 0.5) * 0.5, a); fx.octas(a, 1, ['#8d8894', '#6b6672', '#4a4652'], { f: 0.25, g: -0.7, t: 0.028, d: 1.6, cima: 0.6 }); } // cinza que sobe da casca
      if (feito && t > H.sai && t < H.fecha && Math.random() < 0.5) fx.nevoa(V(lut.p.x, 0.1, lut.p.z), 1, { f: 0.4, r: 0.15, d: 0.9, sobe: 0.4, cor: '#4a3480' });
    } };
}

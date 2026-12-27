// A vida trancada pela Ruptura de Teto (Vael), nas barras: o cadeado fechado em cima da vida que o rival tinha, a corrente e a faixa hachurada dali até o fim da barra, o aviso "NEGADO" e o selo "PROC".
const NS = 'http://www.w3.org/2000/svg', no = (n, a = {}, ...f) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); e.append(...f); return e; }, limita = (x, a, b) => Math.min(b, Math.max(a, x));
/** `hp`: id do retângulo da vida. `d`: a caixa da barra (x, y, w, h), o quanto ela inclina e o tamanho do cadeado. */
function naBarra(hp, d) {
  const vida = document.getElementById(hp), clip = vida.parentNode, svg = clip.ownerSVGElement, { x, y, w, h, tomba, s, espelho } = d, id = 'tt' + hp, passo = h * 0.62;
  svg.querySelector('defs').append(
    no('pattern', { id: id + 'h', width: passo, height: passo, patternUnits: 'userSpaceOnUse', patternTransform: 'rotate(45)' }, no('path', { d: `M0 0H${passo}V${passo}H0Z`, fill: '#14152e' }), no('path', { d: `M0 0H${passo * 0.42}V${passo}H0Z`, fill: '#ffc65a' })),
    no('pattern', { id: id + 'e', x: 0, y, width: h * 0.94, height: h, patternUnits: 'userSpaceOnUse' }, ...[['#0c0c1c', 0.26], ['#c6cfdb', 0.13]].map(([c, g]) => no('g', { fill: 'none', stroke: c, 'stroke-width': h * g }, no('rect', { x: h * 0.05, y: h * 0.34, width: h * 0.56, height: h * 0.32, rx: h * 0.16 }), no('path', { d: `M${h * 0.52} ${h * 0.5}H${h * 1.06}M${-h * 0.06} ${h * 0.5}H${h * 0.12}` })))));
  const faixa = no('path', { fill: `url(#${id}h)` }), elos = no('path', { fill: `url(#${id}e)` }), beira = no('path', { fill: 'none', stroke: '#c6cfdb', 'stroke-width': h * 0.09 }), g = no('g', { class: 'teto' }, faixa, elos, beira); clip.insertBefore(g, clip.querySelector('.luz'));
  const cad = no('g', { class: 'cadeado' }, no('g', {}, no('path', { d: 'M-6 -2V-8A6 6 0 0 1 6 -8V-2', fill: 'none', stroke: '#0c0c1c', 'stroke-width': 6.4 }), no('path', { d: 'M-6 -2V-8A6 6 0 0 1 6 -8V-2', fill: 'none', stroke: '#c6cfdb', 'stroke-width': 3.2 }), no('path', { d: 'M-10 -3H10V9L6 13H-6L-10 9Z', fill: '#ffc65a', stroke: '#0c0c1c', 'stroke-width': 1.8 }), no('path', { d: 'M-10 -3H10V0H-10Z', fill: '#fff0bf' }), no('path', { d: 'M0 2.4A2.3 2.3 0 0 1 1.2 6.4L1.9 10H-1.9L-1.2 6.4A2.3 2.3 0 0 1 0 2.4Z', fill: '#14152e' })));
  const letra = (classe, texto, px, py, tam) => no('g', { class: classe, transform: `translate(${px} ${py})${espelho ? ' scale(-1 1)' : ''}` }, Object.assign(no('text', { 'text-anchor': 'middle', 'font-size': tam }), { textContent: texto }));
  const nega = letra('negado', 'NEGADO', x + w * 0.62, d.nega, d.letra), proc = letra('proc', 'PROC', d.proc[0], d.proc[1], d.letra * 0.8); svg.append(cad, nega, proc); svg.classList.add('comteto');
  let era = -1, on = false, sel = false;
  return {
    /** `k`: parte trancada (0 a 1), que cresce até `alvo`, onde o cadeado já está fechado; `aviso`: NEGADO; `selo`: o da passiva. */
    poe(k, alvo, aviso, selo) {
      if (Math.abs(k - era) > 0.0004) { era = k; const a = x + w * (1 - k), f = x + w + tomba, some = k < 0.004, forma = `M${a - tomba / 2} ${y}H${f}V${y + h}H${a + tomba / 2}Z`; g.style.display = cad.style.display = some ? 'none' : ''; faixa.setAttribute('d', forma); elos.setAttribute('d', forma); beira.setAttribute('d', `M${a - tomba / 2} ${y}L${a + tomba / 2} ${y + h}`); cad.setAttribute('transform', `translate(${limita(x + w * (1 - alvo), x + 11 * s, x + w - 6 * s)} ${y + h / 2 - s}) scale(${s})`); svg.classList.toggle('trancada', !some); }
      if (on !== aviso) { on = aviso; svg.classList.toggle('nega', aviso); } if (sel !== selo) { sel = selo; svg.classList.toggle('proc-on', selo); }
    },
    bate(classe) { cad.classList.remove('bate'); g.classList.remove('parte'); cad.classList.remove('parte'); void cad.getBoundingClientRect(); if (classe) { cad.classList.add(classe); if (classe === 'parte') g.classList.add('parte'); } },
  };
}
/** As barras dos dois lutadores. `passo(i, l, dt)`: a cada quadro. `parte(i)`: as correntes arrebentam, no fim do round. */
export function criarTeto() {
  const alto = { x: 130, y: 40, w: 501, h: 30, tomba: 28, s: 1.75, nega: 30, letra: 25, proc: [512, 134] }, B = [[naBarra('hp0', alto)], [naBarra('hp1b', { ...alto, espelho: true }), naBarra('hp1', { x: 0, y: 4, w: 214, h: 10, tomba: 8, s: 1.35, nega: -6, letra: 13, proc: [110, 36] })]], E = [0, 1].map(() => ({ k: 0, alvo: 0, parte: 0 }));
  return {
    passo(i, l, dt) {
      const e = E[i], k = l.selado / l.nat.vida; if (e.parte > 0) { e.parte -= dt; if (e.parte <= 0) { e.k = e.alvo = 0; for (const b of B[i]) b.bate(''); } }
      else { if (k > e.alvo + 0.001) for (const b of B[i]) b.bate('bate'); if (k < e.alvo - 0.001) e.k = k; e.alvo = k; e.k += (k - e.k) * (1 - Math.exp(-9 * dt)); if (Math.abs(k - e.k) < 0.0005) e.k = k; }
      for (const b of B[i]) b.poe(e.k, e.alvo, l.tNegado > 0, l.tProc > 0);
    },
    parte(i) { if (E[i].k < 0.004) return; E[i].parte = 0.6; for (const b of B[i]) b.bate('parte'); },
  };
}

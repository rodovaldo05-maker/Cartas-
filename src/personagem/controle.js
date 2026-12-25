// Controles de videogame (PS4, PS5, Xbox e parecidos), pela Gamepad API. Lê todos a cada quadro e traduz cada botão para um comando do jogo.
// O navegador só mostra o controle depois que se aperta um botão nele.
export const PADRAO = { pulo: 0, esquiva: 1, soco: 2, chute: 3, defesa: 4, forte: 5, agarrar: 6, habilidade: 7, provoca: 8, pausa: 9, troca: 11 };
const PS = ['✕', '○', '□', '△', 'L1', 'R1', 'L2', 'R2', 'Share', 'Options', 'L3', 'R3', '↑', '↓', '←', '→', 'PS', 'Painel'], XB = ['A', 'B', 'X', 'Y', 'LB', 'RB', 'LT', 'RT', 'View', 'Menu', 'LS', 'RS', '↑', '↓', '←', '→', 'Xbox', 'Share'];
/** Navegadores que não reconhecem o controle de PS4 entregam os botões em outra ordem: a do Linux e do Android (8 eixos) ou a direta do Windows, com a cruz num eixo só. */
const LINUX = { b: [0, 1, 3, 2, 4, 5, 6, 7, 8, 9, 11, 12], cruz: [6, 7] }, DIRETO = { b: [1, 2, 0, 3, 4, 5, 6, 7, 8, 9, 10, 11], chapeu: 9 };
const MORTA = 0.24;

export function criarControles({ mapa, aoLigar, aoDesligar }) {
  const lista = []; let bloqueado = false, ouvinte = null;
  /** O estado de um controle, já na ordem padrão: 0 ✕, 1 ○, 2 □, 3 △, 4 L1… 12 a 15 a cruz. */
  function le(g) {
    const sony = /054c|dualshock|dualsense|wireless controller|playstation/i.test(g.id), cru = g.mapping !== 'standard' && sony ? (g.axes.length === 8 ? LINUX : DIRETO) : null, ap = (i) => !!g.buttons[i] && (g.buttons[i].pressed || g.buttons[i].value > 0.5);
    const b = Array.from({ length: 18 }, (_, i) => (cru ? i < 12 && ap(cru.b[i]) : ap(i)));
    if (cru?.cruz) { const [x, y] = cru.cruz.map((i) => g.axes[i] || 0); b[12] = y < -0.5; b[13] = y > 0.5; b[14] = x < -0.5; b[15] = x > 0.5; }
    if (cru?.chapeu) { const h = g.axes[cru.chapeu]; if (h >= -1.01 && h <= 1.01) { const n = Math.round((h + 1) * 3.5); b[12] = n === 0 || n === 1 || n === 7; b[15] = n > 0 && n < 4; b[13] = n > 2 && n < 6; b[14] = n > 4; } }
    let x = g.axes[0] || 0, y = -(g.axes[1] || 0); const l = Math.hypot(x, y); if (l < MORTA) x = y = 0; else { const k = Math.min(1, (l - MORTA) / (0.92 - MORTA)) / l; x *= k; y *= k; }
    const cx = b[15] - b[14], cy = b[12] - b[13]; if (cx || cy) { const n = Math.hypot(cx, cy); x = cx / n; y = cy / n; } return { b, x, y, sony };
  }
  return {
    lista, get bloqueado() { return bloqueado; }, existe: typeof navigator.getGamepads === 'function',
    /** O próximo botão apertado vai para `f(índice)` em vez de virar comando (para trocar os botões nas opções). */
    escuta(f) { ouvinte = f; },
    passo() {
      let g = []; if (!this.existe || bloqueado) return; try { g = [...navigator.getGamepads()].filter((x) => x && x.connected !== false); } catch { bloqueado = true; return; }
      for (let i = lista.length - 1; i >= 0; i--) if (!g.some((x) => x.index === lista[i].i)) { const [p] = lista.splice(i, 1); aoDesligar(p); }
      for (const x of g) {
        let p = lista.find((q) => q.i === x.index); const s = le(x), novo = !p; if (novo) { p = { i: x.index, fonte: 'pad' + x.index, antes: s.b, novos: [], preso: (a) => !!p.b[mapa[a]], sinal: (n) => (/xbox|xinput|045e/i.test(x.id) ? XB : PS)[n] || 'B' + n, nome: s.sony ? 'Controle PS' : /xbox|xinput|045e/i.test(x.id) ? 'Controle Xbox' : 'Controle' }; lista.push(p); lista.sort((a, b) => a.i - b.i); }
        else p.antes = p.b; Object.assign(p, { b: s.b, x: s.x, y: s.y, pad: x, novos: [] }); if (!novo) s.b.forEach((v, i) => v && !p.antes[i] && p.novos.push(i));
        if (ouvinte && p.novos.length) { const f = ouvinte, n = p.novos.find((i) => i < 12 || i > 15); if (n !== undefined) { ouvinte = null; f(n); } p.novos = []; }
        if (novo) aoLigar(p);
      }
    },
    vibra(p, forte, fraco, ms) { try { p?.pad.vibrationActuator?.playEffect?.('dual-rumble', { duration: ms, strongMagnitude: forte, weakMagnitude: fraco })?.catch?.(() => {}); } catch { /* sem motor */ } },
  };
}

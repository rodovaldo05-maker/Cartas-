// Quem comanda cada lutador: a tela, o teclado ou um controle. Sozinho, tudo vale para o jogador 1; com dois jogadores no mesmo aparelho, cada um tem a sua fonte.
// Aqui também se anda pelos menus com o controle ou com as setas do teclado.
import { criarControles, PADRAO } from './controle.js';

const MAPA = { KeyJ: 'soco', KeyK: 'chute', KeyI: 'forte', KeyL: 'habilidade', KeyU: 'agarrar', ShiftLeft: 'esquiva', Space: 'pulo', KeyE: 'troca', KeyT: 'provoca', KeyQ: 'defesa' };
/** A segunda metade do teclado: setas para andar e o teclado numérico para bater. */
const MAPA2 = { Numpad1: 'soco', Numpad2: 'chute', Numpad3: 'forte', Numpad4: 'agarrar', Numpad5: 'habilidade', Numpad6: 'defesa', Numpad0: 'pulo', NumpadDecimal: 'esquiva', Numpad7: 'troca', Numpad9: 'provoca' };
const DIR = { 12: [0, 1], 13: [0, -1], 14: [-1, 0], 15: [1, 0] }, SETAS = { ArrowUp: [0, 1], ArrowDown: [0, -1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] };

/** `J`: estado, dupla, tecla (Set das teclas presas), dedo (analógico da tela e botões presos), jogando(), comanda(j, q), pausar(j), continuar(), pula(), avisa(), aoMudar(), escolhe(p, x, y, botões) na tela de dois jogadores. */
export function criarJogadores(J) {
  const mapa = { ...PADRAO, ...J.le('arena-personagem-controle') }, fontes = ['tela', null], $ = (s) => document.querySelector(s);
  const usa = (j, f) => (J.dupla ? fontes[j] === f : j === 0), dono = (p) => (J.dupla ? fontes.indexOf(p.fonte) : 0);
  const numero = (f) => controles.lista.findIndex((p) => p.fonte === f) + 1, nomeDa = (f) => (f === 'tela' ? 'Tela' : f === 'teclado' ? 'Teclado' : f === 'setas' ? 'Teclado numérico' : f ? `${controles.lista.find((p) => p.fonte === f)?.nome || 'Controle'}${controles.lista.length > 1 ? ' ' + numero(f) : ''}` : 'Sem controle');
  const controles = criarControles({ mapa,
    aoLigar(p) { J.usou(p); if (J.dupla) encaixa(p); J.avisa(J.dupla && dono(p) >= 0 ? `Jogador ${dono(p) + 1}: ${p.nome.toLowerCase()}` : p.nome + ' ligado', 1.3); J.aoMudar(); },
    aoDesligar(p) { const j = fontes.indexOf(p.fonte); if (J.dupla && j >= 0) { fontes[j] = null; faltou = j; } if (J.jogando() && (!J.dupla || j >= 0)) J.pausar(0); J.avisa(J.dupla && j >= 0 ? `Controle do jogador ${j + 1} desligou` : p.nome + ' desligado', 1.8); J.aoMudar(); },
  });
  let faltou = -1;
  /** Controle novo com dois jogadores: volta para quem perdeu o seu; senão, fica com quem está sem nada; senão, com quem joga na tela ou no teclado (o jogador 2 primeiro). */
  function encaixa(p) { if (fontes.includes(p.fonte)) return; const j = faltou >= 0 && !fontes[faltou] ? faltou : !fontes[1] ? 1 : !fontes[0] ? 0 : !/^pad/.test(fontes[1]) ? 1 : !/^pad/.test(fontes[0]) ? 0 : -1; if (j >= 0) fontes[j] = p.fonte; faltou = -1; }
  /** Tudo o que serve de comando agora. */
  const opcoes = () => [...(J.temToque() ? ['tela'] : []), ...(J.temToque() ? [] : ['teclado', 'setas']), ...controles.lista.map((p) => p.fonte)];
  /** Ao abrir a tela de dois jogadores: dois controles, um para cada; um só fica com o jogador 2, e o 1 usa a tela ou o teclado. */
  function arruma() { const l = controles.lista.map((p) => p.fonte), base = J.temToque() ? 'tela' : 'teclado'; [fontes[0], fontes[1]] = l.length > 1 ? [l[0], l[1]] : [base, l[0] || (J.temToque() ? null : 'setas')]; faltou = -1; }
  function troca(j) { const l = opcoes(), i = l.indexOf(fontes[j]), n = l[(i + 1) % l.length], o = 1 - j; if (n === undefined) return; if (fontes[o] === n) fontes[o] = fontes[j]; fontes[j] = n; J.aoMudar(); }

  // ---------- na luta ----------
  const seta = (...c) => (c.some((k) => J.tecla.has(k)) ? 1 : 0), doJogador = (j) => controles.lista.filter((p) => dono(p) === j);
  /** O direcional de um jogador, de -1 a 1: x para a direita, y para cima. */
  function crua(j) {
    let x = 0, y = 0; if (usa(j, 'tela')) { x += J.dedo.x; y += J.dedo.y; } if (usa(j, 'teclado')) { x += seta('KeyD') - seta('KeyA'); y += seta('KeyW') - seta('KeyS'); } if (J.dupla ? fontes[j] === 'setas' : j === 0) { x += seta('ArrowRight') - seta('ArrowLeft'); y += seta('ArrowUp') - seta('ArrowDown'); }
    for (const p of doJogador(j)) { x += p.x; y += p.y; } const l = Math.hypot(x, y); return l > 1 ? { x: x / l, y: y / l } : { x, y };
  }
  /** Está segurando a defesa ou o golpe forte? */
  const preso = (j, a) => (usa(j, 'tela') && J.dedo[a]) || (usa(j, 'teclado') && (J.dedo['mouse_' + a] || Object.keys(MAPA).some((k) => MAPA[k] === a && J.tecla.has(k)))) || (J.dupla && fontes[j] === 'setas' && Object.keys(MAPA2).some((k) => MAPA2[k] === a && J.tecla.has(k))) || doJogador(j).some((p) => p.preso(a));
  /** De quem é a tecla e o que ela faz: [jogador, comando]. */
  function daTecla(k) { if (!J.dupla) { const a = MAPA[k] || (k === 'ShiftRight' && 'esquiva'); return a ? [0, a] : null; } for (const [f, m] of [['teclado', MAPA], ['setas', MAPA2]]) if (m[k] && fontes.includes(f)) return [fontes.indexOf(f), m[k]]; return null; }

  // ---------- nos menus ----------
  /** O último ponto em foco: quando a tela se redesenha, o foco volta para o que estiver mais perto dele. */
  let ancora = null;
  const camada = () => ($('#ajustes').hidden ? [...document.querySelectorAll('.tela')].find((t) => t.offsetParent !== null || getComputedStyle(t).display !== 'none') : $('#ajustes')), centro = (e) => { const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height }; };
  const alvos = () => { const c = camada(); if (!c) return []; const l = [...c.querySelectorAll('button,input')]; if (c.id === 'menu') l.push(...document.querySelectorAll('#cantos button')); return l.filter((e) => !e.disabled && e.tabIndex >= 0 && e.getClientRects().length); };
  function foca(e) { if (!e) return; e.focus({ preventScroll: true }); e.scrollIntoView({ block: 'nearest', inline: 'nearest' }); ancora = centro(e); }
  const pertoDe = (l, a) => l.map((e) => { const q = centro(e); return [Math.hypot(q.x - a.x, q.y - a.y), e]; }).sort((x, y) => x[0] - y[0])[0]?.[1];
  const atual = () => { const l = alvos(), e = document.activeElement; return l.includes(e) ? e : ancora && ancora.tela === camada()?.id ? pertoDe(l, ancora) : null; };
  /** Anda para o botão mais próximo naquele sentido. */
  function anda(x, y) {
    const l = alvos(), e = atual(); if (!e) { foca(l.find((b) => b.classList.contains('forte')) || l[0]); if (ancora) ancora.tela = camada()?.id; return; }
    if (e.type === 'range' && x) { e.value = +e.value + x * 10; e.dispatchEvent(new Event('input')); e.dispatchEvent(new Event('change')); return; }
    const a = centro(e); let melhor = null, m = Infinity; for (const b of l) { if (b === e) continue; const c = centro(b), dx = c.x - a.x, dy = a.y - c.y, frente = dx * x + dy * y, vao = Math.max(0, Math.abs(x ? dx : dy) - (x ? a.w + c.w : a.h + c.h) / 2), lado = Math.max(0, Math.abs(x ? dy : dx) - (x ? a.h + c.h : a.w + c.w) / 2 + 4); if (frente < 6) continue; const n = vao + lado * 2.4 + Math.abs(x ? dy : dx) * 0.15 + frente * 0.05; if (n < m) { m = n; melhor = b; } }
    foca(melhor || e); if (ancora) ancora.tela = camada()?.id;
  }
  const clica = () => { const e = atual(); if (!e) { anda(0, -1); return; } if (document.activeElement !== e) e.focus({ preventScroll: true }); const c = centro(e); e.click(); ancora = { ...c, tela: camada()?.id }; };
  function volta() { if (!$('#ajustes').hidden) return $('#aj-fecha').click(); if (J.estado === 'pausa') return J.continuar(); if (J.estado === 'visual') return $('#pronto').click(); camada()?.querySelector('.volta')?.click(); if (J.estado === 'resultado') J.menu(); }
  /** Direção apertada agora, com repetição enquanto fica presa. */
  function passos(p, dt) {
    const x = Math.abs(p.x) > 0.55 && Math.abs(p.x) >= Math.abs(p.y) ? Math.sign(p.x) : 0, y = !x && Math.abs(p.y) > 0.55 ? Math.sign(p.y) : 0, k = x + ',' + y; if (!x && !y) { p.rumo = ''; return null; }
    if (p.rumo !== k) { p.rumo = k; p.tRumo = 0.36; return [x, y]; } if ((p.tRumo -= dt) <= 0) { p.tRumo = 0.13; return [x, y]; } return null;
  }

  return {
    fontes, mapa, controles, nomeDa, arruma, troca, crua, preso, daTecla, anda, sinal: (a) => (controles.lista[0] || { sinal: (n) => ['✕', '○', '□', '△', 'L1', 'R1', 'L2', 'R2', 'Share', 'Options', 'L3', 'R3'][n] || 'B' + n }).sinal(mapa[a]),
    /** Qual jogador usa os botões da tela (-1 = nenhum). */
    deToque: () => (J.dupla ? fontes.indexOf('tela') : 0), doRato: () => (J.dupla ? fontes.indexOf('teclado') : 0), setas: SETAS,
    /** Põe `botao` na ação e passa para a outra o que ela tinha. */
    remapeia(a, botao) { const outra = Object.keys(mapa).find((k) => mapa[k] === botao); if (outra) mapa[outra] = mapa[a]; mapa[a] = botao; J.grava('arena-personagem-controle', mapa); }, padrao() { Object.assign(mapa, PADRAO); J.grava('arena-personagem-controle', mapa); },
    vibra(j, forte, fraco, ms) { if (J.vibrar) for (const p of doJogador(j)) controles.vibra(p, forte, fraco, ms); },
    passo(dt) {
      controles.passo();
      for (const p of controles.lista) {
        if (p.novos.length || Math.hypot(p.x, p.y) > 0.5) J.usou(p); const j = dono(p), n = p.novos;
        if (J.jogando()) { if (j < 0) continue; for (const a in mapa) if (n.includes(mapa[a])) { if (a === 'pausa') J.pausar(j); else if (a !== 'defesa') J.comanda(j, a); } continue; }
        if (J.pula(n.some((i) => i < 4 || i === mapa.pausa))) continue; // cenas: qualquer botão da frente pula
        if (!camada()) continue; const d = passos(p, dt); if (J.estado === 'vs' && J.dupla && $('#ajustes').hidden && J.escolhe(p, d, n)) continue;
        if (d) anda(...d); if (n.includes(0)) clica(); if (n.includes(1)) volta(); if (n.includes(mapa.pausa) && J.estado === 'pausa' && $('#ajustes').hidden) J.continuar();
      }
      if (ancora?.tela && document.activeElement === document.body && document.body.classList.contains('no-controle') && camada()?.id === ancora.tela) atual()?.focus({ preventScroll: true });
    },
  };
}

// HUD no estilo da referência: retrato com vida e energia, barra do chefão segmentada, armas, botões, placar e radar.
import { BOSSES, WEAPONS, EVENTS, MODES } from '../shared/bosses.js';
import { ART } from './art.js';

import { Vector3 } from 'three';
const $ = (id) => document.getElementById(id);
const LOCKV = new Vector3();
export const ICONS = {
  pistola: '<svg viewBox="0 0 64 64"><path d="M8 22h38l6 4v6H30l-4 4v12h-9l2-14-11-2z" fill="#f3b23a" stroke="#3a2205" stroke-width="3" stroke-linejoin="round"/><circle cx="40" cy="27" r="4" fill="#fff3a0"/><path d="M52 24l8-4M52 30l8 2" stroke="#ffd35a" stroke-width="3" stroke-linecap="round"/></svg>',
  rifle: '<svg viewBox="0 0 64 64"><path d="M4 26h44l8 3v5H40l-3 3h-9l-2 9h-8l2-9H10l-6-4z" fill="#e2702a" stroke="#3a1605" stroke-width="3" stroke-linejoin="round"/><rect x="18" y="20" width="14" height="6" rx="2" fill="#3a3a48" stroke="#111" stroke-width="2"/><path d="M56 30h6" stroke="#ffb45a" stroke-width="3"/></svg>',
  besta: '<svg viewBox="0 0 64 64"><path d="M10 14q22 18 0 36" fill="none" stroke="#6fcf3a" stroke-width="5" stroke-linecap="round"/><path d="M10 14l40 18-40 18" fill="none" stroke="#dfe" stroke-width="1.5"/><path d="M14 32h44" stroke="#8a5a32" stroke-width="6" stroke-linecap="round"/><path d="M50 26l10 6-10 6z" fill="#a8ff6a" stroke="#1a3a05" stroke-width="2"/></svg>',
  plasma: '<svg viewBox="0 0 64 64"><rect x="8" y="20" width="36" height="20" rx="8" fill="#7a3ac8" stroke="#22063a" stroke-width="3"/><rect x="42" y="24" width="14" height="12" rx="3" fill="#a060ff" stroke="#22063a" stroke-width="3"/><circle cx="24" cy="30" r="6" fill="#e8b0ff"/><path d="M16 40l-4 12h10l4-12" fill="#3a3a48" stroke="#111" stroke-width="2"/><circle cx="60" cy="30" r="3" fill="#f0c8ff"/></svg>',
  jump: '<svg viewBox="0 0 64 64"><path d="M32 8L12 32h12v22h16V32h12z" fill="#fff" stroke="#1a2a50" stroke-width="3" stroke-linejoin="round"/></svg>',
  dash: '<svg viewBox="0 0 64 64"><path d="M8 14l18 18-18 18M30 14l18 18-18 18" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  hook: '<svg viewBox="0 0 64 64"><path d="M10 54l14-14" stroke="#cfd8e8" stroke-width="5" stroke-dasharray="5 4"/><path d="M28 36a12 12 0 1 1 10 10" fill="none" stroke="#5affd8" stroke-width="6" stroke-linecap="round"/><path d="M40 10l14 4-4 14" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  shield: '<svg viewBox="0 0 64 64"><path d="M32 6l22 8v16c0 14-10 22-22 28C20 52 10 44 10 30V14z" fill="#5ad8ff" stroke="#0a2a50" stroke-width="3"/><path d="M32 14v36" stroke="#fff" stroke-width="3" opacity=".7"/></svg>',
  fist: '<svg viewBox="0 0 64 64"><path d="M14 28c0-6 4-8 8-8h20c6 0 10 4 10 10v10c0 8-6 14-14 14H26c-8 0-12-6-12-12z" fill="#fff1d8" stroke="#5a2a05" stroke-width="3"/><path d="M22 20v12M30 20v12M38 20v12M46 22v10" stroke="#5a2a05" stroke-width="3"/><path d="M14 36c6 0 10-2 12-6" fill="none" stroke="#5a2a05" stroke-width="3"/></svg>',
  shake: '<svg viewBox="0 0 64 64"><path d="M8 32q6-12 12 0t12 0 12 0 12 0" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/><path d="M8 46q6-10 12 0t12 0 12 0 12 0M8 18q6-10 12 0t12 0 12 0 12 0" fill="none" stroke="#ffd35a" stroke-width="3" stroke-linecap="round"/></svg>',
};

export class HUD {
  constructor() {
    this.el = $('hud'); this.feedEl = $('feed'); this.bossesEl = $('bosses'); this.boardEl = $('board'); this.floatersEl = $('floaters');
    this.radar = $('radar').getContext('2d');
    const img = (src) => `<img class="art-img" src="${src}" alt="" draggable="false">`;
    // botões de toque, armas, analógico e botões do topo com as artes enviadas
    for (const [id, a] of [['tJump', 'pulo'], ['tDash', 'esquiva'], ['tHook', 'gancho'], ['tShield', 'escudo'], ['tAttack', 'ataque'], ['tCrouch', 'agachar']]) { $(id).classList.add('art'); $(id).innerHTML = img(ART[a]) + (id === 'tHook' ? '<i class="cd"></i>' : ''); }
    for (const [id, a] of [['btnCube', 'cubo'], ['btnPause', 'pausa'], ['btnLock', 'trava']]) $(id).innerHTML = img(ART[a]);
    $('stickBase').classList.add('art'); $('stickBase').style.backgroundImage = `url(${ART.analogico_base})`;
    $('stickKnob').classList.add('art'); $('stickKnob').style.backgroundImage = `url(${ART.analogico_botao})`;
    $('portraitArt').src = ART.retrato; $('portrait').classList.add('art');
    this.weaponsEl = $('weapons'); this.abilEl = $('abilities');
    const WART = { pistola: ART.arma_pistola, rifle: ART.arma_fuzil, besta: ART.arma_besta, plasma: ART.arma_plasma };
    this.weaponsEl.innerHTML = WEAPONS.map((w, i) => `<div class="slot art" data-w="${i}" title="${w.name || ''}">${WART[w.icon] ? img(WART[w.icon]) : ICONS[w.icon]}<span class="key">${i + 1}</span>${w.energy ? `<span class="cost">${w.energy}⚡</span>` : ''}</div>`).join('');
    this.lockEl = $('lockMark');
    this.bossCache = ''; this.floaters = []; this.lastBoard = 0; this.bannerT = 0; this.mode = 'hero'; this.abilType = '';
  }
  show(on) { this.el.hidden = !on; document.body.classList.toggle('playing', !!on); }
  onWeapon(cb) { this.weaponsEl.addEventListener('pointerdown', (e) => { const s = e.target.closest('.slot'); if (s) { e.preventDefault(); cb(+s.dataset.w); } }); }
  onAbility(cb) { this.abilEl.addEventListener('pointerdown', (e) => { const s = e.target.closest('.slot'); if (s) { e.preventDefault(); cb(s.dataset.a); } }); }
  setAbilities(type) {
    if (this.abilType === type) return; this.abilType = type;
    const B = BOSSES[type];
    this.abilEl.innerHTML = `<div class="slot" data-a="attack"><span class="key">🖱</span><span class="emo">${B.emoji}</span><span class="lbl">Ataque</span></div>` +
      B.abilities.map((a, i) => `<div class="slot" data-a="a${i + 1}" data-i="${i}"><span class="key">${i + 1}</span><span class="emo">${a.icon}</span><span class="lbl">${a.name}</span><i class="cd"></i></div>`).join('') +
      `<div class="slot" data-a="shake"><span class="key">R</span>${ICONS.shake}<span class="lbl">Sacudir</span><i class="cd"></i></div>`;
  }
  update(snap, me, now, ctx) {
    if (!snap || !me) return;
    // ---- eu
    const isBoss = me.f === 'boss';
    const myBoss = isBoss ? snap.bo.find((b) => b.e === me.b) : null;
    $('me').classList.toggle('boss', isBoss);
    $('meName').textContent = (isBoss && myBoss ? `${BOSSES[myBoss.ty].name} • ` : '') + me.n;
    const hp = isBoss && myBoss ? myBoss.hp : me.hp, mhp = isBoss && myBoss ? myBoss.mhp : 1000;
    $('hpFill').style.transform = `scaleX(${Math.max(0, hp / mhp)})`; $('hpText').textContent = `${Math.max(0, Math.round(hp))}/${mhp}`;
    $('hpFill').parentElement.classList.toggle('low', hp / mhp < 0.25);
    $('enFill').style.transform = `scaleX(${me.en / 100})`; $('enText').textContent = isBoss ? `${me.s} pts` : `${me.en}/100`;
    // ---- armas ou habilidades
    this.weaponsEl.hidden = isBoss; this.abilEl.hidden = !isBoss;
    if (!isBoss) {
      [...this.weaponsEl.children].forEach((s, i) => { s.classList.toggle('on', i === me.w); s.classList.toggle('off', me.en < WEAPONS[i].energy); });
    } else if (myBoss) {
      this.setAbilities(myBoss.ty);
      const B = BOSSES[myBoss.ty];
      for (const s of this.abilEl.children) {
        const a = s.dataset.a; const cd = s.querySelector('.cd');
        if (a && a[0] === 'a' && a !== 'attack') {
          const i = +s.dataset.i, A = B.abilities[i];
          const disabled = ctx.disabled && ctx.disabled[i];
          s.classList.toggle('broken', !!disabled);
          const p = myBoss.cds[i] / (A.cd * (ctx.weak && ctx.weak[i] ? 1.5 : 1));
          if (cd) cd.style.setProperty('--p', `${Math.min(1, p) * 100}%`);
          s.classList.toggle('on', myBoss.cds[i] <= 0 && !disabled);
        } else if (a === 'shake' && cd) cd.style.setProperty('--p', `${Math.min(1, myBoss.scd / 5) * 100}%`);
      }
    }
    // cooldown do gancho no botão de toque
    const hk = $('tHook').querySelector('.cd'); if (hk) hk.style.setProperty('--p', isBoss ? `${Math.min(1, (myBoss?.scd || 0) / 5) * 100}%` : `${Math.min(1, me.cd[1] / 1.6) * 100}%`);
    if ($('tHook').classList.contains('bossy') !== isBoss) { $('tHook').classList.toggle('bossy', isBoss); $('tHook').innerHTML = `<img class="art-img" src="${ART.gancho}" alt="" draggable="false">` + (isBoss ? ICONS.shake : '') + '<i class="cd"></i>'; }
    $('tShield').style.visibility = isBoss ? 'hidden' : 'visible';
    $('tCrouch').style.visibility = isBoss ? 'hidden' : 'visible';
    // ---- barras dos chefões
    const key = snap.bo.map((b) => b.e + ':' + b.ty + ':' + b.c).join('|');
    if (key !== this.bossCache) {
      this.bossCache = key;
      this.bossesEl.innerHTML = snap.bo.slice(0, 2).map((b) => {
        const B = BOSSES[b.ty]; const ctrl = snap.pl.find((p) => p.id === b.c);
        return `<div class="bossbar panel ${b.c === me.id ? 'mine' : ''} ${b.tmp ? 'temp' : ''}" data-e="${b.e}"><div class="top"><span class="crown">👑</span>${B.name.toUpperCase()}<span class="who">${ctrl ? (ctrl.id === me.id ? 'VOCÊ' : ctrl.n) : 'selvagem'}</span></div>
          <div class="seg"><i></i><b></b></div><div class="parts">${B.parts.map((p) => `<span data-p="${p.id}">${p.name}<i></i></span>`).join('')}</div></div>`;
      }).join('');
    }
    for (const el of this.bossesEl.children) {
      const b = snap.bo.find((q) => q.e === +el.dataset.e); if (!b) continue;
      el.querySelector('.seg i').style.transform = `scaleX(${Math.max(0, b.hp / b.mhp)})`;
      const spans = el.querySelectorAll('.parts span');
      b.pa.forEach((v, i) => { const s = spans[i]; if (!s) return; s.classList.toggle('broken', v === -1); s.querySelector('i').style.width = v === -1 ? '0' : v + '%'; });
    }
    // ---- tempo
    const tl = snap.tl;
    $('timer').textContent = tl < 0 ? (snap.mode === 'sobrevivencia' ? `Onda ${snap.wave}` : '∞') : `${Math.floor(tl / 60)}:${String(Math.floor(tl % 60)).padStart(2, '0')}`;
    $('timer').classList.toggle('hot', tl >= 0 && tl < 30);
    // ---- placar
    if (now - this.lastBoard > 0.25) {
      this.lastBoard = now;
      const rows = snap.pl.slice().sort((a, b) => b.s - a.s);
      const duel = snap.mode === 'duelo';
      this.boardEl.innerHTML = `<div class="r" style="opacity:.7;font-size:10px"><span class="n">${MODES[snap.mode].name}</span><span>${duel ? 'rodadas' : 'pts'}</span></div>` + rows.map((p) => `<div class="r ${p.id === me.id ? 'me' : ''}"><span class="dot" style="background:${p.c}"></span><span class="n">${p.f === 'boss' ? '👑 ' : ''}${esc(p.n)}${p.cn ? '' : ' (saiu)'}</span><span class="s">${duel ? (snap.duel[p.id] || 0) + ' • ' : ''}${p.s}</span></div>`).join('');
    }
    // ---- evento
    const ev = snap.ev;
    $('eventBar').hidden = !ev;
    if (ev) { $('evIcon').textContent = EVENTS[ev.id].icon; $('evName').textContent = EVENTS[ev.id].name; $('evFill').style.transform = `scaleX(${1 - ev.t / ev.dur})`; }
    // ---- renascer
    $('respawn').hidden = me.a || isBoss || snap.over;
    if (!me.a && !isBoss) $('respawnT').textContent = snap.mode === 'sobrevivencia' ? 'próxima onda' : Math.ceil(me.rs);
    // vinheta
    $('vignette').className = me.ps ? 'poison' : (!isBoss && me.hp < 250 && me.a) ? 'hurt' : '';
  }
  feed(text, kind = 'info') {
    const d = document.createElement('div'); d.className = kind; d.textContent = text; this.feedEl.prepend(d);
    while (this.feedEl.children.length > 6) this.feedEl.lastChild.remove();
    setTimeout(() => d.remove(), 6000);
  }
  banner(text, sub = '') {
    const b = $('banner'); b.innerHTML = esc(text) + (sub ? `<small>${esc(sub)}</small>` : ''); b.classList.remove('show'); void b.offsetWidth; b.classList.add('show');
  }
  hitmark(crit) { const h = $('hitmark'); h.classList.toggle('crit', !!crit); h.classList.remove('show'); void h.offsetWidth; h.classList.add('show'); }
  cross(kind) { $('cross').className = kind || ''; }
  hint(t) { $('hint').textContent = t; }
  /** marcador da trava de mira sobre o alvo (pos no mundo ou null) */
  lockMark(pos, cam) {
    $('btnLock').classList.toggle('on', !!pos);
    if (!pos) { this.lockEl.classList.remove('on'); return; }
    const v = LOCKV.set(pos.x, pos.y, pos.z).project(cam);
    const on = v.z < 1 && Math.abs(v.x) < 1.1 && Math.abs(v.y) < 1.1;
    this.lockEl.classList.toggle('on', on);
    if (on) { this.lockEl.style.left = `${(v.x * 0.5 + 0.5) * innerWidth}px`; this.lockEl.style.top = `${(-v.y * 0.5 + 0.5) * innerHeight}px`; }
  }
  float(x, y, text, cls) {
    let el = this.floaters.find((f) => !f.on);
    if (!el) { if (this.floaters.length > 40) return; const d = document.createElement('div'); this.floatersEl.appendChild(d); el = { d, on: false }; this.floaters.push(el); }
    el.on = true; el.t = 0; el.x = x; el.y = y; el.d.className = 'fl ' + (cls || ''); el.d.textContent = text; el.d.style.display = 'block'; el.vx = (Math.random() - 0.5) * 40;
  }
  stepFloaters(dt) {
    for (const f of this.floaters) {
      if (!f.on) continue; f.t += dt; if (f.t > 0.9) { f.on = false; f.d.style.display = 'none'; continue; }
      const k = f.t / 0.9; f.d.style.transform = `translate(${f.x + f.vx * k - 0}px, ${f.y - 60 * k}px) translate(-50%,-50%) scale(${k < 0.15 ? 0.6 + k * 4 : 1.2 - k * 0.3})`; f.d.style.opacity = String(1 - k * k);
      f.d.style.left = '0'; f.d.style.top = '0';
    }
  }
  drawRadar(snap, me, camYaw) {
    const c = this.radar, W = 150, R = 72, scale = R / 60;
    c.clearRect(0, 0, W, W);
    c.save(); c.translate(W / 2, W / 2);
    c.fillStyle = 'rgba(10,22,52,.7)'; c.strokeStyle = 'rgba(255,210,120,.6)'; c.lineWidth = 3; c.beginPath(); c.arc(0, 0, R, 0, Math.PI * 2); c.fill(); c.stroke();
    c.rotate(camYaw + Math.PI);
    const cx = me.x, cz = me.z;
    c.strokeStyle = 'rgba(255,200,80,.35)'; c.lineWidth = 1.5; c.beginPath(); c.arc(-cx * scale * 0.6, -cz * scale * 0.6, 25 * scale * 0.6, 0, Math.PI * 2); c.stroke();
    const dot = (x, z, col, r) => { let dx = (x - cx) * scale * 0.6, dz = (z - cz) * scale * 0.6; const l = Math.hypot(dx, dz); if (l > R - 6) { dx *= (R - 6) / l; dz *= (R - 6) / l; } c.fillStyle = col; c.beginPath(); c.arc(dx, dz, r, 0, Math.PI * 2); c.fill(); };
    for (const m of snap.mi) dot(m.x, m.z, '#ff8a6a', 2);
    for (const b of snap.bo) { dot(b.x, b.z, b.c === me.id ? '#ffd34a' : '#ff3a2a', 7); }
    for (const p of snap.pl) if (p.a && p.f === 'hero' && p.id !== me.id) dot(p.x, p.z, p.c, 3.5);
    c.restore();
    c.fillStyle = '#fff'; c.beginPath(); c.moveTo(W / 2, W / 2 - 7); c.lineTo(W / 2 - 5, W / 2 + 5); c.lineTo(W / 2 + 5, W / 2 + 5); c.fill();
  }
}
export function esc(s) { return String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }

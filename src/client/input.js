// Entrada: teclado + mouse (com captura do ponteiro) e toque (joystick, arrastar para olhar, botões).
// O jogo lê `state` a cada quadro e consome `presses` (toques/teclas que não podem se perder entre quadros).
export class Input {
  constructor(canvas, hud) {
    this.canvas = canvas; this.hud = hud;
    this.keys = new Set(); this.held = { attack: false, shield: false, jump: false };
    this.presses = {}; this.look = { dx: 0, dy: 0 }; this.stick = { x: 0, y: 0 };
    this.weapon = 0; this.sens = 1; this.invert = false; this.enabled = false; this.bossMode = false;
    this.touch = false; this.onPause = null; this.onBoard = null; this.locked = false; this.crouchToggle = false;
    this.bind();
  }
  press(k) { this.presses[k] = true; }
  take() { const p = this.presses; this.presses = {}; return p; }
  bind() {
    const kd = (e) => {
      if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT')) return;
      const k = e.code;
      if (k === 'Tab') { e.preventDefault(); this.onBoard?.(true); return; }
      if (k === 'Escape') { this.onPause?.(); return; }
      if (!this.enabled) return;
      if (!this.keys.has(k)) {
        if (k === 'Space') this.press('jump');
        if (k === 'ShiftLeft' || k === 'ShiftRight') this.press('dash');
        if (k === 'KeyQ') this.press('hook');
        if (k === 'KeyF') this.press('melee');
        if (k === 'KeyR') this.press('shake');
        if (k === 'KeyT') this.press('taunt');
        if (k === 'KeyV') this.press('lock');
        if (k.startsWith('Digit')) { const n = +k.slice(5); if (this.bossMode) { if (n >= 1 && n <= 3) this.press('a' + n); } else if (n >= 1 && n <= 4) this.weapon = n - 1; }
      }
      this.keys.add(k);
      if (['Space', 'ArrowUp', 'ArrowDown'].includes(k)) e.preventDefault();
    };
    const ku = (e) => { this.keys.delete(e.code); if (e.code === 'Tab') this.onBoard?.(false); };
    addEventListener('keydown', kd); addEventListener('keyup', ku);
    addEventListener('blur', () => { this.keys.clear(); this.held.attack = this.held.shield = false; });
    // mouse
    this.canvas.addEventListener('mousedown', (e) => {
      if (!this.enabled || this.touch) return;
      if (!this.locked) { this.canvas.requestPointerLock?.(); }
      if (e.button === 0) this.held.attack = true;
      if (e.button === 2) this.held.shield = true;
      if (e.button === 1) { e.preventDefault(); this.press('lock'); }
    });
    addEventListener('mouseup', (e) => { if (e.button === 0) this.held.attack = false; if (e.button === 2) this.held.shield = false; });
    this.canvas.addEventListener('contextmenu', (e) => e.preventDefault());
    document.addEventListener('pointerlockchange', () => { this.locked = document.pointerLockElement === this.canvas; });
    addEventListener('mousemove', (e) => {
      if (!this.enabled || this.touch) return;
      if (this.locked) { this.look.dx += e.movementX * 0.0024 * this.sens; this.look.dy += e.movementY * 0.0024 * this.sens * (this.invert ? -1 : 1); }
    });
    addEventListener('wheel', (e) => { if (!this.enabled || this.bossMode) return; this.weapon = (this.weapon + (e.deltaY > 0 ? 1 : 3)) % 4; }, { passive: true });
    // toque
    const stickEl = document.getElementById('stick'), base = document.getElementById('stickBase'), knob = document.getElementById('stickKnob');
    let stickId = null, sx = 0, sy = 0; const lookIds = new Map();
    const R = 56;
    stickEl.addEventListener('pointerdown', (e) => {
      if (stickId !== null) return; stickId = e.pointerId; stickEl.setPointerCapture(e.pointerId);
      sx = e.clientX; sy = e.clientY;
      base.style.left = (sx - 65) + 'px'; base.style.bottom = (innerHeight - sy - 65) + 'px';
      knob.style.left = (sx - 29) + 'px'; knob.style.bottom = (innerHeight - sy - 29) + 'px';
    });
    stickEl.addEventListener('pointermove', (e) => {
      if (e.pointerId !== stickId) return;
      let dx = e.clientX - sx, dy = e.clientY - sy; const l = Math.hypot(dx, dy); if (l > R) { dx *= R / l; dy *= R / l; }
      this.stick.x = dx / R; this.stick.y = dy / R;
      knob.style.left = (sx + dx - 29) + 'px'; knob.style.bottom = (innerHeight - sy - dy - 29) + 'px';
    });
    const endStick = (e) => { if (e.pointerId !== stickId) return; stickId = null; this.stick.x = this.stick.y = 0; base.style.left = ''; base.style.bottom = ''; knob.style.left = ''; knob.style.bottom = ''; };
    stickEl.addEventListener('pointerup', endStick); stickEl.addEventListener('pointercancel', endStick);
    // arrastar no resto da tela para olhar
    this.canvas.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'touch' || !this.enabled) return; lookIds.set(e.pointerId, [e.clientX, e.clientY]); });
    this.canvas.addEventListener('pointermove', (e) => {
      const p = lookIds.get(e.pointerId); if (!p) return;
      const k = 0.0052 * this.sens; this.look.dx += (e.clientX - p[0]) * k; this.look.dy += (e.clientY - p[1]) * k * (this.invert ? -1 : 1); p[0] = e.clientX; p[1] = e.clientY;
    });
    const endLook = (e) => lookIds.delete(e.pointerId);
    this.canvas.addEventListener('pointerup', endLook); this.canvas.addEventListener('pointercancel', endLook);
    // botões
    for (const b of document.querySelectorAll('#actions .act')) {
      const k = b.dataset.k; let lookId = null, lx = 0, ly = 0;
      b.addEventListener('pointerdown', (e) => {
        e.preventDefault(); b.classList.add('pressed'); b.setPointerCapture(e.pointerId);
        if (k === 'crouch') { this.setCrouch(!this.crouchToggle); return; }
        const kk = this.bossMode ? (k === 'hook' ? 'shake' : k) : k;
        if (kk === 'attack') this.held.attack = true; else if (kk === 'shield') this.held.shield = true; else this.press(kk);
        if (kk === 'jump') this.held.jump = true;
        // o botão de ataque também permite mirar arrastando
        if (k === 'attack') { lookId = e.pointerId; lx = e.clientX; ly = e.clientY; }
      });
      b.addEventListener('pointermove', (e) => { if (e.pointerId !== lookId) return; const kk = 0.0045 * this.sens; this.look.dx += (e.clientX - lx) * kk; this.look.dy += (e.clientY - ly) * kk * (this.invert ? -1 : 1); lx = e.clientX; ly = e.clientY; });
      const up = () => { b.classList.remove('pressed'); if (k === 'attack') { this.held.attack = false; lookId = null; } if (k === 'shield') this.held.shield = false; if (k === 'jump') this.held.jump = false; };
      b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up);
    }
  }
  setTouch(on) { this.touch = on; document.body.classList.toggle('touch', on); document.getElementById('touch').hidden = !on; }
  /** movimento no espaço da câmera: x = direita, y = frente */
  move() {
    let x = 0, y = 0;
    if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) y += 1; if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) y -= 1;
    if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) x += 1; if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) x -= 1;
    x += this.stick.x; y -= this.stick.y;
    const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; }
    return { x, y };
  }
  /** agachar no toque é liga/desliga; no teclado, segurar C */
  setCrouch(on) { this.crouchToggle = on; document.getElementById('tCrouch')?.classList.toggle('on', on); }
  crouchHeld() { return this.keys.has('KeyC') || this.crouchToggle; }
  jumpHeld() { return this.keys.has('Space') || this.held.jump; }
  shieldHeld() { return this.keys.has('KeyE') || this.held.shield; }
  attackHeld() { return this.held.attack; }
  releaseLock() { if (document.pointerLockElement) document.exitPointerLock?.(); }
}

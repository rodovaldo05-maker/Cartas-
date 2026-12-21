// Menu de personalização: cores das peças do guerreiro e símbolo da camisa, com prévia 3D ao vivo.
import * as THREE from 'three';
import { HeroView, heroAssets } from './render/hero.js';
import { INSIGNIAS } from '../vendor/guerreiro.js';
import { LOOK_SLOTS, SYMBOLS, SYMBOL_NONE, SWATCHES, decodeLook, encodeLook, defaultLook } from '../shared/look.js';

const $ = (id) => document.getElementById(id);
// enquadramento da câmera por peça: [altura do alvo, distância]
const FRAME = { corpo: [1.0, 5.6], rosto: [1.5, 1.6], tronco: [1.15, 2.6], pernas: [0.5, 2.8] };
const SLOT_FRAME = { cabelo: 'rosto', olhos: 'rosto', cachecol: 'tronco', camisa: 'tronco', jaqueta: 'tronco', calca: 'pernas', sapatos: 'pernas', manopla: 'tronco', luvas: 'tronco', simbolo: 'tronco' };

/** ícone SVG de um símbolo da camisa, feito com os mesmos contornos do modelo */
function symbolSvg(k) {
  if (k === SYMBOL_NONE) return '<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="13" fill="none" stroke="currentColor" stroke-width="3"/><path d="M11 29 29 11" stroke="currentColor" stroke-width="3"/></svg>';
  const polys = INSIGNIAS[k];
  const d = polys.map((p) => 'M' + p.map(([x, z]) => `${x.toFixed(1)} ${(-z).toFixed(1)}`).join(' L') + 'Z').join(' ');
  return `<svg viewBox="-100 -940 200 145"><path d="${d}" fill="currentColor"/></svg>`;
}
const hexOf = (i, look) => '#' + (look.colors[i] || LOOK_SLOTS[i].def);

export class CustomMenu {
  /** onChange(textoDoVisual) é chamado a cada mudança */
  constructor({ getLook, onChange, audio }) {
    this.getLook = getLook; this.onChange = onChange; this.audio = audio;
    this.sel = 0; this.r = null; this.open = false;
    this.build();
  }
  build() {
    $('lkSlots').innerHTML = LOOK_SLOTS.map((s, i) => `<button class="lkSlot" data-i="${i}"><i></i><span>${s.name}</span></button>`).join('') +
      `<button class="lkSlot" data-i="sym"><i class="sym"></i><span>Símbolo da camisa</span></button>`;
    $('lkSlots').addEventListener('click', (e) => { const b = e.target.closest('.lkSlot'); if (!b) return; this.select(b.dataset.i === 'sym' ? 'sym' : +b.dataset.i); this.audio?.play('click'); });
    $('lkSwatches').addEventListener('click', (e) => {
      const b = e.target.closest('[data-c],[data-s]'); if (!b) return;
      const L = this.look();
      if (b.dataset.s !== undefined) L.symbol = +b.dataset.s;
      else { const i = this.sel === 'sym' ? LOOK_SLOTS.length - 1 : this.sel; L.colors[i] = b.dataset.c === 'orig' ? null : b.dataset.c; }
      this.set(L); this.audio?.play('click');
    });
    $('lkPicker').addEventListener('input', () => {
      const L = this.look(); const i = this.sel === 'sym' ? LOOK_SLOTS.length - 1 : this.sel;
      L.colors[i] = $('lkPicker').value.replace('#', '').toUpperCase(); this.set(L, true);
    });
    $('lkReset').onclick = () => { this.set(defaultLook()); this.audio?.play('click'); };
    // girar a prévia arrastando
    const cv = $('lkStage'); let drag = null;
    cv.addEventListener('pointerdown', (e) => { if (e.target.closest('button')) return; drag = { x: e.clientX, r: this.rot }; cv.setPointerCapture(e.pointerId); });
    cv.addEventListener('pointermove', (e) => { if (drag) this.rot = drag.r + (e.clientX - drag.x) * 0.012; });
    cv.addEventListener('pointerup', () => { drag = null; });
    cv.addEventListener('pointercancel', () => { drag = null; });
    for (const b of document.querySelectorAll('[data-frame]')) b.onclick = () => { this.frameTo = b.dataset.frame; this.audio?.play('click'); };
  }
  look() { return decodeLook(this.getLook() || ''); }
  set(L, fromPicker = false) {
    const s = encodeLook(L); this.onChange(s);
    if (this.view) this.view.setLook(s, null);
    this.paint(fromPicker);
  }
  select(i) {
    this.sel = i;
    const id = i === 'sym' ? 'simbolo' : LOOK_SLOTS[i].id;
    this.frameTo = SLOT_FRAME[id] || 'corpo';
    this.paint();
    if (this.open) $('lkSwatches').scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }
  /** redesenha a lista e as opções da peça escolhida */
  paint(fromPicker = false) {
    const L = this.look();
    for (const b of document.querySelectorAll('.lkSlot')) {
      const sym = b.dataset.i === 'sym', i = sym ? LOOK_SLOTS.length - 1 : +b.dataset.i;
      b.classList.toggle('on', sym ? this.sel === 'sym' : this.sel === i);
      const dot = b.querySelector('i');
      if (sym) { dot.innerHTML = symbolSvg(L.symbol); dot.style.color = hexOf(i, L); }
      else dot.style.background = hexOf(i, L);
    }
    const i = this.sel === 'sym' ? LOOK_SLOTS.length - 1 : this.sel;
    const slot = LOOK_SLOTS[i], cur = (L.colors[i] || slot.def).toUpperCase();
    let html = '';
    if (this.sel === 'sym') {
      html += `<div class="lkLabel">Formato</div><div class="lkSyms">` + SYMBOLS.map((n, k) => `<button data-s="${k}" class="${L.symbol === k ? 'on' : ''}" title="${n}" style="color:${hexOf(i, L)}">${symbolSvg(k)}<small>${n}</small></button>`).join('') + '</div>';
      html += `<div class="lkLabel">Cor do símbolo</div>`;
    } else html += `<div class="lkLabel">${slot.name}</div>`;
    html += '<div class="lkGrid">' + SWATCHES[slot.id].map((c, k) => `<button data-c="${k === 0 ? 'orig' : c}" class="${cur === c && (k === 0 ? !L.colors[i] : true) ? 'on' : ''}" style="background:#${c}" title="${k === 0 ? 'Original' : '#' + c}">${k === 0 ? '<b>orig.</b>' : ''}</button>`).join('') + '</div>';
    $('lkSwatches').innerHTML = html;
    if (!fromPicker) $('lkPicker').value = '#' + cur.toLowerCase();
  }
  show() {
    this.open = true; this.rot = 0.35; this.frameTo = this.frameTo || 'corpo';
    this.select(this.sel);
    this.startPreview();
  }
  hide() { this.open = false; this.stopPreview(); }
  startPreview() {
    if (this.r) return;
    try {
      // uma tela nova a cada abertura (a anterior perde o contexto WebGL ao fechar)
      const cv = document.createElement('canvas'); cv.id = 'lkView'; $('lkStage').prepend(cv);
      this.r = new THREE.WebGLRenderer({ canvas: cv, alpha: true, antialias: true });
      this.r.setPixelRatio(Math.min(2, devicePixelRatio || 1)); this.r.toneMapping = THREE.ACESFilmicToneMapping;
      this.scene = new THREE.Scene();
      const shared = { sunDir: { value: new THREE.Vector3(-0.35, 0.75, 0.55).normalize() }, sunCol: { value: new THREE.Color(1.12, 1.02, 0.92) }, skyCol: { value: new THREE.Color(0.62, 0.72, 0.92) }, groundCol: { value: new THREE.Color(0.42, 0.33, 0.28) }, fogColor: { value: new THREE.Color(0, 0, 0) }, fogNear: { value: 100 }, fogFar: { value: 200 } };
      this.view = new HeroView(this.scene, shared, { look: this.getLook() || null, color: null });
      this.view.blob.visible = false;
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.95, 0.12, 40), new THREE.MeshBasicMaterial({ color: 0x1c2b55 }));
      base.position.y = -0.06; this.scene.add(base); this.base = base;
      this.cam = new THREE.PerspectiveCamera(30, 1, 0.05, 30);
      this.camT = FRAME[this.frameTo].slice();
      this.t0 = performance.now();
      const loop = (t) => { if (!this.r) return; this.raf = requestAnimationFrame(loop); this.draw(t); };
      this.raf = requestAnimationFrame(loop);
    } catch (e) { this.r = null; $('lkStage').classList.add('off'); }
  }
  draw(t) {
    const cv = this.r.domElement, w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) return;
    if (cv.width !== Math.round(w * this.r.getPixelRatio()) || cv.height !== Math.round(h * this.r.getPixelRatio())) this.r.setSize(w, h, false);
    const A = heroAssets(), s = (t - this.t0) / 1000, dt = Math.min(0.1, (t - (this.last || t)) / 1000); this.last = t;
    const d = A.mv.calcular(A.clip.idle, (s * 60) % A.clip.idle.n, {}); this.view.tex.image.data.set(d.m); this.view.tex.needsUpdate = true;
    this.view.group.rotation.y = this.rot; this.view.group.position.set(0, 0, 0);
    const want = FRAME[this.frameTo] || FRAME.corpo;
    const ease = 1 - Math.exp(-dt * 7);
    for (let k = 0; k < 2; k++) this.camT[k] += (want[k] - this.camT[k]) * ease;
    this.cam.aspect = w / h; this.cam.updateProjectionMatrix();
    this.cam.position.set(0, this.camT[0] + this.camT[1] * 0.12, this.camT[1]); this.cam.lookAt(0, this.camT[0], 0);
    this.r.render(this.scene, this.cam);
  }
  stopPreview() {
    if (!this.r) return;
    cancelAnimationFrame(this.raf);
    this.view.dispose(); this.base.geometry.dispose(); this.base.material.dispose();
    const cv = this.r.domElement;
    this.r.dispose(); this.r.forceContextLoss?.(); cv.remove(); this.r = null; this.view = null;
  }
}

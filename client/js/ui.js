// Utilitários de interface: criação de elementos, modais, avisos.
export function h(tag, attrs = {}, ...kids) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v === undefined || v === null || v === false) continue;
    if (k === 'class') e.className = v;
    else if (k === 'style' && typeof v === 'object') Object.assign(e.style, v);
    else if (k.startsWith('on') && typeof v === 'function') e.addEventListener(k.slice(2), v);
    else if (k === 'html') e.innerHTML = v;
    else e.setAttribute(k, v === true ? '' : v);
  }
  for (const k of kids.flat()) if (k !== null && k !== undefined && k !== false) e.append(k instanceof Node ? k : document.createTextNode(String(k)));
  return e;
}
export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

export function toast(msg, { err = false, ms = 3200 } = {}) {
  const t = h('div', { class: 'toast' + (err ? ' err' : ''), role: err ? 'alert' : 'status' }, msg);
  document.getElementById('toasts').append(t);
  setTimeout(() => { t.classList.add('out'); setTimeout(() => t.remove(), 300); }, ms);
}

let modalStack = [];
/** abre modal; retorna função de fechar */
export function modal(content, { onClose, dismissable = true, cls = '' } = {}) {
  const root = document.getElementById('modal-root');
  const box = h('div', { class: 'modal panel ' + cls, role: 'dialog', 'aria-modal': 'true' }, content);
  const back = h('div', { class: 'modal-back' }, box);
  const close = () => { back.remove(); modalStack = modalStack.filter((m) => m !== close); if (onClose) onClose(); };
  if (dismissable) back.addEventListener('mousedown', (e) => { if (e.target === back) close(); });
  root.append(back);
  modalStack.push(close);
  setTimeout(() => { const f = box.querySelector('input,button.primary,button'); if (f) f.focus(); }, 30);
  return close;
}
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && modalStack.length) { const m = modalStack[modalStack.length - 1]; if (!m.locked) m(); } });

export function confirmDialog(text, { ok = 'Confirmar', cancel = 'Cancelar', danger = false } = {}) {
  return new Promise((res) => {
    let done = false;
    const close = modal(h('div', {}, h('p', {}, text), h('div', { class: 'acts' },
      h('button', { class: 'btn', onclick: () => { done = true; close(); res(false); } }, cancel),
      h('button', { class: 'btn ' + (danger ? 'danger' : 'primary'), onclick: () => { done = true; close(); res(true); } }, ok))), { onClose: () => { if (!done) res(false); } });
  });
}

export function download(name, text, type = 'application/json') {
  const a = h('a', { href: URL.createObjectURL(new Blob([text], { type })), download: name });
  document.body.append(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
}
export function pickFile(accept) {
  return new Promise((res) => { const i = h('input', { type: 'file', accept }); i.onchange = () => res(i.files[0] || null); i.click(); });
}
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

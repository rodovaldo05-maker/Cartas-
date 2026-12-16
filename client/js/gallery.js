// Galeria de desenvolvimento: gallery.html?ids=001,096c,...&w=260 (sufixo c = Forma Carmesim)
// &demo=1 mostra cada carta também com valores de duelo de exemplo (ATK +600, DEF −300, HP pela metade),
// para conferir os números dinâmicos desenhados sobre as cartas completas.
import { renderCard } from './cards.js';
import { D } from '../../shared/engine/index.js';
const q = new URLSearchParams(location.search);
const ids = (q.get('ids') || '001,005,009,038,060,076,091,096,106,045').split(',');
const w = q.get('w') || '260';
const demo = q.get('demo') === '1';
const CRIMSON = { atk: 4160, def: 2400, hp: 2400 };
function add(id, crimson, live, label) {
  const d = document.createElement('div'); d.className = 'wrap';
  const c = renderCard(id, { crimson, live }); c.style.setProperty('--card-w', w + 'px');
  d.append(c, label); document.body.append(d);
}
for (const raw of ids) {
  const crimson = raw.endsWith('c'); const id = raw.replace(/c$/, '');
  add(id, crimson, null, raw);
  const def = D(id);
  if (demo && def && (def.tipo === 'combatente' || def.tipo === 'suporte_fisico')) {
    const b = crimson ? CRIMSON : def;
    add(id, crimson, { atk: b.atk === null || def.tipo === 'suporte_fisico' ? null : b.atk + 600, baseAtk: b.atk, def: b.def - 300, baseDef: b.def, hp: Math.round(b.hp / 2), maxHp: b.hp }, raw + ' · exemplo em duelo');
  }
}
document.body.dataset.ready = '1';

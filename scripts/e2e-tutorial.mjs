// E2E do tutorial prático: resolve as 5 situações pela interface, em tela de celular deitado (914×411, toque).
// Uso: node scripts/e2e-tutorial.mjs [url-base] [pasta-capturas]
import { createRequire } from 'node:module';
import fs from 'node:fs';
const require = createRequire(import.meta.url);
let chromium; try { ({ chromium } = require('playwright')); } catch (e) { ({ chromium } = require(require('child_process').execSync('npm root -g').toString().trim() + '/playwright')); }
const BASE = process.argv[2] || 'http://localhost:8080';
const OUT = process.argv[3] || '/tmp/eclipse-tutorial'; fs.mkdirSync(OUT, { recursive: true });
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 914, height: 411 }, hasTouch: true, isMobile: true });
const errs = []; p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => m.type() === 'error' && errs.push(m.text()));
const tap = async (sel) => { const e = await p.waitForSelector(sel, { timeout: 8000 }); await e.evaluate((x) => x.click()); await p.waitForTimeout(350); };
const cardById = (id, zone) => `${zone} .card[data-id="${id}"]`;
const offscreen = async () => p.$$eval('.action-menu.on .btn, .mid-btns .btn:not(.hand-toggle), .dock-panel .btn, .tut-box .btn', (xs) => xs.filter((e) => e.offsetParent).filter((e) => { const r = e.getBoundingClientRect(); return r.right > innerWidth + 1 || r.bottom > innerHeight + 1 || r.left < -1 || r.top < -1; }).map((e) => e.textContent.trim()));
const waitResult = async (n) => { await p.waitForSelector('.tut-box.ok, .tut-box.bad', { timeout: 30000 }); const ok = await p.$('.tut-box.ok'); await p.screenshot({ path: `${OUT}/licao${n}.png` }); if (!ok) throw new Error('lição ' + n + ' falhou: ' + await p.$eval('.tut-box', (e) => e.textContent)); console.log(`[tutorial] situação ${n} concluída`); };
const respondTrap = async () => { await p.waitForSelector('.dock-panel.kind-respond', { timeout: 20000 }); await p.screenshot({ path: `${OUT}/licao4_janela.png` }); const n = await p.$$eval('.card.pickable', (x) => x.length); console.log(`[tutorial] janela de resposta: ${n} carta(s) destacada(s)`); if (n !== 1) throw new Error('esperava 1 carta elegível destacada'); await tap('.dock-panel.kind-respond .btn.primary'); };
const passAll = async () => { for (let i = 0; i < 6; i++) { if (await p.$('.tut-box.ok, .tut-box.bad')) return; const pass = await p.$('.dock-panel .btn:has-text("Passar")'); if (pass) await pass.evaluate((x) => x.click()); const conf = await p.$('.dock-panel.kind-select .opt'); if (conf) { await conf.evaluate((x) => x.click()); await tap('.dock-panel.kind-select .btn.primary'); } await p.waitForTimeout(500); } };
try {
  await p.goto(BASE + '/#rules', { waitUntil: 'networkidle' });
  await tap('button:has-text("Tutorial prático")'); await p.waitForTimeout(1200);
  // 1 invocar
  await p.screenshot({ path: `${OUT}/licao1_inicio.png` });
  await tap('.hand-me .card.playable'); // carta da mão (painel de seleção)
  if ((await offscreen()).length) throw new Error('fora da tela: ' + (await offscreen()));
  await p.screenshot({ path: `${OUT}/licao1_painel.png` });
  await tap('.action-menu.on .btn:has-text("Invocar em ataque")');
  const auto = await p.$('.dock-panel.hint .btn.primary'); if (auto) await auto.evaluate((x) => x.click());
  await waitResult(1); await tap('.tut-box .btn.primary'); await p.waitForTimeout(1200);
  // 2 atacar
  await tap('.b-battle:not([disabled])'); await p.waitForTimeout(900);
  await tap('.zones-me .card.playable'); await tap('.action-menu.on .btn:has-text("Atacar")');
  await p.waitForSelector('.atk-prev'); await p.screenshot({ path: `${OUT}/licao2_previa.png` });
  console.log('[tutorial] prévia:', await p.$eval('.atk-prev', (e) => e.textContent));
  await tap('.card.targetable');
  await passAll(); await waitResult(2); await tap('.tut-box .btn.primary'); await p.waitForTimeout(1200);
  // 3 defender
  await tap('.zones-me .card.playable'); await tap('.action-menu.on .btn:has-text("Mudar para defesa")');
  await p.waitForTimeout(600); await tap('.b-end:not([disabled])');
  const m = await p.$('.modal .btn.primary'); if (m) await m.evaluate((x) => x.click());
  await passAll(); await waitResult(3); await tap('.tut-box .btn.primary'); await p.waitForTimeout(1200);
  // 4 armadilha
  await tap('.b-end:not([disabled])'); const m2 = await p.$('.modal .btn.primary'); if (m2) await m2.evaluate((x) => x.click());
  await respondTrap(); await passAll(); await waitResult(4); await tap('.tut-box .btn.primary'); await p.waitForTimeout(1200);
  // 5 combo
  await tap(cardById('073', '.hand-me')); await p.screenshot({ path: `${OUT}/licao5_painel.png` });
  await tap('.action-menu.on .sel-act:has-text("Equipar")');
  for (let i = 0; i < 10 && !(await p.$('.tut-box.ok')); i++) {
    const opt = await p.$('.dock-panel.kind-select .opt'); if (opt) { await opt.evaluate((x) => x.click()); await tap('.dock-panel.kind-select .btn.primary'); continue; }
    const pk = await p.$('.card.pickable'); if (pk) { await pk.evaluate((x) => x.click()); const ok = await p.$('.dock-panel .btn.primary'); if (ok) await ok.evaluate((x) => x.click()); continue; }
    const hint = await p.$('.dock-panel.hint .btn.primary'); if (hint) { await hint.evaluate((x) => x.click()); continue; }
    const yes = await p.$('.dock-panel.kind-yesno .btn.primary'); if (yes) { await yes.evaluate((x) => x.click()); continue; }
    if (await p.$('.dock-panel .btn:has-text("Passar")')) { await passAll(); continue; }
    const ex = await p.$(cardById('002', '.hand-me')); if (ex) { await ex.evaluate((x) => x.click()); await p.waitForTimeout(300); await tap('.action-menu.on .btn:has-text("Armadura")'); const a2 = await p.$('.dock-panel.hint .btn.primary'); if (a2) await a2.evaluate((x) => x.click()); }
    await p.waitForTimeout(600);
  }
  await waitResult(5);
  if (errs.length) throw new Error('erros no console: ' + errs.join(' | '));
  console.log(`[tutorial] OK — 5/5 situações pela interface em 914×411; capturas em ${OUT}`);
} catch (e) { console.error('[tutorial] FALHOU:', e.message, errs.join('\n')); await p.screenshot({ path: `${OUT}/falha.png` }); process.exitCode = 1; }
await b.close();

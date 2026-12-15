// Teste ponta a ponta em navegador real (Chromium/Playwright):
//  1) duelo offline contra a IA pela interface;
//  2) dois navegadores com contextos (cookies) independentes: cadastro, sala por código, decks, pronto,
//     início, turnos jogados pela interface, desistência, resultado e recordes.
// Uso: node scripts/e2e.mjs [pastaDeCapturas]
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';
import { startServer } from '../server/index.js';

const require = createRequire(import.meta.url);
let playwright;
try { playwright = require('playwright'); } catch { playwright = require(path.join(execSync('npm root -g').toString().trim(), 'playwright')); }
const { chromium } = playwright;

const OUT = process.argv[2] || path.join(os.tmpdir(), 'eclipse-e2e');
fs.mkdirSync(OUT, { recursive: true });
const shot = (p, name) => p.screenshot({ path: path.join(OUT, name) });
const log = (...a) => console.log('[e2e]', ...a);
const fail = (m) => { throw new Error(m); };

const sqlitePath = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'eclipse-e2e-db-')), 'e2e.sqlite');
const quiet = { debug() {}, info() {}, warn() {}, error: (...a) => console.error('[server]', ...a) };
const srv = await startServer({ port: 0, host: '127.0.0.1', sqlitePath, secureCookies: false, dev: true, log: quiet, registerPerHour: 100 });
const BASE = `http://127.0.0.1:${srv.port}`;
const browser = await chromium.launch();
const errors = [];
const watch = (p, tag) => {
  p.on('console', (m) => { if (m.type() === 'error') errors.push(`${tag} console: ${m.text()}`); });
  p.on('pageerror', (e) => errors.push(`${tag} pageerror: ${e.message}`));
};

/** executa uma decisão pela interface, se houver; retorna true se agiu */
async function uiStep(p) {
  const click = async (sel) => { const e = await p.$(sel); if (!e) return false; await e.evaluate((x) => x.click()); await p.waitForTimeout(250); return true; };
  if (await p.$('.modal .result')) return false;
  // prompts
  if (await click('.dock-panel .btn:has-text("Passar")')) return true;
  if (await p.$('.dock-panel.kind-select .opt')) { await click('.dock-panel.kind-select .opt'); await click('.dock-panel.kind-select .btn.primary'); return true; }
  if (await click('.dock-panel.kind-yesno .btn.primary')) return true;
  if (await click('.dock-panel.kind-order .btn.primary')) return true;
  if (!(await p.$('.arena.my-turn')) || (await p.$('.dock-panel.waiting'))) return false;
  // jogar carta da mão
  const card = await p.$('.hand-me .card.playable');
  if (card && Math.random() < 0.8) {
    await card.evaluate((x) => x.click()); await p.waitForTimeout(200);
    if (await click('.action-menu.on .btn')) { await click('.dock-panel.hint .btn.primary'); await p.waitForTimeout(400); return true; }
  }
  // batalha
  if (await click('.b-battle:not([disabled])')) { await p.waitForTimeout(600); return true; }
  const unit = await p.$('.zones-me .slot .card.playable');
  if (unit && Math.random() < 0.85) {
    await unit.evaluate((x) => x.click()); await p.waitForTimeout(200);
    if (await click('.action-menu.on .btn:has-text("Atacar")')) {
      if (!(await click('.card.targetable'))) await click('.dock-panel.hint .btn.primary');
      await p.waitForTimeout(600); return true;
    }
    await p.keyboard.press('Escape');
  }
  if (await click('.b-end:not([disabled])')) { await click('.modal .btn.primary'); await p.waitForTimeout(400); return true; }
  return false;
}

try {
  // ------------------------------------------------------------ 1) offline
  {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 860 } });
    const p = await ctx.newPage(); watch(p, 'offline');
    await p.goto(BASE + '/', { waitUntil: 'networkidle' });
    await shot(p, '01_menu.png');
    await p.click('text=Duelo contra a IA'); await p.waitForTimeout(300);
    await p.click('text=Iniciar duelo'); await p.waitForTimeout(2500);
    let acts = 0;
    for (let i = 0; i < 120 && !(await p.$('.modal .result')); i++) { if (await uiStep(p)) acts++; else await p.waitForTimeout(400); }
    await shot(p, '02_offline_duelo.png');
    const turn = await p.$eval('.arena', (e) => e.textContent.match(/Turno (\d+)/)?.[1] || '?').catch(() => '?');
    log(`offline: ${acts} ações pela interface, turno ${turn}`);
    if (acts < 5) fail('offline: poucas ações executadas');
    await ctx.close();
  }

  // ------------------------------------------------------------ 2) online com dois navegadores independentes
  const ca = await browser.newContext({ viewport: { width: 1366, height: 800 } });
  const cb = await browser.newContext({ viewport: { width: 412, height: 915 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }); // "Android"
  const A = await ca.newPage(); const B = await cb.newPage(); watch(A, 'A'); watch(B, 'B');
  const stamp = Date.now().toString(36).slice(-5);
  const register = async (p, user) => {
    await p.goto(BASE + '/#online', { waitUntil: 'networkidle' });
    await p.click('.auth-box button:has-text("Criar conta")');
    const inputs = await p.$$('.auth-box input');
    await inputs[0].fill(user); await inputs[1].fill(user.toUpperCase());
    await inputs[2].fill('senha-de-teste-e2e-123'); await inputs[3].fill('senha-de-teste-e2e-123');
    await p.click('.auth-box button[type=submit]');
    await p.waitForSelector('pre.codes', { timeout: 8000 });
    await p.click('.modal button:has-text("Já guardei")');
    await p.waitForSelector('.net-status.on', { timeout: 8000 });
  };
  await register(A, `ana_${stamp}`); await register(B, `bia_${stamp}`);
  await shot(A, '03_online_logado.png');
  log('online: duas contas criadas e conectadas por WebSocket');
  await A.click('button:has-text("Criar sala")');
  await A.waitForSelector('.room-code', { timeout: 8000 });
  const code = (await A.textContent('.room-code')).trim();
  log('sala criada com código', code);
  await B.fill('.code-input', code.toLowerCase());
  await B.click('button:has-text("Entrar por código")');
  await B.waitForSelector('.room-code', { timeout: 8000 });
  await A.waitForFunction(() => document.querySelectorAll('.seat .seat-name').length === 2, null, { timeout: 8000 });
  const pickDeck = async (p, idx) => {
    await p.waitForFunction(() => document.querySelector('.room select:last-of-type option:nth-child(2)') || [...document.querySelectorAll('.room select')].some((s) => s.options.length > 2), null, { timeout: 8000 });
    const sels = await p.$$('.room select');
    const deckSel = sels[sels.length - 1];
    const val = await deckSel.evaluate((s, i) => s.options[i].value, idx);
    await deckSel.selectOption(val);
    await p.waitForTimeout(500);
  };
  await pickDeck(A, 1); await pickDeck(B, 2);
  await A.click('.room button:has-text("Pronto")'); await B.click('.room button:has-text("Pronto")');
  await A.waitForSelector('.room button:has-text("Iniciar partida"):not([disabled])', { timeout: 8000 });
  await shot(A, '04_sala_pronta.png'); await shot(B, '05_sala_pronta_android.png');
  await A.click('.room button:has-text("Iniciar partida")');
  await A.waitForSelector('.arena', { timeout: 10000 }); await B.waitForSelector('.arena', { timeout: 10000 });
  log('partida online iniciada nos dois navegadores');
  // isolamento: o DOM de cada lado não contém nomes das cartas da mão rival
  for (const [p, tag] of [[A, 'A'], [B, 'B']]) {
    const leak = await p.$$eval('.hand-opp .card', (els) => els.filter((e) => e.dataset.id).length);
    if (leak) fail(`${tag}: mão rival renderizada com face visível`);
  }
  let actsA = 0, actsB = 0;
  const t0 = Date.now();
  while (Date.now() - t0 < 70000) {
    const [ra, rb] = await Promise.all([uiStep(A), uiStep(B)]);
    if (ra) actsA++; if (rb) actsB++;
    if (!ra && !rb) await A.waitForTimeout(300);
    if (await A.$('.modal .result')) break;
    const turnTxt = await A.$eval('.arena', (e) => e.textContent.match(/Turno (\d+)/)?.[1] || '0').catch(() => '0');
    if (Number(turnTxt) >= 7 && actsA + actsB > 20) break;
  }
  await shot(A, '06_online_A_pc.png'); await shot(B, '07_online_B_android.png');
  log(`online: ${actsA} ações de A e ${actsB} de B pela interface`);
  if (actsA + actsB < 6) fail('online: poucas ações executadas');
  if (!(await A.$('.modal .result'))) {
    // desistência de B pelo menu do duelo
    if (await B.$('.side-fab:visible')) { await B.click('.side-fab'); await B.waitForTimeout(300); }
    await B.click('.sidebar button[title="Menu"]'); await B.waitForTimeout(300);
    await B.click('.modal button:has-text("Desistir")'); await B.waitForTimeout(300);
    await B.click('.modal button.danger:has-text("Desistir")');
  }
  await A.waitForSelector('.modal .result', { timeout: 15000 }); await B.waitForSelector('.modal .result', { timeout: 15000 });
  await A.waitForSelector('.online-extra:has-text("Recorde oficial")', { timeout: 8000 });
  await shot(A, '08_resultado_A.png'); await shot(B, '09_resultado_B.png');
  const resA = await A.textContent('.modal .res-title'); const resB = await B.textContent('.modal .res-title');
  log(`resultado: A=${resA} B=${resB}`);
  // recordes iguais no servidor e em "outro dispositivo"
  await A.click('.modal button:has-text("Voltar ao menu")');
  await A.waitForSelector('.tabs', { timeout: 8000 });
  await A.click('.tabs button:has-text("Recordes")');
  await A.waitForSelector('table.rec', { timeout: 8000 });
  await shot(A, '10_recordes.png');
  const ctx3 = await browser.newContext(); const A2 = await ctx3.newPage(); watch(A2, 'A2');
  await A2.goto(BASE + '/#online', { waitUntil: 'networkidle' });
  const ins = await A2.$$('.auth-box input'); await ins[0].fill(`ana_${stamp}`); await ins[1].fill('senha-de-teste-e2e-123');
  await A2.click('.auth-box button[type=submit]');
  await A2.waitForSelector('.tabs'); await A2.click('.tabs button:has-text("Recordes")'); await A2.waitForSelector('table.rec');
  const rowA = await A.$eval('table.rec tbody tr', (e) => e.textContent); const rowA2 = await A2.$eval('table.rec tbody tr', (e) => e.textContent);
  if (rowA !== rowA2) fail('recordes diferentes entre dispositivos');
  log('recordes idênticos em outro dispositivo:', rowA2.replace(/\s+/g, ' ').slice(0, 80));
  const critical = errors.filter((e) => !/favicon|WebSocket connection .* failed/.test(e));
  if (critical.length) { console.log(critical.join('\n')); fail(`${critical.length} erro(s) de console`); }
  log(`OK — capturas em ${OUT}`);
} catch (e) {
  console.error('[e2e] FALHOU:', e.message);
  if (errors.length) console.error(errors.slice(0, 20).join('\n'));
  process.exitCode = 1;
} finally {
  await browser.close();
  await srv.close();
}

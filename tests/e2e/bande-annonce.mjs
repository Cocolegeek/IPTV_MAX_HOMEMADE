// Bande-annonce dans l'appli (vrai lecteur YouTube, réseau nécessaire) : démarrage, Pause/Lecture à la touche OK, Retour, secours si la vidéo est refusée.
//   node tests/e2e/bande-annonce.mjs web        Chromium (page servie par vite preview, comme la TV)
//   node tests/e2e/bande-annonce.mjs electron   logiciel de bureau (desktop/app doit contenir la page construite ; xvfb-run sous Linux)
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
const sleep = (ms) => new Promise((ok) => setTimeout(ok, ms));
const { chromium, _electron } = createRequire(import.meta.url)('playwright');
const mode = process.argv[2] || 'web';
mkdirSync('shots', { recursive: true });
let page, close = async () => {}, server;
if (mode === 'electron') {
  const exe = createRequire(path.resolve('desktop/main.js'))('electron');
  const app = await _electron.launch({ executablePath: exe, args: ['--autoplay-policy=no-user-gesture-required', ...(process.platform === 'linux' ? ['--no-sandbox'] : []), path.resolve('desktop')] });
  page = await app.firstWindow(); close = () => app.close().catch(() => {});
  await page.waitForLoadState('domcontentloaded');
  await page.evaluate(() => { location.href = 'flux://app/index.html?demo=1'; }).catch(() => {});
  await sleep(2500);
} else {
  server = spawn('npx', ['vite', 'preview', '--port', '4181', '--strictPort'], { stdio: 'ignore', detached: true });
  for (let i = 0; i < 60; i++) { if (await fetch('http://localhost:4181/').then((r) => r.ok, () => false)) break; await sleep(500); }
  const browser = await chromium.launch(process.env.CHANNEL ? { channel: process.env.CHANNEL, args: ['--autoplay-policy=no-user-gesture-required'] } : { args: ['--autoplay-policy=no-user-gesture-required'] });
  page = await (await browser.newContext({ viewport: { width: 1280, height: 720 }, userAgent: 'Mozilla/5.0 (Linux; Android 11; BRAVIA 4K) SmartTV' })).newPage();
  close = () => browser.close();
  await page.goto('http://localhost:4181/?demo=1');
  await sleep(2000);
}
const ev = (js) => page.evaluate(js);
const wait = async (what, s, js) => { for (const t = Date.now() + s * 1000; Date.now() < t; await sleep(400)) { if (await ev(js).catch(() => false)) return true; } console.log('ÉCHEC :', what); return false; };
let bad = 0; const ok = (b, m) => { console.log(b ? 'OK    :' : 'ÉCHEC :', m); if (!b) bad++; };
await ev("window.open = (u) => { window.__opened = u; }; window.__opened = ''");
await ev("window.potiTrailer('aqz-KE-bpKQ', null)");
ok(await wait('démarrage', 45, "!!document.querySelector('.modal.trailer[data-ok]')"), 'le lecteur répond');
await sleep(8000);
console.log('messages du lecteur :', (await ev('(window.__ytlog || []).slice(-25).join(" ")')));
await page.screenshot({ path: `shots/bande-annonce-${mode}-lecture.png` });
const lb = () => ev("document.querySelector('.tr-pp .lb').textContent");
ok(await ev("document.activeElement && document.activeElement.classList.contains('tr-pp')"), 'le focus est sur le bouton Pause');
await page.keyboard.press('Enter');
ok(await wait('pause', 8, "document.querySelector('.tr-pp .lb').textContent === 'Lecture'"), 'OK met en pause (' + await lb() + ')');
await page.screenshot({ path: `shots/bande-annonce-${mode}-pause.png` });
await page.keyboard.press('Enter');
ok(await wait('reprise', 8, "document.querySelector('.tr-pp .lb').textContent === 'Pause'"), 'OK relance la lecture');
await page.keyboard.press('Escape');
ok(await wait('retour', 5, "!document.querySelector('.modal.trailer')"), 'Retour ferme la bande-annonce');
await sleep(500);
ok(await ev("!document.querySelector('.tr-frame')"), 'le lecteur est retiré (son coupé)');
// Vidéo inexistante : doit se replier sur YouTube.
await ev("window.potiTrailer('zzzzzzzzzzz', null)");
ok(await wait('secours', 25, "!!window.__opened"), 'vidéo refusée : ouverture dans YouTube (' + await ev('window.__opened') + ')');
ok(!(await ev("!!document.querySelector('.modal.trailer')")), 'le lecteur est fermé après le secours');
await close();
try { if (server) process.kill(-server.pid); } catch {}
process.exit(bad ? 1 : 0);

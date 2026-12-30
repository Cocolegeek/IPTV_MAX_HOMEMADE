// Bande-annonce dans l'appli (vrai lecteur YouTube, réseau nécessaire) : démarrage, Pause/Lecture à la touche OK, Retour, secours si la vidéo est refusée.
//   node tests/e2e/bande-annonce.mjs web        Chromium (page servie par vite preview, comme la TV)
//   node tests/e2e/bande-annonce.mjs android-tv|android-phone   APK debug sur émulateur (touches par adb, page pilotée par le débogage de la WebView)
//   node tests/e2e/bande-annonce.mjs electron   logiciel de bureau (desktop/app doit contenir la page construite ; xvfb-run sous Linux)
import { spawn, execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
const sleep = (ms) => new Promise((ok) => setTimeout(ok, ms));
const { chromium, _electron } = createRequire(import.meta.url)('playwright');
const mode = process.argv[2] || 'web';
mkdirSync('shots', { recursive: true });
let page, close = async () => {}, server, ev, press, shot;
const droid = mode.startsWith('android');
if (droid) {
  const PKG = 'com.cocolegeek.flux';
  const adb = (...a) => execFileSync('adb', a, { maxBuffer: 64 * 1024 * 1024 });
  adb('install', '-r', 'android/app/build/outputs/apk/debug/app-debug.apk');
  adb('shell', 'am', 'start', '-W', '-n', PKG + '/.MainActivity');
  await sleep(10000); adb('shell', 'am', 'force-stop', PKG); adb('shell', 'am', 'start', '-W', '-n', PKG + '/.MainActivity');
  let ws;
  for (let i = 0; i < 60 && !ws; i++) {
    try {
      const pid = adb('shell', 'pidof', PKG).toString().trim();
      adb('forward', 'tcp:9222', 'localabstract:webview_devtools_remote_' + pid);
      const t = (await (await fetch('http://localhost:9222/json')).json()).find((p) => p.type === 'page' && p.webSocketDebuggerUrl);
      if (t) { ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise((ok, no) => { ws.onopen = ok; ws.onerror = () => no(new Error('WebView')); }); }
    } catch { ws = null; await sleep(1000); }
  }
  let id = 0; const waiting = new Map();
  ws.onmessage = (m) => { const d = JSON.parse(m.data); const w = waiting.get(d.id); if (w) { waiting.delete(d.id); w(d); } };
  ev = (expression) => new Promise((ok, no) => {
    const n = ++id; const timer = setTimeout(() => no(new Error('pas de réponse')), 10000);
    waiting.set(n, (d) => { clearTimeout(timer); if (d.error || (d.result && d.result.exceptionDetails)) return no(new Error('erreur page')); ok(d.result.result.value); });
    ws.send(JSON.stringify({ id: n, method: 'Runtime.evaluate', params: { expression, returnByValue: true } }));
  });
  press = async (k) => { adb('shell', 'input', 'keyevent', { Enter: '23', Escape: '4', Back: '4', Right: '22', Left: '21', Up: '19', Down: '20' }[k]); };
  shot = async (n) => writeFileSync(`shots/bande-annonce-${mode}-${n}.png`, adb('exec-out', 'screencap', '-p'));
  await sleep(3000);
  await ev("location.href = location.origin + '/?demo=1'").catch(() => {});
  await sleep(3000);
  close = async () => ws.close();
} else if (mode === 'electron') {
  const exe = createRequire(path.resolve('desktop/main.js'))('electron');
  const app = await _electron.launch({ executablePath: exe, args: ['--autoplay-policy=no-user-gesture-required', ...(process.platform === 'linux' ? ['--no-sandbox'] : []), path.resolve('desktop')] });
  page = await app.firstWindow(); close = () => app.close().catch(() => {});
  await page.waitForLoadState('domcontentloaded');
  await page.evaluate(() => { location.href = 'flux://app/index.html?demo=1'; }).catch(() => {});
  await sleep(2500);
} else {
  server = spawn('npx', ['vite', 'preview', '--port', '4181', '--strictPort'], { stdio: 'ignore', detached: true });
  for (let i = 0; i < 60; i++) { if (await fetch('http://localhost:4181/').then((r) => r.ok, () => false)) break; await sleep(500); }
  const browser = await chromium.launch({ ...(process.env.CHANNEL ? { channel: process.env.CHANNEL } : {}), args: ['--autoplay-policy=no-user-gesture-required'] });
  page = await (await browser.newContext({ viewport: { width: 1280, height: 720 }, userAgent: 'Mozilla/5.0 (Linux; Android 11; BRAVIA 4K) SmartTV' })).newPage();
  close = () => browser.close();
  await page.goto('http://localhost:4181/?demo=1');
  await sleep(2000);
}
if (!droid) { ev = (js) => page.evaluate(js); press = (k) => page.keyboard.press(k); shot = (n) => page.screenshot({ path: `shots/bande-annonce-${mode}-${n}.png` }); }
const wait = async (what, s, js) => { for (const t = Date.now() + s * 1000; Date.now() < t; await sleep(400)) { if (await ev(js).catch(() => false)) return true; } console.log('ÉCHEC :', what); return false; };
let bad = 0; const ok = (b, m) => { console.log(b ? 'OK    :' : 'ÉCHEC :', m); if (!b) bad++; };
await ev("window.open = (u) => { window.__opened = u; }; window.__opened = ''; window.__ytlog = []");
await ev("window.potiTrailer('aqz-KE-bpKQ', null)");
ok(await wait('démarrage', 45, "!!document.querySelector('.modal.trailer[data-ok]')"), 'le lecteur répond');
await sleep(6000);
await shot('lecture');
console.log('messages du lecteur :', await ev('(window.__ytlog || []).slice(-25).join(" ")'));
console.log('focus :', await ev("document.activeElement ? document.activeElement.tagName + '.' + document.activeElement.className : '-'"));
await press('Enter'); // touche OK / Entrée : le lecteur YouTube la reçoit-il (pause) ?
await sleep(3000);
await shot('apres-ok');
console.log('messages après OK :', await ev('(window.__ytlog || []).slice(-25).join(" ")'));
await press(droid ? 'Back' : 'Escape');
if (mode === 'web') await ev("document.querySelector('.modal.trailer')._close()"); // Chromium seul : Échap dans le lecteur n'atteint pas la page (seul le logiciel de bureau le capte) ; on vérifie la fermeture elle-même
ok(await wait('fermeture', 6, "!document.querySelector('.modal.trailer')"), mode === 'web' ? 'la fermeture retire la bande-annonce' : (droid ? 'Retour ferme la bande-annonce' : 'Échap ferme la bande-annonce, même avec le lecteur au clavier'));
await sleep(500);
ok(await ev("!document.querySelector('.tr-frame')"), 'le lecteur est retiré (son coupé)');
// Vidéo inexistante : doit se replier sur YouTube.
await ev("window.potiTrailer('zzzzzzzzzzz', null)");
ok(await wait('secours', 25, "!!window.__opened"), 'vidéo refusée : ouverture dans YouTube (' + await ev('window.__opened') + ')');
ok(!(await ev("!!document.querySelector('.modal.trailer')")), 'le lecteur est fermé après le secours');
await close();
try { if (server) process.kill(-server.pid); } catch {}
process.exit(bad ? 1 : 0);

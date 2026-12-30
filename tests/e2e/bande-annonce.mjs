// Bande-annonce dans l'appli (vrai lecteur YouTube, réseau nécessaire) : démarrage, Pause/Lecture à la touche OK, Retour, secours si la vidéo est refusée.
//   node tests/e2e/bande-annonce.mjs web        Chromium (page servie par vite preview, comme la TV)
//   node tests/e2e/bande-annonce.mjs android-tv|android-phone   APK debug sur émulateur (touches par adb, page pilotée par le débogage de la WebView)
//   node tests/e2e/bande-annonce.mjs electron   logiciel de bureau (desktop/app doit contenir la page construite ; xvfb-run sous Linux)
import { spawn, execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
const sleep = (ms) => new Promise((ok) => setTimeout(ok, ms));
const mode = process.argv[2] || 'web';
const { chromium, _electron } = mode.startsWith('android') ? {} : createRequire(import.meta.url)('playwright');
mkdirSync('shots', { recursive: true });
let page, close = async () => {}, server, ev, press, shot, inYt;
const droid = mode.startsWith('android');
const tap = async () => { const [w, h] = execFileSync('adb', ['shell', 'wm', 'size']).toString().match(/(\d+)x(\d+)/).slice(1).map(Number); execFileSync('adb', ['shell', 'input', 'tap', String(w >> 1), String(h >> 1)]); };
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
  let id = 0, ctx = []; const waiting = new Map();
  ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.method === 'Runtime.executionContextCreated') ctx.push(d.params.context); if (d.method === 'Runtime.executionContextDestroyed') ctx = ctx.filter((c) => c.id !== d.params.executionContextId); const w = waiting.get(d.id); if (w) { waiting.delete(d.id); w(d); } };
  ev = (expression, contextId) => new Promise((ok, no) => {
    const n = ++id; const timer = setTimeout(() => no(new Error('pas de réponse')), 10000);
    waiting.set(n, (d) => { clearTimeout(timer); if (d.error || (d.result && d.result.exceptionDetails)) return no(new Error('erreur page')); ok(d.result.result.value); });
    ws.send(JSON.stringify({ id: n, method: 'Runtime.evaluate', params: { expression, returnByValue: true, ...(contextId ? { contextId } : {}) } }));
  });
  ws.send(JSON.stringify({ id: ++id, method: 'Runtime.enable' }));
  inYt = async (js) => { const c = ctx.filter((x) => /youtube/.test(x.origin)).pop(); return c ? ev(js, c.id) : null; };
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
if (!droid) { inYt = async (js) => { const f = page.frames().find((x) => /youtube/.test(x.url())); return f ? f.evaluate(js) : null; }; ev = (js) => page.evaluate(js); press = mode === 'electron' && process.platform === 'linux' ? async (k) => { execFileSync('xdotool', ['key', { ' ': 'space', ArrowRight: 'Right' }[k] || k]); } : (k) => page.keyboard.press(k); shot = (n) => page.screenshot({ path: `shots/bande-annonce-${mode}-${n}.png` }); }
const wait = async (what, s, js) => { for (const t = Date.now() + s * 1000; Date.now() < t; await sleep(400)) { if (await ev(js).catch(() => false)) return true; } console.log('ÉCHEC :', what); return false; };
let bad = 0; const ok = (b, m) => { console.log(b ? 'OK    :' : 'ÉCHEC :', m); if (!b) bad++; };
const etat = () => inYt(`(function () { var p = document.querySelector('.html5-video-player'), v = document.querySelector('video'), a = document.activeElement, e = document.querySelector('.ytp-error-content, .ytp-error');
  return JSON.stringify({ mode: p ? (p.className.match(/\b(\w+-mode|ad-\w+)\b/g) || []).join(' ') : 'aucun lecteur', t: v ? Math.round(v.currentTime * 10) / 10 : -1, pause: v ? v.paused : null, focus: a ? (a.getAttribute('aria-label') || a.className || a.tagName).slice(0, 60) : '', erreur: e ? e.innerText.slice(0, 200) : '', texte: v && v.currentTime > 0.5 ? '' : document.body.innerText.replace(/\s+/g, ' ').slice(0, 200), ua: navigator.userAgent.slice(0, 60) }); })()`).then((x) => x && JSON.parse(x), (e) => ({ illisible: e.message.slice(0, 150) }));
const voir = async (quoi) => { const x = await etat(); console.log('ÉTAT  :', quoi, JSON.stringify(x)); return x || {}; };
// Capture réduite, écrite dans le journal (les artefacts ne sont pas toujours accessibles).
const photo = async (n) => { try { await shot(n); const f = `shots/bande-annonce-${mode}-${n}`; execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-i', f + '.png', '-vf', 'scale=-2:400', '-q:v', '9', f + '.jpg']); console.log(`PHOTO:${mode}-${n}:` + readFileSync(f + '.jpg').toString('base64')); } catch (e) { console.log('photo impossible', n, e.message.slice(0, 100)); } };
await ev("window.open = (u) => { window.__opened = u; }; window.__opened = ''; window.__ytlog = []; 1");
await ev("window.potiTrailer('aqz-KE-bpKQ', null); 1");
ok(await wait('démarrage', 45, "!!document.querySelector('.modal.trailer[data-ok]')"), 'le lecteur répond');
let a = {};
const taille = async () => JSON.parse(await ev("(function(){var r=document.querySelector('.tr-frame').getBoundingClientRect();return JSON.stringify({l:Math.round(r.width),h:Math.round(r.height),el:innerWidth,eh:innerHeight,plein:!!document.fullscreenElement})})()"));
if (mode !== 'web') { await sleep(1500); const t = await taille(); console.log('ÉTAT  : taille', JSON.stringify(t)); ok(t.l > t.h && t.l >= t.el * .9 && t.h >= t.eh * .9 && (droid || t.plein), "la bande-annonce remplit l'écran, en paysage"); }
for (let i = 0; i < 12; i++) { a = (await etat()) || {}; if (a.t > 0.5) break; await sleep(1500); }
await voir('ouverture'); await photo('ouverture');
console.log('messages :', await ev('(window.__ytlog || []).slice(-12).join(" ")'));
ok(await ev("document.activeElement.tagName === 'IFRAME'"), 'le lecteur YouTube a les commandes');
if (mode === 'android-tv' && !(a.t > 0.5)) { // la télécommande arrive traduite dans la page de YouTube (vérifiable même si la vidéo est refusée à la machine)
  await inYt("window.__k = []; addEventListener('keydown', (e) => __k.push((e.shiftKey ? 'Maj+' : '') + (e.key === ' ' ? 'Espace' : e.key)), true); 1");
  const foc = []; const f = async () => foc.push(((await etat()) || {}).focus);
  await press('Down'); await sleep(500); await f(); await press('Down'); await sleep(500); await f(); await press('Up'); await sleep(500); await f();
  await press('Right'); await sleep(300); await press('Left'); await sleep(300);
  const k = await inYt("__k.join(' ')"); console.log('sélection :', foc.join(' > '), '| touches :', k);
  ok(/^Tab Tab Maj\+Tab ArrowRight ArrowLeft$/.test(k || ''), 'la télécommande arrive au lecteur YouTube (bas, bas, haut, droite, gauche)');
  await ev("document.querySelector('.tr-frame').focus(); 1");
  await inYt("addEventListener('keydown', (e) => { if (e.key === ' ') { e.preventDefault(); e.stopImmediatePropagation(); } }, true); 1");
  await press('Enter'); await sleep(500);
  ok(/Espace$/.test((await inYt("__k.join(' ')")) || ''), 'OK arrive au lecteur YouTube comme Espace');
}
if (!(a.t > 0.5)) console.log('NON VÉRIFIÉ : la vidéo ne démarre pas sur cette machine ; pause, avance et « Passer » non essayés');
else {
  ok(true, 'la vidéo joue');
  if (mode !== 'android-phone') {
    const b = mode === 'android-tv' ? 'Enter' : ' ';
    await press(b); await sleep(1200); const p1 = await voir('après OK'); ok(p1.pause === true, 'OK met en pause'); await photo('pause');
    await press(b); await sleep(1200); const p2 = await voir('après OK'); ok(p2.pause === false, 'OK relance');
    await press(droid ? 'Right' : 'ArrowRight'); await sleep(1200); const p3 = await voir('après Droite'); ok(p3.t > p2.t + 3, 'Droite avance');
    if (droid) {
      const vus = []; for (let i = 0; i < 5; i++) { await press('Down'); await sleep(400); vus.push((await etat()).focus); }
      console.log('sélection avec Bas :', vus.join(' > ')); await photo('commandes');
      ok(new Set(vus).size > 2, 'Bas parcourt les commandes de YouTube');
    }
  } else { await tap(); await sleep(800); await photo('toucher'); await voir('après un toucher'); }
}
await press(droid ? 'Back' : 'Escape');
if (mode === 'web') await ev("document.querySelector('.modal.trailer')._close()"); // Échap dans le lecteur : seul le logiciel de bureau le capte
ok(await wait('fermeture', 6, "!document.querySelector('.modal.trailer')"), mode === 'web' ? 'fermeture' : 'Retour / Échap ferme, même quand le lecteur a les commandes');
await sleep(500);
ok(await ev("!document.querySelector('.tr-frame')"), 'le lecteur est retiré (son coupé)');
if (droid) ok(/flux/.test(execFileSync('adb', ['shell', 'dumpsys window | grep mCurrentFocus']).toString()), "Retour n'a pas quitté l'appli");
// Vidéo inexistante : doit se replier sur YouTube.
await ev("window.potiTrailer('zzzzzzzzzzz', null); 1");
ok(await wait('secours', 25, "!!window.__opened"), 'vidéo refusée : ouverture dans YouTube');
if (mode === 'android-phone') { await sleep(1500); ok(await ev('innerHeight > innerWidth'), 'le téléphone revient en portrait sur la fiche'); }
if (mode === 'electron') ok(await wait('plein écran quitté', 5, '!document.fullscreenElement'), 'le plein écran est quitté sur la fiche');
ok(!(await ev("!!document.querySelector('.modal.trailer')")), 'le lecteur est fermé après le secours');
await close();
try { if (server) process.kill(-server.pid); } catch {}
process.exit(bad ? 1 : 0);

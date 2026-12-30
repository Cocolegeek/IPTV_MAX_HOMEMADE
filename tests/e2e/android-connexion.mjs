// Android TV sur émulateur : l'écran de connexion n'ouvre pas le clavier du système et se laisse remplir depuis un « téléphone » (ici l'ordinateur, par adb forward).
import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { sleep } from './scenario.mjs';

const PKG = 'com.cocolegeek.flux';
const adb = (...a) => execFileSync('adb', a, { maxBuffer: 64 * 1024 * 1024 });
const sh = (...a) => adb('shell', ...a).toString();
const fails = [];
const check = (name, ok) => { console.log((ok ? 'OK   ' : 'ÉCHEC ') + name); if (!ok) fails.push(name); };

sh('pm', 'clear', PKG);
sh('am', 'start', '-W', '-n', PKG + '/.MainActivity');
await sleep(8000);
sh('am', 'force-stop', PKG);
sh('am', 'start', '-W', '-n', PKG + '/.MainActivity');

async function connect() {
  for (let i = 0; i < 60; i++) {
    try {
      const pid = sh('pidof', PKG).trim();
      adb('forward', 'tcp:9222', 'localabstract:webview_devtools_remote_' + pid);
      const pages = await (await fetch('http://localhost:9222/json')).json();
      const t = pages.find((p) => p.type === 'page' && p.webSocketDebuggerUrl);
      if (t) {
        const ws = new WebSocket(t.webSocketDebuggerUrl);
        await new Promise((ok, no) => { ws.onopen = ok; ws.onerror = () => no(new Error('WebView')); });
        return ws;
      }
    } catch { /* pas prête */ }
    await sleep(1000);
  }
  throw new Error('WebView introuvable');
}
const ws = await connect();
let id = 0;
const waiting = new Map();
ws.onmessage = (m) => { const msg = JSON.parse(m.data); const w = waiting.get(msg.id); if (w) { waiting.delete(msg.id); w(msg); } };
const ev = (expression) => new Promise((ok, no) => {
  const n = ++id;
  const timer = setTimeout(() => no(new Error('pas de réponse de la WebView')), 10000);
  waiting.set(n, (msg) => { clearTimeout(timer); msg.error ? no(new Error(JSON.stringify(msg.error))) : ok(msg.result.result.value); });
  ws.send(JSON.stringify({ id: n, method: 'Runtime.evaluate', params: { expression, returnByValue: true, awaitPromise: true } }));
});
const until = async (expr, ms = 15000) => { for (let t = 0; t < ms; t += 500) { if (await ev(expr)) return true; await sleep(500); } return false; };
mkdirSync('shots', { recursive: true });
const shot = (n) => writeFileSync(`shots/connexion-tv-${n}.png`, adb('exec-out', 'screencap', '-p'));

// Le QR code d'abord, sans rien toucher.
const qrOk = await until("!!document.querySelector('.tvl.tel .qr[data-u]')", 45000);
check('QR code affiché à l’ouverture', qrOk);
await sleep(1000);
shot('qr');
if (!qrOk) { console.log(await ev("location.href + ' | ' + navigator.userAgent + ' | ' + navigator.maxTouchPoints + ' | ' + document.body.innerHTML.replace(/<svg.*?<\\/svg>/g, '').slice(0, 1500)")); process.exit(1); }
const key = (n) => adb('shell', 'input', 'keyevent', n);
const url = new URL(await ev("document.querySelector('.qr').dataset.u"));
adb('forward', 'tcp:' + url.port, 'tcp:' + url.port);
const base = 'http://127.0.0.1:' + url.port, t = '?t=' + url.searchParams.get('t');
check('mauvais jeton refusé', (await fetch(base + '/?t=faux')).status === 403);
check('page du téléphone servie', (await (await fetch(base + '/' + t)).text()).includes('Envoyer à la télé'));
check('télé en attente', await until("!!document.querySelector('.qr.on')"));
shot('attente');
const body = new URLSearchParams({ server: 'http://127.0.0.1:9', user: 'essai', pass: 'mot&de=passe' });
const r = await fetch(base + '/s' + t, { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body });
check('envoi accepté', r.status === 200);
check('accès reçus tels quels', await until("['srv', 'usr', 'pwd'].map((i) => document.getElementById(i).value).join(' ') === 'http://127.0.0.1:9 essai mot&de=passe'"));
let st = {};
for (let i = 0; i < 40 && st.s !== 'err'; i++) { await sleep(500); st = await (await fetch(base + '/st' + t)).json(); }
check('échec expliqué au téléphone', st.s === 'err' && st.m.length > 5);
// OK = « Utiliser le clavier », puis OK sur le premier champ : le clavier du système ne doit pas s'ouvrir.
key('23'); await sleep(1000);
check('clavier intégré', await ev("!document.querySelector('.tvl.tel') && document.activeElement.dataset.id === 'srv'"));
key('23'); await sleep(1500);
check('clavier Android fermé', !/mInputShown=true/.test(sh('dumpsys', 'input_method')));
check('sélection sur le clavier intégré', await ev("document.activeElement.classList.contains('key')"));
shot('clavier');
let closed = false;
try { await fetch(base + '/' + t); } catch { closed = true; }
check('QR code quitté : serveur fermé', closed);
key('4');
check('Retour ramène au QR code', await until("!!document.querySelector('.tvl.tel .qr[data-u]')"));
ws.close();
process.exit(fails.length ? 1 : 0);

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

const shown = await until("!!document.querySelector('.tvl .lc-kb .key')", 45000);
check('écran de connexion TV affiché', shown);
shot('clavier');
if (!shown) { console.log(await ev("location.href + ' | ' + document.body.className + ' | ' + document.body.innerText.slice(0, 300)")); process.exit(1); }
// OK sur un champ : le clavier du système ne doit pas s'ouvrir.
await ev("document.querySelector('.fld').focus(); 1");
adb('shell', 'input', 'keyevent', '23');
await sleep(2000);
check('clavier Android fermé', !/mInputShown=true/.test(sh('dumpsys', 'input_method')));
// Remplissage depuis le téléphone.
await ev("document.querySelector('#ph').click(); 1");
const qrOk = await until("!!document.querySelector('.qr[data-u]')");
check('QR code affiché', qrOk);
if (!qrOk) { console.log(await ev("document.querySelector('#ph') && document.querySelector('#ph').textContent")); process.exit(1); }
shot('qr');
const url = new URL(await ev("document.querySelector('.qr').dataset.u"));
adb('forward', 'tcp:' + url.port, 'tcp:' + url.port);
const base = 'http://127.0.0.1:' + url.port;
const t = url.searchParams.get('t');
check('mauvais jeton refusé', (await fetch(base + '/?t=faux')).status === 403);
check('page du téléphone servie', (await (await fetch(base + '/?t=' + t)).text()).includes('Envoyer'));
const body = new URLSearchParams({ server: 'http://127.0.0.1:9', user: 'essai', pass: 'mot&de=passe' });
const r = await fetch(base + '/s?t=' + t, { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body });
check('envoi accepté', r.status === 200);
check('connexion lancée avec les accès reçus', await until("(document.querySelector('#usr')||{}).value === 'essai' && (document.querySelector('#pwd')||{}).value === 'mot&de=passe'"));
await sleep(1500);
shot('apres-envoi');
let closed = false;
try { await fetch(base + '/?t=' + t); } catch { closed = true; }
check('jeton à usage unique (serveur fermé)', closed);
ws.close();
process.exit(fails.length ? 1 : 0);

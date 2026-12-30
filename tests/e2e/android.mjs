// L'APK sur un émulateur : la page est pilotée par le protocole de débogage de la WebView, les touches par adb (comme une vraie télécommande).
import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { scenario, report, sleep } from './scenario.mjs';

const support = process.argv[2] === 'tv' ? 'tv' : 'phone';
const PKG = 'com.cocolegeek.flux';
const adb = (...args) => execFileSync('adb', args, { maxBuffer: 64 * 1024 * 1024 });
const KEYS = { up: '19', down: '20', left: '21', right: '22', ok: '23', back: '4' };

adb('install', '-r', 'android/app/build/outputs/apk/debug/app-debug.apk');
adb('shell', 'am', 'start', '-W', '-n', PKG + '/.MainActivity');
// Émulateur à peine démarré : Android applique ses habillages système et recrée l'écran ouvert (l'essai parlerait à une page morte). On laisse passer, puis on relance.
await sleep(10000);
adb('shell', 'am', 'force-stop', PKG);
adb('shell', 'am', 'start', '-W', '-n', PKG + '/.MainActivity');

async function connect() {
  for (let i = 0; i < 60; i++) {
    try {
      const pid = adb('shell', 'pidof', PKG).toString().trim();
      adb('forward', 'tcp:9222', 'localabstract:webview_devtools_remote_' + pid);
      const pages = await (await fetch('http://localhost:9222/json')).json();
      const target = pages.find((p) => p.type === 'page' && p.webSocketDebuggerUrl);
      if (target) {
        const ws = new WebSocket(target.webSocketDebuggerUrl);
        await new Promise((ok, no) => { ws.onopen = ok; ws.onerror = () => no(new Error('WebView')); });
        return ws;
      }
    } catch { /* pas encore prête */ }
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
  waiting.set(n, (msg) => {
    clearTimeout(timer);
    if (msg.error || (msg.result && msg.result.exceptionDetails)) return no(new Error(JSON.stringify(msg.error || msg.result.exceptionDetails.text)));
    ok(msg.result.result.value);
  });
  ws.send(JSON.stringify({ id: n, method: 'Runtime.evaluate', params: { expression, returnByValue: true } }));
});

mkdirSync('shots', { recursive: true });
await sleep(3000);
await ev("location.href = location.origin + '/?demo=1'");
await sleep(2000);
const steps = await scenario({
  ev,
  key: async (k) => { adb('shell', 'input', 'keyevent', KEYS[k]); },
  shot: async (n) => writeFileSync(`shots/android-${support}-${n}.png`, adb('exec-out', 'screencap', '-p')),
}, { keys: support === 'tv' });
const bad = report('Android ' + (support === 'tv' ? 'TV' : 'téléphone'), steps);
ws.close();
process.exit(bad ? 1 : 0);

// Le vrai logiciel de bureau construit (Windows, Linux, Mac), lancé tel quel et piloté par le port de débogage de Chromium. Sous Linux : avec xvfb-run.
//   node tests/e2e/ordinateur.mjs lecture <exécutable ou AppImage>                 ouverture, puis lecture d'une courte vidéo jusqu'au bout
//   node tests/e2e/ordinateur.mjs maj <ancienne version installée> <latest.yml>   mise à jour intégrée vers la dernière version publiée (Windows, Linux)
import { execFileSync, spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, chmodSync } from 'node:fs';
import http from 'node:http';
import path from 'node:path';

const [mode, fichier, yml] = process.argv.slice(2);
const image = path.resolve(fichier), PORT = 9333;
const sleep = (ms) => new Promise((ok) => setTimeout(ok, ms));
const capture = (n) => { if (process.platform !== 'linux') return; try { execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-f', 'x11grab', '-i', process.env.DISPLAY, '-frames:v', '1', `shots/linux-${n}.png`]); } catch { console.log('capture impossible :', n); } };
const attendre = async (quoi, s, f) => {
  for (const fin = Date.now() + s * 1000; Date.now() < fin; await sleep(500)) { const r = await f(); if (r) return r; }
  throw new Error(quoi + ' : rien après ' + s + ' s');
};
mkdirSync('shots', { recursive: true });
if (process.platform === 'linux') chmodSync(image, 0o755);
const appli = spawn(image, ['--remote-debugging-port=' + PORT], { stdio: 'inherit', detached: true });
const fermer = () => { try { if (process.platform === 'win32') execFileSync('taskkill', ['/PID', String(appli.pid), '/T', '/F'], { stdio: 'ignore' }); else process.kill(-appli.pid); } catch { /* déjà fermée */ } };
const fin = (code, msg) => { console.log(msg); fermer(); process.exit(code); };

async function page() {
  const cible = await attendre("ouverture de l'application", 45, async () => {
    try { return (await (await fetch(`http://127.0.0.1:${PORT}/json`)).json()).find((t) => t.type === 'page' && t.url.startsWith('flux://app/')); } catch { return null; }
  });
  const ws = new WebSocket(cible.webSocketDebuggerUrl), attente = new Map();
  await new Promise((ok, non) => { ws.onopen = ok; ws.onerror = () => non(new Error('port de débogage')); });
  ws.onmessage = (m) => { const d = JSON.parse(m.data); if (attente.has(d.id)) { attente.get(d.id)(d); attente.delete(d.id); } };
  let n = 0;
  const ev = async (expression) => {
    const d = await new Promise((ok) => { attente.set(++n, ok); ws.send(JSON.stringify({ id: n, method: 'Runtime.evaluate', params: { expression, awaitPromise: true, returnByValue: true } })); });
    if (d.error || d.result.exceptionDetails) throw new Error(JSON.stringify(d.error || d.result.exceptionDetails.exception));
    return d.result.result.value;
  };
  await attendre('page chargée', 20, () => ev('!!(window.fluxDesktop && document.body)').catch(() => false));
  return ev;
}

async function lecture() {
  const ev = await page();
  const texte = await attendre('écran de connexion', 20, () => ev("(document.querySelector('.ver') || {}).textContent"));
  console.log('ouverte :', texte);
  capture('ouverture');
  const data = readFileSync(new URL('./essai.mp4', import.meta.url));
  // Lecture par morceaux (Range) comme un vrai serveur.
  const server = http.createServer((q, r) => {
    const m = /bytes=(\d+)-(\d*)/.exec(q.headers.range || ''), a = m ? +m[1] : 0, b = m && m[2] ? +m[2] : data.length - 1;
    r.writeHead(m ? 206 : 200, { 'content-type': 'video/mp4', 'accept-ranges': 'bytes', 'content-length': b - a + 1, ...(m ? { 'content-range': `bytes ${a}-${b}/${data.length}` } : {}) });
    r.end(data.subarray(a, b + 1));
  });
  await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
  setTimeout(() => capture('lecture'), 5000);
  const t = Date.now();
  const s = await Promise.race([
    ev(`window.fluxDesktop.play({ urls: ['http://127.0.0.1:${server.address().port}/essai.mp4'], titles: ['Essai'] })`),
    sleep(90000).then(() => { capture('bloquee'); throw new Error('lecture non terminée après 90 s'); }),
  ]);
  console.log('lecteur rendu après', Date.now() - t, 'ms');
  if (!s.ended || s.position < 6) throw new Error('lecture incomplète : ' + JSON.stringify(s));
  await sleep(1500);
  console.log('page toujours là après la lecture :', await ev('location.href'));
  return `lecture complète, position ${s.position} s`;
}

async function maj() {
  // Linux : empreinte du fichier ; Windows : numéro inscrit dans l'exécutable installé.
  const windows = process.platform === 'win32';
  const attendu = (windows ? /^version: (\S+)/m : /^sha512: (\S+)/m).exec(readFileSync(yml, 'utf8'))[1];
  const empreinte = () => (windows ? execFileSync('powershell', ['-NoProfile', '-Command', `(Get-Item '${image}').VersionInfo.ProductVersion`]).toString().trim().split('.').slice(0, 3).join('.')
    : createHash('sha512').update(readFileSync(image)).digest('base64'));
  console.log('au départ :', empreinte().slice(0, 12), '· attendu :', attendu.slice(0, 12));
  if (empreinte() === attendu) throw new Error("l'application de départ est déjà la dernière");
  const ev = await page();
  const etat = () => ev('window.fluxDesktop.updateState()');
  const d = await attendre('version plus récente signalée', 60, async () => { await ev('window.fluxDesktop.checkNow()'); const e = await etat(); return e.state === 'available' && e; });
  console.log('signalée :', d.version);
  await ev('window.fluxDesktop.downloadNow()');
  await attendre('téléchargement', 180, async () => { const e = await etat(); if (e.error) throw new Error(e.error); return e.state === 'ready'; });
  ev('window.fluxDesktop.installNow()').catch(() => {});
  await attendre('fichier remplacé', 120, () => { try { return empreinte() === attendu; } catch { return false; } });
  await sleep(10000);
  // L'application doit s'être relancée toute seule.
  if (windows) { if (!/Potimarron/.test(execFileSync('tasklist', ['/FI', 'IMAGENAME eq Potimarron TV.exe']).toString())) throw new Error("l'application ne s'est pas relancée"); }
  else execFileSync('pgrep', ['-f', 'potimarron-tv']);
  capture('apres-maj');
  try { if (windows) execFileSync('taskkill', ['/F', '/T', '/IM', 'Potimarron TV.exe']); else execFileSync('pkill', ['-f', 'potimarron-tv']); } catch { /* déjà fermée */ }
  return 'mise à jour installée et application relancée : ' + d.version;
}

setTimeout(() => fin(1, 'ÉCHEC : trop long'), 330000);
(mode === 'maj' ? maj() : lecture()).then((m) => fin(0, 'OK : ' + m), (e) => { capture('echec'); fin(1, 'ÉCHEC : ' + e.message); });

// (copie de android.mjs, voir là) Essai du téléchargement sur émulateur : l'APK lit les vidéos du faux serveur (server.mjs). Pour chaque titre on note quel moteur
// s'ouvre (ExoPlayer, VLC, et dans quel ordre : la bascule automatique), et si l'image bouge. `node tools/testbed/android.mjs [tv|phone]`
import { execFileSync, spawn, spawnSync } from 'node:child_process';
import { createServer } from 'node:http';
import { appendFileSync, mkdirSync, openSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';

const PKG = 'com.cocolegeek.flux';
const SERVER = 'http://10.0.2.2:8765'; // la machine hôte, vue de l'émulateur
const adb = (...args) => execFileSync('adb', args, { maxBuffer: 64 * 1024 * 1024 });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

mkdirSync('shots', { recursive: true });
const log = openSync('shots/serveur.log', 'w');
const server = spawn(process.execPath, ['tools/testbed/server.mjs'], { stdio: ['ignore', log, log], env: { ...process.env, BANC_LENT: '1' } });
for (let i = 0; i < 120; i++) { try { if ((await fetch('http://localhost:8765/player_api.php')).ok) break; } catch { /* pas encore prêt */ } await sleep(1000); }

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
let ws = await connect();
let id = 0;
const waiting = new Map();
const consoleLines = []; // messages et erreurs de la page, recopiés dans le journal quand un essai échoue
const attach = () => {
ws.onmessage = (m) => {
    const msg = JSON.parse(m.data);
    if (msg.method === 'Runtime.consoleAPICalled') consoleLines.push(msg.params.type + ' ' + msg.params.args.map((a) => a.value ?? a.description ?? a.type).join(' '));
    if (msg.method === 'Runtime.exceptionThrown') consoleLines.push('exception ' + (msg.params.exceptionDetails.exception?.description || msg.params.exceptionDetails.text));
    const w = waiting.get(msg.id);
    if (w) { waiting.delete(msg.id); w(msg); }
  };
  ws.send(JSON.stringify({ id: 0, method: 'Runtime.enable' }));
};
attach();
const ev = (expression) => new Promise((ok, no) => {
  const n = ++id;
  const timer = setTimeout(() => no(new Error('pas de réponse de la WebView')), 15000);
  waiting.set(n, (msg) => {
    clearTimeout(timer);
    if (msg.error || (msg.result && msg.result.exceptionDetails)) return no(new Error(JSON.stringify(msg.error || msg.result.exceptionDetails.text)));
    ok(msg.result.result.value);
  });
  ws.send(JSON.stringify({ id: n, method: 'Runtime.evaluate', params: { expression, returnByValue: true } }));
});
const waitFor = async (expression, ms = 30000) => {
  const t0 = Date.now();
  while (Date.now() - t0 < ms) { try { if (await ev(expression)) return true; } catch { /* page en cours de rechargement */ } await sleep(500); }
  throw new Error('attente dépassée : ' + expression.slice(0, 120));
};

// Compte du faux serveur et moteur choisi, puis redémarrage de la page.
async function setup(engine, extra = {}) {
  const acct = JSON.stringify({ server: SERVER, user: 'demo', pass: 'demo' });
  const st = JSON.stringify({ intro: false, introSound: false, sync: false, autoNext: false, engine, ...extra });
  await ev(`localStorage.setItem('acct', ${JSON.stringify(acct)}); localStorage.setItem('settings', ${JSON.stringify(st)}); localStorage.removeItem('prog'); location.href = location.origin + '/?nointro'`);
  await sleep(3000);
  await waitFor("!!document.querySelector('.tab')", 90000);
  await ev('window.alert = (m) => console.log("alerte", m)');
}
// Moteurs ouverts depuis la dernière remise à zéro du journal, dans l'ordre.
const started = () => [...adb('logcat', '-d', '-s', 'ActivityTaskManager:I').toString().matchAll(/START u\d+ \{[^}]*cmp=com\.cocolegeek\.flux\/\.(\w*PlayerActivity)/g)].map((m) => (m[1] === 'PlayerActivity' ? 'exo' : 'vlc'));
const front = () => { const m = /ResumedActivity[^\n]*?\/\.?([\w.]+)/.exec(adb('shell', 'dumpsys', 'activity', 'activities').toString()); return m ? m[1].split('.').pop() : '?'; };
// Le lecteur a-t-il la main ? La liste des activités désigne parfois l'écran du dessous : on regarde la fenêtre active.
const inPlayer = () => /mCurrentFocus=[^\n]*PlayerActivity/.test(adb('shell', 'dumpsys', 'window').toString());
async function home() { // Retour jusqu'à l'accueil, sans quitter l'application
  for (let i = 0; i < 4 && inPlayer(); i++) { adb('shell', 'input', 'keyevent', '4'); await sleep(2000); }
  await sleep(1500);
}
const shot = (file) => writeFileSync(file, adb('exec-out', 'screencap', '-p'));
// Essai raté : ce que montrent l'appareil et la page (serveur et vidéos de test uniquement, rien de privé).
function diag(label) {
  try {
    console.log(`--- ${label} : au premier plan ${front()} ; ${(/mCurrentFocus=[^\n]*/.exec(adb('shell', 'dumpsys', 'window').toString()) || ['?'])[0]}`);
    for (const l of consoleLines.splice(0).slice(-15)) console.log('  page : ' + l.slice(0, 200));
    const lines = adb('logcat', '-d', '-t', '1500').toString().split('\n').filter((l) => /FATAL|AndroidRuntime|ANR in|Capacitor|flux.*(Exception|died)|has died/.test(l));
    for (const l of lines.slice(-25)) console.log('  logcat : ' + l.slice(0, 220));
    // Lecteur demandé mais jamais ouvert : ce que dit le système de notre processus (blocage de l'écran, décodeur, service qui ne répond pas).
    const pid = adb('shell', 'pidof', 'com.cocolegeek.flux').toString().trim().split(' ')[0];
    const own = adb('logcat', '-d', '-t', '4000').toString().split('\n').filter((l) => (l.includes(' ' + pid + ' ') && / [WEF] /.test(l)) || /not responding|Input dispatching timed out|Displayed com\.cocolegeek|START u\d+/.test(l));
    for (const l of own.slice(-20)) console.log('  système : ' + l.slice(0, 220));
    shot('shots/diag.png');
    spawnSync('ffmpeg', ['-y', '-i', 'shots/diag.png', '-vf', 'scale=320:-1', '-q:v', '12', 'shots/diag.jpg']);
    console.log('SHOT:' + readFileSync('shots/diag.jpg').toString('base64'));
  } catch (e) { console.log('diagnostic impossible : ' + e.message.slice(0, 100)); }
}
const CROP = 'crop=iw*0.5:ih*0.4';
function alive(a, b) { // image éclairée et qui change : la vidéo joue (les barres et messages sont hors du centre ou immobiles)
  const s = spawnSync('ffmpeg', ['-i', a, '-i', b, '-lavfi', `[0:v]${CROP}[x];[1:v]${CROP}[y];[x][y]ssim`, '-f', 'null', '-']).stderr.toString();
  const y = spawnSync('ffmpeg', ['-i', b, '-vf', `${CROP},signalstats,metadata=print:key=lavfi.signalstats.YAVG`, '-f', 'null', '-']).stderr.toString();
  const ssim = +((/All:([\d.]+)/.exec(s) || [])[1] || 1), luma = +((/YAVG=([\d.]+)/.exec(y) || [])[1] || 0);
  return { ok: ssim < 0.995 && luma > 40, ssim, luma };
}


const res = [];
const check = (name, ok, info) => { res.push(ok); console.log(`${ok ? 'OK   ' : 'ÉCART'} ${name}${info ? ' : ' + info : ''}`); };
const label = () => ev("(document.querySelector('.modal.detail .dl-b') || {}).textContent || ''");
await setup('exo');
let dead = false;
try {
  await ev("document.querySelector('.tab[data-tab=\"movies\"]').click()");
  const card = "[...document.querySelectorAll('.card')].find((c) => c._item && c._item.name === 'Banc MP4 standard')";
  await waitFor(`!!(${card})`);
  await ev(`(${card}).click()`);
  await waitFor("!!document.querySelector('.modal.detail .dl-b')");
  check('bouton Télécharger sur la fiche', (await label()).includes('Télécharger'), await label());
  await ev("document.querySelector('.modal.detail .dl-b').click()");
  await waitFor("/ %/.test((document.querySelector('.modal.detail .dl-b')||{}).textContent)", 20000);
  check('progression affichée', true, await label());
  await waitFor("/\\d+\\sMo\\ssur\\s\\d+\\sMo/.test(document.querySelector('.modal.detail .dl-line b').textContent)", 20000);
  check('Mo reçus sur le total, sous les boutons', true, await ev("document.querySelector('.modal.detail .dl-line').textContent"));
  await ev("document.querySelector('.modal.detail .dl-b').click()");
  await waitFor("/En pause/.test((document.querySelector('.modal.detail .dl-b')||{}).textContent)", 20000);
  const p1 = await label();
  await sleep(2500);
  check('pause tient', (await label()) === p1, p1);
  await ev("document.querySelector('.modal.detail .dl-b').click()");
  await waitFor("/ %/.test((document.querySelector('.modal.detail .dl-b')||{}).textContent)", 20000);
  check('reprise', true, await label());
  await sleep(1500);
  check('service au premier plan', /isForeground=true/.test(adb('shell', 'dumpsys', 'activity', 'services', PKG).toString()));
  const notes = adb('shell', 'dumpsys', 'notification', '--noredact').toString();
  check('notification de progression', /channel=telechargements\b/.test(notes) && /\d Mo sur \d+ Mo · \d+ %/.test(notes), (/\d+ Mo sur [^)\n]*/.exec(notes) || ['?'])[0]);
  adb('shell', 'input', 'keyevent', '3'); // Accueil d'Android : l'application passe en arrière-plan
  const part = () => +(/\s(\d{4,})\s[\d-]+\s[\d:]+\s\S+\.part/.exec(adb('shell', 'run-as', PKG, 'ls', '-l', 'files/dl').toString()) || [0, 0])[1];
  const s1 = part(); await sleep(4000); const s2 = part();
  check('continue en arrière-plan', s2 > s1 || !s2, `${s1} puis ${s2 || 'fini'}`);
  adb('shell', 'am', 'start', '-n', PKG + '/.MainActivity'); await sleep(1500);
  await waitFor("/Téléchargé/.test((document.querySelector('.modal.detail .dl-b')||{}).textContent)", 150000);
  check('téléchargement terminé', true);
  const ls = adb('shell', 'run-as', PKG, 'ls', '-l', 'files/dl').toString().trim();
  const size = +(/\s(\d{6,})\s/.exec(ls) || [])[1];
  const orig = +(await (await fetch('http://localhost:8765/movie/demo/demo/101.mp4', { method: 'HEAD' })).headers.get('content-length'));
  check('fichier complet et identique en taille', size === orig && !/\.part/.test(ls), `${size} / ${orig}`);
  // Icône près des réglages, puis page Téléchargements.
  check('icône Téléchargements visible', await ev("document.documentElement.classList.contains('has-dl') && getComputedStyle(document.querySelector('.ph-dl')).display !== 'none'"));
  await ev("document.querySelector('.modal.detail .d-close').click()"); await sleep(800);
  await ev("document.querySelector('.ph-dl').click()");
  await waitFor("!!document.querySelector('.dl-card .dl-art.done')", 10000);
  check('page Téléchargements : le film est là', true, await ev("document.querySelector('.dl-info b').textContent + ' · ' + document.querySelector('.dl-info small').textContent"));
  await sleep(600); shot('shots/page.png');
  spawnSync('ffmpeg', ['-y', '-i', 'shots/page.png', '-vf', 'scale=360:-1', '-q:v', '8', 'shots/page.jpg']);
  console.log('PAGE:' + readFileSync('shots/page.jpg').toString('base64'));
  check('option Wi-Fi seulement, activée au départ', await ev("document.querySelector('.dl-wifi').getAttribute('aria-checked') === 'true'"));
  // Saison entière d'une série : un épisode à la fois, réunis sur une carte.
  await ev("document.querySelector('.tab[data-tab=\"series\"]').click()");
  const serie = "[...document.querySelectorAll('.card')].find((c) => c._item && c._item.name === 'Banc série sous-titres')";
  await waitFor(`!!(${serie})`);
  await ev(`(${serie}).click()`);
  await waitFor("!!document.querySelector('.modal.detail .dl-season')");
  await ev("document.querySelector('.modal.detail .dl-season').click()"); await sleep(700);
  await ev("document.querySelector('.modal.seasons .sn-item').click()");
  await waitFor("['e401','e402'].every((k) => ((JSON.parse(localStorage.getItem('downloads') || '{}')[k]) || {}).state === 'done')", 90000);
  await ev("document.querySelectorAll('.modal').forEach((m) => m._close && m._close()); document.querySelector('.ph-dl').click()");
  await waitFor("[...document.querySelectorAll('.dl-card')].some((c) => /2 ép/.test(c.textContent))", 10000);
  check('saison téléchargée, épisodes réunis', true);
  await sleep(600); shot('shots/page2.png');
  spawnSync('ffmpeg', ['-y', '-i', 'shots/page2.png', '-vf', 'scale=360:-1', '-q:v', '8', 'shots/page2.jpg']);
  console.log('PAGE:' + readFileSync('shots/page2.jpg').toString('base64'));
  // Fournisseur qui coupe après 200 Ko puis refuse : trois demandes en tout, et le téléchargement suivant de la file n'est pas tenté.
  const asked = [];
  const harsh = createServer((q, r) => {
    asked.push(q.url);
    if (asked.length === 2) { r.writeHead(403); return r.end(); }
    r.writeHead(200, { 'content-length': 5e8 }); r.write(Buffer.alloc(200000)); setTimeout(() => r.destroy(), 300);
  }).listen(8770);
  await ev("['m901', 'm902'].forEach((key) => { Capacitor.Plugins.Downloader.start({ key, url: 'http://10.0.2.2:8770/' + key + '.mp4', ext: 'mp4', userAgent: 'VLC', title: key, poster: '' }); }); 1");
  await sleep(100000);
  check('serveur qui coupe ou refuse : trois demandes puis la file s’arrête', asked.join() === '/m901.mp4,/m901.mp4,/m901.mp4', asked.join(' '));
  harsh.closeAllConnections(); harsh.close();
  // Adresse donnée en https alors que le serveur ne parle que http : la connexion bascule seule.
  await ev("localStorage.removeItem('acct'); location.reload()"); await sleep(3000);
  await waitFor("!!document.querySelector('#go')", 60000);
  await ev(`document.querySelector('#srv').value = '${SERVER.replace('http:', 'https:')}'; document.querySelector('#usr').value = 'demo'; document.querySelector('#pwd').value = 'demo'; document.querySelector('#go').click()`);
  await waitFor("!!document.querySelector('.tab')", 90000);
  const kept = await ev("JSON.parse(localStorage.getItem('acct')).server");
  check('https refusé : connecté en http', kept === SERVER, kept);
  await waitFor("getComputedStyle(document.querySelector('.ph-dl')).display !== 'none'", 20000); await sleep(4000);
  await ev("document.querySelector('.ph-dl').click()");
  await waitFor("!!document.querySelector('.dl-art.done')", 20000);
  // Hors connexion : le serveur s'arrête, la lecture doit venir du fichier.
  server.kill(); dead = true; await sleep(1500);
  adb('logcat', '-c');
  await ev("document.querySelector('.dl-art.done').click()");
  let seq = [];
  for (let i = 0; i < 25 && !seq.length; i++) { await sleep(1000); seq = started(); }
  await sleep(6000); shot('shots/hors-a.png'); await sleep(3000); shot('shots/hors-b.png');
  const a = alive('shots/hors-a.png', 'shots/hors-b.png');
  check('lecture hors connexion (serveur coupé)', seq.length > 0 && a.ok, `${seq.join(' puis ')}, image ${a.ok ? 'bouge' : 'immobile'}`);
  await home();
  // Serveur éteint : l'écran de connexion dit la vraie cause, sans adresse ni identifiant. Le compte est ensuite remis.
  await ev("window.name = localStorage.getItem('acct'); localStorage.removeItem('acct'); location.reload()"); await sleep(3000);
  await waitFor("!!document.querySelector('#go')", 60000);
  await ev(`document.querySelector('#srv').value = '${SERVER}'; document.querySelector('#usr').value = 'demo'; document.querySelector('#pwd').value = 'demo'; document.querySelector('#go').click()`);
  await waitFor("!!document.querySelector('.login .err')", 90000);
  const why = await ev("document.querySelector('.login .err').textContent");
  check('serveur éteint : cause affichée', /\(ConnectException\)/.test(why) && !/10\.0\.2\.2|demo/.test(why), why);
  await ev("document.querySelector('.dl-open').click()");
  await waitFor("!!document.querySelector('.dl-login') && !!document.querySelector('.dl-art.done')", 20000);
  check('téléchargements ouverts depuis l’écran de connexion', true);
  await ev("localStorage.setItem('acct', window.name)");
  // Réseau coupé, application relancée : seuls Téléchargements et Réglages restent.
  adb('shell', 'svc', 'wifi', 'disable'); adb('shell', 'svc', 'data', 'disable');
  await sleep(3000);
  await ev('location.reload()'); await sleep(3000);
  await waitFor("!!document.querySelector('.dl-card')", 60000);
  const vis = await ev("[...document.querySelectorAll('.topbar .tab')].filter((t) => getComputedStyle(t).display !== 'none').map((t) => t.dataset.tab).join(',')");
  check('sans réseau : Téléchargements et Réglages seulement', (await ev("document.documentElement.classList.contains('offline') && !navigator.onLine")) && vis.split(',').sort().join() === 'downloads,settings', vis);
  await sleep(500); shot('shots/offline.png');
  spawnSync('ffmpeg', ['-y', '-i', 'shots/offline.png', '-vf', 'scale=360:-1', '-q:v', '8', 'shots/offline.jpg']);
  console.log('PAGE:' + readFileSync('shots/offline.jpg').toString('base64'));
} catch (e) { check('essai', false, e.message.slice(0, 150) + ' | bouton : ' + (await label().catch(() => '?')) + ' | fichiers : ' + (() => { try { return adb('shell', 'run-as', PKG, 'ls', '-l', 'files/dl').toString().replace(/\s+/g, ' ').slice(0, 200); } catch { return '?'; } })()); diag('téléchargement'); }
// Écran recréé en cours de route (changement de configuration, ex. carte SIM reconnue) : la page repart de zéro, l'essai ne prouve plus rien.
try {
  const evs = adb('logcat', '-d', '-b', 'events').toString().split('\n').filter((l) => /configuration_changed|relaunch|on_destroy|wm_destroy/.test(l) && (/configuration_changed/.test(l) || l.includes('cocolegeek')));
  for (const l of evs) console.log('  écran : ' + l.slice(0, 200));
} catch (e) { console.log('  écran : illisible'); }
if (!dead) server.kill();
process.exit(res.every(Boolean) ? 0 : 1);

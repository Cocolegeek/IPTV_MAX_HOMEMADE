// Essai des lecteurs Android sur émulateur : l'APK lit les vidéos du faux serveur (server.mjs). Pour chaque titre on note quel moteur
// s'ouvre (ExoPlayer, VLC, et dans quel ordre : la bascule automatique), et si l'image bouge. `node tools/testbed/android.mjs [tv|phone]`
import { execFileSync, spawn, spawnSync } from 'node:child_process';
import { appendFileSync, mkdirSync, openSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';

const support = process.argv[2] === 'tv' ? 'tv' : 'phone';
const PKG = 'com.cocolegeek.flux';
const SERVER = 'http://10.0.2.2:8765'; // la machine hôte, vue de l'émulateur
const adb = (...args) => execFileSync('adb', args, { maxBuffer: 64 * 1024 * 1024 });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

mkdirSync('shots', { recursive: true });
const log = openSync('shots/serveur.log', 'w');
const server = spawn(process.execPath, ['tools/testbed/server.mjs'], { stdio: ['ignore', log, log] });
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
  await ev(`localStorage.setItem('acct', ${JSON.stringify(acct)}); localStorage.setItem('settings', ${JSON.stringify(st)}); localStorage.removeItem('prog'); location.href = location.origin + '/?nointro&navdebug'`);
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

const results = [];
let nb = 0;
// Ouvre la carte `name` de l'onglet `tab`, lance la lecture, observe, puis revient à l'accueil.
async function play(engine, tab, name, want, moving) {
  const card = `[...document.querySelectorAll('.card, .cr')].find((c) => c._item && c._item.name === ${JSON.stringify(name)})`;
  const tag = `${String(++nb).padStart(2, '0')}-${engine}`;
  const r = { engine, name, want: want.join(' puis '), got: '', image: '', ok: false };
  results.push(r);
  try {
    await ev(`document.querySelectorAll('.modal').forEach((m) => m._close && m._close()); document.querySelector('.tab[data-tab="${tab}"]').click()`);
    await waitFor(`!!(${card})`);
    adb('logcat', '-c');
    await ev(`(${card}).click()`);
    if (tab !== 'live') {
      await waitFor("!!document.querySelector('.modal.detail .btn.primary')");
      await sleep(800);
      await ev("document.querySelector('.modal.detail .btn.primary').click()");
    }
    // Attendre que la suite des moteurs ne bouge plus (la surveillance de 25 s peut relancer l'autre).
    let seq = [], changed = Date.now();
    const t0 = Date.now();
    while (Date.now() - t0 < 70000) {
      await sleep(1000);
      const s = started();
      if (s.length !== seq.length) { seq = s; changed = Date.now(); }
      if (seq.length && Date.now() - changed > (seq.length >= want.length ? 10000 : 33000)) break;
    }
    shot(`shots/a.png`); await sleep(3000); shot(`shots/${tag}.png`);
    const a = alive('shots/a.png', `shots/${tag}.png`);
    r.got = seq.join(' puis ') || 'aucun lecteur';
    r.image = a.ok ? 'bouge' : a.luma > 40 ? 'figée' : 'noire';
    r.ok = r.got === r.want && a.ok === moving;
  } catch (e) { r.got = r.got || 'erreur : ' + e.message.slice(0, 100); shot(`shots/${tag}.png`); }
  if (!r.ok) diag(`${engine} ${name}`);
  await home();
  console.log(`${r.ok ? 'OK   ' : 'ÉCART'} ${engine.padEnd(4)} ${name} : ${r.got}, image ${r.image || '?'} (attendu ${r.want})`);
}

// Captures des commandes, moteur par moteur : les deux doivent avoir le même visuel.
const key = (k) => adb('shell', 'input', 'keyevent', String(k));
function showControls() {
  if (support === 'tv') return key(19); // flèche haut : commandes affichées, sélection sur lecture
  const png = adb('exec-out', 'screencap', '-p'); // le lecteur est en paysage : on touche le milieu de l'écran tel qu'il est
  adb('shell', 'input', 'tap', String(png.readUInt32BE(16) >> 1), String(png.readUInt32BE(20) >> 1));
}
async function screens(engine, tab, name, tag, panels) {
  const card = `[...document.querySelectorAll('.card')].find((c) => c._item && c._item.name === ${JSON.stringify(name)})`;
  try {
    await ev(`document.querySelectorAll('.modal').forEach((m) => m._close && m._close()); document.querySelector('.tab[data-tab="${tab}"]').click()`);
    await waitFor(`!!(${card})`);
    await ev(`(${card}).click()`);
    await waitFor("!!document.querySelector('.modal.detail .btn.primary')");
    await sleep(800);
    await ev("document.querySelector('.modal.detail .btn.primary').click()");
    await sleep(10000); // la lecture est lancée et les commandes se sont masquées
    showControls();
    await sleep(900);
    shot(`shots/ui-${engine}-${tag}-1-commandes.png`);
    if (panels) {
      key(82); // menu : réglages
      await sleep(1500);
      shot(`shots/ui-${engine}-${tag}-2-reglages.png`);
      key(4);
      await sleep(1000);
      key(175); // audio et sous-titres
      await sleep(1500);
      shot(`shots/ui-${engine}-${tag}-3-langues.png`);
      key(4);
      await sleep(1000);
    }
  } catch (e) { console.log(`captures ${engine} ${name} : ${e.message.slice(0, 100)}`); }
  await home();
}

// Panneau « Épisodes » du lecteur : ouvert par son bouton, capturé en haut de liste puis après défilement (EPISODES dans le journal).
async function episodesShots() {
  try {
    await setup('exo');
    await ev("document.querySelector('.tab[data-tab=\"series\"]').click()");
    const card = "[...document.querySelectorAll('.card')].find((c) => c._item && c._item.name === 'Banc vignettes')";
    await waitFor(`!!(${card})`);
    // Avancement d'essai : épisode 2 terminé, 3 à 45 %, 4 (sans vignette) à 20 %.
    await ev("localStorage.setItem('eps', JSON.stringify({ series203: { at: Date.now(), e: { '1:2': 100, '1:3': 45, '1:4': 20 }, t: { '1:3': 90 } } }))");
    await ev(`(${card}).click()`);
    await waitFor("!!document.querySelector('.modal.detail .btn.primary')");
    await sleep(2500);
    shot('shots/episodes-1-fiche.png');
    await ev("document.querySelector('.modal.detail .btn.primary').click()");
    await sleep(10000);
    key(127); // pause : les commandes restent affichées et l'écran ne bouge plus (uiautomator attend une image stable)
    await sleep(1000);
    let zone = null;
    if (support === 'tv') { // icônes sans texte : une seule piste audio, la rangée du bas commence donc par « Épisodes »
      for (const k of [19, 20, 20, 23]) { key(k); await sleep(500); }
    }
    for (let i = 0; i < 4 && !zone && support !== 'tv'; i++) {
      if (i) { showControls(); await sleep(700); }
      try { adb('shell', 'uiautomator', 'dump', '/sdcard/ui.xml'); } catch { /* écran animé */ }
      const xml = adb('shell', 'cat', '/sdcard/ui.xml').toString();
      zone = /(?:text|content-desc)="Épisodes"[^>]*bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"/.exec(xml);
      if (!zone) console.log('bouton Épisodes introuvable :', [...xml.matchAll(/(?:text|content-desc)="([^"]+)"/g)].map((m) => m[1]).join(' | ').slice(0, 300));
    }
    if (zone || support === 'tv') {
      if (zone) adb('shell', 'input', 'tap', String((+zone[1] + +zone[3]) >> 1), String((+zone[2] + +zone[4]) >> 1));
      await sleep(3500);
      shot('shots/episodes-2-panneau.png');
      // Liste des saisons, saison 2, puis retour à la saison 1 pour la suite.
      if (support === 'tv') {
        key(21); await sleep(2000); shot('shots/episodes-2b-saisons.png');
        key(20); await sleep(500); key(23); await sleep(2500); shot('shots/episodes-2c-saison2.png');
        key(21); await sleep(1500); key(19); await sleep(500); key(23); await sleep(2000);
      } else {
        const touch = async (re) => {
          let xml = '';
          for (let i = 0; i < 3 && !xml; i++) {
            try { adb('shell', 'rm', '-f', '/sdcard/ui.xml'); adb('shell', 'uiautomator', 'dump', '/sdcard/ui.xml'); xml = adb('shell', 'cat', '/sdcard/ui.xml').toString(); } catch { await sleep(2000); } // écran animé
          }
          const m = new RegExp(`text="${re}"[^>]*bounds="\\[(\\d+),(\\d+)\\]\\[(\\d+),(\\d+)\\]"`).exec(xml);
          if (!m) { console.log('introuvable : ' + re); return; }
          adb('shell', 'input', 'tap', String((+m[1] + +m[3]) >> 1), String((+m[2] + +m[4]) >> 1));
          await sleep(2500);
        };
        await touch('‹ +Saison 1'); shot('shots/episodes-2b-saisons.png');
        await touch('Saison 2'); shot('shots/episodes-2c-saison2.png');
        await touch('‹ +Saison 2'); await touch('Saison 1');
      }
      for (let i = 0; i < 6; i++) { key(20); await sleep(300); }
      await sleep(2500);
      shot('shots/episodes-3-bas.png');
      if (support === 'tv') { // épisode 3 entamé (90 s) : il doit reprendre vers 1:30
        for (let i = 0; i < 4; i++) { key(19); await sleep(300); }
        key(23); await sleep(8000); key(127); await sleep(1500);
        shot('shots/episodes-4-reprise.png');
      }
    }
  } catch (e) { console.log('panneau Épisodes : ' + e.message.slice(0, 120)); diag('épisodes'); }
  await home();
  sheet('EPISODES', /^episodes-.*\.png$/, 960, 540, '2x3', 5);
}

// Direct : bandeau, changement de chaîne, parcours complet des boutons à la télécommande (ou au doigt), liste des chaînes, retour au direct (DIRECT dans le journal).
async function liveShots(engine) {
  let n = 0;
  const snap = async (name, ms = 700) => { await sleep(ms); shot(`shots/direct-${engine}-${String(++n).padStart(2, '0')}-${name}.png`); };
  try {
    await setup(engine);
    await ev("document.querySelector('.tab[data-tab=\"live\"]').click()");
    const card = "[...document.querySelectorAll('.card, .cr')].find((c) => c._item && c._item.name === 'Banc sport 1')";
    await waitFor(`!!(${card})`);
    await ev(`(${card}).click()`);
    if (support === 'tv') {
      // Télécommande Google TV : flèches, OK et Retour seulement. Les flèches ne changent jamais de chaîne.
      const seen = () => ev("(() => { const f = document.querySelector('.focus'); return f && f._item ? f._item.name : f ? f.className : ''; })()");
      await sleep(2500); await snap('ouverture', 0);
      await sleep(8000); await snap('masque', 0);
      key(20); await snap('bas-chaines');
      key(19); key(19); await snap('haut-retour');
      key(22); await snap('haut-recul');
      key(20); key(20); key(22); await snap('bas-droite');
      await sleep(8000); key(19); await snap('haut-lecture');
      await sleep(500); key(21); await sleep(1500); key(21); await snap('recul', 1200);
      key(20); key(21); await snap('revenir-choisi');
      key(23); await snap('direct-repris', 1500);
      key(20); key(23); await snap('liste-chaines', 1500);
      key(20); key(20); key(23); await snap('chaine-choisie', 2500);
      key(4); await snap('retour-liste', 2000); // bandeau encore affiché : un seul Retour suffit
      console.log(`direct ${engine} : après Retour, ${inPlayer() ? 'encore dans le lecteur' : 'application'}, sélection « ${await seen()} »`);
      key(23); await sleep(6500); key(20); for (let i = 0; i < 4; i++) key(22);
      key(23); await snap('reglages', 1200);
      key(4); await snap('retour-reglages');
    } else {
      await sleep(3500); await snap('ouverture', 0);
      await sleep(6000); showControls(); await snap('commandes');
      const png = adb('exec-out', 'screencap', '-p'); // rangée du bas : direct, verrou, chaînes, audio (l'écran bouge sans arrêt, uiautomator ne répond pas)
      adb('shell', 'input', 'tap', String(Math.round(png.readUInt32BE(16) * 0.64)), String(Math.round(png.readUInt32BE(20) * 0.918))); await snap('liste-chaines', 1500);
      key(4); await snap('fermee', 1200);
    }
    console.log(`direct ${engine} : au premier plan ${inPlayer() ? 'lecteur' : front()}`);
  } catch (e) { console.log(`direct ${engine} : ${e.message.slice(0, 120)}`); diag('direct ' + engine); }
  await home();
}
// Page Chaînes, interface de la télévision (vraie TV, ou « Mode TV » du téléphone) : la chaîne sélectionnée joue dans la vignette, OK la passe
// en plein écran et Retour l'y ramène avec le même lecteur (« lecteurs créés » : un seul par chaîne). `tap` : touches de la télécommande à l'écran.
async function miniShots(label, tap) {
  let n = 0;
  const snap = async (name, ms = 700) => { await sleep(ms); shot(`shots/direct-${label}-${String(++n).padStart(2, '0')}-${name}.png`); };
  const press = tap || key, inits = () => (adb('logcat', '-d', '-s', 'ExoPlayerImpl:I').toString().match(/: Init /g) || []).length;
  const state = () => ev("(() => { const f = document.querySelector('.focus'), a = document.querySelector('.cr.air, .cr.tune'); return (f && f._item ? f._item.name : f ? f.className : '') + ' / ' + (a ? a._item.name + (a.classList.contains('air') ? ' joue' : ' charge') : 'rien'); })()");
  try {
    adb('logcat', '-c');
    await ev("document.querySelector('.tab[data-tab=\"live\"]').click()");
    await waitFor("!!document.querySelector('.cr')");
    await sleep(1500);
    await ev("window.__nav && window.__nav.focus(document.querySelector('.cr'))");
    press(20); await sleep(300); press(20); await sleep(300); press(20); await waitFor("!!document.querySelector('.cr.air')", 20000).catch(() => {});
    await snap('vignette', 1500); console.log(`vignette ${label} : ${await state()}, lecteurs créés ${inits()}`);
    const before = inits();
    press(23); await snap('plein-ecran-debut', 900); await snap('plein-ecran', 3000);
    console.log(`vignette ${label} : OK, ${inPlayer() ? 'lecteur' : front()}, lecteurs créés en plus ${inits() - before}`);
    await sleep(5000); press(4); await sleep(1500); if (inPlayer()) { press(4); await sleep(1500); }
    await snap('retour', 500); console.log(`vignette ${label} : Retour, ${inPlayer() ? 'encore dans le lecteur' : 'page'}, ${await state()}, lecteurs créés en plus ${inits() - before}`);
    press(19); await snap('chaine-du-dessus', 4000); console.log(`vignette ${label} : haut, ${await state()}, lecteurs créés en plus ${inits() - before}`);
    press(21); await snap('menu', 1200); console.log(`vignette ${label} : menu, ${await state()}`);
  } catch (e) { console.log(`vignette ${label} : ${e.message.slice(0, 160)}`); diag('vignette ' + label); }
  await home();
}
// « Mode TV » du téléphone : activé comme dans Réglages, Avancé, parcouru avec la télécommande à l'écran, puis retiré.
async function tvModeShots() {
  const swap = async (on) => { await ev(`window.Capacitor.nativePromise('NativePlayer', 'tvMode', { on: ${on} })`).catch(() => {}); try { ws.close(); } catch { /* déjà fermée */ } await sleep(9000); ws = await connect(); attach(); await waitFor("!!document.querySelector('.tab')", 60000); await sleep(2000); };
  try {
    await setup('exo'); await swap(true);
    const png = adb('exec-out', 'screencap', '-p'), w = png.readUInt32BE(16), h = png.readUInt32BE(20), tv = Math.min(h * 16 / 9, w - h * 0.36), pw = w - tv, big = Math.min(pw * 0.44, h * 0.3), x = tv + pw / 2, y = h * 0.44;
    const at = { 19: [x, y - big * 0.72], 20: [x, y + big * 0.72], 21: [x - big * 0.72, y], 22: [x + big * 0.72, y], 23: [x, y], 4: [x, y + big + big * 0.36 * 1.75] };
    shot('shots/direct-modetv-00-accueil.png');
    console.log(`mode TV : écran ${w}x${h}, page ${await ev("innerWidth + 'x' + innerHeight + ' ' + document.documentElement.className")}`);
    await miniShots('modetv', (k) => adb('shell', 'input', 'tap', ...at[k].map((v) => String(Math.round(v)))));
    await swap(false);
    shot('shots/direct-modetv-99-telephone.png');
    console.log(`mode TV retiré : page ${await ev("innerWidth + 'x' + innerHeight + ' ' + document.documentElement.className")}`);
  } catch (e) { console.log(`mode TV : ${e.message.slice(0, 160)}`); diag('mode TV'); }
}
// Aperçu d'image pendant l'avance (« [apercu] ») : délai entre l'appui et l'image, lu dans le journal FluxFrame ; planche APERCU.
async function previewShots() {
  const film = "[...document.querySelectorAll('.card')].find((c) => c._item && c._item.name === 'Banc film long')";
  let n = 0;
  const snap = (name) => shot(`shots/apercu-${String(++n).padStart(2, '0')}-${name}.png`);
  const said = (what) => { console.log(`aperçu : ${what}`); for (const m of adb('logcat', '-d', '-s', 'FluxFrame:I', 'FluxSeek:I').toString().matchAll(/(\d\d:\d\d\.\d+).*?Flux(?:Frame|Seek)\s*: (.*)/g)) console.log(`  ${m[1]} ${m[2]}`); adb('logcat', '-c'); };
  try {
    await setup('exo');
    await ev("document.querySelector('.tab[data-tab=\"movies\"]').click()"); await waitFor(`!!(${film})`);
    await ev(`(${film}).click()`); await waitFor("!!document.querySelector('.modal.detail .btn.primary')"); await sleep(800);
    adb('logcat', '-c'); await ev("document.querySelector('.modal.detail .btn.primary').click()");
    await sleep(25000); said('lecture lancée depuis 25 s');
    if (support === 'tv') {
      key(22); await sleep(500); snap('un-appui'); await sleep(4500); said('droite, une fois');
      for (let i = 0; i < 4; i++) { key(22); await sleep(350); } snap('quatre-appuis'); await sleep(5000); said('droite, quatre fois');
      key(21); await sleep(400); snap('gauche'); await sleep(4500); said('gauche, une fois');
      for (let i = 0; i < 25; i++) key(22); snap('vingt-cinq'); await sleep(900); snap('vingt-cinq-pose'); await sleep(5000); said('droite, vingt-cinq fois de suite');
      for (let i = 0; i < 6; i++) { key(21); await sleep(350); } snap('retour'); await sleep(5000); said('gauche, six fois');
    } else {
      const png = adb('exec-out', 'screencap', '-p'), w = png.readUInt32BE(16), h = png.readUInt32BE(20);
      showControls(); await sleep(700); // les commandes se masquent seules : le doigt suit tout de suite
      const y = String(Math.round(h * +(process.env.BARRE || 0.812)));
      const drag = spawn('adb', ['shell', 'input', 'swipe', String(Math.round(w * 0.2)), y, String(Math.round(w * 0.6)), y, '5000']), lifted = new Promise((ok) => drag.on('exit', ok));
      await sleep(2000); snap('doigt'); await sleep(1800); snap('doigt-2'); await lifted; await sleep(3000); said('glissement de 5 s');
    }
    if (support === 'tv') for (const name of ['Banc MP4 standard', 'Banc MKV dernière génération', 'Banc AVI ancien', 'Banc film long']) { // autres formats : une image, ou la vidéo qui suit la barre
      await home(); await ev("document.querySelectorAll('.modal').forEach((m) => m._close && m._close())");
      const other = `[...document.querySelectorAll('.card')].find((c) => c._item && c._item.name === '${name}')`;
      await waitFor(`!!(${other})`); await ev(`(${other}).click()`); await waitFor("!!document.querySelector('.modal.detail .btn.primary')"); await sleep(800);
      if (name === 'Banc film long') adb('shell', 'setprop', 'log.tag.FluxLeger', 'DEBUG'); // mode léger : images gardées compressées, décodées à l'avance
      adb('logcat', '-c'); await ev("document.querySelector('.modal.detail .btn.primary').click()"); await sleep(name === 'Banc film long' ? 30000 : 14000);
      for (let i = 0; i < 3; i++) { key(22); await sleep(300); } await sleep(300); snap('format'); await sleep(3500); said(name);
    }
    snap('lecture'); console.log(`aperçu : au premier plan ${inPlayer() ? 'lecteur' : front()}`);
  } catch (e) { console.log('aperçu : ' + e.message.slice(0, 160)); diag('aperçu'); }
  console.log('aperçu, demandes au serveur : ' + readFileSync('shots/serveur.log', 'utf8').split('\n').filter((l) => /film long/.test(l)).length);
  await home();
  sheet('APERCU', /^apercu-.*\.png$/, 800, 450, '2x4', 4);
}
// Début chargé depuis la fiche (« [debut] ») : du clic sur Lecture à la première image, sans et avec attente sur la fiche, depuis le début puis en reprise.
async function aheadShots() {
  const film = (name) => `[...document.querySelectorAll('.card')].find((c) => c._item && c._item.name === '${name}')`;
  const lines = (...tags) => adb('logcat', '-d', '-v', 'epoch', '-s', ...tags.map((t) => t + ':I')).toString().split('\n').filter((l) => / I Flux/.test(l));
  const calls = () => readFileSync('shots/serveur.log', 'utf8').split('\n').filter((l) => /film long/.test(l));
  const once = async (name, stay, label) => {
    await ev("document.querySelectorAll('.modal').forEach((m) => m._close && m._close())"); await sleep(800);
    await waitFor(`!!(${film(name)})`);
    adb('logcat', '-c'); const before = calls().length;
    await ev(`(${film(name)}).click()`); await waitFor("!!document.querySelector('.modal.detail .btn.primary')");
    await sleep(stay); const ready = calls().length, button = await ev("document.querySelector('.modal.detail .btn.primary').textContent");
    const t0 = await ev("(() => { const t = Date.now(); document.querySelector('.modal.detail .btn.primary').click(); return t; })()");
    let first = null;
    for (let i = 0; i < 40 && !first; i++) { await sleep(500); first = lines('FluxStart')[0]; }
    console.log(`debut : ${label} [${button}] : première image ${first ? Math.round(parseFloat(first) * 1000 - t0) + ' ms après le clic' : 'JAMAIS'} ; demandes au serveur ${ready - before} sur la fiche, ${calls().length - ready} ensuite`);
    for (const l of lines('FluxAhead', 'FluxStart')) console.log('  ' + l.trim().slice(0, 160));
    await sleep(2000); shot('shots/a.png'); await sleep(20000); shot('shots/b.png'); // au-delà des 15 s chargées d'avance : la suite arrive bien du serveur
    console.log('  image après 22 s : ' + (alive('shots/a.png', 'shots/b.png').ok ? 'bouge' : 'FIGÉE'));
    for (const l of calls().slice(before)) console.log('  ' + l);
  };
  try {
    await setup('exo');
    await ev("document.querySelector('.tab[data-tab=\"movies\"]').click()");
    for (const [name, stay, label] of [['Banc film long', 100, 'clic immédiat'], ['Banc MP4 standard', 100, 'MP4, clic immédiat'], ['Banc MP4 standard', 9000, 'MP4, fiche affichée 9 s']]) { await once(name, stay, label); await home(); }
    // Reprise loin dans le film, puis film neuf : la position enregistrée est posée à la main.
    await once('Banc film long', 100, 'reprise, clic immédiat'); await home();
    await once('Banc film long', 12000, 'reprise, fiche affichée 12 s'); await home();
    await ev("localStorage.removeItem('prog'); location.reload()"); await sleep(4000); await waitFor("!!document.querySelector('.tab')", 60000);
    await ev("document.querySelector('.tab[data-tab=\"movies\"]').click()");
    await once('Banc film long', 12000, 'début, fiche affichée 12 s'); await home();
    // Fiche refermée pendant le chargement : il s'arrête.
    await ev("document.querySelectorAll('.modal').forEach((m) => m._close && m._close())"); await sleep(800); adb('logcat', '-c');
    await ev(`(${film('Banc MKV deux langues')}).click()`); await sleep(1700); await ev("document.querySelectorAll('.modal').forEach((m) => m._close && m._close())"); await sleep(2500);
    console.log('debut : fiche refermée aussitôt'); for (const l of lines('FluxAhead')) console.log('  ' + l.trim().slice(0, 160));
  } catch (e) { console.log('debut : ' + e.message.slice(0, 200)); diag('debut'); }
}
// Abonnement à une seule connexion : la fiche ne doit rien demander de la vidéo ; avec deux, le début se charge.
async function aheadRoom() {
  try {
    await setup('exo');
    for (const [max, want] of [[1, false], [2, true]]) {
      await ev(`localStorage.setItem('acctInfo', JSON.stringify({ exp: 0, status: 'Active', max: ${max}, on: 0, now: 0 }))`);
      await ev("document.querySelector('.tab[data-tab=\"movies\"]').click()");
      const card = "[...document.querySelectorAll('.card')].find((c) => c._item && c._item.name === 'Banc MKV deux langues')";
      await waitFor(`!!(${card})`); adb('logcat', '-c'); await ev(`(${card}).click()`); await sleep(6000);
      const got = /FluxAhead\s*: prêt/.test(adb('logcat', '-d', '-s', 'FluxAhead:I').toString());
      results.push({ engine: 'exo', name: `Début d'avance, ${max} connexion${max > 1 ? 's' : ''}`, want: want ? 'chargé' : 'rien', got: got ? 'chargé' : 'rien', image: '-', ok: got === want });
      console.log(`${got === want ? 'OK   ' : 'ÉCART'} début d'avance, ${max} connexion(s) : ${got ? 'chargé' : 'rien'}`);
      await ev("document.querySelectorAll('.modal').forEach((m) => m._close && m._close())"); await sleep(1000);
    }
  } catch (e) { results.push({ engine: 'exo', name: 'Début d\'avance', want: '', got: e.message.slice(0, 80), image: '-', ok: false }); diag('début d\'avance'); }
}
if (process.env.SEUL === 'debut') { await aheadShots(); ws.close(); server.kill(); await new Promise((ok) => process.stdout.write('\n', ok)); await sleep(1500); process.exit(0); }
if (process.env.SEUL === 'apercu') { await previewShots(); ws.close(); server.kill(); await new Promise((ok) => process.stdout.write('\n', ok)); await sleep(1500); process.exit(0); }
if (process.env.SEUL === 'direct') { // essai court : « [direct] » dans le message du commit
  await liveShots('exo');
  if (support === 'phone') await tvModeShots(); else await miniShots('mini');
  sheet('DIRECT', /^direct-.*\.png$/, 800, 450, support === 'tv' ? '3x7' : '3x5', 4);
  ws.close(); server.kill(); await new Promise((ok) => process.stdout.write('\n', ok)); await sleep(1500); process.exit(0);
}

const FILMS = ['Banc MP4 standard', 'Banc MKV deux langues', 'Banc MKV dernière génération', 'Banc AVI ancien', 'Banc WMV ancien'];
await episodesShots();
if (process.env.SEUL === 'episodes') { ws.close(); server.kill(); await new Promise((ok) => process.stdout.write('\n', ok)); await sleep(1500); process.exit(0); } // essai court : « [panneau] » dans le message du commit
for (const engine of ['exo', 'vlc']) {
  try { await setup(engine); } catch (e) { diag(`préparation ${engine} : ${e.message.slice(0, 80)}`); }
  const other = engine === 'exo' ? 'vlc' : 'exo';
  for (const name of FILMS) await play(engine, 'movies', name, engine === 'exo' && name === 'Banc WMV ancien' ? ['exo', 'vlc'] : [engine], true);
  await play(engine, 'movies', 'Banc fichier absent', [engine, other], false); // les deux essaient, puis le message d'erreur
  await play(engine, 'live', 'Chaîne d’essai', [engine], true);
  await play(engine, 'series', 'Banc série', [engine], true);
  await screens(engine, 'movies', 'Banc MKV deux langues', 'a-film', true);
  await screens(engine, 'series', 'Banc série', 'b-serie', false);
}
// Police des sous-titres : même film, mêmes réglages voyants, une capture par police et par moteur (à comparer à l'œil, sans verdict).
for (const engine of ['exo', 'vlc']) {
  for (const subFont of ['sans', 'serif', 'mono', 'gras-haut']) { // « gras-haut » : police moderne, en gras, position haute
    try {
      await setup(engine, { audioMode: 'vostfr', subSize: 'xl', subColor: 'yellow', subBg: 'box', subFont: subFont === 'gras-haut' ? 'sans' : subFont, subBold: subFont === 'gras-haut', subPos: subFont === 'gras-haut' ? 'high' : 'mid' });
      await screens(engine, 'movies', 'Banc MKV deux langues', 'police-' + subFont, false);
    } catch (e) { console.log(`police ${engine} ${subFont} : ${e.message.slice(0, 80)}`); }
  }
}

// Appui long sur la télécommande (TV) : la touche est vraiment maintenue (évènements d'entrée du noyau ; Android fabrique lui-même les répétitions).
// Mesure : positions validées par le lecteur (journal FluxSeek). Film de 150 s : début (flèche gauche), 2 s de maintien, puis maintien jusqu'à la fin.
const holds = [];
async function holdTests() {
  try { console.log('adb root :', adb('root').toString().trim()); await sleep(4000); adb('wait-for-device'); await sleep(2000); } catch (e) { console.log('adb root impossible :', e.message.slice(0, 80)); }
  let dev = (adb('shell', 'getevent', '-p').toString().split(/\n(?=add device)/).find((b) => /KEY \([^)]*\)[\s\S]*\b0069\b|\b0069\b/.test(b) && /\b006a\b/.test(b)) || '').match(/(\/dev\/input\/event\d+)/);
  const rec = (name, ok, got) => { holds.push({ name, ok, got }); console.log(`${ok ? 'OK   ' : 'ÉCART'} appui long : ${name} : ${got}`); };
  if (!dev) dev = [null, '/dev/input/event0'];
  // Sans droits administrateur sur l'émulateur : les évènements passent par la console de l'émulateur (la répétition de touche est fabriquée par Android).
  const send = (code, v) => { try { const o = adb('emu', 'event', 'send', `1:${code}:${v}`, '0:0:0').toString().trim().replace(/\s+/g, ' '); if (!send.said) { send.said = true; console.log('console émulateur :', o.slice(0, 120)); } } catch (e) { adb('shell', 'sendevent', dev[1], '1', String(code), String(v)); adb('shell', 'sendevent', dev[1], '0', '0', '0'); } };
  const hold = async (code, ms) => { send(code, 1); await sleep(ms); send(code, 0); await sleep(2500); };
  const seeks = () => [...adb('logcat', '-d', '-s', 'FluxSeek:I').toString().matchAll(/valide (-?\d+) \/ (-?\d+)/g)].map((m) => [+m[1] / 1000, +m[2] / 1000]);
  const RIGHT = 106, LEFT = 105;
  try {
    await setup('exo');
    await ev("document.querySelector('.tab[data-tab=\"movies\"]').click()");
    const card = "[...document.querySelectorAll('.card')].find((c) => c._item && c._item.name === 'Banc MP4 standard')";
    await waitFor(`!!(${card})`);
    await ev(`(${card}).click()`);
    await waitFor("!!document.querySelector('.modal.detail .btn.primary')");
    await sleep(800);
    await ev("document.querySelector('.modal.detail .btn.primary').click()");
    await sleep(12000);
    adb('logcat', '-c');
    key(22); await sleep(2500); // témoin : un appui normal doit être validé par le lecteur (sinon le journal FluxSeek est en cause)
    console.log('témoin appui court :', JSON.stringify(seeks()));
    adb('logcat', '-c');
    await hold(LEFT, 3000); // au début : reste à 0, sans erreur
    let l = seeks().pop();
    rec('début, flèche gauche maintenue 3 s', !!l && l[0] === 0 && inPlayer(), l ? `position ${l[0]} s` : 'aucune validation');
    adb('logcat', '-c');
    await hold(RIGHT, 2000);
    l = seeks().pop();
    rec('flèche droite maintenue 2 s', !!l && l[0] > 40 && l[0] < l[1] - 1, l ? `position ${l[0]} s sur ${l[1]} s` : 'aucune validation');
    adb('logcat', '-c');
    await hold(RIGHT, 6000);
    l = seeks().pop();
    rec('fin de vidéo, flèche droite maintenue 6 s', !!l && l[0] <= l[1] && l[0] > l[1] - 5 && adb('shell', 'pidof', PKG).toString().trim() !== '', l ? `position ${l[0]} s sur ${l[1]} s` : 'aucune validation');
    shot('shots/appui-long-fin.png');
  } catch (e) { rec('essai', false, 'erreur : ' + e.message.slice(0, 100)); diag('appui long'); }
  await home();
}
await aheadRoom();
if (support === 'tv') await holdTests();

// Fin d'épisode dans le vrai lecteur : pastilles « Voir le générique » / « Épisode suivant » à plusieurs tailles d'écran et de texte,
// commandes affichées ou masquées. Le lecteur est mené près de la fin avec les flèches (10 s par appui), puis captures (planche FIN dans le journal).
async function endShots() {
  const configs = support === 'tv'
    ? [{ name: 'tv' }, { name: 'tv-texte', font: '1.3' }]
    : [{ name: 'pixel5' }, { name: 'petit', size: '480x854', density: '240' }, { name: 'texte', font: '1.3' }, { name: 'tablette', size: '1600x2560', density: '320' }];
  for (const c of configs) {
    try {
      if (c.size) { adb('shell', 'wm', 'size', c.size); adb('shell', 'wm', 'density', c.density); }
      if (c.font) adb('shell', 'settings', 'put', 'system', 'font_scale', c.font);
      await sleep(2500);
      if (c.size || c.font) { // l'écran change : l'application est relancée et la page rouverte
        adb('shell', 'am', 'force-stop', PKG);
        adb('shell', 'am', 'start', '-W', '-n', PKG + '/.MainActivity');
        ws.close(); ws = await connect(); attach();
        await sleep(2000);
      }
      await setup('exo', { audioMode: 'vostfr', subSize: 'xl', subBg: 'box' }); // sous-titres affichés pendant toute la fin d'épisode
      await ev("document.querySelector('.tab[data-tab=\"series\"]').click()");
      const card = "[...document.querySelectorAll('.card')].find((x) => x._item && x._item.name === 'Banc série sous-titres')";
      await waitFor(`!!(${card})`);
      await ev(`(${card}).click()`);
      await waitFor("!!document.querySelector('.modal.detail .btn.primary')");
      await sleep(800);
      await ev("document.querySelector('.modal.detail .btn.primary').click()");
      await sleep(12000);
      for (let i = 0; i < 12; i++) { adb('shell', 'input', 'keyevent', '22'); await sleep(350); } // ≈ 130 s sur 150 s : la carte apparaît à 20 s de la fin
      await sleep(support === 'tv' ? 6500 : 4500); // commandes masquées
      shot(`shots/fin-${c.name}-1-masquees.png`);
      showControls();
      await sleep(700);
      shot(`shots/fin-${c.name}-2-commandes.png`);
      if (support === 'tv') { key(4); await sleep(1200); shot(`shots/fin-${c.name}-3-generique.png`); } // Retour = « Voir le générique »
    } catch (e) { console.log(`fin d'épisode ${c.name} : ${e.message.slice(0, 100)}`); diag('fin ' + c.name); }
    await home();
    if (c.size) { adb('shell', 'wm', 'size', 'reset'); adb('shell', 'wm', 'density', 'reset'); }
    if (c.font) adb('shell', 'settings', 'put', 'system', 'font_scale', '1.0');
  }
}
await endShots();
await liveShots('exo');
ws.close();
server.kill();

const title = `Lecteurs Android (${support === 'tv' ? 'TV' : 'téléphone'}) : ${results.filter((r) => r.ok).length}/${results.length} comme attendu`;
const table = ['| Réglage | Titre | Moteurs ouverts | Image | Attendu |', '|---|---|---|---|---|',
  ...results.map((r) => `| ${r.engine} | ${r.name} | ${r.got} | ${r.image} | ${r.ok ? '✓' : r.want} |`)].join('\n');
console.log('\n' + title);
if (holds.length) console.log('Appui long : ' + holds.map((h) => (h.ok ? '✓ ' : '✗ ') + h.name + ' (' + h.got + ')').join(' ; '));
if (holds.length && process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, `### Appui long (TV)\n\n${holds.map((h) => `- ${h.ok ? '✓' : '✗'} ${h.name} : ${h.got}`).join('\n')}\n`);
if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, `## ${title}\n\n${table}\n`);
// Planche des captures dans le journal (les artefacts ne sont pas toujours téléchargeables) : mires de test uniquement, rien de privé.
// Chaque capture est d'abord mise à la même taille : une capture en portrait dans le lot faisait échouer la planche entière.
function sheet(tag, match, width, height, tile, quality) {
  const dir = `shots/${tag}`;
  mkdirSync(dir, { recursive: true });
  readdirSync('shots').filter((f) => match.test(f)).sort().forEach((f, i) => spawnSync('ffmpeg', ['-y', '-i', `shots/${f}`, '-vf', `scale=${width}:${height}:force_original_aspect_ratio=decrease,pad=${width}:${height}:-1:-1`, `${dir}/${String(i).padStart(2, '0')}.png`]));
  spawnSync('ffmpeg', ['-y', '-pattern_type', 'glob', '-i', `${dir}/*.png`, '-vf', `tile=${tile}:padding=6`, '-frames:v', '1', '-q:v', String(quality), `${dir}.jpg`]);
  try { readFileSync(`${dir}.jpg`).toString('base64').match(/.{1,8000}/g).forEach((l) => console.log(`${tag}:${l}`)); } catch { /* pas de planche */ }
}
sheet('PLANCHE', /^\d.*\.png$/, 384, 216, '4x4', 7);
// Seconde planche : une ligne par moteur (ExoPlayer en haut, VLC en bas), mêmes écrans dans le même ordre.
sheet('VISUEL', /^ui-.*-[ab]-.*\.png$/, 640, 360, '4x2', 5);
// Troisième planche : polices des sous-titres (ExoPlayer en haut, VLC en bas ; ordre : gras-haut, mono, sans, serif).
sheet('DIRECT', /^direct-.*\.png$/, 800, 450, support === 'tv' ? '3x7' : '3x5', 4);
sheet('FIN', /^fin-.*\.png$/, 640, 360, '3x4', 6);
sheet('POLICE', /^ui-.*-police-.*\.png$/, 640, 360, '4x2', 5);
process.exitCode = results.every((r) => r.ok) ? 0 : 1; // sans process.exit : la fin du journal (planche) serait coupée

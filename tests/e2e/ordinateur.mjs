// Le vrai logiciel de bureau construit (Windows, Linux, Mac), lancé tel quel et piloté par le port de débogage de Chromium. Sous Linux : avec xvfb-run.
//   node tests/e2e/ordinateur.mjs lecture <exécutable ou AppImage>                 ouverture, puis lecture d'une courte vidéo jusqu'au bout
//   node tests/e2e/ordinateur.mjs appui-long <exécutable ou AppImage>             flèche droite/gauche maintenue (xdotool) sur une vidéo de 20 min : vitesse, début, fin
//   node tests/e2e/ordinateur.mjs fin-episode <exécutable ou AppImage>            carte de fin d'épisode (deux épisodes de 150 s) en plein écran et en fenêtre réduite, commandes visibles ou masquées
//   node tests/e2e/ordinateur.mjs telechargement <exécutable ou AppImage>       films du faux serveur (tools/testbed) : pause, file d'attente, coupure, fermeture, puis vraie lecture serveur arrêté
//   node tests/e2e/ordinateur.mjs maj <ancienne version installée> <latest.yml>   mise à jour intégrée vers la dernière version publiée (Windows, Linux)
import { execFileSync, spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, chmodSync, writeFileSync } from 'node:fs';
import http from 'node:http';
import net from 'node:net';
import os from 'node:os';
import { readdirSync, statSync } from 'node:fs';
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
if (process.platform === 'linux') { try { chmodSync(image, 0o755); } catch { /* déjà exécutable, à un autre utilisateur */ } }
const lancer = () => spawn(image, ['--remote-debugging-port=' + PORT], { stdio: 'inherit', detached: true });
let appli = lancer();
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

// Appui long : la vraie touche est maintenue (xdotool sur l'écran virtuel, la répétition est celle du serveur X) ; la position vient du socket de mpv.
async function appuiLong() {
  const ev = await page();
  const x = (...a) => execFileSync('xdotool', a, { env: process.env });
  const DUREE = 1200;
  mkdirSync('/tmp/appui', { recursive: true });
  execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-f', 'lavfi', '-i', `testsrc2=size=320x180:rate=5:duration=${DUREE}`, '-f', 'lavfi', '-i', `sine=frequency=440:duration=${DUREE}`, '-c:v', 'libx264', '-g', '10', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-shortest', '/tmp/appui/long.mp4']);
  const data = readFileSync('/tmp/appui/long.mp4');
  const server = http.createServer((q, r) => {
    const m = /bytes=(\d+)-(\d*)/.exec(q.headers.range || ''), a = m ? +m[1] : 0, b = m && m[2] ? +m[2] : data.length - 1;
    r.writeHead(m ? 206 : 200, { 'content-type': 'video/mp4', 'accept-ranges': 'bytes', 'content-length': b - a + 1, ...(m ? { 'content-range': `bytes ${a}-${b}/${data.length}` } : {}) });
    r.end(data.subarray(a, b + 1));
  });
  await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
  let fini = null;
  ev(`window.fluxDesktop.play({ urls: ['http://127.0.0.1:${server.address().port}/long.mp4'], titles: ['Long'] })`).then((s) => { fini = s; }, () => { fini = { erreur: true }; });
  // Des sockets de lectures précédentes peuvent traîner : on essaie les plus récentes jusqu'à une qui répond.
  const essai = (f) => new Promise((ok) => { const k = net.connect(f); k.once('connect', () => ok(k)); k.once('error', () => ok(null)); });
  const c = await attendre('socket de mpv', 40, async () => {
    for (const f of readdirSync(os.tmpdir()).filter((f) => /^flux-.*\.sock$/.test(f)).map((f) => path.join(os.tmpdir(), f)).sort((a, b) => statSync(b).mtimeMs - statSync(a).mtimeMs)) { const k = await essai(f); if (k) return k; }
    return null;
  });
  c.on('error', () => {});
  let tampon = '', n = 0; const att = new Map();
  c.on('data', (d) => { tampon += d; let i; while ((i = tampon.indexOf('\n')) >= 0) { const l = tampon.slice(0, i); tampon = tampon.slice(i + 1); try { const m = JSON.parse(l); if (att.has(m.request_id)) { att.get(m.request_id)(m); att.delete(m.request_id); } } catch { /* évènement */ } } });
  const cmd = (...command) => new Promise((ok) => { const id = ++n; att.set(id, ok); c.write(JSON.stringify({ command, request_id: id }) + '\n'); });
  const pos = async () => (await cmd('get_property', 'time-pos')).data;
  await attendre('lecture démarrée', 40, async () => (await pos()) > 1);
  await sleep(2000);
  const fen = x('search', '--onlyvisible', '--name', 'Potimarron TV').toString().trim().split('\n').pop(); // le lecteur est dans la fenêtre de l'application
  try { x('windowfocus', fen); } catch { /* sans gestionnaire de fenêtres */ }
  const tenir = async (touche, ms) => { x('keydown', touche); await sleep(ms); x('keyup', touche); await sleep(1500); };
  const res = []; const noter = (nom, ok, got) => { res.push(ok); console.log(`${ok ? 'OK   ' : 'ÉCART'} ${nom} : ${got}`); };
  await cmd('set_property', 'pause', true);
  await cmd('seek', '0', 'absolute');
  await sleep(800);
  let p = await pos();
  await tenir('Left', 3000);
  let q = await pos();
  noter('début : flèche gauche maintenue 3 s', q === 0 || (q >= 0 && q < 1), `de ${p} à ${q} s`);
  await tenir('Right', 150);
  p = await pos(); noter('un appui court = 10 s', p > 8 && p < 13, `${p} s`);
  await cmd('seek', '0', 'absolute'); await sleep(800);
  await tenir('Right', 2000); p = await pos();
  noter('flèche droite maintenue 2 s', p > 40 && p < 400, `${p} s sur ${DUREE} s`);
  await cmd('seek', '0', 'absolute'); await sleep(800);
  await tenir('Right', 6000); q = await pos();
  noter('flèche droite maintenue 6 s (plus vite qu\'à 2 s, sans dépasser)', q > 3 * p && q < DUREE, `${q} s sur ${DUREE} s`);
  // Échap : d'abord on sort du plein écran (la lecture continue), un second Échap ferme la lecture. Essayé en dernier pour la fermeture.
  await cmd('set_property', 'fullscreen', true); await sleep(2000);
  const fs0 = (await cmd('get_property', 'fullscreen')).data;
  await tenir('Escape', 100);
  const fs1 = (await cmd('get_property', 'fullscreen')).data;
  noter('Échap sort du plein écran sans fermer la lecture', fs0 === true && fs1 === false && fini === null, `plein écran ${fs0} puis ${fs1}, lecture ${fini === null ? 'ouverte' : 'fermée'}`);
  await tenir('Escape', 100);
  await attendre('lecture fermée par le second Échap', 15, async () => fini);
  noter('second Échap : la lecture se ferme', !!fini && !fini.ended, JSON.stringify(fini).slice(0, 100));
  capture('appui-long');
  server.close();
  if (res.includes(false)) throw new Error('mesures hors attente (voir ci-dessus)');
  return 'appui long conforme';
}

// Téléchargement hors connexion : tout passe par l'interface, puis le film est lu par mpv alors que le serveur est arrêté.
async function telechargement() {
  const res = [];
  const noter = (nom, ok, got) => { res.push(!!ok); console.log(`${ok ? 'OK   ' : 'ÉCART'} ${nom}${got === undefined ? '' : ' : ' + got}`); };
  let banc = null;
  const servir = async () => {
    banc = spawn(process.execPath, ['tools/testbed/server.mjs'], { stdio: 'ignore', env: { ...process.env, BANC_LENT: '1' } });
    await attendre('faux serveur', 120, async () => { try { return (await fetch('http://127.0.0.1:8765/player_api.php')).ok; } catch { return false; } });
  };
  await servir();
  let ev = await page();
  const acct = JSON.stringify({ server: 'http://127.0.0.1:8765', user: 'demo', pass: 'demo' }), st = JSON.stringify({ intro: false, introSound: false, sync: false, autoNext: false });
  await ev(`localStorage.setItem('acct', ${JSON.stringify(acct)}); localStorage.setItem('settings', ${JSON.stringify(st)}); setTimeout(() => location.reload(), 50); 1`);
  await sleep(2500);
  const vu = (quoi, s, x) => attendre(quoi, s, () => ev(x).catch(() => false));
  const fiche = async (nom) => {
    await ev("document.querySelectorAll('.modal').forEach((m) => m._close && m._close()); document.querySelector('.tab[data-tab=\"movies\"]').click(); 1");
    const carte = `[...document.querySelectorAll('.card')].find((c) => c._item && c._item.name === '${nom}')`;
    await vu('carte ' + nom, 30, `!!(${carte})`);
    await ev(`(${carte}).click(); 1`);
    await vu('bouton Télécharger', 15, "!!document.querySelector('.modal.detail .dl-b')");
  };
  const bouton = "((document.querySelector('.modal.detail .dl-b') || {}).textContent || '')", clic = () => ev("document.querySelector('.modal.detail .dl-b').click(); 1");
  const rec = (k) => ev(`JSON.stringify((JSON.parse(localStorage.getItem('downloads') || '{}'))['${k}'] || {})`).then(JSON.parse);
  await vu('accueil', 60, "!!document.querySelector('.tab')");
  noter('aucune icône sans téléchargement', await ev("!document.documentElement.classList.contains('has-dl') && getComputedStyle(document.querySelector('.dl-tab')).display === 'none'"));
  await fiche('Banc MP4 standard');
  await sleep(600); capture('dl-fiche');
  await clic();
  await vu('progression', 20, `/[1-9]\\d* %/.test(${bouton})`);
  await clic(); await vu('pause', 10, `/En pause/.test(${bouton})`);
  const p1 = await ev(bouton); await sleep(2000);
  noter('la pause tient', (await ev(bouton)) === p1, p1);
  await clic(); await vu('reprise', 10, `/^\\d+ %/.test(${bouton})`);
  // Un deuxième film attend son tour : une seule connexion à la fois.
  await fiche('Banc MKV deux langues'); await clic();
  await vu('attente', 10, `/En attente/.test(${bouton})`);
  noter('le deuxième film attend son tour', true);
  // Coupure du serveur en plein téléchargement : reprise seule, depuis l'endroit atteint.
  banc.kill(); await sleep(1500);
  const coupe = (await rec('m101')).done; await servir();
  const mieux = await attendre('reprise après coupure', 40, async () => { const d = await rec('m101'); return d.done > coupe + 300000 && d; });
  noter('reprise seule après une coupure', mieux.state === 'run', `${coupe} puis ${mieux.done}`);
  // Application fermée puis rouverte : le téléchargement repart tout seul.
  fermer(); await sleep(3000);
  appli = lancer(); ev = await page();
  await vu('accueil', 60, "!!document.querySelector('.tab')");
  await attendre('les deux films terminés après réouverture', 90, async () => (await rec('m101')).state === 'done' && (await rec('m102')).state === 'done');
  const a = await rec('m101'), b = await rec('m102');
  for (const [d, f] of [[a, '101.mp4'], [b, '102.mkv']]) {
    const bon = createHash('sha1').update(Buffer.from(await (await fetch('http://127.0.0.1:8765/movie/demo/demo/' + f)).arrayBuffer())).digest('hex');
    noter(`${f} identique à l'original`, createHash('sha1').update(readFileSync(d.path)).digest('hex') === bon, `${statSync(d.path).size} octets`);
  }
  noter('icône près des réglages', await ev("getComputedStyle(document.querySelector('.dl-tab')).display !== 'none'"));
  await ev("document.querySelector('.dl-tab').click(); 1");
  await vu('page Téléchargements', 10, "document.querySelectorAll('.dl-art.done').length === 2");
  await sleep(800); capture('dl-page');
  // Vraie lecture par mpv, serveur arrêté.
  banc.kill(); await sleep(1000);
  const avant = new Set(readdirSync(os.tmpdir()).filter((f) => /^flux-.*\.sock$/.test(f)));
  await ev("[...document.querySelectorAll('.dl-card')].find((c) => /MKV/.test(c.textContent)).querySelector('.dl-art').click(); 1");
  const c = await attendre('socket de mpv', 40, async () => {
    for (const f of readdirSync(os.tmpdir()).filter((f) => /^flux-.*\.sock$/.test(f) && !avant.has(f))) { const k = await new Promise((ok) => { const s = net.connect(path.join(os.tmpdir(), f)); s.once('connect', () => ok(s)); s.once('error', () => ok(null)); }); if (k) return k; }
    return null;
  });
  c.on('error', () => {});
  let tampon = '', n = 0; const att = new Map();
  c.on('data', (d) => { tampon += d; let i; while ((i = tampon.indexOf('\n')) >= 0) { const l = tampon.slice(0, i); tampon = tampon.slice(i + 1); try { const m = JSON.parse(l); if (att.has(m.request_id)) { att.get(m.request_id)(m.data); att.delete(m.request_id); } } catch { /* ligne incomplète */ } } });
  const cmd = (...command) => new Promise((ok) => { const id = ++n; att.set(id, ok); c.write(JSON.stringify({ command, request_id: id }) + '\n'); });
  await attendre('lecture démarrée', 40, async () => (await cmd('get_property', 'time-pos')) > 3);
  const pistes = await cmd('get_property', 'track-list'), chemin = await cmd('get_property', 'path');
  noter('lecture hors connexion du fichier', chemin === b.path, `${(await cmd('get_property', 'time-pos')).toFixed(1)} s lues`);
  noter('toutes les pistes gardées (2 sons, 1 sous-titre)', pistes.filter((t) => t.type === 'audio').length === 2 && pistes.filter((t) => t.type === 'sub').length === 1, pistes.map((t) => t.type + ' ' + (t.lang || '')).join(', '));
  capture('dl-lecture');
  c.write(JSON.stringify({ command: ['quit'] }) + '\n');
  await sleep(4000);
  noter('retour à la page après la lecture', await ev("!!document.querySelector('.dl-card')"));
  await ev("document.querySelectorAll('.modal').forEach((m) => m._close && m._close()); [...document.querySelectorAll('.dl-card')].find((c) => /MKV/.test(c.textContent)).querySelector('.dl-more').click(); 1");
  await sleep(500); capture('dl-suppression');
  await ev("[...document.querySelectorAll('.modal button')].find((b) => /Supprimer/.test(b.textContent)).click(); 1");
  await attendre('fichier effacé', 15, async () => { try { statSync(b.path); return false; } catch { return true; } });
  noter('suppression : le fichier est effacé', !(await rec('m102')).key);
  // Saison entière d'une série, depuis sa fiche : deux épisodes réunis sur une seule carte.
  await servir();
  await ev("document.querySelectorAll('.modal').forEach((m) => m._close && m._close()); document.querySelector('.tab[data-tab=\"series\"]').click(); 1");
  const serie = "[...document.querySelectorAll('.card')].find((c) => c._item && c._item.name === 'Banc série sous-titres')";
  await vu('carte de la série', 20, `!!(${serie})`);
  await ev(`(${serie}).click(); 1`);
  await vu('bouton de saison', 15, "!!document.querySelector('.modal.detail .dl-season')");
  await ev("document.querySelector('.modal.detail .dl-season').click(); 1");
  await vu('feuille', 5, "!!document.querySelector('.modal.seasons .sn-item')");
  await ev("document.querySelector('.modal.seasons .sn-item').click(); 1");
  await attendre('saison téléchargée', 60, async () => (await rec('e401')).state === 'done' && (await rec('e402')).state === 'done');
  await ev("document.querySelectorAll('.modal').forEach((m) => m._close && m._close()); document.querySelector('.dl-tab').click(); 1");
  await vu('carte de la série', 10, "[...document.querySelectorAll('.dl-card')].some((c) => /2 ép/.test(c.textContent))");
  await ev("[...document.querySelectorAll('.dl-card')].find((c) => /2 ép/.test(c.textContent)).querySelector('.dl-art').click(); 1");
  await sleep(600); capture('dl-serie');
  noter('saison téléchargée, épisodes réunis', (await ev("document.querySelectorAll('.dl-series .ds-row').length")) === 2);
  banc.kill();
  if (res.includes(false)) throw new Error('téléchargement : résultats hors attente (voir ci-dessus)');
  return 'téléchargement conforme';
}

// Fin d'épisode dans le vrai lecteur mpv : les pastilles ne doivent toucher ni la barre de lecture ni les commandes. Captures de l'écran virtuel (planche FINPC dans le journal).
async function finEpisode() {
  const ev = await page();
  const x = (...a) => execFileSync('xdotool', a, { env: process.env }).toString();
  const DUREE = 150;
  mkdirSync('/tmp/appui', { recursive: true });
  execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-f', 'lavfi', '-i', `testsrc2=size=640x360:rate=10:duration=${DUREE}`, '-f', 'lavfi', '-i', `sine=frequency=440:duration=${DUREE}`, '-c:v', 'libx264', '-g', '10', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-shortest', '/tmp/appui/ep.mp4']);
  const data = readFileSync('/tmp/appui/ep.mp4');
  const server = http.createServer((q, r) => {
    const m = /bytes=(\d+)-(\d*)/.exec(q.headers.range || ''), a = m ? +m[1] : 0, b = m && m[2] ? +m[2] : data.length - 1;
    r.writeHead(m ? 206 : 200, { 'content-type': 'video/mp4', 'accept-ranges': 'bytes', 'content-length': b - a + 1, ...(m ? { 'content-range': `bytes ${a}-${b}/${data.length}` } : {}) });
    r.end(data.subarray(a, b + 1));
  });
  await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
  const u = `http://127.0.0.1:${server.address().port}/ep.mp4`;
  // Vignettes : une image rouge et une bleue, servies à part.
  const vues = ['red', 'blue'].map((c) => { execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-f', 'lavfi', '-i', `color=${c}:size=300x169`, '-frames:v', '1', `/tmp/appui/${c}.jpg`]); return readFileSync(`/tmp/appui/${c}.jpg`); });
  const images = http.createServer((q, r) => { r.writeHead(200, { 'content-type': 'image/jpeg' }); r.end(vues[+q.url.slice(1)]); });
  await new Promise((ok) => images.listen(0, '127.0.0.1', ok));
  const v = `http://127.0.0.1:${images.address().port}/`;
  ev(`window.fluxDesktop.play({ urls: ['${u}', '${u}?2'], titles: ['Épisode 1', 'Épisode 2'], epis: ['S1 : E1 « Le début »', 'S1 : E2 « La suite »'], plots: ['Un court résumé.', ''], stills: ['${v}0', '${v}1'], autoNext: true })`).catch(() => {});
  const essai = (f) => new Promise((ok) => { const k = net.connect(f); k.once('connect', () => ok(k)); k.once('error', () => ok(null)); });
  const c = await attendre('socket de mpv', 40, async () => {
    for (const f of readdirSync(os.tmpdir()).filter((f) => /^flux-.*\.sock$/.test(f)).map((f) => path.join(os.tmpdir(), f)).sort((a, b) => statSync(b).mtimeMs - statSync(a).mtimeMs)) { const k = await essai(f); if (k) return k; }
    return null;
  });
  c.on('error', () => {});
  let tampon = '', n = 0; const att = new Map();
  c.on('data', (d) => { tampon += d; let i; while ((i = tampon.indexOf('\n')) >= 0) { const l = tampon.slice(0, i); tampon = tampon.slice(i + 1); try { const m = JSON.parse(l); if (att.has(m.request_id)) { att.get(m.request_id)(m); att.delete(m.request_id); } } catch { /* évènement */ } } });
  const cmd = (...command) => new Promise((ok) => { const id = ++n; att.set(id, ok); c.write(JSON.stringify({ command, request_id: id }) + '\n'); });
  await attendre('lecture démarrée', 40, async () => ((await cmd('get_property', 'time-pos')).data || 0) > 1);
  await cmd('set_property', 'fullscreen', true); await sleep(2500);
  // Panneau « Épisodes » : clic sur le bouton liste, puis couleur au milieu de chaque vignette.
  x('mousemove', '300', '200'); x('mousemove', '957', '668'); await sleep(500); x('click', '1'); await sleep(3000);
  capture('fin-plein-0-episodes');
  const point = (px, py) => [...execFileSync('ffmpeg', ['-loglevel', 'error', '-i', 'shots/linux-fin-plein-0-episodes.png', '-vf', `crop=2:2:${px}:${py}`, '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'])].slice(0, 3);
  const p1 = point(780, 120), p2 = point(780, 234);
  const vignettes = p1[0] > 180 && p1[2] < 70 && p2[2] > 180 && p2[0] < 70;
  console.log('vignettes des épisodes :', vignettes ? 'conformes' : 'ABSENTES', p1.join(','), p2.join(','));
  await cmd('keypress', 'ESC'); await sleep(500);
  // Sous-titres affichés pendant toute la fin d'épisode (une longue réplique toutes les 2 s).
  const at = (n) => `00:${String(Math.floor(n / 60)).padStart(2, '0')}:${String(n % 60).padStart(2, '0')},000`;
  writeFileSync('/tmp/appui/s.srt', Array.from({ length: 75 }, (_, i) => `${i + 1}\n${at(i * 2)} --> ${at(i * 2 + 2)}\nUne réplique assez longue pour tenir sur la largeur de l'écran,\net une seconde ligne de sous-titre\n`).join('\n'));
  await cmd('sub-add', '/tmp/appui/s.srt', 'select');
  const fen = x('search', '--onlyvisible', '--name', 'Potimarron TV').toString().trim().split('\n').pop();
  const geos = {};
  const tailles = [['plein', null], ['reduit', [800, 500]], ['petit', [520, 480]]];
  for (const [nom, t] of tailles) {
    if (t) { await cmd('set_property', 'fullscreen', false); await sleep(1500); execFileSync('wmctrl', ['-i', '-r', '0x' + (+fen).toString(16), '-b', 'remove,maximized_vert,maximized_horz']); await sleep(500); x('windowsize', fen, String(t[0]), String(t[1])); await sleep(800); }
    { const m = Object.fromEntries(x('getwindowgeometry', '--shell', fen).trim().split('\n').map((l) => l.split('='))); geos[nom] = [+m.X, +m.Y, Math.min(+m.WIDTH, 1280 - Math.max(0, +m.X)), Math.min(+m.HEIGHT, 720 - Math.max(0, +m.Y))].map((v, i) => (i < 2 ? Math.max(0, v) : v - (v % 2))); }
    await cmd('set_property', 'pause', false);
    await cmd('seek', String(DUREE - 14), 'absolute'); await sleep(1500);
    x('mousemove', '300', '200'); x('mousemove', '320', '210'); await sleep(700);
    capture(`fin-${nom}-1-commandes`);
    await sleep(4500); // commandes masquées
    capture(`fin-${nom}-2-masquees`);
    x('mousemove', '300', '200'); x('mousemove', '330', '215'); await sleep(500);
    capture(`fin-${nom}-3-commandes`);
  }
  server.close();
  try {
    const f = readdirSync('shots').filter((f) => /^linux-fin-.*\.png$/.test(f)).sort();
    console.log('captures fin d’épisode :', f.join(' '), '| fenêtres :', JSON.stringify(geos));
    // Une image par capture, rognée sur la fenêtre du lecteur, dans le journal (FINPC<n>:<nom>:<base64>).
    f.forEach((name, i) => {
      const g = geos[name.replace(/^linux-fin-(\w+)-.*$/, '$1')] || [0, 0, 1280, 720];
      execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-i', 'shots/' + name, '-vf', `crop=${g[2]}:${g[3]}:${g[0]}:${g[1]}`, '-q:v', '6', `shots/c${i}.jpg`]);
      readFileSync(`shots/c${i}.jpg`).toString('base64').match(/.{1,8000}/g).forEach((l) => console.log(`FINPC${i}:${name}:${l}`));
    });
  } catch (e) { console.log('images impossibles : ' + e.message.slice(0, 100)); }
  images.close();
  if (!vignettes) throw new Error('vignettes des épisodes absentes du lecteur');
  return 'captures de fin d’épisode prises (' + tailles.map((t) => t[0]).join(', ') + ')';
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
(mode === 'maj' ? maj() : mode === 'appui-long' ? appuiLong() : mode === 'fin-episode' ? finEpisode() : mode === 'telechargement' ? telechargement() : lecture()).then((m) => fin(0, 'OK : ' + m), (e) => { capture('echec'); fin(1, 'ÉCHEC : ' + e.message); });

// « Poursuivre la lecture » après une fermeture pendant un film : le vrai logiciel (Electron), le vrai mpv, un faux serveur Xtream local.
//   node tests/e2e/reprise.mjs      (page copiée dans desktop/app, mpv dans desktop/vendor/mpv ; Linux : mpv installé, sous xvfb)
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync } from 'node:fs';
import http from 'node:http';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { sleep } from './scenario.mjs';

const { _electron } = createRequire(import.meta.url)('playwright');
const exe = createRequire(path.resolve('desktop/main.js'))('electron');
const win32 = process.platform === 'win32';
mkdirSync('shots', { recursive: true });

// Film de 10 min fabriqué sans ffmpeg : images grises 64x64, une par seconde (format y4m, non compressé).
const frame = Buffer.concat([Buffer.from('FRAME\n'), Buffer.alloc(64 * 64 * 1.5, 128)]);
const film = Buffer.concat([Buffer.from('YUV4MPEG2 W64 H64 F1:1 Ip A1:1 C420jpeg\n'), ...Array(600).fill(frame)]);
const FILMS = ['Film quitté normalement', 'Film fenêtre fermée', 'Film arrêt brutal'];
const server = http.createServer((q, r) => {
  const u = new URL(q.url, 'http://x');
  if (/^\/movie\//.test(u.pathname)) {
    const m = /bytes=(\d+)-(\d*)/.exec(q.headers.range || ''), a = m ? +m[1] : 0, b = m && m[2] ? +m[2] : film.length - 1;
    r.writeHead(m ? 206 : 200, { 'content-type': 'video/x-yuv4mpeg', 'accept-ranges': 'bytes', 'content-length': b - a + 1, ...(m ? { 'content-range': `bytes ${a}-${b}/${film.length}` } : {}) });
    return r.end(film.subarray(a, b + 1));
  }
  const act = u.searchParams.get('action');
  const out = act === 'get_vod_streams' ? FILMS.map((name, i) => ({ stream_id: 101 + i, name, category_id: '2', container_extension: 'mp4', added: String(1700000000 - i) }))
    : act === 'get_vod_categories' ? [{ category_id: '2', category_name: 'Essais' }]
      : act === 'get_vod_info' ? { info: {} } : act ? [] : { user_info: { auth: 1, status: 'Active', username: 'demo' }, server_info: { timezone: 'Europe/Paris' } };
  r.writeHead(200, { 'content-type': 'application/json' }); r.end(JSON.stringify(out));
});
await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
const acct = { server: 'http://127.0.0.1:' + server.address().port, user: 'demo', pass: 'demo' };
const data = mkdtempSync(path.join(tmpdir(), 'reprise-'));

async function until(what, fn, ms = 45000) {
  for (const end = Date.now() + ms; ;) {
    const v = await Promise.resolve().then(fn).catch(() => false);
    if (v) return v;
    if (Date.now() > end) throw new Error('attente dépassée : ' + what);
    await sleep(300);
  }
}
let running = null;
async function open() {
  const app = await _electron.launch({ executablePath: exe, args: [...(process.platform === 'linux' ? ['--no-sandbox'] : []), '--user-data-dir=' + data, path.resolve('desktop')] });
  running = app.process();
  const page = await app.firstWindow();
  await page.waitForLoadState('domcontentloaded');
  const first = await until('page', () => page.evaluate((a) => { if (localStorage.getItem('acct')) return 'connu'; localStorage.setItem('acct', JSON.stringify(a)); localStorage.setItem('settings', JSON.stringify({ intro: false, sync: false })); return 'nouveau'; }, acct));
  if (first === 'nouveau') await page.reload();
  await until('accueil', () => page.evaluate(() => document.querySelectorAll('.tab').length > 0 && document.querySelectorAll('#main .card').length > 0));
  return { app, page };
}
const resumed = (page) => page.evaluate(() => [...document.querySelectorAll('.row.resume .card')].map((c) => c._item.name));
const saved = (page, name) => page.evaluate((n) => { const p = Object.values(JSON.parse(localStorage.getItem('prog') || '{}')).find((x) => x.item.name === n); return p ? p.t : 0; }, name);
async function watch(page, name) {
  await page.evaluate(() => document.querySelector('.tab[data-tab="movies"]').click());
  await until('affiche', () => page.evaluate((n) => { const c = [...document.querySelectorAll('.pane.p-movies .card')].find((x) => x._item && x._item.name === n); if (!c) return false; c.click(); return true; }, name));
  await until('bouton Lecture', () => page.evaluate(() => { const b = [...document.querySelectorAll('.modal.detail .btn.primary')].find((x) => /Lecture/.test(x.textContent)); if (!b) return false; b.click(); return true; }));
  await sleep(25000);
}
const killMpv = () => { try { if (win32) execFileSync('taskkill', ['/F', '/IM', 'mpv.exe']); else execFileSync('pkill', ['-x', 'mpv']); } catch { /* déjà fermé */ } };

const cases = [
  [FILMS[0], async ({ app, page }) => { killMpv(); await until('position rendue', () => saved(page, FILMS[0])); await app.close(); }],
  [FILMS[1], async ({ app }) => { const gone = new Promise((ok) => app.process().once('exit', ok)); app.evaluate(({ BrowserWindow }) => { setTimeout(() => BrowserWindow.getAllWindows()[0].close(), 50); }).catch(() => {}); await Promise.race([gone, sleep(15000).then(() => { throw new Error('le logiciel ne se ferme pas'); })]); }],
  [FILMS[2], async ({ app }) => { const p = app.process(); const gone = new Promise((ok) => p.once('exit', ok)); if (win32) execFileSync('taskkill', ['/F', '/T', '/PID', String(p.pid)]); else p.kill('SIGKILL'); await gone; killMpv(); }],
];
let bad = 0;
for (const [name, stop] of cases) {
  try {
    const a = await open();
    await watch(a.page, name);
    await stop(a);
    await sleep(1500);
    const b = await open();
    const t = await saved(b.page, name), row = await resumed(b.page);
    await b.page.screenshot({ path: `shots/reprise-${cases.findIndex((c) => c[0] === name)}.png` });
    await b.app.close();
    const ok = t > 8 && row.includes(name);
    if (!ok) bad++;
    console.log(`${ok ? 'ok   ' : 'ÉCHEC'} ${name} : position ${Math.round(t)} s, rangée [${row.join(', ')}]`);
  } catch (e) { bad++; console.log(`ÉCHEC ${name} : ${e.message}`); if (running) running.kill('SIGKILL'); killMpv(); await sleep(2000); }
}
// Film téléchargé puis lu serveur éteint : le vrai mpv ouvre le fichier du disque (chemins de Windows compris).
try {
  const { app, page } = await open(), nom = FILMS[2], rec = () => page.evaluate(() => JSON.parse(localStorage.getItem('downloads') || '{}').m103 || {});
  await page.evaluate(() => document.querySelector('.tab[data-tab="movies"]').click());
  await until('affiche', () => page.evaluate((n) => { const c = [...document.querySelectorAll('.pane.p-movies .card')].find((x) => x._item && x._item.name === n); if (!c) return false; c.click(); return true; }, nom));
  await until('bouton Télécharger', () => page.evaluate(() => { const b = document.querySelector('.modal.detail .dl-b'); if (!b) return false; b.click(); return true; }));
  await until('téléchargement', async () => (await rec()).state === 'done');
  const f = (await rec()).path, juste = readFileSync(f).equals(film);
  server.closeAllConnections(); server.close();
  await page.evaluate(() => { document.querySelectorAll('.modal').forEach((m) => m._close && m._close()); localStorage.removeItem('prog'); document.querySelector('.dl-tab').click(); });
  await until('page Téléchargements', () => page.evaluate(() => { const b = document.querySelector('.dl-art.done'); if (!b) return false; b.click(); return true; }));
  await sleep(20000);
  killMpv();
  const t = await until('position rendue', () => saved(page, nom), 15000).catch(() => 0);
  await page.screenshot({ path: 'shots/telechargements.png' });
  await app.close();
  const ok = juste && t > 5;
  if (!ok) bad++;
  console.log(`${ok ? 'ok   ' : 'ÉCHEC'} téléchargé puis lu serveur éteint : fichier ${juste ? 'identique' : 'DIFFÉRENT'}, ${Math.round(t)} s lues`);
} catch (e) { bad++; console.log(`ÉCHEC téléchargement : ${e.message}`); if (running) running.kill('SIGKILL'); killMpv(); }
server.close();
process.exit(bad ? 1 : 0);

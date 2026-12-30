// Téléchargements sur ordinateur : mêmes appels que le plugin Android `Downloader` (DownloadService.java).
// Un seul à la fois (chacun occupe une connexion de l'abonnement) ; « .part » grandit et se reprend (en-tête Range), puis prend son nom définitif.
const fs = require('fs');
const path = require('path');
const http = require('http');
const https = require('https');

// Ne jamais harceler le serveur du fournisseur (mêmes règles dans DownloadService.java) : trois essais de plus en plus espacés, puis toute la file s'arrête.
// Le compteur ne repart que si l'essai a vraiment avancé : un serveur qui coupe après quelques Ko était sinon rappelé toutes les 5 s, sans fin.
const WAITS = [5000, 15000, 60000]; // après un réseau perdu, après le 1er échec, après le 2e
const STEP = 20e6;
const FINAL = new Set([401, 404, 410]); // fichier absent, compte refusé : pas d'insistance
const ABSENT = /^HTTP 4(04|10|16)$/; // ne concerne que ce fichier : les suivants sont tentés, sauf deux absents de suite
const safe = (k) => String(k).replace(/[^A-Za-z0-9_-]/g, '_');
const sleep = (ms) => new Promise((ok) => setTimeout(ok, ms));

/** `emit(événement)` : { key, state: run|wait|pause|done|error, done, total, path?, error? } ; `finished(titre, réussi)` pour la notification ; `online()` : réseau présent. */
module.exports = function createDownloads(dir, { emit, finished, userAgent, online = () => true, waits = WAITS }) {
  const jobs = new Map(); // ordre d'arrivée
  const posters = path.join(dir, 'p');
  fs.mkdirSync(posters, { recursive: true });
  let busy = false, absent = 0;
  const partOf = (k) => path.join(dir, safe(k) + '.part');
  const sizeOf = (f) => { try { return fs.statSync(f).size; } catch { return 0; } };
  const tell = (j, state, more) => emit({ key: j.key, state, done: j.done, total: j.total, title: j.title, ...more });

  function open(url, headers, j, hops = 0, method = 'GET') {
    return new Promise((ok, no) => {
      const req = (url.startsWith('https:') ? https : http).request(url, { method, headers, timeout: j ? 30000 : 8000, agent: false }, (res) => { // agent: false = connexion fermée dès la fin (une seule par abonnement)
        if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location && hops < 6) {
          res.destroy();
          const next = new URL(res.headers.location, url).toString();
          return /^https?:\/\//i.test(next) ? ok(open(next, headers, j, hops + 1, method)) : no(new Error('redirection'));
        }
        ok(res);
      });
      if (j) j.abort = () => req.destroy(new Error('arrêt'));
      req.on('timeout', () => req.destroy(new Error('délai')));
      req.on('error', no);
      req.end();
    });
  }
  // Une connexion, depuis l'endroit atteint. Renvoie '' (fini ou mis en pause) ou un refus définitif ; une coupure lève une exception.
  async function fetchPart(j) {
    const part = partOf(j.key);
    let have = sizeOf(part);
    const res = await open(j.url, { 'User-Agent': userAgent, Accept: '*/*', ...(have ? { Range: `bytes=${have}-` } : {}) }, j);
    const code = res.statusCode;
    if (code === 416 && have) {
      res.resume();
      if (String(res.headers['content-range'] || '').endsWith('/' + have)) { j.done = j.total = have; return ''; }
      fs.rmSync(part, { force: true });
      return 'HTTP 416';
    }
    if (code !== 200 && code !== 206) { res.destroy(); if (FINAL.has(code)) return 'HTTP ' + code; throw new Error('HTTP ' + code); }
    if (code === 200) have = 0; // pas de reprise possible : on repart de zéro
    const len = Number(res.headers['content-length']) || 0;
    j.done = have; j.total = len ? len + have : 0;
    if (len && len > (await free()) - 5e8) { res.destroy(); return 'Place insuffisante'; }
    tell(j, 'run');
    let last = Date.now();
    const out = fs.createWriteStream(part, { flags: have ? 'a' : 'w' });
    // Fichier vraiment fermé avant de continuer : Windows refuse sinon de le renommer ou de le rouvrir.
    const closed = new Promise((ok) => out.on('close', ok));
    const cut = await new Promise((ok) => {
      out.on('error', (e) => { res.destroy(); ok(e); });
      out.on('finish', () => ok(null));
      res.on('data', (c) => { j.done += c.length; const now = Date.now(); if (now - last > 700) { last = now; tell(j, 'run'); } });
      res.on('error', (e) => { out.end(); ok(e); });
      res.on('close', () => { if (!res.complete) { out.end(); ok(new Error('coupé')); } });
      res.pipe(out);
    });
    await closed;
    if (cut && !j.stop) throw cut;
    if (!j.stop && j.total && j.done < j.total) throw new Error('coupé');
    return '';
  }
  async function savePoster(j) {
    const f = path.join(posters, safe(j.key) + '.img');
    if (!/^https?:\/\//i.test(j.poster || '') || fs.existsSync(f)) return;
    try {
      const res = await open(j.poster, { 'User-Agent': userAgent });
      if (res.statusCode !== 200) return res.destroy();
      const chunks = [];
      for await (const c of res) chunks.push(c);
      fs.writeFileSync(f, Buffer.concat(chunks));
    } catch { /* sans affiche : le titre suffit */ }
  }
  async function run(j) {
    let state = 'error', err = '', file = '';
    j.active = true;
    j.done = sizeOf(partOf(j.key));
    tell(j, 'run');
    savePoster(j);
    for (let t = 0; t < waits.length && !j.stop;) {
      if (!online()) {
        tell(j, 'wait', { error: 'reseau' });
        while (!online() && !j.stop) await sleep(500);
        if (j.stop) break;
      }
      const before = j.done;
      try {
        err = await fetchPart(j);
        if (err || j.stop) break;
        file = path.join(dir, safe(j.key) + '.' + j.ext);
        fs.rmSync(file, { force: true });
        fs.renameSync(partOf(j.key), file);
        j.done = j.total = sizeOf(file);
        state = 'done';
        break;
      } catch (e) {
        err = String((e && e.message) || e).startsWith('HTTP ') ? e.message : (e && e.code) || 'coupé';
        if (e && e.code === 'ENOSPC') { err = 'Place insuffisante'; break; }
        if (j.done - before >= STEP) t = 0;
        if (online()) t++;
        for (const end = Date.now() + (waits[t] || 0); Date.now() < end && !j.stop;) await sleep(Math.min(100, waits[t]));
      }
    }
    if (j.stop && state !== 'done') { state = 'pause'; err = ''; }
    jobs.delete(j.key);
    tell(j, state, { ...(file && state === 'done' ? { path: file } : {}), ...(err ? { error: err } : {}) });
    if (state !== 'pause') finished(j.title, state === 'done');
    absent = state === 'error' && ABSENT.test(err) ? absent + 1 : 0;
    if (state === 'error' && absent !== 1) { absent = 0; [...jobs.keys()].forEach(pause); } // le serveur refuse ou ne répond plus : on n'essaie pas les suivants
    if (j.again && state === 'pause') api.start(j);
  }
  async function pump() {
    if (busy) return;
    busy = true;
    try { for (let j; (j = jobs.values().next().value);) await run(j); } finally { busy = false; }
  }
  const free = async () => { try { const s = await fs.promises.statfs(dir); return s.bavail * s.bsize; } catch { return Infinity; } };
  const pause = (key) => {
    const j = jobs.get(key);
    if (!j) return;
    j.again = false; j.stop = true;
    if (!j.active) { jobs.delete(key); tell(j, 'pause'); } else if (j.abort) j.abort();
  };

  const api = {
    start({ key, url, ext, title, poster }) {
      if (!key || !/^https?:\/\//i.test(url || '')) throw new Error('Téléchargement invalide');
      const old = jobs.get(key);
      if (old) { if (old.stop) old.again = true; return; }
      const j = { key, url, ext: String(ext || 'mp4').replace(/[^A-Za-z0-9]/g, '') || 'mp4', title: String(title || 'Téléchargement'), poster, done: sizeOf(partOf(key)), total: 0 };
      jobs.set(key, j);
      if (jobs.size > 1) tell(j, 'wait');
      pump();
    },
    pause: ({ key }) => pause(key),
    pauseAll: () => [...jobs.keys()].forEach(pause),
    async remove({ key }) {
      pause(key);
      for (let i = 0; i < 100 && jobs.has(key); i++) await sleep(100);
      fs.readdirSync(dir).filter((f) => f.startsWith(safe(key) + '.')).forEach((f) => fs.rmSync(path.join(dir, f), { force: true }));
      fs.rmSync(path.join(posters, safe(key) + '.img'), { force: true });
    },
    /** Taille annoncée par le serveur : en-têtes seulement (HEAD), 0 si elle manque. */
    async size({ url }) {
      if (!/^https?:\/\//i.test(url || '')) return 0;
      const res = await open(url, { 'User-Agent': userAgent, Accept: '*/*' }, null, 0, 'HEAD');
      res.destroy();
      return res.statusCode === 200 ? +res.headers['content-length'] || 0 : 0;
    },
    async list() {
      const files = fs.readdirSync(dir, { withFileTypes: true }).filter((f) => f.isFile()).map((f) => ({ name: f.name, size: sizeOf(path.join(dir, f.name)), part: f.name.endsWith('.part'), path: path.join(dir, f.name) }));
      const f = await free();
      return { files, running: [...jobs.values()].filter((j) => j.active).map((j) => j.key), waiting: [...jobs.values()].filter((j) => !j.active).map((j) => j.key), posters: 'flux://app/_dl', free: f === Infinity ? 0 : f };
    },
  };
  return {
    api,
    /** Fichier terminé de ce dossier : le seul fichier local que le lecteur accepte d'ouvrir. */
    owns: (f) => typeof f === 'string' && path.isAbsolute(f) && path.dirname(path.resolve(f)) === path.resolve(dir) && !f.endsWith('.part') && fs.existsSync(f),
    poster: (name) => path.join(posters, path.basename(name)),
  };
};

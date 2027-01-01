// Lecture par mpv, pilotée par son canal IPC : les adresses (qui contiennent les identifiants)
// ne passent jamais par la ligne de commande et ne sont pas journalisées.
const { spawn } = require('child_process');
const net = require('net');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

let child = null;

// Codes de langue acceptés par mpv pour chaque langue d'origine (code TMDB à deux lettres).
const LANGS = {
  fr: 'fr,fra,fre,french', en: 'en,eng,english', ko: 'ko,kor,korean', ja: 'ja,jpn,japanese', es: 'es,spa,spanish', de: 'de,deu,ger,german',
  it: 'it,ita,italian', pt: 'pt,por,portuguese', ru: 'ru,rus,russian', zh: 'zh,zho,chi,chinese', cn: 'yue,zh,zho,chi', ar: 'ar,ara,arabic',
  tr: 'tr,tur,turkish', hi: 'hi,hin,hindi', nl: 'nl,nld,dut,dutch', sv: 'sv,swe,swedish', pl: 'pl,pol,polish', da: 'da,dan,danish',
  no: 'no,nor,norwegian', fi: 'fi,fin,finnish', th: 'th,tha,thai', cs: 'cs,ces,cze,czech', el: 'el,ell,gre,greek', he: 'he,heb,hebrew',
  hu: 'hu,hun,hungarian', ro: 'ro,ron,rum,romanian', uk: 'uk,ukr,ukrainian', vi: 'vi,vie,vietnamese', id: 'id,ind,indonesian',
};
// Langue et sous-titres selon le réglage : auto = VO sous-titrée en français si le film est étranger, sinon VF.
function languages(o) {
  const foreign = !!o.origLang && o.origLang !== 'fr';
  const mode = ['vf', 'vo', 'vostfr'].includes(o.audioMode) ? o.audioMode : (foreign ? 'vostfr' : 'vf');
  const list = [];
  const audio = mode === 'vf' || !LANGS[o.origLang] ? LANGS.fr : LANGS[o.origLang];
  list.push('--alang=' + audio, '--slang=' + LANGS.fr + ',' + (LANGS.en));
  list.push(mode === 'vostfr' ? '--sid=auto' : '--sid=no');
  return list;
}

// Style des sous-titres choisi dans les Réglages : taille, couleur, et fond (contour, ombre ou bandeau).
function subtitleStyle(o) {
  const size = { s: 36, m: 44, l: 56, xl: 70 }[o.subSize] || 44;
  const fonts = { win32: ['Segoe UI', 'Georgia', 'Consolas'], darwin: ['Helvetica Neue', 'Georgia', 'Menlo'] }[process.platform] || ['Sans', 'Serif', 'Monospace'];
  const font = fonts[{ serif: 1, mono: 2 }[o.subFont] || 0];
  const color = { yellow: '#FFD60A', cyan: '#4FD8FF', green: '#5EE07A' }[o.subColor] || '#FFFFFF';
  const list = ['--sub-font-size=' + size, '--sub-font=' + font, '--sub-bold=' + (o.subBold ? 'yes' : 'no'), '--sub-color=' + color, '--sub-border-color=#000000'];
  if (o.subPos === 'low') list.push('--sub-margin-y=8'); // sinon la marge d'origine de mpv
  else if (o.subPos === 'high') list.push('--sub-margin-y=105');
  if (o.subBg === 'box') list.push('--sub-border-style=opaque-box', '--sub-back-color=#CC000000', '--sub-border-size=4', '--sub-shadow-offset=0');
  else if (o.subBg === 'shadow') list.push('--sub-border-size=0', '--sub-shadow-offset=3', '--sub-back-color=#B0000000');
  else list.push('--sub-border-size=2.4', '--sub-shadow-offset=0');
  return list;
}

function args(o, pipe) {
  const buffer = Math.max(10, Number(o.buffer) || 30);
  // Interface maison (mpv-ui/potimarron.lua) si le script est présent ; sinon l'interface de base de mpv.
  const ui = !!(o.ui && fs.existsSync(o.ui));
  const list = [
    '--no-config', '--no-terminal', '--ytdl=no', '--idle=yes', '--force-window=immediate', ...(o.wid ? ['--wid=' + o.wid] : []), ...(!o.wid || o.fs ? ['--fs'] : []),
    '--input-ipc-server=' + pipe, '--user-agent=' + o.userAgent, 
    '--cache=yes', '--demuxer-max-bytes=512MiB', '--demuxer-max-back-bytes=64MiB', '--audio-channels=auto-safe', '--cache-secs=' + buffer, '--demuxer-readahead-secs=' + buffer, '--hwdec=auto-safe',
    '--keep-open=no', '--osc=' + (ui ? 'no' : 'yes'), '--osd-bar=' + (ui ? 'no' : 'yes'), '--border=yes', '--osd-level=1', '--osd-duration=1800', '--osd-font-size=34', '--osd-bar-w=70',
    '--osd-color=#FFFFFF', '--osd-border-size=2', '--cursor-autohide=3000', '--volume-max=100', '--volume=' + (Number.isFinite(o.volume) ? Math.min(100, Math.max(0, o.volume)) : 100), '--mute=' + (o.mute ? 'yes' : 'no'),
    '--stream-lavf-o=reconnect=1,reconnect_streamed=1,reconnect_on_network_error=1,reconnect_delay_max=5', '--network-timeout=20', '--save-position-on-quit=no', '--audio-display=no',
    '--title=${force-media-title} - Potimarron TV',
    '--audio-fallback-to-null=yes', // ordinateur sans sortie audio : la vidéo se lit quand même et se termine normalement
  ];
  if (ui) list.push('--script=' + o.ui, '--script-opts=potimarron-inside=' + (o.wid ? 'yes' : 'no') + ',potimarron-live=' + (o.live ? 'yes' : 'no') + ',potimarron-autonext=' + (o.autoNext ? 'yes' : 'no') + ',potimarron-skipil=' + (Number(o.skipIl) > 0 ? Math.round(Number(o.skipIl)) : 0) + ',potimarron-skipis=' + (Number(o.skipIs) >= 0 ? Math.round(Number(o.skipIs)) : -1) + ',potimarron-skipcr=' + (Number(o.skipCr) > 0 ? Math.round(Number(o.skipCr)) : 0) + ',potimarron-marks=' + String(o.marks || '').replace(/[^0-9.:|-]/g, ''));
  else list.push('--osd-playing-msg=${force-media-title}');
  list.push(...subtitleStyle(o));
  list.push(...languages(o));
  // Direct différé : le cache garde jusqu'à ~5 min de direct (pause, retour en arrière) ; 300 Mo de mémoire au plus.
  if (o.live) list.push('--cache-secs=300', '--demuxer-readahead-secs=300', '--demuxer-max-bytes=300MiB', '--demuxer-max-back-bytes=300MiB');
  if (o.safeVideo) list.push('--vo=libmpv');
  if (o.aspect === 'cover') list.push('--panscan=1.0');
  if (o.aspect === 'fill') list.push('--keepaspect=no');
  return list;
}

function connect(pipe, proc, tries = 100) {
  return new Promise((resolve, reject) => {
    const attempt = (left) => {
      if (proc.exitCode !== null) return reject(new Error('Le lecteur vidéo s’est fermé'));
      const socket = net.connect(pipe);
      socket.once('connect', () => { socket.removeAllListeners('error'); resolve(socket); });
      socket.once('error', () => (left ? setTimeout(() => attempt(left - 1), 100) : reject(new Error('Lecteur vidéo injoignable'))));
    };
    attempt(tries);
  });
}

// Qualités d'une chaîne (HD, Full HD, 4K…) : { cur, list: [{ l: libellé, u: adresse, a: adresse de secours }] }, ou null s'il n'y en a pas.
function parseVariants(raw) {
  try {
    const v = typeof raw === 'string' ? JSON.parse(raw) : raw;
    if (!v || !Array.isArray(v.list) || v.list.length < 2) return null;
    const list = v.list.map((x) => ({ l: String((x && x.l) || 'Flux').slice(0, 40), u: x && x.u, a: x && /^https?:\/\//i.test(x.a || '') ? x.a : '' }));
    if (!list.every((x) => typeof x.u === 'string' && /^https?:\/\//i.test(x.u))) return null;
    return { cur: Math.min(Math.max(0, v.cur | 0), list.length - 1), list };
  } catch { return null; }
}

// Replay des chaînes (catch-up Xtream) : mêmes règles que src/catchup.js. L'heure de départ est celle du fuseau du serveur.
function serverStamp(unix, tz) {
  const d = new Date(unix * 1000), two = (n) => String(n).padStart(2, '0');
  try {
    const p = new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(d);
    const g = (t) => p.filter((x) => x.type === t)[0].value;
    return g('year') + '-' + g('month') + '-' + g('day') + ':' + (g('hour') === '24' ? '00' : g('hour')) + '-' + g('minute');
  } catch { return d.getUTCFullYear() + '-' + two(d.getUTCMonth() + 1) + '-' + two(d.getUTCDate()) + ':' + two(d.getUTCHours()) + '-' + two(d.getUTCMinutes()); }
}
const LIVE_RE = /^(.*)\/live\/([^/]+)\/([^/]+)\/(\d+)\.[A-Za-z0-9]+(\?.*)?$/;
function replayUrl(liveUrl, tz, startUnix, minutes) {
  const m = LIVE_RE.exec(String(liveUrl || ''));
  return m ? m[1] + '/timeshift/' + m[2] + '/' + m[3] + '/' + minutes + '/' + serverStamp(startUnix, tz) + '/' + m[4] + '.ts' : '';
}
// Programme en cours d'une chaîne (pour la barre de lecture du direct) ; une requête à l'ouverture et une à la fin de chaque programme.
async function fetchEpg(liveUrl, userAgent) {
  const m = LIVE_RE.exec(String(liveUrl || ''));
  if (!m || typeof fetch !== 'function') return null;
  const r = await fetch(m[1] + '/player_api.php?username=' + m[2] + '&password=' + m[3] + '&action=get_short_epg&stream_id=' + m[4] + '&limit=2', { headers: { 'User-Agent': userAgent || 'Potimarron' }, signal: AbortSignal.timeout(8000) });
  const j = await r.json();
  const e = (j.epg_listings || [])[0];
  if (!e) return null;
  let title = '';
  try { title = Buffer.from(String(e.title || ''), 'base64').toString('utf8'); } catch { title = ''; }
  return { start: +e.start_timestamp, end: +e.stop_timestamp, title };
}

// Mac : si le lecteur plante avant la première image (affichage Metal), il est relancé avec l'affichage OpenGL de mpv, gardé jusqu'à la fermeture du logiciel.
let safeVideo = false;
function play(bin, o, launch = spawn, platform = process.platform) {
  // Lecteur dans la fenêtre de l'application (`wid`) qui ne démarre pas : même vidéo dans sa propre fenêtre, comme avant.
  if (o.wid) return playOnce(bin, o, launch).catch((e) => { if (!e.failed) throw e; if (o.onDetached) o.onDetached(); return play(bin, { ...o, wid: '' }, launch, platform); });
  if (platform !== 'darwin') return playOnce(bin, o, launch);
  return playOnce(bin, { ...o, safeVideo }, launch).catch((e) => {
    if (!e.crashed || safeVideo) throw e;
    safeVideo = true;
    return playOnce(bin, { ...o, safeVideo }, launch);
  });
}

// Linux : les variables posées par notre AppImage (dossier, bibliothèques) ne doivent pas égarer celle de mpv.
function linuxEnv(wid) {
  const env = { ...process.env };
  if (wid) delete env.WAYLAND_DISPLAY; // la fenêtre de l'application est une fenêtre X11, mpv aussi
  ['APPDIR', 'APPIMAGE', 'ARGV0', 'OWD', 'LD_LIBRARY_PATH'].forEach((k) => delete env[k]);
  return env;
}

function playOnce(bin, o, launch) {
  const urls = Array.isArray(o.urls) ? o.urls : [];
  // Uniquement des flux réseau et nos propres téléchargements (`local`) : jamais d'autres fichiers ni de protocoles spéciaux de mpv.
  if (!urls.length || !urls.every((u) => typeof u === 'string' && (/^https?:\/\//i.test(u) || (o.local && o.local(u))))) return Promise.reject(new Error('Rien à lire'));
  const titles = Array.isArray(o.titles) ? o.titles : [];
  const alts = Array.isArray(o.alts) ? o.alts : [];
  const start = Math.min(Math.max(0, o.index | 0), urls.length - 1);
  // Chaînes en plusieurs qualités : le menu du lecteur permet de changer de flux sans quitter la chaîne.
  const variants = urls.map((_, i) => (Array.isArray(o.variants) ? parseVariants(o.variants[i]) : null));
  const vcur = variants.map((v) => (v ? v.cur : 0));
  const arch = Array.isArray(o.arch) ? o.arch : [];
  // Direct : `urls` n'est qu'une fenêtre de la liste complète (`total` chaînes, à partir de `base`) ; `last` = chaîne regardée juste avant.
  const base = Math.max(0, o.base | 0), total = Math.max(base + urls.length, o.total | 0);
  let last = Number.isInteger(o.last) ? o.last : -1;
  let replayT = 0; // 0 : direct ; sinon heure (secondes Unix) de départ du replay en cours
  let epgTimer = null;
  const unit = (i) => (variants[i] ? variants[i].list[vcur[i]] : { u: urls[i], a: alts[i] });
  const id = 'flux-' + crypto.randomBytes(12).toString('hex');
  const pipe = process.platform === 'win32' ? '\\\\.\\pipe\\' + id : path.join(require('os').tmpdir(), id + '.sock');

  // Vignettes du panneau « Épisodes » : le lecteur demande celles qui sont à l'écran, à la taille voulue ; deux à la fois, fichiers effacés à la fin.
  const stillUrl = (i) => { const u = Array.isArray(o.stills) ? o.stills[i] : ''; return o.still && !o.live && typeof u === 'string' && /^https?:\/\//i.test(u) ? u : ''; };
  let stillDir = '';
  const stillJobs = [];
  let stillBusy = 0;
  const nextStill = () => {
    while (stillBusy < 2 && stillJobs.length) {
      const job = stillJobs.pop(); // la dernière demandée d'abord : c'est elle qui est à l'écran
      stillBusy++;
      job().catch(() => { /* pas de vignette : le numéro reste affiché */ }).then(() => { stillBusy--; nextStill(); });
    }
  };

  return new Promise((resolve, reject) => {
    const proc = launch(bin, args(o, pipe), { stdio: 'ignore', ...(process.platform === 'linux' ? { env: linuxEnv(o.wid) } : {}) });
    child = proc;
    // Windows : le lecteur passe avant l'interface de l'application (catalogue, affiches, mises à jour) pendant la lecture.
    if (process.platform === 'win32' && proc && proc.pid) { try { require('os').setPriority(proc.pid, require('os').constants.priority.PRIORITY_ABOVE_NORMAL); } catch { /* sans droit : on garde la priorité normale */ } }
    const state = { index: start, position: 0, duration: 0, picks: {}, skipIl: -1, skipIs: -1, skipCr: -1, jump: -1 };
    let socket = null;
    let done = false;
    let lastProg = 0;
    let retry = null;
    const finish = (error) => {
      if (done) return;
      done = true;
      clearTimeout(retry);
      clearTimeout(epgTimer);
      if (socket) socket.destroy();
      stillJobs.length = 0;
      if (stillDir) fs.rm(stillDir, { recursive: true, force: true }, () => {});
      if (child === proc) { child = null; remote = null; }
      if (error) { proc.kill(); reject(error); } else resolve(state);
    };
    proc.once('error', () => finish(new Error('Lecteur vidéo introuvable')));
    // Un court délai laisse arriver les dernières positions avant de répondre.
    // Un plantage donne un signal et pas de code ; SIGTERM vient de nous (fermeture), pas d’un plantage.
    proc.once('exit', (code, signal) => setTimeout(() => {
      const crashed = !!signal && !/^SIG(TERM|INT|HUP)$/.test(signal);
      finish((code || crashed) && !state.position ? Object.assign(new Error('Le lecteur vidéo a échoué'), { crashed, failed: true }) : null);
    }, 50));

    connect(pipe, proc).then((s) => {
      if (done) return s.destroy();
      socket = s;
      const send = (...command) => { if (!socket.destroyed) socket.write(JSON.stringify({ command }) + '\n'); };
      remote = send;
      // Titres de la liste (épisodes) pour le menu « Épisodes » et la carte « Épisode suivant ».
      const sendTitles = () => {
        if (!o.ui) return;
        send('script-message-to', 'potimarron', 'flux-titles', JSON.stringify(urls.map((_, i) => String(titles[i] || ''))));
        if (o.live) send('script-message-to', 'potimarron', 'flux-progs', JSON.stringify(urls.map((_, i) => String((Array.isArray(o.progs) && o.progs[i]) || ''))));
        // Film / série : nom de la série et « S1 : E2 « titre » » de chaque élément (en-tête du lecteur).
        if (!o.live) {
          const clean = (a) => urls.map((_, i) => String((Array.isArray(a) && a[i]) || ''));
          send('script-message-to', 'potimarron', 'flux-heads', JSON.stringify({ heads: clean(o.heads), epis: clean(o.epis), plots: clean(o.plots), pics: urls.map((_, i) => !!stillUrl(i)), pcts: urls.map((_, i) => Number(String(o.pcts || '').split(',')[i]) || 0) }));
        }
      };
      sendTitles();
      // Qualités de la chaîne en cours, pour le bouton et le menu « Qualité » du lecteur.
      const sendVariants = () => {
        const v = variants[state.index];
        if (o.ui) send('script-message-to', 'potimarron', 'flux-variants', v ? JSON.stringify({ labels: v.list.map((x) => x.l), cur: vcur[state.index], film: !o.live }) : '');
      };
      // Un seul titre chargé à la fois : mpv n'enchaîne jamais de lui-même (erreur, coupure du direct).
      const resumes = urls.map((_, i) => Number(String(o.resumes || '').split(',')[i]) || 0); // où reprendre un épisode choisi dans la liste
      let resume = o.live ? 0 : Number(o.position) || 0;
      let buffer = '';
      let retries = 0;
      const tried = new Set();
      let hinted = false;
      let loaded = false;
      let loadT = null;
      const pushEpg = async (i) => {
        clearTimeout(epgTimer);
        if (!o.live || !o.ui) return;
        const e = await fetchEpg(unit(i).u, o.userAgent).catch(() => null);
        if (state.index !== i || done) return;
        send('script-message-to', 'potimarron', 'flux-epg', e ? JSON.stringify(e) : '');
        const wait = e ? Math.min(1200, Math.max(60, e.end - Date.now() / 1000 + 5)) : 600;
        epgTimer = setTimeout(() => pushEpg(i), wait * 1000);
      };
      const open = (i) => {
        clearTimeout(retry);
        replayT = 0;
        clearTimeout(loadT);
        loaded = false;
        if (i !== state.index) { last = base + state.index; state.index = i; state.position = 0; state.duration = 0; resume = 0; retries = 0; }
        send('set_property', 'force-media-title', String(titles[i] || 'Flux'));
        send('script-message-to', 'potimarron', 'flux-index', String(i), String(urls.length));
        sendVariants();
        send('set_property', 'pause', false);
        send('loadfile', unit(i).u, 'replace');
        if (o.live && o.ui) {
          send('script-message-to', 'potimarron', 'flux-replay', '0');
          send('script-message-to', 'potimarron', 'flux-arch', arch[i] > 0 ? '1' : '0');
          send('script-message-to', 'potimarron', 'flux-epg', '');
          pushEpg(i);
        }
        // Direct : rien de lisible après 15 s → adresse de secours (une fois).
        if (o.live) {
          loadT = setTimeout(() => {
            if (state.index === i && !loaded && /^https?:\/\//i.test(unit(i).a || '') && !tried.has(i)) { tried.add(i); send('loadfile', unit(i).a, 'replace'); }
          }, 15000);
        }
      };
      // Chaîne n° n de la liste complète ; hors de la fenêtre reçue, le lecteur se ferme et l'application le rouvre dessus.
      const goAbs = (n) => {
        if (!Number.isInteger(n) || n < 0 || n >= total || n === base + state.index) return;
        if (n >= base && n < base + urls.length) open(n - base);
        else { state.jump = n; send('quit'); }
      };
      const handle = (msg) => {
        if (msg.event === 'property-change') {
          if (msg.name === 'time-pos' && msg.data > 0) {
            state.position = msg.data;
            if (!o.live && loaded && state.duration > 0 && msg.data > 30) resumes[state.index] = state.duration - msg.data < 90 || msg.data / state.duration >= 0.945 ? 0 : Math.floor(msg.data);
            // Position transmise toutes les 10 s : ce qui est déjà vu reste enregistré même si l'application s'arrête d'un coup (plantage, PC éteint).
            if (o.onProgress && !o.live && state.position > 5 && state.duration > 0 && Date.now() - lastProg > 10000) { lastProg = Date.now(); try { o.onProgress({ index: state.index, position: state.position, duration: state.duration }); } catch { /* ignoré */ } }
          }
          else if (msg.name === 'duration' && msg.data > 0) state.duration = msg.data;
          else if (msg.name === 'volume' || msg.name === 'mute') { if (msg.data != null && o.onSound) o.onSound(msg.name, msg.data); }
          else if (msg.name === 'fullscreen' && typeof msg.data === 'boolean' && o.onFullscreen) o.onFullscreen(msg.data);
        } else if (msg.event === 'client-message') {
          const name = msg.args && msg.args[0];
          const step = { 'flux-prev': -1, 'flux-next': 1 }[name];
          if (name === 'flux-learn') {
            const n = Math.round(Number(msg.args[2]));
            if (Number.isFinite(n) && n > 0 && n < 1000) { if (msg.args[1] === 'il') state.skipIl = n; else if (msg.args[1] === 'is') state.skipIs = n; else if (msg.args[1] === 'cr') state.skipCr = n; }
          } else if (step) { if (o.live) goAbs((base + state.index + step + total) % total); else open((state.index + step + urls.length) % urls.length); }
          else if (name === 'flux-channel') goAbs(Number(msg.args[1]) - 1);
          else if (name === 'flux-last') goAbs(last);
          else if (name === 'flux-quality') {
            const v = variants[state.index], j = Number(msg.args[1]);
            if (v && Number.isInteger(j) && j >= 0 && j < v.list.length && j !== vcur[state.index]) { vcur[state.index] = j; state.picks[state.index] = j; tried.delete(state.index); if (!o.live && state.position > 5) resume = Math.floor(state.position); open(state.index); }
          }
          else if (name === 'flux-live-back') open(state.index);
          else if (name === 'flux-replay-at') {
            // Replay : la chaîne rejoue depuis l'heure demandée (réservé aux chaînes qui ont un catch-up).
            const T = Math.floor(Number(msg.args[1]));
            const u = arch[state.index] > 0 && Number.isFinite(T) && T > 0 ? replayUrl(unit(state.index).u, o.tz || 'UTC', T, Math.max(30, Math.ceil((Date.now() / 1000 - T) / 60) + 20)) : '';
            if (u) { clearTimeout(retry); replayT = T; loaded = false; send('script-message-to', 'potimarron', 'flux-replay', String(T)); send('set_property', 'pause', false); send('loadfile', u, 'replace'); }
          }
          else if (name === 'flux-still') {
            const [i, w, h] = msg.args.slice(1, 4).map(Number), u = Number.isInteger(i) ? stillUrl(i) : '', sel = msg.args[4] === '1', pct = Math.max(0, Math.min(100, Math.round(Number(msg.args[5])) || 0));
            if (u && Number.isInteger(w) && Number.isInteger(h) && w > 15 && h > 15 && w <= 1200 && h <= 800) {
              stillJobs.push(async () => {
                const px = await o.still(u, w, h, sel, pct);
                if (done) return;
                if (!stillDir) stillDir = fs.mkdtempSync(path.join(require('os').tmpdir(), 'potimarron-'));
                const file = path.join(stillDir, i + '-' + w + 'x' + h + (sel ? 's' : '') + 'p' + pct + '.bgra');
                await fs.promises.writeFile(file, px);
                if (!done) send('script-message-to', 'potimarron', 'flux-still-ready', String(i), String(w), String(h), sel ? '1' : '0', String(pct), file);
              });
              nextStill();
            }
          }
          else if (name === 'flux-goto') { const i = Number(msg.args[1]); if (Number.isInteger(i) && i >= 0 && i < urls.length) { open(i); if (msg.args[2] === 'resume' && !o.live) resume = resumes[i]; } }
        } else if (msg.event === 'file-loaded') {
          loaded = true; clearTimeout(loadT);
          // La reprise ne vaut que pour le premier titre ouvert.
          if (resume) { send('seek', resume, 'absolute'); resume = 0; }
          send('script-message-to', 'potimarron', 'flux-index', String(state.index), String(urls.length));
          if (o.live) send('script-message-to', 'potimarron', 'flux-base', String(base), String(total));
          sendVariants();
          sendTitles();
          if (!hinted) { hinted = true; if (!o.ui) send('show-text', 'A audio  ·  S sous-titres  ·  R format  ·  Z remplir  ·  Échap quitter', 5000); }
        } else if (msg.event === 'end-file') {
          // Replay en échec, ou arrivé à l'heure actuelle : retour au direct.
          if (replayT && (msg.reason === 'error' || msg.reason === 'eof')) {
            if (msg.reason === 'error') send('show-text', 'Replay indisponible pour cette chaîne', 3000);
            open(state.index);
            return;
          }
          if (msg.reason === 'error' && o.live && /^https?:\/\//i.test(unit(state.index).a || '') && !tried.has(state.index)) {
            // Format rapide (MPEG-TS) en échec : même chaîne en HLS, une seule fois.
            tried.add(state.index);
            send('loadfile', unit(state.index).a, 'replace');
          } else if (msg.reason === 'error') { resume = 0; send('show-text', 'Flux indisponible. Échap pour revenir.', 600000); }
          else if (msg.reason !== 'eof') return;
          else if (o.live) {
            // Coupure du direct : on se reconnecte à la même chaîne, quelques fois.
            if (retries++ < 5) retry = setTimeout(() => open(state.index), 2000);
            else send('show-text', 'Flux interrompu. Échap pour revenir.', 600000);
          } else if (o.autoNext && state.index < urls.length - 1) open(state.index + 1);
          else { state.ended = true; send('quit'); } // l'application propose la suite
        }
      };
      socket.on('data', (chunk) => {
        buffer += chunk;
        let cut;
        while ((cut = buffer.indexOf('\n')) >= 0) {
          const line = buffer.slice(0, cut);
          buffer = buffer.slice(cut + 1);
          try { handle(JSON.parse(line)); } catch { /* ligne incomplète ou inconnue */ }
        }
      });
      socket.on('error', () => {});

      send('keybind', 'ESC', 'quit');
      send('keybind', 'BS', 'quit');
      // Télécommande et clavier : espace/entrée = pause, flèches = ±10 s (maintenir accélère), haut/bas = volume (hors direct).
      ['SPACE', 'ENTER', 'MBTN_MID', 'PLAY', 'PAUSE', 'PLAYPAUSE'].forEach((key) => send('keybind', key, 'cycle pause'));
      send('keybind', 'LEFT', 'seek -10');
      send('keybind', 'RIGHT', 'seek 10');
      send('keybind', 'Shift+LEFT', 'seek -60');
      send('keybind', 'Shift+RIGHT', 'seek 60');
      send('keybind', 'WHEEL_UP', 'add volume 5');
      send('keybind', 'WHEEL_DOWN', 'add volume -5');
      // Interface maison : A = audio, S = sous-titres, clic droit = réglages. Ici : R = format de l'image, Z = remplir l'écran, I = infos.
      send('keybind', 'r', 'osd-auto cycle-values video-aspect-override -1 16:9 4:3 2.35:1');
      send('keybind', 'z', 'osd-auto cycle-values panscan 0 1');
      send('keybind', 'i', 'script-binding stats/display-stats-toggle');
      ['m', 'M'].forEach((key) => send('keybind', key, 'cycle mute')); // majuscule : Verr. Maj enclenché
      ['f', 'F'].forEach((key) => send('keybind', key, 'cycle fullscreen'));
      send('keybind', 'MBTN_LEFT_DBL', 'cycle fullscreen');
      if (o.wid) { send('keybind', 'F11', 'cycle fullscreen'); ['MBTN_BACK', 'Alt+LEFT'].forEach((key) => send('keybind', key, 'keypress ESC')); } // mêmes gestes que dans l'application
      if (!o.live) {
        send('keybind', 'UP', 'add volume 5');
        send('keybind', 'DOWN', 'add volume -5');
      }
      if (o.live) {
        ['UP', 'PGUP'].forEach((key) => send('keybind', key, 'script-message flux-prev'));
        ['DOWN', 'PGDWN'].forEach((key) => send('keybind', key, 'script-message flux-next'));
      }
      ['time-pos', 'duration', 'volume', 'mute', ...(o.wid ? ['fullscreen'] : [])].forEach((name, i) => send('observe_property', i + 1, name));
      open(start);
    }).catch(finish);
  });
}

// Commande envoyée au lecteur en cours (touches de la page, plein écran de la fenêtre) ; sans effet s'il n'y en a pas.
let remote = null;
const tell = (...command) => { if (remote) remote(...command); };

const stop = () => { if (child) child.kill(); };

// Programme mpv dans le dossier livré : mpv.exe sous Windows, l'application mpv.app (avec ses bibliothèques) sur Mac.
// Linux : mpv livré avec l'application (dossier extrait d'une AppImage de mpv, point d'entrée AppRun) ; à défaut, le mpv installé sur le système.
const mpvBin = (dir, platform = process.platform) => {
  if (platform === 'linux') { const f = path.join(dir, 'AppRun'); return fs.existsSync(f) ? f : 'mpv'; }
  return path.join(dir, ...(platform === 'win32' ? ['mpv.exe'] : platform === 'darwin' ? ['mpv.app', 'Contents', 'MacOS', 'mpv'] : ['mpv']));
};

module.exports = { mpvBin, play, stop, tell, args, replayUrl, serverStamp };

// Logiciel Windows : l'application web dans Electron, lecture vidéo par mpv, mises à jour automatiques.
const { app, BrowserWindow, ipcMain, protocol, net, session, dialog, Menu, shell, Notification } = require('electron');
const { autoUpdater } = require('electron-updater');
const path = require('path');
const fs = require('node:fs');
const { pathToFileURL } = require('url');
const mpv = require('./mpv');
const { mpvKey } = require('./keys');
const { diagnose } = require('./netdiag');
const macUpdate = require('./macupdate');
const isMac = process.platform === 'darwin';
let macInfo = null;

// Identifiant demandé par le fournisseur (voir aussi capacitor.config.json).
const userAgent = 'VLC/3.0.20 LibVLC/3.0.20';
const root = path.join(__dirname, 'app');
const home = 'flux://app/index.html';
let win = null;
let playing = false;
let inside = false; // lecture en cours dans la fenêtre de l'application
let closing = false; // fermeture demandée pendant une lecture
let update = { state: 'idle' };

// Le son de l'animation de démarrage doit jouer sans clic préalable.
app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required');
// Même identifiant que l'installeur : la barre des tâches rattache la fenêtre au raccourci et à l'icône du potimarron.
// Linux : fenêtre X11 (même sous Wayland, par XWayland), sinon mpv ne peut pas dessiner dedans.
if (process.platform === 'linux' && process.env.DISPLAY) app.commandLine.appendSwitch('ozone-platform', 'x11');
app.setAppUserModelId('com.cocolegeek.flux');

protocol.registerSchemesAsPrivileged([{ scheme: 'flux', privileges: { standard: true, secure: false, supportFetchAPI: true, corsEnabled: true } }]);

// Téléchargements hors connexion, dans le dossier de données de l'application ; avancement repris sur l'icône de la barre des tâches.
let dls = null;
const downloads = () => dls || (dls = require('./downloads')(path.join(app.getPath('userData'), 'telechargements'), {
  userAgent,
  online: () => net.isOnline(),
  emit: (d) => {
    if (!win || win.isDestroyed()) return;
    win.webContents.send('flux:dl', d);
    win.setProgressBar(d.state === 'run' && d.total ? Math.min(1, d.done / d.total) : -1);
  },
  finished: (title, ok) => {
    if (!Notification.isSupported()) return;
    const n = new Notification({ title, body: ok ? 'Prêt à regarder sans connexion' : 'Téléchargement interrompu, à reprendre dans l’app', icon: path.join(root, 'icon.png'), silent: playing });
    n.on('click', () => { if (win && !win.isDestroyed() && !playing) { if (win.isMinimized()) win.restore(); win.focus(); } });
    n.show();
  },
}));
ipcMain.handle('flux:dl', async (event, name, arg) => {
  if (!event.senderFrame || !event.senderFrame.url.startsWith('flux://app/')) throw new Error('Appel refusé');
  if (!['start', 'pause', 'pauseAll', 'remove', 'list', 'size'].includes(name)) throw new Error('Appel refusé');
  return downloads().api[name](arg || {});
});

function serve(request) {
  const poster = /^\/_dl\/([A-Za-z0-9_-]+\.img)$/.exec(new URL(request.url).pathname);
  if (poster) return net.fetch(pathToFileURL(downloads().poster(poster[1])).toString()).catch(() => new Response('', { status: 404 }));
  const file = path.join(root, decodeURIComponent(new URL(request.url).pathname));
  const rel = path.relative(root, file);
  if (rel.startsWith('..') || path.isAbsolute(rel)) return new Response('Interdit', { status: 403 });
  return net.fetch(pathToFileURL(file).toString());
}

// Comme l'application Android : requêtes directes vers le serveur IPTV, sans blocage CORS.
function openNetwork() {
  const filter = { urls: ['http://*/*', 'https://*/*'] };
  session.defaultSession.webRequest.onBeforeSendHeaders(filter, (d, done) => {
    // Lecteur YouTube intégré (bandes-annonces) : il refuse (erreur 153) une page sans Referer ; on laisse ses requêtes intactes.
    if (/^https:\/\/([\w-]+\.)?(youtube(-nocookie)?|ytimg|googlevideo|google)\.com\//.test(d.url)) return done({ requestHeaders: d.requestHeaders });
    const headers = d.requestHeaders;
    delete headers.Origin;
    delete headers.Referer;
    headers['User-Agent'] = userAgent;
    done({ requestHeaders: headers });
  });
  session.defaultSession.webRequest.onHeadersReceived(filter, (d, done) => {
    const headers = {};
    const src = d.responseHeaders || {};
    const type = String((src['content-type'] || src['Content-Type'] || [''])[0]);
    const image = /^image\//i.test(type);
    Object.keys(src).forEach((k) => {
      if (/^access-control-/i.test(k)) return;
      if (image && /^(cache-control|expires|pragma)$/i.test(k)) return; // les affiches changent rarement : on les garde
      headers[k] = src[k];
    });
    if (image) headers['cache-control'] = ['public, max-age=2592000'];
    headers['access-control-allow-origin'] = ['*'];
    headers['access-control-allow-headers'] = ['*'];
    headers['access-control-allow-methods'] = ['*']; // l'envoi de la synchronisation est un PUT
    done({ responseHeaders: headers });
  });
}

function createWindow() {
  win = new BrowserWindow({
    width: 1280, height: 800, minWidth: 480, minHeight: 480, backgroundColor: '#0b0c11', title: 'Potimarron TV', autoHideMenuBar: true, show: false,
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, sandbox: true, nodeIntegration: false },
  });
  // Ouverte agrandie (plein écran de travail) mais avec la barre de titre : réduire / fermer restent accessibles ; F11 passe en vrai plein écran.
  win.maximize(); win.show();
  // Bande-annonce : ouverte dans le navigateur de l'ordinateur ; toute autre adresse reste refusée.
  win.webContents.setWindowOpenHandler(({ url }) => { if (/^https:\/\/www\.youtube\.com\/watch\?\S+$/.test(url)) shell.openExternal(url); return { action: 'deny' }; });
  win.webContents.on('will-navigate', (e, url) => { if (!url.startsWith('flux://app/')) e.preventDefault(); });
  // Bande-annonce : quand le lecteur YouTube (une page à part dans la fenêtre) a le clavier, Échap n'atteint pas l'appli ; il est pris ici.
  // Sinon l'appli le reçoit normalement (le traiter aussi ici fermerait la fiche en même temps).
  const inFrame = () => { const f = win.webContents.focusedFrame; return !!(f && f.parent); };
  const closeTrailer = () => win.webContents.executeJavaScript("(function(){var t=document.querySelector('.modal.trailer');if(t)t._close()})()").catch(() => {});
  win.webContents.on('before-input-event', (e, i) => {
    if (i.key !== 'Escape' || !inFrame()) return;
    e.preventDefault();
    if (i.type === 'keyDown' && !i.isAutoRepeat) closeTrailer();
  });
  // Bouton « précédent » de la souris et Alt+Gauche : comme Échap.
  const goBack = () => { if (inside) mpv.tell('keypress', 'ESC'); else if (inFrame()) closeTrailer(); else ['keyDown', 'keyUp'].forEach((type) => win.webContents.sendInputEvent({ type, keyCode: 'Escape' })); };
  win.on('app-command', (e, cmd) => { if (cmd === 'browser-backward') goBack(); });
  win.webContents.on('before-input-event', (e, input) => {
    if (input.type === 'keyDown' && input.alt && input.key === 'ArrowLeft') { goBack(); e.preventDefault(); }
    if (input.type === 'keyDown' && input.key === 'F11') { win.setFullScreen(!win.isFullScreen()); e.preventDefault(); }
  });
  // Lecteur dans la fenêtre : les touches que la page reçoit vont au lecteur, une par une (répétition du système comprise pour celles qui se maintiennent).
  // Ne pas compter sur `keyUp` : Windows ne l'envoie pas quand l'appui a été retenu ici.
  win.webContents.on('before-input-event', (e, input) => {
    if (!inside || e.defaultPrevented || input.key === 'F11') return;
    e.preventDefault();
    const k = input.type === 'keyDown' ? mpvKey(input) : '';
    if (k && (!input.isAutoRepeat || /(LEFT|RIGHT|UP|DOWN|PGDWN|^[zxZX])$/.test(k))) mpv.tell('keypress', k);
  });
  ['enter-full-screen', 'leave-full-screen'].forEach((n) => win.on(n, () => { if (inside) mpv.tell('set_property', 'fullscreen', win.isFullScreen()); }));
  // Fermée pendant un film : le lecteur s'arrête d'abord et rend sa position ; la page l'enregistre, puis la fenêtre se ferme pour de bon.
  win.on('close', (e) => {
    trace('fenêtre close (playing=' + playing + ')');
    if (!playing || closing) return;
    e.preventDefault();
    closing = true;
    mpv.stop();
    setTimeout(() => { if (win && !win.isDestroyed()) win.destroy(); }, 3000); // jamais bloquée, même si le lecteur ne répond plus
  });
  win.on('closed', () => { trace('fenêtre closed'); win = null; });
  win.webContents.on('render-process-gone', (e, d) => trace('rendu perdu : ' + d.reason));
  win.loadURL(home);
}

// Appels à l'API du serveur IPTV faits ici (pas depuis la page) : pas de CORS ni d'en-têtes bricolés, et la vraie cause d'un échec est rendue.
// Même méthode que l'application Android (requête HTTP simple, sans en-têtes de navigateur) : certains serveurs IPTV
// coupent la connexion aux requêtes qui ressemblent à un navigateur. Repli sur le moteur de Chromium si elle échoue.
function plainGet(url, hops = 0) {
  return new Promise((resolve, reject) => {
    const target = new URL(url);
    const lib = target.protocol === 'https:' ? require('https') : require('http');
    const req = lib.get(target, { headers: { 'User-Agent': userAgent, Accept: '*/*', 'Accept-Encoding': 'gzip, deflate' }, timeout: 60000 }, (res) => {
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location && hops < 5) {
        res.resume();
        const next = new URL(res.headers.location, target).toString();
        return resolve(/^https?:\/\//i.test(next) ? plainGet(next, hops + 1) : { error: 'redirection refusée' });
      }
      const zlib = require('zlib');
      const enc = String(res.headers['content-encoding'] || '').toLowerCase();
      const out = enc === 'gzip' ? res.pipe(zlib.createGunzip()) : enc === 'deflate' ? res.pipe(zlib.createInflate()) : res;
      const chunks = [];
      out.on('data', (c) => chunks.push(c));
      out.on('end', () => resolve({ status: res.statusCode, body: Buffer.concat(chunks).toString('utf8') }));
      out.on('error', reject);
      res.on('error', reject);
    });
    req.on('timeout', () => req.destroy(Object.assign(new Error('délai'), { code: 'TIMEOUT' })));
    req.on('error', reject);
  });
}
ipcMain.handle('flux:http', async (event, url) => {
  if (!event.senderFrame || !event.senderFrame.url.startsWith('flux://app/')) throw new Error('Appel refusé');
  if (typeof url !== 'string' || !/^https?:\/\//i.test(url)) return { error: 'adresse refusée' };
  let first = null;
  try {
    const r = await plainGet(url);
    if (!r.error) return r;
    first = r.error;
  } catch (e) {
    first = e && e.code ? 'ERR_' + String(e.code) : 'inconnue';
  }
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 60000);
  try {
    const r = await net.fetch(url, { headers: { 'User-Agent': userAgent }, signal: ctrl.signal, bypassCustomProtocolHandlers: true });
    return { status: r.status, body: await r.text() };
  } catch (e) {
    // Seuls les codes d'erreur réseau sont renvoyés : le message complet pourrait contenir l'adresse et les identifiants.
    const code = String((e && e.message) || e).match(/ERR_[A-Z_]+/);
    // Où ça casse (DNS, connexion TCP, réponse) : sans identifiants, pour comprendre un blocage côté réseau ou serveur.
    let where = '';
    try { where = await diagnose(url); } catch { /* diagnostic indisponible */ }
    return { error: (first || 'inconnue') + (code ? ' / ' + code[0] : '') + (where ? ' · ' + where : '') };
  } finally { clearTimeout(timer); }
});
ipcMain.handle('flux:update-state', () => update);
ipcMain.handle('flux:download', (event) => {
  if (!event.senderFrame || !event.senderFrame.url.startsWith('flux://app/')) throw new Error('Appel refusé');
  if (update.state === 'available') downloadNow();
});
ipcMain.handle('flux:check', (event) => {
  if (!event.senderFrame || !event.senderFrame.url.startsWith('flux://app/')) throw new Error('Appel refusé');
  if (app.isPackaged) checkNow();
});
ipcMain.handle('flux:install', (event) => {
  if (!event.senderFrame || !event.senderFrame.url.startsWith('flux://app/')) throw new Error('Appel refusé');
  if (update.state === 'ready') { if (isMac) macUpdate.install(); else autoUpdater.quitAndInstall(true, true); }
});

// Journal d'événements (noms seulement, jamais d'adresse ni d'identifiant) : %APPDATA%\Potimarron TV\debug.log. Sert à comprendre un « l'application s'est fermée ».
const logFile = () => path.join(app.getPath('userData'), 'debug.log');
function trace(what) {
  try {
    const fs = require('fs'), f = logFile();
    if (fs.existsSync(f) && fs.statSync(f).size > 60000) fs.writeFileSync(f, '');
    fs.appendFileSync(f, new Date().toISOString() + ' ' + what + '\n');
  } catch { /* journal facultatif */ }
}
// Retour à l'application après la lecture : la fenêtre n'a jamais été masquée (une fenêtre masquée ne revenait pas au premier plan sous Windows : l'appli
// semblait fermée) ; elle reste simplement sous le lecteur, sans bouton propre dans la barre des tâches, et le reprend à la fin.
function reveal() {
  if (!win || win.isDestroyed()) return trace('reveal sans fenêtre');
  win.setSkipTaskbar(false);
  if (win.isMinimized()) win.restore();
  win.show();
  win.focus();
  win.webContents.focus(); // le clavier était peut-être au lecteur
  trace('reveal');
}
// Identifiant de la fenêtre pour `--wid` de mpv ; '' si le lecteur ne peut pas s'y poser (Mac, Linux sans X11).
function handle() {
  if (isMac || !win || win.isDestroyed() || (process.platform === 'linux' && !process.env.DISPLAY)) return '';
  const h = win.getNativeWindowHandle();
  return String(h.length >= 8 ? h.readBigUInt64LE(0) : h.readUInt32LE(0));
}
// Écrit tout de suite sur le disque ce que la page vient d'enregistrer (Chromium attend sinon plusieurs secondes, perdues en cas de plantage).
const keepStorage = () => setTimeout(() => session.defaultSession.flushStorageData(), 400);
// Volume et muet : gardés d'une vidéo à l'autre et après fermeture, comme Netflix.
const soundFile = () => path.join(app.getPath('userData'), 'son.json');
let sound = null;
function loadSound() {
  if (!sound) { try { sound = JSON.parse(fs.readFileSync(soundFile(), 'utf8')) || {}; } catch { sound = {}; } }
  return { volume: Number.isFinite(sound.volume) ? sound.volume : 100, mute: sound.mute === true };
}
const saveSound = () => { try { fs.writeFileSync(soundFile(), JSON.stringify(sound)); } catch { /* disque plein : tant pis */ } };
ipcMain.handle('flux:play', async (event, options) => {
  if (!event.senderFrame || !event.senderFrame.url.startsWith('flux://app/')) throw new Error('Appel refusé');
  if (playing) throw new Error('Une lecture est déjà en cours');
  playing = true;
  // Une seule icône dans la barre des tâches : celle du lecteur (mpv, qui a sa fenêtre plein écran). La fenêtre de l'application reste ouverte dessous
  // mais sans bouton ; à la fin de la lecture, même sur erreur, elle est reprise (Windows la réactive tout seul : c'est la fenêtre juste en dessous).
  trace('lecture début');
  // Windows et Linux : mpv dessine dans la fenêtre même de l'application (`inside`). Mac : impossible depuis un autre programme, il garde la sienne.
  const wid = handle(), wasFull = win.isFullScreen();
  let css = null;
  inside = !!wid;
  // La page reste dessous : rien à dessiner ni à animer pendant le film.
  if (inside) css = win.webContents.insertCSS('html{background:#000!important}body{visibility:hidden!important}*,*::before,*::after{animation:none!important;transition:none!important}').catch(() => null);
  const hideT = inside ? null : setTimeout(() => { if (playing && win && !win.isDestroyed()) win.setSkipTaskbar(true); }, 900);
  try {
    const bin = mpv.mpvBin(path.join(app.isPackaged ? process.resourcesPath : path.join(__dirname, 'vendor'), 'mpv'));
    return await mpv.play(bin, { ...options, userAgent, wid, fs: wasFull, ...loadSound(), onSound: (k, v) => { sound[k] = v; },
      onFullscreen: (on) => { if (inside && win && !win.isDestroyed() && win.isFullScreen() !== on) win.setFullScreen(on); },
      onDetached: () => { trace('lecteur dans sa propre fenêtre'); inside = false; },
      local: (f) => downloads().owns(f), still: require('./stills').still, onProgress: (p) => { if (win && !win.isDestroyed()) win.webContents.send('flux:progress', p); keepStorage(); }, ui: app.isPackaged ? path.join(process.resourcesPath, 'mpv-ui', 'potimarron.lua') : path.join(__dirname, 'mpv-ui', 'potimarron.lua') });
  } finally {
    playing = false;
    saveSound();
    clearTimeout(hideT);
    if (inside && !closing && win && !win.isDestroyed() && win.isFullScreen() !== wasFull) win.setFullScreen(wasFull);
    inside = false;
    const key = await css;
    if (key && win && !win.isDestroyed()) await win.webContents.removeInsertedCSS(key).catch(() => {});
    trace('lecture fin');
    keepStorage();
    if (closing) setTimeout(() => { if (win && !win.isDestroyed()) win.close(); }, 500); // le temps que la page enregistre la position
    else reveal();
  }
});

// Les nouvelles versions sont signalées ; le téléchargement ne démarre que sur demande, l'installation a lieu au redémarrage.
const sendUpdate = (data) => { update = data; if (win && !win.isDestroyed()) win.webContents.send('flux:update', data); };
const checkNow = () => { if (isMac) macCheck(); else autoUpdater.checkForUpdates().catch(() => {}); };
const downloadNow = () => { if (isMac) macDownload(); else autoUpdater.downloadUpdate().catch(() => {}); };
// Mac : même parcours que Windows (signalée, téléchargée sur demande, installée au redémarrage), par notre propre mécanisme (application non signée).
async function macCheck() {
  if (update.state === 'downloading' || update.state === 'ready') return;
  try {
    const info = await macUpdate.find();
    if (info) { macInfo = info; sendUpdate({ state: 'available', version: info.version, percent: 0 }); } else if (update.state === 'available') sendUpdate({ state: 'idle' });
  } catch { /* hors ligne : on réessaiera */ }
}
async function macDownload() {
  if (!macInfo || update.state !== 'available') return;
  const version = macInfo.version;
  sendUpdate({ state: 'downloading', version, percent: 0 });
  try {
    await macUpdate.fetchUpdate(macInfo, (loaded, total) => sendUpdate({ state: 'downloading', version, percent: total ? Math.round(loaded * 100 / total) : 0, loaded, total }));
    sendUpdate({ state: 'ready', version, percent: 100 });
  } catch (e) { sendUpdate({ state: 'available', version, percent: 0, error: String((e && e.message) || 'erreur').slice(0, 200) }); }
}
function watchMacUpdates() {
  macCheck();
  setInterval(macCheck, 30 * 60 * 1000);
  let last = Date.now();
  app.on('browser-window-focus', () => { if (Date.now() - last > 10 * 60 * 1000) { last = Date.now(); macCheck(); } });
}
function watchUpdates() {
  if (!app.isPackaged) return;
  if (isMac) return watchMacUpdates();
  // Rien ne se télécharge sans accord : la version disponible est seulement signalée (pastille sur les Réglages), l'utilisateur choisit quand la prendre.
  autoUpdater.autoDownload = false;
  // Un téléchargement qui échoue revient à « disponible » avec la raison : la carte des Réglages propose de réessayer.
  autoUpdater.on('error', (e) => { if (update.state === 'downloading') send({ state: 'available', version: update.version, percent: 0, error: String((e && e.message) || 'erreur').slice(0, 200) }); });
  // L'état est envoyé à l'application, qui l'affiche sur son propre écran de mise à jour.
  const send = (data) => { update = data; if (win && !win.isDestroyed()) win.webContents.send('flux:update', data); };
  autoUpdater.on('update-available', (info) => { if (update.state !== 'downloading' && update.state !== 'ready') send({ state: 'available', version: info.version, percent: 0 }); });
  autoUpdater.on('update-not-available', () => { if (update.state === 'available') send({ state: 'idle' }); });
  autoUpdater.on('download-progress', (p) => send({ state: 'downloading', version: update.version, percent: Math.round(p.percent), loaded: p.transferred, total: p.total }));
  autoUpdater.on('update-downloaded', (info) => send({ state: 'ready', version: info.version, percent: 100 }));
  const check = () => autoUpdater.checkForUpdates().catch(() => {});
  check();
  // Vérification régulière pendant que le logiciel reste ouvert, et au retour sur la fenêtre.
  setInterval(check, 30 * 60 * 1000);
  let last = Date.now();
  app.on('browser-window-focus', () => { if (Date.now() - last > 10 * 60 * 1000) { last = Date.now(); check(); } });
}

if (!app.requestSingleInstanceLock()) app.quit();
else {
  app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });
  app.whenReady().then(() => {
    Menu.setApplicationMenu(null);
    protocol.handle('flux', serve);
    openNetwork();
    createWindow();
    watchUpdates();
  });
  app.on('window-all-closed', () => { trace('window-all-closed'); mpv.stop(); app.quit(); });
  app.on('before-quit', () => trace('before-quit'));
  process.on('uncaughtException', (e) => trace('exception : ' + String((e && e.message) || e).slice(0, 200)));
}

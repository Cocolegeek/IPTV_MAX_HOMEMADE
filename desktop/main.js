// Logiciel Windows : l'application web dans Electron, lecture vidéo par mpv, mises à jour automatiques.
const { app, BrowserWindow, ipcMain, protocol, net, session, dialog, Menu } = require('electron');
const { autoUpdater } = require('electron-updater');
const path = require('path');
const { pathToFileURL } = require('url');
const mpv = require('./mpv');

// Identifiant demandé par le fournisseur (voir aussi capacitor.config.json).
const userAgent = 'VLC/3.0.20 LibVLC/3.0.20';
const root = path.join(__dirname, 'app');
const home = 'flux://app/index.html';
let win = null;
let playing = false;

protocol.registerSchemesAsPrivileged([{ scheme: 'flux', privileges: { standard: true, secure: false, supportFetchAPI: true, corsEnabled: true } }]);

function serve(request) {
  const file = path.join(root, decodeURIComponent(new URL(request.url).pathname));
  const rel = path.relative(root, file);
  if (rel.startsWith('..') || path.isAbsolute(rel)) return new Response('Interdit', { status: 403 });
  return net.fetch(pathToFileURL(file).toString());
}

// Comme l'application Android : requêtes directes vers le serveur IPTV, sans blocage CORS.
function openNetwork() {
  const filter = { urls: ['http://*/*', 'https://*/*'] };
  session.defaultSession.webRequest.onBeforeSendHeaders(filter, (d, done) => {
    const headers = d.requestHeaders;
    delete headers.Origin;
    delete headers.Referer;
    headers['User-Agent'] = userAgent;
    done({ requestHeaders: headers });
  });
  session.defaultSession.webRequest.onHeadersReceived(filter, (d, done) => {
    const headers = {};
    const type = String((d.responseHeaders['content-type'] || d.responseHeaders['Content-Type'] || [''])[0]);
    const image = /^image\//i.test(type);
    Object.keys(d.responseHeaders || {}).forEach((k) => {
      if (/^access-control-/i.test(k)) return;
      if (image && /^(cache-control|expires|pragma)$/i.test(k)) return; // les affiches changent rarement : on les garde
      headers[k] = d.responseHeaders[k];
    });
    if (image) headers['cache-control'] = ['public, max-age=2592000'];
    headers['access-control-allow-origin'] = ['*'];
    headers['access-control-allow-headers'] = ['*'];
    done({ responseHeaders: headers });
  });
}

function createWindow() {
  win = new BrowserWindow({
    width: 1280, height: 800, minWidth: 480, minHeight: 480, backgroundColor: '#0b0c11', title: 'Potimarron TV',
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, sandbox: true, nodeIntegration: false },
  });
  win.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  win.webContents.on('will-navigate', (e, url) => { if (!url.startsWith('flux://app/')) e.preventDefault(); });
  win.webContents.on('before-input-event', (e, input) => {
    if (input.type === 'keyDown' && input.key === 'F11') { win.setFullScreen(!win.isFullScreen()); e.preventDefault(); }
  });
  win.on('closed', () => { win = null; });
  win.loadURL(home);
}

ipcMain.handle('flux:play', async (event, options) => {
  if (!event.senderFrame || !event.senderFrame.url.startsWith('flux://app/')) throw new Error('Appel refusé');
  if (playing) throw new Error('Une lecture est déjà en cours');
  playing = true;
  try {
    const bin = path.join(app.isPackaged ? process.resourcesPath : path.join(__dirname, 'vendor'), 'mpv', 'mpv.exe');
    return await mpv.play(bin, { ...options, userAgent });
  } finally {
    playing = false;
    if (win) win.focus();
  }
});

// Les nouvelles versions se téléchargent en arrière-plan et s'installent à la fermeture.
function watchUpdates() {
  if (!app.isPackaged) return;
  autoUpdater.on('error', () => {});
  autoUpdater.once('update-downloaded', async () => {
    if (!win || playing) return;
    const { response } = await dialog.showMessageBox(win, {
      type: 'info', message: 'Une mise à jour de Potimarron TV est prête.', buttons: ['Redémarrer maintenant', 'Plus tard'], defaultId: 0, cancelId: 1,
    });
    if (response === 0) autoUpdater.quitAndInstall(true, true);
  });
  const check = () => autoUpdater.checkForUpdates().catch(() => {});
  check();
  setInterval(check, 6 * 3600 * 1000);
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
  app.on('window-all-closed', () => { mpv.stop(); app.quit(); });
}

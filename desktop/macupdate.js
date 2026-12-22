// Mise à jour du Mac : application non signée, electron-updater ne peut donc pas s'en charger. On lit la dernière version publiée sur GitHub,
// on télécharge le .dmg (sans passer par un navigateur : pas de quarantaine, donc pas d'avertissement Gatekeeper), puis au redémarrage un petit
// script remplace l'application par la nouvelle et la relance.
const { app, shell } = require('electron');
const fs = require('fs');
const os = require('os');
const path = require('path');
const https = require('https');
const { spawn } = require('child_process');

const repo = 'Cocolegeek/IPTV_MAX_HOMEMADE';
const buildOf = (v) => Number(String(v || '').split('.').pop()) || 0;
let dmg = null;

function getJson(url) {
  return new Promise((resolve, reject) => {
    https.get(url, { headers: { 'User-Agent': 'PotimarronTV', Accept: 'application/vnd.github+json' } }, (r) => {
      if (r.statusCode !== 200) { r.resume(); return reject(new Error('HTTP ' + r.statusCode)); }
      let s = ''; r.setEncoding('utf8'); r.on('data', (c) => { s += c; }); r.on('end', () => { try { resolve(JSON.parse(s)); } catch (e) { reject(e); } });
    }).on('error', reject);
  });
}

// Renvoie { version, url } si une version plus récente existe, sinon null.
async function find() {
  const rel = await getJson(`https://api.github.com/repos/${repo}/releases/latest`);
  const asset = (rel.assets || []).filter((a) => a.name === 'PotimarronTV-mac.dmg')[0];
  if (!asset || buildOf(rel.tag_name) <= buildOf(app.getVersion())) return null;
  return { version: String(rel.tag_name).replace(/^v/, ''), url: asset.browser_download_url };
}

function download(url, dest, onProgress, hops) {
  return new Promise((resolve, reject) => {
    https.get(url, { headers: { 'User-Agent': 'PotimarronTV' } }, (r) => {
      if (r.statusCode >= 300 && r.statusCode < 400 && r.headers.location && (hops || 0) < 6) { r.resume(); return resolve(download(r.headers.location, dest, onProgress, (hops || 0) + 1)); }
      if (r.statusCode !== 200) { r.resume(); return reject(new Error('HTTP ' + r.statusCode)); }
      const total = Number(r.headers['content-length']) || 0;
      let loaded = 0, t = 0;
      const out = fs.createWriteStream(dest);
      r.on('data', (c) => { loaded += c.length; const n = Date.now(); if (n - t > 250) { t = n; onProgress(loaded, total); } });
      r.pipe(out);
      out.on('finish', () => out.close(() => (total && loaded !== total ? reject(new Error('téléchargement incomplet')) : resolve())));
      out.on('error', reject);
      r.on('error', reject);
    }).on('error', reject);
  });
}

async function fetchUpdate(info, onProgress) {
  const dest = path.join(os.tmpdir(), 'PotimarronTV-update-' + info.version + '.dmg');
  try { fs.unlinkSync(dest); } catch { /* absent */ }
  await download(info.url, dest, onProgress);
  dmg = dest;
}

// Remplace l'application puis la relance. Si le dossier n'est pas modifiable (ou en cas de doute), le .dmg est simplement ouvert.
function install() {
  if (!dmg) return;
  const target = path.resolve(path.dirname(app.getPath('exe')), '..', '..');
  let writable = target.endsWith('.app');
  try { fs.accessSync(path.dirname(target), fs.constants.W_OK); } catch { writable = false; }
  if (!writable) { shell.openPath(dmg); return; }
  const script = [
    'sleep 2',
    'MNT=$(mktemp -d /tmp/potimarron-mnt.XXXXXX)',
    'hdiutil attach "$1" -nobrowse -noverify -noautoopen -mountpoint "$MNT" >/dev/null || { open "$1"; exit 1; }',
    'SRC=$(ls -d "$MNT"/*.app | head -n 1)',
    'NEW="$2.new"',
    'rm -rf "$NEW"',
    'if ditto "$SRC" "$NEW"; then xattr -cr "$NEW"; rm -rf "$2.old"; mv "$2" "$2.old" && mv "$NEW" "$2" && rm -rf "$2.old"; else rm -rf "$NEW"; fi',
    'hdiutil detach "$MNT" -force >/dev/null 2>&1',
    'rm -f "$1"',
    'open "$2"',
  ].join('\n');
  spawn('/bin/sh', ['-c', script, 'sh', dmg, target], { detached: true, stdio: 'ignore' }).unref();
  app.quit();
}

module.exports = { find, fetchUpdate, install };

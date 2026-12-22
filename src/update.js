// Mises à jour : Android (APK des Releases GitHub, avec progression) et Windows (électron-updater, état fourni par le processus principal).
import { Capacitor, registerPlugin } from '@capacitor/core';
import { showVersion } from './version.js';

const repo = 'Cocolegeek/IPTV_MAX_HOMEMADE';
const build = Number(import.meta.env.VITE_BUILD) || 0;
const updater = registerPlugin('Updater');
const desktop = window.fluxDesktop;

// Renvoie la version proposée ({ version, url }), null si on est à jour ; échoue si le serveur de mises à jour est injoignable
// (l'appelant décide s'il le dit : jamais pour une vérification faite en arrière-plan).
export async function findUpdate() {
  if (Capacitor.getPlatform() !== 'android' || !build) return null;
  const r = await fetch(`https://api.github.com/repos/${repo}/releases/latest`);
  if (!r.ok) throw new Error('HTTP ' + r.status);
  const release = await r.json();
  const latest = Number(String(release.tag_name || '').split('.').pop());
  const assets = release.assets || [];
  // « flux.apk » : ancien nom, gardé en repli (versions publiées avant le renommage).
  const apk = assets.filter((a) => a.name === 'potimarrontv.apk')[0] || assets.filter((a) => a.name === 'flux.apk')[0];
  return apk && latest > build ? { version: release.tag_name, url: apk.browser_download_url } : null;
}

// Android : onProgress({ loaded, total }) pendant le téléchargement.
export async function installUpdate(url, onProgress) {
  let handle = null;
  if (onProgress && updater.addListener) { try { handle = await updater.addListener('progress', onProgress); } catch { /* sans progression */ } }
  try { return await updater.install({ url }); } finally { if (handle && handle.remove) handle.remove(); }
}

// Windows : cb({ state: 'downloading' | 'ready', version, percent, loaded, total }) à chaque changement.
export function watchDesktopUpdate(cb) {
  if (!desktop || !desktop.onUpdate) return false;
  desktop.updateState().then((s) => { if (s && s.state && s.state !== 'idle') cb(s); }).catch(() => {});
  desktop.onUpdate(cb);
  return true;
}
export const installDesktop = () => desktop && desktop.installNow();
export const downloadDesktop = () => desktop && desktop.downloadNow && desktop.downloadNow();
export const checkDesktop = () => desktop && desktop.checkNow && desktop.checkNow();

// Nouveautés : notes des versions publiées (une ligne « - … » par changement, écrites à la publication), de la plus récente à la plus ancienne.
// since = numéro de version installée : seules les versions plus récentes sont gardées (0 = les `limit` dernières).
export async function releaseNotes(since, limit) {
  try {
    const r = await fetch(`https://api.github.com/repos/${repo}/releases?per_page=40`);
    if (!r.ok) return [];
    const list = await r.json();
    const out = [];
    list.forEach((x) => {
      const n = Number(String(x.tag_name || '').split('.').pop());
      const items = String(x.body || '').split('\n').map((l) => l.trim()).filter((l) => /^[-*] /.test(l)).map((l) => l.replace(/^[-*] /, ''));
      if (n && n > (since || 0) && items.length) out.push({ n, version: showVersion(x.tag_name), date: x.published_at, items });
    });
    out.sort((a, b) => b.n - a.n);
    return out.slice(0, limit || 12);
  } catch { return []; }
}
export const installedBuild = build;

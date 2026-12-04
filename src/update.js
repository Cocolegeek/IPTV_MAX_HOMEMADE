// Mises à jour : Android (APK des Releases GitHub, avec progression) et Windows (électron-updater, état fourni par le processus principal).
import { Capacitor, registerPlugin } from '@capacitor/core';

const repo = 'Cocolegeek/IPTV_MAX_HOMEMADE';
const build = Number(import.meta.env.VITE_BUILD) || 0;
const updater = registerPlugin('Updater');
const desktop = window.fluxDesktop;

export async function findUpdate() {
  if (Capacitor.getPlatform() !== 'android' || !build) return null;
  try {
    const r = await fetch(`https://api.github.com/repos/${repo}/releases/latest`);
    if (!r.ok) return null;
    const release = await r.json();
    const latest = Number(String(release.tag_name || '').split('.').pop());
    const apk = (release.assets || []).filter((a) => a.name === 'flux.apk')[0];
    return apk && latest > build ? { version: release.tag_name, url: apk.browser_download_url } : null;
  } catch { return null; }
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

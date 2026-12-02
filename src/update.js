// Application Android : propose la dernière version publiée sur GitHub (le logiciel Windows se met à jour seul).
import { Capacitor, registerPlugin } from '@capacitor/core';

const repo = 'Cocolegeek/IPTV_MAX_HOMEMADE';
const build = Number(import.meta.env.VITE_BUILD) || 0;
const updater = registerPlugin('Updater');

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

export const installUpdate = (url) => updater.install({ url });

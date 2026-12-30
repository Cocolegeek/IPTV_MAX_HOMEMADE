// Remplir la connexion de la télé depuis un téléphone : la télé ouvre un petit serveur sur le réseau local (PairPlugin.java), seulement pendant l'écran de connexion.
// Le QR code porte l'adresse locale avec un jeton propre à cet affichage ; rien ne passe par un service extérieur.
import { Capacitor, registerPlugin } from '@capacitor/core';
import qrcode from 'qrcode-generator';
import { markUrl } from './pumpkin.js';

const plugin = Capacitor.getPlatform() === 'android' ? registerPlugin('Pair') : null;
export const canPair = !!plugin;

// Le logo est donné au petit serveur pour que la page du téléphone ait la même image que la télé (rien n'est chargé depuis l'extérieur).
const logo = async () => {
  try {
    const b = await (await fetch(markUrl)).blob();
    return await new Promise((ok) => { const r = new FileReader(); r.onload = () => ok(String(r.result)); r.onerror = () => ok(''); r.readAsDataURL(b); });
  } catch (e) { return ''; }
};

// onPhone() : le téléphone est là (répété toutes les 2,5 s environ) ; onData({ server, user, pass }) : accès reçus, autant de fois que le téléphone en envoie.
// `status(état, cause)` répond au téléphone (« err » ou « ok »). Après « ok », le serveur se ferme seul une fois la réponse lue.
export async function pairStart(onData, onPhone) {
  let over = false;
  const hs = [await plugin.addListener('phone', () => { if (!over) onPhone(); }), await plugin.addListener('pair', (d) => { if (!over) onData(d); })];
  const mute = () => { over = true; hs.forEach((l) => l.remove()); };
  let url;
  try { url = (await plugin.start({ logo: await logo() })).url; } catch (e) { mute(); throw e; }
  const stop = () => { if (over) return; mute(); plugin.stop().catch(() => {}); };
  const status = (state, message) => { if (over) return; plugin.status({ state, message: message || '' }).catch(() => {}); if (state === 'ok') mute(); };
  const qr = qrcode(0, 'M'); qr.addData(url); qr.make();
  const n = qr.getModuleCount();
  let d = '';
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (qr.isDark(y, x)) d += `M${x + 4},${y + 4}h1v1h-1z`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${n + 8} ${n + 8}" shape-rendering="crispEdges"><rect width="100%" height="100%" fill="#fff"/><path d="${d}" fill="#000"/></svg>`;
  return { svg, url, stop, status };
}

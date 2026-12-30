// Remplir la connexion de la télé depuis un téléphone : la télé ouvre un petit serveur sur le réseau local (PairPlugin.java), seulement pendant l'écran de connexion.
// Le QR code porte l'adresse locale avec un jeton à usage unique ; rien ne passe par un service extérieur.
import { Capacitor, registerPlugin } from '@capacitor/core';
import qrcode from 'qrcode-generator';
import { markUrl } from './pumpkin.js';

const plugin = Capacitor.getPlatform() === 'android' ? registerPlugin('Pair') : null;
export const canPair = !!plugin;

// Démarre l'attente ; onData({ server, user, pass }) à la réception. Renvoie { svg, url, stop }.
// Le logo est donné au petit serveur pour que la page du téléphone ait la même image que la télé (rien n'est chargé depuis l'extérieur).
const logo = async () => {
  try {
    const b = await (await fetch(markUrl)).blob();
    return await new Promise((ok) => { const r = new FileReader(); r.onload = () => ok(String(r.result)); r.onerror = () => ok(''); r.readAsDataURL(b); });
  } catch (e) { return ''; }
};

// onPhone() : le téléphone a ouvert la page ; onData({ server, user, pass }) : accès reçus.
export async function pairStart(onData, onPhone) {
  const { url } = await plugin.start({ logo: await logo() });
  const hs = [await plugin.addListener('phone', () => { if (!stop.done && onPhone) onPhone(); }), await plugin.addListener('pair', (d) => { if (stop.done) return; stop.done = true; clean(); onData(d); })];
  const clean = () => { hs.forEach((h) => { try { h.remove(); } catch (e) { /* déjà retiré */ } }); plugin.stop().catch(() => {}); };
  const stop = () => { stop.done = true; clean(); };
  const qr = qrcode(0, 'M'); qr.addData(url); qr.make();
  const n = qr.getModuleCount();
  let d = '';
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (qr.isDark(y, x)) d += `M${x + 4},${y + 4}h1v1h-1z`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${n + 8} ${n + 8}" shape-rendering="crispEdges"><rect width="100%" height="100%" fill="#fff"/><path d="${d}" fill="#000"/></svg>`;
  return { svg, url, stop };
}

// Remplir la connexion de la télé depuis un téléphone : la télé ouvre un petit serveur sur le réseau local (PairPlugin.java), seulement pendant l'écran de connexion.
// Le QR code porte l'adresse locale avec un jeton à usage unique ; rien ne passe par un service extérieur.
import { Capacitor, registerPlugin } from '@capacitor/core';
import qrcode from 'qrcode-generator';

const plugin = Capacitor.getPlatform() === 'android' ? registerPlugin('Pair') : null;
export const canPair = !!plugin;

// Démarre l'attente ; onData({ server, user, pass }) à la réception. Renvoie { svg, url, stop }.
export async function pairStart(onData) {
  const { url } = await plugin.start();
  const handle = await plugin.addListener('pair', (d) => { if (stop.done) return; stop(); onData(d); });
  const stop = () => { stop.done = true; try { handle.remove(); } catch (e) { /* déjà retiré */ } plugin.stop().catch(() => {}); };
  const qr = qrcode(0, 'M'); qr.addData(url); qr.make();
  const n = qr.getModuleCount();
  let d = '';
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (qr.isDark(y, x)) d += `M${x + 4},${y + 4}h1v1h-1z`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${n + 8} ${n + 8}" shape-rendering="crispEdges"><rect width="100%" height="100%" fill="#fff"/><path d="${d}" fill="#000"/></svg>`;
  return { svg, url, stop };
}

// Journal de diagnostic : les dernières erreurs, gardées sur l'appareil (jamais envoyées nulle part), consultables dans « À propos ».
// Les adresses sont masquées : elles contiennent les identifiants.
const KEY = 'log', MAX = 60;
const read = () => { try { const l = JSON.parse(localStorage.getItem(KEY)); return Array.isArray(l) ? l : []; } catch { return []; } };
const lines = read();
let saveT = 0;
const save = () => { saveT = 0; try { localStorage.setItem(KEY, JSON.stringify(lines)); } catch { /* stockage plein : le journal reste en mémoire */ } };
const mask = (s) => String(s).replace(/https?:\/\/[^\s"')]+/g, '[adresse]').replace(/(password|username)=[^&\s]+/gi, '$1=***').slice(0, 200);
export function log(where, err) {
  const msg = err && err.message ? err.message : err;
  lines.push(new Date().toLocaleString('fr-FR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit' }) + ' · ' + where + ' · ' + mask(msg));
  if (lines.length > MAX) lines.splice(0, lines.length - MAX);
  if (!saveT) saveT = setTimeout(save, 500);
}
export const logText = () => lines.join('\n') || 'Aucune erreur enregistrée.';
if (typeof addEventListener === 'function') {
  addEventListener('error', (e) => log('erreur', e.message));
  addEventListener('unhandledrejection', (e) => log('promesse', e.reason));
}

// Journal de diagnostic : les dernières erreurs, gardées en mémoire (jamais envoyées nulle part), consultables dans « À propos ».
// Les adresses sont masquées : elles contiennent les identifiants.
const lines = [];
const mask = (s) => String(s).replace(/https?:\/\/[^\s"')]+/g, '[adresse]').replace(/(password|username)=[^&\s]+/gi, '$1=***').slice(0, 200);
export function log(where, err) {
  const msg = err && err.message ? err.message : err;
  lines.push(new Date().toLocaleTimeString('fr-FR') + ' · ' + where + ' · ' + mask(msg));
  if (lines.length > 60) lines.shift();
}
export const logText = () => lines.join('\n') || 'Aucune erreur enregistrée.';
if (typeof addEventListener === 'function') {
  addEventListener('error', (e) => log('erreur', e.message));
  addEventListener('unhandledrejection', (e) => log('promesse', e.reason));
}

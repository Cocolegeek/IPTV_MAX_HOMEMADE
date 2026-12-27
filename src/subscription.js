// État de l'abonnement IPTV : date de fin, blocage, connexions utilisées.
import { kv } from './store.js';

const day = (s) => new Date(s * 1000).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
// Réponse de connexion Xtream → { exp, status, max, on } (exp : secondes, 0 = sans date).
export function readInfo(j) {
  const u = (j && j.user_info) || {};
  return { exp: +u.exp_date || 0, status: String(u.status || ''), max: +u.max_connections || 0, on: +u.active_cons || 0, now: +((j && j.server_info) || {}).timestamp_now || 0 };
}
// Ce qui empêche de regarder, en une phrase (vide : rien à signaler). L'heure est celle du serveur : celle d'une télé peut être fausse.
export function trouble(i) {
  if (!i) return '';
  if (/expired/i.test(i.status) || (i.exp && i.now && i.exp < i.now)) return 'Ton abonnement a expiré' + (i.exp ? ' le ' + day(i.exp) : '') + '. Renouvelle-le auprès de ton fournisseur.';
  if (/banned|disabled/i.test(i.status)) return 'Ton compte est désactivé par ton fournisseur. Contacte-le pour le réactiver.';
  return '';
}
export const busyLine = (i) => (i && i.max > 0 && i.on >= i.max ? (i.max > 1 ? 'Les ' + i.max + ' connexions de ton abonnement sont déjà utilisées' : 'Ton abonnement est déjà utilisé') + ' sur un autre appareil.' : '');
export const useLine = (i) => (i.max > 0 ? 'Connexions utilisées : ' + i.on + ' sur ' + i.max : 'Abonnement actif');
export const keepInfo = (i) => kv.set('acctInfo', i);
export function infoLine() {
  const i = kv.get('acctInfo', null);
  if (!i) return '';
  return trouble(i) ? (/banned|disabled/i.test(i.status) ? 'Désactivé' : 'Expiré') : i.exp ? 'Jusqu’au ' + day(i.exp) : 'Sans date de fin';
}

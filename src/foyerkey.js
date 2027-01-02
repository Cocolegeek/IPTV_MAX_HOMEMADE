// Foyer de cet appareil : plusieurs maisons peuvent utiliser le même abonnement, chacune avec sa liste de profils et ses reprises.
// Le foyer d'origine n'a pas d'identité ('') : ses empreintes sont celles d'avant les foyers, rien n'est à déplacer.
import { kv } from './store.js';
import { sha256 } from './sha256.js';

const acctKey = (a) => sha256('abonnement\n' + a.user + '\n' + a.pass).slice(0, 16);
export const foyerId = (a) => kv.get('foyers', {})[acctKey(a)] || '';
export const lastFoyer = () => kv.get('foyer', '');
export function setFoyer(a, id) { kv.set('foyers', { ...kv.get('foyers', {}), [acctKey(a)]: id }); kv.set('foyer', id); }
// Liste des profils d'un foyer, et liste des foyers ajoutés à l'abonnement.
export const listKey = (a, f = foyerId(a)) => sha256('profils\n' + a.user + '\n' + a.pass + (f ? '\n' + f : ''));
export const indexKey = (a) => sha256('foyers\n' + a.user + '\n' + a.pass);
// Foyer déjà choisi ici (ou appareil d'avant les foyers, resté dans celui d'origine) : rien à demander.
export const foyerKnown = (a) => acctKey(a) in kv.get('foyers', {}) || kv.get('profAcct', '') === listKey(a, '');

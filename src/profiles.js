// Profils : plusieurs personnes sur le même abonnement, chacune avec sa reprise, ses favoris et ses chaînes.
// Les données du profil ouvert restent à leur place habituelle ; celles des autres attendent sous `data:<profil>`.
import { kv } from './store.js';

const OWN = ['prog', 'eps', 'likes', 'teams', 'liveRecent', 'liveQ', 'serVer', 'skips', 'syncDead', 'recentQ', 'discover', 'profile'];
const MAIN = 'm'; // profil d'origine : toujours là, ne se supprime pas
const clean = (n) => String(n || '').trim().slice(0, 30);

export const profiles = () => kv.get('profiles', null) || [{ id: MAIN, name: clean(kv.get('profile', '')) || 'Moi' }];
export const currentProfile = () => { const l = profiles(), id = kv.get('profileId', MAIN); return l.filter((p) => p.id === id)[0] || l[0]; };
export const isMain = (p) => p.id === MAIN;
// Nom refusé : phrase à afficher ; vide si le nom convient.
export const nameError = (name, self) => (!clean(name) ? 'Écris un prénom.' : profiles().some((p) => p !== self && (!self || p.id !== self.id) && p.name.toLowerCase() === clean(name).toLowerCase()) ? 'Ce nom est déjà pris.' : '');

// `a` : image choisie (avatars.js), vide = le potimarron.
export function addProfile(name, tint, pic) {
  const l = profiles(), p = { id: 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), name: clean(name), c: tint == null ? freeTint() : tint, a: pic || '' };
  kv.set('profiles', l.concat(p));
  // Le nom sépare aussi les personnes dans la synchronisation : le même nom sur un autre appareil retrouve les mêmes données.
  kv.set('data:' + p.id, { profile: JSON.stringify(p.name) });
  return p;
}
// Couleur : numéro dans la palette (profilesui.js) ; les profils d'avant n'en ont pas, leur place dans la liste en tient lieu.
export const TINT_N = 6;
export const tintOf = (p) => { const i = p.c == null ? profiles().findIndex((x) => x.id === p.id) : p.c; return Math.max(0, i) % TINT_N; };
export const freeTint = () => { const l = profiles(), used = l.map(tintOf); for (let i = 0; i < TINT_N; i++) if (used.indexOf(i) < 0) return i; return l.length % TINT_N; };
// Modifie n'importe quel profil, ouvert ou non.
export function renameProfile(p, name, tint, pic) {
  const n = clean(name), c = tint == null ? tintOf(p) : tint;
  // Couleurs figées d'abord : supprimer ou modifier un profil ne change jamais celle des autres.
  kv.set('profiles', profiles().map((x) => (x.id === p.id ? { ...x, name: n, c, a: pic == null ? x.a || '' : pic } : { ...x, c: tintOf(x) })));
  if (isMain(p) || n === p.name) return;
  if (p.id === currentProfile().id) kv.set('profile', n);
  else kv.set('data:' + p.id, { ...kv.get('data:' + p.id, {}), profile: JSON.stringify(n) });
}
export function useProfile(p) {
  const cur = currentProfile();
  if (p.id === cur.id) return;
  const out = {}, next = kv.get('data:' + p.id, {});
  OWN.forEach((k) => { const v = localStorage.getItem(k); if (v != null) out[k] = v; });
  // Mémoire pleine : on ne touche à rien plutôt que de perdre la reprise du profil quitté.
  try { localStorage.setItem('data:' + cur.id, JSON.stringify(out)); } catch { localStorage.removeItem('avs'); try { localStorage.setItem('data:' + cur.id, JSON.stringify(out)); } catch { return; } }
  OWN.forEach((k) => { if (next[k] != null) localStorage.setItem(k, next[k]); else localStorage.removeItem(k); });
  localStorage.removeItem('data:' + p.id);
  kv.set('profileId', p.id);
}
// Supprime un profil (celui qui est ouvert par défaut, et on revient alors au profil d'origine).
export function dropProfile(p = currentProfile()) {
  if (isMain(p)) return;
  if (p.id === currentProfile().id) useProfile(profiles().filter(isMain)[0]);
  kv.set('profiles', profiles().map((x) => ({ ...x, c: tintOf(x) })).filter((x) => x.id !== p.id));
  localStorage.removeItem('data:' + p.id);
}

// Profils : plusieurs personnes sur le même abonnement, chacune avec sa reprise, ses favoris et ses chaînes.
// Les données du profil ouvert restent à leur place habituelle ; celles des autres attendent sous `data:<profil>`.
import { kv } from './store.js';

const OWN = ['prog', 'eps', 'likes', 'teams', 'liveRecent', 'liveQ', 'serVer', 'skips', 'syncDead', 'recentQ', 'discover', 'profile'];
const MAIN = 'm'; // profil d'origine : sa clé de synchronisation ne change jamais, même renommé
const clean = (n) => String(n || '').trim().slice(0, 30);

export const profiles = () => kv.get('profiles', null) || [{ id: MAIN, name: clean(kv.get('profile', '')) || 'Moi' }];
export const currentProfile = () => { const l = profiles(), id = kv.get('profileId', MAIN); return l.filter((p) => p.id === id)[0] || l[0]; };
export const isMain = (p) => p.id === MAIN;
// Nom refusé : phrase à afficher ; vide si le nom convient.
export const nameError = (name, self) => (!clean(name) ? 'Écris un prénom.' : profiles().some((p) => p !== self && (!self || p.id !== self.id) && p.name.toLowerCase() === clean(name).toLowerCase()) ? 'Ce nom est déjà pris.' : '');

export function addProfile(name) {
  const l = profiles(), p = { id: 'p' + Date.now().toString(36), name: clean(name) };
  kv.set('profiles', l.concat(p));
  // Le nom sépare aussi les personnes dans la synchronisation : le même nom sur un autre appareil retrouve les mêmes données.
  kv.set('data:' + p.id, { profile: JSON.stringify(p.name) });
  return p;
}
export function renameProfile(p, name) {
  kv.set('profiles', profiles().map((x) => (x.id === p.id ? { ...x, name: clean(name) } : x)));
  if (!isMain(p)) kv.set('profile', clean(name)); // seul le profil ouvert se renomme
}
export function useProfile(p) {
  const cur = currentProfile();
  if (p.id === cur.id) return;
  const out = {}, next = kv.get('data:' + p.id, {});
  OWN.forEach((k) => { const v = localStorage.getItem(k); if (v != null) out[k] = v; });
  kv.set('data:' + cur.id, out);
  OWN.forEach((k) => { if (next[k] != null) localStorage.setItem(k, next[k]); else localStorage.removeItem(k); });
  localStorage.removeItem('data:' + p.id);
  kv.set('profileId', p.id);
}
// Supprime le profil ouvert et revient au profil d'origine.
export function dropProfile() {
  const p = currentProfile();
  if (isMain(p)) return;
  useProfile(profiles().filter(isMain)[0]);
  kv.set('profiles', profiles().filter((x) => x.id !== p.id));
  localStorage.removeItem('data:' + p.id);
}

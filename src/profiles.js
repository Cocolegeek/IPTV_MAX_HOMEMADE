// Profils : plusieurs personnes sur le même abonnement, chacune avec sa reprise, ses favoris et ses chaînes.
// Les données du profil ouvert restent à leur place habituelle ; celles des autres attendent sous `data:<profil>`.
import { kv } from './store.js';

export const OWN = ['prog', 'eps', 'likes', 'teams', 'liveRecent', 'liveQ', 'serVer', 'skips', 'syncDead', 'recentQ', 'discover', 'profile'];
export const MAIN = 'm'; // profil d'origine de cet appareil
export const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
const clean = (n) => String(n || '').trim().slice(0, 30);

export const profiles = () => kv.get('profiles', null) || [{ id: MAIN, name: clean(kv.get('profile', '')) || 'Moi' }];
export const currentProfile = () => { const l = profiles(), id = kv.get('profileId', MAIN); return l.filter((p) => p.id === id)[0] || l[0]; };
export const canDrop = () => profiles().length > 1; // il en reste toujours un
// Prénom tel qu'il entre dans l'empreinte des données (voir sync.js) ; « Moi », jamais renommé, compte comme sans nom.
export const slotName = (name) => { const n = String(name || '').normalize('NFC').trim().toLowerCase(); return n === 'moi' ? '' : n; };
// Profil « Moi » d'un appareil, jamais nommé ni partagé : ce n'est personne. Il reste sur l'appareil, sans synchronisation, jusqu'à ce qu'on le nomme.
export const unnamed = (p) => !slotName(p.name) && !p.u;
// Changement fait ici, à partager avec les autres appareils (profsync.js). `job` : données à déplacer ou à effacer côté synchronisation.
let onEdit = () => {};
export const watchProfiles = (f) => { onEdit = f; };
const edited = (job) => { if (job) kv.set('profJobs', kv.get('profJobs', []).concat(job)); onEdit(); };
// Nom refusé : phrase à afficher ; vide si le nom convient.
export const nameError = (name, self) => (!clean(name) ? 'Écris un prénom.' : profiles().some((p) => p !== self && (!self || p.id !== self.id) && p.name.toLowerCase() === clean(name).toLowerCase()) ? 'Ce nom est déjà pris.' : '');

// `a` : image choisie (avatars.js), vide = le potimarron. `u` : identité partagée entre appareils, `at` : date du dernier changement, `o` : ordre.
export function addProfile(name, tint, pic) {
  const l = profiles(), p = { id: 'p' + newId(), u: newId(), at: Date.now(), o: Date.now(), name: clean(name), c: tint == null ? freeTint() : tint, a: pic || '' };
  kv.set('profiles', l.concat(p));
  // Le nom sépare aussi les personnes dans la synchronisation : le même nom sur un autre appareil retrouve les mêmes données.
  kv.set('data:' + p.id, { profile: JSON.stringify(p.name) });
  edited();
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
  kv.set('profiles', profiles().map((x) => (x.id === p.id ? { ...x, name: n, c, a: pic == null ? x.a || '' : pic, at: Date.now() } : { ...x, c: tintOf(x) })));
  if (p.id === MAIN || n === p.name) { /* son nom est dans la liste */ }
  else if (p.id === currentProfile().id) kv.set('profile', n);
  else kv.set('data:' + p.id, { ...kv.get('data:' + p.id, {}), profile: JSON.stringify(n) });
  edited(!unnamed(p) && slotName(n) !== slotName(p.name) && { from: p.name, to: n });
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
// Retire un profil et ses données de cet appareil ; s'il était ouvert, `to` (le premier autre par défaut) prend sa place.
export function dropLocal(id, to) {
  const l = profiles().map((x) => ({ ...x, c: tintOf(x) })), rest = l.filter((x) => x.id !== id);
  if (id === currentProfile().id) useProfile(rest.filter((x) => x.id === to)[0] || rest[0] || { id: to });
  kv.set('profiles', rest);
  localStorage.removeItem('data:' + id);
}
// Supprime un profil, ouvert par défaut. Le dernier ne se supprime pas.
export function dropProfile(p = currentProfile()) {
  if (!canDrop()) return;
  dropLocal(p.id);
  if (p.u) kv.set('profDead', { ...kv.get('profDead', {}), [p.u]: Date.now() });
  edited(p.u && { from: p.name });
}
// Change l'ordre : le profil passe devant `before` (vide : à la fin). Seul son propre rang change, pour ne pas écraser ce qu'un autre appareil vient de modifier ailleurs.
export function moveProfile(id, before) {
  const l = profiles().map((x) => ({ ...x, c: tintOf(x) })), p = l.filter((x) => x.id === id)[0], rest = l.filter((x) => x !== p);
  const k = rest.findIndex((x) => x.id === before), i = k < 0 ? rest.length : k, now = Date.now();
  if (!p || l.indexOf(p) === i) return false;
  const next = rest.slice(0, i).concat(p, rest.slice(i)), prev = rest[i - 1], after = rest[i];
  if (rest.every((x, n) => x.o != null && (!n || x.o > rest[n - 1].o))) { p.o = !after ? Math.max(now, prev.o + 1) : prev ? (prev.o + after.o) / 2 : after.o - 1; p.at = now; }
  else next.forEach((x, n) => { x.o = n; x.at = now; });
  kv.set('profiles', next);
  edited();
  return true;
}

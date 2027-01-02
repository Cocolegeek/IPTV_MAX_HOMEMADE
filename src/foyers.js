// Foyers d'un abonnement : les lire, en rejoindre un, en créer un. Rien n'est jamais effacé du foyer quitté.
import { kv } from './store.js';
import { log } from './log.js';
import { profiles, currentProfile, dropLocal, tintOf, newId } from './profiles.js';
import { foyerId, setFoyer, lastFoyer, foyerKnown, listKey, indexKey } from './foyerkey.js';
import { shelve, clearLocal } from './profsync.js';
import { syncActive, syncFlush, syncStop, syncStart, syncList, readSlot, writeSlot, slotKey } from './sync.js';

const people = (doc) => Object.keys(doc.list || {}).map((u) => doc.list[u]).sort((a, b) => (a.o || 0) - (b.o || 0)).map((x) => ({ name: x.n, c: x.c || 0, a: x.a || '' }));
// Dans la liste de l'abonnement, le foyer d'origine (identité vide) est rangé sous ce nom ; il n'y figure que s'il a été nommé.
const ORIGIN = 'origine', inList = (id) => id || ORIGIN;
// [{ id, name, people: [{ name, c, a }] }] ; un foyer sans profil, ou supprimé, n'est pas donné.
async function readAll(acct, more) {
  const list = (await readSlot(indexKey(acct))).list || {};
  const ids = ['', more].concat(Object.keys(list)).filter((x, i, l) => x != null && x !== ORIGIN && l.indexOf(x) === i);
  return Promise.all(ids.map(async (id) => ({ id, name: (list[inList(id)] || {}).n || '', people: people(await readSlot(listKey(acct, id))) })));
}
// Pour les Réglages : celui de l'appareil en premier (`here`).
export async function foyers(acct) {
  const here = foyerId(acct), all = (await readAll(acct, here)).map((f) => ({ ...f, here: f.id === here })), mine = all.filter((f) => f.here)[0];
  if (!mine.people.length) mine.people = profiles().map((p) => ({ name: p.name, c: tintOf(p), a: p.a || '' }));
  return all.filter((f) => f.people.length).sort((a, b) => b.here - a.here);
}
// Nom d'un foyer ; vide = ses prénoms.
export async function foyerName(acct, id, name) {
  try {
    const d = await readSlot(indexKey(acct)), k = inList(id), list = d.list || {};
    await writeSlot(indexKey(acct), { v: 1, list: { ...list, [k]: { at: Date.now(), ...list[k], n: String(name || '').trim().slice(0, 30) } } });
    return true;
  } catch (e) { log('foyer', e); return false; }
}
// Supprime le foyer de l'appareil, pour tous ses appareils : ils redemandent le leur (`foyerAsk`) à la synchronisation suivante.
export async function foyerDrop(acct) {
  const id = foyerId(acct), key = listKey(acct);
  syncStop();
  try {
    const names = people(await readSlot(key)).map((p) => p.name).concat(profiles().map((p) => p.name));
    await writeSlot(key, { v: 1, gone: Date.now() });
    for (const s of new Set(names.map((n) => slotKey(acct, n)))) await writeSlot(s, {}).catch((e) => log('foyer', e));
  } catch (e) { log('foyer', e); syncStart(acct); return false; }
  clearLocal(); localStorage.removeItem('compte:' + key); localStorage.removeItem('profAcct');
  foyerLost(id);
  return true;
}
export const foyerLost = (id) => kv.set('foyerAsk', id);
export const foyerAsks = () => kv.get('foyerAsk', null) != null;
// Foyer supprimé : ceux qui restent (l'ancien peut encore être relu pendant une minute).
export const foyersLeft = async (acct) => { const old = kv.get('foyerAsk', null); return (await readAll(acct)).filter((f) => f.people.length && f.id !== old); };
// Le foyer de l'appareil figure dans la liste de l'abonnement ; remis s'il en a disparu (deux foyers créés au même moment).
export async function foyerListed(acct) {
  const id = foyerId(acct);
  if (!id || !syncActive(acct)) return;
  try {
    const d = await readSlot(indexKey(acct));
    if (!d.list || !d.list[id]) await writeSlot(indexKey(acct), { v: 1, list: { ...d.list, [id]: { at: Date.now() } } });
  } catch (e) { log('foyer', e); }
}
// Première connexion sur cet appareil : foyers entre lesquels choisir, ou rien à demander.
export async function foyersAsk(acct, live = () => true) {
  if (!syncActive(acct) || foyerKnown(acct)) return null;
  const all = (await readAll(acct)).filter((f) => f.people.length);
  if (!live()) return null;
  if (all.length) return all;
  const last = lastFoyer(); // identifiants changés par le fournisseur : chaque maison reste dans son foyer
  if ((await readSlot(listKey(acct, last))).gone) await foyerFresh(acct); else if (live()) setFoyer(acct, last);
  return null;
}
export const foyerPick = (acct, id) => { setFoyer(acct, id); localStorage.removeItem('foyerAsk'); };
export function foyerFresh(acct) {
  const was = kv.get('profAcct', '');
  foyerPick(acct, newId());
  if (was && was !== listKey(acct)) { try { shelve(was); } catch { /* mémoire pleine : ils restent sur leur abonnement */ } clearLocal(); }
  kv.set('profAcct', listKey(acct));
  return foyerListed(acct);
}
// Depuis les Réglages. Vrai si c'est fait : l'application doit repartir ; sinon rien n'a changé.
export async function foyerJoin(acct, id) {
  const from = foyerId(acct);
  if (!(await syncFlush())) return false;
  syncStop();
  setFoyer(acct, id);
  await syncList(acct, () => true);
  if (kv.get('profAcct', '') === listKey(acct)) return true;
  setFoyer(acct, from); syncStart(acct);
  return false;
}
// Nouveau foyer avec une copie des profils choisis (`ids`), reprises et favoris compris.
export async function foyerCreate(acct, ids) {
  const mine = profiles().filter((p) => ids.indexOf(p.id) >= 0), was = listKey(acct), id = newId(), now = Date.now();
  if (!mine.length || !(await syncFlush())) return false;
  const next = mine.map((p, i) => ({ ...p, c: tintOf(p), u: newId() + i, at: now, o: i }));
  try {
    for (const p of next) {
      const d = await readSlot(slotKey(acct, p.name));
      if (Object.keys(d).length) await writeSlot(slotKey(acct, p.name, id), d);
    }
    await writeSlot(listKey(acct, id), { v: 1, list: next.reduce((o, p) => { o[p.u] = { n: p.name, c: p.c, a: p.a || '', at: p.at, o: p.o }; return o; }, {}), dead: {} });
  } catch (e) { log('foyer', e); return false; }
  syncStop();
  try { shelve(was); } catch { /* mémoire pleine : le foyer quitté est déjà entier en ligne */ }
  profiles().filter((p) => ids.indexOf(p.id) < 0).forEach((p) => dropLocal(p.id, mine[0].id));
  const open = currentProfile().id;
  kv.set('profiles', next); kv.set('profileId', open);
  ['profDead', 'profJobs'].forEach((k) => localStorage.removeItem(k));
  setFoyer(acct, id); kv.set('profAcct', listKey(acct));
  await foyerListed(acct);
  return true;
}

// Foyers d'un abonnement : les lire, en rejoindre un, en créer un, en supprimer un.
import { kv } from './store.js';
import { log } from './log.js';
import { profiles, currentProfile, dropLocal, tintOf, newId, unnamed } from './profiles.js';
import { foyerId, setFoyer, lastFoyer, foyerKnown, listKey, indexKey } from './foyerkey.js';
import { shelve, clearLocal, mergeProfiles, same } from './profsync.js';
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
    const names = people(await readSlot(key)).map((p) => p.name).concat(profiles().filter((p) => !unnamed(p)).map((p) => p.name));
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
async function listed(acct, id) {
  const d = await readSlot(indexKey(acct));
  if (!d.list || !d.list[id]) await writeSlot(indexKey(acct), { v: 1, list: { ...d.list, [id]: { at: Date.now() } } });
}
export async function foyerListed(acct) {
  const id = foyerId(acct);
  if (!id || !syncActive(acct)) return;
  try { await listed(acct, id); } catch (e) { log('foyer', e); }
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
  if (!kv.get('profiles', null)) kv.set('foyerNew', 1);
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
// Nouveau foyer. Les profils choisis (`ids`) y déménagent avec leurs reprises et favoris ; aucun : foyer vide.
// Ils ne quittent l'ancien qu'une fois bien arrivés dans le nouveau. Faux : rien n'a changé.
export async function foyerCreate(acct, ids) {
  if (!(await syncFlush())) return false;
  const all = profiles(), mine = all.filter((p) => ids.indexOf(p.id) >= 0), was = listKey(acct), from = foyerId(acct), id = newId(), now = Date.now();
  const next = mine.map((p, i) => ({ ...p, c: tintOf(p), u: newId() + i, at: now, o: i })), safe = [];
  const entry = (p, i) => ({ n: p.name, c: tintOf(p), a: p.a || '', at: p.at || 1, o: p.o == null ? i : p.o });
  syncStop();
  let shown = false;
  try {
    for (const p of next) {
      if (unnamed(mine[next.indexOf(p)])) continue; // rien de lui n'est en ligne
      const d = await readSlot(slotKey(acct, p.name));
      if (!Object.keys(d).length) continue;
      await writeSlot(slotKey(acct, p.name, id), d);
      if (same(await readSlot(slotKey(acct, p.name, id)), d)) safe.push(slotKey(acct, p.name)); // relu dans le nouveau foyer : l'ancien peut être vidé
    }
    if (next.length) {
      await writeSlot(listKey(acct, id), { v: 1, list: next.reduce((o, p, i) => { o[p.u] = entry(p, i); return o; }, {}), dead: {} });
      await listed(acct, id); shown = true;
      // L'ancien foyer : sans eux, ou fermé s'il ne reste personne (ses autres appareils choisiront le nouveau).
      const local = { list: {}, dead: { ...kv.get('profDead', {}) } };
      all.forEach((p, i) => { if (!p.u) return; if (mine.indexOf(p) >= 0) local.dead[p.u] = now; else local.list[p.u] = entry(p, i); });
      const m = mergeProfiles(local, await readSlot(was), now);
      await writeSlot(was, Object.keys(m.list).length ? { v: 1, list: m.list, dead: m.dead } : { v: 1, gone: now });
    }
  } catch (e) {
    log('foyer', e);
    if (shown) await writeSlot(listKey(acct, id), { v: 1, gone: now }).catch((x) => log('foyer', x));
    setFoyer(acct, from); syncStart(acct);
    return false;
  }
  for (const k of safe) await writeSlot(k, {}).catch((e) => log('foyer', e));
  try { shelve(was); } catch { /* mémoire pleine : le foyer quitté est déjà entier en ligne */ }
  if (next.length) {
    all.filter((p) => ids.indexOf(p.id) < 0).forEach((p) => dropLocal(p.id, mine[0].id));
    const open = currentProfile().id;
    kv.set('profiles', next); kv.set('profileId', open);
    ['profDead', 'profJobs'].forEach((k) => localStorage.removeItem(k));
  } else { clearLocal(); kv.set('foyerNew', 1); }
  setFoyer(acct, id); kv.set('profAcct', listKey(acct));
  await foyerListed(acct);
  return true;
}
// Foyer neuf, encore sans personne : son premier profil est demandé une fois à l'ouverture.
export const foyerNew = () => { const on = !!kv.get('foyerNew', 0); localStorage.removeItem('foyerNew'); return on; };

// Liste des profils partagée entre les appareils d'un même abonnement : prénom, image, couleur, ajouts et suppressions.
// Rangée dans le même Worker que les reprises, sous une empreinte propre à l'abonnement (ni adresse, ni identifiant, ni mot de passe envoyés).
// La fusion est écrite à part, sans réseau ni stockage : voir tests/profsync.test.js.
import { kv } from './store.js';
import { listKey } from './foyerkey.js';
import { log } from './log.js';
import { OWN, MAIN, profiles, currentProfile, dropLocal, slotName, tintOf, newId, unnamed } from './profiles.js';

const DEAD_TTL = 180 * 24 * 3600 * 1000; // suppression retenue le temps que les autres appareils la voient
// Égalité sans tenir compte de l'ordre des clés : deux appareils qui rangent la même liste autrement se renverraient sinon la même chose sans fin.
const sorted = (k, v) => (v && typeof v === 'object' && !Array.isArray(v) ? Object.keys(v).sort().reduce((o, x) => { o[x] = v[x]; return o; }, {}) : v);
const flat = (x) => JSON.stringify(x, sorted);
export const same = (a, b) => flat(a) === flat(b);
// Le stockage de Cloudflare peut relire une ancienne version pendant une minute environ : ce qui vient d'être envoyé ne l'est pas une deuxième fois.
const SETTLE = 90000, last = {};
export const justSent = (url, doc) => !!last[url] && Date.now() - last[url].at < SETTLE && last[url].doc === flat(doc);
export const sent = (url, doc) => { last[url] = { at: Date.now(), doc: flat(doc) }; };
const byOrder = (a, b) => (a.o || 0) - (b.o || 0) || (a.u < b.u ? -1 : 1);

// `local`, `remote` : { list: { u: { n, c, a, at, o } }, dead: { u: date } }. Le changement le plus récent gagne ; une suppression l'emporte sur ce qui la précède.
// Même prénom des deux côtés = même personne : l'identité déjà partagée est gardée. `same[u]` : identité abandonnée → identité gardée.
export function mergeProfiles(local, remote, now) {
  const dead = {}, list = {}, moved = {};
  [local.dead, remote.dead].forEach((d) => Object.keys(d || {}).forEach((u) => { if (now - d[u] < DEAD_TTL && !(dead[u] > d[u])) dead[u] = d[u]; }));
  const put = (u, x) => { if (!(dead[u] >= (x.at || 0)) && (!list[u] || (x.at || 0) > (list[u].at || 0))) list[u] = x; };
  Object.keys(remote.list || {}).forEach((u) => put(u, remote.list[u]));
  Object.keys(local.list || {}).forEach((u) => put(u, local.list[u]));
  const seen = {}, shared = (u) => (remote.list && remote.list[u] ? 0 : 1);
  Object.keys(list).sort((a, b) => shared(a) - shared(b) || (a < b ? -1 : 1)).forEach((u) => {
    const k = slotName(list[u].n), first = seen[k];
    if (!first) { seen[k] = u; return; }
    if ((list[u].at || 0) > (list[first].at || 0)) list[first] = { ...list[u], o: list[first].o };
    delete list[u]; moved[u] = first;
    if (!shared(u)) dead[u] = now; // doublon déjà partagé : à oublier partout, sans toucher aux données du prénom
  });
  return { list, dead, moved };
}

// Reprises et favoris d'un profil sans nom (« Moi »). Quand l'abonnement a déjà ses profils, il n'en devient pas un de plus et ne se mélange à personne :
// ses titres sont mis de côté (`loose`) et proposés au profil choisi ensuite (looseui.js).
const LOOSE = ['prog', 'likes', 'teams', 'eps'], has = (m) => Object.keys(m || {}).length > 0;
const isOpen = (p) => p.id === currentProfile().id;
const stuff = (p) => { const d = isOpen(p) ? null : kv.get('data:' + p.id, {}); return LOOSE.reduce((o, k) => { try { o[k] = (d ? JSON.parse(d[k] || '{}') : kv.get(k, {})) || {}; } catch { o[k] = {}; } return o; }, {}); };
const used = (p) => { const d = stuff(p); return LOOSE.some((k) => has(d[k])); };
function setAside(p) {
  const d = stuff(p), was = kv.get('loose', {});
  const text = JSON.stringify(LOOSE.reduce((o, k) => { o[k] = { ...was[k], ...d[k] }; return o; }, {}));
  localStorage.setItem('loose', text); // mémoire pleine : l'erreur arrête tout avant d'effacer
  localStorage.removeItem('looseNo');
  if (isOpen(p)) LOOSE.concat('syncDead').forEach((k) => localStorage.removeItem(k)); else localStorage.removeItem('data:' + p.id);
}
const call = async (url, body) => {
  const r = await fetch(url, body ? { method: 'PUT', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) } : { cache: 'no-store' });
  if (!r.ok) throw new Error('profils ' + r.status);
  return body ? null : r.json();
};

// Autre abonnement sur cet appareil : ses profils et leurs données sont mis de côté, ceux du nouvel abonnement reprennent leur place.
const mineKeys = () => Object.keys(localStorage).filter((k) => k === 'profiles' || k === 'profileId' || k === 'profDead' || k === 'profJobs' || k === 'loose' || k === 'looseNo' || k.indexOf('data:') === 0 || OWN.indexOf(k) >= 0);
export const shelve = (from) => localStorage.setItem('compte:' + from, JSON.stringify(mineKeys().reduce((o, k) => { o[k] = localStorage.getItem(k); return o; }, {})));
export const clearLocal = () => mineKeys().forEach((k) => localStorage.removeItem(k));
function swap(from, to) {
  shelve(from); // mémoire pleine : l'erreur arrête tout avant d'effacer
  clearLocal();
  const back = kv.get('compte:' + to, {});
  localStorage.removeItem('compte:' + to);
  Object.keys(back).forEach((k) => localStorage.setItem(k, back[k]));
}

let told = ''; // dernière ligne écrite au journal : une relecture sans nouveauté n'y ajoute rien
// `base` : adresse du Worker. `move(de, vers)` : déplace les données d'un prénom renommé ; `wipe(nom)` : efface celles d'un profil supprimé.
// `cold()` : vrai tant que rien n'est ouvert, tout peut alors changer sur place. Sinon, si le profil ouvert ou l'abonnement change, `reload` demande de relancer.
// Renvoie { changed, reload }.
export async function syncProfiles(acct, { base, move, wipe, cold, live }) {
  const key = listKey(acct), url = base + '/v1/' + key, remote = await call(url);
  if (!live()) return {};
  if (remote.gone) return { lost: true }; // foyer supprimé depuis un autre appareil : ne rien y renvoyer
  const was = kv.get('profAcct', ''), known = Object.keys(remote.list || {}).length > 0;
  let swapped = false;
  if (was && was !== key && (known || localStorage.getItem('compte:' + key))) {
    if (!cold()) return { reload: true };
    swap(was, key); swapped = true;
  }
  kv.set('profAcct', key);
  // Renommages et suppressions faits ici : les données suivent, et sont retentées plus tard en cas d'échec.
  const jobs = kv.get('profJobs', []);
  for (const j of jobs) {
    if (j.to != null) await move(j.from, j.to); else await wipe(j.from);
    if (!live()) return {};
    kv.set('profJobs', kv.get('profJobs', []).slice(1));
  }
  const mine = profiles(), stray = mine.filter(unnamed), empty = stray.length === mine.length;
  if (empty && !known) return { changed: swapped, reload: swapped && !cold() };
  const full = stray.filter(used);
  if (full.some(isOpen) && !cold()) return { reload: true };
  full.forEach(setAside);
  const local = { list: {}, dead: kv.get('profDead', {}) }, idOf = {};
  mine.forEach((p, i) => { if (unnamed(p)) return; const u = p.u || p.id + '-' + newId(); idOf[u] = p.id; local.list[u] = { n: p.name, c: tintOf(p), a: p.a || '', at: p.at || 1, o: p.o == null ? i : p.o }; });
  const m = mergeProfiles(local, remote, Date.now());
  Object.keys(m.moved).forEach((u) => { const to = m.moved[u]; if (idOf[u] && !idOf[to]) idOf[to] = idOf[u]; });
  const open = currentProfile().id;
  let next = Object.keys(m.list).map((u) => ({ u, ...m.list[u] })).sort(byOrder).map((x, i) => ({ id: idOf[x.u] || (empty && !i && !cold() ? MAIN : 'p' + newId()), name: x.n, c: x.c, a: x.a || '', u: x.u, at: x.at, o: x.o }));
  let reload = swapped && !cold();
  if (!next.length) { // tout a été supprimé ailleurs : le profil ouvert reste
    const p = mine.filter((x) => x.id === open)[0];
    next = [{ ...p }];
    if (!unnamed(p)) next[0] = { ...p, u: newId(), at: Date.now() };
    if (next[0].u) m.list[next[0].u] = { n: p.name, c: tintOf(p), a: p.a || '', at: next[0].at, o: 0 };
  }
  const gone = mine.filter((p) => !next.some((x) => x.id === p.id));
  if (!cold() && gone.some((p) => p.id === open)) reload = true;
  const changed = !same(next.map((p) => [p.id, p.name, p.c, p.a]), mine.map((p) => [p.id, p.name, tintOf(p), p.a || '']));
  if (!reload || swapped) {
    const openName = next.filter((p) => p.id === open)[0];
    kv.set('profiles', next.concat(gone));
    gone.forEach((p) => dropLocal(p.id, next[0].id));
    kv.set('profiles', next);
    if (openName && openName.id !== MAIN) kv.set('profile', openName.name);
    kv.set('profDead', m.dead);
  }
  const out = { v: 1, list: m.list, dead: m.dead };
  if (!same([remote.list || {}, remote.dead || {}], [out.list, out.dead]) && !justSent(url, out)) { await call(url, out); sent(url, out); }
  const line = Object.keys(m.list).length + ' sur cet abonnement';
  if (line !== told) log('profils', told = line);
  return { changed, reload };
}

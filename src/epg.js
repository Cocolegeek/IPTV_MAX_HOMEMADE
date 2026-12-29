// Programmes des chaînes, gardés sur l'appareil : un seul appel au serveur donne le programme en cours et les suivants (une douzaine),
// valables plusieurs heures. Les cartes, le guide d'une chaîne et la recherche les relisent sans rien redemander, même au lancement suivant.
import * as api from './api.js';
import { idbGet, idbSet } from './cache.js';
import { S } from './state.js';

const N = 12, FRESH = 4 * 3600e3, EMPTY = 30 * 60e3, MAX = 1500;
let store = new Map(), owner = '', ready = null, saveT = 0;
const busy = new Map();
let fails = 0, failedAt = 0;
// Plusieurs échecs de suite récents : le serveur ne répond pas, le préchargement n'insiste pas.
export const failing = () => fails >= 4 && Date.now() - failedAt < 10 * 60e3;
const keyOf = (a) => 'epg:' + a.server + '|' + a.user;

// Programmes du compte en cours : relus du disque une fois ; un autre compte repart de zéro.
function open() {
  const k = S.acct ? keyOf(S.acct) : '';
  if (k !== owner) {
    clearTimeout(saveT); saveT = 0; owner = k; store = new Map(); busy.clear();
    const mine = store;
    ready = !k || S.acct.demo ? Promise.resolve() : idbGet(k).then((v) => { (v || []).forEach(([id, e]) => { if (!mine.has(id)) mine.set(id, e); }); });
  }
  return ready;
}
function save() {
  if (saveT || !owner || (S.acct && S.acct.demo)) return;
  saveT = setTimeout(() => {
    saveT = 0;
    const now = Date.now() / 1000, all = [...store].filter(([, e]) => e.list.some((p) => p.end > now)).sort((a, b) => b[1].at - a[1].at).slice(0, MAX);
    idbSet(owner, all);
  }, 8000);
}
/** Programme en cours (ou à défaut le prochain) d'une liste. */
export const current = (list) => { const now = Date.now() / 1000; return (list || []).find((p) => p.end > now) || null; };
const upcoming = (e) => { const now = Date.now() / 1000; return e.list.filter((p) => p.end > now); };
// `need` programmes à venir voulus : en dessous, on redemande, au plus toutes les 10 minutes.
function fresh(e, need) {
  if (!e) return false;
  const age = Date.now() - e.at;
  if (!e.list.length) return age < EMPTY;
  const n = upcoming(e).length;
  return age < FRESH && n > 0 && (n >= need || age < 10 * 60e3);
}
/** Liste déjà là et encore bonne, sans attendre ; sinon undefined. */
export function peek(id, need = 1) { open(); const e = store.get(id); return fresh(e, need) ? upcoming(e) : undefined; }
/** Programmes à venir d'une chaîne ; null si le serveur ne répond pas et qu'on n'a rien. */
export async function get(id, need = 1) {
  await open();
  const e = store.get(id);
  if (fresh(e, need)) return upcoming(e);
  if (busy.has(id)) return busy.get(id);
  const mine = store, acct = S.acct;
  const p = (async () => {
    const list = await api.epgList(acct, id, N, true);
    if (!list) { fails++; failedAt = Date.now(); return e && upcoming(e).length ? upcoming(e) : null; }
    fails = 0;
    list.forEach((x) => { if (x.desc && x.desc.length > 220) x.desc = x.desc.slice(0, 217) + '…'; });
    mine.set(id, { at: Date.now(), list });
    if (mine === store) save();
    return list;
  })();
  busy.set(id, p); p.then(() => busy.delete(id), () => busy.delete(id));
  return p;
}
export function clear() { clearTimeout(saveT); saveT = 0; if (owner) idbSet(owner, null); store = new Map(); }

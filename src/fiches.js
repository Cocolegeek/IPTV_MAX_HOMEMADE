// Fiches données par le fournisseur (épisodes d'une série, infos d'un film), gardées sur l'appareil : une fiche déjà ouverte se rouvre sans attendre
// et sans rien redemander. Série : bonne 3 h (comme le catalogue) et tant que le catalogue n'annonce pas de changement ; au-delà elle s'affiche
// quand même tout de suite et la fiche la rafraîchit (`refresh`). Film : 14 jours. Serveur muet : la dernière fiche gardée sert encore.
import * as api from './api.js';
import { keepGet, keepSet, keepClear } from './cache.js';
import { S } from './state.js';
import { verId } from './library.js';
import { ckey } from './app.js';

const FRESH = { series: 3 * 3600e3, movie: 14 * 864e5 }, MEM = 40;
const mem = new Map(), running = new Map(), queued = new Map();
const keyOf = (type, id) => ckey() + ':' + type + ':' + id;
const full = (type, v) => !!v && Object.keys((type === 'series' ? v.seasons : v) || {}).length > 0; // une fiche vide n'est jamais gardée
const old = (type, r, mod) => Date.now() - r.at > FRESH[type] || (mod || 0) > (r.mod || 0);
function put(k, r) { mem.delete(k); mem.set(k, r); if (mem.size > MEM) mem.delete(mem.keys().next().value); return r; }

async function stored(k) {
  if (mem.has(k)) return put(k, mem.get(k));
  const r = S.acct && S.acct.demo ? null : await keepGet(k);
  return r ? put(k, r) : null;
}
// Un seul appel à la fois par fiche. L'échec est renvoyé à l'appelant.
function ask(type, id, mod) {
  const k = keyOf(type, id);
  if (running.has(k)) return running.get(k);
  const a = S.acct;
  const p = (type === 'series' ? api.seriesInfo(a, id) : api.vodInfo(a, id)).then((v) => {
    if (full(type, v)) { put(k, { v, mod: mod || 0, at: Date.now() }); if (!a.demo) keepSet(k, v, mod || 0); }
    return v;
  });
  const end = () => running.delete(k);
  running.set(k, p); p.then(end, end);
  return p;
}
/** Fiche d'un titre (`id` : la version). Rejette si le serveur ne répond pas et que rien n'est gardé. */
export async function info(type, id, mod) {
  const r = await stored(keyOf(type, id));
  if (r && (type === 'series' || !old(type, r, 0))) return r.v;
  try { const v = await ask(type, id, mod); return full(type, v) || !r ? v : r.v; } catch (e) { if (r) return r.v; throw e; }
}
/** La même en arrière-plan : rien de gardé, donc un appel par la file discrète. null en cas d'échec. */
export async function infoQuiet(type, id, mod) {
  const k = keyOf(type, id), r = await stored(k);
  if (r) return r.v;
  if (running.has(k)) return running.get(k).catch(() => null);
  if (!queued.has(k)) {
    // À son tour dans la file, la fiche a pu arriver par un clic : pas de second appel.
    const p = api.quiet(() => { const m = mem.get(k); return m ? m.v : S.acct && k === keyOf(type, id) ? ask(type, id, mod) : null; }).catch(() => null);
    queued.set(k, p); p.then(() => queued.delete(k));
  }
  return queued.get(k);
}
/** Déjà là, sans attendre ; sinon null. */
export function infoReady(it) { const r = mem.get(keyOf(it.type, verId(it))); return r ? r.v : null; }
/** Nouvelle liste d'une série affichée depuis le cache, si elle a vieilli et si elle a changé ; sinon null. */
export async function refresh(it) {
  const id = verId(it), r = mem.get(keyOf('series', id));
  if (!r || !old('series', r, it.added)) return null;
  const v = await ask('series', id, it.added).catch(() => null);
  return full('series', v) && sig(v) !== sig(r.v) ? v : null;
}
export const sig = (v) => Object.keys(v.seasons).map((s) => s + ':' + v.seasons[s].map((e) => e.id).join(',')).join('|');
/** Compte quitté ou cache vidé. */
export function clear() { mem.clear(); return keepClear(ckey() + ':'); }

// Cache persistant (IndexedDB) : le catalogue s'affiche tout de suite au lancement, puis se met à jour en arrière-plan.
// localStorage (5 Mo) est trop petit pour un catalogue IPTV ; sans IndexedDB, tout fonctionne simplement sans cache.
let dbp = null;
const open = () => dbp || (dbp = new Promise((ok) => {
  try {
    const r = indexedDB.open('potimarron', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('kv');
    r.onsuccess = () => ok(r.result);
    r.onerror = r.onblocked = () => ok(null);
  } catch { ok(null); }
}));
export async function idbGet(key) {
  const db = await open();
  if (!db) return null;
  return new Promise((ok) => {
    try {
      const q = db.transaction('kv').objectStore('kv').get(key);
      q.onsuccess = () => ok(q.result === undefined ? null : q.result);
      q.onerror = () => ok(null);
    } catch { ok(null); }
  });
}
export async function idbSet(key, value) {
  const db = await open();
  if (!db) return false;
  return new Promise((ok) => {
    try {
      const t = db.transaction('kv', 'readwrite');
      if (value == null) t.objectStore('kv').delete(key); else t.objectStore('kv').put(value, key);
      t.oncomplete = () => ok(true);
      t.onerror = t.onabort = () => ok(false);
    } catch { ok(false); }
  });
}

// ---------- fiches gardées : une entrée par titre, dans une base à part (le catalogue et les réglages n'y touchent pas) ----------
// Relues une par une ; les moins récentes s'en vont seules (30 jours, ou au-delà de `CAP` entrées) : la place prise reste bornée.
const MAXAGE = 30 * 864e5, CAP = 1200;
let fdb = null;
const openF = () => fdb || (fdb = new Promise((ok) => {
  setTimeout(() => ok(null), 4000); // base bloquée : l'appli continue sans
  try {
    const r = indexedDB.open('potimarron-fiches', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('f').createIndex('at', 'at');
    r.onsuccess = () => ok(r.result);
    r.onerror = r.onblocked = () => ok(null);
  } catch { ok(null); }
}));
const fStore = async (mode, run) => {
  const db = await openF();
  if (!db) return null;
  return new Promise((ok) => {
    try {
      const t = db.transaction('f', mode), q = run(t.objectStore('f'));
      t.oncomplete = () => ok((q && q.result) || null);
      t.onerror = t.onabort = () => ok(null);
    } catch { ok(null); }
  });
};
/** Entrée gardée { v, at, mod } ou null. */
export const keepGet = (key) => fStore('readonly', (s) => s.get(key));
export const keepSet = (key, v, mod = 0) => fStore('readwrite', (s) => { s.put({ v, mod, at: Date.now() }, key); });
/** Efface les entrées dont la clé commence par `prefix` (tout, sans préfixe). */
export const keepClear = (prefix) => fStore('readwrite', (s) => { if (prefix) s.delete(IDBKeyRange.bound(prefix, prefix + '\uffff')); else s.clear(); });
/** Ménage, une fois par ouverture : vieilles entrées, puis les plus anciennes au-delà de la limite ; anciennes fiches « pi: » du premier cache, jamais effacées jusque-là. */
export async function keepPrune(cap = CAP) {
  await fStore('readwrite', (s) => {
    const drop = (range, n) => { const q = s.index('at').openCursor(range); q.onsuccess = () => { const c = q.result; if (!c || n-- <= 0) return; c.delete(); c.continue(); }; };
    drop(IDBKeyRange.upperBound(Date.now() - MAXAGE), Infinity);
    const n = s.count(); n.onsuccess = () => { if (n.result > cap) drop(null, n.result - cap); };
  });
  const db = await open();
  if (db) try { db.transaction('kv', 'readwrite').objectStore('kv').delete(IDBKeyRange.bound('pi:', 'pi:\uffff')); } catch { /* ignoré */ }
}
/**
 * Réponse gardée `ttl` ms : relue si elle est récente, sinon redemandée (`ask`) ; sans réponse, l'ancienne sert encore. Un échec (null) n'est jamais gardé.
 */
export async function kept(key, ttl, ask, good = (v) => !!v) {
  const old = await keepGet(key);
  if (old && Date.now() - old.at < ttl) return old.v;
  const v = await ask().catch(() => null);
  if (v && good(v)) { keepSet(key, v); return v; }
  return old ? old.v : v;
}

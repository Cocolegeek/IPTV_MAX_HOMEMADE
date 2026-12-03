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

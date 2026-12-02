// Stockage local (identifiants, réglages, caches). Rien n'est envoyé ailleurs qu'à ton serveur IPTV et TMDB.
const get = (k, d) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch { return d; } };
const set = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };

export const defaults = {
  buffer: 30,          // secondes de buffer HLS
  maxQuality: 0,       // 0 = auto, sinon hauteur max (ex. 1080)
  liveFormat: 'm3u8',  // m3u8 | ts
  aspect: 'contain',   // contain | cover | fill
  lowPower: false,     // coupe animations lourdes (vieilles TV)
  autoNext: true,
};
export const account = { get: () => get('acct', null), set: (v) => set('acct', v), clear: () => localStorage.removeItem('acct') };
export const settings = {
  get: () => ({ ...defaults, ...get('settings', {}) }),
  set: (v) => set('settings', v),
};
// Clé TMDB : celle saisie dans les Réglages, sinon celle fournie au build (VITE_TMDB_KEY).
export const tmdbKey = {
  get: () => get('tmdbKey', '') || import.meta.env.VITE_TMDB_KEY || '',
  custom: () => get('tmdbKey', ''),
  set: (v) => set('tmdbKey', v),
};
export const kv = { get, set };

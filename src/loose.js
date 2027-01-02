// Titres laissés par un profil sans nom (« Moi », mis de côté par profsync.js) : combien, et les donner au profil ouvert.
import { kv } from './store.js';
import { currentProfile, unnamed } from './profiles.js';
import { mergeMaps, mergeEps } from './sync.js';

export function looseTake() {
  const l = kv.get('loose', {});
  ['prog', 'likes', 'teams'].forEach((k) => { const was = kv.get(k, {}), m = mergeMaps(was, l[k], null); if (Object.keys(m).length) kv.set(k, m); });
  const eps = mergeEps(kv.get('eps', {}), l.eps);
  if (Object.keys(eps).length) kv.set('eps', eps);
  ['loose', 'looseNo'].forEach((k) => localStorage.removeItem(k));
}
export const looseCount = () => {
  const l = kv.get('loose', {}), p = currentProfile();
  return unnamed(p) || kv.get('looseNo', []).indexOf(p.id) >= 0 ? 0 : new Set(Object.keys(l.prog || {}).concat(Object.keys(l.likes || {}))).size;
};

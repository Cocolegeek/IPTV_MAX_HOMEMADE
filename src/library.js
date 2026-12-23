// Favoris et progression de lecture, stockés sur l’appareil.
import { kv } from './store.js';

export const prog = () => kv.get('prog', {});
// « J'aime » : films et séries mis de côté, affichés dans la rangée « Mes favoris » (stockage local, comme la reprise de lecture).
export const likes = () => kv.get('likes', {});
// Un titre réuni à partir de plusieurs versions : sa reprise et son favori peuvent être rangés sous l'identifiant d'une de ses versions
// (avant le regroupement, ou depuis un autre appareil). `keysOf` donne toutes les clés possibles, celle de la carte en premier.
export const keysOf = (it) => {
  if (it.type === 'live') return ['live' + it.id];
  const t = it.type === 'series' ? 'series' : 'movie';
  return [t + it.id].concat((it.vars || []).filter((v) => v.id !== it.id).map((v) => t + v.id));
};
// La clé la plus récente parmi celles des versions ; à défaut, celle de la carte.
export const keyIn = (store, it) => keysOf(it).reduce((best, k) => (store[k] && (!store[best] || store[k].at > store[best].at) ? k : best));
export const likeKey = (it) => keyIn(likes(), it);
export const isLiked = (it) => !!likes()[likeKey(it)];
export const HEART = '<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><path d="M12 20.8l-1.2-1.1C6 15.4 3 12.7 3 9.3 3 6.6 5.1 4.5 7.8 4.5c1.5 0 3 .7 4.2 2 1.2-1.3 2.7-2 4.2-2C18.9 4.5 21 6.6 21 9.3c0 3.4-3 6.1-7.8 10.4L12 20.8z"/></svg>';
export const progOf = (it) => { const p = prog(); return p[keyIn(p, it)]; };
export const progKey = (it) => keyIn(prog(), it);
export const progPct = (it) => { const p = progOf(it); return p && p.d ? Math.min(100, Math.round((p.t / p.d) * 100)) : 0; };
export const progSub = (it) => { const p = it.type === 'series' ? progOf(it) : null; return p && p.ep && p.ep.season != null ? 'S' + p.ep.season + ' · E' + p.ep.num : ''; };
// Série présente en plusieurs versions (Multi, 4K, VF…) : celle choisie sur sa fiche, sinon la préférée (la carte).
export const verId = (it) => {
  if (!it || it.type !== 'series' || !it.vars) return it && it.id;
  const want = kv.get('serVer', {})[it.id];
  const v = it.vars.filter((x) => String(x.id) === String(want))[0];
  return v ? v.id : it.id;
};
export const setVer = (it, id) => { const m = kv.get('serVer', {}); m[it.id] = id; kv.set('serVer', m); };

// Favoris et progression de lecture, stockés sur l’appareil.
import { kv } from './store.js';

export const prog = () => kv.get('prog', {});
// « J'aime » : films et séries mis de côté, affichés dans la rangée « Mes favoris » (stockage local, comme la reprise de lecture).
export const likes = () => kv.get('likes', {});
// Un titre réuni à partir de plusieurs versions : sa reprise et son favori peuvent être rangés sous l'identifiant d'une de ses versions
// (avant le regroupement, ou depuis un autre appareil). `keysOf` donne toutes les clés possibles, celle de la carte en premier.
export const keysOf = (it) => {
  const t = it.type === 'live' ? 'live' : it.type === 'series' ? 'series' : 'movie';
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
// Avancement de chaque épisode : { clé de la série: { at, e: { 'saison:numéro': pourcentage }, t: { 'saison:numéro': secondes } } } ;
// trait rouge en bas des vignettes, et reprise d'un épisode entamé.
export function markEp(it, t, d) {
  if (!it || it.type !== 'ep' || !it.parent || !(d > 0) || !(t > 0)) return;
  const all = kv.get('eps', {}), k = keysOf(it.parent)[0], s = all[k] || { e: {} };
  const pct = Math.min(100, Math.max(1, Math.round((t / d) * 100)));
  s.e[it.season + ':' + it.num] = d - t < 90 || pct >= 95 ? 100 : pct; // le générique de fin ne compte pas
  s.t = s.t || {};
  if (s.e[it.season + ':' + it.num] < 100) s.t[it.season + ':' + it.num] = Math.round(t); else delete s.t[it.season + ':' + it.num];
  s.at = Date.now();
  all[k] = s;
  const keys = Object.keys(all);
  if (keys.length > 200) keys.sort((a, b) => all[a].at - all[b].at).slice(0, keys.length - 200).forEach((x) => delete all[x]);
  kv.set('eps', all);
}
const epRec = (base, n) => { const all = kv.get('eps', {}); return keysOf(base).map((k) => all[k]).filter((x) => x && x.e[n] > 0).sort((a, b) => b.at - a.at)[0]; };
// Secondes où reprendre un épisode touché dans une liste : 0 s'il n'est pas commencé, à peine commencé ou déjà vu.
export function epResume(base, season, num) {
  if (!base) return 0;
  const n = season + ':' + num, s = epRec(base, n), p = progOf(base);
  if (s && s.e[n] >= 100) return 0;
  const t = s && s.t && s.t[n] ? s.t[n] : p && p.ep && String(p.ep.season) === String(season) && String(p.ep.num) === String(num) && p.d - p.t >= 90 ? p.t : 0;
  return t > 30 ? Math.floor(t) : 0;
}
export function epPct(base, season, num) {
  if (!base) return 0;
  const n = season + ':' + num, s = epRec(base, n);
  if (s) return s.e[n];
  // Épisode en cours enregistré avant l'arrivée de ce suivi.
  const p = progOf(base);
  return p && p.ep && p.d && String(p.ep.season) === String(season) && String(p.ep.num) === String(num) ? Math.min(100, Math.round((p.t / p.d) * 100)) : 0;
}
// Série présente en plusieurs versions (Multi, 4K, VF…) : celle choisie sur sa fiche, sinon la préférée (la carte).
export const verId = (it) => {
  if (!it || it.type !== 'series' || !it.vars) return it && it.id;
  const want = kv.get('serVer', {})[it.id];
  const v = it.vars.filter((x) => String(x.id) === String(want))[0];
  return v ? v.id : it.id;
};
export const setVer = (it, id) => { const m = kv.get('serVer', {}); m[it.id] = id; kv.set('serVer', m); };

// Générique : « Passer l'intro » et début du générique de fin, appris par série.
import { kv } from './store.js';

// Xtream ne donne aucun chapitre. Pour chaque série on retient : `is` l'instant où l'intro a été passée, `il` sa durée, `cr` l'avance du générique de fin.
const skKey = (it) => (it && it.type === 'ep' && it.parent ? 'series' + it.parent.id : null);
const LIMITS = { is: [0, 600], il: [10, 240], cr: [15, 360] };
export const INTRO = 85; // durée la plus courante d'un générique, tant que la série n'a rien appris
export const skGet = (it) => {
  const k = skKey(it); if (!k) return {};
  const m = kv.get('skips', {});
  // Série réunie à partir de plusieurs versions : durées peut-être apprises sous l'identifiant d'une autre version.
  return m[k] || (it.parent.vars || []).reduce((a, v) => a || m['series' + v.id], null) || {};
};
export function learnSkip(it, o) {
  const k = skKey(it); if (!k) return;
  const m = kv.get('skips', {}), cur = { ...skGet(it) };
  Object.keys(LIMITS).forEach((n) => { if (o[n] != null) cur[n] = Math.max(LIMITS[n][0], Math.min(LIMITS[n][1], Math.round(o[n]))); });
  m[k] = cur; kv.set('skips', m);
}
// Quand proposer « Passer l'intro » (mêmes règles dans PlayerActivity.java et potimarron.lua) : pendant les 5 premières minutes d'un épisode,
// avec les commandes ; et de lui-même pendant 12 s là où l'intro de la série a déjà été passée une fois.
export const INTRO_BUTTON = false; // « Passer l'intro » retiré (28/12/2026) : sans le moment exact de l'intro, le saut tombait mal ; le code reste, désactivé
export const introDue = (t, duration, start, shown) => INTRO_BUTTON && duration > 600 && t >= 3 && t <= 300 && (shown || (start != null && t >= start - 3 && t <= start + 12));

// Repères exacts (TheIntroDB) : bouton « Passer l'intro » / « Passer le résumé » pendant le passage, et début du générique de fin.
export const exactDue = (m, t) => m && (m.ie != null && t >= m.is && t < m.ie - 1 ? { label: 'Passer l’intro', to: m.ie } : m.re != null && t >= m.rs && t < m.re - 1 ? { label: 'Passer le résumé', to: m.re } : null);

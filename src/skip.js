// Passer le générique : durées apprises par série.
import { kv } from './store.js';

// ---------- générique : passer l'intro, épisode suivant dès le générique de fin ----------
// Xtream ne donne aucun chapitre : durée de l'intro et début du générique de fin sont appris par série (réglages de l'utilisateur), avec des valeurs de départ.
const skKey = (it) => (it && it.type === 'ep' && it.parent ? 'series' + it.parent.id : null);
export const skGet = (it) => {
  const k = skKey(it); if (!k) return {};
  const m = kv.get('skips', {});
  // Série réunie à partir de plusieurs versions : durées peut-être apprises sous l'identifiant d'une autre version.
  return m[k] || (it.parent.vars || []).reduce((a, v) => a || m['series' + v.id], null) || {};
};
export function learnSkip(it, o) {
  const k = skKey(it); if (!k) return;
  const m = kv.get('skips', {}), cur = { ...skGet(it) };
  if (o.il != null) cur.il = Math.max(10, Math.min(240, Math.round(o.il)));
  if (o.cr != null) cur.cr = Math.max(15, Math.min(360, Math.round(o.cr)));
  m[k] = cur; kv.set('skips', m);
}

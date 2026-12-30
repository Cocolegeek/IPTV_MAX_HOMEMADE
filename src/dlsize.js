// Taille d'une version avant de la télécharger. D'abord calculée avec le débit et la durée donnés par la fiche du serveur (aucune connexion vidéo) ;
// à défaut, l'en-tête du fichier (HEAD, rien n'est téléchargé), un fichier à la fois, jamais pendant un téléchargement, et plus du tout après un premier refus.
import { kv } from './store.js';
import { size, downloading, headSize } from './downloads.js';

const secsOf = (i) => { const n = +i.duration_secs; if (n > 0) return n; const m = /^(\d+):(\d\d):(\d\d)/.exec(String(i.duration || '')); return m ? +m[1] * 3600 + +m[2] * 60 + +m[3] : 0; };
/** `i` : fiche du serveur (`bitrate` en kbit/s, `duration_secs` ou `duration`). 0 si elle ne permet pas un calcul plausible. */
export function estimate(i) {
  let br = +((i || {}).bitrate) || 0;
  if (br > 200000) br /= 1000; // certains serveurs donnent des bit/s
  const s = i ? secsOf(i) : 0;
  return br >= 200 && s >= 60 ? Math.round(br * 125 * s) : 0;
}
const MAX = 400;
const known = (k) => kv.get('dlSize', {})[k] || null;
const keep = (k, v) => { const m = kv.get('dlSize', {}); delete m[k]; m[k] = v; const ks = Object.keys(m); if (ks.length > MAX) ks.slice(0, ks.length - MAX).forEach((x) => delete m[x]); kv.set('dlSize', m); return v; };
let refused = false;
/** { b: octets, about: 1 si calculée }, ou null. `info()` rend la fiche, `url` l'adresse du fichier. */
export async function fileSize(key, info, url) {
  const old = known(key);
  if (old) return old;
  const e = estimate(await info());
  if (e) return keep(key, { b: e, about: 1 });
  if (refused || downloading()) return null;
  const b = await headSize(url).catch(() => 0);
  if (b > 1e6) return keep(key, { b });
  refused = true;
  return null;
}
/** Plusieurs épisodes : somme des tailles connues, les manquantes comptées à la moyenne. */
export function sumSizes(eps) {
  const l = eps.map(estimate).filter(Boolean);
  return l.length ? { b: Math.round((l.reduce((a, x) => a + x, 0) / l.length) * eps.length), about: 1 } : null;
}
export const sizeLabel = (s) => (s ? (s.about ? '≈ ' : '') + size(s.b) : '');

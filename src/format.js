// Mise en forme de textes : heures, durées, titres d’épisodes.
import { cleanTitle } from './tmdb.js';

export const hm = (ts) => new Date(ts * 1000).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
// Titre d'épisode lisible : sans le nom de la série, les étiquettes de qualité ni « S01E01 » (« Série (MULTI) FHD - S01E02 - Le départ » → « Le départ »).
const TAGS_A = /[\[(](4K|UHD|HD|FHD|MULTI|VOSTFR|VF|VO|FR|HEVC|H265|SD)[\])]/gi, TAGS_B = /\b(4K|UHD|FHD|HEVC|H\.?265|MULTI|VOSTFR|TRUEFRENCH|1080p|720p)\b/gi;
const untag = (x) => String(x || '').replace(TAGS_A, ' ').replace(TAGS_B, ' ').replace(/\s+/g, ' ').trim();
export function epName(title, series, num) {
  let t = untag(title);
  for (const sn of [untag(series), cleanTitle(series).title]) {
    if (sn && t.toLowerCase().startsWith(sn.toLowerCase())) { t = t.slice(sn.length); break; }
  }
  const sep = /^[\s\-–—:|·.]+/;
  t = t.replace(sep, '').replace(/^S\d+\s*E\d+\s*/i, '').replace(sep, '').trim();
  return t || 'Épisode ' + num;
}
export const hours = (min) => (min ? (min >= 60 ? Math.floor(min / 60) + ' h ' + String(min % 60).padStart(2, '0') : min + ' min') : '');
// Durée donnée par le serveur (« 00:52:00 », « 52:00 ») écrite comme les autres (« 52 min ») ; tout autre texte est laissé tel quel.
export const clock = (d) => {
  const m = String(d || '').trim().match(/^(?:(\d+):)?(\d{1,2}):(\d{2})$/);
  if (!m) return String(d || '');
  return hours((+m[1] || 0) * 60 + +m[2] + (+m[3] >= 30 ? 1 : 0));
};
// Âge d'une personne, ou ses années de naissance et de mort.
export const age = (b, d) => {
  const m = String(b || '').match(/^(\d{4})-(\d{2})-(\d{2})/); if (!m) return '';
  if (d) return m[1] + ' – ' + String(d).slice(0, 4);
  const t = new Date(), n = t.getFullYear() - +m[1] - (t.getMonth() + 1 < +m[2] || (t.getMonth() + 1 === +m[2] && t.getDate() < +m[3]) ? 1 : 0);
  return n > 0 && n < 120 ? n + ' ans' : '';
};
export const fmt = (s) => { s = Math.max(0, s | 0); const m = (s / 60) | 0; return `${(m / 60) | 0 ? ((m / 60) | 0) + ':' : ''}${String(m % 60).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`; };

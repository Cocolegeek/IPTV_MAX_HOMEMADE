// Mise en forme de textes : heures, durées, titres d’épisodes.
import { cleanTitle } from './tmdb.js';

export const hm = (ts) => new Date(ts * 1000).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
// Titre d'épisode lisible : sans le nom de la série, les étiquettes de qualité ni « S01E01 » (« Série (MULTI) FHD - S01E02 - Le départ » → « Le départ »).
const W = '(?:4K|UHD|HD|FHD|SD|MULTI|VOSTFR|VOST|VOSTA|VFF|VFI|VFQ|VF|VO|FR|TRUEFRENCH|FRENCH|SUBFRENCH|HEVC|H\\.?26[45]|X26[45]|1080p|720p|2160p|480p|WEB(?:-?DL|RIP)?|BLURAY|HDR|10BIT)';
const TAGS_A = new RegExp('[\\[(]\\s*' + W + '(?:[\\s.,+/&-]+' + W + ')*\\s*[\\])]', 'gi'), TAGS_B = new RegExp('(?:^|[\\s\\-–—:|·.])' + W + '(?=$|[\\s\\-–—:|·.])', 'gi');
const SEP = /^[\s\-–—:|·.]+/, SEPE = /[\s\-–—:|·.]+$/;
// Étiquettes de langue ou de qualité : entre parenthèses ou crochets (« (VOST FR) »), ou en mots seuls au début ou à la fin du titre.
const untag = (x) => {
  let t = String(x || '').replace(TAGS_A, ' ').replace(/\s+/g, ' ').trim();
  for (let k = 0; k < 6; k++) {
    const u = t.replace(new RegExp('^' + W + '(?=$|[\\s\\-–—:|·.])', 'i'), '').replace(SEP, '').replace(new RegExp('(?:^|[\\s\\-–—:|·.])' + W + '$', 'i'), '').replace(SEPE, '');
    if (u === t) break; t = u;
  }
  return t;
};
// Repère d'épisode en tête : S01E01, S1 E1, 1x01, E01, « Épisode 3 » (suivi ou non d'un séparateur).
const NUM = /^(?:S\d+\s*[.\-]?\s*E\d+(?:\s*[-E]\s*E?\d+)?|\d{1,2}x\d{1,3}|E\d{1,3}|(?:épisode|episode|ép\.?|ep\.?)\s*\d{1,3})(?=$|[\s\-–—:|·.])/i;
export function epName(title, series, num) {
  let t = untag(title);
  for (let k = 0; k < 3; k++) {
    const before = t;
    for (const sn of [untag(series), cleanTitle(series).title]) {
      if (sn && t.toLowerCase().startsWith(sn.toLowerCase()) && (t.length === sn.length || /[\s\-–—:|·.]/.test(t[sn.length]))) { t = t.slice(sn.length); break; }
    }
    t = untag(t.replace(SEP, '')).replace(NUM, '').replace(SEP, '').trim();
    if (t === before) break;
  }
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

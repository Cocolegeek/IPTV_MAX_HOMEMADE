// Étiquettes de langue et de qualité collées aux titres par les fournisseurs (« (VOST FR) », « FHD », « 2160p », « BluRay x265 »…).
// Partagé par les titres de films, de séries et d'épisodes. La langue reste visible ailleurs : version choisie sur la fiche.
const STRONG = '4K|UHD|FHD|HEVC|H\\.?26[45]|X26[45]|MULTI(?:[ ._-]?SUBS?)?|VOSTFR|VOST|VOSTA|VFF|VFI|VFQ|TRUEFRENCH|SUBFRENCH|(?:2160|1080|720|480)[pi]|WEB(?:[ .-]?(?:DL|RIP))?|BLU[ -]?RAY|BDRIP|BRRIP|DVDRIP|HDRIP|HDTV|HDR(?:10)?|10BITS?';
const WEAK = 'VF|VO|FR|HD|SD';
export const TAG = `(?:${STRONG}|${WEAK})`;
const SEPS = '\\s.,+/&|-';
export const SEP = /^[\s\-–—:|·.]+/, SEPE = /[\s\-–—:|·.]+$/;
const GROUP = new RegExp(`[\\[(]\\s*${TAG}(?:[${SEPS}]+${TAG})*\\s*[\\])]`, 'gi');
const STRONG_ANY = new RegExp(`(?:^|[\\s\\-–—:|·._])(?:${STRONG})(?=$|[\\s\\-–—:|·._)\\]])`, 'gi');
const HEAD = new RegExp(`^(?:${TAG})(?=$|[\\s\\-–—:|·.])`, 'i'), TAIL = new RegExp(`(?:^|[\\s\\-–—:|·.])(?:${TAG})$`, 'i');
// Retire les étiquettes : entre parenthèses ou crochets, mots forts n'importe où, mots faibles (VF, HD…) seulement au début ou à la fin.
export function untag(x) {
  let t = String(x || '').replace(GROUP, ' ').replace(STRONG_ANY, ' ');
  t = t.replace(/\s+/g, ' ').trim();
  for (let k = 0; k < 6; k++) {
    const u = t.replace(HEAD, '').replace(SEP, '').replace(TAIL, '').replace(SEPE, '');
    if (u === t) break; t = u;
  }
  return t.replace(/\(\s*\)|\[\s*\]/g, '').replace(/\s+/g, ' ').trim();
}
// Langue lue dans un titre d'épisode (« (VOST FR) - S01E01 - Pilote ») : gardée sur la fiche quand elle disparaît du titre.
export function langOf(x) {
  const g = String(x || '').match(new RegExp(`[\\[(]\\s*(${TAG}(?:[${SEPS}]+${TAG})*)\\s*[\\])]`, 'i')) || String(x || '').match(new RegExp(`^(${TAG}(?:[${SEPS}]+${TAG})*)(?=\\s*[-–—])`, 'i'));
  const t = g ? g[1].toUpperCase().replace(/[^A-Z]/g, '') : '';
  return /VOSTFR|VOSTA?$|SUBFRENCH/.test(t) ? 'VOSTFR' : /MULTI/.test(t) ? 'Multi' : /VF|TRUEFRENCH|VFF|VFI|VFQ/.test(t) ? 'VF' : /VO/.test(t) ? 'VO' : '';
}

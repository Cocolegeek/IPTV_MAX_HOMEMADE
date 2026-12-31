// Noms de catégories et de chaînes : mise en forme, pays, marques, rangées du direct (aucun état partagé).
import { baseName } from './quality.js';
import { norm } from './search.js';

// ---------- rangées ----------
// Nom de catégorie sans les mentions entre parenthèses ou crochets ( NETFLIX | PRIME … ), qui n'apportent rien à l'écran ;
// écrit tout en capitales par le serveur, il passe en minuscules avec une majuscule à chaque mot (« FILMS D'ACTION » → « Films D'action »), sauf sigles et mots avec chiffre (4K, UHD, TV…).
const ccMem = new Map(), ACRO = /^(tv|hd|fhd|uhd|vod|vf|vo|vostfr|hdr|hevc|uk|usa|fr|dc|bbc|cnn|hbo|mtv|rtl|nrj|ocs|bfm|rmc|nba|nfl|nhl|mlb|mls|ufc|wwe|atp|wta|pga|uefa|fifa|f1|us|ppv|epl|tlc|kto|idf|cgtn|mcm|rfm|rts|rtb|crtv|rti|cnbc|nhk)$/i;
// Mots de liaison laissés en minuscules (« Films d'action », « Séries et émissions »).
const SMALL = /^(de|du|des|la|le|les|et|en|au|aux|à|un|une|sur|the|of|and)$/i;
const LATIN = /[A-Za-zÀ-ÿ]/, OTHER = /[\u0370-\u1fff\u3040-\u9fff]/;
// Un mot : majuscule initiale si le serveur l'a écrit tout en capitales ou tout en minuscules ; sigles et mots à chiffres inchangés ; « BrutX » (casse mixte) respecté.
// Noms français que le serveur écrit sans accent (« L'equipe Cinema » → « L'Équipe Cinéma »).
const FIX = { equipe: 'Équipe', cinema: 'Cinéma', series: 'Séries', decouverte: 'Découverte', cherie: 'Chérie' };
const WORD2 = /^(?:le|la|un|il|in|go|my|on|up|by|au|du|de|et|si|no)$/i; // mots de deux lettres, pas des sigles
const casing = (w, first) => {
  const letters = w.replace(/[^A-Za-zÀ-ÿ]/g, '');
  if (!letters) return w;
  const fx = /^([dl]')?([a-z]+)$/i.exec(w), fw = fx && FIX[fx[2].toLowerCase()];
  if (fw) return (fx[1] ? fx[1].charAt(0).toUpperCase() + "'" : '') + fw;
  if (ACRO.test(w.replace(/[^A-Za-z0-9]/g, ''))) return w.toUpperCase();
  if (/\d/.test(w)) return w.replace(/'S$/, "'s");
  const up = letters === letters.toUpperCase(), low = letters === letters.toLowerCase();
  if (!up && !low) return w;
  if (ACRO.test(letters)) return w.toUpperCase();
  if (!first && (SMALL.test(letters) || /^[dl]'/i.test(w))) return w.toLowerCase();
  if (up && letters.length <= 2 && !WORD2.test(letters)) return w;
  return w.charAt(0).toUpperCase() + w.slice(1).toLowerCase();
};
// Nom de catégorie présenté de la même façon partout : sans mentions entre parenthèses ou crochets, séparateurs du serveur ( | , - ) remplacés par une virgule,
// partie en alphabet non latin retirée quand une version latine existe (« Ramadan 2026 | رمضان 2026 » → « Ramadan 2026 »), majuscules homogènes,
// pays en préfixe (|DE| , AR| ) écrit « DE · » (rien pour la France) pour ne pas mélanger les pays.
export const cleanCat = (n) => {
  const raw = String(n || '');
  let v = ccMem.get(raw);
  if (v !== undefined) return v;
  const c = ccOf(raw.replace(/\s*[(\[][^)\]]*[)\]]?/g, ' '));
  let segs = c.rest.replace(/\|[A-Za-z]{2,4}\|/g, ' | ').split(/\s*\|\s*|\s+[-–]\s+/).map((x) => x.replace(/^[\s:.\-–]+|[\s:.\-–]+$/g, '').replace(/\s{2,}/g, ' ')).filter(Boolean);
  if (segs.some((x) => LATIN.test(x))) segs = segs.filter((x) => LATIN.test(x) || !OTHER.test(x));
  segs = segs.map((x) => { const p = x.split('-'); return p.length > 2 && p.every((q) => /^[A-ZÀ-Ý]/.test(q)) ? p.join(', ') : x; });
  v = segs.join(', ').replace(/[^\s\-\/&.+,·]+/g, (w, i, str) => casing(w, i === 0 || /[,·]\s*$/.test(str.slice(0, i))));
  v = v || raw.trim() || 'Autres';
  if (c.cc && c.cc !== 'FR' && segs.length) v = c.cc + ' · ' + v;
  ccMem.set(raw, v);
  return v;
};
// Direct : groupes de chaînes (Sport, Cinéma…) reconnus d'après le nom de la catégorie ou de la chaîne, pour tout retrouver en un geste.
export const LIVE_GROUPS = [
  ['Sport', /sport|foot|bein|dazn|nba|nfl|ufc|\bf1\b|rugby|tennis|golf|moto|racing|ligue|liga|calcio|champions|\bol\b|\bpsg\b|equipe|\bl'?equipe\b/i],
  ['Cinéma', /cin[eé]|film|movie|\bocs\b|paramount|action|thriller|polar/i],
  ['Séries', /s[eé]ries?\b(?!\s*[ab]\b)|\bsyfy\b|\bnetflix\b/i],
  ['Actualités', /\binfos?\b|news|actu|bfm|cnews|\blci\b|franceinfo|euronews|i24|cnn|\bbbc\b/i],
  ['Enfants', /enfant|kid|jeunesse|disney|\bnick|cartoon|junior|gulli|tiji|boomerang|baby/i],
  ['Musique', /music|musique|mtv|\bclips?\b|\bnrj\b|trace|radio|mezzo/i],
  ['Documentaires', /docu|discovery|nat ?geo|histoire|plan[eè]te|science|voyage|animaux|\bcstar\b|ushuaia/i],
];
// Chaînes françaises classiques, sous leur nom d'antenne et dans l'ordre de la liste : les gratuites (numérotation de la TNT depuis juin 2025,
// Canal+ gardée à sa place historique), puis les grandes chaînes des bouquets. Toutes les autres suivent dans l'ordre du serveur.
const CLASSICS = ['TF1', 'France 2', 'France 3', 'Canal+', 'France 5', 'M6', 'Arte', 'France 4', 'LCP', 'W9', 'TMC', 'TFX', 'Gulli', 'BFM TV', 'CNews', 'LCI', 'franceinfo', 'CStar', 'T18', 'Novo19', 'TF1 Séries Films', 'L\'Équipe', '6ter', 'RMC Story', 'RMC Découverte', 'RMC Life', 'C8', 'NRJ 12', 'Chérie 25',
  'Canal+ Box Office', 'Canal+ Cinéma(s)', 'Canal+ Grand Écran', 'Canal+ Séries', 'Canal+ Sport', 'Canal+ Foot', 'Canal+ Sport 360', 'Canal+ Docs', 'Canal+ Kids', 'Ligue 1+', 'beIN SPORTS 1', 'beIN SPORTS 2', 'beIN SPORTS 3', 'Eurosport 1', 'Eurosport 2', 'RMC Sport 1', 'RMC Sport 2',
  'Paris Première', 'Téva', 'RTL9', 'TV Breizh', '13e Rue', 'Syfy', 'Série Club', 'AB1', 'Warner TV', 'Comédie+', 'Comedy Central', 'Polar+', 'TCM Cinéma', 'Ciné+ OCS', 'Ciné+ Frisson', 'Ciné+ Émotion', 'Ciné+ Family', 'Ciné+ Festival', 'Ciné+ Classic',
  'National Geographic', 'National Geographic Wild', 'Discovery Channel', 'Discovery Investigation', 'Planète+', 'Planète+ Aventure', 'Planète+ Crime', 'Ushuaïa TV', 'Histoire TV', 'Toute l\'Histoire', 'Science & Vie TV', 'Animaux', 'Seasons', 'Trek',
  'TV5 Monde', 'France 24', 'Euronews', 'BFM Business', 'La Chaîne Météo', 'M6 Music', 'MTV', 'NRJ Hits', 'Disney Channel', 'Disney Junior', 'Nickelodeon', 'Cartoon Network', 'Canal J', 'TiJi', 'Piwi+', 'Télétoon+', 'Boomerang'];
// Écritures du serveur ramenées au nom d'antenne (clés : `flatKey`).
const WRITTEN = { canalcinema: 'canalcinemas', lachainelequipe: 'lequipe', '13emerue': '13erue', comediecentralfrance: 'comedycentral', comedycentralfrance: 'comedycentral', warnerbrostv: 'warnertv', nationalgeo: 'nationalgeographic', nationalgeowild: 'nationalgeographicwild', planetecrimeinvestigation: 'planetecrime', histoire: 'histoiretv', scienceetvie: 'scienceetvietv', ligue1lachaine: 'ligue1', mtvfrance: 'mtv', lachaineparlementaire: 'lcp', publicsenat: 'lcp' };
const flatKey = (n) => { const k = norm(n).replace(/ /g, ''); return WRITTEN[k] || k; };
const CLASSIC = new Map(CLASSICS.map((n, i) => [flatKey(n), { n, i }]));
const LOCAL = /^(?:france ?3 |bfm (?:lyon|marseille|dici|nice|toulon|grand|normandie|alsace|paris|var))|24 ?24$/;
/** Place d'une chaîne dans la liste complète : classiques, autres françaises, régionales et boucles, bouquets gratuits en ligne, francophones, puis étrangères. */
export const liveRank = (x) => {
  if (!isHome(x)) return 6e5;
  const n = baseName(chBase(x.name)), c = CLASSIC.get(flatKey(n)), cat = norm(x.catName || '');
  if (/\b(?:afrique|suisse|suisses|belges?|mls)\b/.test(cat)) return 5e5;
  if (c) return c.i;
  return /^(?:pluto|rakuten)\b/.test(cat) ? 4e5 : LOCAL.test(norm(n)) ? 3e5 : 1e5;
};
const CTRY = /^\s*[\[(]?(?:fr|fra|france|be|ch|ca)[\])]?\s*[|:\-–]+\s*/i;
// Pays en préfixe du nom (« |DE| Sky », « [AR] beIN », « UK: Sky Sports ») : mis à part pour ne pas encombrer titres et légendes.
const CC_RE = /^\s*[\[(|]\s*([a-z]{2,3})\s*[\])|]\s*[-–:]?\s*|^\s*(fr|de|uk|us|es|it|pt|nl|be|ch|ca|ar|tr|pl|ro|ru|gr|se|no|dk|fi|ma|dz|tn|al|at|ie)\s*[:|\-–]+\s+/i;
const ccOf = (n) => { const m = CC_RE.exec(String(n || '')); return m ? { cc: (m[1] || m[2]).toUpperCase(), rest: String(n).slice(m[0].length) } : { cc: '', rest: String(n || '') }; };
// Nom de chaîne sans étiquette de pays ou de bouquet en préfixe (« |DE| Sky », « |mls us| MLS Pass », « FR | Canal+ »).
const TAG = /^\s*(?:[|\[(][^|\])]{1,24}[|\])]|(?:fr|fra|de|uk|us|es|it|pt|nl|be|ch|ca|ar|tr|pl|ro|ru|gr|se|no|dk|fi|ma|dz|tn|al|at|ie|ex)\s*[|:\-–]+)\s*[-–:]?\s*/i;
export const chBase = (name) => { let r = String(name || ''); for (let i = 0; i < 2; i++) { const t = r.replace(TAG, ''); if (!t.trim()) break; r = t; } return r.replace(/^[\s|\-–:]+|[\s|]+$/g, '') || String(name || ''); };
// Nom complet d'une chaîne dans une rangée de marque : sans étiquette de pays, sans parenthèses, majuscules propres, marques connues écrites comme il faut (beIN SPORTS 1).
export const capLive = (it, label) => {
  const w = baseName(chBase(it.name)).replace(/\s*[(\[][^)\]]*[)\]]?/g, ' ').trim().split(/\s+/).filter(Boolean).map((x, i) => casing(x, i === 0));
  Object.keys(BRANDS).forEach((k) => {
    if (norm(w[0] || '') !== k && norm(w[0] || '').indexOf(k) !== 0) return;
    BRANDS[k].split(' ').forEach((b, i) => { if (w[i] && norm(w[i]) === norm(b)) w[i] = b; });
  });
  let cap = w.join(' ').replace(/(\d)(fhd|uhd|hd|sd|4k)/i, '$1 $2').replace(/\s+\+$/, '') || it.name;
  const known = CLASSIC.get(flatKey(cap)); if (known && isHome(it)) cap = known.n;
  // Rangée d'une marque : le nom de la chaîne commence toujours par la marque (« Match 1 » sous Ligue 1+ → « Ligue 1+ Match 1 »).
  if (label) {
    if (norm(cap).indexOf(norm(label)) < 0) cap = label + ' ' + cap;
    const c = ccOf(it.name).cc;
    if (c && c !== 'FR') cap += ' · ' + c; // version d'un autre pays : seul moyen de la distinguer
  }
  return cap;
};
// Chaînes « événement » (NBA Prime Video 3, Ligue 1+ Match 2…) : le serveur met le match dans le nom, souvent entre parenthèses
// (« NBA PRIME VIDEO 1 (LIVE: Lakers vs Celtics) ») ou après un deux-points. On le sort pour l'écrire sous la chaîne.
const VS = /\b(vs?\.?|contre|@)\b|\s[-–]\s.*\s[-–]\s|\b\d{1,2}\s*[h:]\s*\d{0,2}\b/i;
export function eventInfo(it) {
  if (it._ev !== undefined) return it._ev;
  const n = chBase(it.name);
  let d = '';
  const p = /[(\[]([^)\]]{3,})[)\]]?\s*$/.exec(n) || /[(\[]([^)\]]{3,})[)\]]/.exec(n);
  if (p) d = p[1];
  else { const i = n.search(/\s[:|]\s|:\s/); if (i > 0) d = n.slice(i).replace(/^[\s:|]+/, ''); }
  d = d.replace(/^\s*(live|en direct|direct|multi\s*-?\s*live)\s*[:\-–|]*\s*/i, '').replace(/\s{2,}/g, ' ').trim();
  if (/\b(only|uniquement)\b/i.test(d)) d = ''; // « Match Time Only » : pas un programme
  // Qualité ou mention technique seules (« FHD », « Multi-audio ») : pas un match.
  if (/^(4k|uhd|fhd|hd|sd|hevc|raw|vip|backup|multi.*|fr|vf|vo|\d+\s*fps)$/i.test(d) || d.length < 4 || !(VS.test(d) || /[A-Za-zÀ-ÿ]{3,}/.test(d) && /(match|vs|live|nba|ligue|foot)/i.test(it.name))) d = '';
  return (it._ev = d.split(/\s+/).map((w, i) => (w === w.toUpperCase() && /[A-Z]{4,}/.test(w) ? casing(w, i === 0) : w)).join(' '));
}
export const chName = (x) => String(x.name || '').replace(CTRY, '');
// Un groupe (Sport, Cinéma…) : une rangée par chaîne (Canal+, beIN SPORTS, DAZN…) au lieu des catégories du serveur.
const BRANDS = { 'canal+': 'Canal+', bein: 'beIN SPORTS', dazn: 'DAZN', ocs: 'OCS', eurosport: 'Eurosport' };
const sentence = (v) => (v === v.toUpperCase() ? v.charAt(0) + v.slice(1).toLowerCase() : v);
// Marques du sport, dans l'ordre voulu, toujours en haut : reconnues au nom de la chaîne (sinon à sa catégorie), tous pays confondus (chaînes françaises d'abord).
const SPORT_BRANDS = [
  ['NBA League Pass', /nba\s*league\s*pass/i], ['NBA', /\bnba\b(?!\s*2k)/i], ['Ligue 1+', /ligue\s*1\s*\+|ligue\s*1\s*plus/i],
  ['beIN SPORTS', /bein(?!.*\b(movies?|series|drama|gourmet|fatafeat|box ?office|junior|cartoon|dreamworks|jeem|baraem|star)\b)/i],
  ['Canal+ Sport', /canal\s*\+?\s*(sport|foot|premier|live|ligue|rugby)/i], ['DAZN', /\bdazn\b/i], ['RMC Sport', /rmc\s*sport/i], ['Eurosport', /eurosport/i], ["L'Équipe", /l.?\s?[eé]quipe\b/i]];
// Chaîne de sport d'après son nom : jamais rangée dans Enfants, Musique ou Séries parce qu'un mot s'y prête.
export const isSportCh = (x) => SPORT_BRANDS.some(([, re]) => re.test(x.name || ''));
// Faux « chaînes » du serveur qui servent d'intertitre (« ▼|bein|-bein.sports-fr-ar|bein|▼ », « ##### SPORT ##### ») : jamais montrées dans les rangées (restent trouvables par la recherche).
const isSep = (n) => /[▼▲▽△◆◇■□═━─★☆►◄]|[#=~_*\-–—]{3,}|^\s*[|\[(][^|\])]{1,24}[|\])]\s*[-–]\s*\S+\s*[|\[(][^|\])]{1,24}[|\])]\s*$/.test(String(n || ''));
// Une chaîne par nom affiché dans une rangée : les doublons (même chaîne servie deux fois) sont écartés, la première version (française d'abord) est gardée.
const uniqRows = (items, key) => { const k = new Set(); return items.filter((x) => { const n = norm(key(x)).replace(/ /g, ''); if (k.has(n)) return false; k.add(n); return true; }); }; // « MY Sports 1 » et « Mysports 1 » : la même chaîne
const LAND = { USA: 'États-Unis', EN: 'Royaume-Uni', GB: 'Royaume-Uni', HR: 'Croatie', CZ: 'Tchéquie', ZA: 'Afrique du Sud', SW: 'Suède', BH: 'Bosnie', BG: 'Bulgarie', HU: 'Hongrie', RS: 'Serbie', IL: 'Israël', DE: 'Allemagne', UK: 'Royaume-Uni', US: 'États-Unis', ES: 'Espagne', IT: 'Italie', PT: 'Portugal', NL: 'Pays-Bas', BE: 'Belgique', CH: 'Suisse', CA: 'Canada', AR: 'Monde arabe', TR: 'Turquie', PL: 'Pologne', RO: 'Roumanie', RU: 'Russie', GR: 'Grèce', SE: 'Suède', NO: 'Norvège', DK: 'Danemark', FI: 'Finlande', MA: 'Maroc', DZ: 'Algérie', TN: 'Tunisie', AL: 'Albanie', AT: 'Autriche', IE: 'Irlande', AF: 'Afrique', IN: 'Inde', AU: 'Australie', BR: 'Brésil' };
// « NBA LEAGUE PASS 14 HD LOS ANGELES CLIPPERS [ Match Time Only ] » : seule l'équipe compte.
export const passTeam = (it) => { const m = /league\s*pass\s*\d*\s*(?:u?hd|fhd|sd|4k|hevc)?\s*([^\[(|]*)/i.exec(it.name || ''), t = m && m[1].trim(); return t ? t.split(/\s+/).map((w) => (/^\d/.test(w) ? w : w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())).join(' ') : capLive(it, ''); };
/** Pays d'une chaîne étrangère, en toutes lettres (« Espagne ») ; vide pour une française. */
export const landOf = (x) => { const c = ccOf(x.name).cc; return isHome(x) ? '' : LAND[c] || c; };
export const isHome = (x) => { const c = ccOf(x.name).cc; return c === 'FR' || c === ''; };
export function brandRows(g) {
  const seen = new Set(), by = new Map(), top = SPORT_BRANDS.map(() => []);
  g.cats.forEach(([, v]) => v.forEach((x) => {
    if (seen.has(x) || isSep(x.name)) return; seen.add(x);
    let b = g.name === 'Sport' ? SPORT_BRANDS.findIndex(([, re]) => re.test(x.name || '')) : -1;
    // Marques étrangères : à leur place, plus bas ; en tête, seulement ce qui se regarde d'ici (chaînes françaises, NBA de tous pays).
    if (b > 1 && !isHome(x)) b = -1;
    if (b >= 0) { top[b].push(x); return; }
    const w = norm(chBase(x.name).replace(CTRY, '')).split(' ').filter(Boolean);
    const k = w.length > 1 && w[0].length <= 2 ? w[0] + w[1] : (w[0] || '?'); // « my sports » et « mysports » : la même marque
    if (!by.has(k)) by.set(k, []);
    by.get(k).push(x);
  }));
  const multi = [], single = [], abroad = new Map();
  // Chaînes d'autres pays : une rangée par pays, tout en bas, au lieu d'une rangée par marque.
  by.forEach((arr, key) => {
    const home = arr.filter(isHome);
    if (home.length === arr.length) return;
    arr.forEach((x) => { if (isHome(x)) return; const cc = ccOf(x.name).cc, c = LAND[cc] || cc; if (!abroad.has(c)) abroad.set(c, []); abroad.get(c).push(x); });
    if (home.length) by.set(key, home); else by.delete(key);
  });
  by.forEach((arr0, key) => {
    let arr = uniqRows(arr0, (x) => capLive(x, ''));
    if (arr.length < 2) { single.push(arr[0]); return; }
    const nm = (x) => chBase(x.name).replace(CTRY, '');
    arr.sort((a, b) => nm(a).localeCompare(nm(b), 'fr', { numeric: true }));
    const words = (x) => nm(x).trim().split(/\s+/);
    let pre = words(arr[0]);
    arr.forEach((x) => { const w = words(x); let i = 0; while (i < pre.length && i < w.length && norm(pre[i]) === norm(w[i])) i++; pre = pre.slice(0, i); });
    let t = pre.join(' ') || words(arr[0])[0];
    // Écritures différentes de la même marque (« MY Sports », « Mysports ») : on garde la plus courante.
    const compact = (z) => norm(z).replace(/ /g, '');
    if (compact(t).indexOf(key) !== 0) {
      const cnt = new Map();
      arr.forEach((x) => { const w = words(x); let d = w[0]; if (w.length > 1 && compact(d).length < key.length) d += ' ' + w[1]; const k2 = norm(d), e = cnt.get(k2) || { d, n: 0 }; e.n++; cnt.set(k2, e); });
      t = Array.from(cnt.values()).sort((a, b) => b.n - a.n)[0].d;
    }
    const title = BRANDS[key] && norm(t).indexOf(key) === 0 ? BRANDS[key] : t.split(/\s+/).map((w, i) => casing(w, i === 0)).join(' ');
    // Chaînes françaises (ou sans pays) d'abord, puis les plus fournies.
    const fr = arr.filter((x) => { const c = ccOf(x.name).cc; return c === 'FR' || c === ''; }).length * 2 >= arr.length;
    multi.push({ title, items: arr, label: '', rank: fr ? 0 : 1 });
  });
  multi.sort((a, b) => a.rank - b.rank || b.items.length - a.items.length || a.title.localeCompare(b.title, 'fr'));
  if (single.length) multi.push({ title: multi.length ? 'Autres chaînes' : 'Chaînes', items: single, label: '', rank: 2 });
  Array.from(abroad).map(([c, v]) => ({ title: c, label: '', rank: 3, items: uniqRows(v, (x) => capLive(x, '')).sort((a, b) => capLive(a, '').localeCompare(capLive(b, ''), 'fr', { numeric: true })) }))
    .sort((a, b) => b.items.length - a.items.length).forEach((r) => multi.push(r));
  const head = [];
  top.forEach((items, i) => {
    if (!items.length) return;
    const title = SPORT_BRANDS[i][0], label = i === 0 ? passTeam : /^(NBA|Canal|L')/.test(title) ? '' : title;
    const cap = new Map(items.map((x) => [x, i === 0 ? passTeam(x) : capLive(x, label)]));
    // Rangée NBA : les chaînes à son nom avant celles qui ne font que la mentionner.
    items.sort((a, b) => isHome(b) - isHome(a) || cap.get(a).localeCompare(cap.get(b), 'fr', { numeric: true }));
    head.push({ title, items: uniqRows(items, (x) => cap.get(x)), label });
  });
  return head.concat(multi);
}

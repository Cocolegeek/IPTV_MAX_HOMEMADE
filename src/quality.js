// Chaînes en plusieurs qualités (« TF1 », « TF1 HD », « TF1 FHD », « TF1 4K »…) : une seule case dans le catalogue,
// la qualité se choisit dans le lecteur. Pas de lookbehind (Chromium 53) : on capture le séparateur qui précède.

// Étiquettes de qualité reconnues dans un nom de chaîne. Poids : plus c'est grand, meilleur c'est.
const TAGS = [
  [4, '4K', '4K|UHD|2160P?'],
  [3, 'Full HD', 'FHD|FULL ?HD|1080[PI]?'],
  [2, 'HD', 'HD|720P?'],
  [1, 'SD', 'SD|LQ|480P?'],
];
// Mentions qui ne changent pas la chaîne : codec, cadence, « (Résolution Exclusive) »… retirées du nom pour regrouper.
const CODEC = 'HEVC|H\\.?26[45]|50 ?FPS|60 ?FPS|RAW|NATIVE|DOLBY ?DIGITAL|R[ée]solution Exclu\\w*|EXCLUS\\w*';
// HDR : une variante à part (plus haute que la 4K de même nom), souvent annoncée « HDR » ou « HDR10+ ».
const HDR = 'HDR10\\+?|HDR|DOLBY ?VISION';
// Flux allégé (« Canal+ Foot Low ») et flux de secours (« beIN SPORTS 1 Bkp ») : la même chaîne, rangés comme qualités dans le lecteur.
// Réservés aux chaînes en direct : un film peut très bien s'appeler « Low ».
const LOWQ = 'LOW|360P'; // « 360 » seul fait partie du nom (« Canal+ Sport 360 », « Eurosport 360 »)
const BKP = 'BKP|BACK ?UP|SECOURS';
const BOUND = '(^|[^A-Za-z0-9])';
const AHEAD = '(?![A-Za-z0-9])';
const reOf = (alt) => new RegExp(BOUND + '(?:' + alt + ')' + AHEAD, 'i');
const TIER_RE = TAGS.map((t) => [t[0], t[1], reOf(t[2])]);
const STRIP_RE = new RegExp(BOUND + '(?:' + TAGS.map((t) => t[2]).join('|') + '|' + HDR + '|' + CODEC + '|' + LOWQ + '|' + BKP + ')' + AHEAD, 'gi');
const LOW_RE = reOf(LOWQ);
const BKP_RE = reOf(BKP);
const HEVC_RE = reOf('HEVC|H\\.?265');
const HDR_RE = reOf(HDR);
const HEIGHT = { 0.5: 360, 1: 480, 1.5: 576, 2: 720, 3: 1080, 4: 2160, 4.5: 2160, 3.5: 1080, 2.5: 720 };

// Qualité annoncée par le nom : { w: poids, label }. Sans étiquette : « Standard » (entre SD et HD).
export function qualityOf(name) {
  let n = String(name || '');
  if (/[^\x00-\x7f]/.test(n)) n = n.normalize('NFKD'); // « ᴴᴰ » → « HD »
  if (LOW_RE.test(n)) return { w: 0.5, label: 'Basse' };
  // HDR : classé au-dessus de la 4K ; sans autre indication, on le suppose en ultra haute définition.
  const hdr = HDR_RE.test(n);
  for (const t of TIER_RE) if (t[2].test(n)) return hdr && t[0] >= 2 ? { w: t[0] + 0.5, label: t[1] + ' HDR' } : { w: t[0], label: t[1] };
  return hdr ? { w: 4.5, label: 'HDR' } : { w: 1.5, label: 'Standard' };
}

const strip = (s) => s.replace(STRIP_RE, '$1');
// Nom sans étiquette de qualité, proprement : « FR| TF1 HD » → « FR| TF1 », « Arte (FHD) » → « Arte ».
export function baseName(name) {
  return strip(String(name || ''))
    .replace(/\(\s*\)|\[\s*\]/g, ' ')
    .replace(/[\s|\-–·/]+$/, '')
    .replace(/\s{2,}/g, ' ')
    .trim();
}
// Comparaison de noms : sans accents ni ponctuation, mais en gardant les autres alphabets (arabe, cyrillique, grec…). Sinon tous les
// titres arabes d'une même année, ou toutes les chaînes « ROYA … », se confondraient.
const ODD = /[^\x00-\x7f]/;
const norm = (s) => {
  let t = String(s || '').toLowerCase();
  if (ODD.test(t)) t = t.normalize('NFKD').replace(/[\u0300-\u036f\u064b-\u065f\u0640\u200b-\u200f]/g, '').replace(/œ/g, 'oe');
  return t.replace(/&/g, ' et ').replace(/[^a-z0-9+\u0370-\u1fff\u3040-\u9fff\uac00-\ud7af\ufb50-\ufdff\ufe70-\ufefc]+/g, ' ').trim();
};
export const groupKey = (name) => norm(baseName(name)).replace(/ /g, ''); // sans espaces : « MY Sports 1 » = « Mysports 1 »

// Chaînes du direct : clé de regroupement la plus large possible. Les écritures du serveur varient (« FR| beIN SPORTS 1 », « |FR| beIN Sports 1 ᴴᴰ »,
// « beIN SPORTS 1 ++ », « ᴿᴬᵂ »…) mais c'est la même chaîne : on ignore l'étiquette de bouquet, les exposants, « ++ » et la casse.
// Les pays sont aussi fusionnés : la version française passe en premier, les autres portent leur pays dans l'étiquette (« Full HD · AR »).
const CC_KNOWN = 'de|uk|us|es|it|pt|nl|ar|tr|pl|ro|ru|gr|se|no|dk|fi|ma|dz|tn|al|at|ie|br|in|pk|ir|il|cz|hu|bg|rs|hr|sk|ua|ng|sa|ae|eg';
const LEAD_RE = new RegExp('^\\s*(?:[|\\[(]\\s*([^|\\])]{1,24}?)\\s*[|\\])]|(' + CC_KNOWN + '|fr|fra|be|ch|ca)\\s*[|:\\-–]+)\\s*[-–:|]*\\s*', 'i');
// Étiquettes qui désignent une chaîne française ; toute autre (« |ZA| », « |C+AF| », « |PEACOCK US| »…) reste visible dans la liste des qualités.
const FR_TAG = /^(?:fr|fra|france|ligue ?1 ?\+?|champions league)$/i;
// Mentions qui ne changent pas la chaîne : diffusion réservée aux matchs, résolution annoncée, pistes audio…
const NOTE_RE = /[(\[]\s*(?:(?:live|direct)(?:\s+(?:events?|match(?:es)?|games?|only|uniquement))*|only during live|match time only|solo partidos|pas de match|(?:cha[iî]ne\s+)?exclu\w*|r[ée]solution exclu\w*|tr[eé]s haute r[ée]solution|(?:double|multi|muti)[\s-]*audio(?:\s*stadium\s*fx)?|50\s*fps|60\s*fps)\s*[)\]]/gi;
const MULTIAUDIO_RE = /(?:double|multi|muti)[\s-]*audio/i;
const PLUS_RE = /((?:FHD|UHD|HD|SD|4K)\s*)\++/gi; // « FHD+ », « FHD++ » : une variante de la même chaîne (« SPORT+ HD » garde son +)
// « EVENT 1 », « MATCH 2 »… : ces noms ne veulent rien dire hors de leur bouquet.
const GENERIC_RE = /^(?:(?:events?|match(?:s|es)?|ppv|live|multiplex|sports?|direct|tv|hd)\d*)+$/;
// Régions de France 3 écrites de deux façons par le serveur (« NORD PDC » et « NORD PAS-DE-CALAIS »…).
const ALIAS = { bnormandie: 'bassenormandie', champardenne: 'champagneardenne', languedocrou: 'languedocroussillon', nordpdc: 'nordpasdecalais', parisidf: 'parisiledefrance', paysdeloire: 'paysdelaloire', poitouchar: 'potoucharentes', provalpes: 'provencealpes' };
export function liveParse(name) {
  let n = String(name || '');
  if (ODD.test(n)) n = n.normalize('NFKC'); // « ᴴᴰ » → « HD », « ⁶⁰ᶠᵖˢ » → « 60fps » (NFKC : les « é » restent entiers)
  n = n.replace(NOTE_RE, ' ').replace(PLUS_RE, '$1');
  let cc = '';
  for (let i = 0; i < 2; i++) {
    const m = LEAD_RE.exec(n);
    if (!m || m[0].length >= n.length) break;
    const t = (m[1] || m[2]).trim().toLowerCase();
    if (!cc && !FR_TAG.test(t)) cc = t;
    n = n.slice(m[0].length);
  }
  n = n.replace(/\s*\+\+/g, ' ');
  let k = norm(baseName(n)).replace(/ /g, '');
  k = k.replace(/^france3(.+)$/, (m, r) => 'france3' + (ALIAS[r] || r));
  if (cc && GENERIC_RE.test(k)) k = cc + ':' + k;
  return { k, cc };
}
export const liveKey = (name) => liveParse(name).k;
// Fausses « chaînes » du serveur qui servent d'intertitre (« ▀▄ FR ▀▄ CINEMA ▄▀ », « ------▼|FR|-SPORTS-|FR|▼------ ») : rien à lire.
export const isSeparator = (n) => /[▀▄▌▐█▓▒░]|[▼▲▽△◆◇■□═━]{2,}|^\s*[-–—=#*_~]*[▼▲▽△]|[▼▲▽△]\s*[-–—=#*_~]*\s*$|[#=*_~]{3,}|-{4,}/.test(String(n || ''));
// Nom d'affichage d'un groupe : sans « ++ », sans mentions techniques et sans exposants de qualité.
const cleanName = (n) => baseName(String(n || '').replace(NOTE_RE, ' ').replace(PLUS_RE, '$1').replace(/\s*\+\+/g, ' ')) || String(n || '');
// Catégories du direct découpées par qualité (« FR TV SD », « FR TV HD », « FR TV FULL HD|4K ») : une seule, puisque la qualité se choisit dans le lecteur.
export const liveCat = (n) => String(n || '').replace(/(^|[^A-Za-z0-9])(?:FULL ?HD|FHD|UHD|4K|HD|SD)(?![A-Za-z0-9])/gi, '$1').replace(/\s*\|[\s|]*(?=[(\[]|$)/g, ' ').replace(/\s{2,}/g, ' ').trim() || String(n || '');

// Ordre stable de deux identifiants (numériques le plus souvent) : pas de localeCompare, 50 fois plus lent sur un gros catalogue.
const idCmp = (a, b) => { const x = +a, y = +b; return x === x && y === y ? x - y : a < b ? -1 : a > b ? 1 : 0; };

// Regroupe les chaînes qui ne diffèrent que par la qualité. La chaîne renvoyée est celle de meilleure qualité (stable : ne dépend d'aucun
// réglage) ; `vars` liste toutes les qualités, de la meilleure à la moins bonne : { id, name, label, h } (h = hauteur en pixels).
export function groupLive(list) {
  const by = new Map();
  const order = [];
  // Ancien catalogue déjà regroupé : on redéplie les qualités pour les regrouper avec la règle actuelle.
  const flat = [];
  (list || []).forEach((x) => { if (x.vars && x.vars.length) x.vars.forEach((v) => flat.push({ ...x, id: v.id, name: v.name, arch: v.arch, vars: undefined })); else flat.push(x); });
  flat.forEach((x) => {
    if (isSeparator(x.name)) return;
    const k = liveKey(x.name);
    if (!k) { order.push(x); return; }
    let g = by.get(k);
    if (!g) { g = []; by.set(k, g); order.push(g); }
    g.push(x);
  });
  return order.map((g) => {
    if (!Array.isArray(g)) return g;
    if (g.length < 2) return g[0];
    const v = g.map((x) => {
      const q = qualityOf(x.name), bk = BKP_RE.test(x.name), cc = liveParse(x.name).cc;
      const nm = ODD.test(x.name) ? x.name.normalize('NFKC') : x.name;
      const plus = /\+\+/.test(nm) ? ' ++' : /(?:FHD|UHD|HD|SD|4K)\s*\+/i.test(nm) ? ' +' : '';
      const label = q.label + (HEVC_RE.test(x.name) ? ' HEVC' : '') + plus + (MULTIAUDIO_RE.test(nm) ? ' · multi-audio' : '') + (/DOLBY ?DIGITAL/i.test(nm) ? ' · Dolby' : '') + (bk ? ' secours' : '') + (cc ? ' · ' + cc.toUpperCase() : '');
      return { x, fr: !cc, w: q.w, sw: q.w - (bk ? 0.2 : 0), label };
    });
    v.sort((a, b) => (b.fr - a.fr) || b.sw - a.sw || idCmp(a.x.id, b.x.id)); // à qualité égale, le flux de secours passe après
    // deux flux de même qualité : « HD », « HD 2 »…
    const seen = {};
    const vars = v.map((e) => {
      const n = (seen[e.label] = (seen[e.label] || 0) + 1);
      return { id: e.x.id, name: e.x.name, label: n > 1 ? e.label + ' ' + n : e.label, h: HEIGHT[e.w] || 576, arch: e.x.arch };
    });
    const best = v[0].x;
    // Logo : celui de la version au nom « propre » (« TF1 »), plutôt que celui d'une variante au logo « 4K » ou « HDR ».
    const plain = g.filter((x) => cleanName(x.name) === String(x.name).trim() && x.icon)[0];
    return { ...best, icon: plain ? plain.icon : best.icon, name: cleanName(best.name), vars };
  });
}

// Flux à lancer pour une chaîne : le choix mémorisé s'il existe, sinon la meilleure qualité qui ne dépasse pas `maxQ` (la meilleure disponible, 4K comprise, si « Auto »).
export function pickVariant(it, maxQ, rememberedId) {
  const v = it && it.vars;
  if (!v || v.length < 2) return null;
  const r = rememberedId != null ? v.filter((x) => String(x.id) === String(rememberedId))[0] : null;
  if (r) return r;
  const cap = maxQ || 99999; // Auto : la meilleure version disponible (4K comprise)
  const flat = v.filter((x) => !x.d3), pool = flat.length ? flat : v; // la 3D seulement si on la choisit
  const ok = pool.filter((x) => x.h <= cap);
  if (ok.length) return ok[0];
  const low = Math.min.apply(null, pool.map((x) => x.h));
  return pool.filter((x) => x.h === low)[0];
}

// ---------- Films et séries : un titre propre, et une seule affiche par œuvre ----------
// Le serveur met dans le nom la qualité, la langue, l'année, la marque… (« Dune (4K) HDR 2021 », « |IMAX UHD| Tenet (2020) »,
// « Heat (VOST FR) FHD 1995 ») et donne souvent la même œuvre en plusieurs exemplaires, parfois sous son titre original.
// `parseName` sépare le titre du reste ; `groupMovies` et `groupSeries` réunissent les exemplaires : même titre et même année, ou même fiche TMDB
// (identifiant donné par le serveur). Rien d'approximatif : des parties, des suites ou des années différentes restent séparées.
const AUDIO_TAGS = [
  [3, 'Multi', /^(?:multi|mutli|mulit|mult)(?:[ ._-]?(?:vf[fqi2]?|sub|audio|langues?))?$/i],
  [2, 'VF', /^(?:vf[fqi2]?|truefrench|true ?fr|fr|french)$/i],
  [1, 'VOSTFR', /^(?:vostfr|vost ?fr|vosft ?fr|vost|subfrench|subfr)$/i],
  [1, 'VOST arabe', /^vost ?ar$/i],
  [0, 'VO', /^vo$/i],
  [-1, 'Arabe', /^(?:ar|eg|dz|ma|tn|sy|sa|lb|iq|ae|kw)$/i],
];
// Autres mentions entre parenthèses, crochets ou barres qui ne font pas partie du titre.
const NOISE = /^(?:fin|4k|uhd|2160p?|f+h+d+|full ?hd|1080[pi]?|hd|720p?|sd|480p?|hdr(?:10(?:\+| plus)?)?|dolby ?vision|dv|3d|imax(?: ?uhd)?|hevc|h\.?26[45]|blu-?ray|bluray|rec|v2|exclus\w*|digital unofficial|dolby vision ture hd)$/i;
const EDITIONS = [[/^en couleurs?$/i, 'Couleur'], [/^noir (?:&|et) blanc$/i, 'Noir & blanc']];
const BARE = '4K|UHD|2160P?|FHD|FHDD|FHHD|FULL ?HD|1080[PI]?|HD|720P?|SD|480P?|HDR10(?:\\+| ?PLUS)?|HDR|DOLBY ?VISION|HEVC|H\\.?26[45]|10 ?BITS?|MULTI(?:[ ._-]?(?:VF[FQI2]?|SUB|AUDIO|LANGUES?))?|MUTLI|TRUEFRENCH|VOSTFR|VF[FQI2]?|SUBFRENCH|BLURAY|BLU-?RAY|BDRIP|BRRIP|WEB-?DL|WEB-?RIP|HDRIP|DVDRIP|DVDSCR|REMUX|HDTV|HDLIGHT|ATMOS|DDP?5[ .]?1|DD5[ .]?1|DTS(?:-?HD)?|AC3|AAC|X26[45]|SDR|PROPER|REPACK';
const BARE_RE = new RegExp(BOUND + '(?:' + BARE + ')' + AHEAD, 'gi');
const GROUPED_RE = /\(([^()]{0,40})\)|\[([^\[\]]{0,40})\]|\|([^|]{0,30})\|/g;
const YEAR_RE = /(^|[^0-9A-Za-z])((?:19|20)\d{2})(?![0-9A-Za-z])/g;
const PART_WORDS = { one: 1, two: 2, three: 3, premiere: 1, deuxieme: 2, seconde: 2, troisieme: 3, quatrieme: 4 };
const ROMAN = { i: 1, ii: 2, iii: 3, iv: 4, v: 5, vi: 6, vii: 7, viii: 8, ix: 9, x: 10 };
function partOf(k) { // k : titre normalisé (sans accents)
  let m = /(?:^| )(?:part|partie|pt|vol|volume) (\d+|[ivx]+|one|two|three)(?: |$)/.exec(k);
  if (!m) m = /(?:^| )(\d+) ?(?:e|eme|er|ere|nd|nde) partie(?: |$)/.exec(k);
  if (!m) m = /(?:^| )(premiere|deuxieme|seconde|troisieme|quatrieme) partie(?: |$)/.exec(k);
  if (!m) return '';
  return String(PART_WORDS[m[1]] || ROMAN[m[1]] || +m[1] || '');
}

// Nom du serveur → { title, year, key, tags… }. `series` : une année nue fait partie du titre (« Doctor Who 2024 »), seule « (2024) » est retirée.
export function parseName(name, series) {
  let t = String(name || '');
  if (ODD.test(t)) t = t.normalize('NFKC').replace(/[\u200b-\u200f\u202a-\u202e]/g, '');
  t = t.replace(/^[\s|[(]*(?:FR|EN|VF|AR|NF|AMZ|DE|UK|US)[\s|\])]*[-:|]\s*/, ' ').replace(/_/g, ' ');
  if (!/ /.test(t.trim())) t = t.replace(/[._]/g, ' '); // « Le.Film.2020.1080p »
  const info = { res: 0, hdr: '', imax: false, d3: false, hevc: false, audio: -2, lang: '', brand: '', edition: '' };
  let year = '';
  const take = (raw) => {
    const x = raw.trim();
    if (!x) return true;
    if (series ? /^(?:19|20)\d{2}$/.test(x) : /^(?:cdm )?(?:19|20)\d{2}$/i.test(x)) { year = x.slice(-4); return true; }
    if (/^brutx$/i.test(x)) { info.brand = 'BrutX'; return true; }
    const a = AUDIO_TAGS.filter((y) => y[2].test(x))[0];
    if (a) { if (a[0] > info.audio) { info.audio = a[0]; info.lang = a[1]; } return true; }
    const ed = EDITIONS.filter((y) => y[0].test(x))[0];
    if (ed) { info.edition = ed[1]; return true; }
    if (!NOISE.test(x)) return false;
    if (/^3d$/i.test(x)) info.d3 = true;
    if (/imax/i.test(x)) info.imax = true;
    return true;
  };
  const whole = t;
  t = t.replace(GROUPED_RE, (m, a, b, c) => (take(a !== undefined ? a : b !== undefined ? b : c) ? ' ' : m));
  t = t.replace(BARE_RE, (m, before) => {
    const w = m.slice(before.length);
    const a = AUDIO_TAGS.filter((y) => y[2].test(w))[0];
    if (a && a[0] > info.audio) { info.audio = a[0]; info.lang = a[1]; }
    return before + ' ';
  });
  if (!series) {
    let m, last = null;
    YEAR_RE.lastIndex = 0;
    while ((m = YEAR_RE.exec(t))) last = m;
    // « 1917 » ou « 2012 » seuls sont des titres : l'année n'est retirée que s'il reste quelque chose.
    if (last && +last[2] <= 2035) {
      const rest = t.slice(0, last.index + last[1].length) + ' ' + t.slice(last.index + last[0].length);
      if (norm(rest)) { if (!year) year = last[2]; t = rest; }
    }
  }
  let title = t.replace(/\|/g, ' | ').replace(/[(\[]\s*[)\]]/g, ' ').replace(/\s{2,}/g, ' ').replace(/^[\s|\-–·/:]+|[\s|\-–·/:]+$/g, '').replace(/(?: \|)+ /g, ' | ').trim() || whole.trim();
  // « Sur écoute | The Wire », « أكسيدون | ACCIDENT » : un titre par affiche (le premier en alphabet latin) ; les autres restent cherchables.
  let alt = [];
  const bars = title.split(' | ');
  if (bars.length > 1) {
    if (bars.every((x) => x === x.toUpperCase())) title = bars.join(' : '); // « TAYLOR SWIFT | THE ERAS TOUR » : un sous-titre
    else {
      const main = bars.filter((x) => /[A-Za-z]/.test(x))[0] || bars[0];
      alt = bars.filter((x) => x !== main);
      title = main;
    }
  }
  // Qualité et image, lues sur le nom entier (« (4K) HDR », « [DOLBY VISION] », « |IMAX UHD| »).
  const q = qualityOf(whole.replace(/F+H+D+/g, 'FHD'));
  info.res = q.w >= 4 ? 4 : Math.floor(q.w) === 3 ? 3 : q.w;
  if (/DOLBY ?VISION/i.test(whole)) info.hdr = 'Dolby Vision';
  else if (/HDR/i.test(whole)) info.hdr = 'HDR';
  if (info.hdr && info.res === 1.5) info.res = 4; // « HDR » seul : 4K
  if (/\|\s*IMAX/i.test(whole)) info.imax = true;
  info.hevc = HEVC_RE.test(whole);
  title = title.replace(/^(.{3,40}?)\s*:\s*\1(?=\s*:|$)/i, '$1');
  const k = norm(title);
  return { title, alt, year, key: k && (k.length >= 2 || year) ? k + '|' + year : '', part: partOf(k), ...info };
}
export const movieKey = (name) => parseName(name);

const RES_LABEL = { 4: '4K', 3: 'Full HD', 2: 'HD', 1: 'SD', 0.5: 'Basse' };
const RES_H = { 4: 2160, 3: 1080, 2: 720, 1: 480, 0.5: 360, 1.5: 576 };
// Étiquette d'une version : « 4K Dolby Vision · Multi », « Full HD · VOSTFR », « 3D · Multi »…
function versionLabel(p) {
  const img = [p.d3 ? '3D' : '', p.imax ? 'IMAX' : '', RES_LABEL[p.res] || '', p.hdr, p.hevc ? 'HEVC' : ''].filter(Boolean).join(' ');
  return [img, p.lang, p.edition].filter(Boolean).join(' · ') || 'Standard';
}
// Note affichée sur la fiche d'un titre qui n'a qu'une version : seulement ce qu'il faut savoir avant de lancer.
const noteOf = (p) => [p.d3 ? '3D' : '', p.imax ? 'IMAX' : '', p.res === 4 ? '4K' : p.res === 1 ? 'SD' : '', p.hdr, p.audio === 1 || p.audio === 0 || p.audio === -1 ? p.lang : '', p.edition, p.brand].filter(Boolean).join(' · ');

const words = (k) => k.split(' ').filter((w) => w.length >= (ODD.test(w) ? 3 : 4) || /\d/.test(w));
const compact = (k) => k.replace(/ /g, '');
const noNumber = (k) => k.replace(/(^| )(?:\d+|ii|iii|iv|vi|vii|viii|ix)(?= |$)/g, '').replace(/ /g, '');
// « Frères d'armes | Band of Brothers », « Star Wars : Ahsoka » : l'autre titre, ou la partie après les deux-points.
const aliases = (title) => { const bar = title.split(/\s*\|\s*/); const sub = title.split(/\s*:\s+|\s+[-–]\s+/); return [title].concat(bar.length > 1 ? bar : [], sub.length > 1 ? [sub[sub.length - 1]] : []).map((x) => compact(norm(x))).filter(Boolean); };
// Même fiche TMDB : est-ce bien la même œuvre ? (le serveur se trompe parfois : « Chicken Run » et « Chicken Run 2 » sous le même numéro)
function sameWork(a, b, series) {
  if (a.p.part !== b.p.part) return false;
  const ta = norm(a.p.title), tb = norm(b.p.title);
  const names = (p) => [p.title].concat(p.alt).reduce((l, x) => l.concat(aliases(x)), []);
  const nb = names(b.p);
  if (names(a.p).some((x) => nb.indexOf(x) >= 0)) return true;
  if (noNumber(ta) === noNumber(tb)) return false;
  const ya = +a.p.year, yb = +b.p.year;
  if (ya && yb && Math.abs(ya - yb) > 1) return false;
  if (!series) return true;
  // Séries (souvent sans année) : deux titres différents ne sont réunis que s'ils n'ont aucun mot en commun (titre traduit),
  // pas s'ils se ressemblent (« Koh-Lanta Fidji » et « Koh-Lanta Cambodge » sont deux saisons).
  const wb = words(tb);
  return !words(ta).some((w) => wb.indexOf(w) >= 0);
}
// Réunit les exemplaires d'une même œuvre. Renvoie des groupes dans l'ordre du serveur.
function unite(list, series) {
  const items = list.map((x) => ({ x, p: parseName(x.raw || x.name, series), tid: String(+x.tid > 0 ? +x.tid : '') }));
  const par = items.map((_, i) => i), tids = items.map((e) => e.tid);
  const find = (i) => { while (par[i] !== i) i = par[i] = par[par[i]]; return i; };
  const join = (i, j) => { // jamais deux fiches TMDB différentes dans le même groupe
    const a = find(i), b = find(j);
    if (a === b || (tids[a] && tids[b] && tids[a] !== tids[b])) return false;
    par[b] = a; tids[a] = tids[a] || tids[b]; return true;
  };
  const byKey = new Map(), byTid = new Map();
  items.forEach((e, i) => {
    if (e.p.key) { const l = byKey.get(e.p.key); if (!l) byKey.set(e.p.key, [i]); else { l.some((j) => join(j, i)); l.push(i); } }
    if (e.tid) { const l = byTid.get(e.tid); if (!l) byTid.set(e.tid, [i]); else { l.some((j) => sameWork(items[j], e, series) && join(j, i)); l.push(i); } }
  });
  const groups = new Map(), order = [];
  items.forEach((e, i) => { const r = find(i); let g = groups.get(r); if (!g) { g = []; groups.set(r, g); order.push(g); } g.push(e); });
  return order;
}

// Ordre de préférence des versions (la première qui ne dépasse pas le réglage de qualité est lancée par défaut) : la qualité d'abord, mais le
// français et le multi-pistes passent devant les versions sous-titrées ou en VO à peine meilleures ; jamais la 3D par défaut.
function score(p, series) {
  let v = p.res;
  if (series && v === 4) v = 2.5; // séries : la 4K est rarement complète, le Full HD passe devant
  if (p.hdr) v += p.hdr === 'Dolby Vision' ? 0.2 : 0.4; // le Dolby Vision passe mal sur certains écrans : le HDR simple d'abord
  if (p.imax) v += 0.05;
  if (p.d3) v -= 10;
  if (p.audio === 0 || p.audio === 1) v -= 1.6;
  else if (p.audio === -1) v -= 1;
  else if (p.audio >= 2) v += p.audio === 3 ? 0.1 : 0.05;
  return v;
}
// Ce titre a-t-il l'air français ? (le serveur donne souvent le titre original à côté : « Jaws », « The Godfather », « La linea della palma »…)
const FR_SURE = /[éèàêçîôûùœ]|(?:^|\s)(?:le|les|des|du|une|et|au|aux|à|sur|dans|pour|avec|chez|mon|mes|ses)(?=\s|$)|(?:^|\s)(?:l|d|qu)['’]/i;
const FR_MAYBE = /(?:^|\s)(?:la|de|un)(?=\s|$)/i;
const FOREIGN = /(?:^|\s)(?:the|of|and|to|in|my|is|you|for|with|from|on|el|los|las|del|una|que|mi|y|il|io|della|dei|der|die|das|und)(?=\s|$)/i;
const frenchness = (t) => (FR_SURE.test(t) ? 4 : FR_MAYBE.test(t) ? 1 : 0) - (FOREIGN.test(t) ? 3 : 0);
// Titre et année affichés pour un groupe : le titre français et le plus courant, sans reprendre celui d'une version 3D ou IMAX.
function bestTitle(g) {
  const plain = g.filter((e) => !e.p.d3 && !e.p.imax);
  const from = plain.length ? plain : g;
  const count = {};
  from.forEach((e) => { const k = norm(e.p.title); count[k] = (count[k] || 0) + 1; });
  const val = (e) => {
    const t = e.p.title, letters = t.replace(/[^A-Za-zÀ-ÿ]/g, '');
    const usual = e.p.res !== 4 && (e.p.audio === -2 || e.p.audio >= 2); // la version « courante » porte en général le titre français
    return frenchness(t) + count[norm(t)] + (usual ? 1.5 : 0) - (/[\u0600-\u06ff]/.test(t) ? 6 : 0) - (letters.length > 3 && letters === letters.toUpperCase() ? 1 : 0) - (t.indexOf('|') >= 0 ? 1 : 0);
  };
  let best = from[0], bv = -99;
  from.forEach((e) => { const v = val(e); if (v > bv) { bv = v; best = e; } });
  const years = {};
  g.forEach((e) => { if (e.p.year) years[e.p.year] = (years[e.p.year] || 0) + 1; });
  let year = best.p.year;
  Object.keys(years).forEach((y) => { if (years[y] > (years[year] || 0)) year = y; });
  return { title: best.p.title, year };
}
const catsOf = (g) => { const cats = []; g.forEach((e) => (e.x.cats || [e.x.catName]).forEach((c) => { if (c && cats.indexOf(c) < 0) cats.push(c); })); return cats; };
const maxOf = (g, f) => g.reduce((m, e) => Math.max(m, e.x[f] || 0), 0);
// Un catalogue déjà regroupé est redéplié pour appliquer la règle actuelle.
const unfold = (list) => {
  const flat = [];
  (list || []).forEach((x) => {
    if (x.vars && x.vars.length) x.vars.forEach((v) => flat.push({ ...x, id: v.id, ext: v.ext || x.ext, name: v.name, raw: v.name, vars: undefined, cats: x.cats, tid: v.tid || x.tid }));
    else flat.push(x);
  });
  return flat;
};

function group(list, series) {
  const out = [];
  unite(unfold(list), series).forEach((g) => {
    // Trop d'exemplaires pour une même œuvre : suspect, on ne réunit rien.
    if (g.length === 1 || g.length > 12) {
      g.forEach((e) => {
        const name = e.p.title + (!series && e.p.year ? ' (' + e.p.year + ')' : '');
        const note = noteOf(e.p);
        const { note: _n, alt: _a, ...x } = e.x;
        out.push({ ...x, raw: x.raw || x.name, name, ...(note ? { note } : {}), ...(e.p.alt.length ? { alt: e.p.alt } : {}) });
      });
      return;
    }
    const v = g.slice().sort((a, b) => score(b.p, series) - score(a.p, series) || (series ? (b.x.added || 0) - (a.x.added || 0) : 0) || idCmp(a.x.id, b.x.id));
    const seen = {};
    const vars = v.map((e) => {
      const base = versionLabel(e.p);
      const n = (seen[base] = (seen[base] || 0) + 1);
      return { id: e.x.id, ext: e.x.ext, name: e.x.raw || e.x.name, label: n > 1 ? base + ' ' + n : base, h: RES_H[e.p.res] || 576, ...(e.p.d3 ? { d3: 1 } : {}), ...(e.tid ? { tid: +e.tid } : {}) };
    });
    const { note: _n, alt: _a, ...best } = v[0].x;
    const t = bestTitle(v);
    const poster = best.poster || (g.filter((e) => e.x.poster)[0] || v[0]).x.poster;
    const tid = v.filter((e) => e.tid)[0];
    const others = new Map();
    g.forEach((e) => [e.p.title].concat(e.p.alt).forEach((x) => { const k = norm(x); if (k !== norm(t.title)) others.set(k, x); }));
    out.push({ ...best, raw: best.raw || best.name, name: t.title + (!series && t.year ? ' (' + t.year + ')' : ''), poster, added: maxOf(g, 'added'), rating: maxOf(g, 'rating'), cats: catsOf(g), vars, ...(others.size ? { alt: Array.from(others.values()) } : {}), ...(tid ? { tid: +tid.tid } : {}) });
  });
  return out;
}
// Films : versions 4K, Full HD, HDR, 3D, VF, multi, VOSTFR… d'un même film réunies ; `vars` les liste, `cats` garde toutes leurs catégories.
export const groupMovies = (list) => group(list, false);
// Séries : versions Multi, VF, VOSTFR, 4K d'une même série réunies ; la version se choisit sur la fiche.
export const groupSeries = (list) => group(list, true);

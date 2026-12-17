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
const CODEC = 'HEVC|H\\.?26[45]|50 ?FPS|60 ?FPS|RAW|R[ée]solution Exclu\\w*|EXCLUS\\w*';
// HDR : une variante à part (plus haute que la 4K de même nom), souvent annoncée « HDR » ou « HDR10+ ».
const HDR = 'HDR10\\+?|HDR|DOLBY ?VISION';
// Flux allégé (« Canal+ Foot Low ») et flux de secours (« beIN SPORTS 1 Bkp ») : la même chaîne, rangés comme qualités dans le lecteur.
// Réservés aux chaînes en direct : un film peut très bien s'appeler « Low ».
const LOWQ = 'LOW|360P?';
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
const norm = (s) => { let t = s.toLowerCase(); if (/[^\x00-\x7f]/.test(t)) t = t.normalize('NFD').replace(/[̀-ͯ]/g, ''); return t.replace(/[^a-z0-9+]+/g, ' ').trim(); };
export const groupKey = (name) => norm(baseName(name)).replace(/ /g, ''); // sans espaces : « MY Sports 1 » = « Mysports 1 »

// Chaînes du direct : clé de regroupement la plus large possible. Les écritures du serveur varient (« FR| beIN SPORTS 1 », « |FR| beIN Sports 1 ᴴᴰ »,
// « beIN SPORTS 1 ++ », « ᴿᴬᵂ »…) mais c'est la même chaîne : on ignore l'étiquette de bouquet, les exposants, « ++ » et la casse.
// Les pays sont aussi fusionnés : la version française passe en premier, les autres portent leur pays dans l'étiquette (« Full HD · AR »).
const CC_KNOWN = 'de|uk|us|es|it|pt|nl|ar|tr|pl|ro|ru|gr|se|no|dk|fi|ma|dz|tn|al|at|ie|br|in|pk|ir|il|cz|hu|bg|rs|hr|sk|ua|ng|sa|ae|eg';
const LEAD_RE = new RegExp('^\\s*(?:[|\\[(]\\s*([^|\\])]{1,24}?)\\s*[|\\])]|(' + CC_KNOWN + '|fr|fra|be|ch|ca)\\s*[|:\\-–]+)\\s*[-–:|]*\\s*', 'i');
const CC_ONLY = new RegExp('^(?:' + CC_KNOWN + ')$');
export function liveParse(name) {
  let n = String(name || '');
  if (/[^\x00-\x7f]/.test(n)) n = n.normalize('NFKD'); // « ᴴᴰ » → « HD », « ⁶⁰ᶠᵖˢ » → « 60fps »
  let cc = '';
  for (let i = 0; i < 2; i++) {
    const m = LEAD_RE.exec(n);
    if (!m || m[0].length >= n.length) break;
    const t = (m[1] || m[2]).trim().toLowerCase();
    if (!cc && CC_ONLY.test(t)) cc = t;
    n = n.slice(m[0].length);
  }
  n = n.replace(/\s*\+\+/g, ' ');
  const k = norm(baseName(n)).replace(/ /g, '');
  return { k, cc };
}
export const liveKey = (name) => liveParse(name).k;
// Nom d'affichage d'un groupe : sans « ++ » et sans exposants de qualité.
const cleanName = (n) => baseName(String(n || '').replace(/\s*\+\+/g, ' ')) || String(n || '');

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
    const k = liveKey(x.name);
    if (!k) { order.push(x); return; }
    let g = by.get(k);
    if (!g) { g = []; by.set(k, g); order.push(g); }
    g.push(x);
  });
  return order.map((g) => {
    if (!Array.isArray(g)) return g;
    if (g.length < 2) return g[0];
    const v = g.map((x) => { const q = qualityOf(x.name), bk = BKP_RE.test(x.name), cc = liveParse(x.name).cc; return { x, fr: !cc, w: q.w, sw: q.w - (bk ? 0.2 : 0), label: q.label + (HEVC_RE.test(x.name) ? ' HEVC' : '') + (/\+\+/.test(x.name) ? ' ++' : '') + (bk ? ' secours' : '') + (cc ? ' · ' + cc.toUpperCase() : '') }; });
    v.sort((a, b) => (b.fr - a.fr) || b.sw - a.sw || idCmp(a.x.id, b.x.id)); // à qualité égale, le flux de secours passe après
    // deux flux de même qualité : « HD », « HD 2 »…
    const seen = {};
    const vars = v.map((e) => {
      const n = (seen[e.label] = (seen[e.label] || 0) + 1);
      return { id: e.x.id, name: e.x.name, label: n > 1 ? e.label + ' ' + n : e.label, h: HEIGHT[e.w] || 576, arch: e.x.arch };
    });
    const best = v[0].x;
    // Logo : celui de la version au nom « propre » (« TF1 »), plutôt que celui d'une variante au logo « 4K » ou « HDR ».
    const plain = g.filter((x) => baseName(x.name) === String(x.name).trim() && x.icon)[0];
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
  const ok = v.filter((x) => x.h <= cap);
  return ok.length ? ok[0] : v[v.length - 1];
}

// ---------- Films en plusieurs versions (4K, Full HD, multi-pistes, VF, VOSTFR…) : une seule affiche, la version se choisit dans le lecteur ----------
// Étiquettes retirées du titre pour reconnaître le même film. Tout ce qui n'est pas reconnu reste dans le titre : deux films ne sont
// regroupés que si leurs titres et leurs années sont identiques une fois ces étiquettes enlevées (aucun regroupement « approximatif »).
const AUDIO_TAGS = [
  [3, 'Multi', 'MULTI(?:[ ._-]?(?:VF[FQI2]?|SUB|AUDIO|LANGUES?))?'],
  [2, 'VF', 'VF[FQI2]?|TRUEFRENCH'],
  [1, 'VOSTFR', 'VOSTFR|VOST|SUBFRENCH|SUBFR'],
  [0, 'VO', 'VO'],
];
const AUDIO_RE = AUDIO_TAGS.map((t) => [t[0], t[1], reOf(t[2])]);
const SRC = 'BLURAY|BLU-?RAY|BDRIP|BRRIP|WEB-?DL|WEB-?RIP|HDRIP|DVDRIP|DVDSCR|REMUX|HDTV|HDLIGHT|ATMOS|DDP?5[ .]?1|DD5[ .]?1|DTS(?:-?HD)?|AC3|AAC|X26[45]|10 ?BITS?|5[ .]1|7[ .]1|SDR|PROPER|REPACK';
const MOVIE_STRIP_RE = new RegExp(BOUND + '(?:' + TAGS.map((t) => t[2]).join('|') + '|' + HDR + '|' + CODEC + '|' + AUDIO_TAGS.map((t) => t[2]).join('|') + '|' + SRC + ')' + AHEAD, 'gi');
const YEAR_RE = /(?:^|[^0-9A-Za-z])[(\[]?((?:19|20)\d{2})[)\]]?(?![0-9A-Za-z])/g;

// { title, year, key } d'un nom de film du catalogue ; key vide si le titre est inexploitable.
export function movieKey(name) {
  let t = String(name || '').replace(/^[\s|[(]*[A-Z]{2,3}[\s|\])]*[-:|]\s*/, ' ');
  t = t.replace(/[._]/g, ' ');
  // On retire d'abord les étiquettes en passes répétées (deux étiquettes collées partagent un séparateur)
  for (let i = 0; i < 3; i++) { const u = t.replace(MOVIE_STRIP_RE, '$1'); if (u === t) break; t = u; } // plus rien à retirer : inutile de repasser
  t = t.replace(/[(\[]\s*[)\]]/g, ' ');
  let year = '', m, last = null;
  YEAR_RE.lastIndex = 0;
  while ((m = YEAR_RE.exec(t))) last = m;
  if (last && +last[1] <= 2035) {
    year = last[1];
    t = t.slice(0, last.index) + ' ' + t.slice(last.index + last[0].length);
  }
  const title = t.replace(/[\s|\-–·/:]+$/, '').replace(/^[\s|\-–·/:]+/, '').replace(/\s{2,}/g, ' ').trim();
  const k = norm(title);
  return { title, year, key: k && k.length >= 2 ? k + '|' + year : '' };
}

function audioOf(name) {
  const n = String(name || '');
  for (const t of AUDIO_RE) if (t[2].test(n)) return { w: t[0], label: t[1] };
  return { w: -1, label: '' };
}

// Regroupe les films qui ne diffèrent que par la qualité, l'audio ou les sous-titres. Le film renvoyé est la meilleure version (stable :
// ne dépend d'aucun réglage) ; `vars` liste toutes les versions : { id, ext, name, label, h } ; `cats` : catégories de toutes les versions.
export function groupMovies(list) {
  const by = new Map();
  const order = [];
  (list || []).forEach((x) => {
    const mk = movieKey(x.name);
    if (!mk.key) { order.push(x); return; }
    let g = by.get(mk.key);
    if (!g) { g = { mk, items: [] }; by.set(mk.key, g); order.push(g); }
    g.items.push(x);
  });
  return order.map((g) => {
    if (!g.items) return g;
    const items = g.items;
    if (items.length < 2 || items.length > 8) return items.length === 1 ? items[0] : items; // trop de « doublons » : suspect, on ne touche à rien
    const v = items.map((x) => { const q = qualityOf(x.name), a = audioOf(x.name); return { x, q, a, hevc: HEVC_RE.test(x.name) }; });
    // Ordre de préférence (la première version qui ne dépasse pas le réglage de qualité est lancée par défaut) : la qualité d'abord, mais une
    // version en français ou multi-pistes passe devant une version sous-titrée / en VO à peine meilleure.
    const score = (e) => e.q.w - (e.a.w === 0 || e.a.w === 1 ? 1.6 : 0) + (e.a.w >= 2 ? 0.1 : 0);
    v.sort((a, b) => score(b) - score(a) || idCmp(a.x.id, b.x.id));
    const seen = {};
    const vars = v.map((e) => {
      const base = [e.q.label === 'Standard' && e.a.label ? '' : e.q.label + (e.hevc ? ' HEVC' : ''), e.a.label].filter(Boolean).join(' · ') || 'Standard';
      const n = (seen[base] = (seen[base] || 0) + 1);
      return { id: e.x.id, ext: e.x.ext, name: e.x.name, label: n > 1 ? base + ' ' + n : base, h: HEIGHT[e.q.w] || 576 };
    });
    const best = v[0].x;
    const cats = [];
    items.forEach((x) => { if (x.catName && cats.indexOf(x.catName) < 0) cats.push(x.catName); });
    const title = g.mk.title + (g.mk.year ? ' (' + g.mk.year + ')' : '');
    const withPoster = items.filter((x) => x.poster)[0];
    return { ...best, name: title || best.name, poster: best.poster || (withPoster && withPoster.poster), added: Math.max.apply(null, items.map((x) => x.added || 0)), rating: Math.max.apply(null, items.map((x) => x.rating || 0)), cats, vars };
  }).reduce((out, e) => (Array.isArray(e) ? out.concat(e) : (out.push(e), out)), []);
}

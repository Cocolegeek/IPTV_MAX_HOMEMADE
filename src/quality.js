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
const CODEC = 'HEVC|H\\.?26[45]|50 ?FPS|60 ?FPS|R[ée]solution Exclu\\w*';
// HDR : une variante à part (plus haute que la 4K de même nom), souvent annoncée « HDR » ou « HDR10+ ».
const HDR = 'HDR10\\+?|HDR|DOLBY ?VISION';
const BOUND = '(^|[^A-Za-z0-9])';
const AHEAD = '(?![A-Za-z0-9])';
const reOf = (alt) => new RegExp(BOUND + '(?:' + alt + ')' + AHEAD, 'i');
const TIER_RE = TAGS.map((t) => [t[0], t[1], reOf(t[2])]);
const STRIP_RE = new RegExp(BOUND + '(?:' + TAGS.map((t) => t[2]).join('|') + '|' + HDR + '|' + CODEC + ')' + AHEAD, 'gi');
const HEVC_RE = reOf('HEVC|H\\.?265');
const HDR_RE = reOf(HDR);
const HEIGHT = { 1: 480, 1.5: 576, 2: 720, 3: 1080, 4: 2160, 4.5: 2160, 3.5: 1080, 2.5: 720 };

// Qualité annoncée par le nom : { w: poids, label }. Sans étiquette : « Standard » (entre SD et HD).
export function qualityOf(name) {
  const n = String(name || '');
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
const norm = (s) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9+]+/g, ' ').trim();
export const groupKey = (name) => norm(baseName(name));

// Ordre stable de deux identifiants (numériques le plus souvent) : pas de localeCompare, 50 fois plus lent sur un gros catalogue.
const idCmp = (a, b) => { const x = +a, y = +b; return x === x && y === y ? x - y : a < b ? -1 : a > b ? 1 : 0; };

// Regroupe les chaînes qui ne diffèrent que par la qualité. La chaîne renvoyée est celle de meilleure qualité (stable : ne dépend d'aucun
// réglage) ; `vars` liste toutes les qualités, de la meilleure à la moins bonne : { id, name, label, h } (h = hauteur en pixels).
export function groupLive(list) {
  const by = new Map();
  const order = [];
  (list || []).forEach((x) => {
    const k = groupKey(x.name);
    if (!k) { order.push(x); return; }
    let g = by.get(k);
    if (!g) { g = []; by.set(k, g); order.push(g); }
    g.push(x);
  });
  return order.map((g) => {
    if (!Array.isArray(g)) return g;
    if (g.length < 2) return g[0];
    const v = g.map((x) => { const q = qualityOf(x.name); return { x, w: q.w, label: q.label + (HEVC_RE.test(x.name) ? ' HEVC' : '') }; });
    v.sort((a, b) => b.w - a.w || idCmp(a.x.id, b.x.id));
    // deux flux de même qualité : « HD », « HD 2 »…
    const seen = {};
    const vars = v.map((e) => {
      const n = (seen[e.label] = (seen[e.label] || 0) + 1);
      return { id: e.x.id, name: e.x.name, label: n > 1 ? e.label + ' ' + n : e.label, h: HEIGHT[e.w] || 576, arch: e.x.arch };
    });
    const best = v[0].x;
    // Logo : celui de la version au nom « propre » (« TF1 »), plutôt que celui d'une variante au logo « 4K » ou « HDR ».
    const plain = g.filter((x) => baseName(x.name) === String(x.name).trim() && x.icon)[0];
    return { ...best, icon: plain ? plain.icon : best.icon, name: baseName(best.name) || best.name, vars };
  });
}

// Flux à lancer pour une chaîne : le choix mémorisé s'il existe, sinon la meilleure qualité qui ne dépasse pas `maxQ` (1080 si « Auto »).
export function pickVariant(it, maxQ, rememberedId) {
  const v = it && it.vars;
  if (!v || v.length < 2) return null;
  const r = rememberedId != null ? v.filter((x) => String(x.id) === String(rememberedId))[0] : null;
  if (r) return r;
  const cap = maxQ || 1080;
  const ok = v.filter((x) => x.h <= cap);
  return ok.length ? ok[0] : v[v.length - 1];
}

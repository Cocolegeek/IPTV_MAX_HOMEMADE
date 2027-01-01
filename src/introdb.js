// Repères exacts (intro, résumé, générique de fin) de TheIntroDB, base communautaire gratuite et sans clé.
// Seul le numéro TMDB (et saison / épisode) part vers ce service : rien d'autre. Tout repère absent = aucun bouton, comportement d'avant.
import { kv } from './store.js';

const API = 'https://api.theintrodb.org/v4/media';
const TTL = 30 * 864e5, TTL_NONE = 3 * 864e5, MAX = 400;
const keyOf = (it) => {
  if (!it) return null;
  if (it.type === 'ep' && it.parent && it.parent.tid > 0 && it.season > 0 && it.num > 0) return `t${it.parent.tid}s${it.season}e${it.num}`;
  if (it.type === 'movie' && it.tid > 0) return `m${it.tid}`;
  return null;
};
const first = (a) => (Array.isArray(a) && a[0]) || null;
const sec = (v) => (v == null ? null : Math.round(v) / 1000);
// { is, ie } intro, { rs, re } résumé, { cs } début du générique de fin, en secondes ; null = pas de repère.
const parse = (j) => {
  const i = first(j.intro), r = first(j.recap), c = first(j.credits);
  const o = {};
  if (i && i.end_ms > 0) { o.is = sec(i.start_ms) || 0; o.ie = sec(i.end_ms); }
  if (r && r.end_ms > 0) { o.rs = sec(r.start_ms) || 0; o.re = sec(r.end_ms); }
  if (c && c.start_ms > 0) o.cs = sec(c.start_ms);
  return o;
};
const mem = new Map();
export const marksOf = (it) => { const k = keyOf(it); return k ? (mem.get(k) || (kv.get('marks', {})[k] || {}).m || it.marks || null) : null; }; // `it.marks` : gardés avec un téléchargement
const running = new Map(); // demande en cours : la lecture attend celle de la fiche au lieu de la refaire
export function loadMarks(it) {
  const k = keyOf(it); if (!k) return Promise.resolve(null);
  if (!running.has(k)) running.set(k, ask(it, k).finally(() => running.delete(k)));
  return running.get(k);
}
async function ask(it, k) {
  const all = kv.get('marks', {}), c = all[k];
  if (c && Date.now() - c.at < (c.m ? TTL : TTL_NONE)) { if (c.m) mem.set(k, c.m); return c.m || null; }
  let m = null, ok = false;
  try {
    const q = it.type === 'ep' ? `tmdb_id=${it.parent.tid}&season=${it.season}&episode=${it.num}` : `tmdb_id=${it.tid}`;
    const r = await fetch(`${API}?${q}`);
    if (r.ok) { ok = true; m = parse(await r.json()); if (!Object.keys(m).length) m = null; }
    else if (r.status === 404) ok = true;
  } catch { /* hors ligne : on réessaiera */ }
  if (!ok) return c && c.m || null;
  const now = kv.get('marks', {}); Object.assign(all, now); all[k] = { at: Date.now(), m };
  const ks = Object.keys(all); if (ks.length > MAX) ks.sort((a, b) => all[a].at - all[b].at).slice(0, ks.length - MAX).forEach((x) => delete all[x]);
  kv.set('marks', all); if (m) mem.set(k, m);
  return m;
}
// Repères plausibles pour une vidéo de cette durée (sinon c'est un autre montage : on ne s'en sert pas).
export function usable(m, dur) {
  if (!m) return null;
  const o = {};
  if (m.ie > m.is && m.ie < dur * 0.5 && m.ie - m.is < 400) { o.is = m.is; o.ie = m.ie; }
  if (m.re > m.rs && m.re < dur * 0.4) { o.rs = m.rs; o.re = m.re; }
  if (m.cs > dur * 0.5 && m.cs < dur - 5) o.cs = m.cs;
  return Object.keys(o).length ? o : null;
}
// Chaîne pour les lecteurs natifs : « is:ie:rs:re:cs » par élément (-1 = absent), éléments séparés par « | ».
export const pack = (items) => items.map((it) => { const m = marksOf(it) || {}; return ['is', 'ie', 'rs', 're', 'cs'].map((n) => (m[n] == null ? -1 : m[n])).join(':'); }).join('|');

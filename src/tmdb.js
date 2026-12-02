// Enrichissement TMDB : poster, fond HD, synopsis, note. Résultats mis en cache localement.
import { tmdbKey, kv } from './store.js';

const cache = kv.get('tmdbCache', {});
let dirty = 0;
const save = () => { if (++dirty % 10 === 0) { const keys = Object.keys(cache); if (keys.length > 1500) keys.slice(0, 300).forEach((k) => delete cache[k]); kv.set('tmdbCache', cache); } };

export function cleanTitle(raw) {
  let t = raw || '';
  t = t.replace(/^[\s|\[\(]*[A-Z]{2,3}[\s|\]\)]*[-:|]\s*/, '');       // "FR - ", "|FR| "
  t = t.replace(/[\[\(](4K|UHD|HD|FHD|MULTI|VOSTFR|VF|VO|FR|HEVC|H265|SD)[\]\)]/gi, '');
  t = t.replace(/\b(4K|UHD|FHD|HEVC|H\.?265|MULTI|VOSTFR|TRUEFRENCH|1080p|720p)\b/gi, '');
  const y = t.match(/[\(\[]?\b(19|20)\d{2}\b[\)\]]?\s*$/);
  const year = y ? y[0].replace(/\D/g, '') : '';
  t = t.replace(/[\(\[]?\b(19|20)\d{2}\b[\)\]]?\s*$/, '').replace(/[._]/g, ' ').replace(/\s{2,}/g, ' ').trim();
  return { title: t, year };
}

const img = (p, s) => (p ? `https://image.tmdb.org/t/p/${s}${p}` : null);

export async function enrich(item) {
  const key = tmdbKey.get();
  if (!key || item.type === 'live') return null;
  const { title, year } = cleanTitle(item.name);
  if (!title) return null;
  const ck = `${item.type}:${title}:${year}`;
  if (cache[ck] !== undefined) return cache[ck];
  try {
    const kind = item.type === 'movie' ? 'movie' : 'tv';
    const yp = year ? `&${kind === 'movie' ? 'year' : 'first_air_date_year'}=${year}` : '';
    const r = await fetch(`https://api.themoviedb.org/3/search/${kind}?api_key=${encodeURIComponent(key)}&language=fr-FR&query=${encodeURIComponent(title)}${yp}`);
    const j = await r.json();
    const m = (j.results || [])[0];
    const out = m ? { poster: img(m.poster_path, 'w342'), backdrop: img(m.backdrop_path, 'w1280'), plot: m.overview, rating: m.vote_average, year: (m.release_date || m.first_air_date || '').slice(0, 4), title: m.title || m.name } : null;
    cache[ck] = out; save();
    return out;
  } catch { return null; }
}

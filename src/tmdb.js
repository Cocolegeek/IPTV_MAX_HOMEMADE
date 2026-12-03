// Enrichissement TMDB : poster, fond HD, synopsis, note. Résultats mis en cache localement.
import { tmdbKey, kv } from './store.js';

const cache = kv.get('tmdbCache', {});
// Sauvegarde différée (une écriture groupée au lieu d'une toutes les 10 réponses), aussi à la fermeture.
let saveT = 0;
const flush = () => { clearTimeout(saveT); saveT = 0; const keys = Object.keys(cache); if (keys.length > 1500) keys.slice(0, 300).forEach((k) => delete cache[k]); kv.set('tmdbCache', cache); };
const save = () => { if (!saveT) saveT = setTimeout(flush, 3000); };
addEventListener('pagehide', () => saveT && flush());
document.addEventListener('visibilitychange', () => document.hidden && saveT && flush());
// Au plus 3 requêtes TMDB à la fois, et une seule requête par titre même demandé plusieurs fois.
let active = 0; const waiting = [];
const slot = () => new Promise((ok) => { if (active < 3) { active++; ok(); } else waiting.push(ok); });
const free = () => { const n = waiting.shift(); if (n) n(); else active--; };
const inflight = new Map();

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
  if (inflight.has(ck)) return inflight.get(ck);
  const p = lookup(item, title, year, ck);
  const clear = () => inflight.delete(ck);
  p.then(clear, clear);
  inflight.set(ck, p);
  return p;
}

async function lookup(item, title, year, ck) {
  const key = tmdbKey.get();
  await slot();
  try {
    const kind = item.type === 'movie' ? 'movie' : 'tv';
    const yp = year ? `&${kind === 'movie' ? 'year' : 'first_air_date_year'}=${year}` : '';
    const r = await fetch(`https://api.themoviedb.org/3/search/${kind}?api_key=${encodeURIComponent(key)}&language=fr-FR&query=${encodeURIComponent(title)}${yp}`);
    const j = await r.json();
    const m = (j.results || [])[0];
    const out = m ? { poster: img(m.poster_path, 'w342'), backdrop: img(m.backdrop_path, 'w1280'), plot: m.overview, rating: m.vote_average, year: (m.release_date || m.first_air_date || '').slice(0, 4), title: m.title || m.name } : null;
    cache[ck] = out; save();
    return out;
  } catch { return null; } finally { free(); }
}

// Affiche d'un programme en cours (film ou série) d'après son titre dans le guide ; null si rien de fiable.
export async function programArt(title) {
  const key = tmdbKey.get();
  const t = (title || '').replace(/\s*[\[(].*?[\])]\s*/g, ' ').trim();
  if (!key || t.length < 3) return null;
  const ck = 'prog:' + t.toLowerCase();
  if (cache[ck] !== undefined) return cache[ck];
  if (inflight.has(ck)) return inflight.get(ck);
  const p = (async () => {
    await slot();
    try {
      const r = await fetch(`https://api.themoviedb.org/3/search/multi?api_key=${encodeURIComponent(key)}&language=fr-FR&query=${encodeURIComponent(t)}`);
      const j = await r.json();
      const m = (j.results || []).find((x) => (x.media_type === 'movie' || x.media_type === 'tv') && x.poster_path && ((x.title || x.name || '').toLowerCase() === t.toLowerCase()));
      const out = m ? { poster: img(m.poster_path, 'w342') } : null;
      cache[ck] = out; save();
      return out;
    } catch { return null; } finally { free(); }
  })();
  const clear = () => inflight.delete(ck);
  p.then(clear, clear);
  inflight.set(ck, p);
  return p;
}

// Autres titres d'une recherche (français, anglais, original) pour retrouver un film quelle que soit la langue.
export async function altTitles(query, signal) {
  const key = tmdbKey.get();
  if (!key) return [];
  const ask = async (lang) => {
    try {
      const r = await fetch(`https://api.themoviedb.org/3/search/multi?api_key=${encodeURIComponent(key)}&language=${lang}&query=${encodeURIComponent(query)}`, { signal });
      return ((await r.json()).results || []).slice(0, 5);
    } catch { return []; }
  };
  const found = await Promise.all([ask('fr-FR'), ask('en-US')]);
  const titles = [];
  found.forEach((list) => list.forEach((m) => {
    if (m.media_type !== 'movie' && m.media_type !== 'tv') return;
    [m.title || m.name, m.original_title || m.original_name].forEach((t) => {
      if (t && titles.indexOf(`${m.media_type}:${t}`) < 0) titles.push(`${m.media_type}:${t}`);
    });
  }));
  return titles.map((t) => ({ type: t.startsWith('movie:') ? 'movie' : 'series', title: t.slice(t.indexOf(':') + 1) }));
}

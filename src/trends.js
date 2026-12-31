// Tendances TMDB retrouvées dans le catalogue.
import { cleanTitle } from './tmdb.js';
import { norm } from './search.js';

// Correspondance TMDB → catalogue : numéro TMDB donné par le serveur, sinon même titre et même année (à un an près).
// `titles` absent : numéros seulement, immédiat (le dictionnaire des titres d'un gros catalogue prend quelques secondes sur une télé).
export function matcher(movies, series, titles) {
  const byId = { movie: new Map(), tv: new Map() };
  movies.forEach((x) => x.tid && byId.movie.set(x.tid, x));
  series.forEach((x) => x.tid && byId.tv.set(x.tid, x));
  return (t) => {
    const x = byId[t.kind].get(t.id);
    if (x || !titles) return x;
    const same = [t.title, t.original].reduce((a, n) => a || (n && titles(t.kind).get(norm(n))), null) || [];
    return same.filter((y) => { const yr = +cleanTitle(y.name).year; return !y.tid && (!yr || !t.year || Math.abs(yr - +t.year) <= 1); })[0];
  };
}
export const matchTrend = (list, movies, series, titles) => [...new Set(list.map(matcher(movies, series, titles)).filter(Boolean))];

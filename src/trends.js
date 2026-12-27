// Tendances TMDB retrouvées dans le catalogue.
import { cleanTitle } from './tmdb.js';
import { norm } from './search.js';

// Correspondance TMDB → catalogue : numéro TMDB donné par le serveur, sinon même titre et même année (à un an près).
export function matchTrend(list, movies, series, titles) {
  const byId = { movie: new Map(), tv: new Map() };
  movies.forEach((x) => x.tid && byId.movie.set(x.tid, x));
  series.forEach((x) => x.tid && byId.tv.set(x.tid, x));
  const out = [];
  list.forEach((t) => {
    let x = byId[t.kind].get(t.id);
    if (!x) {
      const same = [t.title, t.original].reduce((a, n) => a || (n && titles(t.kind).get(norm(n))), null) || [];
      x = same.filter((y) => { const yr = +cleanTitle(y.name).year; return !y.tid && (!yr || !t.year || Math.abs(yr - +t.year) <= 1); })[0];
    }
    if (x && out.indexOf(x) < 0) out.push(x);
  });
  return out;
}

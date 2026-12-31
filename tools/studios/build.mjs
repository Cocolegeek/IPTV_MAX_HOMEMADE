// Fabrique public/studios.json (titres TMDB de chaque studio et plateforme) et public/studios/<marque>.png (logos), livrés avec l'application :
// les rangées Studios et Plateformes s'affichent ainsi dès la première ouverture. L'application les rafraîchit ensuite elle-même (src/studios.js).
// Usage : node tools/studios/build.mjs   (réseau requis ; fichiers commités, à refaire de temps en temps et après un changement de src/brands.js)
import { readFileSync, writeFileSync, mkdirSync } from 'fs';
import { BRANDS } from '../../src/brands.js';
const root = new URL('../../', import.meta.url), key = /'([0-9a-f]{32})'/.exec(readFileSync(new URL('src/store.js', root), 'utf8'))[1]; // clé par défaut de l'application
const wait = (ms) => new Promise((ok) => setTimeout(ok, ms));
async function get(path, n = 0) {
  const r = await fetch(`https://api.themoviedb.org/3/${path}${path.includes('?') ? '&' : '?'}language=fr-FR&api_key=${key}`).catch(() => null);
  if (r && r.ok) return r.json();
  if (n > 4) throw new Error('TMDB ' + (r && r.status) + ' ' + path);
  await wait(800 * (n + 1)); return get(path, n + 1);
}
const out = { at: Date.now(), movie: [], tv: [], lists: {} }, pos = { movie: new Map(), tv: new Map() };
async function brand(t, b) {
  const kind = t === 'movies' ? 'movie' : 'tv', wanted = [], ids = [];
  if (b.ids) wanted.push('with_companies=' + b.ids.join('%7C'));
  if (b.net && kind === 'tv') wanted.push('with_networks=' + b.net.join('%7C'));
  if (b.prov) wanted.push('watch_region=FR&with_watch_monetization_types=flatrate&with_watch_providers=' + b.prov);
  for (const w of wanted) for (let n = 1, of = 1; n <= of; n++) {
    const j = await get(`discover/${kind}?${w}&sort_by=popularity.desc&page=${n}`);
    of = Math.min(50, j.total_pages || 1);
    for (const x of j.results) {
      if (!pos[kind].has(x.id)) {
        const title = x.title || x.name || '', orig = x.original_title || x.original_name || '';
        pos[kind].set(x.id, out[kind].length);
        out[kind].push([x.id, title, orig === title ? 0 : orig, +String(x.release_date || x.first_air_date || '').slice(0, 4) || 0]);
      }
      ids.push(pos[kind].get(x.id));
    }
  }
  out.lists[t + b.k] = [...new Set(ids)];
}
async function logo(b) {
  const who = await get(b.ids ? `company/${b.ids[0]}` : `network/${b.net[0]}`);
  if (!b.is.test(who.name)) throw new Error(`${b.k} : TMDB répond « ${who.name} »`);
  const r = await fetch('https://image.tmdb.org/t/p/' + (b.raw ? 'w300' : 'w300_filter(duotone,ffffff,bababa)') + (b.logo || who.logo_path));
  if (!r.ok) throw new Error('logo ' + b.k);
  writeFileSync(new URL(`public/studios/${b.k}.png`, root), Buffer.from(await r.arrayBuffer()));
}
mkdirSync(new URL('public/studios/', root), { recursive: true });
const jobs = Object.keys(BRANDS).flatMap((t) => BRANDS[t].map((b) => () => brand(t, b))).concat(BRANDS.movies.map((b) => () => logo(b)));
await Promise.all([...Array(8)].map(async () => { while (jobs.length) await jobs.shift()(); }));
writeFileSync(new URL('public/studios.json', root), JSON.stringify(out));
console.log(out.movie.length, 'films,', out.tv.length, 'séries,', Object.keys(out.lists).length, 'listes');

// Fabrique public/studios.json (titres TMDB de chaque studio et plateforme) et public/studios/<marque>.png (logos), livrés avec l'application :
// les rangées Studios et Plateformes s'affichent ainsi dès la première ouverture. L'application les rafraîchit ensuite elle-même (src/studios.js).
// Usage : node tools/studios/build.mjs   (réseau requis ; fichiers commités, à refaire de temps en temps et après un changement de src/brands.js)
import { readFileSync, writeFileSync, mkdirSync, rmSync } from 'fs';
import { BRANDS, ask, onProv, madeBy, madeQuery } from '../../src/brands.js';
const root = new URL('../../', import.meta.url), key = /'([0-9a-f]{32})'/.exec(readFileSync(new URL('src/store.js', root), 'utf8'))[1]; // clé par défaut de l'application
const wait = (ms) => new Promise((ok) => setTimeout(ok, ms));
async function get(path, n = 0) {
  const r = await fetch(`https://api.themoviedb.org/3/${path}${path.includes('?') ? '&' : '?'}language=fr-FR&api_key=${key}`).catch(() => null);
  if (r && r.ok) return r.json();
  if (n > 4) throw new Error('TMDB ' + (r && r.status) + ' ' + path);
  await wait(800 * (n + 1)); return get(path, n + 1);
}
const out = { at: Date.now(), movie: [], tv: [], lists: {} }, pos = { movie: new Map(), tv: new Map() };
const all = async (query, max) => {
  const first = await get(`discover/${query}&page=1`), out = [first], n = Math.min(max, first.total_pages || 1);
  await pool([...Array(n - 1)].map((_, i) => i + 2), async (p) => { out[p - 1] = await get(`discover/${query}&page=${p}`); });
  return out.flatMap((j) => j.results);
};
async function pool(l, f) { const q = l.slice(); await Promise.all([...Array(12)].map(async () => { while (q.length) await f(q.shift()); })); }
async function brand(t, b) {
  const kind = t === 'movies' ? 'movie' : 'tv', q = ask(kind, b), got = new Map();
  const who = await get(q.who);
  if (!b.is.test(who.name)) throw new Error(`${t} ${b.k} : TMDB répond « ${who.name} »`);
  for (const w of q.lists) (await all(`${kind}?${w}&sort_by=popularity.desc`, 50)).forEach((x) => got.set(x.id, x));
  if (kind === 'movie' && b.world) { // tout ce que la plateforme propose en France depuis 2015, mois par mois (au-delà de quelques pages, TMDB répète et oublie des titres), puis un tri film par film
    const l = new Map(), months = []; let n = 0;
    for (let d = new Date(Date.UTC(2015, 0, 1)); d < new Date(); d.setUTCMonth(d.getUTCMonth() + 1)) months.push([d.toISOString().slice(0, 10), new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)).toISOString().slice(0, 10)]);
    await pool(months, async ([a, z]) => { (await all(`movie?${onProv(b.world)}&primary_release_date.gte=${a}&primary_release_date.lte=${z}&sort_by=popularity.desc`, 50)).forEach((x) => l.set(x.id, x)); });
    await pool([...l.values()].filter((x) => !got.has(x.id)), async (x) => { if (madeBy(await get(madeQuery(x.id)), b.world)) { got.set(x.id, x); n++; } });
    console.log(b.name, ':', n, 'films produits sur', l.size, 'proposés en France depuis 2015');
  }
  out.lists[t + b.k] = [...got.values()].sort((x, y) => y.popularity - x.popularity).map((x) => {
    if (!pos[kind].has(x.id)) {
      const title = x.title || x.name || '', orig = x.original_title || x.original_name || '';
      pos[kind].set(x.id, out[kind].length);
      out[kind].push([x.id, title, orig === title ? 0 : orig, +String(x.release_date || x.first_air_date || '').slice(0, 4) || 0]);
    }
    return pos[kind].get(x.id);
  });
}
async function logo(b) {
  const r = await fetch('https://image.tmdb.org/t/p/' + (b.raw ? 'w300' : 'w300_filter(duotone,ffffff,bababa)') + (b.logo || (await get(ask(b.ids ? 'movie' : 'tv', b).who)).logo_path));
  if (!r.ok) throw new Error('logo ' + b.k);
  writeFileSync(new URL(`public/studios/${b.k}.png`, root), Buffer.from(await r.arrayBuffer()));
}
rmSync(new URL('public/studios/', root), { recursive: true, force: true });
mkdirSync(new URL('public/studios/', root), { recursive: true });
const jobs = Object.keys(BRANDS).flatMap((t) => BRANDS[t].map((b) => () => brand(t, b))).concat([...new Set(BRANDS.movies.concat(BRANDS.series))].map((b) => () => logo(b)));
await Promise.all([...Array(8)].map(async () => { while (jobs.length) await jobs.shift()(); }));
writeFileSync(new URL('public/studios.json', root), JSON.stringify(out));
writeFileSync(new URL('src/studios-stamp.js', root), `// Date des listes de public/studios.json (écrit par tools/studios/build.mjs).\nexport const STAMP = ${out.at};\n`);
console.log(out.movie.length, 'films,', out.tv.length, 'séries,', Object.keys(out.lists).length, 'listes');

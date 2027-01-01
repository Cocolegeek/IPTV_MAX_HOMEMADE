import { describe, it, expect } from 'vitest';
import { existsSync, readFileSync } from 'fs';
import { BRANDS, madeBy } from '../src/brands.js';
import { STAMP } from '../src/studios-stamp.js';
import { matcher } from '../src/trends.js';
const raw = JSON.parse(readFileSync('public/studios.json', 'utf8'));
describe('studios et plateformes livrés avec l’application', () => {
  it('chaque marque a son logo et sa liste de titres', () => {
    for (const t in BRANDS) for (const b of BRANDS[t]) {
      expect(existsSync(`public/studios/${b.k}.png`), b.k).toBe(true);
      const l = raw.lists[t + b.k], all = raw[t === 'movies' ? 'movie' : 'tv'];
      expect(l && l.length, t + b.k).toBeGreaterThan(0);
      expect(l.every((n) => all[n] && all[n][1]), t + b.k).toBe(true);
    }
  });
  it('une marque n’apparaît qu’une fois par onglet', () => {
    for (const t in BRANDS) { const n = BRANDS[t].map((b) => b.name.replace(/\W/g, '').toLowerCase()); expect(new Set(n).size).toBe(n.length); }
  });
  it('les listes et leur date vont ensemble', () => expect(raw.at).toBe(STAMP));
  it('Netflix : ses productions, pas les films achetés', () => {
    const has = (id) => raw.lists.moviesnetflix.some((n) => raw.movie[n][0] === id);
    [398978, 405774, 426426, 661374, 803796, 646380].forEach((id) => expect(has(id), 'produit ' + id).toBe(true));
    [550, 129, 361743, 27205, 927, 808].forEach((id) => expect(has(id), 'acheté ' + id).toBe(false));
  });
  it('madeBy : partout, jamais vendu, sorti là d’abord', () => {
    const film = (n, sold, note, at = '2020-02-01') => ({ release_date: '2020-01-20', release_dates: { results: [{ release_dates: [{ note, release_date: at }] }] },
      'watch/providers': { results: Object.fromEntries([...Array(n)].map((_, i) => ['P' + i, { flatrate: [{ provider_id: 8, provider_name: 'Netflix' }], buy: i < sold ? [{}] : undefined }])) } });
    expect(madeBy(film(131, 0, 'Netflix'), 8)).toBe(true);
    expect(madeBy(film(126, 52, 'Netflix'), 8)).toBe(false);
    expect(madeBy(film(30, 0, 'Netflix'), 8)).toBe(false);
    expect(madeBy(film(131, 0, ''), 8)).toBe(false);
    expect(madeBy(film(131, 0, 'Netflix', '2023-01-01'), 8)).toBe(false);
  });
  it('sans dictionnaire des titres, seul le numéro TMDB compte', () => {
    const a = { id: 1, tid: 12, name: 'Le Monde de Nemo' }, b = { id: 2, name: 'Coco (2017)' };
    const titles = () => new Map([['coco', [b]]]);
    expect(matcher([a, b], [])({ kind: 'movie', id: 12 })).toBe(a);
    expect(matcher([a, b], [])({ kind: 'movie', id: 354912, title: 'Coco', year: 2017 })).toBeUndefined();
    expect(matcher([a, b], [], titles)({ kind: 'movie', id: 354912, title: 'Coco', year: 2017 })).toBe(b);
  });
});

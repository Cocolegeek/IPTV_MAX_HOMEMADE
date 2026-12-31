import { describe, it, expect } from 'vitest';
import { existsSync, readFileSync } from 'fs';
import { BRANDS } from '../src/brands.js';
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
  it('sans dictionnaire des titres, seul le numéro TMDB compte', () => {
    const a = { id: 1, tid: 12, name: 'Le Monde de Nemo' }, b = { id: 2, name: 'Coco (2017)' };
    const titles = () => new Map([['coco', [b]]]);
    expect(matcher([a, b], [])({ kind: 'movie', id: 12 })).toBe(a);
    expect(matcher([a, b], [])({ kind: 'movie', id: 354912, title: 'Coco', year: 2017 })).toBeUndefined();
    expect(matcher([a, b], [], titles)({ kind: 'movie', id: 354912, title: 'Coco', year: 2017 })).toBe(b);
  });
});

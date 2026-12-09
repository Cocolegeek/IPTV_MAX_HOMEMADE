import { describe, it, expect } from 'vitest';
import { parseAccount } from '../src/api.js';
import { qualityOf, baseName, groupLive } from '../src/quality.js';
import { norm } from '../src/search.js';
import { serverStamp, replayUrl } from '../src/catchup.js';

describe('parseAccount', () => {
  it('ajoute http et retire le / final', () => {
    expect(parseAccount('exemple.com:8080/', 'u', 'p')).toEqual({ server: 'http://exemple.com:8080', user: 'u', pass: 'p' });
  });
  it('lit un lien get.php complet', () => {
    const r = parseAccount('http://srv.tld:80/get.php?username=a&password=b&type=m3u', '', '');
    expect(r).toEqual({ server: 'http://srv.tld:80', user: 'a', pass: 'b' });
  });
  it('refuse une adresse vide ou invalide', () => {
    expect(parseAccount('', 'u', 'p').server).toBe('');
    expect(parseAccount('http://', 'u', 'p').server).toBe('');
  });
});

describe('qualité', () => {
  it('reconnaît les étiquettes', () => {
    expect(qualityOf('FR| TF1 4K').w).toBeGreaterThan(qualityOf('FR| TF1 FHD').w);
    expect(qualityOf('FR| TF1 FHD').w).toBeGreaterThan(qualityOf('FR| TF1 HD').w);
    expect(qualityOf('FR| TF1').label).toBe('Standard');
  });
  it('retire l’étiquette du nom', () => {
    expect(baseName('FR| TF1 HD')).toBe('FR| TF1');
    expect(baseName('Arte (FHD)')).toBe('Arte');
  });
  it('regroupe les chaînes qui ne diffèrent que par la qualité', () => {
    const g = groupLive([{ stream_id: 1, name: 'TF1 HD' }, { stream_id: 2, name: 'TF1 FHD' }, { stream_id: 3, name: 'Arte' }]);
    expect(g.length).toBe(2);
  });
});

describe('recherche', () => {
  it('normalise accents, casse et &', () => {
    expect(norm('Amélie & Œuvres')).toBe('amelie et oeuvres');
  });
});

describe('replay', () => {
  it('formate l’heure dans le fuseau du serveur', () => {
    expect(serverStamp(Date.UTC(2026, 0, 15, 12, 30) / 1000, 'UTC')).toBe('2026-01-15:12-30');
    expect(serverStamp(Date.UTC(2026, 0, 15, 12, 30) / 1000, 'Europe/Paris')).toBe('2026-01-15:13-30');
  });
  it('construit l’adresse de replay', () => {
    const u = replayUrl('http://s.tld/live/u/p/123.m3u8', 'UTC', Date.UTC(2026, 0, 15, 12, 30) / 1000, 60);
    expect(u).toBe('http://s.tld/timeshift/u/p/60/2026-01-15:12-30/123.ts');
    expect(replayUrl('http://s.tld/movie/u/p/1.mp4', 'UTC', 0, 60)).toBe('');
  });
});

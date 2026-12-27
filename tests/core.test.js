import { describe, it, expect } from 'vitest';
import { parseAccount, netCause } from '../src/api.js';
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

describe('cause d’une connexion ratée (Android)', () => {
  it('traduit la classe de l’exception, sans jamais reprendre son message', () => {
    const err = (code) => Object.assign(new Error('http://srv.tld/player_api.php?username=secret&password=secret'), { code });
    ['UnknownHostException', 'SSLHandshakeException', 'SocketTimeoutException', 'ConnectException', 'SocketException', 'IOException', '', undefined]
      .forEach((c) => expect(netCause(err(c))).not.toMatch(/secret|srv\.tld/));
    expect(netCause(err('UnknownHostException'))).toMatch(/introuvable/);
    expect(netCause(err('SSLHandshakeException'))).toMatch(/certificat/);
    expect(netCause(err('SocketTimeoutException'))).toMatch(/délai/);
    expect(netCause(new TypeError('Failed to fetch'))).toBe('');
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
  it('fusionne au maximum les doublons du serveur (bouquet, exposants, ++, casse)', () => {
    const g = groupLive([
      { id: 1, name: 'FR| beIN SPORTS 1 FHD' }, { id: 2, name: '|FR| beIN Sports 1 ᴴᴰ' }, { id: 3, name: 'beIN SPORTS 1 ++' },
      { id: 4, name: 'beIN SPORTS 1 ᴿᴬᵂ' }, { id: 5, name: '|AR| beIN SPORTS 1' }, { id: 6, name: 'Ligue 1+' }, { id: 7, name: 'Ligue 1' },
    ]);
    expect(g.length).toBe(3);
    const b = g.find((x) => x.vars && x.vars.length === 5);
    expect(b).toBeTruthy();
    expect(b.name).toMatch(/beIN SPORTS 1$/);
    expect(b.vars.map((v) => v.label)).toContain('Full HD');
  });
  it('regroupe de nouveau un ancien catalogue déjà regroupé', () => {
    const old = groupLive([{ id: 1, name: 'FR| TF1 HD' }, { id: 2, name: 'FR| TF1 4K' }, { id: 3, name: 'TF1 ᶠᴴᴰ' }]);
    expect(groupLive(old)[0].vars.length).toBe(3);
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

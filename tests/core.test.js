import { describe, it, expect, vi } from 'vitest';
import { parseAccount, netCause, connect } from '../src/api.js';
import { qualityOf, baseName, groupLive } from '../src/quality.js';
import { norm } from '../src/search.js';
import { amount } from '../src/downloads.js';
import { serverStamp, replayUrl } from '../src/catchup.js';

describe('parseAccount', () => {
  it('garde http ou https comme tapé, http si rien n’est indiqué', () => {
    ['http://srv.tld', 'http://srv.tld:8443', 'https://srv.tld', 'https://srv.tld:80'].forEach((u) => {
      expect(parseAccount(u, 'u', 'p').server).toBe(u);
      expect(parseAccount(u + '/get.php?username=a&password=b', '', '').server).toBe(u);
    });
    expect(parseAccount('srv.tld:443', 'u', 'p').server).toBe('http://srv.tld:443');
  });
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

describe('connexion : http quand https échoue', () => {
  const ok = { user_info: { auth: 1, status: 'Active' }, server_info: {} };
  // `rep` : par protocole, une réponse JSON, un statut HTTP, une panne, ou jamais de réponse.
  const go = async (rep, server = 'https://srv.tld') => {
    const seen = [];
    vi.stubGlobal('fetch', (u) => {
      const real = decodeURIComponent(String(u).replace(/^.*[?&]u=/, '')), k = /^https:/.test(real) ? 'https' : 'http', r = rep[k];
      seen.push(real.replace(/\/player_api.*/, ''));
      if (r === 'muet') return new Promise(() => {});
      if (r === 'panne') return Promise.reject(new TypeError('Failed to fetch'));
      if (typeof r === 'number') return Promise.resolve({ ok: false, status: r, text: async () => '' });
      return Promise.resolve({ ok: true, status: 200, json: async () => r });
    });
    const a = { server, user: 'u', pass: 'p' };
    let err = '';
    try { await connect(a, undefined, 50); } catch (e) { err = e.message; }
    vi.unstubAllGlobals();
    return { server: a.server, seen, err };
  };
  it('https en panne, muet ou en erreur : l’adresse devient http, port gardé', async () => {
    for (const https of ['panne', 'muet', 404, 502]) expect(await go({ https, http: ok })).toEqual({ server: 'http://srv.tld', seen: ['https://srv.tld', 'http://srv.tld'], err: '' });
    expect((await go({ https: 'panne', http: ok }, 'https://srv.tld:8443')).server).toBe('http://srv.tld:8443');
  });
  it('https qui marche, ou qui refuse le compte : http jamais essayé', async () => {
    expect((await go({ https: ok, http: ok })).seen).toEqual(['https://srv.tld']);
    const r = await go({ https: { user_info: { auth: 0 } }, http: ok });
    expect(r.seen).toEqual(['https://srv.tld']);
    expect(r.err).toMatch(/Identifiants refusés/);
  });
  it('les deux en panne : la cause de l’adresse saisie, adresse inchangée ; http n’essaie jamais https', async () => {
    const r = await go({ https: 502, http: 'panne' });
    expect(r.err).toMatch(/502/); expect(r.server).toBe('https://srv.tld');
    expect((await go({ https: ok, http: 'panne' }, 'http://srv.tld')).seen).toEqual(['http://srv.tld']);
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

describe('téléchargement : reçu sur le total', () => {
  const t = (done, total) => amount({ done, total }).replace(/\u00a0/g, ' ');
  it('Mo sous un Go, Go au-delà, total inconnu', () => {
    expect(t(54e7, 12e8)).toBe('540 Mo sur 1,2 Go');
    expect(t(1.24e9, 4.8e9)).toBe('1,24 Go sur 4,8 Go');
    expect(t(0, 35e7)).toBe('0 Mo sur 350 Mo');
    expect(t(5e6, 0)).toBe('5 Mo');
    expect(t(0, 0)).toBe('');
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

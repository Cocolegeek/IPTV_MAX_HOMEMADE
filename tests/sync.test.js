import { describe, it, expect, vi, beforeEach } from 'vitest';
import { webcrypto } from 'node:crypto';
import { mergeMaps, mergeDead } from '../src/sync.js';
import { sha256 } from '../src/sha256.js';

beforeEach(() => { vi.useRealTimers(); }); // les minuteries du test d’avant (un autre « appareil ») s’arrêtent avec lui

describe('fusion', () => {
  it('garde l’entrée la plus récente', () => {
    const r = mergeMaps({ a: { at: 5, t: 1 } }, { a: { at: 9, t: 2 }, b: { at: 1 } }, {});
    expect(r.a.t).toBe(2); expect(r.b).toBeTruthy();
  });
  it('un retrait plus récent l’emporte, un ajout plus récent que le retrait l’emporte sur lui', () => {
    expect(mergeMaps({ a: { at: 5 } }, {}, { a: 6 }).a).toBeUndefined();
    expect(mergeMaps({ a: { at: 7 } }, {}, { a: 6 }).a).toBeTruthy();
  });
  it('oublie les vieux retraits', () => {
    const now = Date.now();
    const r = mergeDead({ a: now - 90 * 86400000, b: now - 1000 }, { b: now - 500 }, now);
    expect(r.a).toBeUndefined(); expect(r.b).toBe(now - 500);
  });
});

// Deux appareils qui partagent un même « serveur » de synchronisation (KV simulé).
describe('synchronisation entre deux appareils', () => {
  const remote = {};
  beforeEach(() => {
    vi.resetModules(); vi.useFakeTimers(); vi.stubGlobal('crypto', webcrypto); vi.stubEnv('VITE_SYNC_URL', 'https://sync.test');
    vi.stubGlobal('fetch', async (url, opt) => {
      if (opt && opt.method === 'PUT') { if (!/"list":/.test(opt.body)) remote.v = opt.body; return { ok: true, json: async () => ({}) }; } // la liste des profils a son propre emplacement (profsync.test.js)
      return { ok: true, json: async () => JSON.parse(remote.v || '{}') };
    });
    localStorage.clear();
  });
  const acct = { server: 'http://srv', user: 'u', pass: 'p' };
  async function device() {
    const store = await import('../src/store.js'); const sync = await import('../src/sync.js');
    if (!localStorage.getItem('profile')) localStorage.setItem('profile', '"Zoé"'); // un profil sans nom n'est pas synchronisé
    await sync.syncStart(acct); await vi.advanceTimersByTimeAsync(3500);
    return store;
  }
  it('la progression passe d’un appareil à l’autre, et un retrait aussi', async () => {
    for (const k of Object.keys(remote)) delete remote[k];
    let a = await device();
    a.kv.set('prog', { movie1: { t: 100, d: 5000, at: Date.now(), item: { id: 1 } } });
    await vi.advanceTimersByTimeAsync(5000);
    expect(JSON.parse(remote.v).prog.movie1.t).toBe(100);
    const snapshotA = JSON.stringify(localStorage); // appareil A
    localStorage.clear();
    let b = await device(); // appareil B, vide
    expect(b.kv.get('prog', {}).movie1.t).toBe(100);
    vi.setSystemTime(Date.now() + 10000);
    b.kv.set('prog', {}); // B termine le film
    await vi.advanceTimersByTimeAsync(5000);
    expect(JSON.parse(remote.v).prog.movie1).toBeUndefined();
    localStorage.clear(); const data = JSON.parse(snapshotA); Object.keys(data).forEach((k) => localStorage.setItem(k, data[k])); // retour sur A
    a = await device();
    expect(a.kv.get('prog', {}).movie1).toBeUndefined();
  });
  it('une équipe favorite suit le compte et le pseudo, un autre pseudo ne la voit pas', async () => {
    const byUrl = {};
    vi.stubGlobal('fetch', async (url, opt) => { if (opt && opt.method === 'PUT') { byUrl[url] = opt.body; return { ok: true }; } return { ok: true, json: async () => JSON.parse(byUrl[url] || '{}') }; });
    localStorage.setItem('profile', JSON.stringify('Léa'));
    const a = await device(); a.kv.set('teams', { 'foot|marseille': { at: Date.now(), sport: 'foot', en: 'Marseille' } }); await vi.advanceTimersByTimeAsync(5000);
    localStorage.clear(); vi.resetModules(); localStorage.setItem('profile', JSON.stringify('Tom'));
    expect((await device()).kv.get('teams', {})).toEqual({});
    localStorage.clear(); vi.resetModules(); localStorage.setItem('profile', JSON.stringify('léa'));
    expect(Object.keys((await device()).kv.get('teams', {}))).toEqual(['foot|marseille']);
  });
  it('même prénom = mêmes données, profil d’origine renommé ou profil ajouté, même sans crypto.subtle (ordinateur)', async () => {
    vi.stubGlobal('crypto', {});
    const byUrl = {};
    vi.stubGlobal('fetch', async (url, opt) => { if (opt && opt.method === 'PUT') { byUrl[url] = opt.body; return { ok: true }; } return { ok: true, json: async () => JSON.parse(byUrl[url] || '{}') }; });
    localStorage.setItem('profiles', JSON.stringify([{ id: 'm', name: 'Corentin' }]));
    const a = await device(); a.kv.set('likes', { movie7: { at: Date.now() } }); await vi.advanceTimersByTimeAsync(5000);
    localStorage.clear(); vi.resetModules();
    localStorage.setItem('profiles', JSON.stringify([{ id: 'm', name: 'Moi' }, { id: 'p1', name: 'corentin' }]));
    localStorage.setItem('profileId', '"p1"'); localStorage.setItem('profile', '"corentin"');
    expect(Object.keys((await device()).kv.get('likes', {}))).toEqual(['movie7']);
  });
  it('pendant une lecture, la position enregistrée toutes les 10 s n’est envoyée que toutes les 5 min, puis à la sortie', async () => {
    const a = await device();
    let puts = 0; const f = fetch;
    vi.stubGlobal('fetch', (u, o) => { if (o && o.method === 'PUT' && !/"list":/.test(o.body)) puts++; return f(u, o); });
    const at = (t, during) => a.kv.set('prog', { movie9: { t, d: 5000, at: Date.now(), item: { id: 9 } } }, during);
    for (let t = 10; t <= 290; t += 10) { at(t, true); await vi.advanceTimersByTimeAsync(10000); }
    expect(puts).toBe(0);
    for (let t = 300; t <= 320; t += 10) { at(t, true); await vi.advanceTimersByTimeAsync(10000); }
    expect(puts).toBe(1);
    at(333); await vi.advanceTimersByTimeAsync(5000);
    expect(puts).toBe(2); expect(JSON.parse(remote.v).prog.movie9.t).toBe(333);
  });
});

describe('application laissée ouverte', () => {
  const acct = { server: 'http://srv', user: 'u', pass: 'p' };
  let cloud, old, lag, n;
  // Stockage qui, comme celui de Cloudflare, peut rendre une ancienne version pendant `lag` ms.
  beforeEach(() => {
    cloud = {}; old = {}; lag = 0; n = { get: 0, put: 0 };
    vi.resetModules(); vi.useFakeTimers(); vi.stubEnv('VITE_SYNC_URL', 'https://sync.test'); localStorage.clear();
    vi.stubGlobal('fetch', async (url, o) => {
      if (o && o.method === 'PUT') { if (url === slotUrl()) n.put++; if (!old[url] || Date.now() - old[url].at > lag) old[url] = { at: Date.now(), v: cloud[url] }; cloud[url] = o.body; return { ok: true }; }
      n.get++; const late = old[url] && Date.now() - old[url].at < lag;
      return { ok: true, json: async () => JSON.parse((late ? old[url].v : cloud[url]) || '{}') };
    });
  });
  async function start() {
    const { kv } = await import('../src/store.js'), sync = await import('../src/sync.js'), got = [];
    sync.onRemoteChange((k) => got.push(k));
    localStorage.setItem('profile', '"Zoé"');
    await sync.syncStart(acct); await vi.advanceTimersByTimeAsync(5000);
    return { kv, got };
  }
  const slotUrl = () => 'https://sync.test/v1/' + sha256('u|p|zoé');
  it('reçoit ce qu’un autre appareil envoie, sans qu’on y touche, et n’écrit rien tant que rien ne change', async () => {
    const { kv, got } = await start();
    await vi.advanceTimersByTimeAsync(120000);
    const puts = n.put; got.length = 0;
    cloud[slotUrl()] = JSON.stringify({ v: 1, prog: {}, teams: {}, eps: {}, dead: {}, likes: { movie5: { at: Date.now() } } });
    await vi.advanceTimersByTimeAsync(45000);
    expect(Object.keys(kv.get('likes', {}))).toEqual(['movie5']); expect(got).toEqual([['likes']]);
    await vi.advanceTimersByTimeAsync(600000);
    expect(n.put - puts).toBeLessThanOrEqual(1); expect(got.length).toBe(1);
  });
  it('même contenu rangé dans un autre ordre : rien n’est renvoyé', async () => {
    const { kv } = await start(), now = Date.now();
    kv.set('likes', { a: { at: now, x: 1 }, b: { at: now, x: 2 } }); kv.set('likes', {});
    await vi.advanceTimersByTimeAsync(10000);
    const d = JSON.parse(cloud[slotUrl()]), puts = n.put;
    d.dead = { teams: {}, prog: {}, likes: { b: d.dead.likes.b, a: d.dead.likes.a } };
    cloud[slotUrl()] = JSON.stringify(d);
    await vi.advanceTimersByTimeAsync(600000);
    expect(n.put).toBe(puts);
  });
  it('ancienne version relue pendant une minute : un seul envoi, et rien n’est perdu', async () => {
    const { kv } = await start(); await vi.advanceTimersByTimeAsync(100000);
    lag = 60000; const puts = n.put;
    kv.set('likes', { movie1: { at: Date.now() } });
    await vi.advanceTimersByTimeAsync(300000);
    expect(n.put - puts).toBe(1); expect(Object.keys(kv.get('likes', {}))).toEqual(['movie1']);
  });
  it('lectures comptées : moins de 200 par heure, et bien moins quand personne n’y touche', async () => {
    await start(); n.get = 0; await vi.advanceTimersByTimeAsync(3500000); expect(n.get).toBeLessThan(200);
    await vi.advanceTimersByTimeAsync(200000); n.get = 0; await vi.advanceTimersByTimeAsync(3600000); expect(n.get).toBeLessThan(70);
  });
  it('serveur injoignable : essais espacés', async () => {
    await start(); let tries = 0; vi.stubGlobal('fetch', async () => { tries++; throw new Error('coupé'); });
    await vi.advanceTimersByTimeAsync(3600000); expect(tries).toBeLessThan(40); expect(tries).toBeGreaterThan(4);
  });
});

describe('empreinte', () => {
  it('identique à celle du navigateur', async () => {
    for (const t of ['', 'abc', 'u|p|léa', 'x'.repeat(55), 'x'.repeat(56), 'x'.repeat(64), 'é'.repeat(500)]) {
      const b = await webcrypto.subtle.digest('SHA-256', new TextEncoder().encode(t));
      expect(sha256(t)).toBe(Buffer.from(b).toString('hex'));
    }
  });
});

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { webcrypto } from 'node:crypto';
import { mergeMaps, mergeDead } from '../src/sync.js';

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
      if (opt && opt.method === 'PUT') { remote.v = opt.body; return { ok: true, json: async () => ({}) }; }
      return { ok: true, json: async () => JSON.parse(remote.v || '{}') };
    });
    localStorage.clear();
  });
  const acct = { server: 'http://srv', user: 'u', pass: 'p' };
  async function device() {
    const store = await import('../src/store.js'); const sync = await import('../src/sync.js');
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
});

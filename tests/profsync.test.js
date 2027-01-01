// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { mergeProfiles } from '../src/profsync.js';

const P = (n, at, x) => ({ n, c: 0, a: '', at, o: 0, ...x });
describe('fusion des listes de profils', () => {
  it('réunit les deux appareils, le changement le plus récent gagne, une suppression l’emporte', () => {
    const m = mergeProfiles({ list: { a: P('Léa', 5), b: P('Tom', 1) }, dead: {} }, { list: { a: P('Lea', 9), c: P('Zoé', 3) }, dead: { b: 4 } }, 10);
    expect(Object.keys(m.list).sort()).toEqual(['a', 'c']); expect(m.list.a.n).toBe('Lea'); expect(m.dead).toEqual({ b: 4 });
  });
  it('même prénom = même personne, avec l’identité déjà partagée', () => {
    const m = mergeProfiles({ list: { z: P('léa', 7, { a: 'loki' }) }, dead: {} }, { list: { a: P('Léa', 2) }, dead: {} }, 10);
    expect(Object.keys(m.list)).toEqual(['a']); expect(m.list.a.a).toBe('loki'); expect(m.moved).toEqual({ z: 'a' });
  });
});

describe('profils entre deux appareils', () => {
  let cloud, online; const shelf = {};
  const acct = { server: 'http://s', user: 'u', pass: 'p' }, other = { server: 'http://s', user: 'x', pass: 'y' };
  beforeEach(() => {
    cloud = {}; online = true; for (const k in shelf) delete shelf[k];
    vi.resetModules(); vi.useFakeTimers(); vi.stubEnv('VITE_SYNC_URL', 'https://sync.test'); localStorage.clear();
    vi.stubGlobal('fetch', async (url, o) => {
      if (!online) throw new Error('hors ligne');
      if (o && o.method === 'PUT') { cloud[url] = o.body; return { ok: true }; }
      return { ok: true, json: async () => JSON.parse(cloud[url] || '{}') };
    });
  });
  // Un appareil = un contenu de stockage ; on range celui qu'on quitte et on rouvre l'autre.
  let on = null;
  async function open(name, a = acct, cold = true) {
    if (on) shelf[on] = { ...localStorage };
    on = name; localStorage.clear(); Object.keys(shelf[name] || {}).forEach((k) => localStorage.setItem(k, shelf[name][k]));
    vi.resetModules(); vi.advanceTimersByTime(120000);
    const p = await import('../src/profiles.js'), s = await import('../src/sync.js'), kv = (await import('../src/store.js')).kv;
    const calls = []; s.onProfiles((gone) => calls.push(gone));
    if (cold) await s.syncList(a, () => true);
    await s.syncStart(a); await vi.advanceTimersByTimeAsync(3500);
    return { ...p, s, kv, calls, names: () => p.profiles().map((x) => x.name), get: (n) => p.profiles().filter((x) => x.name === n)[0], settle: () => vi.advanceTimersByTimeAsync(6000) };
  }
  beforeEach(() => { on = null; });

  it('ajout, prénom, image et suppression se retrouvent sur l’autre appareil', async () => {
    let tv = await open('tv'); tv.renameProfile(tv.currentProfile(), 'Corentin', 1, 'loki'); tv.addProfile('Léa', 4, 'tokyo'); await tv.settle();
    let tel = await open('tel'); expect(tel.names()).toEqual(['Corentin', 'Léa']); expect(tel.get('Léa').a).toBe('tokyo'); expect(tel.get('Corentin').a).toBe('loki');
    tel.renameProfile(tel.get('Léa'), 'Léna', 2, 'batman'); await tel.settle();
    tv = await open('tv'); expect(tv.names()).toEqual(['Corentin', 'Léna']); expect([tv.get('Léna').a, tv.get('Léna').c]).toEqual(['batman', 2]);
    tv.dropProfile(tv.get('Léna')); await tv.settle();
    tel = await open('tel'); expect(tel.names()).toEqual(['Corentin']);
    tv = await open('tv'); expect(tv.names()).toEqual(['Corentin']);
  });
  it('fait hors ligne, envoyé au retour du réseau', async () => {
    let tv = await open('tv'); tv.renameProfile(tv.currentProfile(), 'Corentin'); await tv.settle();
    online = false; tv.addProfile('Tom'); await tv.settle(); online = true;
    tv = await open('tv'); const tel = await open('tel'); expect(tel.names()).toEqual(['Corentin', 'Tom']);
  });
  it('les reprises suivent un profil renommé, et disparaissent avec un profil supprimé', async () => {
    let tv = await open('tv'); tv.renameProfile(tv.currentProfile(), 'Corentin'); tv.addProfile('Léa'); tv.useProfile(tv.get('Léa'));
    await tv.s.syncStart(acct); tv.kv.set('likes', { movie7: { at: Date.now() } }); await tv.settle();
    let tel = await open('tel'); tel.renameProfile(tel.get('Léa'), 'Léna'); await tel.settle(); tel.useProfile(tel.get('Léna'));
    await tel.s.syncStart(acct); await tel.settle(); expect(Object.keys(tel.kv.get('likes', {}))).toEqual(['movie7']);
    tel.s.syncStop(); tel.dropProfile(); await tel.s.syncStart(acct); await tel.settle();
    expect(Object.values(cloud).some((v) => /movie7/.test(v))).toBe(false); expect(tel.names()).toEqual(['Corentin']);
  });
  it('le profil ouvert supprimé ailleurs : rien ne bouge en cours d’usage, l’application est prévenue', async () => {
    let tv = await open('tv'); tv.renameProfile(tv.currentProfile(), 'Corentin'); tv.addProfile('Léa'); await tv.settle();
    let tel = await open('tel'); tel.useProfile(tel.get('Léa'));
    tv = await open('tv'); tv.dropProfile(tv.get('Léa')); await tv.settle();
    tel = await open('tel', acct, false); expect(tel.calls).toContain(true); expect(tel.currentProfile().name).toBe('Léa');
    await tel.s.syncList(acct, () => true); expect(tel.currentProfile().name).toBe('Corentin'); expect(tel.names()).toEqual(['Corentin']);
  });
  it('le profil d’origine se supprime aussi, jamais le dernier', async () => {
    let tv = await open('tv'); tv.renameProfile(tv.currentProfile(), 'Corentin'); tv.addProfile('Léa'); await tv.settle();
    let tel = await open('tel'); tel.dropProfile(tel.get('Corentin')); expect(tel.currentProfile().name).toBe('Léa'); await tel.settle();
    tel.dropProfile(); expect(tel.names()).toEqual(['Léa']);
    tv = await open('tv'); expect(tv.names()).toEqual(['Léa']); expect(tv.currentProfile().name).toBe('Léa');
  });
  it('un profil « Moi » déjà utilisé est gardé, un appareil neuf ne l’ajoute pas', async () => {
    let tv = await open('tv'); await tv.settle(); expect(Object.keys(cloud).filter((k) => /list/.test(cloud[k]))).toEqual([]);
    tv.kv.set('prog', { movie1: { t: 5, at: Date.now() } }); await tv.settle();
    tv = await open('tv'); let tel = await open('tel'); tel.addProfile('Léa'); await tel.settle();
    tv = await open('tv'); expect(tv.names()).toEqual(['Moi', 'Léa']); expect(tv.kv.get('prog', {}).movie1.t).toBe(5);
  });
  it('autre abonnement : ses profils à lui, et les premiers reviennent avec leurs données', async () => {
    let ami = await open('ami', other); ami.renameProfile(ami.currentProfile(), 'Paul'); await ami.settle();
    let tv = await open('tv'); tv.renameProfile(tv.currentProfile(), 'Corentin'); tv.kv.set('prog', { movie1: { t: 5, at: Date.now() } }); await tv.settle();
    tv = await open('tv', other); expect(tv.names()).toEqual(['Paul']); expect(tv.kv.get('prog', {})).toEqual({});
    tv = await open('tv'); expect(tv.names()).toEqual(['Corentin']); expect(tv.kv.get('prog', {}).movie1.t).toBe(5);
  });
  it('identifiants changés par le fournisseur : les profils de l’appareil sont gardés', async () => {
    let tv = await open('tv'); tv.renameProfile(tv.currentProfile(), 'Corentin'); tv.addProfile('Léa'); await tv.settle();
    tv = await open('tv', { ...acct, pass: 'nouveau' }); expect(tv.names()).toEqual(['Corentin', 'Léa']);
  });
  it('synchronisation coupée : rien ne part', async () => {
    localStorage.setItem('settings', '{"sync":false}'); shelf.tv = { ...localStorage };
    const tv = await open('tv'); tv.addProfile('Léa'); await tv.settle(); expect(cloud).toEqual({});
  });
});

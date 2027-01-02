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
  it('« Moi » ne devient jamais un profil partagé ; une fois nommé, il garde ses titres', async () => {
    let tv = await open('tv'); tv.kv.set('prog', { movie1: { t: 5, at: Date.now() } }); await tv.settle(); expect(cloud).toEqual({});
    tv = await open('tv'); expect(tv.names()).toEqual(['Moi']); tv.renameProfile(tv.currentProfile(), 'Corentin'); await tv.settle();
    const tel = await open('tel'); expect(tel.names()).toEqual(['Corentin']); expect(tel.kv.get('prog', {}).movie1.t).toBe(5);
  });
  it('« Moi » utilisé sur un abonnement qui a ses profils : pas de profil en plus, ses titres sont proposés, rien ne se mélange', async () => {
    let tel = await open('tel'); tel.renameProfile(tel.currentProfile(), 'Théo'); tel.addProfile('Léa'); await tel.settle();
    online = false; let tv = await open('tv'); tv.kv.set('prog', { movie1: { t: 5, at: Date.now() } }); online = true;
    tv = await open('tv', acct, false); await vi.advanceTimersByTimeAsync(40000); expect(tv.calls).toContain(true); expect(tv.names()).toEqual(['Moi']); expect(tv.kv.get('prog', {}).movie1.t).toBe(5);
    await tv.s.syncList(acct, () => true); tv = await open('tv'); expect(tv.names()).toEqual(['Théo', 'Léa']); expect(tv.kv.get('prog', {})).toEqual({});
    const l = await import('../src/loose.js'); expect(l.looseCount()).toBe(1); tv.s.syncStop(); tv.useProfile(tv.get('Léa')); l.looseTake(); expect(l.looseCount()).toBe(0);
    await tv.s.syncStart(acct); await tv.settle(); tel = await open('tel'); expect(tel.names()).toEqual(['Théo', 'Léa']); expect(tel.kv.get('prog', {})).toEqual({});
    tel.s.syncStop(); tel.useProfile(tel.get('Léa')); await tel.s.syncStart(acct); await tel.settle(); expect(tel.kv.get('prog', {}).movie1.t).toBe(5);
  });
  it('« Moi » déjà partagé par une ancienne version : gardé avec ses titres, et il se supprime', async () => {
    let tv = await open('tv'); tv.addProfile('Léa'); const id = tv.profiles()[0].id;
    tv.kv.set('profiles', tv.profiles().map((p) => (p.id === id ? { ...p, u: 'vieux', at: 5 } : p))); tv.kv.set('prog', { movie1: { t: 5, at: Date.now() } }); await tv.settle();
    let tel = await open('tel'); expect(tel.names().sort()).toEqual(['Léa', 'Moi']); tel.useProfile(tel.get('Léa')); tel.dropProfile(tel.get('Moi')); await tel.settle();
    tv = await open('tv'); expect(tv.names()).toEqual(['Léa']);
  });
  it('lecture déplacée : épisode et position arrivent chez l’autre, sur tous ses appareils, et ne reviennent pas', async () => {
    const it1 = { type: 'series', id: 9, name: 'Série' }, k = 'series9', rec = { t: 300, d: 1500, at: 0, item: it1, ep: { season: 1, num: 13 } };
    let tv = await open('tv'); tv.renameProfile(tv.currentProfile(), 'Théo'); tv.addProfile('Clarisse'); rec.at = Date.now();
    tv.kv.set('prog', { [k]: rec, movie1: { t: 5, at: Date.now() } }); tv.kv.set('eps', { [k]: { at: rec.at, e: { '1:12': 100, '1:13': 20 }, t: { '1:13': 300 } } }); await tv.settle();
    // Clarisse a déjà une lecture à elle, et avait retiré cette série.
    let tel = await open('tel'); tel.s.syncStop(); tel.useProfile(tel.get('Clarisse')); await tel.s.syncStart(acct);
    tel.kv.set('prog', { [k]: rec, movie2: { t: 7, at: Date.now() } }); await tel.settle(); tel.kv.set('prog', { movie2: tel.kv.get('prog', {}).movie2 }); await tel.settle();
    tv = await open('tv'); const { moveProg } = await import('../src/moveprog.js');
    expect(await moveProg(acct, it1, tv.get('Clarisse'))).toBe(true); const p = tv.kv.get('prog', {}); delete p[k]; tv.kv.set('prog', p); await tv.settle();
    tel = await open('tel'); const got = tel.kv.get('prog', {}); expect(Object.keys(got).sort()).toEqual(['movie2', k]); expect([got[k].t, got[k].ep.num]).toEqual([300, 13]); expect(tel.kv.get('eps', {})[k].e['1:12']).toBe(100);
    tv = await open('tv'); expect(Object.keys(tv.kv.get('prog', {}))).toEqual(['movie1']);
    tv.s.syncStop(); tv.useProfile(tv.get('Clarisse')); await tv.s.syncStart(acct); await tv.settle(); expect(Object.keys(tv.kv.get('prog', {})).sort()).toEqual(['movie2', k]);
  });
  it('lecture déplacée sans réseau : elle part quand l’autre profil est ouvert', async () => {
    let tv = await open('tv'); tv.renameProfile(tv.currentProfile(), 'Théo'); tv.addProfile('Clarisse'); tv.kv.set('prog', { movie1: { t: 5, at: Date.now(), item: { type: 'movie', id: 1 } } }); await tv.settle();
    online = false; const { moveProg } = await import('../src/moveprog.js'); expect(await moveProg(acct, { type: 'movie', id: 1 }, tv.get('Clarisse'))).toBe(true); tv.kv.set('prog', {}); online = true;
    tv = await open('tv'); tv.s.syncStop(); tv.useProfile(tv.get('Clarisse')); await tv.s.syncStart(acct); await tv.settle(); expect(tv.kv.get('prog', {}).movie1.t).toBe(5);
    const tel = await open('tel'); tel.s.syncStop(); tel.useProfile(tel.get('Clarisse')); await tel.s.syncStart(acct); await tel.settle(); expect(tel.kv.get('prog', {}).movie1.t).toBe(5);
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

describe('foyers séparés sur un même abonnement', () => {
  let cloud, online; const shelf = {}, acct = { server: 'http://s', user: 'u', pass: 'p' };
  let on = null;
  beforeEach(() => {
    vi.useRealTimers(); cloud = {}; online = true; on = null; for (const k in shelf) delete shelf[k];
    vi.resetModules(); vi.useFakeTimers(); vi.stubEnv('VITE_SYNC_URL', 'https://sync.test'); localStorage.clear();
    vi.stubGlobal('fetch', async (url, o) => {
      if (!online) throw new Error('hors ligne');
      if (o && o.method === 'PUT') { cloud[url] = o.body; return { ok: true }; }
      return { ok: true, json: async () => JSON.parse(cloud[url] || '{}') };
    });
  });
  async function open(name, a = acct, login) {
    if (on) shelf[on] = { ...localStorage };
    on = name; localStorage.clear(); Object.keys(shelf[name] || {}).forEach((k) => localStorage.setItem(k, shelf[name][k]));
    vi.useRealTimers(); vi.useFakeTimers(); vi.setSystemTime(Date.now() + 200000 + (open.n = (open.n || 0) + 200000)); vi.resetModules();
    const p = await import('../src/profiles.js'), s = await import('../src/sync.js'), f = await import('../src/foyers.js'), { kv } = await import('../src/store.js');
    const asked = await f.foyersAsk(a); if (login) await login(f, asked);
    await s.syncList(a, () => true); await s.syncStart(a); await f.foyerListed(a); await vi.advanceTimersByTimeAsync(3500);
    const wait = async (q) => { let r, done = false; q.then((x) => { r = x; done = true; }); while (!done) await vi.advanceTimersByTimeAsync(100); return r; };
    return { ...p, s, f, kv, asked, wait, names: () => p.profiles().map((x) => x.name), get: (n) => p.profiles().filter((x) => x.name === n)[0], settle: () => vi.advanceTimersByTimeAsync(6000) };
  }
  async function house() { // appareil d'avant les foyers : trois profils, une reprise
    const tv = await open('tv'); tv.renameProfile(tv.currentProfile(), 'Corentin'); tv.addProfile('Léa'); vi.setSystemTime(Date.now() + 1000); tv.addProfile('Paul');
    tv.kv.set('prog', { movie1: { t: 5, at: Date.now() } }); await tv.settle(); return tv;
  }
  const on0 = () => { on = null; localStorage.clear(); };
  const names = (l) => l.map((f) => f.people.map((p) => p.name).join(','));

  it('nouveau foyer : les profils choisis y déménagent avec leurs reprises, sans doublon ; l’ancien garde les autres', async () => {
    let tv = await house(); let ami = await open('ami', acct, (f) => f.foyerPick(acct, '')); expect(ami.names().length).toBe(3); tv = await open('tv');
    expect(await tv.wait(tv.f.foyerCreate(acct, [tv.get('Corentin').id]))).toBe(true);
    tv = await open('tv'); expect(tv.names()).toEqual(['Corentin']); expect(tv.kv.get('prog', {}).movie1.t).toBe(5);
    expect(names(await tv.wait(tv.f.foyers(acct)))).toEqual(['Corentin', 'Léa,Paul']);
    tv.kv.set('likes', { movie9: { at: Date.now() } }); tv.addProfile('Zoé'); await tv.settle();
    // Appareil resté dans l'ancien foyer, sur le profil parti : il passe à un autre, et ne le ramène pas.
    ami = await open('ami'); expect(ami.names()).toEqual(['Léa', 'Paul']); expect(ami.currentProfile().name).toBe('Léa'); expect(ami.kv.get('prog', {})).toEqual({}); await ami.settle();
    tv = await open('tv'); expect(tv.names()).toEqual(['Corentin', 'Zoé']); expect(Object.keys(tv.kv.get('likes', {}))).toEqual(['movie9']);
    expect(await tv.wait(tv.f.foyerJoin(acct, ''))).toBe(true); tv = await open('tv'); expect(tv.names()).toEqual(['Léa', 'Paul']);
  });
  it('foyer vide : personne ne part, son premier profil est demandé', async () => {
    let tv = await house(); expect(await tv.wait(tv.f.foyerCreate(acct, []))).toBe(true); tv = await open('tv');
    expect(tv.names()).toEqual(['Moi']); expect(tv.kv.get('prog', {})).toEqual({}); expect(tv.f.foyerNew()).toBe(true); expect(tv.f.foyerNew()).toBe(false);
    tv.renameProfile(tv.currentProfile(), 'Ana'); await tv.settle(); expect(names(await tv.wait(tv.f.foyers(acct)))).toEqual(['Ana', 'Corentin,Léa,Paul']);
    await tv.wait(tv.f.foyerJoin(acct, '')); tv = await open('tv'); expect(tv.names()).toEqual(['Corentin', 'Léa', 'Paul']); expect(tv.kv.get('prog', {}).movie1.t).toBe(5);
  });
  it('tout le monde déménage : l’ancien foyer se ferme, ses autres appareils choisissent le nouveau', async () => {
    let tv = await house(); let tel = await open('tel', acct, (f) => f.foyerPick(acct, '')); tv = await open('tv');
    expect(await tv.wait(tv.f.foyerCreate(acct, tv.profiles().map((p) => p.id)))).toBe(true); tv = await open('tv');
    expect(names(await tv.wait(tv.f.foyers(acct)))).toEqual(['Corentin,Léa,Paul']); expect(tv.kv.get('prog', {}).movie1.t).toBe(5);
    tel = await open('tel'); let lost = 0; tel.s.onFoyerGone(() => { lost++; }); await tel.s.syncList(acct, () => true); expect(lost).toBe(1);
    tel.f.foyerLost(''); const l = await tel.wait(tel.f.foyersLeft(acct)); expect(names(l)).toEqual(['Corentin,Léa,Paul']); tel.f.foyerPick(acct, l[0].id);
    tel = await open('tel'); expect(tel.names()).toEqual(['Corentin', 'Léa', 'Paul']); expect(tel.kv.get('prog', {}).movie1.t).toBe(5);
  });
  it('coupure à n’importe quel moment du déménagement : rien n’est perdu, aucun doublon visible', async () => {
    for (let cut = 1; cut < 9; cut++) {
      const tv = await house(), real = fetch; let n = 0, on = false;
      vi.stubGlobal('fetch', async (u, o) => { if (on && o && o.method === 'PUT' && ++n === cut) throw new Error('coupé'); return real(u, o); });
      const done = await tv.wait(Promise.resolve().then(() => { on = true; return tv.f.foyerCreate(acct, [tv.get('Corentin').id]); })); on = false;
      const t2 = await open('tv'), l = names(await t2.wait(t2.f.foyers(acct))).sort();
      expect(l).toEqual(done ? ['Corentin', 'Léa,Paul'] : ['Corentin,Léa,Paul']); expect(t2.kv.get('prog', {}).movie1.t).toBe(5);
      cloud = {}; for (const k in shelf) delete shelf[k]; on0();
    }
  });
  it('autre appareil de la maison : il rejoint, puis peut revenir', async () => {
    let tv = await house(); await tv.wait(tv.f.foyerCreate(acct, [tv.get('Léa').id]));
    tv = await open('tv'); expect(tv.names()).toEqual(['Léa']);
    let tel = await open('tel', acct, (f) => f.foyerPick(acct, '')); expect(tel.names()).toEqual(['Corentin', 'Paul']);
    const l = await tel.wait(tel.f.foyers(acct)); expect(names(l)).toEqual(['Corentin,Paul', 'Léa']);
    expect(await tel.wait(tel.f.foyerJoin(acct, l[1].id))).toBe(true); tel = await open('tel'); expect(tel.names()).toEqual(['Léa']); expect(tel.asked).toBe(null);
    expect(await tel.wait(tel.f.foyerJoin(acct, ''))).toBe(true); tel = await open('tel');
    expect(tel.names()).toEqual(['Corentin', 'Paul']); expect(tel.kv.get('prog', {}).movie1.t).toBe(5);
  });
  it('sans réseau : rien ne change', async () => {
    const tv = await house(); online = false; const was = JSON.stringify({ ...localStorage, log: '' });
    expect(await tv.wait(tv.f.foyerCreate(acct, [tv.get('Léa').id]))).toBe(false); expect(await tv.wait(tv.f.foyerJoin(acct, 'x'))).toBe(false);
    expect(tv.names()).toEqual(['Corentin', 'Léa', 'Paul']); expect(JSON.stringify({ ...localStorage, log: '' })).toBe(was);
  });
  it('appareil déjà connecté : rien à choisir, mêmes profils qu’avant la mise à jour', async () => {
    await house(); const tv = await open('tv'); expect(tv.asked).toBe(null); expect(tv.names()).toEqual(['Corentin', 'Léa', 'Paul']);
  });
  it('à la connexion, nouveau foyer vide, sans les profils d’un autre abonnement', async () => {
    await house(); const other = { server: 'http://s', user: 'x', pass: 'y' };
    let pc = await open('pc', other); pc.renameProfile(pc.currentProfile(), 'Max'); await pc.settle();
    pc = await open('pc', acct, (f, l) => { expect(names(l)).toEqual(['Corentin,Léa,Paul']); return f.foyerFresh(acct); });
    expect(pc.names()).toEqual(['Moi']); pc.renameProfile(pc.currentProfile(), 'Ana'); await pc.settle();
    pc = await open('pc', other); expect(pc.names()).toEqual(['Max']);
    const tv = await open('tv'); expect(tv.names()).toEqual(['Corentin', 'Léa', 'Paul']);
  });
  it('foyer nommé, puis supprimé : ses appareils redemandent le leur, l’autre foyer est intact', async () => {
    let tv = await house(); await tv.wait(tv.f.foyerCreate(acct, [tv.get('Corentin').id])); tv = await open('tv'); tv.addProfile('Zoé'); await tv.settle();
    const mine = (await tv.wait(tv.f.foyers(acct)))[0].id;
    expect(await tv.wait(tv.f.foyerName(acct, mine, ' Chez nous '))).toBe(true); expect(await tv.wait(tv.f.foyerName(acct, '', 'Chez Léa'))).toBe(true);
    let tel = await open('tel', acct, (f, l) => { expect(l.map((x) => x.name).sort()).toEqual(['Chez Léa', 'Chez nous']); f.foyerPick(acct, mine); }); expect(tel.names()).toEqual(['Corentin', 'Zoé']);
    tv = await open('tv'); expect((await tv.wait(tv.f.foyers(acct))).map((x) => x.name)).toEqual(['Chez nous', 'Chez Léa']);
    expect(await tv.wait(tv.f.foyerDrop(acct))).toBe(true); expect(tv.names()).toEqual(['Moi']); expect(tv.f.foyerAsks()).toBe(true);
    expect((await tv.wait(tv.f.foyersLeft(acct))).map((x) => x.name)).toEqual(['Chez Léa']); tv.f.foyerPick(acct, ''); tv = await open('tv'); expect(tv.names()).toEqual(['Léa', 'Paul']);
    tel = await open('tel'); let lost = 0; tel.s.onFoyerGone(() => { lost++; tel.s.syncStop(); }); const puts = JSON.stringify(cloud);
    await tel.s.syncStart(acct); await vi.advanceTimersByTimeAsync(200000); expect(lost).toBe(1); expect(JSON.stringify(cloud)).toBe(puts);
    tel.f.foyerLost(mine); await tel.f.foyerFresh(acct); tel = await open('tel'); expect(tel.names()).toEqual(['Moi']); expect(tel.f.foyerAsks()).toBe(false);
  });
  it('suppression sans réseau : rien ne change', async () => {
    const tv = await house(); online = false; expect(await tv.wait(tv.f.foyerDrop(acct))).toBe(false); expect(tv.names()).toEqual(['Corentin', 'Léa', 'Paul']); expect(tv.f.foyerAsks()).toBe(false);
  });
  it('doublon laissé par la 3.79 : supprimé de l’ancien foyer, le nouveau garde tout', async () => {
    let tv = await house(); const before = { ...cloud };
    await tv.wait(tv.f.foyerCreate(acct, [tv.get('Corentin').id])); const after = { ...cloud }; cloud = { ...after, ...before };
    tv = await open('tv'); const mine = (await tv.wait(tv.f.foyers(acct)))[0].id;
    expect(names(await tv.wait(tv.f.foyers(acct))).sort()).toEqual(['Corentin', 'Corentin,Léa,Paul']);
    await tv.wait(tv.f.foyerJoin(acct, '')); tv = await open('tv'); tv.dropProfile(tv.get('Corentin')); await tv.settle();
    expect(await tv.wait(tv.f.foyerJoin(acct, mine))).toBe(true); tv = await open('tv');
    expect(tv.names()).toEqual(['Corentin']); expect(tv.kv.get('prog', {}).movie1.t).toBe(5); expect(names(await tv.wait(tv.f.foyers(acct))).sort()).toEqual(['Corentin', 'Léa,Paul']);
  });
  it('mot de passe changé par le fournisseur : les foyers restent séparés', async () => {
    let tv = await house(); await tv.wait(tv.f.foyerCreate(acct, [tv.get('Corentin').id])); tv = await open('tv');
    const ami = await open('ami', acct, (f) => f.foyerPick(acct, '')); expect(ami.names()).toEqual(['Léa', 'Paul']);
    const neuf = { ...acct, pass: 'neuf' };
    tv = await open('tv', neuf); expect(tv.names()).toEqual(['Corentin']); await tv.settle();
    expect((await open('ami', neuf, (f, l) => l && f.foyerPick(neuf, ''))).names()).toEqual(['Léa', 'Paul']);
  });
});

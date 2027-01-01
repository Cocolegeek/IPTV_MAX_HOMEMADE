import { describe, it, expect, beforeEach } from 'vitest';
import { readInfo, trouble, busyLine, useLine, infoLine, keepInfo } from '../src/subscription.js';
import { httpCause } from '../src/api.js';
import { bestTrailer } from '../src/tmdb.js';
import { introDue, learnSkip, skGet, exactDue } from '../src/skip.js';
import { usable } from '../src/introdb.js';
import { profiles, currentProfile, addProfile, renameProfile, useProfile, dropProfile, nameError } from '../src/profiles.js';
import { matchTrend } from '../src/trends.js';
import { norm } from '../src/search.js';
import { markEp, epPct, epResume } from '../src/library.js';
import { mergeEps } from '../src/sync.js';
import { kv } from '../src/store.js';

const now = 1766000000;
const reply = (u) => ({ user_info: { auth: 1, status: 'Active', ...u }, server_info: { timestamp_now: now } });

describe('abonnement', () => {
  beforeEach(() => localStorage.clear());
  it('rien à dire quand il est valable ou sans date', () => {
    expect(trouble(readInfo(reply({ exp_date: String(now + 86400) })))).toBe('');
    expect(trouble(readInfo(reply({ exp_date: null })))).toBe('');
    expect(trouble(readInfo({}))).toBe('');
  });
  it('dit qu’il a expiré, d’après l’heure du serveur ou son état', () => {
    expect(trouble(readInfo(reply({ exp_date: String(now - 86400) })))).toMatch(/expiré le/);
    expect(trouble(readInfo(reply({ status: 'Expired' })))).toMatch(/expiré/);
    expect(trouble(readInfo(reply({ status: 'Banned' })))).toMatch(/désactivé/);
  });
  it('compte les connexions', () => {
    expect(busyLine(readInfo(reply({ max_connections: '1', active_cons: '0' })))).toBe('');
    expect(busyLine(readInfo(reply({ max_connections: '1', active_cons: '1' })))).toMatch(/déjà utilisé/);
    expect(useLine(readInfo(reply({ max_connections: '2', active_cons: '1' })))).toBe('Connexions utilisées : 1 sur 2');
  });
  it('résume l’état dans les Réglages', () => {
    expect(infoLine()).toBe('');
    keepInfo(readInfo(reply({ status: 'Expired' }))); expect(infoLine()).toBe('Expiré');
    keepInfo(readInfo(reply({ exp_date: String(now + 86400) }))); expect(infoLine()).toMatch(/^Jusqu’au /);
  });
  it('traduit les refus du serveur', () => {
    [401, 403, 404, 461, 500, 503].forEach((n) => expect(httpCause(n)).toBeTruthy());
  });
});

describe('passer l’intro', () => {
  beforeEach(() => localStorage.clear());
  const ep = { type: 'ep', parent: { id: 7 } };
  it('la devinette est désactivée : seuls les repères exacts affichent le bouton', () => {
    expect(introDue(60, 1500, null, true)).toBe(false);
    expect(introDue(42, 1500, 40, false)).toBe(false);
  });
  it('repères exacts : bouton pendant l’intro ou le résumé seulement', () => {
    const m = { is: 100, ie: 190, rs: 0, re: 30 };
    expect(exactDue(m, 10)).toEqual({ label: 'Passer le résumé', to: 30 });
    expect(exactDue(m, 50)).toBe(null);
    expect(exactDue(m, 120)).toEqual({ label: 'Passer l’intro', to: 190 });
    expect(exactDue(m, 189.5)).toBe(null);
    expect(exactDue(null, 5)).toBeFalsy();
  });
  it('repères d’une autre version de la vidéo : ignorés', () => {
    expect(usable({ is: 60, ie: 120, cs: 2600 }, 2700)).toEqual({ is: 60, ie: 120, cs: 2600 });
    expect(usable({ is: 60, ie: 120, cs: 3400 }, 2700)).toEqual({ is: 60, ie: 120 });
    expect(usable({ ie: 1500, is: 1400 }, 2700)).toBe(null);
  });
  it('retient les valeurs par série, bornées', () => {
    learnSkip(ep, { is: 40 }); learnSkip(ep, { il: 1000, cr: null });
    expect(skGet(ep)).toEqual({ is: 40, il: 240 });
  });
});

describe('accueil', () => {
  it('retrouve les tendances dans le catalogue : numéro TMDB, sinon titre et année', () => {
    const a = { tid: 5, name: 'Dune (2021)' }, b = { name: 'Le Film (2010)' }, c = { name: 'Le Film (2024)' };
    const titles = () => new Map([[norm('Le Film'), [b, c]]]);
    const got = matchTrend([{ kind: 'movie', id: 5, title: 'x' }, { kind: 'movie', id: 9, title: 'Le Film', year: '2024' }, { kind: 'movie', id: 10, title: 'Inconnu', year: '2024' }], [a, b, c], [], titles);
    expect(got).toEqual([a, c]);
  });
  it('choisit la bande-annonce YouTube, en français d’abord', () => {
    const v = (key, iso_639_1, type, site) => ({ key, iso_639_1, type: type || 'Trailer', site: site || 'YouTube' });
    expect(bestTrailer([v('en', 'en'), v('fr', 'fr')])).toBe('fr');
    expect(bestTrailer([v('x', 'fr', 'Trailer', 'Vimeo'), v('en', 'en')])).toBe('en');
    expect(bestTrailer([])).toBeFalsy();
  });
});

describe('profils', () => {
  beforeEach(() => localStorage.clear());
  const read = (k) => JSON.parse(localStorage.getItem(k));
  it('garde ce qui existait dans le premier profil, sans toucher à sa clé de synchronisation', () => {
    localStorage.setItem('prog', '{"movie1":{"t":5}}');
    expect(currentProfile().name).toBe('Moi');
    renameProfile(currentProfile(), 'Paul');
    expect(currentProfile().name).toBe('Paul'); expect(read('profile')).toBeNull(); expect(read('prog').movie1.t).toBe(5);
  });
  it('sépare la reprise et les favoris, et les retrouve', () => {
    localStorage.setItem('prog', '{"movie1":{"t":5}}'); localStorage.setItem('settings', '{"subSize":"l"}');
    const [me] = profiles(), lea = addProfile(' Léa ');
    useProfile(lea);
    expect(read('prog')).toBeNull(); expect(read('profile')).toBe('Léa'); expect(read('settings').subSize).toBe('l');
    localStorage.setItem('likes', '{"movie2":{}}');
    useProfile(me); expect(read('prog').movie1.t).toBe(5); expect(read('likes')).toBeNull(); expect(read('profile')).toBeNull();
    useProfile(lea); expect(read('likes').movie2).toBeTruthy();
  });
  it('supprime le profil ouvert et revient au premier', () => {
    localStorage.setItem('prog', '{"movie1":{"t":5}}');
    const lea = addProfile('Léa'); useProfile(lea); dropProfile();
    expect(profiles().length).toBe(1); expect(read('prog').movie1.t).toBe(5); expect(localStorage.getItem('data:' + lea.id)).toBeNull();
    dropProfile(); expect(profiles().length).toBe(1);
  });
  it('l’image d’un profil se choisit, se garde quand on le renomme et se retire', () => {
    const lea = addProfile('Léa', 4, 'tokyo'), get = () => profiles().filter((p) => p.id === lea.id)[0];
    renameProfile(lea, 'Léna'); expect(get().a).toBe('tokyo');
    renameProfile(get(), 'Léna', 1, ''); expect([get().a, get().c]).toEqual(['', 1]);
  });
  it('modifier ou supprimer un profil fermé ne touche pas au profil ouvert ; les couleurs restent', () => {
    localStorage.setItem('prog', JSON.stringify({ movie1: { t: 5 } }));
    const lea = addProfile('Léa'), tom = addProfile('Tom');
    expect([lea.c, tom.c]).toEqual([1, 2]);
    renameProfile(lea, 'Léna', 4);
    expect(read('profile')).toBeNull(); expect(JSON.parse(read('data:' + lea.id).profile)).toBe('Léna');
    dropProfile(lea);
    expect(profiles().map((p) => p.name + p.c)).toEqual(['Moi0', 'Tom2']);
    expect(read('prog').movie1.t).toBe(5); expect(localStorage.getItem('data:' + lea.id)).toBeNull();
  });
  it('refuse un nom vide ou déjà pris', () => {
    addProfile('Léa');
    expect(nameError(' ')).toBeTruthy(); expect(nameError('léa')).toBeTruthy(); expect(nameError('Tom')).toBe('');
    expect(nameError('Moi', currentProfile())).toBe('');
  });
});

describe('avancement des épisodes', () => {
  beforeEach(() => localStorage.clear());
  const parent = { type: 'series', id: 7, name: 'Série' }, ep = (num) => ({ type: 'ep', id: 70 + num, season: 1, num, parent });
  it('retient un pourcentage par épisode, terminé à la fin', () => {
    markEp(ep(1), 2950, 3000); markEp(ep(2), 900, 3000);
    expect([1, 2, 3].map((n) => epPct(parent, 1, n))).toEqual([100, 30, 0]);
    expect(epPct({ ...parent, id: 8, vars: [{ id: 7 }] }, '1', '2')).toBe(30); // autre version de la même série
  });
  it('un épisode entamé reprend, un épisode vu ou à peine commencé repart du début', () => {
    markEp(ep(1), 2950, 3000); markEp(ep(2), 900, 3000); markEp(ep(3), 12, 3000);
    expect([1, 2, 3, 4].map((n) => epResume(parent, 1, n))).toEqual([0, 900, 0, 0]);
    markEp(ep(2), 2990, 3000); expect(epResume(parent, 1, 2)).toBe(0);
  });
  it('épisode en cours enregistré avant ce suivi : repris de la progression', () => {
    kv.set('prog', { series7: { t: 600, d: 1200, at: 1, ep: { season: 1, num: 4 } } });
    expect(epPct(parent, 1, 4)).toBe(50); expect(epPct(parent, 1, 3)).toBe(0);
  });
  it('réunit deux appareils, le plus récent l’emporte', () => {
    expect(mergeEps({ s: { at: 2, e: { '1:1': 40, '1:2': 10 } } }, { s: { at: 1, e: { '1:1': 90, '1:3': 5 } }, z: { at: 1, e: {} } })).toEqual({ s: { at: 2, e: { '1:1': 40, '1:2': 10, '1:3': 5 }, t: {} }, z: { at: 1, e: {} } });
  });
});

import { describe, it, expect, vi, beforeEach } from 'vitest';

const rep = (o, status = 200) => ({ ok: status < 400, status, json: async () => o });
const film = { type: 'movie', id: 1, name: 'Vertige (2001)' };
const found = { results: [{ id: 9, title: 'Vertige', release_date: '2001-01-01', poster_path: '/a.jpg' }] };

describe('fiches TMDB gardées', () => {
  let enrich, fromOld;
  beforeEach(async () => { vi.resetModules(); localStorage.clear(); ({ enrich, fromOld } = await import('../src/tmdb.js')); });
  it('un refus passager de TMDB n’est pas retenu comme « introuvable »', async () => {
    globalThis.fetch = vi.fn(async () => rep({ status_code: 25 }, 429));
    expect(await enrich(film)).toBe(null);
    globalThis.fetch = vi.fn(async () => rep(found));
    expect((await enrich(film)).id).toBe(9);
  });
  it('trouvé ou introuvable : une seule demande', async () => {
    globalThis.fetch = vi.fn(async () => rep(found));
    await enrich(film); await enrich(film);
    expect(fetch).toHaveBeenCalledTimes(1);
    globalThis.fetch = vi.fn(async () => rep({ results: [] }));
    const none = { ...film, name: 'Inconnu (2002)' };
    expect(await enrich(none)).toBe(null); expect(await enrich(none)).toBe(null);
    expect(fetch).toHaveBeenCalledTimes(1);
  });
  it('introuvable : cherché de nouveau après 3 jours', async () => {
    globalThis.fetch = vi.fn(async () => rep({ results: [] }));
    await enrich(film);
    const t = Date.now(); const spy = vi.spyOn(Date, 'now').mockReturnValue(t + 4 * 864e5);
    globalThis.fetch = vi.fn(async () => rep(found));
    expect((await enrich(film)).id).toBe(9);
    spy.mockRestore();
  });
  it('ancien cache repris, sans ses « introuvables »', () => {
    const l = fromOld({ a: null, b: { id: 2 } });
    expect(l.length).toBe(1); expect(l[0][0]).toBe('b'); expect(l[0][1].id).toBe(2);
  });
});

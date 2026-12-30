import { describe, it, expect } from 'vitest';

globalThis.addEventListener = globalThis.addEventListener || (() => {});
globalThis.document = globalThis.document || { addEventListener() {}, hidden: false };
globalThis.localStorage = globalThis.localStorage || { getItem: () => null, setItem() {}, removeItem() {} };
const { lastSeasonYear, yearSpan } = await import('../src/tmdb.js');

describe('années des séries', () => {
  const s = (season_number, air_date) => ({ season_number, air_date });
  it('dernière saison sortie, sans les spéciaux ni les saisons annoncées', () => {
    expect(lastSeasonYear({ seasons: [s(0, '2026-01-01'), s(1, '1997-08-13'), s(27, '2025-07-23'), s(28, '2027-05-01'), s(29, null)] }, '2026-12-30')).toBe('2025');
    expect(lastSeasonYear({})).toBe('');
  });
  it('une seule année si la fin est identique ou inconnue', () => {
    expect(yearSpan('1997', '2025')).toBe('1997 – 2025');
    expect(yearSpan('2024', '2024')).toBe('2024');
    expect(yearSpan('2024', '')).toBe('2024');
    expect(yearSpan('', '2024')).toBe('');
  });
});

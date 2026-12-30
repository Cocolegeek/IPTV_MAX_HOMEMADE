import { test, expect } from 'vitest';
import { byDate } from '../src/tmdb.js';

test('filmographie : du plus récent au plus ancien, sans date à la fin, liste d’origine intacte', () => {
  const l = [{ t: 'a', date: '1985-03-01' }, { t: 'b', date: '' }, { t: 'c', date: '2018-09-18' }, { t: 'd', date: '2018-02-01' }];
  expect(byDate(l).map((x) => x.t)).toEqual(['c', 'd', 'a', 'b']);
  expect(l[0].t).toBe('a');
});

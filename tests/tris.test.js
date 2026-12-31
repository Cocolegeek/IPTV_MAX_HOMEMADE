import { test, expect } from 'vitest';
import { sortItems, yearNum } from '../src/sorts.js';
const L = [
  { name: 'A (1995)', rating: 7, added: 1 }, { name: 'Sans année', rating: 0, added: 5 },
  { name: 'B (2020)', rating: 9, added: 3 }, { name: 'C', year: '2010', rating: 4, added: 2 },
];
const ids = (k) => sortItems(L, k).map((x) => x.name[0]).join('');
test('tris : inconnus toujours à la fin', () => {
  expect(ids('new')).toBe('BCAS'); expect(ids('old')).toBe('ACBS');
  expect(ids('best')).toBe('BACS'); expect(ids('worst')).toBe('CABS');
  expect(ids('added')).toBe('SBCA'); expect(sortItems(L, '')).toBe(L);
});
test('année : pas celle du titre', () => {
  expect(yearNum({ name: 'Blade Runner 2049' })).toBe(0);
  expect(yearNum({ name: 'Blade Runner 2049 (2017)' })).toBe(2017);
  expect(yearNum({ name: '2012' })).toBe(0);
  expect(yearNum({ name: '2012 (2009)' })).toBe(2009);
});

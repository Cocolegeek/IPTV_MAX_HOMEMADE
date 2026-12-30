import { describe, it, expect } from 'vitest';
import { cleanTitle } from '../src/tmdb.js';
describe('cleanTitle : titres de films et de séries', () => {
  it.each([
    ['Heat (VOST FR) FHD 1995', 'Heat', '1995'],
    ['FR - Heat (2020)', 'Heat', '2020'],
    ['|FR| Le Roi Lion', 'Le Roi Lion', ''],
    ['Dune (VF) 4K', 'Dune', ''],
    ['Avatar VOSTFR 2160p', 'Avatar', ''],
    ['Joker [MULTI-SUB] HDR', 'Joker', ''],
    ['Oppenheimer (2023) MULTI 4K HDR', 'Oppenheimer', '2023'],
    ['Titanic 1997 TRUEFRENCH BluRay x265', 'Titanic', '1997'],
    ['Les Misérables (VOST FR)', 'Les Misérables', ''],
    ['Matrix.Reloaded.2003.1080p.WEB-DL', 'Matrix Reloaded', '2003'],
    ['Spider-Man: No Way Home (VFF)', 'Spider-Man: No Way Home', ''],
    ['Mulan [VOSTFR]', 'Mulan', ''],
    ['Inception HD 2010', 'Inception', '2010'],
    ['Taxi 2 (VF)', 'Taxi 2', ''],
    ['The Boys (MULTI) FHD', 'The Boys', ''],
    // vrais titres à ne pas abîmer
    ['Home Sweet Home', 'Home Sweet Home', ''],
    ['Le Monde de Nemo', 'Le Monde de Nemo', ''],
    ['Fast & Furious 9', 'Fast & Furious 9', ''],
    ['Vol 93', 'Vol 93', ''],
    ['Blade Runner 2049', 'Blade Runner', '2049'],
    ['1917', '1917', ''],
    ['Rocky IV', 'Rocky IV', ''],
  ])('%s', (raw, title, year) => expect(cleanTitle(raw)).toEqual({ title, year }));
});

import { langOf, untag } from '../src/tags.js';
describe('langOf', () => {
  it.each([['(VOST FR) - S01E01 - Pilote', 'VOSTFR'], ['[VF] S1E4 Les clés', 'VF'], ['Phony (MULTI) FHD - S01E02', 'Multi'], ['VF - S02E10 - Final', 'VF'], ['Pilote', ''], ['Le monde en VO', '']])('%s', (t, l) => expect(langOf(t)).toBe(l));
  it('untag garde un vrai titre', () => expect(untag('Mon HD préféré')).toBe('Mon HD préféré'));
});

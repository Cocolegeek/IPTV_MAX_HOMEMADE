import { describe, it, expect } from 'vitest';
import { epName } from '../src/format.js';
const S = 'Phony';
describe('epName', () => {
  it.each([
    ['(VOST FR) - S01E01 - Pilote', 'Pilote'],
    ['(VOST FR) - S01E03 - Situation de coucou inversée', 'Situation de coucou inversée'],
    ['Phony (MULTI) FHD - S01E02 - Le départ', 'Le départ'],
    ['Phony - S01E02 - Le départ', 'Le départ'],
    ['[VF] S1E4 Les clés', 'Les clés'],
    ['1x01 - Pilote', 'Pilote'],
    ['VF - S02E10 - Final 4K', 'Final'],
    ['Pilote', 'Pilote'],
    ['Pilote (VF)', 'Pilote'],
    ['Épisode 3 - Les retrouvailles', 'Les retrouvailles'],
    ['Phonyx rises', 'Phonyx rises'],
    ['Le monde en VO', 'Le monde en'],
    ['Vol 4K', 'Vol'],
    ['Hello (HD) 1080p', 'Hello'],
    ['Home Sweet Home', 'Home Sweet Home'],
    ['E05', 'Épisode 7'],
    ['(VOST FR) - S01E07', 'Épisode 7'],
    ['', 'Épisode 7'],
  ])('%s', (t, out) => expect(epName(t, S, 7)).toBe(out));
});

import { describe, it, expect } from 'vitest';
import { liftInk } from '../src/ink.js';

// Dessin en lettres : « . » transparent, « N » noir, « B » blanc, « R » rouge.
const COL = { N: [0, 0, 0, 255], B: [255, 255, 255, 255], R: [230, 0, 40, 255] };
const pic = (rows) => { const d = new Uint8ClampedArray(rows.length * rows[0].length * 4); rows.join('').split('').forEach((c, i) => d.set(COL[c] || [0, 0, 0, 0], 4 * i)); return d; };
const at = (d, w, x, y) => [...d.slice(4 * (y * w + x), 4 * (y * w + x) + 3)];

describe('logos sombres', () => {
  it('passe en blanc l’encre noire posée sur la transparence, garde la couleur', () => {
    const rows = ['......', '.R.NN.', '...NN.', '......'], d = pic(rows);
    expect(liftInk(d, 6, 4)).toBe(true);
    expect(at(d, 6, 3, 1)).toEqual([244, 245, 248]);
    expect(at(d, 6, 1, 1)).toEqual([230, 0, 40]);
  });
  it('ne touche pas un cartouche noir à lettres blanches', () => {
    const rows = ['.........', '.NNNNNNN.', '.NBNBNBN.', '.NBNBNBN.', '.NNNNNNN.', '.........'], d = pic(rows);
    expect(liftInk(d, 9, 6)).toBe(false);
  });
  it('ne touche pas une image pleine', () => {
    expect(liftInk(pic(['BBBB', 'BNNB', 'BBBB']), 4, 3)).toBe(false);
  });
});

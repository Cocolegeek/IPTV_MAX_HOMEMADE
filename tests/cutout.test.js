import { expect, it } from 'vitest';
import { climbFor } from '../src/cutout.js';
const cam = (x) => [{ left: x - 15, right: x + 15, top: 15, bottom: 45 }];
it('boutons du haut : tout en haut, ou sous la caméra si elle est de leur côté', () => {
  expect(climbFor(76, 227, null)).toBe(62); // découpe inconnue
  expect(climbFor(76, 227, cam(195))).toBe(62); // caméra au milieu
  expect(climbFor(76, 227, cam(30))).toBe(62); // à gauche
  expect(climbFor(76, 227, cam(350))).toBe(27); // à droite : juste dessous
  expect(climbFor(48, 227, [{ left: 90, right: 300, top: 0, bottom: 34 }])).toBe(10); // encoche large
  expect(climbFor(14, 227, null)).toBe(9); // ni encoche ni barre
  expect(climbFor(76, 227, [{ left: 180, right: 210, top: 820, bottom: 844 }])).toBe(62); // découpe du bas
});

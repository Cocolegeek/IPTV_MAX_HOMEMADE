import { describe, it, expect, vi } from 'vitest';
vi.mock('../src/playback.js', () => ({ vodUrl: () => '', dlLocal: () => '' }));
vi.mock('../src/native.js', () => ({ hasAhead: false }));
vi.mock('../src/downloads.js', () => ({ downloading: () => false }));
import { spare } from '../src/ahead.js';

describe('chargement du début : place sur l’abonnement', () => {
  it('une seule connexion : jamais', () => { expect(spare({ max: 1, on: 0 })).toBe(false); });
  it('garde une connexion pour la lecture', () => { expect(spare({ max: 2, on: 0 })).toBe(true); expect(spare({ max: 2, on: 1 })).toBe(false); });
  it('sans limite annoncée : oui', () => { expect(spare({ max: 0, on: 3 })).toBe(true); });
  it('serveur muet : non', () => { expect(spare(null)).toBe(false); });
});

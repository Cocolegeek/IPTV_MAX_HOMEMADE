// @vitest-environment jsdom
import { describe, it, expect, beforeEach } from 'vitest';
import { profiles, addProfile, moveProfile, tintOf } from '../src/profiles.js';
import { kv } from '../src/store.js';

const names = () => profiles().map((p) => p.name).join(' ');
describe('ordre des profils', () => {
  beforeEach(() => localStorage.clear());
  it('déplace un profil sans changer la couleur des autres', () => {
    ['A', 'B', 'C'].forEach((n) => addProfile(n)); // « Moi » d'abord
    const id = (n) => profiles().filter((p) => p.name === n)[0].id, was = profiles().map((p) => p.name + tintOf(p)).sort();
    expect(moveProfile(id('C'), id('Moi'))).toBe(true); expect(names()).toBe('C Moi A B');
    expect(moveProfile(id('C'), null)).toBe(true); expect(names()).toBe('Moi A B C');
    expect(moveProfile(id('C'), null)).toBe(false);
    expect(profiles().map((p) => p.name + tintOf(p)).sort()).toEqual(was);
  });
  it('ne date que le profil déplacé, et son rang suffit à retrouver l’ordre ailleurs', () => {
    kv.set('profiles', ['a', 'b', 'c', 'd'].map((n, i) => ({ id: n, name: n, c: i, o: 100 + i, at: 5 })));
    moveProfile('d', 'b'); moveProfile('c', 'd'); moveProfile('a', null);
    expect(names()).toBe('c d b a');
    expect(profiles().slice().sort((x, y) => x.o - y.o).map((p) => p.name).join(' ')).toBe('c d b a');
    expect(profiles().filter((p) => p.at === 5).map((p) => p.name)).toEqual(['b']);
  });
});

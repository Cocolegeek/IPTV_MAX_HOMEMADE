import { describe, it, expect } from 'vitest';
import { createRequire } from 'node:module';
const { mpvKey } = createRequire(import.meta.url)('../desktop/keys.js');

describe('touches transmises au lecteur intégré', () => {
  const k = (key, o = {}) => mpvKey({ key, code: '', ...o });
  it('noms de mpv', () => { expect([k('ArrowLeft'), k(' '), k('Escape'), k('PageDown'), k('f'), k('#')]).toEqual(['LEFT', 'SPACE', 'ESC', 'PGDWN', 'f', 'SHARP']); });
  it('majuscule : dans le caractère, ou dite pour une flèche', () => { expect(k('Z', { shift: true })).toBe('Z'); expect(k('ArrowRight', { shift: true })).toBe('Shift+RIGHT'); });
  it('pavé numérique', () => { expect(k('5', { code: 'Numpad5' })).toBe('KP5'); expect(k('Enter', { code: 'NumpadEnter' })).toBe('KP_ENTER'); expect(k('ArrowLeft', { code: 'Numpad4' })).toBe('LEFT'); });
  it('modificateur seul ou touche du système : rien', () => { expect(k('Shift', { shift: true })).toBe(''); expect(k('d', { meta: true })).toBe(''); });
});

// Nettoyage du catalogue : titres sans étiquettes, une seule affiche par œuvre, chaînes réunies.
import { describe, it, expect } from 'vitest';
import { parseName, groupMovies, groupSeries, groupLive, pickVariant, liveCat } from '../src/quality.js';
import { keysOf, keyIn } from '../src/library.js';

let id = 0;
const mk = (type) => (name, tid) => ({ type, id: ++id, name, catName: 'Cat', added: id, ext: 'mkv', ...(tid ? { tid } : {}) });
const movie = mk('movie'), serie = mk('series'), live = mk('live');
const names = (l) => l.map((x) => x.name);

describe('titres', () => {
  it('sépare le titre des étiquettes', () => {
    expect(parseName('Dune : Deuxième partie (4K) HDR 2024')).toMatchObject({ title: 'Dune : Deuxième partie', year: '2024', res: 4, hdr: 'HDR' });
    expect(parseName('Heat (VOST FR) FHD 1995')).toMatchObject({ title: 'Heat', year: '1995', lang: 'VOSTFR' });
    expect(parseName('1917 (2019)')).toMatchObject({ title: '1917', year: '2019' });
    expect(parseName('Le.Film.2020.1080p')).toMatchObject({ title: 'Le Film', year: '2020' });
    expect(parseName('Doctor Who 2024 (MULTI) FHD', true).title).toBe('Doctor Who 2024');
  });
});

describe('films', () => {
  it('réunit les versions d’un même film, même sous son titre original', () => {
    const [f, ...rest] = groupMovies([movie('Le Parrain (MULTI) FHD 1972', 238), movie('The Godfather (MULTI) FHD 1972', 238), movie('Le Parrain (1972) [DOLBY VISION]', 238)]);
    expect(rest).toEqual([]);
    expect(f.name).toBe('Le Parrain (1972)');
    expect(f.alt).toEqual(['The Godfather']);
    expect(f.vars.map((v) => v.label)).toEqual(['4K Dolby Vision', 'Full HD · Multi', 'Full HD · Multi 2']);
    expect(pickVariant(f, 1080).label).toBe('Full HD · Multi');
  });
  it('ne choisit jamais la 3D d’office', () => {
    const [f] = groupMovies([movie('Avatar (3D) MULTI 2009', 19995), movie('Avatar (4K) HDR 2009', 19995)]);
    expect(f.vars).toHaveLength(2);
    expect(pickVariant(f, 1080).label).toBe('4K HDR');
    expect(pickVariant(f, 0).label).toBe('4K HDR');
    const threeD = f.vars.filter((v) => v.d3)[0];
    expect(pickVariant(f, 1080, threeD.id).id).toBe(threeD.id);
  });
  it('garde séparés les parties, les suites et les titres différents', () => {
    expect(groupMovies([movie('Oradour part 1 (2026)', 1), movie('Oradour part 2 (2026)', 1)])).toHaveLength(2);
    expect(groupMovies([movie('Chicken Run (2000)', 2), movie('Chicken Run : La menace nuggets (2023)', 2)])).toHaveLength(2);
    expect(groupMovies([movie('أكسيدون (2024)'), movie('الحريفة (2024)')])).toHaveLength(2);
    expect(groupMovies([movie('Heat (1995)', 3), movie('Heat (1986)', 4)])).toHaveLength(2);
  });
  it('ne réunit rien de plus en repassant sur un catalogue déjà réuni', () => {
    const once = groupMovies([movie('Tenet (4K) HDR 2020', 5), movie('Tenet (VOST FR) FHD 2020', 5), movie('Gladiator (2000)', 6)]);
    const twice = groupMovies(once);
    expect(names(twice)).toEqual(names(once));
    expect(twice[0].vars.map((v) => v.id)).toEqual(once[0].vars.map((v) => v.id));
  });
});

describe('séries', () => {
  it('réunit les versions et préfère le Full HD multi', () => {
    const [s, ...rest] = groupSeries([serie('Game of Thrones (4K) HDR', 1399), serie('Game of Thrones (MULTI) FHD', 1399), serie('Game of Thrones (FR) SD', 1399)]);
    expect(rest).toEqual([]);
    expect(s.name).toBe('Game of Thrones');
    expect(s.vars.map((v) => v.label)).toEqual(['Full HD · Multi', '4K HDR', 'SD · VF']);
  });
  it('ne réunit pas des saisons différentes rangées sous le même numéro', () => {
    expect(groupSeries([serie('Koh-Lanta Fidji', 7), serie('Koh-Lanta Cambodge', 7)])).toHaveLength(2);
  });
});

describe('chaînes', () => {
  it('réunit les variantes annoncées par une mention', () => {
    const l = groupLive([live('|FR| CANAL+ FHD (DOUBLE AUDIO)'), live('|FR| CANAL+ 4K HDR UHD (Résolution Exclusive)'), live('|FR| CANAL+ FHD++ (Trés haute résolution)')]);
    expect(l).toHaveLength(1);
    expect(l[0].name).toBe('|FR| CANAL+');
    expect(l[0].vars.map((v) => v.label)).toEqual(['4K HDR', 'Full HD · multi-audio', 'Full HD ++']);
  });
  it('retire les intertitres, réunit les deux écritures d’une région, garde le pays visible', () => {
    const l = groupLive([
      live('▀▄ FR ▀▄ CINEMA ▄▀'), live('------▼|FR|-SPORTS-|FR|▼------'),
      live('|FR| FRANCE 3 NORD PDC HD'), live('|FR| FRANCE 3 NORD PAS-DE-CALAIS FHD'),
      live('|FR| CARTOON NETWORK FHD'), live('|ZA| CARTOON NETWORK FHD'),
      live('|FR| EVENT 1'), live('|UK| EVENT 1'),
    ]);
    expect(l).toHaveLength(4);
    expect(l[1].vars.map((v) => v.label)).toEqual(['Full HD', 'Full HD · ZA']);
  });
  it('une seule catégorie pour toutes les qualités', () => {
    expect(liveCat('FR TV SD')).toBe('FR TV');
    expect(liveCat('FR TV FULL HD|4K')).toBe('FR TV');
  });
});

describe('favoris et reprise d’un titre réuni', () => {
  it('retrouve ce qui était rangé sous une version', () => {
    const [f] = groupMovies([movie('Tenet (4K) HDR 2020', 5), movie('Tenet (VOST FR) FHD 2020', 5)]);
    const [own, other] = keysOf(f);
    expect(own).toBe('movie' + f.id);
    expect(keyIn({ [other]: { at: 2 } }, f)).toBe(other);
    expect(keyIn({ [own]: { at: 1 }, [other]: { at: 2 } }, f)).toBe(other);
    expect(keyIn({}, f)).toBe(own);
  });
});

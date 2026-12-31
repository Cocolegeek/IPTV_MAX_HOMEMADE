// Liste des chaînes : les françaises classiques en tête, sous leur nom d'antenne, chacune une seule fois.
import { describe, it, expect } from 'vitest';
import { groupLive } from '../src/quality.js';
import { capLive, landOf, liveRank } from '../src/channels.js';

const ch = (name, catName = 'FR TV (France)') => ({ type: 'live', id: name, name, catName });
const flat = (l) => groupLive(l).map((x, i) => ({ x, i })).sort((a, b) => liveRank(a.x) - liveRank(b.x) || a.i - b.i).map((e) => capLive(e.x, ''));

describe('liste des chaînes', () => {
  it('classe les classiques avant le reste, puis les régionales, puis les étrangères', () => {
    expect(flat([ch('|DE| ARD HD', 'ALLEMANDES'), ch('|FR| FRANCE 3 ALSACE HD'), ch('|FR| KTO HD'), ch('|FR| LA CHAINE L\'EQUIPE FHD', 'FR SPORTS'), ch('|FR| FRANCE INFO HD'), ch('|FR| CANAL+ FHD'), ch('|FR| M6 HD'), ch('|FR| TF1 FHD'), ch('|FR| FRANCE 2 HD')]))
      .toEqual(['TF1', 'France 2', 'Canal+', 'M6', 'franceinfo', 'L\'Équipe', 'KTO', 'France 3 Alsace', 'Ard']);
  });
  it('réunit les qualités et les écritures d\'une même chaîne', () => {
    expect(flat([ch('|FR| TF1 FHD'), ch('|FR| TF1 HD'), ch('|FR| TF1 4K'), ch('|FR| SEASON SD'), ch('|FR| SEASONS HD'), ch('|FR| DISCOVERY INVESTIGATIONS SD'), ch('|FR| DISCOVERY INVESTIGATION HD')])).toEqual(['TF1', 'Discovery Investigation', 'Seasons']);
  });
  it('donne le pays des chaînes étrangères', () => {
    expect(landOf(ch('|ES| DAZN 1'))).toBe('Espagne');
    expect(landOf(ch('|FR| TF1'))).toBe('');
  });
});

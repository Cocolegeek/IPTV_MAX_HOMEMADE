import { describe, it, expect, beforeEach } from 'vitest';
import { parseInfo } from '../src/matchinfo.js';
import { toggleTeam, isFav, favSports, parseTeams } from '../src/teams.js';

const T = (en) => ({ en, n: en, s: en, logo: '', c: '#112233' });
describe('fiche d’un match', () => {
  const j = {
    header: { competitions: [{ id: '9', competitors: [{ homeAway: 'home', id: '1' }, { homeAway: 'away', id: '2' }] }] },
    gameInfo: { venue: { fullName: 'Orange Vélodrome', address: { city: 'Marseille' } } },
    boxscore: { teams: [{ homeAway: 'away', statistics: [{ name: 'possessionPct', displayValue: '41.6' }] }, { homeAway: 'home', statistics: [{ name: 'possessionPct', displayValue: '58.4' }] }] },
    keyEvents: [{ scoringPlay: true, team: { id: '2' }, type: { text: 'Goal' }, clock: { displayValue: "7'" }, participants: [{ athlete: { displayName: 'A' } }] }, { scoringPlay: true, team: { id: '2' }, type: { text: 'Penalty - Scored' }, clock: { displayValue: "45'+2'" }, participants: [{ athlete: { displayName: 'A' } }] }],
    lastFiveGames: [{ team: { id: '2' }, events: [{ gameDate: '2026-12-20', gameResult: 'L' }, { gameDate: '2026-12-10', gameResult: 'W' }] }, { team: { id: '1' }, events: [{ gameDate: '2026-12-10', gameResult: 'D' }] }],
    seasonseries: [{ type: 'head-to-head', events: [{ id: '9', status: 'post', date: '2026-12-29', competitors: [] }, { id: '5', status: 'post', date: '2026-05-01', competitors: [{ homeAway: 'home', score: '3', team: { id: '2' } }, { homeAway: 'away', score: '1', team: { id: '1' } }] }] }],
  };
  it('remet tout dans l’ordre domicile puis extérieur', () => {
    const v = parseInfo(j, 'foot', 'in');
    expect(v.rows[0]).toEqual(['Possession', '58%', '42%']); expect(v.goals).toEqual([[], ['A 7’, 45’+2’ (pen.)']]); expect(v.form).toEqual([['N'], ['V', 'D']]);
    expect([v.last.a, v.last.b]).toEqual(['1', '3']); expect(v.place).toBe('Orange Vélodrome, Marseille');
  });
  it('avant le match : ni statistiques ni buteurs ; réponse vide : rien', () => { const v = parseInfo(j, 'foot', 'pre'); expect([v.rows.length, v.goals]).toEqual([0, null]); expect(parseInfo({}, 'foot', 'pre')).toBe(null); });
});
describe('équipes favorites', () => {
  beforeEach(() => localStorage.clear());
  it('suivre puis retirer ; le sport compte ; Bordeaux et Bordeaux Begles sont la même équipe', () => {
    expect(toggleTeam('rugby', T('Bordeaux Begles'))).toBe(true);
    expect(isFav({ sport: 'rugby', home: T('Bordeaux'), away: T('Pau') })).toBe(true); expect(isFav({ sport: 'foot', home: T('Bordeaux'), away: T('Pau') })).toBe(false);
    expect(favSports()).toEqual(['rugby']); expect(toggleTeam('rugby', T('Bordeaux'))).toBe(false); expect(favSports()).toEqual([]);
  });
  it('liste d’un championnat : noms français, France en tête', () => expect(parseTeams({ sports: [{ leagues: [{ teams: [{ team: { displayName: 'Germany' } }, { team: { displayName: 'France', logos: [{ href: 'x.png' }] } }] }] }] }).map((x) => x.n + x.logo)).toEqual(['Francex.png', 'Allemagne']));
});

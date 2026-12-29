import { describe, it, expect, beforeEach } from 'vitest';
import { parseEvents, channelIndex, linkMatch, teamKeys, otherLives, nick, tennisTies, isBig } from '../src/sportdata.js';
import { extract } from '../tools/sportepg/build.mjs';
import { tvProgs } from '../src/tvguide.js';

const T = Date.parse('2026-12-29T19:30Z');
const team = (n, homeAway, score) => ({ homeAway, score, team: { displayName: n, shortDisplayName: n, color: '0606fa' } });
const ev = (id, home, away, date, note, extra = {}) => ({ id, date, status: { type: { state: 'pre', name: 'STATUS_SCHEDULED' }, ...extra.status }, competitions: [{ altGameNote: note, competitors: [team(home, 'home', '0'), team(away, 'away', '0')], ...extra.c }] });
const ch = (...n) => n.map((name, i) => ({ type: 'live', id: i + 1, name }));
const ix = channelIndex(ch('|FR| CANAL+ LIVE 2 HD', '|UK| SKY SPORTS MAIN EVENT HD', '|US| NBA LEAGUE PASS 13 HD INDIANA PACERS [ Match Time Only ]', '|US| NBA LEAGUE PASS 21 HD OKLAHOMA CITY THUNDER [ Match Time Only ]', '|USA| NBA TV FHD', '|FR| BEIN SPORTS 1 HD', '|LIGUE 1+| MATCH 1 HD  (MULTI AUDIO StadiumFX)', '|FR| DAZN LALIGA 1 HD (LIVE MATCH ONLY)'));
const at = (base) => ix.find((e) => e.base === base);
const prog = (base, title, from, len = 120, desc = '') => ({ ch: at(base), title, desc, s: T + from * 60e3, e: T + (from + len) * 60e3 });
const foot = (...a) => parseEvents('foot', {}, { events: a });
const nba = (...a) => parseEvents('nba', { comp: 'NBA' }, { events: a });
const names = (l) => l.map((x) => x.item.name);

describe('matchs reliés aux chaînes', () => {
  let spurs;
  beforeEach(() => { [spurs] = foot(ev('1', 'Tottenham Hotspur', 'Brighton & Hove Albion', '2026-12-29T19:30Z', 'English Premier League')); });
  it('range les chaînes par pays, sans la qualité', () => { expect(at('canal live 2').cc).toBe('FR'); expect(at('nba tv').cc).toBe('US'); expect(at('match 1').cc).toBe('FR'); });
  it('trouve la chaîne annoncée par le guide, la française d’abord', () => {
    const l = linkMatch(spurs, [spurs], ix, [prog('sky sports main event', 'LIVE: PL: Spurs v Brighton', -30, 150), prog('canal live 2', 'Tottenham / Brighton & Hove Albion', -6)]);
    expect(names(l)).toEqual(['|FR| CANAL+ LIVE 2 HD', '|UK| SKY SPORTS MAIN EVENT HD']); expect(l[0].sure).toBe(true);
  });
  it('ignore une rediffusion à une autre heure et une autre affiche', () => {
    expect(linkMatch(spurs, [spurs], ix, [prog('canal live 2', 'Tottenham / Brighton & Hove Albion', 600), prog('canal live 2', 'Tottenham / Arsenal', -5)]).filter((x) => x.why !== 'droits')).toEqual([]);
  });
  it('relie la NBA à League Pass et au diffuseur américain', () => {
    const [m] = nba(ev('2', 'Indiana Pacers', 'LA Clippers', '2026-12-30T00:00Z', '', { c: { geoBroadcasts: [{ market: { type: 'National' }, media: { shortName: 'NBA TV' } }] } }));
    const l = linkMatch(m, [m], ix, []);
    expect(names(l)[0]).toContain('INDIANA PACERS'); expect(names(l)[1]).toContain('NBA TV'); expect(l.every((x) => x.sure)).toBe(true);
  });
  it('« NBA » sans affiche n’est sûr que s’il n’y a qu’un match à cette heure', () => {
    const a = nba(ev('3', 'Dallas Mavericks', 'Miami Heat', '2026-12-29T19:30Z')), b = nba(ev('4', 'Utah Jazz', 'Boston Celtics', '2026-12-29T19:30Z')), p = [prog('bein sports 1', 'Basket-ball : NBA', 5)];
    expect(linkMatch(a[0], a, ix, p)[0].sure).toBe(true); expect(linkMatch(a[0], a.concat(b), ix, p)[0].sure).toBe(false);
  });
  it('Ligue 1 et Liga : chaînes du détenteur des droits, jamais sûres', () => {
    const [m] = foot(ev('5', 'AS Monaco', 'Nice', '2027-01-02T20:00Z', 'French Ligue 1')), [e] = foot(ev('6', 'Real Madrid', 'Getafe', '2027-01-02T20:00Z', 'Spanish LALIGA'));
    expect(m.comp).toBe('Ligue 1'); expect(names(linkMatch(m, [m], ix, []))).toEqual(['|LIGUE 1+| MATCH 1 HD  (MULTI AUDIO StadiumFX)']); expect(linkMatch(e, [e], ix, [])[0].sure).toBe(false);
  });
  it('Ligue des champions sans affiche au guide : Canal+ à confirmer, le match reste visible', () => {
    const [m] = foot(ev('30', 'Lens', 'Manchester City', '2027-01-20T20:00Z', 'UEFA Champions League')), l = linkMatch(m, [m], ix, []);
    expect(m.comp).toBe('Ligue des champions'); expect(names(l)).toContain('|FR| CANAL+ LIVE 2 HD'); expect(l[0].sure).toBe(false); expect(l[0].label).toBe('Canal+');
  });
  it('distingue les clubs d’une même ville', () => {
    expect(teamKeys('Manchester City')).toContain('man city'); expect(teamKeys('Real Madrid')).not.toContain('real'); expect(nick('Portland Trail Blazers')).toBe('trail blazers');
    const [m] = foot(ev('7', 'Everton', 'Manchester City', '2026-12-29T19:30Z', 'English Premier League'));
    expect(linkMatch(m, [m], ix, [prog('canal live 2', 'Hull City / Leeds', -5)]).filter((x) => x.why !== 'droits')).toEqual([]);
  });
  it('traduit les pays, donne la minute de jeu et écarte les matchs annulés', () => {
    const l = foot(ev('8', 'Germany', 'Ivory Coast', '2026-12-29T19:30Z', 'FIFA World Cup, Groupe E', { status: { displayClock: "45'+2'", type: { state: 'in', name: 'STATUS_FIRST_HALF' } } }), ev('9', 'A', 'B', '2026-12-29T19:30Z', 'x', { status: { type: { state: 'post', name: 'STATUS_CANCELED' } } }));
    expect(l.length).toBe(1); expect(l[0].home.n).toBe('Allemagne'); expect(l[0].clock).toBe('45+2’'); expect(l[0].comp).toBe('Coupe du monde');
  });
  it('montre tout match de la France, même amical, avec TF1 ou M6 à confirmer', () => {
    const [m] = foot(ev('40', 'France', 'Iceland', '2027-03-26T20:45Z', 'International Friendly'));
    expect(isBig(m)).toBe(true); expect(m.own.label).toBe('TF1 / M6');
  });
  it('ne confond ni les sports, ni les équipes féminines ou jeunes, ni les émissions', () => {
    const [psg] = foot(ev('20', 'Paris Saint-Germain', 'Toulouse', '2026-12-29T19:30Z', 'French Ligue 1')), [ars] = foot(ev('21', 'Arsenal', 'Chelsea', '2026-12-29T19:30Z', 'English Premier League')), [knk] = nba(ev('22', 'New York Knicks', 'Boston Celtics', '2026-12-29T19:30Z')), [wre] = foot(ev('23', 'Wrexham', 'Blackburn Rovers', '2026-12-29T19:30Z', 'English Championship'));
    const none = (m, title, desc) => expect(linkMatch(m, [m], ix, [prog('canal live 2', title, -5, 120, desc)]).filter((x) => x.why === 'guide' || x.why === 'compet')).toEqual([]);
    none(psg, 'Stade Français Paris / Toulouse'); none(psg, 'Rugby : Paris / Toulouse'); none(ars, 'WSL: Arsenal Women v Chelsea Women'); none(ars, 'PL2: Chelsea U21 v Arsenal U21'); none(ars, 'Gillette Soccer Special', 'Arsenal v Chelsea');
    none(knk, 'NHL: Rangers @ Bruins', 'New York face Boston'); none(knk, 'NBA Playback'); none(knk, 'Live: NBA G League Basketball'); none(wre, 'Live: World Darts Championship'); none(wre, 'ONE Championship'); none(wre, 'Live: 2027 IIHF World Junior Championship');
  });
  it('un programme qui vaut pour plusieurs matchs n’est jamais sûr', () => {
    const l = foot(ev('24', 'Clermont Foot', 'Pau', '2026-12-29T19:30Z', 'French Ligue 2'), ev('25', 'Dijon', 'Nantes', '2026-12-29T19:30Z', 'French Ligue 2')), p = [prog('bein sports 1', 'Football : Ligue 2', -5, 120, 'Clermont / Pau, Dijon / Nantes')];
    expect(linkMatch(l[0], l, ix, p)[0].sure).toBe(false); expect(linkMatch(l[0], [l[0]], ix, p)[0].sure).toBe(true);
  });
  it('reconnaît les clubs étrangers écrits en français', () => {
    const [m] = foot(ev('26', 'Real Madrid', 'Barcelona', '2026-12-29T19:30Z', 'Spanish LALIGA')), [z] = foot(ev('27', 'Eibar', 'Leganes', '2026-12-29T19:30Z', 'Spanish LALIGA 2'));
    expect(linkMatch(m, [m], ix, [prog('canal live 2', 'Real Madrid / FC Barcelone', -5)])[0].sure).toBe(true); expect(z.comp).not.toBe('Liga');
  });
  it('garde les autres directs du guide, sans doublon ni match déjà affiché', () => {
    const l = otherLives([spurs], [prog('canal live 2', 'LIVE: Championnats du monde de fléchettes 2027', 0), prog('bein sports 1', 'LIVE: Championnats du monde de fléchettes 2027', 0), prog('sky sports main event', 'LIVE: PL: Spurs v Brighton', -30, 150), prog('canal live 2', 'LIVE: Le JT', 0)], T);
    expect(l.map((x) => x.name)).toEqual(['Championnats du monde de fléchettes 2027']);
  });
  it('tennis : rencontre annoncée par le guide, chaîne sûre, chaîne française à confirmer', () => {
    const l = tennisTies([prog('sky sports main event', 'LIVE: United Cup Tennis: FRA v GBR', 0, 180), prog('sky sports main event', 'LIVE: United Cup Tennis: FRA v GBR', 190, 60), prog('bein sports 1', 'Tennis : United Cup', 0, 300)], T);
    expect(l.length).toBe(1); expect(l[0].home.n).toBe('France'); expect(l[0].comp).toBe('United Cup'); expect(l[0].state).toBe('in');
    expect(linkMatch(l[0], l, ix, []).map((x) => x.sure)).toEqual([true, false]);
  });
  it('tennis : simples dont les joueurs sont connus, score par set', () => {
    const c = (a, b, n) => ({ id: n, date: '2026-12-29T19:30Z', status: { period: 2, type: { state: 'in', name: 'STATUS_IN_PROGRESS' } }, competitors: [{ homeAway: 'home', linescores: [{ value: 6 }, { value: 2 }], athlete: { displayName: a, shortName: a } }, { homeAway: 'away', linescores: [{ value: 4 }, { value: 3 }], athlete: { displayName: b, shortName: b } }] });
    const l = parseEvents('tennis', {}, { events: [{ name: 'Australian Open', groupings: [{ grouping: { displayName: "Men's Singles" }, competitions: [c('A. Fils', 'J. Sinner', '1'), c('TBD', 'TBD', '2')] }, { grouping: { displayName: "Men's Doubles" }, competitions: [c('X', 'Y', '3')] }] }] });
    expect(l.length).toBe(1); expect(l[0].comp).toBe('Open d’Australie'); expect(l[0].home.score).toBe('6 2'); expect(l[0].clock).toBe('Set 2');
  });
});

describe('guide libre XML TV Fr', () => {
  const xml = (ch, a, b, title, sub = '') => `<programme start="${a} +0100" stop="${b} +0100" channel="${ch}"><title lang="fr">${title}</title>${sub ? `<sub-title>${sub}</sub-title>` : ''}</programme>`;
  it('garde les affiches des chaînes sportives et les rattache au compte', () => {
    const p = extract(xml('CanalPlusLive2.fr', '20261229202500', '20261229223000', 'Tottenham / Brighton &amp; Hove', 'Premier League') + xml('Ligue1Plus2.fr', '20261229202500', '20261229223000', 'Ligue 1 | Brest / Marseille') + xml('Arte.fr', '20261229202500', '20261229223000', 'A / B') + xml('CanalPlusLive2.fr', '20261229230000', '20261229233000', 'Magazine'), T / 1000);
    expect(p.map((x) => x[0])).toEqual(['CanalPlusLive2', 'Ligue1Plus2']); expect(p[0][3]).toBe('Tottenham / Brighton & Hove · Premier League');
    const chans = channelIndex(ch('|FR| CANAL+ LIVE 2 HD', '|LIGUE 1+| MATCH 1 HD')), progs = tvProgs(p, new Map(chans.map((e) => [e.k, e])));
    expect(progs.map((x) => [x.ch.base, x.unsure])).toEqual([['canal live 2', false], ['match 1', true]]);
  });
});

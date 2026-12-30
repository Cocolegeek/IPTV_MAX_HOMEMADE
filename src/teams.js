// Équipes favorites : gardées avec le profil (`profiles.js`) et synchronisées avec le compte et le pseudo (`sync.js`), comme les favoris.
import { kv } from './store.js';
import { idbGet, idbSet } from './cache.js';
import { norm } from './search.js';
import { ESPN, side, SPORTS } from './sportdata.js';

export const teams = () => kv.get('teams', {});
// Même équipe, mêmes lettres : ESPN écrit « Bordeaux » ou « Bordeaux Begles » selon l'adresse.
export const teamKey = (sport, x) => sport + '|' + norm(x.en).replace(/ begles$/, '');
// Sportifs suivis (joueur de tennis, cycliste, nageur…) : rangés avec les équipes, `a` les distingue.
export const athletes = (t = teams()) => Object.values(t).filter((x) => x.a);
const toks = (s) => norm(s).split(' ').filter(Boolean);
/** « Moise Kouame » et « Moïse Kouamé » : mêmes mots, accents et ordre mis à part ; au moins deux mots. */
export const sameName = (a, b) => { const x = toks(a), y = toks(b), s = x.length <= y.length ? x : y, l = s === x ? y : x; return s.length >= 2 && s.every((w) => l.indexOf(w) >= 0); };
const tennisFan = (sport, x, t) => sport === 'tennis' && athletes(t).some((a) => a.sport === 'tennis' && sameName(a.en, x.en));
export const isTeam = (sport, x) => !!teams()[teamKey(sport, x)] || tennisFan(sport, x, teams());
/** Le match concerne-t-il une équipe ou un joueur favori ? */
export const isFav = (m, t = teams()) => !!(t[teamKey(m.sport, m.home)] || t[teamKey(m.sport, m.away)] || tennisFan(m.sport, m.home, t) || tennisFan(m.sport, m.away, t));
// Seuls les sports lus par l'API des matchs : un cycliste ou un nageur n'y a pas de rencontre, il se retrouve dans le guide.
export const favSports = () => Object.values(teams()).map((t) => t.sport).filter((s, i, a) => a.indexOf(s) === i && SPORTS.some((x) => x.id === s));
export const KINDS = [{ id: 'tennis', name: 'Tennis' }, { id: 'cyclisme', name: 'Cyclisme' }, { id: 'natation', name: 'Natation' }, { id: 'autre', name: 'Autre sport' }];
/** Ajoute un sportif ; rend sa clé, ou '' si le nom est trop court. */
export function addAthlete(name, kind) {
  const n = String(name || '').replace(/\s+/g, ' ').trim(); if (toks(n).length < 2) return '';
  const sport = kind === 'tennis' ? 'tennis' : 'autres', t = teams(), k = teamKey(sport, { en: n });
  t[k] = { at: Date.now(), sport, a: 1, kind, n, en: n, s: n, logo: '', c: '#3a4152' };
  kv.set('teams', t); document.dispatchEvent(new Event('teams')); return k;
}
/** Ajoute ou retire une équipe ; rend vrai si elle est maintenant favorite. */
export function toggleTeam(sport, x) {
  const t = teams(), k = teamKey(sport, x), on = !t[k];
  if (on) t[k] = { at: Date.now(), sport, n: x.n, en: x.en, s: x.s, logo: x.logo, c: x.c }; else delete t[k];
  kv.set('teams', t);
  document.dispatchEvent(new Event('teams'));
  return on;
}

// Listes proposées. Top 14 : lu dans la journée en cours, la liste d'ESPN n'est pas à jour.
export const LEAGUES = [
  { id: 'fra.1', name: 'Ligue 1', sport: 'foot', p: 'soccer/fra.1/teams' }, { id: 'fra.2', name: 'Ligue 2', sport: 'foot', p: 'soccer/fra.2/teams' }, { id: 'pays', name: 'Équipes nationales', sport: 'foot', p: 'soccer/fifa.world/teams' },
  { id: 'eng.1', name: 'Premier League', sport: 'foot', p: 'soccer/eng.1/teams' }, { id: 'esp.1', name: 'Liga', sport: 'foot', p: 'soccer/esp.1/teams' }, { id: 'ita.1', name: 'Serie A', sport: 'foot', p: 'soccer/ita.1/teams' }, { id: 'ger.1', name: 'Bundesliga', sport: 'foot', p: 'soccer/ger.1/teams' },
  { id: 'top14', name: 'Top 14', sport: 'rugby', p: 'rugby/270559/scoreboard' }, { id: 'six', name: 'Rugby : nations', sport: 'rugby', p: 'rugby/180659/teams' }, { id: 'nba', name: 'NBA', sport: 'nba', p: 'basketball/nba/teams' },
];
export function parseTeams(j, club) {
  const l = j.events ? [].concat(...j.events.map((e) => (((e.competitions || [])[0] || {}).competitors || []).map((c) => c.team))) : ((((j.sports || [])[0] || {}).leagues || [])[0] || {}).teams || [];
  const seen = {};
  // Un club de rugby reçoit parfois le drapeau d'un pays : mieux vaut ses initiales.
  return l.map((x) => { const t = x.team || x, r = side({ team: { ...t, logo: t.logo || ((t.logos || [])[0] || {}).href } }); if (club && /\/countries\//.test(r.logo)) r.logo = ''; delete r.score; return r; })
    .filter((x) => x.en && !seen[x.en] && (seen[x.en] = 1)).sort((a, b) => (b.en === 'France') - (a.en === 'France') || a.n.localeCompare(b.n, 'fr'));
}
const WEEK = 7 * 864e5;
export async function leagueTeams(lg) {
  const k = 'teams:' + lg.id, old = await idbGet(k);
  if (old && Date.now() - old.at < WEEK) return old.l;
  try {
    const r = await Promise.race([fetch(ESPN + lg.p), new Promise((_, no) => setTimeout(() => no(new Error('délai')), 9000))]);
    const l = r.ok ? parseTeams(await r.json(), lg.id === 'top14') : [];
    if (l.length) { idbSet(k, { at: Date.now(), l }); return l; }
  } catch { /* liste gardée, même ancienne */ }
  if (old) return old.l;
  throw new Error('équipes');
}

// Prochains matchs (TheSportsDB, clé gratuite publique « 123 ») : une rangée en tête de l'onglet TV quand le catalogue a des chaînes de sport.
// Par championnat : le prochain match donne la journée en cours, puis toute la journée est lue. Gardé 3 h sur l'appareil.
import { kv } from './store.js';
import { h, esc } from './dom.js';
import { rowHints } from './detailui.js';

const API = 'https://www.thesportsdb.com/api/v1/json/123/';
const LEAGUES = [4334, 4401, 4480, 4328, 4335, 4332, 4331, 4430];
export const get = async (u) => { const r = await Promise.race([fetch(API + u), new Promise((_, no) => setTimeout(no, 8000))]); if (!r.ok) throw new Error('http'); return r.json(); };
export const when = (e) => (e.strTimestamp ? new Date(e.strTimestamp + 'Z').getTime() : 0); // l'heure est donnée en UTC, sans « Z »

async function league(id) {
  const n = await get('eventsnextleague.php?id=' + id);
  const first = n.events && n.events[0];
  if (!first) return [];
  const r = first.intRound ? await get(`eventsround.php?id=${id}&r=${first.intRound}&s=${encodeURIComponent(first.strSeason)}`).catch(() => null) : null;
  return ((r && r.events) || [first]).filter((e) => e.strHomeTeam && e.strAwayTeam && when(e));
}
export async function nextMatches() {
  const c = kv.get('sport2', null);
  if (c && Date.now() - c.at < 3 * 3600e3) return c.list.filter((m) => m.t > Date.now() - 2 * 3600e3);
  const all = await Promise.all(LEAGUES.map((id) => league(id).catch(() => [])));
  const list = [].concat(...all).map((e) => ({ t: when(e), home: e.strHomeTeam, away: e.strAwayTeam, league: String(e.strLeague || '').replace(/^(French|English|Spanish|Italian|German|UEFA)\s+/, ''), img: e.strThumb || e.strPoster || '' }))
    .filter((m) => m.t > Date.now() - 2 * 3600e3).sort((a, b) => a.t - b.t).slice(0, 24);
  if (list.length) kv.set('sport2', { at: Date.now(), list });
  return list;
}
const DAY = ['dim.', 'lun.', 'mar.', 'mer.', 'jeu.', 'ven.', 'sam.'];
const hhmm = (d) => ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2);
const label = (t) => { const d = new Date(t), n = new Date(); const same = (a, b) => a.toDateString() === b.toDateString(); const tm = new Date(n.getTime() + 864e5);
  return (same(d, n) ? 'Aujourd’hui' : same(d, tm) ? 'Demain' : DAY[d.getDay()] + ' ' + d.getDate()) + ' · ' + hhmm(d); };

// Rangée « Prochains matchs » ; toucher un match cherche ses chaînes dans la recherche de l'onglet TV.
export function matchesRow(list, onPick) {
  const el = h(`<section class="row matches"><h2>Prochains matchs</h2><div class="row-scroll">${list.map((m, i) =>
    `<div class="mc" data-f data-i="${i}" role="button"><small>${esc(m.league)} · ${esc(label(m.t))}</small><b>${esc(m.home)}</b><b>${esc(m.away)}</b></div>`).join('')}</div></section>`);
  el.addEventListener('click', (e) => { const c = e.target.closest ? e.target.closest('.mc') : null; if (c) onPick(list[+c.dataset.i]); });
  rowHints(el.querySelector('.row-scroll'), el);
  return el;
}

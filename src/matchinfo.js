// Fiche d'un match (stade, classement, forme, dernière confrontation, buteurs, statistiques) : une seule requête ESPN, de 3 à 45 Ko, et seulement
// quand la fenêtre du match s'ouvre. Rien n'est demandé d'avance ni gardé sur l'appareil.
import { ESPN } from './sportdata.js';

const RES = { W: 'V', D: 'N', L: 'D', T: 'N' };
const num = (stats, k) => { const x = (stats || []).find((s) => s.name === k); return x ? String(x.displayValue) : ''; };
// Statistiques montrées, dans cet ordre, une fois le match commencé.
const STATS = [['possessionPct', 'Possession', '%'], ['shotsOnTarget', 'Tirs cadrés', ''], ['totalShots', 'Tirs', ''], ['fieldGoalPct', 'Tirs réussis', '%'], ['threePointFieldGoalPct', 'À trois points', '%'], ['totalRebounds', 'Rebonds', ''], ['assists', 'Passes décisives', '']];

/** Résumé d'ESPN réduit à ce qui est affiché ; chaque paire est [domicile, extérieur]. */
export function parseInfo(j, sport, state) {
  const head = (((j.header || {}).competitions || [])[0] || {}), cs = head.competitors || [], H = cs.find((c) => c.homeAway === 'home'), A = cs.find((c) => c.homeAway === 'away');
  if (!H || !A) return null;
  const ids = [String(H.id), String(A.id)], out = { place: '', rows: [], form: null, goals: null, last: null };
  const v = (j.gameInfo || {}).venue || {}, city = (v.address || {}).city || '';
  out.place = [v.fullName, city && String(v.fullName || '').indexOf(city) < 0 ? city : ''].filter(Boolean).join(', ');
  const started = state === 'in' || state === 'post', pair = (label, a, b) => { if (a && b) out.rows.push([label, a, b]); };
  if (started) {
    const box = ['home', 'away'].map((s) => (((j.boxscore || {}).teams || []).find((t) => t.homeAway === s) || {}).statistics);
    STATS.forEach(([k, label, unit]) => { const [a, b] = box.map((s) => num(s, k)); pair(label, a && Math.round(+a) + unit, b && Math.round(+b) + unit); });
    out.rows = out.rows.slice(0, 4);
  }
  // Buteurs du football : « João Pedro 7’, 45’ ».
  if (sport === 'foot' && started) {
    const by = [new Map(), new Map()];
    (j.keyEvents || []).filter((e) => e.scoringPlay && !e.shootout && e.team).forEach((e) => {
      const i = ids.indexOf(String(e.team.id)), p = ((e.participants || [])[0] || {}).athlete, ty = ((e.type || {}).text || ''); if (i < 0 || !p) return;
      const min = String((e.clock || {}).displayValue || '').replace(/'/g, '’') + (/own/i.test(ty) ? ' (csc)' : /penalty/i.test(ty) ? ' (pen.)' : ''), n = p.displayName;
      by[i].set(n, (by[i].get(n) ? by[i].get(n) + ', ' : '') + min);
    });
    if (by[0].size || by[1].size) out.goals = by.map((x) => [...x].map(([n, t]) => n + ' ' + t));
  }
  const table = ((j.standings || {}).groups || []).map((g) => ((g.standings || {}).entries || [])), place = ids.map((id) => { const e = [].concat(...table).find((x) => String(x.id) === id); return e ? e.stats : null; });
  const nth = (n) => (n === '1' ? '1er' : n + 'e');
  // Classement d'un championnat, pas d'une poule ni d'une division américaine.
  if (sport !== 'nba' && place[0] && place[1] && num(place[0], 'rank')) pair('Classement', ...place.map((s) => nth(num(s, 'rank')) + ' · ' + num(s, 'points') + ' pts'));
  if (sport === 'nba') pair('Bilan', ...[H, A].map((c) => (((c.record || []).find((r) => r.type === 'total') || {}).summary || '')));
  const l5 = ids.map((id) => { const t = (j.lastFiveGames || []).find((x) => String((x.team || {}).id) === id); return ((t && t.events) || []).slice().sort((a, b) => Date.parse(a.gameDate) - Date.parse(b.gameDate)).map((e) => RES[e.gameResult]).filter(Boolean).slice(-5); });
  if (l5[0].length && l5[1].length) out.form = l5;
  // Dernière confrontation déjà jouée.
  const games = [];
  ((j.seasonseries || []).find((s) => s.type === 'head-to-head') || (j.seasonseries || [])[0] || { events: [] }).events.forEach((e) => { const s = ['home', 'away'].map((x) => (e.competitors || []).find((c) => c.homeAway === x)); if (e.status === 'post' && String(e.id) !== String(head.id) && s[0] && s[1]) games.push({ t: Date.parse(e.date), id: String((s[0].team || {}).id), a: s[0].score, b: s[1].score }); });
  (((j.headToHeadGames || [])[0] || {}).events || []).forEach((e) => games.push({ t: Date.parse(e.gameDate), id: String(e.homeTeamId), a: e.homeTeamScore, b: e.awayTeamScore }));
  const g = games.filter((x) => x.t && x.a != null && x.b != null).sort((a, b) => b.t - a.t)[0];
  // Score remis dans l'ordre de l'affiche, même si la dernière rencontre était chez l'autre.
  if (g) out.last = { t: g.t, a: String(g.id === ids[0] ? g.a : g.b), b: String(g.id === ids[0] ? g.b : g.a) };
  return out;
}

const mem = new Map();
export async function matchInfo(m) {
  if (!m.p || !m.eid) return null;
  const hit = mem.get(m.id); if (hit && hit.state === m.state && Date.now() - hit.at < (m.state === 'in' ? 45e3 : 20 * 60e3)) return hit.v;
  try {
    const r = await Promise.race([fetch(ESPN + m.p + '/summary?event=' + m.eid), new Promise((_, no) => setTimeout(() => no(new Error('délai')), 8000))]);
    const v = r.ok ? parseInfo(await r.json(), m.sport, m.state) : null;
    if (v) { mem.set(m.id, { at: Date.now(), state: m.state, v }); if (mem.size > 30) mem.delete(mem.keys().next().value); }
    return v;
  } catch { return hit ? hit.v : null; }
}

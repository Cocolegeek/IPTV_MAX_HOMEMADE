// Vue « Matchs » de l'onglet TV : sélecteur de sport, bannière d'après l'affiche du prochain match, puis la liste jour par jour.
// Source : TheSportsDB (clé gratuite publique). L'heure de l'API est en UTC ; elle est affichée à l'heure de l'appareil. Cache 10 min par sport.
import { kv } from './store.js';
import { h, esc } from './dom.js';
import { nextMatches } from './sport.js';
import { findChannels } from './livesearch.js';

const DAYAPI = 'https://www.thesportsdb.com/api/v1/json/123/eventsday.php?l=';
const iso = (t) => new Date(t).toISOString().slice(0, 10);
const fetchDay = async (l, d) => { const r = await Promise.race([fetch(DAYAPI + l + '&d=' + d), new Promise((_, no) => setTimeout(no, 8000))]); if (!r.ok) throw new Error('http'); return r.json(); };

// Un sport = un nom, un pictogramme et une façon de charger ses matchs : par jour (scores compris) ou par prochaine journée de championnat.
const SPORTS = [
  { id: 'nba', name: 'Basket', ico: '🏀', sub: 'NBA', day: 4387, search: 'NBA' },
  { id: 'foot', name: 'Football', ico: '⚽', sub: 'Championnats', next: true, search: 'Foot' },
  { id: 'nhl', name: 'Hockey', ico: '🏒', sub: 'NHL', day: 4380, search: 'NHL' },
  { id: 'nfl', name: 'Foot US', ico: '🏈', sub: 'NFL', day: 4391, search: 'NFL' },
];
async function load(sp) {
  const key = 'match_' + sp.id, c = kv.get(key, null);
  if (c && Date.now() - c.at < 600e3) return c.list;
  let list = [];
  if (sp.next) list = (await nextMatches()).map((m) => ({ t: m.t, home: m.home, away: m.away, hs: null, as: null, st: '', img: m.img || '', league: m.league }));
  else {
    const days = []; for (let i = -2; i <= 5; i++) days.push(iso(Date.now() + i * 864e5));
    const res = await Promise.all(days.map((d) => fetchDay(sp.day, d).catch(() => null)));
    if (res.every((r) => !r)) throw new Error('matchs');
    const seen = {}, sc = (v) => (v === null || v === undefined || v === '' ? null : +v);
    res.forEach((r) => ((r && r.events) || []).forEach((e) => {
      if (!e.strTimestamp || !e.strHomeTeam || seen[e.idEvent]) return;
      seen[e.idEvent] = 1;
      list.push({ t: new Date(e.strTimestamp + 'Z').getTime(), home: e.strHomeTeam, away: e.strAwayTeam, hs: sc(e.intHomeScore), as: sc(e.intAwayScore), st: e.strStatus || '', img: e.strThumb || e.strPoster || '', league: '' });
    }));
  }
  list.sort((a, b) => a.t - b.t);
  if (list.length) kv.set(key, { at: Date.now(), list });
  return list;
}

const DAYS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
const MONTHS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
const hhmm = (d) => ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2);
const same = (a, b) => a.toDateString() === b.toDateString();
const dayLabel = (d) => { const n = new Date();
  return same(d, n) ? 'Aujourd’hui' : same(d, new Date(n.getTime() + 864e5)) ? 'Demain' : same(d, new Date(n.getTime() - 864e5)) ? 'Hier' : DAYS[d.getDay()] + ' ' + d.getDate() + ' ' + MONTHS[d.getMonth()]; };
const done = (m) => m.hs !== null && m.as !== null && /^(FT|AOT|AET|PEN|Match Finished|Final)/i.test(m.st);
const over = (m) => done(m) || Date.now() - m.t > 4 * 3600e3; // terminé, avec ou sans score (l'API gratuite ne le donne pas toujours)

// Mot cherché dans le guide des programmes des chaînes : le surnom de l'équipe (« Clippers », « Pacers ») figure dans les titres de diffusion, le nom de ville moins souvent.
const nick = (n) => { const w = n.split(/\s+/); return w[w.length - 1]; };
// Les chaînes « NBA League Pass » du fournisseur portent le nom d'une équipe : on cherche d'abord l'équipe à domicile, puis l'équipe adverse si aucune chaîne n'a son nom.
// Chaîne League Pass de l'un des deux clubs (« NBA LEAGUE PASS 14 HD LOS ANGELES CLIPPERS ») : son numéro est affiché sur le match.
const lpass = (sp, m) => { if (sp.id !== 'nba') return ''; for (const t of [m.home, m.away]) { const c = findChannels(nick(t)).find((x) => /league\s*pass/i.test(x.name || '')); const n = c && /league\s*pass\s*(\d+)/i.exec(c.name); if (n) return 'League Pass ' + n[1]; } return ''; };
const query = (sp, m) => { const c = sp.next ? [m.home, m.away] : [nick(m.home), nick(m.away)]; return c.find((q) => findChannels(q).length) || c[0]; };
// onPick(texte) : lance la recherche de chaînes (ex. « NBA ») ; toucher un match ou la bannière y mène.
export function matchsView(onPick) {
  const el = h('<section class="mv"></section>');
  const bar = h('<div class="mv-sel" role="tablist"></div>');
  SPORTS.forEach((sp, i) => bar.appendChild(h(`<button data-f class="mv-s${i ? '' : ' sel'}" role="tab" data-i="${i}"><span class="mv-i">${sp.ico}</span><span class="mv-nm">${esc(sp.name)}</span></button>`)));
  const body = h('<div class="mv-body"></div>');
  el.appendChild(bar); el.appendChild(body);
  let cur = -1, shown = [], hero = null;
  const show = (i) => {
    cur = i;
    const sp = SPORTS[i];
    bar.querySelectorAll('.mv-s').forEach((b, k) => { b.classList.toggle('sel', k === i); b.setAttribute('aria-selected', k === i ? 'true' : 'false'); });
    body.innerHTML = '<p class="mv-msg">Chargement des matchs…</p>';
    load(sp).then((all) => {
      if (cur !== i) return;
      const from = new Date(); from.setHours(0, 0, 0, 0); from.setDate(from.getDate() - 1);
      const list = all.filter((m) => m.t >= from.getTime());
      if (!list.length) { body.innerHTML = `<p class="mv-msg">Aucun match ${esc(sp.sub.toLowerCase() === 'championnats' ? '' : sp.sub)} programmé pour le moment.</p>`; return; }
      shown = list;
      const star = hero = list.find((m) => !over(m)) || list[list.length - 1];
      const fin = done(star), d = new Date(star.t);
      let html = `<div class="mv-hero${star.img ? '' : ' noimg'}" data-f role="button" aria-label="${esc(star.away + ' contre ' + star.home + ' : chercher la chaîne')}">${star.img ? `<div class="mv-bg" style="background-image:url('${esc(star.img)}')"></div>` : ''}<div class="mv-hv"><small>${esc((sp.sub === 'Championnats' ? star.league : sp.sub) + ' · ' + dayLabel(d) + ' ' + hhmm(d))}</small><b>${esc(star.away)}</b><b>${esc(star.home)}</b>${fin ? `<em>${star.as} – ${star.hs}</em>` : ''}<span class="mv-go">Chercher la chaîne</span></div></div>`;
      const lp = (m) => lpass(sp, m);
      const groups = []; list.forEach((m) => { const dd = new Date(m.t); let g = groups[groups.length - 1]; if (!g || !same(g.d, dd)) groups.push(g = { d: dd, l: [] }); g.l.push(m); });
      html += groups.map((g) => `<h3>${esc(dayLabel(g.d))}</h3><div class="bk-day">${g.l.map((m) => {
        const f = done(m), o = over(m);
        return `<div class="bk-g" data-f role="button" data-k="${list.indexOf(m)}" aria-label="${esc(m.away + ' contre ' + m.home)}"><span class="bk-t">${o ? 'Terminé' : esc(hhmm(new Date(m.t)))}${(m.league || lp(m)) ? `<small>${esc(m.league || lp(m))}</small>` : ''}</span><span class="bk-n${f && m.as > m.hs ? ' w' : ''}">${esc(m.away)}</span><span class="bk-s">${f ? m.as : ''}</span><span class="bk-n${f && m.hs > m.as ? ' w' : ''}">${esc(m.home)}</span><span class="bk-s">${f ? m.hs : ''}</span></div>`;
      }).join('')}</div>`).join('');
      body.innerHTML = html;
    }).catch(() => { if (cur === i) body.innerHTML = '<p class="mv-msg">Impossible de charger les matchs pour le moment.</p>'; });
  };
  el.addEventListener('click', (e) => {
    const t = e.target.closest ? e.target : null; if (!t) return;
    const b = t.closest('.mv-s'); if (b) { show(+b.dataset.i); return; }
    const g = t.closest('.bk-g'), m = g ? shown[+g.dataset.k] : t.closest('.mv-hero') ? hero : null;
    if (m) onPick(query(SPORTS[cur], m));
  });
  show(0);
  return el;
}

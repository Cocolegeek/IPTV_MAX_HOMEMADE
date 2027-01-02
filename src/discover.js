// « Top 10 » (accueil, Films, Séries : les plus populaires de la semaine chez TMDB) et « Parce que tu as regardé… », limités à ce que contient le catalogue.
// Calculées une fois l'accueil affiché puis mémorisées : les rangées sont là dès l'ouverture suivante, sans jamais bouger sous le doigt.
import { kv } from './store.js';
import { trending, nice } from './tmdb.js';
import { matchTrend } from './trends.js';
import { S } from './state.js';
import { prog } from './library.js';
import { fresh, titleOf2 } from './rows.js';
import { similarTo, titleMap } from './detailui.js';
import { panes, ckey, dropPane, picked } from './app.js';

const ref = (x) => ({ type: x.type, id: x.id });
const found = (l) => (l || []).map(fresh).filter((x, i, a) => x.name && a.indexOf(x) === i);
const lastSeen = () => { const l = Object.values(prog()).filter((p) => p.item && p.item.type !== 'live').sort((a, b) => b.at - a.at)[0]; return l ? fresh(l.item) : null; };

const TOP = { home: 'Top 10 du moment', movies: 'Top 10 des films', series: 'Top 10 des séries' };
const saved = () => { const d = kv.get('discover', null); return d && d.top && S.acct && d.of === ckey() ? d : null; };

// Rangée classée d'un onglet : rien tant que dix titres ne sont pas trouvés.
export function topRow(t) {
  const d = saved(), items = d ? found(d.top[t]).slice(0, 10) : [];
  return items.length === 10 ? { title: TOP[t], items, rank: true } : null;
}
export function moreRow() {
  const d = saved(), more = d ? found(d.more) : [];
  return more.length >= 5 ? { title: 'Parce que tu as regardé ' + d.from, items: more } : null;
}

export async function refreshDiscover() {
  if (!S.cat || !S.acct || S.playing) return;
  const c = S.cat, old = saved(), last = lastSeen(), of = ckey();
  const lastKey = last ? last.type + last.id : '';
  if (old && old.last === lastKey && Date.now() - old.at < 864e5) return;
  const trend = await trending();
  const match = (list) => matchTrend(list, c.movies, c.series, (k) => titleMap(k === 'movie' ? c.movies : c.series)).slice(0, 20).map(ref); // 20 : des titres peuvent quitter le catalogue
  const top = { home: match(trend.all), movies: match(trend.movie), series: match(trend.tv) };
  const more = last ? (await similarTo(last)).items.filter((x) => x !== last).slice(0, 20) : [];
  if (S.cat !== c) return;
  kv.set('discover', { of, at: Date.now(), last: lastKey, from: last ? nice((last.tmdb && last.tmdb.title) || titleOf2(last)) : '', top, more: more.map(ref) });
  // L'onglet affiché ne change pas sous les yeux ; les autres seront refaits avec leur classement.
  Object.keys(TOP).forEach((t) => { if (S.tab !== t && panes[t] && !(t !== 'home' && picked(t))) dropPane(t); });
}

// Accueil : « Tendances de la semaine » (TMDB) et « Parce que tu as regardé… », limitées à ce que contient le catalogue.
// Calculées une fois l'accueil affiché puis mémorisées : les rangées sont là dès l'ouverture suivante, sans jamais bouger sous le doigt.
import { kv } from './store.js';
import { trending, nice } from './tmdb.js';
import { matchTrend } from './trends.js';
import { S } from './state.js';
import { prog } from './library.js';
import { fresh, titleOf2 } from './rows.js';
import { similarTo, titleMap } from './detailui.js';
import { panes, ckey } from './app.js';

const ref = (x) => ({ type: x.type, id: x.id });
const found = (l) => (l || []).map(fresh).filter((x, i, a) => x.name && a.indexOf(x) === i);
const lastSeen = () => { const l = Object.values(prog()).filter((p) => p.item && p.item.type !== 'live').sort((a, b) => b.at - a.at)[0]; return l ? fresh(l.item) : null; };

export function discoverRows() {
  const d = kv.get('discover', null);
  if (!d || !S.acct || d.of !== ckey()) return {};
  const trend = found(d.trend), more = found(d.more);
  return {
    trend: trend.length >= 5 ? { title: 'Tendances de la semaine', items: trend } : null,
    more: more.length >= 5 ? { title: 'Parce que tu as regardé ' + d.from, items: more } : null,
  };
}

export async function refreshDiscover() {
  if (!S.cat || !S.acct || S.playing) return;
  const c = S.cat, old = kv.get('discover', null), last = lastSeen(), of = ckey();
  const lastKey = last ? last.type + last.id : '';
  if (old && old.of === of && old.last === lastKey && Date.now() - old.at < 864e5) return;
  const trend = matchTrend(await trending(), c.movies, c.series, (k) => titleMap(k === 'movie' ? c.movies : c.series)).slice(0, 30);
  const more = last ? (await similarTo(last)).items.filter((x) => x !== last).slice(0, 20) : [];
  if (S.cat !== c) return;
  kv.set('discover', { of, at: Date.now(), last: lastKey, from: last ? nice((last.tmdb && last.tmdb.title) || titleOf2(last)) : '', trend: trend.map(ref), more: more.map(ref) });
  if (S.tab !== 'home') delete panes.home; // l'accueil affiché ne change pas sous les yeux
}

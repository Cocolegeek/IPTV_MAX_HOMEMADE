// Vignettes d'épisodes à préparer d'avance : celles qu'on verra en ouvrant la fiche (à partir de l'épisode en cours).
import * as api from './api.js';
import { S } from './state.js';
import { verId, progOf, prog, likes } from './library.js';
import { episodeStills } from './tmdb.js';
import { fresh } from './rows.js';

// Adresses des vignettes, de deux épisodes avant celui en cours à une quinzaine après. `info` : déjà reçue, sinon demandée (file discrète).
export async function episodeThumbs(it, info, count = 16) {
  info = info || await api.seriesInfo(S.acct, verId(it), true);
  const seasons = Object.keys((info && info.seasons) || {});
  if (!seasons.length) return [];
  const pr = progOf(it), s = pr && pr.ep && info.seasons[pr.ep.season] ? pr.ep.season : seasons[0], list = info.seasons[s];
  const at = pr && pr.ep ? list.findIndex((x) => String(x.num) === String(pr.ep.num)) : -1, from = Math.max(0, at - 2), part = list.slice(from, from + count);
  const stills = part.some((e) => !e.img) ? await episodeStills(it, s).catch(() => null) : null;
  return part.map((e) => e.img || (stills && stills[e.num])).filter(Boolean);
}
// Séries à préparer : en cours d'abord (la plus récente en tête), puis les favorites.
export function seriesToWarm(max) {
  const byDate = (o) => Object.values(o).filter((p) => p.item && p.item.type === 'series').sort((a, b) => b.at - a.at).map((p) => fresh(p.item));
  return byDate(prog()).concat(byDate(likes())).filter((x, i, a) => a.indexOf(x) === i).slice(0, max);
}

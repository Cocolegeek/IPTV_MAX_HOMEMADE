// Favoris et progression de lecture, stockés sur l’appareil.
import { kv } from './store.js';

export const prog = () => kv.get('prog', {});
// « J'aime » : films et séries mis de côté, affichés dans la rangée « Mes favoris » (stockage local, comme la reprise de lecture).
export const likes = () => kv.get('likes', {});
export const likeKey = (it) => (it.type === 'series' ? 'series' : 'movie') + it.id;
export const isLiked = (it) => !!likes()[likeKey(it)];
export const HEART = '<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><path d="M12 20.8l-1.2-1.1C6 15.4 3 12.7 3 9.3 3 6.6 5.1 4.5 7.8 4.5c1.5 0 3 .7 4.2 2 1.2-1.3 2.7-2 4.2-2C18.9 4.5 21 6.6 21 9.3c0 3.4-3 6.1-7.8 10.4L12 20.8z"/></svg>';
export const progKey = (it) => (it.type === 'series' ? 'series' : 'movie') + it.id;
export const progPct = (it) => { const p = prog()[progKey(it)]; return p && p.d ? Math.min(100, Math.round((p.t / p.d) * 100)) : 0; };
export const progSub = (it) => { const p = it.type === 'series' ? prog()['series' + it.id] : null; return p && p.ep && p.ep.season != null ? 'S' + p.ep.season + ' · E' + p.ep.num : ''; };

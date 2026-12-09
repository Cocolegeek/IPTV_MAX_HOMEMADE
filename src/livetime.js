// Direct différé : fenêtre de lecture, retard par rapport au direct, replay (état du direct dans lv).
// ---------- direct : barre de lecture sur le programme en cours, retour en arrière (cache du lecteur, puis replay du serveur), reprise après une pause ----------
// Heure réelle (secondes Unix) de l'image affichée : l'heure actuelle moins le retard sur le direct, ou le départ du replay + position.
export const lv = { win: null, replay: 0, pausedAt: 0, pausedReal: 0, busy: false, tz: '', epgAt: 0 };
export function liveRange(v) { const n = v.seekable ? v.seekable.length : 0; return n ? { start: v.seekable.start(0), end: v.seekable.end(n - 1) } : null; }
export const nowSec = () => Date.now() / 1000;
export const canReplay = (it) => !!(it && it.type === 'live' && it.arch > 0);
export function lvLag(t, v) {
  const r = lv.replay ? null : liveRange(v);
  if (!r) return 0;
  const lag = Math.max(0, r.end - v.currentTime);
  t._lb = t._lb == null ? lag : Math.min(t._lb, lag);
  return Math.max(0, lag - t._lb);
}
export const lvWall = (t, v) => (lv.replay ? lv.replay + v.currentTime : nowSec() - lvLag(t, v));
// Fenêtre de la barre : le programme en cours (EPG) ; sans programme, la dernière heure si la chaîne a un replay.
export function lvWindow(it) {
  const now = nowSec(), w = lv.win;
  if (w && w.start <= now && w.end > now) return { start: w.start, end: w.end };
  return canReplay(it) ? { start: now - 3600, end: now } : null;
}

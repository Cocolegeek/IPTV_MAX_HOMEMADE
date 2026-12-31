// Page Chaînes sur télévision : la chaîne sélectionnée joue avec le son dans la vignette de droite, par le lecteur natif (MiniPlayer.java).
// OK l'ouvre en plein écran et Retour l'y ramène sans recharger : c'est le même lecteur. Un seul flux à la fois : dès que la sélection bouge,
// le précédent s'arrête ; le suivant ne démarre qu'après un arrêt de 0,8 s, pour ne pas ouvrir une connexion par ligne parcourue.
import * as api from './api.js';
import { S } from './state.js';
import { hasMini, miniPlay, miniStop, onMini } from './native.js';
import { src, playerOpen } from './playback.js';
import { downloading } from './downloads.js';

const WAIT = 800;
let cur = null, armT = 0, watchT = 0, backAt = 0;
const enabled = () => hasMini && S.st.livePreview !== false && (S.st.engine || 'exo') !== 'vlc';
/** Chaîne ouverte depuis la page Chaînes : le lecteur la rendra à la vignette. */
export const miniWanted = () => enabled() && S.tab === 'live';
const free = () => !S.playing && !playerOpen() && !document.hidden && !downloading() && !document.querySelector('.modal');
const rect = (art) => {
  const b = art.getBoundingClientRect();
  return { x: b.left, y: b.top, w: b.width, h: b.height, vw: innerWidth, r: parseFloat(getComputedStyle(art).borderTopLeftRadius) || 0 };
};
const same = (a, b) => ['x', 'y', 'w', 'h', 'vw'].every((k) => Math.abs(a[k] - b[k]) < 1);
const mark = (c, cls) => { document.querySelectorAll('.cr.air, .cr.tune').forEach((x) => { if (x !== c || !cls) x.classList.remove('air', 'tune'); }); if (c && cls) { c.classList.remove('air', 'tune'); c.classList.add(cls); } };

function send() {
  const auto = S.st.liveFormat === 'auto', st = auto ? { ...S.st, liveFormat: 'm3u8' } : S.st, x = src(cur.it);
  cur.at = rect(cur.art);
  miniPlay({ url: api.streamUrl(S.acct, x, st), alt: auto ? api.streamUrl(S.acct, x, { ...S.st, liveFormat: 'ts' }) : '', buffer: S.st.buffer || 15, maxQuality: S.st.maxQuality || 1080, ...cur.at });
}
// Tant que la vignette joue : elle suit sa place dans la page et s'arrête si une fenêtre s'ouvre ou si la ligne n'est plus choisie.
function watch() {
  if (!cur || S.playing) return;
  if (!free() || S.tab !== 'live' || !cur.c.isConnected || !cur.c.classList.contains('focus') || !cur.art.isConnected) return stopMini();
  if (!same(rect(cur.art), cur.at)) send();
}
export function stopMini() {
  clearTimeout(armT);
  if (!cur) return;
  cur = null; clearInterval(watchT); mark(null); miniStop();
}
/** Le plein écran prend la suite : la page n'a plus la main, sans couper l'image. */
export function releaseMini() { clearTimeout(armT); clearInterval(watchT); cur = null; mark(null); }
/** Plein écran refermé : la vignette reprend aussitôt la chaîne, sans attendre. */
export const miniBack = () => { backAt = Date.now(); };
export function armMini(c, art) {
  if (cur && cur.c === c && cur.art === art) return;
  stopMini();
  if (!enabled() || !c._item || c._item.type !== 'live') return;
  armT = setTimeout(() => {
    if (!c.isConnected || !art.isConnected || !c.classList.contains('focus') || !free()) return;
    cur = { c, art, it: c._item }; mark(c, 'tune'); send();
    watchT = setInterval(watch, 250);
  }, Date.now() - backAt < 2500 ? 60 : WAIT);
}
onMini((s) => { if (!cur) return; if (s.state === 'on') mark(cur.c, 'air'); else { clearInterval(watchT); cur.off = true; mark(null); } });
document.addEventListener('visibilitychange', () => { if (document.hidden && !S.playing) stopMini(); });

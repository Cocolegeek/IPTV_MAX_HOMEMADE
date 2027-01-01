// Lecture sans attente depuis une fiche : une fois la fiche posée, ce que le bouton Lecture (ou Reprendre) lancerait se prépare en silence.
// Partout : repères d'intro et de générique. Android avec ExoPlayer, en Wi-Fi ou par câble : les premières secondes de la vidéo (Ahead.java).
// Une seule vidéo à la fois, jamais pendant un téléchargement ou une lecture, et jamais si l'abonnement n'a pas une connexion libre de reste.
import * as api from './api.js';
import { kv } from './store.js';
import { S } from './state.js';
import { hasAhead, aheadLoad, aheadStop } from './native.js';
import { vodUrl, dlLocal } from './playback.js';
import { loadMarks } from './introdb.js';
import { downloading } from './downloads.js';

const WAIT = 1200; // la fiche finit d'abord de s'afficher
let turn = null, timer = 0, watch = 0, asked = 0;

function stop() {
  clearTimeout(timer); clearInterval(watch);
  if (watch) aheadStop();
  watch = 0; turn = null;
}
/** Place pour une connexion de plus. Abonnement à une seule connexion : non, le serveur pourrait refuser la lecture qui suit. */
export const spare = (i) => !!i && i.max !== 1 && (!(i.max > 0) || i.on < i.max - 1);
async function room() {
  if (S.acct.demo) return true;
  const known = kv.get('acctInfo', null);
  if (known && known.max === 1) return false;
  if (Date.now() - asked < 60000) return spare(known);
  asked = Date.now();
  return api.login(S.acct).then(spare, () => false);
}
/** Fiche `m` affichée, dont le bouton lance `q[i]` à `resume` secondes. */
export function ahead(m, q, i, resume) {
  stop();
  const me = turn = {}, x = q[i];
  const there = () => turn === me && m.isConnected && !document.hidden && [...document.querySelectorAll('.modal')].pop() === m;
  const free = () => there() && !S.playing && !downloading();
  timer = setTimeout(async () => {
    if (!there() || S.playing) return;
    q.slice(i, i + 30).forEach((y) => loadMarks(y).catch(() => {}));
    if (!hasAhead || S.st.engine === 'vlc' || dlLocal(x) || !free() || !(await room()) || !free()) return;
    // Fiche quittée ou recouverte : on arrête. Lecture lancée : le lecteur prend la suite et l'arrête lui-même en s'ouvrant.
    const w = watch = setInterval(() => { if (S.playing) { clearInterval(w); if (watch === w) watch = 0; } else if (!free()) stop(); }, 400);
    await aheadLoad({ url: vodUrl(x), position: resume || 0 });
    clearInterval(w); if (watch === w) watch = 0;
  }, WAIT);
}

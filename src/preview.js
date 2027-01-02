// Aperçu des chaînes : après une seconde d'arrêt sur une chaîne, son direct passe en miniature (sans son, qualité minimale, 25 s au plus) ;
// une image de ce direct est gardée sur l'appareil et reste affichée, avec l'heure, tant que la chaîne n'est pas revue.
// Une seule lecture d'aperçu à la fois, jamais pendant qu'un lecteur est ouvert (les abonnements IPTV limitent les connexions).
import * as api from './api.js';
import { idbGet, idbSet } from './cache.js';
import { createPlayer } from './player.js';
import { S } from './state.js';
import { src, playerOpen } from './playback.js';
import { setPic, getImage } from './rows.js';
import { getLogo } from './logoink.js';
import { ckey } from './app.js';
import { downloading } from './downloads.js';

const MAX = 300; // images gardées (≈ 10 Ko chacune)
let snaps = null, saveT = 0, cur = null, armT = 0;
let snapKey = '', snapP = null;
// Images du compte connecté, lues une fois dans IndexedDB.
export const snapsReady = () => {
  const k = 'snaps:' + ckey();
  if (k !== snapKey) { snapKey = k; snaps = null; snapP = idbGet(k).then((v) => { if (snapKey === k) snaps = v || {}; }).catch(() => { snaps = {}; }); }
  return snapP;
};
const snapOf = (it) => (snaps && snaps[it.id]) || null;
const ago = (t) => {
  const m = Math.round((Date.now() - t) / 60000);
  if (m < 2) return 'à l’instant';
  if (m < 60) return 'il y a ' + m + ' min';
  const h = Math.round(m / 60);
  return h < 24 ? 'il y a ' + h + ' h' : 'il y a ' + Math.round(h / 24) + ' j';
};
// Dernière image vue de la chaîne : remplace l'affiche, le logo passe en pastille, l'âge de l'image s'écrit en haut à droite.
export function applySnap(c, it) {
  const s = snapOf(it);
  if (!s || !c._art) return false;
  const art = c._art;
  c._snap = true; art._prog = true;
  art.classList.add('prog');
  setPic(art, s.u);
  if (it.icon && !art.querySelector('.clogo')) { const l = document.createElement('div'); l.className = 'clogo'; art.appendChild(l); getLogo(it.icon, (lu) => { l.style.backgroundImage = `url("${lu.replace(/"/g, '%22')}")`; }, () => l.remove()); }
  let a = art.querySelector('.snap-age');
  if (!a) { a = document.createElement('div'); a.className = 'snap-age'; art.appendChild(a); }
  a.textContent = ago(s.at);
  return true;
}
function keep(it, v) {
  if (!snaps) return false;
  try {
    const w = 320, h = 180, k = v.videoWidth / v.videoHeight, cv = document.createElement('canvas');
    if (!v.videoWidth) return false;
    cv.width = w; cv.height = h;
    const g = cv.getContext('2d');
    let sw = v.videoWidth, sh = v.videoHeight;
    if (k > w / h) sw = sh * (w / h); else sh = sw * (h / w);
    g.drawImage(v, (v.videoWidth - sw) / 2, (v.videoHeight - sh) / 2, sw, sh, 0, 0, w, h);
    const u = cv.toDataURL('image/jpeg', 0.6);
    if (u.length < 1500) return false; // image vide
    snaps[it.id] = { u, at: Date.now() };
    const ids = Object.keys(snaps);
    if (ids.length > MAX) ids.sort((a, b) => snaps[a].at - snaps[b].at).slice(0, ids.length - MAX).forEach((i) => delete snaps[i]);
    clearTimeout(saveT);
    saveT = setTimeout(() => idbSet(snapKey, snaps), 3000);
    return true;
  } catch { return false; } // flux « marqué » d'une autre origine : pas d'image, l'aperçu reste affiché
}
export function stopPreview() {
  clearTimeout(armT);
  const p = cur; if (!p) return;
  cur = null;
  clearTimeout(p.t1); clearTimeout(p.t2); clearTimeout(p.t3);
  if (p.on && p.v.currentTime > 6 && keep(p.it, p.v)) applySnap(p.c, p.it);
  try { p.P.stop(); } catch { /* ignoré */ }
  p.c._art.classList.remove('pv-on');
  p.v.remove();
}
function start(c, it) {
  if (!c.isConnected || playerOpen() || S.playing || downloading() || document.hidden || document.querySelector('.modal')) return;
  const v = document.createElement('video');
  v.muted = true; v.defaultMuted = true; v.setAttribute('playsinline', ''); v.setAttribute('muted', ''); v.className = 'pvv';
  c._art.appendChild(v);
  const P = createPlayer(v);
  const p = cur = { c, it, v, P, on: false, t1: 0, t2: 0, t3: 0 };
  P.onError = () => { if (cur === p) stopPreview(); };
  v.addEventListener('playing', () => {
    if (cur !== p || p.on) return;
    p.on = true; v.classList.add('on'); c._art.classList.add('pv-on');
    p.t1 = setTimeout(() => { if (cur === p && keep(it, v)) applySnap(c, it); }, 2500);
    p.t2 = setTimeout(() => { if (cur === p) stopPreview(); }, 25000);
  });
  p.t3 = setTimeout(() => { if (cur === p && !p.on) stopPreview(); }, 12000); // rien après 12 s : on abandonne
  const url = api.streamUrl(S.acct, src(it), { ...S.st, liveFormat: 'm3u8' });
  P.load(url, { buffer: 8, aspect: 'cover', maxQuality: 360, light: true }, true).catch(() => stopPreview());
}
// Appelé quand une carte reçoit le focus : seulement une chaîne, si l'aperçu est activé.
export function armPreview(c, it) {
  stopPreview(); snapsReady();
  if (!it || it.type !== 'live' || S.st.livePreview === false) return;
  armT = setTimeout(() => { if (c.classList.contains('focus')) start(c, it); }, 1000);
}
document.addEventListener('visibilitychange', () => { if (document.hidden) stopPreview(); });

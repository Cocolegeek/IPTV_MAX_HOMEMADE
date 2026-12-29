// Lecteur sur téléphone : gestes, barre de progression, direct différé et replay.
import * as api from './api.js';
import { epgNow } from './livetv.js';
import { replayUrl } from './catchup.js';
import { $, h } from './dom.js';
import { TI } from './icons.js';
import { lv, liveRange, nowSec, canReplay, lvLag, lvWall, lvWindow } from './livetime.js';
import { hm, fmt } from './format.js';
import { S } from './state.js';
import { toast } from './ui.js';
import { seen } from './rows.js';
import { chosen, src, startItem, go, closePlayer } from './playback.js';
import { langDialog, episodesPanel, settingsPanel, showOsd } from './playerpanels.js';

export const touchUi = () => document.documentElement.classList.contains('touch');
export function tchSync() {
  const t = S.pv && $('.tch', S.pv), v = S.pv && $('video', S.pv);
  if (!t || !v) return;
  const live = S.queue[S.qi] && S.queue[S.qi].type === 'live';
  const pp = $('.tch-pp', t), want = v.paused ? 'play' : 'pause';
  if (pp.getAttribute('data-s') !== want) { pp.setAttribute('data-s', want); pp.innerHTML = TI[want]; }
  const ti = $('.tch-title', t), tt = $('.osd-title', S.pv).textContent, sub = $('.osd-sub', S.pv).textContent;
  const label = tt + (sub ? ' · ' + sub : '');
  if (ti.textContent !== label) ti.textContent = label;
  t.classList.toggle('live', !!live);
  if (live) { lvSync(t, v); return; }
  const d = v.duration;
  if (!d || !isFinite(d)) return;
  const f = Math.max(0, Math.min(1, v.currentTime / d));
  if (!t._drag) { $('.tch-fill', t).style.width = f * 100 + '%'; $('.tch-dot', t).style.left = f * 100 + '%'; }
  $('.tch-rem', t).textContent = fmt(d - v.currentTime);
}
function lvEpg(it) {
  if (lv.epgAt && nowSec() - lv.epgAt < 30) return;
  lv.epgAt = nowSec();
  epgNow(it).then((e) => { if (S.queue[S.qi] === it && e) lv.win = { start: e.start, end: e.end, title: e.title }; });
}
function lvSync(t, v) {
  const it = S.queue[S.qi], now = nowSec();
  if (!lv.win || lv.win.end <= now) lvEpg(it);
  const w = lvWindow(it), lag = lvLag(t, v), wall = lvWall(t, v);
  const behind = !!lv.replay || lag > 4;
  const r = lv.replay ? null : liveRange(v);
  t.classList.toggle('canrw', canReplay(it) || (!!r && r.end - r.start > 12));
  t.classList.toggle('behind', behind);
  t.classList.toggle('lbar', !!w);
  $('.tch-rem', t).textContent = behind ? '↦ Revenir au direct  −' + fmt(Math.max(0, now - wall)) : '● EN DIRECT';
  if (w && !t._drag) {
    const span = Math.max(1, w.end - w.start), f = Math.max(0, Math.min(1, (wall - w.start) / span)), nf = Math.max(0, Math.min(1, (now - w.start) / span));
    $('.tch-fill', t).style.width = f * 100 + '%'; $('.tch-dot', t).style.left = f * 100 + '%';
    $('.tch-fut', t).style.left = nf * 100 + '%';
    $('.tch-t0', t).textContent = hm(w.start);
  }
}
async function playReplay(T) {
  const it = S.queue[S.qi], t = $('.tch', S.pv);
  if (!canReplay(it) || lv.busy) return;
  lv.busy = true;
  try {
    lv.tz = lv.tz || (await api.serverTz(S.acct));
    const web = { ...S.st, buffer: Math.max(S.st.buffer || 0, 45), liveFormat: 'ts' };
    const url = replayUrl(api.streamUrl(S.acct, src(it), web), lv.tz, Math.floor(T), Math.max(30, Math.ceil((nowSec() - T) / 60) + 20));
    if (!url) throw new Error('adresse');
    lv.replay = Math.floor(T); lv.pausedAt = 0;
    await S.P.load(url, web, false);
  } catch { lv.replay = 0; toast('Replay indisponible pour cette chaîne'); startItem(); }
  lv.busy = false;
  if (t) tchSync();
}
// Aller à l'heure T : dans ce que le lecteur garde déjà si possible, sinon replay du serveur ; proche de l'heure actuelle = retour au direct.
function lvSeekWall(T) {
  const v = $('video', S.pv), t = $('.tch', S.pv), it = S.queue[S.qi];
  if (!t || !it) return;
  if (T >= nowSec() - 12) { startItem(); return; }
  const r = lv.replay ? null : liveRange(v);
  if (r) {
    const target = v.currentTime + (T - lvWall(t, v));
    if (target >= r.start + 1 && target <= r.end - 1) { v.currentTime = target; v.play().catch(() => {}); tchSync(); return; }
  }
  if (canReplay(it)) playReplay(T); else toast('Cette chaîne n\'a pas de replay');
}
function goLive() { startItem(); showOsd(); }
function tchSeek(sec) {
  const v = $('video', S.pv);
  if (S.queue[S.qi] && S.queue[S.qi].type === 'live') {
    const t = $('.tch', S.pv);
    lvSeekWall(lvWall(t, v) + sec); showOsd();
    return;
  }
  v.currentTime = Math.max(0, Math.min(v.duration || 1e9, v.currentTime + sec));
  showOsd();
}
// Flèche maintenue : un appui = 10 s ; au-delà d'une demi-seconde la vitesse monte avec la durée (de 30 s par seconde jusqu'à 30 min par seconde, en continu).
const hk = { seen: 0, t0: 0, last: 0, sum: 0, tm: 0 };
const span = (n) => { n = Math.abs(Math.round(n)); return n < 60 ? n + ' s' : n < 3600 ? ((n / 60) | 0) + ' min' + (n % 60 ? ' ' + (n % 60) + ' s' : '') : ((n / 3600) | 0) + ' h ' + String(((n % 3600) / 60) | 0).padStart(2, '0'); };
// Pastille centrale pendant la touche maintenue : le total avancé depuis le début de l'appui.
function holdBadge(sum) {
  let b = $('.p-hold', S.pv);
  if (!b) { b = h('<div class="p-fast p-hold"></div>'); S.pv.appendChild(b); }
  b.textContent = (sum < 0 ? '◀◀  −' : '▶▶  +') + span(sum);
  b.classList.add('on'); clearTimeout(hk.tm); hk.tm = setTimeout(() => b.classList.remove('on'), 700);
}
// Touche relâchée : l'appui suivant repart à 10 s, même s'il vient tout de suite après.
addEventListener('keyup', (e) => { if ([37, 39, 412, 417].indexOf(e.keyCode) >= 0) hk.seen = 0; });
export function holdSeek(v, dir) {
  const t = performance.now();
  if (t - hk.seen > 600) { hk.t0 = hk.last = hk.seen = t; hk.sum = 10 * dir; v.currentTime = Math.max(0, v.currentTime + 10 * dir); return; }
  hk.seen = t;
  const held = t - hk.t0, dt = t - hk.last;
  if (held < 450 || dt < 100) return;
  hk.last = t;
  const cap = Math.max(60, Math.min(1800, (v.duration || 1920) / 8)); // plafond : la vidéo entière en 8 s au plus
  const rate = Math.min(cap, 30 * Math.pow(2, (held - 450) / 833));
  const step = dir * Math.round(rate * Math.min(dt, 150) / 1000);
  hk.sum += step; holdBadge(hk.sum);
  v.currentTime = Math.max(0, Math.min(v.duration || 1e9, v.currentTime + step));
}
// Souris : on clique ou on fait glisser sur la barre de progression ; la lecture se place au relâchement (aperçu pendant le glissement).
export function barDrag() {
  const bar = $('.bar', S.pv), v = $('video', S.pv);
  let on = false, last = 0, f = 0;
  const at = (e) => { const r = bar.getBoundingClientRect(); return Math.max(0, Math.min(1, (e.clientX - r.left) / Math.max(1, r.width))); };
  const show = (e, live) => {
    if (!v.duration || !isFinite(v.duration)) return;
    f = at(e);
    $('.bar-fill', S.pv).style.width = f * 100 + '%';
    $('.osd-time', S.pv).textContent = `${fmt(f * v.duration)} / ${fmt(v.duration)}`;
    const now = performance.now();
    if (live && now - last > 140) { last = now; v.currentTime = f * v.duration; }
  };
  bar.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'touch' || (e.pointerType === 'mouse' && e.button !== 0) || !v.duration || (S.queue[S.qi] && S.queue[S.qi].type === 'live')) return;
    on = true; bar.classList.add('drag'); clearTimeout(S.osdT);
    try { bar.setPointerCapture(e.pointerId); } catch (x) { /* ancien navigateur */ }
    show(e, true); e.preventDefault(); e.stopPropagation();
  });
  bar.addEventListener('pointermove', (e) => { if (on) show(e, true); });
  const end = (e) => {
    if (!on) return;
    on = false; bar.classList.remove('drag');
    if (e.type !== 'pointercancel') { show(e, false); v.currentTime = f * v.duration; }
    showOsd();
  };
  bar.addEventListener('pointerup', end); bar.addEventListener('pointercancel', end);
}
function tchRipple(left) {
  const r = h(`<div class="tch-rip ${left ? 'l' : 'r'}"><span>${left ? '−10 s' : '+10 s'}</span></div>`);
  S.pv.appendChild(r);
  setTimeout(() => r.remove(), 600);
}
export function holdFast() {
  const v = $('video', S.pv); let timer = 0, sx = 0, sy = 0, prev = 1, on = false;
  const badge = h('<div class="p-fast">▶▶ &nbsp;×2</div>'); S.pv.appendChild(badge);
  const stop = () => {
    clearTimeout(timer);
    if (on) { on = false; v.playbackRate = prev; badge.classList.remove('on'); S.holdAt = Date.now(); }
  };
  v.addEventListener('pointerdown', (e) => {
    const it = S.queue[S.qi];
    if (!it || it.type === 'live' || S.tchLocked || (e.pointerType === 'mouse' && e.button !== 0)) return;
    sx = e.clientX; sy = e.clientY; clearTimeout(timer);
    timer = setTimeout(() => { if (v.paused) return; on = true; prev = v.playbackRate || 1; v.playbackRate = 2; badge.classList.add('on'); }, 500);
  });
  v.addEventListener('pointermove', (e) => { if (!on && Math.abs(e.clientX - sx) + Math.abs(e.clientY - sy) > 14) clearTimeout(timer); });
  ['pointerup', 'pointercancel', 'pointerleave'].forEach((n) => v.addEventListener(n, stop));
  v.addEventListener('contextmenu', (e) => e.preventDefault());
}
export function tchTap(e) {
  const t = $('.tch', S.pv), live = S.queue[S.qi] && S.queue[S.qi].type === 'live';
  const now = Date.now();
  const x = e.clientX / innerWidth;
  if (now - S.lastTap < 320 && (!live || t.classList.contains('canrw')) && !S.tchLocked && (x < 0.4 || x > 0.6)) {
    clearTimeout(S.tapT); S.lastTap = 0;
    tchSeek(x < 0.5 ? -10 : 10); tchRipple(x < 0.5);
    return;
  }
  S.lastTap = now;
  clearTimeout(S.tapT);
  S.tapT = setTimeout(() => {
    if (t.classList.contains('on') && !S.tchLocked) { t.classList.remove('on'); $('.osd', S.pv).classList.remove('on'); $('.p-close', S.pv).classList.remove('on'); } else showOsd();
  }, 260);
}
function tchLock(on) {
  S.tchLocked = on;
  const t = $('.tch', S.pv);
  t.classList.toggle('locked', on);
  if (on) { t.classList.add('on'); clearTimeout(S.osdT); S.osdT = setTimeout(() => t.classList.remove('on'), 2500); } else showOsd();
}
// Boutons du bas : Verrouiller l'écran · Épisodes · Audio et sous-titres · Épisode suivant (ou Qualité pour une chaîne).
export function tchTools() {
  const t = $('.tch', S.pv), box = $('.tch-tools', t), it = S.queue[S.qi];
  if (!it) return;
  box.innerHTML = '';
  const add = (icon, label, fn) => { const b = h(`<button class="tch-tool">${icon}<span>${label}</span></button>`); b.onclick = (e) => { e.stopPropagation(); fn(); }; box.appendChild(b); };
  add(TI.lock, 'Verrouiller l’écran', () => tchLock(true));
  if ((it.type === 'ep' || it.type === 'live') && S.queue.length > 1) add(TI.eps, it.type === 'live' ? 'Chaînes' : 'Épisodes', () => { clearTimeout(S.osdT); episodesPanel(); });
  // Audio et sous-titres : pistes seulement. La roue : qualité de l'image (chaînes à plusieurs qualités) et sous-titres activés / désactivés.
  add(TI.cc, 'Audio et sous-titres', () => { clearTimeout(S.osdT); langDialog(); });  // (tactile uniquement : la télécommande passe par avPanel)
  if (chosen(it) || S.P.tracks().subs.length) add(TI.gear, 'Réglages', () => { clearTimeout(S.osdT); settingsPanel(); });
  if (it.type !== 'live' && S.qi < S.queue.length - 1) add(TI.next, 'Épisode suivant', () => go(1));
}
export function tchInit() {
  const t = $('.tch', S.pv), v = $('video', S.pv);
  const btn = (sel, fn) => { $(sel, t).onclick = (e) => { e.stopPropagation(); fn(); }; };
  btn('.tch-back', closePlayer);
  btn('.tch-pp', () => { v.paused ? v.play() : v.pause(); showOsd(); });
  btn('.tch-sk.b', () => tchSeek(-10));
  btn('.tch-sk.f', () => tchSeek(10));
  btn('.tch-rem', () => { if (t.classList.contains('behind')) goLive(); });
  btn('.tch-unlock', () => tchLock(false));
  v.addEventListener('play', tchSync); v.addEventListener('pause', tchSync); v.addEventListener('progress', tchSync);
  // Pause sur le direct : l'heure est retenue ; une pause longue (plus de 45 s) reprend là où tu t'es arrêté, grâce au replay du serveur.
  v.addEventListener('pause', () => { const it = S.queue[S.qi]; if (it && it.type === 'live' && !lv.busy && !v.ended) { lv.pausedAt = lvWall(t, v); lv.pausedReal = Date.now(); } });
  v.addEventListener('play', () => {
    const it = S.queue[S.qi];
    if (it && it.type === 'live' && lv.pausedAt && !lv.busy && Date.now() - lv.pausedReal > 45000 && canReplay(it)) playReplay(lv.pausedAt);
    lv.pausedAt = 0;
  });
  // Barre de progression : on fait glisser le point rouge ; la lecture se place au relâchement.
  const seek = $('.tch-seek', t), track = $('.tch-track', t);
  const at = (e) => { const r = track.getBoundingClientRect(); return Math.max(0, Math.min(1, (e.touches[0].clientX - r.left) / Math.max(1, r.width))); };
  const tip = h('<div class="tch-tip"></div>'); track.appendChild(tip);
  let lsT = 0, lsPlay = false;
  // Aperçu en direct : pendant le glissement la vidéo elle-même suit le doigt (en pause, un saut toutes les 110 ms, image-clé la plus proche si possible).
  const show = (f, live) => {
    $('.tch-fill', t).style.width = f * 100 + '%'; $('.tch-dot', t).style.left = f * 100 + '%';
    tip.textContent = fmt(f * v.duration); tip.style.left = f * 100 + '%'; tip.classList.add('on');
    const now = performance.now();
    if (live && now - lsT > 110) { lsT = now; const x = f * v.duration; if (v.fastSeek) v.fastSeek(x); else v.currentTime = x; }
  };
  // Direct : on fait glisser le point sur la barre du programme ; au relâchement, retour à cette heure (cache, replay) ou au direct.
  const liveAt = (f) => {
    const w = lvWindow(S.queue[S.qi]); if (!w) return 0;
    const T = w.start + f * (w.end - w.start);
    $('.tch-fill', t).style.width = f * 100 + '%'; $('.tch-dot', t).style.left = f * 100 + '%';
    tip.textContent = T >= nowSec() - 12 ? 'Direct' : hm(T); tip.style.left = f * 100 + '%'; tip.classList.add('on');
    t._lt = T; return T;
  };
  seek.addEventListener('touchstart', (e) => { if (S.queue[S.qi] && S.queue[S.qi].type === 'live' && t.classList.contains('lbar')) { t._drag = true; t._live = true; clearTimeout(S.osdT); liveAt(at(e)); return; } if (!v.duration || !isFinite(v.duration)) return; t._drag = true; clearTimeout(S.osdT); lsPlay = !v.paused; v.pause(); show(at(e), true); }, { passive: true });
  seek.addEventListener('touchmove', (e) => { if (t._drag) { if (t._live) liveAt(at(e)); else show(at(e), true); } }, { passive: true });
  seek.addEventListener('touchend', () => {
    if (!t._drag) return;
    if (t._live) { t._drag = false; t._live = false; tip.classList.remove('on'); lvSeekWall(t._lt); showOsd(); return; }
    const f = parseFloat($('.tch-fill', t).style.width) / 100;
    t._drag = false; tip.classList.remove('on'); v.currentTime = f * v.duration; if (lsPlay) v.play(); showOsd();
  }, { passive: true });
  seek.addEventListener('touchcancel', () => { if (t._live) { t._drag = false; t._live = false; tip.classList.remove('on'); showOsd(); return; } t._drag = false; tip.classList.remove('on'); if (lsPlay) v.play(); showOsd(); }, { passive: true });
}

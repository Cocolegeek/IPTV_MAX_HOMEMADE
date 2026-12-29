// Fin d’une lecture : retour à la fiche, et la suite proposée quand la vidéo est allée au bout (épisode suivant, sinon titres similaires).
import * as api from './api.js';
import { focus, current } from './nav.js';
import { $, h } from './dom.js';
import { S } from './state.js';
import { app } from './app.js';
import { rowEl, titleOf2 } from './rows.js';
import { infoReady } from './heroui.js';
import { verId } from './library.js';
import { open, backToCard, leaveFor, similarTo, episodesOf } from './detailui.js';
import { play, saveProgress } from './playback.js';

// Épisode qui suit `ep`, saisons suivantes comprises (la file du lecteur s’arrête à la fin d’une saison).
async function nextEpisode(ep) {
  try {
    const info = infoReady(ep.parent) || await api.seriesInfo(S.acct, verId(ep.parent));
    const seasons = Object.keys(info.seasons);
    let n = seasons.indexOf(String(ep.season));
    if (n < 0) return null;
    let q = episodesOf(ep.parent, info, seasons[n]);
    let at = q.findIndex((x) => String(x.id) === String(ep.id));
    if (at < 0) at = q.findIndex((x) => String(x.num) === String(ep.num)); // version changée entre-temps
    at += 1;
    if (!at) return null;
    while (at >= q.length) {
      if (++n >= seasons.length) return null;
      q = episodesOf(ep.parent, info, seasons[n]); at = 0;
    }
    return { q, at };
  } catch { return null; }
}

// `it` : le titre qui était à l’écran ; `ended` : la vidéo est allée au bout.
export async function afterPlayback(it, ended) {
  const back = S.retFiche; S.retFiche = null;
  backToCard();
  if (!back || !back.it || !it || it.type === 'live') return;
  const next = ended && it.type === 'ep' ? await nextEpisode(it) : null;
  if (next) saveProgress(it, 1, 1, next.q[next.at]); // la fiche et « Reprendre » pointent sur l’épisode suivant
  // Fiche ouverte depuis une autre (titre similaire) : celle du dessous est remise d’abord, la flèche « retour » reste.
  const prev = back.prev, st = prev && prev._st, fe = prev && prev._fe;
  if (prev) app.appendChild(prev);
  const shown = open(back.it);
  const all = document.querySelectorAll('.modal.detail'), fiche = all[all.length - 1];
  fiche.classList.add('back'); // déjà vue : pas d’animation d’entrée
  fiche._sy = back.sy; fiche._cy = back.cy; fiche._enter = 0;
  if (prev) { prev._st = st; prev._fe = fe; }
  await shown;
  if (back.ep && it.type === 'ep' && fiche.isConnected && document.documentElement.classList.contains('side')) { const r = [...fiche.querySelectorAll('#eps .ep')].filter((e) => e._ep === it.season + '/' + it.num)[0]; if (r) focus(r, false); }
  if (ended && fiche.isConnected && !S.playing) endScreen(it, fiche, next);
}

function endScreen(it, fiche, next) {
  const base = it.type === 'ep' ? it.parent : it;
  const m = h('<div class="modal endnext"><div class="en-bg"></div><button data-f class="btn d-close" aria-label="Retour à la fiche">✕</button><div class="en-body"></div></div>');
  const from = current(), x = $('.d-close', m), body = $('.en-body', m), bg = $('.en-bg', m);
  const setBg = (u) => { if (u && !bg.style.backgroundImage) bg.style.backgroundImage = `url("${u}")`; };
  m._close = () => { m.remove(); if (from && from.isConnected) focus(from, false); };
  x.onclick = m._close;
  setBg((base.tmdb && base.tmdb.backdrop) || base.backdrop);
  app.appendChild(m);
  if (next) {
    const e = next.q[next.at];
    const box = h('<div class="en-next"><h2>Épisode suivant</h2><h1></h1><p></p><button data-f class="btn primary">▶ Lire</button></div>');
    $('h1', box).textContent = e.ept || `Épisode ${e.num}`;
    $('p', box).textContent = `${titleOf2(base)}  ·  Saison ${e.season}, épisode ${e.num}`;
    $('button', box).onclick = () => { m.remove(); leaveFor(fiche); play(e, next.q, next.at); };
    body.appendChild(box);
    focus($('button', box), false);
  } else focus(x, false);
  if (next) return;
  similarTo(base).then(({ items, backdrop }) => {
    if (!m.isConnected) return;
    setBg(backdrop);
    if (!items.length) return;
    const row = rowEl({ title: base.type === 'series' ? 'Séries similaires' : 'Films similaires', items });
    row.classList.add('near');
    row.addEventListener('click', (e) => { const c = e.target.closest ? e.target.closest('.card') : null; if (c && c._item) { m._close(); open(c._item); } });
    body.appendChild(row);
    const first = $('.card', row);
    if (first && current() === x) focus(first, false);
  });
}

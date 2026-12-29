// Bouton « Télécharger » des fiches et page « Téléchargements ».
import * as dl from './downloads.js';
import * as api from './api.js';
import { h, esc } from './dom.js';
import { S } from './state.js';
import { app } from './app.js';
import { play, src, titleOf } from './playback.js';
import { confirmPop, toast } from './ui.js';

const ICON = (d) => `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const I_DL = ICON('<path d="M12 4v11m-5-4 5 5 5-5M5 20h14"/>');
const I_OK = ICON('<path d="m5 12.5 4.5 4.5L19 7.5"/>');
const I_PAUSE = ICON('<path d="M9 5v14M15 5v14"/>');

/** Ce qui est gardé de l'élément (assez pour le relancer hors connexion, sans le catalogue). */
function snap(x) {
  if (x.type === 'ep') {
    const p = x.parent || {};
    return { type: 'ep', id: x.id, ext: x.ext, name: x.name, season: x.season, num: x.num, ept: x.ept, parent: { type: 'series', id: p.id, name: p.name, tmdb: p.tmdb ? { title: p.tmdb.title, lang: p.tmdb.lang, year: p.tmdb.year } : null } };
  }
  return { type: 'movie', id: x.id, ext: x.ext, name: x.name, tmdb: x.tmdb ? { title: x.tmdb.title, lang: x.tmdb.lang, year: x.tmdb.year } : null };
}
// Film en plusieurs versions : c'est la version choisie qui est téléchargée (et retrouvée).
const kx = (x) => { if (x.type !== 'movie') return x; const v = src(x); return { ...x, id: v.id, ext: v.ext || x.ext, vars: null }; };
const state = (x) => { const r = dl.get(x); return r ? r.state : ''; };
const pct = (r) => (r && r.total ? Math.min(99, Math.floor((r.done * 100) / r.total)) : 0);

function toggle(x0, poster) {
  const x = kx(x0);
  const r = dl.get(x), st = r && r.state;
  if (st === 'run') return dl.pause(x);
  if (st === 'pause' || st === 'error') return dl.resume(x);
  if (st === 'done') return confirmPop('Supprimer le téléchargement', titleOf(x.type === 'ep' ? x.parent : x) + ' sera retiré de cet appareil.', 'Supprimer', () => dl.remove(x), false, 'Garder');
  if (S.acct && S.acct.demo) return toast('Téléchargement indisponible en démo');
  const s = src(x), url = api.streamUrl(S.acct, x.type === 'ep' ? { ...x, type: 'series' } : s, S.st);
  dl.freeSpace().then((free) => { if (free && free < 1.5e9) toast('Peu de place sur l’appareil'); });
  dl.start({ ...x, id: x.id, ext: s.ext || x.ext }, url, { item: snap(x), title: x.type === 'ep' ? titleOf(x.parent) : titleOf(x), sub: x.type === 'ep' ? `S${x.season} É${x.num}${x.ept ? ' · ' + x.ept : ''}` : '', poster: poster || '' });
  toast('Téléchargement lancé');
}

/** `compact` : seulement l'icône (ligne d'épisode). */
export function dlButton(x, compact, poster) {
  if (!dl.canDownload) return null;
  const b = h(`<button class="btn dl-b${compact ? ' compact' : ''}" aria-label="Télécharger"></button>`);
  const draw = () => {
    const r = dl.get(kx(x)), st = state(kx(x));
    const [ic, tx, aria] = st === 'done' ? [I_OK, 'Téléchargé', 'Téléchargé, supprimer'] : st === 'run' ? [I_PAUSE, pct(r) + ' %', 'Téléchargement en cours, mettre en pause'] : st === 'pause' ? [I_DL, 'En pause ' + pct(r) + ' %', 'Reprendre le téléchargement'] : st === 'error' ? [I_DL, 'Reprendre', 'Reprendre le téléchargement'] : [I_DL, 'Télécharger', 'Télécharger'];
    b.innerHTML = ic + (compact ? (st === 'run' || st === 'pause' ? '<i>' + pct(r) + '</i>' : '') : `<span>${tx}</span>`);
    b.setAttribute('aria-label', aria);
    b.classList.toggle('on', st === 'done');
    if (!b.isConnected && b._seen) off();
  };
  const off = dl.onDownloads(draw);
  b.onclick = (e) => { e.stopPropagation(); toggle(x, poster); };
  draw();
  setTimeout(() => { b._seen = true; }, 0);
  return b;
}

/** Page « Téléchargements » : progression, place occupée, lecture et suppression. */
export function downloadsView() {
  const m = h(`<div class="modal about pop"><div class="ab-in"><div class="cp-head"><h2>Téléchargements</h2><button data-f class="btn d-close" aria-label="Fermer">✕</button></div>
    <div class="ab-body scroll-y"><p class="ab-note dl-sum"></p><div class="dl-list"></div></div></div></div>`);
  const list = m.querySelector('.dl-list'), sum = m.querySelector('.dl-sum');
  const draw = () => {
    if (!m.isConnected && m._on) return off();
    const rs = dl.all();
    sum.textContent = rs.length ? `${dl.size(dl.totalSize())} sur cet appareil. Les téléchargements se mettent en pause pendant une lecture.` : 'Rien de téléchargé. Ouvre un film ou un épisode et touche « Télécharger ».';
    list.innerHTML = '';
    rs.forEach((r) => {
      const st = r.state, p = pct(r);
      const row = h(`<div class="dl-row"><div class="dl-t"><b>${esc(r.title)}</b><small>${esc([r.sub, st === 'done' ? dl.size(r.total) : st === 'run' ? p + ' %' : st === 'error' ? 'Interrompu' : 'En pause ' + p + ' %'].filter(Boolean).join(' · '))}</small>${st === 'done' ? '' : `<div class="dl-bar"><i style="width:${p}%"></i></div>`}</div>
        <button data-f class="btn dl-go">${st === 'done' ? 'Lire' : st === 'run' ? 'Pause' : 'Reprendre'}</button><button data-f class="btn dl-rm" aria-label="Supprimer">✕</button></div>`);
      const x = r.item;
      row.querySelector('.dl-go').onclick = () => { if (st === 'done') { m.remove(); play(x, [x], 0); } else toggle(x); };
      row.querySelector('.dl-rm').onclick = () => confirmPop('Supprimer le téléchargement', r.title + ' sera retiré de cet appareil.', 'Supprimer', () => dl.removeKey(r.key), false, 'Garder');
      list.appendChild(row);
    });
  };
  const off = dl.onDownloads(draw);
  m.querySelector('.d-close').onclick = () => { off(); m.remove(); };
  draw(); m._on = true;
  app.appendChild(m);
}

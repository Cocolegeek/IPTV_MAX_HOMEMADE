// Bouton « Télécharger » des fiches et page « Téléchargements ».
import * as dl from './downloads.js';
import * as api from './api.js';
import { h, esc } from './dom.js';
import { S } from './state.js';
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

/** Onglet « Téléchargements » : place occupée, puis une affiche par film ou épisode (anneau de progression, taille), un toucher lit ou reprend. */
export function downloadsPane(pane) {
  pane.classList.add('dlp');
  pane.innerHTML = '<section class="dl-page"><h1>Téléchargements</h1><div class="dl-store"></div><div class="dl-grid"></div></section>';
  const store = pane.querySelector('.dl-store'), grid = pane.querySelector('.dl-grid');
  let free = 0;
  dl.freeSpace().then((f) => { free = f; draw(); });
  const draw = () => {
    if (!pane.isConnected && pane._on) return off();
    const rs = dl.all(), used = dl.totalSize();
    store.innerHTML = rs.length || free ? `<div class="dl-meter"><i style="width:${free ? Math.min(100, Math.max(2, (used * 100) / (used + free))) : 0}%"></i></div><small>${esc(dl.size(used))} utilisés${free ? ' · ' + esc(dl.size(free)) + ' libres' : ''}</small>` : '';
    if (!rs.length) { grid.innerHTML = `<div class="dl-empty">${ICON('<path d="M12 4v11m-5-4 5 5 5-5M5 20h14"/>')}<b>Rien de téléchargé</b><p>Ouvre un film ou un épisode et touche « Télécharger » : il sera là, sans connexion.</p></div>`; return; }
    grid.innerHTML = '';
    rs.forEach((r) => {
      const st = r.state, p = pct(r), done = st === 'done';
      const art = r.poster ? `style="background-image:url('${String(r.poster).replace(/'/g, '%27')}')"` : '';
      const c = h(`<div class="dl-card"><button data-f class="dl-art${done ? ' done' : ''}" ${art} aria-label="${esc(done ? 'Lire ' + r.title : r.title)}">
        ${done ? '<span class="dl-play">' + ICON('<path d="M8 5v14l11-7z" fill="currentColor"/>') + '</span>' : `<span class="dl-ring"><svg viewBox="0 0 36 36"><circle cx="18" cy="18" r="15.5"/><circle class="v" cx="18" cy="18" r="15.5" stroke-dasharray="${(p * 97.4) / 100} 97.4"/></svg><em>${st === 'run' ? I_PAUSE : st === 'pause' || st === 'error' ? ICON('<path d="M8 5v14l11-7z" fill="currentColor"/>') : ''}</em></span>`}</button>
        <div class="dl-info"><div><b>${esc(r.title)}</b><small>${esc([r.sub, done ? dl.size(r.total) : st === 'run' ? p + ' %' : st === 'error' ? 'Interrompu' : 'En pause · ' + p + ' %'].filter(Boolean).join(' · '))}</small></div><button data-f class="dl-more" aria-label="Supprimer">${ICON('<path d="M5 7h14M10 7V5h4v2m-6 0 .7 12h6.6L16 7"/>')}</button></div></div>`);
      c.querySelector('.dl-art').onclick = () => { if (done) play(r.item, [r.item], 0); else toggle(r.item); };
      c.querySelector('.dl-more').onclick = () => confirmPop('Supprimer le téléchargement', r.title + (r.sub ? ' (' + r.sub + ')' : '') + ' sera retiré de cet appareil.', 'Supprimer', () => dl.removeKey(r.key), false, 'Garder');
      grid.appendChild(c);
    });
  };
  const off = dl.onDownloads(draw);
  draw(); pane._on = true;
}

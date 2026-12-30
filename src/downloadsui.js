// Bouton « Télécharger » des fiches et page « Téléchargements ».
import * as dl from './downloads.js';
import * as api from './api.js';
import { h, esc } from './dom.js';
import { S } from './state.js';
import { app, downloadsOnly, leaveDownloads } from './app.js';
import { focus, current } from './nav.js';
import { progOf, epResume } from './library.js';
import { details } from './tmdb.js';
import { loadMarks } from './introdb.js';
import { hours, clock, epName } from './format.js';
import { play, src, titleOf } from './playback.js';
import { confirmPop, toast } from './ui.js';

const ICON = (d) => `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const I_DL = ICON('<path d="M12 4v11m-5-4 5 5 5-5M5 20h14"/>');
const I_OK = ICON('<path d="m5 12.5 4.5 4.5L19 7.5"/>');
const I_PAUSE = ICON('<path d="M9 5v14M15 5v14"/>');

/** Ce qui est gardé de l'élément (assez pour le relancer hors connexion, sans le catalogue). */
const cut = (t, n) => { t = String(t || ''); return t.length > n ? t.slice(0, n).replace(/\s+\S*$/, '') + '…' : t; };
const brief = (x) => ({ id: x.id, name: x.name, tid: +x.tid || 0, plot: cut((x.tmdb && x.tmdb.plot) || x.plot, 700), rating: +((x.tmdb && x.tmdb.rating) || x.rating) || 0, tmdb: x.tmdb ? { title: x.tmdb.title, lang: x.tmdb.lang, year: x.tmdb.year, id: x.tmdb.id, kind: x.tmdb.kind } : null });
function snap(x) {
  if (x.type === 'ep') return { type: 'ep', id: x.id, ext: x.ext, name: x.name, season: x.season, num: x.num, ept: x.ept, plot: cut(x.plot, 400), dur: x.dur || '', img: x.img || '', parent: { type: 'series', ...brief(x.parent || {}) } };
  return { type: 'movie', ext: x.ext, ...brief(x) };
}
// Fiche (résumé, année, note, genres) et repères d'intro / générique, gardés avec le fichier pour servir sans réseau. L'un après l'autre, en fond.
let filling = false;
async function complete() {
  if (filling || !navigator.onLine) return;
  filling = true;
  try {
    for (const r of dl.all()) {
      if (r.info) continue;
      const x = r.item, base = x.type === 'ep' ? x.parent || {} : x, d = await details(base).catch(() => null);
      if (d && !(base.tid > 0)) base.tid = d.id;
      const m = await loadMarks(x).catch(() => null);
      if (m) x.marks = m;
      if (!navigator.onLine) break;
      const rate = +((d && d.rating) || base.rating) || 0;
      dl.amend(r, { info: { plot: cut((d && d.plot) || base.plot, 700), meta: [(d && d.year) || (base.tmdb && base.tmdb.year) || '', x.type === 'ep' ? '' : hours(d && d.runtime), ((d && d.genres) || []).slice(0, 2).join(', '), rate > 0 && rate < 10 ? '★ ' + rate.toFixed(1).replace('.', ',') : ''].filter(Boolean).join('  ·  ') } });
    }
  } finally { filling = false; }
}
// Film en plusieurs versions : c'est la version choisie qui est téléchargée (et retrouvée).
const kx = (x) => { if (x.type !== 'movie') return x; const v = src(x); return { ...x, id: v.id, ext: v.ext || x.ext, vars: null }; };
const state = (x) => { const r = dl.get(x); return r ? r.state : ''; };
const pct = (r) => (r && r.total ? Math.min(99, Math.floor((r.done * 100) / r.total)) : 0);

const urlOf = (x) => api.streamUrl(S.acct, x.type === 'ep' ? { ...x, type: 'series' } : x, S.st);
const posterOf = (x) => { const p = x.type === 'ep' ? x.parent || {} : x; return p.tmdbPoster || p.poster || ''; };
function enqueue(x) {
  dl.start(x, urlOf(x), { item: snap(x), title: titleOf(x.type === 'ep' ? x.parent : x), sub: x.type === 'ep' ? `S${x.season} É${x.num}${x.ept && epName(x.ept, x.parent && x.parent.name, x.num) !== 'Épisode ' + x.num ? ' · ' + epName(x.ept, x.parent && x.parent.name, x.num) : ''}` : '', poster: posterOf(x), still: (x.type === 'ep' && x.img) || '' });
  setTimeout(complete, 400);
}
const lowSpace = () => dl.freeSpace().then((free) => { if (free && free < 1.5e9) toast('Il reste peu de place sur l’appareil', 3500); });
const demo = () => { if (!(S.acct && S.acct.demo)) return false; toast('Téléchargement indisponible en démo'); return true; };
/** Lance le téléchargement choisi dans la feuille des versions (ou le reprend) ; déjà là : on le dit seulement. */
export function launch(x0) {
  const st = state(kx(x0));
  if (st === 'done' || st === 'run' || st === 'wait') return toast('Déjà téléchargé ou en cours');
  toggle(x0);
}
/** Adresse du fichier d'un film (version `v`) ou d'un épisode. */
export const fileUrl = (x, v) => urlOf(v ? { ...x, id: v.id, ext: v.ext || x.ext, vars: null } : x);
function toggle(x0) {
  const x = kx(x0), st = state(x);
  if (st === 'run' || st === 'wait') return dl.pause(x);
  if (st === 'pause' || st === 'error') return dl.resume(x);
  if (st === 'done') return confirmPop('Supprimer le téléchargement', titleOf(x.type === 'ep' ? x.parent : x) + ' sera retiré de cet appareil.', 'Supprimer', () => dl.remove(x), false, 'Garder');
  if (demo()) return;
  lowSpace();
  enqueue(x);
  toast('Téléchargement lancé');
}
/** Saison ou série entière : les épisodes déjà là sont passés, les autres se suivent un par un. */
export function downloadMany(eps) {
  if (demo()) return;
  const todo = eps.filter((x) => !['done', 'run', 'wait'].includes(state(x)));
  if (!todo.length) return toast('Déjà téléchargé ou en cours');
  lowSpace();
  todo.forEach((x) => (dl.get(x) ? dl.resume(x) : enqueue(x)));
  toast(todo.length > 1 ? todo.length + ' épisodes ajoutés, un à la fois' : 'Téléchargement lancé');
}
/** Bouton rond de l'en-tête des épisodes : coché quand toute la saison affichée est sur l'appareil. `eps()` rend ses épisodes. */
export function seasonButton(eps, onTap) {
  if (!dl.canDownload) return null;
  const b = h('<button data-f class="btn dl-b compact dl-season"></button>');
  b.paint = () => {
    const all = eps(), ok = all.length > 0 && all.every((x) => state(x) === 'done');
    b.innerHTML = ok ? I_OK : I_DL;
    b.classList.toggle('on', ok);
    b.setAttribute('aria-label', ok ? 'Saison téléchargée' : 'Télécharger la saison');
    if (!b.isConnected && b._seen) off();
  };
  const off = dl.onDownloads(b.paint);
  b.onclick = () => onTap(b);
  b.paint();
  setTimeout(() => { b._seen = true; }, 0);
  return b;
}

/** Ce qui se passe, en un mot : vide pendant un téléchargement qui avance. */
const word = (r) => (r.state === 'wait' ? (r.error === 'wifi' ? 'En attente du Wi-Fi' : r.error === 'reseau' ? 'En attente du réseau' : 'En attente')
  : r.state === 'error' ? (r.error === 'Place insuffisante' ? r.error : r.error === 'HTTP 404' ? 'Refusé par le serveur' : 'Interrompu') : r.state === 'pause' ? 'En pause' : '');
const percent = (r) => (r.total ? pct(r) + '\u00a0%' : '');
const say = (r) => (r.state === 'done' ? dl.size(r.total) : [word(r), dl.amount(r), r.done ? percent(r) : ''].filter(Boolean).join(' · ') || 'Démarrage…');
/** Ligne d'avancement : Mo reçus sur le total, pourcentage, barre. `rec()` rend le téléchargement ; cachée quand il n'y en a pas ou qu'il est fini. */
function progressLine(rec) {
  const el = h('<div class="dl-line hidden"><span><b></b><em></em></span><div class="dl-bar"><i></i></div></div>');
  el._draw = () => {
    const r = rec(), on = !!r && r.state !== 'done';
    el.classList.toggle('hidden', !on);
    if (!on) return;
    el.querySelector('b').textContent = [word(r), dl.amount(r)].filter(Boolean).join(' · ') || 'Démarrage…';
    el.querySelector('em').textContent = r.done ? percent(r) : '';
    el.querySelector('i').style.width = (r.total ? Math.min(100, (r.done * 100) / r.total) : 0) + '%';
    el.classList.toggle('still', r.state !== 'run');
    el.classList.toggle('nobar', !r.total);
  };
  el._draw();
  return el;
}

/** `b.line` : ligne d'avancement à placer sous la rangée de boutons (ou dans la ligne de l'épisode). `compact` : seulement l'icône (ligne d'épisode). `ask(bouton)` : ouvre le choix de la version quand rien n'est encore téléchargé. */
export function dlButton(x, compact, ask) {
  if (!dl.canDownload) return null;
  const b = h(`<button ${compact ? '' : 'data-f '}class="btn dl-b${compact ? ' compact' : ''}" aria-label="Télécharger"></button>`);
  b.line = progressLine(() => dl.get(kx(x)));
  const draw = () => {
    const r = dl.get(kx(x)), st = state(kx(x));
    b.line._draw();
    const [ic, tx, aria] = st === 'done' ? [I_OK, 'Téléchargé', 'Téléchargé, supprimer'] : st === 'wait' ? [I_PAUSE, 'En attente', 'En attente, mettre en pause'] : st === 'run' ? [I_PAUSE, pct(r) + ' %', 'Téléchargement en cours, mettre en pause'] : st === 'pause' ? [I_DL, 'En pause ' + pct(r) + ' %', 'Reprendre le téléchargement'] : st === 'error' ? [I_DL, 'Reprendre', 'Reprendre le téléchargement'] : [I_DL, 'Télécharger', 'Télécharger'];
    b.innerHTML = ic + (compact ? (st === 'run' || st === 'pause' ? '<i>' + pct(r) + '</i>' : '') : `<span class="lb">${tx}</span>`);
    b.setAttribute('aria-label', aria);
    b.classList.toggle('on', st === 'done');
    if (!b.isConnected && b._seen) off();
  };
  const off = dl.onDownloads(draw);
  b.onclick = (e) => { e.stopPropagation(); if (ask && !state(kx(x))) ask(b); else toggle(x); };
  b._draw = draw;
  draw();
  setTimeout(() => { b._seen = true; }, 0);
  return b;
}

// ---------- page « Téléchargements » ----------
const I_TRASH = ICON('<path d="M5 7h14M10 7V5h4v2m-6 0 .7 12h6.6L16 7"/>');
const I_GO = ICON('<path d="M8 5v14l11-7z" fill="currentColor"/>');
const busy = (r) => r.state === 'run' || r.state === 'wait';
const frac = (r) => (r.state === 'done' ? 1 : r.total ? Math.min(0.99, r.done / r.total) : 0);
const cssUrls = (list) => list.map((u) => `url("${u.replace(/["\\]/g, (c) => '%' + c.charCodeAt(0).toString(16))}")`);
// Sans affiche : un dégradé propre au titre, comme sur l'accueil.
const paintArt = (el, title, urls) => { let n = 0; for (const c of title) n = (n * 31 + c.charCodeAt(0)) % 360; el.style.backgroundImage = [...cssUrls(urls), `linear-gradient(160deg, hsl(${n},38%,30%), hsl(${(n + 40) % 360},42%,14%))`].join(','); };
const RING = '<span class="dl-ring"><svg viewBox="0 0 36 36"><circle cx="18" cy="18" r="15.5"/><circle class="v" cx="18" cy="18" r="15.5"/></svg><em></em></span>';
const ringTo = (el, f) => { const v = el.querySelector('.v'); if (v) v.setAttribute('stroke-dasharray', (f * 97.4).toFixed(1) + ' 97.4'); };
const epOrder = (a, b) => a.item.season - b.item.season || a.item.num - b.item.num;

// Une affiche par film ; les épisodes d'une même série sont réunis dès le deuxième.
function entries() {
  const out = [], bySeries = new Map();
  dl.all().forEach((r) => {
    if (r.item.type !== 'ep') return out.push({ id: r.key, rs: [r] });
    const id = 's' + ((r.item.parent && r.item.parent.id) || r.title);
    if (bySeries.has(id)) return bySeries.get(id).rs.push(r);
    const e = { id, rs: [r] };
    bySeries.set(id, e); out.push(e);
  });
  out.forEach((e) => { if (e.rs.length > 1) e.rs.sort(epOrder); });
  return out;
}
function watch(r) {
  const x = r.item;
  if (x.type !== 'ep') { const p = progOf(x); return play(x, [x], 0, p && p.t > 30 && p.d - p.t > 90 ? p.t : 0); }
  // Les épisodes déjà là s'enchaînent, même sans réseau.
  const q = dl.all().filter((o) => o.state === 'done' && o.item.type === 'ep' && o.title === r.title).sort(epOrder).map((o) => o.item);
  play(x, q, q.indexOf(x), epResume(x.parent, x.season, x.num));
}
const drop = (title, rs) => confirmPop('Supprimer le téléchargement', title + ' sera retiré de cet appareil.', 'Supprimer', () => rs.forEach((r) => dl.removeKey(r.key)), false, 'Garder');

/** Affiches, anneau de progression, taille ; un toucher lit, met en pause ou reprend. Rien n'est redessiné pendant l'avancement, seuls les chiffres changent. */
export function downloadsPane(pane) {
  pane.classList.add('dlp');
  pane.innerHTML = '<section class="dl-page"><h1>Téléchargements</h1><div class="dl-store hidden"><div class="dl-meter"><i></i></div><small></small></div>' + (dl.hasWifiChoice ? '<button data-f class="dl-wifi" role="switch"><span>Télécharger en Wi-Fi seulement</span><i></i></button>' : '') + '<div class="dl-grid"></div></section>';
  const wf = pane.querySelector('.dl-wifi');
  if (wf) { const paint = () => { wf.classList.toggle('on', dl.wifiOnly()); wf.setAttribute('aria-checked', String(dl.wifiOnly())); }; wf.onclick = () => { dl.setWifiOnly(!dl.wifiOnly()); paint(); }; paint(); }
  if (downloadsOnly()) { const b = h('<button data-f class="btn dl-login">Se connecter</button>'); b.onclick = leaveDownloads; pane.querySelector('h1').insertAdjacentElement('afterend', b); }
  const store = pane.querySelector('.dl-store'), grid = pane.querySelector('.dl-grid');
  let free = 0, sig = null, cards = [];
  const refree = () => dl.freeSpace().then((f) => { free = f; draw(); });
  const card = (e) => {
    const one = e.rs.length === 1 ? e.rs[0] : null, title = e.rs[0].title;
    const c = h(`<div class="dl-card"><button data-f class="dl-art">${one && one.state === 'done' ? '<span class="dl-play">' + I_GO + '</span>' : one ? RING : '<span class="dl-n"></span>' + RING}<span class="dl-st hidden"></span></button><div class="dl-info"><button data-f class="dl-ttl" aria-label="Fiche de ${esc(title)}"><b>${esc(title)}</b><small></small></button><button data-f class="dl-more" aria-label="Supprimer ${esc(title)}">${I_TRASH}</button></div></div>`);
    const art = c.querySelector('.dl-art');
    art.classList.toggle('done', !!one && one.state === 'done');
    paintArt(art, title, dl.posterUrls(e.rs[0]));
    art.setAttribute('aria-label', one && one.state === 'done' ? 'Lire ' + title : title);
    art.onclick = () => (one ? (one.state === 'done' ? watch(one) : toggle(one.item)) : seriesView(e.id));
    c.querySelector('.dl-ttl').onclick = () => (e.rs[0].item.type === 'ep' ? seriesView(e.id) : filmView(e.rs[0].key));
    c.querySelector('.dl-more').onclick = () => drop(one && one.sub ? title + ' (' + one.sub.split(' · ')[0] + ')' : one ? title : title + ' (' + e.rs.length + ' épisodes)', e.rs);
    return c;
  };
  const fill = (c, e) => {
    const one = e.rs.length === 1 ? e.rs[0] : null, done = e.rs.filter((r) => r.state === 'done'), ring = c.querySelector('.dl-ring');
    // Sur l'affiche : l'état et le pourcentage ; dessous : les Mo reçus sur le total (pour une série, ceux de l'épisode en cours).
    const code = (r) => r.sub.split(' · ')[0].replace(' ', '\u00a0'), at = one || e.rs.filter((r) => r.state === 'run')[0] || e.rs.filter((r) => r.state === 'wait')[0] || e.rs.filter((r) => r.state !== 'done')[0];
    const all = !at || at.state === 'done', st = c.querySelector('.dl-st');
    st.classList.toggle('hidden', all);
    if (!all) st.textContent = [one || at.state !== 'run' ? '' : code(at), word(at), at.done ? percent(at) : ''].filter(Boolean).join(' · ') || 'Démarrage…';
    c.querySelector('small').textContent = (one ? [code(one), all ? dl.size(one.total) : dl.amount(one)] : all ? [e.rs.length + ' épisodes', dl.size(done.reduce((n, r) => n + r.total, 0))]
      : [done.length + '\u00a0sur\u00a0' + e.rs.length + '\u00a0épisodes', dl.amount(at)]).filter(Boolean).join(one || all ? ' · ' : '\n');
    if (one) { if (ring) { ringTo(c, frac(one)); ring.querySelector('em').innerHTML = busy(one) ? I_PAUSE : I_DL; } return; }
    c.querySelector('.dl-n').textContent = e.rs.length + ' ép.';
    ring.classList.toggle('hidden', done.length === e.rs.length);
    ringTo(c, e.rs.reduce((n, r) => n + frac(r), 0) / e.rs.length);
    ring.querySelector('em').textContent = done.length + '/' + e.rs.length;
  };
  const draw = () => {
    if (!pane.isConnected && pane._on) return off();
    const es = entries(), used = dl.totalSize();
    store.classList.toggle('hidden', !es.length);
    store.querySelector('i').style.width = (free ? Math.min(100, Math.max(1, (used * 100) / (used + free))) : 0) + '%';
    store.querySelector('small').textContent = dl.size(used) + ' utilisés' + (free ? ' · ' + dl.size(free) + ' libres' : '');
    if (wf) wf.classList.toggle('hidden', !es.length);
    // Refait seulement quand la liste ou un état change ; sinon les mêmes boutons restent en place (un appui n'est jamais perdu).
    const now = es.map((e) => e.id + ':' + (e.rs.length > 1 ? 'n' : e.rs[0].state === 'done')).join();
    if (now !== sig) {
      const at = current(), n = at && grid.contains(at) ? [...grid.querySelectorAll('[data-f]')].indexOf(at) : -1;
      if (sig !== null) setTimeout(refree, 800);
      sig = now;
      grid.innerHTML = '';
      cards = es.map((e) => grid.appendChild(card(e)));
      if (!es.length) grid.appendChild(h(`<div class="dl-empty">${I_DL}<b>Rien de téléchargé</b><p>Ouvre un film ou une série et touche « Télécharger » : tu les retrouveras ici, même sans connexion.</p></div>`));
      if (n >= 0) { const f = grid.querySelectorAll('[data-f]'); if (f.length) focus(f[Math.min(n, f.length - 1)], false); }
    }
    es.forEach((e, i) => fill(cards[i], e));
  };
  const off = dl.onDownloads(draw);
  draw(); pane._on = true;
  refree();
  complete();
}

// Une série : ses épisodes téléchargés, en plein écran sur téléphone.
function seriesView(id) {
  const find = () => entries().filter((e) => e.id === id)[0];
  const e0 = find(), title = e0.rs[0].title, last = current();
  const m = h(`<div class="modal dl-series"><div class="ds-in scroll-y"><div class="ds-head"><button data-f class="btn ds-back" aria-label="Retour">${ICON('<path d="m14.5 5-7 7 7 7"/>')}</button><div><h2>${esc(title)}</h2><small></small></div><button data-f class="btn ds-all"></button><button data-f class="dl-more ds-rm" aria-label="Tout supprimer">${I_TRASH}</button></div><p class="ds-meta"></p><p class="ds-plot"></p><div class="ds-list"></div></div></div>`);
  const list = m.querySelector('.ds-list'), all = m.querySelector('.ds-all');
  let sig = null, rows = [];
  const row = (r) => {
    const x = r.item, el = h(`<div class="ds-row"><button data-f class="ds-go"><span class="ds-th"><span>${esc(x.num)}</span></span><span class="ds-t"><b>${esc(x.num + '. ' + epName(x.ept, x.parent && x.parent.name, x.num))}</b><small></small><em>${esc(x.plot || '')}</em><span class="dl-bar"><i></i></span></span><span class="ds-ic"></span></button><button data-f class="dl-more" aria-label="Supprimer l’épisode ${esc(x.num)}">${I_TRASH}</button></div>`);
    if (r.still || r.poster) { el.querySelector('.ds-th').classList.add('on'); paintArt(el.querySelector('.ds-th'), title, r.still ? [r.still, ...dl.posterUrls(r)] : dl.posterUrls(r)); }
    el.querySelector('.ds-go').onclick = () => { const o = dl.get(x); if (!o) return; if (o.state === 'done') { m._close(); watch(o); } else toggle(x); };
    el.querySelector('.dl-more').onclick = () => drop(title + ' (S' + x.season + ' É' + x.num + ')', [r]);
    return el;
  };
  const draw = () => {
    if (!m.isConnected && m._on) return off();
    const e = find();
    if (!e) return m._close();
    const seasons = new Set(e.rs.map((r) => String(r.item.season))), done = e.rs.filter((r) => r.state === 'done'), wait = e.rs.filter((r) => r.state === 'pause' || r.state === 'error'), go = e.rs.filter(busy);
    m.querySelector('.ds-head small').textContent = (e.rs.length > 1 ? e.rs.length + ' épisodes' : '1 épisode') + ' · ' + dl.size(e.rs.reduce((n, r) => n + (r.state === 'done' ? r.total : r.done || 0), 0));
    all.classList.toggle('hidden', done.length === e.rs.length);
    about(m, e.rs.filter((r) => r.info)[0]);
    all.textContent = go.length ? 'Pause' : 'Reprendre';
    all.onclick = () => (go.length ? go : wait).forEach((r) => (go.length ? dl.pause(r.item) : dl.resume(r.item)));
    const now = e.rs.map((r) => r.key).join();
    if (now !== sig) {
      sig = now; list.innerHTML = ''; rows = [];
      let s = null;
      e.rs.forEach((r) => {
        if (seasons.size > 1 && r.item.season !== s) list.appendChild(h(`<h3>Saison ${esc(r.item.season)}</h3>`));
        s = r.item.season;
        rows.push(list.appendChild(row(r)));
      });
    }
    e.rs.forEach((r, i) => {
      const el = rows[i], end = r.state === 'done';
      el.querySelector('small').textContent = [end ? clock(r.item.dur) : '', say(r)].filter(Boolean).join(' · ');
      el.querySelector('.dl-bar').classList.toggle('hidden', end || !r.total);
      el.querySelector('.dl-bar i').style.width = frac(r) * 100 + '%';
      if (el._st !== r.state) { el._st = r.state; el.querySelector('.ds-ic').innerHTML = end ? I_GO : busy(r) ? I_PAUSE : I_DL; }
    });
  };
  const off = dl.onDownloads(draw);
  m._close = () => { off(); m.remove(); if (last && last.isConnected) focus(last); };
  m.querySelector('.ds-back').onclick = m._close;
  m.querySelector('.ds-rm').onclick = () => { const e = find(); drop(title + ' (' + e.rs.length + ' épisodes)', e.rs); };
  m.addEventListener('click', (ev) => { if (ev.target === m) m._close(); });
  app.appendChild(m);
  draw(); m._on = true;
  focus(m.querySelector('.ds-go'), false, true);
}
const about = (m, r) => { const i = (r && r.info) || {}; m.querySelector('.ds-meta').textContent = i.meta || ''; m.querySelector('.ds-plot').textContent = i.plot || ''; };

// Un film : sa fiche gardée sur l'appareil (affiche, résumé, année, durée, note).
function filmView(key) {
  const r = dl.all().filter((x) => x.key === key)[0], last = current();
  if (!r) return;
  const m = h(`<div class="modal dl-series"><div class="ds-in ds-film scroll-y"><div class="ds-head"><button data-f class="btn ds-back" aria-label="Retour">${ICON('<path d="m14.5 5-7 7 7 7"/>')}</button><div><h2>${esc(r.title)}</h2><small></small></div></div>
    <div class="ds-body"><div class="ds-poster"></div><div class="ds-txt"><p class="ds-meta"></p><p class="ds-plot"></p><div class="ds-line"></div><div class="ds-acts"><button data-f class="btn primary ds-play"></button><button data-f class="btn ds-del">Supprimer</button></div></div></div></div></div>`);
  paintArt(m.querySelector('.ds-poster'), r.title, dl.posterUrls(r));
  const go = m.querySelector('.ds-play'), line = m.querySelector('.ds-line').appendChild(progressLine(() => dl.get(r.item)));
  const draw = () => {
    if (!m.isConnected && m._on) return off();
    if (!dl.get(r.item)) return m._close();
    line._draw();
    const p = progOf(r.item);
    m.querySelector('.ds-head small').textContent = r.state === 'done' ? dl.size(r.total) : '';
    go.textContent = r.state === 'done' ? (p && p.t > 30 && p.d - p.t > 90 ? 'Reprendre' : 'Lecture') : busy(r) ? 'Mettre en pause' : 'Reprendre le téléchargement';
    about(m, r);
  };
  const off = dl.onDownloads(draw);
  m._close = () => { off(); m.remove(); if (last && last.isConnected) focus(last); };
  go.onclick = () => { if (r.state === 'done') { m._close(); watch(r); } else toggle(r.item); };
  m.querySelector('.ds-del').onclick = () => drop(r.title, [r]);
  m.querySelector('.ds-back').onclick = m._close;
  m.addEventListener('click', (ev) => { if (ev.target === m) m._close(); });
  app.appendChild(m);
  draw(); m._on = true;
  focus(go, false, true);
}

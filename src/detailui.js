// Fiche d’un film ou d’une série, acteurs, saisons, titres proches.
import * as api from './api.js';
import { details, person, cleanTitle, nice, episodeStills } from './tmdb.js';
import { createIndex, norm } from './search.js';
import { focus, current } from './nav.js';
import { $, h, esc } from './dom.js';
import { cleanCat } from './channels.js';
import { progOf, verId, setVer } from './library.js';
import { epName, hours, born, fmt } from './format.js';
import { S } from './state.js';
import { toast } from './ui.js';
import { hash, infoReady } from './heroui.js';
import { app } from './app.js';
import { likeButton, rowEl, titleOf2, cardEl, wireCards, seen, getImage } from './rows.js';
import { pushRecent } from './livetv.js';
import { play, chosen, rememberQ, liveQueue } from './playback.js';

// ---------- ouverture d'un élément ----------
// Titres proches : ceux que TMDB suggère et que ton catalogue contient ; à défaut, les mieux notés de la même catégorie.
// Les n premiers selon `cmp`, comme « trier puis garder n » mais sans trier 50 000 titres (une seule passe) ; à égalité l'ordre d'origine est conservé.
export function top(list, n, cmp) {
  const out = [];
  for (let i = 0; i < list.length; i++) {
    const x = list[i];
    if (out.length === n && cmp(x, out[n - 1]) >= 0) continue;
    let j = out.length;
    if (j < n) out.push(x); else j = n - 1;
    while (j > 0 && cmp(x, out[j - 1]) < 0) { out[j] = out[j - 1]; j--; }
    out[j] = x;
  }
  return out;
}
export const byAdded = (a, b) => b.added - a.added, byRating = (a, b) => b.rating - a.rating;
const titleSt = new WeakMap(); // liste -> { map, at } : dictionnaire des titres, un par liste (films / séries)
function titleState(list) { let t = titleSt.get(list); if (!t) titleSt.set(list, (t = { list, map: new Map(), at: 0, t: 0 })); return t; }
function fillTitles(t, to) {
  const list = t.list, map = t.map;
  for (; t.at < to; t.at++) { // titre affiché, puis les autres noms du même titre (original, autre langue) réunis avec lui
    const x = list[t.at];
    [cleanTitle(x.name).title].concat(x.alt || []).forEach((n) => { const k = norm(n); if (!k) return; const l = map.get(k); if (!l) map.set(k, [x]); else if (l[l.length - 1] !== x) l.push(x); });
  }
}
// Construit en arrière-plan par tranches (la première fiche ouverte n'attend plus 50 000 titres) ; terminé d'un coup si on en a besoin avant.
export function titleMap(list) {
  const t = titleState(list);
  if (t.at < list.length) { clearTimeout(t.t); t.t = 0; fillTitles(t, list.length); }
  return t.map;
}
export function warmTitles(list, then) {
  const t = titleState(list);
  const run = () => { t.t = 0; fillTitles(t, Math.min(list.length, t.at + 700)); if (t.at < list.length) t.t = setTimeout(run, 20); else if (then) then(); };
  if (t.at < list.length) { if (!t.t) t.t = setTimeout(run, 20); } else if (then) then();
}
// Titres à proposer quand la vidéo est finie : les proches, complétés au besoin par les mieux notés pour ne jamais proposer un écran vide.
export async function similarTo(it) {
  const d = await details(it).catch(() => null);
  const out = nearInCatalog(it, d).filter((x) => x.id !== it.id);
  if (out.length < 6) {
    const have = new Set(out.map((x) => x.id)).add(it.id);
    top((it.type === 'series' ? S.cat.series : S.cat.movies).filter((x) => !have.has(x.id)), 14 - out.length, byRating).forEach((x) => out.push(x));
  }
  return { items: out, backdrop: d && d.backdrop };
}
export const episodesOf = (series, info, s) => info.seasons[s].map((x) => ({ type: 'ep', id: x.id, ext: x.ext, name: `${series.name} · S${s}E${x.num}`, key: 'ep' + x.id, parent: series, season: s, num: x.num, ept: epName(x.title, series.name, x.num) }));
function nearInCatalog(it, d) {
  const list = it.type === 'series' ? S.cat.series : S.cat.movies;
  const map = titleMap(list);
  const out = [], seen = new Set([it]);
  ((d && d.near) || []).forEach((n) => [n.title, n.original].forEach((t) => {
    const l = t && map.get(norm(t));
    const x = l && l[0];
    if (x && !seen.has(x)) { seen.add(x); out.push(x); }
  }));
  if (out.length < 8) (() => { const l = list.filter((x) => cleanCat(x.catName) === cleanCat(it.catName) && !seen.has(x)); return top(l, 14 - out.length, byRating); })().forEach((x) => out.push(x));
  return out.slice(0, 20);
}
// Défilement latéral (rangées d'affiches, puces de groupes, similaires) : fondu sur le bord qui cache la suite, et petite flèche pour avancer
// ou reculer à la souris (au pavé tactile, le défilement à deux doigts marche déjà). Visible seulement sur PC (voir style.css).
export function rowHints(sc, host) {
  if (!sc || !host || sc._hints) return;
  sc._hints = 1;
  const arrow = (side, label, d) => h(`<button class="rh-arrow ${side}" aria-label="${label}" tabindex="-1"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg></button>`);
  const L = arrow('l', 'Précédents', 'M15 4.5 7.5 12l7.5 7.5'), R = arrow('r', 'Suivants', 'M9 4.5 16.5 12 9 19.5');
  const fl = h('<div class="rh-fade l"></div>'), fr = h('<div class="rh-fade r"></div>');
  [fl, fr, L, R].forEach((e) => host.appendChild(e));
  const upd = () => {
    if (!sc.isConnected || !sc.clientWidth) return;
    host.classList.toggle('can-l', sc.scrollLeft > 8);
    host.classList.toggle('can-r', sc.scrollLeft < sc.scrollWidth - sc.clientWidth - 8);
    // Les fondus couvrent la hauteur de la rangée ; les flèches se centrent sur la première affiche (ou puce).
    const hr = host.getBoundingClientRect(), r = sc.getBoundingClientRect();
    fl.style.top = fr.style.top = (r.top - hr.top) + 'px';
    fl.style.height = fr.style.height = r.height + 'px';
    const c = sc.querySelector('.art, .chip, .btn');
    const cr = c ? c.getBoundingClientRect() : r;
    L.style.top = R.style.top = Math.round(cr.top - hr.top + cr.height / 2 - 24) + 'px';
  };
  const go = (dir) => {
    const to = Math.max(0, Math.min(sc.scrollWidth - sc.clientWidth, sc.scrollLeft + dir * sc.clientWidth * 0.85));
    if (sc.scrollTo && 'scrollBehavior' in document.documentElement.style) sc.scrollTo({ left: to, behavior: 'smooth' }); else sc.scrollLeft = to;
  };
  L.onclick = () => go(-1);
  R.onclick = () => go(1);
  let t = 0;
  sc.addEventListener('scroll', () => { if (!t) t = requestAnimationFrame(() => { t = 0; upd(); }); }, { passive: true });
  host.addEventListener('mouseenter', upd);
  addEventListener('resize', upd);
  [30, 300, 1200, 3000].forEach((ms) => setTimeout(upd, ms)); // les affiches arrivent par lots
}
const nearArrows = (row) => rowHints($('.row-scroll', row), row);
function matchCredits(credits) {
  const mine = [], rest = [], seen = new Set();
  credits.forEach((c) => {
    const l = [c.title, c.original].reduce((a, t) => a || (t && titleMap(c.kind === 'movie' ? S.cat.movies : S.cat.series).get(norm(t))), null);
    let x = null;
    if (l) x = (c.year && l.filter((y) => String(cleanTitle(y.name).year || '') === c.year)[0]) || l[0];
    if (x && !seen.has(x)) { seen.add(x); mine.push(x); } else if (!x) rest.push(c);
  });
  return { mine, rest };
}
// Recherche plus souple d'un titre de sa filmographie dans le catalogue (titre français ou original, année à un an près).
const kindIdx = {};
function creditLookup(c) {
  const kind = c.kind === 'movie' ? 'movies' : 'series';
  if (!kindIdx[kind] || kindIdx[kind].cat !== S.cat) kindIdx[kind] = { cat: S.cat, s: createIndex(S.cat[kind], titleOf2) };
  const want = [c.title, c.original].filter(Boolean).map(norm);
  const close = (t, w) => t === w || (t.indexOf(w + ' ') === 0 && (w.indexOf(' ') > 0 || w.length >= 8)) || (w.indexOf(t + ' ') === 0 && (t.indexOf(' ') > 0 || t.length >= 8));
  for (const q of [c.title, c.original]) {
    if (!q) continue;
    for (const r of kindIdx[kind].s(q, 6)) {
      const y = String(cleanTitle(r.item.name).year || '');
      if (want.some((w) => close(norm(titleOf2(r.item)), w)) && (!c.year || !y || Math.abs(+y - +c.year) <= 1)) return r.item;
    }
  }
  return null;
}
// Fiches film / acteur : une seule à la fois. Ouvrir un film depuis un acteur (ou un acteur depuis un film…) remplace la fiche affichée au lieu de
// s'empiler ; fermer revient là où l'on était avant la toute première fiche (même affiche, même défilement). Renvoie l'élément où rendre le focus.
function takeOver(m) {
  const old = [...document.querySelectorAll('.modal.detail')];
  const origin = old.length ? old[0]._origin : current();
  const mn = document.querySelector('#main');
  m.addEventListener('mousedown', (e) => { if (e.target === m && m._close) m._close(); }); // aperçu PC : un clic à côté de la fenêtre la ferme (en pleine page la fiche couvre tout, donc jamais déclenché)
  m._sy = old.length ? old[0]._sy : (mn ? mn.scrollTop : 0); // position de la page au moment d'ouvrir la fiche (celle de dessous si une fiche en remplace une autre)
  // Fiche remplacée par une autre (film → acteur → film…) : la précédente est gardée de côté, une flèche en haut à gauche y revient (m._back).
  const prev = old.length ? old[old.length - 1] : null;
  if (prev) {
    prev._st = (prev.querySelector('.d-card') || {}).scrollTop || 0; prev._fe = current();
    m._prev = prev;
    const b = h('<button data-f class="btn d-back" aria-label="Retour à la fiche précédente"><svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5M11 6l-6 6 6 6"/></svg></button>');
    const x = m.querySelector('.d-close'); if (x) x.insertAdjacentElement('afterend', b); else m.appendChild(b);
    m._back = () => {
      m.remove();
      app.appendChild(prev);
      const c = prev.querySelector('.d-card'); if (c) c.scrollTop = prev._st;
      if (prev._fe && prev._fe.isConnected) focus(prev._fe, false);
    };
    b.onclick = () => m._back();
  }
  old.forEach((o) => o.remove());
  m._origin = origin;
  return origin;
}
// Le menu reste visible par-dessus les fiches (film, série, acteur) : choisir un onglet les ferme.
export function dropDetails() { document.querySelectorAll('.modal.detail').forEach((o) => o.remove()); }
// Fermeture d'une fiche : on revient exactement au même endroit de la page (sans la remonter), la sélection reprend sur l'affiche d'origine.
// Affiche d'origine retrouvée même si la liste a été redessinée entre-temps (résultats de recherche, rangées rafraîchies) : même titre = même affiche.
function sameCard(c) {
  if (!c) return null;
  if (c.isConnected) return c;
  const it = c._item; if (!it) return null;
  return [...document.querySelectorAll('#main .card')].filter((x) => x._item && x._item.id === it.id && x._item.type === it.type)[0] || null;
}
// Lecture lancée depuis une fiche : on la quitte en la retenant, pour y revenir à la fermeture du lecteur (voir endscreen.js).
export function leaveFor(m) { S.retCard = m._origin || null; S.retFiche = { it: m._item, prev: m._prev, sy: m._sy }; m.remove(); }
export function backToCard() {
  const c = sameCard(S.retCard); S.retCard = null;
  if (c) { focus(c, false); c.scrollIntoView && c.scrollIntoView({ block: 'nearest', inline: 'nearest' }); }
}
function closeDetail(m, last) {
  const mn = document.querySelector('#main');
  m.remove();
  const lc = sameCard(last) || sameCard(m._origin);
  if (lc) focus(lc, false);
  if (mn && m._sy != null) mn.scrollTop = m._sy;
  // Une rangée ajoutée entre-temps (favoris, reprise) a pu pousser l'affiche hors de l'écran.
  if (lc && lc.getBoundingClientRect) { const r = lc.getBoundingClientRect(); if (r.bottom > innerHeight - 8 || r.top < 70) lc.scrollIntoView({ block: 'center', inline: 'nearest' }); }
}
export async function actorView(a) {
  if (!a || !a.id || $('.modal.actor[data-pid="' + a.id + '"]')) return;
  const m = h(`<div class="modal detail actor" data-pid="${esc(a.id)}"><div class="d-card scroll-y"><div class="d-body"><div class="a-head"><div class="a-ph"></div><div class="a-main"><h1>${esc(a.name)}</h1><div class="meta"></div><p class="a-bio"></p></div></div><div class="a-list"><div class="sk-list"><i class="sk sk-line"></i><i class="sk sk-line" style="width:70%"></i></div></div></div><button data-f class="btn d-close" aria-label="Fermer">✕</button></div></div>`);
  const last = takeOver(m);
  m._close = () => closeDetail(m, last);
  app.appendChild(m);
  $('.d-close', m).onclick = m._close;
  const ph = $('.a-ph', m);
  if (a.photo) getImage(a.photo, (u) => { ph.style.backgroundImage = `url("${u.replace(/"/g, '%22')}")`; ph.classList.add('on'); }); else ph.classList.add('none');
  focus($('.d-close', m), false);
  const p = await person(a.id);
  if (!m.parentNode) return;
  const box = $('.a-list', m);
  if (!p) { box.innerHTML = '<p class="meta">Filmographie indisponible (TMDB injoignable).</p>'; return; }
  if (p.photo && !a.photo) getImage(p.photo, (u) => { ph.style.backgroundImage = `url("${u.replace(/"/g, '%22')}")`; ph.classList.remove('none'); ph.classList.add('on'); });
  $('.meta', m).textContent = [p.job === 'Acting' ? 'Acteur' : p.job, born(p.born), p.place].filter(Boolean).join('  ·  ');
  const bio = $('.a-bio', m);
  bio.textContent = p.bio.length > 520 ? p.bio.slice(0, 520).replace(/\s+\S*$/, '') + '…' : p.bio;
  const { mine, rest: rest0 } = matchCredits(p.credits);
  // Ce qui n'a pas été reconnu tel quel est recherché plus souplement dans le catalogue : ces titres deviennent des affiches cliquables.
  const rest = [];
  rest0.forEach((c) => { const x = creditLookup(c); if (x && mine.indexOf(x) < 0) mine.push(x); else if (!x) rest.push(c); });
  box.innerHTML = '';
  if (mine.length) {
    box.appendChild(h(`<h3>Dans ton catalogue <span>${mine.length}</span></h3>`));
    const g = h('<div class="grid a-grid"></div>');
    wireCards(g);
    const f = document.createDocumentFragment();
    mine.forEach((it) => f.appendChild(cardEl(it)));
    g.appendChild(f);
    box.appendChild(g);
    // Télécommande / clavier : la première affiche est sélectionnée. Au toucher, la page reste en haut (photo, nom, biographie).
    if (!document.documentElement.classList.contains('touch') && !(window.matchMedia && matchMedia('(max-width:640px)').matches)) focus($('.card', g), false);
  } else box.appendChild(h('<p class="meta">Aucun de ses films ou séries n’est dans ton catalogue pour l’instant.</p>'));
  if (rest.length) {
    box.appendChild(h(`<h3>Autres films et séries <span>${rest.length}</span></h3>`));
    const ul = h('<ul class="a-rest">' + rest.slice(0, 40).map((c, i) => `<li data-i="${i}"><i>${esc(c.year || '')}</i><b>${esc(nice(c.title))}</b><small>${esc(c.role || '')}${c.kind === 'tv' ? (c.role ? ' · ' : '') + 'série' : ''}</small></li>`).join('') + '</ul>');
    // Un titre absent du catalogue le dit au toucher, au lieu de rester muet.
    ul.addEventListener('click', (e) => {
      const li = e.target.closest ? e.target.closest('li') : null;
      const c = li && rest[+li.dataset.i];
      if (c) toast('« ' + c.title + ' » n’est pas dans ton catalogue');
    });
    box.appendChild(ul);
  }
}
// Fiche complète : synopsis, genres, durée, réalisation, distribution avec photos, avis, titres proches.
// Résumé court (3 lignes) avec « Voir plus » seulement s'il est tronqué.
function plotMore(m) {
  const p = $('.plot', m), b = $('.more', m); if (!p || !b) return;
  requestAnimationFrame(() => {
    if (!m.parentNode) return;
    const open = p.classList.contains('open');
    b.classList.toggle('hidden', !open && p.scrollHeight <= p.clientHeight + 1);
    if (!b._w) { b._w = 1; b.onclick = () => { const o = p.classList.toggle('open'); b.textContent = o ? 'Voir moins' : 'Voir plus'; }; }
  });
}
// Bande-annonce (YouTube, par TMDB) : ouverte dans l'application YouTube ou le navigateur de l'appareil.
function trailerButton(m, key) {
  const put = () => {
    const act = $('.actions', m);
    if (!m.parentNode || !act || $('.trailer', act)) return;
    const b = h('<button data-f class="btn trailer">Bande-annonce</button>');
    b.onclick = () => window.open('https://www.youtube.com/watch?v=' + encodeURIComponent(key), '_blank', 'noopener');
    const like = $('.like', act);
    if (like) act.insertBefore(b, like.nextSibling); else act.appendChild(b);
  };
  m._trailer = put; // les boutons d'une série sont redessinés quand on change de version
  if ($('.actions .like', m)) put();
}
async function fillDetails(m, it, infoP) {
  const [d, pi] = await Promise.all([details(it), infoP]);
  if (!m.parentNode) return;
  const i = (it.type === 'series' ? (pi && pi.info) : pi) || {};
  const x = $('.d-extra', m);
  const plot = (d && d.plot) || i.plot || i.description || it.plot || '';
  if (plot) $('.plot', m).textContent = plot;
  plotMore(m);
  const r = +((d && d.rating) || i.rating || it.rating) || 0;
  const meta = [(d && d.year) || String(i.releasedate || i.releaseDate || '').slice(0, 4), r > 0 && r < 10 ? '★ ' + r.toFixed(1) : '', hours(d && d.runtime) || i.duration || '', ((d && d.genres) || String(i.genre || '').split(/[,|/;]/).map((g) => g.trim()).filter(Boolean)).slice(0, 3).join(', ') || cleanCat(it.catName).split(/\s*\|\s*/).join(', '), it.note].filter(Boolean).join('  ·  ');
  $('.meta', m).textContent = meta;
  if (d && d.tagline) $('.tag', m).textContent = d.tagline;
  const poster = (d && d.poster) || i.movie_image || i.cover || it.tmdbPoster || it.poster;
  const pic = $('.d-poster', m);
  if (poster && pic) { pic.classList.remove('none'); getImage(poster, (u) => { pic.style.backgroundImage = `url("${u.replace(/"/g, '%22')}")`; pic.classList.add('on'); }); }
  else if (pic) pic.classList.add('none');
  const bd = (d && d.backdrop) || [].concat(i.backdrop_path || [])[0];
  if (bd && !(it.tmdb && it.tmdb.backdrop)) { $('.d-bg', m).style.backgroundImage = `url("${bd}")`; m.classList.add('has-bd'); }
  if (d && d.trailer) trailerButton(m, d.trailer);
  const director = (d && d.director && d.director.length ? d.director.join(', ') : i.director) || '';
  let html = '';
  const acts = $('.actions', m);
  const credit = (label, v) => { const c = h(`<p class="credit"><b>${label}</b> ${esc(v)}</p>`); acts.parentNode.insertBefore(c, acts); };
  if (director) credit(it.type === 'series' ? 'Création' : 'Réalisation', director);
  if (!(d && d.cast && d.cast.length) && i.cast) credit('Avec', String(i.cast).split(',').slice(0, 8).join(', '));
  if (d && d.cast && d.cast.length) {
    html += '<h3>Distribution</h3><div class="cast">' + d.cast.map((c, n) => `<div class="c"${c.id ? ` data-f data-i="${n}" role="button" aria-label="Voir la filmographie de ${esc(c.name)}"` : ''}><div class="ph"${c.photo ? ` style="background-image:url('${c.photo}')"` : ''}></div><b>${esc(c.name)}</b><small>${esc(c.role || '')}</small></div>`).join('') + '</div>';
  }
  if (d && d.reviews && d.reviews.length) {
    html += '<h3>Avis</h3>' + d.reviews.map((v) => `<div class="rev"><b>${esc(v.author || 'Anonyme')}</b>${v.rating ? `<span>★ ${esc(v.rating)}/10</span>` : ''}<p>${esc(v.text)}${v.text.length >= 420 ? '…' : ''}</p></div>`).join('');
  }
  // Distribution, avis et « similaires » (beaucoup d'images) : construits une fois l'entrée de la fiche terminée, pour ne pas figer l'animation.
  const heavy = () => {
    if (!m.parentNode) return;
    x.innerHTML = html;
    const castBox = $('.cast', x);
    if (castBox) castBox.addEventListener('click', (e) => { const c = e.target.closest ? e.target.closest('.c[data-i]') : null; if (c) actorView(d.cast[+c.dataset.i]); });
    const near = nearInCatalog(it, d);
    if (near.length) {
      const row = rowEl({ title: it.type === 'series' ? 'Séries similaires' : 'Films similaires', items: near });
      row.classList.add('near');
      nearArrows(row);
      row.addEventListener('click', (e) => { const c = e.target.closest ? e.target.closest('.card') : null; if (c && c._item) open(c._item); });
      x.appendChild(row);
    }
  };
  const wait = (m._enter || 0) - Date.now();
  if (wait > 0) setTimeout(heavy, wait); else heavy();
}
export async function open(it, card) {
  if (it.type === 'live') { const q = liveQueue(it, card), at = q.indexOf(it); pushRecent(it); return play(it, at < 0 ? [it] : q, Math.max(0, at)); }
  const m = h(`<div class="modal detail"><div class="d-card scroll-y"><div class="d-bg"></div><div class="d-fade"></div><div class="d-body">
    <div class="d-head"><div class="d-poster"></div><div class="d-main">
    <h1>${esc(nice((it.tmdb && it.tmdb.title) || cleanTitle(it.name).title))}</h1>
    <div class="meta">${esc([(it.tmdb && it.tmdb.year) || '', ((it.tmdb && it.tmdb.rating) || it.rating) > 0 && ((it.tmdb && it.tmdb.rating) || it.rating) < 10 ? '★ ' + (+((it.tmdb && it.tmdb.rating) || it.rating)).toFixed(1) : '', cleanCat(it.catName), it.note].filter(Boolean).join('  ·  '))}</div>
    <p class="tag"></p>
    <div class="actions"></div>
    <p class="plot">${esc((it.tmdb && it.tmdb.plot) || it.plot || '')}</p><button data-f class="more hidden">Voir plus</button></div></div>
    <div id="eps"></div><div class="d-extra"></div></div><button data-f class="btn d-close" aria-label="Fermer">✕</button></div></div>`);
  m._item = it;
  const lastFocus = takeOver(m);
  m._enter = Date.now() + 420; // fin de l'animation d'entrée (voir `dRise` dans style.css)
  app.appendChild(m);
  if (!(it.tmdbPoster || it.poster)) $('.d-poster', m).classList.add('none');
  const bg = (it.tmdb && it.tmdb.backdrop) || it.backdrop;
  const dhue = it.hue != null ? it.hue : hash(it.name) % 360;
  m.classList.toggle('has-bd', !!bg);
  $('.d-bg', m).style.backgroundImage = bg ? `url("${bg}")` : `radial-gradient(120% 120% at 70% 20%, hsl(${dhue}, 50%, 30%), hsl(${dhue}, 40%, 8%))`;
  // Visuel et dégradé apparaissent ensemble, une fois l'image chargée (sinon le dégradé s'affiche seul, puis l'image arrive par-dessus).
  if (bg) { const im = new Image(), on = () => { im.onload = im.onerror = null; m.classList.add('bd-on'); }; im.onload = im.onerror = on; im.src = bg; setTimeout(on, 900); } else m.classList.add('bd-on');
  const warm = infoReady(it);
  const noInfo = () => ({ seasons: {}, info: {} });
  const infoP = warm ? Promise.resolve(warm) : it.type === 'series' ? api.seriesInfo(S.acct, verId(it)).catch(noInfo) : api.vodInfo(S.acct, it.id);
  plotMore(m);
  fillDetails(m, it, infoP);
  const close = () => closeDetail(m, lastFocus);
  m._close = close;
  $('.d-close', m).onclick = close;
  const act = $('.actions', m);
  if (it.type === 'movie') {
    const pr = progOf(it);
    const b = h(`<button data-f class="btn primary">▶ ${pr && pr.t > 30 ? 'Reprendre à ' + fmt(pr.t) : 'Lecture'}</button>`);
    b.onclick = () => { leaveFor(m); play(it, [it], 0, pr && pr.t); };
    act.appendChild(b); focus(b, false, document.documentElement.classList.contains('touch'));
    act.appendChild(likeButton(it));
    // Plusieurs versions du film : celle qui va démarrer est écrite, et se change ici (le lecteur retient le même choix).
    if (it.vars && it.vars.length > 1) {
      const vb = h('<button data-f class="btn ver-pick"></button>');
      const draw = () => { const v = chosen(it); vb.textContent = v.label + ' ▾'; vb.setAttribute('aria-label', 'Version : ' + v.label); };
      draw();
      vb.onclick = () => chooseSheet('Versions', it.vars.map((v) => [v.id, v.label, '']), chosen(it).id, (id) => { rememberQ(it, it.vars.filter((v) => String(v.id) === String(id))[0].id); draw(); }, vb);
      act.appendChild(vb);
    }
  } else {
    let info = await infoP;
    if (!m.parentNode) return; // fiche fermée pendant le chargement
    let turn = 0;
    const switchVer = async (id) => {
      setVer(it, id);
      const n = ++turn;
      const bar = m.querySelector('.sn-bar'); if (bar) bar.remove();
      act.innerHTML = ''; act.style.display = ''; $('#eps', m).innerHTML = '';
      focus($('.d-close', m), false);
      info = await api.seriesInfo(S.acct, id).catch(noInfo);
      if (m.parentNode && n === turn) render(true);
    };
    const render = (changed) => {
      const seasons = Object.keys(info.seasons);
      const eps = $('#eps', m);
      if (info.info && info.info.plot && !it.plot) { $('.plot', m).textContent = info.info.plot; plotMore(m); }
      const queueOf = (s) => episodesOf(it, info, s);
      const showSeason = (s) => {
        eps.innerHTML = '';
        const thumbs = [];
        info.seasons[s].forEach((e) => {
          const row = h(`<div data-f class="ep"><div class="eth"><div class="n">${esc(e.num)}</div></div><div class="et"><b>${esc(epName(e.title, it.name, e.num))}</b><small>${esc(e.dur || '')}</small><div class="pl">${esc(e.plot || '')}</div></div></div>`);
          row.onclick = () => { const q = queueOf(s), at = info.seasons[s].indexOf(e); leaveFor(m); play(q[at], q, at); };
          const th = $('.eth', row);
          const setTh = (u) => { th.style.backgroundImage = `url("${u.replace(/"/g, '%22')}")`; th.classList.add('on'); };
          if (e.img) getImage(e.img, setTh, () => thumbs.push([e, th, setTh]));
          else thumbs.push([e, th, setTh]);
          eps.appendChild(row);
        });
        // Épisodes sans vignette du serveur : images TMDB, sinon TVmaze.
        if (thumbs.length) episodeStills(it, s).then((st) => { thumbs.forEach(([e, th, setTh]) => { const u = st && st[e.num]; if (u && !th.classList.contains('on') && th.isConnected) getImage(u, setTh); }); });
      };
      // Dernier épisode regardé : bouton « Reprendre » (ou « Continuer » vers l'épisode suivant) en premier.
      const pr = progOf(it);
      const list = pr && pr.ep && info.seasons[pr.ep.season];
      let at = list ? list.findIndex((x) => String(x.id) === String(pr.ep.id)) : -1;
      if (list && at < 0) at = list.findIndex((x) => String(x.num) === String(pr.ep.num)); // repris depuis une autre version
      if (at >= 0) {
        const b = h(`<button data-f class="btn primary">▶ ${pr.t > 30 ? 'Reprendre' : 'Continuer'} S${esc(pr.ep.season)} · E${esc(pr.ep.num)}</button>`);
        b.onclick = () => { const q = queueOf(pr.ep.season); leaveFor(m); play(q[at], q, at, pr.t > 30 ? pr.t : 0); };
        act.appendChild(b);
      } else if (seasons.length && info.seasons[seasons[0]].length) {
        // Rien de regardé : bouton de lecture qui dit précisément ce qui va démarrer.
        const s0 = seasons[0], e0 = info.seasons[s0][0];
        const b = h(`<button data-f class="btn primary">▶ Jouer l'épisode ${esc(e0.num)} · Saison ${esc(s0)}</button>`);
        b.onclick = () => { const q = queueOf(s0); leaveFor(m); play(q[0], q, 0); };
        act.appendChild(b);
      }
      act.appendChild(likeButton(it));
      // Plusieurs versions (Multi, 4K, VF…) : le bouton dit laquelle est affichée et permet d'en changer.
      if (it.vars && it.vars.length > 1) {
        const curV = it.vars.filter((v) => v.id === verId(it))[0] || it.vars[0];
        const verBtn = h(`<button data-f class="btn ver-pick">${esc(curV.label)} ▾</button>`);
        verBtn.setAttribute('aria-label', 'Version : ' + curV.label);
        verBtn.onclick = () => chooseSheet('Versions', it.vars.map((v) => [v.id, v.label, '']), curV.id, (id) => { if (id !== curV.id) switchVer(id); }, verBtn);
        act.appendChild(verBtn);
      }
      const startS = at >= 0 ? pr.ep.season : seasons[0];
      const side = document.documentElement.classList.contains('side');
      if (side) {
        // Télévision : une rangée de pastilles « Saison N » entre les boutons et les épisodes. Gauche / droite change de saison (après une courte
        // pause, ou tout de suite avec OK), sans fenêtre à ouvrir ; bas mène aux épisodes de la saison affichée.
        if (seasons.length > 1) {
          const bar = h('<div class="gbar sn-bar"></div>');
          let curS = startS, dw = 0;
          seasons.forEach((x) => { const b = h(`<button data-f class="btn chip g sn${String(x) === String(curS) ? ' sel' : ''}">Saison ${esc(x)}</button>`); b._s = x; bar.appendChild(b); });
          const go = (b) => { if (String(b._s) === String(curS)) return; curS = b._s; bar.querySelectorAll('.g').forEach((y) => y.classList.toggle('sel', y === b)); showSeason(curS); };
          bar.addEventListener('click', (e) => { const b = e.target.closest ? e.target.closest('.g') : null; if (b) { clearTimeout(dw); go(b); } });
          bar.addEventListener('focusitem', (e) => { const b = e.target.closest ? e.target.closest('.g') : null; if (!b) return; clearTimeout(dw); dw = setTimeout(() => { if (b.classList.contains('focus')) go(b); }, 220); });
          eps.parentNode.insertBefore(bar, eps);
        }
      } else if (seasons.length > 3) {
        // Beaucoup de saisons : un seul bouton « Saison N ▾ » qui ouvre la liste, au lieu d'une rangée de boutons qui déborde.
        const sb = h('<button data-f class="btn season-pick"></button>');
        let curS = startS;
        const label = () => { sb.textContent = 'Saison ' + curS + ' ▾'; };
        label();
        sb.onclick = () => chooseSeason(seasons.map((x) => [x, info.seasons[x].length]), curS, (v) => { curS = v; label(); showSeason(v); }, sb);
        act.appendChild(sb);
      } else if (seasons.length > 1) seasons.forEach((s) => { const b = h(`<button data-f class="btn sb${String(s) === String(startS) ? ' sel' : ''}">Saison ${esc(s)}</button>`); b.onclick = () => { act.querySelectorAll('.sb').forEach((x) => x.classList.remove('sel')); b.classList.add('sel'); showSeason(s); }; act.appendChild(b); });
      if (seasons.length) showSeason(startS);
      // Télévision sans épisode à reprendre : la zone des boutons est vide, le focus va directement au premier épisode.
      if (!act.firstChild) { act.style.display = 'none'; focus($('.ep', eps) || $('.sn.sel', m), false, document.documentElement.classList.contains('touch')); } else focus(act.firstChild, false, document.documentElement.classList.contains('touch'));
      if (m._trailer) m._trailer();
      if (changed && $('.ver-pick', m)) focus($('.ver-pick', m), false);
    };
    render(false);
  }
}
// Liste des saisons (séries à nombreuses saisons) ou des versions : feuille qui apparaît et disparaît en fondu (opacité + translation seulement, rien qui recalcule la page).
function chooseSeason(list, cur, pick, from) {
  chooseSheet('Saisons', list.map(([v, n]) => [v, 'Saison ' + v, n + ' épisode' + (n > 1 ? 's' : '')]), cur, pick, from);
}
// Feuille de choix (saisons, versions) : [valeur, titre, détail].
function chooseSheet(title, list, cur, pick, from) {
  const m = h(`<div class="modal seasons"><div class="sn-bg"></div><div class="sn-sheet" role="listbox"><h3>${title}</h3><div class="sn-list scroll-y"></div></div></div>`);
  const box = $('.sn-list', m), last = from || current();
  list.forEach(([v, label, sub]) => {
    const on = String(v) === String(cur);
    const b = h(`<button data-f class="sn-item${on ? ' on' : ''}" role="option" aria-selected="${on}"><span>${esc(label)}</span><small>${esc(sub)}</small></button>`);
    b.onclick = () => { pick(v); m._close(); };
    box.appendChild(b);
  });
  // Fermeture : on retire tout de suite le rôle de fenêtre (Retour et flèches agissent déjà sur la fiche), puis le fondu se joue avant le retrait.
  m._close = () => {
    if (m._out) return;
    m._out = true;
    m.classList.remove('in', 'modal'); m.classList.add('out');
    if (last && last.isConnected) focus(last);
    setTimeout(() => m.remove(), 260);
  };
  $('.sn-bg', m).onclick = m._close;
  app.appendChild(m);
  void m.offsetWidth; // l'état de départ est dessiné avant d'ajouter « in » : le fondu démarre bien
  m.classList.add('in');
  // Au départ la feuille est encore décalée : le défilement automatique du focus se baserait sur cette position. On le remplace
  // par un centrage calculé sur la mise en page (indépendant de l'animation).
  const sel = $('.sn-item.on', m) || $('.sn-item', m);
  focus(sel, false);
  box.scrollTop = Math.max(0, sel.offsetTop - (box.clientHeight - sel.offsetHeight) / 2);
}

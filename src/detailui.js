// Fiche d’un film ou d’une série, acteurs, saisons, titres proches.
import { ahead } from './ahead.js';
import { dlButton, seasonButton, downloadMany, launch, fileUrl } from './downloadsui.js';
import { fileSize, sumSizes, sizeLabel } from './dlsize.js';
import { yearSpan, details, collection, person, byDate, cleanTitle, nice, episodeStills, episodePlots } from './tmdb.js';
import { createIndex, norm } from './search.js';
import { focus, current } from './nav.js';
import { $, h, esc } from './dom.js';
import { cleanCat } from './channels.js';
import { progOf, epPct, epResume, verId, setVer, keysOf } from './library.js';
import { langOf } from './tags.js';
import { epName, hours, clock, age, fmt } from './format.js';
import { kv } from './store.js';
import { S } from './state.js';
import { toast } from './ui.js';
import { trailerScreen } from './native.js';
import { hash } from './heroui.js';
import { info as ficheOf, infoReady, refresh } from './fiches.js';
import { app } from './app.js';
import { likeButton, whenSynced, rowEl, titleOf2, cardEl, wireCards, seen, getImage, epBar } from './rows.js';
import { pushRecent } from './livetv.js';
import { play, chosen, rememberQ, liveQueue } from './playback.js';

// Icônes au trait des fiches (même dessin partout, au lieu de caractères ▶ ▾ qui changent d'une police à l'autre).
const svg = (d, cls) => `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const I_PLAY = svg('<path d="M7 4.6v14.8c0 .8.9 1.3 1.6.8l11-7.4c.6-.4.6-1.2 0-1.6l-11-7.4C7.9 3.3 7 3.8 7 4.6z"/>', 'i-play');
const I_DOWN = svg('<path d="M6 9.5l6 6 6-6"/>', 'i-line'), I_NEXT = svg('<path d="M9.5 6l6 6-6 6"/>', 'i-line');
const I_TRAILER = svg('<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M10.2 9.3v5.4l4.6-2.7z"/>', 'i-line');
const I_CHECK = svg('<path d="M5.5 12.5l4.3 4.3 8.7-9.3"/>', 'i-line');
const onTouch = () => document.documentElement.classList.contains('touch');
const narrow = () => !!(window.matchMedia && matchMedia('(max-width:640px)').matches);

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
export const titlesReady = (list) => titleState(list).at >= list.length;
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
export const episodesOf = (series, info, s) => info.seasons[s].map((x) => ({ type: 'ep', id: x.id, ext: x.ext, name: `${series.name} · S${s}E${x.num}`, key: 'ep' + x.id, parent: series, season: s, num: x.num, ept: epName(x.title, series.name, x.num), img: x.img || '', ...(x.bitrate ? { bitrate: x.bitrate, duration_secs: x.duration_secs, duration: x.dur } : {}), plot: x.plot || '', dur: x.dur || '' }));
const sagaName = (n) => String(n || '').replace(/\s*[-–]?\s*[([]?(saga|collection)[)\]]?\s*$/i, '').replace(/^(saga|collection)\s*/i, '').trim();
// « Le Seigneur des anneaux : Le Retour du roi » → « Le Retour du roi » sous l'affiche (le nom de la saga est déjà le titre de la rangée) ; « Shrek 2 » reste entier.
export function sagaTitle(title, name) {
  if (!name || title.toLowerCase().indexOf(name.toLowerCase()) !== 0) return title;
  const m = /^\s*(?:\d+\s*)?[:,–-]\s*(.{3,})$/.exec(title.slice(name.length));
  return m ? m[1].charAt(0).toUpperCase() + m[1].slice(1) : title;
}
// Films d'une même collection TMDB présents dans le catalogue, dans l'ordre de sortie.
async function sagaInCatalog(it, coll) {
  const map = titleMap(S.cat.movies), out = [];
  ((await collection(coll.id)) || []).forEach((n) => {
    const l = [n.title, n.original].reduce((a, t) => a || (t && map.get(norm(t))), null), f = l && l[0];
    if (f && f !== it && out.indexOf(f) < 0) out.push(f);
  });
  return out;
}
function nearInCatalog(it, d, skip) {
  const list = it.type === 'series' ? S.cat.series : S.cat.movies;
  const map = titleMap(list);
  // Un titre n'apparaît qu'une fois : ni celui de la fiche, ni ceux de la saga (`skip`), ni une autre version du même.
  const name = (x) => norm(titleOf2(x));
  const out = [], seen = new Set([it].concat(skip || []).map(name));
  const take = (x) => { const k = name(x); if (!seen.has(k)) { seen.add(k); out.push(x); } };
  ((d && d.near) || []).forEach((n) => [n.title, n.original].forEach((t) => { const l = t && map.get(norm(t)); if (l && l[0]) take(l[0]); }));
  if (out.length < 8) top(list.filter((x) => cleanCat(x.catName) === cleanCat(it.catName)), 40, byRating).some((x) => { take(x); return out.length >= 14; });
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
    if (document.documentElement.classList.contains('istv')) return; // flèches et fondus réservés à la souris
    if (!sc.isConnected || !sc.clientWidth) return;
    host.classList.toggle('can-l', sc.scrollLeft > 8);
    host.classList.toggle('can-r', sc.scrollLeft < sc.scrollWidth - sc.clientWidth - 8);
    // Les fondus couvrent la hauteur de la rangée ; les flèches se centrent sur la première affiche (ou puce).
    const hr = host.getBoundingClientRect(), r = sc.getBoundingClientRect();
    fl.style.top = fr.style.top = (r.top - hr.top) + 'px';
    fl.style.height = fr.style.height = r.height + 'px';
    const c = sc.querySelector('.art, .ph, .chip, .btn');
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
    if (x && !seen.has(x)) { seen.add(x); mine.push({ it: x, c }); } else if (!x) rest.push(c);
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
// Hauteur d'une affiche à l'écran, sans compter son agrandissement (l'animation de sélection fausserait la mesure).
const topOf = (e) => (e && e.isConnected && e.parentElement ? e.parentElement.getBoundingClientRect().top + e.offsetTop : null);
function takeOver(m) {
  const old = [...document.querySelectorAll('.modal.detail')];
  const origin = old.length ? old[0]._origin : current();
  const mn = document.querySelector('#main');
  m.addEventListener('mousedown', (e) => { if (e.target === m && m._close) m._close(); }); // aperçu PC : un clic à côté de la fenêtre la ferme (en pleine page la fiche couvre tout, donc jamais déclenché)
  m._sy = old.length ? old[0]._sy : (mn ? mn.scrollTop : 0); // position de la page au moment d'ouvrir la fiche (celle de dessous si une fiche en remplace une autre)
  m._cy = old.length ? old[0]._cy : topOf(origin); // hauteur de l'affiche à l'écran
  // Fiche remplacée par une autre (film → acteur → film…) : la précédente est gardée de côté, une flèche en haut à gauche y revient (m._back).
  const prev = old.length ? old[old.length - 1] : null;
  if (prev) {
    prev._st = (prev.querySelector('.d-card') || {}).scrollTop || 0; prev._fe = current();
    m._prev = prev; m.classList.add('over');
    const b = h('<button data-f class="btn d-back" aria-label="Retour à la fiche précédente"><svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5M11 6l-6 6 6 6"/></svg></button>');
    const x = m.querySelector('.d-close'); if (x) x.insertAdjacentElement('afterend', b); else m.appendChild(b);
    m._back = () => {
      m.remove();
      prev.classList.add('back');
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
export function sameCard(c) {
  if (!c) return null;
  if (c.isConnected) return c;
  const it = c._item; if (!it) return null;
  // La même affiche peut être dans plusieurs rangées (« Regardées récemment ») : de préférence celle du même genre de rangée.
  const l = [...document.querySelectorAll('#main .card, #main .cr')].filter((x) => x._item && x._item.id === it.id && x._item.type === it.type);
  return l.filter((x) => !!x._resume === !!c._resume)[0] || l[0] || null;
}
// Lecture lancée depuis une fiche : on la quitte en la retenant, pour y revenir à la fermeture du lecteur (voir endscreen.js).
export function leaveFor(m, ep) { S.retCard = m._origin || null; S.retFiche = { it: m._item, prev: m._prev, sy: m._sy, cy: m._cy, ep }; m.remove(); }
export function backToCard() {
  // Match : la carte est restée en place, même si une autre chaîne a été vue entre-temps.
  const c = (S.retMt && S.retMt.isConnected && S.retMt) || sameCard(S.retCard); S.retCard = null; S.retMt = null;
  if (c) { focus(c, false); c.scrollIntoView && c.scrollIntoView({ block: 'nearest', inline: 'nearest' }); }
}
function closeDetail(m, last) {
  const mn = document.querySelector('#main');
  m.remove();
  // Télévision : court fondu entre la fiche et la page (une seule couche, qui ne reçoit aucune touche).
  if (document.documentElement.classList.contains('side')) { const v = h('<div class="veil" aria-hidden="true"></div>'); app.appendChild(v); setTimeout(() => v.remove(), 200); }
  const lc = sameCard(last) || sameCard(m._origin);
  if (lc) focus(lc, false);
  if (mn && m._sy != null) mn.scrollTop = m._sy;
  // L'affiche revient à la même hauteur, même si une rangée a été ajoutée ou retirée au-dessus.
  if (mn && lc && m._cy != null) { const d = topOf(lc) - m._cy; if (Math.abs(d) > 4) mn.scrollTop += d; }
  // Une rangée ajoutée entre-temps (favoris, reprise) a pu pousser l'affiche hors de l'écran.
  if (lc && lc.getBoundingClientRect) { const r = lc.getBoundingClientRect(); if (r.bottom > innerHeight - 8 || r.top < 70) lc.scrollIntoView({ block: 'center', inline: 'nearest' }); }
}
// Métier en français, accordé quand TMDB donne le genre (1 : femme, 2 : homme).
const JOBS = { Acting: ['Actrice', 'Acteur', 'Acteur·rice'], Directing: ['Réalisatrice', 'Réalisateur', 'Réalisation'], Writing: ['Scénariste'], Production: ['Productrice', 'Producteur', 'Production'], Creator: ['Créatrice', 'Créateur', 'Création'] };
const jobName = (p) => { const j = JOBS[p.job]; return !j ? '' : j[p.gender === 1 ? 0 : p.gender === 2 ? 1 : 2] || j[0]; };
export async function actorView(a) {
  if (!a || !a.id || $('.modal.actor[data-pid="' + a.id + '"]')) return;
  const m = h(`<div class="modal detail actor" data-pid="${esc(a.id)}"><div class="d-card scroll-y"><div class="d-body"><div class="a-head"><div class="a-ph"></div><div class="a-main"><h1>${esc(a.name)}</h1><div class="meta"></div></div></div><p class="a-bio"></p><button data-f class="more hidden">Voir plus</button><div class="a-list"><div class="sk-list"><i class="sk sk-line"></i><i class="sk sk-line" style="width:70%"></i></div></div></div><button data-f class="btn d-close" aria-label="Fermer">✕</button></div></div>`);
  const last = takeOver(m);
  m._close = () => closeDetail(m, last);
  app.appendChild(m);
  $('.d-close', m).onclick = m._close;
  const ph = $('.a-ph', m);
  if (a.photo) getImage(a.photo, (u) => { ph.style.backgroundImage = `url("${u.replace(/"/g, '%22')}")`; ph.classList.add('on'); }); else ph.classList.add('none');
  if (!document.documentElement.classList.contains('istv')) focus($('.d-close', m), false);
  const p = await person(a.id);
  if (!m.parentNode) return;
  const box = $('.a-list', m);
  if (!p) { box.innerHTML = '<p class="meta">Filmographie indisponible (TMDB injoignable).</p>'; return; }
  if (p.photo && !a.photo) getImage(p.photo, (u) => { ph.style.backgroundImage = `url("${u.replace(/"/g, '%22')}")`; ph.classList.remove('none'); ph.classList.add('on'); });
  $('.meta', m).textContent = [jobName(p), age(p.born, p.died)].filter(Boolean).join('  ·  ');
  $('.a-bio', m).textContent = p.bio;
  plotMore(m, '.a-bio');
  const { mine, rest: left } = matchCredits(p.credits);
  // Ce qui n'a pas été reconnu tel quel est recherché plus souplement dans le catalogue : ces titres deviennent des affiches cliquables.
  const missing = [];
  left.forEach((c) => { const x = creditLookup(c); if (!x) missing.push(c); else if (!mine.some((o) => o.it === x)) mine.push({ it: x, c }); });
  mine.sort((a, b) => b.c.pop - a.c.pop); // affiches : les plus populaires d'abord, quelle que soit la façon dont le titre a été reconnu
  const rest = byDate(missing.slice(0, 80)); // liste : les 80 plus connus, du plus récent au plus ancien
  box.innerHTML = '';
  if (mine.length) {
    box.appendChild(h('<h3>Dans ton catalogue</h3>'));
    const g = h('<div class="grid a-grid"></div>');
    wireCards(g);
    const f = document.createDocumentFragment();
    mine.forEach(({ it, c }) => {
      const card = cardEl(it), y = c.year || cleanTitle(it.name).year;
      if (y) card.appendChild(h(`<div class="cap yr">${esc(y)}</div>`));
      f.appendChild(card);
    });
    g.appendChild(f);
    box.appendChild(g);
    // Télécommande / clavier : la première affiche est sélectionnée, sans faire défiler la page (photo et nom restent visibles). Au toucher, rien n'est sélectionné.
    if (!onTouch() && !narrow()) { focus($('.card', g), false); const c = $('.d-card', m); c.scrollTop = 0; requestAnimationFrame(() => { c.scrollTop = 0; }); }
  } else box.appendChild(h('<p class="meta">Aucun de ses films ou séries n’est dans ton catalogue pour l’instant.</p>'));
  if (rest.length) {
    box.appendChild(h('<h3>Pas dans ton catalogue</h3>'));
    const line = (c, i) => `<li data-f data-i="${i}"><i>${esc(c.year || '')}</i><b>${esc(nice(c.title))}</b><small>${esc([c.role, c.kind === 'tv' ? 'Série' : ''].filter(Boolean).join(' · '))}</small></li>`;
    const ul = h('<ul class="a-rest">' + rest.slice(0, 10).map(line).join('') + '</ul>');
    // Un titre absent du catalogue le dit au toucher, au lieu de rester muet.
    ul.addEventListener('click', (e) => {
      const li = e.target.closest ? e.target.closest('li') : null;
      const c = li && rest[+li.dataset.i];
      if (c) toast('« ' + c.title + ' » n’est pas dans ton catalogue');
    });
    box.appendChild(ul);
    if (rest.length > 10) {
      const all = h('<button data-f class="btn a-all">Tout afficher</button>');
      all.onclick = () => {
        ul.innerHTML = rest.map(line).join('');
        all.remove();
        if (!onTouch()) focus(ul.children[10], false);
      };
      box.appendChild(all);
    }
  }
}
// Fiche complète : synopsis, genres, durée, réalisation, distribution avec photos, avis, titres proches.
// Texte court (3 lignes) avec « Voir plus » seulement s'il est tronqué : résumé d'un titre, biographie d'une personne.
function plotMore(m, sel) {
  const p = $(sel || '.plot', m), b = $('.more', m); if (!p || !b) return;
  requestAnimationFrame(() => {
    if (!m.parentNode) return;
    const open = p.classList.contains('open');
    b.classList.toggle('hidden', !open && p.scrollHeight <= p.clientHeight + 1);
    if (!b._w) { b._w = 1; b.onclick = () => { const o = p.classList.toggle('open'); b.textContent = o ? 'Voir moins' : 'Voir plus'; }; }
  });
}
// Bande-annonce (YouTube, par TMDB) : lecteur officiel intégré dans l'appli, avec ses propres commandes (toucher, souris, clavier, télécommande).
// Il passe par une petite page du site (public/trailer.html) : le lecteur YouTube exige une page https qui l'identifie (sinon erreur 153).
// Aucun bouton de l'appli : Retour (ou Échap) ferme ; intégration refusée ou hors ligne : ouverture dans YouTube, comme avant.
// `p` : à augmenter à chaque changement de trailer.html (Android garde les pages en cache sans revenir les vérifier).
const TRAILER_PAGE = 'https://cocolegeek.github.io/IPTV_MAX_HOMEMADE/trailer.html';
export function trailerPlay(key, from, bg) {
  const yt = () => window.open('https://www.youtube.com/watch?v=' + encodeURIComponent(key), '_blank', 'noopener');
  const m = h(`<div class="modal trailer"><iframe class="tr-frame" allow="autoplay; encrypted-media" referrerpolicy="strict-origin-when-cross-origin"></iframe><div class="tr-load"><i></i></div></div>`);
  const fr = $('.tr-frame', m);
  if (bg) $('.tr-load', m).style.backgroundImage = `linear-gradient(rgba(5,5,7,.55),rgba(5,5,7,.8)),${bg}`; // l'image du film reste derrière l'animation
  let alive = false, done = false;
  const keep = (e) => { if (!m.contains(e.target)) fr.focus(); }; // la sélection ne passe jamais derrière le lecteur
  const close = () => {
    if (done) return; done = true;
    removeEventListener('message', onMsg); document.removeEventListener('focusin', keep); document.removeEventListener('fullscreenchange', onFs); trailerScreen(false); clearTimeout(wait);
    fr.src = 'about:blank'; // coupe le son tout de suite
    m.classList.remove('modal'); m.classList.add('out');
    if (from && from.isConnected) focus(from);
    setTimeout(() => m.remove(), 260);
  };
  const fail = () => { if (done) return; close(); yt(); };
  const onMsg = (e) => {
    if (e.source !== fr.contentWindow || !e.data) return;
    alive = true; m.setAttribute('data-ok', '1');
    const d = e.data.yt || {};
    if ((d.info && d.info.playerState === 1) || d.event === 'onStateChange' && d.info === 1) m.classList.add('ready'); // première image : fondu vers la vidéo
    (window.__ytlog = window.__ytlog || []).push(d.event + ':' + (d.info && typeof d.info === 'object' ? 'ps=' + d.info.playerState : d.info)); // suivi pour les essais automatiques
    if (d.event === 'onError') fail();
    else if (d.event === 'onStateChange' && d.info === 0) close(); // fin : retour à la fiche
    else if (d.event === 'infoDelivery' && d.info && d.info.playerState === 0) close();
  };
  // Ordinateur : Échap quitte d'abord le plein écran sans prévenir l'appli ; ce départ ferme donc la bande-annonce.
  const onFs = () => { if (!document.fullscreenElement) close(); };
  document.addEventListener('fullscreenchange', onFs);
  addEventListener('message', onMsg); document.addEventListener('focusin', keep);
  const wait = setTimeout(() => { if (!alive) fail(); }, 12000);
  setTimeout(() => m.classList.add('ready'), 9000); // au pire, on découvre le lecteur (ses propres commandes)
  m._close = close;
  fr.onload = () => { try { fr.focus(); } catch (e) {} }; // le lecteur reçoit tout de suite la télécommande et le clavier
  fr.src = TRAILER_PAGE + '?p=4&v=' + encodeURIComponent(key);
  app.appendChild(m);
  trailerScreen(true, m);
}
window.potiTrailer = trailerPlay; // point d'entrée des essais automatiques (tests/e2e/bande-annonce.mjs)
function trailerButton(m, key) {
  const box = $('.d-sec', m);
  if (!box || $('.trailer', box)) return;
  const b = h(`<button data-f class="btn trailer">${I_TRAILER}<span class="lb">Bande-annonce</span></button>`);
  b.onclick = () => { const g = $('.d-bg', m); trailerPlay(key, b, g && g.style.backgroundImage); };
  box.appendChild(b);
}
const initials = (n) => String(n).split(/[\s-]+/).filter(Boolean).map((w) => w[0]).slice(0, 2).join('').toUpperCase();
async function fillDetails(m, it, infoP) {
  const [d, pi] = await Promise.all([details(it), infoP]);
  if (!m.parentNode) return;
  const i = (it.type === 'series' ? (pi && pi.info) : pi) || {};
  const x = $('.d-extra', m);
  const plot = (d && d.plot) || i.plot || i.description || it.plot || '';
  if (plot) $('.plot', m).textContent = plot;
  plotMore(m);
  const r = +((d && d.rating) || i.rating || it.rating) || 0;
  const genres = ((d && d.genres) || String(i.genre || '').split(/[,|/;]/).map((g) => g.trim()).filter(Boolean)).slice(0, 2).join(', ') || cleanCat(it.catName).split(/\s*\|\s*/).join(', ');
  $('.meta', m).textContent = [yearSpan(d && d.year, d && d.last) || String(i.releasedate || i.releaseDate || '').slice(0, 4), it.type === 'series' ? '' : hours(d && d.runtime) || clock(i.duration), genres, r > 0 && r < 10 ? '★ ' + r.toFixed(1) : '', it.note].filter(Boolean).join('  ·  '); withLang(m);
  const poster = (d && d.poster) || i.movie_image || i.cover || it.tmdbPoster || it.poster;
  const pic = $('.d-poster', m);
  if (poster && pic) { pic.classList.remove('none'); getImage(poster, (u) => { pic.style.backgroundImage = `url("${u.replace(/"/g, '%22')}")`; pic.classList.add('on'); }); }
  else if (pic) pic.classList.add('none');
  const bd = (d && d.backdrop) || [].concat(i.backdrop_path || [])[0];
  if (bd && !(it.tmdb && it.tmdb.backdrop)) { $('.d-bg', m).style.backgroundImage = `url("${bd}")`; m.classList.add('has-bd'); }
  if (d && d.trailer) trailerButton(m, d.trailer);
  // Réalisation : chaque nom ouvre la fiche de la personne (texte simple quand seul le serveur donne le nom, sans fiche TMDB).
  const people = d && d.makers && d.makers.length ? d.makers : i.director ? [{ name: String(i.director).split(',').slice(0, 2).join(', ') }] : [];
  const after = (label, list) => {
    const c = h(`<p class="credit"><span>${label}</span></p>`);
    list.forEach((x) => {
      const b = h(x.id ? `<button data-f class="d-who" data-dir aria-label="Voir la fiche de ${esc(x.name)}">${esc(x.name)}${I_NEXT}</button>` : `<b>${esc(x.name)}</b>`);
      if (x.id) b.onclick = () => actorView(x);
      c.appendChild(b);
    });
    $('.more', m).insertAdjacentElement('afterend', c);
  };
  const cast = (d && d.cast) || [];
  if (!cast.length && i.cast) after('Avec', [{ name: String(i.cast).split(',').slice(0, 5).join(', ') }]);
  if (people.length) after(it.type === 'series' ? 'Création' : 'Réalisation', people);
  // Distribution et « similaires » (beaucoup d'images) : construits une fois l'entrée de la fiche terminée, pour ne pas figer l'animation.
  const heavy = () => {
    if (!m.parentNode) return;
    x.innerHTML = '';
    if (cast.length) {
      const row = h('<section class="row castrow"><h2>Distribution</h2><div class="row-scroll cast">' + cast.map((c, n) => `<div class="c"${c.id ? ` data-f data-i="${n}" role="button" aria-label="Voir la fiche de ${esc(c.name)}"` : ''}><div class="ph"${c.photo ? ` style="background-image:url('${c.photo}')"` : ''}>${c.photo ? '' : esc(initials(c.name))}</div><b>${esc(c.name)}</b><small>${esc(c.role || '')}</small></div>`).join('') + '</div></section>');
      row.addEventListener('click', (e) => { const c = e.target.closest ? e.target.closest('.c[data-i]') : null; if (c) actorView(cast[+c.dataset.i]); });
      rowHints($('.row-scroll', row), row);
      x.appendChild(row);
    }
    const add = (title, items, label) => {
      if (!items.length) return;
      const row = rowEl({ title, items, label });
      row.classList.add('near');
      nearArrows(row);
      row.addEventListener('click', (e) => { const c = e.target.closest ? e.target.closest('.card') : null; if (c && c._item) open(c._item); });
      x.appendChild(row);
    };
    // Saga d'abord, puis les similaires sans les films de la saga. Réponse attendue 2,5 s au plus : rien ne vient s'insérer ensuite au-dessus d'une rangée affichée.
    const saga = it.type === 'movie' && d && d.collection ? Promise.race([sagaInCatalog(it, d.collection), new Promise((ok) => setTimeout(() => ok([]), 2500))]).catch(() => []) : null;
    const rest = (films) => {
      if (!m.parentNode) return;
      const nm = films.length ? sagaName(d.collection.name) : '';
      add(nm ? 'Saga · ' + nm : 'Saga', films, (f) => sagaTitle(titleOf2(f), nm));
      add(it.type === 'series' ? 'Séries similaires' : 'Films similaires', nearInCatalog(it, d, films));
    };
    if (saga) saga.then(rest); else rest([]);
  };
  const wait = (m._enter || 0) - Date.now();
  if (wait > 0) setTimeout(heavy, wait); else heavy();
}
export async function open(it, card) {
  if (it.type === 'live') { const q = liveQueue(it, card), at = q.indexOf(it); pushRecent(it); return play(it, at < 0 ? [it] : q, Math.max(0, at)); }
  const m = h(`<div class="modal detail"><div class="d-card scroll-y"><div class="d-bg"></div><div class="d-fade"></div><div class="d-body">
    <div class="d-head"><div class="d-poster"></div><div class="d-main">
    <h1>${esc(nice((it.tmdb && it.tmdb.title) || cleanTitle(it.name).title))}</h1>
    <div class="meta">${esc([yearSpan(it.tmdb && it.tmdb.year, it.tmdb && it.tmdb.last) || it.year || '', cleanCat(it.catName), ((it.tmdb && it.tmdb.rating) || it.rating) > 0 && ((it.tmdb && it.tmdb.rating) || it.rating) < 10 ? '★ ' + (+((it.tmdb && it.tmdb.rating) || it.rating)).toFixed(1) : '', it.note].filter(Boolean).join('  ·  '))}</div>
    <div class="actions"></div>
    <div class="d-ver"></div>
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
  const noInfo = (e) => ({ seasons: {}, info: {}, err: (e && e.message) || '' });
  const infoP = warm ? Promise.resolve(warm) : it.type === 'series' ? ficheOf('series', verId(it), it.added).catch(noInfo) : ficheOf('movie', it.id).catch(() => ({}));
  plotMore(m);
  fillDetails(m, it, infoP);
  const close = () => closeDetail(m, lastFocus);
  m._close = close;
  $('.d-close', m).onclick = close;
  const act = $('.actions', m);
  // Favori et bande-annonce : à côté de Lecture sur grand écran, sous le résumé (icône et nom) sur téléphone.
  const sec = h('<div class="d-sec"></div>'), like = likeButton(it);
  like.appendChild(h('<span class="lb">Favori</span>'));
  sec.appendChild(like);
  let db = null, setVerUi = () => {};
  const many = it.vars && it.vars.length > 1;
  // Film en plusieurs versions : le bouton demande laquelle, avec sa taille ; la fiche (et la lecture) passent sur la version téléchargée.
  const askFilm = (b) => askVersion(it.vars, chosen(it).id, (v) => fileSize('m' + v.id, () => (String(v.id) === String(it.id) ? infoP : ficheOf('movie', v.id).catch(() => ({}))), fileUrl(it, v)),
    (id) => { rememberQ(it, id); setVerUi(id); b._draw(); launch(it); }, b);
  if (it.type === 'movie') { db = dlButton(it, false, many ? askFilm : null); if (db) { db.classList.add('chip'); sec.appendChild(db); } }
  // Place selon la largeur, et de nouveau si elle change fiche ouverte (rotation : la bande-annonce passe en paysage puis revient).
  const place = () => { const to = narrow() ? $('.d-main', m) : act; if (sec.parentNode !== to) to.appendChild(sec);
    const row = to === act ? act : sec; if (db && row.nextSibling !== db.line) row.insertAdjacentElement('afterend', db.line); }; // Mo reçus sur le total, sous la rangée : aucun bouton ne bouge
  place();
  const onRz = () => { if (!m.isConnected) removeEventListener('resize', onRz); else place(); };
  addEventListener('resize', onRz);
  const mainBtn = (label, run) => {
    const old = $('.btn.primary', act), b = h(`<button data-f class="btn primary">${I_PLAY}<span>${esc(label)}</span></button>`);
    b.onclick = run;
    if (old) old.remove();
    act.insertBefore(b, act.firstChild);
    return b;
  };
  if (it.type === 'movie') {
    let pr = progOf(it);
    const soon = () => ahead(m, [it], 0, pr && pr.t), label = () => (pr && pr.t > 30 ? 'Reprendre à ' + fmt(pr.t) : 'Lecture');
    const go = mainBtn(label(), () => { leaveFor(m); play(it, [it], 0, pr && pr.t); });
    focus(go, false, onTouch());
    soon();
    // Regardé entre-temps sur un autre appareil : le même bouton change de texte, sans bouger.
    whenSynced(m, () => { const t = pr && pr.t; pr = progOf(it); if ((pr && pr.t) === t) return; $('span', go).textContent = label(); soon(); });
    // Plusieurs versions du film : celle qui va démarrer est écrite, et se change ici (le lecteur retient le même choix).
    setVerUi = verField(m, it.vars, () => chosen(it).id, (id) => { rememberQ(it, id); if (db) db._draw(); soon(); }); // le téléchargement suit la version choisie
  } else {
    let want = false; // Lecture touchée avant l'arrivée des épisodes : l'épisode part dès que la liste est là
    const wait0 = warm ? null : mainBtn('Lecture', () => { want = true; const b = $('.btn.primary', act); if (b) { b.classList.add('wait'); const l = $('span', b); if (l) l.textContent = 'Chargement…'; } });
    if (wait0) focus(wait0, false, onTouch());
    if (wait0) $('#eps', m).innerHTML = '<div class="sk ep-sk"></div><div class="sk ep-sk"></div><div class="sk ep-sk"></div>'; // l'emplacement des épisodes est réservé dès l'ouverture
    let info = await infoP;
    let turn = 0;
    // Version sans épisode ou serveur qui n'a pas répondu : on essaie les autres versions, puis on le dit (avec « Réessayer »).
    const refill = async (first) => {
      let got = first;
      if (!Object.keys(got.seasons).length) {
        for (const v of (it.vars || [])) {
          if (String(v.id) === String(verId(it))) continue;
          const g = await ficheOf('series', v.id, it.added).catch(noInfo);
          if (Object.keys(g.seasons).length) { setVer(it, v.id); got = g; break; }
        }
      }
      return got;
    };
    if (!Object.keys(info.seasons).length) { info = await refill(info); }
    const infos = new Map(); // versions déjà demandées pour connaître leur taille
    const infoOf = async (id) => { if (String(id) === String(verId(it))) return info; if (!infos.has(id)) infos.set(id, await ficheOf('series', id, it.added).catch(noInfo)); return infos.get(id); };
    const switchVer = async (id) => {
      setVer(it, id);
      const n = ++turn;
      act.classList.add('wait'); // les boutons gardent leur place pendant le chargement de l'autre version
      $('#eps', m).innerHTML = '<div class="sk ep-sk"></div><div class="sk ep-sk"></div><div class="sk ep-sk"></div>';
      const kept = infos.get(id), got = kept && Object.keys(kept.seasons).length ? kept : await ficheOf('series', id, it.added).catch(noInfo);
      if (!m.parentNode || n !== turn) return;
      info = got;
      act.classList.remove('wait');
      render(true);
    };
    setVerUi = verField(m, it.vars, () => verId(it), switchVer);
    // Série en plusieurs versions : `take(info)` rend les épisodes voulus dans une version donnée.
    const askSeries = (take, b) => askVersion(it.vars, verId(it), async (v) => {
      const eps = take(await infoOf(v.id));
      return !eps.length ? 'Indisponible' : sumSizes(eps) || (eps.length === 1 ? fileSize('e' + eps[0].id, async () => null, fileUrl(eps[0])) : null);
    }, async (id) => {
      if (String(id) !== String(verId(it))) {
        setVerUi(id); await switchVer(id);
        if (!m.parentNode) return;
        if (!$('.focus', m)) focus($('.ver-pick', m) || $('.d-close', m), false);
      }
      const eps = take(info);
      if (eps.length) downloadMany(eps); else toast('Indisponible dans cette version');
    }, b);
    let shown = null; // saison affichée
    const render = (changed, keepS) => {
      const seasons = Object.keys(info.seasons);
      m.querySelectorAll('.sn-bar, .ep-head').forEach((e) => e.remove());
      $('#eps', m).innerHTML = '';
      if (!seasons.length) {
        const box = h(`<div class="s-empty"><b>${info.err ? 'Épisodes indisponibles' : 'Aucun épisode pour le moment'}</b><span>${esc(info.err || 'Le serveur n’a pas envoyé la liste des épisodes.')}</span><button data-f class="btn chip">Réessayer</button></div>`);
        $('.btn', box).onclick = async () => {
          const n = ++turn;
          $('#eps', m).innerHTML = '<div class="sk ep-sk"></div><div class="sk ep-sk"></div><div class="sk ep-sk"></div>';
          const got = await refill(await ficheOf('series', verId(it), it.added).catch(noInfo));
          if (!m.parentNode || n !== turn) return;
          info = got; render(true);
        };
        $('#eps', m).appendChild(box);
      }
      const eps = $('#eps', m);
      // La langue n'est plus dans les titres d'épisodes : si la fiche ne la dit pas déjà, elle est lue sur le premier épisode et ajoutée à la ligne d'infos.
      { const f0 = seasons.length && info.seasons[seasons[0]][0], lg = f0 && langOf(f0.title); if (lg) { m.dataset.lang = lg; withLang(m); } }
      if (info.info && info.info.plot && !it.plot) { $('.plot', m).textContent = info.info.plot; plotMore(m); }
      const queueOf = (s) => episodesOf(it, info, s);
      shown = seasons[0];
      // Télécharger la saison affichée, ou toute la série : la feuille dit combien d'épisodes avant de lancer.
      const nEp = (n) => n + ' épisode' + (n > 1 ? 's' : '');
      const dlB = seasons.length ? seasonButton(() => (info.seasons[shown] ? queueOf(shown) : []), (from) => {
        const every = seasons.reduce((n, x) => n + info.seasons[x].length, 0);
        const opts = [['s', 'Saison ' + shown, nEp(info.seasons[shown].length)]];
        if (seasons.length > 1) opts.push(['all', 'Toute la série', seasons.length + ' saisons, ' + nEp(every)]);
        const cur = shown, take = (v) => (inf) => (v === 'all' ? Object.keys(inf.seasons) : inf.seasons[cur] ? [cur] : []).reduce((q, x) => q.concat(episodesOf(it, inf, x)), []);
        if (!many) opts.forEach((o) => { o[3] = sizeLabel(sumSizes(take(o[0])(info))); });
        // La feuille des versions s'ouvre une fois celle-ci refermée (sinon le focus repartirait derrière elle).
        chooseSheet('Télécharger', opts, '', (v) => (many ? setTimeout(() => askSeries(take(v), from), 0) : downloadMany(take(v)(info))), from);
      }) : null;
      const showSeason = (s) => {
        shown = s; if (dlB) dlB.paint();
        eps.innerHTML = '';
        const thumbs = [];
        info.seasons[s].forEach((e) => {
          const row = h(`<div data-f class="ep"><div class="eth"><div class="n">${esc(e.num)}</div>${epBar(epPct(it, s, e.num))}</div><div class="et"><b>${esc(epName(e.title, it.name, e.num))}</b><small>${esc(clock(e.dur))}</small><div class="pl">${esc(e.plot || '')}</div></div></div>`);
          { const eo = queueOf(s)[info.seasons[s].indexOf(e)], db = dlButton(eo, true, many ? (b) => askSeries((inf) => (inf.seasons[s] ? episodesOf(it, inf, s) : []).filter((x) => String(x.num) === String(e.num)).slice(0, 1), b) : null); if (db) { $('.et', row).parentNode.appendChild(db); $('.et', row).appendChild(db.line); } }
          row.onclick = () => { const q = queueOf(s), at = info.seasons[s].indexOf(e); const from = epResume(it, s, e.num); leaveFor(m, true); play(q[at], q, at, from); };
          row._ep = s + '/' + e.num;
          const th = $('.eth', row);
          const setTh = (u) => { th.style.backgroundImage = `url("${u.replace(/"/g, '%22')}")`; th.classList.add('on'); };
          if (e.img) getImage(e.img, setTh, () => thumbs.push([e, th, setTh]));
          else thumbs.push([e, th, setTh]);
          eps.appendChild(row);
        });
        // Épisodes sans vignette du serveur : images TMDB, sinon TVmaze.
        // Résumé absent chez le fournisseur : celui de TMDB (français, sinon anglais), puis TVmaze ; sinon la ligne reste vide.
        const noPlot = info.seasons[s].some((e) => !e.plot);
        if (noPlot) episodePlots(it, s).then((pl) => { if (!pl) return; info.seasons[s].forEach((e, k) => { const t = !e.plot && pl[e.num]; if (!t) return; e.plot = t; const r = eps.children[k]; const d = r && r.querySelector && r.querySelector('.pl'); if (d && r._ep === s + '/' + e.num) d.textContent = t; }); }).catch(() => {});
        if (thumbs.length) episodeStills(it, s).then((st) => { thumbs.forEach(([e, th, setTh]) => { const u = st && st[e.num]; if (u && !th.classList.contains('on') && th.isConnected) getImage(u, setTh); }); });
      };
      // Dernier épisode regardé : bouton « Reprendre » (ou « Continuer » vers l'épisode suivant) en premier.
      const pr = progOf(it);
      const list = pr && pr.ep && info.seasons[pr.ep.season];
      let at = list ? list.findIndex((x) => String(x.id) === String(pr.ep.id)) : -1;
      if (list && at < 0) at = list.findIndex((x) => String(x.num) === String(pr.ep.num)); // repris depuis une autre version
      if (at >= 0) {
        mainBtn(`${pr.t > 30 ? 'Reprendre' : 'Continuer'} · S${pr.ep.season} É${pr.ep.num}`, () => { const q = queueOf(pr.ep.season); leaveFor(m); play(q[at], q, at, pr.t > 30 ? pr.t : 0); });
        ahead(m, queueOf(pr.ep.season), at, pr.t > 30 ? pr.t : 0);
      } else if (seasons.length && info.seasons[seasons[0]].length) {
        // Rien de regardé : le bouton dit précisément ce qui va démarrer.
        const s0 = seasons[0];
        mainBtn(`Lecture · S${s0} É${info.seasons[s0][0].num}`, () => { const q = queueOf(s0); leaveFor(m); play(q[0], q, 0); });
        ahead(m, queueOf(s0), 0, 0);
      } else { const b = $('.btn.primary', act); if (b) b.remove(); }
      const startS = keepS && info.seasons[keepS] ? keepS : at >= 0 ? pr.ep.season : seasons[0];
      const side = document.documentElement.classList.contains('side');
      const head = h('<div class="ep-head"><h3>Épisodes</h3></div>');
      if (seasons.length && !(side && seasons.length > 1)) eps.parentNode.insertBefore(head, eps);
      if (dlB) head.appendChild(dlB);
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
          if (dlB) bar.appendChild(dlB);
          eps.parentNode.insertBefore(bar, eps);
        }
      } else if (seasons.length > 1) {
        // Téléphone, ordinateur : la saison se choisit dans l'en-tête des épisodes, juste au-dessus de ce qu'elle change.
        let curS = startS;
        const sb = field('season-pick', '', 'Saison ' + curS, 'Saison ' + curS + ', changer');
        sb.onclick = () => chooseSeason(seasons.map((x) => [x, info.seasons[x].length]), curS, (v) => { curS = v; $('b', sb).textContent = 'Saison ' + v; sb.setAttribute('aria-label', 'Saison ' + v + ', changer'); showSeason(v); }, sb);
        head.appendChild(sb);
      }
      if (seasons.length) showSeason(startS);
      // Série déjà commencée : la fiche défile jusqu'à l'épisode en cours (le bouton principal garde le focus).
      if (!changed && at >= 0 && seasons.length) {
        const scrollToEp = () => {
          const row = Array.prototype.find.call(eps.children, (r) => r._ep === pr.ep.season + '/' + pr.ep.num), box = $('.d-card', m);
          if (!row || !box || !m.parentNode) return;
          box.scrollTop += row.getBoundingClientRect().top - box.getBoundingClientRect().top - box.clientHeight / 3;
        };
        scrollToEp(); setTimeout(scrollToEp, 450); // 2e passage : après l'animation d'entrée et le chargement des vignettes
      }
      if (!changed && (warm || !m.contains(current()))) {
        // Télévision : le focus se pose sur l'épisode en cours (visible, sans que la page remonte au premier appui).
        const cur = side && at >= 0 ? Array.prototype.find.call(eps.children, (r) => r._ep === pr.ep.season + '/' + pr.ep.num) : null, tgt = cur || $('.btn.primary', act) || like;
        if (m.parentNode) focus(tgt, false, onTouch()); else m._fe = tgt;
      }
    };
    render(false);
    // Liste venue du cache et ancienne : redemandée une fois, et redessinée sur place (saison, défilement et sélection gardés) si elle a changé.
    { const n = turn, vid = String(verId(it));
      const redraw = (got) => {
        const box = $('.d-card', m), top = box.scrollTop, f = m.contains(current()) ? current() : null, main = f && f.classList.contains('primary'), ep = f && f._ep, sn = f && f._s;
        info = got; render(true, shown);
        box.scrollTop = top;
        if (f && !f.isConnected) focus((main && $('.btn.primary', act)) || [...m.querySelectorAll('.ep, .sn')].filter((e) => (ep ? e._ep === ep : sn && e._s === sn))[0] || $('.btn.primary', act) || like, false, onTouch());
        box.scrollTop = top;
      };
      const calm = () => m.isConnected && !S.playing && [...document.querySelectorAll('.modal')].pop() === m;
      refresh(it).then((got) => { if (got && calm() && n === turn && vid === String(verId(it))) redraw(got); });
      // Épisode regardé entre-temps sur un autre appareil : « Reprendre » et les traits rouges suivent.
      const state = () => { const all = kv.get('eps', {}); return JSON.stringify([progOf(it), keysOf(it).map((k) => all[k])]); };
      let was = state();
      whenSynced(m, () => { if (!calm()) return; const now = state(); if (now !== was) { was = now; redraw(info); } }); }
    if (want) { const b = $('.btn.primary', act); if (b && b.classList.contains('wait')) { b.classList.remove('wait'); const l = $('span', b); if (l) l.textContent = 'Lecture'; } else if (b) b.click(); }
  }
}
// Champ « Version  Full HD · Multi ⌄ » : taille et place fixes quel que soit le libellé, la liste s'ouvre dans une feuille.
function field(cls, label, value, aria) {
  return h(`<button data-f class="pickf ${cls}" aria-haspopup="listbox" aria-label="${esc(aria)}">${label ? `<span>${label}</span>` : ''}<b>${esc(value)}</b>${I_DOWN}</button>`);
}
// Langue lue sur les épisodes, ajoutée à la ligne d'infos si elle n'y est pas déjà (le titre des épisodes ne la porte plus).
function withLang(m) { const mt = $('.meta', m), lg = m.dataset.lang; if (mt && lg && !/VOSTFR|VOST|VF|VO\b|Multi/i.test(mt.textContent)) mt.textContent = [mt.textContent, lg].filter(Boolean).join('  ·  '); }
function verField(m, vars, cur, pick) {
  const box = $('.d-ver', m);
  if (!vars || vars.length < 2) { box.remove(); return () => {}; }
  const now = () => vars.filter((v) => String(v.id) === String(cur()))[0] || vars[0];
  const b = field('ver-pick', 'Version', now().label, 'Version : ' + now().label);
  const show = (v) => { $('b', b).textContent = v.label; b.setAttribute('aria-label', 'Version : ' + v.label); };
  const byId = (id) => vars.filter((x) => String(x.id) === String(id))[0];
  b.onclick = () => chooseSheet('Version', verRows(vars), now().id, (id) => {
    const v = byId(id);
    if (!v || v.id === now().id) return;
    show(v); pick(v.id);
  }, b);
  box.appendChild(b);
  return (id) => { const v = byId(id); if (v) show(v); };
}
// Lignes [identifiant, définition, détail]. Même définition côte à côte (4K, puis Full HD…), en gardant l'ordre de préférence.
function verRows(vars) {
  const heads = [], cutAt = (v) => String(v.label).split(' · ');
  vars.forEach((v) => { const k = cutAt(v)[0]; if (heads.indexOf(k) < 0) heads.push(k); });
  return [].concat(...heads.map((k) => vars.filter((v) => cutAt(v)[0] === k))).map((v) => [v.id, cutAt(v)[0], cutAt(v).slice(1).join(' · ')]);
}
// Choix de la version à télécharger : les tailles arrivent l'une après l'autre (`sizeOf(version)` : taille, texte ou null) ; on peut choisir sans attendre.
async function askVersion(vars, cur, sizeOf, pick, from) {
  const rows = verRows(vars), sheet = chooseSheet('Télécharger', rows.map((r) => r.concat('…')), cur, pick, from);
  for (const [id] of rows) {
    if (sheet._out || !sheet.isConnected) return;
    const s = await sizeOf(vars.filter((v) => v.id === id)[0]).catch(() => null);
    sheet._size(id, typeof s === 'string' ? s : sizeLabel(s) || 'Taille inconnue');
  }
}
// Liste des saisons d'une série.
function chooseSeason(list, cur, pick, from) {
  chooseSheet('Saison', list.map(([v, n]) => [v, 'Saison ' + v, n + ' épisode' + (n > 1 ? 's' : '')]), cur, pick, from);
}
// Feuille de choix (saisons, versions) : [valeur, titre, détail, taille].
function chooseSheet(title, list, cur, pick, from) {
  const m = h(`<div class="modal seasons"><div class="sn-bg"></div><div class="sn-sheet" role="listbox"><h3>${title}</h3><div class="sn-list scroll-y"></div></div></div>`);
  const box = $('.sn-list', m), last = from || current();
  list.forEach(([v, label, sub, sz]) => {
    const on = String(v) === String(cur);
    const b = h(`<button data-f class="sn-item${on ? ' on' : ''}" role="option" aria-selected="${on}"><span>${esc(label)}</span><small>${esc(sub)}</small>${sz != null ? `<em>${esc(sz)}</em>` : ''}${on ? I_CHECK : ''}</button>`);
    b._v = v;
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
  m._size = (v, t) => Array.prototype.forEach.call(box.children, (b) => { if (b._v === v) $('em', b).textContent = t; });
  return m;
}

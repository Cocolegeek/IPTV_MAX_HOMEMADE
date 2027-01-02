// Rangées et cartes du catalogue : construction, images, favoris, reprise.
import { tvForced } from './native.js';
import { kv } from './store.js';
import { cleanTitle, nice } from './tmdb.js';
import { focus, current } from './nav.js';
import { $, h, esc } from './dom.js';
import { cleanCat, capLive } from './channels.js';
import { prog, likes, likeKey, isLiked, HEART, progKey, progPct, progSub, keysOf } from './library.js';
import { S } from './state.js';
import { guideMenu } from './guide.js';
import { outsideClose, toast } from './ui.js';
import { loadArt, hash, hover, warmInfo } from './heroui.js';
import { armPreview, stopPreview } from './preview.js';
import { top, byAdded, byRating, rowHints, open } from './detailui.js';
import { src, strip } from './playback.js';
import { slimLive } from './livetv.js';
import { topRow, moreRow } from './discover.js';
import { app, panes, catSel, sortSel, picked } from './app.js';
import { stuSel, stuName, studioItems } from './studios.js';
import { sortItems, sortOf } from './sorts.js';
import { profiles, currentProfile, tintOf } from './profiles.js';
import { look, mark } from './profilesui.js';
import { avatarUrl, avatarLoad } from './avatars.js';
import { moveProg } from './moveprog.js';
import { DIGITS } from './digits.js';

// Un film en plusieurs versions apparaît dans la catégorie de chacune de ses versions (`cats`).
const bcMem = new WeakMap(); // catalogue (liste) -> catégories : calculé une seule fois par catalogue (50 000 titres parcourus à chaque ouverture d'onglet sinon)
export const byCat = (list) => { let r = bcMem.get(list); if (!r) bcMem.set(list, (r = byCat0(list))); return r.slice(); };
const byCat0 = (list) => { const m = new Map(); list.forEach((i) => { (i.cats || [i.catName]).forEach((cn, n, all) => { const k = cleanCat(cn); if (all.slice(0, n).some((p) => cleanCat(p) === k)) return; if (!m.has(k)) m.set(k, []); m.get(k).push(i); }); }); return [...m]; };
// `fn` à chaque nouveauté reçue d'un autre appareil, tant que `el` est à l'écran (une fiche peut être retirée puis remise : elle est relue alors).
export function whenSynced(el, fn) {
  let was = false;
  const on = () => { if (el.isConnected) { was = true; fn(); } else if (was) document.removeEventListener('synced', on); };
  setTimeout(() => { was = was || el.isConnected; }, 2000);
  document.addEventListener('synced', on);
}
export function likeButton(it) {
  const b = h(`<button data-f class="btn like" aria-pressed="false">${HEART}</button>`);
  const draw = () => { const on = isLiked(it); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); b.setAttribute('aria-label', on ? 'Retirer de mes favoris' : 'Ajouter à mes favoris'); };
  draw();
  whenSynced(b, draw);
  b.onclick = () => {
    const m = likes(), k = likeKey(it), live = it.type === 'live';
    if (m[k]) { keysOf(it).forEach((x) => delete m[x]); toast(live ? 'Retirée de tes chaînes' : 'Retiré de tes favoris'); } else { m[keysOf(it)[0]] = { at: Date.now(), item: live ? slimLive(it) : strip(it) }; toast(live ? 'Ajoutée à tes chaînes' : 'Ajouté à tes favoris'); }
    kv.set('likes', m); draw();
    Object.keys(panes).forEach((n) => { const el = panes[n].el; if (el && el._pin) el._pin(); });
  };
  return b;
}
const LIST = { live: 'live', movie: 'movies', series: 'series' };
export const fresh = (it) => {
  const t = LIST[it.type];
  if (!t || !S.cat) return it;
  if (!S.lk || S.lk.cat !== S.cat) S.lk = { cat: S.cat, m: {} };
  let m = S.lk.m[t];
  if (!m) { m = S.lk.m[t] = new Map(); S.cat[t].forEach((x) => { m.set(x.type + x.id, x); if (x.vars) x.vars.forEach((v) => m.set(x.type + v.id, x)); }); }
  return m.get(it.type + it.id) || it;
};
// Avancement d'un épisode : trait rouge en bas de sa vignette (rien s'il n'a pas été commencé).
export const epBar = (pct) => (pct > 0 ? `<i class="epb"><i style="width:${Math.max(3, Math.min(100, pct))}%"></i></i>` : '');
// Retire un titre de « Poursuivre la lecture » : la position mémorisée est effacée, les rangées se mettent à jour, le focus reste à la même place.
function removeProg(it, c, refocus, said) {
  const p = prog(), k = progKey(it);
  if (!p[k]) return;
  const i = c && c.parentElement ? Array.prototype.indexOf.call(c.parentElement.children, c) : -1;
  const wasFocused = refocus || (!!c && current() === c);
  const pane = c && c.closest ? c.closest('.pane') : null;
  keysOf(it).forEach((x) => delete p[x]);
  kv.set('prog', p);
  Object.keys(panes).forEach((n) => { const el = panes[n].el; if (el && el._pin) el._pin(); });
  toast(said || 'Retiré de « Poursuivre la lecture »', said && 2600);
  if (!wasFocused || !pane) return;
  const row = pane.querySelector('.row.resume .row-scroll');
  const left = row ? row.children : null;
  focus((left && left.length ? left[Math.min(i, left.length - 1)] : null) || pane.querySelector('.card') || pane.querySelector('.hero [data-f]') || pane.querySelector('[data-f]'));
}
// Retire une chaîne de « Regardées récemment » (Direct), ou toute la rangée (all).
function removeRecent(it, c, refocus, all) {
  const i = c && c.parentElement ? Array.prototype.indexOf.call(c.parentElement.children, c) : -1;
  const wasFocused = refocus || (!!c && current() === c);
  const pane = c && c.closest ? c.closest('.pane') : null;
  kv.set('liveRecent', all ? [] : kv.get('liveRecent', []).filter((x) => fresh(x).id !== it.id));
  Object.keys(panes).forEach((n) => { const el = panes[n].el; if (el && el._pin) el._pin(); });
  toast(all ? 'Historique du direct effacé' : 'Retirée de « Regardées récemment »');
  if (!wasFocused || !pane) return;
  const row = pane.querySelector('.row.recent .row-scroll');
  const left = row ? row.children : null;
  focus((left && left.length ? left[Math.min(i, left.length - 1)] : null) || pane.querySelector('.cr, .card') || pane.querySelector('[data-f]'));
}
// Menu d'une affiche de « Poursuivre la lecture » (clic droit, appui long, touche Menu / Info) : retirer de la liste.
export function resumeMenu(c) {
  const it = c._item;
  const m = h(`<div class="modal pickopt pop"><div class="cp-in"><div class="cp-head"><h2>${esc(titleOf2(it))}</h2><button data-f class="btn d-close" aria-label="Fermer">✕</button></div><div class="cp-list scroll-y"></div></div></div>`);
  const list = $('.cp-list', m), last = c;
  m._close = () => { m.remove(); if (last.isConnected) focus(last); };
  const add = (label, sub, fn) => { const b = h(`<button data-f class="opt"><span>${label}${sub ? `<small>${sub}</small>` : ''}</span></button>`); b.onclick = fn; list.appendChild(b); return b; };
  const recent = c._resume === 'recent';
  const first = recent
    ? add('Retirer de « Regardées récemment »', 'Cette chaîne seulement', () => { m.remove(); removeRecent(it, c, true); })
    : add('Retirer de « Poursuivre la lecture »', 'Efface la position de lecture', () => { m.remove(); removeProg(it, c, true); });
  const others = profiles().filter((p) => p.id !== currentProfile().id);
  if (!recent && others.length) add('Déplacer vers un autre profil', '', () => { m.remove(); moveMenu(c, others); });
  if (it.type === 'live') add('Programme de la chaîne', 'Le programme en cours et les suivants', () => { m.remove(); guideMenu(c); });
  if (recent) add('Tout effacer', 'Vide la rangée « Regardées récemment »', () => { m.remove(); removeRecent(it, c, true, true); });
  app.appendChild(m);
  $('.d-close', m).onclick = m._close;
  outsideClose(m);
  focus(first);
}
// Lecture donnée à un autre profil : on choisit lequel, c'est fait.
function moveMenu(c, others) {
  const it = c._item, m = h(`<div class="modal pickopt pop"><div class="cp-in"><div class="cp-head"><h2>Déplacer vers</h2><button data-f class="btn d-close" aria-label="Fermer">✕</button></div><div class="cp-list scroll-y"></div></div></div>`), list = $('.cp-list', m);
  let busy = false;
  m._close = () => { if (busy) return; m.remove(); if (c.isConnected) focus(c); };
  others.forEach((p) => {
    const b = h(`<button data-f class="opt hasic mv-p"><i class="ric"><i class="who-f" style="${look(tintOf(p), p.a)}">${mark(p.a)}</i></i><span>${esc(p.name)}</span></button>`), f = $('.who-f', b);
    if (p.a && !avatarUrl(p.a)) avatarLoad(p.a).then((u) => { if (!u) return; f.style.cssText = look(tintOf(p), p.a); const i = f.querySelector('img'); if (i) i.remove(); });
    b.onclick = async () => {
      if (busy) return;
      busy = true;
      const done = await moveProg(S.acct, it, p);
      busy = false; m.remove();
      if (done) removeProg(it, c, true, 'Déplacé vers ' + p.name); else { toast('Impossible, rien n’a changé'); if (c.isConnected) focus(c); }
    };
    list.appendChild(b);
  });
  app.appendChild(m);
  $('.d-close', m).onclick = m._close;
  outsideClose(m);
  focus(list.firstChild);
}
// Rangées épinglées en tête d'un onglet : Poursuivre la lecture (absente pendant une recherche ou une catégorie).
export function pinRows(t) {
  if (picked(t)) return [];
  const types = t === 'movies' ? ['movie'] : t === 'series' ? ['series'] : ['movie', 'series'];
  const rows = [];
  const uniq = (x, i, a) => a.indexOf(x) === i; // deux versions d'un même titre réuni : une seule carte
  const resume = Object.values(prog()).filter((p) => p.item && types.includes(p.item.type)).sort((a, b) => b.at - a.at).map((p) => fresh(p.item)).filter(uniq).slice(0, 20);
  if (resume.length) rows.push({ id: 'resume', title: 'Poursuivre la lecture', items: resume, resume: true });
  const liked = Object.values(likes()).filter((p) => p.item && types.includes(p.item.type)).sort((a, b) => b.at - a.at).map((p) => fresh(p.item)).filter(uniq);
  if (liked.length) rows.push({ id: 'liked', title: 'Mes favoris', items: liked.slice(0, 40) });
  return rows;
}
export function buildRows(t) {
  const rows = [];
  if (picked(t)) {
    // Une catégorie, un studio (ou les deux), ou tout l'onglet trié : toutes ses entrées, en rangées successives.
    const found = catSel[t] && byCat(S.cat[t]).find(([k]) => k === catSel[t]);
    const items = sortItems(stuSel[t] ? studioItems(t) : !catSel[t] ? S.cat[t] : found ? found[1] : [], sortSel[t]);
    const title = [stuSel[t] && stuName(t), catSel[t]].filter(Boolean).join(' · ') || sortOf(sortSel[t]).label;
    // Studio sans tri choisi : ses dix plus populaires d'abord (ses listes sont rangées ainsi), quand il reste de quoi faire une liste après.
    if (stuSel[t] && !sortSel[t] && items.length >= 20) rows.push({ title: 'Top 10 ' + title, items: items.slice(0, 10), rank: true });
    for (let i = 0; i < items.length; i += 12) rows.push({ title: i ? '' : title, items: items.slice(i, i + 12), wide: t === 'live' });
    return rows;
  }
  const add = (title, items, wide, max) => items.length && rows.push({ title, items: items.slice(0, max || 40), wide });
  if (t === 'home') {
    const first = topRow(t);
    if (first) rows.push(first);
    add('Films récemment ajoutés', top(S.cat.movies, 40, byAdded));
    add('Séries récemment ajoutées', top(S.cat.series, 40, byAdded));
    const more = moreRow();
    if (more) rows.push(more);
    add('Mieux notés', top([...S.cat.movies, ...S.cat.series], 40, byRating));
    byCat(S.cat.movies).slice(0, 4).forEach(([k, v]) => add(k, v));
    byCat(S.cat.series).slice(0, 3).forEach(([k, v]) => add('Séries · ' + k, v));
    // Abonnement sans films ni séries (playlist de chaînes seulement) : l'accueil montre les chaînes, sinon il resterait vide.
    if (!rows.length) byCat(S.cat.live).slice(0, 8).forEach(([k, v]) => add(k, v, true));
  }
  else {
    const first = topRow(t);
    if (first) rows.push(first);
    byCat(S.cat[t]).forEach(([k, v]) => add(k, v));
  }
  return rows;
}
// Les affiches d'une rangée sont créées par petits lots (jamais 40 d'un coup) : pas de blocage à l'ouverture d'un onglet.
const jobs = [];
export const later = (fn) => { jobs.push(fn); if (!S.jobT) S.jobT = setTimeout(function run() { const j = jobs.shift(); if (j) j(); S.jobT = jobs.length ? setTimeout(run, 24) : 0; }, 24); };
export function rowEl(r) {
  const el = h(`<section class="row${r.id ? ' pinned ' + r.id : ''}${r.grid ? ' grid' : ''}${r.rank ? ' top10' : ''}"><h2>${esc(r.title)}</h2><div class="row-scroll"></div></section>`);
  const sc = $('.row-scroll', el);
  if (!r.grid) rowHints(sc, el);
  let done = 0;
  const add = () => { const f = document.createDocumentFragment(), to = Math.min(r.items.length, done + 12); for (; done < to; done++) { const c = cardEl(r.items[done], r.wide, r.resume, r.label); if (r.rank) rankCard(c, done + 1); f.appendChild(c); } sc.appendChild(f); };
  add();
  if (r.items.length <= 48 || r.grid) { for (let i = 12; i < r.items.length; i += 12) later(add); return el; }
  // Longue rangée de chaînes : la suite n'est créée qu'en approchant de sa fin (flèches ou défilement).
  later(add);
  sc.addEventListener('scroll', () => { if (done < r.items.length && sc.scrollLeft + sc.clientWidth * 2.5 > sc.scrollWidth) add(); }, { passive: true });
  sc.addEventListener('focusitem', (e) => { if (done >= r.items.length) return; let k = 0; for (let x = e.target.nextElementSibling; x && k < 9; x = x.nextElementSibling) k++; if (k < 9) add(); });
  return el;
}
// Films et séries : seule la première lettre en majuscule (nice) ; les chaînes gardent leur nom (TF1, BFM TV…).
export const titleOf2 = (it) => it._t || (it._t = it.type === 'live' ? capLive(it, '') : nice(cleanTitle(it.name).title || it.name));
export function cardEl(it, wide, resume, label) {
  const c = document.createElement('div');
  c.setAttribute('data-f', '');
  c.className = wide ? 'card wide' : 'card';
  const art = document.createElement('div');
  art.className = 'art';
  const hue = it.hue != null ? it.hue : hash(it.name) % 360;
  art.style.backgroundImage = `linear-gradient(145deg, hsl(${hue}, 45%, 28%), hsl(${(hue + 40) % 360}, 55%, 14%))`;
  if (it.type === 'live') art.classList.add('chn');
  const cap = document.createElement('div');
  cap.className = 'cap';
  cap.textContent = typeof label === 'function' ? label(it) : label != null ? capLive(it, label) : titleOf2(it);
  // Chaîne sans logo : son nom s'écrit sur la vignette (disparaît dès qu'une image arrive).
  if (it.type === 'live' && wide && !it.icon) { const ph = document.createElement('div'); ph.className = 'ph'; ph.textContent = cap.textContent; art.appendChild(ph); }
  c.appendChild(art); c.appendChild(cap);
  if (resume) {
    const sub = resume === 'recent' ? '' : progSub(it), pct = resume === 'recent' ? 0 : progPct(it);
    if (sub) { const s = document.createElement('div'); s.className = 'cap now'; s.textContent = sub; c.appendChild(s); }
    if (pct) { const b = document.createElement('div'); b.className = 'pbar'; const i = document.createElement('i'); i.style.width = pct + '%'; b.appendChild(i); art.appendChild(b); }
    const rm = document.createElement('div');
    rm.className = 'rm'; rm.setAttribute('role', 'button'); rm.setAttribute('aria-label', resume === 'recent' ? 'Retirer de Regardées récemment' : 'Retirer de Poursuivre la lecture');
    rm.innerHTML = '<b>✕</b><span>Menu</span>';
    art.appendChild(rm);
    c._resume = resume;
  }
  if (it.type === 'live') { const lt = document.createElement('div'); lt.className = 'live-tag'; lt.textContent = 'DIRECT'; art.appendChild(lt); }
  c._item = it; c._art = art;
  c._hold = it.type === 'live'; // OK long : programme de la chaîne et ajout à « Mes chaînes »
  c.setAttribute('role', 'button'); c.setAttribute('aria-label', typeof label === 'function' ? titleOf2(it) : cap.textContent);
  whenVisible(c, () => loadArt(art, it));
  return c;
}
// Top 10 : le rang en grand chiffre de verre, à gauche de l'affiche qui le recouvre en partie.
let rankId = 0;
function rankCard(c, n) {
  const id = 'rk' + ++rankId;
  let w = 0, d = '';
  String(n).split('').forEach((k) => { const [gw, path] = DIGITS[k]; d += `<path transform="translate(${w} 0)" d="${path}"/>`; w += gw - 2; });
  w += 2;
  const under = n === 1 ? 10 : 18; // part du chiffre cachée sous l'affiche, en % de la largeur de celle-ci
  c.classList.add('rank');
  const num = h(`<div class="num" aria-hidden="true"><svg viewBox="0 0 ${w} 150"><defs><linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="150"><stop offset="0" stop-color="#fff" stop-opacity=".34"/><stop offset="1" stop-color="#fff" stop-opacity=".03"/></linearGradient></defs><g fill="url(#${id})">${d}</g></svg></div>`);
  num.style.width = w + '%';
  num.style.right = (100 - under) + '%';
  c.style.marginLeft = `calc(var(--w) * ${(w - under) / 100})`;
  c.insertBefore(num, c.firstChild);
  c.setAttribute('aria-label', n + ', ' + c.getAttribute('aria-label'));
}
// Un seul écouteur par conteneur (au lieu de deux par affiche).
export function wireCards(el) {
  el.addEventListener('click', (e) => {
    const c = e.target.closest && !e.target.closest('.cr-h') ? e.target.closest('.card, .cr') : null;
    if (!c || !c._item) return;
    if (e.target.closest('.rm')) { if (c._resume === 'recent') removeRecent(c._item, c); else removeProg(c._item, c); return; }
    if (c._fv && Date.now() - c._fv < 800) return; // appui long déjà traité
    if (c._at && c._at > Date.now() / 1000) return guideMenu(c); // guide à une heure à venir : le programme, pas le direct
    open(c._item, c);
  });
  // Doigt posé ou souris appuyée : la liste d'épisodes est demandée avant même le relâchement du clic.
  el.addEventListener('pointerdown', (e) => { const c = e.target.closest ? e.target.closest('.card, .cr') : null; if (c && c._item && c._item.type !== 'live') warmInfo(c._item); }, { passive: true });
  // Clic droit (PC) ou appui long (téléphone) sur une affiche de « Poursuivre la lecture » : menu pour la retirer.
  el.addEventListener('contextmenu', (e) => {
    const c = e.target.closest ? e.target.closest('.card, .cr') : null;
    if (!c || !c._item) return;
    if (!c._resume && c._item.type !== 'live') return;
    e.preventDefault();
    c._fv = Date.now();
    if (c._resume) resumeMenu(c); else guideMenu(c);
  });
  el.addEventListener('focusitem', (e) => { const c = e.target; if (c && c._item && c.classList.contains('card')) { if (c._item.type === 'live') armPreview(c, c._item); else { hover(c, c._item); stopPreview(); } } });
}
// Miniatures chargées seulement quand la carte approche de l'écran (marge : un écran en hauteur, deux en largeur).
// (La marge ne s'applique pas à l'intérieur d'une rangée qui défile : on précharge donc aussi les 8 affiches suivantes.)
const fire = (c) => { const f = c._load; if (f) { c._load = null; seen.unobserve(c); f(); } };
const near = (el) => { fire(el); let n = el.nextElementSibling; for (let k = 0; k < 12 && n; k++, n = n.nextElementSibling) fire(n); };
// « Mode TV » du téléphone : dans la page agrandie à 960 points, l'IntersectionObserver de la WebView ne signale rien (vu sur émulateur) ; mêmes marges, vérifiées quatre fois par seconde.
const byHand = () => {
  const wait = new Set();
  setInterval(() => { if (document.hidden) return; wait.forEach((el) => {
    if (!el.isConnected || !el._load) { if (!el._load) wait.delete(el); return; }
    const r = el.getBoundingClientRect(); if ((r.width || r.height) && r.top < innerHeight + 700 && r.bottom > -700 && r.left < innerWidth + 1600 && r.right > -1600) near(el);
  }); }, 250);
  return { observe: (el) => wait.add(el), unobserve: (el) => wait.delete(el) };
};
export const seen = tvForced ? byHand() : window.IntersectionObserver && new IntersectionObserver((entries) => entries.forEach((e) => { if (e.isIntersecting) near(e.target); }), { rootMargin: '700px 1600px' });
export function whenVisible(el, load) { if (!seen) return load(); el._load = load; seen.observe(el); }
// File de chargement des images : 6 à la fois, décodées avant affichage (pas de saccade), abandon au bout de 15 s.
export const imgQ = [];
export const imgOk = new Set();
// Image en échec : nouvel essai après 10 minutes, ou dès que le réseau revient (avant : perdue jusqu'à la prochaine ouverture).
const bad = new Map();
export const imgBad = { has: (u) => { const t = bad.get(u); if (t && Date.now() - t > 6e5) bad.delete(u); return bad.has(u); }, add: (u) => { if (navigator.onLine !== false) bad.set(u, Date.now()); } };
addEventListener('online', () => bad.clear());
export function getImage(src, ok, fail, first) {
  if (imgBad.has(src)) { if (fail) fail(); return; }
  if (imgOk.has(src)) { ok(src); return; } // déjà reçue (affichée ou préchargée) : posée tout de suite, sans repasser par la file
  const job = { src, ok, fail };
  if (first) imgQ.unshift(job); else imgQ.push(job);
  pumpImages();
}
function pumpImages() {
  while (S.imgActive < 6 && imgQ.length) {
    const j = imgQ.shift();
    S.imgActive++;
    const i = new Image();
    let over = false;
    const end = (good) => {
      if (over) return; over = true; clearTimeout(t); S.imgActive--;
      if (good) { imgOk.add(j.src); j.ok(j.src); } else { imgBad.add(j.src); if (j.fail) j.fail(); }
      pumpImages();
    };
    const t = setTimeout(() => { i.onload = i.onerror = null; i.src = ''; end(false); }, 15000);
    i.onload = () => { if (i.decode) i.decode().then(() => end(true), () => end(true)); else end(true); };
    i.onerror = () => end(false);
    i.src = j.src;
  }
}
// Image demandée d'avance, pour le cache du navigateur seulement (ni décodée ni affichée) ; un échec n'est pas retenu, la carte réessaiera.
export function preImage(src, done) {
  const i = new Image();
  let over = false;
  const end = (good) => { if (over) return; over = true; clearTimeout(t); i.onload = i.onerror = null; if (good) imgOk.add(src); else i.src = ''; done(good); };
  const t = setTimeout(() => end(false), 12000);
  i.onload = () => end(true);
  i.onerror = () => end(false);
  i.src = src;
}
// L'affiche apparaît en fondu par-dessus le dégradé de couleur.
export function setPic(art, src) {
  let p = art.querySelector('.pic');
  if (!p) { p = document.createElement('div'); p.className = 'pic'; art.insertBefore(p, art.firstChild); }
  art.classList.remove('ld'); art._ldDone && art._ldDone();
  p.style.backgroundImage = `url("${src.replace(/"/g, '%22')}")`;
  if (!p.classList.contains('on')) requestAnimationFrame(() => p.classList.add('on'));
}

// Onglet TV : quatre vues (En ce moment, Sport, Guide, Chaînes) bâties sur la même ligne de chaîne : logo, programme en cours, avancement, suivant.
// Écran large : la chaîne choisie se détaille à droite (image ou aperçu, résumé, programmes suivants).
// Téléphone et tablette debout : les mêmes vues avec les formes des autres onglets (affiche en tête, rangées de vignettes, grille).
import * as epg from './epg.js';
import { S } from './state.js';
import { $, h, esc } from './dom.js';
import { focus, current } from './nav.js';
import { hm } from './format.js';
import { isTv } from './native.js';
import { playerOpen } from './playback.js';
import { armPreview, stopPreview, snapsReady, applySnap } from './preview.js';
import { liveGroups, liveFlat, liveRecent, epgNow, epgDrop, epgAlts } from './livetv.js';
import { brandRows, eventInfo, capLive, isHome } from './channels.js';
import { byCat, fresh, seen, getImage, wireCards, titleOf2, likeButton, rowEl } from './rows.js';
import { tint } from './heroui.js';
import { likes, isLiked } from './library.js';
import { programArt } from './tmdb.js';
import { guideMenu } from './guide.js';
import { open } from './detailui.js';
import { liveSearchBar } from './livesearch.js';
import { sportRows } from './tvpage.js';
import { catSel, pickCat } from './app.js';

const VIEWS = [['now', 'En ce moment'], ['sport', 'Sport'], ['guide', 'Guide'], ['chan', 'Chaînes']];
const touch = () => document.documentElement.classList.contains('touch');
/** Assez de place pour le détail à droite et la grille du guide. */
const wide = () => innerWidth >= 900 && innerHeight >= 480;
const url = (u) => `url("${String(u).replace(/"/g, '%22')}")`;
const secs = () => Date.now() / 1000;
const pctOf = (p) => Math.max(1, Math.min(100, Math.round(((secs() - p.start) / (p.end - p.start)) * 100)));

// Programmes déjà reçus d'une chaîne (ou d'une autre version de la même), sans appel ; undefined s'ils ne sont pas encore là.
function listOf(it) {
  let l = epg.peek(it.id);
  if (l && !l.length) for (const id of epgAlts(it)) { const o = epg.peek(id); if (o && o.length) { l = o; break; } }
  return l;
}
const logo = (el, it) => { if (it.icon) getImage(it.icon, (u) => { el.style.backgroundImage = url(u); }, () => el.classList.add('none')); else el.classList.add('none'); };
const lazy = (el, fn) => { if (!seen) return fn(); el._load = fn; seen.observe(el); };

// ---------- ligne de chaîne ----------
/** `at` : heure montrée (guide du téléphone) ; sans elle, le programme en cours. */
export function chRow(it, opts = {}) {
  const c = h(`<div class="cr" data-f role="button"><i class="cr-l"></i><div class="cr-t"></div></div>`), name = opts.label ? opts.label(it) : titleOf2(it);
  c._item = it; c._hold = true; c._name = name; c._at = opts.at || 0;
  if (opts.recent) c._resume = 'recent';
  const lg = $('.cr-l', c); lg.setAttribute('data-n', name.slice(0, 14));
  if (!isTv) { const b = likeButton(it); b.removeAttribute('data-f'); b.tabIndex = -1; b.className = 'cr-h' + (isLiked(it) ? ' on' : ''); c.appendChild(b); }
  drawRow(c);
  lazy(c, () => { logo(lg, it); if (!eventInfo(it)) epgNow(it, 'tv').then(() => { c._asked = true; drawRow(c); }); });
  return c;
}
function drawRow(c) {
  const it = c._item, ev = eventInfo(it), l = ev ? null : listOf(it), t = c._at || secs();
  const i = l ? l.findIndex((p) => p.end > t) : -1, p = i >= 0 ? l[i] : null, on = p && p.start <= secs() && p.end > secs(), next = p && l[i + 1];
  const title = ev || (p && p.title), when = !p ? '' : on ? 'jusqu’à ' + hm(p.end) : hm(p.start) + ' – ' + hm(p.end);
  const html = title
    ? `<b>${esc(title)}</b><p><span>${esc(c._name)}</span>${when ? `<em>${when}</em>` : ''}</p>${on ? `<div class="cr-b"><i style="width:${pctOf(p)}%"></i></div>` : ''}${next ? `<small><em>${hm(next.start)}</em>${esc(next.title)}</small>` : ''}`
    : `<b>${esc(c._name)}</b>${l || c._asked ? '<p><span>Programme non communiqué</span></p>' : ''}`;
  if (c._html === html) return;
  c._html = html; $('.cr-t', c).innerHTML = html;
  c.setAttribute('aria-label', c._name + (title ? ', ' + title : '') + (when ? ', ' + when : ''));
  if (c._draw) c._draw();
}

// ---------- détail de la chaîne choisie ----------
function sidePanel() {
  const el = h('<aside class="tvp" aria-hidden="true"></aside>');
  let of = null, t = 0;
  const info = (c) => {
    const it = c._item, ev = eventInfo(it), l = (ev ? null : listOf(it)) || [], p = l.find((x) => x.end > secs()), on = p && p.start <= secs(), after = p ? l.slice(l.indexOf(p) + 1, l.indexOf(p) + 4) : [];
    const html = `<p class="tvp-n">${ev || (p && p.title) ? esc(c._name) : 'Programme non communiqué'}</p><h2>${esc(ev || (p && p.title) || c._name)}</h2>`
      + (on ? `<div class="tvp-p"><span>${hm(p.start)}</span><div><i style="width:${pctOf(p)}%"></i></div><span>${hm(p.end)}</span></div>` : '')
      + (p && p.desc ? `<p class="tvp-d">${esc(p.desc)}</p>` : '')
      + (after.length ? `<ul>${after.map((x) => `<li><em>${hm(x.start)}</em><span>${esc(x.title)}</span></li>`).join('')}</ul>` : '');
    const box = $('.tvp-i', el); if (box && box._h !== html) { box._h = html; box.innerHTML = html; }
    return ev ? '' : p && p.title;
  };
  const show = (c) => {
    of = c; const it = c._item;
    // Une image neuve par chaîne : l'aperçu de la précédente finit dans la sienne, hors de l'écran.
    el.innerHTML = '<div class="art tvp-a"><i class="tvp-l"></i></div>' + (touch() && !isTv ? '<div class="tvf-b"><button data-f class="btn primary">▶ Regarder</button><button data-f class="btn">Programme</button></div>' : '') + '<div class="tvp-i"></div>';
    if (touch() && !isTv) { const b = el.querySelectorAll('.tvf-b button'); b[0].onclick = () => open(it, c); b[1].onclick = () => guideMenu(c); }
    const art = c._art = $('.tvp-a', el), lg = $('.tvp-l', el); logo(lg, it); lg.setAttribute('data-n', c._name);
    const title = info(c); c._draw = () => { if (of === c) info(c); };
    snapsReady().then(() => { if (of === c && c._art === art) applySnap(c, it); });
    if (title) programArt(title).then((p) => { const u = p && (p.backdrop || p.poster); if (!u || of !== c) return; getImage(u, (x) => { if (of !== c || c._snap) return; art.style.backgroundImage = url(x); art.classList.add('prog'); }, null, true); }, () => {});
    armPreview(c, it);
  };
  return {
    el,
    // Touche maintenue : le détail attend que la sélection se pose.
    pick(c, now) { if (!wide() || c === of) return; stopPreview(); clearTimeout(t); if (now) show(c); else t = setTimeout(() => { if (c.isConnected && !playerOpen()) show(c); }, 140); },
    of: () => of,
    refresh() { if (of && of.isConnected) info(of); },
    stop() { clearTimeout(t); stopPreview(); of = null; el.innerHTML = ''; },
  };
}

// ---------- affiche en tête (téléphone, tablette debout) ----------
/** La chaîne la plus utile, présentée comme le film à la une des autres onglets. */
function lead(list) {
  const el = h(`<section class="tvf"><div class="tvf-a"><i class="tvp-l"></i></div><div class="tvf-t"><h1></h1><p></p><div class="cr-b"><i></i></div><div class="tvf-b"><button data-f class="btn primary">▶ Regarder</button><button data-f class="btn">Programme</button></div></div><div class="tvf-d"></div></section>`);
  const art = $('.tvf-a', el), lg = $('.tvp-l', el), b = el.querySelectorAll('button'), dots = $('.tvf-d', el); let i = 0, it = list[0], name = '', shown = null;
  art.onclick = () => b[0].click();
  b[0].onclick = () => open(it, b[0]); b[1].onclick = () => guideMenu(b[1]);
  const pic = (u, k) => { if (el.isConnected && shown === k) { art.style.backgroundImage = url(u); art.classList.add('prog'); if (i === list.indexOf(it)) tint(u); } };
  el._draw = () => {
    const ev = eventInfo(it), l = ev ? null : listOf(it), p = l && l.find((x) => x.start <= secs() && x.end > secs()), title = ev || (p && p.title) || name;
    $('h1', el).textContent = title; $('p', el).textContent = title === name ? 'En direct' : name + (p ? ' · jusqu’à ' + hm(p.end) : '');
    $('.cr-b', el).style.display = p ? '' : 'none'; if (p) $('.cr-b i', el).style.width = pctOf(p) + '%';
    if (title === shown) return;
    shown = title; art.classList.remove('prog'); art.style.backgroundImage = '';
    if (p || ev) programArt(title).then((x) => { const u = x && (x.backdrop || x.poster); if (u && shown === title) getImage(u, (y) => pic(y, title), null, true); }, () => {});
  };
  const set = (n) => {
    i = (n + list.length) % list.length; it = list[i]; name = titleOf2(it); shown = null; b[1]._item = it;
    lg.setAttribute('data-n', name); logo(lg, it); tint(null);
    dots.innerHTML = list.length > 1 ? list.map((_, k) => `<i${k === i ? ' class="on"' : ''}></i>`).join('') : '';
    el._draw(); if (!eventInfo(it)) epgNow(it, 'tv').then(() => { if (list[i] === it) el._draw(); });
  };
  // Glisser à gauche ou à droite change de programme, comme sur Accueil, Films et Séries.
  let x0 = 0, y0 = 0, dx = 0, on = 0;
  el.addEventListener('touchstart', (e) => { on = list.length > 1 && e.touches.length === 1; x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; dx = 0; }, { passive: true });
  el.addEventListener('touchmove', (e) => { if (on) dx = e.touches[0].clientX - x0; if (on && Math.abs(e.touches[0].clientY - y0) > Math.abs(dx)) on = 0; }, { passive: true });
  el.addEventListener('touchend', () => { if (on && Math.abs(dx) > 50) { el._swiped = Date.now(); set(i + (dx < 0 ? 1 : -1)); } on = 0; }, { passive: true });
  el.addEventListener('click', (e) => { if (Date.now() - (el._swiped || 0) < 400) { e.stopPropagation(); e.preventDefault(); } }, true);
  dots.addEventListener('click', (e) => { const k = [...dots.children].indexOf(e.target); if (k >= 0) set(k); });
  set(0);
  return el;
}

// ---------- guide en grille ----------
const SPAN = 3 * 3600;
// Moments proposés : maintenant, puis les prochains rendez-vous de la journée (douze heures au plus, ce que donne le serveur).
function slots() {
  const now = secs(), out = [{ t: 0, name: 'Maintenant' }];
  for (let d = 0; d < 2; d++) [[7, 'Matin'], [12, 'Midi'], [15, 'Après-midi'], [19, 'Début de soirée'], [21, 'Soirée'], [23, 'Nuit']].forEach(([H, name]) => {
    const x = new Date(); x.setDate(x.getDate() + d); x.setHours(H, 0, 0, 0); const t = x / 1000;
    if (t > now + 1800 && t < now + 12 * 3600) out.push({ t, name: (d ? 'Demain · ' : '') + name });
  });
  return out.slice(0, 5);
}
const floorHalf = (t) => t - (t % 1800);
function guideHead(from) {
  return h(`<div class="gl-h"><span></span><div>${[0, 1, 2, 3, 4, 5].map((i) => `<em>${hm(from + i * 1800)}</em>`).join('')}</div></div>`);
}
function guideRow(it, from) {
  const r = h(`<section class="row gl"><div class="gl-c"><i class="cr-l"></i><span>${esc(titleOf2(it))}</span></div><div class="row-scroll"></div></section>`), sc = $('.row-scroll', r), lg = $('.cr-l', r); lg.setAttribute('data-n', titleOf2(it).slice(0, 14));
  const cell = (html, left, width, p) => {
    const c = h(`<div class="gc" data-f role="button">${html}</div>`); c._item = it; c._hold = true; c._p = p; c.style.marginLeft = left + '%'; c.style.width = width + '%';
    c.setAttribute('aria-label', titleOf2(it) + (p ? ', ' + p.title + ', ' + hm(p.start) : '')); return c;
  };
  r._fill = () => {
    const l = listOf(it), had = sc.contains(current()), now = secs(); if (!l && r._l) return; r._l = l || null;
    sc.innerHTML = '';
    let at = from; const end = from + SPAN;
    (l || []).forEach((p) => {
      const a = Math.max(at, p.start), b = Math.min(end, p.end); if (b - a < 480) return; // moins de huit minutes à l'écran : illisible
      const on = p.start <= now && p.end > now, c = cell(`<b>${esc(p.title)}</b><small>${hm(p.start)} – ${hm(p.end)}</small>${on ? `<i class="gc-b" style="width:${pctOf(p)}%"></i>` : ''}`, ((a - at) / SPAN) * 100, ((b - a) / SPAN) * 100, p);
      if (on) c.classList.add('on'); if (b - a < 1500) c.classList.add('xs'); sc.appendChild(c); at = b;
    });
    if (!sc.firstChild) sc.appendChild(cell(`<small>${l || r._asked ? 'Programme non communiqué' : '&nbsp;'}</small>`, 0, 100, null));
    if (had) focus(sc.firstChild, false, touch());
  };
  r._fill();
  lazy(r, () => { logo(lg, it); epgNow(it, 'tv').then(() => { r._asked = true; r._fill(); }); });
  return r;
}

// ---------- onglet ----------
export const resetTv = () => { S.tvView = 'now'; S.tvTheme = null; S.sportTab = S.tvHour = ''; S.liveQuery = ''; catSel.live = null; };
export function buildTv(pane) {
  if (catSel.live) S.tvView = 'chan';
  const view = () => S.tvView || 'now';
  const hasSport = liveGroups().some((g) => g.name === 'Sport'), views = VIEWS.filter((v) => v[0] !== 'sport' || hasSport);
  const head = h(`<div class="tvh"><div class="gb-host"><div class="gbar" role="tablist">${views.map(([id, n]) => `<button data-f class="g" role="tab" data-v="${id}">${n}</button>`).join('')}</div></div></div>`);
  const host = h('<div class="rows"></div>'), side = sidePanel();
  pane.appendChild(head); pane.appendChild(host); pane.appendChild(side.el);
  const bar = liveSearchBar(pane, host, { row: (it) => chRow(it), shown: () => detail() }); head.appendChild(bar);
  const input = $('input', bar);
  let sport = null, queue = [], big = wide(), all = false, top1 = null;
  const main = () => $('#main');
  const find = (q) => { go('chan', true); input.value = q; input.dispatchEvent(new Event('input', { bubbles: true })); if (!touch()) focus(input); };

  // Détail à droite : la ligne choisie, sinon la première affichée ; vidé s'il n'y en a pas.
  const detail = () => {
    const f = current(), on = pane.classList.contains('ls-on'), box = on ? pane.querySelector('.lsearch') : host;
    if (f && f.classList.contains('cr') && f.offsetParent && box.contains(f)) return side.pick(f, true);
    const c = view() === 'now' || view() === 'chan' || on ? box.querySelector('.cr') : null; if (c) side.pick(c, true); else side.stop();
  };
  // Repère dans la page (élément choisi, sinon premier visible) : après une liste refaite, il reste à la même hauteur.
  const keyOf = (c) => (c._item ? 'c' + c._item.id : c._m ? 'm' + c._m.id : '');
  const mark1 = () => {
    const f = current(), had = !!f && host.contains(f), l = [...host.querySelectorAll('.cr, .card, .mt, .gc')], c = had ? f : l.find((x) => x.offsetParent && x.getBoundingClientRect().top > 90);
    return c ? { key: keyOf(c), sec: (c.closest('.row') || c).className, at: [...c.parentNode.children].indexOf(c), top: c.getBoundingClientRect().top, had } : null;
  };
  const back1 = (a) => {
    if (!a) return false;
    const same = () => [...host.querySelectorAll('.cr, .card, .mt, .gc')].filter((x) => a.key && keyOf(x) === a.key), row = [...host.querySelectorAll('.row')].find((x) => x.className === a.sec && x.querySelector('.cr, .card'));
    let l = same(); for (let k = 0; k < 40 && !l.length && queue.length; k++) { more(); l = same(); }
    const t = l.find((x) => x.closest('.row').className === a.sec) || (row && /pinned/.test(a.sec) && row.querySelectorAll('.cr, .card')[Math.min(a.at, row.querySelectorAll('.cr, .card').length - 1)]) || l[0];
    if (!t) return false;
    const d = t.getBoundingClientRect().top - a.top, mn = main(); if (mn && Math.abs(d) > 1) mn.scrollTop += d;
    if (a.had) focus(t, false, true);
    return true;
  };

  const section = (id, title, items, opts) => {
    const r = h(`<section class="row grid tvl${id ? ' pinned ' + id : ''}">${title ? `<h2>${esc(title)}</h2>` : ''}<div class="row-scroll"></div></section>`), sc = $('.row-scroll', r);
    items.forEach((it) => sc.appendChild(chRow(it, opts))); return r;
  };
  const button = (text, fn) => { const r = h('<section class="row grid tvl act"><div class="row-scroll"><button data-f class="mt-more"></button></div></section>'), b = $('button', r); b.textContent = text; b.onclick = fn; return r; };
  // Longue liste : par morceaux de trente lignes, la suite en approchant de la fin.
  const more = () => { const j = queue.shift(); if (j) host.appendChild(j()); };
  const enough = () => { const m = main(); for (let k = 0; k < 8 && queue.length && m && m.contains(pane) && m.scrollHeight < m.scrollTop + m.clientHeight + 1400; k++) more(); };
  const start = () => { more(); setTimeout(enough, 40); };
  const chunk = (title, items, opts) => { for (let i = 0; i < items.length; i += 30) { const part = items.slice(i, i + 30), t = i ? '' : title; queue.push(() => { const r = section('', t, part, opts); if (i) r.classList.add('cont'); return r; }); } };
  const subBar = (cls, list, on) => {
    const r = h(`<section class="row sptabs txt ${cls}"><div class="row-scroll" role="tablist">${list.map((x) => `<button data-f class="spt${x.sel ? ' sel' : ''}" role="tab" aria-selected="${!!x.sel}">${esc(x.name)}</button>`).join('')}</div></section>`);
    r.addEventListener('click', (e) => { const b = e.target.closest('.spt'); if (!b) return; const i = [...b.parentNode.children].indexOf(b); on(list[i], b, r); });
    host.appendChild(r); const s = $('.sel', r); if (s) setTimeout(() => { const p = s.parentNode; if (s.offsetLeft + s.offsetWidth > p.clientWidth) p.scrollLeft = s.offsetLeft - 40; }, 60);
    return r;
  };
  const mark = (r, b) => r.querySelectorAll('.spt').forEach((x) => { x.classList.toggle('sel', x === b); x.setAttribute('aria-selected', x === b); });
  const clearAfter = (r) => { queue = []; while (r.nextSibling) host.removeChild(r.nextSibling); };

  // Vignettes sur plusieurs colonnes (petit écran), par morceaux de vingt-quatre.
  const tiles = (items, label) => { for (let i = 0; i < items.length; i += 24) queue.push(() => { const r = rowEl({ title: '', items: items.slice(i, i + 24), wide: true, grid: true, label }); r.classList.add('tvg'); $('h2', r).remove(); return r; }); };

  // --- En ce moment : mes chaînes, un match, dernières regardées, chaînes principales.
  const mine = () => Object.values(likes()).filter((p) => p.item && p.item.type === 'live').sort((a, b) => a.at - b.at).map((p) => fresh(p.item)).filter((x, i, a) => a.indexOf(x) === i);
  const pins = () => {
    const liked = mine(), rec = liveRecent().filter((x) => liked.indexOf(x) < 0).slice(0, 5), shown = new Set(liked.concat(rec)), out = [], cut = !all && liked.length > 7;
    if (liked.length) { const r = section('liked', 'Mes chaînes', cut ? liked.slice(0, 6) : liked); if (cut) { const b = h(`<button data-f class="mt-more">Voir mes ${liked.length - 6} autres chaînes</button>`); b.onclick = () => { all = true; repin(); const x = host.querySelectorAll('.liked .cr')[6]; if (x) focus(x, false, touch()); }; $('.row-scroll', r).appendChild(b); } out.push(r); }
    if (rec.length) out.push(section('recent', 'Regardées récemment', rec, { recent: true }));
    out.push(section('top', 'Chaînes principales', liveFlat().filter((x) => isHome(x) && !shown.has(x)).slice(0, 20)));
    out.push(button('Toutes les chaînes', () => go('chan')));
    return out;
  };
  // Petit écran : la chaîne à la une, puis des rangées comme dans Films et Séries.
  const pinsSmall = () => {
    const liked = mine(), rec = liveRecent(), main1 = liveFlat().filter(isHome), out = [];
    // À la une : tes dernières chaînes et tes favorites d'abord, puis les chaînes principales ; cinq au plus.
    const lst = rec.slice(0, 2).concat(liked.slice(0, 2), main1).filter((x, i, a) => a.indexOf(x) === i).slice(0, 5), key = lst.map((x) => x.id).join();
    if (lst.length && (!top1 || top1._of !== key)) { top1 = lead(lst); top1._of = key; }
    if (lst.length) out.push(top1);
    if (liked.length) out.push(rowEl({ id: 'liked', title: 'Mes chaînes', items: liked, wide: true }));
    if (rec.length > 1) out.push(rowEl({ id: 'recent', title: 'Regardées récemment', items: rec.slice(1), wide: true, resume: 'recent' }));
    out.push(rowEl({ id: 'top', title: 'Chaînes principales', items: main1.slice(0, 24), wide: true }));
    return out;
  };
  let pinned = [];
  // Refait les listes (favori ajouté, chaîne regardée) sans perdre la sélection ni l'endroit.
  const repin = () => {
    if (view() !== 'now') { host.querySelectorAll('.cr').forEach((c) => { const b = $('.cr-h', c); if (b) b.classList.toggle('on', isLiked(c._item)); }); return; }
    const a = main() && main().contains(pane) ? mark1() : null;
    const old = pinned; pinned = big ? pins() : pinsSmall(); const mark0 = document.createComment(''); host.insertBefore(mark0, old[0] && old[0].parentNode === host ? old[0] : null); pinned.forEach((e) => host.insertBefore(e, mark0)); old.forEach((e) => { if (pinned.indexOf(e) < 0) e.remove(); }); mark0.remove();
    if (sport) sport.after(pinned[big ? 0 : 1] || pinned[0]);
    back1(a);
  };

  const themed = () => {
    const f = catSel.live && byCat(S.cat.live).find(([k]) => k === catSel.live), g = S.tvTheme && liveGroups().find((x) => x.name === S.tvTheme);
    if (!big) { if (catSel.live) tiles(f ? f[1] : []); else if (g) brandRows(g).forEach((r) => queue.push(() => rowEl({ ...r, wide: true }))); else tiles(liveFlat()); return; }
    if (catSel.live) { chunk(catSel.live, f ? f[1] : []); return; }
    if (g) brandRows(g).forEach((r) => chunk(r.title, r.items, { label: typeof r.label === 'function' ? r.label : (x) => capLive(x, r.label) })); else chunk('', liveFlat());
  };
  const draw = {
    now() {
      pinned = big ? pins() : pinsSmall(); pinned.forEach((e) => host.appendChild(e));
      if (hasSport) sport = sportRows(host, { full: false, strip: !big, find, after: pinned[big ? 0 : 1] || pinned[0] });
      if (big) return;
      // La suite, thème par thème, en approchant de la fin.
      liveGroups().filter((g) => g.name !== 'Sport').forEach((g) => { const items = [].concat(...brandRows(g).map((r) => r.items)).slice(0, 24); if (items.length) queue.push(() => rowEl({ title: g.name, items, wide: true })); });
      queue.push(() => button('Toutes les chaînes', () => go('chan'))); setTimeout(enough, 60);
    },
    sport() {
      sport = sportRows(host, { full: true, find });
      host.appendChild(button('Toutes les chaînes de sport', () => { S.tvTheme = 'Sport'; go('chan'); }));
    },
    guide() {
      const l = slots();
      const fill = (s, r) => {
        clearAfter(r); const list = mine().concat(liveRecent(), liveFlat().filter(isHome)).filter((x, i, a) => a.indexOf(x) === i && !eventInfo(x)).slice(0, 80);
        if (!big) { chunk('', list, { at: s.t ? s.t + 60 : 0 }); return start(); }
        const from = floorHalf(s.t || secs()); host.appendChild(guideHead(from));
        for (let i = 0; i < list.length; i += 10) { const part = list.slice(i, i + 10); queue.push(() => { const f = document.createDocumentFragment(); part.forEach((it) => f.appendChild(guideRow(it, from))); return f; }); }
        start();
      };
      const at = l.find((x) => x.name === S.tvHour) || l[0];
      const r = subBar('hours', l.map((x) => ({ ...x, sel: x === at })), (s, b, row) => { S.tvHour = s.name; mark(row, b); if (main()) main().scrollTop = 0; fill(s, row); });
      fill(at, r);
    },
    chan() {
      const l = [{ name: 'Toutes', id: null }].concat(liveGroups().map((g) => ({ name: g.name, id: g.name }))); l.forEach((x) => { x.sel = !catSel.live && x.id === (S.tvTheme || null); });
      l.push({ name: (catSel.live || 'Catégories') + ' ▾', cat: true, sel: !!catSel.live });
      const r = subBar('themes', l, (x, b, row) => { if (x.cat) return pickCat('live'); S.tvTheme = x.id; catSel.live = null; row.lastElementChild.lastElementChild.textContent = 'Catégories ▾'; mark(row, b); if (main()) main().scrollTop = 0; clearAfter(row); themed(); start(); detail(); });
      themed(); start(); return r;
    },
  };
  // Première ligne détaillée d'office, avant tout déplacement.
  const firstRow = () => host.querySelector('.cr, .tvf .btn, .card') || host.querySelector('.gc, .mrow [data-f], .spt.sel, [data-f]');
  const paint = () => {
    const v = view(); if (sport) { sport.stop(); sport = null; }
    epgDrop('tv'); side.stop(); host.innerHTML = ''; queue = []; pinned = []; top1 = null; big = wide(); pane.classList.toggle('sm', !big); tint(null);
    VIEWS.forEach(([id]) => pane.classList.toggle('v-' + id, id === v)); pane.classList.toggle('sp', v === 'sport');
    head.querySelectorAll('.g').forEach((b) => { const on = b.dataset.v === v; b.classList.toggle('sel', on); b.setAttribute('aria-selected', on); });
    draw[v]();
    setTimeout(() => { if (pane.isConnected && view() === v) detail(); }, 60);
  };
  function go(v, quiet) {
    if (input.value) { input.value = ''; input.dispatchEvent(new Event('input')); }
    S.tvView = v; if (!quiet) { S.sportTab = S.tvHour = ''; } if (v !== 'chan') { catSel.live = null; S.tvTheme = null; } paint(); if (main()) main().scrollTop = 0;
    if (!quiet && !touch()) focus($('.g.sel', head), false);
  }
  // Retour depuis la recherche d'une chaîne pour un match : la même vue, sur le même match.
  pane._toMatch = (fr) => {
    go(fr.v, true); let n = 0;
    const seek = () => { const c = [...host.querySelectorAll('.mt')].find((x) => x._m && x._m.id === fr.id); if (c) focus(c, false); else if (++n < 15 && view() === fr.v) setTimeout(seek, 120); else if (!touch()) focus($('.g.sel', head), false); };
    seek();
  };
  pane._back = () => {
    if (view() === 'chan' && (catSel.live || S.tvTheme)) { S.tvTheme = null; catSel.live = null; paint(); if (main()) main().scrollTop = 0; return true; }
    if (view() !== 'now') { go('now', true); return true; }
    return false;
  };
  // Grand écran au doigt : un premier toucher montre le détail, le second (ou « Regarder ») lance la chaîne.
  pane.addEventListener('click', (e) => {
    const c = touch() && !isTv && big && view() !== 'guide' && e.target.closest && !e.target.closest('.cr-h') && e.target.closest('.cr'); if (!c || side.of() === c) return;
    e.stopPropagation(); side.pick(c, true); pane.querySelectorAll('.cr.on').forEach((x) => x.classList.remove('on')); c.classList.add('on');
  }, true);
  head.addEventListener('click', (e) => { const b = e.target.closest && e.target.closest('.g'); if (b) go(b.dataset.v); });
  pane.addEventListener('click', (e) => {
    const c = e.target.closest && e.target.closest('.gc'); if (!c || Date.now() - (c._fv || 0) < 900) return;
    if (c._p && c._p.start > secs()) guideMenu(c); else open(c._item, c); // à venir : le programme de la chaîne ; en cours : la chaîne
  });
  pane.addEventListener('contextmenu', (e) => { const c = e.target.closest && e.target.closest('.gc'); if (c) { e.preventDefault(); c._fv = Date.now(); guideMenu(c); } });
  wireCards(host);
  pane.addEventListener('focusitem', (e) => {
    const c = e.target; if (c.classList.contains('cr')) side.pick(c); else stopPreview();
    side.el.classList.toggle('off', isTv && host.contains(c) && !c.classList.contains('cr') && !c.classList.contains('spt')); // un match est choisi : le détail d'une autre chaîne tromperait
    if (!queue.length) return;
    const row = c.closest && c.closest('.row'); if (row && host.contains(row)) { let n = 0; for (let x = row.nextElementSibling; x && n < 4; x = x.nextElementSibling) n++; if (n < 4 && (row.classList.contains('gl') || c.offsetTop > row.offsetHeight - innerHeight)) more(); }
  });
  const onScroll = () => { if (queue.length && main() && main().contains(pane)) enough(); };
  const onSize = () => { const w = wide(); if (w !== big) { const a = mark1(); let n = 0; paint(); const seek = () => { if (!back1(a) && ++n < 12) setTimeout(seek, 120); else if (n >= 12 && a && a.had && !host.contains(current()) && !touch()) focus($('.g.sel', head), false); }; seek(); if (pane.classList.contains('ls-on')) detail(); } enough(); };
  const m0 = main(); if (m0) m0.addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onSize);
  // Chaque demi-minute : avancement, et programme suivant quand le précédent est fini.
  const tick = setInterval(() => {
    if (!pane.isConnected || document.hidden || playerOpen()) return;
    const H = innerHeight;
    pane.querySelectorAll('.cr').forEach((c) => { if (!c._load && c.offsetParent) { const r = c.getBoundingClientRect(); if (r.bottom < -H || r.top > 2 * H) return; if (listOf(c._item) === undefined) epgNow(c._item, 'tv').then(() => drawRow(c)); else drawRow(c); } });
    side.refresh(); if (top1 && top1.isConnected) top1._draw();
  }, 30e3);
  pane._pin = repin;
  pane._stop = () => { epgDrop('tv'); if (sport) sport.stop(); side.stop(); clearInterval(tick); if (m0) m0.removeEventListener('scroll', onScroll); removeEventListener('resize', onSize); };
  pane._entry = firstRow;
  paint();
  return firstRow();
}

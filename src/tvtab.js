// Onglet TV : quatre vues (En ce moment, Sport, Guide, Chaînes) bâties sur la même ligne de chaîne : logo, programme en cours, avancement, suivant.
// Écran large : la chaîne choisie se détaille à droite (image ou aperçu, résumé, programmes suivants) ; téléphone : la liste seule.
import * as epg from './epg.js';
import { S } from './state.js';
import { $, h, esc } from './dom.js';
import { focus, current } from './nav.js';
import { hm } from './format.js';
import { isTv } from './native.js';
import { playerOpen } from './playback.js';
import { armPreview, stopPreview, snapsReady, applySnap } from './preview.js';
import { liveGroups, liveFlat, liveRecent, epgNow, epgAlts } from './livetv.js';
import { brandRows, eventInfo, capLive, isHome } from './channels.js';
import { byCat, fresh, seen, getImage, wireCards, titleOf2, likeButton } from './rows.js';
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
  lazy(c, () => { logo(lg, it); if (!eventInfo(it)) epgNow(it).then(() => { c._asked = true; drawRow(c); }); });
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
    const html = `<p class="tvp-n">${esc(c._name)}</p><h2>${esc(ev || (p && p.title) || c._name)}</h2>`
      + (on ? `<div class="tvp-p"><span>${hm(p.start)}</span><div><i style="width:${pctOf(p)}%"></i></div><span>${hm(p.end)}</span></div>` : '')
      + (p && p.desc ? `<p class="tvp-d">${esc(p.desc)}</p>` : '')
      + (after.length ? `<ul>${after.map((x) => `<li><em>${hm(x.start)}</em><span>${esc(x.title)}</span></li>`).join('')}</ul>` : '');
    const box = $('.tvp-i', el); if (box && box._h !== html) { box._h = html; box.innerHTML = html; }
    return ev ? '' : p && p.title;
  };
  const show = (c) => {
    of = c; const it = c._item;
    // Une image neuve par chaîne : l'aperçu de la précédente finit dans la sienne, hors de l'écran.
    el.innerHTML = '<div class="art tvp-a"><i class="tvp-l"></i></div><div class="tvp-i"></div>' + (isTv ? '<p class="tvp-k"><b>OK</b> regarder<b>OK long</b> programme et favori</p>' : '');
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
    refresh() { if (of && of.isConnected) info(of); },
    stop() { clearTimeout(t); stopPreview(); of = null; el.innerHTML = ''; },
  };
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
      if (on) c.classList.add('on'); sc.appendChild(c); at = b;
    });
    if (!sc.firstChild) sc.appendChild(cell(`<small>${l || r._asked ? 'Programme non communiqué' : '&nbsp;'}</small>`, 0, 100, null));
    if (had) focus(sc.firstChild, false, touch());
  };
  r._fill();
  lazy(r, () => { logo(lg, it); epgNow(it).then(() => { r._asked = true; r._fill(); }); });
  return r;
}

// ---------- onglet ----------
export const resetTv = () => { S.tvView = 'now'; S.tvTheme = null; S.liveQuery = ''; catSel.live = null; };
export function buildTv(pane) {
  if (catSel.live) S.tvView = 'chan';
  const view = () => S.tvView || 'now';
  const hasSport = liveGroups().some((g) => g.name === 'Sport'), views = VIEWS.filter((v) => v[0] !== 'sport' || hasSport);
  const head = h(`<div class="tvh"><div class="gb-host"><div class="gbar" role="tablist">${views.map(([id, n]) => `<button data-f class="g" role="tab" data-v="${id}">${n}</button>`).join('')}</div></div></div>`);
  const host = h('<div class="rows"></div>'), side = sidePanel();
  pane.appendChild(head); pane.appendChild(host); pane.appendChild(side.el);
  const bar = liveSearchBar(pane, host, { row: (it) => chRow(it), shown: (c) => { const f = current(); if (!f || !f.classList.contains('cr') || !pane.contains(f) || !f.offsetParent) side.pick(c, true); } }); head.appendChild(bar);
  const input = $('input', bar);
  let sport = null, queue = [], big = wide(), all = false;
  const main = () => $('#main');
  const find = (q) => { go('chan', true); input.value = q; input.dispatchEvent(new Event('input', { bubbles: true })); if (!touch()) focus(input); };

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

  // --- En ce moment : mes chaînes, un match, dernières regardées, chaînes principales.
  const mine = () => Object.values(likes()).filter((p) => p.item && p.item.type === 'live').sort((a, b) => a.at - b.at).map((p) => fresh(p.item)).filter((x, i, a) => a.indexOf(x) === i);
  const pins = () => {
    const liked = mine(), rec = liveRecent().filter((x) => liked.indexOf(x) < 0).slice(0, 5), shown = new Set(liked.concat(rec)), out = [], cut = !all && liked.length > 7;
    if (liked.length) { const r = section('liked', 'Mes chaînes', cut ? liked.slice(0, 6) : liked); if (cut) { const b = h(`<button data-f class="mt-more">Voir mes ${liked.length - 6} autres chaînes</button>`); b.onclick = () => { all = true; repin(); const x = host.querySelectorAll('.liked .cr')[6]; if (x) focus(x, false, touch()); }; $('.row-scroll', r).appendChild(b); } out.push(r); }
    if (rec.length) out.push(section('recent', 'Regardées récemment', rec, { recent: true }));
    out.push(section('top', 'Chaînes principales', liveFlat().filter((x) => isHome(x) && !shown.has(x)).slice(0, 20)));
    if (!liked.length) $('h2', out[0]).insertAdjacentHTML('afterend', `<p class="tv-tip">${isTv ? 'OK long sur une chaîne : l’ajouter à tes chaînes, en haut de cette page.' : 'Touche le cœur d’une chaîne pour la garder en haut de cette page.'}</p>`);
    out.push(button('Toutes les chaînes', () => go('chan')));
    return out;
  };
  let pinned = [];
  // Refait les listes (favori ajouté, chaîne regardée) sans perdre la sélection ni l'endroit.
  const repin = () => {
    if (view() !== 'now') { host.querySelectorAll('.cr').forEach((c) => { const b = $('.cr-h', c); if (b) b.classList.toggle('on', isLiked(c._item)); }); return; }
    const c = current(), in0 = c && host.contains(c) && c._item, sec = in0 && c.closest('.row').className, top = main() ? main().scrollTop : 0;
    const old = pinned; pinned = pins(); const at = old[0]; pinned.forEach((e) => host.insertBefore(e, at && at.parentNode === host ? at : null)); old.forEach((e) => e.remove());
    if (sport) sport.after(pinned[0]);
    if (in0) { const l = [...host.querySelectorAll('.cr')].filter((x) => x._item === in0), t = l.find((x) => x.closest('.row').className === sec) || l[0] || host.querySelector('.cr'); if (t) focus(t, false, true); }
    if (main() && main().contains(pane)) main().scrollTop = top;
  };

  const themed = () => {
    if (catSel.live) { const f = byCat(S.cat.live).find(([k]) => k === catSel.live); chunk(catSel.live, f ? f[1] : []); return; }
    const g = S.tvTheme && liveGroups().find((x) => x.name === S.tvTheme);
    if (g) brandRows(g).forEach((r) => chunk(r.title, r.items, { label: typeof r.label === 'function' ? r.label : (x) => capLive(x, r.label) })); else chunk('', liveFlat());
  };
  const draw = {
    now() {
      pinned = pins(); pinned.forEach((e) => host.appendChild(e));
      if (hasSport) sport = sportRows(host, { full: false, find, after: pinned[0] });
    },
    sport() {
      sport = sportRows(host, { full: true, find });
      host.appendChild(button('Toutes les chaînes de sport', () => { S.tvTheme = 'Sport'; go('chan'); }));
    },
    guide() {
      const l = slots();
      const fill = (s, r) => {
        clearAfter(r); const list = mine().concat(liveRecent(), liveFlat().filter(isHome)).filter((x, i, a) => a.indexOf(x) === i && !eventInfo(x)).slice(0, 80);
        if (!wide()) { chunk('', list, { at: s.t ? s.t + 60 : 0 }); return start(); }
        const from = floorHalf(s.t || secs()); host.appendChild(guideHead(from));
        for (let i = 0; i < list.length; i += 10) { const part = list.slice(i, i + 10); queue.push(() => { const f = document.createDocumentFragment(); part.forEach((it) => f.appendChild(guideRow(it, from))); return f; }); }
        start();
      };
      const r = subBar('hours', l.map((x, i) => ({ ...x, sel: !i })), (s, b, row) => { mark(row, b); if (main()) main().scrollTop = 0; fill(s, row); });
      fill(l[0], r);
    },
    chan() {
      const l = [{ name: 'Toutes', id: null }].concat(liveGroups().map((g) => ({ name: g.name, id: g.name }))); l.forEach((x) => { x.sel = !catSel.live && x.id === (S.tvTheme || null); });
      l.push({ name: (catSel.live || 'Catégories') + ' ▾', cat: true, sel: !!catSel.live });
      const r = subBar('themes', l, (x, b, row) => { if (x.cat) return pickCat('live'); S.tvTheme = x.id; catSel.live = null; row.lastElementChild.lastElementChild.textContent = 'Catégories ▾'; mark(row, b); if (main()) main().scrollTop = 0; side.stop(); clearAfter(row); themed(); start(); });
      themed(); start(); return r;
    },
  };
  // Première ligne détaillée d'office, avant tout déplacement.
  const firstRow = () => host.querySelector('.cr') || host.querySelector('.gc, .mrow [data-f], .spt.sel, [data-f]');
  const paint = () => {
    const v = view(); if (sport) { sport.stop(); sport = null; }
    side.stop(); host.innerHTML = ''; queue = []; pinned = [];
    VIEWS.forEach(([id]) => pane.classList.toggle('v-' + id, id === v)); pane.classList.toggle('sp', v === 'sport');
    head.querySelectorAll('.g').forEach((b) => { const on = b.dataset.v === v; b.classList.toggle('sel', on); b.setAttribute('aria-selected', on); });
    draw[v]();
    const c = host.querySelector('.cr'); if (c && v !== 'sport') setTimeout(() => { if (c.isConnected && pane.isConnected && !host.contains(current())) side.pick(c, true); }, 60);
  };
  function go(v, quiet) {
    if (input.value) { input.value = ''; input.dispatchEvent(new Event('input')); }
    S.tvView = v; if (v !== 'chan') { catSel.live = null; S.tvTheme = null; } paint(); if (main()) main().scrollTop = 0;
    if (!quiet && !touch()) focus($('.g.sel', head), false);
  }
  head.addEventListener('click', (e) => { const b = e.target.closest && e.target.closest('.g'); if (b) go(b.dataset.v); });
  pane.addEventListener('click', (e) => {
    const c = e.target.closest && e.target.closest('.gc'); if (!c || Date.now() - (c._fv || 0) < 900) return;
    if (c._p && c._p.start > secs()) guideMenu(c); else open(c._item, c); // à venir : le programme de la chaîne ; en cours : la chaîne
  });
  pane.addEventListener('contextmenu', (e) => { const c = e.target.closest && e.target.closest('.gc'); if (c) { e.preventDefault(); c._fv = Date.now(); guideMenu(c); } });
  wireCards(host);
  pane.addEventListener('focusitem', (e) => {
    const c = e.target; if (c.classList.contains('cr')) side.pick(c); else stopPreview();
    if (!queue.length) return;
    const row = c.closest && c.closest('.row'); if (row && host.contains(row)) { let n = 0; for (let x = row.nextElementSibling; x && n < 4; x = x.nextElementSibling) n++; if (n < 4 && (row.classList.contains('gl') || c.offsetTop > row.offsetHeight - innerHeight)) more(); }
  });
  const onScroll = () => { if (queue.length && main() && main().contains(pane)) enough(); };
  const onSize = () => { const w = wide(); if (w !== big) { big = w; side.stop(); if (view() === 'guide') paint(); } enough(); };
  const m0 = main(); if (m0) m0.addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onSize);
  // Chaque demi-minute : avancement, et programme suivant quand le précédent est fini.
  const tick = setInterval(() => {
    if (!pane.isConnected || document.hidden || playerOpen()) return;
    const H = innerHeight;
    pane.querySelectorAll('.cr').forEach((c) => { if (!c._load && c.offsetParent) { const r = c.getBoundingClientRect(); if (r.bottom < -H || r.top > 2 * H) return; if (listOf(c._item) === undefined) epgNow(c._item).then(() => drawRow(c)); else drawRow(c); } });
    side.refresh();
  }, 30e3);
  pane._pin = repin;
  pane._stop = () => { if (sport) sport.stop(); side.stop(); clearInterval(tick); if (m0) m0.removeEventListener('scroll', onScroll); removeEventListener('resize', onSize); };
  pane._entry = firstRow;
  paint();
  return firstRow();
}

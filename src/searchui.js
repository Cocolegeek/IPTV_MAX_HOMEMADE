// Écran de recherche (téléphone et télécommande) et index de recherche du catalogue.
import { tmdbKey, kv } from './store.js';
import { cleanTitle, enrich, withLast, yearSpan, altTitles, searchPeople } from './tmdb.js';
import { createIndex, indexBuilder, norm } from './search.js';
import { focus, onKey, current } from './nav.js';
import { $, h, esc } from './dom.js';
import { S } from './state.js';
import { fresh, titleOf2, cardEl, wireCards, whenVisible } from './rows.js';
import { top, byAdded, actorView } from './detailui.js';

// Films et séries seulement : les chaînes se cherchent dans l'onglet TV (livesearch.js).
const allItems = () => [...S.cat.movies, ...S.cat.series];
const otherNames = (x) => (x.alt ? [].concat(x.alt).join(' ') : ''); // titre original, autre langue
export function index() {
  if (S.searchCat !== S.cat) {
    S.searchCat = S.cat;
    if (S.building && S.building.cat === S.cat) { S.searchIdx = S.building.job.now(); S.building = null; } // on cherche avant la fin : on termine ce qui reste
    else S.searchIdx = createIndex(allItems(), titleOf2, otherNames);
  }
  return S.searchIdx;
}
// Construit l'index de recherche en arrière-plan, par tranches : la première frappe ne fige plus l'écran.
export function prepareIndex() {
  const c = S.cat;
  if (!c || S.searchCat === c || (S.building && S.building.cat === c)) return;
  const job = indexBuilder(allItems(), titleOf2, undefined, undefined, otherNames);
  S.building = { cat: c, job };
  job.promise.then((idx) => {
    if (S.building && S.building.job === job) S.building = null;
    if (S.cat === c && S.searchCat !== c) { S.searchCat = c; S.searchIdx = idx; }
  });
}
// Résolue quand l'index de recherche du catalogue courant est prêt (le construit en arrière-plan s'il ne l'est pas encore).
export function indexReady() {
  prepareIndex();
  const c = S.cat;
  if (S.searchCat === c) return Promise.resolve();
  return S.building && S.building.cat === c ? S.building.job.promise.then(() => {}, () => {}) : Promise.resolve();
}
// Résultats de recherche : acteurs et réalisateurs trouvés, dans une catégorie sous les titres ; un appui ouvre sa filmographie.
function peopleSection(host, people) {
  let box = $('.people', host);
  if (!people || !people.length) { if (box) box.remove(); return; }
  if (!box) { box = h('<div class="people"></div>'); host.appendChild(box); }
  box.innerHTML = '<h3>Acteurs et réalisateurs</h3><div class="cast">' + people.map((a, n) => `<div class="c" data-f data-i="${n}" role="button" aria-label="Voir la filmographie de ${esc(a.name)}"><div class="ph" style="background-image:url('${a.photo}')"></div><b>${esc(a.name)}</b><small>${esc(a.job)}</small></div>`).join('') + '</div>';
  box.onclick = (e) => { const c = e.target.closest ? e.target.closest('.c[data-i]') : null; if (c) actorView(people[+c.dataset.i]); };
}
// Affiche en liste (téléphone) : vignette à gauche, colonne de texte centrée (titre, programme, horaires), bouton lecture à droite.
function subOf(it) {
  if (!it || (it.type !== 'movie' && it.type !== 'series')) return null;
  const sub = document.createElement('div'); sub.className = 'cap sbt';
  const put = (y) => { sub.textContent = (it.type === 'movie' ? 'Film' : 'Série') + (y ? ' · ' + y : ''); };
  if (it.type === 'movie') { put(cleanTitle(it.name).year); return sub; }
  // Série : années de la première et de la dernière saison sortie (TMDB, à l'approche de l'écran, gardées en mémoire) ; à défaut, l'année
  // de la liste du serveur. Aucune requête au fournisseur.
  const y0 = it.year || cleanTitle(it.name).year;
  put('');
  whenVisible(sub, async () => {
    const e = await enrich(it).catch(() => null);
    put(e ? yearSpan(e.year, e.last) || y0 : y0);
    if (e && e.year) { const f = await withLast(it).catch(() => null); if (f) put(yearSpan(f.year, f.last)); }
  });
  return sub;
}
function textCol(c) {
  const t = document.createElement('div'); t.className = 'stxt';
  const cap = c.querySelector('.cap'); if (cap) t.appendChild(cap);
  // Sous le titre : type et année, pour distinguer deux titres identiques (« Dune » 1984 et 2021).
  const sub = subOf(c._item); if (sub) t.appendChild(sub);
  c.appendChild(t); c._txt = t;
}
// Met le terme cherché en évidence dans un titre (sans accent ni casse), texte échappé.
function mark(el, q) {
  if (!el || !q) return;
  const t = el.textContent, words = norm(q).split(' ').filter((w) => w.length > 1);
  if (!words.length) return;
  // Normalisation lettre à lettre (sans accent ni casse) : la longueur reste celle du titre, même avec « : » ou « œ ».
  const flat = Array.prototype.map.call(t, (c) => { const n = norm(c); return n.length === 1 ? n : c.toLowerCase(); }).join('');
  const on = new Array(t.length);
  words.forEach((w) => { let i = flat.indexOf(w); while (i >= 0) { for (let k = i; k < i + w.length; k++) on[k] = 1; i = flat.indexOf(w, i + w.length); } });
  let out = '', open = false;
  for (let i = 0; i < t.length; i++) {
    if (!!on[i] !== open) { out += open ? '</b>' : '<b>'; open = !open; }
    out += esc(t[i]);
  }
  el.innerHTML = out + (open ? '</b>' : '');
}
const ICO_SEARCH = '<svg class="sf-ico" viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg>';
const ICO_CLEAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7l10 10M17 7L7 17"/></svg>';
const recentQ = () => kv.get('recentQ', []);
const keepQ = (q) => { const t = q.trim(); if (t.length < 2) return; kv.set('recentQ', [t].concat(recentQ().filter((x) => x !== t)).slice(0, 8)); };
export function searchView(main) {
  prepareIndex();
  if (document.documentElement.classList.contains('side')) return searchViewTv(main);
  const v = h(`<section class="search bgpage"><h2 class="s-title">Rechercher</h2><div class="sfield">${ICO_SEARCH}<input class="sf-in" data-f type="search" placeholder="Search in Potimarron TV" value="${esc(S.lastQuery)}" autocapitalize="off" autocorrect="off" spellcheck="false" autocomplete="off" enterkeyhint="search"><button data-f class="sf-clear" aria-label="Effacer" type="button">${ICO_CLEAR}</button></div>
    <div class="s-chips"></div><div class="s-recent"></div><h3 class="s-sub"></h3><div class="s-none"></div><div class="grid"></div></section>`);
  main.appendChild(v);
  const input = $('input', v), info = $('.s-none', v), grid = $('.grid', v), clr = $('.sf-clear', v), chipBox = $('.s-chips', v), recent = $('.s-recent', v), field = $('.sfield', v);
  let kind = 'all';
  const chips = {};
  [['all', 'Tout'], ['movie', 'Films'], ['series', 'Séries']].forEach(([k, l]) => {
    const b = h(`<button data-f class="btn chip g hidden" type="button">${l}</button>`); b._l = l;
    b.onclick = () => { kind = k; draw(base, true); };
    chips[k] = b; chipBox.appendChild(b);
  });
  clr.onclick = () => { input.value = ''; run(); input.focus(); };
  const drawRecent = () => {
    const names = S.lastQuery.length < 2 ? recentQ() : [];
    recent.innerHTML = names.length ? '<div class="s-rh"><h3 class="s-sub">Recherches récentes</h3><button data-f class="s-erase" type="button">Effacer</button></div>' : '';
    names.forEach((n) => { const b = h(`<button data-f class="rq" type="button">${ICO_SEARCH}<span>${esc(n)}</span></button>`); b.onclick = () => { input.value = n; run(); }; recent.appendChild(b); });
    const er = $('.s-erase', recent); if (er) er.onclick = () => { kv.set('recentQ', []); drawRecent(); };
  };
  wireCards(grid);
  grid.addEventListener('click', (e) => { if (e.target.closest && e.target.closest('.card')) keepQ(S.lastQuery); });
  let wait = 0, remote = 0, ctrl = null, shown = [], base = [];
  // Sans recherche : « Séries et films suggérés » (derniers ajouts du catalogue), pour que la page ne soit jamais vide.
  const suggested = () => { const l = [].concat(S.cat.movies, S.cat.series), n = l.filter((x) => x.added); return n.length >= 12 ? top(n, 24, byAdded) : l.slice(0, 24); };
  const sub = $('.s-sub', v);
  const draw = (items0, done) => {
    base = items0;
    const idle = S.lastQuery.length < 2;
    sub.textContent = idle && S.cat.movies.length + S.cat.series.length ? 'Séries et films suggérés' : '';
    const every = idle ? suggested() : items0;
    const cnt = { movie: 0, series: 0 };
    every.forEach((x) => { if (cnt[x.type] != null) cnt[x.type]++; });
    if (kind !== 'all' && !cnt[kind]) kind = 'all';
    Object.keys(chips).forEach((k) => {
      chips[k].classList.toggle('hidden', idle || (k !== 'all' && !cnt[k]) || (k === 'all' && !(cnt.movie && cnt.series)));
      chips[k].classList.toggle('sel', k === kind);
    });
    const items = kind === 'all' ? every : every.filter((x) => x.type === kind);
    field.classList.toggle('has', !!S.lastQuery);
    drawRecent();
    // Rien à redessiner si la liste n'a pas changé (évite de perdre la sélection).
    if (items.length !== shown.length || items.some((it, i) => it !== shown[i])) {
      shown = items; grid.innerHTML = '';
      const f = document.createDocumentFragment();
      items.forEach((it) => { const c = cardEl(it); if (!idle) mark(c.querySelector('.cap:not(.sbt)'), S.lastQuery); textCol(c); f.appendChild(c); });
      grid.appendChild(f);
    }
    info.innerHTML = S.lastQuery.length < 2 || items.length ? '' : done ? `<div class="s-empty">${ICO_SEARCH}<b>Aucun résultat</b><span>Essaie un autre titre ou vérifie l'orthographe.</span></div>` : '<span class="s-wait">Recherche…</span>';
  };
  const run = () => {
    clearTimeout(remote); if (ctrl) ctrl.abort();
    const q = (S.lastQuery = input.value.trim());
    if (q.length < 2) { peopleSection(v, null); return draw([]); }
    const search = index();
    const local = search(q);
    const online = !!tmdbKey.get() && q.length >= 3;
    draw(local.map((r) => r.item), !online);
    if (!online) return;
    remote = setTimeout(async () => {
      ctrl = window.AbortController ? new AbortController() : null;
      const [alts, people] = await Promise.all([altTitles(q, ctrl && ctrl.signal), searchPeople(q, ctrl && ctrl.signal)]);
      if (q !== S.lastQuery || !v.isConnected) return;
      peopleSection(v, people);
      const found = local.map((r) => r.item);
      // Titres traduits : correspondance exacte du titre uniquement, pour éviter le bruit.
      alts.forEach((alt) => search(alt.title, 10).forEach(({ item }) => {
        if (item.type === alt.type && norm(cleanTitle(item.name).title) === norm(alt.title) && found.indexOf(item) < 0) found.push(item);
      }));
      draw(found.slice(0, 60), true);
    }, 450);
  };
  input.oninput = () => { clearTimeout(wait); wait = setTimeout(run, 150); };
  // PC : Entrée ouvre le premier résultat.
  input.addEventListener('keydown', (e) => {
    const first = e.key === 'Enter' && !document.documentElement.classList.contains('touch') && input.value.trim() && grid.querySelector('.card');
    if (first) { keepQ(input.value); first.click(); }
  });
  run();
  // Au doigt, le clavier ne s'ouvre pas tout seul : les suggestions restent visibles.
  focus(input, false, document.documentElement.classList.contains('touch'));
}
// ---------- recherche sur télévision : clavier AZERTY à gauche (télécommande), suggestions dessous, résultats à droite ----------
const TV_KEYS = ['AZERTYUIOP', 'QSDFGHJKLM', "WXCVBN'-.:", '1234567890'];
function searchViewTv(main) {
  const v = h(`<section class="search tvs"><aside class="tvs-left scroll-y"><div class="tvs-field">${ICO_SEARCH}<span class="tvs-q"></span><i class="tvs-caret"></i></div>
    <div class="tvs-keys"></div><div class="tvs-sugg"></div></aside>
    <div class="tvs-right"><div class="tvs-head"><h2 class="tvs-title"></h2><div class="tvs-filters"></div></div><div class="tvs-res scroll-y"><p class="meta"></p><div class="grid"></div></div></div></section>`);
  main.appendChild(v);
  const field = $('.tvs-q', v), keysBox = $('.tvs-keys', v), sugg = $('.tvs-sugg', v), info = $('.meta', v), grid = $('.grid', v), ttl = $('.tvs-title', v);
  wireCards(grid);
  let q = S.lastQuery || '', wait = 0, remote = 0, ctrl = null, shown = [], base = [], kind = 'all';
  // Filtres : tout, films, séries, chaînes (boutons créés une fois, seuls leur libellé et leur présence changent : la sélection n'est jamais perdue).
  const fl = $('.tvs-filters', v), chips = {};
  [['all', 'Tout'], ['movie', 'Films'], ['series', 'Séries']].forEach(([k, l]) => {
    const b = h(`<button data-f class="btn chip g hidden"></button>`); b._l = l;
    b.onclick = () => { kind = k; draw(base, true); };
    chips[k] = b; fl.appendChild(b);
  });
  let prevQ = '';
  const paint = () => {
    const grew = q.length === prevQ.length + 1 && q.indexOf(prevQ) === 0;
    if (q && grew) { // une seule lettre ajoutée : elle apparaît en fondu court
      field.textContent = q.slice(0, -1);
      const sp = document.createElement('span'); sp.className = 'ltr'; sp.textContent = q.slice(-1); field.appendChild(sp);
    } else field.textContent = q || 'Search in Potimarron TV';
    prevQ = q; field.classList.toggle('ph', !q); field.parentNode.classList.toggle('empty', !q); };
  let hasPeople = false; // des personnes trouvées : pas de « Aucun résultat » au-dessus
  grid.addEventListener('click', (e) => { if (e.target.closest && e.target.closest('.card')) keepQ(q); });
  // Sans recherche : les derniers ajouts du catalogue, pour que la page ne soit jamais vide.
  const fresh = () => top([].concat(S.cat.movies, S.cat.series).filter((x) => x.added), 24, byAdded);
  const draw = (items0, done) => {
    const idle = q.trim().length < 2;
    ttl.textContent = idle ? 'Ajoutés récemment' : 'Résultats';
    base = items0;
    const every = idle ? fresh() : items0;
    const cnt = { movie: 0, series: 0 };
    every.forEach((x) => { if (cnt[x.type] != null) cnt[x.type]++; });
    if (kind !== 'all' && !cnt[kind]) kind = 'all';
    Object.keys(chips).forEach((k) => {
      const b = chips[k], n = k === 'all' ? every.length : cnt[k];
      b.classList.toggle('hidden', idle || Object.keys(cnt).filter((x) => cnt[x]).length < 2); // un seul genre trouvé : rien à filtrer
      b.classList.toggle('sel', k === kind);
      const t = k === 'all' ? b._l : b._l + ' ' + n;
      if (b.textContent !== t) b.textContent = t;
    });
    const items = kind === 'all' ? every : every.filter((x) => x.type === kind);
    if (items.length !== shown.length || items.some((it, i) => it !== shown[i])) {
      // La sélection reste sur la même affiche quand la liste est complétée (résultats TMDB).
      const c0 = current(), was = c0 && grid.contains(c0) ? c0._item : null;
      shown = items; grid.innerHTML = '';
      const f = document.createDocumentFragment();
      items.forEach((it) => { const c = cardEl(it); if (!idle) mark(c.querySelector('.cap'), q); const sub = subOf(it); if (sub) c.appendChild(sub); f.appendChild(c); });
      grid.appendChild(f);
      if (was) focus([...grid.children].find((c) => c._item === was) || grid.firstChild || keysBox.firstChild, false);
    }
    info.innerHTML = idle || items.length || hasPeople ? '' : done ? `<div class="s-empty">${ICO_SEARCH}<b>Aucun résultat</b><span>Essaie un autre titre ou vérifie l'orthographe.</span></div>` : '<span class="s-wait">Recherche…</span>';
  };
  const suggest = (items) => {
    const idle = q.trim().length < 2;
    const names = idle ? recentQ() : [];
    if (!idle) items.forEach((it) => { const n = titleOf2(it); if (n && names.indexOf(n) < 0 && names.length < 6) names.push(n); });
    sugg.innerHTML = names.length ? `<h3>${idle ? 'Recherches récentes' : 'Suggestions'}</h3>` : '';
    names.forEach((n) => { const b = h(`<button data-f class="sg">${ICO_SEARCH}<span>${esc(n)}</span></button>`); b.onclick = () => { q = n; paint(); run(); focus($('.card', grid) || keysBox.firstChild); }; sugg.appendChild(b); });
  };
  const run = () => {
    clearTimeout(remote); if (ctrl) ctrl.abort();
    S.lastQuery = q.trim();
    if (S.lastQuery.length < 2) { hasPeople = false; peopleSection($('.tvs-res', v), null); draw([]); return suggest([]); }
    const search = index();
    const local = search(S.lastQuery);
    hasPeople = !!$('.people', v);
    const online = !!tmdbKey.get() && S.lastQuery.length >= 3;
    draw(local.map((r) => r.item), !online);
    suggest(local.map((r) => r.item));
    if (!online) return;
    const mine = S.lastQuery;
    remote = setTimeout(async () => {
      ctrl = window.AbortController ? new AbortController() : null;
      const [alts, people] = await Promise.all([altTitles(mine, ctrl && ctrl.signal), searchPeople(mine, ctrl && ctrl.signal)]);
      if (mine !== S.lastQuery || !v.isConnected) return;
      peopleSection($('.tvs-res', v), people); hasPeople = !!(people && people.length);
      const found = local.map((r) => r.item);
      alts.forEach((alt) => search(alt.title, 10).forEach(({ item }) => {
        if (item.type === alt.type && norm(cleanTitle(item.name).title) === norm(alt.title) && found.indexOf(item) < 0) found.push(item);
      }));
      draw(found.slice(0, 60), true);
    }, 450);
  };
  const edit = (fn) => { q = fn(q); paint(); clearTimeout(wait); wait = setTimeout(run, 180); };
  const key = (label, cls, fn) => { const b = h(`<button data-f class="key ${cls || ''}">${label}</button>`); b.onclick = fn; keysBox.appendChild(b); return b; };
  TV_KEYS.forEach((row) => [...row].forEach((c) => key(c, '', () => edit((t) => (t.length < 60 ? t + c.toLowerCase() : t)))));
  key('Espace', 'sp', () => edit((t) => (t && !/ $/.test(t) ? t + ' ' : t)));
  key('⌫', 'bs', () => edit((t) => t.slice(0, -1)));
  key('✕', 'cl', () => edit(() => ''));
  // Clavier physique (ou télécommande à touches) : les lettres s'ajoutent directement.
  const onKey = (e) => {
    if (!v.isConnected) return document.removeEventListener('keydown', onKey);
    if (e.ctrlKey || e.metaKey || e.altKey || $('.modal') || !/^[a-zA-Z0-9àâçéèêëîïôûùüÿœ]$/.test(e.key)) return;
    e.preventDefault(); edit((t) => t + e.key.toLowerCase());
  };
  document.addEventListener('keydown', onKey);
  paint(); run();
  focus(keysBox.firstChild, false);
}

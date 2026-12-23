// Écran de recherche (téléphone et télécommande) et index de recherche du catalogue.
import { tmdbKey, kv } from './store.js';
import { cleanTitle, altTitles, searchPeople } from './tmdb.js';
import { createIndex, indexBuilder, norm } from './search.js';
import { focus, onKey } from './nav.js';
import { $, h, esc } from './dom.js';
import { S } from './state.js';
import { fresh, titleOf2, cardEl, wireCards } from './rows.js';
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
function textCol(c) {
  const t = document.createElement('div'); t.className = 'stxt';
  const cap = c.querySelector('.cap'); if (cap) t.appendChild(cap);
  c.appendChild(t); c._txt = t;
}
export function searchView(main) {
  prepareIndex();
  if (document.documentElement.classList.contains('side')) return searchViewTv(main);
  const v = h(`<section class="search"><h2 class="s-title">Rechercher</h2><input data-f type="search" placeholder="Film ou série…" value="${esc(S.lastQuery)}" autocapitalize="off" autocorrect="off" spellcheck="false" autocomplete="off">
    <h3 class="s-sub"></h3><p class="meta"></p><div class="grid"></div></section>`);
  main.appendChild(v);
  const input = $('input', v), info = $('.meta', v), grid = $('.grid', v);
  wireCards(grid);
  let wait = 0, remote = 0, ctrl = null, shown = [], base = [];
  // Sans recherche : « Séries et films suggérés » (derniers ajouts du catalogue), pour que la page ne soit jamais vide.
  const suggested = () => { const l = [].concat(S.cat.movies, S.cat.series), n = l.filter((x) => x.added); return n.length >= 12 ? top(n, 24, byAdded) : l.slice(0, 24); };
  const sub = $('.s-sub', v);
  const draw = (items0, done) => {
    base = items0;
    const idle = S.lastQuery.length < 2;
    sub.textContent = idle && S.cat.movies.length + S.cat.series.length ? 'Séries et films suggérés' : '';
    const items = idle ? suggested() : items0;
    // Rien à redessiner si la liste n'a pas changé (évite de perdre la sélection).
    if (items.length !== shown.length || items.some((it, i) => it !== shown[i])) {
      shown = items; grid.innerHTML = '';
      const f = document.createDocumentFragment();
      items.forEach((it) => { const c = cardEl(it); textCol(c); f.appendChild(c); });
      grid.appendChild(f);
    }
    info.textContent = S.lastQuery.length < 2 ? '' : items.length ? '' : done ? 'Aucun résultat.' : 'Recherche…';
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
    if (first) first.click();
  });
  run();
  // Au doigt, le clavier ne s'ouvre pas tout seul : les suggestions restent visibles.
  focus(input, false, document.documentElement.classList.contains('touch'));
}
// ---------- recherche sur télévision : clavier AZERTY à gauche (télécommande), suggestions dessous, résultats à droite ----------
const TV_KEYS = ['AZERTYUIOP', 'QSDFGHJKLM', "WXCVBN'-.:", '1234567890'];
function searchViewTv(main) {
  const v = h(`<section class="search tvs"><aside class="tvs-left scroll-y"><div class="tvs-field"><span class="tvs-q"></span><i class="tvs-caret"></i></div>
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
  const paint = () => { field.textContent = q || 'Film ou série'; field.classList.toggle('ph', !q); };
  const recentQ = () => kv.get('recentQ', []);
  const keepQ = () => { const t = q.trim(); if (t.length < 2) return; kv.set('recentQ', [t].concat(recentQ().filter((x) => x !== t)).slice(0, 8)); };
  grid.addEventListener('click', (e) => { if (e.target.closest && e.target.closest('.card')) keepQ(); });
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
      b.classList.toggle('hidden', idle || (k !== 'all' && !n) || (k === 'all' && Object.keys(cnt).filter((x) => cnt[x]).length < 2));
      b.classList.toggle('sel', k === kind);
      const t = k === 'all' ? b._l : b._l + ' ' + n;
      if (b.textContent !== t) b.textContent = t;
    });
    const items = kind === 'all' ? every : every.filter((x) => x.type === kind);
    if (items.length !== shown.length || items.some((it, i) => it !== shown[i])) {
      shown = items; grid.innerHTML = '';
      const f = document.createDocumentFragment();
      items.forEach((it) => { const c = cardEl(it); f.appendChild(c); });
      grid.appendChild(f);
    }
    info.textContent = idle ? '' : items.length ? '' : done ? 'Aucun résultat.' : 'Recherche…';
  };
  const suggest = (items) => {
    const idle = q.trim().length < 2;
    const names = idle ? recentQ() : [];
    if (!idle) items.forEach((it) => { const n = titleOf2(it); if (n && names.indexOf(n) < 0 && names.length < 6) names.push(n); });
    sugg.innerHTML = names.length ? `<h3>${idle ? 'Recherches récentes' : 'Suggestions'}</h3>` : '';
    names.forEach((n) => { const b = h(`<button data-f class="sg">${esc(n)}</button>`); b.onclick = () => { q = n; paint(); run(); }; sugg.appendChild(b); });
  };
  const run = () => {
    clearTimeout(remote); if (ctrl) ctrl.abort();
    S.lastQuery = q.trim();
    if (S.lastQuery.length < 2) { peopleSection($('.tvs-res', v), null); draw([]); return suggest([]); }
    const search = index();
    const local = search(S.lastQuery);
    const online = !!tmdbKey.get() && S.lastQuery.length >= 3;
    draw(local.map((r) => r.item), !online);
    suggest(local.map((r) => r.item));
    if (!online) return;
    const mine = S.lastQuery;
    remote = setTimeout(async () => {
      ctrl = window.AbortController ? new AbortController() : null;
      const [alts, people] = await Promise.all([altTitles(mine, ctrl && ctrl.signal), searchPeople(mine, ctrl && ctrl.signal)]);
      if (mine !== S.lastQuery || !v.isConnected) return;
      peopleSection($('.tvs-res', v), people);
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

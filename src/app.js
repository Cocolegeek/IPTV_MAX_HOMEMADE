import { account, settings, tmdbKey, kv, m3u } from './store.js';
import * as api from './api.js';
import { enrich, cleanTitle, altTitles } from './tmdb.js';
import { createIndex, norm } from './search.js';
import { isNative, playNative, onNativeBack } from './native.js';
import { createPlayer } from './player.js';
import { findUpdate, installUpdate } from './update.js';
import { focus, current, onBack, onMenu, onKey } from './nav.js';

const $ = (s, r = document) => r.querySelector(s);
const h = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstChild; };
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const app = $('#app');
let acct = account.get();
api.setProxy((acct && acct.proxy) || api.defaultProxy());
let cat = null;      // catalogue
let st = settings.get();
const tabs = [['home', 'Accueil'], ['live', 'Direct'], ['movies', 'Films'], ['series', 'Séries'], ['search', 'Recherche'], ['settings', 'Réglages']];
let tab = 'home';
document.documentElement.classList.toggle('low', st.lowPower);

// ---------- écran de connexion ----------
const isLink = (s) => /\/(get|player_api)\.php\?/i.test(s);
let pasted = ''; // lien saisi, enregistré seulement si la connexion réussit
// Logo Kokoon : anneau ouvert dégradé + bouton lecture (SVG, id de dégradé unique par instance).
const logoMark = (id) => `<svg class="mark" viewBox="0 0 100 100" aria-hidden="true"><defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff7a59"/><stop offset="1" stop-color="#8b5cf6"/></linearGradient></defs><path d="M60.5 11.7A40 40 0 1 0 90 40" fill="none" stroke="url(#${id})" stroke-width="8.5" stroke-linecap="round"/><circle cx="78" cy="21" r="4.3" fill="url(#${id})"/><path d="M42 36.5v27l23-13.5z" fill="#fff" stroke="#fff" stroke-width="4" stroke-linejoin="round"/></svg>`;

function loginView(err, typed) {
  app.innerHTML = '';
  const val = typed || acct || (m3u.get() ? api.parseAccount(m3u.get()) : {});
  // Un proxy personnalisé reste visible ; l'URL par défaut n'est pas mémorisée, pour suivre ses changements.
  const custom = val.proxy && val.proxy !== api.defaultProxy() ? val.proxy : '';
  const v = h(`<div class="view login"><div class="login-card">
    <div class="brand">${logoMark('lg1')}<h1>Kokoon</h1></div>
    <p class="sub">Connecte ton abonnement IPTV</p>
    ${err ? `<p class="err">${esc(err)}</p>` : ''}
    <input data-f id="srv" placeholder="URL du serveur ou lien M3U" value="${esc(val.server)}" inputmode="url" autocapitalize="off" autocorrect="off" spellcheck="false" autocomplete="off">
    <input data-f id="usr" placeholder="Nom d'utilisateur" value="${esc(val.user)}" autocapitalize="off" autocorrect="off" spellcheck="false" autocomplete="off">
    <input data-f id="pwd" placeholder="Mot de passe" type="password" value="${esc(val.pass)}" autocomplete="off">
    <button data-f class="btn primary" id="go">Se connecter</button>
    <button data-f class="btn" id="demo">Mode démo</button>
    ${isNative || api.defaultProxy() || custom ? '' : '<button data-f class="btn" id="adv">Options avancées</button>'}
    ${isNative || (api.defaultProxy() && !custom) ? '' : `<input data-f id="prx" class="${custom ? '' : 'hidden'}" placeholder="URL du proxy" value="${esc(custom)}" autocapitalize="off" autocomplete="off">`}
  </div></div>`);
  app.appendChild(v);
  // Un lien M3U collé (get.php?username=…&password=…) remplit les trois champs.
  const srv = $('#srv', v);
  const spread = () => {
    if (!isLink(srv.value)) return;
    const l = api.parseAccount(srv.value);
    if (!l.server || !l.user || !l.pass) return;
    pasted = srv.value.trim();
    srv.value = l.server; $('#usr', v).value = l.user; $('#pwd', v).value = l.pass;
  };
  srv.addEventListener('paste', () => setTimeout(spread, 0));
  srv.addEventListener('change', spread);
  const adv = $('#adv', v);
  if (adv) adv.onclick = () => { $('#prx', v).classList.remove('hidden'); adv.remove(); focus($('#prx', v)); };
  $('#go', v).onclick = async () => {
    if (isLink(srv.value)) pasted = srv.value.trim();
    const a = api.parseAccount($('#srv', v).value, $('#usr', v).value, $('#pwd', v).value);
    const prx = $('#prx', v);
    a.proxy = prx ? prx.value.trim() : '';
    if (a.proxy === api.defaultProxy()) a.proxy = '';
    if (!a.server || !a.user || !a.pass) return loginView('Renseigne l’URL, le nom d’utilisateur et le mot de passe.', a);
    api.setProxy(a.proxy || api.defaultProxy());
    if (!isNative && location.protocol === 'https:' && a.server.startsWith('http:') && !(a.proxy || api.defaultProxy())) return loginView('Ce serveur est en http : renseigne un proxy dans les options avancées.', a);
    $('#go', v).textContent = 'Connexion…';
    $('#go', v).disabled = true;
    try {
      await api.login(a);
      // Le lien n'est gardé que s'il correspond au compte qui vient de se connecter.
      const matches = (link) => { const l = api.parseAccount(link); return l.server === a.server && l.user === a.user && l.pass === a.pass; };
      if (pasted && matches(pasted)) m3u.set(pasted);
      else if (m3u.get() && !matches(m3u.get())) m3u.set('');
      acct = a; account.set(a); boot();
    } catch (e) { loginView('Échec : ' + e.message, a); }
  };
  $('#demo', v).onclick = () => { acct = { demo: true }; boot(); };
  focus($('#srv', v));
}

// ---------- chargement ----------
async function boot() {
  app.innerHTML = '<div class="view splash"><div class="spin"></div><p id="msg">Chargement…</p></div>';
  try {
    const cached = acct.demo ? null : kv.get('catalogMeta', null);
    cat = await api.loadCatalog(acct, (m) => { const e = $('#msg'); if (e) e.textContent = m; });
    void cached;
  } catch (e) { return loginView('Impossible de charger : ' + e.message); }
  shell();
  showTab('home');
}

function shell() {
  app.innerHTML = `<header class="topbar">
    <div class="logo">${logoMark('lg2')}<span>KOKOON</span></div>
    <nav>${tabs.map(([k, l]) => `<button data-f data-tab="${k}" class="tab">${l}</button>`).join('')}</nav>
  </header><main class="view scroll-y" id="main"></main>`;
  app.querySelectorAll('.tab').forEach((b) => (b.onclick = () => showTab(b.dataset.tab)));
}

function showTab(t) {
  tab = t;
  app.querySelectorAll('.tab').forEach((b) => b.classList.toggle('active', b.dataset.tab === t));
  const main = $('#main');
  main.scrollTop = 0; main.innerHTML = '';
  if (t === 'settings') return settingsView(main);
  if (t === 'search') return searchView(main);
  const rows = buildRows(t);
  if (t !== 'live') main.appendChild(heroEl());
  const host = h('<div class="rows"></div>');
  main.appendChild(host);
  let n = 0;
  const more = () => { rows.slice(n, n + 5).forEach((r) => host.appendChild(rowEl(r))); n += 5; };
  more();
  host.addEventListener('focusitem', () => { const all = host.querySelectorAll('.row'); const idx = [...all].indexOf(current() && current().closest('.row')); if (idx >= all.length - 2 && n < rows.length) more(); });
  const first = host.querySelector('.card');
  if (first) { focus(first, false); updateHero(first._item); }
}

// ---------- rangées ----------
const byCat = (list) => { const m = new Map(); list.forEach((i) => { const k = i.catName || 'Autres'; if (!m.has(k)) m.set(k, []); m.get(k).push(i); }); return [...m]; };
const prog = () => kv.get('prog', {});
function buildRows(t) {
  const rows = [];
  const add = (title, items, wide) => items.length && rows.push({ title, items: items.slice(0, 40), wide });
  if (t === 'home') {
    const resume = Object.values(prog()).sort((a, b) => b.at - a.at).map((p) => p.item).slice(0, 20);
    add('Reprendre la lecture', resume);
    add('Films récemment ajoutés', [...cat.movies].sort((a, b) => b.added - a.added));
    add('Séries à suivre', [...cat.series].sort((a, b) => b.added - a.added));
    add('Mieux notés', [...cat.movies, ...cat.series].sort((a, b) => b.rating - a.rating));
    byCat(cat.movies).slice(0, 4).forEach(([k, v]) => add(k, v));
    byCat(cat.series).slice(0, 3).forEach(([k, v]) => add('Séries · ' + k, v));
  } else if (t === 'live') byCat(cat.live).forEach(([k, v]) => add(k, v, true));
  else byCat(cat[t]).forEach(([k, v]) => add(k, v));
  return rows;
}
function rowEl(r) {
  const el = h(`<section class="row"><h2>${esc(r.title)}</h2><div class="row-scroll"></div></section>`);
  const sc = $('.row-scroll', el);
  r.items.forEach((it) => sc.appendChild(cardEl(it, r.wide)));
  return el;
}
function cardEl(it, wide) {
  const c = h(`<div data-f class="card ${wide ? 'wide' : ''}"><div class="art"></div><div class="cap">${esc(cleanTitle(it.name).title || it.name)}</div></div>`);
  c._item = it;
  const art = $('.art', c);
  const hue = it.hue != null ? it.hue : hash(it.name) % 360;
  art.style.backgroundImage = `linear-gradient(145deg, hsl(${hue}, 45%, 28%), hsl(${(hue + 40) % 360}, 55%, 14%))`;
  whenVisible(c, () => loadArt(art, it));
  c.onclick = () => open(it);
  c.addEventListener('focusitem', () => hover(c, it));
  return c;
}
// Miniatures chargées seulement quand la carte approche de l'écran.
// Sans image du serveur (ou image cassée), on prend l'affiche TMDB si une clé est disponible.
const seen = window.IntersectionObserver && new IntersectionObserver((entries) => entries.forEach((e) => {
  if (!e.isIntersecting) return;
  seen.unobserve(e.target);
  e.target._load();
}), { rootMargin: '300px' });
function whenVisible(el, load) { if (!seen) return load(); el._load = load; seen.observe(el); }
function loadArt(art, it) {
  const show = (src, fail) => {
    const i = new Image();
    i.onload = () => { art.style.backgroundImage = `url("${src}")`; art.classList.add('img'); };
    i.onerror = fail || null;
    i.src = src;
  };
  const fallback = async () => { const e = await enrich(it); if (e && e.poster) { it.tmdbPoster = e.poster; show(e.poster); } };
  const src = it.tmdbPoster || it.poster || it.icon;
  if (src) show(src, fallback); else fallback();
}
const hash = (s) => { let x = 0; for (let i = 0; i < s.length; i++) x = (x * 31 + s.charCodeAt(i)) | 0; return Math.abs(x); };

// ---------- hero ----------
let heroT = 0, heroItem = null;
function heroEl() {
  return h(`<section class="hero" id="hero"><div class="hero-bg"></div><div class="hero-fade"></div>
    <div class="hero-txt"><div class="badge" id="hbadge"></div><h1 id="htitle"></h1><div class="meta" id="hmeta"></div><p id="hplot"></p>
    <div class="hero-actions"><button data-f class="btn primary" id="hplay">▶ Regarder</button></div></div></section>`);
}
function hover(c, it) {
  clearTimeout(heroT);
  heroT = setTimeout(async () => {
    heroItem = it; updateHero(it);
    const e = await enrich(it);
    if (e && heroItem === it) { it.tmdbPoster = it.tmdbPoster || e.poster; it.tmdb = e; if (e.poster) { const a = $('.art', c); a.style.backgroundImage = `url("${e.poster}")`; a.classList.add('img'); } updateHero(it); }
  }, 220);
}
function updateHero(it) {
  const hero = $('#hero'); if (!hero || !it) return;
  $('#hplay', hero).onclick = () => open(it);
  const e = it.tmdb || {};
  const bg = e.backdrop || it.backdrop;
  const bgEl = $('.hero-bg', hero);
  if (bg) { const i = new Image(); i.onload = () => { if (heroItem === it || !heroItem) bgEl.style.backgroundImage = `url("${i.src}")`; bgEl.classList.add('img'); }; i.src = bg; }
  else { const hue = it.hue != null ? it.hue : hash(it.name) % 360; bgEl.classList.add('img'); bgEl.style.backgroundImage = `radial-gradient(120% 120% at 70% 20%, hsl(${hue}, 50%, 30%), hsl(${hue}, 40%, 8%))`; }
  $('#hbadge', hero).textContent = it.type === 'movie' ? 'FILM' : it.type === 'series' ? 'SÉRIE' : 'DIRECT';
  $('#htitle', hero).textContent = e.title || cleanTitle(it.name).title || it.name;
  const r = e.rating || it.rating;
  $('#hmeta', hero).textContent = [e.year, r ? '★ ' + (+r).toFixed(1) : '', it.catName].filter(Boolean).join('  ·  ');
  $('#hplot', hero).textContent = e.plot || it.plot || '';
}

// ---------- ouverture d'un élément ----------
async function open(it) {
  if (it.type === 'live') return play(it, cat.live, cat.live.indexOf(it));
  const m = h(`<div class="modal detail scroll-y"><div class="d-bg"></div><div class="d-fade"></div><div class="d-body">
    <h1>${esc((it.tmdb && it.tmdb.title) || cleanTitle(it.name).title)}</h1>
    <div class="meta">${esc([(it.tmdb && it.tmdb.year) || '', (it.tmdb && it.tmdb.rating) || it.rating ? '★ ' + (+((it.tmdb && it.tmdb.rating) || it.rating)).toFixed(1) : '', it.catName].filter(Boolean).join('  ·  '))}</div>
    <p>${esc((it.tmdb && it.tmdb.plot) || it.plot || '')}</p>
    <div class="actions"></div><div id="eps"></div></div><button data-f class="btn d-close" aria-label="Fermer">✕</button></div>`);
  app.appendChild(m);
  const bg = (it.tmdb && it.tmdb.backdrop) || it.backdrop;
  const dhue = it.hue != null ? it.hue : hash(it.name) % 360;
  $('.d-bg', m).style.backgroundImage = bg ? `url("${bg}")` : `radial-gradient(120% 120% at 70% 20%, hsl(${dhue}, 50%, 30%), hsl(${dhue}, 40%, 8%))`;
  const close = () => { m.remove(); focus(lastFocus); };
  const lastFocus = current();
  m._close = close;
  $('.d-close', m).onclick = close;
  const act = $('.actions', m);
  if (it.type === 'movie') {
    const pr = prog()['movie' + it.id];
    const b = h(`<button data-f class="btn primary">▶ ${pr && pr.t > 30 ? 'Reprendre' : 'Lecture'}</button>`);
    b.onclick = () => { m.remove(); play(it, [it], 0, pr && pr.t); };
    act.appendChild(b); focus(b);
  } else {
    const info = await api.seriesInfo(acct, it.id);
    if (!m.parentNode) return; // fiche fermée pendant le chargement
    const seasons = Object.keys(info.seasons);
    const eps = $('#eps', m);
    if (info.info && info.info.plot && !it.plot) $('p', m).textContent = info.info.plot;
    const showSeason = (s) => {
      eps.innerHTML = '';
      info.seasons[s].forEach((e) => {
        const row = h(`<div data-f class="ep"><div class="n">${esc(e.num)}</div><div><b>${esc(e.title)}</b><small>${esc(e.dur || '')}</small><div class="pl">${esc(e.plot || '')}</div></div></div>`);
        row.onclick = () => { const q = info.seasons[s].map((x) => ({ type: 'ep', id: x.id, ext: x.ext, name: `${it.name} · S${s}E${x.num}`, key: 'ep' + x.id, parent: it })); m.remove(); play(q[info.seasons[s].indexOf(e)], q, info.seasons[s].indexOf(e)); };
        eps.appendChild(row);
      });
    };
    seasons.forEach((s, i) => { const b = h(`<button data-f class="btn ${i ? '' : 'primary'}">Saison ${esc(s)}</button>`); b.onclick = () => { act.querySelectorAll('.btn').forEach((x) => x.classList.remove('primary')); b.classList.add('primary'); showSeason(s); }; act.appendChild(b); });
    if (seasons.length) showSeason(seasons[0]);
    focus(act.firstChild);
  }
}

// ---------- lecteur ----------
let P = null, pv = null, queue = [], qi = 0, osdT = 0, saveT = 0;
function play(it, q, i, resume) {
  if (isNative) return playOnDevice(q, i, resume);
  queue = q; qi = i;
  if (!pv) {
    pv = h(`<div class="player"><video playsinline></video><div class="osd"><div class="osd-title"></div><div class="osd-sub"></div>
      <div class="bar"><div class="bar-fill"></div></div><div class="osd-time"></div><div class="osd-hint">◀ ▶ avancer · ▲ ▼ chaîne · OK pause · M réglages</div></div><div class="p-err hidden"></div><button class="btn p-close" aria-label="Fermer">✕</button></div>`);
    P = createPlayer($('video', pv));
    $('.p-close', pv).onclick = closePlayer;
    $('video', pv).addEventListener('click', () => { const v = $('video', pv), shown = $('.osd', pv).classList.contains('on'); showOsd(); if (shown) v.paused ? v.play() : v.pause(); });
    pv.addEventListener('mousemove', showOsd);
    $('.p-err', pv).onclick = () => startItem();
    P.onError = (m) => { const e = $('.p-err', pv); e.textContent = m + ' — OK pour réessayer'; e.classList.remove('hidden'); };
    $('video', pv).addEventListener('timeupdate', onTime);
    $('video', pv).addEventListener('playing', () => $('.p-err', pv).classList.add('hidden'));
    $('video', pv).addEventListener('ended', () => { if (st.autoNext && queue[qi].type !== 'live' && qi < queue.length - 1) go(1); });
  }
  app.appendChild(pv);
  startItem(resume);
}
// Application installée : lecteur natif, puis mémorisation de la reprise à la fermeture.
let playing = false;
const titleOf = (it) => (it.tmdb && it.tmdb.title) || cleanTitle(it.name).title || it.name;
async function playOnDevice(q, i, resume) {
  if (playing) return;
  playing = true;
  // Fenêtre autour du titre choisi : une liste de chaînes complète serait trop lourde à transmettre.
  const from = Math.max(0, i - 100), list = q.slice(from, i + 100);
  try {
    const r = await playNative({
      urls: list.map((x) => api.streamUrl(acct, x.type === 'ep' ? { ...x, type: 'series' } : x, st)),
      titles: list.map(titleOf),
      index: i - from, position: resume || 0, live: q[i].type === 'live', autoNext: !!st.autoNext,
      buffer: st.buffer, maxQuality: st.maxQuality, aspect: st.aspect,
    });
    const it = list[r.index];
    if (it && it.type !== 'live' && r.duration && r.position > 5) saveProgress(it, r.position, r.duration);
  } catch (e) {
    alert('Lecture impossible : ' + e.message);
  }
  playing = false;
  if (tab === 'home' && $('#main') && !$('.modal')) showTab('home');
}
function saveProgress(it, t, duration) {
  const p = prog(); const base = it.type === 'ep' ? it.parent : it; const k = it.type === 'ep' ? 'series' + base.id : 'movie' + it.id;
  if (duration - t < 90) delete p[k]; else p[k] = { t, at: Date.now(), item: strip(base) };
  kv.set('prog', p);
}

async function startItem(resume) {
  const it = queue[qi];
  const video = $('video', pv);
  $('.p-err', pv).classList.add('hidden');
  $('.osd-title', pv).textContent = (it.tmdb && it.tmdb.title) || cleanTitle(it.name).title || it.name;
  $('.osd-sub', pv).textContent = '';
  if (it.type === 'live') api.shortEpg(acct, it.id).then((e) => { if (e && queue[qi] === it) $('.osd-sub', pv).textContent = 'En cours : ' + e.title; });
  showOsd();
  const url = api.streamUrl(acct, it.type === 'ep' ? { ...it, type: 'series' } : it, st);
  await P.load(url, st, it.type === 'live');
  if (resume) video.currentTime = resume;
}
function go(d) { qi = (qi + d + queue.length) % queue.length; startItem(); }
function showOsd() { const o = $('.osd', pv), x = $('.p-close', pv); o.classList.add('on'); x.classList.add('on'); clearTimeout(osdT); osdT = setTimeout(() => { o.classList.remove('on'); x.classList.remove('on'); }, 4000); }
const fmt = (s) => { s = Math.max(0, s | 0); const m = (s / 60) | 0; return `${(m / 60) | 0 ? ((m / 60) | 0) + ':' : ''}${String(m % 60).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`; };
function onTime() {
  const v = $('video', pv), it = queue[qi];
  if (it.type === 'live' || !v.duration) return;
  $('.bar-fill', pv).style.width = (v.currentTime / v.duration) * 100 + '%';
  $('.osd-time', pv).textContent = `${fmt(v.currentTime)} / ${fmt(v.duration)}`;
  const now = Date.now();
  if (now - saveT > 10000) {
    saveT = now;
    saveProgress(it, v.currentTime, v.duration);
  }
}
const strip = (i) => { const { tmdb, ...r } = i; return r; };
function closePlayer() { const pan = $('.modal.panel', pv); if (pan) pan.remove(); P.stop(); pv.remove(); const v = $('#main'); if (tab === 'home' && v) showTab('home'); }
function playerOpen() { return pv && pv.isConnected; }

onKey((k) => {
  if (!playerOpen() || $('.modal.panel')) return false;
  const v = $('video', pv), it = queue[qi], live = it.type === 'live';
  if (!$('.p-err', pv).classList.contains('hidden') && k === 'ok') { startItem(); return true; }
  showOsd();
  if (k === 'ok' || k === 'play' || k === 'pause') { v.paused ? v.play() : v.pause(); return true; }
  if (k === 'left' || k === 'rw') { if (!live) v.currentTime -= 10; return true; }
  if (k === 'right' || k === 'ff') { if (!live) v.currentTime += 10; return true; }
  if (k === 'up') { if (live) go(-1); return true; }
  if (k === 'down') { if (live) go(1); return true; }
  return false;
});
onMenu(() => { if (playerOpen() && !$('.modal.panel')) panel(); });
const goBack = () => {
  const pan = $('.modal.panel'); if (pan) return pan.remove();
  if (playerOpen()) return closePlayer();
  const u = $('.modal.update'); if (u) return u._close();
  const m = $('.modal.detail'); if (m) return m._close();
  const t = document.querySelector('.tab.focus'); if (!t && $('.topbar')) focus($('.tab.active') || $('.tab'));
};
onBack(goBack);
onNativeBack(goBack);

// ---------- recherche ----------
let searchCat = null, searchIdx = null, lastQuery = '';
function index() {
  if (searchCat !== cat) {
    searchCat = cat;
    searchIdx = createIndex([...cat.movies, ...cat.series, ...cat.live], (i) => cleanTitle(i.name).title || i.name);
  }
  return searchIdx;
}
function searchView(main) {
  const v = h(`<section class="search"><input data-f type="search" placeholder="Film, série ou chaîne" value="${esc(lastQuery)}" autocapitalize="off" autocorrect="off" spellcheck="false" autocomplete="off">
    <p class="meta"></p><div class="grid"></div></section>`);
  main.appendChild(v);
  const input = $('input', v), info = $('.meta', v), grid = $('.grid', v);
  let wait = 0, remote = 0, ctrl = null, shown = [];
  const draw = (items, done) => {
    // Rien à redessiner si la liste n'a pas changé (évite de perdre la sélection).
    if (items.length !== shown.length || items.some((it, i) => it !== shown[i])) {
      shown = items; grid.innerHTML = '';
      items.forEach((it) => { const c = cardEl(it); if (it.type === 'live') c.classList.add('live'); grid.appendChild(c); });
    }
    info.textContent = lastQuery.length < 2 ? 'Tape au moins 2 lettres, en français ou en anglais.' : items.length ? '' : done ? 'Aucun résultat.' : 'Recherche…';
  };
  const run = () => {
    clearTimeout(remote); if (ctrl) ctrl.abort();
    const q = (lastQuery = input.value.trim());
    if (q.length < 2) return draw([]);
    const search = index();
    const local = search(q);
    const online = !!tmdbKey.get() && q.length >= 3;
    draw(local.map((r) => r.item), !online);
    if (!online) return;
    remote = setTimeout(async () => {
      ctrl = window.AbortController ? new AbortController() : null;
      const alts = await altTitles(q, ctrl && ctrl.signal);
      if (q !== lastQuery || !v.isConnected) return;
      const found = local.map((r) => r.item);
      // Titres traduits : correspondance exacte du titre uniquement, pour éviter le bruit.
      alts.forEach((alt) => search(alt.title, 10).forEach(({ item }) => {
        if (item.type === alt.type && norm(cleanTitle(item.name).title) === norm(alt.title) && found.indexOf(item) < 0) found.push(item);
      }));
      draw(found.slice(0, 60), true);
    }, 450);
  };
  input.oninput = () => { clearTimeout(wait); wait = setTimeout(run, 150); };
  run();
  focus(input, false);
}

// ---------- réglages ----------
const opts = [
  ['buffer', 'Tampon (fluidité)', [10, 20, 30, 60, 90], (v) => v + ' s'],
  ['maxQuality', 'Qualité maximale', [0, 480, 720, 1080, 2160], (v) => (v ? v + 'p' : 'Auto')],
  ['liveFormat', 'Format du direct', ['m3u8', 'ts'], (v) => (v === 'ts' ? 'MPEG-TS (rapide)' : 'HLS (stable)')],
  ['aspect', 'Affichage vidéo', ['contain', 'cover', 'fill'], (v) => ({ contain: 'Ajusté', cover: 'Remplir', fill: 'Étiré' }[v])],
  ['autoNext', 'Épisode suivant auto', [true, false], (v) => (v ? 'Oui' : 'Non')],
  ['lowPower', 'Mode économie (vieilles TV)', [false, true], (v) => (v ? 'Activé' : 'Désactivé')],
];
function controls(host, onChange) {
  opts.forEach(([key, label, vals, f]) => {
    const b = h(`<button data-f class="opt"><span>${label}</span><b></b></button>`);
    const draw = () => ($('b', b).textContent = f(st[key]));
    draw();
    b.onclick = () => { st[key] = vals[(vals.indexOf(st[key]) + 1) % vals.length]; settings.set(st); document.documentElement.classList.toggle('low', st.lowPower); draw(); onChange && onChange(key); };
    host.appendChild(b);
  });
}
function settingsView(main) {
  const v = h('<section class="settings"><h1>Réglages</h1><div class="opts"></div></section>');
  controls($('.opts', v));
  const k = h(`<input data-f placeholder="Clé API TMDB (laisser vide : clé par défaut)" value="${esc(tmdbKey.custom())}">`);
  k.onchange = () => tmdbKey.set(k.value.trim());
  const out = h('<button data-f class="btn">Se déconnecter</button>');
  out.onclick = () => { account.clear(); acct = null; loginView(); };
  const clr = h('<button data-f class="btn">Vider le cache des affiches</button>');
  clr.onclick = () => { localStorage.removeItem('tmdbCache'); clr.textContent = 'Cache vidé'; };
  $('.opts', v).append(k, clr, out);
  main.appendChild(v);
  focus($('.opt', v), false);
}
function panel() {
  const p = h('<div class="modal panel"><h2>Réglages du lecteur</h2><div class="opts"></div></div>');
  const host = $('.opts', p);
  controls(host, (key) => {
    const v = $('video', pv);
    if (key === 'aspect') v.style.objectFit = st.aspect;
    if (key === 'maxQuality') P.setQuality(st.maxQuality);
    if (key === 'buffer' || key === 'liveFormat') { const t = v.currentTime; startItem(queue[qi].type === 'live' ? 0 : t); }
  });
  const tr = P.audioTracks();
  if (tr.length > 1) { const a = h('<button data-f class="opt"><span>Piste audio</span><b></b></button>'); let i = 0; $('b', a).textContent = tr[0].name; a.onclick = () => { i = (i + 1) % tr.length; P.setAudio(i); $('b', a).textContent = tr[i].name; }; host.appendChild(a); }
  pv.appendChild(p); focus($('.opt', p), false);
}

// ---------- mise à jour (Android) ----------
function offerUpdate({ version, url }) {
  if (playing || $('.modal, .splash')) return setTimeout(() => offerUpdate({ version, url }), 3000);
  const previous = current();
  const m = h(`<div class="modal update"><h2>Mise à jour disponible</h2><p>Kokoon ${esc(version)}</p>
    <button data-f class="btn primary" id="up">Mettre à jour</button><button data-f class="btn" id="later">Plus tard</button></div>`);
  m._close = () => { m.remove(); if (previous && previous.isConnected) focus(previous, false); };
  $('#later', m).onclick = m._close;
  const go = $('#up', m), info = $('p', m);
  go.onclick = async () => {
    if (go.disabled) return;
    go.disabled = true;
    info.textContent = 'Téléchargement…';
    try {
      const r = await installUpdate(url);
      if (!m.isConnected) return;
      info.textContent = r && r.needPermission ? 'Autorise Kokoon à installer des applications, reviens ici puis relance.' : 'Confirme l’installation sur l’écran d’Android.';
    } catch (e) { info.textContent = e.message; }
    if (!m.isConnected) return;
    go.disabled = false;
    focus(go, false);
  };
  app.appendChild(m);
  focus(go, false);
}

// ---------- démarrage ----------
if (acct) boot(); else loginView();
if (new URLSearchParams(location.search).has('demo')) { acct = { demo: true }; boot(); }
findUpdate().then((u) => u && setTimeout(() => offerUpdate(u), 3000));

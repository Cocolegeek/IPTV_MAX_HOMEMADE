import { account, settings, tmdbKey, kv } from './store.js';
import * as api from './api.js';
import { enrich, cleanTitle } from './tmdb.js';
import { createPlayer } from './player.js';
import { focus, current, onBack, onMenu, onKey } from './nav.js';

const $ = (s, r = document) => r.querySelector(s);
const h = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstChild; };
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const app = $('#app');
let acct = account.get();
api.setProxy((acct && acct.proxy) || api.defaultProxy());
let cat = null;      // catalogue
let st = settings.get();
const tabs = [['home', 'Accueil'], ['live', 'Direct'], ['movies', 'Films'], ['series', 'Séries'], ['settings', 'Réglages']];
let tab = 'home';
document.documentElement.classList.toggle('low', st.lowPower);

// ---------- écran de connexion ----------
function loginView(err) {
  app.innerHTML = '';
  const v = h(`<div class="view login">
    <h1>Flux</h1>
    <p class="sub">Connecte ton abonnement IPTV (Xtream Codes)</p>
    ${err ? `<p class="err">${esc(err)}</p>` : ''}
    <input data-f id="srv" placeholder="Serveur  (http://exemple.com:8080)" value="${esc(acct && acct.server)}" autocapitalize="off" autocomplete="off">
    <input data-f id="usr" placeholder="Utilisateur" value="${esc(acct && acct.user)}" autocapitalize="off" autocomplete="off">
    <input data-f id="pwd" placeholder="Mot de passe" type="password" autocomplete="off">
    <input data-f id="prx" placeholder="Proxy (URL du Worker, requis en version https)" value="${esc((acct && acct.proxy) || api.defaultProxy())}" autocapitalize="off" autocomplete="off">
    <input data-f id="tmdb" placeholder="Clé API TMDB (facultatif, pour les affiches)" value="${esc(tmdbKey.get())}" autocomplete="off">
    <button data-f class="btn primary" id="go">Se connecter</button>
    <button data-f class="btn" id="demo">Mode démo</button>
  </div>`);
  app.appendChild(v);
  $('#go', v).onclick = async () => {
    const a = { server: $('#srv', v).value.trim(), user: $('#usr', v).value.trim(), pass: $('#pwd', v).value, proxy: $('#prx', v).value.trim() };
    if (!/^https?:\/\//.test(a.server)) a.server = 'http://' + a.server;
    api.setProxy(a.proxy);
    if (location.protocol === 'https:' && a.server.startsWith('http:') && !a.proxy) return loginView('En https, un serveur http exige un proxy (voir README, Cloudflare Worker).');
    tmdbKey.set($('#tmdb', v).value.trim());
    $('#go', v).textContent = 'Connexion…';
    try { await api.login(a); acct = a; account.set(a); boot(); } catch (e) { loginView('Échec : ' + e.message); }
  };
  $('#demo', v).onclick = () => { acct = { demo: true }; tmdbKey.set($('#tmdb', v).value.trim()); boot(); };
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
    <div class="logo">FLUX</div>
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
  art.style.background = `linear-gradient(145deg, hsl(${hue} 45% 28%), hsl(${(hue + 40) % 360} 55% 14%))`;
  const src = it.tmdbPoster || it.poster || it.icon;
  if (src) { const i = new Image(); i.decoding = 'async'; i.loading = 'lazy'; i.onload = () => { art.style.backgroundImage = `url("${i.src}")`; art.classList.add('img'); }; i.src = api.proxied ? src : src; }
  c.onclick = () => open(it);
  c.addEventListener('focusitem', () => hover(c, it));
  return c;
}
const hash = (s) => { let x = 0; for (let i = 0; i < s.length; i++) x = (x * 31 + s.charCodeAt(i)) | 0; return Math.abs(x); };

// ---------- hero ----------
let heroT = 0, heroItem = null;
function heroEl() {
  return h(`<section class="hero" id="hero"><div class="hero-bg"></div><div class="hero-fade"></div>
    <div class="hero-txt"><div class="badge" id="hbadge"></div><h1 id="htitle"></h1><div class="meta" id="hmeta"></div><p id="hplot"></p></div></section>`);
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
  const e = it.tmdb || {};
  const bg = e.backdrop || it.backdrop;
  const bgEl = $('.hero-bg', hero);
  if (bg) { const i = new Image(); i.onload = () => { if (heroItem === it || !heroItem) bgEl.style.backgroundImage = `url("${i.src}")`; bgEl.classList.add('img'); }; i.src = bg; }
  else { bgEl.classList.remove('img'); bgEl.style.backgroundImage = 'none'; const hue = it.hue != null ? it.hue : hash(it.name) % 360; bgEl.style.background = `radial-gradient(120% 120% at 70% 20%, hsl(${hue} 50% 30%), hsl(${hue} 40% 8%))`; }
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
    <div class="actions"></div><div id="eps"></div></div></div>`);
  app.appendChild(m);
  const bg = (it.tmdb && it.tmdb.backdrop) || it.backdrop;
  if (bg) $('.d-bg', m).style.backgroundImage = `url("${bg}")`;
  const close = () => { m.remove(); focus(lastFocus); };
  const lastFocus = current();
  m._close = close;
  const act = $('.actions', m);
  if (it.type === 'movie') {
    const pr = prog()['movie' + it.id];
    const b = h(`<button data-f class="btn primary">▶ ${pr && pr.t > 30 ? 'Reprendre' : 'Lecture'}</button>`);
    b.onclick = () => { m.remove(); play(it, [it], 0, pr && pr.t); };
    act.appendChild(b); focus(b);
  } else {
    const info = await api.seriesInfo(acct, it.id);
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
  queue = q; qi = i;
  if (!pv) {
    pv = h(`<div class="player"><video playsinline></video><div class="osd"><div class="osd-title"></div><div class="osd-sub"></div>
      <div class="bar"><div class="bar-fill"></div></div><div class="osd-time"></div><div class="osd-hint">◀ ▶ avancer · ▲ ▼ chaîne · OK pause · M réglages</div></div><div class="p-err hidden"></div></div>`);
    P = createPlayer($('video', pv));
    P.onError = (m) => { const e = $('.p-err', pv); e.textContent = m + ' — OK pour réessayer'; e.classList.remove('hidden'); };
    $('video', pv).addEventListener('timeupdate', onTime);
    $('video', pv).addEventListener('playing', () => $('.p-err', pv).classList.add('hidden'));
    $('video', pv).addEventListener('ended', () => { if (st.autoNext && queue[qi].type !== 'live' && qi < queue.length - 1) go(1); });
  }
  app.appendChild(pv);
  startItem(resume);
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
function showOsd() { const o = $('.osd', pv); o.classList.add('on'); clearTimeout(osdT); osdT = setTimeout(() => o.classList.remove('on'), 4000); }
const fmt = (s) => { s = Math.max(0, s | 0); const m = (s / 60) | 0; return `${(m / 60) | 0 ? ((m / 60) | 0) + ':' : ''}${String(m % 60).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`; };
function onTime() {
  const v = $('video', pv), it = queue[qi];
  if (it.type === 'live' || !v.duration) return;
  $('.bar-fill', pv).style.width = (v.currentTime / v.duration) * 100 + '%';
  $('.osd-time', pv).textContent = `${fmt(v.currentTime)} / ${fmt(v.duration)}`;
  const now = Date.now();
  if (now - saveT > 10000) {
    saveT = now;
    const p = prog(); const base = it.type === 'ep' ? it.parent : it; const k = it.type === 'ep' ? 'series' + base.id : 'movie' + it.id;
    if (v.duration - v.currentTime < 90) delete p[k]; else p[k] = { t: v.currentTime, at: now, item: strip(base) };
    kv.set('prog', p);
  }
}
const strip = (i) => { const { tmdb, ...r } = i; return r; };
function closePlayer() { P.stop(); pv.remove(); const v = $('#main'); if (tab === 'home' && v) showTab('home'); }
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
onBack(() => {
  const pan = $('.modal.panel'); if (pan) return pan.remove();
  if (playerOpen()) return closePlayer();
  const m = $('.modal.detail'); if (m) return m._close();
  const t = document.querySelector('.tab.focus'); if (!t && $('.topbar')) focus($('.tab.active') || $('.tab'));
});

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
  const k = h(`<input data-f placeholder="Clé API TMDB" value="${esc(tmdbKey.get())}">`);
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

// ---------- démarrage ----------
if (acct) boot(); else loginView();
if (new URLSearchParams(location.search).has('demo')) { acct = { demo: true }; boot(); }

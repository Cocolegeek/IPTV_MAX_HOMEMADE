import { account, settings, tmdbKey, kv, m3u } from './store.js';
import { osub, osubReady, osubAccount, testLogin, onlineSubtitle, SUB_LANGS } from './subs.js';
import * as api from './api.js';
import { enrich, details, person, programArt, cleanTitle, nice, altTitles, searchPeople, episodeStills } from './tmdb.js';
import { pickVariant, groupLive, groupMovies, baseName } from './quality.js';
import { createIndex, indexBuilder, norm } from './search.js';
import { isNative, isTv, isPhone, playNative, onNativeBack } from './native.js';
import { createPlayer } from './player.js';
import { replayUrl } from './catchup.js';
import { findUpdate, installUpdate, watchDesktopUpdate, installDesktop, downloadDesktop, checkDesktop, releaseNotes, installedBuild } from './update.js';
import { logoMark, wordmark, startIntro, startInstall, hideUpdateBanner, prepareAudio, fillNotes } from './screens.js';
import { cnReady } from './pumpkin.js';
import { focus, current, toMenu, onBack, onMenu, onKey, onLongOk } from './nav.js';
import { idbGet, idbSet } from './cache.js';

const $ = (s, r = document) => r.querySelector(s);
const h = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstChild; };
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
// Version web seulement : le site se garde en cache (retour instantané, démarrage hors ligne). Inactif dans les applications Android / Windows et en développement.
if (!isNative && import.meta.env.PROD && 'serviceWorker' in navigator && /^https?:$/.test(location.protocol) && !/[?&]nosw\b/.test(location.search)) {
  addEventListener('load', () => setTimeout(() => { navigator.serviceWorker.register('./sw.js').catch(() => {}); }, 2500));
}
const app = $('#app');
let acct = account.get();
api.setProxy((acct && acct.proxy) || api.defaultProxy());
let cat = null;      // catalogue
let st = settings.get();
const tabs = [['home', 'Accueil'], ['live', 'TV'], ['movies', 'Films'], ['series', 'Séries'], ['search', 'Recherche'], ['settings', 'Réglages']];
let tab = 'home';
document.documentElement.classList.toggle('low', st.lowPower);
// Menu : barre du haut, ou barre latérale (télévision par défaut). Jamais sur téléphone : il garde sa barre du bas et sa recherche en liste.
const applyMenu = () => document.documentElement.classList.toggle('side', !isPhone && (st.menu === 'side' || ((st.menu || 'auto') === 'auto' && isTv)));
applyMenu();
if (window.matchMedia && matchMedia('(pointer:coarse)').matches && !isTv) {
  document.documentElement.classList.add('touch');
  window.addEventListener('keydown', () => document.documentElement.classList.remove('touch'), { once: true });
}

// ---------- écran de connexion ----------
const isLink = (s) => /\/(get|player_api)\.php\?/i.test(s);
let pasted = ''; // lien saisi, enregistré seulement si la connexion réussit
function loginView(err, typed) {
  app.innerHTML = '';
  const val = typed || acct || (m3u.get() ? api.parseAccount(m3u.get()) : {});
  // Un proxy personnalisé reste visible ; l'URL par défaut n'est pas mémorisée, pour suivre ses changements.
  const custom = val.proxy && val.proxy !== api.defaultProxy() ? val.proxy : '';
  const v = h(`<div class="view login"><div class="login-card">
    <div class="brand">${logoMark()}<h1 class="wm">${wordmark()}</h1></div>
    <p class="sub">Connecte ton abonnement IPTV</p>
    ${err ? `<p class="err">${esc(err)}</p>` : ''}
    <input data-f id="srv" placeholder="URL du serveur ou lien M3U" value="${esc(val.server)}" inputmode="url" autocapitalize="off" autocorrect="off" spellcheck="false" autocomplete="off">
    <input data-f id="usr" placeholder="Nom d'utilisateur" value="${esc(val.user)}" autocapitalize="off" autocorrect="off" spellcheck="false" autocomplete="off">
    <input data-f id="pwd" placeholder="Mot de passe" type="password" value="${esc(val.pass)}" autocomplete="off">
    <button data-f class="btn primary" id="go">Se connecter</button>
    ${isNative || api.defaultProxy() || custom ? '' : '<button data-f class="btn" id="adv">Options avancées</button>'}
    <p class="ver">Version ${Number(import.meta.env.VITE_BUILD) ? '1.0.' + Number(import.meta.env.VITE_BUILD) : 'locale'}${window.fluxDesktop ? ' · Windows' : ''}</p>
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
  focus($('#srv', v));
}

// ---------- chargement ----------
// Catalogue gardé dans IndexedDB : au lancement suivant l'accueil s'affiche tout de suite, puis le serveur est interrogé
// en arrière-plan. Le nouveau catalogue n'est appliqué qu'au prochain changement d'onglet (jamais de bascule en plein écran).
const ckey = () => 'catalog:' + hash(String(acct.server || '') + '|' + String(acct.user || ''));
const maxOf = (l) => l.reduce((m, i) => (i.added > m ? i.added : m), 0);
const catSig = (c) => [c.live.length, c.movies.length, c.series.length, maxOf(c.movies), maxOf(c.series)].join(':');
let pending = null;
const panes = {}; // onglets déjà construits, gardés pour y revenir sans rien reconstruire

// Attend que les images en cours soient chargées (au plus `max` ms) : l'accueil est complet quand l'animation se termine.
const idleImages = (max) => new Promise((ok) => {
  const t0 = Date.now();
  const tick = () => (Date.now() - t0 > 350 && !imgActive && !imgQ.length) || Date.now() - t0 > max ? ok() : setTimeout(tick, 80);
  setTimeout(tick, 120);
});
// Pendant l'animation : titres de l'accueil enrichis (TMDB) et autres onglets préconstruits, pour que tout soit prêt ensuite.
function warmUp() {
  const first = (panes.home && panes.home.el.querySelectorAll('.card')) || [];
  [...first].slice(0, 10).forEach((c) => enrich(c._item));
  ['movies', 'series', 'live'].forEach((t) => later(() => prebuild(t)));
  setTimeout(prepareIndex, 4000);
  setTimeout(() => { const c = cat; if (c) warmTitles(c.movies, () => { if (cat === c) warmTitles(c.series); }); }, 9000);
  // Pendant l'animation de démarrage : tout ce qui rend la suite instantanée est préparé en arrière-plan, par petites touches.
  // 1) Moteurs de lecture du navigateur (version web) : le premier clic sur Lecture n'attend plus leur téléchargement.
  if (!isNative) setTimeout(() => { import('hls.js').catch(() => {}); import('mpegts.js').catch(() => {}); }, 1200);
  // 2) Programmes en cours des chaînes les plus regardées (récentes, nationales) : les cartes du Direct s'affichent déjà complètes.
  setTimeout(() => {
    if (!cat || !cat.live) return;
    const seen = new Set(), list = [];
    const add = (x) => { if (x && !seen.has(x)) { seen.add(x); list.push(x); } };
    liveRecent().forEach(add);
    liveFlat().slice(0, 40).forEach(add);
    list.slice(0, 48).forEach((x) => epgNow(x));
  }, 2500);
  // 3) Fiches TMDB (affiche, langue, résumé) des premiers titres de Films et de Séries.
  setTimeout(() => {
    ['movies', 'series'].forEach((t) => { const p = panes[t]; if (p) [...p.el.querySelectorAll('.card')].slice(0, 10).forEach((c) => c._item && enrich(c._item)); });
  }, 3200);
}
// Préchargement pendant l'écran de chargement (au plus `budget` ms, jamais bloquant) : programmes en cours des chaînes les plus regardées et miniatures
// de la tête de chaque onglet (TV, Films, Séries), pour que ces pages s'ouvrent déjà complètes. `report(0..1)` fait avancer la barre ; la promesse se
// résout quand tout est là, ou à la fin du temps imparti (le reste continue alors en arrière-plan, comme `warmUp`).
// Politesse envers le serveur : les programmes passent par `epgNow` (un appel à la fois, espacés ; un serveur IPTV qui reçoit trop de requêtes
// d'un coup peut bloquer l'adresse) ; les images passent par la file commune (6 à la fois) et ne s'y ajoutent que quand elle est vide, donc les
// affiches de l'accueil, déjà demandées, passent toujours devant.
function preloadWarm(report, budget, minMs) {
  return new Promise((done) => {
    const t0 = Date.now();
    let epgN = 0, epgDone = 0, fed = 0, list = null, over = false, shown = 0;
    let enN = 0, enDone = 0, idx = 0, tit = 0; // idx / tit : 0 = pas commencé, 1 = en cours, 2 = fini
    const seen = new Set(), chans = [];
    const add = (x) => { if (x && !seen.has(x)) { seen.add(x); chans.push(x); } };
    if (cat && cat.live) { liveRecent().forEach(add); liveFlat().slice(0, 30).forEach(add); }
    chans.slice(0, 18).forEach((x) => { epgN++; epgNow(x).then(() => { epgDone++; }, () => { epgDone++; }); });
    const hdBg = (u) => (u && !st.lowPower ? u.replace('/t/p/w1280', '/t/p/original') : u);
    // Les premières affiches de chaque onglet, à tour de rôle (si le temps manque, chaque onglet en a eu sa part).
    const collect = () => {
      const cols = ['home', 'movies', 'series', 'live'].map((t) => {
        const p = panes[t], out = [];
        if (p) [...p.el.querySelectorAll('.card')].slice(0, 40).forEach((c) => { const it = c._item, u = it && (it.tmdbPoster || it.poster || it.icon); if (u && !imgOk.has(u) && !imgBad.has(u) && !out.includes(u)) out.push(u); });
        return out;
      });
      const all = [], seenU = new Set();
      for (let i = 0; i < 40; i++) cols.forEach((c) => { if (c[i] && !seenU.has(c[i])) { seenU.add(c[i]); all.push(c[i]); } });
      return all;
    };
    // Fiches TMDB des premiers titres : leurs grandes images de fond (bannière des pages) arrivent avant qu'on ouvre la page.
    const fiches = () => {
      ['home', 'movies', 'series'].forEach((t) => {
        const pn = panes[t]; if (!pn) return;
        [...pn.el.querySelectorAll('.card')].slice(0, 8).forEach((c) => {
          if (!c._item) return;
          enN++;
          enrich(c._item).then((e) => { enDone++; if (e && list) [hdBg(e.backdrop), e.poster].forEach((u) => { if (u && !imgOk.has(u) && !imgBad.has(u) && !list.includes(u)) list.push(u); }); }, () => { enDone++; });
        });
      });
    };
    const tick = setInterval(() => {
      const el = Date.now() - t0;
      if (!list && ((panes.movies && panes.series && panes.live) || el > 3500)) { list = collect(); fiches(); }
      if (list) while (fed < list.length && !imgQ.length && imgActive < 4) { getImage(list[fed++], () => {}, () => {}); }
      // Recherche prête (index) puis titres du catalogue, tranche par tranche : la première recherche et les premières fiches sont instantanées.
      if (list && !idx && el > 800) { idx = 1; indexReady().then(() => { idx = 2; }); }
      if (idx === 2 && !tit && cat) { tit = 1; const c = cat; warmTitles(c.movies, () => warmTitles(c.series, () => { tit = 2; })); }
      const imgsDone = list ? (fed >= list.length && !imgActive && !imgQ.length ? 1 : Math.min(0.97, fed / Math.max(1, list.length) * 0.85)) : 0;
      const target = (epgN ? epgDone / epgN : 1) * 0.15 + imgsDone * 0.45 + (list ? (enN ? enDone / enN : 1) : 0) * 0.15 + (idx === 2 ? 0.15 : idx ? 0.05 : 0) + (tit === 2 ? 0.1 : tit ? 0.04 : 0);
      shown += (target - shown) * 0.3; // la barre avance sans à-coups
      report(Math.min(0.99, shown));
      const idle = list && imgsDone === 1 && epgDone >= epgN && enDone >= enN && idx === 2 && tit === 2 && el > minMs;
      if ((idle || el > budget) && !over) { over = true; clearInterval(tick); report(1); done(); }
    }, 120);
  });
}
function prebuild(t) {
  if (panes[t] || !cat) return;
  const p = { el: h(`<div class="pane p-${t}"></div>`), scroll: 0, rows: null, focusEl: null };
  panes[t] = p;
  const first = buildCatalogPane(t, p.el);
  const hr = $('#hero', p.el);
  // Pas de bannière sur l'onglet Direct : sans cette garde, il écrasait celle de l'accueil.
  if (first && hr && !p.el._feat) updateHero(first._item, hr);
}
const quickIntro = () => new URLSearchParams(location.search).has('nointro') || st.lowPower || st.intro === false;
// Laisse la scène d'ouverture afficher sa première image avant la construction de l'accueil (qui occupe le fil principal un moment) : les animations,
// jouées par le compositeur, continuent ensuite sans lui. Pas d'attente si l'onglet est en arrière-plan (pas d'image à afficher).
const firstFrame = () => Promise.race([new Promise((ok) => requestAnimationFrame(() => setTimeout(ok, 0))), new Promise((ok) => setTimeout(ok, 150))]);

async function boot() {
  pending = null; for (const k in panes) delete panes[k];
  if (!quickIntro() && st.introSound !== false) prepareAudio(); // contexte audio créé seulement si l'animation joue le son
  const cached = acct.demo ? null : await idbGet(ckey());
  await cnReady(800); // le potimarron en volume est un jeu d'images chargé dès le démarrage ; on les attend un instant, sinon la scène prend le dessin vectoriel
  if (cached && cached.live && cached.movies && cached.series) {
    // Lancement habituel : l'animation joue pendant que l'accueil se construit ; sa barre suit le préchargement des programmes et des miniatures.
    const scr = quickIntro() ? null : startIntro({ sound: st.introSound !== false, progress: true, free: true });
    if (scr) await firstFrame();
    app.innerHTML = '';
    if (!(cached.q >= 1)) cached.live = groupLive(cached.live); // ancien cache : regrouper les qualités des chaînes…
    if (!(cached.q >= 2)) cached.movies = groupMovies(cached.movies); // …et les versions des films
    cached.q = 2;
    cat = cached; shell(); showTab('home'); refreshCatalog(); warmUp();
    if (scr) { scr.progress(0.55); await scr.finish(preloadWarm((f) => scr.progress(0.55 + 0.42 * f), 6500, 3200)); }
    return;
  }
  if (acct.demo) {
    const scr = quickIntro() ? null : startIntro({ sound: st.introSound !== false, progress: true, free: true });
    if (scr) await firstFrame();
    app.innerHTML = '';
    cat = await api.loadCatalog(acct); shell(); showTab('home'); warmUp();
    if (scr) { scr.progress(0.55); await scr.finish(preloadWarm((f) => scr.progress(0.55 + 0.42 * f), 4500, 3200)); }
    return;
  }
  // Première fois (ou cache vidé, ou reconnexion) : une seule scène. L'animation d'ouverture sert aussi d'écran de chargement (la barre se glisse
  // sous le nom, « By Coco » signe quand tout est prêt) ; sans animation (réglage, économie d'énergie), l'écran d'installation seul. La barre compte le
  // catalogue (jusqu'à 55 %), puis le préchargement des programmes et des miniatures (jusqu'à 97 %, au plus 7 s) : on en profite pour que tout soit prêt.
  const scr = quickIntro() ? startInstall() : startIntro({ sound: st.introSound !== false, progress: true });
  app.innerHTML = '';
  try {
    cat = await api.loadCatalog(acct, (m, frac) => scr.progress(frac * 0.55));
  } catch (e) { scr.cancel(); return loginView('Impossible de charger : ' + e.message); }
  { const c0 = cat, k0 = ckey(); setTimeout(() => idbSet(k0, c0), 2500); } markCat(); // l'écriture (copie du catalogue entier) attend que l'accueil soit affiché
  scr.progress(0.55);
  shell(); showTab('home'); warmUp();
  await scr.finish(preloadWarm((f) => scr.progress(0.55 + 0.42 * f), 9500, 3500));
}
// Mise à jour du catalogue en arrière-plan : au plus une fois toutes les 3 h (le téléchargement pèse des dizaines de Mo et le serveur IPTV
// n'aime pas les rafales). « Vider le cache » ou une première installation repart de zéro.
const CAT_TTL = 3 * 3600 * 1000;
const catAt = () => (kv.get('catAt', {})[ckey()] || 0);
const markCat = () => { const m = kv.get('catAt', {}); m[ckey()] = Date.now(); kv.set('catAt', m); };
async function refreshCatalog() {
  const a = acct;
  if (Date.now() - catAt() < CAT_TTL) return;
  try {
    const next = await api.loadCatalog(a);
    markCat();
    if (acct !== a || catSig(next) === catSig(pending || cat)) return;
    pending = next; idbSet(ckey(), next);
  } catch { /* hors ligne ou serveur occupé : on garde le catalogue en cache */ }
}

// Icônes des onglets (visibles sur téléphone, comme la barre du bas de Netflix) : traits fins, pleines quand l'onglet est actif (.f).
const ICONS = {
  home: '<path class="f" d="M3.5 11.2 12 4l8.5 7.2V19a1.5 1.5 0 0 1-1.5 1.5h-4.2v-5.6H9.2v5.6H5A1.5 1.5 0 0 1 3.5 19z"/>',
  live: '<circle class="f" cx="12" cy="12" r="1.7"/><path d="M8 8.2a5.4 5.4 0 0 0 0 7.6M16 8.2a5.4 5.4 0 0 1 0 7.6M5 5.2a9.6 9.6 0 0 0 0 13.6M19 5.2a9.6 9.6 0 0 1 0 13.6"/>',
  movies: '<path class="f" d="M4 10.2h16V19a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 19z"/><path d="m3.8 6.6 15.6-2.9.8 3.9L4.6 10.5zM8.6 5.7l2 3.4M13.4 4.8l2 3.4"/>',
  series: '<path d="M8.5 3.5h7M6.5 6.5h11"/><rect class="f" x="4" y="9" width="16" height="11.5" rx="1.8"/><path class="k" d="M10.6 12.2v5.2l4.4-2.6z"/>',
  search: '<circle class="f" cx="10.6" cy="10.6" r="6.2"/><path d="m15.4 15.4 5 5"/>',
  settings: '<path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/>',
};
const tabIcon = (k) => `<svg class="ti" viewBox="0 0 24 24" aria-hidden="true">${ICONS[k] || ''}</svg>`;

function shell() {
  app.innerHTML = `<div class="amb"></div><header class="phbar"><button class="ph-mark" aria-label="Accueil">${logoMark()}</button><h1 id="phtitle"></h1><button data-f class="ph-set" aria-label="Réglages">${tabIcon('settings')}</button></header><header class="topbar">
    <button data-f class="logo" aria-label="Accueil">${logoMark()}<span class="wm">${wordmark()}</span></button>
    <nav>${tabs.map(([k, l]) => `<button data-f data-tab="${k}" class="tab" aria-label="${l}">${tabIcon(k)}<span>${k === 'search' ? '<b class="lg">Recherche</b><b class="sh">Recherche</b>' : l}</span></button>`).join('')}</nav>
  </header><main class="view scroll-y" id="main"></main>`;
  app.querySelectorAll('.tab').forEach((b) => (b.onclick = () => { dropDetails(); showTab(b.dataset.tab, true); }));
  app.querySelector('.logo').onclick = () => { dropDetails(); goHome(); };
  app.querySelector('.ph-set').onclick = () => { dropDetails(); showTab('settings'); };
  app.querySelector('.ph-mark').onclick = () => { dropDetails(); goHome(); };
  // La barre du haut devient opaque dès qu'on défile (sans coût : une classe, au plus une fois par image).
  const main = app.querySelector('#main'), bar = app.querySelector('.topbar'), phbar = app.querySelector('.phbar'), amb = app.querySelector('.amb');
  let ticking = false;
  main.addEventListener('scroll', () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => { ticking = false; bar.classList.toggle('solid', main.scrollTop > 40); phbar.classList.toggle('solid', main.scrollTop > 30); amb.style.opacity = Math.max(0, 1 - main.scrollTop / 420); });
  }, { passive: true });
}
// Le logo ramène à l'accueil depuis n'importe où (fiche, lecteur, liste de catégories).
function goHome() {
  const c = $('.modal.catpick'); if (c) c.remove();
  [...document.querySelectorAll('.modal.detail')].reverse().forEach((d) => d._close && d._close());
  if (playerOpen()) closePlayer();
  showTab('home');
  const main = $('#main'); if (main) main.scrollTop = 0;
}

function showTab(t, enter) {
  if (pending) { cat = pending; pending = null; for (const k in panes) delete panes[k]; setTimeout(prepareIndex, 3000); }
  const main = $('#main');
  // On range l'onglet quitté tel quel (défilement, rangées, sélection) pour y revenir instantanément.
  const prev = panes[tab];
  if (prev && prev.el.parentNode === main) {
    prev.scroll = main.scrollTop;
    prev.rows = [...prev.el.querySelectorAll('.row-scroll')].map((r) => r.scrollLeft);
    const c = current(); if (c && prev.el.contains(c)) prev.focusEl = c;
  }
  tab = t;
  { const ph = app.querySelector('#phtitle'); if (ph) ph.textContent = (tabs.find((x) => x[0] === t) || [0, ''])[1]; }
  // Barre latérale : choisir un onglet (OK) ouvre la page et referme le menu, le focus passe sur la page ; un rafraîchissement automatique, lui, ne vole pas le focus du menu.
  const cur0 = current(), inRail = !enter && document.documentElement.classList.contains('side') && cur0 && cur0.closest && cur0.closest('.topbar');
  const fcs = (el, sm) => { if (!inRail) focus(el, sm); };
  app.querySelectorAll('.tab').forEach((b) => b.classList.toggle('active', b.dataset.tab === t));
  while (main.firstChild) main.removeChild(main.firstChild);
  const cacheable = t !== 'settings' && t !== 'search';
  let p = cacheable ? panes[t] : null;
  if (p) {
    // Un clic sur un onglet affiche toujours le haut de la page (bannière, catégories, recherche), jamais l'endroit où on l'avait quittée.
    main.appendChild(p.el);
    main.scrollTop = 0;
    p.el.querySelectorAll('.row-scroll').forEach((r) => { r.scrollLeft = 0; });
    p.focusEl = null; p.scroll = 0;
    const f = p.el.querySelector('.card');
    if (f) { fcs(f, false); const fi = p.el._feat || f._item; if (fi) { heroItem = fi; updateHero(fi); } }
    return;
  }
  p = { el: h(`<div class="pane p-${t}"></div>`), scroll: 0, rows: null, focusEl: null };
  main.appendChild(p.el);
  main.scrollTop = 0;
  if (t === 'settings') return settingsView(p.el);
  if (t === 'search') return searchView(p.el);
  panes[t] = p;
  const first = buildCatalogPane(t, p.el);
  if (first) { fcs(first, false); if (!p.el._feat) updateHero(first._item); else { heroItem = p.el._feat; updateHero(p.el._feat); } }
}
function buildCatalogPane(t, pane) {
  let rows = buildRows(t);
  if (t !== 'live') { const he = heroEl(); he.classList.toggle('mono', t === 'movies' || t === 'series'); pane.appendChild(he); featureHero(t, pane); }
  const host = h('<div class="rows"></div>');
  pane.appendChild(host);
  wireCards(host);
  let n = 0;
  const more = () => { rows.slice(n, n + 3).forEach((r) => host.appendChild(rowEl(r))); n += 3; };
  // Rangées épinglées (reprise, favoris) : placées avant les autres, refaites à chaque changement sans toucher au reste.
  let pinned = [];
  const renderPin = () => {
    pinned.forEach((e) => e.remove());
    pinned = pinRows(t).map((r) => rowEl(r));
    pinned.slice().reverse().forEach((e) => host.insertBefore(e, host.firstChild));
  };
  pane._pin = renderPin;
  renderPin();
  more();
  // Changement de groupe ou de catégorie : les rangées sont remplacées sans reconstruire la page.
  const rerender = () => {
    host.innerHTML = '';
    rows = buildRows(t);
    n = 0;
    renderPin();
    more();
  };
  if (t === 'live') {
    // Puces de groupes (Tout, Sport, Cinéma…) sous la barre de recherche.
    const gs = liveGroups();
    if (gs.length) {
      const gb = h('<div class="gbar"></div>');
      const chip = (name, label) => { const b = h(`<button data-f class="btn chip g${(name || null) === liveGroup ? ' sel' : ''}">${esc(label)}</button>`); b._g = name; gb.appendChild(b); };
      chip(null, 'Tout');
      gs.forEach((g) => chip(g.name, g.name));
      gb.addEventListener('click', (e) => {
        const b = e.target.closest ? e.target.closest('.g') : null;
        if (!b) return;
        liveGroup = b._g; catSel.live = null;
        gb.querySelectorAll('.g').forEach((x) => x.classList.toggle('sel', x === b));
        rerender();
        const mainEl = $('#main'); if (mainEl) mainEl.scrollTop = 0;
      });
      const gw = h('<div class="gb-host"></div>'); // enveloppe : porte le fondu et les flèches de défilement
      gw.appendChild(gb);
      rowHints(gb, gw);
      pane._gbar = gw;
    }
  }
  if (t !== 'home') {
    const bar = catBar(t);
    const hero = $('#hero', pane);
    if (hero) { bar.className += ' on-hero'; hero.appendChild(bar); } else { bar.className += ' solo'; pane.insertBefore(bar, host); if (pane._gbar) pane.insertBefore(pane._gbar, host); }
  }
  // Défilement (doigt, souris) : la suite de la liste se charge avant d'arriver en bas.
  const mainEl = $('#main');
  if (mainEl) mainEl.addEventListener('scroll', () => { if (n < rows.length && mainEl.contains(pane) && mainEl.scrollTop + mainEl.clientHeight > mainEl.scrollHeight - 1600) more(); }, { passive: true });
  host.addEventListener('focusitem', () => {
    const row = current() && current().closest('.row');
    if (!row || n >= rows.length) return;
    let idx = 0; for (let e = row; e.previousElementSibling; e = e.previousElementSibling) idx++;
    if (idx >= host.children.length - 2) more();
  });
  return host.querySelector('.card');
}

// Bannière : un film (ou une série) récent bien noté avec son visuel TMDB, au lieu du premier élément venu.
async function featureHero(t, pane) {
  const list = t === 'series' ? cat.series : cat.movies;
  const recent = top(list.filter((x) => x.added), 14, byAdded);
  if (!recent.length) return;
  const found = [];
  for (const it of recent) {
    const e = await fullInfo(it);
    if (e && e.backdrop) { it.tmdb = e; it.tmdbPoster = it.tmdbPoster || e.poster; found.push(it); if (found.length >= 4 && found.some((x) => +x.tmdb.rating >= 6.5)) break; }
  }
  if (!found.length) { found.push(recent.filter((x) => x.poster)[0]); if (!found[0]) return; found[0].tmdb = found[0].tmdb || {}; }
  found.sort((a, b) => ((b.tmdb && +b.tmdb.rating) || 0) - ((a.tmdb && +a.tmdb.rating) || 0));
  const pick = found[0];
  pane._feat = pick;
  const hero = $('#hero', pane);
  if (!hero) return;
  // À la une : les meilleurs titres récents, qu'on fait défiler d'un geste du doigt (téléphone).
  hero._list = found.concat(recent.filter((x) => !found.includes(x) && (x.poster || x.backdrop))).slice(0, 6);
  hero._i = 0;
  heroDots(hero);
  const live = pane.parentNode; // visible seulement si l'onglet est affiché
  if (live) heroItem = pick;
  updateHero(pick, hero);
}

// ---------- catégories ----------
function catBar(t) {
  const lbl = catSel[t] ? esc(catSel[t]) : '<span class="cl">Toutes les catégories</span><span class="cs">Catégories</span>';
  const b = h(`<div class="catbar"><button data-f class="btn chip cat-pick">${lbl} ▾</button>${catSel[t] ? '<button data-f class="btn chip cat-clear">✕</button>' : ''}</div>`);
  $('.cat-pick', b).onclick = () => pickCat(t);
  const x = $('.cat-clear', b); if (x) x.onclick = () => setCat(t, null);
  return b;
}
function setCat(t, name) { catSel[t] = name; if (t === 'live') liveGroup = null; delete panes[t]; showTab(t); }
// Un clic à côté d'une petite fenêtre (sur le fond assombri) la referme.
// Petite fenêtre de confirmation : « Annuler » est sélectionné d'office (un OK distrait ne déconnecte pas), Retour ou un clic à côté annule.
function confirmPop(title, text, okLabel, onOk, focusOk) {
  const m = h(`<div class="modal confirm pop"><div class="cp-in"><div class="cp-head"><h2>${esc(title)}</h2></div><p class="meta cf-t">${esc(text)}</p><div class="cf-b"><button data-f class="btn cf-no">Annuler</button><button data-f class="btn cf-ok">${esc(okLabel)}</button></div></div></div>`);
  const last = current();
  app.appendChild(m);
  m._close = () => { m.remove(); if (last && last.isConnected) focus(last); };
  $('.cf-no', m).onclick = m._close;
  $('.cf-ok', m).onclick = () => { m.remove(); if (last && last.isConnected) focus(last, false); onOk(); };
  outsideClose(m);
  focus($(focusOk ? '.cf-ok' : '.cf-no', m), false);
}
const outsideClose = (m) => m.addEventListener('click', (e) => { if (e.target === m && m._close) m._close(); });
function pickCat(t) {
  const groups = byCat(cat[t]).sort((a, b) => a[0].localeCompare(b[0], 'fr'));
  const m = h('<div class="modal catpick pop"><div class="cp-in"><div class="cp-head"><h2>Catégories</h2><button data-f class="btn d-close" aria-label="Fermer">✕</button></div><input data-f class="cp-q" placeholder="Rechercher une catégorie" autocomplete="off"><div class="cp-list scroll-y"></div></div></div>');
  app.appendChild(m);
  const list = $('.cp-list', m);
  const draw = (q) => {
    list.innerHTML = '';
    const n = norm(q);
    const add = (label, count, name) => {
      const b = h(`<button data-f class="btn cp-item${catSel[t] === name ? ' primary' : ''}">${esc(label)}<small>${count}</small></button>`);
      b.onclick = () => { m.remove(); setCat(t, name); };
      list.appendChild(b);
    };
    if (!n) add('Toutes les catégories', cat[t].length, null);
    groups.forEach(([k, v]) => { if (!n || norm(k).indexOf(n) >= 0) add(k, v.length, k); });
  };
  draw('');
  $('.cp-q', m).oninput = (e) => draw(e.target.value);
  const last = current();
  m._close = () => { m.remove(); if (last && last.isConnected) focus(last); };
  $('.d-close', m).onclick = m._close;
  outsideClose(m);
  focus($('.cp-item', m));
}

// ---------- rangées ----------
// Nom de catégorie sans les mentions entre parenthèses ou crochets ( NETFLIX | PRIME … ), qui n'apportent rien à l'écran ;
// écrit tout en capitales par le serveur, il passe en minuscules avec une majuscule à chaque mot (« FILMS D'ACTION » → « Films D'action »), sauf sigles et mots avec chiffre (4K, UHD, TV…).
const ccMem = new Map(), ACRO = /^(tv|hd|fhd|uhd|vod|vf|vo|vostfr|hdr|hevc|uk|usa|fr|dc|bbc|cnn|hbo|mtv|rtl|nrj|ocs|bfm|rmc|nba|nfl|nhl|mlb|mls|ufc|wwe|atp|wta|pga|uefa|fifa|f1|us|ppv|epl)$/i;
// Mots de liaison laissés en minuscules (« Films d'action », « Séries et émissions »).
const SMALL = /^(de|du|des|la|le|les|et|en|au|aux|à|un|une|sur|the|of|and)$/i;
const LATIN = /[A-Za-zÀ-ÿ]/, OTHER = /[\u0370-\u1fff\u3040-\u9fff]/;
// Un mot : majuscule initiale si le serveur l'a écrit tout en capitales ou tout en minuscules ; sigles et mots à chiffres inchangés ; « BrutX » (casse mixte) respecté.
// Noms français que le serveur écrit sans accent (« L'equipe Cinema » → « L'Équipe Cinéma »).
const FIX = { equipe: 'Équipe', cinema: 'Cinéma', series: 'Séries', decouverte: 'Découverte', cherie: 'Chérie' };
const casing = (w, first) => {
  const letters = w.replace(/[^A-Za-zÀ-ÿ]/g, '');
  if (!letters) return w;
  const fx = /^([dl]')?([a-z]+)$/i.exec(w), fw = fx && FIX[fx[2].toLowerCase()];
  if (fw) return (fx[1] ? fx[1].charAt(0).toUpperCase() + "'" : '') + fw;
  if (ACRO.test(w.replace(/[^A-Za-z0-9]/g, ''))) return w.toUpperCase();
  if (/\d/.test(w)) return w.replace(/'S$/, "'s");
  const up = letters === letters.toUpperCase(), low = letters === letters.toLowerCase();
  if (!up && !low) return w;
  if (ACRO.test(letters)) return w.toUpperCase();
  if (!first && (SMALL.test(letters) || /^[dl]'/i.test(w))) return w.toLowerCase();
  if (up && letters.length <= 2) return w;
  return w.charAt(0).toUpperCase() + w.slice(1).toLowerCase();
};
// Nom de catégorie présenté de la même façon partout : sans mentions entre parenthèses ou crochets, séparateurs du serveur ( | , - ) remplacés par une virgule,
// partie en alphabet non latin retirée quand une version latine existe (« Ramadan 2026 | رمضان 2026 » → « Ramadan 2026 »), majuscules homogènes,
// pays en préfixe (|DE| , AR| ) écrit « DE · » (rien pour la France) pour ne pas mélanger les pays.
const cleanCat = (n) => {
  const raw = String(n || '');
  let v = ccMem.get(raw);
  if (v !== undefined) return v;
  const c = ccOf(raw.replace(/\s*[(\[][^)\]]*[)\]]?/g, ' '));
  let segs = c.rest.replace(/\|[A-Za-z]{2,4}\|/g, ' | ').split(/\s*\|\s*|\s+[-–]\s+/).map((x) => x.replace(/^[\s:.\-–]+|[\s:.\-–]+$/g, '').replace(/\s{2,}/g, ' ')).filter(Boolean);
  if (segs.some((x) => LATIN.test(x))) segs = segs.filter((x) => LATIN.test(x) || !OTHER.test(x));
  segs = segs.map((x) => { const p = x.split('-'); return p.length > 2 && p.every((q) => /^[A-ZÀ-Ý]/.test(q)) ? p.join(', ') : x; });
  v = segs.join(', ').replace(/[^\s\-\/&.+,·]+/g, (w, i, str) => casing(w, i === 0 || /[,·]\s*$/.test(str.slice(0, i))));
  v = v || raw.trim() || 'Autres';
  if (c.cc && c.cc !== 'FR' && segs.length) v = c.cc + ' · ' + v;
  ccMem.set(raw, v);
  return v;
};
// Un film en plusieurs versions apparaît dans la catégorie de chacune de ses versions (`cats`).
const bcMem = new WeakMap(); // catalogue (liste) -> catégories : calculé une seule fois par catalogue (50 000 titres parcourus à chaque ouverture d'onglet sinon)
const byCat = (list) => { let r = bcMem.get(list); if (!r) bcMem.set(list, (r = byCat0(list))); return r.slice(); };
const byCat0 = (list) => { const m = new Map(); list.forEach((i) => { (i.cats || [i.catName]).forEach((cn, n, all) => { const k = cleanCat(cn); if (all.slice(0, n).some((p) => cleanCat(p) === k)) return; if (!m.has(k)) m.set(k, []); m.get(k).push(i); }); }); return [...m]; };
const prog = () => kv.get('prog', {});
// « J'aime » : films et séries mis de côté, affichés dans la rangée « Mes favoris » (stockage local, comme la reprise de lecture).
const likes = () => kv.get('likes', {});
const likeKey = (it) => (it.type === 'series' ? 'series' : 'movie') + it.id;
const isLiked = (it) => !!likes()[likeKey(it)];
const HEART = '<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><path d="M12 20.8l-1.2-1.1C6 15.4 3 12.7 3 9.3 3 6.6 5.1 4.5 7.8 4.5c1.5 0 3 .7 4.2 2 1.2-1.3 2.7-2 4.2-2C18.9 4.5 21 6.6 21 9.3c0 3.4-3 6.1-7.8 10.4L12 20.8z"/></svg>';
function likeButton(it) {
  const b = h(`<button data-f class="btn like" aria-pressed="false">${HEART}</button>`);
  const draw = () => { const on = isLiked(it); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); b.setAttribute('aria-label', on ? 'Retirer de mes favoris' : 'Ajouter à mes favoris'); };
  draw();
  b.onclick = () => {
    const m = likes(), k = likeKey(it);
    if (m[k]) { delete m[k]; toast('Retiré de tes favoris'); } else { m[k] = { at: Date.now(), item: strip(it) }; toast('Ajouté à tes favoris'); }
    kv.set('likes', m); draw();
    Object.keys(panes).forEach((n) => { const el = panes[n].el; if (el && el._pin) el._pin(); });
  };
  return b;
}
// Version à jour de l'élément dans le catalogue (les copies mémorisées peuvent dater).
// Table de correspondance construite seulement pour le type demandé (jamais les 70 000 éléments d'un coup au premier affichage).
let lk = null;
const LIST = { live: 'live', movie: 'movies', series: 'series' };
const fresh = (it) => {
  const t = LIST[it.type];
  if (!t || !cat) return it;
  if (!lk || lk.cat !== cat) lk = { cat, m: {} };
  let m = lk.m[t];
  if (!m) { m = lk.m[t] = new Map(); cat[t].forEach((x) => { m.set(x.type + x.id, x); if (x.vars) x.vars.forEach((v) => m.set(x.type + v.id, x)); }); }
  return m.get(it.type + it.id) || it;
};
let toastT = 0;
function toast(msg) {
  let t = $('.toast');
  if (!t) { t = h('<div class="toast"></div>'); app.appendChild(t); }
  t.textContent = msg;
  t.classList.add('on');
  clearTimeout(toastT);
  toastT = setTimeout(() => t.classList.remove('on'), 1800);
}
// Retire un titre de « Poursuivre la lecture » : la position mémorisée est effacée, les rangées se mettent à jour, le focus reste à la même place.
function removeProg(it, c, refocus) {
  const p = prog(), k = progKey(it);
  if (!p[k]) return;
  const i = c && c.parentElement ? Array.prototype.indexOf.call(c.parentElement.children, c) : -1;
  const wasFocused = refocus || (!!c && current() === c);
  const pane = c && c.closest ? c.closest('.pane') : null;
  delete p[k];
  kv.set('prog', p);
  Object.keys(panes).forEach((n) => { const el = panes[n].el; if (el && el._pin) el._pin(); });
  toast('Retiré de « Poursuivre la lecture »');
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
  focus((left && left.length ? left[Math.min(i, left.length - 1)] : null) || pane.querySelector('.card') || pane.querySelector('[data-f]'));
}
// Menu d'une affiche de « Poursuivre la lecture » (clic droit, appui long, touche Menu / Info) : retirer de la liste.
function resumeMenu(c) {
  const it = c._item;
  const m = h(`<div class="modal pickopt pop"><div class="cp-in"><div class="cp-head"><h2>${esc(titleOf2(it))}</h2><button data-f class="btn d-close" aria-label="Fermer">✕</button></div><div class="cp-list scroll-y"></div></div></div>`);
  const list = $('.cp-list', m), last = c;
  m._close = () => { m.remove(); if (last.isConnected) focus(last); };
  const add = (label, sub, fn) => { const b = h(`<button data-f class="opt"><span>${label}<small>${sub}</small></span></button>`); b.onclick = fn; list.appendChild(b); return b; };
  const recent = c._resume === 'recent';
  const first = recent
    ? add('Retirer de « Regardées récemment »', 'Cette chaîne seulement', () => { m.remove(); removeRecent(it, c, true); })
    : add('Retirer de « Poursuivre la lecture »', 'Efface la position de lecture', () => { m.remove(); removeProg(it, c, true); });
  if (recent) add('Tout effacer', 'Vide la rangée « Regardées récemment »', () => { m.remove(); removeRecent(it, c, true, true); });
  app.appendChild(m);
  $('.d-close', m).onclick = m._close;
  outsideClose(m);
  focus(first);
}
const progKey = (it) => (it.type === 'series' ? 'series' : 'movie') + it.id;
const progPct = (it) => { const p = prog()[progKey(it)]; return p && p.d ? Math.min(100, Math.round((p.t / p.d) * 100)) : 0; };
const progSub = (it) => { const p = it.type === 'series' ? prog()['series' + it.id] : null; return p && p.ep && p.ep.season != null ? 'S' + p.ep.season + ' · E' + p.ep.num : ''; };
// Rangées épinglées en tête d'un onglet : Poursuivre la lecture (absente pendant une recherche ou une catégorie).
function pinRows(t) {
  if (catSel[t] || (t === 'live' && liveGroup)) return [];
  const types = t === 'movies' ? ['movie'] : t === 'series' ? ['series'] : t === 'live' ? ['live'] : ['movie', 'series'];
  const rows = [];
  const resume = t === 'live' ? [] : Object.values(prog()).filter((p) => p.item && types.includes(p.item.type)).sort((a, b) => b.at - a.at).slice(0, 20).map((p) => fresh(p.item));
  if (resume.length) rows.push({ id: 'resume', title: 'Poursuivre la lecture', items: resume, resume: true });
  const liked = t === 'live' ? [] : Object.values(likes()).filter((p) => p.item && types.includes(p.item.type)).sort((a, b) => b.at - a.at).slice(0, 40).map((p) => fresh(p.item));
  if (liked.length) rows.push({ id: 'liked', title: 'Mes favoris', items: liked });
  if (t === 'live') { const rec = liveRecent(); if (rec.length) rows.push({ id: 'recent', title: 'Regardées récemment', items: rec, wide: true, resume: 'recent' }); }
  return rows;
}
const catSel = { movies: null, series: null, live: null };
// Direct : groupes de chaînes (Sport, Cinéma…) reconnus d'après le nom de la catégorie ou de la chaîne, pour tout retrouver en un geste.
const LIVE_GROUPS = [
  ['Sport', /sport|foot|bein|dazn|nba|nfl|ufc|\bf1\b|rugby|tennis|golf|moto|racing|ligue|liga|calcio|champions|\bol\b|\bpsg\b|equipe|\bl'?equipe\b/i],
  ['Cinéma', /cin[eé]|film|movie|\bocs\b|paramount|action|thriller|polar/i],
  ['Séries', /s[eé]rie|series|\bsyfy\b|\bnetflix\b/i],
  ['Actualités', /\binfos?\b|news|actu|bfm|cnews|\blci\b|franceinfo|euronews|i24|cnn|\bbbc\b/i],
  ['Enfants', /enfant|kid|jeunesse|disney|nick|cartoon|junior|gulli|tiji|boomerang|baby/i],
  ['Musique', /music|musique|mtv|clip|\bnrj\b|trace|radio|mezzo/i],
  ['Documentaires', /docu|discovery|nat ?geo|histoire|plan[eè]te|science|voyage|animaux|\bcstar\b|ushuaia/i],
];
let liveGroup = null;
let lg = null;
function liveGroups() {
  if (lg && lg.cat === cat) return lg.list;
  const list = [];
  LIVE_GROUPS.forEach(([name, re]) => {
    const byCatName = new Map();
    cat.live.forEach((x) => { if (typeof re === 'function' ? re(x) : (re.test(x.catName || '') || re.test(x.name || ''))) { const k = cleanCat(x.catName); if (!byCatName.has(k)) byCatName.set(k, []); byCatName.get(k).push(x); } });
    const n = [...byCatName.values()].reduce((a, v) => a + v.length, 0);
    if (n) list.push({ name, n, cats: [...byCatName] });
  });
  lg = { cat, list };
  return list;
}
// Direct, onglet « Tout » : une seule liste de chaînes, sans catégories, dans l'ordre de la télécommande (TF1, France 2, France 3, Canal+…),
// puis toutes les autres dans l'ordre du serveur.
const PRIO = ['tf1', 'france 2', 'france 3', 'canal+', 'france 5', 'm6', 'arte', 'c8', 'w9', 'tmc', 'tfx', 'nrj 12', 'lcp', 'france 4', 'bfm tv', 'cnews', 'cstar', 'gulli', 'tf1 series films', 'l equipe', '6ter', 'rmc story', 'rmc decouverte', 'cherie 25', 'lci', 'franceinfo'];
const CTRY = /^\s*[\[(]?(?:fr|fra|france|be|ch|ca)[\])]?\s*[|:\-–]+\s*/i;
// Pays en préfixe du nom (« |DE| Sky », « [AR] beIN », « UK: Sky Sports ») : mis à part pour ne pas encombrer titres et légendes.
const CC_RE = /^\s*[\[(|]\s*([a-z]{2,3})\s*[\])|]\s*[-–:]?\s*|^\s*(fr|de|uk|us|es|it|pt|nl|be|ch|ca|ar|tr|pl|ro|ru|gr|se|no|dk|fi|ma|dz|tn|al|at|ie)\s*[:|\-–]+\s+/i;
const ccOf = (n) => { const m = CC_RE.exec(String(n || '')); return m ? { cc: (m[1] || m[2]).toUpperCase(), rest: String(n).slice(m[0].length) } : { cc: '', rest: String(n || '') }; };
// Nom de chaîne sans étiquette de pays ou de bouquet en préfixe (« |DE| Sky », « |mls us| MLS Pass », « FR | Canal+ »).
const TAG = /^\s*(?:[|\[(][^|\])]{1,24}[|\])]|(?:fr|fra|de|uk|us|es|it|pt|nl|be|ch|ca|ar|tr|pl|ro|ru|gr|se|no|dk|fi|ma|dz|tn|al|at|ie|ex)\s*[|:\-–]+)\s*[-–:]?\s*/i;
const chBase = (name) => { let r = String(name || ''); for (let i = 0; i < 2; i++) { const t = r.replace(TAG, ''); if (!t.trim()) break; r = t; } return r.replace(/^[\s|\-–:]+|[\s|]+$/g, '') || String(name || ''); };
// Nom complet d'une chaîne dans une rangée de marque : sans étiquette de pays, sans parenthèses, majuscules propres, marques connues écrites comme il faut (beIN SPORTS 1).
const capLive = (it, label) => {
  const w = baseName(chBase(it.name)).replace(/\s*[(\[][^)\]]*[)\]]?/g, ' ').trim().split(/\s+/).filter(Boolean).map((x, i) => casing(x, i === 0));
  Object.keys(BRANDS).forEach((k) => {
    if (norm(w[0] || '') !== k && norm(w[0] || '').indexOf(k) !== 0) return;
    BRANDS[k].split(' ').forEach((b, i) => { if (w[i] && norm(w[i]) === norm(b)) w[i] = b; });
  });
  let cap = w.join(' ').replace(/(\d)(fhd|uhd|hd|sd|4k)/i, '$1 $2').replace(/\s+\+$/, '') || it.name;
  // Rangée d'une marque : le nom de la chaîne commence toujours par la marque (« Match 1 » sous Ligue 1+ → « Ligue 1+ Match 1 »).
  if (label) {
    if (norm(cap).indexOf(norm(label)) < 0) cap = label + ' ' + cap;
    const c = ccOf(it.name).cc;
    if (c && c !== 'FR') cap += ' · ' + c; // version d'un autre pays : seul moyen de la distinguer
  }
  return cap;
};
const chName = (x) => String(x.name || '').replace(CTRY, '');
let lf = null;
function liveFlat() {
  if (lf && lf.cat === cat) return lf.list;
  const rank = (x) => { const n = norm(chName(x)); const i = PRIO.indexOf(n); return i >= 0 ? i : /^france 3 /.test(n) ? 2.5 : 1e6; };
  const list = cat.live.map((x, i) => ({ x, i, r: rank(x) })).sort((a, b) => a.r - b.r || a.i - b.i).map((e) => e.x);
  lf = { cat, list };
  return list;
}
// Un groupe (Sport, Cinéma…) : une rangée par chaîne (Canal+, beIN SPORTS, DAZN…) au lieu des catégories du serveur.
const BRANDS = { 'canal+': 'Canal+', bein: 'beIN SPORTS', dazn: 'DAZN', ocs: 'OCS', eurosport: 'Eurosport' };
const sentence = (v) => (v === v.toUpperCase() ? v.charAt(0) + v.slice(1).toLowerCase() : v);
// Marques du sport, dans l'ordre voulu, toujours en haut : reconnues au nom de la chaîne (sinon à sa catégorie), tous pays confondus (chaînes françaises d'abord).
const SPORT_BRANDS = [['beIN SPORTS', /bein/i], ['Canal+ Sport', /canal\s*\+?\s*sport/i], ['Canal+ Foot', /canal\s*\+?\s*foot/i], ['Ligue 1+', /ligue\s*1\s*\+?/i], ['NBA', /\bnba\b/i], ['RMC Sport', /rmc\s*sport/i]];
// Faux « chaînes » du serveur qui servent d'intertitre (« ▼|bein|-bein.sports-fr-ar|bein|▼ », « ##### SPORT ##### ») : jamais montrées dans les rangées (restent trouvables par la recherche).
const isSep = (n) => /[▼▲▽△◆◇■□═━─★☆►◄]|[#=~_*\-–—]{3,}|^\s*[|\[(][^|\])]{1,24}[|\])]\s*[-–]\s*\S+\s*[|\[(][^|\])]{1,24}[|\])]\s*$/.test(String(n || ''));
// Une chaîne par nom affiché dans une rangée : les doublons (même chaîne servie deux fois) sont écartés, la première version (française d'abord) est gardée.
const uniqRows = (items, key) => { const k = new Set(); return items.filter((x) => { const n = norm(key(x)).replace(/ /g, ''); if (k.has(n)) return false; k.add(n); return true; }); }; // « MY Sports 1 » et « Mysports 1 » : la même chaîne
function brandRows(g) {
  const seen = new Set(), by = new Map(), top = SPORT_BRANDS.map(() => []);
  g.cats.forEach(([, v]) => v.forEach((x) => {
    if (seen.has(x) || isSep(x.name)) return; seen.add(x);
    let b = SPORT_BRANDS.findIndex(([, re]) => re.test(x.name || ''));
    if (b < 0) b = SPORT_BRANDS.findIndex(([, re]) => re.test(x.catName || ''));
    if (b >= 0) { top[b].push(x); return; }
    const w = norm(chBase(x.name).replace(CTRY, '')).split(' ').filter(Boolean);
    const k = w.length > 1 && w[0].length <= 2 ? w[0] + w[1] : (w[0] || '?'); // « my sports » et « mysports » : la même marque
    if (!by.has(k)) by.set(k, []);
    by.get(k).push(x);
  }));
  const multi = [], single = [];
  by.forEach((arr0, key) => {
    let arr = uniqRows(arr0, (x) => capLive(x, ''));
    if (arr.length < 2) { single.push(arr[0]); return; }
    const nm = (x) => chBase(x.name).replace(CTRY, '');
    arr.sort((a, b) => nm(a).localeCompare(nm(b), 'fr', { numeric: true }));
    const words = (x) => nm(x).trim().split(/\s+/);
    let pre = words(arr[0]);
    arr.forEach((x) => { const w = words(x); let i = 0; while (i < pre.length && i < w.length && norm(pre[i]) === norm(w[i])) i++; pre = pre.slice(0, i); });
    let t = pre.join(' ') || words(arr[0])[0];
    // Écritures différentes de la même marque (« MY Sports », « Mysports ») : on garde la plus courante.
    const compact = (z) => norm(z).replace(/ /g, '');
    if (compact(t).indexOf(key) !== 0) {
      const cnt = new Map();
      arr.forEach((x) => { const w = words(x); let d = w[0]; if (w.length > 1 && compact(d).length < key.length) d += ' ' + w[1]; const k2 = norm(d), e = cnt.get(k2) || { d, n: 0 }; e.n++; cnt.set(k2, e); });
      t = Array.from(cnt.values()).sort((a, b) => b.n - a.n)[0].d;
    }
    const title = BRANDS[key] && norm(t).indexOf(key) === 0 ? BRANDS[key] : t.split(/\s+/).map((w, i) => casing(w, i === 0)).join(' ');
    // Chaînes françaises (ou sans pays) d'abord, puis les plus fournies.
    const fr = arr.filter((x) => { const c = ccOf(x.name).cc; return c === 'FR' || c === ''; }).length * 2 >= arr.length;
    multi.push({ title, items: arr, label: '', rank: fr ? 0 : 1 });
  });
  multi.sort((a, b) => a.rank - b.rank || b.items.length - a.items.length || a.title.localeCompare(b.title, 'fr'));
  if (single.length) multi.push({ title: multi.length ? 'Autres chaînes' : 'Chaînes', items: single, label: '', rank: 2 });
  const head = [];
  top.forEach((items, i) => {
    if (!items.length) return;
    const label = SPORT_BRANDS[i][0], isFr = (x) => { const c = ccOf(x.name).cc; return c === 'FR' || c === ''; };
    const cap = new Map(items.map((x) => [x, capLive(x, label)]));
    items.sort((a, b) => isFr(b) - isFr(a) || cap.get(a).localeCompare(cap.get(b), 'fr', { numeric: true }));
    head.push({ title: label, items: uniqRows(items, (x) => cap.get(x)), label });
  });
  return head.concat(multi);
}
// Recherche par programme : on charge « en ce moment » des chaînes les plus probables (récentes, nationales, groupes), par petites vagues,
// et les titres qui correspondent s'ajoutent sous les chaînes au fur et à mesure.
let lbi = null;
const liveById = () => (lbi && lbi.cat === cat ? lbi.m : (lbi = { cat, m: new Map(cat.live.map((x) => [x.id, x])) }).m);
let lcd = null;
function liveCand() {
  const out = [], seen = new Set();
  const push = (x) => { if (x && !seen.has(x)) { seen.add(x); out.push(x); } };
  liveRecent().forEach(push);
  if (!lcd || lcd.cat !== cat) {
    const l = [];
    liveFlat().slice(0, 60).forEach((x) => l.push(x));
    liveGroups().forEach((g) => g.cats.forEach(([, v]) => v.forEach((x) => l.push(x))));
    liveFlat().slice(0, 400).forEach((x) => l.push(x));
    lcd = { cat, list: l };
  }
  lcd.list.forEach(push);
  return out.slice(0, 220);
}
function progHits(q, any) {
  const n = ' ' + norm(q), byId = liveById(), out = [];
  epgMem.forEach((e, id) => {
    const it = byId.get(id);
    if (it && e.v && e.v.title && (' ' + norm(e.v.title)).indexOf(n) >= 0 && (any || !catSel.live || cleanCat(it.catName) === catSel.live)) out.push(it);
  });
  return out;
}
let scanId = 0, scanning = false;
function startScan(q, refresh, any, alive) {
  const id = ++scanId;
  scanning = false;
  if (q.length < 3) return;
  const list = liveCand().filter((x) => { const e = epgMem.get(x.id); return !(e && Date.now() - e.at < 600000); });
  if (!list.length) return;
  scanning = true;
  let i = 0, done = 0, last = progHits(q, any).length;
  const worker = async () => {
    while (id === scanId && i < list.length && (!alive || alive())) {
      await epgNow(list[i++]);
      done++;
      if (id !== scanId) return;
      if (done % 8 === 0) { const c = progHits(q, any).length; if (c !== last) { last = c; refresh(); } }
    }
  };
  Promise.all([worker(), worker()]).then(() => { if (id === scanId) { scanning = false; refresh(); } });
  return id;
}
// Onglet Recherche : aux résultats s'ajoutent les chaînes dont le programme en cours porte ce nom (match, émission…).
// Économe : seulement dès 3 lettres, après une pause de frappe, sur les chaînes probables (220 au plus, 2 requêtes à la fois, résultats gardés 10 min),
// et arrêtée dès que la requête change ou que la page est quittée.
function progSearch(isAlive, onMore) {
  let timer = 0, busy = false;
  return {
    busy: () => busy,
    hits: (q, have) => { if (q.length < 3 || !cat.live.length) return []; const h0 = new Set(have); return progHits(q, true).filter((x) => !h0.has(x)).slice(0, 60); },
    start(q) {
      clearTimeout(timer); scanId++; scanning = false; busy = false;
      if (q.length < 3 || !cat.live.length) return;
      busy = true;
      timer = setTimeout(() => {
        if (!isAlive(q)) { busy = false; return; }
        const id = startScan(q, () => { busy = scanning; if (isAlive(q)) onMore(); }, true, () => isAlive(q));
        if (!id) { busy = false; onMore(); }
      }, 600);
    },
  };
}
// Dernières chaînes regardées.
const liveRecent = () => kv.get('liveRecent', []).map((x) => fresh(x)).filter((x, i, a) => a.indexOf(x) === i);
function pushRecent(it) {
  const slim = (x) => ({ type: 'live', id: x.id, name: x.name, icon: x.icon, cat: x.cat, catName: x.catName });
  const l = kv.get('liveRecent', []).filter((x) => fresh(x).id !== it.id);
  l.unshift(slim(it));
  kv.set('liveRecent', l.slice(0, 16));
  const pn = panes.live; if (pn && pn.el && pn.el._pin) pn.el._pin();
}
function buildRows(t) {
  const rows = [];
  if (catSel[t]) {
    // Une seule catégorie : toutes ses entrées, en rangées successives.
    const found = byCat(cat[t]).find(([k]) => k === catSel[t]);
    const items = found ? found[1].slice(0, 360) : [];
    for (let i = 0; i < items.length; i += 12) rows.push({ title: i ? '' : catSel[t], items: items.slice(i, i + 12), wide: t === 'live' });
    return rows;
  }
  const add = (title, items, wide, max) => items.length && rows.push({ title, items: items.slice(0, max || 40), wide });
  if (t === 'live' && liveGroup) {
    // Un groupe (ex. Sport) : une rangée par chaîne (Canal+, beIN SPORTS…), sans les catégories du serveur.
    const g = liveGroups().find((x) => x.name === liveGroup);
    (g ? brandRows(g) : []).forEach((r) => { if (r.items.length) rows.push({ title: r.title, items: r.items.slice(0, 400), wide: true, label: r.label }); });
    return rows;
  }
  if (t === 'home') {
    add('Films récemment ajoutés', top(cat.movies, 40, byAdded));
    add('Séries à suivre', top(cat.series, 40, byAdded));
    add('Mieux notés', top([...cat.movies, ...cat.series], 40, byRating));
    byCat(cat.movies).slice(0, 4).forEach(([k, v]) => add(k, v));
    byCat(cat.series).slice(0, 3).forEach(([k, v]) => add('Séries · ' + k, v));
  } else if (t === 'live') {
    // Tout : une seule liste de chaînes (sans catégories), servie par tranches au fil du défilement.
    const l = liveFlat(), head = pinRows(t).length ? 'Toutes les chaînes' : '';
    for (let i = 0; i < l.length; i += 24) rows.push({ title: i ? '' : head, items: l.slice(i, i + 24), wide: true, grid: true });
  }
  else byCat(cat[t]).forEach(([k, v]) => add(k, v));
  return rows;
}
// Les affiches d'une rangée sont créées par petits lots (jamais 40 d'un coup) : pas de blocage à l'ouverture d'un onglet.
const jobs = []; let jobT = 0;
const later = (fn) => { jobs.push(fn); if (!jobT) jobT = setTimeout(function run() { const j = jobs.shift(); if (j) j(); jobT = jobs.length ? setTimeout(run, 24) : 0; }, 24); };
function rowEl(r) {
  const el = h(`<section class="row${r.id ? ' pinned ' + r.id : ''}${r.grid ? ' grid' : ''}"><h2>${esc(r.title)}</h2><div class="row-scroll"></div></section>`);
  const sc = $('.row-scroll', el);
  if (!r.grid) rowHints(sc, el);
  const add = (from) => { const f = document.createDocumentFragment(); for (let i = from; i < from + 12 && i < r.items.length; i++) f.appendChild(cardEl(r.items[i], r.wide, r.resume, r.label)); sc.appendChild(f); };
  add(0);
  for (let i = 12; i < r.items.length; i += 12) later(() => add(i));
  return el;
}
// Films et séries : seule la première lettre en majuscule (nice) ; les chaînes gardent leur nom (TF1, BFM TV…).
const titleOf2 = (it) => it._t || (it._t = it.type === 'live' ? cleanTitle(it.name).title || it.name : nice(cleanTitle(it.name).title || it.name));
function cardEl(it, wide, resume, label) {
  const c = document.createElement('div');
  c.setAttribute('data-f', '');
  c.className = wide ? 'card wide' : 'card';
  const art = document.createElement('div');
  art.className = 'art';
  const hue = it.hue != null ? it.hue : hash(it.name) % 360;
  art.style.backgroundImage = `linear-gradient(145deg, hsl(${hue}, 45%, 28%), hsl(${(hue + 40) % 360}, 55%, 14%))`;
  const cap = document.createElement('div');
  cap.className = 'cap';
  cap.textContent = label != null ? capLive(it, label) : titleOf2(it);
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
  whenVisible(c, () => loadArt(art, it));
  return c;
}
// Un seul écouteur par conteneur (au lieu de deux par affiche).
function wireCards(el) {
  el.addEventListener('click', (e) => {
    const c = e.target.closest ? e.target.closest('.card') : null;
    if (!c || !c._item) return;
    if (e.target.closest('.rm')) { if (c._resume === 'recent') removeRecent(c._item, c); else removeProg(c._item, c); return; }
    if (c._fv && Date.now() - c._fv < 800) return; // appui long déjà traité
    open(c._item);
  });
  // Clic droit (PC) ou appui long (téléphone) sur une affiche de « Poursuivre la lecture » : menu pour la retirer.
  el.addEventListener('contextmenu', (e) => {
    const c = e.target.closest ? e.target.closest('.card') : null;
    if (!c || !c._item || !c._resume) return;
    e.preventDefault();
    c._fv = Date.now();
    resumeMenu(c);
  });
  el.addEventListener('focusitem', (e) => { const c = e.target; if (c && c._item) hover(c, c._item); });
}
// Miniatures chargées seulement quand la carte approche de l'écran (marge : un écran en hauteur, deux en largeur).
// (La marge ne s'applique pas à l'intérieur d'une rangée qui défile : on précharge donc aussi les 8 affiches suivantes.)
const fire = (c) => { const f = c._load; if (f) { c._load = null; seen.unobserve(c); f(); } };
const seen = window.IntersectionObserver && new IntersectionObserver((entries) => entries.forEach((e) => {
  if (!e.isIntersecting) return;
  fire(e.target);
  let n = e.target.nextElementSibling;
  for (let k = 0; k < 8 && n; k++, n = n.nextElementSibling) fire(n);
}), { rootMargin: '300px 900px' });
function whenVisible(el, load) { if (!seen) return load(); el._load = load; seen.observe(el); }

// File de chargement des images : 6 à la fois, décodées avant affichage (pas de saccade), abandon au bout de 15 s.
const imgQ = []; let imgActive = 0; const imgBad = new Set(), imgOk = new Set();
function getImage(src, ok, fail, first) {
  if (imgBad.has(src)) { if (fail) fail(); return; }
  const job = { src, ok, fail };
  if (first) imgQ.unshift(job); else imgQ.push(job);
  pumpImages();
}
function pumpImages() {
  while (imgActive < 6 && imgQ.length) {
    const j = imgQ.shift();
    imgActive++;
    const i = new Image();
    let over = false;
    const end = (good) => {
      if (over) return; over = true; clearTimeout(t); imgActive--;
      if (good) { imgOk.add(j.src); j.ok(j.src); } else { imgBad.add(j.src); if (j.fail) j.fail(); }
      pumpImages();
    };
    const t = setTimeout(() => { i.onload = i.onerror = null; i.src = ''; end(false); }, 15000);
    i.onload = () => { if (i.decode) i.decode().then(() => end(true), () => end(true)); else end(true); };
    i.onerror = () => end(false);
    i.src = j.src;
  }
}
// L'affiche apparaît en fondu par-dessus le dégradé de couleur.
function setPic(art, src) {
  let p = art.querySelector('.pic');
  if (!p) { p = document.createElement('div'); p.className = 'pic'; art.insertBefore(p, art.firstChild); }
  p.style.backgroundImage = `url("${src.replace(/"/g, '%22')}")`;
  if (!p.classList.contains('on')) requestAnimationFrame(() => p.classList.add('on'));
}
// Sans image du serveur (ou image cassée), on prend l'affiche TMDB si une clé est disponible.
// Programme en cours d'une chaîne : titre sous le nom, et affiche du film ou de la série si elle est trouvée.
const epgMem = new Map(); let epgBusy = 0; const epgWait = []; const epgLive = new Map();
function epgNow(it) {
  const hit = epgMem.get(it.id);
  if (hit && Date.now() - hit.at < 600000) return Promise.resolve(hit.v);
  if (epgLive.has(it.id)) return epgLive.get(it.id); // déjà demandé (écran de chargement, puis préparation d'arrière-plan) : jamais deux appels pour la même chaîne
  const p = new Promise((resolve) => {
    const go = async () => {
      epgBusy++;
      const v = await api.shortEpg(acct, it.id);
      epgMem.set(it.id, { v, at: Date.now() });
      epgBusy--; resolve(v);
      const n = epgWait.shift(); if (n) n();
    };
    if (epgBusy < 2) go(); else epgWait.push(go);
  });
  epgLive.set(it.id, p); p.then(() => epgLive.delete(it.id));
  return p;
}
const hm = (ts) => new Date(ts * 1000).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
async function liveNow(c, it) {
  const e = await epgNow(it);
  if (!e || !c.isConnected) return;
  const now = document.createElement('div');
  now.className = 'cap now';
  now.textContent = '▶ ' + e.title;
  (c._txt || c).appendChild(now);
  // Horaires et avancement du programme en cours.
  if (e.start && e.end && e.end > e.start) {
    const when = document.createElement('div');
    when.className = 'cap when';
    when.textContent = hm(e.start) + ' – ' + hm(e.end);
    (c._txt || c).appendChild(when);
    const pct = Math.max(2, Math.min(100, Math.round(((Date.now() / 1000 - e.start) / (e.end - e.start)) * 100)));
    const b = document.createElement('div'); b.className = 'pbar';
    const i = document.createElement('i'); i.style.width = pct + '%'; b.appendChild(i);
    c._art.appendChild(b);
  }
  // Vignette du programme (visuel large TMDB, sinon affiche) ; le logo de la chaîne passe en pastille.
  const p = await programArt(e.title);
  const src = p && (p.backdrop || p.poster);
  if (src && c.isConnected) getImage(src, (u) => {
    const art = c._art; art._prog = true;
    art.classList.add(p.backdrop ? 'prog' : 'poster');
    setPic(art, u);
    if (it.icon && !art.querySelector('.clogo')) { const l = document.createElement('div'); l.className = 'clogo'; art.appendChild(l); getImage(it.icon, (lu) => { l.style.backgroundImage = `url("${lu.replace(/"/g, '%22')}")`; }, () => l.remove()); }
  });
}
// Titre d'épisode lisible : sans le nom de la série, les étiquettes de qualité ni « S01E01 » (« Série (MULTI) FHD - S01E02 - Le départ » → « Le départ »).
const TAGS_A = /[\[(](4K|UHD|HD|FHD|MULTI|VOSTFR|VF|VO|FR|HEVC|H265|SD)[\])]/gi, TAGS_B = /\b(4K|UHD|FHD|HEVC|H\.?265|MULTI|VOSTFR|TRUEFRENCH|1080p|720p)\b/gi;
const untag = (x) => String(x || '').replace(TAGS_A, ' ').replace(TAGS_B, ' ').replace(/\s+/g, ' ').trim();
function epName(title, series, num) {
  let t = untag(title);
  for (const sn of [untag(series), cleanTitle(series).title]) {
    if (sn && t.toLowerCase().startsWith(sn.toLowerCase())) { t = t.slice(sn.length); break; }
  }
  const sep = /^[\s\-–—:|·.]+/;
  t = t.replace(sep, '').replace(/^S\d+\s*E\d+\s*/i, '').replace(sep, '').trim();
  return t || 'Épisode ' + num;
}
function loadArt(art, it) {
  if (it.type === 'live' && art.parentNode) { const c = art.parentNode; if (!c._now) { c._now = true; liveNow(c, it); } }
  const fallback = async () => { const e = await enrich(it); if (e && e.poster) { it.tmdbPoster = e.poster; getImage(e.poster, (src) => setPic(art, src)); } };
  const src = it.tmdbPoster || it.poster || it.icon;
  if (src) getImage(src, (u) => { if (!art._prog) setPic(art, u); }, fallback); else fallback();
}
const hash = (s) => { let x = 0; for (let i = 0; i < s.length; i++) x = (x * 31 + s.charCodeAt(i)) | 0; return Math.abs(x); };

// Informations d'un titre : TMDB d'abord, complétées par la fiche du serveur (visuel large, synopsis, note) quand il manque quelque chose.
const piMem = new Map();
function providerInfo(it) {
  const k = it.type + it.id;
  if (piMem.has(k)) return piMem.get(k);
  const p = (async () => {
    // Fiche déjà reçue du serveur dans les 14 derniers jours : aucune requête.
    const ck = 'pi:' + ckey() + ':' + k;
    const old = await idbGet(ck);
    if (old && old.v && Date.now() - old.at < 14 * 864e5) return old.v;
    try {
      const i = it.type === 'series' ? (await api.seriesInfo(acct, it.id, true)).info : await api.vodInfo(acct, it.id, true);
      if (!i) throw new Error('indisponible'); // pas de mémorisation d'un échec : nouvel essai plus tard
      const bd = [].concat(i.backdrop_path || [])[0];
      const v = { backdrop: /^https?:\/\//i.test(bd || '') ? bd : null, poster: i.movie_image || i.cover, plot: i.plot || i.description, rating: +i.rating || 0, year: String(i.releasedate || i.releaseDate || '').slice(0, 4) };
      idbSet(ck, { v, at: Date.now() });
      return v;
    } catch { piMem.delete(k); return null; }
  })();
  piMem.set(k, p);
  return p;
}
async function fullInfo(it) {
  let e = await enrich(it);
  if (!(e && e.backdrop && e.plot)) {
    const pi = await providerInfo(it);
    if (pi) e = { ...(e || {}), backdrop: (e && e.backdrop) || pi.backdrop, poster: (e && e.poster) || pi.poster, plot: (e && e.plot) || pi.plot, rating: (e && e.rating) || pi.rating, year: (e && e.year) || pi.year };
  }
  return e;
}

// ---------- hero ----------
let heroT = 0, heroItem = null;
function heroEl() {
  const el = heroEl0();
  bindHeroSwipe(el);
  // Un clic sur le bandeau (image, titre, synopsis) ouvre directement la page du programme ; les boutons et les pastilles gardent leur rôle.
  el.addEventListener('click', (e) => {
    if (e.target.closest && e.target.closest('button,a,input,.catbar,.hero-dots,[data-f]')) return;
    if (el._fi) open(el._fi);
  });
  return el;
}
function heroEl0() {
  return h(`<section class="hero" id="hero"><div class="hero-bgs"></div><div class="hero-fade"></div><div class="hero-pic"></div>
    <div class="hero-txt"><div class="badge" id="hbadge"></div><h1 id="htitle"></h1><div class="meta" id="hmeta"></div><p id="hplot"></p>
    <div class="hero-actions"><button data-f class="btn primary" id="hplay">▶ Regarder</button></div></div><div class="hero-dots"></div></section>`);
}
// ---------- bannière tactile : glisser à gauche / à droite change le titre à la une ----------
function heroDots(hero) {
  const box = $('.hero-dots', hero); if (!box) return;
  const n = (hero._list || []).length;
  box.innerHTML = n > 1 ? Array.from({ length: n }, (_, i) => `<i${i === hero._i ? ' class="on"' : ''}></i>`).join('') : '';
}
function heroGo(hero, d) {
  const list = hero._list; if (!list || list.length < 2) return;
  hero._i = (hero._i + d + list.length) % list.length;
  const it = list[hero._i];
  // Balayage au doigt : l'ancienne image est retirée tout de suite, sinon elle reste visible sous la nouvelle pendant son chargement.
  const box = $('.hero-bgs', hero);
  if (box) { while (box.firstChild) box.removeChild(box.firstChild); box._css = null; }
  heroItem = it; updateHero(it, hero); heroDots(hero);
  fullInfo(it).then((e) => { if (e && hero._fi === it) { it.tmdb = e; it.tmdbPoster = it.tmdbPoster || e.poster; updateHero(it, hero); } });
}
function bindHeroSwipe(hero) {
  let x0 = 0, y0 = 0, dx = 0, mode = 0, t0 = 0;
  const parts = () => [$('.hero-bgs', hero), $('.hero-fade', hero), $('.hero-txt', hero)];
  const move = (v, a, tr) => parts().forEach((e) => { if (!e) return; e.style.transition = tr || 'none'; e.style.transform = v ? 'translateX(' + v + 'px)' : ''; e.style.opacity = a == null ? '' : a; });
  const snap = () => { move(0, 1, 'transform .25s ease-out, opacity .2s'); setTimeout(() => move(0, null), 300); };
  hero.addEventListener('touchstart', (e) => {
    mode = 0;
    if (e.touches.length !== 1 || !hero._list || hero._list.length < 2) return;
    x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; dx = 0; mode = 1; t0 = Date.now();
  }, { passive: true });
  hero.addEventListener('touchmove', (e) => {
    if (!mode) return;
    const t = e.touches[0], dy = t.clientY - y0; dx = t.clientX - x0;
    if (mode === 1) {
      if (Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy) * 1.2) mode = 2;
      else if (Math.abs(dy) > 10) { mode = 0; return; }
    }
    if (mode === 2) move(dx * 0.6, 1 - Math.min(0.5, Math.abs(dx) / 500));
  }, { passive: true });
  hero.addEventListener('touchcancel', () => { if (mode === 2) snap(); mode = 0; }, { passive: true });
  hero.addEventListener('touchend', () => {
    if (mode !== 2) { mode = 0; return; }
    mode = 0;
    if (Math.abs(dx) > 70 || (Date.now() - t0 < 300 && Math.abs(dx) > 30)) {
      const d = dx < 0 ? 1 : -1, w = innerWidth;
      move(-d * w * 0.5, 0, 'transform .16s ease-in, opacity .16s ease-in');
      setTimeout(() => {
        heroGo(hero, d);
        move(d * w * 0.35, 0);
        void hero.offsetWidth;
        move(0, 1, 'transform .34s cubic-bezier(.16,1,.3,1), opacity .26s ease-out');
        setTimeout(() => move(0, null), 420);
      }, 160);
    } else snap();
  }, { passive: true });
}
// Préchargement de la fiche : quand on s'attarde sur un titre (~0,7 s), sa fiche TMDB et sa liste d'épisodes sont demandées d'avance.
// Les appels au serveur IPTV passent par la file discrète (un à la fois, espacés, suspendus en cas d'erreur) ; au clic, on n'utilise
// que ce qui est déjà arrivé, sans jamais attendre un préchargement en cours.
const infoMem = new Map();
const infoKey = (it) => it.type + it.id;
function infoReady(it) { const h = infoMem.get(infoKey(it)); return h && h.v && Date.now() - h.at < 180000 ? h.v : null; }
function warmInfo(it) {
  if (!it || it.type === 'live') return;
  details(it).catch(() => {});
  const k = infoKey(it), old = infoMem.get(k);
  if (old && (old.busy || Date.now() - old.at < 180000)) return;
  const rec = { busy: true, at: Date.now(), v: null };
  infoMem.set(k, rec);
  (it.type === 'series' ? api.seriesInfo(acct, it.id, true) : api.vodInfo(acct, it.id, true))
    .then((v) => { rec.v = v || null; rec.at = Date.now(); }).catch(() => {}).then(() => { rec.busy = false; if (!rec.v) infoMem.delete(k); });
  if (infoMem.size > 40) infoMem.delete(infoMem.keys().next().value);
}
let warmT = 0;
function hover(c, it) {
  clearTimeout(heroT); clearTimeout(warmT);
  warmT = setTimeout(() => { if (heroItem === it && !$('.modal') && !playerOpen()) warmInfo(it); }, 700);
  heroT = setTimeout(async () => {
    heroItem = it; updateHero(it);
    const e = await fullInfo(it);
    // L'affiche de la carte ne change pas au survol : seule la bannière se met à jour.
    if (e && heroItem === it) { it.tmdbPoster = it.tmdbPoster || e.poster; it.tmdb = e; updateHero(it); }
  }, 250);
}
// Nouveau fond de bannière en fondu par-dessus l'ancien, puis l'ancien est retiré.
function setHeroBg(hero, css) {
  const box = $('.hero-bgs', hero);
  if (!box || box._css === css) return;
  box._css = css;
  const d = document.createElement('div');
  d.className = 'hero-bg';
  d.style.backgroundImage = css;
  box.appendChild(d);
  requestAnimationFrame(() => requestAnimationFrame(() => d.classList.add('img')));
  setTimeout(() => { while (box.firstChild && box.firstChild !== d) box.removeChild(box.firstChild); }, 700);
}
// Voile d'ambiance (téléphone) : couleur dominante de l'affiche, assombrie, qui teinte le haut de l'écran.
function tint(src) {
  const el = $('.amb'); if (!el) return;
  const small = String(src).replace(/\/t\/p\/(w\d+|original)\//, '/t/p/w92/');
  const im = new Image();
  im.crossOrigin = 'anonymous';
  im.onload = () => {
    try {
      const c = document.createElement('canvas'); c.width = c.height = 12;
      const g = c.getContext('2d'); g.drawImage(im, 0, 0, 12, 12);
      const d = g.getImageData(0, 0, 12, 12).data;
      let r = 0, gr = 0, b = 0, w = 0;
      for (let i = 0; i < d.length; i += 4) {
        const wt = 0.15 + (Math.max(d[i], d[i + 1], d[i + 2]) - Math.min(d[i], d[i + 1], d[i + 2])) / 255;
        r += d[i] * wt; gr += d[i + 1] * wt; b += d[i + 2] * wt; w += wt;
      }
      r /= w; gr /= w; b /= w;
      const k = Math.min(1, 0.42 * 255 / Math.max(r, gr, b, 1));
      el.style.setProperty('--amb', `rgb(${Math.round(r * k)},${Math.round(gr * k)},${Math.round(b * k)})`);
    } catch (e) { /* image protégée : on garde la teinte par défaut */ }
  };
  im.src = small;
}
function updateHero(it, root) {
  const hero = root || $('#hero'); if (!hero || !it) return;
  $('#hplay', hero).onclick = () => open(it);
  // Changement de titre à la une : le texte réapparaît en fondu au lieu de changer d'un coup.
  const tx = $('.hero-txt', hero), again = hero._fi === it;
  if (tx && hero._fi && !again) { tx.classList.remove('swap', 'soft'); void tx.offsetWidth; tx.classList.add('swap'); }
  hero._fi = it;
  const e = it.tmdb || {};
  // Visuel en haute définition (TMDB « original ») sauf en mode économie.
  const hd = (u) => (u && !st.lowPower ? u.replace('/t/p/w1280', '/t/p/original') : u);
  const bg = hd(e.backdrop) || it.backdrop;
  $('.hero-bgs', hero).classList.remove('soft');
  const pic = $('.hero-pic', hero);
  if (pic) pic.classList.remove('on');
  const phone = window.matchMedia && matchMedia('(max-width:640px)').matches, poster0 = it.tmdbPoster || e.poster || it.poster;
  if (phone && (poster0 || bg)) {
    // Carte portrait : l'affiche en haute définition, à défaut le visuel large.
    const url0 = poster0 ? (st.lowPower ? poster0 : poster0.replace(/\/t\/p\/w(342|500)/, '/t/p/w780')) : bg;
    getImage(url0, (src) => { if (hero._fi === it) { setHeroBg(hero, `url("${src.replace(/"/g, '%22')}")`); tint(src); } }, null, true);
  }
  else if (bg) {
    const show = (src) => { if (hero._fi === it) setHeroBg(hero, `url("${src.replace(/"/g, '%22')}")`); };
    // Chargement progressif : la version légère s'affiche tout de suite, la haute définition la remplace en fondu dès qu'elle est prête.
    const lite = bg !== e.backdrop && e.backdrop && !imgOk.has(bg) ? e.backdrop : null;
    if (lite) { let hd = false; getImage(lite, (u) => { if (!hd) show(u); }, null, true); getImage(bg, (u) => { hd = true; show(u); }); }
    else getImage(bg, show, null, true);
  }
  else if (it.tmdbPoster || e.poster || it.poster) {
    // Pas de visuel large : affiche nette à droite, sur un fond flou de la même affiche.
    $('.hero-bgs', hero).classList.add('soft');
    getImage(it.tmdbPoster || e.poster || it.poster, (src) => {
      if (hero._fi !== it) return;
      const u = `url("${src.replace(/"/g, '%22')}")`;
      setHeroBg(hero, u);
      if (pic) { pic.style.backgroundImage = u; pic.classList.add('on'); }
    }, null, true);
  }
  else { const hue = it.hue != null ? it.hue : hash(it.name) % 360; setHeroBg(hero, `radial-gradient(120% 120% at 70% 20%, hsl(${hue}, 50%, 30%), hsl(${hue}, 40%, 8%))`); }
  // Texte : la place du synopsis (3 lignes) et de la ligne d'infos est réservée, et un long titre est réduit pour tenir sur deux lignes ;
  // le bloc est ancré en bas, donc infos, synopsis et boutons ne bougent pas d'un titre à l'autre.
  const title = e.title ? (it.type === 'live' ? e.title : nice(e.title)) : titleOf2(it);
  const r = +(e.rating || it.rating) || 0;
  const meta = [e.year, r > 0 && r < 10 ? '★ ' + r.toFixed(1) : '', cleanCat(it.catName)].filter(Boolean).join('  ·  ');
  const plot = e.plot || it.plot || '';
  const was = hero._txt;
  if (was && was.title === title && was.meta === meta && was.plot === plot) return;
  hero._txt = { title, meta, plot };
  $('#hbadge', hero).textContent = it.type === 'movie' ? 'FILM' : it.type === 'series' ? 'SÉRIE' : 'DIRECT';
  const h1 = $('#htitle', hero);
  h1.textContent = title;
  h1.className = title.length > 56 ? 't3' : title.length > 36 ? 't2' : '';
  $('#hmeta', hero).textContent = meta;
  $('#hplot', hero).textContent = plot;
  // Même titre complété après coup (TMDB) : le texte se fond doucement au lieu de changer d'un coup.
  if (tx && again) { tx.classList.remove('swap', 'soft'); void tx.offsetWidth; tx.classList.add('soft'); }
}

// ---------- ouverture d'un élément ----------
// Titres proches : ceux que TMDB suggère et que ton catalogue contient ; à défaut, les mieux notés de la même catégorie.
// Les n premiers selon `cmp`, comme « trier puis garder n » mais sans trier 50 000 titres (une seule passe) ; à égalité l'ordre d'origine est conservé.
function top(list, n, cmp) {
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
const byAdded = (a, b) => b.added - a.added, byRating = (a, b) => b.rating - a.rating;
const titleSt = new WeakMap(); // liste -> { map, at } : dictionnaire des titres, un par liste (films / séries)
function titleState(list) { let t = titleSt.get(list); if (!t) titleSt.set(list, (t = { list, map: new Map(), at: 0, t: 0 })); return t; }
function fillTitles(t, to) {
  const list = t.list, map = t.map;
  for (; t.at < to; t.at++) { const x = list[t.at], k = norm(cleanTitle(x.name).title); if (!k) continue; const l = map.get(k); if (l) l.push(x); else map.set(k, [x]); }
}
// Construit en arrière-plan par tranches (la première fiche ouverte n'attend plus 50 000 titres) ; terminé d'un coup si on en a besoin avant.
function titleMap(list) {
  const t = titleState(list);
  if (t.at < list.length) { clearTimeout(t.t); t.t = 0; fillTitles(t, list.length); }
  return t.map;
}
function warmTitles(list, then) {
  const t = titleState(list);
  const run = () => { t.t = 0; fillTitles(t, Math.min(list.length, t.at + 700)); if (t.at < list.length) t.t = setTimeout(run, 20); else if (then) then(); };
  if (t.at < list.length) { if (!t.t) t.t = setTimeout(run, 20); } else if (then) then();
}
function nearInCatalog(it, d) {
  const list = it.type === 'series' ? cat.series : cat.movies;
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
function rowHints(sc, host) {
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
const hours = (min) => (min ? (min >= 60 ? Math.floor(min / 60) + ' h ' + String(min % 60).padStart(2, '0') : min + ' min') : '');

// Écran d'un(e) acteur(trice) : photo, biographie, ses films et séries présents dans ton catalogue (cliquables), puis le reste de sa filmographie.
const born = (b) => { const m = String(b || '').match(/^(\d{4})-(\d{2})-(\d{2})/); return m ? 'Né(e) le ' + m[3] + '/' + m[2] + '/' + m[1] : ''; };
function matchCredits(credits) {
  const mine = [], rest = [], seen = new Set();
  credits.forEach((c) => {
    const l = [c.title, c.original].reduce((a, t) => a || (t && titleMap(c.kind === 'movie' ? cat.movies : cat.series).get(norm(t))), null);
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
  if (!kindIdx[kind] || kindIdx[kind].cat !== cat) kindIdx[kind] = { cat, s: createIndex(cat[kind], titleOf2) };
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
function dropDetails() { document.querySelectorAll('.modal.detail').forEach((o) => o.remove()); }
{
  const sync = () => document.documentElement.classList.toggle('has-detail', !!app.querySelector('.modal.detail'));
  new MutationObserver(sync).observe(app, { childList: true });
}
// Fermeture d'une fiche : on revient exactement au même endroit de la page (sans la remonter), la sélection reprend sur l'affiche d'origine.
// Affiche d'origine retrouvée même si la liste a été redessinée entre-temps (résultats de recherche, rangées rafraîchies) : même titre = même affiche.
function sameCard(c) {
  if (!c) return null;
  if (c.isConnected) return c;
  const it = c._item; if (!it) return null;
  return [...document.querySelectorAll('#main .card')].filter((x) => x._item && x._item.id === it.id && x._item.type === it.type)[0] || null;
}
// Lancer une lecture depuis une fiche : à la fin (ou au retour du lecteur), la sélection revient sur l'affiche d'origine.
let retCard = null;
function leaveFor(m) { retCard = m._origin || null; m.remove(); }
function backToCard() {
  const c = sameCard(retCard); retCard = null;
  if (c) { focus(c, false); c.scrollIntoView && c.scrollIntoView({ block: 'nearest', inline: 'nearest' }); }
}
function closeDetail(m, last) {
  const mn = document.querySelector('#main');
  m.remove();
  const lc = sameCard(last) || sameCard(m._origin);
  if (lc) focus(lc, false);
  if (mn && m._sy != null) mn.scrollTop = m._sy;
}
async function actorView(a) {
  if (!a || !a.id || $('.modal.actor[data-pid="' + a.id + '"]')) return;
  const m = h(`<div class="modal detail actor" data-pid="${esc(a.id)}"><div class="d-card scroll-y"><div class="d-body"><div class="a-head"><div class="a-ph"></div><div class="a-main"><h1>${esc(a.name)}</h1><div class="meta"></div><p class="a-bio"></p></div></div><div class="a-list"><p class="meta">Chargement de la filmographie…</p></div></div><button data-f class="btn d-close" aria-label="Fermer">✕</button></div></div>`);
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
async function fillDetails(m, it, infoP) {
  const [d, pi] = await Promise.all([details(it), infoP]);
  if (!m.parentNode) return;
  const i = (it.type === 'series' ? (pi && pi.info) : pi) || {};
  const x = $('.d-extra', m);
  const plot = (d && d.plot) || i.plot || i.description || it.plot || '';
  if (plot) $('.plot', m).textContent = plot;
  plotMore(m);
  const r = +((d && d.rating) || i.rating || it.rating) || 0;
  const meta = [(d && d.year) || String(i.releasedate || i.releaseDate || '').slice(0, 4), r > 0 && r < 10 ? '★ ' + r.toFixed(1) : '', hours(d && d.runtime) || i.duration || '', ((d && d.genres) || String(i.genre || '').split(/[,|/;]/).map((g) => g.trim()).filter(Boolean)).slice(0, 3).join(', ') || cleanCat(it.catName).split(/\s*\|\s*/).join(', ')].filter(Boolean).join('  ·  ');
  $('.meta', m).textContent = meta;
  if (d && d.tagline) $('.tag', m).textContent = d.tagline;
  const poster = (d && d.poster) || i.movie_image || i.cover || it.tmdbPoster || it.poster;
  const pic = $('.d-poster', m);
  if (poster && pic) { pic.classList.remove('none'); getImage(poster, (u) => { pic.style.backgroundImage = `url("${u.replace(/"/g, '%22')}")`; pic.classList.add('on'); }); }
  else if (pic) pic.classList.add('none');
  const bd = (d && d.backdrop) || [].concat(i.backdrop_path || [])[0];
  if (bd && !(it.tmdb && it.tmdb.backdrop)) { $('.d-bg', m).style.backgroundImage = `url("${bd}")`; m.classList.add('has-bd'); }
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
      row.addEventListener('click', (e) => { const c = e.target.closest ? e.target.closest('.card') : null; if (c && c._item) { m.remove(); open(c._item); } });
      x.appendChild(row);
    }
  };
  const wait = (m._enter || 0) - Date.now();
  if (wait > 0) setTimeout(heavy, wait); else heavy();
}

async function open(it) {
  if (it.type === 'live') { pushRecent(it); return play(it, cat.live, cat.live.indexOf(it)); }
  const m = h(`<div class="modal detail"><div class="d-card scroll-y"><div class="d-bg"></div><div class="d-fade"></div><div class="d-body">
    <div class="d-head"><div class="d-poster"></div><div class="d-main">
    <h1>${esc(nice((it.tmdb && it.tmdb.title) || cleanTitle(it.name).title))}</h1>
    <div class="meta">${esc([(it.tmdb && it.tmdb.year) || '', ((it.tmdb && it.tmdb.rating) || it.rating) > 0 && ((it.tmdb && it.tmdb.rating) || it.rating) < 10 ? '★ ' + (+((it.tmdb && it.tmdb.rating) || it.rating)).toFixed(1) : '', cleanCat(it.catName)].filter(Boolean).join('  ·  '))}</div>
    <p class="tag"></p>
    <div class="actions"></div>
    <p class="plot">${esc((it.tmdb && it.tmdb.plot) || it.plot || '')}</p><button data-f class="more hidden">Voir plus</button></div></div>
    <div id="eps"></div><div class="d-extra"></div></div><button data-f class="btn d-close" aria-label="Fermer">✕</button></div></div>`);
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
  const infoP = warm ? Promise.resolve(warm) : it.type === 'series' ? api.seriesInfo(acct, it.id).catch(() => ({ seasons: {}, info: {} })) : api.vodInfo(acct, it.id);
  plotMore(m);
  fillDetails(m, it, infoP);
  const close = () => closeDetail(m, lastFocus);
  m._close = close;
  $('.d-close', m).onclick = close;
  const act = $('.actions', m);
  if (it.type === 'movie') {
    const pr = prog()['movie' + it.id];
    const b = h(`<button data-f class="btn primary">▶ ${pr && pr.t > 30 ? 'Reprendre' : 'Lecture'}</button>`);
    b.onclick = () => { leaveFor(m); play(it, [it], 0, pr && pr.t); };
    act.appendChild(b); focus(b);
    act.appendChild(likeButton(it));
  } else {
    const info = await infoP;
    if (!m.parentNode) return; // fiche fermée pendant le chargement
    const seasons = Object.keys(info.seasons);
    const eps = $('#eps', m);
    if (info.info && info.info.plot && !it.plot) { $('.plot', m).textContent = info.info.plot; plotMore(m); }
    const queueOf = (s) => info.seasons[s].map((x) => ({ type: 'ep', id: x.id, ext: x.ext, name: `${it.name} · S${s}E${x.num}`, key: 'ep' + x.id, parent: it, season: s, num: x.num, ept: epName(x.title, it.name, x.num) }));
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
    const pr = prog()['series' + it.id];
    const at = pr && pr.ep && info.seasons[pr.ep.season] ? info.seasons[pr.ep.season].findIndex((x) => String(x.id) === String(pr.ep.id)) : -1;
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
    } else seasons.forEach((s, i) => { const b = h(`<button data-f class="btn sb">Saison ${esc(s)}</button>`); b.onclick = () => { act.querySelectorAll('.sb').forEach((x) => x.classList.remove('primary')); b.classList.add('primary'); showSeason(s); }; act.appendChild(b); });
    if (seasons.length) showSeason(startS);
    // Télévision sans épisode à reprendre : la zone des boutons est vide, le focus va directement au premier épisode.
    if (!act.firstChild) { act.style.display = 'none'; focus($('.ep', eps) || $('.sn.sel', m)); } else focus(act.firstChild);
  }
}

// Liste des saisons (séries à nombreuses saisons) : feuille qui apparaît et disparaît en fondu (opacité + translation seulement, rien qui recalcule la page).
function chooseSeason(list, cur, pick, from) {
  const m = h('<div class="modal seasons"><div class="sn-bg"></div><div class="sn-sheet" role="listbox"><h3>Saisons</h3><div class="sn-list scroll-y"></div></div></div>');
  const box = $('.sn-list', m), last = from || current();
  list.forEach(([v, n]) => {
    const on = String(v) === String(cur);
    const b = h(`<button data-f class="sn-item${on ? ' on' : ''}" role="option" aria-selected="${on}"><span>Saison ${esc(v)}</span><small>${n} épisode${n > 1 ? 's' : ''}</small></button>`);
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

// ---------- lecteur ----------
let P = null, pv = null, queue = [], qi = 0, osdT = 0, saveT = 0;
function play(it, q, i, resume) {
  if (isNative) return playOnDevice(q, i, resume);
  queue = q; qi = i;
  if (!pv) {
    pv = h(`<div class="player"><video playsinline></video><div class="osd"><div class="osd-title"></div><div class="osd-sub"></div>
      <div class="bar"><div class="bar-fill"></div></div><div class="osd-time"></div></div><div class="p-err hidden"></div><div class="p-spin"><i></i></div>
      <div class="nextup hidden"><button data-f class="np-skip">Ignorer</button><b></b><span></span><button data-f class="btn np-go">▶ Lire maintenant</button></div>
      <button data-f class="btn p-eps" aria-label="Épisodes">☰ Épisodes</button>
      <button data-f class="btn p-qual hidden" aria-label="Qualité de la chaîne">Qualité</button>
      <button class="btn p-close" aria-label="Fermer">✕</button>
      <div class="tch"><div class="tch-top"><button class="tch-back" aria-label="Retour">${TI.back}</button><div class="tch-title"></div></div>
        <div class="tch-mid"><button class="tch-sk b" aria-label="Reculer de 10 secondes">${TI.rw}</button><button class="tch-pp" aria-label="Lecture ou pause"></button><button class="tch-sk f" aria-label="Avancer de 10 secondes">${TI.fw}</button></div>
        <div class="tch-seek"><span class="tch-t0"></span><div class="tch-track"><div class="tch-fill"></div><i class="tch-fut"></i><i class="tch-dot"></i></div><span class="tch-rem"></span></div>
        <div class="tch-tools"></div><button class="tch-unlock" aria-label="Déverrouiller l'écran">${TI.lock}<span>Déverrouiller</span></button></div></div>`);
    P = createPlayer($('video', pv));
    tchInit();
    barDrag();
    $('.np-go', pv).onclick = () => go(1);
    $('.np-skip', pv).onclick = () => { const v = $('video', pv); if (v.duration) learnSkip(queue[qi], { cr: v.duration - v.currentTime }); npHidden = qi; $('.nextup', pv).classList.add('hidden'); };
    $('.p-eps', pv).onclick = episodesPanel;
    $('.p-qual', pv).onclick = qualityPanel;
    $('.p-close', pv).onclick = closePlayer;
    holdFast();
    // Fenêtre du lecteur ouverte (réglages, épisodes, qualité, audio et sous-titres) : un appui ou un clic à côté la ferme et
    // ne fait rien d'autre (ni pause, ni commandes, ni double-clic) ; le reste du geste est ignoré (capture avant tout autre écouteur).
    let outAt = 0;
    ['mousedown', 'mouseup', 'click', 'dblclick', 'touchstart', 'touchend'].forEach((n) => pv.addEventListener(n, (e) => {
      const w = $('.modal.panel, .modal.langs', pv);
      if (w) {
        if (e.target.closest('.modal.panel, .lg-cols, .lg-btns')) return; // dans la fenêtre : comportement normal
        if (w.classList.contains('langs')) $('.lg-cancel', w).click(); else w.remove();
        outAt = Date.now();
      } else if (Date.now() - outAt > 450) return;
      e.stopPropagation(); e.preventDefault();
    }, true));
    $('video', pv).addEventListener('click', (e) => {
      if (Date.now() - holdAt < 450) return; // fin d'un appui long (vitesse ×2) : pas un clic
      if (touchUi()) return tchTap(e);
      const v = $('video', pv), shown = $('.osd', pv).classList.contains('on'); showOsd(); if (shown) v.paused ? v.play() : v.pause();
    });
    pv.addEventListener('mousemove', () => { if (!touchUi()) showOsd(); }); // le « mousemove » compat d'un appui tactile rallumerait les commandes juste avant le clic
    $('.p-err', pv).onclick = () => startItem();
    P.onError = (m) => { pv.classList.remove('loading'); const e = $('.p-err', pv); e.textContent = m + ' — OK pour réessayer'; e.classList.remove('hidden'); };
    $('video', pv).addEventListener('timeupdate', onTime);
    $('video', pv).addEventListener('playing', () => { $('.p-err', pv).classList.add('hidden'); pv.classList.remove('loading'); });
    $('video', pv).addEventListener('waiting', () => pv.classList.add('loading'));
    $('video', pv).addEventListener('canplay', () => pv.classList.remove('loading'));
    $('video', pv).addEventListener('ended', () => { if (st.autoNext && queue[qi].type !== 'live' && qi < queue.length - 1) go(1); });
  }
  app.appendChild(pv);
  startItem(resume);
}
// Application installée : lecteur natif, puis mémorisation de la reprise à la fermeture.
let playing = false;
const titleOf = (it) => { const t = (it.tmdb && it.tmdb.title) || cleanTitle(it.name).title || it.name; return it.type === 'live' ? t : nice(t); };
// Chaîne en plusieurs qualités : flux choisi (celui retenu dans le lecteur, sinon la meilleure qualité qui ne dépasse pas le réglage).
const liveQ = () => kv.get('liveQ', {});
// Chaîne en plusieurs qualités ou film en plusieurs versions : le choix mémorisé est rangé sous l'identifiant de la chaîne (ou « m » + film).
const qk = (x) => (x.type === 'movie' ? 'm' : '') + x.id;
const rememberQ = (it, variantId) => { const m = liveQ(); m[qk(it)] = variantId; kv.set('liveQ', m); };
// Directs : en « Auto », Full HD au maximum (pas de 4K) ; un plafond choisi dans les réglages ou une qualité choisie dans le lecteur l'emporte.
const LIVE_CAP = 1080;
const chosen = (x) => ((x.type === 'live' || x.type === 'movie') && x.vars ? pickVariant(x, st.maxQuality || LIVE_CAP, liveQ()[qk(x)]) : null);
const src = (x) => { const v = chosen(x); return v ? { ...x, id: v.id, arch: v.arch, ext: v.ext || x.ext } : x; };
// Écran de chargement immédiat au clic : visible dès l'appui, avant même que le lecteur démarre.
let ldg = null;
function showLoading(title) {
  if (!ldg) ldg = h('<div class="ldg"><i></i><b></b></div>');
  $('b', ldg).textContent = title || '';
  if (!ldg.parentNode) app.appendChild(ldg);
  // Instantané, sans fondu : sinon l'écran d'avant (liste) reste visible une fraction de seconde entre le clic et le chargement.
  ldg.style.transition = 'none';
  void ldg.offsetWidth; ldg.classList.add('on');
}
function hideLoading() { if (ldg) { ldg.style.transition = ''; ldg.classList.remove('on'); const e = ldg; setTimeout(() => { if (!e.classList.contains('on') && e.parentNode) e.remove(); }, 220); } }
// Référence TMDB d'un film ou épisode pour OpenSubtitles : { tmdbId, season, episode } (ou null). Les sous-titres ne sont téléchargés qu'à la demande, depuis le lecteur.
async function subRef(it) {
  if (it.type === 'live') return null;
  const base = it.type === 'ep' ? it.parent : it;
  let m = base.tmdb;
  if (!m || !m.id) { try { m = await Promise.race([enrich(base), new Promise((ok) => setTimeout(() => ok(null), 1500))]); } catch { m = null; } }
  if (!m || !m.id) return null;
  return it.type === 'ep' ? { tmdbId: m.id, season: it.season, episode: it.num } : { tmdbId: m.id };
}
async function playOnDevice(q, i, resume) {
  if (playing) return;
  playing = true;
  showLoading(titleOf(q[i]));
  // Fenêtre autour du titre choisi : une liste de chaînes complète serait trop lourde à transmettre.
  const from = Math.max(0, i - 100), list = q.slice(from, i + 100);
  const auto = st.liveFormat === 'auto', isLive = q[i].type === 'live';
  // Langue d'origine (TMDB) : sert à choisir VO / VF et les sous-titres selon le réglage.
  const base = q[i].type === 'ep' ? q[i].parent : q[i];
  let origLang = '', tmdbId = 0;
  // Sans attendre le réseau : la langue connue sert tout de suite ; sinon on lui laisse au plus 0,15 s (le lecteur doit démarrer sans délai).
  if (!isLive && base) {
    if (base.tmdb && base.tmdb.lang) { origLang = base.tmdb.lang; tmdbId = base.tmdb.id || 0; }
    else {
      const look = (async () => { try { const e = await enrich(base); return e ? { lang: e.lang || '', id: e.id || 0 } : null; } catch { return null; } })();
      const got = await Promise.race([look, new Promise((ok) => setTimeout(() => ok(null), 150))]);
      if (got) { origLang = got.lang; tmdbId = got.id; }
    }
  }
  const refs = !isLive && osubReady() ? await Promise.all(list.map((x, k) => (k === i - from ? subRef(x) : null))) : [];
  try {
    const r = await playNative({
      urls: list.map((x) => api.streamUrl(acct, x.type === 'ep' ? { ...x, type: 'series' } : src(x), auto ? { ...st, liveFormat: 'm3u8' } : st)),
      alts: list.map((x) => (x.type === 'live' && auto ? api.streamUrl(acct, src(x), { ...st, liveFormat: 'ts' }) : '')),
      // Qualités d'une chaîne (HD, Full HD, 4K…) : le lecteur permet de passer de l'une à l'autre.
      variants: list.map((x) => ((x.type === 'live' || x.type === 'movie') && x.vars ? JSON.stringify({ cur: Math.max(0, x.vars.findIndex((v) => v.id === src(x).id)), kind: x.type, list: x.vars.map((v) => ({ l: v.label, u: api.streamUrl(acct, { type: x.type, id: v.id, ext: v.ext || x.ext }, auto ? { ...st, liveFormat: 'm3u8' } : st), a: x.type === 'live' && auto ? api.streamUrl(acct, { type: 'live', id: v.id }, { ...st, liveFormat: 'ts' }) : '' })) }) : '')),
      titles: list.map(titleOf),
      // OpenSubtitles : identifiants et référence TMDB du titre en cours ; le lecteur télécharge à la demande (menu « Sous-titres en ligne »).
      subrefs: list.map((x, k) => (refs[k] ? JSON.stringify(refs[k]) : '')), osub: osubReady() ? [osub.get().key, osub.get().user || '', osub.get().pass || ''] : [],
      // Télévision : nom de la série en haut à droite, « S1 : E1 « titre » » dessous.
      heads: list.map((x) => (x.type === 'ep' && x.parent ? titleOf(x.parent) : '')),
      epis: list.map((x) => (x.type === 'ep' ? `S${x.season} : E${x.num}${x.ept ? ` « ${x.ept} »` : ''}` : '')),
      // Replay (catch-up) : jours d'archive de chaque chaîne et fuseau du serveur, pour reculer au-delà de la mémoire du lecteur.
      arch: list.map((x) => (x.type === 'live' ? (src(x).arch || 0) : 0)), tz: list.some((x) => x.type === 'live' && src(x).arch > 0) ? await api.serverTz(acct) : '',
      index: i - from, position: resume || 0, live: q[i].type === 'live', thumbs: !!st.thumbs, autoNext: !!st.autoNext, skipCr: skGet(q[i]).cr || 0,
      engine: st.engine || 'exo', origLang, audioMode: st.audioMode || 'auto', buffer: st.buffer || (isLive ? 15 : 45), maxQuality: st.maxQuality || LIVE_CAP, aspect: st.aspect, subSize: st.subSize, subColor: st.subColor, subBg: st.subBg,
    });
    // Un choix fait dans le lecteur (audio ou sous-titres) devient le réglage par défaut.
    if (r.mode && r.mode !== st.audioMode) { st.audioMode = r.mode; settings.set(st); }
    // Qualités choisies dans le lecteur (index de la chaîne dans la liste → index de la qualité) : retenues pour la prochaine fois.
    if (r.picks) { try { const pk = typeof r.picks === 'string' ? JSON.parse(r.picks) : r.picks; Object.keys(pk).forEach((n) => { const x = list[+n]; if (x && x.vars && x.vars[pk[n]]) rememberQ(x, x.vars[pk[n]].id); }); } catch { /* ignoré */ } }
    const it = list[r.index];
    // Durées apprises dans le lecteur (intro, générique de fin), retenues pour la série.
    if (it && (r.skipCr > 0)) learnSkip(it, { cr: r.skipCr > 0 ? r.skipCr : null });
    if (it && it.type !== 'live' && r.duration && r.position > 5) saveProgress(it, r.position, r.duration, list[r.index + 1]);
  } catch (e) {
    hideLoading();
    alert('Lecture impossible : ' + e.message);
  }
  hideLoading();
  playing = false;
  delete panes.home;
  if (tab === 'home' && $('#main') && !$('.modal')) showTab('home');
  backToCard();
}
function saveProgress(it, t, duration, next) {
  const p = prog(); const base = it.type === 'ep' ? it.parent : it; const k = it.type === 'ep' ? 'series' + base.id : 'movie' + it.id;
  const ref = (e) => ({ id: e.id, season: e.season, num: e.num });
  if (duration - t < 90) {
    // Épisode terminé : la série reprend à l'épisode suivant s'il y en a un ; un film terminé sort de la liste.
    if (it.type === 'ep' && next && next.type === 'ep') p[k] = { t: 0, d: 0, at: Date.now(), item: strip(base), ep: ref(next) }; else delete p[k];
  } else p[k] = { t, d: duration, at: Date.now(), item: strip(base), ...(it.type === 'ep' ? { ep: ref(it) } : {}) };
  kv.set('prog', p);
}

async function startItem(resume) {
  npAt = -1; npHidden = -1;
  { const t0 = $('.tch', pv); if (t0) t0._lb = null; }
  lv.replay = 0; lv.pausedAt = 0; lv.win = null; lv.epgAt = 0; lv.busy = false;
  const it = queue[qi];
  const video = $('video', pv);
  $('.p-err', pv).classList.add('hidden');
  pv.classList.add('loading');
  $('.osd-title', pv).textContent = titleOf(it);
  $('.osd-sub', pv).textContent = '';
  if (it.type === 'live') api.shortEpg(acct, it.id).then((e) => { if (e && queue[qi] === it) $('.osd-sub', pv).textContent = 'En cours : ' + e.title; });
  showOsd();
  tchTools();
  $('.p-eps', pv).classList.toggle('hidden', !(it.type === 'ep' && queue.length > 1));
  { const v = chosen(it); const b = $('.p-qual', pv); b.classList.toggle('hidden', !v); if (v) b.textContent = '⚙ ' + v.label; }
  const web = { ...st, buffer: st.buffer || (it.type === 'live' ? 15 : 45), liveFormat: st.liveFormat === 'auto' ? 'm3u8' : st.liveFormat };
  const url = api.streamUrl(acct, it.type === 'ep' ? { ...it, type: 'series' } : src(it), web);
  await P.load(url, web, it.type === 'live');
  if (resume) video.currentTime = resume;
  P.addSubtitles([]);
}
function go(d) {
  // Épisode suivant demandé avant la fin, sans la carte : le reste est considéré comme le générique de fin.
  const v = $('video', pv), it = queue[qi];
  if (d === 1 && v && v.duration && $('.nextup', pv).classList.contains('hidden') && v.duration - v.currentTime > 20) learnSkip(it, { cr: v.duration - v.currentTime });
  qi = (qi + d + queue.length) % queue.length; $('.nextup', pv).classList.add('hidden'); startItem();
}
// ---------- générique : passer l'intro, épisode suivant dès le générique de fin ----------
// Xtream ne donne aucun chapitre : durée de l'intro et début du générique de fin sont appris par série (réglages de l'utilisateur), avec des valeurs de départ.
const skKey = (it) => (it && it.type === 'ep' && it.parent ? 'series' + it.parent.id : null);
const skGet = (it) => { const k = skKey(it); return (k && kv.get('skips', {})[k]) || {}; };
function learnSkip(it, o) {
  const k = skKey(it); if (!k) return;
  const m = kv.get('skips', {}), cur = m[k] || {};
  if (o.il != null) cur.il = Math.max(10, Math.min(240, Math.round(o.il)));
  if (o.cr != null) cur.cr = Math.max(15, Math.min(360, Math.round(o.cr)));
  m[k] = cur; kv.set('skips', m);
}
let npAt = -1;
// ---------- lecteur web au toucher : commandes façon Netflix mobile ----------
const svg = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const TI = {
  back: svg('<path d="M15.5 4.5 8 12l7.5 7.5"/>'),
  rw: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 9.5a15 15 0 1 1-13.4 8.3"/><path d="m27 3.5-6.5 6 6.5 6"/><text x="24" y="30.5" text-anchor="middle" font-size="15" font-weight="700" stroke="none">10</text></svg>',
  fw: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 9.5a15 15 0 1 0 13.4 8.3"/><path d="m21 3.5 6.5 6-6.5 6"/><text x="24" y="30.5" text-anchor="middle" font-size="15" font-weight="700" stroke="none">10</text></svg>',
  play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path class="fl" d="M7.5 4.6v14.8L19.6 12z"/></svg>',
  pause: '<svg viewBox="0 0 24 24" aria-hidden="true"><path class="fl" d="M6.8 4.8h3.6v14.4H6.8zM13.6 4.8h3.6v14.4h-3.6z"/></svg>',
  lock: svg('<rect x="5.5" y="10.5" width="13" height="9.5" rx="2"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/>'),
  eps: svg('<rect x="7.5" y="9.5" width="12" height="8.5" rx="1.4"/><path d="M5 7.5V6.6A1.4 1.4 0 0 1 6.4 5.2h9.2M3 5.4"/><path d="M9.5 6.8h8"/>'),
  cc: svg('<path class="fl" d="M4.8 3.6h14.4a2.2 2.2 0 0 1 2.2 2.2v8.4a2.2 2.2 0 0 1-2.2 2.2h-8L6.4 20.6v-4.2H4.8a2.2 2.2 0 0 1-2.2-2.2V5.8a2.2 2.2 0 0 1 2.2-2.2z"/><path stroke="#111" d="M6.2 8h4.2M12.4 8h5.2M6.2 11.6h2.6M10.8 11.6h7"/>'),
  next: svg('<path class="fl" d="M6 5.2v13.6l9.6-6.8z"/><path d="M18 5.2v13.6"/>'),
  gear: svg('<path d="M4 7h8M17 7h3M4 17h3M12 17h8M4 12h3M12 12h8"/><circle cx="14.5" cy="7" r="2.2"/><circle cx="9.5" cy="17" r="2.2"/><circle cx="9.5" cy="12" r="2.2"/>'),
};
const touchUi = () => document.documentElement.classList.contains('touch');
let lastTap = 0, tapT = 0, tchLocked = false;
function tchSync() {
  const t = pv && $('.tch', pv), v = pv && $('video', pv);
  if (!t || !v) return;
  const live = queue[qi] && queue[qi].type === 'live';
  const pp = $('.tch-pp', t), want = v.paused ? 'play' : 'pause';
  if (pp.getAttribute('data-s') !== want) { pp.setAttribute('data-s', want); pp.innerHTML = TI[want]; }
  const ti = $('.tch-title', t), tt = $('.osd-title', pv).textContent, sub = $('.osd-sub', pv).textContent;
  const label = tt + (sub ? ' · ' + sub : '');
  if (ti.textContent !== label) ti.textContent = label;
  t.classList.toggle('live', !!live);
  if (live) { lvSync(t, v); return; }
  const d = v.duration;
  if (!d || !isFinite(d)) return;
  const f = Math.max(0, Math.min(1, v.currentTime / d));
  if (!t._drag) { $('.tch-fill', t).style.width = f * 100 + '%'; $('.tch-dot', t).style.left = f * 100 + '%'; }
  $('.tch-rem', t).textContent = fmt(d - v.currentTime);
}
// ---------- direct : barre de lecture sur le programme en cours, retour en arrière (cache du lecteur, puis replay du serveur), reprise après une pause ----------
// Heure réelle (secondes Unix) de l'image affichée : l'heure actuelle moins le retard sur le direct, ou le départ du replay + position.
const lv = { win: null, replay: 0, pausedAt: 0, pausedReal: 0, busy: false, tz: '', epgAt: 0 };
function liveRange(v) { const n = v.seekable ? v.seekable.length : 0; return n ? { start: v.seekable.start(0), end: v.seekable.end(n - 1) } : null; }
const nowSec = () => Date.now() / 1000;
const canReplay = (it) => !!(it && it.type === 'live' && it.arch > 0);
function lvLag(t, v) {
  const r = lv.replay ? null : liveRange(v);
  if (!r) return 0;
  const lag = Math.max(0, r.end - v.currentTime);
  t._lb = t._lb == null ? lag : Math.min(t._lb, lag);
  return Math.max(0, lag - t._lb);
}
const lvWall = (t, v) => (lv.replay ? lv.replay + v.currentTime : nowSec() - lvLag(t, v));
// Fenêtre de la barre : le programme en cours (EPG) ; sans programme, la dernière heure si la chaîne a un replay.
function lvWindow(it) {
  const now = nowSec(), w = lv.win;
  if (w && w.start <= now && w.end > now) return { start: w.start, end: w.end };
  return canReplay(it) ? { start: now - 3600, end: now } : null;
}
function lvEpg(it) {
  if (lv.epgAt && nowSec() - lv.epgAt < 30) return;
  lv.epgAt = nowSec();
  api.shortEpg(acct, it.id).then((e) => { if (queue[qi] === it && e) lv.win = { start: e.start, end: e.end, title: e.title }; });
}
function lvSync(t, v) {
  const it = queue[qi], now = nowSec();
  if (!lv.win || lv.win.end <= now) lvEpg(it);
  const w = lvWindow(it), lag = lvLag(t, v), wall = lvWall(t, v);
  const behind = !!lv.replay || lag > 4;
  const r = lv.replay ? null : liveRange(v);
  t.classList.toggle('canrw', canReplay(it) || (!!r && r.end - r.start > 12));
  t.classList.toggle('behind', behind);
  t.classList.toggle('lbar', !!w);
  $('.tch-rem', t).textContent = behind ? '↦ Revenir au direct  −' + fmt(Math.max(0, now - wall)) : '● EN DIRECT';
  if (w && !t._drag) {
    const span = Math.max(1, w.end - w.start), f = Math.max(0, Math.min(1, (wall - w.start) / span)), nf = Math.max(0, Math.min(1, (now - w.start) / span));
    $('.tch-fill', t).style.width = f * 100 + '%'; $('.tch-dot', t).style.left = f * 100 + '%';
    $('.tch-fut', t).style.left = nf * 100 + '%';
    $('.tch-t0', t).textContent = hm(w.start);
  }
}
async function playReplay(T) {
  const it = queue[qi], t = $('.tch', pv);
  if (!canReplay(it) || lv.busy) return;
  lv.busy = true;
  try {
    lv.tz = lv.tz || (await api.serverTz(acct));
    const web = { ...st, buffer: Math.max(st.buffer || 0, 45), liveFormat: 'ts' };
    const url = replayUrl(api.streamUrl(acct, src(it), web), lv.tz, Math.floor(T), Math.max(30, Math.ceil((nowSec() - T) / 60) + 20));
    if (!url) throw new Error('adresse');
    lv.replay = Math.floor(T); lv.pausedAt = 0;
    await P.load(url, web, false);
  } catch { lv.replay = 0; toast('Replay indisponible pour cette chaîne'); startItem(); }
  lv.busy = false;
  if (t) tchSync();
}
// Aller à l'heure T : dans ce que le lecteur garde déjà si possible, sinon replay du serveur ; proche de l'heure actuelle = retour au direct.
function lvSeekWall(T) {
  const v = $('video', pv), t = $('.tch', pv), it = queue[qi];
  if (!t || !it) return;
  if (T >= nowSec() - 12) { startItem(); return; }
  const r = lv.replay ? null : liveRange(v);
  if (r) {
    const target = v.currentTime + (T - lvWall(t, v));
    if (target >= r.start + 1 && target <= r.end - 1) { v.currentTime = target; v.play().catch(() => {}); tchSync(); return; }
  }
  if (canReplay(it)) playReplay(T); else toast('Cette chaîne n\'a pas de replay');
}
function goLive() { startItem(); showOsd(); }
function tchSeek(sec) {
  const v = $('video', pv);
  if (queue[qi] && queue[qi].type === 'live') {
    const t = $('.tch', pv);
    lvSeekWall(lvWall(t, v) + sec); showOsd();
    return;
  }
  v.currentTime = Math.max(0, Math.min(v.duration || 1e9, v.currentTime + sec));
  showOsd();
}
// Flèche maintenue : un appui = 10 s ; au-delà d'une demi-seconde la vitesse monte avec la durée (30, 60, 120 puis 240 s de film par seconde).
const hk = { seen: 0, t0: 0, last: 0 };
function holdSeek(v, dir) {
  const t = performance.now();
  if (t - hk.seen > 600) { hk.t0 = hk.last = hk.seen = t; v.currentTime = Math.max(0, v.currentTime + 10 * dir); return; }
  hk.seen = t;
  const held = t - hk.t0, dt = t - hk.last;
  if (held < 450 || dt < 100) return;
  hk.last = t;
  const rate = held < 1500 ? 30 : held < 3000 ? 60 : held < 5000 ? 120 : 240;
  v.currentTime = Math.max(0, Math.min(v.duration || 1e9, v.currentTime + dir * Math.round(rate * Math.min(dt, 150) / 1000)));
}
// Souris : on clique ou on fait glisser sur la barre de progression ; la lecture se place au relâchement (aperçu pendant le glissement).
function barDrag() {
  const bar = $('.bar', pv), v = $('video', pv);
  let on = false, last = 0, f = 0;
  const at = (e) => { const r = bar.getBoundingClientRect(); return Math.max(0, Math.min(1, (e.clientX - r.left) / Math.max(1, r.width))); };
  const show = (e, live) => {
    if (!v.duration || !isFinite(v.duration)) return;
    f = at(e);
    $('.bar-fill', pv).style.width = f * 100 + '%';
    $('.osd-time', pv).textContent = `${fmt(f * v.duration)} / ${fmt(v.duration)}`;
    const now = performance.now();
    if (live && now - last > 140) { last = now; v.currentTime = f * v.duration; }
  };
  bar.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'touch' || (e.pointerType === 'mouse' && e.button !== 0) || !v.duration || (queue[qi] && queue[qi].type === 'live')) return;
    on = true; bar.classList.add('drag'); clearTimeout(osdT);
    try { bar.setPointerCapture(e.pointerId); } catch (x) { /* ancien navigateur */ }
    show(e, true); e.preventDefault(); e.stopPropagation();
  });
  bar.addEventListener('pointermove', (e) => { if (on) show(e, true); });
  const end = (e) => {
    if (!on) return;
    on = false; bar.classList.remove('drag');
    if (e.type !== 'pointercancel') { show(e, false); v.currentTime = f * v.duration; }
    showOsd();
  };
  bar.addEventListener('pointerup', end); bar.addEventListener('pointercancel', end);
}
function tchRipple(left) {
  const r = h(`<div class="tch-rip ${left ? 'l' : 'r'}"><span>${left ? '−10 s' : '+10 s'}</span></div>`);
  pv.appendChild(r);
  setTimeout(() => r.remove(), 600);
}
// Un appui sur la vidéo affiche ou masque les commandes ; deux appuis sur le côté gauche / droit avancent de 10 s.
// Appui long sur la vidéo (doigt ou souris) : vitesse ×2 tant qu'on maintient, retour à la vitesse d'avant au relâchement. Pas pour le direct.
let holdAt = 0;
function holdFast() {
  const v = $('video', pv); let timer = 0, sx = 0, sy = 0, prev = 1, on = false;
  const badge = h('<div class="p-fast">▶▶ &nbsp;×2</div>'); pv.appendChild(badge);
  const stop = () => {
    clearTimeout(timer);
    if (on) { on = false; v.playbackRate = prev; badge.classList.remove('on'); holdAt = Date.now(); }
  };
  v.addEventListener('pointerdown', (e) => {
    const it = queue[qi];
    if (!it || it.type === 'live' || tchLocked || (e.pointerType === 'mouse' && e.button !== 0)) return;
    sx = e.clientX; sy = e.clientY; clearTimeout(timer);
    timer = setTimeout(() => { if (v.paused) return; on = true; prev = v.playbackRate || 1; v.playbackRate = 2; badge.classList.add('on'); }, 500);
  });
  v.addEventListener('pointermove', (e) => { if (!on && Math.abs(e.clientX - sx) + Math.abs(e.clientY - sy) > 14) clearTimeout(timer); });
  ['pointerup', 'pointercancel', 'pointerleave'].forEach((n) => v.addEventListener(n, stop));
  v.addEventListener('contextmenu', (e) => e.preventDefault());
}
function tchTap(e) {
  const t = $('.tch', pv), live = queue[qi] && queue[qi].type === 'live';
  const now = Date.now();
  const x = e.clientX / innerWidth;
  if (now - lastTap < 320 && (!live || t.classList.contains('canrw')) && !tchLocked && (x < 0.4 || x > 0.6)) {
    clearTimeout(tapT); lastTap = 0;
    tchSeek(x < 0.5 ? -10 : 10); tchRipple(x < 0.5);
    return;
  }
  lastTap = now;
  clearTimeout(tapT);
  tapT = setTimeout(() => {
    if (t.classList.contains('on') && !tchLocked) { t.classList.remove('on'); $('.osd', pv).classList.remove('on'); $('.p-close', pv).classList.remove('on'); } else showOsd();
  }, 260);
}
function tchLock(on) {
  tchLocked = on;
  const t = $('.tch', pv);
  t.classList.toggle('locked', on);
  if (on) { t.classList.add('on'); clearTimeout(osdT); osdT = setTimeout(() => t.classList.remove('on'), 2500); } else showOsd();
}
// Boutons du bas : Verrouiller l'écran · Épisodes · Audio et sous-titres · Épisode suivant (ou Qualité pour une chaîne).
function tchTools() {
  const t = $('.tch', pv), box = $('.tch-tools', t), it = queue[qi];
  if (!it) return;
  box.innerHTML = '';
  const add = (icon, label, fn) => { const b = h(`<button class="tch-tool">${icon}<span>${label}</span></button>`); b.onclick = (e) => { e.stopPropagation(); fn(); }; box.appendChild(b); };
  add(TI.lock, 'Verrouiller l’écran', () => tchLock(true));
  if (it.type === 'ep' && queue.length > 1) add(TI.eps, 'Épisodes', () => { clearTimeout(osdT); episodesPanel(); });
  // Audio et sous-titres : pistes seulement. La roue : qualité de l'image (chaînes à plusieurs qualités) et sous-titres activés / désactivés.
  add(TI.cc, 'Audio et sous-titres', () => { clearTimeout(osdT); langDialog(); });  // (tactile uniquement : la télécommande passe par avPanel)
  if (chosen(it) || P.tracks().subs.length) add(TI.gear, 'Réglages', () => { clearTimeout(osdT); settingsPanel(); });
  if (it.type !== 'live' && qi < queue.length - 1) add(TI.next, 'Épisode suivant', () => go(1));
}
function tchInit() {
  const t = $('.tch', pv), v = $('video', pv);
  const btn = (sel, fn) => { $(sel, t).onclick = (e) => { e.stopPropagation(); fn(); }; };
  btn('.tch-back', closePlayer);
  btn('.tch-pp', () => { v.paused ? v.play() : v.pause(); showOsd(); });
  btn('.tch-sk.b', () => tchSeek(-10));
  btn('.tch-sk.f', () => tchSeek(10));
  btn('.tch-rem', () => { if (t.classList.contains('behind')) goLive(); });
  btn('.tch-unlock', () => tchLock(false));
  v.addEventListener('play', tchSync); v.addEventListener('pause', tchSync); v.addEventListener('progress', tchSync);
  // Pause sur le direct : l'heure est retenue ; une pause longue (plus de 45 s) reprend là où tu t'es arrêté, grâce au replay du serveur.
  v.addEventListener('pause', () => { const it = queue[qi]; if (it && it.type === 'live' && !lv.busy && !v.ended) { lv.pausedAt = lvWall(t, v); lv.pausedReal = Date.now(); } });
  v.addEventListener('play', () => {
    const it = queue[qi];
    if (it && it.type === 'live' && lv.pausedAt && !lv.busy && Date.now() - lv.pausedReal > 45000 && canReplay(it)) playReplay(lv.pausedAt);
    lv.pausedAt = 0;
  });
  // Barre de progression : on fait glisser le point rouge ; la lecture se place au relâchement.
  const seek = $('.tch-seek', t), track = $('.tch-track', t);
  const at = (e) => { const r = track.getBoundingClientRect(); return Math.max(0, Math.min(1, (e.touches[0].clientX - r.left) / Math.max(1, r.width))); };
  const tip = h('<div class="tch-tip"></div>'); track.appendChild(tip);
  let lsT = 0, lsPlay = false;
  // Aperçu en direct : pendant le glissement la vidéo elle-même suit le doigt (en pause, un saut toutes les 110 ms, image-clé la plus proche si possible).
  const show = (f, live) => {
    $('.tch-fill', t).style.width = f * 100 + '%'; $('.tch-dot', t).style.left = f * 100 + '%';
    tip.textContent = fmt(f * v.duration); tip.style.left = f * 100 + '%'; tip.classList.add('on');
    const now = performance.now();
    if (live && now - lsT > 110) { lsT = now; const x = f * v.duration; if (v.fastSeek) v.fastSeek(x); else v.currentTime = x; }
  };
  // Direct : on fait glisser le point sur la barre du programme ; au relâchement, retour à cette heure (cache, replay) ou au direct.
  const liveAt = (f) => {
    const w = lvWindow(queue[qi]); if (!w) return 0;
    const T = w.start + f * (w.end - w.start);
    $('.tch-fill', t).style.width = f * 100 + '%'; $('.tch-dot', t).style.left = f * 100 + '%';
    tip.textContent = T >= nowSec() - 12 ? 'Direct' : hm(T); tip.style.left = f * 100 + '%'; tip.classList.add('on');
    t._lt = T; return T;
  };
  seek.addEventListener('touchstart', (e) => { if (queue[qi] && queue[qi].type === 'live' && t.classList.contains('lbar')) { t._drag = true; t._live = true; clearTimeout(osdT); liveAt(at(e)); return; } if (!v.duration || !isFinite(v.duration)) return; t._drag = true; clearTimeout(osdT); lsPlay = !v.paused; v.pause(); show(at(e), true); }, { passive: true });
  seek.addEventListener('touchmove', (e) => { if (t._drag) { if (t._live) liveAt(at(e)); else show(at(e), true); } }, { passive: true });
  seek.addEventListener('touchend', () => {
    if (!t._drag) return;
    if (t._live) { t._drag = false; t._live = false; tip.classList.remove('on'); lvSeekWall(t._lt); showOsd(); return; }
    const f = parseFloat($('.tch-fill', t).style.width) / 100;
    t._drag = false; tip.classList.remove('on'); v.currentTime = f * v.duration; if (lsPlay) v.play(); showOsd();
  }, { passive: true });
  seek.addEventListener('touchcancel', () => { if (t._live) { t._drag = false; t._live = false; tip.classList.remove('on'); showOsd(); return; } t._drag = false; tip.classList.remove('on'); if (lsPlay) v.play(); showOsd(); }, { passive: true });
}
// Audio et sous-titres : deux colonnes, le choix ne s'applique qu'avec « Appliquer » (comme sur Netflix mobile).
function langDialog() {
  if ($('.modal.langs', pv)) return;
  const tr = P.tracks();
  let a = tr.audio.map((x) => x.on).indexOf(true), s = tr.subs.map((x) => x.on).indexOf(true);
  if (a < 0 && tr.audio.length) a = 0;
  const m = h('<div class="modal langs"><div class="lg-cols"><div class="lg-col"><h3>Audio</h3><div class="lg-list a"></div></div><div class="lg-col"><h3>Sous-titres</h3><div class="lg-list s"></div></div></div><div class="lg-btns"><button class="lg-cancel">Annuler</button><button class="lg-ok">Appliquer</button></div></div>');
  const la = $('.lg-list.a', m), ls = $('.lg-list.s', m);
  const draw = () => {
    la.innerHTML = ''; ls.innerHTML = '';
    if (!tr.audio.length) la.appendChild(h('<p class="lg-none">Une seule piste audio sur ce flux.</p>'));
    tr.audio.forEach((x, i) => { const b = h(`<button class="lg-it${a === i ? ' on' : ''}"><i></i><span>${esc(x.name)}</span></button>`); b.onclick = () => { a = i; draw(); }; la.appendChild(b); });
    const off = h(`<button class="lg-it${s < 0 ? ' on' : ''}"><i></i><span>Désactivé</span></button>`); off.onclick = () => { s = -1; draw(); }; ls.appendChild(off);
    if (!tr.subs.length) ls.appendChild(h('<p class="lg-none">Aucun sous-titre sur ce flux.</p>'));
    tr.subs.forEach((x, i) => { const b = h(`<button class="lg-it${s === i ? ' on' : ''}"><i></i><span>${esc(x.name)}</span></button>`); b.onclick = () => { s = i; draw(); }; ls.appendChild(b); });
  };
  draw();
  const close = () => { m.remove(); showOsd(); };
  $('.lg-cancel', m).onclick = close;
  $('.lg-ok', m).onclick = () => { P.setTracks(a >= 0 ? a : null, s); close(); };
  m.addEventListener('click', (e) => { if (e.target === m || (e.target.classList && e.target.classList.contains('lg-cols'))) close(); }); // un clic à côté = annuler
  pv.appendChild(m);
}
// Série : liste des épisodes de la saison pour en choisir un pendant la lecture.
let npHidden = -1;
function episodesPanel() {
  if ($('.modal.panel', pv)) return;
  const p = h('<div class="modal panel"><h2>Épisodes</h2><div class="opts"></div></div>');
  const box = $('.opts', p);
  queue.forEach((e, n) => {
    const b = h(`<button data-f class="opt choice${n === qi ? ' on' : ''}" role="radio"><span>${esc(titleOf(e))}</span><i class="tick"></i></button>`);
    b.onclick = () => { p.remove(); qi = n; startItem(); };
    box.appendChild(b);
  });
  pv.appendChild(p);
  focus($('.choice.on', p) || $('.opt', p), false);
}
// Audio et sous-titres à la télécommande : liste à choisir avec OK, appliquée tout de suite (ni « Appliquer » ni « Annuler »), Retour ferme.
function avPanel() {
  if (!pv || $('.modal.panel', pv)) return;
  const p = h('<div class="modal panel"><h2>Audio et sous-titres</h2><div class="opts"></div></div>');
  const box = $('.opts', p);
  const draw = (keep) => {
    const rows0 = [...box.querySelectorAll('.opt')];
    const idx = keep ? rows0.indexOf(box.querySelector('.opt.focus')) : -1;
    const tr = P.tracks();
    const aOn = tr.audio.map((x) => x.on).indexOf(true), sOn = tr.subs.map((x) => x.on).indexOf(true);
    box.innerHTML = '';
    const row = (label, on, fn) => { const b = h(`<button data-f class="opt choice${on ? ' on' : ''}" role="radio"><span>${esc(label)}</span><i class="tick"></i></button>`); b.onclick = fn; box.appendChild(b); };
    box.appendChild(h('<h3 class="pn-h">Audio</h3>'));
    if (!tr.audio.length) box.appendChild(h('<p class="pn-none">Une seule piste audio sur ce flux.</p>'));
    tr.audio.forEach((x, i) => row(x.name, i === aOn || (aOn < 0 && i === 0), () => { P.setTracks(x.i, sOn < 0 ? -1 : tr.subs[sOn].i); draw(true); }));
    box.appendChild(h('<h3 class="pn-h">Sous-titres</h3>'));
    row('Désactivés', sOn < 0, () => { P.setTracks(null, -1); draw(true); });
    if (!tr.subs.length) box.appendChild(h('<p class="pn-none">Aucun sous-titre sur ce flux.</p>'));
    tr.subs.forEach((x, i) => row(x.name, i === sOn, () => { P.setTracks(null, x.i); draw(true); }));
    if (osubReady() && queue[qi] && queue[qi].type !== 'live') {
      box.appendChild(h('<h3 class="pn-h">Sous-titres en ligne</h3>'));
      const msg = h('<p class="pn-none"></p>');
      SUB_LANGS.forEach(([l, nm]) => {
        const b = h(`<button data-f class="opt"><span>Charger : ${esc(nm)}</span></button>`);
        b.onclick = async () => {
          msg.textContent = 'Recherche en cours…';
          const ref = await subRef(queue[qi]);
          const r = ref ? await onlineSubtitle(ref, l) : { msg: 'Titre non reconnu : pas de sous-titre en ligne' };
          if (r.u) {
            if (!(await P.addSubtitles([{ l, u: r.u }], true))) { msg.textContent = 'Le navigateur n’a pas pu récupérer ce fichier (accès refusé par le serveur)'; return; }
            const t2 = P.tracks(), k = t2.subs.findIndex((x) => /en ligne/.test(x.name) && x.name.indexOf(nm) === 0);
            if (k >= 0) P.setTracks(null, t2.subs[k].i);
            draw(false);
          } else msg.textContent = r.msg;
        };
        box.appendChild(b);
      });
      box.appendChild(msg);
    }
    const rows = box.querySelectorAll('.opt');
    focus((idx >= 0 && rows[idx]) || box.querySelector('.choice.on') || rows[0], false);
  };
  pv.appendChild(p);
  draw(false);
}
// Réglages (roue) : qualité de l'image + sous-titres activés ou non. Le choix des pistes est dans « Audio et sous-titres ».
function settingsPanel() {
  const it = queue[qi];
  if (!it || $('.modal.panel', pv)) return;
  const p = h('<div class="modal panel"><h2>Réglages</h2><div class="opts"></div></div>');
  const box = $('.opts', p);
  const close = () => { p.remove(); showOsd(); };
  const cur = chosen(it);
  if (cur && it.vars && it.vars.length > 1) {
    box.appendChild(h(`<h3 class="pn-h">${it.type === 'movie' ? 'Version du film' : 'Qualité de l’image'}</h3>`));
    it.vars.forEach((v) => {
      const b = h(`<button data-f class="opt choice${v.id === cur.id ? ' on' : ''}" role="radio"><span>${esc(v.label)}${it.type === 'movie' ? '' : `<small>${v.h >= 2160 ? '2160p' : v.h + 'p'}</small>`}</span><i class="tick"></i></button>`);
      b.onclick = () => { p.remove(); if (v.id !== cur.id) { const at = it.type === 'movie' ? $('video', pv).currentTime : 0; rememberQ(it, v.id); startItem(at); } else showOsd(); };
      box.appendChild(b);
    });
  }
  const tr = P.tracks();
  if (tr.subs.length) {
    const on = tr.subs.some((x) => x.on);
    box.appendChild(h('<h3 class="pn-h">Sous-titres</h3>'));
    [[true, 'Activés'], [false, 'Désactivés']].forEach((o) => {
      const b = h(`<button data-f class="opt choice${on === o[0] ? ' on' : ''}" role="radio"><span>${o[1]}</span><i class="tick"></i></button>`);
      b.onclick = () => {
        if (o[0]) { const t = P.tracks(); P.setTracks(null, t.subs.length ? t.subs[0].i : 0); }
        else P.setTracks(null, -1);
        close();
      };
      box.appendChild(b);
    });
  }
  pv.appendChild(p);
  focus($('.choice.on', p) || $('.opt', p), false);
}
// Qualités d'une chaîne : changer de qualité = changer de flux, la chaîne reste la même.
function qualityPanel() {
  const it = queue[qi], cur = chosen(it);
  if (!cur || $('.modal.panel', pv)) return;
  const p = h(`<div class="modal panel"><h2>${it.type === 'movie' ? 'Version du film' : 'Qualité de la chaîne'}</h2><div class="opts"></div></div>`);
  const box = $('.opts', p);
  it.vars.forEach((v) => {
    const b = h(`<button data-f class="opt choice${v.id === cur.id ? ' on' : ''}" role="radio"><span>${esc(v.label)}${it.type === 'movie' ? '' : `<small>${v.h >= 2160 ? '2160p' : v.h + 'p'}</small>`}</span><i class="tick"></i></button>`);
    b.onclick = () => { p.remove(); if (v.id !== cur.id) { const at = it.type === 'movie' ? $('video', pv).currentTime : 0; rememberQ(it, v.id); startItem(at); } };
    box.appendChild(b);
  });
  pv.appendChild(p);
  focus($('.choice.on', p) || $('.opt', p), false);
}
// Carte « Épisode suivant » dès le générique de fin (appris par série ; sinon 3 % de la durée, entre 25 et 75 s) ; avec l'enchaînement automatique, lecture 8 s plus tard.
function updateNextUp(v, it) {
  const c = $('.nextup', pv);
  const left = v.duration - v.currentTime;
  const lead = skGet(it).cr || Math.max(25, Math.min(75, Math.round(v.duration * 0.03)));
  const due = it.type !== 'live' && qi < queue.length - 1 && v.duration > 120 && left <= lead && npHidden !== qi;
  if (!due) { npAt = -1; if (!c.classList.contains('hidden')) c.classList.add('hidden'); return; }
  if (npAt < 0) npAt = v.currentTime;
  const wait = Math.max(0, Math.ceil(8 - (v.currentTime - npAt)));
  $('b', c).textContent = titleOf(queue[qi + 1]);
  $('span', c).textContent = st.autoNext ? 'Lecture dans ' + wait + ' s' : '';
  if (c.classList.contains('hidden')) { c.classList.remove('hidden'); }
  if (st.autoNext && wait === 0 && !v.paused) { npAt = -1; go(1); }
}
function showOsd() {
  const o = $('.osd', pv), x = $('.p-close', pv), t = $('.tch', pv);
  o.classList.add('on'); x.classList.add('on'); t.classList.add('on');
  tchSync();
  clearTimeout(osdT);
  osdT = setTimeout(() => { const v = $('video', pv); if (touchUi() && v && v.paused && !t.classList.contains('locked')) return; o.classList.remove('on'); x.classList.remove('on'); t.classList.remove('on'); }, 4000);
}
const fmt = (s) => { s = Math.max(0, s | 0); const m = (s / 60) | 0; return `${(m / 60) | 0 ? ((m / 60) | 0) + ':' : ''}${String(m % 60).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`; };
function onTime() {
  const v = $('video', pv), it = queue[qi];
  if (it.type === 'live' || !v.duration) return;
  $('.bar-fill', pv).style.width = (v.currentTime / v.duration) * 100 + '%';
  $('.osd-time', pv).textContent = `${fmt(v.currentTime)} / ${fmt(v.duration)}`;
  tchSync();
  updateNextUp(v, it);
  const now = Date.now();
  if (now - saveT > 10000) {
    saveT = now;
    saveProgress(it, v.currentTime, v.duration, queue[qi + 1]);
  }
}
const strip = (i) => { const { tmdb, _t, ...r } = i; return r; };
function closePlayer() { const pan = $('.modal.panel', pv); if (pan) pan.remove(); P.stop(); pv.remove(); delete panes.home; const v = $('#main'); if (tab === 'home' && v) showTab('home'); backToCard(); }
function playerOpen() { return pv && pv.isConnected; }

onLongOk((c) => { if (c && c._resume && !playerOpen() && !$('.modal')) resumeMenu(c); });
onKey((k) => {
  const anim = document.querySelector('.intro:not(.upd):not(.out)');
  if (anim) { if (k === 'ok' || k === 'back') anim.click(); return true; }
  // Touche Menu ou Info sur une affiche de « Poursuivre la lecture » : menu pour la retirer.
  if (k === 'menu' && !playerOpen() && !$('.modal')) {
    const c = current();
    if (c && c._item && c._resume && c.classList.contains('card')) { resumeMenu(c); return true; }
  }
  if (!playerOpen() || $('.modal.panel')) return false;
  const v = $('video', pv), it = queue[qi], live = it.type === 'live';
  if (!$('.p-err', pv).classList.contains('hidden') && k === 'ok') { startItem(); return true; }
  if (k === 'cc') { avPanel(); return true; } // touche « sous-titres » de la télécommande
  // Carte « Épisode suivant » affichée : OK enchaîne tout de suite (comme dans l'app Android et sous Windows), Retour l'ignore (goBack).
  if (k === 'ok' && !$('.nextup', pv).classList.contains('hidden')) { go(1); return true; }
  showOsd();
  if (k === 'ok' || k === 'play' || k === 'pause') { v.paused ? v.play() : v.pause(); return true; }
  if (k === 'left' || k === 'rw') { if (!live) holdSeek(v, -1); return true; }
  if (k === 'right' || k === 'ff') { if (!live) holdSeek(v, 1); return true; }
  if (k === 'up') { if (live) go(-1); return true; }
  if (k === 'down') { if (live) go(1); else if (!touchUi()) avPanel(); return true; } // film ou série : bas = audio et sous-titres (comme sur l'app Android TV)
  return false;
});
onMenu(() => { if (playerOpen() && !$('.modal.panel')) panel(); });
const goBack = () => {
  const anim = document.querySelector('.intro:not(.upd):not(.out)'); if (anim) return anim.click();
  const cf = $('.modal.confirm'); if (cf) return cf._close();
  const pan = $('.modal.panel, .modal.langs'); if (pan) return pan.remove();
  if (playerOpen()) { const nu = $('.nextup', pv); if (nu && !nu.classList.contains('hidden')) return $('.np-skip', pv).click(); return closePlayer(); }
  const u = $('.modal.update'); if (u) return u._close();
  const ab = $('.modal.about'); if (ab) return ab._close();
  const sn = $('.modal.seasons'); if (sn) return sn._close();
  const wn = $('.modal.whatsnew'); if (wn) return wn._close();
  const po = $('.modal.pickopt'); if (po) return po._close();
  const cp = $('.modal.catpick'); if (cp) return cp._close();
  const dm = document.querySelectorAll('.modal.detail'), m = dm[dm.length - 1]; if (m) return m._back ? m._back() : m._close(); // la fiche ou l'acteur du dessus : Retour revient à la précédente s'il y en a une
  // Téléphone : comme toute appli Android, Retour depuis un autre onglet ramène à l'accueil, puis depuis l'accueil quitte l'appli.
  if (!isTv && matchMedia('(max-width:640px)').matches) {
    if (!$('.topbar')) return 'exit';
    if (tab !== 'home') { showTab('home'); const mn = $('#main'); if (mn) mn.scrollTop = 0; return; }
    return 'exit';
  }
  const t = document.querySelector('.tab.focus'); if (!t && $('.topbar') && !toMenu()) focus($('.tab.active') || $('.tab'));
};
onBack(goBack);
onNativeBack(goBack);
// Téléphone (navigateur ou appli installée depuis le site) : le geste Retour d'Android passe par l'historique ; une entrée est ajoutée
// au premier toucher (sinon Chrome l'ignore) et on la remet à chaque Retour tant qu'il reste une fiche, le lecteur ou un autre onglet à fermer.
if (!isNative && !isTv && navigator.maxTouchPoints > 0 && window.history && history.pushState) {
  let armed = false;
  const arm = () => { if (armed) return; armed = true; history.pushState({ ptv: 1 }, ''); };
  addEventListener('pointerdown', arm, { once: true, passive: true });
  addEventListener('popstate', () => {
    if (!armed) return;
    if (goBack() === 'exit') { armed = false; history.back(); } else history.pushState({ ptv: 1 }, '');
  });
}

// ---------- recherche ----------
let searchCat = null, searchIdx = null, lastQuery = '';
const allItems = () => [...cat.movies, ...cat.series, ...cat.live];
let building = null; // { cat, job } : index en cours de construction en arrière-plan
function index() {
  if (searchCat !== cat) {
    searchCat = cat;
    if (building && building.cat === cat) { searchIdx = building.job.now(); building = null; } // on cherche avant la fin : on termine ce qui reste
    else searchIdx = createIndex(allItems(), titleOf2);
  }
  return searchIdx;
}
// Construit l'index de recherche en arrière-plan, par tranches : la première frappe ne fige plus l'écran.
function prepareIndex() {
  const c = cat;
  if (!c || searchCat === c || (building && building.cat === c)) return;
  const job = indexBuilder(allItems(), titleOf2);
  building = { cat: c, job };
  job.promise.then((idx) => {
    if (building && building.job === job) building = null;
    if (cat === c && searchCat !== c) { searchCat = c; searchIdx = idx; }
  });
}
// Résolue quand l'index de recherche du catalogue courant est prêt (le construit en arrière-plan s'il ne l'est pas encore).
function indexReady() {
  prepareIndex();
  const c = cat;
  if (searchCat === c) return Promise.resolve();
  return building && building.cat === c ? building.job.promise.then(() => {}, () => {}) : Promise.resolve();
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
function searchView(main) {
  prepareIndex();
  if (document.documentElement.classList.contains('side')) return searchViewTv(main);
  const v = h(`<section class="search"><h2 class="s-title">Rechercher</h2><input data-f type="search" placeholder="Film, série, chaîne ou match…" value="${esc(lastQuery)}" autocapitalize="off" autocorrect="off" spellcheck="false" autocomplete="off">
    <h3 class="s-sub"></h3><p class="meta"></p><div class="grid"></div></section>`);
  main.appendChild(v);
  const input = $('input', v), info = $('.meta', v), grid = $('.grid', v);
  wireCards(grid);
  let wait = 0, remote = 0, ctrl = null, shown = [], base = [];
  const ps = progSearch((q) => q === lastQuery && v.isConnected, () => draw(base, true));
  // Sans recherche : « Séries et films suggérés » (derniers ajouts du catalogue), pour que la page ne soit jamais vide.
  const suggested = () => { const l = [].concat(cat.movies, cat.series), n = l.filter((x) => x.added); return n.length >= 12 ? top(n, 24, byAdded) : l.slice(0, 24); };
  const sub = $('.s-sub', v);
  const draw = (items0, done) => {
    base = items0;
    const idle = lastQuery.length < 2;
    sub.textContent = idle ? 'Séries et films suggérés' : '';
    const items = idle ? suggested() : items0.concat(ps.hits(lastQuery, items0));
    done = done && !ps.busy();
    // Rien à redessiner si la liste n'a pas changé (évite de perdre la sélection).
    if (items.length !== shown.length || items.some((it, i) => it !== shown[i])) {
      shown = items; grid.innerHTML = '';
      const f = document.createDocumentFragment();
      items.forEach((it) => { const c = cardEl(it); if (it.type === 'live') c.classList.add('live'); textCol(c); f.appendChild(c); });
      grid.appendChild(f);
    }
    info.textContent = lastQuery.length < 2 ? '' : items.length ? '' : done ? 'Aucun résultat.' : 'Recherche…';
  };
  const run = () => {
    clearTimeout(remote); if (ctrl) ctrl.abort();
    const q = (lastQuery = input.value.trim());
    ps.start(q);
    if (q.length < 2) { peopleSection(v, null); return draw([]); }
    const search = index();
    const local = search(q);
    const online = !!tmdbKey.get() && q.length >= 3;
    draw(local.map((r) => r.item), !online);
    if (!online) return;
    remote = setTimeout(async () => {
      ctrl = window.AbortController ? new AbortController() : null;
      const [alts, people] = await Promise.all([altTitles(q, ctrl && ctrl.signal), searchPeople(q, ctrl && ctrl.signal)]);
      if (q !== lastQuery || !v.isConnected) return;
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
  run();
  focus(input, false);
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
  let q = lastQuery || '', wait = 0, remote = 0, ctrl = null, shown = [], base = [], kind = 'all';
  const ps = progSearch((x) => x === lastQuery && v.isConnected, () => draw(base, true));
  // Filtres : tout, films, séries, chaînes (boutons créés une fois, seuls leur libellé et leur présence changent : la sélection n'est jamais perdue).
  const fl = $('.tvs-filters', v), chips = {};
  [['all', 'Tout'], ['movie', 'Films'], ['series', 'Séries'], ['live', 'TV']].forEach(([k, l]) => {
    const b = h(`<button data-f class="btn chip g hidden"></button>`); b._l = l;
    b.onclick = () => { kind = k; draw(base, true); };
    chips[k] = b; fl.appendChild(b);
  });
  const paint = () => { field.textContent = q || 'Film, série ou chaîne'; field.classList.toggle('ph', !q); };
  const recentQ = () => kv.get('recentQ', []);
  const keepQ = () => { const t = q.trim(); if (t.length < 2) return; kv.set('recentQ', [t].concat(recentQ().filter((x) => x !== t)).slice(0, 8)); };
  grid.addEventListener('click', (e) => { if (e.target.closest && e.target.closest('.card')) keepQ(); });
  // Sans recherche : les derniers ajouts du catalogue, pour que la page ne soit jamais vide.
  const fresh = () => top([].concat(cat.movies, cat.series).filter((x) => x.added), 24, byAdded);
  const draw = (items0, done) => {
    const idle = q.trim().length < 2;
    ttl.textContent = idle ? 'Ajoutés récemment' : 'Résultats';
    base = items0;
    const every = idle ? fresh() : items0.concat(ps.hits(lastQuery, items0));
    done = done && !ps.busy();
    const cnt = { movie: 0, series: 0, live: 0 };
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
      items.forEach((it) => { const c = cardEl(it); if (it.type === 'live') c.classList.add('live'); f.appendChild(c); });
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
    lastQuery = q.trim();
    ps.start(lastQuery);
    if (lastQuery.length < 2) { peopleSection($('.tvs-res', v), null); draw([]); return suggest([]); }
    const search = index();
    const local = search(lastQuery);
    const online = !!tmdbKey.get() && lastQuery.length >= 3;
    draw(local.map((r) => r.item), !online);
    suggest(local.map((r) => r.item));
    if (!online) return;
    const mine = lastQuery;
    remote = setTimeout(async () => {
      ctrl = window.AbortController ? new AbortController() : null;
      const [alts, people] = await Promise.all([altTitles(mine, ctrl && ctrl.signal), searchPeople(mine, ctrl && ctrl.signal)]);
      if (mine !== lastQuery || !v.isConnected) return;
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

// ---------- réglages ----------
// Chaque réglage : libellé, explication courte, valeurs possibles (cliquer fait défiler), affichage.
const yesNo = (v) => (v ? 'Oui' : 'Non');
const OPT = {
  // kind : 'switch' = oui/non (interrupteur) ; 'seg' = quelques valeurs courtes côte à côte ; 'pick' = liste de choix longs.
  audioMode: { kind: 'pick', label: 'Langue et sous-titres', hint: 'Choisie automatiquement pour chaque film', vals: ['auto', 'vf', 'vo', 'vostfr'], fmt: (v) => ({ auto: 'Auto (VO sous-titrée si étrangère)', vf: 'Toujours en français', vo: 'Version originale', vostfr: 'VO + sous-titres français' }[v]), sub: (v) => ({ auto: 'La VO est sous-titrée en français si la langue d’origine n’est pas le français', vf: 'Audio français quand il existe', vo: 'Audio d’origine, sans sous-titres', vostfr: 'Audio d’origine avec sous-titres français' }[v]) },
  subSize: { kind: 'seg', label: 'Taille', vals: ['s', 'm', 'l', 'xl'], fmt: (v) => ({ s: 'Petite', m: 'Normale', l: 'Grande', xl: 'Très grande' }[v]), seg: (v) => ({ s: 'Petite', m: 'Normale', l: 'Grande', xl: 'Géante' }[v]) },
  subColor: { kind: 'seg', label: 'Couleur', vals: ['white', 'yellow'], fmt: (v) => ({ white: 'Blanc', yellow: 'Jaune' }[v]) },
  subBg: { kind: 'seg', label: 'Fond', vals: ['outline', 'shadow', 'box'], fmt: (v) => ({ outline: 'Contour', shadow: 'Ombre', box: 'Bandeau' }[v]) },
  autoNext: { kind: 'switch', label: 'Épisode suivant automatique', hint: 'Enchaîne sans rien toucher à la fin d’un épisode' },
  maxQuality: { kind: 'seg', label: 'Qualité maximale', hint: 'Limite la résolution pour économiser la connexion. Auto : Full HD au maximum (choisis 4K pour aller au-delà)', vals: [0, 480, 720, 1080, 2160], fmt: (v) => (v ? v + 'p' : 'Auto'), seg: (v) => (v === 2160 ? '4K' : v ? v + 'p' : 'Auto') },
  // Une seule option pour l'animation de démarrage et son son.
  intro: {
    kind: 'seg', label: 'Animation de démarrage', vals: ['sound', 'silent', 'off'], fmt: (v) => ({ sound: 'Avec le son', silent: 'Sans le son', off: 'Désactivée' }[v]), seg: (v) => ({ sound: 'Avec le son', silent: 'Sans le son', off: 'Aucune' }[v]),
    get: () => (st.intro === false ? 'off' : st.introSound === false ? 'silent' : 'sound'),
    set: (v) => { st.intro = v !== 'off'; st.introSound = v === 'sound'; },
  },
  menu: { kind: 'seg', label: 'Menu', hint: 'Auto : barre latérale sur télévision', vals: ['auto', 'top', 'side'], fmt: (v) => ({ auto: 'Auto', top: 'Barre du haut', side: 'Barre latérale' }[v]), seg: (v) => ({ auto: 'Auto', top: 'En haut', side: 'Sur le côté' }[v]) },
  lowPower: { kind: 'switch', label: 'Animations réduites', hint: 'Pour les anciennes TV et appareils lents' },
  buffer: { kind: 'seg', label: 'Mémoire tampon', hint: 'Plus elle est grande, moins la vidéo saccade (démarrage plus lent)', vals: [0, 10, 20, 30, 60, 90], fmt: (v) => (v ? v + ' s' : 'Auto') },
  liveFormat: { kind: 'seg', label: 'Format du direct', hint: 'Auto : HLS, puis MPEG-TS en cas de problème', vals: ['auto', 'm3u8', 'ts'], fmt: (v) => ({ auto: 'Auto', ts: 'MPEG-TS', m3u8: 'HLS' }[v]) },
  thumbs: { kind: 'switch', label: 'Aperçus d’images', hint: 'Image du film pendant l’avance à la télécommande. Ouvre une brève 2ᵉ connexion au serveur : à activer seulement si ton abonnement le permet' },
  engine: { kind: 'seg', label: 'Moteur vidéo', hint: 'ExoPlayer par défaut ; VLC lit certains flux difficiles (réservé à Android)', vals: ['exo', 'vlc'], fmt: (v) => ({ exo: 'ExoPlayer', vlc: 'VLC' }[v]) },
  aspect: { kind: 'seg', label: 'Format de l’image', vals: ['contain', 'cover', 'fill'], fmt: (v) => ({ contain: 'Ajusté', cover: 'Remplir', fill: 'Étiré' }[v]) },
};
// Enregistre une valeur de réglage et prévient l'appelant.
function applyOpt(key, val, onChange) {
  const o = OPT[key];
  if (o.set) o.set(val); else st[key] = val;
  settings.set(st);
  document.documentElement.classList.toggle('low', st.lowPower);
  if (key === 'menu') applyMenu();
  onChange && onChange(key);
}
// Un réglage = le contrôle qui lui convient : interrupteur, sélecteur à segments ou liste de choix.
function optButton(key, onChange) {
  const o = OPT[key];
  const get = o.get || (() => st[key]);
  const label = `<span>${o.label}${o.hint ? '<small>' + o.hint + '</small>' : ''}</span>`;
  if (o.kind === 'switch') {
    const b = h(`<button data-f class="opt sw" role="switch">${label}<i class="knob"></i></button>`);
    const draw = () => { const on = !!get(); b.classList.toggle('on', on); b.setAttribute('aria-checked', on ? 'true' : 'false'); };
    draw();
    b.onclick = () => { applyOpt(key, !get(), onChange); draw(); };
    return b;
  }
  if (o.kind === 'seg') {
    const row = h(`<div class="opt ctl">${label}<div class="seg" role="radiogroup"></div></div>`);
    const seg = $('.seg', row), btns = [];
    const draw = () => btns.forEach((x) => { const on = x._v === get(); x.classList.toggle('on', on); x.setAttribute('aria-checked', on ? 'true' : 'false'); });
    o.vals.forEach((v) => {
      const x = h('<button data-f class="segb" role="radio"></button>');
      x.textContent = (o.seg || o.fmt)(v); x._v = v;
      x.onclick = () => { applyOpt(key, v, onChange); draw(); };
      btns.push(x); seg.appendChild(x);
    });
    draw();
    return row;
  }
  const b = h(`<button data-f class="opt pick">${label}<b></b><em class="chev">›</em></button>`);
  const draw = () => ($('b', b).textContent = o.fmt(get()));
  draw();
  b.onclick = () => chooseOpt(key, () => { draw(); onChange && onChange(key); }, b);
  return b;
}
// Liste de choix en plein écran (réglages à valeurs longues) : coche sur la valeur actuelle, Retour pour fermer.
function chooseOpt(key, done, from) {
  const o = OPT[key], get = o.get || (() => st[key]);
  const m = h(`<div class="modal pickopt pop"><div class="cp-in"><div class="cp-head"><h2>${o.label}</h2><button data-f class="btn d-close" aria-label="Fermer">✕</button></div><div class="cp-list scroll-y"></div></div></div>`);
  const list = $('.cp-list', m);
  const last = from || current();
  m._close = () => { m.remove(); if (last && last.isConnected) focus(last); };
  o.vals.forEach((v) => {
    const b = h(`<button data-f class="opt choice${get() === v ? ' on' : ''}" role="radio"><span>${esc(o.fmt(v))}${o.sub ? '<small>' + esc(o.sub(v)) + '</small>' : ''}</span><i class="tick"></i></button>`);
    b.onclick = () => { applyOpt(key, v); done(); m._close(); };
    list.appendChild(b);
  });
  app.appendChild(m);
  $('.d-close', m).onclick = m._close;
  outsideClose(m);
  focus($('.choice.on', m) || $('.choice', m));
}
// Ligne d'action (ouvre un écran ou lance une opération) : même allure que les réglages.
function actionRow(label, value, fn, cls) {
  const b = h(`<button data-f class="opt ${cls || ''}"><span>${label}</span><b>${value || ''}</b></button>`);
  b.onclick = () => fn(b);
  return b;
}
const buildLabel = () => (Number(import.meta.env.VITE_BUILD) ? '1.0.' + Number(import.meta.env.VITE_BUILD) : 'locale');
// Fenêtre de lecture (texte `data-rd` qui défile aux flèches haut / bas, voir nav.js) : un dégradé et une flèche en bas signalent une suite tant que le texte n'est pas au bout.
function readMore(m) {
  const box = $('[data-rd]', m), card = box.parentNode;
  const upd = () => card.classList.toggle('rd-more', box.scrollTop + box.clientHeight < box.scrollHeight - 4);
  box.addEventListener('scroll', upd);
  upd();
  return upd;
}
// Fenêtre « Nouveautés » : ce qui a changé dans les dernières versions (notes écrites à la publication).
async function whatsNewView() {
  if (installedBuild) { kv.set('seenBuild', installedBuild); renderUpdate(); }
  const m = h('<div class="modal whatsnew pop"><div class="cp-in"><div class="cp-head"><h2>Nouveautés</h2><button data-f class="btn d-close" aria-label="Fermer">✕</button></div><div class="upd-notes cp-list scroll-y" data-rd></div><i class="rd-fade"></i></div></div>');
  const last = current();
  m._close = () => { m.remove(); if (last && last.isConnected) focus(last); };
  app.appendChild(m);
  $('.d-close', m).onclick = m._close;
  outsideClose(m);
  focus($('.d-close', m));
  const box = $('.upd-notes', m), more = readMore(m);
  box.classList.remove('hidden'); box.textContent = 'Chargement…';
  const l = await releaseNotes(0, 10);
  if (!m.parentNode) return;
  if (l.length) fillNotes(box, l); else box.textContent = 'Aucune note de version pour l’instant.';
  more();
}
function aboutView() {
  const m = h(`<div class="modal about pop"><div class="ab-in"><div class="cp-head"><h1 class="wm">${wordmark()}</h1><button data-f class="btn d-close" aria-label="Fermer">✕</button></div><div class="ab-body scroll-y" data-rd>
    <p>Potimarron TV est un lecteur. Il ne fournit, n’héberge et ne recommande aucun contenu : tu dois disposer des droits sur les flux que tu lis.</p>
    <p>Version ${Number(import.meta.env.VITE_BUILD) ? '1.0.' + Number(import.meta.env.VITE_BUILD) : 'locale'}. Logiciel libre sous licence GPL-3.0, code source sur GitHub (Cocolegeek/IPTV_MAX_HOMEMADE).</p>
    <h3>Données</h3>
    <p>Ce produit utilise l’API de TMDB mais n’est ni approuvé ni certifié par TMDB. Affiches, visuels, synopsis, distributions et avis : The Movie Database (themoviedb.org).</p>
    <p>Vignettes d’épisodes et de programmes : TVmaze (tvmaze.com, licence CC BY-SA).</p>
    <h3>Composants</h3>
    <p>ExoPlayer / Media3 (Apache-2.0), FFmpeg (GPL-3.0), VLC / libVLC (LGPL-2.1+), mpv (GPL-2.0+), Capacitor et Electron (MIT), hls.js et mpegts.js (Apache-2.0), polices Plus Jakarta Sans et Audiowide (SIL OFL 1.1). Détail dans NOTICE.md du dépôt.</p>
    </div><i class="rd-fade"></i></div></div>`);
  app.appendChild(m);
  readMore(m);
  const last = current();
  m._close = () => { m.remove(); if (last && last.isConnected) focus(last); };
  $('.d-close', m).onclick = m._close;
  outsideClose(m);
  focus($('.d-close', m));
}
// Compte OpenSubtitles (gratuit) : clé d'API, identifiant, mot de passe, gardés seulement sur cet appareil.
function osubDialog(done) {
  const c = osub.custom();
  const f = (id, label, type, val, ph) => `<label class="os-l">${label}</label><input data-f class="cp-q os-${id}" type="${type}" value="${esc(val || '')}" placeholder="${esc(ph || '')}" autocomplete="off" autocapitalize="off" spellcheck="false">`;
  const m = h(`<div class="modal confirm pop"><div class="cp-in"><div class="cp-head"><h2>Sous-titres en ligne</h2></div>
    <p class="meta cf-t">Dans le lecteur, « Sous-titres en ligne » charge un sous-titre français, anglais ou espagnol à la demande. Il faut une clé d’API OpenSubtitles (gratuite, opensubtitles.com → Consumers) sauf si l’application en contient déjà une. Identifiant et mot de passe sont facultatifs : ils relèvent le quota quotidien.</p>
    ${f('key', 'Clé d’API', 'text', c.key, osub.get().key && !c.key ? 'Clé de l’application' : '')}${f('user', 'Identifiant (facultatif)', 'text', c.user)}${f('pass', 'Mot de passe (facultatif)', 'password', c.pass)}
    <p class="meta os-msg" style="min-height:1.4em"></p>
    <div class="cf-b"><button data-f class="btn os-rm">Effacer</button><button data-f class="btn os-test">Tester</button><button data-f class="btn cf-ok os-ok">Enregistrer</button></div></div></div>`);
  const last = current();
  app.appendChild(m);
  const val = (k) => $('.os-' + k, m).value.trim();
  const save = () => osub.set({ key: val('key'), user: val('user'), pass: $('.os-pass', m).value });
  m._close = () => { m.remove(); if (last && last.isConnected) focus(last, false); };
  $('.os-ok', m).onclick = () => { save(); m._close(); done(last); };
  $('.os-rm', m).onclick = () => { osub.set({}); m._close(); done(last); };
  $('.os-test', m).onclick = async () => { const msg = $('.os-msg', m); save(); msg.textContent = 'Test en cours…'; const r = await testLogin(); msg.textContent = r.ok ? 'Connexion réussie ✓' : '✗ ' + r.msg; };
  outsideClose(m);
  focus($('.os-key', m), false);
}
function settingsView(main) {
  // Écran épuré : seulement ce qui relève d'un choix personnel. Le reste a une bonne valeur par défaut (épisode suivant
  // automatique, menu selon l'appareil, tampon, format du direct…) et se règle, si besoin, dans « Avancé ».
  const v = h('<section class="settings"><h1>Réglages</h1></section>');
  v.appendChild(updateCard());
  const section = (title) => { const d = h(`<div class="sec-box"><h2 class="sec">${title}</h2></div>`); v.appendChild(d); return d; };
  const lect = section('Lecture');
  ['audioMode', 'maxQuality'].forEach((k) => lect.appendChild(optButton(k)));
  lect.appendChild(actionRow('Sous-titres en ligne (OpenSubtitles)', osubReady() ? (osubAccount() ? 'Compte relié ✓' : 'Activé ✓') : 'Clé à saisir ›', (btn) => osubDialog(() => { $('b', btn).textContent = osubReady() ? (osubAccount() ? 'Compte relié ✓' : 'Activé ✓') : 'Clé à saisir ›'; })));
  // Sous-titres : seulement là où l'application les affiche elle-même (Android et Windows).
  if (isNative || window.fluxDesktop) {
    const sb = section('Sous-titres');
    ['subSize', 'subColor', 'subBg'].forEach((k) => sb.appendChild(optButton(k)));
  }
  const app_ = section('Application');
  app_.appendChild(optButton('intro'));
  app_.appendChild(actionRow('Nouveautés', justUpdated() ? '<i class="new-dot">Nouveau</i>' : '›', whatsNewView));
  app_.appendChild(actionRow('À propos et licences', '›', aboutView));
  const cpt = section('Compte');
  const host = acct && acct.server ? String(acct.server).replace(/^https?:\/\//i, '').replace(/[\/?#].*$/, '') : '';
  cpt.appendChild(actionRow('Se déconnecter', esc(acct && acct.demo ? 'Mode démonstration' : host), () => confirmPop('Se déconnecter ?', 'Tu devras saisir de nouveau tes identifiants. Le catalogue gardé sur cet appareil sera effacé.', 'Se déconnecter', () => { idbSet(ckey(), null); account.clear(); acct = null; loginView(); }), 'danger'));
  // Réglages techniques : repliés par défaut pour garder l'écran net.
  const adv = section('');
  const advBody = h('<div class="adv hidden"></div>');
  (isPhone ? [] : ['menu']).concat(['lowPower', 'buffer', 'liveFormat']).concat(isNative && !window.fluxDesktop ? ['thumbs', 'engine'] : []).forEach((k) => advBody.appendChild(optButton(k)));
  // Le catalogue se met à jour seul au plus toutes les 3 h ; ce bouton force la vérification (visible à l'onglet suivant ouvert).
  if (!(acct && acct.demo)) advBody.appendChild(actionRow('Actualiser le catalogue', 'Nouveautés du serveur', (b) => {
    const m = kv.get('catAt', {}); delete m[ckey()]; kv.set('catAt', m);
    b.querySelector('b').textContent = 'En cours…';
    refreshCatalog().then(() => { b.querySelector('b').textContent = pending ? 'Prêt : s’applique au prochain onglet' : 'Déjà à jour'; });
  }));
  advBody.appendChild(actionRow('Vider le cache', 'Catalogue et affiches', (b) => { localStorage.removeItem('tmdbCache'); idbSet(ckey(), null); b.querySelector('b').textContent = 'Cache vidé'; }));
  const toggle = actionRow('Avancé', '▾', (b) => { const open = advBody.classList.toggle('hidden') === false; b.querySelector('b').textContent = open ? '▴' : '▾'; if (open) focus($('.opt', advBody), true); }, 'adv-toggle');
  adv.appendChild(toggle);
  adv.appendChild(advBody);
  main.appendChild(v);
  focus($('.upc-go:not(.hidden)', v) || $('.opt', v), false);
}
// Touche Menu (télécommande) : réglages du lecteur = qualité de l'image, format, sous-titres activés ou non ; « Audio et sous-titres » ouvre le choix des pistes.
function panel() {
  const p = h('<div class="modal panel"><h2>Réglages du lecteur</h2><div class="opts"></div></div>');
  const host = $('.opts', p);
  const tr = P.tracks();
  if (tr.audio.length > 1 || tr.subs.length) {
    const b = h('<button data-f class="opt"><span>Audio et sous-titres</span><b>›</b></button>');
    b.onclick = () => { p.remove(); avPanel(); };
    host.appendChild(b);
  }
  ['maxQuality', 'aspect'].forEach((key) => host.appendChild(optButton(key, (k) => {
    const v = $('video', pv);
    if (k === 'aspect') v.style.objectFit = st.aspect;
    if (k === 'maxQuality') P.setQuality(st.maxQuality);
  })));
  if (tr.subs.length) {
    const sw = h('<button data-f class="opt"><span>Sous-titres</span><b></b></button>');
    const paint = () => { $('b', sw).textContent = P.tracks().subs.some((x) => x.on) ? 'Activés' : 'Désactivés'; };
    sw.onclick = () => { const t = P.tracks(); if (t.subs.some((x) => x.on)) P.setTracks(null, -1); else P.setTracks(null, t.subs[0].i); paint(); };
    paint();
    host.appendChild(sw);
  }
  pv.appendChild(p); focus($('.opt', p), false);
}

// ---------- mise à jour ----------
// Une carte en tête des Réglages dit tout : version installée, état de la vérification, ce qui change, progression, bouton. Rien ne s'ouvre tout seul ;
// une pastille rouge sur les Réglages signale seulement qu'une version attend. Android : télécharge l'APK puis ouvre l'installateur d'Android.
// Windows : télécharge en arrière-plan, puis « Redémarrer et installer » (sinon l'installation se fait à la fermeture de l'application).
let updInfo = null, desk = null;                 // Android : { version, url } ; Windows : état d'electron-updater
let updPct = -1, updLoaded = 0, updTotal = 0;    // Android : téléchargement en cours (-1 = aucun)
let updErr = '', updPerm = false, updChecking = false, updCheckFail = false, updAt = Date.now(), upCard = null;
const ver = (v) => '1.0.' + String(v || '').split('.').pop();
const mo = (n) => (n / 1048576).toFixed(n < 10485760 ? 1 : 0).replace('.', ',');
const ago = (t) => { const m = Math.floor((Date.now() - t) / 60000); return m < 1 ? 'à l’instant' : m < 60 ? 'il y a ' + m + ' min' : 'il y a ' + Math.floor(m / 60) + ' h'; };
const justUpdated = () => !!installedBuild && kv.get('seenBuild', 0) < installedBuild;
if (installedBuild && !kv.get('seenBuild', 0)) kv.set('seenBuild', installedBuild); // première installation : rien à annoncer
// Les messages d'Android sont techniques et en anglais : on les traduit en une phrase lisible.
function updError(e) {
  const m = String((e && e.message) || e || '').replace(/^Mise à jour impossible\s*:\s*/, '');
  if (/^HTTP \d+/.test(m)) return 'Le serveur de mises à jour a répondu « ' + m + ' ». Réessaie dans un moment.';
  if (/resolve host|timed? ?out|connect|network|ssl|socket|reset|unreachable/i.test(m)) return 'Impossible de télécharger la mise à jour : vérifie la connexion internet de l’appareil.';
  return m || 'Le téléchargement n’a pas abouti.';
}
function updPhase() {
  const d = desk && desk.state && desk.state !== 'idle' ? desk.state : '';
  if (d === 'ready') return 'ready';
  if (d === 'downloading' || updPct >= 0) return 'downloading';
  if (updPerm) return 'perm';
  if (updErr || (desk && desk.error)) return 'error';
  if (d === 'available' || updInfo) return 'available';
  return updChecking ? 'checking' : 'idle';
}
const updTarget = () => (desk && desk.version) || (updInfo && updInfo.version) || '';
// Ce qui change dans la version proposée : les notes de toutes les versions publiées depuis celle qui est installée, sans doublon, la ligne neutre en dernier.
let notesFor = '', upNotes = [];
function loadNotes() {
  const v = updTarget();
  if (!v || notesFor === v || !installedBuild) return;
  notesFor = v;
  releaseNotes(installedBuild, 12).then((l) => {
    if (notesFor !== v) return;
    const seen = {}, items = [];
    l.forEach((r) => r.items.forEach((t) => { if (!seen[t]) { seen[t] = 1; items.push(t); } }));
    const neutral = items.filter((t) => /^Optimisations et améliorations/.test(t)), real = items.filter((t) => neutral.indexOf(t) < 0);
    const list = real.slice(0, 5);
    if (real.length > 5) list.push('Et ' + (real.length - 5) + ' autre' + (real.length - 5 > 1 ? 's' : '') + ' nouveauté' + (real.length - 5 > 1 ? 's' : '') + '…');
    else if (neutral.length) list.push(neutral[0]);
    upNotes = list; renderUpdate();
  });
}
async function startUpdate() {
  const ph = updPhase();
  if (ph === 'ready') return installDesktop();
  if (desk && desk.state === 'available') { desk = Object.assign({}, desk, { state: 'downloading', percent: 0, error: '' }); renderUpdate(); return downloadDesktop(); }
  if (!updInfo || updPct >= 0) return;
  updErr = ''; updPerm = false; updPct = 0; updLoaded = updTotal = 0; renderUpdate();
  try {
    const r = await installUpdate(updInfo.url, (e) => { if (e && e.total > 0) { updPct = Math.min(100, Math.round((e.loaded / e.total) * 100)); updLoaded = e.loaded; updTotal = e.total; renderUpdate(); } });
    // Android demande une fois l'autorisation d'installer une application : ses réglages s'ouvrent par-dessus l'application ; à ton retour, la carte rappelle la marche à suivre.
    if (r && r.needPermission) updPerm = true;
  } catch (e) { updErr = updError(e); }
  updPct = -1; renderUpdate();
}
async function checkNow() {
  if (updChecking || updPct >= 0) return;
  updChecking = true; updCheckFail = false; renderUpdate();
  const t0 = Date.now();
  checkDesktop();
  await checkUpdate(true);
  const left = (desk ? 1600 : 900) - (Date.now() - t0); // Windows répond par un événement : on lui laisse le temps d'arriver
  if (left > 0) await new Promise((r) => setTimeout(r, left));
  updChecking = false; updAt = Date.now(); renderUpdate();
  if (updPhase() === 'idle' && !updCheckFail) toast('Tu as la dernière version');
}
// La carte : structure créée une fois, seuls textes, barre et boutons changent (le focus n'est jamais perdu).
function updateCard() {
  const el = h(`<aside class="upc"><div class="upc-top"><span class="upc-ico">${logoMark()}</span><div class="upc-id"><b class="upc-t"></b><span class="upc-s"></span></div></div>
    <div class="upd-notes hidden"></div><i class="upc-bar hidden"><u></u></i><p class="upc-i meta"></p>
    <div class="upc-act"><button data-f class="btn primary upc-go"></button><button data-f class="btn upc-chk"></button><button data-f class="btn upc-more">Voir les nouveautés ›</button></div></aside>`);
  const q = (c) => $('.' + c, el), t = q('upc-t'), sub = q('upc-s'), notes = q('upd-notes'), bar = q('upc-bar'), info = q('upc-i'), go = q('upc-go'), chk = q('upc-chk'), more = q('upc-more');
  const put = (n, v) => { if (n.textContent !== v) n.textContent = v; };
  let shownNotes = null;
  go.onclick = () => { if (!go.classList.contains('dis')) startUpdate(); };
  chk.onclick = checkNow;
  more.onclick = whatsNewView;
  const paint = () => {
    const ph = updPhase(), tgt = ver(updTarget()), cur = buildLabel(), web = !isNative && !desk && !updInfo;
    el.className = 'upc ph-' + ph;
    let title = '', s = '', i = '', goL = '', chkL = '', pct = -1;
    if (ph === 'available') { title = 'Version ' + tgt + ' disponible'; s = 'Tu as la ' + cur; goL = 'Mettre à jour'; i = window.fluxDesktop ? 'Le téléchargement se fait en arrière-plan : tu peux continuer à regarder. L’installation a lieu quand tu choisis de redémarrer.' : 'Le téléchargement dure moins d’une minute, puis Android te demande de confirmer l’installation.'; }
    else if (ph === 'downloading') {
      const p = desk && desk.state === 'downloading' ? desk.percent || 0 : updPct, l = desk && desk.state === 'downloading' ? desk.loaded : updLoaded, tt = desk && desk.state === 'downloading' ? desk.total : updTotal;
      pct = p; title = 'Téléchargement de la ' + tgt; s = 'Tu as la ' + cur; goL = 'Téléchargement… ' + p + ' %';
      i = tt > 0 ? mo(l) + ' sur ' + mo(tt) + ' Mo' : p + ' %'; if (window.fluxDesktop) i += ' · Tu peux quitter cet écran, ça continue.';
    } else if (ph === 'ready') { pct = 100; title = 'Version ' + tgt + ' prête'; s = 'Tu as la ' + cur; goL = 'Redémarrer et installer'; i = 'L’application se ferme et se relance en quelques secondes. Sinon, elle s’installera à ta prochaine fermeture.'; }
    else if (ph === 'perm') { title = 'Autorisation nécessaire'; s = 'Version ' + tgt; goL = 'Réessayer'; i = 'Android vient d’ouvrir ses réglages : autorise Potimarron TV à installer des applications (« Autoriser depuis cette source »), puis reviens ici avec Retour et choisis « Réessayer ».'; }
    else if (ph === 'error') { title = 'Mise à jour impossible'; s = 'Version ' + tgt; goL = 'Réessayer'; i = updErr || (desk && desk.error ? updError(desk.error) : ''); }
    else {
      const jr = justUpdated();
      title = jr ? 'Mise à jour installée' : web ? 'Version web' : 'Tu as la dernière version';
      s = web ? (/^\d/.test(cur) ? 'Version ' + cur + ' · ' : '') + 'mise à jour à chaque ouverture' : (/^\d/.test(cur) ? 'Version ' + cur : 'Version locale') + (isNative ? ' · ' + (updCheckFail ? 'vérification impossible' : ph === 'checking' ? 'recherche en cours…' : 'vérifié ' + ago(updAt)) : '');
      i = jr ? 'Découvre ce qui a changé.' : updCheckFail ? 'Impossible de joindre le serveur de mises à jour : vérifie la connexion internet de l’appareil.' : '';
      // Pendant la recherche la carte garde exactement le même contenu (titre, ligne d'infos, boutons) : seule la ligne d'état et le bouton changent, la case ne bouge pas.
      chkL = isNative ? (ph === 'checking' ? 'Recherche…' : updCheckFail ? 'Réessayer' : 'Rechercher une mise à jour') : '';
    }
    put(t, title); put(sub, s); put(info, i); info.classList.toggle('hidden', !i);
    go.classList.toggle('hidden', !goL); put(go, goL); go.classList.toggle('dis', ph === 'downloading');
    chk.classList.toggle('hidden', !chkL); put(chk, chkL); chk.classList.toggle('dis', ph === 'checking');
    const quiet = ph === 'idle' || ph === 'checking';
    more.classList.toggle('hidden', !(quiet && justUpdated()) && !(upNotes.length && (ph === 'available' || ph === 'ready')));
    put(more, quiet ? 'Voir les nouveautés ›' : 'Toutes les nouveautés ›');
    bar.classList.toggle('hidden', pct < 0); if (pct >= 0) $('u', bar).style.width = pct + '%';
    const wantNotes = ph === 'available' || ph === 'ready' || ph === 'downloading' ? upNotes : [];
    if (shownNotes !== wantNotes) { shownNotes = wantNotes; fillNotes(notes, wantNotes.length ? [{ items: wantNotes }] : []); }
    // Un bouton qui disparaît ne doit pas emporter le focus.
    const cur2 = current(); if (cur2 && cur2.classList.contains('hidden') && el.contains(cur2)) focus(go.classList.contains('hidden') ? chk.classList.contains('hidden') ? more : chk : go, false);
  };
  upCard = { el, paint };
  paint();
  return el;
}
function renderUpdate() {
  hideUpdateBanner();
  const ph = updPhase();
  document.documentElement.classList.toggle('has-update', ph !== 'idle' && ph !== 'checking');
  if (ph === 'available' || ph === 'ready') loadNotes();
  if (upCard) { if (upCard.el.isConnected) upCard.paint(); else upCard = null; }
}
const checkUpdate = (manual) => findUpdate().then((u) => { updInfo = u; updAt = Date.now(); updCheckFail = false; renderUpdate(); }, () => { if (manual) updCheckFail = true; renderUpdate(); });

// ---------- démarrage ----------
if (acct) boot(); else loginView();
if (new URLSearchParams(location.search).has('demo')) { acct = { demo: true }; boot(); }
setTimeout(checkUpdate, 3000);
setInterval(checkUpdate, 15 * 60000);
setInterval(renderUpdate, 30000);
document.addEventListener('visibilitychange', () => { if (!document.hidden) checkUpdate(); });
watchDesktopUpdate((d) => { const was = desk && desk.state; desk = d; renderUpdate(); if (d.state === 'ready' && was !== 'ready') toast('Mise à jour prête : redémarre pour l’installer'); });
// Aperçu de l'écran de mise à jour (mode démo seulement) : ?demo=1&demoupdate=1
const watchDemo = (d) => { desk = d; renderUpdate(); };
// ?demo=1&demoupdate=1 : téléchargement simulé puis « prête » ; =avail : version proposée ; =error : téléchargement échoué ; =new : « mise à jour installée ».
const demoUp = new URLSearchParams(location.search).get('demoupdate');
if (demoUp) setTimeout(() => {
  notesFor = '1.0.200'; upNotes = ['La recherche retrouve aussi les chaînes par nom d’émission.', 'Sur PC, la barre des tâches montre l’icône du potimarron pendant la lecture.', 'Le volume ne s’ouvre plus que sur le bouton volume.', 'Optimisations et améliorations diverses.'];
  if (demoUp === 'new') { kv.set('seenBuild', 0); return renderUpdate(); }
  if (demoUp === 'avail') return watchDemo({ state: 'available', version: '1.0.200', percent: 0 });
  if (demoUp === 'error') return watchDemo({ state: 'available', version: '1.0.200', percent: 0, error: 'net::ERR_CONNECTION_RESET' });
  const f = (n) => watchDemo({ state: n < 100 ? 'downloading' : 'ready', version: '1.0.200', percent: n, loaded: n * 300000, total: 30000000 });
  let n = 5; const t = setInterval(() => { f(n); n += 19; if (n > 100) { f(100); clearInterval(t); } }, 500);
}, 1500);
// Aperçu de l'ouverture en mode chargement, sans serveur ni connexion : ?demoinstall=1 (la progression avance par paliers, comme à la première connexion,
// puis la signature et la sortie, et ça recommence). ?demoinstall=quick : l'écran d'installation seul (animation désactivée).
if (new URLSearchParams(location.search).has('demoinstall')) setTimeout(async function loop() {
  await cnReady(1500);
  const quick = new URLSearchParams(location.search).get('demoinstall') === 'quick';
  const inst = quick ? startInstall() : startIntro({ sound: false, progress: true });
  const marks = [0.03, 0.09, 0.2, 0.34, 0.5, 0.56, 0.68, 0.82, 0.95];
  let i = 0;
  const t = setInterval(() => {
    if (i < marks.length) { inst.progress(marks[i]); i++; return; }
    clearInterval(t);
    inst.finish(Promise.resolve()).then(() => setTimeout(loop, 1500));
  }, 1800);
}, 300);
// Aperçu de l'animation de démarrage, sans serveur : ?demointro=1 (elle rejoue en boucle, sans le son).
if (new URLSearchParams(location.search).has('demointro')) setTimeout(async function loop() {
  await cnReady(1500);
  startIntro({ sound: false }).finish(new Promise((ok) => setTimeout(ok, 1200))).then(() => setTimeout(loop, 1500));
}, 300);

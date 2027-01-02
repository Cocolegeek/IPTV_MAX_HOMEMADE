import * as api from './api.js';
import { account, settings, kv, m3u } from './store.js';
import { enrich } from './tmdb.js';
import { groupLive, groupMovies, groupSeries, liveCat } from './quality.js';
import { norm } from './search.js';
import { isNative, isTv, isPhone, onNativeBack, screenCuts } from './native.js';
import { climbFor } from './cutout.js';
import { canPair, pairStart } from './pair.js';
import { watchDesktopUpdate, installedBuild } from './update.js';
import { NOTES } from './notes.js';
import { versionLabel } from './version.js';
import { logoMark, wordmark, startIntro, startInstall, prepareAudio } from './screens.js';
import { cnReady } from './pumpkin.js';
import { focus, current, onBack, onMenu, onKey, onLongOk } from './nav.js';
import { idbGet, idbSet, keepPrune } from './cache.js';
import { $, h, esc } from './dom.js';
import { tabIcon, EYE } from './icons.js';
import { canDownload, all as dlAll, onDownloads } from './downloads.js';
import { downloadsPane } from './downloadsui.js';
import { log } from './log.js';
import { S } from './state.js';
import { guideMenu } from './guide.js';
import { syncStart, syncStop, syncList, syncActive, onFoyerGone, onProfiles, onRemoteChange } from './sync.js';
import { prepareIndex, indexReady, searchView } from './searchui.js';
import { settingsView, panel, renderUpdate, checkUpdate, watchDemo, demoUp } from './settingsui.js';
import { touchUi, holdSeek } from './touchui.js';
import { avPanel, showOsd, episodesPanel, qualityPanel, skipIntro } from './playerpanels.js';
import { outsideClose, toast } from './ui.js';
import { featureHero, hash, heroEl, updateHero } from './heroui.js';
import { warmTitles, rowHints, dropDetails } from './detailui.js';
import { startItem, go, channelDigit, closePlayer, playerOpen, goBack } from './playback.js';
import { homeRowInit } from './homerow.js';
import { buildTv, resetTv } from './tvtab.js';
import { liveGroups, liveFlat, liveRecent, epgNow } from './livetv.js';
import { refreshDiscover } from './discover.js';
import { studioRow, setMood, seedStudios, refreshStudios, studioItems, stuSel } from './studios.js';
import { SORTS, sortOf } from './sorts.js';
import { foyersAsk, foyerListed, foyersLeft, foyerAsks, foyerLost, foyerNew } from './foyers.js';
import { foyerLogin } from './foyersui.js';
import { foyerId } from './foyerkey.js';
import { looseAsk } from './looseui.js';
import { profiles, currentProfile, unnamed } from './profiles.js';
import { mustChoose, askWho, whoView, meMount, profilesFresh } from './profilesui.js';
import { byCat, resumeMenu, pinRows, buildRows, later, rowEl, wireCards, seen, imgQ, imgBad, imgOk, getImage } from './rows.js';

// Version web seulement : le site se garde en cache (retour instantané, démarrage hors ligne). Inactif dans les applications Android / Windows et en développement.
if (!isNative && import.meta.env.PROD && 'serviceWorker' in navigator && /^https?:$/.test(location.protocol) && !/[?&]nosw\b/.test(location.search)) {
  addEventListener('load', () => setTimeout(() => { navigator.serviceWorker.register('./sw.js').catch(() => {}); }, 2500));
}
export const app = $('#app');
S.acct = account.get();
api.setProxy((S.acct && S.acct.proxy) || api.defaultProxy());
S.cat = null;      // catalogue
S.st = settings.get();
const tabs = [['home', 'Accueil'], ['live', 'TV'], ['movies', 'Films'], ['series', 'Séries'], ['search', 'Recherche'], ...(canDownload ? [['downloads', 'Téléchargements']] : []), ['settings', 'Réglages']];
S.tab = 'home';
document.documentElement.classList.toggle('low', S.st.lowPower);
// Menu : barre du haut, ou barre latérale (télévision par défaut). Jamais sur téléphone : il garde sa barre du bas et sa recherche en liste.
// Taille du texte : tout est en rem, la page entière suit.
export const applyText = () => {
  const el = document.documentElement;
  el.style.setProperty('--ui', { l: 1.12, xl: 1.25 }[S.st.uiSize] || 1);
  el.classList.toggle('short', window.innerHeight / parseFloat(getComputedStyle(el).fontSize) < 44.5); // peu de hauteur pour la taille du texte : bannière resserrée (style.css)
};
addEventListener('resize', () => applyText());
applyText();
document.documentElement.classList.toggle('istv', !!isTv);
// Téléphone : barre latérale seulement en paysage (écran plus large que 640 px), par défaut (réglable) ; en portrait il garde sa barre du bas.
const landscapeWide = () => !!window.matchMedia && matchMedia('(min-width:641px) and (orientation:landscape)').matches;
export const applyMenu = () => document.documentElement.classList.toggle('side', isPhone ? (S.st.menu !== 'top' && landscapeWide()) : (S.st.menu === 'side' || ((S.st.menu || 'auto') === 'auto' && isTv)));
if (isPhone && window.matchMedia) { const mq = matchMedia('(min-width:641px) and (orientation:landscape)'); (mq.addEventListener ? mq.addEventListener('change', () => applyMenu()) : mq.addListener(() => applyMenu())); }
document.documentElement.classList.toggle('phone', isPhone);
applyMenu();
if (window.matchMedia && matchMedia('(pointer:coarse)').matches && !isTv) {
  document.documentElement.classList.add('touch');
  // Un vrai clavier retire le mode tactile ; le clavier virtuel (code 229, ou frappe dans un champ) n'en est pas un.
  const hardKey = (e) => {
    if (e.keyCode === 229 || /INPUT|TEXTAREA/.test(e.target.tagName)) return;
    document.documentElement.classList.remove('touch');
    window.removeEventListener('keydown', hardKey);
  };
  window.addEventListener('keydown', hardKey);
}

// ---------- écran de connexion ----------
const isLink = (s) => /\/(get|player_api)\.php\?/i.test(s);
let tvKeys = false; // écran TV : clavier choisi (sinon le QR code d'abord), gardé si la connexion échoue
let tvM3u = false; // écran TV : mode « Lien M3U » gardé si la connexion échoue
S.pasted = ''; // lien saisi, enregistré seulement si la connexion réussit
// Serveur en panne ou compte déconnecté : ce qui est déjà téléchargé reste accessible depuis les écrans de connexion.
const dlDone = () => (canDownload ? dlAll().filter((r) => r.state === 'done').length : 0);
const dlButton = () => (dlDone() ? `<button data-f class="btn dl-open">Mes téléchargements (${dlDone()})</button>` : '');
const dlWire = (v) => { const b = $('.dl-open', v); if (b) b.onclick = () => offlineBoot(true); };
export function loginView(err, typed) {
  offlineMode = false; document.documentElement.classList.remove('offline');
  app.innerHTML = '';
  const val = typed || S.acct || (m3u.get() ? api.parseAccount(m3u.get()) : {});
  // Un proxy personnalisé reste visible ; l'URL par défaut n'est pas mémorisée, pour suivre ses changements.
  const custom = val.proxy && val.proxy !== api.defaultProxy() ? val.proxy : '';
  const fld = (id, ph, type, value, extra) => isTv
    ? `<input type="hidden" id="${id}" value="${esc(value)}"><div class="fwrap${id === 'srv' ? '' : ' alt'}"><button data-f class="fld" data-id="${id}" data-ph="${esc(ph)}"><span class="ft"></span></button>${extra || ''}</div>`
    : null;
  const eyeBtn = `<button data-f class="eye" id="eye" aria-label="Afficher le mot de passe" aria-pressed="false">${EYE}</button>`;
  const fields = isTv
    ? fld('srv', 'URL du serveur ou lien M3U', 'text', val.server) + fld('usr', "Nom d'utilisateur", 'text', val.user) + fld('pwd', 'Mot de passe', 'password', val.pass, eyeBtn)
    : `<input data-f id="srv" placeholder="URL du serveur ou lien M3U" value="${esc(val.server)}" inputmode="url" autocapitalize="off" autocorrect="off" spellcheck="false" autocomplete="off">
    <input data-f id="usr" placeholder="Nom d'utilisateur" value="${esc(val.user)}" autocapitalize="off" autocorrect="off" spellcheck="false" autocomplete="off">
    <div class="pw"><input data-f id="pwd" placeholder="Mot de passe" type="password" value="${esc(val.pass)}" autocapitalize="off" autocorrect="off" spellcheck="false" autocomplete="off">${eyeBtn}</div>`;
  const v = h(`<div class="view login${isTv ? ' tvl' : ''}"><div class="login-card">
    <div class="lc-form">
    <div class="brand">${logoMark()}<h1 class="wm">${wordmark()}</h1></div>
    ${isTv && err ? `<p class="sub err" role="alert">${esc(err)}</p>` : '<p class="sub">Connecte ton abonnement IPTV</p>'}
    ${isTv ? `<div class="seg" role="tablist"><button data-f class="${tvM3u ? '' : 'on'}" id="t1" role="tab">Identifiants</button><button data-f class="${tvM3u ? 'on' : ''}" id="t2" role="tab">Lien M3U</button></div>` : ''}
    ${err && !isTv ? `<p class="err">${esc(err)}</p>` : ''}
    ${fields}
    <button data-f class="btn primary" id="go">Se connecter</button>
    ${isTv && canPair ? '<button data-f class="btn" id="ph">Utiliser le téléphone</button><button data-f class="btn" id="tk">Utiliser le clavier</button>' : ''}
    ${account.get() ? '<button data-f class="btn" id="back">Annuler</button>' : ''}
    ${dlButton()}
    ${isNative || api.defaultProxy() || custom ? '' : '<button data-f class="btn" id="adv">Options avancées</button>'}
    <p class="ver">Version ${versionLabel()}${window.fluxDesktop ? ' · ' + (/Mac/.test(navigator.userAgent) ? 'Mac' : /Linux/.test(navigator.userAgent) ? 'Linux' : 'Windows') : ''}</p>
    ${isNative || (api.defaultProxy() && !custom) ? '' : `<input data-f id="prx" class="${custom ? '' : 'hidden'}" placeholder="URL du proxy" value="${esc(custom)}" autocapitalize="off" autocomplete="off">`}
    </div>
    ${isTv ? '<div class="lc-kb"></div>' : ''}
  </div></div>`);
  app.appendChild(v);
  // Un lien M3U collé (get.php?username=…&password=…) remplit les trois champs.
  const srv = $('#srv', v);
  const spread = () => {
    if (!isLink(srv.value)) return;
    const l = api.parseAccount(srv.value);
    if (!l.server || !l.user || !l.pass) return;
    S.pasted = srv.value.trim();
    srv.value = l.server; $('#usr', v).value = l.user; $('#pwd', v).value = l.pass;
  };
  srv.addEventListener('paste', () => setTimeout(spread, 0));
  srv.addEventListener('change', spread);
  const eye = $('#eye', v), pwd = $('#pwd', v);
  let showPw = false, paintAll = () => {};
  eye.onclick = () => {
    showPw = !showPw;
    if (isTv) paintAll(); else pwd.type = showPw ? 'text' : 'password';
    eye.classList.toggle('on', showPw); eye.setAttribute('aria-pressed', showPw ? 'true' : 'false');
  };
  if (isTv) paintAll = tvLogin(v, () => showPw);
  const back = $('#back', v); if (back) back.onclick = () => location.reload();
  dlWire(v);
  const adv = $('#adv', v);
  if (adv) adv.onclick = () => { $('#prx', v).classList.remove('hidden'); adv.remove(); focus($('#prx', v)); };
  // Accès envoyés par le téléphone (`_pair`, tvLogin) : l'échec s'affiche là-bas et la télé reste en attente.
  // Après un échec, les champs gardent exactement ce qui a été tapé (rien d'ajouté à l'adresse, lien M3U entier).
  let raw = {};
  const fail = (m, a) => { if (v._pair) v._pair('err', m); else loginView(m, { ...a, ...raw }); };
  $('#go', v).onclick = async () => {
    // Accès caché pour les essais personnels : « demo » dans le champ serveur ouvre la démo avec une vraie playlist M3U (rien n'est enregistré).
    if (srv.value.trim().toLowerCase() === 'demo') { if (v._pair) v._pair('ok'); S.acct = { demo: true, m3u: api.DEMO_M3U }; return boot(); }
    if (isLink(srv.value)) S.pasted = srv.value.trim();
    raw = { server: srv.value.trim(), user: $('#usr', v).value, pass: $('#pwd', v).value };
    const a = api.parseAccount(raw.server, raw.user, raw.pass);
    const prx = $('#prx', v);
    a.proxy = prx ? prx.value.trim() : '';
    if (a.proxy === api.defaultProxy()) a.proxy = '';
    if (!a.server || !a.user || !a.pass) return fail(isTv && tvM3u ? 'Ce lien M3U n’est pas valable' : isTv ? 'Remplis les trois champs' : 'Renseigne l’URL, le nom d’utilisateur et le mot de passe.', a);
    api.setProxy(a.proxy || api.defaultProxy());
    if (!isNative && location.protocol === 'https:' && a.server.startsWith('http:') && !(a.proxy || api.defaultProxy())) return fail('Ce serveur est en http : renseigne un proxy dans les options avancées.', a);
    $('#go', v).textContent = 'Connexion…';
    $('#go', v).disabled = true;
    try {
      const typedServer = a.server;
      await api.connect(a, () => { const go = $('#go', v); if (go) go.textContent = 'Essai en http…'; });
      if (a.server !== typedServer && S.pasted) S.pasted = S.pasted.replace(/^https:/i, 'http:');
      // Le lien n'est gardé que s'il correspond au compte qui vient de se connecter.
      const matches = (link) => { const l = api.parseAccount(link); return l.server === a.server && l.user === a.user && l.pass === a.pass; };
      if (S.pasted && matches(S.pasted)) m3u.set(S.pasted);
      else if (m3u.get() && !matches(m3u.get())) m3u.set('');
      if (v._pair) v._pair('ok');
      S.acct = a; account.set(a);
      // Plusieurs foyers peuvent utiliser le même abonnement : le sien se choisit une fois, puis l'appareil s'en souvient.
      let asking = true;
      const found = await Promise.race([foyersAsk(a, () => asking).catch(() => null), new Promise((ok) => setTimeout(ok, 5000))]);
      asking = false;
      if (found) await foyerLogin(found);
      await settle(true);
    } catch (e) { fail(e.message, a); }
  };
  // Entrée dans un champ = Se connecter (sur la télé, OK sert à ouvrir le clavier).
  if (!isTv) v.addEventListener('keydown', (e) => { if (e.keyCode === 13 && e.target.tagName === 'INPUT' && !$('#go', v).disabled) { e.preventDefault(); $('#go', v).click(); } });
  focus(isTv ? (v.classList.contains('tel') ? $('#tk', v) : $('.fld', v)) : $('#srv', v));
}

// Télévision : pas de clavier Android (il cache le formulaire) mais un clavier intégré, toujours visible à droite, pensé pour une adresse, un nom et un mot de passe.
function tvLogin(v, showPw) {
  const kb = $('.lc-kb', v), flds = [...v.querySelectorAll('.fld')];
  let act = flds[0], shift = false;
  const hid = (b) => $('#' + b.dataset.id, v);
  const paint = (b) => {
    const t = hid(b).value, sp = $(".ft", b);
    sp.textContent = !t ? b.dataset.ph : b.dataset.id === 'pwd' && !showPw() ? '•'.repeat(t.length) : t;
    b.classList.toggle('ph', !t);
  };
  const paintAll = () => { flds.forEach(paint); flds.forEach((b) => b.classList.toggle('act', b === act)); };
  const set = (b, t) => { hid(b).value = t; paint(b); };
  // Deux modes : « Identifiants » (serveur, nom, mot de passe) ou « Lien M3U » (un seul champ). Un lien M3U complet tapé côté Identifiants bascule seul ; le retour aux identifiants le découpe.
  const t1 = $('#t1', v), t2 = $('#t2', v), srvF = flds[0];
  const mode = (m3u) => {
    if (!m3u && isLink(hid(srvF).value)) hid(srvF).dispatchEvent(new Event('change'));
    tvM3u = m3u; v.classList.toggle('m3u', m3u);
    t1.classList.toggle('on', !m3u); t2.classList.toggle('on', m3u);
    srvF.dataset.ph = m3u ? 'Lien M3U' : 'URL du serveur';
    if (m3u && act !== srvF) act = srvF;
    paintAll();
  };
  t1.onclick = () => mode(false); t2.onclick = () => mode(true);
  const add = (t) => { const i = hid(act); if (i.value.length < 400) { set(act, i.value + t); if (act === srvF && !tvM3u && isLink(hid(srvF).value)) mode(true); } };
  const pick = (b) => { act = b; paintAll(); };
  flds.forEach((b) => { b.onclick = () => { pick(b); focus($('.key', kb)); }; b.addEventListener('focus', () => pick(b)); });
  const key = (label, cls, fn, w) => { const b = h(`<button data-f class="key ${cls || ''}"${w ? ` style="flex-grow:${w}"` : ''}>${label}</button>`); b.onclick = fn; kb.appendChild(b); return b; };
  const rows = ['1234567890', 'azertyuiop', 'qsdfghjklm', 'wxcvbn:/._', '-@?&=+!#$%'];
  // Maj : capitales, et une deuxième série de signes (mots de passe).
  const more = { '-': '*', '@': '~', '?': ',', '&': ';', '=': "'", '+': '"', '!': '(', '#': ')', '$': '[', '%': ']' };
  const up = (c) => more[c] || c.toUpperCase();
  const caps = [];
  rows.forEach((row) => [...row].forEach((c) => { caps.push([key(esc(c), '', () => { add(shift ? up(c) : c); if (shift) setShift(false); }), c]); }));
  const sh = key('Maj', 'fn', () => setShift(!shift), 2);
  const setShift = (on) => { shift = on; sh.classList.toggle('on', on); caps.forEach(([b, c]) => { b.textContent = on ? up(c) : c; }); };
  key('http://', 'fn', () => add('http://'), 3);
  key('.com', 'fn', () => add('.com'), 2);
  key('⌫', 'fn', () => set(act, hid(act).value.slice(0, -1)), 2);
  key('✕', 'fn', () => set(act, ''), 1);
  key('Suivant', 'fn ok', () => {
    const i = flds.indexOf(act);
    if (!tvM3u && i < flds.length - 1) { pick(flds[i + 1]); focus(flds[i + 1], false); } else focus($('#go', v));
  }, 5);
  // Depuis le téléphone : le QR code remplace le clavier ; les accès reçus remplissent les champs et la connexion part seule.
  const phone = $('#ph', v);
  if (phone) {
    const go = $('#go', v), typing = $('#tk', v);
    let job = null, busy = false, away = 0, turn = 0;
    // QR code ; téléphone sur la page → « En attente » (le QR code revient s'il s'en va) ; accès reçus → « Connexion… ».
    const state = (cls, text) => { const q = $('.qr', kb); if (q) { q.className = 'qr ' + cls; $('.qr-st b', q).textContent = text || ''; } };
    const seen = () => { if (busy) return; state('on', 'En attente du téléphone'); clearTimeout(away); away = setTimeout(() => { if (!busy) state(''); }, 9000); };
    const stop = () => { turn++; if (job) job.stop(); job = null; busy = false; v._pair = null; clearTimeout(away); const q = $('.qr', kb); if (q) q.remove(); };
    const got = (d) => {
      if (go.disabled) return;
      hid(flds[0]).value = d.server; hid(flds[1]).value = d.user; hid(flds[2]).value = d.pass;
      mode(isLink(d.server));
      busy = true; state('on', 'Connexion…');
      v._pair = (st, m) => {
        if (job) job.status(st, m);
        busy = false; v._pair = null;
        if (st === 'ok') { job = null; return; }
        go.disabled = false; go.textContent = 'Se connecter'; seen();
      };
      go.click();
    };
    typing.onclick = () => { stop(); tvKeys = true; v.classList.remove('tel'); focus(flds[0]); };
    phone.onclick = async () => {
      stop();
      const mine = turn;
      tvKeys = false; v.classList.add('tel');
      if (v.isConnected && current() && v.contains(current())) focus(typing);
      try {
        const j = await pairStart(got, seen);
        if (!v.isConnected || mine !== turn) return j.stop();
        job = j;
        kb.appendChild(h(`<div class="qr" data-u="${esc(j.url)}"><div class="qr-img">${j.svg}</div><b class="qr-l">Scanne avec ton téléphone</b><div class="qr-st"><i class="ring"></i><b></b></div></div>`));
      } catch (e) { if (v.isConnected && mine === turn) { typing.click(); phone.classList.add('hidden'); } } // pas de réseau local : le clavier seul
    };
    const mo = new MutationObserver(() => { if (!v.isConnected) { mo.disconnect(); stop(); } });
    mo.observe(app, { childList: true });
    if (!tvKeys) phone.onclick();
  }
  // Clavier physique ou télécommande à touches : les caractères s'ajoutent directement.
  const onKey = (e) => {
    if (!v.isConnected) return document.removeEventListener('keydown', onKey);
    if (v.classList.contains('tel') || e.ctrlKey || e.metaKey || e.altKey || !e.key || /INPUT/.test(e.target.tagName)) return;
    const del = e.key === 'Backspace' && hid(act).value;
    if (!del && (e.key.length !== 1 || /\s/.test(e.key))) return;
    e.preventDefault(); e.stopPropagation(); // « m » et « r » ouvriraient le menu
    if (del) set(act, hid(act).value.slice(0, -1)); else add(e.key);
  };
  document.addEventListener('keydown', onKey);
  mode(tvM3u);
  return paintAll;
}

// Le catalogue n'a pas pu être chargé : le compte est gardé, on propose de réessayer avant de parler d'identifiants.
function failView(e) {
  app.innerHTML = '';
  const v = h(`<div class="view login"><div class="login-card fail"><div class="brand">${logoMark()}</div><h2>${e.account ? 'Abonnement indisponible' : 'Connexion impossible'}</h2><p class="sub" role="alert">${esc(e.message)}</p>
    <button data-f class="btn primary">Réessayer</button><button data-f class="btn">Modifier mes accès</button>${dlButton()}</div></div>`);
  const [again, edit] = v.querySelectorAll('.btn');
  dlWire(v);
  again.onclick = () => boot();
  edit.onclick = () => loginView('', S.acct);
  app.appendChild(v);
  focus(again, false);
}

// ---------- chargement ----------
// Catalogue gardé dans IndexedDB : au lancement suivant l'accueil s'affiche tout de suite, puis le serveur est interrogé
// en arrière-plan. Le nouveau catalogue n'est appliqué qu'au prochain changement d'onglet (jamais de bascule en plein écran).
export const ckey = () => 'catalog:' + hash(String(S.acct.server || '') + '|' + String(S.acct.user || ''));
const maxOf = (l) => l.reduce((m, i) => (i.added > m ? i.added : m), 0);
const catSig = (c) => [c.live.length, c.movies.length, c.series.length, maxOf(c.movies), maxOf(c.series), c.old || 0].join(':');
S.pending = null;
export const panes = {}; // onglets déjà construits, gardés pour y revenir sans rien reconstruire
// Onglet abandonné : ses minuteries et ses écouteurs s'arrêtent avec lui.
export const dropPane = (t) => { const p = panes[t]; if (p && p.el && p.el._stop) p.el._stop(); delete panes[t]; };

// Attend que les images en cours soient chargées (au plus `max` ms) : l'accueil est complet quand l'animation se termine.
const idleImages = (max) => new Promise((ok) => {
  const t0 = Date.now();
  const tick = () => (Date.now() - t0 > 350 && !S.imgActive && !imgQ.length) || Date.now() - t0 > max ? ok() : setTimeout(tick, 80);
  setTimeout(tick, 120);
});
// Pendant l'animation : titres de l'accueil enrichis (TMDB) et autres onglets préconstruits, pour que tout soit prêt ensuite.
function warmUp() {
  seedStudios().catch(() => {}); // studios prêts avant qu'on ouvre Films
  const first = (panes.home && panes.home.el.querySelectorAll('.card')) || [];
  [...first].slice(0, 10).forEach((c) => enrich(c._item));
  ['movies', 'series', 'live'].forEach((t) => later(() => prebuild(t)));
  setTimeout(prepareIndex, 4000);
  setTimeout(() => { const c = S.cat; if (c) warmTitles(c.movies, () => { if (S.cat === c) warmTitles(c.series); }); }, 9000);
  // Pendant l'animation de démarrage : tout ce qui rend la suite instantanée est préparé en arrière-plan, par petites touches.
  // 1) Moteurs de lecture du navigateur (version web) : le premier clic sur Lecture n'attend plus leur téléchargement.
  if (!isNative) setTimeout(() => { import('hls.js').catch(() => {}); import('mpegts.js').catch(() => {}); }, 1200);
  // 2) Programmes en cours : demandés page par page, pour ce qui est à l'écran, jamais d'avance (le serveur du fournisseur supporte mal les rafales).
  setTimeout(() => { refreshDiscover().catch(() => {}); }, 12000); // tendances et suggestions de l'accueil, prêtes pour la prochaine ouverture
  setTimeout(keepPrune, 30000); // place prise par les fiches gardées
  setTimeout(() => { refreshStudios().catch(() => {}); }, 20000); // studios : une fois par semaine, TMDB seulement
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
    if (S.cat && S.cat.live) { liveRecent().forEach(add); liveFlat().slice(0, 10).forEach(add); }
    chans.slice(0, 6).forEach((x) => { epgN++; epgNow(x).then(() => { epgDone++; }, () => { epgDone++; }); });
    // Grandes images : la version légère seulement ; la 4K (plusieurs Mo) n'est chargée que pour le titre réellement affiché (`updateHero`). Téléphone : la bannière montre l'affiche.
    const wide = (u) => (matchMedia('(max-width:640px)').matches ? null : u);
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
          enrich(c._item).then((e) => { enDone++; if (e && list) [wide(e.backdrop), e.poster].forEach((u) => { if (u && !imgOk.has(u) && !imgBad.has(u) && !list.includes(u)) list.push(u); }); }, () => { enDone++; });
        });
      });
    };
    const tick = setInterval(() => {
      const el = Date.now() - t0;
      if (!list && ((panes.movies && panes.series && panes.live) || el > 3500)) { list = collect(); fiches(); }
      if (list) while (fed < list.length && !imgQ.length && S.imgActive < 4) { getImage(list[fed++], () => {}, () => {}); }
      // Recherche prête (index) puis titres du catalogue, tranche par tranche : la première recherche et les premières fiches sont instantanées.
      if (list && !idx && el > 800) { idx = 1; indexReady().then(() => { idx = 2; }); }
      if (idx === 2 && !tit && S.cat) { tit = 1; const c = S.cat; warmTitles(c.movies, () => warmTitles(c.series, () => { tit = 2; })); }
      const imgsDone = list ? (fed >= list.length && !S.imgActive && !imgQ.length ? 1 : Math.min(0.97, fed / Math.max(1, list.length) * 0.85)) : 0;
      const target = (epgN ? epgDone / epgN : 1) * 0.15 + imgsDone * 0.45 + (list ? (enN ? enDone / enN : 1) : 0) * 0.15 + (idx === 2 ? 0.15 : idx ? 0.05 : 0) + (tit === 2 ? 0.1 : tit ? 0.04 : 0);
      shown += (target - shown) * 0.3; // la barre avance sans à-coups
      report(Math.min(0.99, shown));
      const idle = list && imgsDone === 1 && epgDone >= epgN && enDone >= enN && idx === 2 && tit === 2 && el > minMs;
      if ((idle || el > budget) && !over) { over = true; clearInterval(tick); report(1); done(); }
    }, 120);
  });
}
// Titre montré par la bannière à l'arrivée sur un onglet (la première vignette peut être un studio, sans titre).
const leadItem = (pane, f) => f._item || (pane.querySelector('.card') || {})._item;
export function prebuild(t) {
  if (panes[t] || !S.cat) return;
  const p = { el: h(`<div class="pane p-${t}"></div>`), scroll: 0, rows: null, focusEl: null };
  panes[t] = p;
  const first = buildCatalogPane(t, p.el);
  const hr = $('#hero', p.el);
  // Pas de bannière sur l'onglet Direct : sans cette garde, il écrasait celle de l'accueil.
  if (first && hr && !p.el._feat) updateHero(leadItem(p.el, first), hr);
}
const quickIntro = () => new URLSearchParams(location.search).has('nointro') || S.st.lowPower || S.st.intro === false;
// Laisse la scène d'ouverture afficher sa première image avant la construction de l'accueil (qui occupe le fil principal un moment) : les animations,
// jouées par le compositeur, continuent ensuite sans lui. Pas d'attente si l'onglet est en arrière-plan (pas d'image à afficher).
const firstFrame = () => Promise.race([new Promise((ok) => requestAnimationFrame(() => setTimeout(ok, 0))), new Promise((ok) => setTimeout(ok, 150))]);

// Seul profil de l'appareil, jamais nommé : son prénom est demandé une fois (sans prénom, rien n'est synchronisé).
const nameless = () => syncActive(S.acct) && profiles().length === 1 && unnamed(currentProfile());
const enter = (fresh) => looseAsk().then(() => boot(fresh));
// Foyer connu : ses profils arrivent avant l'ouverture (3 s au plus, sinon ils suivront), puis « Qui regarde ? » s'il le faut.
async function settle(fresh) {
  let early = true; askWho();
  await Promise.race([syncList(S.acct, () => early), new Promise((ok) => setTimeout(ok, 3000))]);
  early = false;
  const first = foyerNew() || (nameless() && !kv.get('nameAsked', 0));
  if (first) kv.set('nameAsked', 1);
  if (first || mustChoose()) whoView(() => enter(fresh), first); else enter(fresh);
}
// Le foyer de cet appareil a été supprimé : on en choisit un autre avant d'ouvrir. Sans réseau, l'application s'ouvre et redemandera.
async function foyerAgain() {
  const left = await Promise.race([foyersLeft(S.acct).catch(() => null), new Promise((ok) => setTimeout(() => ok(null), 6000))]);
  if (!left) return boot();
  await foyerLogin(left); settle();
}
// `fresh` : le compte vient d'être vérifié par l'écran de connexion.
async function boot(fresh) {
  if (canDownload && !navigator.onLine && !S.acct.demo && dlAll().some((r) => r.state === 'done')) return offlineBoot();
  syncStart(S.acct); setTimeout(() => { if (S.acct) foyerListed(S.acct); }, 8000);
  S.pending = null; for (const k in panes) dropPane(k);
  if (!quickIntro() && S.st.introSound !== false) prepareAudio(); // contexte audio créé seulement si l'animation joue le son
  const cached = S.acct.demo ? null : await idbGet(ckey());
  await cnReady(300); // la vidéo du potimarron est chargée dès le démarrage ; au-delà, l'ouverture prend l'image fixe
  if (cached && cached.live && cached.movies && cached.series) {
    // Lancement habituel : l'animation joue pendant que l'accueil se construit ; sa barre suit le préchargement des programmes et des miniatures.
    const scr = quickIntro() ? null : startIntro({ sound: S.st.introSound !== false, progress: true, free: true });
    if (scr) await firstFrame();
    app.innerHTML = '';
    if (!(cached.q >= 5)) {
      // Ancien cache : regrouper avec la règle actuelle, puis recharger le catalogue sans attendre (les numéros TMDB n'y étaient pas).
      cached.live = groupLive(cached.live.map((x) => ({ ...x, catName: liveCat(x.catName) })));
      cached.movies = groupMovies(cached.movies);
      cached.series = groupSeries(cached.series);
      cached.q = 5; cached.old = 1;
      const m = kv.get('catAt', {}); delete m[ckey()]; kv.set('catAt', m);
    }
    S.cat = cached; shell(); showTab('home'); refreshCatalog(); warmUp();
    if (scr) { scr.progress(0.55); await scr.finish(preloadWarm((f) => scr.progress(0.55 + 0.42 * f), 1500, 0)); }
    return;
  }
  if (S.acct.demo) {
    const scr = quickIntro() ? null : startIntro({ sound: S.st.introSound !== false, progress: true, free: true });
    if (scr) await firstFrame();
    app.innerHTML = '';
    try { S.cat = await api.loadCatalog(S.acct); } catch (e) { if (scr) scr.cancel(); S.acct = null; return loginView('Impossible de charger : ' + e.message); }
    shell(); showTab('home'); warmUp();
    if (scr) { scr.progress(0.55); await scr.finish(preloadWarm((f) => scr.progress(0.55 + 0.42 * f), 1500, 0)); }
    return;
  }
  // Première fois (ou cache vidé, ou reconnexion) : une seule scène. L'animation d'ouverture sert aussi d'écran de chargement (la barre se glisse
  // sous le nom, « By Coco » signe quand tout est prêt) ; sans animation (réglage, économie d'énergie), l'écran d'installation seul. La barre compte le
  // catalogue (jusqu'à 55 %), puis le préchargement des programmes et des miniatures (jusqu'à 97 %, au plus 7 s) : on en profite pour que tout soit prêt.
  const scr = quickIntro() ? startInstall() : startIntro({ sound: S.st.introSound !== false, progress: true });
  app.innerHTML = '';
  try {
    if (!fresh) await api.login(S.acct); // abonnement expiré ou suspendu : dit tel quel, au lieu d'un catalogue vide
    S.cat = await api.loadCatalog(S.acct, (m, frac) => scr.progress(frac * 0.55));
  } catch (e) { log('chargement', e); scr.cancel(); return failView(e); }
  { const c0 = S.cat, k0 = ckey(); setTimeout(() => idbSet(k0, c0), 2500); } markCat(); // l'écriture (copie du catalogue entier) attend que l'accueil soit affiché
  scr.progress(0.55);
  shell(); showTab('home'); warmUp();
  await scr.finish(preloadWarm((f) => scr.progress(0.55 + 0.42 * f), 3000, 0));
}
// Mise à jour du catalogue en arrière-plan : au plus une fois toutes les 3 h (le téléchargement pèse des dizaines de Mo et le serveur IPTV
// n'aime pas les rafales). « Vider le cache » ou une première installation repart de zéro.
const CAT_TTL = 3 * 3600 * 1000;
const catAt = () => (kv.get('catAt', {})[ckey()] || 0);
const markCat = () => { const m = kv.get('catAt', {}); m[ckey()] = Date.now(); kv.set('catAt', m); };
let catTry = 0;
export async function refreshCatalog() {
  const a = S.acct;
  if (Date.now() - catAt() < CAT_TTL) return;
  catTry = Date.now();
  try {
    await api.login(a); // garde à jour la fin de l'abonnement
    const next = await api.loadCatalog(a);
    if (S.acct !== a) return;
    // Liste revenue vide alors qu'elle ne l'était pas (serveur en travaux) : on garde celle qu'on a.
    ['live', 'movies', 'series'].forEach((t) => { const had = (S.pending || S.cat)[t]; if (!next[t].length && had.length) next[t] = had; });
    markCat();
    if (S.acct !== a || catSig(next) === catSig(S.pending || S.cat)) return;
    S.pending = next; idbSet(ckey(), next);
  } catch (e) { // hors ligne ou serveur occupé : on garde le catalogue en cache
    log('catalogue', e);
    if (e.account && S.acct === a) toast(e.message, 6000);
  }
}

// Pastille « il y a des téléchargements » : l'icône près des réglages n'apparaît que s'il y en a (classe sur <html>, voir style.css).
function dlBadge() {
  if (!canDownload) return;
  const on = () => { const rs = dlAll(), n = rs.filter((r) => r.state !== 'done').length; document.documentElement.classList.toggle('has-dl', rs.length > 0); document.querySelectorAll('.ph-dl i').forEach((i) => { i.textContent = n ? String(n) : ''; i.style.display = n ? '' : 'none'; }); };
  on();
  if (!dlBadge.sub) dlBadge.sub = onDownloads(on);
}
// Sans réseau : seuls les téléchargements et les réglages restent ouverts (le catalogue gardé sert aux suites de lecture, pas à l'affichage).
// `chosen` : ouvert depuis un écran de connexion, avec du réseau ; « Se connecter » y ramène.
let offlineMode = false;
async function offlineBoot(chosen) {
  offlineMode = chosen ? 'chosen' : true;
  if (!S.acct) S.acct = { server: '', user: '', pass: '' };
  document.documentElement.classList.add('offline');
  const cached = await idbGet(ckey());
  S.cat = cached && cached.live && cached.movies && cached.series ? cached : { live: [], movies: [], series: [] };
  app.innerHTML = '';
  for (const k in panes) dropPane(k);
  shell(); showTab('downloads', true);
}
/** Quitte « Mes téléchargements » ouvert depuis un écran de connexion. Renvoie false si ce n'est pas le cas. */
export function leaveDownloads() {
  if (offlineMode !== 'chosen') return false;
  for (const k in panes) dropPane(k);
  const typed = S.acct && S.acct.server ? S.acct : undefined;
  S.acct = account.get(); loginView('', typed);
  return true;
}
export const downloadsOnly = () => offlineMode === 'chosen';
if (canDownload) addEventListener('online', () => { if (offlineMode !== true) return; offlineMode = false; document.documentElement.classList.remove('offline'); for (const k in panes) dropPane(k); boot(); });
function shell() {
  app.innerHTML = `<div class="mood"></div><div class="amb"></div><header class="phbar"><button class="ph-mark" aria-label="Accueil">${logoMark()}</button><h1 id="phtitle"></h1><button data-f class="ph-me"></button><button data-f class="ph-dl" aria-label="Téléchargements">${tabIcon('downloads')}<i></i></button><button data-f class="ph-set" aria-label="Réglages">${tabIcon('settings')}</button></header><header class="topbar">
    <button data-f class="logo" aria-label="Accueil">${logoMark()}<span class="wm">${wordmark()}</span></button>
    <nav>${tabs.map(([k, l]) => `<button data-f data-tab="${k}" class="tab${k === 'downloads' ? ' dl-tab' : ''}" aria-label="${l}">${tabIcon(k)}<span>${k === 'search' ? '<b class="lg">Recherche</b><b class="sh">Recherche</b>' : l}</span></button>`).join('')}</nav>
  </header><main class="view scroll-y" id="main"></main>`;
  app.querySelectorAll('.tab').forEach((b) => (b.onclick = () => { dropDetails(); showTab(b.dataset.tab, true); }));
  meMount();
  app.querySelector('.logo').onclick = () => { dropDetails(); goHome(); };
  app.querySelector('.ph-set').onclick = () => { dropDetails(); showTab('settings'); };
  app.querySelector('.ph-dl').onclick = () => { dropDetails(); showTab('downloads', true); };
  dlBadge();
  app.querySelector('.ph-mark').onclick = () => { dropDetails(); goHome(); };
  // La barre du haut devient opaque dès qu'on défile (sans coût : une classe, au plus une fois par image).
  const main = app.querySelector('#main'), bar = app.querySelector('.topbar'), phbar = app.querySelector('.phbar'), amb = app.querySelector('.amb');
  // Téléphone : les boutons du haut montent avec la page et s'accrochent à 14 px du bord (à côté de la caméra : la barre d'état est masquée), 5 px sans encoche.
  let ticking = false, climb = 9, cuts = null;
  const measure = () => {
    const b = [...phbar.querySelectorAll('.ph-me,.ph-dl,.ph-set')].find((x) => x.offsetWidth);
    climb = climbFor(parseFloat(getComputedStyle(phbar).paddingTop) || 0, b ? b.getBoundingClientRect().left : 0, cuts);
  };
  if (isPhone) screenCuts().then((c) => { cuts = c; measure(); });
  measure(); main.addEventListener('touchstart', measure, { passive: true }); // au toucher : la marge de l'encoche peut arriver après l'ouverture, ou changer avec l'orientation
  main.addEventListener('scroll', () => {
    if (ticking || document.documentElement.classList.contains('side')) return; // menu latéral : ni barre du haut ni voile à ajuster
    ticking = true;
    requestAnimationFrame(() => { ticking = false; bar.classList.toggle('solid', main.scrollTop > 40); phbar.classList.toggle('solid', main.scrollTop >= climb); phbar.style.transform = `translateY(-${Math.max(0, Math.min(climb, main.scrollTop))}px)`; amb.style.opacity = Math.max(0, 1 - main.scrollTop / 420); });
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

export function showTab(t, enter) {
  if (offlineMode && t !== 'settings') t = 'downloads'; // sans réseau : rien d'autre à montrer
  if (S.pending) { S.cat = S.pending; S.pending = null; for (const k in panes) dropPane(k); setTimeout(prepareIndex, 3000); }
  setTimeout(setMood, 0); // après l'affichage : la teinte suit l'onglet et le choix réellement montrés
  // Studio, catégorie ou tri : valables tant qu'on reste dans l'onglet (une fiche ou une lecture n'en sort pas) ; effacés en le quittant.
  const from = S.tab;
  if (from !== t && (from === 'movies' || from === 'series') && picked(from)) {
    catSel[from] = null; stuSel[from] = null; sortSel[from] = ''; dropPane(from);
    setTimeout(() => later(() => prebuild(from)), 1200); // refait hors écran : l'onglet s'ouvre aussi vite que d'habitude
  }
  // Un appui sur l'onglet TV (en venant d'ailleurs ou depuis la recherche) revient toujours au menu TV par défaut : recherche, groupe et catégorie effacés.
  if (t === 'live' && enter) { resetTv(); dropPane('live'); }
  const main = $('#main');
  // On range l'onglet quitté tel quel (défilement, rangées, sélection) pour y revenir instantanément.
  const prev = panes[S.tab];
  if (prev && prev.el.parentNode === main) {
    prev.scroll = main.scrollTop;
    prev.rows = [...prev.el.querySelectorAll('.row-scroll')].map((r) => r.scrollLeft);
    const c = current(); if (c && prev.el.contains(c)) prev.focusEl = c;
  }
  S.tab = t;
  { const ph = app.querySelector('#phtitle'); if (ph) ph.textContent = (tabs.find((x) => x[0] === t) || [0, ''])[1]; }
  // Barre latérale : choisir un onglet (OK) ouvre la page et referme le menu, le focus passe sur la page ; un rafraîchissement automatique, lui, ne vole pas le focus du menu.
  const cur0 = current(), inRail = !enter && document.documentElement.classList.contains('side') && cur0 && cur0.closest && cur0.closest('.topbar');
  const fcs = (el, sm) => { if (!inRail) focus(el, sm, document.documentElement.classList.contains('touch')); };
  app.querySelectorAll('.tab').forEach((b) => b.classList.toggle('active', b.dataset.tab === t));
  while (main.firstChild) main.removeChild(main.firstChild);
  const cacheable = t !== 'settings' && t !== 'search' && t !== 'downloads';
  let p = cacheable ? panes[t] : null;
  if (p) {
    // Un clic sur un onglet affiche toujours le haut de la page (bannière, catégories, recherche), jamais l'endroit où on l'avait quittée.
    main.appendChild(p.el);
    main.scrollTop = 0;
    p.el.querySelectorAll('.row-scroll').forEach((r) => { r.scrollLeft = 0; });
    p.focusEl = null; p.scroll = 0;
    const f = (p.el._entry && p.el._entry()) || p.el.querySelector('.card, .stu');
    if (f) { fcs(f, false); const fi = t !== 'live' && ((!document.documentElement.classList.contains('side') && p.el._feat) || leadItem(p.el, f)); if (fi) { S.heroItem = fi; updateHero(fi); } }
    return;
  }
  p = { el: h(`<div class="pane p-${t}"></div>`), scroll: 0, rows: null, focusEl: null };
  main.appendChild(p.el);
  main.scrollTop = 0;
  if (t === 'settings') return settingsView(p.el);
  if (t === 'downloads') return downloadsPane(p.el);
  if (t === 'search') return searchView(p.el);
  panes[t] = p;
  const first = buildCatalogPane(t, p.el);
  if (first) { fcs(first, false); if (t === 'live') return; if (!p.el._feat || document.documentElement.classList.contains('side')) { S.heroItem = leadItem(p.el, first); updateHero(S.heroItem); } else { S.heroItem = p.el._feat; updateHero(p.el._feat); } }
}
function buildCatalogPane(t, pane) {
  if (t === 'live') return buildTv(pane);
  if ((t === 'movies' || t === 'series') && !S.cat[t].length) {
    pane.appendChild(h(`<p class="tab-empty">${t === 'movies' ? 'Aucun film' : 'Aucune série'} dans cet abonnement.</p>`));
    return null;
  }
  let rows = buildRows(t);
  if (!(t === 'home' && !S.cat.movies.length && !S.cat.series.length)) { const he = heroEl(); he.classList.toggle('mono', t === 'movies' || t === 'series'); pane.appendChild(he); featureHero(t, pane); }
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
    const at = [...host.children].filter((e) => !e.classList.contains('studios'))[0] || null; // sous les studios
    pinned.forEach((e) => host.insertBefore(e, at));
  };
  const cat2 = t === 'movies' || t === 'series';
  const stu = cat2 && studioRow(t); if (stu) host.appendChild(stu); // toujours là et toujours en premier : une fois un choix fait, on en change au même endroit
  pane._pin = renderPin;
  renderPin();
  more();
  if (t !== 'home') {
    const bar = catBar(t);
    const hero = $('#hero', pane);
    if (hero) { bar.className += ' on-hero'; hero.appendChild(bar); } else { bar.className += ' solo'; pane.insertBefore(bar, host); }
  }
  // Défilement (doigt, souris) : la suite de la liste se charge avant d'arriver en bas.
  const mainEl = $('#main');
  const near = () => { if (n < rows.length && mainEl.contains(pane) && mainEl.scrollTop + mainEl.clientHeight > mainEl.scrollHeight - 1600) more(); };
  if (mainEl) mainEl.addEventListener('scroll', near, { passive: true });
  pane._stop = () => { if (mainEl) mainEl.removeEventListener('scroll', near); };
  host.addEventListener('focusitem', () => {
    const row = current() && current().closest('.row');
    if (!row || n >= rows.length) return;
    let idx = 0; for (let e = row; e.previousElementSibling; e = e.previousElementSibling) idx++;
    if (idx >= host.children.length - 2) more();
  });
  // Catégorie ou tri choisi : on arrive sur les titres ; sinon sur la première vignette de la page.
  pane._entry = () => (cat2 && (sortSel[t] || catSel[t]) && host.querySelector('.card')) || host.querySelector('.card, .stu');
  return pane._entry();
}



// ---------- catégories ----------
const SORT_ICO = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M7 12h10M10 17h4"/></svg>';
function catBar(t) {
  const lbl = catSel[t] ? esc(catSel[t]) : '<span class="cl">Toutes les catégories</span><span class="cs">Catégories</span>';
  const b = h(`<div class="catbar"><button data-f class="btn chip cat-pick">${lbl} ▾</button><button data-f class="btn chip cat-sort${sortSel[t] ? ' on' : ''}" aria-label="Trier">${SORT_ICO}<span>${esc(sortSel[t] ? sortOf(sortSel[t]).label : 'Trier')}</span></button>${picked(t) ? '<button data-f class="btn chip cat-clear" aria-label="Tout afficher">✕</button>' : ''}</div>`);
  $('.cat-sort', b).onclick = () => pickSort(t);
  $('.cat-pick', b).onclick = () => pickCat(t);
  const x = $('.cat-clear', b); if (x) x.onclick = () => clearCat(t);
  return b;
}
export const picked = (t) => !!(catSel[t] || sortSel[t] || stuSel[t]); // quelque chose restreint ou trie l'onglet
export function setCat(t, name) { catSel[t] = name; if (stuSel[t] && !studioItems(t).length) stuSel[t] = null; if (t === 'live') { S.tvView = 'chan'; S.tvTheme = null; } dropPane(t); showTab(t); }

// Studio : seuls les titres changent. La page reste à la même hauteur, la rangée de logos aussi, et la sélection reste sur la vignette touchée.
export function swapStudio(t, k) {
  const main = $('#main'), y = main.scrollTop, xs = [...main.querySelectorAll('.studios .row-scroll')].map((r) => r.scrollLeft);
  stuSel[t] = stuSel[t] === k ? null : k;
  setCat(t, catSel[t]);
  if (panes[t]) { const st = panes[t].el.style; st.animation = 'none'; st.minHeight = y + main.clientHeight + 'px'; } // peu de titres : la page garde assez de hauteur pour ne pas remonter
  main.querySelectorAll('.studios .row-scroll').forEach((r, i) => { r.scrollLeft = xs[i] || 0; });
  const c = main.querySelector('.stu[data-k="' + k + '"]');
  if (c) focus(c, false, document.documentElement.classList.contains('touch'));
  main.scrollTop = y;
}
export function clearCat(t) { sortSel[t] = ''; stuSel[t] = null; setCat(t, null); }
function pickSort(t) {
  const m = h('<div class="modal catpick pop"><div class="cp-in"><div class="cp-head"><h2>Trier</h2><button data-f class="btn d-close" aria-label="Fermer">✕</button></div><div class="cp-list scroll-y"></div></div></div>');
  [{ id: '', label: 'Ordre habituel' }].concat(SORTS).forEach((s) => {
    const b = h(`<button data-f class="btn cp-item${sortSel[t] === s.id ? ' primary' : ''}">${esc(s.label)}</button>`);
    b.onclick = () => { m.remove(); sortSel[t] = s.id; setCat(t, catSel[t]); };
    $('.cp-list', m).appendChild(b);
  });
  const last = current();
  app.appendChild(m);
  m._close = () => { m.remove(); if (last && last.isConnected) focus(last); };
  $('.d-close', m).onclick = m._close;
  outsideClose(m);
  focus($('.cp-item.primary', m));
}
export function pickCat(t) {
  const groups = byCat(S.cat[t]).sort((a, b) => a[0].localeCompare(b[0], 'fr'));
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
    if (!n) add('Toutes les catégories', S.cat[t].length, null);
    groups.forEach(([k, v]) => { if (!n || norm(k).indexOf(n) >= 0) add(k, v.length, k); });
  };
  draw('');
  $('.cp-q', m).oninput = (e) => draw(e.target.value);
  if (!isTv) $('.cp-q', m).onkeydown = (e) => { const first = e.keyCode === 13 && $('.cp-item', m); if (first) { e.preventDefault(); first.click(); } };
  const last = current();
  m._close = () => { m.remove(); if (last && last.isConnected) focus(last); };
  $('.d-close', m).onclick = m._close;
  outsideClose(m);
  focus($('.cp-item.primary', m) || $('.cp-item', m));
}






// Version à jour de l'élément dans le catalogue (les copies mémorisées peuvent dater).
// Table de correspondance construite seulement pour le type demandé (jamais les 70 000 éléments d'un coup au premier affichage).
S.lk = null;


S.toastT = 0;






export const catSel = { movies: null, series: null, live: null };
export const sortSel = { movies: '', series: '' }; // tri choisi dans Films et dans Séries (src/sorts.js), vide : ordre habituel

S.lg = null;


S.lf = null;


// Recherche par programme : on charge « en ce moment » des chaînes les plus probables (récentes, nationales, groupes), par petites vagues,
// et les titres qui correspondent s'ajoutent sous les chaînes au fur et à mesure.
S.lbi = null;

S.lcd = null;


S.scanId = 0; S.scanning = false;





 S.jobT = 0;









 S.imgActive = 0; 



 S.epgBusy = 0;  











// ---------- hero ----------
S.heroT = 0; S.heroItem = null;









S.warmT = 0;





















{
  const sync = () => document.documentElement.classList.toggle('has-detail', !!app.querySelector('.modal.detail'));
  new MutationObserver(sync).observe(app, { childList: true });
}

// Lancer une lecture depuis une fiche : à la fin (ou au retour du lecteur), la sélection revient sur l'affiche d'origine.
S.retCard = null;
S.retFiche = null;












// ---------- lecteur ----------
S.P = null; S.pv = null; S.queue = []; S.qi = 0; S.osdT = 0; S.saveT = 0;

// Application installée : lecteur natif, puis mémorisation de la reprise à la fermeture.
S.playing = false;







// Écran de chargement immédiat au clic : visible dès l'appui, avant même que le lecteur démarre.
S.ldg = null;








S.npAt = -1;


S.lastTap = 0; S.tapT = 0; S.tchLocked = false;












// Un appui sur la vidéo affiche ou masque les commandes ; deux appuis sur le côté gauche / droit avancent de 10 s.
// Appui long sur la vidéo (doigt ou souris) : vitesse ×2 tant qu'on maintient, retour à la vitesse d'avant au relâchement. Pas pour le direct.
S.holdAt = 0;






// Série : liste des épisodes de la saison pour en choisir un pendant la lecture.
S.npHidden = -1;












onLongOk((c) => { if (!c || playerOpen() || $('.modal')) return; if (c._long) c._long(); else if (c._resume) resumeMenu(c); else if (c._item.type === 'live') guideMenu(c); });
// Chaîne suivante ou précédente : touche maintenue, une chaîne au plus toutes les 0,4 s.
let zapAt = 0;
const zap = (d, e) => { const n = performance.now(); if (e && e.repeat && n - zapAt < 400) return; zapAt = n; go(d); };
onKey((k, e) => {
  const anim = document.querySelector('.intro:not(.upd):not(.out)');
  if (anim) { if (k === 'ok' || k === 'back') anim.click(); return true; }
  // Touche Menu ou Info sur une affiche de « Poursuivre la lecture » : menu pour la retirer.
  if (k === 'menu' && !playerOpen() && !$('.modal')) {
    const c = current();
    if (c && c._item && c._resume) { resumeMenu(c); return true; }
    if (c && c._item && c._item.type === 'live') { guideMenu(c); return true; } // guide des programmes de la chaîne
  }
  if (!playerOpen() || $('.modal.panel')) return false;
  const v = $('video', S.pv), it = S.queue[S.qi], live = it.type === 'live';
  if (!$('.p-err', S.pv).classList.contains('hidden') && k === 'ok') { startItem(); return true; }
  if (k === 'cc') { avPanel(); return true; } // touche « sous-titres » de la télécommande
  // Carte « Épisode suivant » affichée : OK enchaîne tout de suite (comme dans l'app Android et sous Windows), Retour l'ignore (goBack).
  if (k === 'ok' && !$('.nextup', S.pv).classList.contains('hidden')) { go(1); return true; }
  if (k === 'ok' && live && channelDigit('ok')) return true;
  // « Passer l'intro » affiché de lui-même (commandes masquées) : OK le valide.
  if (k === 'ok' && !$('.sk-intro', S.pv).classList.contains('hidden') && (!$('.osd', S.pv).classList.contains('on') || $('.sk-intro', S.pv).classList.contains('focus'))) { skipIntro(); return true; }
  showOsd();
  if (k === 'ok' || k === 'play' || k === 'pause') { v.paused ? v.play() : v.pause(); return true; }
  if (k === 'left' || k === 'rw') { if (!live) holdSeek(v, -1); return true; }
  if (k === 'right' && live && !$('.p-qual', S.pv).classList.contains('hidden')) { qualityPanel(); return true; } // chaîne : droite = qualité
  if (k === 'right' || k === 'ff') { if (!live) holdSeek(v, 1); return true; }
  // Série : haut va d'abord sur « Passer l'intro » s'il est là, puis ouvre les épisodes.
  if (k === 'up' && !live && !touchUi()) { const b = $('.sk-intro', S.pv); if (!b.classList.contains('hidden') && !b.classList.contains('focus')) { b.classList.add('focus'); return true; } }
  if (k === 'up') { if (live) zap(-1, e); else if (it.type === 'ep' && S.queue.length > 1 && !touchUi()) episodesPanel(); return true; } // série : haut = épisodes
  if (k === 'down') { if (live) zap(1, e); else if (!touchUi()) avPanel(); return true; } // film ou série : bas = audio et sous-titres (comme sur l'app Android TV)
  return false;
});
onMenu(() => { if (playerOpen() && !$('.modal.panel')) panel(); });

onBack(goBack);
// Direct : chiffres de la télécommande ou du clavier = numéro de la chaîne.
addEventListener('keydown', (e) => { if (/^\d$/.test(e.key) && !e.repeat && !e.ctrlKey && playerOpen() && !$('.modal') && S.queue[S.qi].type === 'live') { e.preventDefault(); channelDigit(e.key); } });
// PC : « / » ou Ctrl+F ouvre la recherche.
addEventListener('keydown', (e) => {
  if (!((e.ctrlKey && e.keyCode === 70) || e.key === '/') || /INPUT|TEXTAREA/.test(e.target.tagName) || !$('.topbar') || playerOpen() || $('.modal')) return;
  e.preventDefault();
  showTab('search');
});
onNativeBack(goBack);
homeRowInit();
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
S.searchCat = null; S.searchIdx = null; S.lastQuery = '';

S.building = null; // { cat, job } : index en cours de construction en arrière-plan
























// ---------- mise à jour ----------
// Une carte en tête des Réglages dit tout : version installée, état de la vérification, ce qui change, progression, bouton. Rien ne s'ouvre tout seul ;
// une pastille rouge sur les Réglages signale seulement qu'une version attend. Android : télécharge l'APK puis ouvre l'installateur d'Android.
// Windows : télécharge en arrière-plan, puis « Redémarrer et installer » (sinon l'installation se fait à la fermeture de l'application).
S.updInfo = null; S.desk = null;                 // Android : { version, url } ; Windows : état d'electron-updater
S.updPct = -1; S.updLoaded = 0; S.updTotal = 0;    // Android : téléchargement en cours (-1 = aucun)
S.updErr = ''; S.updPerm = false; S.updChecking = false; S.updCheckFail = false; S.updAt = Date.now(); S.upCard = null;




if (installedBuild && !kv.get('seenBuild', 0)) { kv.set('seenBuild', installedBuild); kv.set('seenNotes', NOTES[0].v); } // première installation : rien à annoncer










// ---------- démarrage ----------
const demoAsked = new URLSearchParams(location.search).has('demo');
if (S.acct && !demoAsked && foyerAsks() && syncActive(S.acct)) foyerAgain(); else if (S.acct && !demoAsked && foyerNew()) whoView(() => enter(), true); else if (S.acct && !demoAsked && nameless() && !kv.get('nameAsked', 0)) settle(); else if (S.acct && !demoAsked && mustChoose()) whoView(() => enter()); else if (S.acct && !demoAsked) enter(); else if (S.acct) boot(); else loginView();
if (demoAsked) { S.acct = { demo: true, m3u: new URLSearchParams(location.search).get('demo') === 'iptv' ? api.DEMO_M3U : '' }; boot(); }
setTimeout(checkUpdate, 3000);
setInterval(checkUpdate, 15 * 60000);
setInterval(renderUpdate, 30000);
document.addEventListener('visibilitychange', () => { if (!document.hidden) checkUpdate(); });
// Appli laissée ouverte des jours (télé en veille) : le catalogue se met à jour au retour, avec la même limite de 3 h, jamais pendant une lecture.
document.addEventListener('visibilitychange', () => {
  if (document.hidden) return;
  setTimeout(() => { if (!document.hidden && S.cat && S.acct && !S.acct.demo && !offlineMode && !S.playing && !playerOpen() && Date.now() - catTry > 10 * 60e3) refreshCatalog(); }, 6000);
});
// Profils changés sur un autre appareil. Pendant une lecture, on attend : la prochaine synchronisation redemandera.
onProfiles((gone) => { if (!gone || !(S.playing || playerOpen() || $('.modal.pickopt'))) profilesFresh(gone); });
// Foyer supprimé depuis un autre appareil : l'application repart sur le choix du foyer, jamais pendant une lecture.
onFoyerGone(() => { if (S.playing || playerOpen() || !S.acct || foyerAsks()) return; syncStop(); foyerLost(foyerId(S.acct)); location.reload(); });
// Progression ou favoris reçus d'un autre appareil : les rangées de l'accueil se mettent à jour.
// La page peut être sous les yeux de quelqu'un : la sélection, la place dans les rangées et la hauteur à l'écran sont gardées.
function pinQuiet(el) {
  const mn = $('#main');
  if (!mn || !mn.contains(el) || el.classList.contains('p-live')) return el._pin(); // l'onglet TV garde lui-même sa place
  const key = (c) => c && c._item && c._item.type + c._item.id, secOf = (c) => { const r = c.closest('.row.pinned'); return r ? r.className : ''; }, topOf = (c) => c.getBoundingClientRect().top;
  const cur = current(), had = !!cur && el.contains(cur), cards = [...el.querySelectorAll('.card')];
  const mark = had ? cur : cards.filter((c) => topOf(c) > 60)[0], sec = mark && secOf(mark), top = mark && topOf(mark), atTop = mn.scrollTop < 10;
  const at = mark && mark.parentNode ? [...mark.parentNode.children].indexOf(mark) : 0, lefts = {};
  el.querySelectorAll('.row.pinned').forEach((r) => { lefts[r.className] = $('.row-scroll', r).scrollLeft; });
  el._pin();
  const rows = [...el.querySelectorAll('.row.pinned')];
  rows.forEach((r) => { if (lefts[r.className]) $('.row-scroll', r).scrollLeft = lefts[r.className]; });
  if (!mark) return;
  let to = mark;
  if (!mark.isConnected) {
    const left = rows.filter((r) => r.className === sec).map((r) => [...r.querySelectorAll('.card')])[0] || [];
    to = left.filter((c) => key(c) === key(mark))[0] || left[Math.min(at, left.length - 1)] || el.querySelector('.card, [data-f]');
    if (had && to) focus(to, false, document.documentElement.classList.contains('touch'));
  }
  if (!to) return;
  const r = to.getBoundingClientRect();
  if (!atTop || (had && r.bottom > innerHeight - 8)) mn.scrollTop += r.top - top;
}
onRemoteChange((kinds) => {
  if (kinds.indexOf('teams') >= 0) document.dispatchEvent(new Event('teams'));
  Object.keys(panes).forEach((n) => { const el = panes[n].el; if (el && el._pin) pinQuiet(el); });
  document.dispatchEvent(new Event('synced')); // fiche ouverte : cœur, « Reprendre » et avancement des épisodes
});
watchDesktopUpdate((d) => { const was = S.desk && S.desk.state; S.desk = d; renderUpdate(); if (d.state === 'ready' && was !== 'ready') toast('Mise à jour prête : redémarre pour l’installer'); });


if (demoUp) setTimeout(() => {
  if (demoUp === 'new') { kv.set('seenNotes', ''); return renderUpdate(); }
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

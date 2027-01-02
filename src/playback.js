// Lecture : ouverture du lecteur, file d’attente, progression, retour.
import * as api from './api.js';
import { info as ficheOf } from './fiches.js';
import { episodesOf } from './detailui.js';
import { settings, kv } from './store.js';
import { enrich, cleanTitle, nice, episodeStills, episodePlots } from './tmdb.js';
import { capLive } from './channels.js';
import { pickVariant } from './quality.js';
import { isNative, isTv, isPhone, playNative, onNativeProgress, onWantProgramme } from './native.js';
import { createPlayer } from './player.js';
import { focus, toMenu, current } from './nav.js';
import { $, h } from './dom.js';
import { TI } from './icons.js';
import { lv } from './livetime.js';
import { pushRecent, liveFlat, liveRecent, epgNow, epgPeek } from './livetv.js';
import { markEp, epPct, epResume, prog, keysOf, verId } from './library.js';
import { skGet, learnSkip } from './skip.js';
import { loadMarks, pack } from './introdb.js';
import { S } from './state.js';
import { index } from './searchui.js';
import { touchUi, barDrag, holdFast, tchTap, tchTools, tchInit } from './touchui.js';
import { episodesPanel, qualityPanel, showOsd, onTime, skipIntro, introSeeked, introReset } from './playerpanels.js';
import { afterPlayback } from './endscreen.js';
import { app, panes, showTab, clearCat, picked, leaveDownloads } from './app.js';
import { trouble, busyLine } from './subscription.js';
import { confirmPop } from './ui.js';
import * as dls from './downloads.js';
export const dlLocal = (x) => { if (x.type === 'live') return ''; const f = dls.localUrl(x.type === 'ep' ? x : src(x)); return f; };
import { log } from './log.js';
import { stopPreview } from './preview.js';
import { releaseMini, miniBack, miniWanted } from './mini.js';
import { closeAudio } from './screens.js';

export function play(it, q, i, resume) {
  stopPreview();
  // Lecture lancée depuis une affiche (direct) : on la retient pour rendre la sélection au même endroit à la fermeture.
  if (!S.retCard) { const c = current(); if (c && c._item && /\b(card|cr|gc)\b/.test(c.className)) S.retCard = c; }
  if (isNative) return playOnDevice(q, i, resume);
  S.queue = q; S.qi = i;
  if (!S.pv) {
    S.pv = h(`<div class="player"><video playsinline></video><div class="osd"><div class="osd-title"></div><div class="osd-sub"></div>
      <div class="bar"><div class="bar-fill"></div></div><div class="osd-time"></div></div><div class="p-err hidden" role="alert"></div><div class="p-spin"><i></i></div>
      <div class="nextup hidden"><button data-f class="np-skip">Voir le générique</button><button data-f class="np-go">▶ Épisode suivant</button></div>
      <button data-f class="btn sk-intro hidden">Passer l’intro</button><div class="p-num hidden" role="status"></div>
      <button data-f class="btn p-eps">☰ Épisodes</button>
      <button data-f class="btn p-qual hidden" aria-label="Qualité de la chaîne">Qualité</button>
      <button class="btn p-close" aria-label="Fermer">✕</button>
      <div class="tch"><div class="tch-top"><button class="tch-back" aria-label="Retour">${TI.back}</button><div class="tch-title"></div></div>
        <div class="tch-mid"><button class="tch-sk b" aria-label="Reculer de 10 secondes">${TI.rw}</button><button class="tch-pp" aria-label="Lecture ou pause"></button><button class="tch-sk f" aria-label="Avancer de 10 secondes">${TI.fw}</button></div>
        <div class="tch-seek"><span class="tch-t0"></span><div class="tch-track"><div class="tch-fill"></div><i class="tch-fut"></i><i class="tch-dot"></i></div><span class="tch-rem"></span></div>
        <div class="tch-tools"></div><button class="tch-unlock" aria-label="Déverrouiller l'écran">${TI.lock}<span>Déverrouiller</span></button></div></div>`);
    S.P = createPlayer($('video', S.pv));
    tchInit();
    barDrag();
    $('.np-go', S.pv).onclick = () => go(1);
    $('.np-skip', S.pv).onclick = () => { const v = $('video', S.pv); if (v.duration) learnSkip(S.queue[S.qi], { cr: v.duration - v.currentTime }); S.npManual = S.qi; { const o = $('.osd', S.pv), x = $('.p-close', S.pv), t = $('.tch', S.pv); clearTimeout(S.osdT); [o, x, t].forEach(e => e && e.classList.remove('on')); const n = $('.nextup', S.pv); if (n) n.classList.remove('lift'); S.pv.querySelectorAll('.modal.panel').forEach(e => e.remove()); } };
    $('.sk-intro', S.pv).onclick = skipIntro;
    $('video', S.pv).addEventListener('seeking', introSeeked);
    $('.p-eps', S.pv).onclick = episodesPanel;
    $('.p-qual', S.pv).onclick = qualityPanel;
    $('.p-close', S.pv).onclick = closePlayer;
    holdFast();
    // Fenêtre du lecteur ouverte (réglages, épisodes, qualité, audio et sous-titres) : un appui ou un clic à côté la ferme et
    // ne fait rien d'autre (ni pause, ni commandes, ni double-clic) ; le reste du geste est ignoré (capture avant tout autre écouteur).
    let outAt = 0;
    ['mousedown', 'mouseup', 'click', 'dblclick', 'touchstart', 'touchend'].forEach((n) => S.pv.addEventListener(n, (e) => {
      const w = $('.modal.panel, .modal.langs', S.pv);
      if (w) {
        if (e.target.closest('.modal.panel, .lg-cols, .lg-btns')) return; // dans la fenêtre : comportement normal
        if (w.classList.contains('langs')) $('.lg-cancel', w).click(); else w.remove();
        outAt = Date.now();
      } else if (Date.now() - outAt > 450) return;
      e.stopPropagation(); e.preventDefault();
    }, true));
    $('video', S.pv).addEventListener('click', (e) => {
      if (Date.now() - S.holdAt < 450) return; // fin d'un appui long (vitesse ×2) : pas un clic
      if (touchUi()) return tchTap(e);
      const v = $('video', S.pv), shown = $('.osd', S.pv).classList.contains('on'); showOsd(); if (shown) v.paused ? v.play() : v.pause();
    });
    S.pv.addEventListener('mousemove', () => { if (!touchUi()) showOsd(); }); // le « mousemove » compat d'un appui tactile rallumerait les commandes juste avant le clic
    $('.p-err', S.pv).onclick = () => startItem();
    S.P.onError = (m) => { S.pv.classList.remove('loading'); const e = $('.p-err', S.pv), it = S.queue[S.qi];
      const say = (t) => { e.innerHTML = ''; e.appendChild(h('<b></b>')).textContent = t; e.appendChild(h('<small></small>')).textContent = touchUi() ? 'Touche pour réessayer' : 'OK pour réessayer, Retour pour quitter'; };
      say(it.type === 'live' ? 'Cette chaîne ne répond pas' : 'Cette vidéo ne répond pas');
      e.classList.remove('hidden');
      log('lecture', m);
      whyNot().then((t) => { if (t && S.queue[S.qi] === it && !e.classList.contains('hidden')) say(t); }); };
    $('video', S.pv).addEventListener('timeupdate', onTime);
    $('video', S.pv).addEventListener('playing', () => { $('.p-err', S.pv).classList.add('hidden'); S.pv.classList.remove('loading'); });
    $('video', S.pv).addEventListener('waiting', () => S.pv.classList.add('loading'));
    $('video', S.pv).addEventListener('canplay', () => S.pv.classList.remove('loading'));
    $('video', S.pv).addEventListener('ended', () => {
      if (S.queue[S.qi].type === 'live') return;
      if (S.qi >= S.queue.length - 1) closePlayer(true); else if (S.st.autoNext && S.npManual !== S.qi) go(1);
    });
  }
  app.appendChild(S.pv);
  startItem(resume);
}
// Lecture refusée : le compte en est-il la cause (abonnement expiré, suspendu, connexions toutes prises) ? Vide si ce n'est pas lui.
async function whyNot() {
  if (!S.acct || S.acct.demo) return '';
  const ask = api.login(S.acct).then((i) => trouble(i) || busyLine(i), (e) => (e.account ? e.message : ''));
  return Promise.race([ask, new Promise((ok) => setTimeout(() => ok(''), 5000))]);
}
// File de zapping d'une chaîne : l'ordre affiché à l'écran. Lancée depuis « Mes chaînes » ou « Regardées récemment », on zappe dans cette rangée.
export function liveQueue(it, card) {
  const row = card && card.closest && card.closest('.row.liked, .row.recent');
  const near = row ? [...row.querySelectorAll('.card, .cr')].map((c) => c._item) : [];
  return near.length > 1 && near.includes(it) ? near : liveFlat();
}
// Chaîne précédée de son numéro dans la liste en cours : c'est celui que l'on tape sur la télécommande.
export const channelTitle = (q, i) => (q.length > 1 ? i + 1 + ' · ' : '') + titleOf(q[i]);
export const titleOf = (it) => { const t = (it.tmdb && it.tmdb.title) || cleanTitle(it.name).title || it.name; return it.type === 'live' ? capLive(it, '') : nice(t); };
// Chaîne en plusieurs qualités : flux choisi (celui retenu dans le lecteur, sinon la meilleure qualité qui ne dépasse pas le réglage).
const liveQ = () => kv.get('liveQ', {});
// Chaîne en plusieurs qualités ou film en plusieurs versions : le choix mémorisé est rangé sous l'identifiant de la chaîne (ou « m » + film).
const qk = (x) => (x.type === 'movie' ? 'm' : '') + x.id;
export const rememberQ = (it, variantId) => { const m = liveQ(); m[qk(it)] = variantId; kv.set('liveQ', m); };
// Directs : en « Auto », Full HD au maximum (pas de 4K) ; un plafond choisi dans les réglages ou une qualité choisie dans le lecteur l'emporte.
const LIVE_CAP = 1080;
export const chosen = (x) => ((x.type === 'live' || x.type === 'movie') && x.vars ? pickVariant(x, S.st.maxQuality || LIVE_CAP, liveQ()[qk(x)]) : null);
export const src = (x) => { const v = chosen(x); return v ? { ...x, id: v.id, arch: v.arch, ext: v.ext || x.ext } : x; };
// Adresse d'un film ou d'un épisode : la même pour la lecture et pour le chargement d'avance (src/ahead.js), sinon il ne servirait pas.
export const vodUrl = (x) => api.streamUrl(S.acct, x.type === 'ep' ? { ...x, type: 'series' } : src(x), S.st);
function showLoading(title) {
  if (!S.ldg) S.ldg = h('<div class="ldg"><i></i><b></b></div>');
  $('b', S.ldg).textContent = title || '';
  if (!S.ldg.isConnected) app.appendChild(S.ldg);
  // Instantané, sans fondu : sinon l'écran d'avant (liste) reste visible une fraction de seconde entre le clic et le chargement.
  S.ldg.style.transition = 'none';
  void S.ldg.offsetWidth; S.ldg.classList.add('on');
}
function hideLoading() { if (S.ldg) { S.ldg.style.transition = ''; S.ldg.classList.remove('on'); const e = S.ldg; setTimeout(() => { if (!e.classList.contains('on') && e.parentNode) e.remove(); }, 220); } }
let progList = null;
// Application installée : la position arrive aussi pendant la lecture. Sans cela, un film était perdu si l'application s'arrêtait avant le retour du lecteur.
// Les 90 dernières secondes sont ignorées ici : seule la vraie sortie du lecteur décide qu'un film est terminé.
onNativeProgress((p) => {
  const it = progList && progList[p.index];
  if (S.playing && it && p.position > 5) markEp(it, p.position, p.duration);
  if (S.playing && it && it.type !== 'live' && p.position > 5 && p.duration - p.position >= 90) saveProgress(it, p.position, p.duration, null, true);
});
// Direct : programme en cours d'une chaîne pour le lecteur, « début|fin|titre » (secondes), '' si inconnu.
const progOf = (e) => (e && e.title && e.end > e.start ? Math.floor(e.start) + '|' + Math.floor(e.end) + '|' + e.title : '');
onWantProgramme(async (i) => { const it = progList && progList[i]; return S.playing && it && it.type === 'live' ? progOf(await epgNow(it).catch(() => null)) : ''; });
// Série : le lecteur reçoit toutes les saisons (menu « Saisons », et la suite s'enchaîne d'une saison à l'autre).
// Hors connexion, ou fiche introuvable : la file reçue reste telle quelle.
async function wholeSeries(q, i) {
  const ep = q[i], par = ep.parent;
  if (ep.type !== 'ep' || !par || !S.acct || navigator.onLine === false) return [q, i];
  const info = await Promise.race([ficheOf('series', verId(par), par.added).catch(() => null), new Promise((ok) => setTimeout(ok, 1500))]);
  if (!info || !info.seasons) return [q, i];
  const all = Object.keys(info.seasons).reduce((a, s) => a.concat(episodesOf(par, info, s)), []);
  const at = all.findIndex((x) => String(x.id) === String(ep.id));
  if (at < 0) return [q, i];
  const have = new Map(q.map((x) => [String(x.id), x]));
  return [all.map((x) => have.get(String(x.id)) || x), at];
}
async function playOnDevice(q, i, resume) {
  stopPreview();
  if (S.playing) return;
  S.playing = true; releaseMini();
  showLoading(titleOf(q[i]));
  [q, i] = await wholeSeries(q, i);
  // Fenêtre autour du titre choisi : une liste complète (chaînes, très longue série) serait trop lourde à transmettre.
  const half = q[i].type === 'ep' ? 250 : 100;
  const from = Math.max(0, i - half), list = q.slice(from, i + half);
  const plotMax = list.length > 200 ? 110 : 220;
  const auto = S.st.liveFormat === 'auto', isLive = q[i].type === 'live';
  // Langue d'origine (TMDB) : sert à choisir VO / VF et les sous-titres selon le réglage.
  const base = q[i].type === 'ep' ? q[i].parent : q[i];
  let origLang = '';
  // Sans attendre le réseau : la langue connue sert tout de suite ; sinon on lui laisse au plus 0,15 s (le lecteur doit démarrer sans délai).
  if (!isLive && base) {
    if (base.tmdb && base.tmdb.lang) origLang = base.tmdb.lang;
    else {
      const look = (async () => { try { const e = await enrich(base); return (e && e.lang) || ''; } catch { return ''; } })();
      origLang = await Promise.race([look, new Promise((ok) => setTimeout(() => ok(''), 150))]);
    }
  }
  let seen = q[i], ended = false, fail = null;
  // Repères exacts d'intro et de générique de toute la liste (30 demandes au plus, en parallèle ; 2,5 s d'attente au plus, le reste arrive au cache pour la fois suivante). Les lecteurs natifs les reçoivent en une chaîne.
  if (!isLive) await Promise.race([Promise.all(list.slice(Math.max(0, i - from), Math.max(0, i - from) + 30).map(loadMarks)), new Promise((ok) => setTimeout(ok, 2500))]);
  // Vignettes manquantes d'une série : images TMDB / TVmaze, 1,5 s d'attente au plus (le lecteur affiche sans elles sinon).
  const stillsOf = list.map((x) => (x.type === 'ep' && x.img) || '');
  // Résumés manquants : TMDB / TVmaze, mêmes réponses que la fiche (gardées en mémoire, pas de demande de plus).
  if (!isLive && list.some((x) => x.type === 'ep' && x.parent && (!x.img || !x.plot))) {
    // La saison regardée d'abord, la seule que l'on attend ; les autres arrivent si elles sont prêtes.
    const seasons = [...new Set([q[i]].concat(list).filter((x) => x.type === 'ep' && x.parent && (!x.img || !x.plot)).map((x) => x.season))].slice(0, 6);
    const jobs = seasons.map(async (sn) => {
      const par = list.find((x) => x.type === 'ep' && x.season === sn).parent;
      const [st, pl] = await Promise.all([episodeStills(par, sn).catch(() => null), episodePlots(par, sn).catch(() => null)]);
      list.forEach((x, k) => { if (x.type !== 'ep' || x.season !== sn) return; if (st && !stillsOf[k] && st[x.num]) stillsOf[k] = st[x.num]; if (pl && !x.plot && pl[x.num]) x.plot = pl[x.num]; });
    });
    const first = seasons[0] === q[i].season ? jobs[0] : null;
    if (first) await Promise.race([first, new Promise((ok) => setTimeout(ok, 1500))]);
  }
  try {
    const opts = {
      urls: list.map((x) => dlLocal(x) || (isLive ? api.streamUrl(S.acct, src(x), auto ? { ...S.st, liveFormat: 'm3u8' } : S.st) : vodUrl(x))),
      alts: list.map((x) => (x.type === 'live' && auto ? api.streamUrl(S.acct, src(x), { ...S.st, liveFormat: 'ts' }) : '')),
      // Qualités d'une chaîne (HD, Full HD, 4K…) : le lecteur permet de passer de l'une à l'autre.
      variants: list.map((x) => ((x.type === 'live' || x.type === 'movie') && x.vars && !dlLocal(x) ? JSON.stringify({ cur: Math.max(0, x.vars.findIndex((v) => v.id === src(x).id)), kind: x.type, list: x.vars.map((v) => ({ l: v.label, u: api.streamUrl(S.acct, { type: x.type, id: v.id, ext: v.ext || x.ext }, auto ? { ...S.st, liveFormat: 'm3u8' } : S.st), a: x.type === 'live' && auto ? api.streamUrl(S.acct, { type: 'live', id: v.id }, { ...S.st, liveFormat: 'ts' }) : '' })) }) : '')),
      titles: list.map((x, k) => (isLive ? channelTitle(q, from + k) : titleOf(x))),
      // Vignettes des épisodes (panneau « Épisodes » du lecteur Android) : celles du serveur, sinon TMDB / TVmaze (voir plus haut).
      stills: stillsOf,
      pcts: isLive ? '' : list.map((x) => (x.type === 'ep' ? epPct(x.parent, x.season, x.num) : 0)).join(','), // avancement (trait rouge des vignettes)
      resumes: isLive ? '' : list.map((x) => (x.type === 'ep' ? epResume(x.parent, x.season, x.num) : 0)).join(','), // secondes où reprendre un épisode touché dans la liste
      plots: list.map((x) => (x.type === 'ep' && x.plot ? String(x.plot).slice(0, plotMax) : '')),
      // Télévision : nom de la série en haut à droite, « S1 : E1 « titre » » dessous.
      heads: list.map((x) => (x.type === 'ep' && x.parent ? titleOf(x.parent) : '')),
      epis: list.map((x) => (x.type === 'ep' ? `S${x.season} : E${x.num}${x.ept ? ` « ${x.ept} »` : ''}` : '')),
      progs: isLive ? list.map((x) => progOf(epgPeek(x))) : [], // programmes déjà connus, sans appel au serveur ; le lecteur demande celui qui manque
      // Replay (catch-up) : jours d'archive de chaque chaîne et fuseau du serveur, pour reculer au-delà de la mémoire du lecteur.
      arch: list.map((x) => (x.type === 'live' ? (src(x).arch || 0) : 0)), tz: list.some((x) => x.type === 'live' && src(x).arch > 0) ? await api.serverTz(S.acct) : '',
      index: i - from, position: resume || 0, live: isLive,
      // Direct : place de cette fenêtre dans la liste complète et chaîne regardée juste avant (numéros, « chaîne précédente »).
      base: from, total: q.length, last: isLive ? lastChannel(q, i) : -1,
      marks: isLive ? '' : pack(list),
      thumbs: !!S.st.thumbs, conns: conns(), autoNext: !!S.st.autoNext, skipIl: skGet(q[i]).il || 0, skipIs: skGet(q[i]).is == null ? -1 : skGet(q[i]).is, skipCr: skGet(q[i]).cr || 0,
      mini: isLive && miniWanted(),
      engine: S.st.engine || 'exo', origLang, audioMode: S.st.audioMode || 'auto', buffer: S.st.buffer || (isLive ? 15 : 45), maxQuality: S.st.maxQuality || LIVE_CAP, aspect: S.st.aspect, subSize: S.st.subSize, subColor: S.st.subColor, subFont: S.st.subFont, subBold: !!S.st.subBold, subPos: S.st.subPos, subBg: S.st.subBg,
    };
    progList = list;
    closeAudio(); // aucun son de l'interface pendant un film
    if (!list.every(dlLocal)) dls.suspend(); // tout est déjà sur l'appareil : la connexion reste libre
    let r = await playNative(opts);
    // Le moteur n'a pas su lire : l'autre (VLC ↔ ExoPlayer) reprend seul, à la même place.
    if (r && r.failed) r = await playNative({ ...opts, engine: opts.engine === 'vlc' ? 'exo' : 'vlc', fallback: true, index: r.index, position: r.position || opts.position });
    // Un choix fait dans le lecteur (audio ou sous-titres) devient le réglage par défaut.
    if (r.mode && r.mode !== S.st.audioMode) { S.st.audioMode = r.mode; settings.set(S.st); }
    // Qualités choisies dans le lecteur (index de la chaîne dans la liste → index de la qualité) : retenues pour la prochaine fois.
    if (r.picks) { try { const pk = typeof r.picks === 'string' ? JSON.parse(r.picks) : r.picks; Object.keys(pk).forEach((n) => { const x = list[+n]; if (x && x.vars && x.vars[pk[n]]) rememberQ(x, x.vars[pk[n]].id); }); } catch { /* ignoré */ } }
    const it = list[r.index];
    if (it) seen = it;
    // Numéro hors de la fenêtre transmise : le lecteur se referme et rouvre aussitôt sur cette chaîne.
    if (isLive && r.jump >= 0 && q[r.jump]) { pushRecent(it); S.playing = false; return playOnDevice(q, r.jump); }
    ended = !!r.ended && r.duration > 0 && r.position >= r.duration * 0.9;
    if (it && it.type === 'live') { pushRecent(it); if (S.retCard) S.retCard = { isConnected: false, _item: it, _resume: S.retCard._resume }; }
    // Durées apprises dans le lecteur (intro, générique de fin), retenues pour la série.
    if (it) learnSkip(it, { il: r.skipIl > 0 ? r.skipIl : null, is: r.skipIs >= 0 ? r.skipIs : null, cr: r.skipCr > 0 ? r.skipCr : null });
    if (it && it.type !== 'live' && r.duration && r.position > 5) saveProgress(it, r.position, r.duration, list[r.index + 1]);
  } catch (e) {
    fail = e;
    log('lecture', e);
  }
  hideLoading();
  dls.unsuspend();
  S.playing = false; miniBack();
  if (S.tab === 'home' && panes.home && panes.home.el._pin) panes.home.el._pin(); // accueil affiché : seule la rangée de reprise est refaite, on reste à sa place
  else { delete panes.home; if (S.tab === 'home' && $('#main') && !$('.modal')) showTab('home'); }
  await afterPlayback(seen, ended);
  if (!fail) return;
  const why = await whyNot();
  if (S.playing) return; // déjà relancé entre-temps
  confirmPop('Lecture impossible', why || (seen.type === 'live' ? 'Cette chaîne ne répond pas pour le moment.' : 'Cette vidéo ne répond pas pour le moment.') + ' Vérifie ta connexion, puis réessaie.', 'Réessayer', () => play(q[i], q, i, resume), true, 'Fermer');
}
// `during` : sauvegarde en cours de lecture (la synchronisation entre appareils est alors espacée).
export function saveProgress(it, t, duration, next, during) {
  markEp(it, t, duration);
  const p = prog(); const base = it.type === 'ep' ? it.parent : it;
  const [k, ...others] = keysOf(base);
  others.forEach((x) => delete p[x]); // une seule entrée par titre, même réuni à partir de plusieurs versions
  const ref = (e) => ({ id: e.id, season: e.season, num: e.num });
  if (duration - t < 90) {
    // Épisode terminé : la série reprend à l'épisode suivant s'il y en a un ; un film terminé sort de la liste.
    if (it.type === 'ep' && next && next.type === 'ep') p[k] = { t: 0, d: 0, at: Date.now(), item: strip(base), ep: ref(next) }; else delete p[k];
  } else p[k] = { t, d: duration, at: Date.now(), item: strip(base), ...(it.type === 'ep' ? { ep: ref(it) } : {}) };
  kv.set('prog', p, during);
}
export async function startItem(resume) {
  S.npAt = -1; S.npHidden = -1; S.npManual = -1;
  { const t0 = $('.tch', S.pv); if (t0) t0._lb = null; }
  lv.replay = 0; lv.pausedAt = 0; lv.win = null; lv.epgAt = 0; lv.busy = false;
  const it = S.queue[S.qi];
  const video = $('video', S.pv);
  loadMarks(it); loadMarks(S.queue[S.qi + 1]); // repères d'intro et de générique : arrivent seuls, sans retarder la lecture
  $('.p-err', S.pv).classList.add('hidden');
  S.pv.classList.add('loading');
  $('.osd-title', S.pv).textContent = it.type === 'live' ? channelTitle(S.queue, S.qi) : titleOf(it);
  $('.osd-sub', S.pv).textContent = '';
  // Rien ne doit rester du film précédent : barre et temps remis à zéro, et pas de barre sur un direct.
  $('.bar-fill', S.pv).style.width = '0'; $('.osd-time', S.pv).textContent = '';
  $('.bar', S.pv).classList.toggle('hidden', it.type === 'live');
  if (it.type === 'live') epgNow(it).then((e) => { if (e && S.queue[S.qi] === it) $('.osd-sub', S.pv).textContent = e.title; });
  showOsd();
  tchTools();
  introReset(); $('.sk-intro', S.pv).classList.add('hidden');
  { const b = $('.p-eps', S.pv); b.classList.toggle('hidden', !((it.type === 'ep' || it.type === 'live') && S.queue.length > 1)); b.textContent = it.type === 'live' ? '☰ Chaînes' : '☰ Épisodes'; }
  { const v = chosen(it); const b = $('.p-qual', S.pv); b.classList.toggle('hidden', !v); if (v) b.textContent = '⚙ ' + v.label; }
  const web = { ...S.st, buffer: S.st.buffer || (it.type === 'live' ? 15 : 45), liveFormat: S.st.liveFormat === 'auto' ? 'm3u8' : S.st.liveFormat };
  const url = api.streamUrl(S.acct, it.type === 'ep' ? { ...it, type: 'series' } : src(it), web);
  await S.P.load(url, web, it.type === 'live');
  if (resume) video.currentTime = resume;
}
export function go(d) {
  // Épisode suivant demandé avant la fin, sans la carte : le reste est considéré comme le générique de fin.
  const v = $('video', S.pv), it = S.queue[S.qi];
  if (d === 1 && v && v.duration && $('.nextup', S.pv).classList.contains('hidden') && v.duration - v.currentTime > 20) learnSkip(it, { cr: v.duration - v.currentTime });
  goTo((S.qi + d + S.queue.length) % S.queue.length);
}
// Chaîne regardée avant celle-ci, si elle est dans la liste en cours.
const lastChannel = (q, i) => { const x = liveRecent().filter((c) => c !== q[i])[0]; return x ? q.indexOf(x) : -1; };
// Numéro tapé à la télécommande ou au clavier : la chaîne s'ouvre au dernier chiffre possible, ou 1,6 s après ; 0 tout seul = chaîne précédente.
let typed = '', typedT = 0;
export function channelDigit(d) {
  const q = S.queue, box = $('.p-num', S.pv);
  const end = () => { const n = +typed; typed = ''; box.classList.add('hidden'); if (n > 0 && n <= q.length && n - 1 !== S.qi) goTo(n - 1); };
  clearTimeout(typedT);
  if (d === 'ok') { if (!typed) return false; end(); return true; }
  if (!typed && d === '0') { const n = lastChannel(q, S.qi); if (n >= 0) goTo(n); return true; }
  typed += d;
  const x = q[+typed - 1];
  box.innerHTML = '<b></b><span></span>'; $('b', box).textContent = typed; $('span', box).textContent = x ? titleOf(x) : 'Aucune chaîne';
  box.classList.remove('hidden');
  if (typed.length >= String(q.length).length) typedT = setTimeout(end, 500); else typedT = setTimeout(end, 1600);
  return true;
}
export function goTo(i, resume) {
  S.qi = i; $('.nextup', S.pv).classList.add('hidden'); startItem(resume);
  // Chaîne atteinte en zappant : retenue dans « Regardées récemment » et sélectionnée au retour.
  const now = S.queue[S.qi];
  if (now.type === 'live') { pushRecent(now); if (S.retCard) S.retCard = { isConnected: false, _item: now, _resume: S.retCard._resume }; }
}
export const strip = (i) => { const { tmdb, _t, ...r } = i; return r; };
export function closePlayer(done) {
  clearTimeout(typedT); typed = '';
  const ended = done === true, it = S.queue[S.qi], video = $('video', S.pv);
  // Position exacte retenue en sortant (la sauvegarde pendant la lecture n'a lieu que toutes les 10 s).
  if (it && it.type !== 'live' && video.duration && (ended || video.currentTime > 5)) saveProgress(it, ended ? video.duration : video.currentTime, video.duration, S.queue[S.qi + 1]);
  const pan = $('.modal.panel', S.pv); if (pan) pan.remove();
  S.P.stop(); S.pv.remove();
  if (S.tab === 'home' && panes.home && panes.home.el._pin) panes.home.el._pin();
  else { delete panes.home; const v = $('#main'); if (S.tab === 'home' && v) showTab('home'); }
  afterPlayback(it, ended);
}
export function playerOpen() { return S.pv && S.pv.isConnected; }
export const goBack = () => {
  const anim = document.querySelector('.intro:not(.upd):not(.out)'); if (anim) return anim.click();
  const cf = $('.modal.confirm'); if (cf) return cf._close();
  const pan = $('.modal.panel, .modal.langs'); if (pan) return pan.remove();
  if (playerOpen()) { const nu = $('.nextup', S.pv); if (nu && !nu.classList.contains('hidden') && S.npManual !== S.qi) return $('.np-skip', S.pv).click(); return closePlayer(); }
  const u = $('.modal.update'); if (u) return u._close();
  const ab = $('.modal.about'); if (ab) return ab._close();
  const tr = $('.modal.trailer'); if (tr) return tr._close();
  const sn = $('.modal.seasons'); if (sn) return sn._close();
  const ds = $('.modal.dl-series'); if (ds) return ds._close();
  const wn = $('.modal.whatsnew'); if (wn) return wn._close();
  const pl = document.querySelectorAll('.modal.pickopt'), po = pl[pl.length - 1]; if (po) return po._close();
  const wh = $('.modal.who'); if (wh) return wh._back();
  const cp = $('.modal.catpick'); if (cp) return cp._close();
  const en = $('.modal.endnext'); if (en) return en._close();
  const dm = document.querySelectorAll('.modal.detail'), m = dm[dm.length - 1]; if (m) return m._back ? m._back() : m._close(); // la fiche ou l'acteur du dessus : Retour revient à la précédente s'il y en a une
  const sp = $('#main .settings'); if (sp && sp._back && sp._back()) return; // Réglages : de la sous-page à la première page
  // Recherche de chaînes remplie : Retour l'efface avant de quitter l'onglet.
  const ls = $('#main .lsbar input');
  if (ls && ls.value) { ls.value = ''; ls.dispatchEvent(new Event('input')); const fr = S.findRet; S.findRet = null; if (fr) { ls.blur(); return ls.closest('.p-live')._toMatch(fr); } if (!document.documentElement.classList.contains('touch')) focus(ls); else ls.blur(); return; }
  // Au doigt, dans l'onglet TV : Retour défait d'abord le thème ou la catégorie, puis la vue.
  const lp = S.tab === 'live' && document.documentElement.classList.contains('touch') && $('#main .p-live'); if (lp && lp._back && lp._back()) return;
  if (S.tab === 'downloads' && leaveDownloads()) return; // téléchargements ouverts depuis l'écran de connexion
  // Téléphone : comme toute appli Android, Retour depuis un autre onglet ramène à l'accueil, puis depuis l'accueil quitte l'appli.
  if (!isTv && (matchMedia('(max-width:640px)').matches || (isPhone && !window.fluxDesktop))) { // téléphone, y compris en paysage
    if (!$('.topbar')) return 'exit';
    if (S.tab !== 'home' && !(S.tab === 'downloads' && document.documentElement.classList.contains('offline'))) { showTab('home'); const mn = $('#main'); if (mn) mn.scrollTop = 0; return; }
    return 'exit';
  }
  // Films, Séries : Retour sort d'abord de la catégorie choisie.
  if ((S.tab === 'movies' || S.tab === 'series') && picked(S.tab) && !$('.tab.focus')) return clearCat(S.tab);
  // Sport, Guide, Chaînes : un premier Retour remonte à la barre de choix, le suivant va au menu.
  const st = $('#main .p-live .sptabs .spt.sel'), sc = current();
  if (st && sc && sc.closest('.p-live .rows') && !sc.closest('.sptabs')) { $('#main').scrollTop = 0; focus(st, false); return; }
  // Loin dans l'onglet TV : un premier Retour remonte aux groupes, le suivant va au menu.
  const mnl = $('#main'), cl = current(), gs = $('#main .p-live .gbar .sel');
  if (gs && mnl && cl && cl.closest('.p-live .rows') && mnl.scrollTop > innerHeight * 0.8) { mnl.scrollTop = 0; focus(gs, false); return; }
  const t = document.querySelector('.tab.focus'); if (!t && $('.topbar') && !toMenu()) { focus($('.tab.active') || $('.tab')); const mn = $('#main'); if (mn) mn.scrollTop = 0; }
};
/** Connexions de l'abonnement pour le lecteur Android (0 : inconnu). 1 aussi quand les autres appareils ne laissent que celle de la lecture : les aperçus n'en demandent alors pas une de plus. */
function conns() {
  const i = kv.get('acctInfo', null) || {};
  return i.max > 0 && i.on >= i.max - 1 ? 1 : i.max || 0;
}

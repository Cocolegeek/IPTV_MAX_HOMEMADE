// Réglages, À propos, Nouveautés et carte de mise à jour.
import { logText } from './log.js';
import { account, settings, kv, defaults } from './store.js';
import { login } from './api.js';
import { infoLine, useLine } from './subscription.js';
import { isNative, isPhone, isTv } from './native.js';
import { findUpdate, installUpdate, installDesktop, downloadDesktop, checkDesktop, releaseNotes, installedBuild } from './update.js';
import { versionLabel, showVersion } from './version.js';
import { logoMark, wordmark, fillNotes } from './screens.js';
import { focus, current } from './nav.js';
import { idbSet } from './cache.js';
import { $, h, esc } from './dom.js';
import { fmt } from './format.js';
import { S } from './state.js';
import { app, applyMenu, applyText, loginView, ckey, refreshCatalog } from './app.js';
import { seen } from './rows.js';
import subDemo from './img/subs-demo.webp';
import { go } from './playback.js';
import { top, open } from './detailui.js';
import { confirmPop, outsideClose, toast } from './ui.js';
import { avPanel } from './playerpanels.js';
import { syncStart, syncAvailable } from './sync.js';
import { currentProfile } from './profiles.js';
import { profilesView } from './profilesui.js';

// ---------- réglages ----------
// Chaque réglage : libellé, explication courte, valeurs possibles (cliquer fait défiler), affichage.
const yesNo = (v) => (v ? 'Oui' : 'Non');
const OPT = {
  // kind : 'switch' = oui/non (interrupteur) ; 'seg' = quelques valeurs courtes côte à côte ; 'pick' = liste de choix longs.
  audioMode: { kind: 'pick', label: 'Langue et sous-titres', hint: 'Choisie automatiquement pour chaque film', vals: ['auto', 'vf', 'vo', 'vostfr'], fmt: (v) => ({ auto: 'Auto', vf: 'Toujours en français', vo: 'Version originale', vostfr: 'VO + sous-titres français' }[v]), sub: (v) => ({ auto: 'La VO est sous-titrée en français si la langue d’origine n’est pas le français', vf: 'Audio français quand il existe', vo: 'Audio d’origine, sans sous-titres', vostfr: 'Audio d’origine avec sous-titres français' }[v]) },
  subSize: { kind: 'seg', label: 'Taille', vals: ['s', 'm', 'l', 'xl'], fmt: (v) => ({ s: 'Petite', m: 'Normale', l: 'Grande', xl: 'Très grande' }[v]), seg: (v) => ({ s: 'Petite', m: 'Normale', l: 'Grande', xl: 'Géante' }[v]) },
  subColor: { kind: 'seg', label: 'Couleur', vals: ['white', 'yellow', 'cyan', 'green'], fmt: (v) => ({ white: 'Blanc', yellow: 'Jaune', cyan: 'Cyan', green: 'Vert' }[v]) },
  subFont: { kind: 'seg', label: 'Police', vals: ['sans', 'serif', 'mono'], fmt: (v) => ({ sans: 'Moderne', serif: 'Classique', mono: 'Machine' }[v]) },
  subBg: { kind: 'seg', label: 'Fond', vals: ['outline', 'shadow', 'box'], fmt: (v) => ({ outline: 'Contour', shadow: 'Ombre', box: 'Bandeau' }[v]) },
  subBold: { kind: 'seg', label: 'Épaisseur', vals: [false, true], fmt: (v) => (v ? 'Grasse' : 'Normale') },
  subPos: { kind: 'seg', label: 'Position', vals: ['low', 'mid', 'high'], fmt: (v) => ({ low: 'Basse', mid: 'Normale', high: 'Haute' }[v]) },
  autoNext: { kind: 'switch', label: 'Épisode suivant automatique', hint: 'Enchaîne sans rien toucher à la fin d’un épisode' },
  maxQuality: { kind: 'seg', label: 'Qualité maximale', hint: 'Auto : Full HD au maximum', vals: [0, 480, 720, 1080, 2160], fmt: (v) => (v ? v + 'p' : 'Auto'), seg: (v) => (v === 2160 ? '4K' : v ? v + 'p' : 'Auto') },
  // Une seule option pour l'animation de démarrage et son son.
  intro: {
    kind: 'seg', label: 'Animation de démarrage', vals: ['sound', 'silent', 'off'], fmt: (v) => ({ sound: 'Avec le son', silent: 'Sans le son', off: 'Désactivée' }[v]), seg: (v) => ({ sound: 'Avec le son', silent: 'Sans le son', off: 'Aucune' }[v]),
    get: () => (S.st.intro === false ? 'off' : S.st.introSound === false ? 'silent' : 'sound'),
    set: (v) => { S.st.intro = v !== 'off'; S.st.introSound = v === 'sound'; },
  },
  uiSize: { kind: 'seg', label: 'Taille du texte', vals: ['m', 'l', 'xl'], fmt: (v) => ({ m: 'Normale', l: 'Grande', xl: 'Très grande' }[v]) },
  menu: { kind: 'seg', label: 'Menu', hint: 'Auto : barre latérale sur télévision', vals: ['auto', 'top', 'side'], fmt: (v) => ({ auto: 'Auto', top: 'Barre du haut', side: 'Barre latérale' }[v]), seg: (v) => ({ auto: 'Auto', top: 'En haut', side: 'Sur le côté' }[v]) },
  lowPower: { kind: 'switch', label: 'Animations réduites', hint: 'Pour les anciennes TV et appareils lents' },
  buffer: { kind: 'seg', label: 'Mémoire tampon', hint: 'Plus elle est grande, moins la vidéo saccade (démarrage plus lent)', vals: [0, 10, 20, 30, 60, 90], fmt: (v) => (v ? v + ' s' : 'Auto') },
  liveFormat: { kind: 'seg', label: 'Format du direct', hint: 'Auto : HLS, puis MPEG-TS en cas de problème', vals: ['auto', 'm3u8', 'ts'], fmt: (v) => ({ auto: 'Auto', ts: 'MPEG-TS', m3u8: 'HLS' }[v]) },
  livePreview: { kind: 'switch', label: 'Aperçu des chaînes', hint: 'La chaîne sélectionnée passe en miniature après une seconde, et sa dernière image reste affichée. Ouvre une brève 2ᵉ connexion au serveur : à couper si ton abonnement n’en permet qu’une' },
  thumbs: { kind: 'switch', label: 'Aperçus d’images', hint: 'Image du film pendant l’avance. Ouvre une brève 2ᵉ connexion au serveur : à activer seulement si ton abonnement le permet' },
  engine: { kind: 'seg', label: 'Moteur vidéo', hint: 'ExoPlayer par défaut ; VLC lit certains flux difficiles (réservé à Android)', vals: ['exo', 'vlc'], fmt: (v) => ({ exo: 'ExoPlayer', vlc: 'VLC' }[v]) },
  sync: { kind: 'switch', label: 'Synchroniser entre mes appareils', hint: 'Reprise des films et favoris identiques partout, sans rien partager de tes identifiants' },
  aspect: { kind: 'seg', label: 'Format de l’image', vals: ['contain', 'cover', 'fill'], fmt: (v) => ({ contain: 'Ajusté', cover: 'Remplir', fill: 'Étiré' }[v]) },
};
// Enregistre une valeur de réglage et prévient l'appelant.
function applyOpt(key, val, onChange) {
  const o = OPT[key];
  if (o.set) o.set(val); else S.st[key] = val;
  settings.set(S.st);
  document.documentElement.classList.toggle('low', S.st.lowPower);
  if (key === 'menu') applyMenu();
  if (key === 'uiSize') applyText();
  if (key === 'sync') syncStart(S.acct);
  onChange && onChange(key);
}
// Un réglage = le contrôle qui lui convient : interrupteur, sélecteur à segments ou liste de choix.
function optButton(key, onChange) {
  const o = OPT[key];
  const get = o.get || (() => S.st[key]);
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
      if (key === 'subColor') { const d = h('<i class="cdot"></i>'); d.style.background = SUB_RGB[v]; x.insertBefore(d, x.firstChild); }
      x.onclick = () => { applyOpt(key, v, onChange); draw(); };
      btns.push(x); seg.appendChild(x);
    });
    draw();
    row._draw = draw;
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
  const o = OPT[key], get = o.get || (() => S.st[key]);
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
const buildLabel = versionLabel;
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
  box.classList.remove('hidden'); box.innerHTML = '<div class="sk-list"><i class="sk sk-line"></i><i class="sk sk-line" style="width:80%"></i><i class="sk sk-line" style="width:65%"></i></div>';
  const l = await releaseNotes(0, 10);
  if (!m.parentNode) return;
  if (l.length) fillNotes(box, l); else box.textContent = 'Aucune note de version pour l’instant.';
  more();
}
// Texte à coller dans un message pour signaler un problème : version, appareil, réglages de lecture et journal (sans adresse ni identifiant).
const diagnostic = () => ['Potimarron TV ' + versionLabel(), navigator.userAgent, screen.width + '×' + screen.height + ' · moteur ' + S.st.engine + ' · direct ' + S.st.liveFormat + ' · qualité ' + (S.st.maxQuality || 'auto'), '', logText()].join('\n');
async function copyText(t) {
  try { await navigator.clipboard.writeText(t); return true; } catch { /* page non sécurisée ou ancien navigateur : méthode classique */ }
  const a = document.createElement('textarea');
  a.value = t; a.style.cssText = 'position:fixed;opacity:0'; document.body.appendChild(a); a.select();
  let ok = false; try { ok = document.execCommand('copy'); } catch { /* refusé */ }
  a.remove();
  return ok;
}
function aboutView() {
  const m = h(`<div class="modal about pop"><div class="ab-in"><div class="cp-head"><h1 class="wm">${wordmark()}</h1><button data-f class="btn d-close" aria-label="Fermer">✕</button></div><div class="ab-body scroll-y" data-rd>
    <p>Potimarron TV est un lecteur. Il ne fournit, n’héberge et ne recommande aucun contenu : tu dois disposer des droits sur les flux que tu lis.</p>
    <p>Version ${versionLabel()}. Logiciel libre sous licence GPL-3.0, code source sur GitHub (Cocolegeek/IPTV_MAX_HOMEMADE).</p>
    <h3>Données</h3>
    <p>Ce produit utilise l’API de TMDB mais n’est ni approuvé ni certifié par TMDB. Affiches, visuels, synopsis, distributions et avis : The Movie Database (themoviedb.org).</p>
    <p>Vignettes d’épisodes et de programmes : TVmaze (tvmaze.com, licence CC BY-SA).</p>
    <h3>Diagnostic</h3>
    <pre class="diag" style="white-space:pre-wrap;font-size:.8em;opacity:.8">${esc(logText())}</pre>
    ${isTv ? '' : '<button data-f class="btn diag-copy">Copier le diagnostic</button>'}
    <h3>Composants</h3>
    <p>ExoPlayer / Media3 (Apache-2.0), FFmpeg (GPL-3.0), VLC / libVLC (LGPL-2.1+), mpv (GPL-2.0+), Capacitor et Electron (MIT), hls.js et mpegts.js (Apache-2.0), polices Plus Jakarta Sans et Audiowide (SIL OFL 1.1). Détail dans NOTICE.md du dépôt.</p>
    </div><i class="rd-fade"></i></div></div>`);
  app.appendChild(m);
  readMore(m);
  const cp = $('.diag-copy', m); if (cp) cp.onclick = () => copyText(diagnostic()).then((ok) => toast(ok ? 'Diagnostic copié' : 'Copie impossible sur cet appareil'));
  const last = current();
  m._close = () => { m.remove(); if (last && last.isConnected) focus(last); };
  $('.d-close', m).onclick = m._close;
  outsideClose(m);
  focus($('.d-close', m));
}
// Aperçu des sous-titres : image de film fixe + mêmes réglages que le lecteur (tailles en fraction de la hauteur, comme ExoPlayer).
// Approximation fidèle de la taille, de la couleur, du fond et de la famille de police ; le rendu exact dépend du moteur de l'appareil.
const SUB_PX = { s: 0.045, m: 0.0533, l: 0.068, xl: 0.085 };
const SUB_POS = { low: 0.025, mid: 0.07, high: 0.16 };
const SUB_RGB = { white: '#fff', yellow: '#ffd60a', cyan: '#4fd8ff', green: '#5ee07a' };
const SUB_FAM = { sans: 'Roboto,"Helvetica Neue",Arial,sans-serif', serif: 'Georgia,"Times New Roman",serif', mono: 'Consolas,Menlo,"Courier New",monospace' };
function subPreview() {
  const el = h('<div class="subpv" aria-hidden="true"><img alt="" src="' + subDemo + '"><p><span>I’m the king of the world!</span></p></div>');
  const sp = $('span', el), line = $('p', el);
  const draw = () => {
    const st = S.st, hgt = el.offsetWidth * 0.5625; // hauteur de l'image 16:9 entière, dont la bande ne montre qu'une partie
    const px = Math.max(10, Math.round(hgt * (SUB_PX[st.subSize] || SUB_PX.m)));
    line.style.bottom = Math.round(hgt * (SUB_POS[st.subPos] || SUB_POS.mid)) + 'px';
    const col = SUB_RGB[st.subColor] || SUB_RGB.white;
    sp.style.cssText = 'font-size:' + px + 'px;font-family:' + (SUB_FAM[st.subFont] || SUB_FAM.sans) + ';font-weight:' + (st.subBold ? 700 : 400) + ';color:' + col + ';' + (st.subBg === 'box' ? 'background:rgba(0,0,0,.8);padding:.05em .4em;text-shadow:none' : st.subBg === 'shadow' ? 'text-shadow:0 .06em .08em rgba(0,0,0,.95)' : 'text-shadow:-1px -1px 0 #000,1px -1px 0 #000,-1px 1px 0 #000,1px 1px 0 #000,0 0 .08em #000');
  };
  draw();
  setTimeout(draw, 0);
  const onResize = () => { if (el.isConnected) draw(); else window.removeEventListener('resize', onResize); };
  window.addEventListener('resize', onResize);
  return { el, draw };
}
// Fenêtre « Plus de détails » : tous les réglages des sous-titres, sous le même aperçu, qui ne défile pas.
const SUB_KEYS = ['subSize', 'subFont', 'subColor', 'subBg', 'subBold', 'subPos'];
function subDlg(from, done) {
  const m = h('<div class="modal pickopt subdlg pop"><div class="cp-in"><div class="cp-head"><h2>Sous-titres</h2><button data-f class="btn d-close" aria-label="Fermer">✕</button></div><div class="sd-b"><div class="sd-pv"></div><div class="cp-list scroll-y sec-box"></div></div></div></div>');
  const list = $('.cp-list', m), pv = subPreview();
  $('.sd-pv', m).appendChild(pv.el);
  const rows = SUB_KEYS.map((k) => list.appendChild(optButton(k, pv.draw)));
  list.appendChild(actionRow('Rétablir l’apparence d’origine', '', () => {
    SUB_KEYS.forEach((k) => applyOpt(k, defaults[k]));
    rows.forEach((r) => r._draw());
    pv.draw();
  }, 'sd-reset'));
  m._close = () => { m.remove(); done(); if (from.isConnected) focus(from); };
  $('.d-close', m).onclick = m._close;
  app.appendChild(m);
  pv.draw();
  outsideClose(m);
  focus($('.segb.on', list));
}
// « Mon abonnement » : redemande son état au serveur (date de fin, connexions utilisées).
async function checkAccount(b) {
  const val = b.querySelector('b');
  val.textContent = 'Vérification…';
  try { toast(useLine(await login(S.acct)), 4000); } catch (e) { toast(e.message, 6000); }
  val.textContent = infoLine();
}
export function settingsView(main) {
  // Écran épuré : seulement ce qui relève d'un choix personnel. Le reste a une bonne valeur par défaut (épisode suivant
  // automatique, menu selon l'appareil, tampon, format du direct…) et se règle, si besoin, dans « Avancé ».
  const v = h('<section class="settings"><h1>Réglages</h1></section>');
  v.appendChild(updateCard());
  const section = (title) => { const d = h(`<div class="sec-box"><h2 class="sec">${title}</h2></div>`); v.appendChild(d); return d; };
  const lect = section('Lecture');
  ['audioMode', 'maxQuality'].forEach((k) => lect.appendChild(optButton(k)));
  // Sous-titres : seulement là où l'application les affiche elle-même (Android et Windows).
  if (isNative || window.fluxDesktop) {
    const sb = section('Sous-titres');
    const pv = subPreview();
    sb.appendChild(pv.el);
    const size = sb.appendChild(optButton('subSize', pv.draw));
    sb.appendChild(actionRow('Plus de détails', '›', (b) => subDlg(b, () => { size._draw(); pv.draw(); })));
  }
  const app_ = section('Application et compte');
  app_.appendChild(optButton('uiSize'));
  app_.appendChild(optButton('intro'));
  app_.appendChild(actionRow('Nouveautés', justUpdated() ? '<i class="new-dot">Nouveau</i>' : '›', whatsNewView));
  app_.appendChild(actionRow('À propos et licences', '›', aboutView));
  if (syncAvailable() && !(S.acct && S.acct.demo)) {
    const sy = section('Synchronisation');
    sy.appendChild(optButton('sync'));
  }
  if (S.acct && !S.acct.demo) {
    app_.appendChild(actionRow('Profils', esc(currentProfile().name), profilesView));
    app_.appendChild(actionRow('Mon abonnement', esc(infoLine()), checkAccount));
  }
  const host = S.acct && S.acct.server ? String(S.acct.server).replace(/^https?:\/\//i, '').replace(/[\/?#].*$/, '') : '';
  app_.appendChild(actionRow('Se déconnecter', esc(S.acct && S.acct.demo ? 'Mode démonstration' : host), () => confirmPop('Se déconnecter ?', 'Tu devras saisir de nouveau tes identifiants. Le catalogue gardé sur cet appareil sera effacé.', 'Se déconnecter', () => { idbSet(ckey(), null); account.clear(); kv.set('acctInfo', null); S.acct = null; loginView(); }), 'danger'));
  // Réglages techniques : repliés par défaut pour garder l'écran net.
  const adv = section('');
  const advBody = h('<div class="adv hidden"></div>');
  (isPhone ? [] : ['menu']).concat(['lowPower', 'livePreview', 'buffer', 'liveFormat']).concat(isNative && !window.fluxDesktop ? ['thumbs', 'engine'] : []).forEach((k) => advBody.appendChild(optButton(k)));
  // Le catalogue se met à jour seul au plus toutes les 3 h ; ce bouton force la vérification (visible à l'onglet suivant ouvert).
  if (!(S.acct && S.acct.demo)) advBody.appendChild(actionRow('Actualiser le catalogue', 'Nouveautés du serveur', (b) => {
    const m = kv.get('catAt', {}); delete m[ckey()]; kv.set('catAt', m);
    b.querySelector('b').textContent = 'En cours…';
    refreshCatalog().then(() => { b.querySelector('b').textContent = S.pending ? 'Prêt : s’applique au prochain onglet' : 'Déjà à jour'; });
  }));
  advBody.appendChild(actionRow('Vider le cache', 'Catalogue et affiches', (b) => { localStorage.removeItem('tmdbCache'); idbSet(ckey(), null); b.querySelector('b').textContent = 'Cache vidé'; }));
  const toggle = actionRow('Avancé', '▾', (b) => { const open = advBody.classList.toggle('hidden') === false; b.querySelector('b').textContent = open ? '▴' : '▾'; if (open) focus($('.segb.on', advBody) || $('[data-f]', advBody), true); }, 'adv-toggle');
  adv.appendChild(toggle);
  adv.appendChild(advBody);
  main.appendChild(v);
  focus($('.upc-go:not(.hidden)', v) || $('[data-f]:not(.hidden)', v), false);
}
// Touche Menu (télécommande) : réglages du lecteur = qualité de l'image, format, sous-titres activés ou non ; « Audio et sous-titres » ouvre le choix des pistes.
export function panel() {
  const p = h('<div class="modal panel"><h2>Réglages du lecteur</h2><div class="opts"></div></div>');
  const host = $('.opts', p);
  const tr = S.P.tracks();
  if (tr.audio.length > 1 || tr.subs.length) {
    const b = h('<button data-f class="opt"><span>Audio et sous-titres</span><b>›</b></button>');
    b.onclick = () => { p.remove(); avPanel(); };
    host.appendChild(b);
  }
  ['maxQuality', 'aspect'].forEach((key) => host.appendChild(optButton(key, (k) => {
    const v = $('video', S.pv);
    if (k === 'aspect') v.style.objectFit = S.st.aspect;
    if (k === 'maxQuality') S.P.setQuality(S.st.maxQuality);
  })));
  if (tr.subs.length) {
    const sw = h('<button data-f class="opt"><span>Sous-titres</span><b></b></button>');
    const paint = () => { $('b', sw).textContent = S.P.tracks().subs.some((x) => x.on) ? 'Activés' : 'Désactivés'; };
    sw.onclick = () => { const t = S.P.tracks(); if (t.subs.some((x) => x.on)) S.P.setTracks(null, -1); else S.P.setTracks(null, t.subs[0].i); paint(); };
    paint();
    host.appendChild(sw);
  }
  S.pv.appendChild(p); focus($('[data-f]', p), false);
}
const ver = showVersion;
const mo = (n) => (n / 1048576).toFixed(n < 10485760 ? 1 : 0).replace('.', ',');
const ago = (t) => { const m = Math.floor((Date.now() - t) / 60000); return m < 1 ? 'à l’instant' : m < 60 ? 'il y a ' + m + ' min' : 'il y a ' + Math.floor(m / 60) + ' h'; };
const justUpdated = () => !!installedBuild && kv.get('seenBuild', 0) < installedBuild;
// Les messages d'Android sont techniques et en anglais : on les traduit en une phrase lisible.
function updError(e) {
  const m = String((e && e.message) || e || '').replace(/^Mise à jour impossible\s*:\s*/, '');
  if (/^HTTP \d+/.test(m)) return 'Le serveur de mises à jour a répondu « ' + m + ' ». Réessaie dans un moment.';
  if (/resolve host|timed? ?out|connect|network|ssl|socket|reset|unreachable/i.test(m)) return 'Impossible de télécharger la mise à jour : vérifie la connexion internet de l’appareil.';
  return m || 'Le téléchargement n’a pas abouti.';
}
function updPhase() {
  const d = S.desk && S.desk.state && S.desk.state !== 'idle' ? S.desk.state : '';
  if (d === 'ready') return 'ready';
  if (d === 'downloading' || S.updPct >= 0) return 'downloading';
  if (S.updPerm) return 'perm';
  if (S.updErr || (S.desk && S.desk.error)) return 'error';
  if (d === 'available' || S.updInfo) return 'available';
  return S.updChecking ? 'checking' : 'idle';
}
const updTarget = () => (S.desk && S.desk.version) || (S.updInfo && S.updInfo.version) || '';
async function startUpdate() {
  const ph = updPhase();
  if (ph === 'ready') return installDesktop();
  if (S.desk && S.desk.state === 'available') { S.desk = Object.assign({}, S.desk, { state: 'downloading', percent: 0, error: '' }); renderUpdate(); return downloadDesktop(); }
  if (!S.updInfo || S.updPct >= 0) return;
  S.updErr = ''; S.updPerm = false; S.updPct = 0; S.updLoaded = S.updTotal = 0; renderUpdate();
  try {
    const r = await installUpdate(S.updInfo.url, (e) => { if (e && e.total > 0) { S.updPct = Math.min(100, Math.round((e.loaded / e.total) * 100)); S.updLoaded = e.loaded; S.updTotal = e.total; renderUpdate(); } });
    // Android demande une fois l'autorisation d'installer une application : ses réglages s'ouvrent par-dessus l'application ; à ton retour, la carte rappelle la marche à suivre.
    if (r && r.needPermission) S.updPerm = true;
  } catch (e) { S.updErr = updError(e); }
  S.updPct = -1; renderUpdate();
}
async function checkNow() {
  if (S.updChecking || S.updPct >= 0) return;
  S.updChecking = true; S.updCheckFail = false; renderUpdate();
  const t0 = Date.now();
  checkDesktop();
  await checkUpdate(true);
  const left = (S.desk ? 1600 : 900) - (Date.now() - t0); // Windows répond par un événement : on lui laisse le temps d'arriver
  if (left > 0) await new Promise((r) => setTimeout(r, left));
  S.updChecking = false; S.updAt = Date.now(); renderUpdate();
  if (updPhase() === 'idle' && !S.updCheckFail) toast('Tu as la dernière version');
}
// La carte : structure créée une fois, seuls textes, barre et boutons changent (le focus n'est jamais perdu).
function updateCard() {
  const el = h(`<aside class="upc"><div class="upc-top"><span class="upc-ico">${logoMark()}</span><div class="upc-id"><b class="upc-t"></b><span class="upc-s"></span></div></div>
    <i class="upc-bar hidden"><u></u></i><p class="upc-i meta"></p>
    <div class="upc-act"><button data-f class="btn primary upc-go"></button><button data-f class="btn upc-chk"></button><button data-f class="btn upc-more">Voir les nouveautés ›</button></div></aside>`);
  const q = (c) => $('.' + c, el), t = q('upc-t'), sub = q('upc-s'), bar = q('upc-bar'), info = q('upc-i'), go = q('upc-go'), chk = q('upc-chk'), more = q('upc-more');
  const put = (n, v) => { if (n.textContent !== v) n.textContent = v; };
  go.onclick = () => { if (!go.classList.contains('dis')) startUpdate(); };
  chk.onclick = checkNow;
  more.onclick = whatsNewView;
  const paint = () => {
    const ph = updPhase(), tgt = ver(updTarget()), cur = buildLabel(), web = !isNative && !S.desk && !S.updInfo;
    el.className = 'upc ph-' + ph;
    let title = '', s = '', i = '', goL = '', chkL = '', pct = -1;
    if (ph === 'available') { title = 'Version ' + tgt + ' disponible'; s = 'Tu as la ' + cur; goL = 'Mettre à jour'; i = window.fluxDesktop ? 'Le téléchargement se fait en arrière-plan : tu peux continuer à regarder. L’installation a lieu quand tu choisis de redémarrer.' : 'Le téléchargement dure moins d’une minute, puis Android te demande de confirmer l’installation.'; }
    else if (ph === 'downloading') {
      const p = S.desk && S.desk.state === 'downloading' ? S.desk.percent || 0 : S.updPct, l = S.desk && S.desk.state === 'downloading' ? S.desk.loaded : S.updLoaded, tt = S.desk && S.desk.state === 'downloading' ? S.desk.total : S.updTotal;
      pct = p; title = 'Téléchargement de la ' + tgt; s = 'Tu as la ' + cur; goL = 'Téléchargement… ' + p + ' %';
      i = tt > 0 ? mo(l) + ' sur ' + mo(tt) + ' Mo' : p + ' %'; if (window.fluxDesktop) i += ' · Tu peux quitter cet écran, ça continue.';
    } else if (ph === 'ready') { pct = 100; title = 'Version ' + tgt + ' prête'; s = 'Tu as la ' + cur; goL = 'Redémarrer et installer'; i = 'L’application se ferme et se relance en quelques secondes. Sinon, elle s’installera à ta prochaine fermeture.'; }
    else if (ph === 'perm') { title = 'Autorisation nécessaire'; s = 'Version ' + tgt; goL = 'Réessayer'; i = 'Android vient d’ouvrir ses réglages : autorise Potimarron TV à installer des applications (« Autoriser depuis cette source »), puis reviens ici avec Retour et choisis « Réessayer ».'; }
    else if (ph === 'error') { title = 'Mise à jour impossible'; s = 'Version ' + tgt; goL = 'Réessayer'; i = S.updErr || (S.desk && S.desk.error ? updError(S.desk.error) : ''); }
    else {
      title = web ? 'Version web' : 'Tu as la dernière version';
      s = web ? (/^\d/.test(cur) ? 'Version ' + cur + ' · ' : '') + 'mise à jour à chaque ouverture' : (/^\d/.test(cur) ? 'Version ' + cur : 'Version locale') + (isNative ? ' · ' + (S.updCheckFail ? 'vérification impossible' : ph === 'checking' ? 'recherche en cours…' : 'vérifié ' + ago(S.updAt)) : '');
      i = S.updCheckFail ? 'Impossible de joindre le serveur de mises à jour : vérifie la connexion internet de l’appareil.' : '';
      // Pendant la recherche la carte garde exactement le même contenu (titre, ligne d'infos, boutons) : seule la ligne d'état et le bouton changent, la case ne bouge pas.
      chkL = isNative ? (ph === 'checking' ? 'Recherche…' : S.updCheckFail ? 'Réessayer' : 'Rechercher une mise à jour') : '';
    }
    put(t, title); put(sub, s); put(info, i); info.classList.toggle('hidden', !i);
    go.classList.toggle('hidden', !goL); put(go, goL); go.classList.toggle('dis', ph === 'downloading');
    chk.classList.toggle('hidden', !chkL); put(chk, chkL); chk.classList.toggle('dis', ph === 'checking');
    const quiet = ph === 'idle' || ph === 'checking';
    more.classList.add('hidden');
    bar.classList.toggle('hidden', pct < 0); if (pct >= 0) $('u', bar).style.width = pct + '%';
    // Un bouton qui disparaît ne doit pas emporter le focus.
    const cur2 = current(); if (cur2 && cur2.classList.contains('hidden') && el.contains(cur2)) focus(go.classList.contains('hidden') ? chk.classList.contains('hidden') ? more : chk : go, false);
  };
  S.upCard = { el, paint };
  paint();
  return el;
}
export function renderUpdate() {
  const ph = updPhase();
  document.documentElement.classList.toggle('has-update', ph !== 'idle' && ph !== 'checking');
  if (S.upCard) { if (S.upCard.el.isConnected) S.upCard.paint(); else S.upCard = null; }
}
export const checkUpdate = (manual) => findUpdate().then((u) => { S.updInfo = u; S.updAt = Date.now(); S.updCheckFail = false; renderUpdate(); }, () => { if (manual) S.updCheckFail = true; renderUpdate(); });
// Aperçu de l'écran de mise à jour (mode démo seulement) : ?demo=1&demoupdate=1
export const watchDemo = (d) => { S.desk = d; renderUpdate(); };
// ?demo=1&demoupdate=1 : téléchargement simulé puis « prête » ; =avail : version proposée ; =error : téléchargement échoué ; =new : « mise à jour installée ».
export const demoUp = new URLSearchParams(location.search).get('demoupdate');

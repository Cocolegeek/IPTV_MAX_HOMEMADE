// Réglages, À propos, Nouveautés et carte de mise à jour.
import { logText } from './log.js';
import { account, settings, kv, defaults } from './store.js';
import { login } from './api.js';
import { infoLine, useLine } from './subscription.js';
import { isNative, isPhone, isTv, hasMini, canForceTv, tvForced, setTvMode } from './native.js';
import { findUpdate, installUpdate, installDesktop, downloadDesktop, checkDesktop } from './update.js';
import { versionLabel, showVersion } from './version.js';
import { NOTES } from './notes.js';
import { logoMark, wordmark, fillNotes } from './screens.js';
import { focus, current } from './nav.js';
import { idbSet } from './cache.js';
import * as fiches from './fiches.js';
import { clearTmdb } from './tmdb.js';
import * as epg from './epg.js';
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
import { syncStart, syncAvailable, syncActive } from './sync.js';
import { currentProfile } from './profiles.js';
import { profilesView, editMe, mePaint } from './profilesui.js';
import { foyersView } from './foyersui.js';
import { tvSettings, choiceRow } from './settingstv.js';

// ---------- réglages ----------
// Icônes de ligne : traits fins, une seule couleur (celle du texte), dans une pastille.
const svgI = (d) => '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>';
const IC = {
  lang: svgI('<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.4 2.4 3.4 5.2 3.4 8.5s-1 6.1-3.4 8.5c-2.4-2.4-3.4-5.2-3.4-8.5s1-6.1 3.4-8.5z"/>'),
  hd: svgI('<rect x="3" y="5.5" width="18" height="13" rx="2.5"/><path d="M7.5 9.5v5M7.5 12h3M10.5 9.5v5M13.8 9.5v5h1.4a2.5 2.5 0 0 0 0-5z"/>'),
  next: svgI('<path d="M6 5.5v13l9-6.5z"/><path d="M18.5 5.5v13"/>'),
  text: svgI('<path d="M4.5 18.5 9 6l4.5 12.5M6 14.5h6.5M15.5 18.5l2.8-7.5 2.7 7.5M16.4 16.5h3.8"/>'),
  play: svgI('<rect x="3.5" y="5" width="17" height="14" rx="3"/><path d="m10.5 9.5 4 2.5-4 2.5z"/>'),
  menu: svgI('<rect x="3.5" y="4.5" width="17" height="15" rx="2.5"/><path d="M9 4.5v15"/>'),
  motion: svgI('<path d="M13 3.5 5.5 13.5H12l-1 7 7.5-10H12z"/>'),
  user: svgI('<circle cx="12" cy="8.5" r="3.6"/><path d="M5 20c.6-3.6 3.5-5.6 7-5.6s6.4 2 7 5.6"/>'),
  home: svgI('<circle cx="9" cy="8.5" r="3.2"/><path d="M3 19c.4-3.4 2.8-5.2 6-5.2s5.6 1.8 6 5.2M15.5 5.6a3.2 3.2 0 0 1 0 5.8M17.3 14.2c2.1.7 3.4 2.3 3.7 4.8"/>'),
  swap: svgI('<path d="M4.5 9h13M14 5.5 17.5 9 14 12.5M19.5 15.5h-13M10 12l-3.5 3.5L10 19"/>'),
  card: svgI('<rect x="3" y="5.5" width="18" height="13" rx="2.5"/><path d="M3 10h18M7 15h4"/>'),
  sync: svgI('<path d="M19.5 8A8 8 0 0 0 5 7.5M4.5 4v4h4M4.5 16A8 8 0 0 0 19 16.5M19.5 20v-4h-4"/>'),
  refresh: svgI('<path d="M20 12a8 8 0 1 1-2.6-5.9M20 4v4.5h-4.5"/>'),
  spark: svgI('<path d="M12 3.5l1.9 5 5.1 1.9-5.1 1.9-1.9 5-1.9-5L5 10.4l5.1-1.9zM18.5 16l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z"/>'),
  info: svgI('<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5.2M12 7.6v.2"/>'),
  down: svgI('<path d="M12 4v11M7.5 10.5 12 15l4.5-4.5M5 19.5h14"/>'),
  tune: svgI('<path d="M4 7h8M17 7h3M4 17h3M12 17h8M4 12h3M12 12h8"/><circle cx="14.5" cy="7" r="2.2"/><circle cx="9.5" cy="17" r="2.2"/><circle cx="9.5" cy="12" r="2.2"/>'),
  cache: svgI('<path d="M5.5 7.5h13M10 4.5h4M7 7.5l.8 11.2a1.5 1.5 0 0 0 1.5 1.3h5.4a1.5 1.5 0 0 0 1.5-1.3l.8-11.2"/>'),
  out: svgI('<path d="M14 4.5h3.5A2 2 0 0 1 19.5 6.5v11a2 2 0 0 1-2 2H14M10 16l4-4-4-4M14 12H4.5"/>'),
  buf: svgI('<rect x="3.5" y="8" width="17" height="8" rx="2"/><path d="M7 11.5v1M10.5 11.5v1"/>'),
  live: svgI('<circle cx="12" cy="12" r="1.7"/><path d="M8 8.2a5.4 5.4 0 0 0 0 7.6M16 8.2a5.4 5.4 0 0 1 0 7.6M5 5.2a9.6 9.6 0 0 0 0 13.6M19 5.2a9.6 9.6 0 0 1 0 13.6"/>'),
  img: svgI('<rect x="3.5" y="5" width="17" height="14" rx="2.5"/><circle cx="9" cy="10" r="1.6"/><path d="m4 17 5-4.5 3.5 3 3-2.5 4.5 4"/>'),
  eng: svgI('<circle cx="12" cy="12" r="3"/><path d="M12 3.5v3M12 17.5v3M3.5 12h3M17.5 12h3M6 6l2.1 2.1M15.9 15.9 18 18M18 6l-2.1 2.1M8.1 15.9 6 18"/>'),
  tv: svgI('<rect x="3" y="5" width="18" height="12" rx="2"/><path d="M8.5 20.5h7"/>'),
  eye: svgI('<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.8"/>'),
};
const CHEV = '<svg viewBox="0 0 10 16" width="9" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 2l6 6-6 6"/></svg>';
const ric = (k) => (k && IC[k] ? '<i class="ric">' + IC[k] + '</i>' : '');
// Chaque réglage : libellé, explication courte, valeurs possibles (cliquer fait défiler), affichage.
const yesNo = (v) => (v ? 'Oui' : 'Non');
const OPT = {
  // kind : 'switch' = oui/non (interrupteur) ; 'seg' = quelques valeurs courtes côte à côte ; 'pick' = liste de choix longs.
  audioMode: { kind: 'pick', ic: 'lang', label: 'Langue et sous-titres', vals: ['auto', 'vf', 'vo', 'vostfr'], fmt: (v) => ({ auto: 'Auto', vf: 'Toujours en français', vo: 'Version originale', vostfr: 'VO + sous-titres français' }[v]), sub: (v) => ({ auto: 'La VO est sous-titrée en français si la langue d’origine n’est pas le français' }[v] || '') },
  subSize: { kind: 'seg', label: 'Taille', vals: ['s', 'm', 'l', 'xl'], fmt: (v) => ({ s: 'Petite', m: 'Normale', l: 'Grande', xl: 'Très grande' }[v]), seg: (v) => ({ s: 'Petite', m: 'Normale', l: 'Grande', xl: 'Géante' }[v]) },
  subColor: { kind: 'seg', label: 'Couleur', vals: ['white', 'yellow', 'cyan', 'green'], fmt: (v) => ({ white: 'Blanc', yellow: 'Jaune', cyan: 'Cyan', green: 'Vert' }[v]) },
  subFont: { kind: 'seg', label: 'Police', vals: ['sans', 'serif', 'mono'], fmt: (v) => ({ sans: 'Moderne', serif: 'Classique', mono: 'Machine' }[v]) },
  subBg: { kind: 'seg', label: 'Fond', vals: ['outline', 'shadow', 'box'], fmt: (v) => ({ outline: 'Contour', shadow: 'Ombre', box: 'Bandeau' }[v]) },
  subBold: { kind: 'seg', label: 'Épaisseur', vals: [false, true], fmt: (v) => (v ? 'Grasse' : 'Normale') },
  subPos: { kind: 'seg', label: 'Position', vals: ['low', 'mid', 'high'], fmt: (v) => ({ low: 'Basse', mid: 'Normale', high: 'Haute' }[v]) },
  autoNext: { kind: 'switch', ic: 'next', label: 'Épisode suivant automatique' },
  maxQuality: { kind: 'seg', ic: 'hd', label: 'Qualité maximale', vals: [0, 480, 720, 1080, 2160], fmt: (v) => (v ? v + 'p' : 'Auto'), seg: (v) => (v === 2160 ? '4K' : v ? v + 'p' : 'Auto') },
  // Une seule option pour l'animation de démarrage et son son.
  intro: {
    kind: 'seg', ic: 'play', label: 'Animation de démarrage', vals: ['sound', 'silent', 'off'], fmt: (v) => ({ sound: 'Avec le son', silent: 'Sans le son', off: 'Aucune' }[v]), seg: (v) => ({ sound: 'Avec son', silent: 'Muette', off: 'Aucune' }[v]),
    get: () => (S.st.intro === false ? 'off' : S.st.introSound === false ? 'silent' : 'sound'),
    set: (v) => { S.st.intro = v !== 'off'; S.st.introSound = v === 'sound'; },
  },
  uiSize: { kind: 'seg', ic: 'text', label: 'Taille du texte', vals: ['m', 'l', 'xl'], fmt: (v) => ({ m: 'Normale', l: 'Grande', xl: 'Très grande' }[v]) },
  menu: { kind: 'seg', ic: 'menu', label: 'Menu', vals: ['auto', 'top', 'side'], fmt: (v) => ({ auto: 'Auto', top: 'Barre du haut', side: 'Barre latérale' }[v]), seg: (v) => ({ auto: 'Auto', top: 'En haut', side: 'Sur le côté' }[v]) },
  menuLand: { kind: 'seg', ic: 'menu', label: 'Menu en paysage', vals: ['top', 'side'], fmt: (v) => ({ top: 'Barre du haut', side: 'Barre latérale' }[v]), seg: (v) => ({ top: 'En haut', side: 'Sur le côté' }[v]), get: () => (S.st.menu === 'top' ? 'top' : 'side'), set: (v) => { S.st.menu = v; } },
  lowPower: { kind: 'switch', ic: 'motion', label: 'Animations réduites' },
  buffer: { kind: 'seg', ic: 'buf', label: 'Mémoire tampon', vals: [0, 10, 20, 30, 60, 90], fmt: (v) => (v ? v + ' s' : 'Auto') },
  liveFormat: { kind: 'seg', ic: 'live', label: 'Format du direct', vals: ['auto', 'm3u8', 'ts'], fmt: (v) => ({ auto: 'Auto', ts: 'MPEG-TS', m3u8: 'HLS' }[v]) },
  livePreview: { kind: 'switch', ic: 'eye', label: 'Aperçu des chaînes', hint: hasMini ? '' : 'Utilise une 2ᵉ connexion' },
  tvMode: { kind: 'switch', ic: 'tv', label: 'Mode TV', hint: 'Interface de la télé, en paysage', get: () => tvForced, set: setTvMode },
  thumbs: { kind: 'switch', ic: 'img', label: 'Aperçus pendant l’avance', hint: 'Utilise une 2ᵉ connexion' },
  engine: { kind: 'seg', ic: 'eng', label: 'Moteur vidéo', vals: ['exo', 'vlc'], fmt: (v) => ({ exo: 'ExoPlayer', vlc: 'VLC' }[v]) },
  sync: { kind: 'switch', ic: 'sync', label: 'Synchroniser mes appareils' },
  aspect: { kind: 'seg', label: 'Format de l’image', vals: ['contain', 'cover', 'fill'], fmt: (v) => ({ contain: 'Ajusté', cover: 'Remplir', fill: 'Étiré' }[v]) },
};
// Enregistre une valeur de réglage et prévient l'appelant.
function applyOpt(key, val, onChange) {
  const o = OPT[key];
  if (o.set) o.set(val); else S.st[key] = val;
  settings.set(S.st);
  document.documentElement.classList.toggle('low', S.st.lowPower);
  if (key === 'menu' || key === 'menuLand') applyMenu();
  if (key === 'uiSize') applyText();
  if (key === 'sync') syncStart(S.acct);
  onChange && onChange(key);
}
// Un réglage = le contrôle qui lui convient : interrupteur, sélecteur à segments ou liste de choix.
// `list` (télévision) : jamais de choix côte à côte, la ligne ouvre la liste des valeurs dans la colonne de droite (settingstv.js).
function optButton(key, onChange, list) {
  const o = OPT[key];
  const get = o.get || (() => S.st[key]);
  const label = `${ric(o.ic)}<span>${o.label}${o.hint ? '<small>' + o.hint + '</small>' : ''}</span>`;
  if (o.kind === 'switch') {
    const b = h(`<button data-f class="opt sw${o.ic ? ' hasic' : ''}" role="switch">${label}<i class="knob"></i></button>`);
    const draw = () => { const on = !!get(); b.classList.toggle('on', on); b.setAttribute('aria-checked', on ? 'true' : 'false'); };
    draw();
    b.onclick = () => { applyOpt(key, !get(), onChange); draw(); };
    return b;
  }
  if (o.kind === 'seg' && !list) {
    const row = h(`<div class="opt ctl${o.ic ? ' hasic' : ''}">${label}<div class="seg" role="radiogroup"></div></div>`);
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
  const b = h(`<button data-f class="opt pick${o.ic ? ' hasic' : ''}">${label}<b></b><em class="chev">${CHEV}</em></button>`);
  const draw = () => ($('b', b).textContent = o.fmt(get()));
  draw();
  b._draw = draw;
  if (list) { b._key = key; b._change = onChange; b.onclick = () => b.closest('.tvset')._enter(b); } else b.onclick = () => chooseOpt(key, () => { draw(); onChange && onChange(key); }, b);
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
    const b = choiceRow(o.fmt(v), o.sub && o.sub(v), get() === v);
    b.onclick = () => { applyOpt(key, v); done(); m._close(); };
    list.appendChild(b);
  });
  app.appendChild(m);
  $('.d-close', m).onclick = m._close;
  outsideClose(m);
  focus($('.choice.on', m) || $('.choice', m));
}
// Ligne d'action (ouvre un écran ou lance une opération) : même allure que les réglages.
function actionRow(label, value, fn, cls, ic) {
  const v = value === '›' ? '<em class="chev">' + CHEV + '</em>' : value || '';
  const b = h(`<button data-f class="opt ${cls || ''}${ic ? ' hasic' : ''}">${ric(ic)}<span>${label}</span><b>${v}</b></button>`);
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
// Fenêtre « Nouveautés » : ce qui a changé dans les dernières versions (src/notes.js). La pastille « Nouveau » s'éteint une fois la fenêtre ouverte.
function whatsNewView() {
  kv.set('seenNotes', NOTES[0].v);
  const dot = $('.settings .new-dot'); if (dot) dot.parentNode.textContent = '›';
  const m = h('<div class="modal whatsnew pop"><div class="cp-in"><div class="cp-head"><h2>Nouveautés</h2><button data-f class="btn d-close" aria-label="Fermer">✕</button></div><div class="upd-notes cp-list scroll-y" data-rd></div><i class="rd-fade"></i></div></div>');
  const last = current();
  m._close = () => { m.remove(); if (last && last.isConnected) focus(last); };
  app.appendChild(m);
  $('.d-close', m).onclick = m._close;
  outsideClose(m);
  focus($('.d-close', m));
  const box = $('.upd-notes', m), more = readMore(m);
  fillNotes(box, NOTES);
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
// « À propos » : identité, licence, crédits des données, composants, puis le diagnostic. Les mentions obligatoires sont toutes ici (détail : NOTICE.md).
const CREDITS = [
  ['TMDB', 'Affiches, visuels, synopsis, distributions, avis'],
  ['JustWatch', 'Disponibilité des films de Netflix, par TMDB'],
  ['TVmaze', 'Séries, épisodes et images · CC BY-SA 4.0'],
  ['TheIntroDB', 'Repères d’intro, de résumé et de générique'],
  ['ESPN', 'Matchs, scores et écussons'],
  ['XML TV Fr', 'Affiches annoncées sur les chaînes sportives françaises'],
  ['iptv-org', 'Logos de chaînes, propriété de leurs titulaires'],
  ['YouTube', 'Lecture des bandes-annonces'],
];
const PARTS = [
  ['ExoPlayer / Media3', 'Apache-2.0'],
  ['FFmpeg (audio Android)', 'GPL-3.0'],
  ['libVLC', 'LGPL-2.1+'],
  ['mpv et FFmpeg (ordinateur)', 'GPL-2.0+'],
  ['Capacitor, Electron', 'MIT'],
  ['AndroidX, Guava, hls.js, mpegts.js', 'Apache-2.0'],
  ['Plus Jakarta Sans, Audiowide', 'SIL OFL 1.1'],
];
const platform = () => (isTv ? 'Android TV' : window.fluxDesktop ? 'Ordinateur' : isNative ? 'Android' : 'Web');
const abList = (rows) => '<div class="ab-card">' + rows.map((r) => '<div class="ab-row"><span>' + esc(r[0]) + '</span><b>' + esc(r[1]) + '</b></div>').join('') + '</div>';
function aboutView() {
  const diag = logText().split('\n').slice(-6).join('\n');
  const m = h(`<div class="modal about pop"><div class="ab-in"><div class="cp-head"><span></span><button data-f class="btn d-close" aria-label="Fermer">✕</button></div><div class="ab-body scroll-y" data-rd>
    <header class="ab-hero">${logoMark()}<h1 class="wm">${wordmark()}</h1><span class="ab-ver">Version ${esc(versionLabel())} · ${platform()}</span></header>
    <p class="ab-lead">Potimarron TV lit tes flux. Il ne fournit, n’héberge et ne recommande aucun contenu : tu dois avoir les droits sur ce que tu regardes.</p>
    <h3>Licence</h3>
    ${abList([['Licence', 'GNU GPL v3'], ['Code source', 'github.com/Cocolegeek/IPTV_MAX_HOMEMADE']])}
    <p class="ab-note">Logiciel libre, fourni sans garantie.</p>
    <h3>Données et crédits</h3>
    ${abList(CREDITS)}
    <p class="ab-note">Ce produit utilise l’API de TMDB mais n’est ni approuvé ni certifié par TMDB.</p>
    <h3>Composants</h3>
    ${abList(PARTS)}
    <p class="ab-note">Les sources de mpv et de FFmpeg sont chez leurs projets d’origine. Versions et détail : NOTICE.md dans le dépôt.</p>
    <h3>Diagnostic</h3>
    <pre class="diag">${esc(diag)}</pre>
    ${isTv ? '' : '<button data-f class="btn diag-copy">Copier le diagnostic</button>'}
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
const SUB_KEYS = ['subSize', 'subFont', 'subColor', 'subBg', 'subBold', 'subPos'];
// « Mon abonnement » : redemande son état au serveur (date de fin, connexions utilisées).
async function checkAccount(b) {
  const val = b.querySelector('b');
  val.textContent = 'Vérification…';
  try { toast(useLine(await login(S.acct)), 4000); } catch (e) { toast(e.message, 6000); }
  val.textContent = infoLine();
}
// Réglages en rubriques : une première page courte (une ligne par sujet), puis une sous-page par rubrique. Retour remonte d'un niveau (goBack, `_back`).
const BACK = '<svg viewBox="0 0 10 16" width="11" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 2 2 8l6 6"/></svg>';
export function settingsView(main) {
  const demo = !!(S.acct && S.acct.demo);
  const full = isNative || !!window.fluxDesktop;
  const v = h('<section class="settings bgpage"></section>');
  main.appendChild(v);
  let page = ''; // sous-page ouverte ('' : première page)
  const toTop = () => { const m = $('#main'); if (m) m.scrollTop = 0; };
  const section = (box, title) => { const d = h(`<div class="sec-box"><h2 class="sec">${title}</h2></div>`); box.appendChild(d); return d; };
  const host = () => (S.acct && S.acct.server ? String(S.acct.server).replace(/^https?:\/\//i, '').replace(/[\/?#].*$/, '') : '');
  const opt = (k, cb) => optButton(k, cb, isTv);
  // ----- sous-pages -----
  const pages = {
    lecture: ['Lecture', (b) => { const s = section(b, ''); ['audioMode', 'maxQuality', 'autoNext'].forEach((k) => s.appendChild(opt(k))); }],
    soustitres: ['Sous-titres', (b) => {
      const s = section(b, ''), pv = subPreview();
      s.appendChild(pv.el);
      const rows = SUB_KEYS.map((k) => s.appendChild(opt(k, pv.draw)));
      s.appendChild(actionRow('Rétablir l’apparence d’origine', '', () => { SUB_KEYS.forEach((k) => applyOpt(k, defaults[k])); rows.forEach((r) => r._draw()); pv.draw(); }, 'sd-reset'));
    }],
    apparence: ['Apparence', (b) => { const s = section(b, ''); ['uiSize', 'intro'].concat([isPhone ? 'menuLand' : 'menu']).concat(['lowPower']).forEach((k) => s.appendChild(opt(k))); }],
    compte: ['Compte', (b) => {
      const s = section(b, '');
      s.appendChild(actionRow(`<em class="me-name">${esc(currentProfile().name)}</em>`, 'Modifier', editMe, 'me-row', 'user'));
      s.appendChild(actionRow('Changer de profil', '›', profilesView, '', 'swap'));
      if (syncActive(S.acct)) s.appendChild(actionRow('Foyer', '›', foyersView, '', 'home'));
      requestAnimationFrame(mePaint);
      s.appendChild(actionRow('Abonnement', esc(infoLine()), checkAccount, '', 'card'));
      if (syncAvailable()) s.appendChild(opt('sync'));
      s.appendChild(actionRow('Actualiser le catalogue', '', (r) => {
        const m = kv.get('catAt', {}); delete m[ckey()]; kv.set('catAt', m);
        r.querySelector('b').textContent = 'En cours…';
        refreshCatalog().then(() => { r.querySelector('b').textContent = S.pending ? 'Prêt au prochain onglet' : 'Déjà à jour'; });
      }, '', 'refresh'));
    }],
    application: ['Application', (b) => {
      b.appendChild(updateCard()); // visible seulement s'il y a une version (progression, autorisation, erreur)
      const s = section(b, '');
      if (full) {
        const up = actionRow('Mises à jour', '', () => (updPhase() === 'idle' ? checkNow() : startUpdate()), 'upd-row', 'down');
        s.appendChild(up); S.upRow = up;
      } else {
        S.upRow = null;
        s.appendChild(h(`<div class="opt ctl hasic info-row">${ric('down')}<span>Version</span><b>${esc(versionLabel())}</b></div>`));
      }
      s.appendChild(actionRow('Nouveautés', justUpdated() ? '<i class="new-dot">Nouveau</i>' : '›', whatsNewView, '', 'spark'));
      s.appendChild(actionRow('À propos et licences', '›', aboutView, '', 'info'));
      S.upCard && S.upCard.paint();
    }],
    avance: ['Avancé', (b) => {
      const s = section(b, '');
      ['buffer', 'liveFormat', 'livePreview'].concat(isNative && !window.fluxDesktop ? ['thumbs', 'engine'] : [], canForceTv ? ['tvMode'] : []).forEach((k) => s.appendChild(opt(k)));
      const c = section(b, '');
      c.appendChild(actionRow('Vider le cache', '', (r) => { clearTmdb(); fiches.clear(); idbSet(ckey(), null); idbSet('spfeeds', null); idbSet('sporttv', null); epg.clear(); r.querySelector('b').textContent = 'Cache vidé'; }, '', 'cache'));
    }],
  };
  const ICON = { lecture: 'play', soustitres: 'text', apparence: 'eye', compte: 'user', application: 'info', avance: 'tune' };
  const order = ['lecture'].concat(full ? ['soustitres'] : [], ['apparence'], S.acct && !demo ? ['compte'] : [], ['application', 'avance']);
  function rootRows(box, go) {
    const list = section(box, '');
    order.forEach((k) => {
      const r = actionRow(pages[k][0], k === 'compte' ? `<em class="me-name">${esc(currentProfile().name)}</em>` : '', () => go(k, r), 'rub', ICON[k]);
      r.dataset.k = k;
      const val = r.querySelector('b'); val.insertAdjacentHTML('beforeend', '<em class="chev">' + CHEV + '</em>');
      list.appendChild(r);
    });
    const out = section(box, '');
    out.appendChild(actionRow('Se déconnecter', esc(demo ? 'Mode démonstration' : host()), () => confirmPop('Se déconnecter ?', 'Tu devras saisir de nouveau tes identifiants. Le catalogue gardé sur cet appareil sera effacé.', 'Se déconnecter', () => { epg.clear(); fiches.clear(); idbSet(ckey(), null); account.clear(); kv.set('acctInfo', null); S.acct = null; loginView(); }), 'danger', 'out'));
  }
  if (isTv) {
    // Valeurs d'un réglage : la coche suit le choix, l'aperçu des sous-titres aussi ; on reste dans la liste, Retour en sort.
    const choices = (row, p) => {
      const o = OPT[row._key], get = o.get || (() => S.st[row._key]), s = section(p, '');
      const l = o.vals.map((val) => {
        const b = choiceRow(o.fmt(val), o.sub && o.sub(val), get() === val);
        if (row._key === 'subColor') { const d = h('<i class="cdot"></i>'); d.style.background = SUB_RGB[val]; const t = $('span', b); t.insertBefore(d, t.firstChild); }
        b.onclick = () => { applyOpt(row._key, val, row._change); row._draw(); l.forEach((x) => { x.classList.toggle('on', x === b); x.setAttribute('aria-checked', x === b ? 'true' : 'false'); }); };
        return s.appendChild(b);
      });
    };
    return tvSettings(v, { rootRows: (box) => rootRows(box, (k, r) => v._enter(r)), pages, choices });
  }
  function root(focusKey) {
    page = ''; S.upRow = null;
    v.innerHTML = '<h1>Réglages</h1>';
    v.appendChild(updateCard());
    rootRows(v, open);
    S.upCard && S.upCard.paint();
    toTop();
    const back = focusKey && $('[data-k="' + focusKey + '"]', v);
    focus(back || $('.upc-go:not(.hidden)', v) || $('[data-f]:not(.hidden)', v), false);
  }
  function open(k) {
    page = k;
    v.innerHTML = '';
    S.upCard = null;
    const head = h(`<header class="set-head"><button data-f class="set-back" aria-label="Retour">${BACK}</button><h1></h1></header>`);
    $('h1', head).textContent = pages[k][0];
    $('.set-back', head).onclick = () => v._back();
    v.appendChild(head);
    pages[k][1](v);
    toTop();
    const first = $('.sec-box .opt', v);
    focus($('.upc-go:not(.hidden)', v) || (first && (first.matches('[data-f]') ? first : $('.segb.on', first) || $('[data-f]', first))) || $('.sec-box [data-f]', v) || $('.set-back', v), false);
  }
  // Retour : de la sous-page à la première page ; vrai si quelque chose a été fait.
  v._back = () => { if (!page) return false; root(page); return true; };
  root();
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
const justUpdated = () => kv.get('seenNotes', '') !== NOTES[0].v; // seulement s'il y a une vraie nouveauté à lire, pas à chaque version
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
    if (ph === 'available') { title = 'Version ' + tgt + ' disponible'; s = 'Tu as la ' + cur; goL = 'Mettre à jour'; }
    else if (ph === 'downloading') {
      const p = S.desk && S.desk.state === 'downloading' ? S.desk.percent || 0 : S.updPct, l = S.desk && S.desk.state === 'downloading' ? S.desk.loaded : S.updLoaded, tt = S.desk && S.desk.state === 'downloading' ? S.desk.total : S.updTotal;
      pct = p; title = 'Téléchargement de la ' + tgt; s = 'Tu as la ' + cur; goL = 'Téléchargement… ' + p + ' %';
      i = tt > 0 ? mo(l) + ' sur ' + mo(tt) + ' Mo' : p + ' %';
    } else if (ph === 'ready') { pct = 100; title = 'Version ' + tgt + ' prête'; s = 'Tu as la ' + cur; goL = 'Redémarrer et installer'; }
    else if (ph === 'perm') { title = 'Autorisation nécessaire'; s = 'Version ' + tgt; goL = 'Réessayer'; i = 'Android vient d’ouvrir ses réglages : autorise Potimarron TV à installer des applications (« Autoriser depuis cette source »), puis reviens ici avec Retour et choisis « Réessayer ».'; }
    else if (ph === 'error') { title = 'Mise à jour impossible'; s = 'Version ' + tgt; goL = 'Réessayer'; i = S.updErr || (S.desk && S.desk.error ? updError(S.desk.error) : ''); }
    else {
      title = web ? 'Version web' : 'Tu as la dernière version';
      s = web ? (/^\d/.test(cur) ? 'Version ' + cur + ' · ' : '') + 'mise à jour à chaque ouverture' : (/^\d/.test(cur) ? 'Version ' + cur : 'Version locale') + (isNative ? ' · ' + (S.updCheckFail ? 'vérification impossible' : ph === 'checking' ? 'recherche en cours…' : 'vérifié ' + ago(S.updAt)) : '');
      i = S.updCheckFail ? 'Impossible de joindre le serveur de mises à jour : vérifie la connexion internet de l’appareil.' : '';
      // Pendant la recherche la carte garde exactement le même contenu (titre, ligne d'infos, boutons) : seule la ligne d'état et le bouton changent, la case ne bouge pas.
      chkL = isNative ? (ph === 'checking' ? 'Recherche…' : S.updCheckFail ? 'Réessayer' : 'Rechercher une mise à jour') : '';
    }
    const row = S.upRow && S.upRow.isConnected ? S.upRow : null;
    if (row) put($('b', row), ph === 'checking' ? 'Recherche…' : ph === 'available' ? 'Version ' + tgt + ' disponible' : ph === 'downloading' ? 'Téléchargement…' : ph === 'ready' ? 'Prête à installer' : ph === 'perm' || ph === 'error' ? 'À reprendre' : S.updCheckFail ? 'Vérification impossible' : 'À jour');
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

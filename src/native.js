// Application installée (Android ou Windows) : requêtes directes sans proxy et lecteur vidéo natif.
import { Capacitor, registerPlugin } from '@capacitor/core';
import { App } from '@capacitor/app';

const desktop = window.fluxDesktop;
export const isNative = !!desktop || Capacitor.isNativePlatform();
// Télévision (Google TV, Android TV, Fire TV, Samsung, LG…) : Android le dit (`fluxDevice`, PairPlugin.java), Android sans écran tactile, ou nom d'appareil connu.
const TV_UA = /\bTV\b|BRAVIA|\bAFT[A-Z]+|Chromecast|SHIELD|SmartTV|Tizen|Web0S|HbbTV|Viera/i;
const saysTv = !!(window.fluxDevice && window.fluxDevice.isTv());
export const isTv = saysTv || (Capacitor.getPlatform() === 'android' && navigator.maxTouchPoints === 0) || TV_UA.test(navigator.userAgent);
// « Mode TV » (Réglages, Avancé) : un téléphone ou une tablette Android montre l'interface de la télé (TvMode.java). La page fait alors 960 points de large, comme sur une télévision.
const dev = window.fluxDevice || {};
export const tvForced = !!(dev.forced && dev.forced());
export const canForceTv = !!(dev.canForce && dev.canForce());
if (tvForced) { const v = document.querySelector('meta[name=viewport]'); if (v) v.setAttribute('content', 'width=960'); }
// Téléphone : écran tactile et appareil « Mobile » (ou tactile de petite taille). Un téléphone n'a jamais la barre latérale ni le clavier de télécommande,
// quel que soit le réglage « Menu » : un boîtier sans écran tactile ou une télé reconnue ne sont jamais pris pour un téléphone.
export const isPhone = !saysTv && !TV_UA.test(navigator.userAgent) && navigator.maxTouchPoints > 0
  && (/\bMobile\b|iPhone|iPod/i.test(navigator.userAgent) || (!!window.matchMedia && matchMedia('(pointer:coarse)').matches && Math.min(screen.width, screen.height) <= 640));
const player = desktop || registerPlugin('NativePlayer');
// Identifiant demandé par le fournisseur (voir aussi capacitor.config.json et worker/wrangler.toml).
const userAgent = 'VLC/3.0.20 LibVLC/3.0.20';
export const playNative = (options) => player.play({ ...options, userAgent });
// Position envoyée pendant la lecture par le lecteur natif : { index, position, duration }.
/** Découpes de l'écran (caméra, encoche) en px de la page ; null si l'appareil ne les donne pas. Android seulement. */
export const screenCuts = () => (!desktop && Capacitor.getPlatform() === 'android' ? player.cutouts().then((r) => r.list, () => null) : Promise.resolve(null));
export const onNativeProgress = (cb) => { if (desktop) { if (desktop.onProgress) desktop.onProgress(cb); } else if (Capacitor.isNativePlatform()) player.addListener('progress', cb); };
// Direct sur Android : le lecteur demande le programme en cours d'une chaîne ({ index }), `cb` renvoie « début|fin|titre » ou ''. L'ordinateur le lit lui-même (desktop/mpv.js).
export const onWantProgramme = (cb) => { if (!desktop && Capacitor.isNativePlatform()) player.addListener('wantProgramme', async (p) => { const value = await cb(p.index); if (value) player.programme({ index: p.index, value }).catch(() => {}); }); };

export const setTvMode = (on) => player.tvMode({ on }).catch(() => {});
// Vignette de la page Chaînes (télévision) : voir src/mini.js.
export const hasMini = isTv && Capacitor.getPlatform() === 'android' && !desktop;
export const miniPlay = (o) => player.mini({ ...o, userAgent }).catch(() => {});
export const miniStop = () => player.miniStop().catch(() => {});
// Début d'une vidéo chargé d'avance (Android) : voir src/ahead.js.
export const hasAhead = !desktop && Capacitor.getPlatform() === 'android';
export const aheadLoad = (o) => player.ahead({ ...o, userAgent }).catch(() => {});
export const aheadStop = () => player.aheadStop().catch(() => {});
export const onMini = (cb) => { if (hasMini) player.addListener('mini', cb); };

// Bande-annonce : l'image remplit l'écran d'elle-même. Téléphone et tablette : paysage ; ordinateur : plein écran ; TV : télécommande traduite pour YouTube.
export function trailerScreen(on, el) {
  if (desktop) {
    if (on) { if (el.requestFullscreen) el.requestFullscreen().then(() => { if (!el.classList.contains('modal') && document.fullscreenElement) document.exitFullscreen(); }).catch(() => {}); } else if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
  } else if (Capacitor.isNativePlatform()) player.trailer({ on, tv: isTv }).catch(() => {});
}

// Quitter = passer l'app en arrière-plan (moveTaskToBack) : elle reste en mémoire et reprend là où elle était, sans redémarrer.
const leave = () => player.minimize().catch(() => App.exitApp());

// Bouton Retour d'Android : même effet que Retour sur la télécommande ; quitte depuis l'accueil.
export function onNativeBack(back) {
  if (!Capacitor.isNativePlatform()) return;
  App.addListener('backButton', () => {
    const overlay = document.querySelector('.modal');
    // Connexion TV, clavier affiché : Retour revient au QR code.
    const ph = document.querySelector('.tvl:not(.tel) #ph:not(.hidden)');
    if (ph) return ph.click();
    // Télévision : Retour depuis le menu quitte. Téléphone : `back()` répond « exit » quand il n'y a plus rien à fermer (accueil).
    if (!overlay && document.querySelector(isTv ? '.login, .who, .splash, .tab.focus' : '.login, .who, .splash')) leave();
    else if (back() === 'exit') leave();
  });
}

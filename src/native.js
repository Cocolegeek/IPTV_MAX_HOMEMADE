// Application installée (Android ou Windows) : requêtes directes sans proxy et lecteur vidéo natif.
import { Capacitor, registerPlugin } from '@capacitor/core';
import { App } from '@capacitor/app';

const desktop = window.fluxDesktop;
export const isNative = !!desktop || Capacitor.isNativePlatform();
// Télévision (Google TV, Android TV, Fire TV, Samsung, LG…) : Android sans écran tactile, ou nom d'appareil connu.
export const isTv = (Capacitor.getPlatform() === 'android' && navigator.maxTouchPoints === 0) || /\bTV\b|BRAVIA|\bAFT[A-Z]+|Chromecast|SHIELD|SmartTV|Tizen|Web0S|HbbTV|Viera/i.test(navigator.userAgent);
const player = desktop || registerPlugin('NativePlayer');
// Identifiant demandé par le fournisseur (voir aussi capacitor.config.json et worker/wrangler.toml).
const userAgent = 'VLC/3.0.20 LibVLC/3.0.20';
export const playNative = (options) => player.play({ ...options, userAgent });

// Bouton Retour d'Android : même effet que Retour sur la télécommande ; quitte depuis l'accueil.
export function onNativeBack(back) {
  if (!Capacitor.isNativePlatform()) return;
  App.addListener('backButton', () => {
    const overlay = document.querySelector('.modal');
    // Télévision : Retour depuis le menu quitte. Téléphone : `back()` répond « exit » quand il n'y a plus rien à fermer (accueil).
    if (!overlay && document.querySelector(isTv ? '.login, .splash, .tab.focus' : '.login, .splash')) App.exitApp();
    else if (back() === 'exit') App.exitApp();
  });
}

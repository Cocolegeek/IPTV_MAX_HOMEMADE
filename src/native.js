// Application installée (Capacitor) : requêtes directes sans proxy et lecteur vidéo natif.
import { Capacitor, registerPlugin } from '@capacitor/core';
import { App } from '@capacitor/app';

export const isNative = Capacitor.isNativePlatform();
const player = registerPlugin('NativePlayer');
// Identifiant demandé par le fournisseur (voir aussi capacitor.config.json et worker/wrangler.toml).
const userAgent = 'VLC/3.0.20 LibVLC/3.0.20';
export const playNative = (options) => player.play({ ...options, userAgent });

// Bouton Retour d'Android : même effet que Retour sur la télécommande ; quitte depuis l'accueil.
export function onNativeBack(back) {
  if (!isNative) return;
  App.addListener('backButton', () => {
    const overlay = document.querySelector('.modal');
    if (!overlay && document.querySelector('.login, .splash, .tab.focus')) App.exitApp();
    else back();
  });
}

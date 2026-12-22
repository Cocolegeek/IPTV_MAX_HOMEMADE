// Potimarron en volume : vidéo calculée à l'avance (rendu 3D, voir tools/pumpkin) pour l'ouverture.
import mark from './img/cn/mark.webp';
import spin from './img/cn/spin.webm';

// Marque carrée (192 px, 9 Ko) : le même potimarron, pour les barres, la connexion et la mise à jour.
export const markUrl = mark;

// `video` : vidéo transparente du potimarron qui tourne (spin.webm, voir tools/pumpkin/build_video.py). Sinon, l'ouverture montre la marque fixe.
export const cnSprites = { video: false, spin, held: [] };
// Le navigateur sait-il lire et afficher cette vidéo (WebM VP8 avec transparence) ? Essai réel : première image décodée, dimensions connues.
function probeVideo() {
  return new Promise((ok) => {
    let v;
    try { v = document.createElement('video'); } catch (e) { return ok(false); }
    if (!v.canPlayType || !v.canPlayType('video/webm; codecs="vp8"')) return ok(false);
    const end = (good) => { clearTimeout(t); v.onloadeddata = v.onerror = null; cnSprites.video = good; if (!good) v.removeAttribute('src'); ok(good); };
    const t = setTimeout(() => end(false), 2500);
    v.muted = true; v.preload = 'auto'; v.setAttribute('playsinline', ''); v.setAttribute('muted', '');
    v.onloadeddata = () => end(v.videoWidth > 0);
    v.onerror = () => end(false);
    v.src = spin;
    cnSprites.held.push(v); // reste référencée : le fichier reste chargé, la scène le relit depuis le cache
    try { v.load(); } catch (e) { end(false); }
  });
}

const loading = probeVideo();
// Attend la vidéo au plus `ms` millisecondes (sinon l'ouverture prend l'image fixe).
export const cnReady = (ms) => Promise.race([loading, new Promise((ok) => setTimeout(() => ok(cnSprites.video), ms))]);

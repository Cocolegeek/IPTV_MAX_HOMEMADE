// Potimarron en volume : images calculées à l'avance (rendu 3D, voir MEMORY.md) pour l'animation de démarrage et l'écran de chargement.
// Neuf vues du corps (de -12° à +12°, de 3° en 3°), la tige, le bouton lecture et son ombre, le reflet sur le sol : une vingtaine de Ko chacune,
// 290 Ko en tout. Elles sont chargées dès le démarrage du programme ; si elles tardent ou manquent, la scène retombe sur le dessin vectoriel.
import v0 from './img/cn/v0.webp';
import v1 from './img/cn/v1.webp';
import v2 from './img/cn/v2.webp';
import v3 from './img/cn/v3.webp';
import v4 from './img/cn/v4.webp';
import v5 from './img/cn/v5.webp';
import v6 from './img/cn/v6.webp';
import v7 from './img/cn/v7.webp';
import v8 from './img/cn/v8.webp';
import stem from './img/cn/stem.webp';
import play from './img/cn/play.webp';
import mir from './img/cn/mir.webp';
import mark from './img/cn/mark.webp';

// Marque carrée (192 px, 9 Ko) : le même potimarron, pour les barres, la connexion et la mise à jour.
export const markUrl = mark;

export const cnSprites = { ready: false, views: [v0, v1, v2, v3, v4, v5, v6, v7, v8], stem, play, mir, held: [] };

let loading = null;
function load() {
  if (!loading) {
    const urls = cnSprites.views.concat([stem, play, mir]);
    loading = Promise.all(urls.map((u) => new Promise((ok) => {
      const im = new Image();
      im.onload = () => ok(true);
      im.onerror = () => ok(false);
      im.src = u;
      cnSprites.held.push(im); // l'image reste référencée : elle reste en mémoire, prête à être dessinée
    }))).then((r) => (cnSprites.ready = r.every(Boolean)));
  }
  return loading;
}
load();
// Attend les images au plus `ms` millisecondes : vrai si elles sont prêtes (sinon la scène utilise le dessin vectoriel).
export const cnReady = (ms) => Promise.race([load(), new Promise((ok) => setTimeout(() => ok(cnSprites.ready), ms))]);

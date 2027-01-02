// Logos de chaîne sur fond sombre : l'encre noire posée à même la transparence devient blanche ; les couleurs et les
// logos sur pavé (lettres blanches dans un cartouche noir) restent tels quels. Aucun halo ajouté.
import { idbGet, idbSet } from './cache.js';
import { getImage } from './rows.js';
import { liftInk } from './ink.js';

const done = new Map(); // adresse → Promise de l'adresse à afficher
const MAX = 240;

async function lifted(src) {
  const key = 'ink1:' + src, had = await idbGet(key);
  if (had != null) return had || src;
  const r = await fetch(src);
  if (!r.ok) return src;
  const url = URL.createObjectURL(await r.blob());
  try {
    const im = await new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = url; });
    const iw = im.naturalWidth || MAX, ih = im.naturalHeight || MAX, k = Math.min(1, MAX / Math.max(iw, ih));
    const c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(iw * k)); c.height = Math.max(1, Math.round(ih * k));
    const g = c.getContext('2d');
    g.drawImage(im, 0, 0, c.width, c.height);
    const px = g.getImageData(0, 0, c.width, c.height);
    let out = '';
    if (liftInk(px.data, c.width, c.height)) { g.putImageData(px, 0, 0); out = c.toDataURL(); }
    idbSet(key, out);
    return out || src;
  } finally { URL.revokeObjectURL(url); }
}

/** Comme `getImage`, pour un logo de chaîne : `ok` reçoit la version lisible sur fond sombre (ou l'adresse d'origine). */
export function getLogo(src, ok, fail) {
  getImage(src, () => {
    // Image illisible par le code (serveur sans CORS dans un navigateur) : le logo d'origine.
    if (!done.has(src)) done.set(src, lifted(src).catch(() => src));
    done.get(src).then(ok);
  }, fail);
}

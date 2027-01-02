// Images de profil : personnages de films et de séries, 5 par licence. Les visuels viennent de TMDB, comme les affiches : rien n'en est livré ici.
// Seuls le cadrage, la lumière et le détourage (`public/av/<id>.webp`, une silhouette) sont à nous ; l'image est composée sur l'appareil puis gardée.
// Fait avec `tools/avatars` (voir son README).
import { kv } from './store.js';
import { idbGet, idbSet } from './cache.js';
import { GENERIC } from './generic.js';
export { GENERIC };

// Par licence : nom, logo (visuel, hauteur affichée en rem, tout en blanc, zones à effacer : sous-titre du film, en parts du logo), couleur du fond, couleur du profil. Par personnage : identifiant, nom, visuel, carré à garder (gauche, côté en parts de la largeur ; haut en part de la hauteur), lumière (rouge, vert, bleu).
export const AVATARS = [
@@
].map((g) => ({ name: g.name, logo: g.logo, list: g.list.map(([id, name, src, x, y, s, r, v, b]) => ({ id, name, src, x, y, s, light: [r, v, b], bg: g.bg, c: g.tint })) }));
const TMDB = 'https://image.tmdb.org/t/p';
// À augmenter dès qu'un cadrage, une lumière, un fond ou un détourage change : les images déjà composées sont refaites.
const V = 3;
const SIZE = 512; // net sur un écran 4K
const find = (id) => { for (const g of AVATARS) for (const x of g.list) if (x.id === id) return x; return null; };
// Images génériques : livrées toutes faites avec l'application.
const own = (id) => { for (const g of GENERIC) for (const x of g.list) if (x.id === id) return x; return null; };
// Image déjà prête, sans attendre (celles des profils) ; vide sinon.
const ready = {};
const kept = () => { const o = kv.get('avs', null); return o && o.v === V ? o.l : {}; };
export const avatarUrl = (id) => (id && own(id) ? `./avg/${id}.webp` : id && find(id) && (ready[id] || kept()[id])) || '';
export const avatarTint = (id) => { const x = own(id) || find(id); return x ? x.c : null; };

const pending = {};
export function avatarLoad(id) {
  if (own(id)) return Promise.resolve(avatarUrl(id));
  const x = find(id);
  if (!x) return Promise.resolve('');
  return pending[id] || (pending[id] = make(x).then((u) => { delete pending[id]; ready[id] = u; return u; }, () => { delete pending[id]; return ''; }));
}
const image = (src, cors) => new Promise((ok, no) => { const i = new Image(); if (cors) i.crossOrigin = 'anonymous'; i.onload = () => ok(i); i.onerror = no; i.src = src; });
async function make(x) {
  const had = avatarUrl(x.id) || await idbGet(`av${V}:` + x.id);
  if (had) return had;
  const [im, shape] = await Promise.all([image(TMDB + x.src, true), image(`./av/${x.id}.webp?${V}`)]);
  const c = document.createElement('canvas'), w = im.naturalWidth, h = im.naturalHeight, a = x.s * w;
  c.width = c.height = SIZE;
  const g = c.getContext('2d');
  g.drawImage(im, x.x * w, x.y * h, a, a, 0, 0, SIZE, SIZE);
  // Même lumière pour tous les visages d'une licence.
  const px = g.getImageData(0, 0, SIZE, SIZE), d = px.data;
  const lut = x.light.map((e) => { const t = new Uint8ClampedArray(256); for (let i = 0; i < 256; i++) t[i] = 255 * Math.pow(i / 255, e); return t; });
  for (let i = 0; i < d.length; i += 4) { d[i] = lut[0][d[i]]; d[i + 1] = lut[1][d[i + 1]]; d[i + 2] = lut[2][d[i + 2]]; }
  g.putImageData(px, 0, 0);
  // Bord net : le contour du détourage garde un reste de l'ancien décor. Dessous, on étale les couleurs du personnage lui-même (son coeur, réduit puis agrandi).
  const layer = (n) => { const e = document.createElement('canvas'); e.width = e.height = n; return [e, e.getContext('2d')]; };
  const cut = (src, n) => { const [e, t] = layer(SIZE); t.drawImage(src, 0, 0); t.globalCompositeOperation = 'destination-in'; while (n--) t.drawImage(shape, 0, 0, SIZE, SIZE); return e; };
  const sharp = cut(c, 1), small = {};
  for (let n = SIZE / 2, from = cut(c, 4); n >= 16; n /= 2) { const [e, t] = layer(n); t.drawImage(from, 0, 0, n, n); from = small[n] = e; }
  g.clearRect(0, 0, SIZE, SIZE);
  [16, 64].forEach((n) => { for (let i = 0; i < 4; i++) g.drawImage(small[n], 0, 0, SIZE, SIZE); });
  g.drawImage(sharp, 0, 0);
  g.globalCompositeOperation = 'destination-in';
  g.drawImage(shape, 0, 0, SIZE, SIZE);
  g.globalCompositeOperation = 'destination-over';
  const f = g.createRadialGradient(SIZE * 0.5, SIZE * 0.38, 0, SIZE * 0.5, SIZE * 0.38, SIZE * 0.8);
  f.addColorStop(0, `rgb(${x.bg.map((v) => Math.min(255, Math.round(v * 1.25 + 25)))})`);
  f.addColorStop(1, `rgb(${x.bg.map((v) => Math.round(v * 0.55))})`);
  g.fillStyle = f;
  g.fillRect(0, 0, SIZE, SIZE);
  const u = c.toDataURL('image/jpeg', 0.92);
  idbSet(`av${V}:` + x.id, u);
  return u;
}
// Logo d'une licence, prêt à afficher (vide sans réseau : son nom prend la place).
export async function logoLoad(g) {
  const [src, , white, cuts] = g.logo, id = `avl${V}:` + src, had = await idbGet(id);
  if (had) return had;
  let im;
  try { im = await image(TMDB + '/w500' + src, true); } catch { return ''; }
  const c = document.createElement('canvas'), w = c.width = im.naturalWidth, h = c.height = im.naturalHeight, t = c.getContext('2d');
  t.drawImage(im, 0, 0);
  (cuts || []).forEach(([x, y, a, b]) => t.clearRect(x * w, y * h, a * w, b * h));
  if (white) { t.globalCompositeOperation = 'source-in'; t.fillStyle = '#fff'; t.fillRect(0, 0, w, h); }
  const u = c.toDataURL('image/png');
  idbSet(id, u);
  return u;
}
// Garde à portée immédiate les seules images portées par un profil.
let turn = Promise.resolve();
export const avatarKeep = (ids) => (turn = turn.then(async () => {
  const l = {};
  for (const id of ids) if (id && !l[id] && !own(id)) { const u = avatarUrl(id) || await avatarLoad(id); if (u) l[id] = u; }
  kv.set('avs', { v: V, l });
}).catch(() => {}));

// Images de profil : personnages de films et de séries, 5 par licence. Les visuels viennent de TMDB, comme les affiches : rien n'en est livré ici.
// Seuls le cadrage, la lumière et le détourage (`public/av/<id>.webp`, une silhouette) sont à nous ; l'image est composée sur l'appareil puis gardée.
// Fait avec `tools/avatars` (voir son README).
import { kv } from './store.js';
import { idbGet, idbSet } from './cache.js';

// Par licence : nom, logo (visuel, hauteur affichée en rem, tout en blanc, zones à effacer : sous-titre du film, en parts du logo), couleur du fond, couleur du profil. Par personnage : identifiant, nom, visuel, carré à garder (gauche, côté en parts de la largeur ; haut en part de la hauteur), lumière (rouge, vert, bleu).
export const AVATARS = [
  { name: 'Star Wars', logo: ['/f7R6S2CkV8BXNGQjJSSLP4tYpoS.png', 3], bg: [38, 70, 140], tint: 1, list: [
    ['vador', 'Dark Vador', '/w1920/b37U5gN6itEjaFcmaKhUOqG2Mkt.jpg', 0.3265, -0.0674, 0.3491, 0.75, 0.75, 0.75],
    ['yoda', 'Yoda', '/w1280/AbGSvPeYNAlj9EctSBsTvY4hyKz.jpg', 0.2813, 0.1816, 0.4500, 1.25, 1.25, 1.25],
    ['mandalorien', 'Le Mandalorien', '/w780/q58SlmvkLhQ6m5TltCYQ2GnnIoF.jpg', 0.1507, -0.0649, 0.6702, 1.25, 1.25, 1.25],
    ['luke', 'Luke', '/w1280/jBFxXKCrViA88hhO59fDx0Av4P.jpg', 0.5406, -0.0438, 0.4601, 1.02, 0.94, 0.87],
    ['obiwan', 'Obi-Wan', '/w1280/ncdBw3q88vsrNuhyHc6UD65BgXC.jpg', 0.5843, -0.0284, 0.4131, 0.79, 0.88, 0.97],
  ] },
  { name: 'Marvel', logo: ['/837VMM4wOkODc1idNxGT0KQJlej.png', 2.4], bg: [138, 20, 32], tint: 0, list: [
    ['ironman', 'Iron Man', '/w1280/8XoGZP4jFabkfNkNZBSD8RpC2P9.jpg', 0.0860, 0.2007, 0.5286, 0.48, 0.61, 0.64],
    ['spiderman', 'Spider-Man', '/w1280/VlHt27nCqOuTnuX6bku8QZapzO.jpg', 0.0693, -0.1339, 0.5043, 0.85, 0.85, 0.85],
    ['wolverine', 'Wolverine', '/w1280/6VIPggw58D1hRzLtkxwYtP7MhVY.jpg', 0.4975, 0.1311, 0.5162, 1.50, 1.34, 1.19],
    ['blackwidow', 'Black Widow', '/w1280/zQEEU56ouAyRs3aT6MGSpQ2ReTV.jpg', 0.2631, 0.0588, 0.4716, 1.35, 0.85, 0.81],
    ['loki', 'Loki', '/w780/77GRJA1UdiTO60lxoYTjIpU8rMy.jpg', 0.1086, 0.0460, 0.7695, 1.06, 0.87, 0.68],
  ] },
  { name: 'DC', logo: ['/2Tc1P3Ac8M479naPp1kYT3izLS5.png', 3.4, 1], bg: [28, 92, 170], tint: 1, list: [
    ['batman', 'Batman', '/w1920/mX3WOJPBzzl4kj4xU5lL7qfD6C3.jpg', 0.0429, -0.0522, 0.2753, 0.80, 0.80, 0.80],
    ['joker', 'Joker', '/w1280/89q8zjGxqNm42LE859O1LnuyTBK.jpg', 0.2650, -0.0214, 0.4734, 0.68, 0.68, 0.68],
    ['harley', 'Harley Quinn', '/w1280/uQFqIAR0l08iHUtpfuFTZ6bW8Pu.jpg', 0.2291, 0.0514, 0.4471, 1.33, 0.92, 0.95],
    ['wonderwoman', 'Wonder Woman', '/w1920/mX3WOJPBzzl4kj4xU5lL7qfD6C3.jpg', 0.3732, 0.0980, 0.2319, 1.22, 1.18, 1.30],
    ['superman', 'Superman', '/w1920/mX3WOJPBzzl4kj4xU5lL7qfD6C3.jpg', 0.6721, -0.0613, 0.2812, 0.76, 0.85, 0.92],
  ] },
  { name: 'Harry Potter', logo: ['/rwA4gNDN8NlB4E5Mg9LbFhYjZi8.png', 4, 1, [[0.525, 0.634, 0.17, 0.14], [0.516, 0.745, 0.484, 0.255]]], bg: [24, 92, 84], tint: 0, list: [
    ['harry', 'Harry', '/w1280/vDcgM72jzqqYLpBFuvwuwzeRXoE.jpg', 0.1959, 0.0629, 0.5050, 1.02, 1.23, 1.17],
    ['hermione', 'Hermione', '/w1280/5d1wR4KjC0AhMnknrgS3Llg4emc.jpg', 0.3542, 0.1844, 0.4702, 1.50, 1.49, 0.88],
    ['sirius', 'Sirius', '/w1280/oe3rYLW4Q72QA5UqexSYd843ogY.jpg', 0.0572, 0.3011, 0.5503, 0.66, 0.82, 0.90],
    ['rogue', 'Rogue', '/w780/j8zujo1ip54IImxRC6cemXRoDw3.jpg', -0.0155, 0.2406, 0.8097, 0.94, 0.98, 0.87],
    ['voldemort', 'Voldemort', '/w780/vJGHok8s5zIDOefVsrXD6oyjt6M.jpg', 0.0493, -0.0717, 1.0005, 0.80, 0.80, 0.80],
  ] },
  { name: 'Game of Thrones', logo: ['/huXYbSsXMKDStsP6EI0crRGG6Oz.png', 3.3, 1], bg: [70, 92, 120], tint: 1, list: [
    ['jon', 'Jon', '/w1280/25HHLKWpNKiy6e7zBhaoysK9hzv.jpg', 0.3384, -0.0737, 0.4522, 1.37, 1.50, 1.50],
    ['daenerys', 'Daenerys', '/w1920/33aRUmXK6m1lZVVhBgaRJfDansX.jpg', 0.3489, 0.0132, 0.2987, 0.92, 1.03, 1.12],
    ['tyrion', 'Tyrion', '/w1280/pu8uCj051VwbyuT0Sa0g4JZN0Ch.jpg', 0.2685, -0.0638, 0.4511, 0.51, 0.66, 0.79],
    ['arya', 'Arya', '/w1920/xl2l1a3kXGxWwZqGDgjowBk4x46.jpg', 0.1756, -0.0291, 0.3115, 0.44, 0.57, 0.70],
    ['sansa', 'Sansa', '/w1920/uj8FrQj1Ep4vhfpY9BmV39LtvLP.jpg', 0.3291, -0.0371, 0.3517, 0.49, 0.68, 0.96],
  ] },
  { name: 'Stranger Things', logo: ['/uyVM5qGksUzCgwo6UU0UrHex8Oj.png', 3.3], bg: [150, 26, 60], tint: 4, list: [
    ['eleven', 'Eleven', '/w1280/ddVky9kT1BoCvrchMK2DwqSykLB.jpg', 0.2398, 0.0616, 0.5278, 0.75, 0.53, 0.67],
    ['mike', 'Mike', '/w1280/ytAB9RM6PEmMiZpXJmaypHgyoK7.jpg', 0.1591, 0.0502, 0.5098, 0.78, 0.67, 0.94],
    ['steve', 'Steve', '/w1280/kggLL9VcFLKVtDf6099uuB4jd8i.jpg', 0.2823, 0.0548, 0.5067, 0.54, 0.50, 0.63],
    ['max', 'Max', '/w1280/ecU1aviuviaXqrggqlT3NmQHKiD.jpg', 0.2115, 0.0532, 0.4935, 0.80, 0.78, 1.29],
    ['hopper', 'Hopper', '/w1280/nkWwNwbrE2VZvf953MegMvxnQJb.jpg', 0.1616, -0.0319, 0.5025, 0.59, 0.47, 0.62],
  ] },
  { name: 'La Casa de Papel', logo: ['/uQQfIhgTyr1teb40y89fcmBlxN4.png', 1.8], bg: [150, 20, 26], tint: 0, list: [
    ['professeur', 'Le Professeur', '/w1920/vZiLV7dhfMUIIRdtiBRs2YSOPSo.jpg', 0.6359, -0.0570, 0.2453, 0.86, 1.08, 1.13],
    ['tokyo', 'Tokyo', '/w1920/jIyBqePiwlVRgffw1638t7eucNZ.jpg', 0.6608, -0.0105, 0.2274, 0.97, 1.26, 1.30],
    ['nairobi', 'Nairobi', '/w1920/dYaCUVOn0E37Noc1KwRbh0GwT5g.jpg', 0.5679, -0.0404, 0.2394, 1.50, 1.50, 1.50],
    ['berlin', 'Berlin', '/w1920/v077IMJdikUGxN4U9BoJo3kmsmJ.jpg', 0.6580, -0.0379, 0.2394, 1.09, 1.37, 1.41],
    ['denver', 'Denver', '/w1920/fafoNBKJHsBo5waoaLInMuMFbh1.jpg', 0.6311, -0.0267, 0.2327, 1.15, 1.37, 1.47],
  ] },
  { name: 'Squid Game', logo: ['/lifhjTPgcScJaEA6SpWJUKNJ1kt.png', 3.8], bg: [232, 70, 128], tint: 4, list: [
    ['gihun', 'Gi-hun', '/w780/vfezw4BKD6boTe27Zp9VvbpTQXb.jpg', -0.0197, 0.0693, 1.0141, 1.35, 1.10, 1.18],
    ['hyunju', 'Hyun-ju', '/w780/elVVhXo8lEp6y12XoF3GltbZJAz.jpg', 0.0235, 0.0802, 0.9503, 1.07, 0.97, 1.15],
    ['junhee', 'Jun-hee', '/w780/du2d9DAtw0pyHHL9FtuCNcqW8Wc.jpg', 0.0180, 0.0759, 0.9448, 1.17, 1.07, 1.31],
    ['daeho', 'Dae-ho', '/w780/yBJtrixljrOJWMtrZsxjF5sOXcs.jpg', -0.0092, 0.0679, 1.0301, 1.26, 1.07, 1.22],
    ['myunggi', 'Myung-gi', '/w780/7oZBJBWjdZQ3HDRh73vshldWCA8.jpg', -0.0199, 0.0603, 1.0305, 1.03, 0.99, 1.18],
  ] },
].map((g) => ({ name: g.name, logo: g.logo, list: g.list.map(([id, name, src, x, y, s, r, v, b]) => ({ id, name, src, x, y, s, light: [r, v, b], bg: g.bg, c: g.tint })) }));
const TMDB = 'https://image.tmdb.org/t/p';
// À augmenter dès qu'un cadrage, une lumière, un fond ou un détourage change : les images déjà composées sont refaites.
const V = 1;
const SIZE = 512; // net sur un écran 4K
const find = (id) => { for (const g of AVATARS) for (const x of g.list) if (x.id === id) return x; return null; };
// Image déjà prête, sans attendre (celles des profils) ; vide sinon.
const ready = {};
const kept = () => { const o = kv.get('avs', null); return o && o.v === V ? o.l : {}; };
export const avatarUrl = (id) => (id && find(id) && (ready[id] || kept()[id])) || '';
export const avatarTint = (id) => { const x = find(id); return x ? x.c : null; };

const pending = {};
export function avatarLoad(id) {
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
  g.globalCompositeOperation = 'destination-in';
  g.drawImage(shape, 0, 0, SIZE, SIZE);
  g.globalCompositeOperation = 'destination-over';
  const f = g.createRadialGradient(SIZE * 0.5, SIZE * 0.38, 0, SIZE * 0.5, SIZE * 0.38, SIZE * 0.8);
  f.addColorStop(0, `rgb(${x.bg.map((v) => Math.min(255, Math.round(v * 1.25 + 25)))})`);
  f.addColorStop(1, `rgb(${x.bg.map((v) => Math.round(v * 0.55))})`);
  g.fillStyle = f;
  g.fillRect(0, 0, SIZE, SIZE);
  const u = c.toDataURL('image/jpeg', 0.88);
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
  for (const id of ids) if (id && !l[id]) { const u = avatarUrl(id) || await avatarLoad(id); if (u) l[id] = u; }
  kv.set('avs', { v: V, l });
}).catch(() => {}));

// Studios et plateformes (Films, Séries) : une vignette par marque, seulement si le catalogue contient assez de ses titres.
// Les titres viennent de TMDB (jamais du serveur du fournisseur), retrouvés dans le catalogue puis gardés une semaine. Plateforme : ce qu'elle propose
// en ce moment en France (données JustWatch, par TMDB) ; pour les séries, ses propres productions passent d'abord.
import { kv } from './store.js';
import { h, esc } from './dom.js';
import { S } from './state.js';
import { studioTitles } from './tmdb.js';
import { matchTrend } from './trends.js';
import { titleMap } from './detailui.js';
import { fresh, getImage, byCat } from './rows.js';
import { ckey, dropPane, swapStudio, catSel } from './app.js';

// `ids` : studios TMDB ; `net` : chaînes ou plateformes de production TMDB (séries) ; `prov` : catalogue français de la plateforme ; le premier numéro
// donne le logo, sauf si `logo` en impose un autre (d'une seule couleur, lisible en blanc) ; `c` : couleurs de la marque ; `raw` : lettres blanches sur un pavé noir, le logo d'origine est gardé et le noir s'efface (style.css) ; `is` : le nom TMDB doit correspondre, sinon la marque est ignorée.
const PLATFORMS = [
  { k: 'netflix', name: 'Netflix', net: [213], prov: 8, c: '#e50914,#8d060d', is: /netflix/i },
  { k: 'hbo', name: 'HBO Max', net: [3186, 49], prov: 1899, c: '#7a35f0,#3b129a', is: /hbo/i },
  { k: 'disneyplus', name: 'Disney+', net: [2739], prov: 337, c: '#13829a,#07313f', is: /disney/i },
  { k: 'prime', name: 'Prime Video', net: [1024], prov: 119, c: '#1a86ff,#0b4fae', is: /prime|amazon/i },
  { k: 'appletv', name: 'Apple TV', net: [2552], prov: 350, c: '#6b7280,#30343d', is: /apple/i },
  { k: 'canal', name: 'Canal+', raw: true, net: [285], prov: 381, c: '#2a2a2a,#000000', is: /canal/i },
  { k: 'paramountplus', name: 'Paramount+', net: [4330], prov: 531, c: '#1470ff,#0a3f9e', is: /paramount/i },
];
const STUDIOS = [
  { k: 'disney', name: 'Disney', ids: [2, 6125], c: '#1c46c4,#0a1f6b', is: /disney/i },
  { k: 'pixar', name: 'Pixar', ids: [3], c: '#3f8fd6,#1b5490', is: /pixar/i },
  { k: 'marvel', name: 'Marvel', ids: [420, 7505], c: '#ec1d24,#9d0f14', is: /marvel/i },
  { k: 'universal', name: 'Universal', ids: [33], c: '#1668b5,#0b3566', is: /universal/i },
  { k: 'warner', name: 'Warner Bros.', ids: [174, 17, 2785, 257419, 4051], logo: '/7Qu05UOqxdTGLl3kOvkRBv723Vz.png', c: '#1f3fb8,#0e1c5e', is: /warner/i },
  { k: 'paramount', name: 'Paramount', ids: [4, 24955], c: '#0f63d6,#072f73', is: /paramount/i },
  { k: 'columbia', name: 'Columbia / Sony', ids: [5, 34, 559, 2251, 82346], c: '#3b6ea8,#182a45', is: /columbia/i },
  { k: 'fox', name: '20th Century Studios', ids: [127928, 25, 11749, 4985], c: '#c9962c,#6b4a0c', is: /20th/i },
  { k: 'dreamworks', name: 'DreamWorks', ids: [521], c: '#2f6fd0,#123a80', is: /dreamworks/i },
  { k: 'dc', name: 'DC', ids: [9993, 128064, 184898, 429], c: '#0a7cf5,#0547a0', is: /\bdc\b/i },
  { k: 'lucasfilm', name: 'Lucasfilm', ids: [1], c: '#a8843a,#5f4716', is: /lucasfilm/i },
  { k: 'illumination', name: 'Illumination', ids: [6704], c: '#dca30c,#96690a', is: /illumination/i },
  { k: 'lionsgate', name: 'Lionsgate', ids: [1632, 35, 85885], c: '#c8641e,#6b2e08', is: /lionsgate/i },
  { k: 'netflixfilms', name: 'Productions Netflix', ids: [178464, 185004, 171251], c: '#e50914,#8d060d', is: /netflix/i },
  { k: 'amazon', name: 'Amazon MGM Studios', ids: [210099, 20580], c: '#e88a0c,#8f4f00', is: /amazon/i },
  { k: 'hbofilms', name: 'Productions HBO', ids: [3268, 7429, 14914, 158691], c: '#3a3a3a,#000000', is: /hbo/i },
  { k: 'pathe', name: 'Pathé', ids: [7981, 7396, 3012], logo: '/hmXypxQwz7cfojYlQFIwifz8AYC.png', c: '#f2b400,#a87500', is: /path/i },
  { k: 'ghibli', name: 'Studio Ghibli', ids: [10342], c: '#46a5c9,#216a88', is: /ghibli/i },
  { k: 'toho', name: 'Toho', ids: [882, 49301, 182161, 622], logo: '/iDw9Xxok1d9WAM2zFicI8p3khTH.png', c: '#b3202c,#5c0d14', is: /toho/i },
  { k: 'toei', name: 'Toei', ids: [5822, 5542, 104829], c: '#1d6f9c,#0b3248', is: /toei/i },
];
const BRANDS = { movies: STUDIOS.concat(PLATFORMS), series: PLATFORMS };
const VER = 2; // à augmenter quand la façon de trouver les titres change : les listes gardées sont refaites
const MIN = 4, WEEK = 7 * 864e5;
const store = () => { const d = kv.get('studios', null); return d && S.acct && d.of === ckey() ? d : { of: S.acct ? ckey() : '', by: {} }; };

export const stuSel = { movies: null, series: null }; // studio ou plateforme choisi, croisé avec la catégorie
export const stuName = (t) => { const b = BRANDS[t] && BRANDS[t].find((x) => x.k === stuSel[t]); return b ? b.name : ''; };
// Titres d'une marque présents dans le catalogue, gardés en mémoire tant que ni l'un ni l'autre ne change.
const mem = new Map();
function itemsOf(t, k, e) {
  const list = S.cat[t], m = mem.get(t + k);
  if (m && m.list === list && m.at === e.at) return m.items;
  const type = t === 'movies' ? 'movie' : 'series', items = [...new Set(e.ids.map((id) => fresh({ type, id })))].filter((x) => x.name);
  mem.set(t + k, { list, at: e.at, items });
  return items;
}
const catItems = (t) => { if (!catSel[t]) return null; const f = byCat(S.cat[t]).find(([k]) => k === catSel[t]); return new Set(f ? f[1] : []); };
export function studioItems(t) { const e = store().by[t + stuSel[t]], only = catItems(t); return e ? itemsOf(t, stuSel[t], e).filter((x) => !only || only.has(x)) : []; }

// Fond de page : le même dessin que d'habitude, dans une teinte très sombre de la marque choisie, en fondu ; le fond normal revient dès qu'il n'y a plus de choix.
export function setMood() {
  const box = document.querySelector('.mood'); if (!box) return;
  const b = BRANDS[S.tab] && BRANDS[S.tab].find((x) => x.k === stuSel[S.tab]), k = b ? b.k : '';
  if ((box.dataset.k || '') === k) return;
  box.dataset.k = k;
  const old = [...box.children];
  if (b) {
    const n = parseInt(b.c.slice(1, 7), 16), rgb = `${n >> 16},${(n >> 8) & 255},${n & 255}`, i = h('<i></i>');
    i.style.background = `radial-gradient(75% 95% at 0 0,rgba(${rgb},.2),rgba(${rgb},0) 100%),radial-gradient(60% 80% at 100% 100%,rgba(${rgb},.1),rgba(${rgb},0) 100%),#0b0c11`;
    box.appendChild(i); i.offsetWidth; i.style.opacity = 1;
  } else old.forEach((x) => { x.style.opacity = 0; });
  setTimeout(() => old.forEach((x) => x.remove()), 600); // l'ancienne teinte reste dessous le temps du fondu
}

// Rangée de vignettes : logo clair sur fond sombre, couleur de la marque sur la vignette sélectionnée ou choisie ; le nom écrit tant que le logo n'est pas là (ou s'il n'existe pas).
// Avec une catégorie, seules les marques qui y ont un titre restent, dans le même ordre.
export const studioRows = (t) => { const by = store().by, only = catItems(t); return (t === 'movies' ? [['Studios', STUDIOS], ['Plateformes', PLATFORMS]] : [['Plateformes', PLATFORMS]]).map(([title, l]) => brandRow(t, title, l, by, only)).filter(Boolean); };
function brandRow(t, title, brands, by, only) {
  const l = brands.filter((b) => { const e = by[t + b.k], x = e ? itemsOf(t, b.k, e) : []; return x.length >= MIN && (!only || x.some((i) => only.has(i))); });
  if (!l.length) return null;
  const el = h(`<section class="row studios"><h2>${title}</h2><div class="row-scroll"></div></section>`);
  l.forEach((b) => {
    const c = h(`<div class="stu" data-f role="button" aria-label="${esc(b.name)}"><b>${esc(b.name)}</b></div>`), logo = b.raw ? (by[t + b.k].logo || '').replace(/_filter\([^)]*\)/, '') : by[t + b.k].logo;
    c.style.setProperty('--b', `linear-gradient(150deg,${b.c})`);
    if (b.raw) c.classList.add('raw');
    if (logo) getImage(logo, (u) => { const i = h('<i></i>'); i.style.backgroundImage = `url("${u.replace(/"/g, '%22')}")`; c.innerHTML = ''; c.appendChild(i); });
    c.dataset.k = b.k;
    if (stuSel[t] === b.k) { c.classList.add('on'); c.setAttribute('aria-pressed', 'true'); el.classList.add('has-on'); }
    c.onclick = () => swapStudio(t, b.k); // la vignette active, touchée de nouveau, enlève le choix
    el.lastElementChild.appendChild(c);
  });
  return el;
}

// Passage de fond, une marque après l'autre ; suspendu pendant une lecture, repris à la prochaine ouverture là où il s'était arrêté.
let busy = false;
export async function refreshStudios() {
  if (busy || !S.cat || !S.acct) return;
  busy = true;
  const c = S.cat, of = ckey();
  try {
    for (const t of ['movies', 'series']) {
      let changed = false;
      try {
        for (const b of c[t].length ? BRANDS[t] : []) {
          const old = store().by[t + b.k];
          if (old && old.v === VER && Date.now() - old.at < WEEK) continue;
          if (S.playing || S.cat !== c || !S.acct || ckey() !== of) return;
          const r = await studioTitles(t === 'movies' ? 'movie' : 'tv', b).catch(() => null);
          if (!r || S.cat !== c || !S.acct || ckey() !== of) return;
          const found = b.is.test(r.name) ? matchTrend(r.list, c.movies, c.series, (k) => titleMap(k === 'movie' ? c.movies : c.series)) : [];
          const d = store(); d.by[t + b.k] = { v: VER, at: Date.now(), logo: r.logo, ids: found.map((x) => x.id) };
          kv.set('studios', d); changed = true;
        }
      } finally { if (changed && S.tab !== t) dropPane(t); } // même interrompu : les marques déjà trouvées s'affichent ; l'onglet affiché ne change pas sous les yeux
    }
  } finally { busy = false; }
}

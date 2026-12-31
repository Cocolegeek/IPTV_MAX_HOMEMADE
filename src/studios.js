// Studios et plateformes (Films, Séries) : une vignette par marque, seulement si le catalogue contient assez de ses titres.
// Les titres viennent de TMDB (jamais du serveur du fournisseur), retrouvés dans le catalogue puis gardés une semaine. Plateforme : ce qu'elle propose
// en ce moment en France (données JustWatch, par TMDB) ; pour les séries, ses propres productions passent d'abord.
import { kv } from './store.js';
import { h, esc } from './dom.js';
import { S } from './state.js';
import { studioTitles } from './tmdb.js';
import { matchTrend } from './trends.js';
import { titleMap } from './detailui.js';
import { fresh, getImage } from './rows.js';
import { ckey, dropPane, swapStudio, catSel } from './app.js';

// `ids` : studios TMDB ; `net` : chaînes ou plateformes de production TMDB (séries) ; `prov` : catalogue français de la plateforme ; le premier numéro
// donne le logo ; `c` : couleurs de la marque ; `raw` : lettres blanches sur un pavé noir, le logo d'origine est gardé et le noir s'efface (style.css) ; `is` : le nom TMDB doit correspondre, sinon la marque est ignorée.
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
  { k: 'dreamworks', name: 'DreamWorks', ids: [521], c: '#2f6fd0,#123a80', is: /dreamworks/i },
  { k: 'dc', name: 'DC', ids: [9993, 128064, 184898, 429], c: '#0a7cf5,#0547a0', is: /\bdc\b/i },
  { k: 'lucasfilm', name: 'Lucasfilm', ids: [1], c: '#a8843a,#5f4716', is: /lucasfilm/i },
  { k: 'illumination', name: 'Illumination', ids: [6704], c: '#dca30c,#96690a', is: /illumination/i },
  { k: 'ghibli', name: 'Studio Ghibli', ids: [10342], c: '#46a5c9,#216a88', is: /ghibli/i },
];
const BRANDS = { movies: STUDIOS.concat(PLATFORMS), series: PLATFORMS };
const VER = 2; // à augmenter quand la façon de trouver les titres change : les listes gardées sont refaites
const MIN = 4, WEEK = 7 * 864e5;
const PRE = 'studio:'; // choix de catégorie « studio:pixar », distinct d'une catégorie du serveur portant le même nom
const store = () => { const d = kv.get('studios', null); return d && S.acct && d.of === ckey() ? d : { of: S.acct ? ckey() : '', by: {} }; };
const brand = (t, sel) => (sel && sel.indexOf(PRE) === 0 && (BRANDS[t] || []).find((b) => PRE + b.k === sel)) || null;

export const isStudio = (sel) => !!sel && sel.indexOf(PRE) === 0;
export const catLabel = (t, sel) => { const b = brand(t, sel); return b ? b.name : sel; };
const itemsOf = (t, e) => { const type = t === 'movies' ? 'movie' : 'series'; return e.ids.map((id) => fresh({ type, id })).filter((x, i, a) => x.name && a.indexOf(x) === i); };
export function studioItems(t, sel) { const b = brand(t, sel), e = b && store().by[t + b.k]; return e ? itemsOf(t, e) : []; }

// Rangée de vignettes : logo clair sur fond sombre, couleur de la marque sur la vignette sélectionnée ou choisie ; le nom écrit tant que le logo n'est pas là (ou s'il n'existe pas).
export const studioRows = (t) => (t === 'movies' ? [['Studios', STUDIOS], ['Plateformes', PLATFORMS]] : [['Plateformes', PLATFORMS]]).map(([title, l]) => brandRow(t, title, l)).filter(Boolean);
function brandRow(t, title, brands) {
  const by = store().by, l = brands.filter((b) => { const e = by[t + b.k]; return e && itemsOf(t, e).length >= MIN; });
  if (!l.length) return null;
  const el = h(`<section class="row studios"><h2>${title}</h2><div class="row-scroll"></div></section>`);
  l.forEach((b) => {
    const c = h(`<div class="stu" data-f role="button" aria-label="${esc(b.name)}"><b>${esc(b.name)}</b></div>`), logo = b.raw ? (by[t + b.k].logo || '').replace(/_filter\([^)]*\)/, '') : by[t + b.k].logo;
    c.style.setProperty('--b', `linear-gradient(150deg,${b.c})`);
    if (b.raw) c.classList.add('raw');
    if (logo) getImage(logo, (u) => { const i = h('<i></i>'); i.style.backgroundImage = `url("${u.replace(/"/g, '%22')}")`; c.innerHTML = ''; c.appendChild(i); });
    c.dataset.k = b.k;
    if (catSel[t] === PRE + b.k) { c.classList.add('on'); c.setAttribute('aria-pressed', 'true'); el.classList.add('has-on'); }
    c.onclick = () => swapStudio(t, PRE + b.k, b.k); // la vignette active, touchée de nouveau, enlève le choix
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

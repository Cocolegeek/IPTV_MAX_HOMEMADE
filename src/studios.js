// Studios (Films) et plateformes (Séries) : une vignette par marque, seulement si le catalogue contient assez de ses titres.
// Les titres de chaque marque viennent de TMDB (jamais du serveur du fournisseur), retrouvés dans le catalogue puis gardés une semaine.
import { kv } from './store.js';
import { h, esc } from './dom.js';
import { S } from './state.js';
import { studioTitles } from './tmdb.js';
import { matchTrend } from './trends.js';
import { titleMap } from './detailui.js';
import { fresh, getImage } from './rows.js';
import { ckey, dropPane, setCat } from './app.js';

// `ids` : numéros TMDB (le premier donne le logo) ; `is` : le nom TMDB doit correspondre, sinon la marque est ignorée.
const BRANDS = {
  movies: [
    { k: 'disney', name: 'Disney', ids: [2, 6125], is: /disney/i },
    { k: 'pixar', name: 'Pixar', ids: [3], is: /pixar/i },
    { k: 'marvel', name: 'Marvel', ids: [420, 7505], is: /marvel/i },
    { k: 'dreamworks', name: 'DreamWorks', ids: [521], is: /dreamworks/i },
    { k: 'dc', name: 'DC', ids: [9993, 128064, 184898, 429], is: /\bdc\b/i },
    { k: 'lucasfilm', name: 'Lucasfilm', ids: [1], is: /lucasfilm/i },
    { k: 'illumination', name: 'Illumination', ids: [6704], is: /illumination/i },
    { k: 'ghibli', name: 'Studio Ghibli', ids: [10342], is: /ghibli/i },
  ],
  series: [
    { k: 'netflix', name: 'Netflix', ids: [213], is: /netflix/i },
    { k: 'disneyplus', name: 'Disney+', ids: [2739], is: /disney/i },
    { k: 'prime', name: 'Prime Video', ids: [1024], is: /prime|amazon/i },
    { k: 'appletv', name: 'Apple TV', ids: [2552], is: /apple/i },
    { k: 'hbo', name: 'HBO', ids: [49], is: /hbo/i },
    { k: 'paramountplus', name: 'Paramount+', ids: [4330], is: /paramount/i },
    { k: 'canal', name: 'Canal+', ids: [285], is: /canal/i },
  ],
};
const MIN = 4, WEEK = 7 * 864e5;
const PRE = 'studio:'; // choix de catégorie « studio:pixar », distinct d'une catégorie du serveur portant le même nom
const store = () => { const d = kv.get('studios', null); return d && S.acct && d.of === ckey() ? d : { of: S.acct ? ckey() : '', by: {} }; };
const brand = (t, sel) => (sel && sel.indexOf(PRE) === 0 && (BRANDS[t] || []).find((b) => PRE + b.k === sel)) || null;

export const isStudio = (sel) => !!sel && sel.indexOf(PRE) === 0;
export const catLabel = (t, sel) => { const b = brand(t, sel); return b ? b.name : sel; };
const itemsOf = (t, e) => { const type = t === 'movies' ? 'movie' : 'series'; return e.ids.map((id) => fresh({ type, id })).filter((x, i, a) => x.name && a.indexOf(x) === i); };
export function studioItems(t, sel) { const b = brand(t, sel), e = b && store().by[t + b.k]; return e ? itemsOf(t, e) : []; }

// Rangée de vignettes : logo clair sur fond sombre ; le nom écrit tant que le logo n'est pas là (ou s'il n'existe pas).
export function studioRow(t) {
  const by = store().by, l = (BRANDS[t] || []).filter((b) => { const e = by[t + b.k]; return e && itemsOf(t, e).length >= MIN; });
  if (l.length < 2) return null;
  const el = h(`<section class="row studios"><h2>${t === 'movies' ? 'Studios' : 'Plateformes'}</h2><div class="row-scroll"></div></section>`);
  l.forEach((b) => {
    const c = h(`<div class="stu" data-f role="button" aria-label="${esc(b.name)}"><b>${esc(b.name)}</b></div>`), logo = by[t + b.k].logo;
    if (logo) getImage(logo, (u) => { const i = h('<i></i>'); i.style.backgroundImage = `url("${u.replace(/"/g, '%22')}")`; c.innerHTML = ''; c.appendChild(i); });
    c.onclick = () => setCat(t, PRE + b.k);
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
      for (const b of c[t].length ? BRANDS[t] : []) {
        const old = store().by[t + b.k];
        if (old && Date.now() - old.at < WEEK) continue;
        if (S.playing || S.cat !== c || !S.acct || ckey() !== of) return;
        const r = await studioTitles(t === 'movies' ? 'movie' : 'tv', b.ids).catch(() => null);
        if (!r || S.cat !== c || !S.acct || ckey() !== of) return;
        const found = b.is.test(r.name) ? matchTrend(r.list, c.movies, c.series, (k) => titleMap(k === 'movie' ? c.movies : c.series)) : [];
        const d = store(); d.by[t + b.k] = { at: Date.now(), logo: r.logo, ids: found.map((x) => x.id) };
        kv.set('studios', d); changed = true;
      }
      if (changed && S.tab !== t) dropPane(t); // l'onglet affiché ne change pas sous les yeux
    }
  } finally { busy = false; }
}

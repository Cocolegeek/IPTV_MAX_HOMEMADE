// Studios (Films, Séries) : une vignette par studio qui produit, seulement si le catalogue contient assez de ses titres.
// Les titres viennent de TMDB (jamais du serveur du fournisseur), retrouvés dans le catalogue puis gardés une semaine.
import { kv } from './store.js';
import { h, esc } from './dom.js';
import { S } from './state.js';
import { studioTitles, isMadeBy } from './tmdb.js';
import { matcher } from './trends.js';
import { titleMap, warmTitles, titlesReady } from './detailui.js';
import { fresh, preImage, byCat, later } from './rows.js';
import { ckey, dropPane, prebuild, showTab, swapStudio, catSel, picked } from './app.js';
import { BRANDS } from './brands.js';
import { STAMP } from './studios-stamp.js';

const VER = 3; // à augmenter quand la façon de trouver les titres change : les listes gardées sont refaites
const MIN = 4, WEEK = 7 * 864e5;
const store = () => { const d = kv.get('studios', null); return d && S.acct && d.of === ckey() ? d : { of: S.acct ? ckey() : '', by: {} }; };

export const stuSel = { movies: null, series: null }; // studio choisi, croisé avec la catégorie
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

const logoOf = (b) => `studios/${b.k}.png`;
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

// Rangée de vignettes : logo clair sur fond sombre, couleur de la marque sur la vignette sélectionnée ou choisie.
// Avec une catégorie, seules les marques qui y ont un titre restent, dans le même ordre.
export function studioRow(t) {
  const by = store().by, only = catItems(t);
  const l = BRANDS[t].filter((b) => { const e = by[t + b.k], x = e ? itemsOf(t, b.k, e) : []; return x.length >= MIN && (!only || x.some((i) => only.has(i))); });
  if (!l.length) return null;
  const el = h(`<section class="row studios"><h2>Studios</h2><div class="row-scroll"></div></section>`);
  l.forEach((b) => {
    const c = h(`<div class="stu" data-f role="button" aria-label="${esc(b.name)}"><i style="background-image:url(${logoOf(b)})"></i></div>`); // logo livré avec l'application
    c.style.setProperty('--b', `linear-gradient(150deg,${b.c})`);
    if (b.raw) c.classList.add('raw');
    c.dataset.k = b.k;
    if (stuSel[t] === b.k) { c.classList.add('on'); c.setAttribute('aria-pressed', 'true'); el.classList.add('has-on'); }
    c.onclick = () => swapStudio(t, b.k); // la vignette active, touchée de nouveau, enlève le choix
    el.lastElementChild.appendChild(c);
  });
  return el;
}

// Première ouverture : listes et logos livrés avec l'application (public/studios.json, voir tools/studios/build.mjs), rien n'est attendu du réseau.
// D'abord par numéro TMDB (immédiat), puis par titre dès que le dictionnaire des titres est prêt.
const now = (c, of) => S.cat === c && S.acct && ckey() === of;
const todo = (e) => !e || e.v !== VER || e.quick || e.at < STAMP; // `STAMP` : date des listes livrées avec cette version
const bundle = () => fetch('studios.json').then((r) => r.json()).catch(() => null);
const rawTitle = (raw, kind, n) => { const [id, title, original, year] = raw[kind][n]; return { kind, id, title, original, year }; };
const put = (l, make) => { const d = store(); l.forEach(([t, b]) => { d.by[t + b.k] = make(t, b); }); kv.set('studios', d); };
let logos = false;
export async function seedStudios() {
  if (!S.cat || !S.acct) return;
  if (!logos) { logos = true; new Set(BRANDS.movies.concat(BRANDS.series)).forEach((b) => preImage(logoOf(b), () => {})); }
  const c = S.cat, of = ckey(), by = store().by;
  const need = Object.keys(BRANDS).flatMap((t) => (c[t].length ? BRANDS[t].map((b) => [t, b]) : [])).filter(([t, b]) => todo(by[t + b.k]));
  if (!need.length) return;
  const raw = await bundle();
  const again = () => { if (S.cat && S.acct && ckey() === of) setTimeout(() => seedStudios().catch(() => {}), 500); }; // catalogue rafraîchi entre-temps : on reprend avec le nouveau
  if (!raw) return;
  if (!now(c, of)) return again();
  const run = (find, quick) => {
    const got = { movie: [], tv: [] };
    const one = (kind, n) => { if (got[kind][n] === undefined) got[kind][n] = find(rawTitle(raw, kind, n)) || null; return got[kind][n]; };
    const cur = store().by; // une liste rafraîchie entre-temps par TMDB est gardée
    put(need.filter(([t, b]) => raw.lists[t + b.k] && todo(cur[t + b.k])), (t, b) => ({ v: VER, at: raw.at, quick, ids: [...new Set(raw.lists[t + b.k].map((n) => one(t === 'movies' ? 'movie' : 'tv', n)).filter(Boolean))].map((x) => x.id) }));
    ['movies', 'series'].forEach(show);
  };
  run(matcher(c.movies, c.series), 1);
  for (const l of [c.movies, c.series]) { warmTitles(l); while (!titlesReady(l)) { await new Promise((ok) => setTimeout(ok, 120)); if (!now(c, of)) return again(); } }
  run(matcher(c.movies, c.series, (k) => titleMap(k === 'movie' ? c.movies : c.series)));
}
// Onglet pas affiché : refait hors écran. Affiché sans ses rangées et pas encore parcouru : elles y sont ajoutées ; sinon rien ne bouge sous les yeux.
function show(t) {
  if (S.tab !== t) { dropPane(t); later(() => prebuild(t)); return; }
  const m = document.querySelector('#main');
  if (m && m.scrollTop < 5 && !picked(t) && !m.querySelector('.studios')) { dropPane(t); showTab(t); }
}

// Rafraîchissement de fond des listes de plus d'une semaine, une marque après l'autre ; suspendu pendant une lecture, repris à la prochaine ouverture là où il s'était arrêté.
let busy = false;
export async function refreshStudios() {
  if (busy || !S.cat || !S.acct) return;
  busy = true;
  const c = S.cat, of = ckey(); let find = null;
  try {
    for (const t of ['movies', 'series']) {
      let changed = false;
      try {
        for (const b of c[t].length ? BRANDS[t] : []) {
          const old = store().by[t + b.k];
          if (old && old.v === VER && Date.now() - old.at < WEEK) continue;
          if (S.playing || S.cat !== c || !S.acct || ckey() !== of) return;
          // Films Netflix : la liste livrée avec l'application, plus les sorties depuis (vérifiées pour ceux du catalogue seulement).
          const raw = t === 'movies' && b.world ? await bundle() : null, since = raw && new Date(raw.at - 60 * 864e5).toISOString().slice(0, 10);
          if (b.world && t === 'movies' && !raw) continue;
          const r = await studioTitles(t === 'movies' ? 'movie' : 'tv', b, since).catch(() => null);
          if (!r || S.cat !== c || !S.acct || ckey() !== of) return;
          find = find || matcher(c.movies, c.series, (k) => titleMap(k === 'movie' ? c.movies : c.series));
          let l = r.list;
          if (raw) {
            const own = raw.lists[t + b.k].map((n) => rawTitle(raw, 'movie', n)), had = new Set(own.map((x) => x.id)), fresh2 = [];
            for (const x of l) if (!had.has(x.id) && find(x) && (await isMadeBy(x.id, b.world).catch(() => false))) fresh2.push(x);
            if (S.cat !== c || !S.acct || ckey() !== of) return;
            l = fresh2.concat(own);
          }
          const found = b.is.test(r.name) ? [...new Set(l.map(find).filter(Boolean))] : [];
          put([[t, b]], () => ({ v: VER, at: Date.now(), ids: found.map((x) => x.id) })); changed = true;
        }
      } finally { if (changed && S.tab !== t) dropPane(t); } // même interrompu : les marques déjà trouvées s'affichent ; l'onglet affiché ne change pas sous les yeux
    }
  } finally { busy = false; }
}

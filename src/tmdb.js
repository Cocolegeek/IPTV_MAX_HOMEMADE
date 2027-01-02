// Enrichissement TMDB : poster, fond HD, synopsis, note. Résultats mis en cache localement.
import { ask, onProv, madeBy, madeQuery } from './brands.js';
import { tmdbKey, kv } from './store.js';
import { idbGet, idbSet, kept, keepClear } from './cache.js';

// Titres → fiche courte (affiche, fond, note), gardés dans IndexedDB : le stockage local (5 Mo, partagé avec la progression et les réglages) ne les
// porte plus. Un titre trouvé est relu aussitôt et rafraîchi au bout de 30 jours ; un titre introuvable est cherché de nouveau après 3 jours.
// Au-delà de `CAP`, les titres vus il y a le plus longtemps s'en vont.
const HIT = 30 * 864e5, MISS = 3 * 864e5, CAP = 4000, KEY = 'tmdb';
const cache = new Map();
const old = (e) => Date.now() - (e.at || 0) > (e.none ? MISS : HIT);
/** Contenu de l'ancien stockage : les « introuvables » (parfois de simples refus de TMDB) sont oubliés, les âges répartis pour ne pas tout redemander d'un coup. */
export const fromOld = (o) => Object.keys(o || {}).filter((k) => o[k]).map((k) => [k, { ...o[k], at: Date.now() - Math.floor(Math.random() * HIT) }]);
let loaded = false; // rien n'est réécrit tant que le contenu gardé n'est pas relu
const ready = Promise.race([idbGet(KEY), new Promise((ok) => setTimeout(ok, 3000))]).then(async (l) => {
  loaded = l !== undefined;
  const was = kv.get('tmdbCache', null);
  const list = Array.isArray(l) ? l : fromOld(was);
  const now = [...cache]; cache.clear(); // réponses arrivées entre-temps : les plus récentes, à la fin
  list.concat(now).forEach(([k, e]) => cache.set(k, e));
  if (was && (Array.isArray(l) || await idbSet(KEY, [...cache]))) localStorage.removeItem('tmdbCache');
}).catch(() => {});
// Sauvegarde différée (une écriture groupée), aussi à la fermeture.
let saveT = 0;
const flush = () => { clearTimeout(saveT); saveT = 0; if (!loaded) return; for (const k of cache.keys()) { if (cache.size <= CAP) break; cache.delete(k); } idbSet(KEY, [...cache]); };
const save = () => { if (!saveT) saveT = setTimeout(flush, 5000); };
addEventListener('pagehide', () => saveT && flush());
document.addEventListener('visibilitychange', () => document.hidden && saveT && flush());
const keep = (ck, out) => { cache.delete(ck); cache.set(ck, out ? Object.assign(out, { at: Date.now() }) : { none: 1, at: Date.now() }); save(); };
// Entrée gardée (undefined si absente ou périmée) ; relue, elle redevient la plus récente.
const recall = (ck) => { const e = cache.get(ck); if (!e || (e.none && old(e))) return undefined; cache.delete(ck); cache.set(ck, e); return e; };
/** « Vider le cache ». */
export function clearTmdb() { clearTimeout(saveT); saveT = 0; cache.clear(); [detailMem, personMem, collMem, stillMem].forEach((m) => m.clear()); localStorage.removeItem('tmdbCache'); localStorage.removeItem('trend'); idbSet(KEY, null); return keepClear('t:'); }
// Au plus 3 requêtes TMDB à la fois, et une seule requête par titre même demandé plusieurs fois.
let active = 0; const waiting = [];
const slot = () => new Promise((ok) => { if (active < 3) { active++; ok(); } else waiting.push(ok); });
const free = () => { const n = waiting.shift(); if (n) n(); else active--; };
const inflight = new Map();

import { untag } from './tags.js';
export function cleanTitle(raw) {
  let t = raw || '';
  t = t.replace(/^[\s|\[\(]*[A-Z]{2,3}[\s|\]\)]*[-:|]\s*/, '');       // "FR - ", "|FR| "
  t = untag(t);
  const y = t.match(/[\(\[]?\b(19|20)\d{2}\b[\)\]]?\s*$/);
  const year = y ? y[0].replace(/\D/g, '') : '';
  const noYear = untag(t.replace(/[\(\[]?\b(19|20)\d{2}\b[\)\]]?\s*$/, '').replace(/_/g, ' '));
  if (noYear) t = noYear; else return { title: t.replace(/[\(\[\)\]]/g, '').trim(), year: '' }; // « 1917 » : l'année est le titre
  if (!/ /.test(t.trim())) t = t.replace(/\./g, ' '); // « Le.Film » ; « M3GAN 2.0 » garde son point
  t = t.replace(/\s{2,}/g, ' ').trim();
  return { title: t, year };
}

// Titre affiché, selon l'usage typographique français pour les titres d'œuvres :
// – titre qui commence par un article défini (le, la, les, l') : majuscule à l'article, aux adjectifs placés avant le nom et au premier nom, le reste en minuscules
//   (« LE PETIT PRINCE » → « Le Petit Prince », « Le seigneur des anneaux » → « Le Seigneur des anneaux ») ;
// – autre début, ou phrase avec verbe conjugué (« La vie est belle ») : majuscule à la première lettre seulement ;
// – titre qui ne ressemble pas à du français (« Tight Lettuce », « LEGO Star Wars ») : laissé tel quel ; s'il est tout en capitales : majuscule à chaque mot.
// Un titre à sous-titre (« : », « - ») est traité en deux morceaux. Gardés partout : mots avec chiffre (4K, S01E02), sigles connus et chiffres romains, sigles pointés, majuscule intérieure (McDonald).
// Limite : sans dictionnaire, les noms propres d'un titre tout en capitales passent en minuscules.
const KEEP = /^(tv|dc|fbi|cia|nypd|lapd|nasa|ufo|dj|mc|usa|uk|us|sos|ii|iii|iv|vi|vii|viii|ix|xi|xii)$/i;
const FR = new Set("le la les l de du des et un une au aux en à sur sous dans pour par avec sans chez qui que ou ne pas ce cet cette ces mon ma mes ton ta tes son sa ses notre nos votre vos leur leurs est sont était étaient a ont avait avaient sera seront fut va vont fait font suis es sommes êtes peut peuvent doit vient viennent je tu il elle on nous vous ils elles dont où quand comme mais donc car entre vers contre".split(' '));
const DEF = new Set(['le', 'la', 'les', "l'"]);
const AFTER_DET = new Set(['le', 'la', 'les', "l'", 'un', 'une', 'du', 'des', 'au', 'aux', 'ce', 'cet', 'cette', 'ces', 'mon', 'ma', 'mes', 'ton', 'ta', 'tes', 'son', 'sa', 'ses', 'notre', 'nos', 'votre', 'vos', 'leur', 'leurs']);
const FUNC = new Set("de du des la le les l un une et ou au aux en à sur sous dans pour par avec sans chez vers entre contre d qu que qui dont où ni ne n".split(' '));
const VERB = new Set("est sont était étaient a ont avait avaient sera seront serait fut va vont fait font suis es sommes êtes peut peuvent doit doivent vient viennent veut veulent sait savent je j' tu il elle on nous vous ils elles".split(' '));
const PRENOM = new Set("petit petite petits petites grand grande grands grandes bon bonne bons bonnes beau bel belle beaux belles vieux vieil vieille vieilles jeune jeunes nouveau nouvel nouvelle nouveaux nouvelles premier première premiers premières dernier dernière derniers dernières mauvais mauvaise gros grosse long longue longs longues autre autres même mêmes seul seule seuls seules vrai vraie joli jolie jolis jolies saint sainte demi très si trop plus moins bien tout toute tous toutes deux trois quatre cinq six sept huit neuf dix cent mille double triple faux fausse haut haute hauts hautes bas basse".split(' '));
const isAcro = (w) => { const l = w.replace(/[^A-Za-zÀ-ÿ]/g, ''); return /\d/.test(w) || /^(?:[A-Za-z]\.){2,}$/.test(w) || (KEEP.test(l) && l === l.toUpperCase() && l.length <= 4) || /[a-zà-ÿ][A-ZÀ-Þ]/.test(w); };
const cap1 = (w) => w.replace(/[A-Za-zÀ-ÿ]/, (c) => c.toUpperCase());
const low = (w) => (isAcro(w) ? w : w.toLowerCase());
function niceSeg(seg) {
  const words = seg.split(/\s+/).filter(Boolean);
  if (!words.length) return seg;
  // « l'équipe » : l'article et le nom sont séparés pour les règles
  const toks = [];
  words.forEach((w) => { const m = /^([lLdDjJ])(['’])(.+)$/.exec(w); if (m && /^l$/i.test(m[1])) { toks.push({ w: m[1] + "'", glue: true }); toks.push({ w: m[3] }); } else toks.push({ w }); });
  const key = (t) => t.w.toLowerCase().replace(/[’]/g, "'").replace(/^[^a-zà-ÿ']+|[^a-zà-ÿ']+$/g, '');
  const letters = seg.replace(/[^A-Za-zÀ-ÿ]/g, '');
  const caps = letters.length >= 2 && letters === letters.toUpperCase();
  const french = toks.some((t) => FR.has(key(t)));
  if (!french) return caps ? words.map((w) => (isAcro(w) ? w : cap1(w.toLowerCase()))).join(' ') : seg;
  const sentence = toks.some((t, i) => VERB.has(key(t)) && !(i === 0 && DEF.has(key(t))));
  const out = toks.map((t) => t.w);
  const k0 = key(toks[0]);
  let noun = -1;
  if (DEF.has(k0) && !sentence) {
    let i = 1;
    while (i < toks.length && PRENOM.has(key(toks[i]))) i++;
    if (i < toks.length && !FUNC.has(key(toks[i]))) noun = i;
    for (let j = 0; j <= Math.min(noun < 0 ? i - 1 : noun, toks.length - 1); j++) out[j] = isAcro(out[j]) ? out[j] : cap1(out[j].toLowerCase());
  } else out[0] = isAcro(out[0]) ? out[0] : cap1(out[0].toLowerCase());
  const upto = DEF.has(k0) && !sentence ? Math.max(noun, 0) : 0;
  for (let j = upto + 1; j < toks.length; j++) {
    if (DEF.has(k0) && !sentence && noun < 0 && j < (toks.length) && PRENOM.has(key(toks[j])) && j <= upto) continue;
    const k = key(toks[j]), prev = key(toks[j - 1]);
    // tout en capitales : tout passe en minuscules ; sinon on garde les majuscules (noms propres), sauf mots-outils et mot qui suit un déterminant (« du Diable » → « du diable »)
    const coord = j >= 2 && /^(et|ou|ni)$/.test(key(toks[j - 2])); // « Le Roi et l'Oiseau » : deux noms coordonnés gardent chacun leur majuscule
    if (caps || FUNC.has(k) || VERB.has(k) || ((AFTER_DET.has(prev) || toks[j - 1].glue) && !coord)) out[j] = low(out[j]);
  }
  return out.join(' ').replace(/' /g, "'");
}
export function nice(t) {
  const raw = String(t || '').trim();
  if (!raw) return raw;
  return raw.split(/(\s*[:–—]\s+|\s+-\s+)/).map((p, i) => (i % 2 ? p : niceSeg(p))).join('').replace(/\s+:/g, ' :');
}

const img = (p, s) => (p ? `https://image.tmdb.org/t/p/${s}${p}` : null);

export async function enrich(item) {
  const key = tmdbKey.get();
  if (!key || item.type === 'live') return null;
  const { title, year } = cleanTitle(item.name);
  if (!title) return null;
  const tid = +item.tid || 0; // numéro TMDB donné par le serveur : la bonne fiche, même pour un titre ambigu
  const ck = tid ? `${item.type}:#${tid}` : `${item.type}:${title}:${year}`;
  await ready;
  const e = recall(ck);
  if (e && (e.none || !old(e))) return e.none ? null : e;
  if (inflight.has(ck)) return e || inflight.get(ck);
  const p = lookup(item, title, year, ck, tid);
  const clear = () => inflight.delete(ck);
  p.then(clear, clear);
  inflight.set(ck, p);
  return e || p; // fiche de plus de 30 jours : montrée tout de suite, rafraîchie derrière
}

const same = (a, b) => !!a && a.toLowerCase().replace(/[^a-z0-9à-ÿ]/g, '') === String(b || '').toLowerCase().replace(/[^a-z0-9à-ÿ]/g, '');
async function lookup(item, title, year, ck, tid) {
  const key = tmdbKey.get();
  await slot();
  try {
    const kind = item.type === 'movie' ? 'movie' : 'tv';
    const yp = year ? `&${kind === 'movie' ? 'year' : 'first_air_date_year'}=${year}` : '';
    let m = null;
    if (tid) {
      const d = await fetch(`https://api.themoviedb.org/3/${kind}/${tid}?api_key=${encodeURIComponent(key)}&language=fr-FR`);
      if (!d.ok && d.status !== 404) throw new Error('tmdb ' + d.status); // refus passager : rien n'est retenu
      const x = d.ok ? await d.json() : null;
      // Le serveur se trompe parfois de numéro : si l'année et le titre diffèrent tous les deux, on cherche par le titre.
      const y = x && +String(x.release_date || x.first_air_date || '').slice(0, 4);
      if (x && x.id && (!year || !y || Math.abs(y - +year) <= 1 || same(x.title || x.name, title) || same(x.original_title || x.original_name, title))) m = x;
    }
    if (!m) {
      const r = await fetch(`https://api.themoviedb.org/3/search/${kind}?api_key=${encodeURIComponent(key)}&language=fr-FR&query=${encodeURIComponent(title)}${yp}`);
      if (!r.ok) throw new Error('tmdb ' + r.status);
      const j = await r.json();
      m = (j.results || [])[0];
    }
    const out = m ? { id: m.id, kind, lang: m.original_language, poster: img(m.poster_path, 'w342'), backdrop: img(m.backdrop_path, 'w1280'), plot: m.overview, rating: m.vote_average, year: (m.release_date || m.first_air_date || '').slice(0, 4), title: m.title || m.name } : null;
    if (out && m.seasons) keepLast(out, m); // fiche complète déjà reçue : pas de seconde demande
    const was = cache.get(ck);
    if (out && was && was.id === out.id && !out.lastAt && was.lastAt) { out.last = was.last; out.lastAt = was.lastAt; if (was.over) out.over = 1; }
    keep(ck, out);
    return out;
  } catch { return null; } finally { free(); }
}

// Année de la dernière saison sortie : ni les épisodes spéciaux (saison 0), ni une saison seulement annoncée.
export function lastSeasonYear(j, today = new Date().toISOString().slice(0, 10)) {
  return ((j && j.seasons) || []).filter((s) => s.season_number > 0 && s.air_date && s.air_date <= today).map((s) => s.air_date.slice(0, 4)).sort().pop() || '';
}
const keepLast = (e, j) => { e.last = lastSeasonYear(j); e.lastAt = Date.now(); if (/^(Ended|Canceled)$/.test(j.status || '')) e.over = 1; };
// « 1997 – 2025 », ou une seule année si la série tient sur une année ou si la fin est inconnue.
export const yearSpan = (a, b) => (a && b && +b > +a ? a + ' – ' + b : a || '');
// Fiche d'une série avec l'année de sa dernière saison (`last`), gardée en mémoire ; redemandée au bout de 30 jours si la série continue.
const lastFly = new Map();
export async function withLast(item) {
  const e = await enrich(item);
  if (!e || !e.id || e.kind !== 'tv' || (e.lastAt && (e.over || Date.now() - e.lastAt < 30 * 864e5))) return e;
  if (!lastFly.has(e.id)) {
    lastFly.set(e.id, (async () => {
      await slot();
      try { const j = await tmdbGet(`tv/${e.id}`, tmdbKey.get(), 'fr-FR'); return j && j.id ? j : null; } catch { return null; } finally { free(); lastFly.delete(e.id); }
    })());
  }
  const j = await lastFly.get(e.id);
  if (j) { keepLast(e, j); save(); }
  return e;
}

// Affiche ou visuel d'un programme en cours (film ou série) d'après son titre dans le guide ; null si rien de fiable.
// Titres à essayer pour un programme du guide : le titre nettoyé (numéro d'épisode, saison, année, « direct »…),
// puis la partie avant « - » ou « : » (ex. « Les Simpson - Le retour » → « Les Simpson »).
function programTitles(title) {
  const t = String(title || '').replace(/\s*[\[(].*?[\])]\s*/g, ' ')
    .replace(/\bS\d{1,2}\s*[ée.]?\s*E\d{1,3}\b/gi, ' ').replace(/(^|\s)(saison|season|épisode|episode|ép\.?|ep\.?)\s*\d+(?=\s|$)/gi, ' ')
    .replace(/^\s*(en\s+)?direct\s*[:\-–]\s*/i, '').replace(/\s+(19|20)\d{2}\s*$/, '')
    .replace(/\s+/g, ' ').trim();
  const out = [t];
  const head = t.split(/\s+[-–—]\s+|\s*:\s+/)[0].trim();
  if (head && head !== t) out.push(head);
  return out.filter((x, i) => x.length >= 3 && out.indexOf(x) === i);
}
export async function programArt(title) {
  const key = tmdbKey.get();
  const cands = programTitles(title);
  if (!cands.length) return null;
  const ck = 'prog3:' + cands[0].toLowerCase();
  await ready;
  const e = recall(ck);
  if (e && !old(e)) return e.none ? null : e;
  if (inflight.has(ck)) return inflight.get(ck);
  const p = (async () => {
    let out = null;
    for (const t of cands) {
      if (out || !key) break;
      await slot();
      try {
        const r = await fetch(`https://api.themoviedb.org/3/search/multi?api_key=${encodeURIComponent(key)}&language=fr-FR&query=${encodeURIComponent(t)}`);
        if (!r.ok) throw new Error('tmdb ' + r.status);
        const j = await r.json();
        const want = tvNorm(t);
        const m = (j.results || []).find((x) => (x.media_type === 'movie' || x.media_type === 'tv') && (x.backdrop_path || x.poster_path)
          && [x.title, x.name, x.original_title, x.original_name].some((n) => n && tvNorm(n) === want));
        if (m) out = { poster: img(m.poster_path, 'w342'), backdrop: img(m.backdrop_path, 'w780') };
      } catch { return null; } finally { free(); }
    }
    // Sans clé TMDB ou sans résultat : TVmaze (gratuit, sans clé), seulement si le titre correspond exactement.
    for (const t of cands) {
      if (out) break;
      const v = await tvmazeShow(t).catch(() => null);
      if (v && v.image) out = { poster: v.image.medium || v.image.original, backdrop: null };
    }
    keep(ck, out);
    return out;
  })();
  const clear = () => inflight.delete(ck);
  p.then(clear, clear);
  inflight.set(ck, p);
  return p;
}

// ---------- TVmaze (https://www.tvmaze.com/api, données CC BY-SA) : séries, épisodes et leurs images, sans clé ----------
// TVmaze limite à ~20 appels / 10 s : on les espace.
let tvChain = Promise.resolve();
const tvGet = (path) => {
  const job = tvChain.then(async () => {
    const r = await fetch('https://api.tvmaze.com' + path);
    if (!r.ok) throw new Error('tvmaze ' + r.status);
    return r.json();
  });
  tvChain = job.then(() => new Promise((ok) => setTimeout(ok, 550)), () => new Promise((ok) => setTimeout(ok, 550)));
  return job;
};
const tvNorm = (x) => String(x || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
const tvShows = new Map();
// Série TVmaze correspondant à un titre, ou null. Vérifié avec les vraies données de TVmaze :
// - plusieurs séries peuvent porter le même nom (« Capital » : une persane, une anglaise, une française) → on préfère la française,
//   puis l'anglaise (séries doublées) et on écarte les autres langues ;
// - un titre traduit (« La Petite Maison dans la prairie ») n'est connu que comme titre alternatif : on le vérifie sur la première réponse.
export function tvmazeShow(title) {
  const k = tvNorm(title);
  if (tvShows.has(k)) return tvShows.get(k);
  const p = (async () => {
    try {
      const want = tvNorm(title);
      const list = (await tvGet('/search/shows?q=' + encodeURIComponent(title))) || [];
      const same = list.map((x) => x.show).filter((x) => x && tvNorm(x.name) === want);
      let show = same.find((x) => x.language === 'French') || same.find((x) => x.language === 'English') || null;
      if (!show && !same.length && list[0] && list[0].score >= 0.5) {
        const aka = await tvGet('/shows/' + list[0].show.id + '/akas').catch(() => []);
        if ((aka || []).some((a) => tvNorm(a.name) === want)) show = list[0].show;
      }
      if (!show) return null;
      return show;
    } catch { tvShows.delete(k); return null; } // échec réseau : pas de mémorisation, nouvel essai au prochain appel
  })();
  tvShows.set(k, p);
  return p;
}

// Vignettes des épisodes d'une saison : TMDB (images « still »), sinon TVmaze. Renvoie { numéro d'épisode : url } (peut être vide).
const stillMem = new Map();
// Mémoire vive : les plus anciennes réponses sortent (elles restent sur l'appareil).
const bound = (m, n) => { if (m.size >= n) m.delete(m.keys().next().value); return m; };
const noTags = (t) => String(t || '').replace(/<[^>]*>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#0?39;|&rsquo;/g, '’').replace(/\s+/g, ' ').trim();
// Résumés des épisodes d'une saison : français d'abord, anglais pour ceux qui manquent (TMDB), sinon TVmaze. { numéro : texte }
export function episodePlots(item, season) { return seasonData(item, season).then((d) => d.plots); }
export function episodeStills(item, season) { return seasonData(item, season).then((d) => d.stills); }
function seasonData(item, season) {
  const mk = item.type + item.id + ':' + season;
  if (stillMem.has(mk)) return stillMem.get(mk);
  let partial = false; // une source n'a pas répondu : montré, mais pas gardé
  const ask = async () => {
    const stills = {}, plots = {};
    const key = tmdbKey.get();
    const { title } = cleanTitle(item.name);
    if (key) {
      try {
        const e = item.tmdb && item.tmdb.id ? item.tmdb : await enrich(item);
        if (e && e.id && e.kind === 'tv') {
          await slot();
          try {
            const j = await tmdbGet(`tv/${e.id}/season/${season}`, key, 'fr-FR');
            (j.episodes || []).forEach((x) => { if (x.still_path) stills[x.episode_number] = img(x.still_path, 'w300'); if (x.overview) plots[x.episode_number] = x.overview; });
            if ((j.episodes || []).some((x) => !x.overview)) {
              const v = await tmdbGet(`tv/${e.id}/season/${season}`, key, 'en-US').catch(() => null);
              ((v && v.episodes) || []).forEach((x) => { if (x.overview && !plots[x.episode_number]) plots[x.episode_number] = x.overview; if (x.still_path && !stills[x.episode_number]) stills[x.episode_number] = img(x.still_path, 'w300'); });
            }
          } finally { free(); }
        }
      } catch (e) { if (e.status !== 404) partial = true; /* repli sur TVmaze */ }
    }
    if ((!Object.keys(stills).length || !Object.keys(plots).length) && title) {
      // Une saison à la fois (une série comme « Plus belle la vie » compte des milliers d'épisodes).
      try {
        const v = await tvmazeShow(title);
        if (v) {
          const seasons = await tvGet('/shows/' + v.id + '/seasons').catch(() => []);
          const sn = (seasons || []).find((x) => String(x.number) === String(season));
          const eps = sn ? await tvGet('/seasons/' + sn.id + '/episodes').catch(() => []) : [];
          (eps || []).forEach((x) => {
            if (x.number == null) return;
            if (x.image && !stills[x.number]) stills[x.number] = x.image.original || x.image.medium;
            if (x.summary && !plots[x.number]) plots[x.number] = noTags(x.summary);
          });
        }
      } catch { /* pas de repli */ }
    }
    return { stills, plots };
  };
  // Un jour : les images des nouveaux épisodes arrivent vite.
  const { title: t0, year: y0 } = cleanTitle(item.name);
  const p = kept(`t:s:${item.tid || t0 + ':' + (y0 || '')}:${season}`, 864e5, ask, (o) => !partial && (Object.keys(o.stills).length > 0 || Object.keys(o.plots).length > 0));
  bound(stillMem, 60).set(mk, p);
  p.then((o) => { if (!Object.keys(o.stills).length && !Object.keys(o.plots).length) setTimeout(() => stillMem.delete(mk), 60000); }, () => stillMem.delete(mk)); // vide : on redemande dans la minute
  return p;
}

// Autres titres d'une recherche (français, anglais, original) pour retrouver un film quelle que soit la langue.
export async function altTitles(query, signal) {
  const key = tmdbKey.get();
  if (!key) return [];
  const ask = async (lang) => {
    try {
      const r = await fetch(`https://api.themoviedb.org/3/search/multi?api_key=${encodeURIComponent(key)}&language=${lang}&query=${encodeURIComponent(query)}`, { signal });
      return ((await r.json()).results || []).slice(0, 5);
    } catch { return []; }
  };
  const found = await Promise.all([ask('fr-FR'), ask('en-US')]);
  const titles = [];
  found.forEach((list) => list.forEach((m) => {
    if (m.media_type !== 'movie' && m.media_type !== 'tv') return;
    [m.title || m.name, m.original_title || m.original_name].forEach((t) => {
      if (t && titles.indexOf(`${m.media_type}:${t}`) < 0) titles.push(`${m.media_type}:${t}`);
    });
  }));
  return titles.map((t) => ({ type: t.startsWith('movie:') ? 'movie' : 'series', title: t.slice(t.indexOf(':') + 1) }));
}

// Recherche d'une personne (acteur, réalisateur) : les plus connues d'abord, avec photo.
export async function searchPeople(query, signal) {
  const key = tmdbKey.get();
  if (!key) return [];
  try {
    const r = await fetch(`https://api.themoviedb.org/3/search/person?api_key=${encodeURIComponent(key)}&language=fr-FR&query=${encodeURIComponent(query)}`, { signal });
    return ((await r.json()).results || [])
      .filter((x) => x.profile_path && (x.known_for_department === 'Acting' || x.known_for_department === 'Directing'))
      .sort((a, b) => (b.popularity || 0) - (a.popularity || 0)).slice(0, 8)
      .map((x) => ({ id: x.id, name: x.name, photo: img(x.profile_path, 'w185'), job: x.known_for_department === 'Directing' ? 'Réalisation' : 'Acteur' }));
  } catch { return []; }
}

// Fiche détaillée : distribution (avec photos), réalisation, titres proches. Gardée en mémoire pour la session.
const detailMem = new Map();
const tmdbGet = async (path, key, lang) => {
  const r = await fetch(`https://api.themoviedb.org/3/${path}${path.includes('?') ? '&' : '?'}api_key=${encodeURIComponent(key)}${lang ? '&language=' + lang : ''}`);
  if (!r.ok) throw Object.assign(new Error('tmdb ' + r.status), { status: r.status }); // un refus n'est jamais pris pour une fiche vide
  return r.json();
};
// Fiche d'un(e) acteur(trice) : biographie et filmographie (films et séries, du plus populaire au moins populaire ; voir aussi `byDate`). Émissions et journaux télévisés écartés.
const personMem = new Map();
export function person(id) {
  const key = tmdbKey.get();
  if (!key || !id) return Promise.resolve(null);
  if (personMem.has(id)) return personMem.get(id);
  const p = kept('t:p:' + id, 14 * 864e5, async () => {
    await slot();
    try {
      const j = await tmdbGet(`person/${encodeURIComponent(id)}?append_to_response=combined_credits`, key, 'fr-FR');
      if (!j || !j.id) return null;
      const seen = new Set();
      const crew = ((j.combined_credits && j.combined_credits.crew) || []).filter((c) => c.job === 'Director').map((c) => ({ ...c, character: 'Réalisation' }));
      const cast = (j.combined_credits && j.combined_credits.cast) || [], made = new Set(crew.map((c) => c.media_type + c.id));
      // Un titre joué et réalisé par la même personne garde les deux mentions ; le métier principal passe en premier.
      cast.forEach((c) => { if (made.has(c.media_type + c.id)) c.character = [c.character, 'Réalisation'].filter(Boolean).join(' · '); });
      const credits = (j.known_for_department === 'Directing' ? crew.concat(cast) : cast.concat(crew))
        .filter((c) => (c.media_type === 'movie' || c.media_type === 'tv') && !(c.genre_ids || []).some((g) => g === 10767 || g === 10763))
        .filter((c) => { const k = c.media_type + c.id; if (seen.has(k)) return false; seen.add(k); return true; })
        .map((c) => ({
          kind: c.media_type === 'movie' ? 'movie' : 'tv', id: c.id, title: c.title || c.name || '', original: c.original_title || c.original_name || '',
          date: String(c.release_date || c.first_air_date || ''), year: String(c.release_date || c.first_air_date || '').slice(0, 4), role: String(c.character || '').replace(/\s*\(.*?\)\s*/g, ' ').trim(), pop: c.popularity || 0,
        }))
        .filter((c) => c.title)
        .sort((a, b) => b.pop - a.pop);
      return { id: j.id, name: j.name, photo: img(j.profile_path, 'w342'), bio: String(j.biography || '').trim(), born: j.birthday || '', died: j.deathday || '', gender: j.gender || 0, job: j.known_for_department || '', credits };
    } catch { return null; } finally { free(); }
  });
  bound(personMem, 30).set(id, p);
  p.then((v) => { if (!v) personMem.delete(id); });
  return p;
}
// Filmographie, du plus récent au plus ancien ; un titre sans date connue passe à la fin.
export const byDate = (list) => list.slice().sort((a, b) => (b.date || '').localeCompare(a.date || ''));
// Titres d'un studio (voir src/brands.js), les plus populaires d'abord (1 000 au plus par liste), avec son nom. null si une réponse manque : on ne garde
// jamais une liste incomplète. `since` (AAAA-MM-JJ) : seulement les films sortis depuis, sur la plateforme `world` en France.
export async function studioTitles(kind, b, since) {
  const key = tmdbKey.get();
  if (!key) return null;
  const q = ask(kind, b), who = await studioAsk(q.who, key);
  if (!who || !who.id) return null;
  const list = [];
  for (const w of since ? [onProv(b.world) + '&primary_release_date.gte=' + since] : q.lists) {
    for (let n = 1, of = 1; n <= of; n++) {
      const j = await studioAsk(`discover/${kind}?${w}&sort_by=popularity.desc&page=${n}`, key);
      if (!j || !j.results) return null;
      of = Math.min(since ? 10 : 50, j.total_pages || 1);
      j.results.forEach((x) => list.push({ kind, id: x.id, pop: x.popularity || 0, title: x.title || x.name || '', original: x.original_title || x.original_name || '', year: String(x.release_date || x.first_air_date || '').slice(0, 4) }));
    }
  }
  return { name: who.name || '', list: list.sort((x, y) => y.pop - x.pop) };
}
const studioAsk = async (path, key) => { await slot(); try { return await tmdbGet(path, key, 'fr-FR'); } finally { free(); } };
export const isMadeBy = async (id, prov) => madeBy(await studioAsk(madeQuery(id), tmdbKey.get()), prov);
// Les films d'une saga (collection TMDB), dans l'ordre de sortie.
const collMem = new Map();
export function collection(id) {
  const key = tmdbKey.get();
  if (!key || !id) return Promise.resolve([]);
  if (collMem.has(id)) return collMem.get(id);
  const p = kept('t:c:' + id, 14 * 864e5, async () => {
    await slot();
    try {
      const j = await tmdbGet(`collection/${encodeURIComponent(id)}`, key, 'fr-FR');
      return ((j && j.parts) || []).slice().sort((a, b) => String(a.release_date || '9').localeCompare(String(b.release_date || '9')))
        .map((m) => ({ title: m.title || m.name, original: m.original_title || m.original_name, year: String(m.release_date || '').slice(0, 4) }));
    } catch { return null; } finally { free(); }
  });
  bound(collMem, 30).set(id, p);
  p.then((v) => { if (!v) collMem.delete(id); });
  return p;
}
// La bande-annonce à proposer : officielle et en français d'abord, sinon en anglais.
export function bestTrailer(list) {
  const rank = (v) => (v.type === 'Trailer' ? 4 : 0) + (v.iso_639_1 === 'fr' ? 2 : 0) + (v.official ? 1 : 0);
  const ok = list.filter((v) => v.site === 'YouTube' && v.key && (v.type === 'Trailer' || v.type === 'Teaser'));
  return ok.length ? ok.reduce((a, b) => (rank(b) > rank(a) ? b : a)).key : '';
}
// Les plus populaires de la semaine (TMDB), gardés un jour : tout mélangé, films, séries. Chaque entrée : { kind, id, title, original, year }.
// Journaux et talk-shows écartés. Cinq pages par liste : de quoi en retrouver dix dans un petit catalogue.
export async function trending() {
  const old = kv.get('trend', null), key = tmdbKey.get(), ok = old && old.all;
  if (ok && Date.now() - old.at < 864e5) return old;
  const none = { all: [], movie: [], tv: [] };
  if (!key) return none;
  const ask = async (type) => {
    const pages = await Promise.all([1, 2, 3, 4, 5].map((p) => tmdbGet(`trending/${type}/week?page=${p}`, key, 'fr-FR')));
    return [].concat(...pages.map((j) => j.results || []))
      .map((x) => ({ kind: x.media_type || type, id: x.id, genres: x.genre_ids || [], title: x.title || x.name || '', original: x.original_title || x.original_name || '', year: String(x.release_date || x.first_air_date || '').slice(0, 4) }))
      .filter((x) => (x.kind === 'movie' || x.kind === 'tv') && !x.genres.some((g) => g === 10763 || g === 10767))
      .map(({ genres, ...x }) => x);
  };
  try {
    const [all, movie, tv] = await Promise.all(['all', 'movie', 'tv'].map(ask));
    const got = { at: Date.now(), all, movie, tv };
    if (all.length) kv.set('trend', got);
    return got;
  } catch { return ok ? old : none; }
}
export async function details(item) {
  const key = tmdbKey.get();
  if (!key || item.type === 'live') return null;
  let e = item.tmdb && item.tmdb.id ? item.tmdb : await enrich(item);
  const kind = (e && e.kind) || (item.type === 'movie' ? 'movie' : 'tv');
  let id = e && e.id;
  if (!id) {
    // Ancienne entrée du cache sans identifiant : nouvelle recherche.
    const { title, year } = cleanTitle(item.name);
    if (!title) return null;
    try {
      const j = await tmdbGet(`search/${kind}?query=${encodeURIComponent(title)}${year ? '&' + (kind === 'movie' ? 'year' : 'first_air_date_year') + '=' + year : ''}`, key, 'fr-FR');
      id = j.results && j.results[0] && j.results[0].id;
    } catch { return null; }
    if (!id) return null;
  }
  const mk = kind + ':' + id;
  if (detailMem.has(mk)) return detailMem.get(mk);
  // Films : 14 jours. Séries : 3 jours (nouvelles saisons).
  const p = kept('t:d:' + mk, (kind === 'movie' ? 14 : 3) * 864e5, async () => {
    await slot();
    try {
      const j = await tmdbGet(`${kind}/${id}?append_to_response=credits,recommendations,similar,videos&include_video_language=fr,en`, key, 'fr-FR');
      const crew = (j.credits && j.credits.crew) || [];
      const makers = kind === 'movie' ? crew.filter((c) => c.job === 'Director') : j.created_by || [];
      const near = [...((j.recommendations && j.recommendations.results) || []), ...((j.similar && j.similar.results) || [])];
      return {
        id, kind, lang: j.original_language, genres: (j.genres || []).map((g) => g.name),
        runtime: j.runtime || (j.episode_run_time && j.episode_run_time[0]) || 0, rating: j.vote_average,
        year: String(j.release_date || j.first_air_date || '').slice(0, 4), last: kind === 'tv' ? lastSeasonYear(j) : '', plot: j.overview || '',
        poster: img(j.poster_path, 'w500'), backdrop: img(j.backdrop_path, 'w1280'),
        makers: makers.slice(0, 2).map((c) => ({ id: c.id, name: c.name, photo: img(c.profile_path, 'w185') })),
        cast: ((j.credits && j.credits.cast) || []).slice(0, 12).map((c) => ({ id: c.id, name: c.name, role: c.character, photo: img(c.profile_path, 'w185') })),
        collection: j.belongs_to_collection ? { id: j.belongs_to_collection.id, name: j.belongs_to_collection.name } : null,
        trailer: bestTrailer((j.videos && j.videos.results) || []),
        near: near.map((m) => ({ title: m.title || m.name, original: m.original_title || m.original_name, year: String(m.release_date || m.first_air_date || '').slice(0, 4) })),
      };
    } catch { return null; } finally { free(); }
  });
  bound(detailMem, 60).set(mk, p);
  p.then((v) => { if (!v) detailMem.delete(mk); });
  return p;
}

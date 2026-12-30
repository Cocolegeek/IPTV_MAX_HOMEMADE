// Bandeau d’accueil et informations du fournisseur sur un titre.
import { verId } from './library.js';
import * as api from './api.js';
import { enrich, details, nice } from './tmdb.js';
import { idbGet, idbSet } from './cache.js';
import { $, h } from './dom.js';
import { cleanCat } from './channels.js';
import { S } from './state.js';
import { ckey } from './app.js';
import { titleOf2, imgOk, getImage, setPic } from './rows.js';
import { liveNow } from './livetv.js';
import { src, playerOpen } from './playback.js';
import { top, byAdded, open } from './detailui.js';

// Bannière : un film (ou une série) récent bien noté avec son visuel TMDB, au lieu du premier élément venu.
export async function featureHero(t, pane) {
  const list = t === 'series' ? S.cat.series : S.cat.movies;
  const recent = top(list.filter((x) => x.added), 14, byAdded);
  if (!recent.length) return;
  const found = [];
  for (const it of recent) {
    const e = await fullInfo(it);
    if (e && e.backdrop) { it.tmdb = e; it.tmdbPoster = it.tmdbPoster || e.poster; found.push(it); if (found.length >= 4 && found.some((x) => +x.tmdb.rating >= 6.5)) break; }
  }
  if (!found.length) { found.push(recent.filter((x) => x.poster)[0]); if (!found[0]) return; found[0].tmdb = found[0].tmdb || {}; }
  found.sort((a, b) => ((b.tmdb && +b.tmdb.rating) || 0) - ((a.tmdb && +a.tmdb.rating) || 0));
  const pick = found[0];
  pane._feat = pick;
  const hero = $('#hero', pane);
  if (!hero) return;
  // À la une : les meilleurs titres récents, qu'on fait défiler d'un geste du doigt (téléphone).
  hero._list = found.concat(recent.filter((x) => !found.includes(x) && (x.poster || x.backdrop))).slice(0, 6);
  hero._i = 0;
  heroDots(hero);
  // Télévision : la bannière montre déjà l'affiche sélectionnée, elle ne change pas une seconde fois.
  if (hero._fi && document.documentElement.classList.contains('side')) return;
  const live = pane.parentNode; // visible seulement si l'onglet est affiché
  if (live) S.heroItem = pick;
  updateHero(pick, hero);
}
export function loadArt(art, it) {
  if (it.type === 'live' && art.parentNode) { const c = art.parentNode; if (!c._now) { c._now = true; liveNow(c, it); } }
  const src = it.tmdbPoster || it.poster || it.icon;
  // Squelette (reflet) seulement si l'image tarde (> 0,3 s) : une image rapide ne crée aucune animation.
  let over = false;
  const done = () => { over = true; art.classList.remove('ld'); };
  art._ldDone = done;
  if (!(it.type === 'live' && !it.icon)) setTimeout(() => { if (!over && art.isConnected) art.classList.add('ld'); }, 300);
  const fallback = async () => { try { const e = await enrich(it); if (e && e.poster) { it.tmdbPoster = e.poster; getImage(e.poster, (src) => setPic(art, src), done); } else done(); } catch { done(); } };
  if (src) getImage(src, (u) => { if (!art._prog) setPic(art, u); }, fallback); else fallback();
}
export const hash = (s) => { let x = 0; for (let i = 0; i < s.length; i++) x = (x * 31 + s.charCodeAt(i)) | 0; return Math.abs(x); };
// Informations d'un titre : TMDB d'abord, complétées par la fiche du serveur (visuel large, synopsis, note) quand il manque quelque chose.
const piMem = new Map();
function providerInfo(it) {
  const k = it.type + it.id;
  if (piMem.has(k)) return piMem.get(k);
  const p = (async () => {
    // Fiche déjà reçue du serveur dans les 14 derniers jours : aucune requête.
    const ck = 'pi:' + ckey() + ':' + k;
    const old = await idbGet(ck);
    if (old && old.v && Date.now() - old.at < 14 * 864e5) return old.v;
    try {
      const i = it.type === 'series' ? (await api.seriesInfo(S.acct, it.id, true)).info : await api.vodInfo(S.acct, it.id, true);
      if (!i) throw new Error('indisponible'); // pas de mémorisation d'un échec : nouvel essai plus tard
      const bd = [].concat(i.backdrop_path || [])[0];
      const v = { backdrop: /^https?:\/\//i.test(bd || '') ? bd : null, poster: i.movie_image || i.cover, plot: i.plot || i.description, rating: +i.rating || 0, year: String(i.releasedate || i.releaseDate || '').slice(0, 4) };
      idbSet(ck, { v, at: Date.now() });
      return v;
    } catch { piMem.delete(k); return null; }
  })();
  piMem.set(k, p);
  return p;
}
async function fullInfo(it) {
  let e = await enrich(it);
  if (!(e && e.backdrop && e.plot)) {
    const pi = await providerInfo(it);
    if (pi) e = { ...(e || {}), backdrop: (e && e.backdrop) || pi.backdrop, poster: (e && e.poster) || pi.poster, plot: (e && e.plot) || pi.plot, rating: (e && e.rating) || pi.rating, year: (e && e.year) || pi.year };
  }
  return e;
}
export function heroEl() {
  const el = heroEl0();
  bindHeroSwipe(el);
  // Un clic sur le bandeau (image, titre, synopsis) ouvre directement la page du programme ; les boutons et les pastilles gardent leur rôle.
  el.addEventListener('click', (e) => {
    if (e.target.closest && e.target.closest('button,a,input,.catbar,.hero-dots,[data-f]')) return;
    if (el._fi) open(el._fi);
  });
  return el;
}
function heroEl0() {
  return h(`<section class="hero" id="hero"><div class="hero-bgs"></div><div class="hero-fade"></div><div class="hero-pic"></div>
    <div class="hero-txt"><div class="badge" id="hbadge"></div><h1 id="htitle"></h1><div class="meta" id="hmeta"></div><p id="hplot"></p>
    <div class="hero-actions"><button data-f class="btn primary" id="hplay">▶ Regarder</button></div></div><div class="hero-dots"></div></section>`);
}
// ---------- bannière tactile : glisser à gauche / à droite change le titre à la une ----------
function heroDots(hero) {
  const box = $('.hero-dots', hero); if (!box) return;
  const n = (hero._list || []).length;
  box.innerHTML = n > 1 ? Array.from({ length: n }, (_, i) => `<i${i === hero._i ? ' class="on"' : ''}></i>`).join('') : '';
}
function heroGo(hero, d) {
  const list = hero._list; if (!list || list.length < 2) return;
  hero._i = (hero._i + d + list.length) % list.length;
  const it = list[hero._i];
  // Balayage au doigt : l'ancienne image est retirée tout de suite, sinon elle reste visible sous la nouvelle pendant son chargement.
  const box = $('.hero-bgs', hero);
  if (box) { while (box.firstChild) box.removeChild(box.firstChild); box._css = null; }
  S.heroItem = it; updateHero(it, hero); heroDots(hero);
  fullInfo(it).then((e) => { if (e && hero._fi === it) { it.tmdb = e; it.tmdbPoster = it.tmdbPoster || e.poster; updateHero(it, hero); } });
}
const bindHeroSwipe = (hero) => bindSwipe(hero, () => [$('.hero-bgs', hero), $('.hero-fade', hero), $('.hero-txt', hero)], () => hero._list && hero._list.length > 1, (d) => heroGo(hero, d));
/** Le geste commun à toutes les affiches en tête (Accueil, Films, Séries, TV) : `parts` suit le doigt, `can` dit s'il y a une suite, `go(±1)` change le contenu. */
export function bindSwipe(hero, parts, can, go) {
  let x0 = 0, y0 = 0, dx = 0, mode = 0, t0 = 0;
  const move = (v, a, tr) => parts().forEach((e) => { if (!e) return; e.style.transition = tr || 'none'; e.style.transform = v ? 'translateX(' + v + 'px)' : ''; e.style.opacity = a == null ? '' : a; });
  const snap = () => { move(0, 1, 'transform .25s ease-out, opacity .2s'); setTimeout(() => move(0, null), 300); };
  hero.addEventListener('touchstart', (e) => {
    mode = 0;
    if (e.touches.length !== 1 || !can()) return;
    x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; dx = 0; mode = 1; t0 = Date.now();
  }, { passive: true });
  hero.addEventListener('touchmove', (e) => {
    if (!mode) return;
    const t = e.touches[0], dy = t.clientY - y0; dx = t.clientX - x0;
    if (mode === 1) {
      if (Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy) * 1.2) mode = 2;
      else if (Math.abs(dy) > 10) { mode = 0; return; }
    }
    if (mode === 2) move(dx * 0.6, 1 - Math.min(0.5, Math.abs(dx) / 500));
  }, { passive: true });
  hero.addEventListener('touchcancel', () => { if (mode === 2) snap(); mode = 0; }, { passive: true });
  hero.addEventListener('touchend', () => {
    if (mode !== 2) { mode = 0; return; }
    mode = 0;
    if (Math.abs(dx) > 70 || (Date.now() - t0 < 300 && Math.abs(dx) > 30)) {
      const d = dx < 0 ? 1 : -1, w = innerWidth;
      move(-d * w * 0.5, 0, 'transform .16s ease-in, opacity .16s ease-in');
      setTimeout(() => {
        go(d);
        move(d * w * 0.35, 0);
        void hero.offsetWidth;
        move(0, 1, 'transform .34s cubic-bezier(.16,1,.3,1), opacity .26s ease-out');
        setTimeout(() => move(0, null), 420);
      }, 160);
    } else snap();
  }, { passive: true });
}
// Préchargement de la fiche : quand on s'attarde sur un titre (~0,7 s), sa fiche TMDB et sa liste d'épisodes sont demandées d'avance.
// Les appels au serveur IPTV passent par la file discrète (un à la fois, espacés, suspendus en cas d'erreur) ; au clic, on n'utilise
// que ce qui est déjà arrivé, sans jamais attendre un préchargement en cours.
const infoMem = new Map();
const infoKey = (it) => it.type + verId(it);
export function infoReady(it) { const h = infoMem.get(infoKey(it)); return h && h.v && Date.now() - h.at < 180000 && (it.type !== 'series' || Object.keys(h.v.seasons || {}).length) ? h.v : null; } // une liste vide n'est jamais gardée
export function warmInfo(it) {
  if (!it || it.type === 'live') return;
  details(it).catch(() => {});
  const k = infoKey(it), old = infoMem.get(k);
  if (old && (old.busy || Date.now() - old.at < 180000)) return;
  const rec = { busy: true, at: Date.now(), v: null };
  infoMem.set(k, rec);
  (it.type === 'series' ? api.seriesInfo(S.acct, verId(it), true) : api.vodInfo(S.acct, it.id, true))
    .then((v) => { rec.v = v || null; rec.at = Date.now(); }).catch(() => {}).then(() => { rec.busy = false; if (!rec.v) infoMem.delete(k); });
  if (infoMem.size > 40) infoMem.delete(infoMem.keys().next().value);
}
export function hover(c, it) {
  clearTimeout(S.heroT); clearTimeout(S.warmT);
  S.warmT = setTimeout(() => { if (S.heroItem === it && !$('.modal') && !playerOpen()) warmInfo(it); }, 300);
  S.heroT = setTimeout(async () => {
    S.heroItem = it;
    // Bannière sortie de l'écran (rangées du bas) : rien à redessiner. Elle est remise à jour en remontant.
    const he = $('#hero'), mm = $('#main');
    if (he && mm && mm.scrollTop >= he.offsetHeight - 60) return;
    updateHero(it);
    const e = await fullInfo(it);
    // L'affiche de la carte ne change pas au survol : seule la bannière se met à jour.
    if (e && S.heroItem === it) { it.tmdbPoster = it.tmdbPoster || e.poster; it.tmdb = e; updateHero(it); }
  }, 250);
}
// Nouveau fond de bannière en fondu par-dessus l'ancien, puis l'ancien est retiré.
function setHeroBg(hero, css) {
  const box = $('.hero-bgs', hero);
  if (!box || box._css === css) return;
  box._css = css;
  const d = document.createElement('div');
  d.className = 'hero-bg';
  d.style.backgroundImage = css;
  box.appendChild(d);
  requestAnimationFrame(() => requestAnimationFrame(() => d.classList.add('img')));
  setTimeout(() => { while (box.firstChild && box.firstChild !== d) box.removeChild(box.firstChild); }, 700);
}
// Voile d'ambiance (téléphone) : couleur dominante de l'affiche, assombrie, qui teinte le haut de l'écran.
export function tint(src) {
  const el = $('.amb'); if (!el) return;
  if (!src) { el.style.removeProperty('--amb'); return; } // rien à refléter : teinte par défaut
  const small = String(src).replace(/\/t\/p\/(w\d+|original)\//, '/t/p/w92/');
  const im = new Image();
  im.crossOrigin = 'anonymous';
  im.onload = () => {
    try {
      const c = document.createElement('canvas'); c.width = c.height = 12;
      const g = c.getContext('2d'); g.drawImage(im, 0, 0, 12, 12);
      const d = g.getImageData(0, 0, 12, 12).data;
      let r = 0, gr = 0, b = 0, w = 0;
      for (let i = 0; i < d.length; i += 4) {
        const wt = 0.15 + (Math.max(d[i], d[i + 1], d[i + 2]) - Math.min(d[i], d[i + 1], d[i + 2])) / 255;
        r += d[i] * wt; gr += d[i + 1] * wt; b += d[i + 2] * wt; w += wt;
      }
      r /= w; gr /= w; b /= w;
      const k = Math.min(1, 0.42 * 255 / Math.max(r, gr, b, 1));
      el.style.setProperty('--amb', `rgb(${Math.round(r * k)},${Math.round(gr * k)},${Math.round(b * k)})`);
    } catch (e) { /* image protégée : on garde la teinte par défaut */ }
  };
  im.src = small;
}
export function updateHero(it, root) {
  const hero = root || $('#hero'); if (!hero || !it) return;
  $('#hplay', hero).onclick = () => open(it);
  // Changement de titre à la une : le texte réapparaît en fondu au lieu de changer d'un coup.
  const tx = $('.hero-txt', hero), again = hero._fi === it;
  if (tx && hero._fi && !again) { tx.classList.remove('swap', 'soft'); void tx.offsetWidth; tx.classList.add('swap'); }
  hero._fi = it;
  const e = it.tmdb || {};
  // Visuel en haute définition (TMDB « original ») sauf en mode économie.
  const big = Math.max(innerWidth, innerHeight) * (window.devicePixelRatio || 1) > 2000; // au-dessous, « original » (4K) n'apporte rien et coûte cher à décoder
  const hd = (u) => (u && big && !S.st.lowPower ? u.replace('/t/p/w1280', '/t/p/original') : u);
  const bg = hd(e.backdrop) || it.backdrop;
  $('.hero-bgs', hero).classList.remove('soft');
  const pic = $('.hero-pic', hero);
  if (pic) pic.classList.remove('on');
  const phone = window.matchMedia && matchMedia('(max-width:640px)').matches, poster0 = it.tmdbPoster || e.poster || it.poster;
  if (phone && (poster0 || bg)) {
    // Carte portrait : l'affiche en haute définition, à défaut le visuel large.
    const url0 = poster0 ? (S.st.lowPower ? poster0 : poster0.replace(/\/t\/p\/w(342|500)/, '/t/p/w780')) : bg;
    getImage(url0, (src) => { if (hero._fi === it) { setHeroBg(hero, `url("${src.replace(/"/g, '%22')}")`); tint(src); } }, null, true);
  }
  else if (bg) {
    const show = (src) => { if (hero._fi === it) setHeroBg(hero, `url("${src.replace(/"/g, '%22')}")`); };
    // Chargement progressif : la version légère s'affiche tout de suite, la haute définition la remplace en fondu dès qu'elle est prête.
    const lite = bg !== e.backdrop && e.backdrop && !imgOk.has(bg) ? e.backdrop : null;
    if (lite) { let hd = false; getImage(lite, (u) => { if (!hd) show(u); }, null, true); getImage(bg, (u) => { hd = true; show(u); }); }
    else getImage(bg, show, null, true);
  }
  else if (it.tmdbPoster || e.poster || it.poster) {
    // Pas de visuel large : affiche nette à droite, sur un fond flou de la même affiche.
    $('.hero-bgs', hero).classList.add('soft');
    getImage(it.tmdbPoster || e.poster || it.poster, (src) => {
      if (hero._fi !== it) return;
      const u = `url("${src.replace(/"/g, '%22')}")`;
      setHeroBg(hero, u);
      if (pic) { pic.style.backgroundImage = u; pic.classList.add('on'); }
    }, null, true);
  }
  else { const hue = it.hue != null ? it.hue : hash(it.name) % 360; setHeroBg(hero, `radial-gradient(120% 120% at 70% 20%, hsl(${hue}, 50%, 30%), hsl(${hue}, 40%, 8%))`); }
  // Texte : la place du synopsis (3 lignes) et de la ligne d'infos est réservée, et un long titre est réduit pour tenir sur deux lignes ;
  // le bloc est ancré en bas, donc infos, synopsis et boutons ne bougent pas d'un titre à l'autre.
  const title = e.title ? (it.type === 'live' ? e.title : nice(e.title)) : titleOf2(it);
  const r = +(e.rating || it.rating) || 0;
  const meta = [e.year, r > 0 && r < 10 ? '★ ' + r.toFixed(1) : '', cleanCat(it.catName)].filter(Boolean).join('  ·  ');
  const plot = e.plot || it.plot || '';
  const was = hero._txt;
  if (was && was.title === title && was.meta === meta && was.plot === plot) return;
  hero._txt = { title, meta, plot };
  $('#hbadge', hero).textContent = it.type === 'movie' ? 'FILM' : it.type === 'series' ? 'SÉRIE' : 'DIRECT';
  const h1 = $('#htitle', hero);
  h1.textContent = title;
  h1.className = title.length > 56 ? 't3' : title.length > 36 ? 't2' : '';
  $('#hmeta', hero).textContent = meta;
  $('#hplot', hero).textContent = plot;
  // Même titre complété après coup (TMDB) : le texte se fond doucement au lieu de changer d'un coup.
  if (tx && again) { tx.classList.remove('swap', 'soft'); void tx.offsetWidth; tx.classList.add('soft'); }
}

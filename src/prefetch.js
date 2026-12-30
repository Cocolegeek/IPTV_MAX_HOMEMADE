// Préchargement de fond : programmes des chaînes, matchs, écussons, guide du sport, fiches et vignettes, pour que les pages s'ouvrent déjà remplies.
// Il passe toujours après l'utilisateur : rien pendant une lecture, appli en arrière-plan, ou tant qu'on navigue ; une petite chose à la fois.
import { S } from './state.js';
import { enrich, programArt } from './tmdb.js';
import { epgNow, liveCand, liveGroups } from './livetv.js';
import { likes } from './library.js';
import { failing } from './epg.js';
import { buildRows, pinRows, fresh, preImage, imgQ, imgOk, imgBad } from './rows.js';
import { loadRuns, matches } from './sportdata.js';
import { loadTv } from './tvguide.js';
import { crestUrls } from './tvpage.js';
import { playerOpen } from './playback.js';
import { episodeThumbs, seriesToWarm } from './episodes.js';

let run = 0, lastInput = 0;
['keydown', 'pointerdown', 'wheel', 'touchstart', 'touchmove'].forEach((e) => addEventListener(e, () => (lastInput = Date.now()), { capture: true, passive: true }));
const wait = (ms) => new Promise((ok) => setTimeout(ok, ms));
// Fiche ou fenêtre ouverte : le fond s'arrête (la fiche a tout le réseau pour elle) et reprend à la fermeture.
const playing = () => S.playing || playerOpen() || document.hidden || !!document.querySelector('.modal');
const slow = () => S.st.lowPower;
// Données mobiles ou économiseur de données : bien moins de vignettes d'avance.
const metered = () => { const c = navigator.connection; return !!c && (c.saveData || c.type === 'cellular'); };

/** Appelé à chaque démarrage (ou changement de compte) ; le passage précédent s'arrête. */
export function prefetch() {
  const me = ++run, acct = S.acct;
  const alive = () => me === run && S.acct === acct && !!S.cat;
  // Attendre un moment calme ; faux si le passage est périmé.
  const calm = async (quiet) => { while (alive() && (playing() || Date.now() - lastInput < quiet)) await wait(1000); return alive(); };
  const images = imageQueue(calm);

  // Programmes des chaînes (mes chaînes, récentes, nationales, puis le reste), avec l'image du programme pour les premières.
  const programmes = async () => {
    const seen = new Set(), list = [];
    const add = (x) => { if (x && x.type === 'live' && !seen.has(x.id)) { seen.add(x.id); list.push(x); } };
    Object.values(likes()).forEach((p) => p.item && add(fresh(p.item)));
    liveCand(30).forEach(add); // lecture avant tout : peu d'appels au fournisseur (30 chaînes, plus les favorites)
    for (let i = 0; i < list.length && !failing(); i++) {
      if (!(await calm(1200))) return;
      const t0 = Date.now(), v = await epgNow(list[i]);
      if (v && i < (slow() ? 40 : 120)) programArt(v.title).then((p) => p && images(p.backdrop || p.poster), () => {});
      if (Date.now() - t0 > 20) await wait(250); // un vrai appel au serveur : on souffle
    }
  };

  // Matchs des cinq prochains jours, leurs écussons, et le guide des chaînes de sport.
  const sport = async () => {
    if (!S.cat.live.length || !liveGroups().some((g) => g.name === 'Sport') || !(await calm(1500))) return;
    try {
      loadTv(); loadRuns();
      const l = await matches('', 5);
      l.filter((m) => m.state !== 'post').slice(0, slow() ? 30 : 80).forEach((m) => crestUrls(m).forEach((u) => images(u)));
    } catch { /* prochain passage */ }
    // Guide complet des chaînes de sport : plus lancé d'avance (centaines d'appels au fournisseur) ; il se fait à l'ouverture de l'onglet Sport.
  };

  // Affiches des rangées de chaque onglet (et fiches TMDB des premières), bien au-delà de ce qui est à l'écran.
  const posters = async () => {
    const rows = slow() ? 5 : 10, per = slow() ? 12 : 24;
    const cols = [];
    for (const t of ['home', 'movies', 'series', 'live']) {
      if (!(await calm(1500))) return;
      cols.push([].concat(...pinRows(t).concat(buildRows(t)).slice(0, rows).map((r) => r.items.slice(0, per).map((it, i) => ({ it, i })))));
      await wait(50);
    }
    const seen = new Set();
    // À tour de rôle entre les onglets : chacun a vite ses premières vignettes.
    for (let k = 0; k < Math.max(...cols.map((c) => c.length)); k++) for (const c of cols) {
      const x = c[k]; if (!x || seen.has(x.it)) continue; seen.add(x.it);
      const it = x.it, src = it.tmdbPoster || it.poster || it.icon;
      images(src);
      if (it.type !== 'live' && (x.i < 8 || !src)) {
        if (!(await calm(1500))) return;
        const e = await enrich(it).catch(() => null);
        if (e) { if (!src) images(e.poster); }
      }
    }
  };

  // Épisodes des séries en cours et favorites : liste et vignettes, avant les affiches.
  const episodes = async () => {
    for (const it of seriesToWarm(3)) {
      if (!(await calm(1200))) return;
      try { (await episodeThumbs(it)).forEach((u) => images(u, true)); } catch { /* serveur occupé : au prochain passage */ }
    }
  };

  wait(2000).then(() => alive() && episodes());
  wait(5000).then(() => alive() && sport());
  wait(7000).then(() => alive() && posters());
  wait(8000).then(() => alive() && programmes());
  // Ensuite, de temps en temps : programmes finis remplacés, matchs rafraîchis.
  const again = async () => {
    await wait(15 * 60e3);
    if (!alive()) return;
    await sport(); await programmes();
    again();
  };
  again();
}

// File discrète : deux images à la fois (une sur les appareils lents), seulement quand aucune image attendue à l'écran n'est en route.
function imageQueue(calm) {
  const q = [], seen = new Set(), bad = new Map(), max = metered() ? 60 : slow() ? 120 : 300;
  const host = (u) => String(u).split('/')[2] || '';
  let workers = 0;
  const work = async () => {
    while (q.length && (await calm(700))) {
      if (imgQ.length || S.imgActive > 1) { await wait(400); continue; }
      const u = q.shift();
      // Un serveur d'images qui échoue douze fois de suite est laissé tranquille.
      const h = host(u);
      if (!imgOk.has(u) && !imgBad.has(u) && (bad.get(h) || 0) < 12) await new Promise((ok) => preImage(u, (good) => { bad.set(h, good ? 0 : (bad.get(h) || 0) + 1); ok(); }));
    }
    workers--;
  };
  return (u, first) => {
    if (!u || seen.size >= max || seen.has(u)) return;
    seen.add(u); if (first) q.unshift(u); else q.push(u);
    while (workers < (slow() ? 1 : 2)) { workers++; work(); }
  };
}

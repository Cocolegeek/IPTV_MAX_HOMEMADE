// Onglet TV sur téléphone : recherche de chaînes, dédiée (la page Recherche reste celle des films et séries).
// Le champ est en haut de la page TV ; dès qu'on tape, les rangées laissent la place à une liste de chaînes (logo, nom, programme en cours),
// puis, dessous, les chaînes dont le programme en cours porte ce nom (match, émission…).
import { norm, distance } from './search.js';
import { isTv } from './native.js';
import { cleanCat, chName, capLive, isHome } from './channels.js';
import { S } from './state.js';
import { $, h, esc } from './dom.js';
import { cardEl, wireCards } from './rows.js';
import { liveFlat, progSearch } from './livetv.js';

const MAX = 80;
// Mots à comparer pour une chaîne : nom propre (sans pays ni qualité) et catégorie du serveur, gardés sur la chaîne.
const keyOf = (x) => x._lk || (x._lk = { n: norm(capLive(x, '') + ' ' + chName(x)), c: norm(cleanCat(x.catName)) });
const rankMap = () => (S.lrk && S.lrk.cat === S.cat ? S.lrk.m : (S.lrk = { cat: S.cat, m: new Map(liveFlat().map((x, i) => [x, i])) }).m);
// Chaînes dont le nom (ou la catégorie) contient tous les mots tapés : nom commençant par la saisie d'abord, puis mot commençant par elle, puis le reste.
export function findChannels(q) {
  const t = norm(q).split(' ').filter(Boolean);
  if (!t.length) return [];
  const whole = t.join(' '), rk = rankMap();
  const run = (typo) => {
    const hits = [];
    S.cat.live.forEach((x) => {
      const k = keyOf(x), words = k.n.split(' ');
      // Un numéro se compare en entier (« bein 1 » ne ramène pas « Max 10 ») ; un mot long tolère une faute au second passage.
      const has = (w) => (/^\d+$/.test(w) ? words.indexOf(w) >= 0 : k.n.indexOf(w) >= 0 || (typo && w.length >= 4 && words.some((y) => y[0] === w[0] && distance(w, y, 1) <= 1)));
      let s = 9;
      if (t.every(has)) {
        const padded = ' ' + k.n;
        s = k.n === whole ? 0 : k.n.indexOf(whole) === 0 ? 1 : t.every((w) => padded.indexOf(' ' + w) >= 0) ? 2 : 3;
        // « bein 1 » → beIN SPORTS 1 : le nom finit par le dernier mot tapé.
        if (s > 0 && t.length > 1 && words[words.length - 1] === t[t.length - 1]) s = 0.5 + Math.min(words.length, 40) / 100;
      } else if (t.every((w) => k.c.indexOf(w) >= 0)) s = 4;
      if (s < 9) hits.push({ x, s, h: isHome(x) ? 0 : 1, r: rk.get(x) == null ? 1e9 : rk.get(x) });
    });
    return hits;
  };
  let hits = run(false); if (!hits.length) hits = run(true);
  hits.sort((a, b) => a.s - b.s || a.h - b.h || a.r - b.r);
  return hits.map((e) => e.x);
}
const textCol = (c) => { const t = document.createElement('div'); t.className = 'stxt'; const cap = c.querySelector('.cap'); if (cap) t.appendChild(cap); c.appendChild(t); c._txt = t; };

// Ajoute à la page TV (pane) la barre de recherche, avant les puces ; `host` = les rangées, `opts.pick` ouvre le choix de catégorie.
export function liveSearchBar(pane, host, opts) {
  const bar = h(`<div class="catbar solo lsbar"><div class="lsfield"><input data-f type="search" placeholder="Rechercher une chaîne" aria-label="Rechercher une chaîne" autocapitalize="off" autocorrect="off" spellcheck="false" autocomplete="off"></div></div>`);
  const res = h(`<div class="search lsearch"><h3 class="s-sub lsh-ch"></h3><div class="grid ls-ch"></div><h3 class="s-sub lsh-pr"></h3><div class="grid ls-pr"></div><p class="meta lsinfo"></p></div>`);
  const input = $('input', bar), gCh = $('.ls-ch', res), gPr = $('.ls-pr', res), hCh = $('.lsh-ch', res), hPr = $('.lsh-pr', res), info = $('.lsinfo', res);
  wireCards(gCh); wireCards(gPr);
  let wait = 0, q = '', shownCh = [], shownPr = [], names = [];
  const alive = (x) => x === q && res.isConnected;
  const ps = progSearch(alive, () => draw(names, true));
  const fill = (grid, list, old) => {
    if (list.length === old.length && list.every((it, i) => it === old[i])) return old; // rien à redessiner : le défilement et la sélection restent en place
    grid.innerHTML = '';
    const f = document.createDocumentFragment();
    list.forEach((it) => { const c = cardEl(it, !matchMedia('(max-width:640px)').matches); c.classList.add('live'); textCol(c); f.appendChild(c); });
    grid.appendChild(f);
    return list;
  };
  function draw(found, done) {
    names = found;
    const more = ps.hits(q, found);
    const stop = done && !ps.busy();
    hCh.textContent = found.length ? (found.length > MAX ? 'Chaînes · ' + MAX + ' premières' : found.length === 1 ? '1 chaîne' : found.length + ' chaînes') : '';
    hPr.textContent = more.length ? 'Programmes en cours' : '';
    shownCh = fill(gCh, found.slice(0, MAX), shownCh);
    shownPr = fill(gPr, more, shownPr);
    info.innerHTML = found.length || more.length ? (ps.busy() ? 'Recherche dans les programmes…' : '') : `Aucune chaîne pour « ${esc(q)} ».${stop ? '' : ' Recherche dans les programmes…'}`;
  }
  const run = () => {
    q = input.value.trim();
    S.liveQuery = q;
    pane.classList.toggle('ls-on', !!q);
    ps.start(q.length >= 3 ? q : ''); // les programmes : dès 3 lettres, comme dans la recherche générale
    if (!q) { shownCh = shownPr = []; names = []; gCh.innerHTML = gPr.innerHTML = ''; hCh.textContent = hPr.textContent = info.textContent = ''; return; }
    draw(findChannels(q), q.length < 3);
  };
  input.oninput = () => { clearTimeout(wait); wait = setTimeout(run, 120); };
  // Touche « Rechercher » du clavier : referme le clavier pour voir la liste en entier.
  input.addEventListener('keydown', (e) => { if (e.key !== 'Enter' || !input.value.trim()) return;
    input.blur();
    // Au clavier d'un PC, Entrée ouvre le premier résultat.
    const first = !isTv && !document.documentElement.classList.contains('touch') && gCh.querySelector('.card');
    if (first) first.click(); });
  pane.insertBefore(bar, host);
  pane.insertBefore(res, host);
  if (S.liveQuery) { input.value = S.liveQuery; run(); }
  return bar;
}

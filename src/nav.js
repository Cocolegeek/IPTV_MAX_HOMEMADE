// Navigation spatiale à la télécommande : flèches + OK + Retour.
// Dans une rangée, le voisin est trouvé sans aucune mesure (frère suivant/précédent) ; ailleurs, seuls les éléments utiles sont mesurés.
const sel = '[data-f]';
let cur = null;
const handlers = { back: null, menu: null, key: null, long: null };
export const onLongOk = (f) => (handlers.long = f);
export const onBack = (f) => (handlers.back = f);
export const onMenu = (f) => (handlers.menu = f);
export const onKey = (f) => (handlers.key = f);

const smoothOK = 'scrollBehavior' in document.documentElement.style;
// Télévision : défilement animé par nos soins (200 ms). L'animation du navigateur repart de zéro à chaque appui et prend du retard ; ici, un nouvel
// appui repart de la position courante vers la nouvelle cible, donc une touche maintenue glisse sans à-coups.
const glides = [];
const calm = window.matchMedia ? matchMedia('(prefers-reduced-motion:reduce)') : { matches: false };
const isSide = () => document.documentElement.classList.contains('side');
const noAnim = () => calm.matches || document.documentElement.classList.contains('low');
const glideOf = (box, axis) => glides.find((g) => g.box === box && g.axis === axis);
// Distance qui reste à parcourir : les calculs de position partent de la cible, pas de l'endroit où l'animation est rendue.
const ahead = (box, axis) => { const g = glideOf(box, axis); return g ? g.to - box[g.prop] : 0; };
const endGlide = (g) => { const i = glides.indexOf(g); if (i >= 0) glides.splice(i, 1); cancelAnimationFrame(g.id); };
function glide(box, axis, v) {
  const old = glideOf(box, axis); if (old) endGlide(old);
  const prop = axis === 'x' ? 'scrollLeft' : 'scrollTop', max = axis === 'x' ? box.scrollWidth - box.clientWidth : box.scrollHeight - box.clientHeight;
  const from = box[prop], g = { box, axis, prop, to: Math.max(0, Math.min(max, Math.round(v))), at: from, id: 0 };
  if (Math.abs(g.to - from) < 2) { box[prop] = g.to; return; }
  let t0 = 0;
  const step = (t) => {
    // Quelqu'un d'autre a déplacé la page (changement d'onglet, molette) : on lui laisse la main.
    if (!box.isConnected || Math.abs(box[prop] - g.at) > 3) return endGlide(g);
    if (!t0) t0 = t - 16;
    const q = Math.min(1, (t - t0) / 200);
    box[prop] = q === 1 ? g.to : from + (g.to - from) * (1 - Math.pow(1 - q, 3));
    g.at = box[prop];
    if (q === 1) endGlide(g); else g.id = requestAnimationFrame(step);
  };
  glides.push(g); g.id = requestAnimationFrame(step);
}
function scrollAxis(box, axis, v, smooth) {
  if (smooth && noAnim()) smooth = false;
  if (isSide()) { if (smooth) return glide(box, axis, v); const g = glideOf(box, axis); if (g) endGlide(g); }
  if (smooth && smoothOK && box.scrollTo) box.scrollTo(axis === 'x' ? { left: v, behavior: 'smooth' } : { top: v, behavior: 'smooth' });
  else if (axis === 'x') box.scrollLeft = v; else box.scrollTop = v;
}

// Vrai pendant un déplacement aux flèches : seul ce cas ramène la page en haut quand on remonte sur la première rangée.
let keyNav = false;
// `still` : sélection par la souris (survol) — même apparence que le clavier, mais sans défilement ni prise du focus du navigateur (un champ de recherche en cours de saisie le garde).
let lastMove = 0;
export function focus(el, smooth = true, still = false) {
  if (!el) return;
  // Appuis rapprochés (touche maintenue ou clics rapides) : défilement immédiat, sinon chaque animation douce repart de zéro et la page a du retard.
  if (!still) { const now = Date.now(); if (now - lastMove < 320 && !isSide()) smooth = false; lastMove = now; }
  const prev = cur;
  if (cur) cur.classList.remove('focus');
  cur = el; el.classList.add('focus');
  if (!still) {
    // Aux flèches, quitter un champ lui retire aussi la saisie (sinon Entrée et Retour arrière restent dans le champ).
    const a = document.activeElement;
    if (keyNav && a && a !== el && /INPUT|TEXTAREA/.test(a.tagName)) a.blur();
    el.focus({ preventScroll: true });
  }
  else { el.dispatchEvent(new CustomEvent('focusitem', { bubbles: true })); return; }
  document.documentElement.classList.toggle('railopen', !!(el.closest && el.closest('.topbar')));
  // Défilement horizontal seulement si la carte sort de la rangée visible (pas de saccade à chaque pas).
  const row = el.closest('.row-scroll');
  const bar = !row && el.closest('.gbar');
  if (bar) {
    // Pastilles de catégories : la barre défile pour garder la sélectionnée visible.
    const br = bar.getBoundingClientRect(), er = el.getBoundingClientRect(), m = Math.max(16, innerWidth * 0.04);
    const d = ahead(bar, 'x');
    if (er.left - d - m < br.left) scrollAxis(bar, 'x', Math.max(0, bar.scrollLeft + er.left - br.left - m), smooth);
    else if (er.right - d + m > br.right) scrollAxis(bar, 'x', bar.scrollLeft + er.right - br.right + m, smooth);
  }
  if (row) {
    const m = Math.max(16, innerWidth * 0.04), l = el.offsetLeft, r = l + el.offsetWidth, vl = row.scrollLeft + ahead(row, 'x'), vr = vl + row.clientWidth;
    if (l - m < vl) scrollAxis(row, 'x', Math.max(0, l - m), smooth);
    else if (r + m > vr) scrollAxis(row, 'x', r + m - row.clientWidth, smooth);
  }
  const box = el.closest('.scroll-y');
  if (box && (box.classList.contains('d-card') && getComputedStyle(box).position === 'relative')) {
    // Aperçu PC (fenêtre centrée) : on fait défiler la fenêtre elle-même pour garder l'élément sélectionné visible.
    const br = box.getBoundingClientRect(), r = el.getBoundingClientRect(), d = ahead(box, 'y');
    if (r.top - d < br.top + 24 || r.bottom - d > br.bottom - 24) scrollAxis(box, 'y', Math.max(0, box.scrollTop + r.top - br.top - box.clientHeight * 0.35), smooth);
  } else if (box) {
    const r0 = el.getBoundingClientRect(), H = innerHeight, d = ahead(box, 'y'), top = box.scrollTop + d, r = { top: r0.top - d, bottom: r0.bottom - d };
    const firstRow = box.querySelector('.rows .row');
    const inFirst = !!firstRow && firstRow.contains(el) && !(firstRow.classList.contains('grid'));
    if (el.id === 'hplay') { if (top > 0) scrollAxis(box, 'y', 0, smooth); } // bouton de la bannière : la bannière est montrée en entier
    else if (inFirst && keyNav && top > 0 && !(prev && prev.isConnected && firstRow.contains(prev))) {
      // On remonte sur la première rangée : retour tout en haut, bannière visible.
      scrollAxis(box, 'y', 0, smooth);
    } else if (inFirst && keyNav && r.bottom > H - 24 && r.top < H - 20) {
      // Télécommande : la vignette sélectionnée de la première rangée est toujours visible en entier (descend juste ce qu'il faut).
      scrollAxis(box, 'y', top + r.bottom - (H - 24), smooth);
    } else if (inFirst && r.bottom > 130 && r.top < H - 20) {
      // Première rangée visible (même en partie) : la page reste en haut, ni flèches ni clic ne la font descendre.
    } else if (box.classList.contains('d-card') && top > 0 && r.bottom + top < H - 50) {
      scrollAxis(box, 'y', 0, smooth);
    } else {
      // Réglages des sous-titres : l'aperçu reste collé en haut, la ligne choisie ne doit jamais passer dessous.
      const pv = el.closest('.settings') && box.querySelector('.settings .subpv'), pr = pv && getComputedStyle(pv).position === 'sticky' ? pv.getBoundingClientRect() : null;
      const lim = pr ? (parseFloat(getComputedStyle(pv).top) || 0) + pr.height + 12 : 130;
      if (r.top < lim || r.bottom > H - 50) scrollAxis(box, 'y', top + r.top - Math.max(lim, H * 0.5), smooth);
    }
  }
  el.dispatchEvent(new CustomEvent('focusitem', { bubbles: true }));
}
export const current = () => cur;
// Clic, toucher ou Tab : la sélection suit, sans défilement ; les flèches et OK repartent de cet élément.
function adopt(e) {
  const t = e.target && e.target.closest ? e.target.closest(sel) : null;
  if (!t || t === cur) return;
  if (cur) cur.classList.remove('focus');
  cur = t;
  if (!document.documentElement.classList.contains('touch')) t.classList.add('focus');
}
addEventListener('pointerdown', adopt, true);
addEventListener('focusin', adopt);
// Retour (télécommande) depuis la page : le focus passe au menu latéral, et « droite » ramène exactement à l'élément quitté.
export const toMenu = () => (cur && cur.isConnected && !inRail(cur) ? toRail() : false);
// Souris : survoler une affiche la sélectionne (zoom comme au clavier) ; les flèches repartent ensuite de là, pas de l'ancienne sélection.
let mx = -1, my = -1;
addEventListener('mousemove', (e) => {
  if (Math.abs(e.clientX - mx) + Math.abs(e.clientY - my) < 3) return; // un défilement sous une souris immobile ne compte pas
  mx = e.clientX; my = e.clientY;
  const t = e.target && e.target.closest ? e.target.closest('.card, .cr, .gc, .mt, .cast .c, .who-p, .av') : null;
  if (!t || t === cur || !t.hasAttribute('data-f') || t.offsetParent === null || !matchMedia('(hover:hover) and (pointer:fine)').matches) return;
  focus(t, false, true);
}, { passive: true });
// Outil de test (jamais utilisé en usage normal) : ?navdebug expose le focus pour les audits automatiques.
if (/[?&]navdebug/.test(location.search)) window.__nav = { focus, current: () => cur, reset: () => { trail = []; } };

const sibling = (e, dir) => (dir === 'up' || dir === 'left' ? e.previousElementSibling : e.nextElementSibling);
const centerX = (e) => { const b = e.getBoundingClientRect(); return b.left + b.width / 2; };
const closestX = (list, x) => {
  let best = null, bd = Infinity;
  for (let i = 0; i < list.length; i++) { const d = Math.abs(centerX(list[i]) - x); if (d < bd) { bd = d; best = list[i]; } }
  return best;
};

// Vers une barre de choix (groupes, sports) : toujours la puce active, pas la plus proche.
const selIn = (el) => { const b = el.closest && el.closest('.gbar, .sptabs, .tvs-filters'); if (!b || b.contains(cur)) return el; const s = b.querySelector('.sel[data-f]'); return s && s.offsetParent ? s : el; };

// Onglet TV, au-dessus de la première rangée : la vue active ; toujours le même chemin, quelle que soit la colonne.
const seenEl = (e) => (e && e.offsetParent ? e : null);
const liveTop = (el) => { const p = el.closest('.p-live'); return p && el.closest('.rows') ? seenEl(p.querySelector('.gbar .sel[data-f]')) : null; };
function liveMove(dir) {
  const p = cur && cur.closest && cur.closest('.p-live'); if (!p || (dir !== 'up' && dir !== 'down')) return null;
  const rowsTop = () => seenEl(p.querySelector('.rows .sptabs .sel')) || seenEl(p.querySelector('.rows [data-f]'));
  const head = cur.closest('.tvh'), on = p.classList.contains('ls-on');
  if (dir === 'up' && head && !document.documentElement.classList.contains('side')) return seenEl(document.querySelector('.topbar .tab.active')); // PC : la vue, puis l'onglet TV
  if (dir === 'down' && head) return on ? seenEl(p.querySelector('.lsearch .cr')) : rowsTop();
  if (dir === 'up' && on && cur === p.querySelector('.lsearch .cr')) return seenEl(p.querySelector('.lsfield input'));
  return null;
}

// Guide en grille : haut et bas gardent l'heure visée, au lieu de glisser vers plus tard à chaque chaîne sans programme.
let gcX = 0, gcAt = null;
const gcRef = () => {
  if (gcAt !== cur) { const b = cur.getBoundingClientRect(), on = cur.classList.contains('on') && cur.querySelector('.gc-b'); gcX = on ? on.getBoundingClientRect().right : b.left + Math.min(24, b.width / 2); }
  return gcX;
};
const gapTo = (e, x) => { const b = e.getBoundingClientRect(); return x < b.left ? b.left - x : x > b.right ? x - b.right : 0; };

// Touche maintenue : on s'arrête au bord gauche de la page, le menu ne s'ouvre que sur un nouvel appui.
let held = false;
// Recherche TV : deux colonnes (clavier et suggestions à gauche, filtres et résultats à droite) ; haut et bas restent dans la leur.
const tvsCol = (e) => (e && e.closest && e.closest('.tvs-left, .tvs-right')) || null;
let lastKeyEl = null;
// Déplacement dans une rangée d'affiches : sans mesurer toute la page.
function rowMove(dir) {
  const row = cur.parentElement;
  if (!row || !row.classList.contains('row-scroll')) return false;
  const grid = row.parentElement && row.parentElement.classList.contains('grid');
  if (dir === 'left' || dir === 'right') {
    // Grille (liste de chaînes) : à gauche d'une ligne, on retrouve le menu au lieu de remonter à la fin de la ligne du dessus.
    if (grid && dir === 'left' && railTab() && cur.offsetLeft <= row.firstElementChild.offsetLeft + 2) { if (!held) toRail(); return true; }
    const n = sibling(cur, dir);
    // Grille : à droite d'une ligne on reste là (pas de saut au début de la ligne suivante, ce qui rend gauche / droite symétriques).
    if (grid && n && n.offsetTop > cur.offsetTop + 4 && dir === 'right') return true;
    if (grid && n && n.offsetTop < cur.offsetTop - 4 && dir === 'left') return true;
    if (n && n.hasAttribute('data-f')) focus(n);
    else if (dir === 'left' && !held && railTab()) toRail();
    return true;
  }
  if (grid) {
    // Grille : haut / bas passent à la ligne voisine de la même grille, puis seulement à la grille suivante.
    const t = cur.offsetTop, cx = centerX(cur);
    let ly = null;
    for (let c = row.firstElementChild; c; c = c.nextElementSibling) {
      if (!c.hasAttribute('data-f')) continue;
      const y = c.offsetTop;
      if (dir === 'down' ? y > t + 4 && (ly === null || y < ly) : y < t - 4 && (ly === null || y > ly)) ly = y;
    }
    if (ly !== null) {
      const line = [];
      for (let c = row.firstElementChild; c; c = c.nextElementSibling) if (c.hasAttribute('data-f') && Math.abs(c.offsetTop - ly) < 4) line.push(c);
      const best = closestX(line, cx);
      if (best) { focus(best); return true; }
    }
  }
  // Rangée voisine : on part du bloc `.row` (la rangée peut être enveloppée, ex. « similaires »).
  const holder = row.closest('.row') || row.parentElement;
  let o = sibling(holder, dir);
  while (o && !(o.querySelector && o.querySelector(sel)) && !(o.hasAttribute && o.hasAttribute('data-f'))) o = sibling(o, dir);
  if (!o) { const t = dir === 'up' && liveTop(row); if (t) { focus(t); return true; } return false; }
  if (o.hasAttribute('data-f')) { focus(o); return true; }
  let near = [...o.querySelectorAll(sel)];
  // En remontant vers une liste de plusieurs lignes, on arrive sur sa dernière ligne ; en quittant une liste de matchs vers le bas, sur le premier élément.
  if (dir === 'up' && near.length > 1) { const tops = near.map((e) => e.getBoundingClientRect().top), low = Math.max.apply(null, tops); near = near.filter((e, i) => tops[i] > low - 4); }
  if (cur.classList.contains('gc') && near[0] && near[0].classList.contains('gc')) {
    const x = gcRef(); let to = near[0]; near.forEach((e) => { if (gapTo(e, x) < gapTo(to, x)) to = e; });
    gcX = x; focus(to); gcAt = to; return true;
  }
  const best = dir === 'down' && cur.closest('.sp .mrow') ? near[0] : closestX(near, centerX(cur));
  if (best) focus(selIn(best));
  return true;
}

// Barre latérale (TV) : le menu est à gauche ; flèche gauche depuis la page y revient, flèche droite en sort.
// Aller-retour page ↔ menu : « gauche » vers le menu puis « droite » ramène à l'élément quitté, et l'inverse (menu → page → menu) retombe sur le même onglet.
let railPair = null;
function toRail() {
  const t = railPair && railPair.p === cur && railPair.t.isConnected ? railPair.t : railTab();
  if (!t) return false;
  railPair = { p: cur, t };
  focus(t);
  return true;
}
const railTab = () => (document.documentElement.classList.contains('side') && !document.querySelector('.modal') ? document.querySelector('.topbar .tab.active') || document.querySelector('.topbar .tab') : null);
function railMove(dir) {
  const tabs = [...document.querySelectorAll('.topbar .tab')].filter((t) => t.offsetParent !== null);
  const i = tabs.indexOf(cur);
  if (dir === 'down' || dir === 'up') { const n = tabs[i + (dir === 'down' ? 1 : -1)]; if (n) focus(n); return; }
  if (dir === 'right') {
    // Même après avoir parcouru le menu sans rien choisir : on revient à l'élément quitté.
    if (railPair && railPair.p.isConnected && railPair.p.offsetParent !== null) return focus(railPair.p);
    const t = pageEntry();
    if (t) { railPair = { p: t, t: cur }; focus(t); }
  }
}
// Point d'entrée de la page depuis le menu : le bouton de la bannière, sinon la première affiche, sinon l'élément le plus haut puis le plus à gauche.
function pageEntry(topmost) {
  const lv = topmost && seenEl(document.querySelector('#main .p-live .gbar .sel[data-f]')); if (lv) return lv; // onglet TV : la vue ouverte
  const hp = document.querySelector('#hplay');
  let t = topmost ? null : hp && hp.offsetParent !== null ? hp : document.querySelector('#main .rows .cr, #main .rows .mt, #main .rows .card');
  // Recherche TV : on entre toujours par le clavier (première touche), jamais par les filtres au-dessus des résultats.
  if (!t) { const k = document.querySelector('#main .tvs .key'); if (k && k.offsetParent !== null) t = k; }
  if (!t) {
    // Page sans affiches (réglages, recherche…) : l'élément le plus haut, puis le plus à gauche.
    let bt = Infinity, bl = Infinity;
    document.querySelectorAll('#main [data-f]').forEach((e) => {
      if (e.offsetParent === null) return;
      const r = e.getBoundingClientRect();
      if (r.top < bt - 4 || (Math.abs(r.top - bt) <= 4 && r.left < bl)) { bt = r.top; bl = r.left; t = e; }
    });
  }
  return t;
}
// Historique des déplacements aux flèches : la flèche opposée annule le dernier pas (haut puis bas = retour exactement au même endroit, même après plusieurs pas).
let trail = [];
const OPP = { left: 'right', right: 'left', up: 'down', down: 'up' };
const inRail = (e) => !!(e && e.closest && e.closest('.topbar'));
function goBackTrail(dir) {
  const t = trail[trail.length - 1];
  if (!t) return false;
  if (cur !== t.to || !t.from.isConnected || t.from.offsetParent === null) { trail = []; return false; }
  if (dir !== OPP[t.dir]) return false;
  const lo = document.querySelectorAll('.modal:not(.hidden)'), top = lo.length ? lo[lo.length - 1] : null;
  if (top ? !top.contains(t.from) : !!document.querySelector('.modal')) { trail = []; return false; }
  trail.pop();
  focus(t.from);
  return true;
}
// Menu du haut (PC) : « haut » vers un onglet puis « bas » ramène à l'élément quitté ; depuis un onglet, « bas » puis « haut » retombe sur le même onglet.
function pairBack(dir) {
  if (!cur || document.documentElement.classList.contains('side') || !railPair || !railPair.p.isConnected || !railPair.t.isConnected) return false;
  if (dir === 'down' && railPair.t === cur && railPair.p.offsetParent !== null) { focus(railPair.p); return true; }
  if (dir === 'up' && railPair.p === cur && railPair.t.offsetParent !== null) { focus(railPair.t); return true; }
  return false;
}
function move(dir) {
  if (cur && cur.isConnected && document.documentElement.classList.contains('side') && cur.closest && cur.closest('.topbar') && !document.querySelector('.modal')) return railMove(dir);
  // Menu du haut (PC) : « bas » depuis un onglet mène au début de la page (bouton de la bannière ou première affiche), pas à une affiche au hasard sous l'onglet.
  if (cur && cur.isConnected && dir === 'down' && cur.closest && cur.closest('.topbar') && !document.querySelector('.modal')) {
    const t = pageEntry(true);
    if (t) return focus(t);
  }
  const open = document.querySelectorAll('.modal:not(.hidden)'); // fenêtres superposées (fiche, acteur…) : celle du dessus, la dernière, répond
  const scope = open.length ? open[open.length - 1] : document;
  if (scope !== document && cur && !scope.contains(cur) && !inRail(cur)) { const f = [...scope.querySelectorAll(sel)].find((e) => e.offsetParent !== null); if (f) focus(f, false); return; }
  if (cur && cur.isConnected && cur.offsetParent !== null && !scope.querySelector('.modal') && rowMove(dir)) return;
  if (scope === document) { const lm = liveMove(dir); if (lm) return focus(lm); }
  // Connexion TV : haut / bas restent dans leur colonne (formulaire ou clavier), ligne par ligne ; le sélecteur s'aborde par le mode choisi.
  // Gauche au bord du clavier : retour au champ en cours de saisie.
  const lcol = (scope === document || scope.classList.contains('tvl')) && cur && cur.isConnected && cur.closest && cur.closest('.tvl .lc-form, .tvl .lc-kb');
  if (lcol) {
    const midY = (e) => { const r = e.getBoundingClientRect(); return (r.top + r.bottom) / 2; };
    const y = midY(cur), all = [...lcol.querySelectorAll(sel)].filter((e) => e.offsetParent !== null);
    if (dir === 'up' || dir === 'down') {
      const s = dir === 'down' ? 1 : -1, next = all.filter((e) => (midY(e) - y) * s > 8);
      if (!next.length) return;
      const y1 = Math.min(...next.map((e) => (midY(e) - y) * s));
      const line = next.filter((e) => (midY(e) - y) * s < y1 + 8);
      return focus(line.find((e) => e.parentNode.classList.contains('seg') && e.classList.contains('on')) || closestX(line, centerX(cur)));
    }
    if (dir === 'left' && lcol.classList.contains('lc-kb') && !all.some((e) => Math.abs(midY(e) - y) < 8 && centerX(e) < centerX(cur) - 8)) return focus(document.querySelector('.tvl .fld.act'));
  }
  // Réglages : haut / bas passent à la ligne voisine, sur le choix déjà coché (sinon les choix alignés à droite étaient sautés).
  const form = cur && cur.isConnected && (dir === 'up' || dir === 'down') && cur.closest && cur.closest('.settings, .panel');
  if (form) {
    const lineOf = (e) => e.closest('.opt') || e;
    const items = [...form.querySelectorAll(sel)].filter((e) => e.offsetParent !== null);
    const lines = [...new Set(items.map(lineOf))];
    const line = lines[lines.indexOf(lineOf(cur)) + (dir === 'down' ? 1 : -1)];
    if (line) { const inLine = items.filter((e) => lineOf(e) === line); return focus(inLine.find((e) => e.classList.contains('on')) || inLine[0]); }
  }
  // Depuis le bouton de la bannière, « bas » mène à la première rangée.
  if (cur && cur.id === 'hplay' && dir === 'down') {
    const first = scope.querySelector('.rows .row .row-scroll');
    const best = first && closestX(first.querySelectorAll(sel), centerX(cur));
    if (best) return focus(best);
  }
  // Fiche d'un film ou d'une série : haut / bas passent d'une ligne à la suivante, dans l'ordre de lecture (boutons, version, « Voir plus »,
  // réalisation, saisons, premier épisode), sans jamais en sauter une.
  if (cur && (dir === 'down' || dir === 'up') && scope !== document && scope.classList.contains('detail')) {
    const firstEp = scope.querySelector('#eps .ep');
    if (cur === firstEp || (cur.closest && cur.closest('.d-main, .sn-bar, .ep-head'))) {
      const lineOf = (e) => e.closest('.actions') || e.closest('.credit, .d-sec, .sn-bar, .ep-head') || e;
      const items = [...scope.querySelectorAll('.d-main [data-f], .sn-bar [data-f], .ep-head [data-f]')].concat(firstEp || []).filter((e) => e.offsetParent !== null);
      const lines = [...new Set(items.map(lineOf))];
      const line = lines[lines.indexOf(lineOf(cur)) + (dir === 'down' ? 1 : -1)];
      if (line) { const inLine = items.filter((e) => lineOf(e) === line); return focus(inLine.find((e) => e.classList.contains('sel')) || inLine[0]); }
    }
  }
  const row1 = cur && scope !== document && scope.classList.contains('detail') && scope.querySelector('.d-extra .row');
  if (row1) {
    const eps = [...scope.querySelectorAll('#eps .ep')], last = eps[eps.length - 1];
    if (dir === 'down' && (last ? cur === last : cur.closest('.d-main'))) return focus(row1.querySelector(sel));
    if (dir === 'up' && row1.contains(cur)) {
      const l = [...scope.querySelectorAll('.d-main [data-f]')].filter((e) => e.offsetParent !== null), z = l[l.length - 1];
      const t = last || (z && (z.closest('.actions, .credit') || z.parentElement).contains(z) ? l.find((e) => (e.closest('.actions, .credit') || e) === (z.closest('.actions, .credit') || z)) : z);
      if (t) return focus(t);
    }
  }
  // Fiche d'une personne : ligne à ligne dans la liste des titres absents du catalogue, entre la dernière rangée d'affiches et « Tout afficher ».
  const rest = cur && (dir === 'down' || dir === 'up') && scope !== document && scope.querySelector('.a-rest');
  if (rest) {
    const all = scope.querySelector('.a-all');
    if (rest.contains(cur)) { const n = sibling(cur, dir) || (dir === 'down' ? all : null); if (n || dir === 'down') return n && focus(n); }
    else if (cur === all && dir === 'up') return focus(rest.lastElementChild);
    else if (dir === 'down' && cur.classList.contains('card') && ![...cur.parentElement.children].some((c) => c.offsetTop > cur.offsetTop + 4)) return focus(rest.firstElementChild);
  }
  // Croix de fermeture d'une fiche : « bas » mène au premier bouton (Lecture…), et on n'y arrive que depuis le haut de la fiche.
  if (cur && (cur.classList.contains('d-close') || cur.classList.contains('d-back')) && dir === 'down') {
    const f = [...scope.querySelectorAll(sel)].find((e) => e !== cur && e.offsetParent !== null);
    if (f) return focus(f);
  }
  // Cas général : seules les affiches de la première rangée comptent (les autres sont inaccessibles directement).
  const firstRow = scope.querySelector('.row');
  const side = isSide(), col = scope === document ? tvsCol(cur) : null;
  if (col && cur.classList.contains('key')) lastKeyEl = cur;
  // Fiche ouverte (menu du haut resté visible) : les onglets du menu sont atteignables avec « haut ».
  const extra = scope !== document && scope.classList.contains('detail') && !side ? [...document.querySelectorAll('.topbar [data-f]')] : [];
  const list = [...scope.querySelectorAll(sel), ...extra].filter((e) => {
    // Menu latéral : on y entre seulement par « gauche » (jamais par « haut » ou « bas » depuis la page).
    if (side && scope === document && e.closest('.topbar')) return false;
    if (col && (dir === 'up' || dir === 'down') && tvsCol(e) !== col) return false;
    if ((e.classList.contains('d-close') || e.classList.contains('d-back')) && cur !== e && !(cur && cur.classList && (cur.classList.contains('d-close') || cur.classList.contains('d-back'))) && scope.classList && scope.classList.contains('detail') && !(cur && cur.closest && (cur.closest('.d-head, .a-head, .sn-bar') || (cur.classList.contains('ep') && cur === scope.querySelector('#eps .ep'))))) return false;
    const p = e.parentElement;
    if (p && p.classList.contains('row-scroll') && p.closest('.row') !== firstRow) return false;
    return e.offsetParent !== null;
  });
  if (!list.length) return;
  // Dernière rangée, « bas » : on reste là (sans cela le focus sautait tout en haut de la page, sur le logo ou la première affiche).
  if (cur && cur.isConnected && cur.offsetParent !== null && !list.includes(cur) && cur.parentElement && cur.parentElement.classList.contains('row-scroll') && cur.closest('.row') !== firstRow) return;
  if (!cur || !list.includes(cur)) return focus(list[0]);
  const a = cur.getBoundingClientRect();
  const ac = { x: a.left + a.width / 2, y: a.top + a.height / 2 };
  let best = null, bs = Infinity;
  for (const e of list) {
    if (e === cur) continue;
    const b = e.getBoundingClientRect();
    const c = { x: b.left + b.width / 2, y: b.top + b.height / 2 };
    const dx = c.x - ac.x, dy = c.y - ac.y;
    const ok = dir === 'left' ? dx < -4 : dir === 'right' ? dx > 4 : dir === 'up' ? dy < -4 : dy > 4;
    if (!ok) continue;
    // Gauche / droite restent sur la même ligne (les deux éléments se chevauchent en hauteur) : jamais de saut vers une autre ligne.
    if ((dir === 'left' || dir === 'right') && (b.bottom < a.top + 2 || b.top > a.bottom - 2)) continue;
    const primary = dir === 'left' || dir === 'right' ? Math.abs(dx) : Math.abs(dy);
    const side = dir === 'left' || dir === 'right' ? Math.abs(dy) : Math.abs(dx);
    const s = primary + side * 3;
    if (s < bs) { bs = s; best = e; }
  }
  // Des résultats vers le clavier : la touche d'où l'on venait.
  if (best && col && dir === 'left' && tvsCol(best) !== col && lastKeyEl && lastKeyEl.isConnected) best = lastKeyEl;
  if (best) focus(dir === 'up' || dir === 'down' ? selIn(best) : best);
  else if (dir === 'left' && !held && railTab()) toRail();
  else if (dir === 'up' || dir === 'down') readScroll(scope, dir);
}
// Fenêtre de lecture (Nouveautés, À propos…) : le texte n'a rien à sélectionner, donc « haut » / « bas » le font défiler, par tiers de hauteur.
// Le texte à faire défiler porte l'attribut `data-rd` ; la flèche ne fait rien quand le texte est déjà au bout.
function readScroll(scope, dir) {
  const box = scope && scope !== document ? scope.querySelector('[data-rd]') : null;
  if (!box) return false;
  const max = box.scrollHeight - box.clientHeight, y = box.scrollTop;
  if (max <= 1 || (dir === 'down' ? y >= max - 1 : y <= 0)) return false;
  scrollAxis(box, 'y', Math.max(0, Math.min(max, y + (dir === 'down' ? 1 : -1) * Math.max(48, box.clientHeight / 3))), true);
  return true;
}

const map = { 37: 'left', 39: 'right', 38: 'up', 40: 'down', 13: 'ok', 8: 'back', 27: 'back', 10009: 'back', 461: 'back', 415: 'play', 19: 'pause', 413: 'stop', 417: 'ff', 412: 'rw', 77: 'menu', 82: 'menu', 457: 'menu', 10: 'ok', 460: 'cc', 10221: 'cc', 175: 'cc' };
let lastKey = 0, lpT = 0, lpCur = null;
addEventListener('keydown', (e) => {
  // Dans un champ, un caractère imprimable (dont « m ») reste de la saisie.
  if (e.target && /INPUT|TEXTAREA/.test(e.target.tagName) && e.key && e.key.length === 1) return;
  // Tab reste dans la fiche ou la fenêtre du dessus.
  if (e.keyCode === 9) {
    const open = document.querySelectorAll('.modal:not(.hidden)');
    if (!open.length) return;
    const list = [...open[open.length - 1].querySelectorAll(sel + ', input')].filter((x) => x.offsetParent !== null);
    if (list.length) { e.preventDefault(); const i = list.indexOf(cur); focus(list[i < 0 ? 0 : (i + (e.shiftKey ? -1 : 1) + list.length) % list.length]); }
    return;
  }
  const k = map[e.keyCode];
  if (!k) return;
  if (e.target && /INPUT|TEXTAREA/.test(e.target.tagName) && (k === 'left' || k === 'right' || k === 'back' || k === 'ok')) {
    // Dans un champ, gauche / droite déplacent le curseur… sauf au bord du texte : on sort alors du champ (sinon la télécommande y reste coincée).
    const t = e.target, ss = t.selectionStart, se = t.selectionEnd;
    const edge = (k === 'left' && (ss == null || (ss === 0 && se === 0))) || (k === 'right' && (ss == null || (ss === t.value.length && se === t.value.length)));
    if (k === 'back' && e.keyCode !== 8) { /* échap sort du champ */ } else if (!edge) return;
  }
  // Touche maintenue : au plus un déplacement toutes les ~55 ms, pour ne jamais accumuler de retard.
  if (e.repeat && (k === 'left' || k === 'right' || k === 'up' || k === 'down')) {
    const now = performance.now();
    if (now - lastKey < 55) { e.preventDefault(); return; }
    lastKey = now;
  }
  if (handlers.key && handlers.key(k, e) === true) { e.preventDefault(); return; }
  e.preventDefault();
  if (k === 'ok' && e.repeat) return; // OK maintenu : un seul déclenchement (sinon l'option qui vient de s'ouvrir serait validée)
  if (k === 'back') handlers.back && handlers.back();
  else if (k === 'menu') handlers.menu && handlers.menu();
  else if (k === 'ok') {
    // Affiche de « Poursuivre la lecture » / « Regardées récemment » : OK bref ouvre, OK long (0,6 s) ouvre le menu (retirer).
    if (cur && (cur._resume || cur._hold) && handlers.long) {
      if (e.repeat) return;
      lpCur = cur; clearTimeout(lpT);
      lpT = setTimeout(() => { lpT = 0; if (lpCur && lpCur.isConnected) handlers.long(lpCur); lpCur = null; }, 600);
      return;
    }
    const o = document.querySelectorAll('.modal:not(.hidden)'), t = o[o.length - 1];
    if (cur && cur.isConnected && (!t || t.contains(cur) || inRail(cur))) cur.click();
  }
  else if (['left', 'right', 'up', 'down'].includes(k)) {
    keyNav = true; held = !!e.repeat;
    const before = cur;
    let undone = false;
    // Réglages sur télévision : ils gèrent eux-mêmes leurs flèches (settingstv.js).
    const tv = cur && cur.isConnected && cur.closest && !document.querySelector('.modal:not(.hidden)') && cur.closest('.tvset');
    try { undone = (tv && tv._key(k)) || goBackTrail(k) || pairBack(k); if (!undone) move(k); } finally { keyNav = false; held = false; }
    if (!undone && cur && before && cur !== before && !document.documentElement.classList.contains('side') && inRail(cur) !== inRail(before)) railPair = inRail(cur) ? { p: before, t: cur } : { p: cur, t: before };
    if (tv) trail = [];
    else if (!undone && cur && before && cur !== before) {
      if (inRail(cur) || inRail(before)) trail = [];
      else { trail.push({ from: before, to: cur, dir: k }); if (trail.length > 40) trail.shift(); }
    }
  }
});
addEventListener('keyup', (e) => {
  if ((e.keyCode === 13 || e.keyCode === 10) && lpT) { clearTimeout(lpT); lpT = 0; const c = lpCur; lpCur = null; if (c && c.isConnected) c.click(); }
});
// Samsung/LG : enregistrer les touches multimédia
try { window.tizen && tizen.tvinputdevice.registerKeyBatch(['MediaPlay', 'MediaPause', 'MediaStop', 'MediaFastForward', 'MediaRewind']); } catch {}

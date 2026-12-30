// Réglages sur télévision, comme ceux de Google TV : deux colonnes. À gauche la liste en cours, à droite ce que contient la ligne choisie.
// Haut / bas : ligne voisine. OK ou droite : entrer. Retour ou gauche : remonter d'un niveau.
import { focus, current } from './nav.js';
import { $, h, esc } from './dom.js';

// rootRows(box) : remplit la première liste. pages[k] = [titre, remplir(box)]. choices(ligne, box) : valeurs possibles d'un réglage.
export function tvSettings(v, { rootRows, pages, choices }) {
  let left, right, level = 0, page = '', row = null; // niveaux : 0 rubriques, 1 rubrique ouverte, 2 valeurs d'un réglage (colonne de droite)
  v.classList.add('tvset');
  const pane = (title, fill) => { const p = h('<div class="scol scroll-y"><h1></h1></div>'); $('h1', p).textContent = title; if (fill) fill(p); return p; };
  const items = (p) => [...p.querySelectorAll('[data-f]')].filter((e) => e.offsetParent !== null);
  const setRight = (p) => { if (right) right.remove(); right = p || h('<div class="scol"></div>'); right.classList.add('scolr'); v.appendChild(right); };
  const mark = (r) => { if (row) row.classList.remove('at'); row = r; if (row) row.classList.add('at'); };
  // La colonne de droite suit la ligne choisie à gauche.
  function follow(r) {
    if (level === 2 || r === row || !left.contains(r)) return;
    mark(r);
    const k = r.dataset.k;
    setRight(level === 0 ? (k ? pane(pages[k][0], pages[k][1]) : null) : r._key ? pane($('span', r).firstChild.textContent, (p) => choices(r, p)) : null);
  }
  function show(p, from) {
    if (left) left.remove();
    left = p; left.classList.remove('scolr');
    left.classList.remove('fromr', 'froml'); if (from) left.classList.add(from);
    v.insertBefore(left, v.firstChild);
  }
  function root(k) {
    level = 0; page = ''; mark(null);
    show(pane('Réglages', rootRows), k ? 'froml' : '');
    focus((k && $('[data-k="' + k + '"]', left)) || items(left)[0], false);
  }
  function enter(r) {
    if (level === 0 && r.dataset.k) {
      follow(r);
      page = r.dataset.k; level = 1; mark(null);
      const p = right; right = null; show(p, 'fromr'); setRight(null);
      focus($('.upc-go:not(.hidden)', left) || items(left)[0], false);
    } else if (level === 1 && r._key) {
      follow(r);
      level = 2; v.classList.add('deep');
      focus($('.choice.on', right) || items(right)[0], false);
    }
  }
  v.addEventListener('focusitem', (e) => { const r = e.target.closest && e.target.closest('[data-f]'); if (r) follow(r); });
  v._enter = enter;
  v._back = () => {
    if (level === 2) { level = 1; v.classList.remove('deep'); focus(row, false); return true; }
    if (level === 1) { root(page); return true; }
    return false;
  };
  // Flèches (nav.js) : vrai si la touche a été traitée ici.
  v._key = (dir) => {
    const c = current();
    if (dir === 'left') return v._back();
    if (dir === 'right') { enter(c); return true; }
    const l = items(level === 2 ? right : left), n = l[l.indexOf(c) + (dir === 'down' ? 1 : -1)];
    if (n) focus(n);
    return !!n || dir === 'down' || document.documentElement.classList.contains('side'); // menu en haut : « haut » depuis la première ligne y remonte
  };
  root();
}
export const choiceRow = (label, sub, on) => h(`<button data-f class="opt choice${on ? ' on' : ''}" role="radio" aria-checked="${on}"><span>${esc(label)}${sub ? '<small>' + esc(sub) + '</small>' : ''}</span><i class="tick"></i></button>`);

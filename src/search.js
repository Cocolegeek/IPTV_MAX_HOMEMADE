// Recherche locale légère : index construit une seule fois, fautes de frappe tolérées.
// La comparaison approximative porte sur le vocabulaire (mots uniques), pas sur chaque titre.
export const norm = (s) => {
  let t = String(s || '').toLowerCase();
  if (/[^\x00-\x7f]/.test(t)) t = t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/œ/g, 'oe'); // accents : seulement si le titre en contient
  if (t.indexOf('&') >= 0) t = t.replace(/&/g, ' et ');
  return t.replace(/[^a-z0-9\u0370-\u1fff\u3040-\u9fff]+/g, ' ').trim();
};

// Distance d'édition (inversions comprises) bornée à max ; renvoie max + 1 au-delà.
export function distance(a, b, max) {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let prev2 = null, prev = [];
  for (let j = 0; j <= b.length; j++) prev[j] = j;
  for (let i = 1; i <= a.length; i++) {
    const row = [i];
    let low = i;
    for (let j = 1; j <= b.length; j++) {
      let d = Math.min(prev[j] + 1, row[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d = Math.min(d, prev2[j - 2] + 1);
      row[j] = d;
      if (d < low) low = d;
    }
    if (low > max) return max + 1;
    prev2 = prev; prev = row;
  }
  return prev[b.length];
}

// L'index se construit par tranches (`add`) : sur un petit appareil, 65 000 titres d'un seul bloc gèleraient l'écran plusieurs centaines de ms.
function builder(items, title, extra) {
  const names = new Array(items.length);
  const words = new Map(); // mot -> positions des titres
  const add = (from, to) => {
    for (let i = from; i < to; i++) {
      const n = (names[i] = norm(title(items[i])));
      const x = extra && extra(items[i]); // autres noms : cherchables, sans compter dans le classement
      (x ? n + ' ' + norm(x) : n).split(' ').forEach((w) => {
        if (!w) return;
        const l = words.get(w);
        if (!l) words.set(w, [i]); else if (l[l.length - 1] !== i) l.push(i);
      });
    }
  };
  return { add, done: () => searcher(items, names, words) };
}
export function createIndex(items, title = (i) => i.name, extra) {
  const b = builder(items, title, extra);
  b.add(0, items.length);
  return b.done();
}
// Même index, construit en arrière-plan : une tranche de `step` titres, puis la main est rendue (`pause` ms) à l'affichage et au défilement.
// `promise` donne la fonction de recherche ; `now()` termine aussitôt ce qui reste (si on cherche avant la fin) et la renvoie.
export function indexBuilder(items, title = (i) => i.name, step = 1000, pause = 8, extra) {
  const b = builder(items, title, extra);
  let at = 0, timer = 0, ok;
  const promise = new Promise((r) => (ok = r));
  const run = () => {
    timer = 0;
    const to = Math.min(items.length, at + step);
    b.add(at, to); at = to;
    if (at < items.length) timer = setTimeout(run, pause); else ok(b.done());
  };
  run();
  return {
    promise,
    now() {
      if (timer) { clearTimeout(timer); timer = 0; }
      if (at < items.length) { b.add(at, items.length); at = items.length; }
      const f = b.done(); ok(f); return f;
    },
  };
}

function searcher(items, names, words) {
  // Titres correspondant à un mot de la requête, avec un score (3 exact, 2 début, 1,5 contenu, 1 approchant).
  function matchWord(q) {
    const hits = new Map();
    const max = q.length >= 8 ? 2 : q.length >= 4 ? 1 : 0;
    words.forEach((list, w) => {
      let s = 0;
      if (w === q) s = 3;
      else if (w.lastIndexOf(q, 0) === 0) s = 2;
      else if (q.length >= 3 && w.indexOf(q) > 0) s = 1.5;
      else if (max && (distance(q, w, max) <= max || (w.length > q.length && distance(q, w.slice(0, q.length), 1) <= 1 && q.length >= 5))) s = 1;
      if (s) for (let k = 0; k < list.length; k++) if (!(hits.get(list[k]) >= s)) hits.set(list[k], s);
    });
    return hits;
  }

  return function search(query, limit = 60) {
    const q = norm(query);
    if (q.length < 2) return [];
    let total = null;
    for (const w of q.split(' ')) {
      const hits = matchWord(w);
      if (!total) total = hits;
      else total.forEach((s, i) => (hits.has(i) ? total.set(i, s + hits.get(i)) : total.delete(i)));
      if (!total.size) return [];
    }
    const out = [];
    total.forEach((s, i) => out.push([s + (names[i] === q ? 10 : names[i].lastIndexOf(q, 0) === 0 ? 4 : 0), i]));
    out.sort((a, b) => b[0] - a[0] || names[a[1]].length - names[b[1]].length);
    // Films et séries d'abord, la télévision (chaînes en direct) ensuite : chaque groupe garde l'ordre de pertinence et sa propre limite,
    // pour que des centaines de chaînes qui contiennent le mot ne repoussent jamais un film hors de la liste.
    const vod = [], tv = [];
    for (let k = 0; k < out.length && (vod.length < limit || tv.length < limit); k++) (items[out[k][1]].type === 'live' ? tv : vod).push(out[k]);
    return vod.slice(0, limit).concat(tv.slice(0, limit)).map(([score, i]) => ({ item: items[i], score }));
  };
}

// Tris d'une catégorie de films ou de séries. Une année ou une note inconnue passe toujours à la fin, quel que soit le sens.
const NOW = new Date().getFullYear() + 1;
// Année de sortie : donnée par le serveur (séries), sinon lue à la fin du titre (« Heat (1995) »). « Blade Runner 2049 » n'est pas une année.
export function yearNum(it) {
  const m = it.year ? [0, it.year] : /\(((?:19|20)\d{2})\)\s*$/.exec(it.name || '') || /\S\s+((?:19|20)\d{2})\s*$/.exec(it.name || '');
  const y = m ? parseInt(m[1], 10) : 0;
  return y > 1880 && y <= NOW ? y : 0;
}
const rate = (it) => +it.rating || 0, added = (it) => +it.added || 0;
export const SORTS = [
  { id: 'new', label: 'Plus récents', val: yearNum, dir: -1 },
  { id: 'old', label: 'Plus anciens', val: yearNum, dir: 1 },
  { id: 'best', label: 'Mieux notés', val: rate, dir: -1 },
  { id: 'worst', label: 'Moins bien notés', val: rate, dir: 1 },
  { id: 'added', label: 'Derniers ajouts', val: added, dir: -1 },
];
export const sortOf = (id) => SORTS.find((s) => s.id === id) || null;
// Nouvelle liste triée ; à égalité, le dernier ajout d'abord. La clé n'est calculée qu'une fois par titre (jusqu'à 50 000 titres).
export function sortItems(list, id) {
  const s = sortOf(id);
  if (!s) return list;
  return list.map((it, i) => ({ it, i, v: s.val(it), a: added(it) }))
    .sort((x, y) => (!x.v - !y.v) || s.dir * (x.v - y.v) || y.a - x.a || x.i - y.i).map((x) => x.it);
}

// Recherche de sportifs (nom, sport, photo) : l'encyclopédie libre fr.wikipedia.org, sans clé, qui couvre tous les sports (cyclisme, natation…).
import { norm, distance } from './search.js';

const API = 'https://fr.wikipedia.org/w/api.php';
// Une fiche compte comme sportif si sa description courte le dit (« Nageur français », « Joueur de tennis français »…).
const PERSON = /\b(joueu|nageu|cycliste|coureu|athl[eè]te|pilote|skieu|fondeu|golfeu|boxeu|judoka|escrim|gymnaste|triathl|rameu|surfeu|patineu|sprinteu|lutteu|handballeu|footballeu|rugby ?man|basketteu|tennis ?(wo)?man|sportif|sportive|biathl|alpiniste|plongeu|c[ée]iste|kayakiste|haltérophile|archer|tireu|cavalier|navigateu|décathl|sauteu|lanceu|marcheu|[ée]quipi|gardien|attaquant|d[ée]fenseu|milieu de terrain|entra[iî]neu|pongiste|badiste|volleyeu|karat|taekwondo|nageuse|véliplanch)/i;
export const kindOf = (d) => (/tennis/i.test(d) ? 'tennis' : /cycl/i.test(d) ? 'cyclisme' : /nage|nata|plongeu/i.test(d) ? 'natation' : 'autre');
const cap = (s) => String(s || '').replace(/^./, (c) => c.toUpperCase());

/** Réponse de l'encyclopédie → sportifs { n, d (description), kind, logo (photo) }, sans doublon. */
export function parseAthletes(js, seen = {}) {
  const pages = (js && js.query && js.query.pages) || [];
  return pages.slice().sort((a, b) => (a.index || 0) - (b.index || 0)).filter((p) => p.title && PERSON.test(p.description || '') && !seen[p.pageid] && (seen[p.pageid] = 1))
    .map((p) => ({ n: p.title.replace(/ \(.*\)$/, ''), en: p.title.replace(/ \(.*\)$/, ''), s: p.title.replace(/ \(.*\)$/, ''), d: cap(p.description), kind: kindOf(p.description), logo: (p.thumbnail && p.thumbnail.source) || '', c: '#3a4152' }));
}
// Ce qui ressemble le plus à la saisie d'abord : même début, puis une ou deux fautes de frappe, accents et ordre mis à part.
export function rank(list, q) {
  const w = norm(q).split(' ').filter(Boolean); if (!w.length) return list;
  const score = (a) => { const t = norm(a.n).split(' '); let s = 0; w.forEach((x) => { const best = Math.min(...t.map((y) => (y.indexOf(x) === 0 ? 0 : distance(x, y.slice(0, x.length + 1), 2) <= 1 ? 1 : distance(x, y, 2) <= 2 ? 2 : 4))); s += best; }); return s; };
  return list.map((a, i) => [a, score(a), i]).filter((x) => x[1] < 4 * w.length).sort((a, b) => a[1] - b[1] || a[2] - b[2]).map((x) => x[0]);
}
const params = (extra) => new URLSearchParams({ action: 'query', prop: 'pageimages|description', piprop: 'thumbnail', pithumbsize: '160', format: 'json', formatversion: '2', origin: '*', ...extra });
// Au plus 8 s d'attente ; une nouvelle frappe annule la requête précédente (`signal`).
const get = async (extra, signal) => {
  const ctl = new AbortController(), stop = () => ctl.abort(), t = setTimeout(stop, 8000);
  if (signal) { if (signal.aborted) stop(); else signal.addEventListener('abort', stop); }
  try { const r = await fetch(API + '?' + params(extra), { signal: ctl.signal }); if (!r.ok) throw new Error('recherche'); return await r.json(); } finally { clearTimeout(t); if (signal) signal.removeEventListener('abort', stop); }
};
const memo = new Map();
/** Sportifs qui correspondent à ce qui est tapé (début de nom, puis recherche tolérante aux fautes). Échoue si le réseau ne répond pas. */
export async function findAthletes(q, signal) {
  const k = norm(q); if (k.length < 2) return [];
  if (memo.has(k)) return memo.get(k);
  const fuzzy = k.split(' ').map((t) => (t.length >= 4 ? t + '~1' : t)).join(' ');
  const [a, b] = await Promise.all([get({ generator: 'prefixsearch', gpssearch: q, gpslimit: '10' }, signal).catch(() => null), get({ generator: 'search', gsrsearch: fuzzy, gsrlimit: '12' }, signal).catch(() => null)]);
  if (!a && !b) throw new Error('recherche');
  const seen = {}, l = rank(parseAthletes(a, seen).concat(parseAthletes(b, seen)), q).filter((a, i, all) => all.findIndex((x) => norm(x.n) === norm(a.n)) === i).slice(0, 8);
  memo.set(k, l); return l;
}

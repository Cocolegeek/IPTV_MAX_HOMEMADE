// Studios des onglets Films et Séries : seulement ceux qui produisent (choix de l'utilisateur, 1er janv. 2027), jamais le catalogue d'une plateforme qui diffuse.
// Sans dépendance : lu aussi par tools/studios/build.mjs, qui fabrique public/studios.json et public/studios/.
// `ids` : studios TMDB pour les films ; `tv` : studios TMDB pour les séries ; `net` : chaîne ou plateforme pour laquelle la série a été créée (jamais une simple rediffusion).
// `world` : TMDB ne cite presque jamais Netflix comme producteur d'un film ; ses films sont reconnus par `madeBy` (numéro de la plateforme chez TMDB).
// `logo` : version d'une seule couleur, lisible en blanc, quand le logo par défaut ne l'est pas ; `c` : couleurs de la marque ;
// `raw` : lettres blanches sur un pavé noir, le logo d'origine est gardé et le noir s'efface (style.css) ; `is` : le nom TMDB doit correspondre, sinon la marque est ignorée.
const ALL = [
  { k: 'netflix', name: 'Netflix', ids: [178464, 185004, 171251], world: 8, net: [213], c: '#e50914,#8d060d', is: /netflix/i },
  { k: 'disney', name: 'Disney', ids: [2, 6125], tv: [3475, 670, 2], net: [2739], c: '#1c46c4,#0a1f6b', is: /disney/i },
  { k: 'marvel', name: 'Marvel', ids: [420, 7505], tv: [420, 38679, 13252, 7505], c: '#ec1d24,#9d0f14', is: /marvel/i },
  { k: 'pixar', name: 'Pixar', ids: [3], tv: [3], c: '#3f8fd6,#1b5490', is: /pixar/i },
  { k: 'warner', name: 'Warner Bros.', ids: [174, 17, 2785, 257419, 4051], tv: [1957, 2785, 320640, 174], logo: '/7Qu05UOqxdTGLl3kOvkRBv723Vz.png', c: '#1f3fb8,#0e1c5e', is: /warner/i },
  { k: 'universal', name: 'Universal', ids: [33], tv: [26727, 7938, 104278], c: '#1668b5,#0b3566', is: /universal/i },
  { k: 'hbo', name: 'HBO', ids: [3268, 7429, 14914], tv: [3268], net: [49, 3186], c: '#3a3a3a,#000000', is: /hbo/i },
  { k: 'paramount', name: 'Paramount', ids: [4, 24955], tv: [9223, 228633, 270146], net: [4330], c: '#0f63d6,#072f73', is: /paramount/i },
  { k: 'columbia', name: 'Columbia / Sony', ids: [5, 34, 559, 2251, 82346], tv: [11073, 34, 5], c: '#3b6ea8,#182a45', is: /columbia|sony/i },
  { k: 'fox', name: '20th Century Studios', ids: [127928, 25, 11749, 4985], tv: [1556, 21659, 236166, 154887, 25], c: '#c9962c,#6b4a0c', is: /20th/i },
  { k: 'amazon', name: 'Amazon MGM Studios', ids: [210099, 20580], tv: [20580, 210099], net: [1024], logo: '/onn5eCTeaF8aTDLNZgi3FZBRPzq.png', c: '#e88a0c,#8f4f00', is: /amazon|prime/i },
  { k: 'apple', name: 'Apple Studios', ids: [194232], tv: [194232], net: [2552], logo: '/oE7H93u8sy5vvW5EH3fpCp68vvB.png', c: '#6b7280,#30343d', is: /apple/i },
  { k: 'dreamworks', name: 'DreamWorks', ids: [521], tv: [42141, 521], c: '#2f6fd0,#123a80', is: /dreamworks/i },
  { k: 'dc', name: 'DC', ids: [9993, 128064, 184898, 429], tv: [9993, 429, 184898], c: '#0a7cf5,#0547a0', is: /\bdc\b/i },
  { k: 'lucasfilm', name: 'Lucasfilm', ids: [1], tv: [1, 108270], c: '#a8843a,#5f4716', is: /lucasfilm/i },
  { k: 'illumination', name: 'Illumination', ids: [6704], c: '#dca30c,#96690a', is: /illumination/i },
  { k: 'ghibli', name: 'Studio Ghibli', ids: [10342], c: '#46a5c9,#216a88', is: /ghibli/i },
  { k: 'lionsgate', name: 'Lionsgate', ids: [1632, 35, 85885], tv: [28523, 1632], c: '#c8641e,#6b2e08', is: /lionsgate/i },
  { k: 'studiocanal', name: 'StudioCanal', ids: [694, 218178, 106689, 113521], logo: '/fWQ9uEqIKuPukxrbZEUIrkPRrjs.png', c: '#3d4250,#14161d', is: /studiocanal/i },
  { k: 'canal', name: 'Canal+', net: [285], raw: true, c: '#2a2a2a,#000000', is: /canal/i },
  { k: 'pathe', name: 'Pathé', ids: [7981, 7396, 3012], logo: '/hmXypxQwz7cfojYlQFIwifz8AYC.png', c: '#f2b400,#a87500', is: /path/i },
  { k: 'toho', name: 'Toho', ids: [882, 49301, 182161, 622], logo: '/iDw9Xxok1d9WAM2zFicI8p3khTH.png', c: '#b3202c,#5c0d14', is: /toho/i },
  { k: 'toei', name: 'Toei', ids: [5822, 5542, 104829], tv: [5542, 5822], c: '#1d6f9c,#0b3248', is: /toei/i },
];
export const BRANDS = { movies: ALL.filter((b) => b.ids), series: ALL.filter((b) => b.tv || b.net) };
// Ce qu'on demande à TMDB (`discover`) pour une marque ; la fiche `who` sert à vérifier son nom.
export const ask = (kind, b) => {
  const ids = kind === 'movie' ? b.ids : b.tv, net = kind === 'tv' && b.net;
  return { who: ids ? 'company/' + ids[0] : 'network/' + net[0], lists: [ids && 'with_companies=' + ids.join('%7C'), net && 'with_networks=' + net.join('%7C')].filter(Boolean) };
};
export const onProv = (prov) => 'watch_region=FR&with_watch_monetization_types=flatrate&with_watch_providers=' + prov;
// Film produit par une plateforme, et non acheté (réponse TMDB `madeQuery`) : proposé par elle dans tous les pays ou presque, ni loué ni vendu, absent des autres
// abonnements, et sorti chez elle d'abord. Vérifié sur 300 films connus : The Irishman 131 pays, 0 vente ; Fight Club 126 pays, mais vendu dans 52.
export const madeQuery = (id) => `movie/${id}?append_to_response=watch/providers,release_dates`;
export function madeBy(j, prov) {
  const w = Object.values((j && j['watch/providers'] && j['watch/providers'].results) || {}), n = (f) => w.filter(f).length, on = (x) => x.flatrate || [];
  if (n((x) => on(x).some((p) => p.provider_id === prov)) < 100) return false;
  if (n((x) => (x.rent || x.buy || []).length) > 5) return false;
  if (n((x) => on(x).some((p) => !/netflix/i.test(p.provider_name || ''))) > 8) return false;
  const first = Date.parse(j.release_date), at = ((j.release_dates || {}).results || []).flatMap((r) => r.release_dates || []).filter((d) => /netflix/i.test(d.note || '')).map((d) => Date.parse(d.release_date));
  return at.length > 0 && Math.min(...at) - first < 200 * 864e5;
}

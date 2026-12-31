// Studios et plateformes des onglets Films et Séries. Sans dépendance : lu aussi par tools/studios/build.mjs, qui fabrique public/studios.json et public/studios/.
// `ids` : studios TMDB ; `net` : chaînes ou plateformes de production TMDB (séries) ; `prov` : catalogue français de la plateforme ; le premier numéro
// donne le logo, sauf si `logo` en impose un autre (d'une seule couleur, lisible en blanc) ; `c` : couleurs de la marque ; `raw` : lettres blanches sur un pavé noir, le logo d'origine est gardé et le noir s'efface (style.css) ; `is` : le nom TMDB doit correspondre, sinon la marque est ignorée.
export const PLATFORMS = [
  { k: 'netflix', name: 'Netflix', net: [213], prov: 8, c: '#e50914,#8d060d', is: /netflix/i },
  { k: 'hbo', name: 'HBO Max', net: [3186, 49], prov: 1899, c: '#7a35f0,#3b129a', is: /hbo/i },
  { k: 'disneyplus', name: 'Disney+', net: [2739], prov: 337, c: '#13829a,#07313f', is: /disney/i },
  { k: 'prime', name: 'Prime Video', net: [1024], prov: 119, c: '#1a86ff,#0b4fae', is: /prime|amazon/i },
  { k: 'appletv', name: 'Apple TV', net: [2552], prov: 350, c: '#6b7280,#30343d', is: /apple/i },
  { k: 'canal', name: 'Canal+', raw: true, net: [285], prov: 381, c: '#2a2a2a,#000000', is: /canal/i },
  { k: 'paramountplus', name: 'Paramount+', net: [4330], prov: 531, c: '#1470ff,#0a3f9e', is: /paramount/i },
];
export const STUDIOS = [
  { k: 'disney', name: 'Disney', ids: [2, 6125], c: '#1c46c4,#0a1f6b', is: /disney/i },
  { k: 'pixar', name: 'Pixar', ids: [3], c: '#3f8fd6,#1b5490', is: /pixar/i },
  { k: 'marvel', name: 'Marvel', ids: [420, 7505], c: '#ec1d24,#9d0f14', is: /marvel/i },
  { k: 'universal', name: 'Universal', ids: [33], c: '#1668b5,#0b3566', is: /universal/i },
  { k: 'warner', name: 'Warner Bros.', ids: [174, 17, 2785, 257419, 4051], logo: '/7Qu05UOqxdTGLl3kOvkRBv723Vz.png', c: '#1f3fb8,#0e1c5e', is: /warner/i },
  { k: 'paramount', name: 'Paramount', ids: [4, 24955], c: '#0f63d6,#072f73', is: /paramount/i },
  { k: 'columbia', name: 'Columbia / Sony', ids: [5, 34, 559, 2251, 82346], c: '#3b6ea8,#182a45', is: /columbia/i },
  { k: 'fox', name: '20th Century Studios', ids: [127928, 25, 11749, 4985], c: '#c9962c,#6b4a0c', is: /20th/i },
  { k: 'dreamworks', name: 'DreamWorks', ids: [521], c: '#2f6fd0,#123a80', is: /dreamworks/i },
  { k: 'dc', name: 'DC', ids: [9993, 128064, 184898, 429], c: '#0a7cf5,#0547a0', is: /\bdc\b/i },
  { k: 'lucasfilm', name: 'Lucasfilm', ids: [1], c: '#a8843a,#5f4716', is: /lucasfilm/i },
  { k: 'illumination', name: 'Illumination', ids: [6704], c: '#dca30c,#96690a', is: /illumination/i },
  { k: 'lionsgate', name: 'Lionsgate', ids: [1632, 35, 85885], c: '#c8641e,#6b2e08', is: /lionsgate/i },
  { k: 'netflixfilms', name: 'Productions Netflix', ids: [178464, 185004, 171251], c: '#e50914,#8d060d', is: /netflix/i },
  { k: 'amazon', name: 'Amazon MGM Studios', ids: [210099, 20580], c: '#e88a0c,#8f4f00', is: /amazon/i },
  { k: 'hbofilms', name: 'Productions HBO', ids: [3268, 7429, 14914, 158691], c: '#3a3a3a,#000000', is: /hbo/i },
  { k: 'pathe', name: 'Pathé', ids: [7981, 7396, 3012], logo: '/hmXypxQwz7cfojYlQFIwifz8AYC.png', c: '#f2b400,#a87500', is: /path/i },
  { k: 'ghibli', name: 'Studio Ghibli', ids: [10342], c: '#46a5c9,#216a88', is: /ghibli/i },
  { k: 'toho', name: 'Toho', ids: [882, 49301, 182161, 622], logo: '/iDw9Xxok1d9WAM2zFicI8p3khTH.png', c: '#b3202c,#5c0d14', is: /toho/i },
  { k: 'toei', name: 'Toei', ids: [5822, 5542, 104829], c: '#1d6f9c,#0b3248', is: /toei/i },
];
export const BRANDS = { movies: STUDIOS.concat(PLATFORMS), series: PLATFORMS };

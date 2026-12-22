// Films et séries de la démo « vraie playlist » (essais personnels) : domaine public ou licence Creative Commons, hébergés par archive.org.
const A = 'https://archive.org/download/';
const url = (item, file) => A + item + '/' + encodeURIComponent(file);
const img = (item) => 'https://archive.org/services/img/' + item;

// [titre, année, catégorie, élément archive.org, fichier, note]
const MOVIES = [
  ['Big Buck Bunny', 2008, 'Animation', 'BigBuckBunny_124', 'Content/big_buck_bunny_720p_surround.mp4', 6.5],
  ['Sintel', 2010, 'Animation', 'Sintel', 'sintel-2048-stereo_512kb.mp4', 7.4],
  ['Elephants Dream', 2006, 'Animation', 'ElephantsDream', 'ed_1024_512kb.mp4', 5.4],
  ['Tears of Steel', 2012, 'Science-fiction', 'Tears-of-Steel', 'tears_of_steel_720p.mp4', 6.0],
  ['Night of the Living Dead', 1968, 'Horreur', 'Night.Of.The.Living.Dead_1080p', 'NightOfTheLivingDead_720p_512kb.mp4', 7.8],
  ['House on Haunted Hill', 1959, 'Horreur', 'house_on_haunted_hill_ipod', 'house_on_haunted_hill_512kb.mp4', 6.7],
  ['Nosferatu', 1922, 'Horreur', 'Nosferatu_most_complete_version_93_mins.', 'Nosferatu_1922_Symphony_of_Horror_512kb.mp4', 7.8],
  ['The Little Shop of Horrors', 1960, 'Comédie', 'Little_ShopOf_Horrors.avi', 'The_Little_Shop_of_Horrors_512kb.mp4', 6.2],
  ['His Girl Friday', 1940, 'Comédie', 'his_girl_friday', 'his_girl_friday_512kb.mp4', 7.8],
  ['The General', 1926, 'Comédie', 'TheGeneral', 'The_General_512kb.mp4', 8.1],
];
// Chaque épisode : [saison, numéro, titre, élément, fichier]
const SHOWS = [
  ['Caminandes', 2013, 'Animation', [
    [1, 1, 'Llama Drama', 'Caminandes1LlamaDrama', '01_llama_drama_1080p.mp4'],
    [1, 2, 'Gran Dillama', 'Caminandes2GranDillama', '02_gran_dillama_1080p.mp4'],
    [1, 3, 'Llamigos', 'CaminandesLlamigos', 'Caminandes_ Llamigos-1080p.mp4'],
  ]],
  ['The Beverly Hillbillies', 1962, 'Comédie', [
    [1, 1, 'The Clampetts Strike Oil', 'Beverly_Hillbillies_Ep01_The_Clampetts_Strike_Oil', 'BH01_The_Clampetts_Strike_Oil_512kb.mp4'],
    [1, 5, 'Jed Buys Stock', 'TheBeverlyHillbillies-JedBuysStock-Ep.1x05', 'TheBeverlyHillbillies105-JedBuysStock_512kb.mp4'],
    [1, 27, "Granny's Spring Tonic", 'TheBeverlyHillbillies-GrannysSpringTonic-Ep1x27', 'TheBeverlyHillbillies127-GrannysSpringTonic_512kb.mp4'],
    [1, 32, 'The Clampetts in Court', 'TheBeverlyHillbillies-TheClampettsInCourt-Ep1x32', 'TheBeverlyHillbillies132-TheClampettsInCourt_512kb.mp4'],
  ]],
  ['One Step Beyond', 1959, 'Fantastique', [
    [1, 1, 'The Bride Possessed', 'one-step-beyond', 'One Step Beyond THE BRIDE POSSESSED S1E1.mp4'],
    [1, 2, 'Night of April 14th', 'one-step-beyond', 'One Step Beyond NIGHT OF APRIL 14TH S1E2.mp4'],
    [1, 3, 'Emergency Only', 'one-step-beyond', 'One Step Beyond EMERGENCY ONLY S1E3.mp4'],
    [1, 4, 'Dark Room', 'one-step-beyond', 'One Step Beyond DARK ROOM S1E4.mp4'],
  ]],
];

// `urls` reçoit les adresses de lecture, rangées par type + identifiant (un film et une chaîne peuvent porter le même numéro).
export function demoVod(urls) {
  const cats = [];
  const cat = (name) => { let c = cats.indexOf(name); if (c < 0) c = cats.push(name) - 1; return c; };
  const base = (name, year, group, i) => ({ name: `${name} (${year})`, cat: cat(group), catName: group, added: 1700000000 - i * 86400 });
  const movies = MOVIES.map(([name, year, group, item, file, rating], i) => {
    urls.set('movie' + (i + 1), url(item, file));
    return { type: 'movie', id: i + 1, ...base(name, year, group, i), poster: img(item), rating, ext: 'mp4' };
  });
  const series = SHOWS.map(([name, year, group, eps], i) => ({ type: 'series', id: i + 1, ...base(name, year, group, i), poster: img(eps[0][3]), rating: 7, plot: '' }));
  return { movies, series };
}
export function demoEpisodes(id, urls) {
  const show = SHOWS[id - 1];
  const seasons = {};
  (show ? show[3] : []).forEach(([s, n, title, item, file], i) => {
    const ep = id * 1000 + i + 1;
    urls.set('series' + ep, url(item, file));
    (seasons[s] = seasons[s] || []).push({ id: ep, title, num: n, ext: 'mp4', img: img(item) });
  });
  return { seasons, info: {} };
}

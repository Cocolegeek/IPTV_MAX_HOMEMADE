// Client API Xtream Codes + données de démo.
import { account } from './store.js';
import { isNative } from './native.js';
import { groupLive, groupMovies } from './quality.js';

// Proxy : URL du Worker Cloudflare (version hébergée en https) ou proxy de dev (npm run dev).
let proxyUrl = '';
export const setProxy = (u) => (proxyUrl = isNative ? '' : (u || '').trim().replace(/\/+$/, ''));
export const defaultProxy = () => (isNative ? '' : import.meta.env.VITE_PROXY_URL || '');
const px = (u) => (proxyUrl ? proxyUrl + '/?u=' + encodeURIComponent(u) : import.meta.env.DEV ? '/__proxy?u=' + encodeURIComponent(u) : u);
const base = (a) => a.server.replace(/\/+$/, '');

// Accepte "exemple.com:8080", une URL avec "/" final, ou un lien complet get.php / player_api.php
// (les identifiants du lien remplacent alors ceux des champs).
export function parseAccount(server, user, pass) {
  let s = (server || '').trim();
  let u = (user || '').trim();
  let p = pass || '';
  if (!s) return { server: '', user: u, pass: p };
  if (!/^https?:\/\//i.test(s)) s = 'http://' + s;
  const link = s.match(/^(.*?)\/(?:get|player_api|xmltv)\.php(?:\?(.*))?$/i);
  if (link) {
    s = link[1];
    const q = new URLSearchParams(link[2] || '');
    u = q.get('username') || u;
    p = q.get('password') || p;
  }
  s = s.replace(/^https?:/i, (m) => m.toLowerCase()).replace(/\/+$/, '');
  if (!/^https?:\/\/[^\/?#]/.test(s)) s = '';
  return { server: s, user: u, pass: p };
}

async function call(a, action, extra = '') {
  const url = `${base(a)}/player_api.php?username=${encodeURIComponent(a.user)}&password=${encodeURIComponent(a.pass)}${action ? '&action=' + action : ''}${extra}`;
  let r;
  // Délai maximal : un serveur muet ne doit pas laisser le chargement tourner sans fin.
  let timer;
  const late = new Promise((_, no) => (timer = setTimeout(() => no(new Error('délai')), 60000)));
  const desktop = window.fluxDesktop;
  try {
    if (desktop && desktop.http) {
      // Logiciel Windows : l'appel part du cœur du logiciel ; en cas d'échec on donne la vraie cause (ERR_...).
      const res = await Promise.race([desktop.http(url), late]);
      clearTimeout(timer);
      if (res.error) throw new Error('Serveur injoignable (' + res.error + '), vérifie l’adresse et ta connexion' + (/RESET/.test(res.error) ? ', ou patiente quelques minutes : le serveur coupe peut-être la connexion après trop de requêtes' : ''));
      r = { ok: res.status >= 200 && res.status < 300, status: res.status, text: async () => res.body, json: async () => JSON.parse(res.body) };
    } else r = await Promise.race([fetch(px(url)), late]);
    clearTimeout(timer);
  } catch (e) {
    clearTimeout(timer);
    if (/^Serveur injoignable \(/.test(e.message)) throw e;
    if (desktop && desktop.http && e.message !== 'délai') throw new Error('Serveur injoignable (appel interne : ' + String(e.message).replace(/^Error invoking remote method '[^']*': /, '').slice(0, 80) + ')');
    throw new Error('Serveur injoignable (ou connexion coupée par le serveur), vérifie l’adresse et ta connexion, ou patiente quelques minutes');
  }
  if (!r.ok) {
    const body = await r.text().catch(() => '');
    // Les messages du proxy sont courts et en texte brut : on les affiche tels quels.
    // Seuls les messages connus du Worker sont repris : un autre texte pourrait contenir les identifiants.
    if (/^(URL invalide|Protocole refusé|ALLOWED_HOSTS non configuré|Serveur injoignable|Hôte non autorisé : [\w.\-\[\]:]+)$/.test(body)) throw new Error(body);
    throw new Error('Le serveur refuse la connexion (HTTP ' + r.status + ')');
  }
  try { return await r.json(); } catch { throw new Error('Réponse inattendue : est-ce bien un serveur Xtream ?'); }
}

export async function login(a) {
  const j = await call(a, '');
  if (!j.user_info || j.user_info.auth === 0) throw new Error('Identifiants refusés');
  return j;
}

const group = (cats, items) => {
  const names = {};
  (cats || []).forEach((c) => (names[c.category_id] = c.category_name));
  items.forEach((i) => (i.catName = names[i.cat] || 'Autres'));
};

export async function loadCatalog(a, onProgress = () => {}) {
  if (a.demo) { const d = demoCatalog(); return { ...d, live: groupLive(d.live), movies: groupMovies(d.movies), q: 3 }; }
  // Deux vagues : les trois petites listes de catégories, puis les trois grosses listes en parallèle (ni 6 d'un coup, ni 3 à la suite).
  // onProgress(message, fraction 0-1, étape) alimente l'écran d'installation.
  onProgress('Connexion au serveur…', 0.04, 0);
  const [lc, vc, sc] = await Promise.all([call(a, 'get_live_categories'), call(a, 'get_vod_categories'), call(a, 'get_series_categories')]);
  onProgress('Chaînes, films et séries…', 0.15, 2);
  let done = 0;
  const track = (p) => p.then((v) => { onProgress('Chaînes, films et séries…', 0.15 + ++done * 0.25, 2); return v; });
  const [ls, vs, ss] = await Promise.all([track(call(a, 'get_live_streams')), track(call(a, 'get_vod_streams')), track(call(a, 'get_series'))]);
  const live = (ls || []).map((x) => ({ type: 'live', id: x.stream_id, name: x.name, icon: x.stream_icon, cat: x.category_id, epg: x.epg_channel_id, arch: +x.tv_archive ? Math.max(1, +x.tv_archive_duration || 1) : 0 }));
  const movies = (vs || []).map((x) => ({ type: 'movie', id: x.stream_id, name: x.name, poster: x.stream_icon, cat: x.category_id, rating: +x.rating || 0, added: +x.added || 0, ext: x.container_extension || 'mp4' }));
  const series = (ss || []).map((x) => ({ type: 'series', id: x.series_id, name: x.name, poster: x.cover, backdrop: (x.backdrop_path || [])[0], plot: x.plot, cat: x.category_id, rating: +x.rating || 0, added: +x.last_modified || 0 }));
  group(lc, live); group(vc, movies); group(sc, series);
  // Une chaîne en plusieurs qualités (HD, FHD, 4K…) n'occupe qu'une case ; le lecteur propose les qualités.
  // Un film en plusieurs versions (4K, Full HD, multi-pistes, VF…) n'occupe aussi qu'une affiche.
  return { live: groupLive(live), movies: groupMovies(movies), series, q: 3 };
}

// Appels d'arrière-plan (programme en cours, fiches pour les bannières) : un seul à la fois, espacés, et suspendus 10 minutes
// si le serveur coupe la connexion. Un serveur IPTV qui reçoit trop de requêtes d'un coup peut bloquer l'adresse IP un moment.
let bgChain = Promise.resolve();
let bgPause = 0;
const pause = (ms) => new Promise((r) => setTimeout(r, ms));
function quiet(fn) {
  const job = bgChain.then(async () => {
    if (Date.now() < bgPause) throw new Error('pause');
    try { return await fn(); } catch (e) { if (/injoignable|délai/.test(e.message)) bgPause = Date.now() + 600000; throw e; }
  });
  bgChain = job.then(() => pause(350), () => pause(350));
  return job;
}
const maybeQuiet = (bg, fn) => (bg ? quiet(fn) : fn());

export async function seriesInfo(a, id, bg) {
  if (a.demo) return demoSeries();
  const j = await maybeQuiet(bg, () => call(a, 'get_series_info', '&series_id=' + id));
  const seasons = {};
  Object.entries(j.episodes || {}).forEach(([s, eps]) => {
    seasons[s] = eps.map((e) => ({ id: e.id, title: e.title, num: e.episode_num, ext: e.container_extension || 'mp4', plot: e.info && e.info.plot, img: e.info && e.info.movie_image, dur: e.info && e.info.duration }));
  });
  return { seasons, info: j.info || {} };
}

export async function vodInfo(a, id, bg) {
  if (a.demo) return {};
  try { const j = await maybeQuiet(bg, () => call(a, 'get_vod_info', '&vod_id=' + id)); return j.info || {}; } catch { return bg ? null : {}; }
}

// Fuseau horaire du serveur (pour les adresses de replay), lu une fois.
let tzMem = '';
export async function serverTz(a) {
  if (a.demo) return 'Europe/Paris';
  if (tzMem) return tzMem;
  try { const j = await call(a, ''); tzMem = (j.server_info && j.server_info.timezone) || 'UTC'; } catch { tzMem = 'UTC'; }
  return tzMem;
}

// Guide complet d'une chaîne (programmes passés compris) : [{ title, desc, start, end }] triés par heure de début.
// Garde en mémoire 20 min ; `bg` = demande de fond (recherche), espacée des autres appels.
const epgFullMem = new Map();
export const epgFullCached = (id) => { const h = epgFullMem.get(id); return h ? h.list : null; };
export async function epgFull(a, id, bg) {
  const hit = epgFullMem.get(id);
  if (hit && Date.now() - hit.at < 1200000) return hit.list;
  let list = [];
  if (a.demo) {
    // Démonstration : 4 jours de programmes fictifs, à partir de minuit il y a 3 jours.
    const T = ['Journal de 20h', 'Le grand match', 'Film du soir', 'Magazine de la santé', 'Concert en direct', 'Documentaire nature', 'Météo', 'Série policière', 'Jeu télévisé', 'Dessin animé'];
    let t = Math.floor(Date.now() / 86400000) * 86400 - 3 * 86400, i = id;
    const end = Math.floor(Date.now() / 1000) + 6 * 3600;
    while (t < end) { const len = 1800 + ((i * 7) % 5) * 900; list.push({ title: T[i % T.length], desc: 'Description de démonstration du programme.', start: t, end: t + len }); t += len; i += 3; }
  } else {
    const j = await maybeQuiet(bg, () => call(a, 'get_simple_data_table', '&stream_id=' + id));
    const dec = (s) => { try { return decodeURIComponent(escape(atob(s))); } catch { return s || ''; } };
    list = (j.epg_listings || []).map((e) => ({ title: dec(e.title), desc: dec(e.description), start: +e.start_timestamp, end: +e.stop_timestamp }))
      .filter((e) => e.title && e.end > e.start).sort((x, y) => x.start - y.start);
  }
  epgFullMem.set(id, { list, at: Date.now() });
  return list;
}

export async function shortEpg(a, id) {
  if (a.demo) {
    // Démonstration : un programme fictif, pour voir l'affichage (titre, horaires, avancement).
    const T = ['Journal de 20h', 'Le grand match', 'Film du soir', 'Magazine de la santé', 'Concert en direct', 'Documentaire nature'];
    const now = Math.floor(Date.now() / 1000), len = 3600 + (id % 4) * 900, off = 600 + (id * 377) % (len - 900);
    return { title: T[id % T.length], start: now - off, end: now - off + len };
  }
  try {
    const j = await quiet(() => call(a, 'get_short_epg', `&stream_id=${id}&limit=2`));
    const e = (j.epg_listings || [])[0];
    if (!e) return null;
    const dec = (s) => { try { return decodeURIComponent(escape(atob(s))); } catch { return s; } };
    return { title: dec(e.title), start: +e.start_timestamp, end: +e.stop_timestamp };
  } catch { return null; }
}

export function streamUrl(a, item, settings) {
  if (item.type === 'replay') return item.url;
  if (a.demo) return 'https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8';
  const b = `${base(a)}`;
  const c = `${encodeURIComponent(a.user)}/${encodeURIComponent(a.pass)}`;
  if (item.type === 'live') return `${b}/live/${c}/${item.id}.${settings.liveFormat}`;
  if (item.type === 'movie') return `${b}/movie/${c}/${item.id}.${item.ext}`;
  return `${b}/series/${c}/${item.id}.${item.ext}`;
}
export const proxied = px;

// ---------- démo (aucun serveur requis) ----------
const T = ['Nova', 'Écho', 'Zénith', 'Horizon', 'Aurore', 'Vertige', 'Mirage', 'Orbite', 'Cobalt', 'Éclipse', 'Phénix', 'Solstice', 'Rafale', 'Lumen', 'Atlas', 'Nomade', 'Cyclone', 'Opale', 'Tempête', 'Vortex'];
const mk = (type, n, cats) => Array.from({ length: n }, (_, i) => ({
  type, id: i + 1, name: `${T[i % T.length]} ${type === 'live' ? 'TV ' + (i + 1) : (2000 + (i * 7) % 25)}`, cat: i % cats.length, catName: cats[i % cats.length],
  rating: 5 + ((i * 13) % 50) / 10, added: 1700000000 - i * 5000, ext: 'mp4', plot: 'Un synopsis de démonstration pour tester la mise en page et la navigation.',
  hue: (i * 47) % 360,
}));
// Démo : certaines chaînes existent en HD, Full HD et 4K (la première aussi en HDR) en plus de la version standard.
function withQualities(live) {
  const extra = [];
  [0, 3, 7, 12, 20].forEach((i, n) => ['HD', 'FHD', '4K'].concat(n === 0 ? ['HDR (Résolution Exclus)'] : []).forEach((t, k) => extra.push({ ...live[i], id: 1000 + n * 10 + k, name: live[i].name + ' ' + t })));
  return live.concat(extra);
}
// Démo : certains films existent aussi en 4K, en multi-pistes ou en version sous-titrée.
function withVersions(movies) {
  const extra = [];
  [[0, ' 4K'], [0, ' MULTI'], [3, ' FHD'], [3, ' VOSTFR'], [7, ' 4K HDR']].forEach(([i, t], n) => extra.push({ ...movies[i], id: 2000 + n, name: movies[i].name + t }));
  return movies.concat(extra);
}
function demoCatalog() {
  return {
    live: withQualities(mk('live', 60, ['Cinéma', 'Sport', 'Actualités', 'Enfants', 'Musique'])).map((x) => ({ ...x, arch: x.id % 3 === 0 ? 0 : 3 })),
    movies: withVersions(mk('movie', 80, ['Action', 'Science-fiction', 'Comédie', 'Drame', 'Thriller'])),
    series: mk('series', 50, ['Séries SF', 'Policier', 'Fantastique']),
  };
}
function demoSeries() {
  const seasons = {};
  [1, 2].forEach((s) => (seasons[s] = Array.from({ length: 6 }, (_, i) => ({ id: s * 100 + i, title: `Épisode ${i + 1}`, num: i + 1, ext: 'mp4', plot: 'Résumé de démonstration.', dur: '45 min' }))));
  return { seasons, info: {} };
}

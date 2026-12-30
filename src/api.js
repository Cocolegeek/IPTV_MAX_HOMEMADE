// Client API Xtream Codes + données de démo.
import { CapacitorHttp } from '@capacitor/core';
import { fillLogos } from './logos.js';
import { account } from './store.js';
import { isNative } from './native.js';
import { readInfo, trouble, keepInfo } from './subscription.js';
import { groupLive, groupMovies, groupSeries, liveCat } from './quality.js';
import { demoVod, demoEpisodes } from './demovod.js';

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

// Android : cause exacte d'une connexion ratée, d'après la classe de l'exception Java (jamais son message : il peut contenir l'adresse et les identifiants).
export function netCause(e) {
  const c = String((e && e.code) || '');
  if (e && e.message === 'délai') return 'aucune réponse en une minute';
  if (/UnknownHost/.test(c)) return 'adresse introuvable depuis ce réseau. Vérifie l’adresse, ou essaie en Wi-Fi puis en 4G/5G (' + c + ')';
  if (/SSL|Certificate|CertPath/.test(c)) return 'connexion sécurisée refusée (certificat du serveur). Vérifie la date du téléphone, ou l’adresse donnée par ton fournisseur (' + c + ')';
  if (/SocketTimeout/.test(c)) return 'le serveur ne répond pas (délai dépassé). Essaie en Wi-Fi puis en 4G/5G (' + c + ')';
  if (/ConnectException|NoRouteToHost/.test(c)) return 'connexion refusée. Vérifie l’adresse et le port (' + c + ')';
  if (/SocketException|EOFException|ProtocolException/.test(c)) return 'connexion coupée par le serveur. Patiente quelques minutes (' + c + ')';
  return /^[A-Za-z]{3,40}Exception$/.test(c) ? c : '';
}

// Android : `fetch` passe par un intermédiaire de Capacitor qui avale l'erreur (la page ne reçoit que « Failed to fetch »). À la connexion seulement,
// un unique second appel par l'autre voie, qui donne la classe de l'exception, permet de dire ce qui bloque.
async function realCause(url) {
  try {
    const { status: n } = await CapacitorHttp.request({ method: 'GET', url, responseType: 'text', connectTimeout: 10000, readTimeout: 10000, disableRedirects: true });
    if (n >= 300 && n < 400) return 'il renvoie vers une autre adresse (HTTP ' + n + '). Demande la nouvelle adresse à ton fournisseur';
    return n >= 400 ? 'refus (HTTP ' + n + ')' : '';
  } catch (e) { return netCause(e); }
}

// Réponse d'erreur du serveur, en clair : ce qui se passe et quoi faire.
export function httpCause(n) {
  if (n === 401 || n === 403) return 'Le serveur refuse l’accès (HTTP ' + n + ') : vérifie tes identifiants et la date de fin de ton abonnement';
  if (n === 404) return 'Rien à cette adresse (HTTP 404) : vérifie l’URL du serveur';
  if (n >= 500 && n < 600) return 'Le serveur de ton fournisseur est en panne ou surchargé (HTTP ' + n + ') : réessaie dans quelques minutes';
  return 'Le serveur refuse la connexion (HTTP ' + n + ') : réessaie dans quelques minutes, ou demande à ton fournisseur';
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
    const why = netCause(e) || (isNative && !action ? await realCause(url) : '');
    if (why) throw new Error('Serveur injoignable : ' + why);
    throw new Error('Serveur injoignable (ou connexion coupée par le serveur), vérifie l’adresse et ta connexion, ou patiente quelques minutes');
  }
  if (!r.ok) {
    const body = await r.text().catch(() => '');
    // Les messages du proxy sont courts et en texte brut : on les affiche tels quels.
    // Seuls les messages connus du Worker sont repris : un autre texte pourrait contenir les identifiants.
    if (/^(URL invalide|Protocole refusé|ALLOWED_HOSTS non configuré|Serveur injoignable|Hôte non autorisé : [\w.\-\[\]:]+)$/.test(body)) throw new Error(body);
    // Version web : le fournisseur refuse souvent les navigateurs et les adresses du proxy (403) alors que l'application passe.
    if (r.status === 403 && !isNative && !desktop) throw new Error('Le fournisseur refuse la version web (HTTP 403), alors que ton abonnement est peut-être valide. Utilise l’application Android, Windows, Mac ou Linux (page Télécharger).');
    throw new Error(httpCause(r.status));
  }
  try { return await r.json(); } catch { throw new Error('Réponse inattendue : est-ce bien un serveur Xtream ?'); }
}

export async function login(a) {
  const j = await call(a, '');
  const info = readInfo(j), t = trouble(info);
  if (!t && (!j.user_info || +j.user_info.auth === 0)) throw new Error('Identifiants refusés : vérifie le nom d’utilisateur et le mot de passe (majuscules comprises)');
  keepInfo(info);
  if (t) throw Object.assign(new Error(t), { account: true });
  return info;
}

/**
 * Écran de connexion : `login`, puis la même adresse en http si https échoue (beaucoup de fournisseurs ne servent que http, avec un lien donné en https).
 * `a.server` devient l'adresse qui a marché. Un refus du compte lui-même (identifiants, abonnement) est une vraie réponse : pas de second essai.
 */
export async function connect(a, onHttp = () => {}, patience = 15000) {
  if (!/^https:/i.test(a.server)) return login(a);
  const answered = (e) => e.account || /^Identifiants refusés/.test(e.message);
  const first = login(a);
  try { return await Promise.race([first, new Promise((_, no) => setTimeout(() => no(new Error('lent')), patience))]); } catch (e) { if (answered(e)) throw e; }
  onHttp();
  const b = { ...a, server: a.server.replace(/^https:/i, 'http:') };
  let info;
  try { info = await login(b); } catch (e) { if (answered(e)) throw e; return first; } // les deux échouent : c'est la cause de l'adresse saisie qui compte
  first.catch(() => {});
  a.server = b.server;
  return info;
}

const group = (cats, items) => {
  const names = {};
  (cats || []).forEach((c) => (names[c.category_id] = c.category_name));
  items.forEach((i) => (i.catName = names[i.cat] || 'Autres'));
};

export async function loadCatalog(a, onProgress = () => {}) {
  if (a.demo && a.m3u) return loadM3u(a.m3u);
  if (a.demo) { const d = demoCatalog(); return { live: groupLive(d.live), movies: groupMovies(d.movies), series: groupSeries(d.series), q: 5 }; }
  // Deux vagues : les trois petites listes de catégories, puis les trois grosses listes en parallèle (ni 6 d'un coup, ni 3 à la suite).
  // onProgress(message, fraction 0-1, étape) alimente l'écran d'installation (étapes : 0 connexion et catégories, 1 grosses listes, 2 accueil : voir `startInstall`).
  onProgress('Connexion au serveur…', 0.04, 0);
  const [lc, vc, sc] = await Promise.all([call(a, 'get_live_categories'), call(a, 'get_vod_categories'), call(a, 'get_series_categories')]);
  onProgress('Chaînes, films et séries…', 0.15, 1);
  let done = 0;
  const track = (p) => p.then((v) => { onProgress('Chaînes, films et séries…', 0.15 + ++done * 0.25, 1); return v; });
  const [ls, vs, ss] = await Promise.all([track(call(a, 'get_live_streams')), track(call(a, 'get_vod_streams')), track(call(a, 'get_series'))]);
  const live = (ls || []).map((x) => ({ type: 'live', id: x.stream_id, name: x.name, icon: x.stream_icon, cat: x.category_id, epg: x.epg_channel_id, arch: +x.tv_archive ? Math.max(1, +x.tv_archive_duration || 1) : 0 }));
  const yearOf = (d) => { const y = String(d || '').slice(0, 4); return /^(19|20)\d\d$/.test(y) ? y : ''; }; // année de sortie (saison 1) donnée par la liste des séries
  const tmdbOf = (x) => (+x.tmdb > 0 ? { tid: +x.tmdb } : {}); // numéro TMDB donné par le serveur : réunit les versions et trouve la bonne fiche
  const movies = (vs || []).map((x) => ({ type: 'movie', id: x.stream_id, name: x.name, poster: x.stream_icon, cat: x.category_id, rating: +x.rating || 0, added: +x.added || 0, ext: x.container_extension || 'mp4', ...tmdbOf(x) }));
  const series = (ss || []).map((x) => ({ type: 'series', id: x.series_id, name: x.name, poster: x.cover, backdrop: (x.backdrop_path || [])[0], plot: x.plot, cat: x.category_id, rating: +x.rating || 0, added: +x.last_modified || 0, year: yearOf(x.releaseDate || x.release_date), ...tmdbOf(x) }));
  group(lc, live); group(vc, movies); group(sc, series);
  live.forEach((x) => (x.catName = liveCat(x.catName))); // « FR TV SD », « FR TV HD »… : une seule catégorie
  await fillLogos(live);
  // Une chaîne en plusieurs qualités (HD, FHD, 4K…) n'occupe qu'une case ; le lecteur propose les qualités.
  // Un film ou une série en plusieurs versions (4K, Full HD, multi-pistes, VF…) n'occupe aussi qu'une affiche.
  return { live: groupLive(live), movies: groupMovies(movies), series: groupSeries(series), q: 5 };
}

// Appels d'arrière-plan (programme en cours, fiches pour les bannières) : un seul à la fois, espacés, et suspendus 10 minutes
// si le serveur coupe la connexion. Un serveur IPTV qui reçoit trop de requêtes d'un coup peut bloquer l'adresse IP un moment.
// Les programmes des chaînes affichées (`soon`) passent devant le reste (guide sport, fiches), avec une pause plus courte. Au plus 2,5 appels par seconde (30 déc. : 486 appels en 100 s
// ont peut-être fait bloquer l'adresse chez le fournisseur) : ne pas réduire ces pauses.
const bgQ = [];
let bgOn = false;
let bgPause = 0;
const pause = (ms) => new Promise((r) => setTimeout(r, ms));
async function bgRun() {
  if (bgOn) return;
  bgOn = true;
  for (let j; (j = bgQ.shift());) { await j.run(); await pause(j.soon ? 400 : 1200); }
  bgOn = false;
}
function quiet(fn, soon) {
  return new Promise((ok, ko) => {
    const run = async () => {
      if (Date.now() < bgPause) return ko(new Error('pause'));
      try { ok(await fn()); } catch (e) { if (/injoignable|délai/.test(e.message)) bgPause = Date.now() + 600000; ko(e); }
    };
    let at = bgQ.length;
    if (soon) { at = bgQ.findIndex((x) => !x.soon); if (at < 0) at = bgQ.length; }
    bgQ.splice(at, 0, { run, soon: !!soon }); bgRun();
  });
}
const maybeQuiet = (bg, fn) => (bg ? quiet(fn) : fn());

export async function seriesInfo(a, id, bg) {
  if (a.demo) return a.m3u ? demoEpisodes(id, m3uUrls) : demoSeries();
  const j = await maybeQuiet(bg, () => call(a, 'get_series_info', '&series_id=' + id));
  const seasons = {};
  Object.entries(j.episodes || {}).forEach(([s, eps]) => {
    seasons[s] = eps.map((e) => ({ id: e.id, title: e.title, num: e.episode_num, ext: e.container_extension || 'mp4', plot: e.info && e.info.plot, img: e.info && e.info.movie_image, dur: e.info && e.info.duration, ...(e.info && +e.info.bitrate > 0 ? { bitrate: +e.info.bitrate, duration_secs: +e.info.duration_secs || 0 } : {}) }));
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

const decEpg = (s) => { try { return decodeURIComponent(escape(atob(s))); } catch { return s; } };
// Programme d'une chaîne : le programme en cours et les suivants (un seul appel au serveur, `limit` programmes).
// `strict` : null (et non une liste vide) quand le serveur ne répond pas, pour ne pas retenir un échec.
export async function epgList(a, id, limit = 8, strict) {
  const now = Math.floor(Date.now() / 1000);
  if (a.demo) {
    const T = ['Journal de 20h', 'Le grand match', 'Film du soir', 'Magazine de la santé', 'Concert en direct', 'Documentaire nature', 'Série du soir', 'Météo et infos'];
    let t = now - 900 - (id % 4) * 600;
    return T.slice(0, limit).map((_, i) => { const title = T[(id + i) % T.length], start = t, end = t + 2400 + ((id + i) % 3) * 900; t = end; return { title, desc: 'Description de démonstration pour ' + title + '.', start, end }; });
  }
  try {
    const j = await quiet(() => call(a, 'get_short_epg', `&stream_id=${id}&limit=${limit}`), true);
    return (j.epg_listings || []).map((e) => ({ title: decEpg(e.title), desc: decEpg(e.description || ''), start: +e.start_timestamp, end: +e.stop_timestamp })).filter((e) => e.end > now && e.end > e.start);
  } catch { return strict ? null : []; }
}

// Guide complet d'une chaîne, sur plusieurs jours (utilisé pour relier les matchs aux chaînes). null si le serveur ne répond pas.
export async function epgDays(a, id) {
  if (a.demo) return [];
  try {
    const j = await quiet(() => call(a, 'get_simple_data_table', `&stream_id=${id}`)), now = Date.now() / 1000;
    return (j.epg_listings || []).filter((e) => +e.stop_timestamp > now - 3600).map((e) => ({ title: decEpg(e.title || ''), desc: decEpg(e.description || ''), start: +e.start_timestamp, end: +e.stop_timestamp })).filter((e) => e.end > e.start);
  } catch { return null; }
}

export function streamUrl(a, item, settings) {
  if (a.demo) return (a.m3u && m3uUrls.get(item.type + item.id)) || 'https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8';
  const b = `${base(a)}`;
  const c = `${encodeURIComponent(a.user)}/${encodeURIComponent(a.pass)}`;
  if (item.type === 'live') return `${b}/live/${c}/${item.id}.${settings.liveFormat}`;
  if (item.type === 'movie') return `${b}/movie/${c}/${item.id}.${item.ext}`;
  return `${b}/series/${c}/${item.id}.${item.ext}`;
}
export const proxied = px;

// ---------- démo avec une vraie playlist M3U (essais personnels : « demo » dans le champ serveur) ----------
export const DEMO_M3U = 'https://iptv-org.github.io/iptv/countries/fr.m3u';
const m3uUrls = new Map();
export function parseM3u(text) {
  const out = [];
  let cur = null;
  String(text).split(/\r?\n/).forEach((raw) => {
    const l = raw.trim();
    if (l.startsWith('#EXTINF')) {
      const at = (k) => { const m = l.match(new RegExp(k + '="([^"]*)"')); return m ? m[1] : ''; };
      cur = { name: l.slice(l.lastIndexOf(',') + 1).trim(), icon: at('tvg-logo'), group: at('group-title').split(';')[0], epg: at('tvg-id') };
    } else if (cur && /^https?:\/\//i.test(l)) { out.push({ ...cur, url: l }); cur = null; }
  });
  return out;
}
async function loadM3u(src) {
  const url = src;
  const desktop = window.fluxDesktop;
  let body;
  if (desktop && desktop.http) { const r = await desktop.http(url); if (r.error) throw new Error('Playlist injoignable (' + r.error + ')'); body = r.body; }
  else { const r = await fetch(px(url)); if (!r.ok) throw new Error('Playlist injoignable (HTTP ' + r.status + ')'); body = await r.text(); }
  const cats = [];
  m3uUrls.clear();
  const live = parseM3u(body).map((x, i) => {
    const g = x.group || 'Autres';
    let c = cats.indexOf(g); if (c < 0) c = cats.push(g) - 1;
    m3uUrls.set('live' + (i + 1), x.url);
    return { type: 'live', id: i + 1, name: x.name, icon: x.icon, cat: c, catName: g, epg: x.epg, arch: 0 };
  });
  await fillLogos(live);
  const vod = demoVod(m3uUrls);
  return { live: groupLive(live), movies: groupMovies(vod.movies), series: groupSeries(vod.series), q: 5 };
}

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

const { chromium } = require('playwright');
const fs = require('fs'), cp = require('child_process'), crypto = require('crypto');
const T = JSON.parse(fs.readFileSync('/tmp/cap/tmdb.json'));
// Fichiers de travail (données TMDB et ESPN, cache, images) : /tmp/cap.
const now = Math.floor(Date.now() / 1000);
const img = (p, w) => 'https://image.tmdb.org/t/p/' + w + p;
const G = { 28: 'Action', 12: 'Aventure', 16: 'Animation', 35: 'Comédie', 80: 'Policier', 18: 'Drame', 878: 'Science-fiction', 27: 'Horreur', 53: 'Thriller', 14: 'Fantastique', 10751: 'Famille', 10765: 'Science-fiction', 10759: 'Action' };
const mcats = [...new Set(T.movie.map((m) => G[m.genre_ids[0]] || 'Drame'))], scats = [...new Set(T.tv.map((m) => G[m.genre_ids[0]] || 'Drame'))];
const vod = T.movie.map((m, i) => ({ stream_id: 100 + i, name: m.title + ' (' + (m.release_date || '').slice(0, 4) + ')', stream_icon: img(m.poster_path, 'w342'), category_id: 'm' + mcats.indexOf(G[m.genre_ids[0]] || 'Drame'), rating: m.vote_average.toFixed(1), added: now - i * 5000, container_extension: 'mp4', tmdb: m.id }));
const ser = T.tv.map((m, i) => ({ series_id: 500 + i, name: m.name, cover: img(m.poster_path, 'w342'), backdrop_path: m.backdrop_path ? [img(m.backdrop_path, 'w780')] : [], plot: m.overview, category_id: 's' + scats.indexOf(G[m.genre_ids[0]] || 'Drame'), rating: m.vote_average.toFixed(1), last_modified: now - i * 7000, tmdb: m.id, releaseDate: m.first_air_date }));
const LIVE = [['FR| GÉNÉRALISTES', ['TF1', 'France 2', 'France 3', 'Canal+', 'France 5', 'M6', 'Arte', 'C8', 'W9', 'TMC', 'TFX', 'France 4', 'CSTAR', 'Gulli']],
  ['FR| SPORT', ['Canal+ Sport', 'Canal+ Foot', 'beIN Sports 1', 'beIN Sports 2', 'beIN Sports 3', 'Eurosport 1', 'Eurosport 2', 'RMC Sport 1', 'L\'Equipe', 'DAZN 1', 'Ligue 1+', 'Canal+ Sport 360']],
  ['FR| CINÉMA', ['Canal+ Cinéma', 'OCS', 'Ciné+ Premier', 'Paramount Channel', 'TCM Cinéma']],
  ['FR| INFO', ['BFM TV', 'CNews', 'LCI', 'Franceinfo', 'Euronews']],
  ['FR| ENFANTS', ['Disney Channel', 'Nickelodeon', 'Cartoon Network', 'Boomerang']]];
const ICONS = require('/tmp/cap/logos.json'); let n = 0; const live = [], lcats = LIVE.map(([name], i) => ({ category_id: 'l' + i, category_name: name }));
LIVE.forEach(([, l], c) => l.forEach((name) => live.push({ stream_id: ++n, name: name + ' HD', stream_icon: ICONS[name] || '', category_id: 'l' + c, epg_channel_id: '', tv_archive: 0 })));
const SHOWS = {
  0: [['Le 20 heures', 'Journal'], ['Koh-Lanta', 'Divertissement'], ['HPI', 'Série'], ['Météo', ''], ['Les Enfoirés', 'Concert'], ['Enquête d\'action', 'Magazine'], ['Envoyé spécial', 'Magazine'], ['Des racines et des ailes', 'Documentaire'], ['Le Bureau des légendes', 'Série'], ['Capital', 'Magazine'], ['Le Grand Échiquier', 'Culture'], ['Quotidien', 'Talk-show'], ['Les Bronzés font du ski', 'Film'], ['Enquêtes criminelles', 'Magazine']],
  1: [['Premier League : Liverpool - Manchester City', 'Football'], ['Top 14 : Toulouse - La Rochelle', 'Rugby'], ['Ligue des champions', 'Football'], ['NBA : Lakers - Celtics', 'Basket'], ['ATP 500 : demi-finale', 'Tennis'], ['Formule 1 : essais libres', 'Auto'], ['Canal Football Club', 'Magazine']],
  2: [['Dune : Deuxième partie', 'Film'], ['Anatomie d\'une chute', 'Film'], ['Le Comte de Monte-Cristo', 'Film'], ['Top Gun : Maverick', 'Film']],
  3: [['Le direct', 'Info'], ['Édition spéciale', 'Info'], ['Le grand entretien', 'Info'], ['La météo', '']],
  4: [['Bluey', 'Animation'], ['Phinéas et Ferb', 'Animation'], ['Bob l\'éponge', 'Animation'], ['Miraculous', 'Animation']],
};
const b64 = (s) => Buffer.from(s, 'utf8').toString('base64');
function epg(id, limit, back) {
  const ch = live[id - 1]; if (!ch) return [];
  const c = +ch.category_id.slice(1), l = SHOWS[c];
  let t = now - 600 - (id * 730) % 3000 - (back || 0);
  return Array.from({ length: limit }, (_, i) => { const [title, desc] = l[(id * 3 + i) % l.length], dur = [1800, 2700, 3600, 5400][(id + i) % 4], s = t; t += dur; return { title: b64(title), description: b64(desc), start_timestamp: s, stop_timestamp: s + dur }; });
}
const EV = require('/tmp/cap/events.json');
function withEvents(id) {
  const ch = live[id - 1], base = epg(id, 30, 7200); if (!ch || ch.category_id !== 'l1') return base;
  const name = ch.name.replace(' HD', '');
  const mine = { 'Canal+ Sport': ['Top 14'], 'Canal+ Foot': ['Top 14'], 'Canal+ Sport 360': ['Top 14'], 'beIN Sports 1': ['NBA'], 'beIN Sports 2': ['NBA'], 'beIN Sports 3': ['Champions Cup'], 'RMC Sport 1': ['Champions Cup'] }[name] || [];
  const k = ['Canal+ Sport', 'Canal+ Foot', 'Canal+ Sport 360'].indexOf(name), j = ['beIN Sports 1', 'beIN Sports 2'].indexOf(name);
  let ev = EV.filter((e) => mine.includes(e[0])).filter((e, i) => (e[0] === 'Top 14' ? i % 3 === k : e[0] === 'NBA' ? i % 2 === j : true));
  if (name === 'Eurosport 1') ev = [['United Cup', 'France - Italie', now + 14 * 3600], ['United Cup', 'États-Unis - Espagne', now + 38 * 3600]];
  const add = ev.map(([c, m, t]) => ({ title: b64((c === 'NBA' ? 'Basket : NBA · ' : c === 'United Cup' ? 'Tennis : United Cup · ' : 'Rugby : ' + c + ' · ') + m), description: b64(m), start_timestamp: t, stop_timestamp: t + 7200 }));
  return base.filter((p) => !add.some((a) => p.start_timestamp < a.stop_timestamp && p.stop_timestamp > a.start_timestamp)).concat(add).sort((a, b) => a.start_timestamp - b.start_timestamp);
}
function api(u) {
  const a = u.searchParams.get('action');
  if (!a) return { user_info: { auth: 1, status: 'Active', exp_date: String(now + 300 * 86400), max_connections: '3', active_cons: '0' }, server_info: { timezone: 'Europe/Paris' } };
  if (a === 'get_live_categories') return lcats;
  if (a === 'get_vod_categories') return mcats.map((x, i) => ({ category_id: 'm' + i, category_name: x }));
  if (a === 'get_series_categories') return scats.map((x, i) => ({ category_id: 's' + i, category_name: x }));
  if (a === 'get_live_streams') return live;
  if (a === 'get_vod_streams') return vod;
  if (a === 'get_series') return ser;
  if (a === 'get_short_epg') return { epg_listings: epg(+u.searchParams.get('stream_id'), +u.searchParams.get('limit') || 8) };
  if (a === 'get_simple_data_table') return { epg_listings: withEvents(+u.searchParams.get('stream_id')) };
  if (a === 'get_series_info') {
    const s = ser[+u.searchParams.get('series_id') - 500], se = T.seasons[s.tmdb] || [], episodes = {};
    se.forEach((x) => { episodes[x.season_number] = x.episodes.map((e) => ({ id: s.series_id * 1000 + x.season_number * 100 + e.episode_number, title: e.name, episode_num: e.episode_number, container_extension: 'mp4', info: { plot: e.overview, movie_image: e.still_path ? img(e.still_path, 'w300') : '', duration: '00:' + (e.runtime || 45) + ':00' } })); });
    return { episodes, info: { plot: s.plot, cover: s.cover } };
  }
  if (a === 'get_vod_info') return { info: {} };
  return [];
}
fs.mkdirSync('/tmp/cap/cache', { recursive: true });
function fetchCurl(url) {
  return new Promise((ok) => {
    const f = '/tmp/cap/cache/' + crypto.createHash('md5').update(url).digest('hex');
    const done = () => { try { const [code, type] = fs.readFileSync(f + '.h', 'utf8').split('\n'); ok({ status: +code || 502, body: fs.readFileSync(f), headers: { 'content-type': type || 'application/octet-stream', 'access-control-allow-origin': '*' } }); } catch { ok(null); } };
    if (fs.existsSync(f + '.h')) return done();
    cp.execFile('curl', ['-sL', '-m', '25', '-A', 'Mozilla/5.0', '-o', f, '-w', '%{http_code}\n%{content_type}', url], (e, out) => { if (!e) fs.writeFileSync(f + '.h', out); done(); });
  });
}
const DEVICES = {
  tv: { viewport: { width: 960, height: 540 }, deviceScaleFactor: 8 / 3, userAgent: 'Mozilla/5.0 (Linux; Android 11; BRAVIA 4K) AppleWebKit/537.36 Chrome/120 Safari/537.36 SmartTV' },
  pc: { viewport: { width: 1280, height: 800 }, deviceScaleFactor: 2 },
  phone: { viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, hasTouch: true, isMobile: true, userAgent: 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 Chrome/120 Mobile Safari/537.36' },
};
async function open(name, profiles) {
  const browser = await chromium.launch();
  const context = await browser.newContext({ ...DEVICES[name], locale: 'fr-FR', timezoneId: 'Europe/Paris', serviceWorkers: 'block' });
  await context.route('**/*', async (r) => {
    const u = new URL(r.request().url());
    if (u.hostname === 'localhost') return r.continue();
    if (u.hostname === 'tv.demo.local') return u.pathname.endsWith('player_api.php') ? r.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify(api(u)) }) : r.abort();
    if (r.request().method() !== 'GET' || /workers\.dev|github\.com/.test(u.hostname)) return r.abort();
    const res = await fetchCurl(u.href); return res ? r.fulfill(res) : r.abort();
  });
  const prog = {};
  [[100, .34], [102, .62], [108, .18], [113, .5], [105, .75]].forEach(([id, p], i) => (prog['movie' + id] = { t: 7200 * p, d: 7200, at: Date.now() - i * 60000 }));
  await context.addInitScript(([prog, profiles]) => {
    if (sessionStorage.getItem('init')) return; sessionStorage.setItem('init', '1');
    const s = (k, v) => localStorage.setItem(k, JSON.stringify(v));
    s('acct', { server: 'http://tv.demo.local', user: 'demo', pass: 'demo' });
    s('settings', { intro: false, sync: false });
    s('prog', prog); s('seenNotes', 'x');
    s('liveRecent', [[1, 'TF1 HD'], [4, 'Canal+ HD'], [17, 'beIN Sports 1 HD'], [2, 'France 2 HD']].map(([id, name]) => ({ type: 'live', id, name, cat: 'l0' })));
    if (profiles) s('profiles', profiles);
  }, [prog, profiles]);
  const page = await context.newPage();
  page.on('pageerror', (e) => console.log(name, 'ERR', e.message));
  await page.goto('http://localhost:4180/?nointro&nosw');
  return { browser, page };
}
module.exports = { open, T, sleep: (ms) => new Promise((ok) => setTimeout(ok, ms)) };

// Fournisseur simulé pour mesurer la charge que l'appli lui envoie : catalogue réaliste (1500 chaînes dont du sport, 300 séries),
// compteur d'appels par action, limite d'appels (LIMITE par fenêtre de 10 s, au-delà : refus 429 pendant 60 s, flux compris) et une seule
// connexion vidéo à la fois. `node tools/testbed/charge.mjs` puis ouvrir l'appli sur ce serveur ; Ctrl-C affiche le bilan.
import http from 'node:http';

const PORT = +(process.env.PORT || 8766), LIMITE = +(process.env.LIMITE || 60);
const calls = {}, t0 = Date.now(), win = [];
let banUntil = 0, bans = 0, refused = 0, streams = 0, streamRefused = 0;
const sport = ['L1+ 1', 'L1+ 2', 'Canal+ Sport', 'beIN SPORTS 1', 'beIN SPORTS 2', 'RMC Sport 1', 'DAZN 1', 'ESPN', 'Sky Sports', 'NBA League Pass 1'];
const live = Array.from({ length: 1500 }, (_, i) => ({ stream_id: 1000 + i, name: i < 120 ? `FR : ${sport[i % sport.length]} ${i}` : `CH ${i}`, category_id: i < 120 ? '1' : String(2 + (i % 8)), stream_icon: '' }));
const cats = (n, p) => Array.from({ length: n }, (_, i) => ({ category_id: String(i + 1), category_name: p + (i === 0 && p === 'LIVE ' ? 'SPORT' : i) }));
const now = () => Math.floor(Date.now() / 1000);
const epg = () => ({ epg_listings: Array.from({ length: 12 }, (_, i) => ({ title: Buffer.from('Programme ' + i).toString('base64'), description: '', start_timestamp: String(now() - 900 + i * 1800), stop_timestamp: String(now() + 900 + i * 1800) })) });
function api(q) {
  switch (q.get('action')) {
    case 'get_live_categories': return cats(9, 'LIVE ');
    case 'get_vod_categories': return cats(5, 'FILMS ');
    case 'get_series_categories': return cats(5, 'SERIES ');
    case 'get_live_streams': return live;
    case 'get_vod_streams': return Array.from({ length: 800 }, (_, i) => ({ stream_id: 5000 + i, name: 'Film ' + i, category_id: String(1 + (i % 5)), container_extension: 'mp4', added: String(now() - i) }));
    case 'get_series': return Array.from({ length: 300 }, (_, i) => ({ series_id: 9000 + i, name: 'Série ' + i, category_id: String(1 + (i % 5)), last_modified: String(now() - i) }));
    case 'get_series_info': return { info: {}, episodes: { 1: Array.from({ length: 10 }, (_, i) => ({ id: 20000 + i, title: 'Ep ' + i, episode_num: i + 1, container_extension: 'mp4', info: {} })) } };
    case 'get_short_epg': case 'get_simple_data_table': return epg();
    case 'get_vod_info': return { info: {} };
    default: return { user_info: { auth: 1, status: 'Active' }, server_info: { timezone: 'Europe/Paris' } };
  }
}
const server = http.createServer((req, res) => {
  const u = new URL(req.url, 'http://x'), t = Date.now(), h = { 'access-control-allow-origin': '*' };
  while (win.length && t - win[0] > 10000) win.shift();
  win.push(t);
  if (win.length > LIMITE && t > banUntil) { banUntil = t + 60000; bans++; console.log(`[charge] LIMITE dépassée à ${((t - t0) / 1000).toFixed(0)} s : refus pendant 60 s`); }
  if (t < banUntil) { refused++; if (/^\/(live|movie|series)\//.test(u.pathname)) streamRefused++; res.writeHead(429, h); return res.end('Too many requests'); }
  if (u.pathname === '/player_api.php') {
    const a = u.searchParams.get('action') || 'login'; calls[a] = (calls[a] || 0) + 1;
    res.writeHead(200, { ...h, 'content-type': 'application/json' }); return res.end(JSON.stringify(api(u.searchParams)));
  }
  if (/^\/(live|movie|series)\//.test(u.pathname)) {
    calls.flux = (calls.flux || 0) + 1;
    if (streams >= 1) { streamRefused++; res.writeHead(509, h); return res.end('max connections'); }
    streams++; res.writeHead(200, { ...h, 'content-type': 'video/mp2t' }); res.on('close', () => streams--); return;
  }
  res.writeHead(404, h); res.end();
});
const bilan = () => { const s = (Date.now() - t0) / 1000; console.log(`[charge] ${s.toFixed(0)} s, appels :`, JSON.stringify(calls), `total ${Object.values(calls).reduce((a, b) => a + b, 0)} (${(Object.values(calls).reduce((a, b) => a + b, 0) / s).toFixed(2)}/s), blocages ${bans}, refus ${refused}`); };
process.on('SIGINT', () => { bilan(); process.exit(0); });
setInterval(bilan, 30000);
server.listen(PORT, '0.0.0.0', () => console.log('[charge] prêt sur ' + PORT + ', limite ' + LIMITE + ' appels / 10 s'));

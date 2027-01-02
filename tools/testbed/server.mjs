// Faux serveur Xtream pour les essais : chaînes, films et série en vidéos fabriquées par ffmpeg (rien de protégé, aucun compte réel).
//   node tools/testbed/server.mjs            puis, dans l'application : serveur http://<adresse>:8765, identifiant demo, mot de passe demo
import http from 'node:http';
import { execFileSync } from 'node:child_process';
import { createReadStream, existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, basename } from 'node:path';

const PORT = +(process.env.PORT || 8765);
const DIR = process.env.MEDIA_DIR || join(tmpdir(), 'potimarron-testbed');
const SECONDS = 150; // assez long pour qu'une chaîne d'essai ne finisse pas pendant le test

// Un film par format : le nom dit ce qui est testé. `file: null` = fichier absent du serveur (404).
export const MOVIES = [
  { id: 101, name: 'Banc MP4 standard', ext: 'mp4', v: ['libx264'], a: ['aac'] },
  { id: 102, name: 'Banc MKV deux langues', ext: 'mkv', v: ['libx264'], a: ['aac', 'ac3'], subs: true },
  { id: 103, name: 'Banc MKV dernière génération', ext: 'mkv', v: ['libx265', '-tag:v', 'hvc1'], a: ['eac3'] },
  { id: 104, name: 'Banc AVI ancien', ext: 'avi', v: ['mpeg4'], a: ['libmp3lame'] },
  { id: 105, name: 'Banc WMV ancien', ext: 'wmv', v: ['wmv2'], a: ['wmav2'] },
  { id: 106, name: 'Banc fichier absent', ext: 'mp4', missing: true },
  // 25 min, une image clé toutes les 5 s, servi comme chez un fournisseur : redirection puis réponse lente (aperçu d'image pendant l'avance).
  { id: 107, name: 'Banc film long', ext: 'mkv', long: true },
];

// Chaînes : nom et programme en cours ('' = chaîne sans guide).
export const CHANNELS = [['Chaîne d’essai', 'Le journal du soir'], ['Banc sport 1', 'Football : Brighton - Arsenal, Premier League'], ['Banc sport 2', ''], ['Banc cinéma', 'Un long métrage au titre particulièrement étendu pour vérifier la coupure du texte à l’écran'], ['Banc découverte', 'Les grands fonds'], ['Banc info', 'Édition spéciale']];
// Vrai direct : liste HLS glissante (la chaîne d'essai garde sa liste complète), segments repris en boucle.
function sliding() {
  const src = readFileSync(join(DIR, 'live.m3u8'), 'utf8').split('\n');
  const segs = [];
  src.forEach((l, i) => { const m = /^#EXTINF:([\d.]+)/.exec(l); if (m) segs.push([+m[1], src[i + 1]]); });
  if (segs.length > 1 && segs[segs.length - 1][0] < segs[0][0]) segs.pop(); // dernier segment écourté
  const len = segs[0][0], last = Math.floor(Date.now() / 1000 / len), n = 15, first = last - n + 1; // 15 segments : de quoi reculer
  let out = `#EXTM3U\n#EXT-X-VERSION:3\n#EXT-X-TARGETDURATION:${Math.ceil(Math.max(...segs.map((x) => x[0])))}\n#EXT-X-MEDIA-SEQUENCE:${first}\n#EXT-X-DISCONTINUITY-SEQUENCE:${Math.floor((first - 1) / segs.length)}\n`;
  for (let k = first; k <= last; k++) { const g = segs[k % segs.length]; out += (k % segs.length === 0 ? '#EXT-X-DISCONTINUITY\n' : '') + `#EXTINF:${g[0]},\n${g[1]}\n`; }
  return out;
}

function ff(args) { execFileSync('ffmpeg', ['-loglevel', 'error', '-y', ...args], { stdio: 'inherit' }); }
function source(seconds, audios) {
  const a = ['-f', 'lavfi', '-i', `testsrc2=size=640x360:rate=25:duration=${seconds}`];
  for (let i = 0; i < audios; i++) a.push('-f', 'lavfi', '-i', `sine=frequency=${440 + 220 * i}:duration=${seconds}`);
  return a;
}
function build() {
  mkdirSync(DIR, { recursive: true });
  const srt = join(DIR, 's.srt');
  // Une réplique toutes les 2 s, comme un vrai film : VLC n'affiche pas une réplique commencée avant que sa piste soit choisie.
  const at = (s) => `00:${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')},000`;
  writeFileSync(srt, Array.from({ length: 75 }, (_, i) => `${i + 1}\n${at(i * 2)} --> ${at(i * 2 + 2)}\nSous-titre de test\n`).join('\n'));
  for (const m of MOVIES) {
    const out = join(DIR, `${m.id}.${m.ext}`);
    if (m.missing || existsSync(out)) continue;
    if (m.long) {
      const part = join(DIR, 'part.mkv');
      ff(['-f', 'lavfi', '-i', `testsrc2=size=1280x720:rate=25:duration=${SECONDS}`, '-f', 'lavfi', '-i', `sine=frequency=440:duration=${SECONDS}`, '-c:v', 'libx264', '-preset', 'veryfast', '-pix_fmt', 'yuv420p', '-b:v', '3M', '-g', '125', '-c:a', 'aac', part]);
      ff(['-stream_loop', '9', '-i', part, '-c', 'copy', out]);
      continue;
    }
    const n = m.a.length;
    const args = source(SECONDS, n);
    if (m.subs) args.push('-i', srt);
    args.push('-map', '0:v');
    m.a.forEach((_, i) => args.push('-map', `${i + 1}:a`));
    if (m.subs) args.push('-map', `${n + 1}:s`, '-c:s', 'srt', '-metadata:s:s:0', 'language=fra');
    args.push('-c:v', ...m.v, '-pix_fmt', 'yuv420p', '-b:v', '600k');
    m.a.forEach((c, i) => args.push(`-c:a:${i}`, c, `-metadata:s:a:${i}`, `language=${i ? 'eng' : 'fra'}`));
    ff([...args, out]);
  }
  for (let i = 0; i < 12; i++) if (!existsSync(join(DIR, i + '.jpg'))) ff(['-f', 'lavfi', '-i', `gradients=size=400x225:c0=0x${['c0392b', '2980b9', '27ae60', '8e44ad', 'd35400', '16a085'][i % 6]}:c1=0xf1c40f:seed=${i + 1}`, '-frames:v', '1', join(DIR, i + '.jpg')]);
  const ts = join(DIR, 'live.ts');
  if (!existsSync(ts)) ff([...source(SECONDS, 1), '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-g', '50', '-c:a', 'aac', '-f', 'mpegts', ts]);
  if (!existsSync(join(DIR, 'live.m3u8'))) ff(['-i', ts, '-c', 'copy', '-f', 'hls', '-hls_time', '4', '-hls_list_size', '0', '-hls_segment_filename', join(DIR, 'seg%03d.ts'), join(DIR, 'live.m3u8')]);
}

const now = () => Math.floor(Date.now() / 1000);
const cat = (id, name) => ({ category_id: id, category_name: name });
function api(q, host) {
  switch (q.get('action')) {
    case 'get_live_categories': return [cat('1', 'Essais')];
    case 'get_vod_categories': return [cat('2', 'Formats')];
    case 'get_series_categories': return [cat('3', 'Essais')];
    case 'get_live_streams': return CHANNELS.map((c, i) => ({ stream_id: i + 1, name: c[0], category_id: '1' }));
    case 'get_vod_streams': return MOVIES.map((m, i) => ({ stream_id: m.id, name: m.name, category_id: '2', container_extension: m.ext, added: String(now() - i * 60) }));
    case 'get_series': return [{ series_id: 201, name: 'Banc série', category_id: '3', last_modified: String(now()) }, { series_id: 202, name: 'Banc série sous-titres', category_id: '3', last_modified: String(now()) }, { series_id: 203, name: 'Banc vignettes', category_id: '3', last_modified: String(now()) }];
    case 'get_series_info': {
      // Douze épisodes avec vignette et résumé (le 3 sans résumé, le 4 sans vignette) : panneau « Épisodes » du lecteur.
      if (q.get('series_id') === '203') return { info: {}, episodes: { 1: Array.from({ length: 12 }, (_, i) => ({ id: 300 + i, title: ['Le départ', 'Une rencontre inattendue', '1893', 'Le cœur de la ville', 'Science et fiction', 'Un titre d’épisode vraiment très long pour voir la coupure'][i % 6], episode_num: i + 1, container_extension: 'mp4', info: { duration: '00:45:00', plot: i === 2 ? '' : 'Un résumé d’essai assez long pour occuper plus de deux lignes, afin de vérifier que le texte est bien coupé proprement à la fin.', movie_image: i === 3 ? '' : `http://${host}/vue/${i}.jpg` } })), 2: Array.from({ length: 5 }, (_, i) => ({ id: 340 + i, title: `Retour ${i + 1}`, episode_num: i + 1, container_extension: 'mp4', info: { plot: 'Un résumé d’essai de la deuxième saison.', movie_image: `http://${host}/vue/${11 - i}.jpg` } })) } };
      const sub = q.get('series_id') === '202'; return { info: {}, episodes: { 1: [1, 2].map((n) => ({ id: (sub ? 400 : 300) + n, title: `Épisode ${n}`, episode_num: n, container_extension: sub ? 'mkv' : 'mp4', info: {} })) } }; }
    case 'get_vod_info': return { info: {} };
    case 'get_short_epg': {
      const t = (CHANNELS[+q.get('stream_id') - 1] || [])[1]; // programme commencé il y a 40 min, encore 65 min ; une chaîne sans guide
      return { epg_listings: t ? [{ title: Buffer.from(t).toString('base64'), description: '', start_timestamp: String(now() - 2400), stop_timestamp: String(now() + 3900) }] : [] }; }
    default: return { user_info: { auth: 1, status: 'Active', username: 'demo' }, server_info: { timezone: 'Europe/Paris' } };
  }
}

const TYPES = { mp4: 'video/mp4', mkv: 'video/x-matroska', avi: 'video/x-msvideo', wmv: 'video/x-ms-wmv', ts: 'video/mp2t', m3u8: 'application/vnd.apple.mpegurl' };
function send(req, res, file) {
  if (!existsSync(file)) { res.writeHead(404); return res.end(); }
  const size = statSync(file).size;
  const range = /bytes=(\d*)-(\d*)/.exec(req.headers.range || '');
  const head = { 'content-type': TYPES[file.split('.').pop()] || 'application/octet-stream', 'accept-ranges': 'bytes', 'access-control-allow-origin': '*' };
  let start = 0, end = size - 1;
  if (range) {
    if (range[1]) { start = +range[1]; if (range[2]) end = Math.min(+range[2], end); } else start = Math.max(0, size - +range[2]);
    if (start > end) { res.writeHead(416, { 'content-range': `bytes */${size}` }); return res.end(); }
    head['content-range'] = `bytes ${start}-${end}/${size}`;
  }
  head['content-length'] = end - start + 1;
  res.writeHead(range ? 206 : 200, head);
  if (req.method === 'HEAD') return res.end();
  const rs = createReadStream(file, { start, end });
  // BANC_LENT : un film sort à ~640 Ko/s, pour avoir le temps de mettre un téléchargement en pause.
  if (process.env.BANC_LENT && /\.mp4$/.test(file)) { rs.on('data', (c) => { res.write(c); rs.pause(); setTimeout(() => rs.resume(), c.length / 640); }); rs.on('end', () => res.end()); res.on('close', () => rs.destroy()); } else rs.pipe(res);
}

export function start() {
  build();
  const server = http.createServer((req, res) => {
    const u = new URL(req.url, 'http://x');
    res.on('finish', () => console.log(`[banc] ${res.statusCode} ${u.pathname}${u.searchParams.get('action') ? ' ' + u.searchParams.get('action') : ''}`));
    if (u.pathname === '/player_api.php') {
      res.writeHead(200, { 'content-type': 'application/json', 'access-control-allow-origin': '*' });
      return res.end(JSON.stringify(api(u.searchParams, req.headers.host)));
    }
    const [, kind, , , name = ''] = u.pathname.split('/');
    if (kind === 'vue') return send(req, res, join(DIR, basename(u.pathname)));
    if (kind === 'movie' && name === '107.mkv') return setTimeout(() => { res.writeHead(302, { location: `/loin/${name}` }); res.end(); }, 120);
    if (kind === 'loin') { console.log(`[banc] film long ${req.headers.range || 'entier'}`); return setTimeout(() => send(req, res, join(DIR, basename(u.pathname))), 250); }
    if (kind === 'movie') return send(req, res, join(DIR, basename(name)));
    if (kind === 'series') return send(req, res, join(DIR, /\.mkv$/.test(name) ? '102.mkv' : '101.mp4'));
    if (kind === 'live' && /^[2-9]\.m3u8$/.test(name)) { res.writeHead(200, { 'content-type': TYPES.m3u8, 'cache-control': 'no-store', 'access-control-allow-origin': '*' }); return res.end(sliding()); }
    if (kind === 'live') return send(req, res, join(DIR, name.endsWith('.ts') ? 'live.ts' : 'live.m3u8'));
    // Segments HLS de la chaîne (chemins relatifs à la liste).
    if (/seg\d+\.ts$/.test(u.pathname)) return send(req, res, join(DIR, basename(u.pathname)));
    res.writeHead(404); res.end();
  });
  return new Promise((ok) => server.listen(PORT, '0.0.0.0', () => { console.log(`[banc] prêt sur le port ${PORT}, vidéos dans ${DIR}`); ok(server); }));
}
if (process.argv[1] && import.meta.url.endsWith(basename(process.argv[1]))) { if (process.argv.includes('--build')) build(); else start(); }

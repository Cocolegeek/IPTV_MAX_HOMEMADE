// Lecture réelle sur Mac : le mpv de l'application construite lit une courte vidéo jusqu'au bout, par le même code que le logiciel (desktop/mpv.js).
//   (Linux : node tests/e2e/mac-lecture.cjs desktop/dist/linux-unpacked, sous xvfb)
//   node tests/e2e/mac-lecture.cjs "desktop/dist/mac-arm64/Potimarron TV.app"      (ffmpeg requis)
const { execFileSync } = require('child_process');
const fs = require('fs');
const http = require('http');
const os = require('os');
const path = require('path');
const mpv = require('../../desktop/mpv.js');

const app = path.resolve(process.argv[2]);
const res = /\.app$/.test(app) ? path.join(app, 'Contents', 'Resources') : path.join(app, 'resources'); // .app (Mac) ou dossier « linux-unpacked »
const file = path.join(os.tmpdir(), 'essai.mp4');
execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-f', 'lavfi', '-i', 'testsrc2=size=640x360:rate=25:duration=6', '-f', 'lavfi', '-i', 'sine=duration=6', '-pix_fmt', 'yuv420p', '-shortest', file]);
const data = fs.readFileSync(file);
// Lecture par morceaux (Range) comme un vrai serveur : sans elle, mpv ne peut pas lire l'index placé en fin de fichier.
const server = http.createServer((q, r) => {
  const m = /bytes=(\d+)-(\d*)/.exec(q.headers.range || ''), a = m ? +m[1] : 0, b = m && m[2] ? +m[2] : data.length - 1;
  r.writeHead(m ? 206 : 200, { 'content-type': 'video/mp4', 'accept-ranges': 'bytes', 'content-length': b - a + 1, ...(m ? { 'content-range': `bytes ${a}-${b}/${data.length}` } : {}) });
  r.end(data.subarray(a, b + 1));
});
// En cas d'échec : code ou signal de sortie, fin du journal de mpv, rapport de plantage de macOS.
const journal = path.join(os.tmpdir(), 'mpv-essai.log');
const { spawn } = require('child_process');
const lancer = (bin, args, o) => { const p = spawn(bin, [...args, '--ao=null', '--log-file=' + journal, '--msg-level=all=v'], o); p.once('exit', (c, sig) => console.log('mpv : code', c, 'signal', sig, args.filter((a) => /^--vo=/.test(a)).join(''))); return p; };
function details() {
  try { console.log(fs.readFileSync(journal, 'utf8').split('\n').filter((l) => !/not being called/.test(l)).slice(-90).join('\n')); } catch { console.log('aucun journal mpv'); }
  const dir = path.join(os.homedir(), 'Library/Logs/DiagnosticReports');
  for (const f of fs.existsSync(dir) ? fs.readdirSync(dir).filter((x) => /^mpv/.test(x)) : []) {
    const d = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8').split('\n').slice(1).join('\n'));
    console.log(f, JSON.stringify(d.exception), JSON.stringify(d.termination), JSON.stringify(d.asi));
    const t = (d.threads || []).find((x) => x.triggered);
    (t ? t.frames : []).slice(0, 25).forEach((x) => console.log('  ', (d.usedImages[x.imageIndex] || {}).name, x.symbol || '', x.imageOffset));
  }
}
const fin = async (code, msg) => { console.log(msg); if (code) { await new Promise((ok) => setTimeout(ok, 6000)); details(); } if (code) console.log('::warning title=Lecture Mac::' + msg); mpv.stop(); process.exit(code); };
setTimeout(() => fin(1, 'lecture non terminée après 60 s'), 60000);
server.listen(0, '127.0.0.1', () => {
  const t = Date.now();
  mpv.play(mpv.mpvBin(path.join(res, 'mpv')), { urls: [`http://127.0.0.1:${server.address().port}/essai.mp4`], titles: ['Essai'], userAgent: 'Essai', ui: path.join(res, 'mpv-ui', 'potimarron.lua') }, lancer)
    .then((s) => fin(s.ended && s.position > 4 ? 0 : 1, `position ${s.position} s, terminée : ${!!s.ended}, ${Date.now() - t} ms du lancement au retour`), (e) => fin(1, 'échec : ' + e.message));
});

// Lecture réelle sur Mac : le mpv de l'application construite lit une courte vidéo jusqu'au bout, par le même code que le logiciel (desktop/mpv.js).
//   node tests/e2e/mac-lecture.cjs "desktop/dist/mac-arm64/Potimarron TV.app"      (ffmpeg requis)
const { execFileSync } = require('child_process');
const fs = require('fs');
const http = require('http');
const os = require('os');
const path = require('path');
const mpv = require('../../desktop/mpv.js');

const res = path.join(path.resolve(process.argv[2]), 'Contents', 'Resources');
const file = path.join(os.tmpdir(), 'essai.mp4');
execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-f', 'lavfi', '-i', 'testsrc2=size=640x360:rate=25:duration=6', '-f', 'lavfi', '-i', 'sine=duration=6', '-pix_fmt', 'yuv420p', '-shortest', file]);
const data = fs.readFileSync(file);
const server = http.createServer((q, r) => { r.writeHead(200, { 'content-type': 'video/mp4', 'content-length': data.length }); r.end(data); });
const fin = (code, msg) => { console.log(msg); if (code) console.log('::warning title=Lecture Mac::' + msg); mpv.stop(); process.exit(code); };
setTimeout(() => fin(1, 'lecture non terminée après 60 s'), 60000);
server.listen(0, '127.0.0.1', () => {
  const t = Date.now();
  mpv.play(path.join(res, 'mpv', 'mpv'), { urls: [`http://127.0.0.1:${server.address().port}/essai.mp4`], titles: ['Essai'], userAgent: 'Essai', ui: path.join(res, 'mpv-ui', 'potimarron.lua') })
    .then((s) => fin(s.ended && s.position > 4 ? 0 : 1, `position ${s.position} s, terminée : ${!!s.ended}, ${Date.now() - t} ms du lancement au retour`), (e) => fin(1, 'échec : ' + e.message));
});

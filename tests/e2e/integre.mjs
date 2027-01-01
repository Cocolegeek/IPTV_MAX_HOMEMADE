// Lecteur dans la fenêtre de l'application (Windows, Linux) : le vrai logiciel, le vrai mpv, de vraies touches et un vrai clic. L'image de l'écran fait foi.
//   node tests/e2e/integre.mjs      (page copiée dans desktop/app, mpv dans desktop/vendor/mpv ; Linux : xvfb, openbox, xdotool, imagemagick)
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import http from 'node:http';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import path from 'node:path';

const { _electron } = createRequire(import.meta.url)('playwright');
const exe = createRequire(path.resolve('desktop/main.js'))('electron');
const win32 = process.platform === 'win32', sleep = (ms) => new Promise((ok) => setTimeout(ok, ms));
mkdirSync('shots', { recursive: true });
// Film de 20 min, rouge vif, fabriqué sans ffmpeg (y4m, une image par seconde).
const frame = Buffer.concat([Buffer.from('FRAME\n'), Buffer.alloc(4096, 81), Buffer.alloc(1024, 90), Buffer.alloc(1024, 240)]);
const film = Buffer.concat([Buffer.from('YUV4MPEG2 W64 H64 F1:1 Ip A16:9 C420jpeg\n'), ...Array(1200).fill(frame)]);
const server = http.createServer((q, r) => {
  const m = /bytes=(\d+)-(\d*)/.exec(q.headers.range || ''), a = m ? +m[1] : 0, b = m && m[2] ? +m[2] : film.length - 1;
  r.writeHead(m ? 206 : 200, { 'content-type': 'video/x-yuv4mpeg', 'accept-ranges': 'bytes', 'content-length': b - a + 1, ...(m ? { 'content-range': `bytes ${a}-${b}/${film.length}` } : {}) });
  r.end(film.subarray(a, b + 1));
});
await new Promise((ok) => server.listen(0, '127.0.0.1', ok));

const ps = (code) => { const f = path.join(tmpdir(), 'integre.ps1'); writeFileSync(f, code); return execFileSync('powershell', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', f]).toString().trim(); };
const DRAW = 'Add-Type -AssemblyName System.Windows.Forms,System.Drawing; $b=[System.Windows.Forms.Screen]::PrimaryScreen.Bounds; $i=New-Object System.Drawing.Bitmap $b.Width,$b.Height; $g=[System.Drawing.Graphics]::FromImage($i); $g.CopyFromScreen(0,0,0,0,$i.Size);';
const MOUSE = 'Add-Type -Name M -Namespace W -MemberDefinition \'[DllImport("user32.dll")] public static extern bool SetCursorPos(int x,int y); [DllImport("user32.dll")] public static extern void mouse_event(uint f,uint x,uint y,uint d,int e);\';';
// Capture de l'écran et couleur aux points demandés (pixels de l'écran).
function look(name, pts) {
  const file = path.resolve('shots', `integre-${name}.png`);
  if (win32) return ps(`${DRAW} $i.Save('${file}'); ${pts.map(([x, y]) => `$c=$i.GetPixel(${x},${y}); "$($c.R),$($c.G),$($c.B)";`).join(' ')}`).split(/\r?\n/).map((l) => l.split(',').map(Number));
  execFileSync('import', ['-window', 'root', file]);
  return pts.map(([x, y]) => execFileSync('convert', [file, '-format', `%[fx:int(255*p{${x},${y}}.r)],%[fx:int(255*p{${x},${y}}.g)],%[fx:int(255*p{${x},${y}}.b)]`, 'info:']).toString().split(',').map(Number));
}
const KEYS = { Right: '{RIGHT}', Escape: '{ESC}', f: 'f', m: 'm', Down: '{DOWN}', space: ' ' };
const key = (k) => (win32 ? ps(`Add-Type -AssemblyName System.Windows.Forms; [System.Windows.Forms.SendKeys]::SendWait('${KEYS[k]}')`) : execFileSync('xdotool', ['key', k]));
const click = (x, y) => (win32 ? ps(`${MOUSE} [W.M]::SetCursorPos(${x},${y}); Start-Sleep -m 200; [W.M]::mouse_event(2,0,0,0,0); [W.M]::mouse_event(4,0,0,0,0)`) : execFileSync('xdotool', ['mousemove', String(x), String(y), 'click', '1']));

const res = [], note = (nom, ok, got = '') => { res.push(!!ok); console.log(`${ok ? 'OK   ' : 'ÉCART'} ${nom} ${got}`); };
const red = (c) => c[0] > 170 && c[1] < 70 && c[2] < 70;
const data = mkdtempSync(path.join(tmpdir(), 'integre-'));
const app = await _electron.launch({ executablePath: exe, args: [...(win32 ? [] : ['--no-sandbox']), '--user-data-dir=' + data, path.resolve('desktop')] });
app.process().stderr.on('data', (d) => { if (process.env.BAVARD) process.stderr.write(d); });
const stuck = setTimeout(() => { console.log('ÉCART essai bloqué'); app.process().kill('SIGKILL'); process.exit(1); }, 240000);
try {
  const page = await app.firstWindow(); await page.waitForLoadState('load'); await sleep(4000);
  const main = (fn, arg) => app.evaluate(fn, arg);
  const ratio = () => main(({ screen, BrowserWindow }) => { const w = BrowserWindow.getAllWindows()[0]; return { b: w.getContentBounds(), s: screen.getDisplayMatching(w.getBounds()).scaleFactor, full: w.isFullScreen(), all: BrowserWindow.getAllWindows().length }; });
  const at = async (fx, fy) => { const { b, s } = await ratio(); return [Math.round((b.x + b.width * fx) * s), Math.round((b.y + b.height * fy) * s)]; };
  const play = async () => { await page.evaluate((u) => { window._r = null; window._p = []; if (!window._on) { window._on = 1; window.fluxDesktop.onProgress((p) => window._p.push(p.position)); } window.fluxDesktop.play({ urls: [u], titles: ['Essai intégré'], position: 300 }).then((r) => { window._r = r; }, (e) => { window._r = { err: String(e) }; }); }, `http://127.0.0.1:${server.address().port}/f.y4m`); await sleep(win32 ? 9000 : 5000); };
  const result = async () => { for (let i = 0; i < 30; i++) { const r = await page.evaluate(() => window._r); if (r) return r; await sleep(300); } return null; };
  const size = async (w, h) => { await main(({ BrowserWindow }, [a, b]) => { const x = BrowserWindow.getAllWindows()[0]; x.unmaximize(); x.setBounds({ x: 60, y: 40, width: a, height: b }); }, [w, h]); await sleep(1500); };

  await size(900, 560);
  await main(({ BrowserWindow }) => { globalThis.touches = []; BrowserWindow.getAllWindows()[0].webContents.on('before-input-event', (e, i) => globalThis.touches.push(i.type + ' ' + i.key)); });
  await play();
  const mid = await at(0.5, 0.4), out = await at(1.04, 0.5);
  let [c, o] = look('1-fenetre', [mid, out]);
  note('image dans la fenêtre', red(c), c); note('rien en dehors de la fenêtre', !red(o), o); note('pas encore de plein écran', !(await ratio()).full);
  await size(700, 460); [c, o] = look('2-reduite', [await at(0.5, 0.4), await at(1.06, 0.5)]);
  note('suit la fenêtre redimensionnée', red(c) && !red(o), c + ' / ' + o);
  key('Right'); await sleep(600); key('Right'); await sleep(600); key('Right'); await sleep(1500);
  key('f'); await sleep(3000);
  [c] = look('3-plein-ecran', [await at(0.5, 0.4)]); note('F : la fenêtre passe en plein écran', (await ratio()).full && red(c), c);
  key('Escape'); await sleep(3000); note('Échap : sort du plein écran, la lecture continue', !(await ratio()).full && !(await page.evaluate(() => window._r)));
  // Clic dans l'image (le lecteur peut prendre le clavier), puis touche.
  click(...await at(0.5, 0.35)); await sleep(1500); look('4-clic', [mid]);
  // La souris atteint le lecteur : ses commandes apparaissent (bas de l'image assombri).
  const low = await at(0.5, 0.84), [m1, m2] = [await at(0.4, 0.5), await at(0.45, 0.55)];
  if (win32) [c] = ps(`${MOUSE}${DRAW} [W.M]::SetCursorPos(${m1}); Start-Sleep -m 150; [W.M]::SetCursorPos(${m2}); Start-Sleep -m 900; $g.CopyFromScreen(0,0,0,0,$i.Size); $i.Save('${path.resolve('shots', 'integre-4b-souris.png')}'); $c=$i.GetPixel(${low}); "$($c.R),$($c.G),$($c.B)"`).split(/\r?\n/).slice(-1).map((l) => l.split(',').map(Number));
  else { execFileSync('xdotool', ['mousemove', ...m1.map(String)]); await sleep(150); execFileSync('xdotool', ['mousemove', ...m2.map(String)]); await sleep(900); [c] = look('4b-souris', [low]); }
  note('la souris affiche les commandes', c[0] > 20 && c[0] < 225, c);
  key('m'); await sleep(400); key('Down'); await sleep(400); key('Down'); await sleep(600);
  key('Escape'); let r = await result();
  note('Échap : la lecture se ferme, position rendue', r && !r.err && r.position > 325 && r.position < 420, JSON.stringify(r).slice(0, 90));
  console.log('touches reçues :', (await main(() => globalThis.touches)).join(', '));
  await sleep(1200); [c] = look('5-retour', [await at(0.5, 0.4)]);
  note('la page est revenue', !red(c) && await page.evaluate(() => getComputedStyle(document.body).visibility === 'visible' && document.hasFocus()), c);
  note('une seule fenêtre', (await ratio()).all === 1);
  const son = () => JSON.parse(readFileSync(path.join(data, 'son.json'), 'utf8'));
  note('volume et muet gardés', son().volume === 90 && son().mute === true, JSON.stringify(son()));
  // Deuxième lecture, fermée après un clic.
  await play(); [c] = look('6-deuxieme', [await at(0.5, 0.4)]); note('deuxième lecture', red(c), c);
  // Flèche maintenue 2 s : l'avance accélère, et s'arrête avec la touche.
  if (win32) ps(`Add-Type -Name K -Namespace W -MemberDefinition '[DllImport("user32.dll")] public static extern void keybd_event(byte k,byte s,uint f,int e);'; for($i=0;$i -lt 60;$i++){ [W.K]::keybd_event(0x27,0x4D,1,0); Start-Sleep -m 33 }; [W.K]::keybd_event(0x27,0x4D,3,0)`);
  else { execFileSync('xdotool', ['keydown', 'Right']); await sleep(2000); execFileSync('xdotool', ['keyup', 'Right']); }
  await sleep(2000); key('Escape'); r = await result(); note('flèche maintenue 2 s, puis fermée', r && !r.err && r.position > 340 && r.position < 720, r && r.position);
  note('deuxième lecture : même volume, toujours muet', son().volume === 90 && son().mute === true, JSON.stringify(son()));
} catch (e) { note('essai', false, e.stack); }
clearTimeout(stuck);
await Promise.race([app.close().catch(() => {}), sleep(5000)]);
server.close();
console.log(res.every(Boolean) ? 'lecteur intégré conforme' : 'écarts ci-dessus');
process.exit(res.every(Boolean) ? 0 : 1);

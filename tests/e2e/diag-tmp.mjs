import { execFileSync, spawn } from 'node:child_process';
import { mkdirSync, mkdtempSync, writeFileSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import path from 'node:path';
const { _electron } = createRequire(import.meta.url)('playwright');
const exe = createRequire(path.resolve('desktop/main.js'))('electron');
const sleep = (ms) => new Promise((ok) => setTimeout(ok, ms));
mkdirSync('shots', { recursive: true });
const frame = Buffer.concat([Buffer.from('FRAME\n'), Buffer.alloc(4096, 81), Buffer.alloc(1024, 90), Buffer.alloc(1024, 240)]);
const film = path.resolve('r.y4m'); writeFileSync(film, Buffer.concat([Buffer.from('YUV4MPEG2 W64 H64 F10:1 Ip A16:9 C420jpeg\n'), ...Array(3000).fill(frame)]));
const ps = (c) => { const f = path.join(tmpdir(), 'd.ps1'); writeFileSync(f, c); return execFileSync('powershell', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', f]).toString().trim(); };
const TREE = `Add-Type @'
using System; using System.Text; using System.Runtime.InteropServices;
public class T { [DllImport("user32.dll")] public static extern IntPtr GetWindow(IntPtr h, uint c); [DllImport("user32.dll",CharSet=CharSet.Unicode)] static extern int GetClassNameW(IntPtr h, StringBuilder s, int n);
[DllImport("user32.dll")] static extern bool GetWindowRect(IntPtr h, out R r); [DllImport("user32.dll")] static extern int GetWindowLong(IntPtr h,int i); [DllImport("user32.dll")] static extern bool IsWindowVisible(IntPtr h);
[DllImport("user32.dll")] public static extern bool SetWindowPos(IntPtr h, IntPtr a,int x,int y,int w,int c,uint f);
struct R { public int l,t,r,b; }
public static void Dump(IntPtr p, string ind){ for(var c=GetWindow(p,5); c!=IntPtr.Zero; c=GetWindow(c,2)){ var s=new StringBuilder(99); GetClassNameW(c,s,99); R r; GetWindowRect(c,out r); Console.WriteLine(ind+s+" "+r.l+","+r.t+" "+(r.r-r.l)+"x"+(r.b-r.t)+" style "+GetWindowLong(c,-16).ToString("x")+" ex "+GetWindowLong(c,-20).ToString("x")+" vis "+IsWindowVisible(c)); Dump(c,ind+"  "); } } }
'@
`;
const shot = (n, x, y) => ps(`Add-Type -AssemblyName System.Windows.Forms,System.Drawing; $b=[System.Windows.Forms.Screen]::PrimaryScreen.Bounds; $i=New-Object System.Drawing.Bitmap $b.Width,$b.Height; $g=[System.Drawing.Graphics]::FromImage($i); $g.CopyFromScreen(0,0,0,0,$i.Size); $i.Save('${path.resolve('shots', 'integre-' + n + '.png')}'); $c=$i.GetPixel(${x},${y}); "$($c.R),$($c.G),$($c.B)"`);
const app = await _electron.launch({ executablePath: exe, args: ['--user-data-dir=' + mkdtempSync(path.join(tmpdir(), 'i-')), path.resolve('desktop')] });
const page = await app.firstWindow(); await sleep(4000);
await app.evaluate(({ BrowserWindow }) => { const w = BrowserWindow.getAllWindows()[0]; w.unmaximize(); w.setBounds({ x: 60, y: 40, width: 800, height: 500 }); });
await sleep(1000);
console.log('GPU', JSON.stringify(await app.evaluate(({ app }) => app.getGPUFeatureStatus())).slice(0, 300));
const mpv = path.resolve('desktop/vendor/mpv/mpv.exe');
const hwnd = (i) => app.evaluate(({ BaseWindow }, i) => { const h = BaseWindow.getAllWindows()[i].getNativeWindowHandle(); return String(h.readBigUInt64LE(0)); }, i);
const go = async (name, w, extra = []) => {
  const p = spawn(mpv, ['--no-config', '--wid=' + w, '--force-window=immediate', '--log-file=' + path.resolve(name + '.log'), ...extra, film], { stdio: 'ignore' });
  await sleep(6000);
  console.log('==', name, shot(name, 400, 260)); console.log(ps(TREE + `[T]::Dump([IntPtr]${w},'  ')`));
  console.log(readFileSync(name + '.log', 'utf8').split('\n').filter((l) => /\[vo|error|warn/i.test(l)).slice(0, 14).join('\n').slice(0, 1800));
  return p;
};
const main = await hwnd(0);
let p = await go('a-direct', main); p.kill(); await sleep(1500);
p = await go('b-direct-blit', main, ['--d3d11-flip=no']); p.kill(); await sleep(1500);
p = await go('c-direct-gl', main, ['--gpu-api=opengl']); p.kill(); await sleep(1500);
await app.evaluate(({ BrowserWindow, BaseWindow }) => { const w = BrowserWindow.getAllWindows()[0]; globalThis.hote = new BaseWindow({ parent: w, frame: false, focusable: false, show: false, thickFrame: false, hasShadow: false, skipTaskbar: true, resizable: false, backgroundColor: '#000', roundedCorners: false }); globalThis.hote.setBounds(w.getContentBounds()); globalThis.hote.showInactive(); });
await sleep(800);
const ids = await app.evaluate(({ BaseWindow }) => BaseWindow.getAllWindows().map((w) => String(w.getNativeWindowHandle().readBigUInt64LE(0))));
const host = ids.find((x) => x !== main); console.log('hote', ids.length);
p = await go('d-hote', host); 
// Touches : ce que reçoit Electron pour SendKeys, puis clic sur l'hôte.
await app.evaluate(({ BrowserWindow }) => { globalThis.K = []; BrowserWindow.getAllWindows()[0].webContents.on('before-input-event', (e, i) => globalThis.K.push([i.type, i.key, i.code, i.isAutoRepeat])); });
ps(`Add-Type -AssemblyName System.Windows.Forms; [System.Windows.Forms.SendKeys]::SendWait('{RIGHT}')`); await sleep(500);
console.log('touches', JSON.stringify(await app.evaluate(() => globalThis.K)));
ps(`Add-Type -Name M -Namespace W -MemberDefinition '[DllImport("user32.dll")] public static extern bool SetCursorPos(int x,int y); [DllImport("user32.dll")] public static extern void mouse_event(uint f,uint x,uint y,uint d,int e);'; [W.M]::SetCursorPos(400,260); Start-Sleep -m 200; [W.M]::mouse_event(2,0,0,0,0); [W.M]::mouse_event(4,0,0,0,0)`); await sleep(500);
ps(`Add-Type -AssemblyName System.Windows.Forms; [System.Windows.Forms.SendKeys]::SendWait('{LEFT}')`); await sleep(500);
console.log('après clic', JSON.stringify(await app.evaluate(({ BrowserWindow }) => [globalThis.K, BrowserWindow.getAllWindows()[0].isFocused()])));
p.kill(); process.exit(0);

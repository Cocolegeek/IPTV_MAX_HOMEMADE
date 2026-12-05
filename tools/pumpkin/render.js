// Rend des vues du potimarron (three.js, SwiftShader) en PNG transparents.
// Usage : node render.js <préfixe> <part> <yaw1,yaw2,…> [w] [h] [pitch] [n]
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const [prefix, part = 'all', yawsArg = '0', w = '900', h = '900', pitch = '0', n = '6'] = process.argv.slice(2);
const ROOT = __dirname;
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json' };
const srv = http.createServer((q, r) => {
  const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]));
  if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
});
(async () => {
  await new Promise((ok) => srv.listen(0, '127.0.0.1', ok));
  const port = srv.address().port;
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const ctx = await b.newContext({ viewport: { width: +w, height: +h }, deviceScaleFactor: 1 });
  for (const yaw of yawsArg.split(',')) {
    const p = await ctx.newPage();
    p.on('pageerror', (e) => console.log('PAGEERR', e.message));
    p.on('console', (m) => { if (m.type() === 'error') console.log('console:', m.text().slice(0, 200)); });
    await p.goto(`http://127.0.0.1:${port}/scene.html?yaw=${yaw}&pitch=${pitch}&part=${part}&w=${w}&h=${h}&n=${n}`);
    await p.waitForFunction(() => window.__done, null, { timeout: 120000 });
    const out = path.join(ROOT, `${prefix}-${part}-${yaw}.png`);
    await p.locator('canvas').screenshot({ path: out, omitBackground: true });
    console.log('ok', out);
    await p.close();
  }
  await b.close(); srv.close();
})();

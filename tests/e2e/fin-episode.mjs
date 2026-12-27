// Fin d'épisode dans le vrai lecteur web (Chromium) : les pastilles « Voir le générique » / « Épisode suivant » à plusieurs tailles d'écran,
// commandes affichées puis masquées. Les vidéos de la démo sont remplacées par une vidéo de test locale de 150 s ; rien ne sort sur le réseau.
//   npm run build && node tests/e2e/fin-episode.mjs   (captures dans shots/fin-web-*.png)
import { execFileSync, spawn } from 'node:child_process';
import { mkdirSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';

const { chromium } = createRequire(import.meta.url)('playwright');
const sleep = (ms) => new Promise((ok) => setTimeout(ok, ms));
mkdirSync('shots', { recursive: true });
execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-f', 'lavfi', '-i', 'testsrc2=size=640x360:rate=10:duration=150', '-f', 'lavfi', '-i', 'sine=frequency=440:duration=150', '-c:v', 'libx264', '-g', '10', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-shortest', '/tmp/fin-long.mp4']);
mkdirSync('/tmp/fin-hls', { recursive: true });
execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-i', '/tmp/fin-long.mp4', '-c', 'copy', '-f', 'hls', '-hls_time', '4', '-hls_list_size', '0', '-hls_segment_filename', '/tmp/fin-hls/s%03d.ts', '/tmp/fin-hls/index.m3u8']);
const ONLY = process.argv[2];
const SIZES0 = {
  'petit-telephone': { viewport: { width: 640, height: 360 }, hasTouch: true, isMobile: true },
  'grand-telephone': { viewport: { width: 915, height: 412 }, hasTouch: true, isMobile: true },
  tablette: { viewport: { width: 1024, height: 768 }, hasTouch: true },
  tv: { viewport: { width: 1280, height: 720 }, userAgent: 'Mozilla/5.0 (Linux; Android 11; BRAVIA 4K) SmartTV' },
  'pc-reduit': { viewport: { width: 800, height: 500 } },
  pc: { viewport: { width: 1366, height: 800 } },
};
const SIZES = ONLY ? { [ONLY]: SIZES0[ONLY] } : SIZES0;
const server = spawn('npx', ['vite', 'preview', '--port', '4181', '--strictPort'], { stdio: 'ignore', detached: true });
let bad = 0;
try {
  const url = 'http://localhost:4181/';
  for (let i = 0; i < 60; i++) { if (await fetch(url).then((r) => r.ok, () => false)) break; await sleep(500); }
  const browser = await chromium.launch(process.env.CHANNEL ? { channel: process.env.CHANNEL } : {});
  for (const [name, ctxOpts] of Object.entries(SIZES)) {
    for (const big of (ONLY ? [false] : [false, true])) {
      const tag = name + (big ? '-texte-agrandi' : '');
      const context = await browser.newContext({ ...ctxOpts, deviceScaleFactor: 1 });
      await context.route(/^https?:\/\/(?!localhost)/, (r) => {
        const u = r.request().url().split('?')[0], f = u.split('/').pop();
        if (/\.m3u8$/.test(u)) return r.fulfill({ status: 200, contentType: 'application/vnd.apple.mpegurl', headers: { 'access-control-allow-origin': '*' }, body: readFileSync('/tmp/fin-hls/index.m3u8') });
        if (/^s\d+\.ts$/.test(f)) return r.fulfill({ status: 200, contentType: 'video/mp2t', headers: { 'access-control-allow-origin': '*' }, body: readFileSync('/tmp/fin-hls/' + f) });
        return r.abort();
      });
      const page = await context.newPage();
      if (process.env.DEBUG_FIN) page.on('request', (r) => { if (!r.url().startsWith('http://localhost')) console.log('req', r.resourceType(), r.url().slice(0, 100)); });
      try {
        await page.addInitScript((b) => { try { const st = JSON.parse(localStorage.getItem('settings') || '{}'); st.intro = false; st.introSound = false; if (b) st.uiSize = 'xl'; localStorage.setItem('settings', JSON.stringify(st)); } catch (e) { /* neuf */ } }, big);
        await page.goto(url + '?demo=1&nointro');
        await page.waitForSelector('.tab', { timeout: 60000 });
        await page.click('.tab[data-tab="series"]');
        await page.waitForSelector('#main .card', { timeout: 20000 });
        await page.evaluate(() => document.querySelector('#main .card').click());
        await page.waitForSelector('.modal.detail .btn.primary', { timeout: 10000 });
        await sleep(600);
        await page.click('.modal.detail .btn.primary');
        await page.waitForSelector('.player video', { state: 'attached', timeout: 15000 });
        if (process.env.DEBUG_FIN) console.log('video src', await page.evaluate(() => document.querySelector('.player video').src));
        await page.waitForFunction(() => { const v = document.querySelector('.player video'); return v && v.duration > 100 && v.currentTime > 0.5; }, null, { timeout: 30000 });
        await page.evaluate(() => { const v = document.querySelector('.player video'); v.currentTime = v.duration - 14; });
        await sleep(1500);
        // 1) commandes affichées (souris / touche), 2) commandes masquées, 3) après « Voir le générique »
        await page.mouse.move(300, 200);
        await sleep(700);
        await page.screenshot({ path: `shots/fin-web-${tag}-1-commandes.png` });
        await page.waitForFunction(() => !document.querySelector('.osd.on'), null, { timeout: 8000 }).catch(() => {});
        await sleep(600);
        await page.screenshot({ path: `shots/fin-web-${tag}-2-masquees.png` });
        const visible = await page.evaluate(() => { const n = document.querySelector('.nextup'); return !!n && !n.classList.contains('hidden'); });
        if (!visible) throw new Error('pastilles absentes');
        // Chevauchement : les pastilles ne doivent toucher ni la barre de lecture (quand elle est affichée) ni les boutons de commande.
        await page.mouse.move(310, 210); await sleep(500);
        const clash = await page.evaluate(() => {
          const r = (el) => el && el.getBoundingClientRect();
          const n = r(document.querySelector('.nextup'));
          const others = ['.osd', '.tch .tch-btn', '.tch button', '.osd .bar'].flatMap((q) => [...document.querySelectorAll(q)]).filter((e) => e.offsetParent && getComputedStyle(e).visibility !== 'hidden' && +getComputedStyle(e.closest('.osd,.tch') || e).opacity > 0.5);
          const hit = [];
          for (const e of others) { const b = r(e); if (b.width && b.height && !(b.right <= n.left || b.left >= n.right || b.bottom <= n.top || b.top >= n.bottom) && !e.matches('.osd')) hit.push(e.className || e.tagName); }
          return hit;
        });
        console.log(`${clash.length ? 'ÉCART' : 'OK   '} ${tag} : ${clash.length ? 'touche ' + clash.join(', ') : 'pastilles dégagées'}`);
        if (clash.length) bad++;
        await page.screenshot({ path: `shots/fin-web-${tag}-3-commandes-bis.png` });
        await page.click('.np-skip').catch(() => {});
        await sleep(500);
        await page.screenshot({ path: `shots/fin-web-${tag}-4-generique.png` });
      } catch (e) { console.log(`ÉCART ${tag} : ${e.message.slice(0, 120)}`); bad++; await page.screenshot({ path: `shots/fin-web-${tag}-echec.png` }).catch(() => {}); }
      await context.close();
    }
  }
  await browser.close();
} finally { try { process.kill(-server.pid); } catch { server.kill(); } }
process.exit(bad ? 1 : 0);

// Parcours dans Chromium, avec l'écran et les entrées de chaque support.
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { scenario, report, sleep } from './scenario.mjs';

const { chromium } = createRequire(import.meta.url)('playwright');
const KEYS = { up: 'ArrowUp', down: 'ArrowDown', left: 'ArrowLeft', right: 'ArrowRight', ok: 'Enter', back: 'Escape' };
const SUPPORTS = {
  tv: { keys: true, ctx: { viewport: { width: 1280, height: 720 }, userAgent: 'Mozilla/5.0 (Linux; Android 11; BRAVIA 4K) SmartTV' } },
  windows: { keys: true, ctx: { viewport: { width: 1366, height: 800 } } },
  phone: { keys: false, ctx: { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 } },
};

const server = spawn('npx', ['vite', 'preview', '--port', '4180', '--strictPort'], { stdio: 'ignore', detached: true });
let bad = 0;
try {
  const url = 'http://localhost:4180/';
  for (let i = 0; i < 60; i++) { if (await fetch(url).then((r) => r.ok, () => false)) break; await sleep(500); }
  // Sur GitHub, le Chrome déjà installé sur la machine (CHANNEL=chrome) : aucun navigateur à télécharger.
  const browser = await chromium.launch(process.env.CHANNEL ? { channel: process.env.CHANNEL } : {});
  mkdirSync('shots', { recursive: true });
  for (const [name, s] of Object.entries(SUPPORTS)) {
    const context = await browser.newContext(s.ctx);
    await context.route(/^https?:\/\/(?!localhost)/, (r) => r.abort());
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto(url + '?demo=1');
    const steps = await scenario({ ev: (js) => page.evaluate(js), key: (k) => page.keyboard.press(KEYS[k]), shot: (n) => page.screenshot({ path: `shots/web-${name}-${n}.png` }) }, s);
    if (errors.length) steps.push(['échec', 'erreur de page', errors.slice(0, 3).join(' ; ')]);
    bad += report('web ' + name, steps);
    await context.close();
  }
  await browser.close();
} finally {
  try { process.kill(-server.pid); } catch { server.kill(); }
}
process.exit(bad ? 1 : 0);

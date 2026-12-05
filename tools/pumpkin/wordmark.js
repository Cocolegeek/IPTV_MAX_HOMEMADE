// Rend le nom « POTIMARRON TV » (mêmes styles que `.cn-title` de l'app : lettres chromées Audiowide, pastille TV rouge, lueur rouge)
// en PNG transparent, pour la bannière Android TV. Usage : node wordmark.js sortie.png [taille de police en px, 200 par défaut]
// Affiche en JSON la taille de l'image et la position du texte dans l'image (la lueur déborde de la boîte du texte).
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const font = fs.readFileSync(path.join(__dirname, '..', '..', 'src', 'fonts', 'audiowide-latin-400-normal.woff2')).toString('base64');
const out = process.argv[2];
const size = +process.argv[3] || 200;

const html = `<!doctype html><meta charset="utf-8"><style>
@font-face{font-family:Audiowide;font-weight:400;src:url(data:font/woff2;base64,${font}) format("woff2")}
html,body{margin:0;background:transparent}
#pad{display:inline-block;padding:.7em;font-size:${size}px}
.t{display:flex;align-items:center;justify-content:center;font-family:Audiowide,sans-serif;font-weight:400;letter-spacing:.07em;line-height:1;white-space:nowrap;
  filter:drop-shadow(0 .08em .32em rgba(238,28,37,.5))}
.t b{display:block;font-weight:400;color:#fff;background:linear-gradient(180deg,#fff 0,#fff 44%,#aeb5c6 52%,#f1f3f8 100%);-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent}
.t i{margin-left:.5em;padding:.4em .55em .14em;border-radius:.42em;font-style:normal;font-size:.56em;letter-spacing:.1em;color:#fff;
  background:linear-gradient(135deg,#ff5a46,#c10f1a);box-shadow:inset 0 .09em 0 rgba(255,255,255,.42),0 0 1.4em rgba(238,28,37,.6)}
</style><div id="pad"><div class="t"><b>POTIMARRON</b><i>TV</i></div></div>`;

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ deviceScaleFactor: 1, viewport: { width: 6000, height: 1200 } });
  await page.setContent(html);
  await page.evaluate(() => document.fonts.ready);
  const pad = await page.$('#pad');
  const box = await pad.boundingBox();
  const t = await page.$eval('.t', (e) => { const r = e.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height }; });
  await pad.screenshot({ path: out, omitBackground: true });
  console.log(JSON.stringify({ w: Math.round(box.width), h: Math.round(box.height), tx: t.x - box.x, ty: t.y - box.y, tw: t.w, th: t.h }));
  await browser.close();
})();

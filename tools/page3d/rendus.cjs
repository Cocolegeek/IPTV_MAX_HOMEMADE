// Images fixes des appareils (tuiles de téléchargement et repli sans WebGL), tirées de la même scène 3D.
// usage, depuis la racine : python3 -m http.server 4190 -d public & node tools/page3d/rendus.cjs
const { chromium } = require('playwright');
const { execFileSync } = require('child_process');
const fs = require('fs');
(async () => {
  const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage({ viewport: { width: 1600, height: 1000 }, deviceScaleFactor: 2 });
  page.on('pageerror', (e) => console.log(e.message));
  await page.goto('http://localhost:4190/telecharger.html');
  await page.waitForFunction('window.potiScene');
  for (const [name, w, h, screen] of [['tv', 900, 640, 'foot'], ['pc', 900, 640, 'films'], ['phone', 900, 640, 'accueil'], ['tous', 1600, 900, 'accueil']]) {
    const data = await page.evaluate(async ([name, w, h, screen]) => {
      const c = document.createElement('canvas'); c.style.width = w + 'px'; c.style.height = h + 'px';
      const s = window.potiScene(c, { still: true });
      s.resize(w, h, { x: 0.02, y: 0.02, w: 0.96, h: 0.96 });
      if (name !== 'tous') s.solo(name);
      await s.screens({ tv: 'tv-' + screen, pc: 'pc-' + screen, phone: 'phone-' + screen });
      s.render();
      return c.toDataURL('image/png');
    }, [name, w, h, screen]);
    fs.writeFileSync('/tmp/rendu.png', Buffer.from(data.split(',')[1], 'base64'));
    execFileSync('python3', ['-I', '-c', `from PIL import Image\nim=Image.open('/tmp/rendu.png').resize((${name === 'tous' ? '1920,1080' : '900,640'}),Image.LANCZOS)\nim.save('public/telecharger/rendu-${name}.webp','WEBP',quality=88,method=6)`]);
    console.log('rendu', name);
  }
  await browser.close();
})();

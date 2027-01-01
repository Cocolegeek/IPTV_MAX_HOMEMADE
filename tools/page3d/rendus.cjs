// Images fixes des appareils (tuiles de téléchargement et repli sans WebGL), tirées de la même scène 3D.
// usage, depuis la racine : mkdir -p /tmp/site && cp -r public/. site/. /tmp/site && python3 -m http.server 4190 -d /tmp/site & node tools/page3d/rendus.cjs
const { chromium } = require('playwright');
const { execFileSync } = require('child_process');
const fs = require('fs');
(async () => {
  const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage({ viewport: { width: 1600, height: 1000 }, deviceScaleFactor: 2 });
  page.on('pageerror', (e) => console.log(e.message));
  await page.goto((process.env.SITE || 'http://localhost:4190') + '/telecharger.html');
  await page.waitForFunction('window.potiScene');
  for (const [name, w, h, screen] of [['tv', 900, 640, 'foot'], ['pc', 900, 640, 'films'], ['phone', 900, 640, 'accueil'], ['tous', 1600, 900, '']]) {
    const data = await page.evaluate(async ([name, w, h, screen]) => {
      const c = document.createElement('canvas'); c.style.width = w + 'px'; c.style.height = h + 'px';
      const s = window.potiScene(c, { still: true });
      s.resize(w, h, { x: 0.02, y: 0.02, w: 0.96, h: 0.96 });
      if (name !== 'tous') s.solo(name);
      await s.screens(screen ? { tv: 'tv-' + screen, pc: 'pc-' + screen, phone: 'phone-' + screen } : { tv: 'tv-foot', pc: 'pc-films', phone: 'phone-film' });
      s.render();
      return c.toDataURL('image/png');
    }, [name, w, h, screen]);
    fs.writeFileSync('/tmp/rendu.png', Buffer.from(data.split(',')[1], 'base64'));
    // Rogné au plus près des appareils (ombres comprises), puis posé dans le cadre.
    const size = name === 'tous' ? '1920,1080' : '900,560';
    execFileSync('python3', ['-I', '-c', `from PIL import Image
im=Image.open('/tmp/rendu.png')
im=im.crop(im.split()[3].point(lambda a: 255 if a>24 else 0).getbbox())
W,H=${size}
r=min(W*.98/im.width,H*.98/im.height)
im=im.resize((round(im.width*r),round(im.height*r)),Image.LANCZOS)
out=Image.new('RGBA',(W,H))
out.paste(im,((W-im.width)//2,(H-im.height)//2))
out.save('site/telecharger/rendu-${name}.webp','WEBP',quality=88,method=6)`]);
    console.log('rendu', name);
  }
  await browser.close();
})();

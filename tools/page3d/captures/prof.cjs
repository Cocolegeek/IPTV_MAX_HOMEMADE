// Écrans de gestion des profils : « Qui regarde ? », Gérer les profils, choix de l'image, modification.
const { open, sleep } = require('./capture.cjs');
const OUT = '/tmp/cap/shots';
const PROFILES = [{ id: 'm', name: 'Camille', c: 1, a: 'mandalorien' }, { id: 'pa', name: 'Alex', c: 0, a: 'spiderman' }, { id: 'pb', name: 'Lou', c: 2, a: 'hermione' }, { id: 'pc', name: 'Sacha', c: 3, a: 'batman' }];
(async () => {
  for (const d of process.argv.slice(2)) {
    const { browser, page } = await open(d, PROFILES);
    const shot = async (n, t = 2500) => { await sleep(t); if (d !== 'phone') await page.mouse.move(d === 'tv' ? 950 : 1270, d === 'tv' ? 530 : 790); await sleep(600); await page.screenshot({ path: `${OUT}/${d}-${n}.png` }); console.log(d, n); };
    const click = (s, i = 0) => page.evaluate(([s, i]) => { const e = document.querySelectorAll(s)[i]; if (e) e.click(); return !!e; }, [s, i]);
    await page.waitForSelector('.who-p', { timeout: 60000 });
    if (d !== 'phone') await page.keyboard.press('ArrowRight');
    await shot('qui', 9000);
    await page.evaluate(() => [...document.querySelectorAll('.who button')].find((b) => b.textContent === 'Gérer les profils').click());
    await shot('gerer');
    await click('.who-p', 1);
    await shot('modifier');
    await click('.whoed .who-pick');
    await shot('image', 12000);
    await browser.close();
  }
})();

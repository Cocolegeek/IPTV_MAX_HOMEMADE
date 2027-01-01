const { open, sleep } = require('./capture.cjs');
const OUT = '/tmp/cap/shots'; require('fs').mkdirSync(OUT, { recursive: true });
const PROFILES = [{ id: 'm', name: 'Camille', c: 0 }, { id: 'pa', name: 'Alex', c: 1 }, { id: 'pb', name: 'Lou', c: 2 }, { id: 'pc', name: 'Sacha', c: 3 }];
(async () => {
  for (const d of process.argv.slice(2)) {
    let { browser, page } = await open(d);
    const keys = d !== 'phone';
    const key = async (k, t = 500) => { await page.keyboard.press(k); await sleep(t); };
    const shot = async (n, t = 2500) => { await sleep(t); if (d !== 'phone') await page.mouse.move(d === 'tv' ? 950 : 1270, 300); await page.evaluate(() => document.documentElement.classList.remove('railopen')); await sleep(900); await page.screenshot({ path: `${OUT}/${d}-${n}.png` }); console.log(d, n); };
    const click = (s) => page.evaluate((s) => { const e = document.querySelector(s); if (e) e.click(); return !!e; }, s);
    const tab = async (t, wait) => { await click(`.tab[data-tab="${t}"]`); await sleep(wait); if (d === 'tv') { await key('ArrowRight', 900); } };
    await page.waitForSelector('#main .card', { timeout: 60000 });
    await sleep(5000); if (d === 'tv') await key('ArrowRight'); await shot('home');
    await tab('movies', 5000); if (d === 'tv') await key('ArrowDown'); await shot('movies');
    // fiche film
    await page.evaluate(() => { const c = [...document.querySelectorAll('.pane.p-movies .card, #main .card')].filter((e) => e.offsetParent && /Dune|Oppenheimer|Interstellar/.test(e.textContent + (e.getAttribute('aria-label') || '')))[0]; if (c) c.click(); });
    await sleep(6000); await shot('fiche');
    await key('Escape', 1500);
    await tab('series', 4000); await shot('series');
    await page.evaluate(() => { const c = [...document.querySelectorAll('#main .card')].filter((e) => e.offsetParent && /Last of Us|Stranger|Breaking/.test(e.textContent))[0]; if (c) c.click(); });
    await sleep(6000); await shot('serie');
    await key('Escape', 1500);
    await tab('live', 9000); await shot('chaines');
    await click('.tvh .g[data-v="sport"]'); await sleep(13000); if (d === 'tv') await key('ArrowDown', 900); await shot('matchs');
    await click('.tvh .g[data-v="guide"]'); await sleep(10000); if (d === 'tv') await key('ArrowDown', 900); await shot('guide');
    await browser.close();
    ({ browser, page } = await open(d, PROFILES));
    await page.waitForSelector('[data-f]', { timeout: 60000 }); await sleep(3000);
    if (keys) { await key('ArrowRight', 800); }
    await shot('qui');
    await browser.close();
  }
})();

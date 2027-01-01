const { open, sleep } = require('./capture.cjs');
const OUT = '/tmp/cap/shots';
(async () => {
  for (const d of process.argv.slice(2)) {
    const { browser, page } = await open(d);
    const click = (s) => page.evaluate((s) => { const e = document.querySelector(s); if (e) e.click(); return !!e; }, s);
    await page.waitForSelector('#main .card', { timeout: 60000 }); await sleep(3000);
    await click('.tab[data-tab="live"]'); await sleep(2000); await click('.tvh .g[data-v="sport"]'); await sleep(14000);
    for (const s of ['Basket', 'Rugby', 'Tennis', 'Football']) {
      await page.evaluate((s) => { const e = [...document.querySelectorAll('.spt')].find((x) => x.offsetParent && x.textContent.trim() === s); if (e) e.click(); }, s);
      await sleep(4500);
      if (d !== 'phone') await page.mouse.move(d === 'tv' ? 950 : 1270, 300);
      await page.evaluate(() => { document.documentElement.classList.remove('railopen'); }); await sleep(800);
      await page.screenshot({ path: `${OUT}/${d}-sport-${s.toLowerCase()}.png` }); console.log(d, s);
    }
    await browser.close();
  }
})();

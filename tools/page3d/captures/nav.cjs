const { open, sleep } = require('./capture.cjs');
const OUT = '/tmp/cap/shots';
(async () => {
  for (const d of process.argv.slice(2)) {
    const { browser, page } = await open(d);
    await page.waitForSelector('#main .card', { timeout: 60000 }); await sleep(3000);
    await page.evaluate(() => document.querySelector('.tab[data-tab="movies"]').click()); await sleep(5000);
    const key = async (k, t = 900) => { await page.keyboard.press(k); await sleep(t); };
    if (d === 'tv') { await key('ArrowRight'); await key('ArrowDown'); for (let j = 0; j < 4; j++) await key('ArrowLeft', 300); await key('ArrowRight', 300); await key('ArrowLeft', 500); }
    if (d === 'pc') { await key('ArrowDown'); }
    for (let i = 1; i <= 4; i++) {
      if (d === 'phone') await page.evaluate(() => { const m = document.querySelector('#main'); (m.scrollHeight > m.clientHeight ? m : document.scrollingElement).scrollBy(0, 110); });
      else await key('ArrowRight');
      await sleep(1600);
      if (d !== 'phone') await page.mouse.move(d === 'tv' ? 950 : 1270, 300);
      await page.evaluate(() => document.documentElement.classList.remove('railopen')); await sleep(700);
      await page.screenshot({ path: `${OUT}/${d}-nav${i}.png` });
    }
    await browser.close();
  }
})();

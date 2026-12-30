// Parcours commun à tous les supports. Un « pilote » fournit : ev(js), key(nom), shot(nom).
export const sleep = (ms) => new Promise((ok) => setTimeout(ok, ms));

async function until(d, js, what, ms = 30000) {
  const end = Date.now() + ms;
  for (;;) {
    if (await d.ev(js).catch(() => false)) return;
    if (Date.now() > end) throw new Error('attente dépassée : ' + what);
    await sleep(250);
  }
}
const count = (sel) => `document.querySelectorAll(${JSON.stringify(sel)}).length`;
const click = (sel) => `(function(){var e=document.querySelector(${JSON.stringify(sel)});if(!e)return false;e.click();return true})()`;
const focused = `(function(){var f=document.querySelector('.focus');return f?(f.className+'|'+(f.textContent||'').slice(0,40)):''})()`;

// `keys` : vrai pour les supports à flèches (télé, clavier), faux pour le téléphone (on touche).
export async function scenario(d, { keys }) {
  const steps = [];
  const step = async (name, fn) => {
    try { await fn(); steps.push(['ok', name]); } catch (e) { steps.push(['échec', name, e.message]); await d.shot('echec-' + steps.length).catch(() => {}); }
  };
  await step('démarrage jusqu’à l’accueil', async () => {
    await until(d, `${count('.tab')} > 0 && !document.querySelector('.intro') && ${count('#main .card')} > 0`, 'accueil', 60000);
    await d.ev(`window.__errs = []; addEventListener('error', function(e){ __errs.push(String(e.message)) }); addEventListener('unhandledrejection', function(e){ __errs.push(String(e.reason)) }); true`);
    await d.shot('accueil');
  });
  for (const t of ['live', 'movies', 'series']) {
    await step('onglet ' + t, async () => {
      await d.ev(click(`.tab[data-tab="${t}"]`));
      await until(d, `${count('#main .card, #main .cr')} > 0`, 'affiches', 10000);
      await sleep(600);
      await d.shot(t);
    });
  }
  await step('onglet TV : les quatre vues', async () => {
    await d.ev(click('.tab[data-tab="live"]'));
    for (const [v, sel] of [['now', '.cr, .card'], ['guide', '.gc, .cr'], ['chan', '.cr, .card']]) {
      await d.ev(click(`.tvh .g[data-v="${v}"]`));
      await until(d, `${count('#main .rows ' + sel.split(', ').join(', #main .rows '))} > 0`, 'vue ' + v, 8000);
    }
  });
  await step('fiche d’un film, puis Retour', async () => {
    await d.ev(click('.tab[data-tab="movies"]'));
    await sleep(800);
    if (keys) await d.key('ok'); else await d.ev(click('#main .rows .card'));
    await until(d, `${count('.modal.detail')} === 1`, 'fiche ouverte', 8000);
    await sleep(800);
    await d.shot('fiche');
    await d.key('back');
    await until(d, `${count('.modal.detail')} === 0`, 'fiche fermée', 5000);
  });
  if (keys) {
    await step('les flèches déplacent la sélection', async () => {
      await d.ev(click('.tab[data-tab="movies"]'));
      await sleep(800);
      const seen = new Set();
      for (const k of ['down', 'right', 'right', 'down', 'left', 'up']) { await d.key(k); await sleep(400); seen.add(await d.ev(focused)); }
      seen.delete('');
      if (seen.size < 3) throw new Error('sélection bloquée : ' + [...seen].join(' / '));
    });
  }
  await step('réglages', async () => {
    await d.ev(click('.tab[data-tab="settings"]'));
    await until(d, `${count('.settings .opt')} > 0`, 'réglages', 8000);
    if (keys) { await d.key('down'); await sleep(300); await d.key('down'); await sleep(300); if (!(await d.ev(focused))) throw new Error('aucune sélection'); }
    await d.shot('reglages');
  });
  await step('aucune erreur JavaScript', async () => {
    const errs = await d.ev('window.__errs || []');
    if (errs.length) throw new Error(errs.slice(0, 3).join(' ; '));
  });
  return steps;
}

// Bilan lisible dans le journal et en annotations GitHub.
export function report(support, steps) {
  let bad = 0;
  for (const [state, name, why] of steps) {
    console.log(`[${support}] ${state} : ${name}${why ? ' : ' + why : ''}`);
    if (state !== 'ok') { bad++; if (process.env.GITHUB_ACTIONS) console.log(`::error title=${support}::${name} : ${String(why).replace(/\n/g, ' ')}`); }
  }
  return bad;
}

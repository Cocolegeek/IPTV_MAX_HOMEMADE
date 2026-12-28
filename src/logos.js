// Logos de chaînes manquants : l'index `logos.json` (nom → adresse, d'après iptv-org/api, voir tools/logos/build.mjs) complète
// les chaînes dont le fournisseur ne donne aucun logo. Silencieux en cas d'échec : la chaîne garde alors sa pastille de texte.
import { liveKey } from './quality.js';
let idx = null;
async function index() {
  if (idx) return idx;
  try {
    const r = await Promise.race([fetch('logos.json'), new Promise((_, no) => setTimeout(no, 4000))]);
    idx = r.ok ? await r.json() : {};
  } catch { idx = {}; }
  return idx;
}
export async function fillLogos(live) {
  const need = live.filter((x) => !x.icon);
  if (!need.length) return;
  const ix = await index();
  for (const x of need) { const u = ix[liveKey(x.name)]; if (u) x.icon = 'https://' + u; }
}

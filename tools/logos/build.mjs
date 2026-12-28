// Fabrique public/logos.json : nom de chaîne (clé de regroupement `liveKey`) → adresse du logo, d'après iptv-org/api (données publiques).
// Usage : node tools/logos/build.mjs   (réseau requis ; le fichier produit est commité, à refaire de temps en temps)
import { writeFileSync } from 'fs';
import { liveKey } from '../../src/quality.js';
const get = async (n) => (await fetch('https://iptv-org.github.io/api/' + n + '.json')).json();
const [logos, channels] = await Promise.all([get('logos'), get('channels')]);
const ch = new Map(channels.map((c) => [c.id, c]));
// Pays d'abord (une même clé peut exister dans plusieurs pays) ; les autres pays passent après.
const ORDER = ['FR', 'BE', 'CH', 'CA', 'LU', 'MC', 'MA', 'DZ', 'TN', 'UK', 'US', 'DE', 'ES', 'IT', 'PT'];
const rank = (c) => { const i = ORDER.indexOf(c); return i < 0 ? 99 : i; };
const best = new Map(); // channel id → meilleur logo (en service, le plus grand ; PNG/SVG/WebP plutôt que GIF)
for (const l of logos) {
  if (!l.in_use || !/^https:/.test(l.url) || /gif/i.test(l.format || '')) continue;
  const o = best.get(l.channel);
  if (!o || (l.width || 0) * (l.height || 0) > (o.width || 0) * (o.height || 0)) best.set(l.channel, l);
}
const out = {}; const from = {};
const list = [...best.entries()].map(([id, l]) => [ch.get(id), l]).filter(([c]) => c && !c.closed && !c.is_nsfw)
  .sort((a, b) => rank(a[0].country) - rank(b[0].country));
for (const [c, l] of list) for (const n of [c.name, ...(c.alt_names || [])]) {
  const k = liveKey(n);
  if (k && k.length > 1 && !out[k]) out[k] = l.url.replace(/^https:\/\//, '');
}
writeFileSync(new URL('../../public/logos.json', import.meta.url), JSON.stringify(out));
console.log(Object.keys(out).length, 'noms');

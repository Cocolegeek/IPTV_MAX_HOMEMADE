// Extrait sport du guide libre XML TV Fr (https://github.com/racacax/XML-TV-Fr) : les affiches annoncées sur les chaînes sportives
// françaises, y compris celles dont le fournisseur IPTV ne donne pas le guide (Canal+ Live, Ligue 1+). Lancé par `pages.yml` toutes les
// six heures ; publie `public/sport-tv.json` (quelques dizaines de Ko au lieu de 12 Mo). En cas d'échec, rien n'est écrit et le site se publie quand même.
import { gunzipSync } from 'node:zlib';
import { readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { bigEvent } from '../../src/bigevents.js';

export const SOURCE = 'https://xmltvfr.fr/xmltv/xmltv_fr.xml.gz';
const CHANNELS = /^(CanalPlus(Sport360|Sport|Foot|PremierLeague|Live\d+)?|Ligue1Plus\d*|beINSPORTS(MAX)?\d+|DAZN|RMCSport\d|Eurosport[12]|LEquipe21|TF1|France[234]|M6|W9|TMC)\.fr$/;
const AFFICHE = / [\/–-] | v | vs\.? /i;
const text = (s) => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#0?39;|&apos;/g, "'").replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
const time = (s) => { const m = /^(\d{4})(\d\d)(\d\d)(\d\d)(\d\d)(\d\d) ([+-])(\d\d)(\d\d)/.exec(s); return m ? Date.UTC(+m[1], m[2] - 1, +m[3], +m[4], +m[5], +m[6]) / 1000 - (m[7] === '+' ? 1 : -1) * (m[8] * 3600 + m[9] * 60) : 0; };

// « Ski alpin : Coupe du monde à Bormio » + « Epreuve de Bormio. Descente messieurs. Coupe du monde… » → « … à Bormio · Descente messieurs »
const short = (t, s) => { const more = s.split(/\. ?/).find((x) => x && !/^epreuve|coupe du monde|championnat|saison|journ[ée]e/i.test(x) && t.indexOf(x) < 0); return (t + (more ? ' · ' + more : '')).slice(0, 110); };

export function extract(xml, now = Date.now() / 1000) {
  const out = [], seen = new Set();
  const re = /<programme start="([^"]+)" stop="([^"]+)" channel="([^"]+)">([\s\S]*?)<\/programme>/g;
  for (let m; (m = re.exec(xml));) {
    const id = m[3]; if (!CHANNELS.test(id)) continue;
    const s = time(m[1]), e = time(m[2]); if (e < now - 6 * 3600 || s > now + 8 * 86400 || e - s < 40 * 60) continue;
    const t = /<title[^>]*>([\s\S]*?)<\/title>/.exec(m[4]), sub = /<sub-title[^>]*>([\s\S]*?)<\/sub-title>/.exec(m[4]); if (!t) continue;
    const title = [t[1], sub && sub[1]].filter(Boolean).map(text).join(' · ').slice(0, 110), k = id + s;
    if (seen.has(k)) continue;
    // Grand rendez-vous sans affiche (Formule 1, biathlon…) : première diffusion seulement, le guide signale les rediffusions.
    const big = !/<previously-shown/.test(m[4]) && bigEvent(title, s * 1000);
    if (!big && !AFFICHE.test(title)) continue;
    seen.add(k); out.push(big ? [id.slice(0, -3), s, e, short(text(t[1]), sub ? text(sub[1]) : ''), 1] : [id.slice(0, -3), s, e, title]);
  }
  return out;
}

if (import.meta.url === pathToFileURL(process.argv[1] || '').href) {
  try {
    const file = process.argv[2];
    const raw = file ? readFileSync(file) : Buffer.from(await (await fetch(SOURCE, { signal: AbortSignal.timeout(90000) })).arrayBuffer());
    const p = extract(gunzipSync(raw).toString('utf8'));
    if (p.length < 20) throw new Error('guide vide');
    writeFileSync('public/sport-tv.json', JSON.stringify({ at: Math.floor(Date.now() / 1000), p }));
    console.log(p.length + ' programmes');
  } catch (e) { console.log('::warning::guide sport non mis à jour : ' + e.message); }
}

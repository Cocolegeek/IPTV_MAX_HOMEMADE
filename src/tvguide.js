// Les affiches du guide libre XML TV Fr (extrait publié avec le site, voir `tools/sportepg`), rattachées aux chaînes du compte.
import { idbGet, idbSet } from './cache.js';

const URL_ = 'https://cocolegeek.github.io/IPTV_MAX_HOMEMADE/sport-tv.json';
const TTL = 3 * 3600e3;
let data = null, at = 0, pending = null;

/** Lit l'extrait (disque puis réseau, au plus toutes les 3 heures). */
export function loadTv() {
  if (pending) return pending;
  if (data && Date.now() - at < TTL) return Promise.resolve();
  pending = (async () => {
    if (!data) { const old = await idbGet('sporttv'); if (old) { data = old.p; at = old.at; } }
    if (data && Date.now() - at < TTL) return;
    try {
      const r = await Promise.race([fetch(URL_), new Promise((_, no) => setTimeout(() => no(new Error('délai')), 9000))]);
      const j = r.ok ? await r.json() : null;
      if (j && Array.isArray(j.p)) { data = j.p; at = Date.now(); idbSet('sporttv', { p: data, at }); }
    } catch { /* hors ligne : ce qu'on a */ }
  })().then(() => { pending = null; }, () => { pending = null; });
  return pending;
}
export const tvData = () => data;

// Chaîne du guide → nom de chaîne du compte (tel que rangé par `channelIndex`).
const NAMES = [[/^CanalPlus$/, 'canal'], [/^CanalPlusSport360$/, 'canal sport 360'], [/^CanalPlusSport$/, 'canal sport'], [/^CanalPlusFoot$/, 'canal foot'], [/^CanalPlusPremierLeague$/, 'canal premier league'], [/^CanalPlusLive(\d+)$/, 'canal live $1'],
  [/^beINSPORTSMAX(\d+)$/, 'bein sports max $1'], [/^beINSPORTS(\d+)$/, 'bein sports $1'], [/^RMCSport(\d)$/, 'rmc sport $1'], [/^Eurosport(\d)$/, 'eurosport $1'], [/^LEquipe21$/, 'la chaine l equipe'], [/^DAZN$/, 'dazn 1'], [/^Ligue1Plus$/, 'ligue 1 la chaine'], [/^TF1$/, 'tf1'], [/^France(\d)$/, 'france $1'], [/^(M6|W9|TMC)$/, '$1']];
const sundayNight = (s) => { const d = new Date(s * 1000); return d.getDay() === 0 && d.getHours() >= 19; };
/** Programmes rattachés ; `ix` : Map clé de chaîne (« FR|canal live 4 ») → entrée de l'index. */
export function tvProgs(list, ix) {
  const out = [], put = (base, s, e, title, unsure, fresh) => { const ch = ix.get('FR|' + base); if (ch) out.push({ ch, s: s * 1000, e: e * 1000, title, desc: '', unsure, fresh }); };
  (list || []).forEach(([id, s, e, title, fresh]) => {
    // Ligue 1+ 2, 3… : le fournisseur les appelle « Match 1, 2… » ; la numérotation n'est pas certaine, donc à confirmer.
    const n = /^Ligue1Plus(\d+)$/.exec(id);
    if (n) return put('match ' + (n[1] - 1), s, e, title, true);
    const r = NAMES.find(([re]) => re.test(id)); if (!r) return;
    put(id.replace(r[0], r[1]).toLowerCase(), s, e, title, false, !!fresh);
    if (id === 'Ligue1Plus' && sundayNight(s)) put('match du dimanche soir', s, e, title, false);
  });
  return out;
}

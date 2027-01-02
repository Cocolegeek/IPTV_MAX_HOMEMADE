// Une lecture en cours donnée à un autre profil : position, épisode et avancement de la série. Elle n'est retirée d'ici (rows.js) qu'une fois écrite là-bas.
import { kv } from './store.js';
import { log } from './log.js';
import { slotName } from './profiles.js';
import { prog, progKey, keysOf } from './library.js';
import { mergeMaps, mergeDead, mergeEps, syncActive, slotKey, readSlot, writeSlot } from './sync.js';

const val = (d, k) => { try { return JSON.parse(d[k] || '{}') || {}; } catch { return {}; } };
// Faux : rien n'a changé. Sans réseau, la lecture attend dans le profil sur cet appareil et part quand il l'ouvre.
export async function moveProg(acct, it, to) {
  const k = progKey(it), one = prog()[k];
  if (!one) return false;
  const all = kv.get('eps', {}), seen = {}, id = 'data:' + to.id, now = Date.now();
  keysOf(it).forEach((x) => { if (all[x]) seen[x] = all[x]; });
  let far = {}, online = false;
  const key = syncActive(acct) && (to.u || slotName(to.name)) ? slotKey(acct, to.name) : '';
  if (key) { try { far = await readSlot(key); online = true; } catch (e) { log('déplacer', e); } }
  const d = kv.get(id, {}), dead = val(d, 'syncDead'), gone = {};
  ['prog', 'likes', 'teams'].forEach((n) => { gone[n] = mergeDead(dead[n], far.dead && far.dead[n], now); });
  // Titre retiré là-bas par le passé : la lecture donnée est plus récente que ce retrait.
  const at = Math.max(one.at || 0, online ? (gone.prog[k] || 0) + 1 : now);
  const next = { prog: mergeMaps(mergeMaps(val(d, 'prog'), far.prog, gone.prog), { [k]: { ...one, at } }, null), eps: mergeEps(mergeEps(val(d, 'eps'), far.eps), seen) };
  delete gone.prog[k];
  const text = JSON.stringify({ ...d, prog: JSON.stringify(next.prog), eps: JSON.stringify(next.eps), syncDead: JSON.stringify(gone) });
  try { localStorage.setItem(id, text); } catch (e) { log('déplacer', e); return false; }
  if (online) {
    const likes = mergeMaps(val(d, 'likes'), far.likes, gone.likes), teams = mergeMaps(val(d, 'teams'), far.teams, gone.teams);
    await writeSlot(key, { v: 1, prog: next.prog, likes, teams, eps: next.eps, dead: gone }).catch((e) => log('déplacer', e));
  }
  return true;
}

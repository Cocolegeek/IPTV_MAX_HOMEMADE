// Synchronisation de la progression de lecture et des favoris entre appareils (Worker Cloudflare « flux-sync », voir worker-sync/).
// Sans adresse de synchronisation configurée (ou en mode démonstration), tout reste local, comme avant.
// La clé de stockage est une empreinte SHA-256 de l'identifiant et du mot de passe : le Worker ne reçoit ni l'adresse du serveur IPTV, ni l'identifiant, ni le mot de passe.
import { kv, watchSet, settings } from './store.js';
import { log } from './log.js';
import { currentProfile } from './profiles.js';
import { sha256 } from './sha256.js';

// Adresse du Worker : variable de build VITE_SYNC_URL, sinon celle du proxy dont on remplace le nom (« flux-proxy » → « flux-sync »).
const base = () => {
  const direct = String(import.meta.env.VITE_SYNC_URL || '').trim();
  if (direct) return direct.replace(/\/+$/, '');
  const px = String(import.meta.env.VITE_PROXY_URL || '').trim();
  return /flux-proxy/.test(px) ? px.replace('flux-proxy', 'flux-sync').replace(/\/+$/, '') : '';
};

// Disponible seulement si une adresse est connue ; actif sauf si l'utilisateur l'a coupé dans les Réglages.
export const syncAvailable = () => !!base();
const enabled = () => settings.get().sync !== false;
// Même prénom affiché + même abonnement = mêmes données, que le profil soit celui d'origine ou un profil ajouté. « Moi » (jamais renommé) = sans nom.
export const profileName = () => { const n = currentProfile().name.normalize('NFC').trim().toLowerCase(); return n === 'moi' ? '' : n; };

const KINDS = ['prog', 'likes', 'teams']; // reprises, favoris, équipes favorites
const KEEP = 200;                       // titres gardés par liste
const DEAD_TTL = 60 * 24 * 3600 * 1000; // un titre retiré est « oublié » 60 jours, le temps que les autres appareils le voient

// Fusion de deux listes { clé: { at, … } } : l'entrée la plus récente gagne ; un retrait (dead[clé] = date) l'emporte sur toute entrée plus ancienne.
export function mergeMaps(a, b, dead) {
  const out = {};
  const keys = new Set([...Object.keys(a || {}), ...Object.keys(b || {})]);
  keys.forEach((k) => {
    const x = a && a[k], y = b && b[k];
    const pick = !x ? y : !y ? x : ((y.at || 0) > (x.at || 0) ? y : x);
    if (!pick || (dead && dead[k] >= (pick.at || 0))) return;
    out[k] = pick;
  });
  return out;
}
export function mergeDead(a, b, now) {
  const out = {};
  [a, b].forEach((m) => Object.keys(m || {}).forEach((k) => { if (now - m[k] < DEAD_TTL && !(out[k] > m[k])) out[k] = m[k]; }));
  return out;
}
// Avancement des épisodes : réunion des deux appareils ; pour un même épisode, la série regardée le plus récemment l'emporte.
export function mergeEps(a, b) {
  const out = {};
  new Set([...Object.keys(a || {}), ...Object.keys(b || {})]).forEach((k) => {
    const [old, last] = [(a || {})[k], (b || {})[k]].filter((x) => x && x.e).sort((x, y) => (x.at || 0) - (y.at || 0)).concat(null);
    if (old) out[k] = last ? { at: last.at, e: { ...old.e, ...last.e }, t: { ...old.t, ...last.t } } : old;
  });
  return out;
}
const newest = (m) => {
  const e = Object.entries(m || {}).sort((p, q) => (q[1].at || 0) - (p[1].at || 0)).slice(0, KEEP);
  return e.reduce((o, [k, v]) => { o[k] = v; return o; }, {});
};
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

let id = '', account = null, applying = false, timer = 0, busy = false, dirty = false, lastRun = 0, onRemote = () => {};
export const onRemoteChange = (f) => { onRemote = f; };

function digest(acct) {
  if (!enabled() || !acct || acct.demo || !acct.server) return '';
  // Le nom de profil (facultatif) sépare les personnes qui partagent un même compte IPTV ; sans nom, l'empreinte est celle d'avant.
  const prof = profileName();
  // Identifiant + mot de passe seulement (pas l'adresse du serveur) : le même compte saisi sous une autre forme (http/https, port, miroir) retrouve ses données.
  const raw = acct.user + '|' + acct.pass + (prof ? '|' + prof : '');
  return sha256(raw);
}

// Retraits locaux : une entrée qui disparaît d'une liste devient un « retrait » daté, pour que la fusion ne la ramène pas.
watchSet((k, before, after, during) => {
  if (applying || KINDS.indexOf(k) < 0 || !id) return;
  const dead = kv.get('syncDead', {});
  const d = dead[k] || (dead[k] = {});
  Object.keys(before || {}).forEach((key) => { if (!(after && after[key])) d[key] = Date.now(); });
  Object.keys(after || {}).forEach((key) => { if (d[key] && (after[key].at || 0) > d[key]) delete d[key]; });
  kv.set('syncDead', dead);
  // Pendant une lecture (position toutes les 10 s) : un envoi toutes les 5 min au plus, l'offre gratuite du Worker limite les écritures.
  if (!during) schedule(4000);
  else if (!timer) schedule(300000);
});

function schedule(ms) {
  if (!id || !base()) return;
  dirty = true;
  clearTimeout(timer);
  timer = setTimeout(run, ms);
}

async function run() {
  timer = 0;
  if (!id || !base()) return;
  if (busy) return schedule(2000);
  id = digest(account); // le profil a pu être renommé depuis le dernier envoi
  if (!id) return;
  busy = true;
  const me = id; // changement de profil ou de compte entre-temps : rien ne doit être écrit chez l'autre
  try {
    const url = base() + '/v1/' + id;
    const r = await fetch(url, { cache: 'no-store' });
    if (!r.ok) throw new Error('lecture ' + r.status);
    const remote = await r.json();
    if (id !== me || digest(account) !== me) return;
    const now = Date.now();
    const localDead = kv.get('syncDead', {});
    const dead = {}; KINDS.forEach((k) => { dead[k] = mergeDead(localDead[k], remote.dead && remote.dead[k], now); });
    const merged = {}; let changed = false;
    KINDS.forEach((k) => {
      const mine = kv.get(k, {});
      merged[k] = newest(mergeMaps(mine, remote[k], dead[k]));
      if (!same(merged[k], mine)) { changed = true; applying = true; try { kv.set(k, merged[k]); } finally { applying = false; } }
    });
    kv.set('syncDead', dead);
    const mineEps = kv.get('eps', {}), eps = newest(mergeEps(remote.eps, mineEps));
    if (!same(eps, mineEps)) { changed = true; kv.set('eps', eps); }
    const out = { v: 1, prog: merged.prog, likes: merged.likes, teams: merged.teams, eps, dead };
    if (!same({ prog: remote.prog || {}, likes: remote.likes || {}, teams: remote.teams || {}, eps: remote.eps || {}, dead: remote.dead || {} }, { prog: out.prog, likes: out.likes, teams: out.teams, eps: out.eps, dead: out.dead })) {
      const w = await fetch(url, { method: 'PUT', headers: { 'content-type': 'application/json' }, body: JSON.stringify(out), keepalive: JSON.stringify(out).length < 60000 });
      if (!w.ok) throw new Error('écriture ' + w.status);
    }
    dirty = false; lastRun = Date.now();
    log('synchronisation OK', 'clé ' + id.slice(0, 6) + ' · ' + Object.keys(merged.prog).length + ' en cours, ' + Object.keys(merged.likes).length + ' favoris');
    if (changed) onRemote();
  } catch (e) { log('synchronisation', e); } finally { busy = false; }
}

export function syncStop() { clearTimeout(timer); timer = 0; id = ''; }
// À appeler au démarrage et à chaque changement de compte.
export async function syncStart(acct) {
  clearTimeout(timer); timer = 0;
  account = acct;
  try { id = digest(acct); } catch (e) { id = ''; log('synchronisation', e); }
  if (!id || !base()) return;
  schedule(3000);
}
// Retour au premier plan : on resynchronise si la dernière fois remonte à plus d'une minute ; en partant, on envoie ce qui reste.
if (typeof document !== 'undefined') {
  document.addEventListener('visibilitychange', () => {
    if (!id) return;
    if (document.hidden) { if (dirty) { clearTimeout(timer); run(); } }
    else if (Date.now() - lastRun > 60000) schedule(500);
  });
  // Sur ordinateur, passer d'une fenêtre à l'autre ne masque pas la page : le retour dans l'application compte aussi.
  window.addEventListener('focus', () => { if (id && !timer && Date.now() - lastRun > 60000) schedule(500); });
}

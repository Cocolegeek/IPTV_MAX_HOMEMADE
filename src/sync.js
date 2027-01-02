// Synchronisation de la progression de lecture et des favoris entre appareils (Worker Cloudflare « flux-sync », voir worker-sync/).
// Sans adresse de synchronisation configurée (ou en mode démonstration), tout reste local, comme avant.
// La clé de stockage est une empreinte SHA-256 de l'identifiant et du mot de passe : le Worker ne reçoit ni l'adresse du serveur IPTV, ni l'identifiant, ni le mot de passe.
import { kv, watchSet, settings } from './store.js';
import { log } from './log.js';
import { currentProfile, slotName, watchProfiles, unnamed } from './profiles.js';
import { syncProfiles, same, justSent, sent } from './profsync.js';
import { sha256 } from './sha256.js';
import { foyerId } from './foyerkey.js';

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
export const syncActive = (acct) => !!base() && usable(acct);
// Même prénom affiché + même abonnement = mêmes données, que le profil soit celui d'origine ou un profil ajouté. « Moi » (jamais renommé) = sans nom.
export const profileName = () => slotName(currentProfile().name);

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
  const e = Object.entries(m || {}).sort((p, q) => (q[1].at || 0) - (p[1].at || 0) || (p[0] < q[0] ? -1 : 1)).slice(0, KEEP);
  return e.reduce((o, [k, v]) => { o[k] = v; return o; }, {});
};

let onGone = () => {};
export const onFoyerGone = (f) => { onGone = f; };
let onList = () => {}, listAt = 0, listDirty = false;
export const onProfiles = (f) => { onList = f; };
let on = false, id = '', account = null, applying = false, timer = 0, busy = false, dirty = false, lastRun = 0, fails = 0, onRemote = () => {};
// Même ligne que la précédente (relecture sans nouveauté, réseau toujours absent) : le journal, limité à 60 lignes, ne se remplit pas.
const told = {};
const note = (where, what, always) => { const t = String((what && what.message) || what); if (always || told[where] !== t) log(where, what); told[where] = t; };
export const onRemoteChange = (f) => { onRemote = f; };

const usable = (acct) => !!(enabled() && acct && !acct.demo && acct.server);
function digest(acct, name, foyer) {
  if (!usable(acct) || (name == null && unnamed(currentProfile()))) return '';
  // Le nom de profil (facultatif) sépare les personnes qui partagent un même compte IPTV ; sans nom, l'empreinte est celle d'avant.
  const prof = name == null ? profileName() : slotName(name);
  // Identifiant + mot de passe seulement (pas l'adresse du serveur) : le même compte saisi sous une autre forme (http/https, port, miroir) retrouve ses données.
  // Un autre foyer du même abonnement a ses propres données, même pour un prénom identique.
  const f = foyer == null ? foyerId(acct) : foyer;
  const raw = acct.user + '|' + acct.pass + (f ? '\nfoyer ' + f : '') + (prof ? '|' + prof : '');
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
  if (!on) return;
  dirty = true;
  clearTimeout(timer);
  timer = setTimeout(run, ms);
}

// ----- liste des profils de l'abonnement -----
const slot = (acct, name) => base() + '/v1/' + digest(acct, name);
const read = async (url) => { const r = await fetch(url, { cache: 'no-store' }); if (!r.ok) throw new Error('lecture ' + r.status); return r.json(); };
const write = async (url, doc) => { const r = await fetch(url, { method: 'PUT', headers: { 'content-type': 'application/json' }, body: JSON.stringify(doc) }); if (!r.ok) throw new Error('écriture ' + r.status); };
// Accès directs pour les foyers (foyers.js).
export const slotKey = (acct, name, foyer) => digest(acct, name, foyer);
export const readSlot = (key) => read(base() + '/v1/' + key);
export const writeSlot = (key, doc) => write(base() + '/v1/' + key, doc);
// Prénom changé : ses reprises et favoris suivent, réunis avec ceux du nouveau prénom s'il en a déjà.
async function move(acct, from, to) {
  const a = await read(slot(acct, from)), b = await read(slot(acct, to)), dead = {}, out = { v: 1 };
  if (!KINDS.some((k) => a[k]) && !a.eps) return;
  KINDS.forEach((k) => { dead[k] = mergeDead(a.dead && a.dead[k], b.dead && b.dead[k], Date.now()); out[k] = newest(mergeMaps(a[k], b[k], dead[k])); });
  await write(slot(acct, to), { ...out, eps: newest(mergeEps(a.eps, b.eps)), dead });
  await write(slot(acct, from), {});
}
// `cold` (fonction) : vrai avant l'ouverture de l'application (connexion, « Qui regarde ? »). Renvoie vrai si l'application doit repartir sur un autre profil.
let listing = null;
export async function syncList(acct, cold = () => false) {
  if (!base() || !usable(acct)) return false;
  if (listing) await listing;
  listing = (async () => {
    listDirty = false;
    try {
      const r = await syncProfiles(acct, { base: base(), cold, live: () => usable(acct) && (cold() || acct === account), move: (a, b) => move(acct, a, b), wipe: (n) => write(slot(acct, n), {}) });
      listAt = Date.now();
      if (r.lost) { onGone(); return true; }
      if (r.changed || r.reload) onList(!!r.reload);
      return !!r.reload;
    } catch (e) { listDirty = true; fails++; note('profils', e); return false; }
  })();
  try { return await listing; } finally { listing = null; }
}
watchProfiles(() => { listDirty = true; schedule(1000); });

async function run() {
  timer = 0;
  if (!on) return;
  if (busy) return schedule(2000);
  if (listDirty || Date.now() - listAt > 60000) { if (await syncList(account)) return; if (!on || busy) return; }
  id = digest(account); // le profil a pu être renommé depuis le dernier envoi
  if (!id) { dirty = false; lastRun = Date.now(); return; } // profil sans nom : seule la liste est lue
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
    const merged = {}, news = [];
    KINDS.forEach((k) => {
      const mine = kv.get(k, {});
      merged[k] = newest(mergeMaps(mine, remote[k], dead[k]));
      if (!same(merged[k], mine)) { news.push(k); applying = true; try { kv.set(k, merged[k]); } finally { applying = false; } }
    });
    kv.set('syncDead', dead);
    const mineEps = kv.get('eps', {}), eps = newest(mergeEps(remote.eps, mineEps));
    if (!same(eps, mineEps)) { news.push('eps'); kv.set('eps', eps); }
    const out = { v: 1, prog: merged.prog, likes: merged.likes, teams: merged.teams, eps, dead };
    if (!same({ prog: remote.prog || {}, likes: remote.likes || {}, teams: remote.teams || {}, eps: remote.eps || {}, dead: remote.dead || {} }, { prog: out.prog, likes: out.likes, teams: out.teams, eps: out.eps, dead: out.dead }) && !justSent(url, out)) {
      const w = await fetch(url, { method: 'PUT', headers: { 'content-type': 'application/json' }, body: JSON.stringify(out), keepalive: JSON.stringify(out).length < 60000 });
      if (!w.ok) throw new Error('écriture ' + w.status);
      sent(url, out); news.push('');
    }
    dirty = false; lastRun = Date.now(); fails = 0;
    note('synchronisation OK', 'clé ' + id.slice(0, 6) + ' · ' + Object.keys(merged.prog).length + ' en cours, ' + Object.keys(merged.likes).length + ' favoris', news.length);
    told.synchronisation = '';
    const got = news.filter(Boolean);
    if (got.length) onRemote(got);
  } catch (e) { fails++; note('synchronisation', e); } finally { busy = false; }
}

// Tout envoyer maintenant, avant de changer de foyer. Faux si quelque chose n'est pas parti.
export async function syncFlush() {
  for (let i = 0; i < 40 && (busy || listing); i++) await new Promise((ok) => setTimeout(ok, 250));
  if (!on || busy || listing) return false;
  clearTimeout(timer); listDirty = true; fails = 0; lastRun = 0;
  await run();
  return !fails && !listDirty && lastRun > 0 && !kv.get('profJobs', []).length;
}
export function syncStop() { clearTimeout(timer); timer = 0; id = ''; on = false; }
// À appeler au démarrage et à chaque changement de compte.
export async function syncStart(acct) {
  clearTimeout(timer); timer = 0;
  account = acct;
  try { id = digest(acct); } catch (e) { id = ''; log('synchronisation', e); }
  on = !!base() && usable(acct);
  schedule(3000);
}
// Application ouverte : elle relit le serveur toute seule. L'offre gratuite de Cloudflare permet 100 000 lectures et 1 000 écritures par jour pour tous :
// relire n'écrit rien, et l'appareil laissé une heure sans qu'on y touche ralentit. Serveur injoignable : essais de plus en plus espacés.
const POLL = 30000, SLOW = 120000, IDLE = 3600000;
let looked = 0, touched = Date.now();
export function syncTick() {
  if (!on || timer || busy || listing || document.hidden || navigator.onLine === false) return;
  const now = Date.now(), wait = fails ? Math.min(600000, POLL * Math.pow(2, fails)) : now - touched > IDLE ? SLOW : POLL;
  if (now - Math.max(looked, lastRun) < wait - 1000) return;
  looked = now; run();
}
// Retour au premier plan : on resynchronise si la dernière fois remonte à plus d'une minute ; en partant, on envoie ce qui reste.
if (typeof document !== 'undefined') {
  setInterval(syncTick, 10000);
  ['keydown', 'pointerdown', 'pointermove', 'wheel'].forEach((e) => addEventListener(e, () => { touched = Date.now(); }, { capture: true, passive: true }));
  document.addEventListener('visibilitychange', () => {
    if (!on) return;
    if (document.hidden) { if (dirty) { clearTimeout(timer); run(); } }
    else if (Date.now() - lastRun > 60000) schedule(500);
  });
  // Sur ordinateur, passer d'une fenêtre à l'autre ne masque pas la page : le retour dans l'application compte aussi.
  window.addEventListener('focus', () => { if (on && !timer && Date.now() - lastRun > 60000) schedule(500); });
}

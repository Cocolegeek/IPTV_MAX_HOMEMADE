// Téléchargements hors connexion (téléphone, tablette, ordinateur) : films et épisodes gardés dans l'application.
// Le fichier est écrit par le plugin natif `Downloader` (ou desktop/downloads.js) ; ici : liste, progression, pause pendant une lecture, suppression.
import { Capacitor, CapacitorHttp, registerPlugin } from '@capacitor/core';
import { account, kv } from './store.js';
import { login, streamUrl } from './api.js';
import { isTv } from './native.js';

const desk = window.fluxDesktop && window.fluxDesktop.downloads; // ordinateur : desktop/downloads.js
const phone = Capacitor.getPlatform() === 'android' && !isTv;
export const canDownload = phone || !!desk;
export const hasWifiChoice = phone;
const deskApi = () => { const o = { addListener: (_n, cb) => desk.on(cb) }; ['start', 'pause', 'pauseAll', 'remove', 'list', 'size'].forEach((n) => { o[n] = (a) => desk.call(n, a); }); return o; };
const dl = desk ? deskApi() : phone ? registerPlugin('Downloader') : null;
const UA = 'VLC/3.0.20 LibVLC/3.0.20';
const subs = new Set();
let recs = null, wrote = 0;
const load = () => recs || (recs = kv.get('downloads', {}));
const save = () => { kv.set('downloads', load()); subs.forEach((f) => f()); };
export const onDownloads = (f) => { subs.add(f); return () => subs.delete(f); };

export const keyOf = (x) => (x.type === 'ep' ? 'e' + x.id : 'm' + x.id);
export const all = () => Object.keys(load()).map((k) => load()[k]).sort((a, b) => (b.at || 0) - (a.at || 0));
export const get = (x) => load()[keyOf(x)] || null;
/** Un téléchargement occupe la connexion de l'abonnement (pas d'aperçu de chaîne en même temps). */
export const downloading = () => all().some((r) => r.state === 'run');
export const totalSize = () => all().reduce((s, r) => s + (r.state === 'done' ? r.total || 0 : r.done || 0), 0);
/** Adresse du fichier local d'un film ou épisode terminé, sinon vide. */
export const localUrl = (x) => { const r = get(x); return r && r.state === 'done' && r.path ? (desk ? '' : 'file://') + r.path : ''; };

if (dl) {
  dl.addListener('dl', (e) => {
    const r = load()[e.key];
    if (!r) return;
    const same = r.state === e.state;
    r.state = e.state; r.done = e.done; if (e.total) r.total = e.total; if (e.path) r.path = e.path; r.error = e.error || '';
    // Simple avancement : affiché tout de suite, écrit de temps en temps.
    if (same && Date.now() - wrote < 4000) return subs.forEach((f) => f());
    wrote = Date.now();
    save();
  });
}

/** `item` : film ou épisode avec son adresse de flux déjà choisie (`url`). Seul l'essentiel est gardé. */
export function start(item, url, meta) {
  if (!dl) return;
  const key = keyOf(item), old = load()[key];
  if (old && old.state === 'done') return;
  load()[key] = old || { key, item: meta.item, title: meta.title, sub: meta.sub || '', poster: meta.poster || '', still: meta.still || '', ext: item.ext || 'mp4', url, state: 'run', done: 0, total: 0, at: Date.now() };
  load()[key].url = url; load()[key].state = 'run'; load()[key].error = ''; delete load()[key].held;
  save();
  dl.start({ key, url, ext: load()[key].ext, userAgent: UA, title: [load()[key].title, load()[key].sub.split(' · ')[0]].filter(Boolean).join(' · '), poster: load()[key].poster }).catch(() => {});
}
const busy = (r) => r.state === 'run' || r.state === 'wait';
const itemOf = (r) => ({ type: r.key[0] === 'e' ? 'ep' : 'movie', id: r.key.slice(1), ext: r.ext });
/** Commencé avec l'abonnement connecté en ce moment (même nom d'utilisateur ; l'adresse du serveur et le mot de passe ont pu changer). */
const mine = (r) => { const a = account.get(); return !!(a && a.server && a.user && String(r.url).includes('/' + encodeURIComponent(a.user) + '/')); };
// Adresse refaite avec les accès actuels : un téléchargement commencé avant un changement d'adresse du serveur se termine sur la nouvelle.
const fresh = (r) => (mine(r) ? streamUrl(account.get(), itemOf(r), {}) : r.url);
/** Complète un téléchargement (fiche, repères) et rafraîchit l'écran. */
export function amend(r, more) { Object.assign(r, more); if (load()[r.key] === r) save(); }
export function pause(x) { const r = get(x); if (r && busy(r)) dl.pause({ key: r.key }); }
export function resume(x) { const r = get(x); if (r && (r.state === 'pause' || r.state === 'error')) start(x, fresh(r), r); }
export function remove(x) { const k = keyOf(x); if (!load()[k]) return; delete load()[k]; save(); dl.remove({ key: k }).catch(() => {}); }
export const removeKey = (k) => { const r = load()[k]; if (r) remove(itemOf(r)); };

// « Wi-Fi seulement » (Android) : activé par défaut, un film pèse plusieurs Go.
export const wifiOnly = () => kv.get('dlWifi', true);
export const setWifiOnly = (on) => { kv.set('dlWifi', !!on); if (phone) dl.wifiOnly({ on: !!on }).catch(() => {}); };
if (phone) dl.wifiOnly({ on: wifiOnly() }).catch(() => {});

// Une lecture démarre : les téléchargements s'arrêtent (la connexion de l'abonnement sert d'abord à regarder) puis reprennent à la fin.
// `held` est gardé avec le téléchargement : il reprend aussi si l'application a été fermée entre-temps.
let watching = false;
const again = (r) => start(itemOf(r), fresh(r), r);
export function suspend() {
  if (!dl) return;
  watching = true;
  const rs = all().filter(busy);
  if (!rs.length) return;
  rs.forEach((r) => { r.held = 1; });
  kv.set('downloads', load());
  dl.pauseAll().catch(() => {});
}
export function unsuspend() {
  if (!dl || !watching) return;
  watching = false;
  setTimeout(resumeHeld, 1500);
}
// Reprise automatique : seulement avec le compte qui les a commencés, et si le serveur répond normalement (un seul petit appel). Sinon ils restent en pause.
let asking = false, refused = 0;
async function resumeHeld() {
  const held = () => all().reverse().filter((r) => r.held && r.state !== 'done' && mine(r));
  if (watching || asking || !held().length || navigator.onLine === false || Date.now() - refused < 600000) return;
  asking = true;
  try { await login(account.get()); if (!watching) held().forEach(again); } catch { refused = Date.now(); } finally { asking = false; }
}
if (dl) window.addEventListener('online', () => setTimeout(resumeHeld, 5000));
// Affiche : la copie gardée sur l'appareil, sinon l'adresse d'origine.
let posterDir = '';
export const posterUrls = (r) => [posterDir && r.poster ? (desk ? (x) => x : Capacitor.convertFileSrc)(posterDir + '/' + r.key + '.img') : '', r.poster].filter(Boolean);
// Au démarrage : on se recale sur l'appareil (terminé ou toujours en cours pendant que la page était fermée).
if (dl) dl.list().then((r) => {
  const run = new Set(r.running || []), queued = new Set(r.waiting || []), files = r.files || [];
  posterDir = r.posters || '';
  let ch = false;
  Object.keys(load()).forEach((k) => {
    const rec = load()[k];
    const fin = files.find((f) => !f.part && f.name.slice(0, f.name.lastIndexOf('.')) === k), part = files.find((f) => f.part && f.name === k + '.part');
    if (rec.state === 'done') { if (fin) return; delete load()[k]; } // fichier effacé hors de l'application
    else if (run.has(k)) rec.state = 'run';
    else if (queued.has(k)) rec.state = 'wait';
    else if (fin) { rec.state = 'done'; rec.path = fin.path; rec.done = rec.total = fin.size; }
    else if (busy(rec) || rec.held) { rec.state = 'pause'; rec.held = 1; if (part) rec.done = part.size; } else return;
    ch = true;
  });
  if (ch || posterDir) save();
  setTimeout(resumeHeld, 6000); // interrompus par la fermeture de l'application : ils repartent seuls, une fois l'accueil prêt
}, () => {});

export const size = (b) => (b >= 1e9 ? (b / 1e9).toFixed(b < 1e10 ? 1 : 0).replace('.', ',').replace(',0', '') + ' Go' : Math.max(1, Math.round(b / 1e6)) + ' Mo');
/** Taille annoncée par le serveur (en-têtes seulement, rien n'est téléchargé) ; 0 si elle manque. */
export async function headSize(url) {
  if (desk) return dl.size({ url });
  if (!phone) return 0;
  const r = await CapacitorHttp.request({ method: 'HEAD', url, headers: { 'User-Agent': UA, 'Accept-Encoding': 'identity' }, responseType: 'text', connectTimeout: 8000, readTimeout: 8000 });
  const k = Object.keys(r.headers || {}).filter((x) => x.toLowerCase() === 'content-length')[0];
  return r.status === 200 && k ? +r.headers[k] || 0 : 0;
}
/** « 540 Mo sur 1,2 Go » (espaces insécables). Au-delà d'un Go, deux décimales : le chiffre avance à vue d'œil. Total inconnu : seulement ce qui est là. */
export const amount = ({ done = 0, total = 0 }) => {
  const u = (b) => (b >= 1e9 ? (b / 1e9).toFixed(2).replace('.', ',') + ' Go' : Math.round(b / 1e6) + ' Mo');
  return (total ? u(Math.min(done, total)) + ' sur ' + (total >= 1e9 ? size(total) : u(total)) : done ? u(done) : '').replace(/ /g, '\u00a0');
};
export const freeSpace = () => (dl ? dl.list().then((r) => r.free || 0, () => 0) : Promise.resolve(0));

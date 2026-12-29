// Téléchargements hors connexion (téléphone, tablette, ordinateur) : films et épisodes gardés dans l'application.
// Le fichier est écrit par le plugin natif `Downloader` (ou desktop/downloads.js) ; ici : liste, progression, pause pendant une lecture, suppression.
import { Capacitor, registerPlugin } from '@capacitor/core';
import { kv } from './store.js';
import { isTv } from './native.js';

const desk = window.fluxDesktop && window.fluxDesktop.downloads; // ordinateur : desktop/downloads.js
const phone = Capacitor.getPlatform() === 'android' && !isTv;
export const canDownload = phone || !!desk;
export const hasWifiChoice = phone;
const deskApi = () => { const o = { addListener: (_n, cb) => desk.on(cb) }; ['start', 'pause', 'pauseAll', 'remove', 'list'].forEach((n) => { o[n] = (a) => desk.call(n, a); }); return o; };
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
  load()[key].url = url; load()[key].state = 'run'; load()[key].error = '';
  save();
  dl.start({ key, url, ext: load()[key].ext, userAgent: UA, title: [load()[key].title, load()[key].sub.split(' · ')[0]].filter(Boolean).join(' · '), poster: load()[key].poster }).catch(() => {});
}
const busy = (r) => r.state === 'run' || r.state === 'wait';
/** Complète un téléchargement (fiche, repères) et rafraîchit l'écran. */
export function amend(r, more) { Object.assign(r, more); if (load()[r.key] === r) save(); }
export function pause(x) { const r = get(x); if (r && busy(r)) dl.pause({ key: r.key }); }
export function resume(x) { const r = get(x); if (r && (r.state === 'pause' || r.state === 'error')) start(x, r.url, r); }
export function remove(x) { const k = keyOf(x); if (!load()[k]) return; delete load()[k]; save(); dl.remove({ key: k }).catch(() => {}); }
export const removeKey = (k) => { const r = load()[k]; if (r) remove({ type: r.key[0] === 'e' ? 'ep' : 'movie', id: r.key.slice(1) }); };

// « Wi-Fi seulement » (Android) : activé par défaut, un film pèse plusieurs Go.
export const wifiOnly = () => kv.get('dlWifi', true);
export const setWifiOnly = (on) => { kv.set('dlWifi', !!on); if (phone) dl.wifiOnly({ on: !!on }).catch(() => {}); };
if (phone) dl.wifiOnly({ on: wifiOnly() }).catch(() => {});

// Une lecture démarre : les téléchargements s'arrêtent (la connexion de l'abonnement sert d'abord à regarder) puis reprennent à la fin.
// `held` est gardé avec le téléchargement : il reprend aussi si l'application a été fermée entre-temps.
let watching = false;
const again = (r) => start({ type: r.key[0] === 'e' ? 'ep' : 'movie', id: r.key.slice(1), ext: r.ext }, r.url, r);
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
function resumeHeld() { if (!watching) all().reverse().forEach((r) => { if (r.held && r.state !== 'done') { delete r.held; again(r); } }); }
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
export const freeSpace = () => (dl ? dl.list().then((r) => r.free || 0, () => 0) : Promise.resolve(0));

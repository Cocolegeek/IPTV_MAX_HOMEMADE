// Téléchargements hors connexion (Android téléphone et tablette) : films et épisodes gardés dans l'application.
// Le fichier est écrit par le plugin natif `Downloader` ; ici : liste, progression, pause pendant une lecture, suppression.
import { Capacitor, registerPlugin } from '@capacitor/core';
import { kv } from './store.js';
import { isTv } from './native.js';

export const canDownload = Capacitor.getPlatform() === 'android' && !isTv;
const dl = canDownload ? registerPlugin('Downloader') : null;
const UA = 'VLC/3.0.20 LibVLC/3.0.20';
const subs = new Set();
let recs = null;
const load = () => recs || (recs = kv.get('downloads', {}));
const save = () => { kv.set('downloads', load()); subs.forEach((f) => f()); };
export const onDownloads = (f) => { subs.add(f); return () => subs.delete(f); };

export const keyOf = (x) => (x.type === 'ep' ? 'e' + x.id : 'm' + x.id);
export const all = () => Object.keys(load()).map((k) => load()[k]).sort((a, b) => (b.at || 0) - (a.at || 0));
export const get = (x) => load()[keyOf(x)] || null;
export const totalSize = () => all().reduce((s, r) => s + (r.state === 'done' ? r.total || 0 : r.done || 0), 0);
/** Adresse du fichier local d'un film ou épisode terminé, sinon vide. */
export const localUrl = (x) => { const r = get(x); return r && r.state === 'done' && r.path ? 'file://' + r.path : ''; };

if (dl) {
  dl.addListener('dl', (e) => {
    const r = load()[e.key];
    if (!r) return;
    r.state = e.state; r.done = e.done; if (e.total) r.total = e.total; if (e.path) r.path = e.path; r.error = e.error || '';
    save();
  });
}

/** `item` : film ou épisode avec son adresse de flux déjà choisie (`url`). Seul l'essentiel est gardé. */
export function start(item, url, meta) {
  if (!dl) return;
  const key = keyOf(item), old = load()[key];
  if (old && old.state === 'done') return;
  load()[key] = old || { key, item: meta.item, title: meta.title, sub: meta.sub || '', poster: meta.poster || '', ext: item.ext || 'mp4', url, state: 'run', done: 0, total: 0, at: Date.now() };
  load()[key].url = url; load()[key].state = 'run';
  save();
  dl.start({ key, url, ext: load()[key].ext, userAgent: UA, title: [load()[key].title, load()[key].sub.split(' · ')[0]].filter(Boolean).join(' · ') }).catch(() => {});
}
export function pause(x) { const r = get(x); if (r && r.state === 'run') dl.pause({ key: r.key }); }
export function resume(x) { const r = get(x); if (r && (r.state === 'pause' || r.state === 'error')) start(x, r.url, r); }
export function remove(x) { const k = keyOf(x); if (!load()[k]) return; delete load()[k]; save(); dl.remove({ key: k }).catch(() => {}); }
export const removeKey = (k) => { const r = load()[k]; if (r) remove({ type: r.key[0] === 'e' ? 'ep' : 'movie', id: r.key.slice(1) }); };

// Une lecture démarre : les téléchargements s'arrêtent (la connexion de l'abonnement sert d'abord à regarder) puis reprennent à la fin.
let held = [];
export function suspend() {
  if (!dl) return;
  held = all().filter((r) => r.state === 'run').map((r) => r.key);
  if (held.length) dl.pauseAll().catch(() => {});
}
export function unsuspend() {
  const ks = held; held = [];
  setTimeout(() => ks.forEach((k) => { const r = load()[k]; if (r && r.state === 'pause') start({ type: k[0] === 'e' ? 'ep' : 'movie', id: k.slice(1), ext: r.ext }, r.url, r); }), 1500);
}
// Au démarrage : on se recale sur l'appareil (terminé ou toujours en cours pendant que la page était fermée).
if (dl) dl.list().then((r) => {
  const run = new Set(r.running || []), files = r.files || [];
  let ch = false;
  Object.keys(load()).forEach((k) => {
    const rec = load()[k]; if (rec.state === 'done') return;
    const fin = files.find((f) => !f.part && f.name.slice(0, f.name.lastIndexOf('.')) === k), part = files.find((f) => f.part && f.name === k + '.part');
    if (run.has(k)) rec.state = 'run';
    else if (fin) { rec.state = 'done'; rec.path = fin.path; rec.done = rec.total = fin.size; }
    else if (rec.state === 'run') { rec.state = 'pause'; if (part) rec.done = part.size; } else return;
    ch = true;
  });
  if (ch) save();
}, () => {});

export const size = (b) => (b >= 1e9 ? (b / 1e9).toFixed(1).replace('.', ',') + ' Go' : Math.max(1, Math.round(b / 1e6)) + ' Mo');
export const freeSpace = () => (dl ? dl.list().then((r) => r.free || 0, () => 0) : Promise.resolve(0));
